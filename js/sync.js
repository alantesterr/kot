'use strict';
/* Перенос между устройствами.
   1) Файлом: «Отправить» и «Открыть файл» в «Мои данные», для всех.
   2) Через свой ЗАКРЫТЫЙ репозиторий GitHub, сам, в обе стороны: Админ → «Мой телефон».
      progress.json это всё из localStorage, t/<номер>.json свои тесты, f/<номер> файлы из тумбочки.
   Токен и ключ ИИ никуда не уходят. store('gs') {repo,tok,br}: подключение. db('sybase') {sha,ls}: что было при прошлой сверке */
const SYX=/^(key|gh|gs|adm|z|mode|pv|phv|au|aul|pm|syt|sys|lastS|aiu|kons|ownr|xsd|xc)$/,SYD=['z','zs','open','hq','anim','snow','gar','peek','kcat','kfind','kfull','xlk'],SYAT={gor:0,gr:2,grd:1,grp:1,gse:1,rp:2,zs:1,ttw:1,trn:0,ttx:0,ql:0,hbo:0,mnp:0,mnc:0,msch:0,msub:0,nts:1};
const FMX=25*1048576;
let syN=0,syB=0,syD=0,syTm,syP='',syFl=0;
/* зовёт store() при каждой записи */
function syMark(k){if(SYX.test(k))return;const t=store('syt')||{};t[k]=Date.now();store('syt',t);if(syC()&&!syB){syD=1;clearTimeout(syTm);syTm=setTimeout(syRun,25000)}else if(syB)syD=1}
const syC=()=>store('gs');
const syLs=()=>{const o={};for(let i=0;i<localStorage.length;i++){const f=localStorage.key(i),k=f.slice(5);if(!f.startsWith('sova-')||SYX.test(k))continue;const v=store(k);if(v!=null)o[k]=v}if(o.set){o.set={...o.set};SYD.forEach(x=>delete o.set[x])}return o};
/* ===== слияние: b что было, l тут, r там, nl: тут новее, d: на какой глубине уже не делим */
const sEq=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b),isO=x=>x&&typeof x==='object'&&!Array.isArray(x),sId=x=>isO(x)?x.i||x.id||JSON.stringify(x):Array.isArray(x)&&typeof x[0]==='string'?x[0]:typeof x+x;
function mrg(b,l,r,nl,d,n){
 if(sEq(l,r))return l;if(b!==undefined){if(sEq(l,b))return r;if(sEq(r,b))return l}if(l===undefined)return r;if(r===undefined)return l;
 /* один и тот же тест отвечали и там, и тут: берём ответы с обоих */
 if(d===0&&n==='zs'&&isO(l)&&isO(r)&&sEq(l.ids,r.ids)&&sEq(l.o,r.o)){const[x,y]=nl?[l,r]:[r,l],a=x.a.map((v,i)=>v==null?y.a[i]:v);return{...x,a,ck:{...y.ck,...x.ck},n:a.filter(v=>v!=null&&v!==''&&(!Array.isArray(v)||v.length)).length}}
 if(d===0)return nl?l:r;
 if(isO(l)&&isO(r)){const o={},B=isO(b)?b:{};for(const k of new Set([...Object.keys(l),...Object.keys(r)])){const v=mrg(B[k],l[k],r[k],nl,d==null?d:d-1,n);if(v!==undefined)o[k]=v}return o}
 /* списки чисел с повторами (баллы) по одному не складываем: иначе 90, 90, 80 станет 90, 80. Склеиваем только прочитанные темы */
 if(Array.isArray(l)&&Array.isArray(r)&&n!=='read'&&[l,r].some(a=>typeof a[0]==='number'||new Set(a.map(sId)).size<a.length))return nl?l:r;
 if(Array.isArray(l)&&Array.isArray(r)){const M=a=>new Map((Array.isArray(a)?a:[]).map(x=>[sId(x),x])),A=M(l),C=M(r),B=M(b),o=[];for(const k of new Set([...(nl?A:C).keys(),...(nl?C:A).keys()])){const v=mrg(B.get(k),A.get(k),C.get(k),nl,undefined,n);if(v!==undefined)o.push(v)}return o}
 if(typeof l==='number'&&typeof r==='number'){if(n==='best')return Math.max(l,r);if(n==='dy'||n==='xp')return b===undefined?Math.max(l,r):l+r-b}
 return nl?l:r}
function mrgA(B,L,R,tl,tr){const o={},t={};for(const k of new Set([...Object.keys(L),...Object.keys(R),...Object.keys(B)])){const a=tl[k]||0,c=tr[k]||0,v=mrg(B[k],L[k],R[k],a>=c,SYAT[k],k);t[k]=Math.max(a,c);if(v!==undefined)o[k]=v}return{ls:o,t}}
/* записать сюда то, что получилось, и показать */
async function syPut(M,L,t){
 const ch=[...new Set([...Object.keys(M),...Object.keys(L)])].filter(k=>!sEq(M[k],L[k]));if(!ch.length)return 0;const F0=fls().f.map(f=>f.i),O0=ownL().map(x=>x.id);syQ=1;
 try{for(const k of ch){let v=M[k]===undefined?null:M[k];if(k==='set'){const s=store('set')||{};v={...(v||{})};SYD.forEach(x=>{if(x in s)v[x]=s[x]})}if(!store(k,v)){toast('Память браузера заполнена');break}}store('syt',t)}finally{syQ=0}
 const f=new Set(fls().f.map(f=>f.i)),o=new Set(ownL().map(x=>x.id));for(const i of F0)if(!f.has(i))await db('file:'+i,null).catch(()=>{});for(const i of O0)if(!o.has(i))await db('own:'+i,null).catch(()=>{});
 const s=store('set')||{};for(const k in SET0)SET[k]=k in s?s[k]:SET0[k];if(ch.includes('set')){thmS();lookS()}IX=null;if(ch.some(k=>/^tt[wx]$/.test(k)))await load().catch(()=>{});else if(ch.some(k=>/^(msch|msub|set)$/.test(k))&&typeof xSync==='function'){xSync();xLook()}rail();
 /* тест открыт тут, а продолжили его на другом устройстве: показываем новые ответы */
 let zr=ch.includes('zs')&&live()&&(M.zs||{})[Z.key];if(zr&&sEq(zr.ids,Z.ids)&&sEq(zr.o,Z.o))zr={...zr,a:zr.a.map((v,i)=>v==null?Z.a[i]:v)};if(zr&&!sEq(zr.a,Z.a)&&await openZ(JSON.parse(JSON.stringify(zr))).catch(()=>0)){draw(1);toast('Подхватил ответы с другого устройства')}
 if(page&&!live()&&!GD&&!$('#dlg').open&&!/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName||''))draw(1);return ch.length}
let syQ=0;
/* ===== GitHub ===== */
const b64u=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
async function syApi(m,p,b,raw,g=syC()){
 const r=await fetch((window.GHAPI||'https://api.github.com')+'/repos/'+g.repo+p,{method:m,cache:'no-store',headers:{Authorization:'Bearer '+g.tok,Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json',...(b?{'Content-Type':'application/json'}:{})},body:b?JSON.stringify(b):undefined}).catch(()=>{throw new Error('Нет связи с GitHub')});
 if(r.ok)return raw?r:r.status===204?{}:r.json();const j=await r.json().catch(()=>({})),e=new Error(r.status===401?'Токен не подошёл или у него кончился срок':/rate limit/i.test(j.message||'')?'GitHub просит подождать, продолжу позже':r.status===403||r.status===404?'Нет доступа к репозиторию с этим токеном':(j.message||'GitHub')+' '+r.status);e.s=r.status;throw e}
/* закрытый ли репозиторий: в открытый ничего не отправляем */
async function syOk(g){const j=await syApi('GET','',0,0,g);if(j.private!==true)throw Object.assign(new Error('Этот репозиторий открыт для всех. Сделай его закрытым (Private), иначе твои данные увидит любой'),{s:-1});return j.default_branch||'main'}
let syPr=0;
async function syTree(){try{const j=await syApi('GET','/git/trees/HEAD?recursive=1'),o={};(j.tree||[]).forEach(x=>{if(x.type==='blob')o[x.path]=x.sha});return o}catch(e){if(e.s===404||e.s===409)return{};throw e}}
const syS=(ok,t)=>{store('sys',{at:Date.now(),ok:ok?1:0,t:t||''});syShow()},syShow=()=>{const e=$('#syst');if(e)e.innerHTML=syTx()};
const syTx=()=>{if(syP)return esc(syP);const s=store('sys');if(!s)return'Ещё не сверялось';const d=new Date(s.at),h=`${whenS(d)} в ${d.toTimeString().slice(0,5)}`;return s.ok?'Сверено '+h:`Не вышло ${h}: ${esc(s.t)}`};
async function syRun(man){
 if(!syC()||syB||navigator.onLine===false)return;clearTimeout(syTm);
 const job=async lk=>{if(lk===null)return;syB=1;let n=0;try{
  if(!syPr){const br=await syOk(syC());store('gs',{...syC(),br});syPr=1}
  let T;for(let i=0;;i++){syD=0;T=await syTree();const p=T['progress.json'],B=await db('sybase').catch(()=>null)||{sha:'',ls:{}};let R={ls:{},t:{}};
   if(p&&p===B.sha)R={ls:B.ls,t:B.t||{}};else if(p){R=await(await syApi('GET','/git/blobs/'+p,0,1)).json();if(R.format!=='kot-sync')throw new Error('В репозитории чужой progress.json')}
   const L=syLs(),M=mrgA(B.ls,L,R.ls,store('syt')||{},R.t||{});n+=await syPut(M.ls,L,M.t);await db('sybase',{sha:p||'',ls:R.ls,t:R.t});
   if(p&&sEq(syKey(M.ls),syKey(R.ls)))break;
   try{const j=await syApi('PUT','/contents/progress.json',{message:'progress',content:b64u(new TextEncoder().encode(JSON.stringify({format:'kot-sync',at:new Date().toISOString(),...M}))),...(p?{sha:p}:{})});await db('sybase',{sha:j.content.sha,...M});break}
   catch(e){if((e.s===409||e.s===422)&&i<4)continue;throw e}}
  syN=n;syS(1);if(n&&man)toast('Готово, данные общие');await syFs(T);syP='';syS(1)}
 catch(e){console.warn(e);syP='';syS(0,e.message);if(man)toast(e.message)}finally{syP='';syB=0;syShow();if(syD&&syC()){clearTimeout(syTm);syTm=setTimeout(syRun,25000)}}};
 try{navigator.locks?await navigator.locks.request('kot-sync',{ifAvailable:true},job):await job(1)}catch(e){console.warn(e)}}
const syKey=o=>Object.fromEntries(Object.keys(o).sort().map(k=>[k,o[k]]));
/* свои тесты и файлы: чего нет там, отправить; тесты, которых нет тут, забрать. Файлы сюда едут, когда их открывают */
async function syFs(T){
 const own=ownL(),F=fls().f,up=[],keep=new Set();let k=0;
 for(const x of own){const p=syT(x);keep.add(p);const q=await db('own:'+x.id).catch(()=>null);if(q&&syO(x)){if(T[p]){await db('own:'+x.id,await(await syApi('GET','/git/blobs/'+T[p],0,1)).json());syR(x);k=1}}else if(!T[p]){if(q)up.push([p,()=>new Blob([JSON.stringify(q)])])}else if(!q){await db('own:'+x.id,await(await syApi('GET','/git/blobs/'+T[p],0,1)).json());syR(x);k=1}}
 for(const f of F){const p='f/'+f.i;keep.add(p);if(!T[p]&&f.s<=FMX&&f.s>0)up.push([p,()=>db('file:'+f.i)])}
 const del=Object.keys(T).filter(p=>/^[tf]\//.test(p)&&!keep.has(p));let tr=del.map(path=>({path,mode:'100644',type:'blob',sha:null})),z=0,n=0;
 const push=async()=>{if(!tr.length)return;for(let i=0;;i++){const br=syC().br||'main',h=(await syApi('GET','/git/ref/heads/'+br)).object.sha,c=await syApi('GET','/git/commits/'+h),t=await syApi('POST','/git/trees',{base_tree:c.tree.sha,tree:tr}),m=await syApi('POST','/git/commits',{message:'files',tree:t.sha,parents:[h]});try{await syApi('PATCH','/git/refs/heads/'+br,{sha:m.sha});break}catch(e){if(e.s===422&&i<3)continue;throw e}}tr=[];z=0};
 for(const[p,get]of up){if(!syC())return;let b=null;try{b=await get()}catch(e){console.warn(e)}n++;if(!b)continue;syP=`Отправляю файлы: ${n} из ${up.length}`;syShow();tr.push({path:p,mode:'100644',type:'blob',sha:(await syApi('POST','/git/blobs',{content:await buf64(b),encoding:'base64'})).sha});z+=b.size;if(tr.length>9||z>3e7)await push();if(up.length>20)await new Promise(r=>setTimeout(r,900))}
 await push();if(k&&page&&!live())draw(1)}
/* файл из тумбочки: лежит тут или приедет из репозитория */
async function fBlob(i){let b=await db('file:'+i);if(b||!syC())return b;const f=fls().f.find(f=>f.i===i);toast('Скачиваю файл');b=await(await syApi('GET','/contents/f/'+i,0,1)).blob();if(f&&b.size!==f.s)throw new Error('файл пришёл не целиком');await db('file:'+i,b).catch(()=>{});return b}
async function oQ(i){const q=await db('own:'+i),x=ownL().find(o=>o.id===i)||{id:i};if(!syC()||q&&!syO(x))return q;try{const j=await(await syApi('GET','/contents/'+syT(x),0,1)).json();await db('own:'+i,j).catch(()=>{});syR(x);return j}catch(e){if(q)return q;throw e}}
/* тест правили в редакторе: у него своя версия o.r, store('ownr') помнит, какая лежит здесь */
const syT=x=>'t/'+x.id+(x.r&&x.r!==x.id?'-'+x.r:'')+'.json',syO=x=>!!x.r&&(store('ownr')||{})[x.id]!==x.r,syR=x=>{if(!x.r)return;const r=store('ownr')||{};r[x.id]=x.r;store('ownr',r)};
addEventListener('load',()=>setTimeout(syRun,1500));document.addEventListener('visibilitychange',()=>{const s=store('sys');if(document.visibilityState==='hidden'?syD:!s||Date.now()-s.at>2e4)syRun()});setInterval(()=>{const s=store('sys');if(document.visibilityState==='visible'&&(!s||Date.now()-s.at>12e4))syRun()},60000);

/* ===== подключение ===== */
const SYV=()=>{const g=syC();return g?`<h3>Телефон и компьютер вместе</h3>${sr('Общие данные','<span id="syst">'+syTx()+'</span>','<div class="ch"><button class="btn o" data-a="synow">Сверить сейчас</button>'+(window.PHONE?'':'<button class="btn" data-a="syph">Подключить телефон</button>')+'</div>')}<p class="mu">Оценки, прогресс, свои тесты и файлы лежат в твоём закрытом репозитории <b>${esc(g.repo)}</b> и сами появляются на обоих устройствах. Ключ ИИ туда не попадает. <button class="lk inl" data-a="syoff">Отключить это устройство</button></p>`
 :window.PHONE?`<h3>Соединить с компьютером</h3><p class="mu">На компьютере: Админ, «Мой телефон», «Подключить телефон». Наведи камеру на картинку или пришли себе ссылку и вставь сюда.</p>${syPf('')}<details class="w2"><summary class="lk">Без компьютера, с токеном</summary>${syFm()}</details>`
 :`<h3>Чтобы телефон и компьютер были одинаковые</h3><p class="mu">Программа собирает оценки на компьютере, а телефон получает их через твой закрытый репозиторий GitHub. И наоборот. Делается один раз.</p><ol class="stp"><li>Создай репозиторий. Название уже вписано, важно оставить <b>Private</b>.<br><a class="btn o" href="https://github.com/new?name=kot-data&visibility=private" target="_blank" rel="noopener">Создать репозиторий</a></li><li>Создай токен. Выбери <b>Only select repositories</b> и в списке kot-data. В разрешениях должно быть Contents: Read and write.<br><a class="btn o" href="https://github.com/settings/personal-access-tokens/new?name=kot-data&description=kot&contents=write&expires_in=365" target="_blank" rel="noopener">Создать токен</a></li><li>Впиши сюда.${syFm()}</li></ol>`};
const syFm=()=>`<form id="syf" class="adf" style="margin-top:10px"><label>Репозиторий<input class="sel" name="repo" value="${esc((GHS().repo.split('/')[0]||'')+(GHS().repo?'/kot-data':''))}" placeholder="имя/kot-data" autocapitalize="off"></label><label>Токен<input class="sel" name="tok" type="password" autocomplete="off" placeholder="github_pat_…"></label><div class="ch w2"><button class="btn">Подключить</button></div></form>`;
const syPf=l=>`<form id="syp" class="adf"><label class="w2"${l?' hidden':''}>Ссылка с компьютера<input class="sel" name="l" value="${esc(l)}" autocomplete="off" autocapitalize="off"></label><label class="w2">Код с экрана компьютера<input class="sel syk" name="c" maxlength="9" autocomplete="off" autocapitalize="characters" placeholder="XXXX XXXX"></label><div class="ch w2"><button class="btn">Соединить</button></div></form>`;
async function syOn(g){const br=await syOk(g);store('gs',{...g,br});syPr=1;await syRun();const s=store('sys');if(s&&!s.ok){const t=s.t;store('gs',null);throw new Error(t)}}
/* ссылка для телефона: внутри зашифрованный токен, код показан только на экране компьютера */
const SYK='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',ub64=u=>b64u(u).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),bub=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function syCr(code,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']),b=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},k,352));return{k:await crypto.subtle.importKey('raw',b.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),iv:b.slice(32)}}
async function syPack(g){const code=[...crypto.getRandomValues(new Uint8Array(8))].map(x=>SYK[x&31]).join(''),salt=crypto.getRandomValues(new Uint8Array(16)),{k,iv}=await syCr(code,salt),e=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(g.repo+'\n'+g.tok))),o=new Uint8Array(16+e.length);o.set(salt);o.set(e,16);return{code,p:ub64(o)}}
async function syOpen(p,code){const u=bub(p),{k,iv}=await syCr(code,u.slice(0,16)),t=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv},k,u.slice(16))).split('\n');if(!/^[\w.-]+\/[\w.-]+$/.test(t[0])||!t[1])throw 0;return{repo:t[0],tok:t[1]}}
let syL='';
const syAsk=p=>{if(syC())return toast('Это устройство уже подключено');dlg(`<h2>Соединить с компьютером</h2><p class="mu">Впиши код, который сейчас на экране компьютера.</p>${syPf(p)}`,'420px');const i=$('#syp [name=c]');if(i)i.focus()};
/* ===== файлом ===== */
const KTM='KOT-DATA1';
async function expB(withF){const F=fls(),o={format:'kot-backup',v:2,date:iso(new Date()),ls:{},t:store('syt')||{},own:{},files:[]},L=syLs(),bl=[];if(withF)for(const f of F.f){const b=await fBlob(f.i).catch(()=>null);if(b){o.files.push([f.i,b.size]);bl.push(b)}}
 if(L.fls){const has=new Set(o.files.map(f=>f[0]));L.fls={...L.fls,f:L.fls.f.filter(f=>has.has(f.i))}}for(const k in L)o.ls['sova-'+k]=JSON.stringify(L[k]);for(const x of ownL()){const q=await oQ(x.id).catch(()=>null);if(q)o.own[x.id]=q}
 const j=new TextEncoder().encode(JSON.stringify(o));return new Blob([KTM+String(j.length).padStart(10,'0'),j,...bl])}
async function impR(f){const h=await f.slice(0,19).text();if(!h.startsWith(KTM)){const o=JSON.parse(await f.text());if(o.format!=='kot-backup')throw 0;return{o,b:[]}}const n=+h.slice(9),o=JSON.parse(await f.slice(19,19+n).text());let p=19+n;const b=(o.files||[]).map(([i,s])=>{const x=[i,f.slice(p,p+s),s];p+=s;return x});if(o.format!=='kot-backup'||p>f.size)throw 0;return{o,b}}
let IMF=null;
Object.assign(AC,{
 synow(){if(syB)return toast('Уже сверяю');toast('Сверяю');syRun(1)},
 syoff(){ask('Отключить это устройство?','Данные останутся и тут, и в репозитории, но больше не будут сверяться сами.','Отключить',async()=>{store('gs',null);store('sys',null);await db('sybase',null);syPr=0;draw(1)})},
 async syph(){dlg('<h2>Подключить телефон</h2><p class="mu">Секунду…</p>','460px');const{code,p}=await syPack(syC());syL=(/github\.io$/.test(location.hostname)?location.origin+location.pathname.replace(/[^/]*$/,''):'https://alantesterr.github.io/kot/')+'turbo.html#ph/'+p;let q='';try{q=qrS(syL)}catch(e){console.warn(e)}
  dlg(`<h2>Подключить телефон</h2><div class="syq">${q}</div><p>Наведи камеру телефона, открой ссылку и впиши код</p><b class="syc">${code.slice(0,4)} ${code.slice(4)}</b><div class="ch cn"><button class="btn o" data-a="sycl">Скопировать ссылку</button></div><p class="mu">Камера не читает или сайт стоит значком на экране айфона? Пришли себе ссылку в Telegram, а в значке открой Настройки, Админ, «Мой телефон» и вставь её. Код вместе со ссылкой не отправляй.</p>`,'460px')},
 sycl(){navigator.clipboard.writeText(syL).then(()=>toast('Ссылка скопирована'),()=>toast('Не скопировалось'))},
 exp(){const F=fls().f,s=F.reduce((a,f)=>a+f.s,0);dlg(`<h2>Отправить на другое устройство</h2><p>В файле будет всё: оценки, расписание, прогресс, ответы, свои тесты и настройки.</p>${F.length?`<label class="ckb"><input type="checkbox" id="expf"${s<5e7?' checked':''}> И мои файлы, ${mb(s)}</label>`:''}<div class="ch cn"><button class="btn g" data-a="expg">${window.PHONE&&navigator.share?'Отправить':'Сохранить файл'}</button></div><p class="mu">Перешли его себе в Telegram. На другом устройстве открой сайт: Настройки, Мои данные, «Открыть файл».</p>`,'480px')},
 async expg(e,ev,b){const w=$('#expf')&&$('#expf').checked;b.disabled=true;b.textContent='Собираю';try{const x=await expB(w),d=iso(new Date());if(window.PHONE&&navigator.canShare)for(const n of['kot-'+d+'.kot','kot-'+d+'.txt']){const f=new File([x],n,{type:n.endsWith('txt')?'text/plain':'application/octet-stream'});if(navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});$('#dlg').close();return}catch(q){if(q.name==='AbortError'){b.disabled=false;b.textContent='Отправить';return}break}}}save(x,'kot-'+d+'.kot');$('#dlg').close()}catch(q){console.warn(q);toast('Не получилось собрать файл');b.disabled=false}},
 impd(){pickFile('',async f=>{try{IMF=await impR(f[0])}catch(e){return toast('Это не файл с данными сайта')}dlg(`<h2>Данные от ${dm(dt(IMF.o.date)).slice(0,5)}</h2><p>${Object.keys(IMF.o.own||{}).length?'Свои тесты: '+Object.keys(IMF.o.own).length+'. ':''}${IMF.b.length?'Файлы: '+IMF.b.length+'. ':''}Что сделать с тем, что уже есть на этом устройстве?</p><div class="ch cn"><button class="btn g" data-a="impm" data-v="1">Объединить</button><button class="btn o" data-a="impm" data-v="">Заменить</button></div><p class="mu">Объединить: останется и то, и то. Если отличается одно и то же, возьмётся новее.</p>`,'480px')})},
 async impm(e){const{o,b}=IMF,R={},L=syLs();for(const k in o.ls){const n=k.replace(/^sova-/,'');if(!k.startsWith('sova-')||SYX.test(n))continue;try{R[n]=JSON.parse(o.ls[k])}catch(x){}}toast('Раскладываю');
  for(const i in o.own||{})if(/^[\w-]+$/.test(i))await db('own:'+i,o.own[i]);let bad=0;for(const[i,x,s]of b)if(/^[\w-]+$/.test(i))try{await db('file:'+i,new Blob([await x.arrayBuffer()]))}catch(q){bad++}
  if(!e.v&&L.fls&&!b.length)R.fls=L.fls;const M=e.v?mrgA({},L,R,store('syt')||{},o.t||{}):{ls:R,t:o.t||{}};await syPut(M.ls,L,M.t);ownL().forEach(x=>{if((o.own||{})[x.id])syR(x)});if(syC()){syD=1;syRun()}IMF=null;$('#dlg').close();toast(bad?'Готово, но на часть файлов не хватило места':'Готово, данные на месте');draw(1)}
});
document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='syf'&&f.id!=='syp')return;e.preventDefault();e.stopImmediatePropagation();const v=Object.fromEntries(new FormData(f)),b=f.querySelector('button');let g;
 if(f.id==='syf'){g={repo:v.repo.trim().replace(/^https:\/\/github\.com\//,'').replace(/(\.git)?\/*$/,''),tok:v.tok.trim()};if(!/^[\w.-]+\/[\w.-]+$/.test(g.repo))return toast('Впиши репозиторий как имя/kot-data');if(!g.tok)return toast('Вставь токен')}
 b.disabled=true;const t=b.textContent;b.textContent='Проверяю';try{if(!g){const p=(v.l.match(/(?:#ph\/|^)([\w-]{60,900})$/)||[])[1],c=v.c.toUpperCase().replace(/[^A-Z0-9]/g,'');if(!p)throw new Error('Вставь ссылку целиком');if(c.length!==8)throw new Error('В коде 8 букв и цифр');try{g=await syOpen(p,c)}catch(x){throw new Error('Код не подошёл')}}
  await syOn(g);if($('#dlg').open)$('#dlg').close();toast(window.PHONE?'Соединено. Данные с компьютера уже тут':'Подключено');if(page)draw(1)}catch(x){toast(x.message)}b.disabled=false;b.textContent=t},true);

/* ===== QR: байтовый режим, уровень L, версии 1–20 ===== */
function qrM(text){
 const d=[...new TextEncoder().encode(text)],EC=[0,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28],NB=[0,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8];
 const raw=v=>{let r=(16*v+128)*v+64;if(v>1){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>6)r-=36}return r>>3};let v=1;while(v<21&&raw(v)-EC[v]*NB[v]<d.length+(v>9?3:2))v++;if(v>20)throw new Error('QR: много данных');
 const cap=raw(v)-EC[v]*NB[v],bits=[],pb=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push(x>>i&1)};pb(4,4);pb(d.length,v>9?16:8);d.forEach(x=>pb(x,8));pb(0,Math.min(4,cap*8-bits.length));while(bits.length%8)bits.push(0);
 const D=[];for(let i=0;i<bits.length;i+=8)D.push(parseInt(bits.slice(i,i+8).join(''),2));for(let p=236;D.length<cap;p^=236^17)D.push(p);
 const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=z<<1^(z>>>7)*285;z^=(y>>>i&1)*x}return z},G=[...Array(EC[v]-1).fill(0),1];for(let i=0,r=1;i<EC[v];i++){for(let j=0;j<G.length;j++){G[j]=mul(G[j],r);if(j+1<G.length)G[j]^=G[j+1]}r=mul(r,2)}
 const nb=NB[v],tot=raw(v),sh=nb-tot%nb,sl=Math.floor(tot/nb),B=[];for(let i=0,k=0;i<nb;i++){const b=D.slice(k,k+=sl-EC[v]+(i<sh?0:1)),r=Array(EC[v]).fill(0);b.forEach(x=>{const f=x^r.shift();r.push(0);G.forEach((c,j)=>r[j]^=mul(c,f))});B.push([b,r])}
 const O=[];for(let i=0;i<=sl-EC[v];i++)B.forEach(b=>{if(i<b[0].length)O.push(b[0][i])});for(let i=0;i<EC[v];i++)B.forEach(b=>O.push(b[1][i]));
 const n=v*4+17,M=[...Array(n)].map(()=>Array(n).fill(0)),F=[...Array(n)].map(()=>Array(n).fill(0)),set=(x,y,b)=>{M[y][x]=b?1:0;F[y][x]=1};
 for(let i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 for(const[cx,cy]of[[3,3],[n-4,3],[3,n-4]])for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const r=Math.max(Math.abs(x),Math.abs(y)),X=cx+x,Y=cy+y;if(X>=0&&X<n&&Y>=0&&Y<n)set(X,Y,r!==2&&r!==4)}
 if(v>1){const c=Math.floor(v/7)+2,st=Math.ceil((v*4+4)/(c*2-2))*2,A=[6];for(let p=n-7;A.length<c;p-=st)A.splice(1,0,p);A.forEach((a,i)=>A.forEach((b,j)=>{if(i===0&&j===0||i===0&&j===c-1||i===c-1&&j===0)return;for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(a+x,b+y,Math.max(Math.abs(x),Math.abs(y))!==1)}))}
 const fmt=m=>{const q=1<<3|m;let r=q;for(let i=0;i<10;i++)r=r<<1^(r>>>9)*1335;const b=(q<<10|r)^21522,g=i=>b>>>i&1;for(let i=0;i<6;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));for(let i=0;i<8;i++)set(n-1-i,8,g(i));for(let i=8;i<15;i++)set(8,n-15+i,g(i));set(8,n-8,1)};fmt(0);
 if(v>6){let r=v;for(let i=0;i<12;i++)r=r<<1^(r>>>11)*7973;const b=v<<12|r;for(let i=0;i<18;i++){const x=n-11+i%3,y=Math.floor(i/3);set(x,y,b>>>i&1);set(y,x,b>>>i&1)}}
 let i=0;for(let r=n-1;r>0;r-=2){if(r===6)r=5;for(let q=0;q<n;q++)for(let j=0;j<2;j++){const x=r-j,y=(r+1&2)===0?n-1-q:q;if(!F[y][x]){M[y][x]=i<O.length*8?O[i>>3]>>7-(i&7)&1:0;i++}}}
 const MK=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2],mask=m=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!F[y][x]&&MK[m](x,y)===0)M[y][x]^=1},
 pen=()=>{let p=0,c=0;for(let a=0;a<2;a++)for(let y=0;y<n;y++){const l=[...Array(n)].map((_,x)=>a?M[x][y]:M[y][x]).join('');(l.match(/0{5,}|1{5,}/g)||[]).forEach(s=>p+=s.length-2);for(const s of['10111010000','00001011101'])for(let k=l.indexOf(s);k>=0;k=l.indexOf(s,k+1))p+=40}for(let y=0;y<n;y++)for(let x=0;x<n;x++){c+=M[y][x];if(x&&y&&M[y][x]===M[y-1][x]&&M[y][x]===M[y][x-1]&&M[y][x]===M[y-1][x-1])p+=3}return p+Math.floor(Math.abs(c*20/(n*n)-10))*10};
 let best=0,bp=1e9;for(let m=0;m<8;m++){mask(m);fmt(m);const p=pen();if(p<bp){bp=p;best=m}mask(m)}mask(best);fmt(best);return M}
const qrS=t=>{const M=qrM(t),n=M.length;return`<svg viewBox="0 0 ${n+8} ${n+8}" shape-rendering="crispEdges" role="img" aria-label="QR-код"><rect width="${n+8}" height="${n+8}" fill="#fff"/><path d="${M.map((r,y)=>r.map((c,x)=>c?`M${x+4} ${y+4}h1v1h-1z`:'').join('')).join('')}" fill="#000"/></svg>`};
