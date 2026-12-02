const V='autopulse-v1';
const ASSETS=[
 "./",
 "index.html",
 "manifest.webmanifest",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/apple-touch-icon.png",
 "cars/City.jpg",
 "cars/S%20Class.jpg",
 "cars/Scrpio-n.jpg",
 "cars/Swift.jpg",
 "cars/audi-rs7.svg",
 "cars/bentley-continental.svg",
 "cars/brezza.jpg",
 "cars/creta.jpg",
 "cars/ferrari-296.svg",
 "cars/lamborghini-huracan.svg",
 "cars/m4.jpg",
 "cars/mclaren-artura.svg",
 "cars/nexon.jpg",
 "cars/porsche-911.svg",
 "cars/punch.jpg",
 "cars/range-rover.svg",
 "cars/rolls-royce-ghost.svg",
 "cars/windsor.jpg",
 "p/app.js",
 "p/audi-rs7.html",
 "p/bentley-continental.html",
 "p/bmw-m4.html",
 "p/brezza.html",
 "p/cars.js",
 "p/compare.html",
 "p/creta.html",
 "p/ferrari-296.html",
 "p/honda-city.html",
 "p/index.html",
 "p/lamborghini-huracan.html",
 "p/luxury.html",
 "p/mclaren-artura.html",
 "p/mercedes-s-class.html",
 "p/nexon.html",
 "p/porsche-911.html",
 "p/range-rover.html",
 "p/regular.html",
 "p/rolls-royce-ghost.html",
 "p/scorpio-n.html",
 "p/style.css",
 "p/swift.html",
 "p/tata-punch.html",
 "p/windsor-ev.html"
];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Stale-while-revalidate: instant from cache, refreshed in the background
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>{
    const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));}return res;}).catch(()=>hit||caches.match('p/index.html'));
    return hit||net;
  }));
});
