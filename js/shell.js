'use strict';
/* Окно поверх комнаты, меню Platonus, поиск, диалоги.
   Адреса: sch | sub/предмет | sub/предмет/lec|task/тема | sub/предмет/open | tst | run | gra | fil/папка | set/раздел | adm/раздел | umk map cal plan tran hw aud */
let R3=null,path='',page='',arg=[],week='',full=false,wantF=0;
const PG={},AC={};                       /* страницы и действия: каждый файл добавляет свои */
const SEC=[['sch','Расписание'],['sub','Предметы'],['tst','Тесты'],['gra','Оценки'],['fil','Файлы'],['set','Настройки']];
/* название в полосе окна и какой значок меню горит */
const PN={own:['Загрузить свой тест',4],sch:['Расписание',0],gra:['Журнал оценок',1],tran:['Транскрипт',1],cal:['Академический календарь',0],plan:['Индивидуальный учебный план',0],aud:['Учебная аудитория',0],sub:['Предметы',2],umk:['УМКД',2],fil:['Файлы',2],hw:['Задания',5],tst:['Тестирование',3],run:['Тестирование',3],set:['Настройки',6],adm:['Админ',6],map:['Карта сайта',-1]};

/* ===== полоса окна ===== */
const IEX='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.400" aria-hidden="true"><path d="M4 9.500V4h5.500M14.500 4H20v5.500M20 14.500V20h-5.500M9.500 20H4v-5.500"/></svg>',ICO='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.400" aria-hidden="true"><path d="M9.500 4v5.500H4M20 9.500h-5.500V4M14.500 20v-5.500H20M4 14.500h5.500V20"/></svg>';
const HOMN=window.TB?'Главная':'Комната';
function bar(){const fs=window.TB?!!document.fullscreenElement:full;$('#wb').innerHTML=`<button class="wbk" data-go=""${window.TB&&page==='home'?' style="visibility:hidden"':''}><i class="bx bx-chevron-left"></i>${HOMN}</button><b class="wbt">${trs((PN[page]||[''])[0])}</b><button class="wi" data-a="find" aria-label="Поиск" title="Поиск по сайту"><i class="bx bx-search"></i></button><button class="wi" data-a="full" aria-label="${fs?'Уменьшить':'На весь экран'}" title="${fs?'Уменьшить':'На весь экран'}">${fs?ICO:IEX}</button>${window.TB?'':'<button class="wi" data-go="" aria-label="Закрыть" title="Закрыть (Esc)"><i class="bx bx-x" style="font-size:30px"></i></button>'}`}
function setFull(v,real){
 full=v;document.body.classList.toggle('full',v);bar();if(R3)R3.mode(page?(v?0:2):1);
 if(real){if(v&&!document.fullscreenElement&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});else if(!v&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})}}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&full&&byBtn){byBtn=false;setFull(false)}hudFs()});
const hudFs=()=>{const b=$('#hud .hfs');if(b)b.innerHTML=document.fullscreenElement?ICO:IEX};
let byBtn=false;AC.full=()=>{byBtn=!full;setFull(!full,1)};
AC.hfs=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>toast('Браузер не разрешил полный экран'))};

/* ===== меню Platonus ===== */
const X1='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" aria-hidden="true">';
const MI=[X1+'<rect x="2" y="3" width="20" height="14" rx="1"/><path d="M12 5.500v9M5 7.500h4.500M5 10h4.500M5 12.500h4.500M14.500 7.500H19M14.500 10H19M14.500 12.500H19M9 17l-2 4h10l-2-4"/></svg>','<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M1 4c4-1 7-1 10 1v16c-3-2-6-2-10-1zM23 4c-4-1-7-1-10 1v16c3-2 6-2 10-1z"/></svg>','<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="15" cy="5" r="3.500"/><path d="M9 14c0-3 2-5 6-5s6 2 6 5zM1 13h4v9H1zM6 14h5l4 2h5c2 0 2 2 0 3l-7 3-7-1z"/></svg>','<i class="bx bx-task"></i>',X1+'<rect x="2" y="4" width="20" height="13" rx="1"/><circle cx="12" cy="9" r="2"/><path d="M8.500 14c.5-2 2-2.500 3.500-2.500s3 .5 3.500 2.500M12 17v4M7 21h10"/></svg>','<i class="fas fa-users"></i>'];
/* меню как в Platonus, но каждая строка открывает нужное студенту */
const MN=[['Учебный процесс',['Расписание:sch','Журнал оценок:gra','Транскрипт:tran','Академический календарь:cal','Индивидуальный учебный план:plan','Учебная аудитория:aud']],['Учебные материалы',['Предметы:sub','УМКД:umk','Файлы:fil']],['Задания',['Мои задания:hw']],['Тестирование',['Выбрать тест:tst','Загрузить свой тест:own']],['Личные данные',['Мои данные:set/data','Настройки:set/view','Вид тестов:set/test','Клавиши:set/keys']],['Группа',['Предметы и расписание группы:adm']]];
const PLAT='https://platonus.kgu.kz/',lks=i=>MN[i][1].concat(i==1?ACT.map(s=>s.short+':sub/'+s.k):i==2?ACT.map(s=>s.short+':hw/'+s.k).concat([['add']]):[]).map(x=>{if(x[0]==='add')return'<button class="lk" data-a="hwn">Добавить задание</button>';const[a,b]=x.split(':');return`<button class="lk" data-go="${b}"${b===path||b===page&&!arg.length?' aria-current="page"':''}>${a}</button>`}).join('');
/* человек, как в Platonus, пока фото не поставили */
const AVA=n=>`<svg width="${n}" height="${n}" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill="#c7cbe0"/><circle cx="20" cy="16" r="8" fill="#111"/><path d="M5 42c0-11 7-16 15-16s15 5 15 16z" fill="#111"/></svg>`;
/* боковая панель: один значок, один раздел, без списков. На телефоне это нижняя панель, лишнее прячет css, а «Ещё» ведёт на главную */
const RL=[['sch','Расписание','<i class="bx bx-calendar"></i>','Пары'],['gra','Журнал оценок','<i class="bx bx-bar-chart-alt-2"></i>','Оценки'],['sub','Предметы','<i class="bx bx-chat"></i>','Предметы'],['tst','Тестирование','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.500"/><circle cx="12" cy="12" r="5"/><path d="M12 12l8-8M17.500 3.500V6.500H20.500"/></svg>','Тесты'],['own','Загрузить свой тест','<i class="bx bx-upload"></i>',''],['hw','Мои задания',MI[2],''],['set','Настройки','<i class="bx bx-cog"></i>',''],['','Ещё','<i class="bx bx-grid-alt"></i>','Ещё']];
$('#rail').innerHTML=`<button class="logo" data-go="set/data" aria-label="Мои данные" title="Мои данные">${AVA(48)}<span></span></button>`+RL.map((m,i)=>`<button class="r r${i}"${i<6?` style="top:${108+i*46}px"`:''} data-go="${m[0]}" aria-label="${m[1]}">${m[2]}<span>${m[1]}</span><small>${m[3]}</small></button>`).join('');
const news=()=>FILES.filter(f=>f.isNew),nnew=()=>news().length+(GI.news||[]).filter(n=>n.isNew).length;
const nav=()=>`<div class="nav"><button class="btn" data-go="map"><i class="bx bx-sitemap" style="font-size:18px;vertical-align:-3px;margin-right:4px"></i>Карта сайта</button><span class="lang">${[['kz','KZ'],['ru','RU'],['en','EN']].map(l=>`<button data-a="lang" data-v="${l[0]}"${LG===l[0]?' class="on"':''}>${l[1]}</button>`).join('|')}</span>${SET.cat?`<button class="i" data-a="pan" aria-label="Кот учёный" title="Кот учёный">${X1}<path d="M9 22v-4H7c-1.500 0-2-.7-2-2v-3l-2-1 2-3c0-4 3-7 7-7 5 0 8 3 8 7 0 3-1.500 4.500-3 6v7"/></svg></button>`:''}<a class="i" href="${PLAT}" target="_blank" rel="noopener" aria-label="Почта в Platonus"><i class="bx bx-envelope"></i></a><button class="i" data-a="bell" aria-label="Уведомления"><i class="bx bx-bell"></i>${nnew()?`<b>${nnew()}</b>`:''}</button><button class="ava" data-go="set/data" aria-label="Мои данные">${AVA(40)}</button></div>`;
const bc=t=>`<div class="bc">ГЛАВНАЯ<i class="bx bx-chevron-right"></i><b>${t}</b></div>`,foot='<div class="pf">Не официальный сайт. Вид как в Platonus</div>',shell=b=>nav()+`<div class="cont">${b}</div>`+foot;
const wait='<div class="wait"><span>Загружаю</span></div>';
const seg=(a,cur,l,cls='')=>`<div class="seg ${cls}" role="group">${l.map(x=>`<button data-a="${a}" data-v="${x[0]}" aria-pressed="${String(x[0])===String(cur)}">${x[1]}</button>`).join('')}</div>`;

/* ===== сообщения и диалоги ===== */
let tT;const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>e.classList.remove('on'),3200)};
const X='<button class="dx" data-a="cls" aria-label="Закрыть">×</button>',dlg=(h,w)=>{const d=$('#dlg');d.style.width=w||'';d.innerHTML=X+h;if(!d.open)d.showModal();if(LG!=='ru')trDom(d)};
let yes=null;const ask=(t,sub,ok,f,no='Отмена')=>{yes=f;dlg(`<h2>${esc(t)}</h2>${sub?`<p style="text-align:center">${sub}</p>`:''}<div class="ch cn"><button class="btn g" data-a="yes">${ok}</button><button class="btn o" data-a="cls">${no}</button></div>`,'520px')};
const closeAll=()=>{['#pan','#side','#shade','#pop','#fnd'].forEach(s=>$(s).classList.remove('on'));$$('#rail .r').forEach(b=>b.classList.remove('on'))};
/* карточка рядом с нажатым местом */
const popAt=(b,h,w=340)=>{const r=b.getBoundingClientRect(),p=$('#pop');p.style.width=w+'px';p.innerHTML=h;let x=r.right+10;if(x+w>innerWidth-8)x=r.left-w-10;if(x<8)x=Math.max(8,Math.min(innerWidth-w-8,r.left));p.style.left=x+'px';p.style.top=Math.max(8,Math.min(r.top,innerHeight-p.offsetHeight-14))+'px';p.classList.add('on')};
Object.assign(AC,{
 side(){closeAll()},none(){},cls(){$('#dlg').close()},yes(){$('#dlg').close();const f=yes;yes=null;if(f)f()},
 bell(){const n=news(),a=GI.news||[];dlg(`<h2>Уведомления</h2>${a.map(x=>`<div class="ann"><b>${esc(x.title||'Объявление')}</b><p>${esc(x.text).replace(/\n/g,'<br>')}</p><small>${esc(x.date||'')}</small></div>`).join('')}${n.length?`<h3>Новые файлы</h3>${n.map(f=>`<button class="lk" data-go="sub/${f.k}">${esc(S[f.k].short)}: ${esc(f.name)}</button>`).join('')}`:a.length?'':'<p style="text-align:center">Нового пока нет</p>'}`,'560px');a.forEach(x=>{x.isNew=false;setSeen('n:'+x.id)})},
 lang(e){LG=e.v;store('lang',LG==='ru'?null:LG);rail();bar();draw(1)}
});
const rail=()=>{$('#rail .logo span').textContent=(SET.name||'').split(' ')[0]||trs('Студент');$$('#rail .r').forEach((b,i)=>{const t=trs(RL[i][1]);b.setAttribute('aria-label',t);b.querySelector('span').textContent=t;b.querySelector('small').textContent=trs(RL[i][3])})};

/* ===== поиск по всему сайту: лампа на столе или лупа вверху окна ===== */
let fi=0,fr=[],IX=null;
const IDX=()=>{const o=[];[['Расписание','sch','пары неделя'],['Предметы','sub','полка книги лекции'],['Тесты','tst','тестирование вопросы'],['Оценки','gra','журнал баллы рейтинг'],['Настройки','set','вид тема звук комната'],['УМКД','umk','материалы'],['Карта сайта','map','меню'],['Академический календарь','cal','недели сессия каникулы рубежный'],['Задания','hw','домашка дз срс лабы срок'],['Транскрипт','tran','gpa баллы'],['Файлы','fil','тумбочка папки лабы'],['Загрузить свой тест','own','файл word docx'],['Админ','adm','изменить расписание']].forEach(x=>o.push([x[0],'раздел',x[2],()=>go(x[1])]));
 EXA.forEach(x=>x.at>Date.now()&&o.push([(x.kind==='ЭКЗ'?'Экзамен: ':'Консультация: ')+S[x.k].name,`${whenS(x.at)} в ${T[x.r].start}, ауд. ${aud(x.room)}`,S[x.k].short+' аудитория '+x.teacher,()=>{week=x.w;go('sch')}]));
 ACT.forEach(s=>{o.push([s.name,'предмет',s.short,()=>go('sub/'+s.k)]);s.topics.forEach(t=>t.s&&o.push([t.t,`${s.short}, тема ${t.n}`,'лекция',()=>go(`sub/${s.k}/lec/${t.n}`)]));mainT().filter(m=>m.e.k===s.k).forEach(m=>o.push(['Тест: '+s.name,m.n?qN(m.n):m.t,s.short,()=>startT(m.e)]));if(s.open)o.push(['Устные вопросы: '+s.short,plural(s.open,'вопрос','вопроса','вопросов'),s.name,()=>go(`sub/${s.k}/open`)])});
 FILES.forEach(f=>o.push([f.name,S[f.k].short+', файл',f.note||'',()=>{seeFile(f);window.open(encodeURI(f.path||f.url),'_blank','noopener')}]));
 fls().f.forEach(f=>o.push([f.n,'мой файл, '+dirN(f.k),'тумбочка',()=>openF(f.i)]));
 const s={};SCH.tpl.forEach(l=>{const q=l.teacher+l.room+l.k+l.kind;if(!s[q]&&l.teacher){s[q]=1;o.push([l.teacher,`${S[l.k].short}, ${KT[l.kind]}, ауд. ${aud(l.room)}, ${D[l.d].toLowerCase()} ${T[l.r].start}`,'аудитория преподаватель',()=>go(S[l.k].done?'sch':'sub/'+l.k)])}});
 return o.map(x=>[norm(x[0]),norm(x.slice(0,3).join(' ')),x])};
/* окончания не важны: «топология звезда» найдёт и «топологии «звезда»» */
const stm=v=>norm(v).split(' ').filter(Boolean).map(w=>w.length>6?w.slice(0,-2):w.length>4?w.slice(0,-1):w);
const findIn=v=>{const n=stm(v);IX=IX||IDX();return n.length?IX.map(x=>n.every(w=>x[1].includes(w))?[x[0].startsWith(n[0])?0:x[0].includes(n[0])?1:2,x[2]]:null).filter(Boolean).sort((a,b)=>a[0]-b[0]).map(x=>x[1]):IX.map(x=>x[2])};
/* забыл переключить раскладку: rtif -> кеша */
const LAY=Object.fromEntries([...`qwertyuiop[]asdfghjkl;'zxcvbnm,.`].map((c,i)=>[c,'йцукенгшщзхъфывапролджэячсмитьбю'[i]])),ruL=v=>v.toLowerCase().replace(/./g,c=>LAY[c]||c);
/* внутри лекций и вопросов: подгружаем, когда поиск открыли */
let TX=null;
async function loadTX(){if(TX)return;TX=[];for(const s of ACT)try{const d=await learn(s.k);d.lec.forEach(t=>t.secs.forEach((x,i)=>{const w=plain(x.md).replace(/[#|]+/g,' ').replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\s+/g,' ');TX.push({n:norm(x.t+' '+w),w,l:`${s.short}, тема ${t.n}: ${x.t}`,f:async()=>{await go(`sub/${s.k}/lec/${t.n}`);AC.sec({i})}})}));
  if(s.q)(await quizOf(s.k)).forEach(q=>TX.push({q:1,n:norm(plain(q.q)+' '+q.v[0]),w:plain(q.q).replace(/\s+/g,' '),l:`${s.short}, вопрос. Ответ: ${plain(q.v[0])}`,f:()=>dlg(`<div class="qz"><div class="qq">${fmt(q.q)}</div><div class="qas">${q.v.map((v,i)=>`<div class="qa ${i?'z':'y'}"><span>${fmt(v)}</span></div>`).join('')}</div>${q.why?`<div class="why">${md(q.why)}</div>`:''}</div>`,'760px')}))}catch(e){console.warn(e)}
 if($('#fnd').classList.contains('on'))find($('#fnd input').value)}
const cutW=(t,w)=>{const i=t.toLowerCase().replace(/ё/g,'е').indexOf(w);let a=Math.max(0,i-30),b=a+110;if(a)a=t.indexOf(' ',a)+1;if(b<t.length)b=t.lastIndexOf(' ',b);return(a?'…':'')+t.slice(a,b)+(b<t.length?'…':'')};
const inTX=v=>{const n=stm(v);if(!TX||norm(v).length<3)return[];const a=TX.filter(x=>n.every(w=>x.n.includes(w))),r=x=>n.every(w=>norm(x.l).includes(w))?0:1;a.sort((x,y)=>r(x)-r(y));return a.filter(x=>!x.q).slice(0,5).concat(a.filter(x=>x.q).slice(0,6)).map(x=>[cutW(x.w,n[0]),x.l,'',x.f])};
function find(v){const run=q=>{const a=findIn(q);return a.slice(0,q.trim()?7:12).concat(inTX(q))};fr=run(v);if(!fr.length&&/[a-z]/i.test(v))fr=run(ruL(v));if(v.trim()&&KEY())fr.push(['Спросить кота: '+v.trim(),'ответит ИИ','',()=>{AC.pan();say(v.trim())}]);fi=0;list()}
const list=()=>{$('#fnd ul').innerHTML=fr.map((x,i)=>`<li class="${i===fi?'on':''}" data-a="fgo" data-i="${i}"><span>${esc(x[0])}<small>${esc(x[1])}</small></span></li>`).join('')||'<p>Ничего не нашёл. Попробуй предмет, тему, аудиторию или фамилию.</p>';const o=$('#fnd li.on');if(o)o.scrollIntoView({block:'nearest'})};
function openFind(){closeAll();IX=null;$('#fnd').classList.add('on');const i=$('#fnd input');i.value='';find('');i.focus();setTimeout(()=>i.focus(),30);loadTX()}
AC.find=()=>openFind();AC.fgo=e=>{const x=fr[e.i];closeAll();if(x)x[3]()};
