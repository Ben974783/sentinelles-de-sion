/* Les Sentinelles de Sion — mise en cache pour jouer hors-ligne */
const V='bg-mute-1',CACHE='sentinelles-'+V;
const CORE=['./','index.html','manifest.webmanifest','icon.png','icon-192.png','icon-512.png','bg/menu/title.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).catch(()=>{}));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('sentinelles-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin!==location.origin){ // polices Google : cache après le premier chargement
  e.respondWith(caches.open(CACHE).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res;}).catch(()=>m))));return;}
 const page=r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html');
 if(page){ // la page : réseau d'abord (mises à jour), cache si hors-ligne
  e.respondWith(fetch(r).then(res=>{const cl=res.clone();caches.open(CACHE).then(c=>c.put('index.html',cl));return res;}).catch(()=>caches.match('index.html')));return;}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res.ok){const cl=res.clone();caches.open(CACHE).then(c=>c.put(r,cl));}return res;})));
});
/* Téléchargement complet en arrière-plan, demandé par la page */
self.addEventListener('message',e=>{
 if(!e.data||e.data.t!=='precache')return;const src=e.source;
 e.waitUntil((async()=>{const c=await caches.open(CACHE);const list=await (await fetch('assets.json',{cache:'no-store'})).json();let n=0;
  for(const p of list){try{if(!(await c.match(p))){const res=await fetch(p);if(res.ok)await c.put(p,res);}}catch(_){}
   n++;if(n%5===0||n===list.length)src&&src.postMessage({t:'pc',n,tot:list.length});}
 })());
});
