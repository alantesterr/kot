'use strict';
/* Меню, которое человек собирает сам: боковая панель на компьютере, нижняя на телефоне, порядок предметов, блоки «Главной».
   Первый раздел панели открывается при входе на сайт. «Главная» сначала выключена, её можно добавить как любой другой раздел.
   store('mnp') телефон и store('mnc') компьютер: {o:[разделы по порядку], off:[скрытые]}. '|' это черта: выше неё низ экрана, ниже список в «Настройках».
   store('hbo'): {o:[блоки], off:[], on:[]}. store('so'): предметы по порядку */
/* раздел: полное название, значок на компьютере (Platonus), подпись и значок на телефоне (StudyPlay) */
const bxI=n=>`<i class="bx bx-${n}"></i>`,SX={
 home:['Главная',bxI('home'),'Главная','home'],sch:['Расписание',MSH,'Расписание','calendar'],gra:['Журнал оценок','<i class="fas fa-graduation-cap"></i>','Оценки','bar-chart-alt-2'],
 sub:['Предметы',MBK,'Предметы','folder'],tst:['Тестирование',bxI('task'),'Тесты','check-double'],hw:['Задания',bxI('note'),'Задания','note'],fil:['Файлы',bxI('file'),'Файлы','file'],
 lek:['Мои лекции',bxI('pencil'),'Лекции','pencil'],umk:['УМКД',bxI('book-open'),'УМКД','book-open'],cal:['Академический календарь',bxI('calendar'),'Календарь','calendar'],tran:['Транскрипт и GPA',bxI('layer'),'GPA','layer'],
 plan:['Индивидуальный учебный план',bxI('list-ul'),'План','list-plus'],aud:['Учебная аудитория',bxI('video'),'Аудитория','users'],own:['Свои тесты',bxI('upload'),'Свои тесты','upload'],kons:['Консул',bxI('group'),'Консул','group'],
 map:['Карта сайта',bxI('sitemap'),'Все разделы','sitemap'],set:['Настройки',MST,'Настройки','cog']};
const MNP={o:['home','sch','gra','sub','tst','set','|','lek','hw','fil','umk','cal','map','tran','plan','aud','own','kons'],off:['home','lek','tran','plan','aud','own','kons']},
 MNC={o:['home','sch','gra','sub','lek','tst','set','hw','fil','umk','cal','tran','plan','aud','own','kons','map'],off:['home','lek','hw','fil','umk','cal','tran','plan','aud','own','kons','map']};
const mnK=()=>phM()?'mnp':'mnc',BARN=5;
/* один раз: «Мои лекции» теперь внутри предмета, из собранного раньше меню их убираем. Вернуть: Настройки, Меню */
if(!store('lk52')){['mnp','mnc'].forEach(k=>{const s=store(k);if(s&&!(s.off||[]).includes('lek'))store(k,{...s,off:(s.off||[]).concat('lek')})});store('lk52',1)}
/* раскрывашка «Ещё»: сама помнит, открыта ли она */
const MRO={},more=(k,b,n='',t='Ещё')=>`<details class="mre" data-m="${k}"${MRO[k]?' open':''}><summary><span>${t}</span>${n?`<em>${n}</em>`:''}<i class="bx bx-chevron-down"></i></summary>${b}</details>`;
document.addEventListener('toggle',e=>{const m=e.target.dataset&&e.target.dataset.m;if(m)MRO[m]=e.target.open},true);
/* порядок с учётом разделов, которых в сохранённом ещё не было */
/* в комнате (index.html) «Главной» нет: там сама комната */
function mnG(){const ph=phM(),d0=ph?MNP:MNC,d={o:d0.o.filter(x=>x!=='home'||window.TB).concat(SET.xon&&SX.ext?['ext']:[]),off:d0.off.filter(x=>x!=='home'||window.TB)},s=store(mnK())||d0,o=[...new Set((s.o||[]).filter(x=>x==='|'?ph:d.o.includes(x)))],nw=d.o.filter(x=>!o.includes(x)),off=(s.off||[]).filter(x=>d.o.includes(x)&&x!=='set').concat(s===d0?[]:nw.filter(x=>d.off.includes(x)));
 return{o:o.concat(nw),off:[...new Set(off)]}}
const inBar=()=>{const m=mnG(),i=m.o.indexOf('|');return(i<0?m.o:m.o.slice(0,i)).filter(x=>!m.off.includes(x)).slice(0,phM()?BARN:14)},onHome=()=>{const m=mnG(),b=inBar();return m.o.filter(x=>x!=='|'&&!m.off.includes(x)&&!b.includes(x))};
/* где на телефоне лежит то, что не поместилось вниз, и что открывается первым */
const HUB=()=>inBar().includes('home')?'home':'set',STP=()=>inBar()[0]||'sch',homOn=()=>!window.TB||inBar().includes('home'),homP=()=>window.TB?'home':'';
/* сохранить: настройки всегда внизу экрана, больше пяти туда не помещается */
function mnS(o,off){o=o.slice();off=off.slice();if(!window.TB){const h=store(mnK());if(!h||(h.o||[]).includes('home')){o.unshift('home');if(!h||(h.off||[]).includes('home'))off.push('home')}}
 if(phM()){if(o.indexOf('set')>o.indexOf('|')){o=o.filter(x=>x!=='set');o.splice(o.indexOf('|'),0,'set');toast('Настройки всегда остаются внизу экрана')}
  const vis=()=>o.slice(0,o.indexOf('|')).filter(x=>!off.includes(x));if(vis().length>BARN){while(vis().length>BARN){const x=vis().filter(x=>x!=='set'&&x!==off.k).pop();o=o.filter(y=>y!==x);o.splice(o.indexOf('|')+1,0,x)}toast(`Внизу помещается пять, поэтому «${SX[o[o.indexOf('|')+1]][2]}» теперь в настройках`)}}
 store(mnK(),{o,off});rail();chrome()}
/* какой значок горит: сам раздел или тот, внутри которого он лежит */
const PAR={own:'tst',run:'tst',les:'sch',umk:'sub',lek:'sub',tran:'gra',cal:'sch',plan:'sch',aud:'sch',adm:'set',kons:'set'};
const railC=()=>{const b=inBar(),q=page==='sub'&&arg[1]==='cards'&&b.includes('tst')?'tst':page&&(b.includes(page)?page:phM()&&onHome().includes(page)?HUB():b.includes(PAR[page])?PAR[page]:phM()?HUB():'');$$('#rail .r').forEach(x=>x.classList.toggle('cur',!!q&&x.dataset.s===q))};
const rail=()=>{const l=inBar();$('#rail').style.setProperty('--n',l.length);$('#rail').innerHTML=`<button class="logo" data-go="" aria-label="${trs(window.TB?SX[STP()][0]:HOMN)}" title="${trs(window.TB?SX[STP()][0]:HOMN)}">${CATP}</button>`+l.map((s,i)=>{const x=SX[s],t=trs(x[0]);return`<button class="r" data-s="${s}" style="--i:${i}" data-go="${s}" aria-label="${t}"><em>${x[1]}</em>${bxI(x[3])}<span>${t}</span><small>${trs(x[2])}</small></button>`}).join('');railC()};

/* ===== список, который можно перетаскивать: тянуть за точки, с клавиатуры стрелками ===== */
const DGS={};/* кто сохраняет порядок: имя списка -> функция(порядок) */
const dgR=(i,ic,t,s,r='')=>`<li data-i="${esc(i)}"><button class="dgh" aria-label="Переставить: ${esc(t)}" title="Тяни, чтобы переставить"><i class="bx bx-grid-vertical"></i></button>${ic}<span><b>${esc(t)}</b>${s?`<small>${esc(s)}</small>`:''}</span>${r}</li>`,dgT=(a,i,on,t)=>`<button class="sw" role="switch" data-a="${a}" data-i="${i}" aria-checked="${!!on}" aria-label="Показывать: ${esc(t)}"><i></i></button>`;
const dgL=(n,b)=>`<ul class="dgl" data-d="${n}">${b}</ul>`,dgO=ul=>[...ul.children].map(x=>x.dataset.i);
let DG=null;
/* соседи плавно уступают место */
const dgF=(ul,f,me)=>{const l=[...ul.children].filter(x=>x!==me),a=l.map(x=>x.getBoundingClientRect().top);f();if(calm)return;l.forEach((x,i)=>{const d=a[i]-x.getBoundingClientRect().top;if(!d)return;x.style.transition='none';x.style.transform=`translateY(${d}px)`;x.getBoundingClientRect();x.style.transition='transform .18s';x.style.transform=''})};
document.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('.dgh');if(!h||e.button)return;e.preventDefault();h.focus({preventScroll:true});const li=h.closest('li');try{h.setPointerCapture(e.pointerId)}catch(x){}DG={li,h,ul:li.parentNode,y:e.clientY,s:$('#page').scrollTop,p:e.pointerId,was:dgO(li.parentNode).join(),cy:e.clientY};li.classList.add('drag');dgA()});
function dgM(){const g=DG,li=g.li,b=$('#page'),off=()=>g.cy-g.y+(b.scrollTop-g.s);li.style.transform=`translateY(${off()}px)`;const r=li.getBoundingClientRect(),m=r.top+r.height/2,p=li.previousElementSibling,n=li.nextElementSibling,mid=x=>{const q=x.getBoundingClientRect();return q.top+q.height/2};
 const mv=(x,after)=>{const t=li.offsetTop;dgF(g.ul,()=>after?x.after(li):x.before(li),li);g.y+=li.offsetTop-t;li.style.transform=`translateY(${off()}px)`};
 if(p&&m<mid(p)+4&&r.top<p.getBoundingClientRect().top+p.offsetHeight/2)mv(p,0);else if(n&&r.bottom>n.getBoundingClientRect().top+n.offsetHeight/2)mv(n,1)}
/* у края экрана список сам прокручивается */
function dgA(){if(!DG)return;const b=$('#page'),r=b.getBoundingClientRect(),d=DG.cy<r.top+60?-7:DG.cy>r.bottom-60?7:0;if(d&&DG.mv){b.scrollTop+=d;dgM()}requestAnimationFrame(dgA)}
document.addEventListener('pointermove',e=>{if(!DG||e.pointerId!==DG.p)return;DG.cy=e.clientY;DG.mv=1;dgM()});
const dgE=()=>{const g=DG;if(!g)return;DG=null;g.li.classList.remove('drag');g.li.style.transition=calm?'none':'transform .18s';g.li.style.transform='';const o=dgO(g.ul);if(o.join()!==g.was)DGS[g.ul.dataset.d](o)};
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,dgE));
document.addEventListener('keydown',e=>{const h=e.target.closest&&e.target.closest('.dgh'),d=e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0;if(!h||!d)return;e.preventDefault();e.stopImmediatePropagation();const li=h.closest('li'),ul=li.parentNode,n=d<0?li.previousElementSibling:li.nextElementSibling;if(!n)return;const i=li.dataset.i,k=ul.dataset.d;dgF(ul,()=>d<0?n.before(li):n.after(li),li);DGS[k](dgO(ul));const b=$(`.dgl[data-d="${k}"] li[data-i="${CSS.escape(i)}"] .dgh`);if(b)b.focus()},true);

/* ===== блоки главной. Блок: название, пояснение, что рисует, где стоит на компьютере (m основная колонка, a узкая), d:0 сначала скрыт, fn какая функция его включает ===== */
const HB={
 tod:{t:'Что дальше',s:'Ближайшая пара или экзамен',i:'time',f:()=>todV(),c:'m'},
 lnk:{t:()=>phM()?'Разделы':'Быстрые ссылки',s:()=>phM()?'То, что не поместилось вниз':'Свои кнопки на разделы и сайты',i:'link',f:()=>phM()?lnkV():qlV(),c:'a'},
 cal:{t:'Календарь',s:'Экзамены, пары и свои события',i:'calendar',f:()=>calV(),c:'m'},
 hwb:{t:'Задания',s:'Что сдать в первую очередь',i:'note',f:()=>hwbV(),c:'a',d:0},
 grb:{t:'Оценки',s:'Итог по предметам одной строкой',i:'bar-chart-alt-2',f:()=>grbV(),c:'a',d:0},
 ntf:{t:'Уведомления',s:'Видно, только когда есть новое',i:'bell',f:()=>ntfV(),c:'a'},
 ann:{t:'Объявления',s:'От группы, когда они есть',i:'message-rounded-dots',f:()=>annV(),c:'a'}};
const HBO=['tod','cnt','goal','rep','pom','exd','lnk','cal','hwb','grb','ntf','ann'];
const hbT=x=>typeof x==='function'?x():x,hbG=()=>{const s=store('hbo')||{},a=HBO.filter(i=>HB[i]),o=(s.o||[]).filter(i=>HB[i]);return{o:o.length?o.concat(a.filter(i=>!o.includes(i))):a,off:s.off||[],on:s.on||[]}},hbL=()=>hbG().o.filter(i=>!HB[i].fn||SET[HB[i].fn]),hbOn=i=>{const s=hbG();return HB[i].d===0?s.on.includes(i):!s.off.includes(i)};
const hbSet=(i,v)=>{const s=hbG();s.off=s.off.filter(x=>x!==i);s.on=s.on.filter(x=>x!==i);(v?s.on:s.off).push(i);store('hbo',s)};
const lnkV=()=>`<nav class="card hml">${onHome().map(x=>`<button data-go="${x}">${bxI(SX[x][3])}<span>${SX[x][2]}</span><i class="bx bx-chevron-right"></i></button>`).join('')}</nav>`;
const hwbV=()=>{const l=hwL().filter(h=>!h.ok).slice(0,4);return`<section class="card ntc"><header><h2>Задания</h2><button class="lk" data-a="hwn">Добавить</button></header>${l.map(h=>`<button data-go="hw"><span>${esc(h.text)}<small>${[h.subject,h.due?'сдать '+whenS(dt(h.due)):''].filter(Boolean).map(esc).join(', ')}</small></span></button>`).join('')||'<p class="mu">Всё сдано</p>'}</section>`};
const grbV=()=>{const G=gr(),a=gpa(),l=SUBS.filter(s=>rate(G[s.k])!=null);return`<section class="card ntc grb"><header><h2>Оценки</h2><button class="lk" data-go="gra">Журнал</button></header>${l.map(s=>{const t=total(G[s.k]),r=rate(G[s.k]);return`<button data-go="gra"><span>${esc(s.name)}</span><b class="num ${gMc(t==null?r:t)}">${f2(t==null?r:t)}</b></button>`}).join('')||'<p class="mu">Пока пусто</p>'}${a?`<p class="mu">Средний итог ${f2(a.avg)}, GPA ${a.gpa.toFixed(2)}</p>`:''}</section>`};
/* цель, повторение и таймер: без «Главной» стоят вверху «Тестов» */
const fnB=()=>{if(window.TB&&homOn())return'';const l=HBO.filter(i=>HB[i]&&HB[i].fn&&SET[HB[i].fn]).map(i=>HB[i].f()).join('');return l?`<div class="fnb">${l}</div>`:''};
if(window.TB){
 PN.home=['Главная',5];
 PG.home=()=>{const l=hbL().filter(hbOn).map(i=>{try{return[HB[i].c,HB[i].f()]}catch(e){console.error(i,e);return['m','']}}).filter(x=>x[1]),j=c=>l.filter(x=>!c||x[0]===c).map(x=>x[1]).join(''),e='<button class="lk hme" data-go="set/menu">Настроить главную</button>';
  return phM()?`<div class="hm">${j()}${e}</div>`:shell(`<h1 class="hi">Добро пожаловать${SET.name?', '+esc(SET.name):''}</h1><div class="hm2"><div>${j('m')}</div><aside>${j('a')}${e}</aside></div>`)}}

/* ===== страница «Меню» в настройках ===== */
DGS.menu=o=>{mnS(o,mnG().off);draw(1)};
DGS.home=o=>{const s=hbG();s.o=o.concat(s.o.filter(i=>!o.includes(i)));store('hbo',s)};
DGS.subj=o=>{store('so',o);IX=null;draw(1)};
const mnV=()=>{const ph=phM(),m=mnG(),lk=t=>`<i class="bx bx-lock-alt dgk" title="${t}" aria-label="${t}"></i>`;
 return`<h2>${ph?'Панель внизу':'Панель слева'}</h2><p class="mu">${ph?`Тяни за точки. Что выше черты, стоит внизу экрана, остальное лежит ${HUB()==='home'?'на главной':'в настройках'}. Первый раздел открывается при входе.`:'Тяни за точки, чтобы поменять порядок. Выключателем раздел можно убрать или добавить. Первый открывается при входе.'}</p>
 ${dgL('menu',m.o.map(x=>x==='|'?`<li class="dgs" data-i="|"><span>${HUB()==='home'?'Ниже: на главной':'Ниже: в настройках'}</span></li>`:dgR(x,`<em class="dgi">${ph?bxI(SX[x][3]):SX[x][1]}</em>`,ph?SX[x][2]:SX[x][0],x==='home'?'Своя страница из блоков, сначала выключена':'',x==='set'?lk('Этот раздел всегда на месте'):dgT('mnt',x,!m.off.includes(x),SX[x][0]))).join(''))}
 ${window.TB&&homOn()?`<h2>Блоки главной</h2><p class="mu">Какие блоки показывать и в каком порядке.</p>${dgL('home',hbL().map(i=>dgR(i,`<em class="dgi">${bxI(HB[i].i)}</em>`,hbT(HB[i].t),hbT(HB[i].s),dgT('hbt',i,hbOn(i),hbT(HB[i].t)))).join(''))}<p class="mu">Ещё блоки появятся, если включить их в <button class="lk inl" data-go="set/fun">Функциях</button>.</p>`:''}
 ${ACT.length>1?`<h2>Предметы</h2><p class="mu">${store('so')?'Стоят в твоём порядке.':'Сейчас первым идёт тот, где экзамен ближе.'}</p>${dgL('subj',order().map(k=>dgR(k,tgA(S[k],30),S[k].name,'')).join(''))}${store('so')?'<p><button class="lk inl" data-a="sox">Снова по ближайшему экзамену</button></p>':''}`:''}
 <div class="ch" style="margin-top:22px"><button class="btn o" data-a="mnx">Вернуть как было</button></div>`};
Object.assign(AC,{
 mnt(e){const m=mnG(),i=m.off.indexOf(e.i);i<0?m.off.push(e.i):m.off.splice(i,1);if(phM()&&e.i==='home'&&i>=0)m.o=['home'].concat(m.o.filter(x=>x!=='home'));m.off.k=e.i;mnS(m.o,m.off);draw(1)},
 hbt(e){hbSet(e.i,!hbOn(e.i));draw(1)},sox(){store('so',null);IX=null;draw(1)},
 mnx(){ask('Вернуть меню как было?','Порядок и видимость станут как в начале. Данные не изменятся.','Вернуть',()=>{store(mnK(),null);store('hbo',null);store('so',null);IX=null;rail();draw(1)})}
});
