import{readdir,writeFile}from'node:fs/promises';import{join}from'node:path';
async function files(dir='dist',prefix=''){const result=[];for(const d of await readdir(dir,{withFileTypes:true})){const path=join(dir,d.name),rel=prefix+d.name;if(d.isDirectory())result.push(...await files(path,rel+'/'));else if(d.name!=='sw.js')result.push(rel)}return result}
const assets=await files();const version=Date.now().toString(36);
const sw=`const CACHE='guoguo-${version}';const FILES=${JSON.stringify(assets)};
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(async cache=>{await cache.addAll(FILES.map(file=>new URL(file,self.registration.scope)));await self.skipWaiting()}))});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('guoguo-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})())});
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;event.respondWith((async()=>{const cache=await caches.open(CACHE);const hit=await cache.match(req.url,{ignoreSearch:true});if(hit)return hit;if(req.mode==='navigate'){const shell=await cache.match(new URL('index.html',self.registration.scope));if(shell)return shell}try{return await fetch(req)}catch{return new Response('离线资源尚未缓存',{status:503})}})())});`;
await writeFile('dist/sw.js',sw);console.log('offline assets:',assets.length);
