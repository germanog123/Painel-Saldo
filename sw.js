'use strict';
const base=self.registration.scope, prefix='saldo-pwa:'+base+':', cacheName=prefix+'saldo42dec21';
const index=new URL('index.html',base).href;
const resources=['index.html','manifest.webmanifest','icone-180.png','icone-192.png','icone-512.png'].map(s=>new URL(s,base).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(resources.map(url=>new Request(url,{cache:'reload',credentials:'omit',redirect:'error'})));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('message',e=>{
 if(e.data==='ACTIVATE')e.waitUntil(self.skipWaiting());
 if(e.data==='STATUS'&&e.ports[0])e.waitUntil((async()=>{
 const c=await caches.open(cacheName);
 const ready=(await Promise.all(resources.map(url=>c.match(url)))).every(Boolean);
 e.ports[0].postMessage({ready,version:'saldo42dec21'});
 })());
});
self.addEventListener('fetch',event=>{
 const u=new URL(event.request.url);
 if(!['http:','https:'].includes(u.protocol))return;
 u.search='';u.hash='';
 const url=u.href===base?index:u.href;
 if(event.request.method!=='GET'||!resources.includes(url)){
 event.respondWith(new Response('Recurso fora do aplicativo.',{status:403}));return
 }
 event.respondWith((async()=>{
 const c=await caches.open(cacheName);
 const local=await c.match(url);
 if(local)return local;
 try{
 const response=await fetch(url,{cache:'reload',credentials:'omit',redirect:'error'});
 if(response.ok)await c.put(url,response.clone());
 return response;
 }catch{return new Response('Reconecte o dispositivo e inicie o servidor para preparar o Saldo novamente.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}
 })())
});
