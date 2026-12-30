// 한 번 연 뒤에는 인터넷 없이도 열리게 한다. 캐시 이름은 같은 주소의 다른 앱과 겹치지 않게 whale- 로 둔다
const V='whale-5',F=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('whale-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(e.request.method!=='GET'||(u.origin!==location.origin&&!font))return;
  const key=e.request.mode==='navigate'?'./':e.request;
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(key),net=(font?fetch(e.request):fetch(e.request.url,{cache:'no-cache'})).then(r=>{if(r.ok||r.type==='opaque')c.put(key,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net}))});
