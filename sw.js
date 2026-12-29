/* Работа без интернета. Правило простое: сначала сеть, и только если её нет или она думает дольше четырёх секунд, то сохранённое.
   Поэтому обновления сайта приходят сразу, а старое показывается только без связи. Личных данных здесь нет: они лежат в localStorage. */
const V='kot-v52',KEEP=/\.(html|js|css|json|woff2?|ttf|png|webp|jpe?g|svg|webmanifest)$/i;
const put=(c,r,q)=>q.ok&&q.type==='basic'?c.put(r,q.clone()).catch(()=>{}):0;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(V),t=await fetch('turbo.html',{cache:'no-cache'}),h=await t.clone().text();await put(c,new Request('turbo.html'),t);
 /* всё, что подключено на странице без 3D, и данные предметов */
 const u=[...h.matchAll(/(?:src|href)="((?:js|css|lib|img)\/[^"]+)"/g)].map(m=>m[1]).concat('./','manifest.webmanifest','data/group.json','data/schedule.json');
 await Promise.all(u.map(async x=>{try{await put(c,new Request(x),await fetch(x,{cache:'no-cache'}))}catch(e){}}));
 try{const g=await(await c.match('data/group.json')).json();await Promise.all(g.subjects.filter(s=>!s.done).flatMap(s=>[...((s.topics||[]).length?['data/learn/'+s.k+'.json']:[]),...(s.q?['data/quiz/'+s.k+'.json']:[])]).map(async x=>{try{await put(c,new Request(x),await fetch(x))}catch(e){}}))}catch(e){}
 self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('kot-')&&k!==V)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 const page=r.mode==='navigate',p=u.pathname;if(!page&&!KEEP.test(p)||/\/(api|admin)\b/.test(p))return;
 e.respondWith((async()=>{const c=await caches.open(V),old=()=>c.match(r,{ignoreSearch:page,ignoreVary:true}).then(x=>x||(page&&!/\/(lekcii|kurs)\//.test(p)?c.match(/index\.html$|\/$/.test(p)?'./':'turbo.html',{ignoreSearch:true}):undefined));
  const net=fetch(r).then(q=>{if(q.ok)put(c,page?new Request(u.origin+p):r,q);return q});
  const slow=new Promise(ok=>setTimeout(async()=>ok(await old()),4000));
  try{return await Promise.race([net,slow.then(x=>x||net)])}catch(x){return await old()||Response.error()}})())});
