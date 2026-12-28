const V='mv-v8';
const SHELL=['./','index.html','app.js?v=8','manifest.webmanifest','icons/icon-192.png','vendor/qrcode.js','img/bottle.svg',
 'fonts/jost-cyrillic.woff2','fonts/jost-latin.woff2','fonts/oranienbaum-cyrillic.woff2','fonts/oranienbaum-latin.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).catch(()=>{}));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='mv-img').map(k=>caches.delete(k)))));self.clients.claim();});
// no-cache: всегда спрашиваем свежую версию у сервера, минуя память браузера
const netFirst=req=>fetch(req.url,{cache:'no-cache'}).then(n=>{if(n.ok){const c=n.clone();caches.open(V).then(x=>x.put(req,c));}return n;}).catch(()=>caches.match(req).then(r=>r||caches.match(req,{ignoreSearch:true})));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET') return;
  if(u.hostname==='mir-vkusa.ru'&&u.pathname.startsWith('/upload/')){ // фото товаров: из кэша, потом из сети
    e.respondWith(caches.open('mv-img').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{c.put(e.request,n.clone());return n;}))));return;}
  if(u.origin!==location.origin) return;
  if(/\/(fonts|b|img)\//.test(u.pathname)){ // шрифты и фото: из кэша, они не меняются
    e.respondWith(caches.open('mv-img').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.ok)c.put(e.request,n.clone());return n;})))); return; }
  if(false){ e.respondWith(caches.match(e.request).then(r=>r||netFirst(e.request))); return; }
  e.respondWith(netFirst(e.request)); // приложение и данные: свежее из сети, без сети из кэша
});
