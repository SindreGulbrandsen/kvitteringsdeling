// Publiserer siden til Firebase Hosting (Google Cloud). Kjør: node publiser.mjs
// Skjer av seg selv når noe legges i main (.github/workflows/publiser.yml). Ellers brukes innloggingen i gcloud. Bare filene i FILER lastes opp, aldri kvitteringer eller annet i mappen.
import {execSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';

const PROSJEKT='kvitteringsdeling', SITE=process.env.SITE||PROSJEKT;
const FILER=['index.html','sw.js','manifest.json','pdf.min.js','pdf.worker.min.js','icon-180.png','icon-192.png','icon-512.png',
  'ocr/tesseract.min.js','ocr/worker.min.js','ocr/tesseract-core-simd-lstm.wasm.js','ocr/nor.traineddata.gz','ocr/LICENSE','qr/jsqr.min.js','qr/LICENSE'];
const API='https://firebasehosting.googleapis.com/v1beta1/';
const token=process.env.TOKEN||execSync('gcloud auth print-access-token',{encoding:'utf8'}).trim();
const auth={authorization:'Bearer '+token,'x-goog-user-project':PROSJEKT};

async function kall(url,metode,kropp){
  const r=await fetch(url,{method:metode,headers:{...auth,'content-type':'application/json'},body:kropp&&JSON.stringify(kropp)});
  const t=await r.text();
  if(!r.ok)throw new Error(`${metode} ${url}: ${r.status} ${t}`);
  return t?JSON.parse(t):{};
}

// tilgangsreglene for databasen
const regler=await kall(`https://firebaserules.googleapis.com/v1/projects/${PROSJEKT}/rulesets`,'POST',{source:{files:[{name:'firestore.rules',content:readFileSync(new URL('firestore.rules',import.meta.url),'utf8')}]}});
const utgave=`projects/${PROSJEKT}/releases/cloud.firestore`,ny={name:utgave,rulesetName:regler.name};
await kall(`https://firebaserules.googleapis.com/v1/${utgave}`,'PATCH',{release:ny}).catch(()=>kall(`https://firebaserules.googleapis.com/v1/projects/${PROSJEKT}/releases`,'POST',ny));
console.log('Tilgangsregler oppdatert');
if(process.argv.includes('--bare-regler'))process.exit(0);

const innhold={},files={};
for(const f of FILER){
  const z=gzipSync(readFileSync(new URL(f,import.meta.url)),{level:9});
  const h=createHash('sha256').update(z).digest('hex');
  innhold[h]=z;files['/'+f]=h;
}

const versjon=await kall(`${API}sites/${SITE}/versions`,'POST',{config:{headers:[
  {glob:'**',headers:{'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer'}},
  // bildeleseren er en egen worker og arver ikke reglene i index.html, så den får sine egne: bare egne filer, ingenting ut
  {glob:'/ocr/**',headers:{'Content-Security-Policy':"default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'"}}
]}});
const p=await kall(`${API}${versjon.name}:populateFiles`,'POST',{files});
await Promise.all((p.uploadRequiredHashes||[]).map(async h=>{
  const r=await fetch(`${p.uploadUrl}/${h}`,{method:'POST',headers:{...auth,'content-type':'application/octet-stream'},body:innhold[h]});
  if(!r.ok)throw new Error(`Opplasting feilet: ${r.status} ${await r.text()}`);
}));
await kall(`${API}${versjon.name}?update_mask=status`,'PATCH',{status:'FINALIZED'});
await kall(`${API}sites/${SITE}/releases?versionName=${versjon.name}`,'POST');
console.log(`Publisert ${FILER.length} filer til https://${SITE}.web.app`);
