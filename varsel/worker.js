// Sendetjeneste for varsler (Cloudflare Worker). Nettlesere får ikke snakke rett med Apple og Google,
// så denne tar imot et ferdig forseglet varsel og sender det videre.
// Den har ingen hemmeligheter, lagrer ingenting og kan ikke lese innholdet.
const OPPHAV='https://kvitteringsdeling.web.app';
// bare de ekte varseltjenestene, så den ikke kan brukes til å nå andre adresser
const VERT=/^(web\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com)$/;
const MAKS=8000;

const svar=(status)=>new Response(null,{status,headers:{'access-control-allow-origin':OPPHAV,'access-control-allow-methods':'POST','access-control-allow-headers':'content-type','access-control-max-age':'86400','cache-control':'no-store',vary:'origin'}});

export default {
  async fetch(q){
    if(q.headers.get('origin')!==OPPHAV)return svar(403);
    if(q.method==='OPTIONS')return svar(204);
    if(q.method!=='POST')return svar(405);
    if(+q.headers.get('content-length')>MAKS)return svar(413);
    let til,nokkel,kropp;
    try{
      const t=await q.text();if(t.length>MAKS)return svar(413);
      const d=JSON.parse(t);til=new URL(d.e);nokkel=d.a;kropp=Uint8Array.from(atob(d.b),c=>c.charCodeAt(0));
    }catch{return svar(400)}
    if(til.protocol!=='https:'||til.port||til.username||til.password||!VERT.test(til.hostname)||!/^vapid t=[\w.-]{1,1000}, k=[\w-]{80,100}$/.test(nokkel)||!kropp.length||kropp.length>4096)return svar(400);
    try{
      const r=await fetch(til.href,{method:'POST',redirect:'manual',headers:{authorization:nokkel,ttl:'86400',urgency:'high','content-encoding':'aes128gcm','content-type':'application/octet-stream'},body:kropp});
      // 404 og 410 betyr at telefonen har slått av varsler, så appen kan rydde
      return svar(r.ok?204:[404,410].includes(r.status)?410:502);
    }catch{return svar(502)}
  }
};
