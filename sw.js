// Gjør at siden virker uten nett, og at Android kan dele en PDF rett hit.
const C='app-v1',F=['./','manifest.json','pdf.min.js','pdf.worker.min.js','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='delt'&&x.startsWith('app-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  if(e.request.method==='POST'&&u.pathname.endsWith('/del')){e.respondWith((async()=>{const f=(await e.request.formData()).get('fil');if(f)await(await caches.open('delt')).put('delt',new Response(f,{headers:{'content-type':f.type||'application/pdf','x-navn':encodeURIComponent(f.name)}}));return Response.redirect('./?delt',303)})());return}
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(u.search?'./':e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
