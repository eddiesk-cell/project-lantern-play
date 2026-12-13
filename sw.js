// Keeps Project Lantern playable with no connection. Online, the newest page always wins; offline, the last copy is used.
const CACHE='lantern-v1';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x.indexOf('lantern-')===0).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url),font=/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
 if(u.origin!==self.location.origin&&!font)return;
 e.respondWith(fetch(r).then(res=>{
  if(res&&(res.ok||res.type==='opaque')){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy)).catch(()=>{});}
  return res;
 }).catch(()=>caches.match(r,{ignoreSearch:u.origin===self.location.origin}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))));
});
