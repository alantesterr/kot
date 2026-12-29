'use strict';
/* Файлы: тумбочка у дивана. Свои файлы и файлы курсов из Platonus. Сами файлы лежат в IndexedDB (file:номер), список в localStorage.
   Из Platonus их скачивает программа «Сборщик»: папка «Файлы курсов» и список studyplay-files.json. */
const fls=()=>Object.assign({d:[],f:[],map:{},del:{}},store('fls')||{}),flsP=x=>store('fls',x)||toast('Память браузера заполнена');
const DIR0=[['lab','Лабы'],['etc','Разное']];
/* файлы предметов, которых на сайте уже нет: одна папка «Прошлый семестр» */
const oldF=f=>!S[f.k]&&pastL().some(p=>p.k===f.k),inD=(f,k)=>k==='old'?oldF(f):f.k===k;
const dirs=()=>{const x=fls(),has=k=>x.f.some(f=>f.k===k);return ACT.map(s=>[s.k,s.short,s.color]).concat(SUBS.filter(s=>s.done&&has(s.k)).map(s=>[s.k,s.short,s.color]),DIR0,x.d,x.f.some(oldF)?[['old','Прошлый семестр']]:[])},dirN=k=>oldF({k})?'Прошлый семестр':(dirs().find(d=>d[0]===k)||[0,'Разное'])[1];
const mb=n=>n>=1048576?(n/1048576).toFixed(n<1e7?1:0).replace('.',',')+' МБ':Math.max(1,Math.round(n/1024))+' КБ';
const VIEW=/\.(pdf|png|jpe?g|gif|webp|txt|mp4|webm|mp3)$/i,MIME={pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',mp4:'video/mp4',webm:'video/webm',mp3:'audio/mpeg'};
let fQ='',fS='';
PG.fil=a=>{
 const x=fls(),D1=dirs(),k=D1.some(d=>d[0]===a[0])?a[0]:'',all=x.f.filter(f=>!k||inD(f,k)),sec=[...new Set(all.flatMap(f=>f.sec||[]))];if(!sec.includes(fS))fS='';
 const n=norm(fQ).split(' ').filter(Boolean),l=all.filter(f=>(!fS||(f.sec||[]).includes(fS))&&n.every(w=>norm(f.n).includes(w))).sort((p,q)=>(q.nw||0)-(p.nw||0)||p.n.localeCompare(q.n,'ru',{numeric:true})),own=x.d.some(d=>d[0]===k);
 return nav()+`<div class="fl"><nav aria-label="Папки"><button data-go="fil"${k?'':' aria-current="page"'}><i class="bx bx-folder-open"></i><span>Все файлы</span><b>${x.f.length||''}</b></button>${D1.map(d=>{const c=x.f.filter(f=>inD(f,d[0])).length;return`<button data-go="fil/${d[0]}"${d[0]===k?' aria-current="page"':''}><i class="bx bxs-folder" style="color:${d[2]||'#c59a3c'}"></i><span>${esc(d[1])}</span><b>${c||''}</b></button>`}).join('')}<button data-a="fdn"><i class="bx bx-plus"></i><span>Новая папка</span></button></nav>
 <div class="flc"><header><h1>${k?esc(dirN(k)):'Все файлы'}</h1><div class="ch">${k==='old'?'<button class="btn o red" data-a="fold">Удалить все</button>':`<button class="btn" data-a="fad"><i class="bx bx-plus"></i> Добавить файлы</button>${window.PHONE?'':'<button class="btn o" data-a="fpl">Взять из Platonus</button>'}`}</div></header>
 ${all.length>7||sec.length>1?`<div class="flf">${all.length>7?`<input class="sel" id="fq" type="search" value="${esc(fQ)}" placeholder="Найти в этой папке" aria-label="Найти в этой папке">`:''}${sec.length>1?seg('fse',fS,[['','Все']].concat(sec.map(s=>[esc(s),esc(s)]))):''}</div>`:''}
 <div class="flr">${l.map(f=>`<div class="fr1"><i class="bx ${fIco({name:f.n})}"></i><button class="fn" data-a="fop" data-i="${f.i}"><b>${esc(f.n)}</b><small>${mb(f.s)}${k?'':', '+esc(dirN(f.k))}${(f.sec||[]).length?', '+esc(f.sec.join(', ')).toLowerCase():''}</small></button>${f.nw?'<em>новое</em>':''}${dots('fmo',`data-i="${f.i}"`)}</div>`).join('')||`<div class="fle">${all.length?'Ничего не нашлось':`<b>Здесь пусто</b>${window.PHONE?'Нажми':'Перетащи файлы прямо сюда или нажми'} «Добавить файлы»`}</div>`}</div>
 <p class="mu">${x.f.length?`Занято ${mb(x.f.reduce((s,f)=>s+f.s,0))}. `:''}${syC()?'Файлы общие для телефона и компьютера, до 25 МБ каждый.':`Файлы лежат только в этом браузере на этом ${window.PHONE?'телефоне':'компьютере'}.`}${own&&!all.length?' <button class="lk inl" data-a="fdd">Удалить папку</button>':''}</p></div></div>`};
/* положить файлы */
async function addF(list,k,quiet,fd=page==='sub'&&FDS.includes(arg[1])?arg[1]:''){
 const x=fls(),ids=[];k=k||'etc';let n=0,bad=0;for(const b of list){const o=x.f.find(f=>f.k===k&&f.n===b.name&&f.s===b.size);if(o){ids.push(o.i);continue}const i=Date.now().toString(36)+(n+bad);if(list.length>3&&!quiet)toast(`Кладу ${n+1} из ${list.length}`);try{await db('file:'+i,b);x.f.push({i,n:b.name,s:b.size,k,...(fd?{fd}:{})});ids.push(i);n++}catch(e){console.warn(b.name,e);bad++}}
 flsP(x);IX=null;if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
 if(quiet){if(bad)toast('Файл не сохранился, браузеру не хватило места');return ids}
 toast(n?`Положил ${plural(n,'файл','файла','файлов')} в папку «${dirN(k)}»`:bad?'Файл не сохранился, браузеру не хватило места':'Такие файлы тут уже есть');if(page==='sub'&&/^(aud|res)$/.test(arg[1]))go(`sub/${k}/dop`);else if(page==='fil'||page==='sub')draw(1)}
/* куда класть: открытая папка, а в «Все файлы» предмет по имени файла */
const intoD=f=>page==='sub'&&S[arg[0]]?arg[0]:page==='fil'&&arg[0]&&arg[0]!=='old'&&dirs().some(d=>d[0]===arg[0])?arg[0]:(ACT.find(s=>norm(f.name).includes(norm(s.short)))||{k:'etc'}).k;
/* открыть: картинки, PDF, видео в новой вкладке, Word текстом прямо тут, остальное скачать */
async function openF(i){
 const x=fls(),f=x.f.find(f=>f.i===i);if(!f)return;const w=VIEW.test(f.n)?window.open('','_blank'):null;if(f.nw){delete f.nw;flsP(x);if(page==='fil'||page==='sub')draw(1)}
 try{const b=await fBlob(i);if(!b)throw new Error('нет файла');const e=f.n.split('.').pop().toLowerCase();
  if(w){w.location.href=URL.createObjectURL(e==='txt'?new Blob([await readDoc(f.n,await b.arrayBuffer())],{type:'text/plain;charset=utf-8'}):new Blob([b],{type:MIME[e]}));return}
  if(e==='md'){const t=await b.text();return dlg(`<h2>${esc(f.n.replace(/\.md$/i,''))}</h2><div class="dcv rdr">${md(t)}</div><div class="ch cn"><button class="btn o" data-a="fdl" data-i="${i}">Скачать</button></div>`,'900px')}if(/^docx?$/.test(e)){let t='';try{t=await readDoc(f.n,await b.arrayBuffer())}catch(q){console.warn(q)}if(t.trim())return dlg(`<h2>${esc(f.n.replace(/\.docx?$/i,''))}</h2><div class="ch cn" style="margin:0 0 18px"><button class="btn" data-a="fdl" data-i="${i}">Скачать для Word</button><button class="btn o" data-a="ftt" data-i="${i}">Сделать из него тест</button></div><div class="dcv">${fmt(t.replace(/\n{3,}/g,'\n\n'))}</div>`,'900px')}
  save(b,f.n)}
 catch(e){if(w)w.close();console.warn(e);toast(navigator.onLine===false&&syC()?'Этого файла ещё нет на устройстве, нужен интернет':'Файл не открылся. Удали его и положи ещё раз')}}
const save=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)};

/* ===== из Platonus ===== */
const HASD=typeof window.showDirectoryPicker==='function';let PLW=null;
async function rdDir(h,p=''){const o=[];for await(const c of h.values()){if(c.kind==='directory'){if(c.name!=='.tmp')o.push(...await rdDir(c,p+c.name+'/'))}else o.push({p:(p+c.name).normalize('NFC'),f:await c.getFile()})}return o}
async function pickD(cb=inPl){
 if(!HASD){const i=document.createElement('input');i.type='file';i.webkitdirectory=true;i.onchange=()=>cb([...i.files].map(f=>({f,p:(f.webkitRelativePath||f.name).normalize('NFC')})));return i.click()}
 let h;try{h=await showDirectoryPicker({id:'plfiles',mode:'read'})}catch(e){return e.name==='AbortError'?0:toast('Браузер не дал открыть папку')}await db('dir',h).catch(()=>{});toast('Читаю папку');cb(await rdDir(h))}
async function inPl(l,q){
 const x=l.filter(e=>e.f.name==='studyplay-files.json').sort((a,b)=>a.p.length-b.p.length)[0];if(!x)return toast('Это не та папка. Нужна «Файлы курсов», она лежит рядом с программой');
 let j;try{j=JSON.parse((await x.f.text()).replace(/^\ufeff/,''));if(j.format!=='studyplay-files'||!Array.isArray(j.files))throw 0}catch(e){return toast('Список файлов не прочитался. Скачай файлы программой ещё раз')}
 const by={};l.forEach(e=>by[e.p]=e.f);PLW={j,by,root:x.p.slice(0,-x.f.name.length)};const F=fls(),ss=[...new Set(j.files.map(f=>f.subject))].filter(s=>!pastK(s));if(q){ss.forEach(s=>{if(!(s in F.map)){const k=plK(s);F.map[s]=k&&S[k].done?'':plF(F,s)}});flsP(F)}if(q||ss.every(s=>s in F.map))return plGo(q);
 dlg(`<h2>Какие предметы положить в тумбочку?</h2><div class="plq">${ss.map((s,i)=>{const k=plK(s),on=s in F.map?F.map[s]:!(k&&S[k].done);return`<label><input type="checkbox" data-pl="${i}"${on?' checked':''}><span>${esc(s)}</span><small>${plural(j.files.filter(f=>f.subject===s).length,'файл','файла','файлов')}${k&&S[k].done?', уже сдан':''}</small></label>`}).join('')}</div><div class="ch cn"><button class="btn g" data-a="plok">Положить</button></div>`,'600px');PLW.ss=ss}
const plK=kByName;
/* папка предмета, а если такого предмета на сайте нет, своя новая */
const plF=(F,s)=>{let k=plK(s);if(!k){const d=F.d.find(d=>d[1]===s);if(d)k=d[0];else{k='p'+(F.d.length+1)+Date.now().toString(36);F.d.push([k,s])}}return k};
async function plGo(quiet){
 const{j,by,root}=PLW,F=fls(),first=!F.taken,todo=j.files.filter(f=>F.map[f.subject]&&!pastK(f.subject)&&f.sha256&&!F.del[f.sha256]);let n=0,miss=0;PLW=null;
 for(const e of todo){const sha=String(e.sha256).toLowerCase(),k=F.map[e.subject],o=F.f.find(f=>f.sha===sha&&f.k===k),sec=[].concat(e.sections||[]),ti=[].concat(e.titles||[]);if(o){o.sec=sec;o.ti=ti;continue}const b=by[(root+e.path).normalize('NFC')];if(!b){miss++;continue}
  if(!quiet)toast(`Кладу ${n+1} из ${todo.length}`);const i=sha.slice(0,16)+k;try{await db('file:'+i,b)}catch(q){console.warn(q);toast('Браузеру не хватило места');break}F.f.push({i,sha,n:e.name||b.name,s:b.size,k,sec,ti,...(first?{}:{nw:1})});n++;if(n%10===0)flsP(F)}
 F.taken=j.taken||iso(new Date());flsP(F);IX=null;if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
 if(!quiet)toast(n?`Готово, новых файлов: ${n}`:miss?'Файлов из списка в папке не оказалось':'Нового нет');if(page==='fil'||page==='sub')draw(1);return n}
/* материалы к лабораторным: от группы и из Platonus */
const labF=k=>FILES.filter(f=>f.k===k&&f.kind==='task').map(f=>f1(f,k)).join('')+subF(k,1);
/* файлы предмета: из Platonus по разделам, потом свои. Новое из Platonus только добавляется, своё не трогает */
const LBS=['Лабораторные','Практические','СРС'];
function subF(k,lab,only){const hu=new Set(Object.values(store('hwf')||{}).flat()),l=fls().f.filter(f=>f.k===k),pl=l.filter(f=>f.sha),me=l.filter(f=>!f.sha&&!hu.has(f.i)),R=['Силлабус','Лекции','Практические','Лабораторные','СРС'],sc=[...new Set(pl.flatMap(f=>(f.sec||[]).length?f.sec:['Другое']))].sort((a,b)=>(R.indexOf(a)+99)%99-(R.indexOf(b)+99)%99).filter(x=>LBS.includes(x)===!!lab),row=f=>`<button class="f2" data-a="fop" data-i="${f.i}"><i class="bx ${fIco({name:f.n})}"></i><span>${esc(f.n.replace(/\.(pdf|docx?|txt|pptx?)$/i,''))}</span>${f.nw?'<em>новое</em>':''}</button>`,box=(t,a,o)=>a.length?`<details${o||a.some(f=>f.nw)?' open':''}><summary>${esc(t)}<b>${a.length}</b></summary>${a.sort((x,y)=>x.n.localeCompare(y.n,'ru',{numeric:true})).map(row).join('')}</details>`:'';
 const pr=sc.map(x=>box(x,pl.filter(f=>(f.sec||[]).length?f.sec.includes(x):x==='Другое'),pl.length<7)).join('');if(lab||only)return pr;
 return box('Мои файлы',me,1)+pr+`<div class="fadd"><button class="btn o" data-a="fad"><i class="bx bx-plus"></i> Добавить</button><button class="btn o" data-a="fpl">Из Platonus</button></div>`}
Object.assign(AC,{
 fse(e){fS=e.v;draw(1)},
 fmo(e,ev,b){mnu(b,[...(KEY()&&RDF.test((fls().f.find(f=>f.i===e.i)||{n:''}).n)?[['message-rounded-dots','Спросить помощника',`data-a="aifq" data-i="${e.i}"`]]:[]),['download','Скачать',`data-a="fdl" data-i="${e.i}"`],...(page==='sub'?[['folder-open','Папка в предмете',`data-a="fdm" data-i="${e.i}"`]]:[]),['folder',page==='sub'?'Другой предмет':'Переложить',`data-a="fmv" data-i="${e.i}"`],['trash','Удалить',`data-a="fdx" data-i="${e.i}"`]])},
 fmv(e){const f=fls().f.find(f=>f.i===e.i);if(f)dlg(`<h2>Переложить в папку</h2><div class="k-plq2">${dirs().filter(d=>d[0]!=='old').map(d=>`<button data-a="fmt" data-i="${f.i}" data-v="${d[0]}" aria-pressed="${d[0]===f.k}"><b>${esc(d[1])}</b></button>`).join('')}</div>`,'420px')},fmt(e){$('#dlg').close();moveF(e.i,e.v)},fop(e){openF(e.i)},async fdl(e){const f=fls().f.find(f=>f.i===e.i),b=await fBlob(e.i).catch(()=>null);b?save(b,f.n):toast('Файл не нашёлся')},
 async ftt(e){const f=fls().f.find(f=>f.i===e.i),b=await fBlob(e.i);$('#dlg').close();addOwn(f.n,await b.arrayBuffer(),null,f.k)},
 fad(){pickFile('',f=>{const k=intoD(f[0]);addF(f,k)},1)},
 fdx(e){const f=fls().f.find(f=>f.i===e.i);ask('Удалить файл?',esc(f.n),'Удалить',async()=>{const x=fls();x.f=x.f.filter(y=>y.i!==e.i);if(f.sha)x.del[f.sha]=1;flsP(x);IX=null;await db('file:'+e.i,null);draw(1)})},
 fold(){const l=fls().f.filter(oldF);if(l.length)ask('Удалить файлы прошлого семестра?',`${plural(l.length,'файл','файла','файлов')}, ${mb(l.reduce((s,f)=>s+f.s,0))}. Вернуть их будет нельзя.`,'Удалить все',async()=>{const x=fls();x.f=x.f.filter(f=>!oldF(f));l.forEach(f=>{if(f.sha)x.del[f.sha]=1});flsP(x);IX=null;for(const f of l)await db('file:'+f.i,null);toast('Удалено');go('fil')})},
 fdn(){dlg('<h2>Новая папка</h2><form id="fdf" class="ch cn"><input class="sel" name="n" maxlength="40" required aria-label="Название папки" placeholder="Например: Курсовая"><button class="btn g">Создать</button></form>','480px');$('#fdf input').focus()},
 fdd(){const x=fls();x.d=x.d.filter(d=>d[0]!==arg[0]);flsP(x);go('fil')},
 async fpl(){const h=HASD?await db('dir').catch(()=>null):null;if(h)try{if(await h.queryPermission({mode:'read'})==='granted'||await h.requestPermission({mode:'read'})==='granted'){toast('Проверяю папку');return inPl(await rdDir(h))}}catch(e){console.warn(e)}AC.fph()},
 fph(){dlg(`<h2>Файлы из Platonus</h2><ol class="stp"><li>Программа «Сборщик» скачает файлы курсов и передаст сюда. Пароль остаётся в ней.<br><button class="btn" data-a="prg" data-v="files">Взять файлы</button></li><li>Или выбери папку «Файлы курсов» сам. Она лежит рядом с программой.<br><button class="btn g" data-a="fpd">Выбрать папку</button></li></ol><p class="mu">В следующий раз хватит одной кнопки: папка запомнится, добавится только новое.</p>`,'600px')},
 fpd(){$('#dlg').close();pickD()},plok(){const F=fls();$$('[data-pl]').forEach(c=>{const s=PLW.ss[c.dataset.pl];F.map[s]=c.checked?plF(F,s):''});flsP(F);$('#dlg').close();plGo()}
});
const newDir=n=>{n=n.trim();if(!n)return;const x=fls(),k='d'+Date.now().toString(36);x.d.push([k,n]);flsP(x);$('#dlg').close();go('fil/'+k)},moveF=(i,k)=>{const x=fls(),f=x.f.find(f=>f.i===i);if(f){f.k=k;flsP(x);draw(1);toast('Переложил в «'+dirN(k)+'»')}};
