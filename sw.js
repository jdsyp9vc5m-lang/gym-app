/* Keeps the app working with no signal. Change V whenever the app's files change. */
const V='635e1e23',APP='app-'+V,PIC='photos-1';
const FILES=['./','manifest.webmanifest','icon-180.png','icon-512.png','scan/barcode-detector.js','scan/zxing_reader.wasm'];
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('app-')&&n!==APP).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(r.mode==='navigate'&&u.origin===location.origin)return e.respondWith(page(r));
  if(u.origin===location.origin)return e.respondWith(caches.open(APP).then(c=>c.match(r)).then(m=>m||fetch(r)));
  if(u.hostname==='raw.githubusercontent.com')return e.respondWith(photo(r));
});
/* newest version if the signal is good, saved one if it isn't */
async function page(r){
  const c=await caches.open(APP);
  const net=fetch(r).then(x=>{if(x.ok)c.put('./',x.clone());return x;});net.catch(()=>{});
  const slow=new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),2500));
  try{return await Promise.race([net,slow]);}catch(e){return(await c.match('./'))||net;}
}
async function photo(r){
  const c=await caches.open(PIC),m=await c.match(r.url);if(m)return m;
  const x=await fetch(r);if(x.ok&&x.type!=='opaque')c.put(r.url,x.clone());return x;
}
