/* Keeps the app working with no signal. Change V whenever the app's files change. */
const V='goals1',APP='app-'+V,PIC='photos-1';
const FILES=['./','manifest.webmanifest','logo-180.png','logo-512.png','scan/barcode-detector.js','scan/zxing_reader.wasm','food/applepb.jpg','food/bagelm.jpg','food/beanjacket.jpg','food/beantoast.jpg','food/bigshake.jpg','food/bolognese.jpg','food/bshake.jpg','food/burger.jpg','food/burrito.jpg','food/cakescheese.jpg','food/cakespb.jpg','food/cheesetoast.jpg','food/chickwrap.jpg','food/chillirice.jpg','food/cottage.jpg','food/couscous.jpg','food/creamy.jpg','food/curry.jpg','food/eggbagel.jpg','food/eggnoodles.jpg','food/eggrice.jpg','food/eggsnack.jpg','food/eggwrap.jpg','food/fajita.jpg','food/fishnoodles.jpg','food/frenchtoast.jpg','food/friedrice.jpg','food/fruitcakes.jpg','food/hash.jpg','food/hotsand.jpg','food/jacketchilli.jpg','food/milkglass.jpg','food/nutsfruit.jpg','food/oatpot.jpg','food/omelette.jpg','food/overnight.jpg','food/pancakes.jpg','food/pastabake.jpg','food/pbbagel.jpg','food/pbtoast.jpg','food/peanut.jpg','food/pesto.jpg','food/plaintoast.jpg','food/porridge.jpg','food/quesadilla.jpg','food/scrambled.jpg','food/shake.jpg','food/shakshuka.jpg','food/smoky.jpg','food/soyhoney.jpg','food/soyhoney-salmon.jpg','food/steakwedges.jpg','food/stirfry.jpg','food/sweetjacket.jpg','food/tomatopasta.jpg','food/tray.jpg','food/tray-salmon.jpg','food/tunabagel.jpg','food/tunajacket.jpg','food/tunapasta.jpg','food/tunasand.jpg','food/tunatoast.jpg','food/wrap.jpg','food/yogbowl.jpg','food/yogfruit.jpg','food/yogoats.jpg'];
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
  const net=fetch(r.url,{cache:'no-cache'}).then(x=>{if(x.ok)c.put('./',x.clone());return x;});net.catch(()=>{});
  const slow=new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),2500));
  try{return await Promise.race([net,slow]);}catch(e){return(await c.match('./'))||net;}
}
async function photo(r){
  const c=await caches.open(PIC),m=await c.match(r.url);if(m)return m;
  const x=await fetch(r);if(x.ok&&x.type!=='opaque')c.put(r.url,x.clone());return x;
}
