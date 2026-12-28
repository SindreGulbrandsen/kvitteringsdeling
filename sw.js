// Gjør at siden virker uten nett, og at Android kan dele en PDF rett hit.
const C='app-v1',F=['./','manifest.json','pdf.min.js','pdf.worker.min.js','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='delt'&&x.startsWith('app-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  if(e.request.method==='POST'&&u.pathname.endsWith('/del')){e.respondWith((async()=>{const f=(await e.request.formData()).get('fil');if(f)await(await caches.open('delt')).put('delt',new Response(f,{headers:{'content-type':f.type||'application/pdf','x-navn':encodeURIComponent(f.name)}}));return Response.redirect('./?delt',303)})());return}
  if(e.request.method!=='GET')return;
  // nettet først. Svarer det ikke på tre sekunder, brukes det som er lagret.
  const lagret=()=>caches.match(e.request,{ignoreSearch:true}),nett=fetch(e.request).then(r=>{if(r.ok&&(!u.search||e.request.mode==='navigate')){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(u.search?'./':e.request,k)))}return r});
  e.waitUntil(nett.catch(()=>{}));
  e.respondWith(Promise.race([nett,new Promise(r=>setTimeout(r,3000)).then(lagret).then(r=>r||nett)]).catch(async x=>{const r=await lagret();if(r)return r;throw x}))});
// varsler. iPhone krever at hvert varsel vises, så det vises også når innholdet ikke kan leses.
self.addEventListener('push',e=>{let d;try{d=e.data.json()}catch{}d||={};e.waitUntil(self.registration.showNotification(String(d.t||'Kvitteringsdeling'),{body:String(d.b||'Noe er nytt i oversikten'),tag:String(d.g||'nytt'),icon:'icon-192.png',lang:'nb',data:{i:/^\w+$/.test(d.i||'')?d.i:''}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const i=e.notification.data?.i||'';e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async k=>{if(!k[0])return self.clients.openWindow('./#'+(i?'r-'+i:'start'));await k[0].focus();k[0].postMessage({apne:i})}))});
