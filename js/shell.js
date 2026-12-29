'use strict';
/* Окно поверх комнаты, меню Platonus, поиск, диалоги.
   Адреса: sch | sub/предмет | sub/предмет/lec|task/тема | sub/предмет/open | tst | run | gra | fil/папка | set/раздел | adm/раздел | umk map cal plan tran hw aud */
let R3=null,path='',page='',arg=[],week='',full=false,wantF=0;
const PG={},AC={};                       /* страницы и действия: каждый файл добавляет свои */
const SEC=[['sch','Расписание'],['sub','Предметы'],['tst','Тесты'],['gra','Оценки'],['fil','Файлы'],['set','Настройки']];
/* название в полосе окна и какой значок меню горит */
const PN={own:['Свои тесты',3],sch:['Расписание',0],gra:['Журнал оценок',1],tran:['Транскрипт и GPA',1],cal:['Академический календарь',0],plan:['Индивидуальный учебный план',0],aud:['Учебная аудитория',0],sub:['Предметы',2],umk:['УМКД',2],lek:['Мои лекции',2],fil:['Файлы',5],hw:['Задания',5],tst:['Тестирование',3],run:['Тестирование',3],set:['Настройки',4],adm:['Админ',4],map:['Карта сайта',5],kons:['Консул',4],les:['Расписание',0]};
/* куда ведёт «назад» */
const upP=()=>{const x=typeof xUp==='function'&&xUp();if(x)return x;if(page==='own'||page==='run')return'tst';if(page==='les')return'sch';if(page==='lek'&&arg[0]){const n=nts()[arg[0]],k=n?n.k:arg[1];return arg[1]&&n?'lek/'+arg[0]:S[k]?`sub/${k}/lek`:'lek'}if(page==='kons'&&!inBar().includes('kons'))return'set/more';if(/\/cards$/.test(path))return'tst/ready/'+arg[0];if(page==='tst'&&arg[0]==='weak')return'tst/ready/'+arg[1];if(/^sub\/[^/]+\/top$/.test(path))return'umk';const a=path.split('/');return a.length>1?a.slice(0,-1).join('/').replace(/\/(lec|task)$/,'/top'):phM()?inBar().includes(page)?null:onHome().includes(page)?HUB():inBar().includes(PAR[page])?PAR[page]:HUB():''};

/* ===== полоса окна ===== */
const IEX='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.400" aria-hidden="true"><path d="M4 9.500V4h5.500M14.500 4H20v5.500M20 14.500V20h-5.500M9.500 20H4v-5.500"/></svg>',ICO='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.400" aria-hidden="true"><path d="M9.500 4v5.500H4M20 9.500h-5.500V4M14.500 20v-5.500H20M4 14.500h5.500V20"/></svg>';
const HOMN=window.TB?'Назад':'Комната';
/* на телефоне в шапке название вкладки настроек, а не слово «Настройки» */
const ttlP=()=>page==='set'&&arg[0]?(STB.concat(MOR).find(x=>x[0]===arg[0])||['','Настройки'])[1]:(PN[page]||[''])[0];
function bar(){if(phM()){const u=upP();$('#wb').innerHTML=`${u!=null?`<button class="wbk" data-go="${u}" aria-label="Назад"><i class="bx bx-chevron-left"></i></button>`:''}<b class="wbt">${trs(ttlP())}</b>${panOn()?`<button class="wi" data-a="pan" aria-label="Кот учёный"><i class="bx bx-message-rounded-dots"></i></button>`:''}<button class="wi" data-a="find" aria-label="Поиск"><i class="bx bx-search"></i></button>`;return}const fs=window.TB?!!document.fullscreenElement:full;$('#wb').innerHTML=`<button class="wbk" data-go="${window.TB&&upP()||''}"${window.TB&&page===STP()?' style="visibility:hidden"':''}><i class="bx bx-chevron-left"></i>${HOMN}</button><b class="wbt">${trs((PN[page]||[''])[0])}</b><button class="wi" data-a="find" aria-label="Поиск" title="Поиск по сайту"><i class="bx bx-search"></i></button><button class="wi" data-a="full" aria-label="${fs?'Уменьшить':'На весь экран'}" title="${fs?'Уменьшить':'На весь экран'}">${fs?ICO:IEX}</button>${window.TB?'':'<button class="wi" data-go="" aria-label="Закрыть" title="Закрыть (Esc)"><i class="bx bx-x" style="font-size:30px"></i></button>'}`}
function setFull(v,real){
 full=v;document.body.classList.toggle('full',v);bar();if(R3)R3.mode(page?(v?0:2):1);
 if(real){if(v&&!document.fullscreenElement&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});else if(!v&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})}}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&full&&byBtn){byBtn=false;setFull(false)}hudFs()});
const hudFs=()=>{const b=$('#hud .hfs');if(b)b.innerHTML=document.fullscreenElement?ICO:IEX};
let byBtn=false;AC.full=()=>{byBtn=!full;setFull(!full,1)};
AC.hfs=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>toast('Браузер не разрешил полный экран'))};

/* ===== меню Platonus ===== */
const X1='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" aria-hidden="true">';
/* значки меню Platonus, нарисованы заново: монитор с книгой, книга, монитор с шестерёнкой */
const X2='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',MSH=X2+'<path stroke-width="2.300" d="M4 3h16a1.700 1.700 0 0 1 1.700 1.700v10.900a1.700 1.700 0 0 1-1.700 1.700H4a1.700 1.700 0 0 1-1.700-1.700V4.700A1.700 1.700 0 0 1 4 3zM7 21.700h10M10 17.500q0 2.600-1.400 4.100M14 17.500q0 2.600 1.400 4.100"/><path stroke-width="1.300" d="M12 14.900V7.800q0-2.200-2.300-2.200H5.600v7.300h4.100q2.300 0 2.300 2zM12 14.900V7.800q0-2.200 2.300-2.200h4.100v7.300h-4.100q-2.300 0-2.300 2z"/></svg>',MBK='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M.8 2.900C3.600 1.300 8.400 1 11.300 3.200v18.700C8.300 20.200 4 20.200.8 21.500zM23.200 2.900C20.400 1.300 15.600 1 12.700 3.200v18.700c3-1.700 7.300-1.700 10.500-.4z"/></svg>',MST=X2+'<path stroke-width="1.500" d="M3 2.500h18A1.600 1.600 0 0 1 22.600 4v12.300A1.600 1.600 0 0 1 21 17.900H3a1.600 1.600 0 0 1-1.600-1.600V4A1.600 1.600 0 0 1 3 2.500zM1.600 14.700h20.800M12 18v3M5.500 21.600h13"/><circle cx="12" cy="8.700" r="2.300" stroke-width="1.700"/><circle cx="12" cy="8.700" r="3.700" stroke-width="1.800" stroke-linecap="butt" stroke-dasharray="1.500 1.406"/></svg>';
const MI=[MSH,MBK,'<i class="bx bx-note"></i>','<i class="bx bx-task"></i>',MST,'<i class="fas fa-users"></i>'];
/* меню как в Platonus, но каждая строка открывает нужное студенту */
const MN=[['Учебный процесс',['Расписание:sch','Журнал оценок:gra','Транскрипт:tran','Академический календарь:cal','Индивидуальный учебный план:plan','Учебная аудитория:aud']],['Учебные материалы',['Предметы:sub','УМКД:umk','Файлы:fil']],['Задания',['Мои задания:hw']],['Тестирование',['Готовые тесты:tst/ready','Свои тесты:own']],['Личные данные',['Мои данные:set/data','Вид сайта:set/view','Тесты:set/test','Ещё настройки:set/more']],['Группа',['Предметы и расписание группы:adm']]];
const PLAT='https://platonus.kgu.kz/',lks=i=>MN[i][1].concat(i==1?ACT.map(s=>s.short+':sub/'+s.k):i==2?ACT.map(s=>s.short+':hw/'+s.k).concat([['add']]):[]).map(x=>{if(x[0]==='add')return'<button class="lk" data-a="hwn">Добавить задание</button>';const[a,b]=x.split(':');return`<button class="lk" data-go="${b}"${b===path||b===page&&!arg.length?' aria-current="page"':''}>${a}</button>`}).join('');
/* человек, как в Platonus, пока фото не поставили */
const AVA=n=>`<svg width="${n}" height="${n}" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill="#c7cbe0"/><circle cx="20" cy="16" r="8" fill="#111"/><path d="M5 42c0-11 7-16 15-16s15 5 15 16z" fill="#111"/></svg>`;
/* боковая панель и нижняя панель телефона: js/menu.js */
const news=()=>FILES.filter(f=>f.isNew),nnew=()=>news().length+(GI.news||[]).filter(n=>n.isNew).length;
const nav=()=>`<div class="nav"><button class="nmp" data-go="map"><i class="bx bx-sitemap"></i>Карта сайта</button><span class="lang">${[['kz','KZ'],['ru','RU'],['en','EN']].map(l=>`<button data-a="lang" data-v="${l[0]}"${LG===l[0]?' class="on"':''}>${l[1]}</button>`).join('|')}</span><button class="i" data-a="find" aria-label="Поиск по сайту" title="Поиск по сайту"><i class="bx bx-search"></i></button>${panOn()?`<button class="i" data-a="pan" aria-label="Кот учёный" title="Кот учёный${SET.kcat?', клавиша '+keyN(SET.kcat):''}"><i class="bx bx-message-rounded-dots"></i></button>`:''}<button class="i" data-a="bell" aria-label="Уведомления" title="Уведомления"><i class="bx bx-bell"></i>${nnew()?`<b>${nnew()}</b>`:''}</button><button class="ava" data-a="ava" aria-label="Меню">${AVA(40)}</button></div>`;
const bc=(...t)=>`<div class="bc">${homOn()?`<button data-go="${homP()}">ГЛАВНАЯ</button>`:''}${t.map((x,i)=>(i||homOn()?'<i class="bx bx-chevron-right"></i>':'')+(Array.isArray(x)?`<button data-go="${x[1]}">${x[0]}</button>`:`<b>${x}</b>`)).join('')}</div>`,foot='<div class="pf">Не официальный сайт. Вид как в Platonus</div>',shell=b=>nav()+`<div class="cont">${b}</div>`+foot;
const wait='<div class="wait"><span>Загружаю</span></div>';
const seg=(a,cur,l,cls='')=>`<div class="seg ${cls}" role="group">${l.map(x=>`<button data-a="${a}" data-v="${x[0]}" aria-pressed="${String(x[0])===String(cur)}">${x[1]}</button>`).join('')}</div>`;

/* ===== сообщения и диалоги ===== */
let tT;const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>e.classList.remove('on'),Math.max(3200,t.length*65))};
const X='<button class="dx" data-a="cls" aria-label="Закрыть">×</button>',dlg=(h,w)=>{const d=$('#dlg');d.className='';d.style.width=w||'';d.innerHTML=X+h;if(!d.open)d.showModal();if(LG!=='ru')trDom(d)};
let yes=null;const ask=(t,sub,ok,f,no='Отмена')=>{yes=f;dlg(`<h2>${esc(t)}</h2>${sub?`<p style="text-align:center">${sub}</p>`:''}<div class="ch cn"><button class="btn g" data-a="yes">${ok}</button><button class="btn o" data-a="cls">${no}</button></div>`,'520px')};
const closeAll=()=>{['#pan','#side','#shade','#pop','#fnd'].forEach(s=>$(s).classList.remove('on'));$$('#rail .r').forEach(b=>b.classList.remove('on'))};
/* одна кнопка «ещё» вместо ряда значков: [значок, подпись, data-…] */
const dots=(a,x)=>`<button class="fb" data-a="${a}" ${x} aria-label="Ещё" title="Ещё"><i class="bx bx-dots-vertical-rounded"></i></button>`,mnu=(b,l)=>popAt(b,`<div class="avm">${l.map(x=>`<button ${x[2]}><i class="bx bx-${x[0]}"></i><span>${x[1]}</span></button>`).join('')}</div>`,232,1);
/* карточка рядом с нажатым местом */
const popAt=(b,h,w=340,dn)=>{const r=b.getBoundingClientRect(),p=$('#pop');p.style.width=w+'px';p.innerHTML=h;if(dn){const h1=p.offsetHeight;p.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';p.style.top=(r.bottom+8+h1>innerHeight-8?Math.max(8,r.top-h1-8):r.bottom+8)+'px';p.classList.add('on');if(LG!=='ru')trDom(p);return}let x=r.right+10;if(x+w>innerWidth-8)x=r.left-w-10;if(x<8)x=Math.max(8,Math.min(innerWidth-w-8,r.left));p.style.left=x+'px';p.style.top=Math.max(8,Math.min(r.top,innerHeight-p.offsetHeight-14))+'px';p.classList.add('on')};
Object.assign(AC,{
 side(){closeAll()},none(){},cls(){$('#dlg').close()},yes(){$('#dlg').close();const f=yes;yes=null;if(f)f()},
 bell(){const n=news(),a=GI.news||[];dlg(`<h2>Уведомления</h2>${a.map(x=>`<div class="ann"><b>${esc(x.title||'Объявление')}</b><p>${esc(x.text).replace(/\n/g,'<br>')}</p><small>${esc(x.date||'')}</small></div>`).join('')}${n.length?`<h3>Новые файлы</h3>${n.map(f=>`<button class="lk" data-go="sub/${f.k}">${esc(S[f.k].short)}: ${esc(f.name)}</button>`).join('')}`:a.length?'':'<p style="text-align:center">Нового пока нет</p>'}`,'560px');a.forEach(x=>{x.isNew=false;setSeen('n:'+x.id)})},
 ava(e,ev,b){popAt(b,`<div class="avm"><button data-go="set"><i class="bx bx-cog"></i><span>Настройки</span></button><button data-a="imp"><i class="fas fa-arrows-rotate"></i><span>Взять из Platonus</span></button><a href="${PLAT}" target="_blank" rel="noopener"><i class="bx bx-link-external"></i><span>Открыть Platonus</span></a><button data-a="hfs"><i class="bx bx-fullscreen"></i><span>На весь экран</span></button></div>`,232,1)},
 lang(e){LG=e.v;store('lang',LG==='ru'?null:LG);rail();bar();draw(1)}
});

/* ===== поиск по всему сайту: лампа на столе или лупа вверху окна ===== */
let fi=0,fr=[],IX=null;
const IDX=()=>{const o=[];[['Расписание','sch','пары неделя'],['Предметы','sub','полка книги лекции'],['Мои лекции','lek','конспекты почерк тетрадь'],['Тестирование','tst','тесты вопросы'],['Журнал оценок','gra','оценки баллы рейтинг'],['Настройки','set','вид тема звук комната'],['УМКД','umk','материалы лекции темы'],['Карта сайта','map','меню'],['Академический календарь','cal','недели сессия каникулы рубежный'],['Задания','hw','домашка дз срс лабы срок'],['Транскрипт и GPA','tran','gpa баллы кредиты перевод на следующий курс средний'],['Файлы','fil','тумбочка папки лабы'],['Свои тесты','own','загрузить свой тест файл word docx'],['Админ','adm','изменить расписание']].forEach(x=>o.push([x[0],'раздел',x[2],()=>go(x[1])]));
 EXA.forEach(x=>x.at>Date.now()&&o.push([(x.kind==='ЭКЗ'?'Экзамен: ':'Консультация: ')+S[x.k].name,`${whenS(x.at)} в ${tS(x).start}, ауд. ${aud(x.room)}`,S[x.k].short+' аудитория '+x.teacher,()=>{week=x.w;go('sch')}]));
 ACT.forEach(s=>{o.push([s.name,'предмет',s.short,()=>go('sub/'+s.k)]);s.topics.forEach(t=>t.s&&o.push([t.t,`${s.short}, тема ${t.n}`,'лекция',()=>go(`sub/${s.k}/lec/${t.n}`)]));mainT().filter(m=>m.e.k===s.k).forEach(m=>o.push(['Тест: '+s.name,m.n?qN(m.n):m.t,s.short,()=>startT(m.e)]));if(s.open)o.push(['Устные вопросы: '+s.short,plural(s.open,'вопрос','вопроса','вопросов'),s.name,()=>go(`sub/${s.k}/open`)])});
 FILES.forEach(f=>o.push([f.name,S[f.k].short+', файл',f.note||'',()=>{seeFile(f);window.open(encodeURI(f.path||f.url),'_blank','noopener')}]));
 fls().f.forEach(f=>o.push([f.n,'мой файл, '+dirN(f.k),'тумбочка',()=>openF(f.i)]));
 const s={};SCH.tpl.forEach(l=>{const q=l.teacher+l.room+l.k+l.kind;if(!s[q]&&l.teacher){s[q]=1;o.push([l.teacher,`${S[l.k].short}, ${KT[l.kind]}, ауд. ${aud(l.room)}, ${D[l.d].toLowerCase()} ${tS(l).start}`,'аудитория преподаватель',()=>go(S[l.k].done?'sch':'sub/'+l.k)])}});
 {const N=nts();lkL().forEach(i=>o.push([N[i].t||'Лекция',(S[N[i].k]?S[N[i].k].short+', ':'')+'моя лекция','конспект лекция',()=>go('lek/'+i)]))}
 if(typeof xIdx==='function')xIdx(o);return o.map(x=>[norm(x[0]),norm(x.slice(0,3).join(' ')),x])};
/* окончания не важны: «топология звезда» найдёт и «топологии «звезда»» */
const stm=v=>norm(v).split(' ').filter(Boolean).map(w=>w.length>6?w.slice(0,-2):w.length>4?w.slice(0,-1):w);
const findIn=v=>{const n=stm(v);IX=IX||IDX();return n.length?IX.map(x=>n.every(w=>x[1].includes(w))?[x[0].startsWith(n[0])?0:x[0].includes(n[0])?1:2,x[2]]:null).filter(Boolean).sort((a,b)=>a[0]-b[0]).map(x=>x[1]):IX.map(x=>x[2])};
/* забыл переключить раскладку: rtif -> кеша */
const LAY=Object.fromEntries([...`qwertyuiop[]asdfghjkl;'zxcvbnm,.`].map((c,i)=>[c,'йцукенгшщзхъфывапролджэячсмитьбю'[i]])),ruL=v=>v.toLowerCase().replace(/./g,c=>LAY[c]||c);
/* внутри лекций и вопросов: подгружаем, когда поиск открыли */
let TX=null,txP=null;
const loadTX=()=>txP=txP||loadT0();
async function loadT0(){TX=[];for(const s of ACT.filter(s=>!s.my))try{const d=await learn(s.k);d.lec.forEach(t=>t.secs.forEach((x,i)=>{const w=plain(x.md).replace(/[#|]+/g,' ').replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\s+/g,' ');TX.push({k:s.k,n:norm(x.t+' '+w),w,l:`${s.short}, тема ${t.n}: ${x.t}`,f:async()=>{await go(`sub/${s.k}/lec/${t.n}`);AC.sec({i})}})}));
  if(s.q)(await quizOf(s.k)).forEach(q=>TX.push({q:1,k:s.k,y:q.why||'',n:norm(plain(q.q)+' '+q.v[0]),w:plain(q.q).replace(/\s+/g,' '),l:`${s.short}, вопрос. Ответ: ${plain(q.v[0])}`,f:()=>dlg(`<div class="qz"><div class="qq">${fmt(q.q)}</div><div class="qas">${q.v.map((v,i)=>`<div class="qa ${i?'z':'y'}"><span>${fmt(v)}</span></div>`).join('')}</div>${q.why?`<div class="why">${md(q.why)}</div>`:''}</div>`,'760px')}))}catch(e){console.warn(e)}
 if($('#fnd').classList.contains('on'))find($('#fnd input').value)}
const cutW=(t,w)=>{const i=t.toLowerCase().replace(/ё/g,'е').indexOf(w);let a=Math.max(0,i-30),b=a+110;if(a)a=t.indexOf(' ',a)+1;if(b<t.length)b=t.lastIndexOf(' ',b);return(a?'…':'')+t.slice(a,b)+(b<t.length?'…':'')};
const inTX=v=>{const n=stm(v);if(!TX||norm(v).length<3)return[];const a=TX.filter(x=>n.every(w=>x.n.includes(w))),r=x=>n.every(w=>norm(x.l).includes(w))?0:1;a.sort((x,y)=>r(x)-r(y));return a.filter(x=>!x.q).slice(0,5).concat(a.filter(x=>x.q).slice(0,6)).map(x=>[cutW(x.w,n[0]),x.l,'',x.f])};
function find(v){const run=q=>{const a=findIn(q);return a.slice(0,q.trim()?7:12).concat(inTX(q))};fr=run(v);if(!fr.length&&/[a-z]/i.test(v))fr=run(ruL(v));if(v.trim()&&KEY())fr.push(['Спросить помощника: '+v.trim(),'ответит ИИ','',()=>{AC.pan();say(v.trim())}]);fi=0;list()}
const list=()=>{$('#fnd ul').innerHTML=fr.map((x,i)=>`<li class="${i===fi?'on':''}" data-a="fgo" data-i="${i}"><span>${esc(x[0])}<small>${esc(x[1])}</small></span></li>`).join('')||'<p>Ничего не нашёл. Попробуй предмет, тему, аудиторию или фамилию.</p>';const o=$('#fnd li.on');if(o)o.scrollIntoView({block:'nearest'})};
function openFind(){closeAll();IX=null;$('#fnd').classList.add('on');const i=$('#fnd input');i.value='';find('');i.focus();setTimeout(()=>i.focus(),30);loadTX()}
AC.find=()=>openFind();AC.fgo=e=>{const x=fr[e.i];closeAll();if(x)x[3]()};
