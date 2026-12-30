const CACHE='mesai-netlify-v1';
const SHELL=['/','/index.html','/style.css','/brand.css','/refine.css','/details.css','/agent.css','/fonts.css','/app.js','/manifest.webmanifest','/assets/qrcode.js','/assets/mesai-symbol.png','/assets/mesai-logo.png','/assets/icon-192.png','/assets/icon-512.png','/assets/icon-maskable.png','/assets/atkinson-400.ttf','/assets/atkinson-600.ttf','/assets/newsreader-400.ttf','/assets/newsreader-600.ttf'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mesai-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
 const store=async r=>{if(r.ok&&r.type==='basic'){const c=await caches.open(CACHE);await c.put(e.request,r.clone())}return r};
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(store).catch(()=>caches.match('/')));return}
 const asset=/\.(webp|png|ttf)$/.test(u.pathname);
 e.respondWith(asset?caches.match(e.request).then(r=>r||fetch(e.request).then(store)):fetch(e.request).then(store).catch(()=>caches.match(e.request).then(r=>r||new Response('Offline',{status:503}))));
});
