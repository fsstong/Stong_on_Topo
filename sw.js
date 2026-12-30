// keeps the app on the phone, so it opens with no signal
const V='stong-1.32-b47f74f3',FILES=["./", "about.html", "app.css", "app.js", "apple-touch-icon.png", "geo.js", "icon-192.png", "icon-512.png", "icon-mask.png", "index.html", "leaflet.css", "leaflet.js", "legal.json", "lines.js", "manifest.webmanifest", "privacy.html", "terms.html"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('stong-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='now')self.skipWaiting()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  // a trip file sent here from another app, such as Google Drive: hold it until the page picks it up
  if(e.request.method==='POST'&&u.origin===location.origin&&u.pathname.endsWith('/share'))return e.respondWith((async()=>{let ok='none';try{const f=(await e.request.formData()).get('trip');if(f&&f.size){await(await caches.open('shared')).put('./shared-trip',new Response(f));ok='yes'}}catch{ok='bad'}return Response.redirect('./?shared='+ok,303)})());
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(V).then(async c=>(await c.match(e.request.mode==='navigate'&&/\/(index\.html)?$/.test(u.pathname)?'./':e.request,{ignoreSearch:true}))||fetch(e.request)))});
