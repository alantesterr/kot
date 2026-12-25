'use strict';
/* Функции по желанию: Настройки → Функции. Каждая включается своей галочкой, выключенная нигде не видна.
   Хранится на устройстве: rp повторение, st отмеченные, cd карточки, dy ответы по дням, pm таймер, ln заметки к парам */
const FN=[['Подготовка к экзамену',[
  ['fex','Пробный экзамен','Случайные вопросы с таймером. Кнопка стоит под каждым большим тестом',()=>sr('Сколько вопросов','',sg('exn',[[20,'20'],[30,'30'],[40,'40'],[50,'50']]),'sub')],
  ['fcard','Карточки','Вопрос, вспомнил ответ, проверил. Лежат в тестах предмета'],
  ['fstat','Слабые темы','Показывает, в каких темах ошибок больше, и даёт потренировать только их'],
  ['frep','Повторение по дням','Ошибка возвращается завтра, потом через 3, 7 и 16 дней, и обязательно до экзамена'],
  ['fstar','Отмечать вопросы','Звёздочка в тесте. Отмеченные можно решить отдельно'],
  ['fread','Читать вслух','Кнопка в лекциях и устных вопросах']]],
 ['Режим учёбы',[
  ['fgoal','Цель на день','Сколько вопросов решить за день и сколько дней подряд получается',()=>sr('Вопросов в день','',sg('goaln',[[20,'20'],[40,'40'],[60,'60'],[100,'100']]),'sub')],
  ['fpom','Таймер учёбы','Поработал, отдохнул. Идёт и тогда, когда ходишь по сайту',()=>sr('Работа и перерыв','',sg('pom',[['25/5','25 и 5'],['45/10','45 и 10'],['60/15','60 и 15']]),'sub')],
  ['fnote','Заметка к паре','Что задали, что взять с собой. Открой пару в расписании']]],
 ['Телефон',[['fswp','Листать вопросы пальцем','В тесте провёл влево, и открылся следующий вопрос']]]];
/* готовые наборы, чтобы не выбирать по одной */
const FNP={lite:['Просто',{fex:0,fcard:0,fstat:0,frep:0,fstar:0,fread:0,fgoal:0,fpom:0,fnote:1,fswp:0}],base:['Обычно',{fex:1,fcard:0,fstat:0,frep:0,fstar:0,fread:0,fgoal:0,fpom:0,fnote:1,fswp:0}],exam:['К экзамену',{fex:1,fcard:1,fstat:1,frep:1,fstar:1,fread:0,fgoal:1,fpom:0,fnote:1,fswp:0}],all:['Всё',{fex:1,fcard:1,fstat:1,frep:1,fstar:1,fread:1,fgoal:1,fpom:1,fnote:1,fswp:1}]};
const fnV=()=>{const cur=Object.keys(FNP).find(p=>Object.keys(FNP[p][1]).every(k=>!!SET[k]===!!FNP[p][1][k]));
 return`<p class="mu">Выбери набор или поставь галочки сам. Выключенное нигде не мешает. Цель, повторение и таймер появятся ${window.TB&&homOn()?'на главной':'вверху «Тестов»'}.</p>${seg('fnp',cur,Object.keys(FNP).map(p=>[p,FNP[p][0]]),'fnp')}${FN.filter(g=>g[0]!=='Телефон'||phM()).map(g=>`<h2>${g[0]}</h2>${g[1].map(f=>sr(f[1],f[2],sw(f[0],f[1]))+(SET[f[0]]&&f[3]?f[3]():'')).join('')}`).join('')}`};
AC.fnp=e=>{const p=FNP[e.v][1];for(const k in p)setv(k,p[k]);draw(1)};

/* ===== счёт по дням ===== */
const dayN=(t=Date.now())=>Math.round((day0(t)-day0('2026-01-01T12:00:00'))/864e5),dyG=()=>store('dy')||{};
function dyA(o){const a=dyG(),i=iso(new Date()),d=a[i]=a[i]||{};for(const k in o)d[k]=(d[k]||0)+o[k];const l=Object.keys(a).sort();while(l.length>120)delete a[l.shift()];store('dy',a)}
const dyD=n=>iso(dt(iso(new Date()),n)),goalOk=i=>((dyG()[i]||{}).n||0)>=SET.goaln,strk=()=>{let n=goalOk(dyD(0))?1:0;for(let i=1;goalOk(dyD(-i));i++)n++;return n};
const ringS=(p,t,s='')=>`<span class="rgs"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><circle class="v" cx="24" cy="24" r="21" style="${p>0?'':'opacity:0;'}stroke-dasharray:${Math.min(1,p)*131.95} 132"/></svg><b class="num">${t}${s?`<small>${s}</small>`:''}</b></span>`;
HB.goal={t:'Цель на день',s:'Сколько вопросов решено сегодня',i:'check',c:'a',fn:'fgoal',f(){const n=(dyG()[dyD(0)]||{}).n||0,s=strk(),w=[-6,-5,-4,-3,-2,-1,0].map(dyD);
 return`<section class="card gol">${ringS(n/SET.goaln,n,'из '+SET.goaln)}<div><h2>${n>=SET.goaln?'Цель на сегодня есть':'Цель на день'}</h2><p class="mu">${s>1?plural(s,'день','дня','дней')+' подряд':n?'Верно '+((dyG()[dyD(0)]||{}).ok||0)+' из '+n:'Решай любой тест, ответы посчитаются сами'}</p><div class="gow" aria-hidden="true">${w.map(i=>`<i style="--h:${Math.min(1,((dyG()[i]||{}).n||0)/SET.goaln)}" title="${i.slice(8)}.${i.slice(5,7)}: ${(dyG()[i]||{}).n||0}"></i>`).join('')}</div></div></section>`}};

/* ===== повторение: rp {где:{вопрос:[ступень, день]}} ===== */
const RIV=[1,3,7,16,35],rpG=()=>store('rp')||{},erS=k=>k[1]!=='|'?k:k[0]==='f'?(FILES.find(f=>f.path===k.slice(2))||{}).k||'':oK(ownL().find(o=>o.id==k.slice(2))||{});
/* k: предмет, 'f|файл' или 'o|свой тест' */
const erN=k=>k[1]!=='|'?'Вопросы по темам':k[0]==='f'?aNm(mainT().find(m=>m.e.p===k.slice(2))||{t:'Тест',e:{}}):(ownL().find(o=>o.id==k.slice(2))||{name:'Свой тест'}).name;
const erOk=k=>k[1]==='|'?k[0]==='f'?!!erS(k):ownL().some(o=>o.id==k.slice(2)):!!S[k]&&!S[k].done;
const due=k=>{const m=rpG()[k]||{},n=dayN();return Object.keys(m).filter(i=>m[i][1]<=n).concat(errs(k).filter(i=>!m[i]))};
function rpM(k,id,ok){const R=rpG(),m=R[k]=R[k]||{},x=m[id],n=dayN();
 if(!ok)m[id]=[0,n+1];else{if(!x&&!(Z&&Z.e.t==='rep')||x&&x[1]>n)return;const b=(x?x[0]:0)+1;if(b>=RIV.length)delete m[id];else{let d=n+RIV[b];const e=exOf(erS(k)),l=e?dayN(e.at)-1:0;if(e&&n<l&&d>l)d=l;m[id]=[b,d]}}
 if(!Object.keys(m).length)delete R[k];store('rp',R)}
const repL=k=>[...new Set(Object.keys(rpG()).concat(Object.keys(store('err')||{})))].filter(x=>erOk(x)&&(!k||erS(x)===k)).map(x=>[x,due(x).length]).filter(x=>x[1]);
/* вызывают markE и markQ: ответ на вопрос засчитан */
function ansM(k,id,ok){dyA(ok?{n:1,ok:1}:{n:1});rpM(k,id,ok);if(typeof xAns==='function')xAns(ok)}
HB.rep={t:'Повторить сегодня',s:'Вопросы, которым подошёл срок',i:'refresh',c:'a',fn:'frep',f(){const l=repL();return`<section class="card ntc"><header><h2>Повторить сегодня</h2></header>${l.map(x=>`<button data-a="run" data-t="rep" data-k="${esc(x[0])}"><span>${esc(S[erS(x[0])]?S[erS(x[0])].short:erN(x[0]))}<small>${esc(erN(x[0]))}</small></span><b class="num">${x[1]}</b></button>`).join('')||'<p class="mu">На сегодня всё повторено</p>'}</section>`}};

/* ===== отмеченные вопросы: st {где:{вопрос:1}} ===== */
const stG=k=>Object.keys((store('st')||{})[k]||{}),stH=i=>SET.fstar?`<button class="qst" data-a="qst" data-i="${i}" aria-pressed="${stG(Z.er||Z.k).includes(String(Z.ids[i]))}" aria-label="Отметить вопрос" title="Отметить вопрос"><i class="bx bx-star"></i></button>`:'';
AC.qst=(e,ev,b)=>{const a=store('st')||{},k=Z.er||Z.k,m=a[k]=a[k]||{},i=Z.ids[e.i];if(m[i])delete m[i];else m[i]=1;if(!Object.keys(m).length)delete a[k];store('st',a);b.setAttribute('aria-pressed',!!m[i])};

/* ===== строки «Ещё для подготовки» под тестами предмета ===== */
const cdSrc=k=>S[k].open||S[k].q||0;
function prepV(k){const s=S[k],r=[],ks=[k].concat(asg(k).filter(m=>m.e.t==='file').map(m=>erK(m.e))),row=(a,ic,t,x,n='')=>r.push(`<button ${a}>${bxI(ic)}<span>${t}<small>${x}</small></span>${n?`<b class="num">${n}</b>`:''}<i class="bx bx-chevron-right"></i></button>`);
 if(SET.frep)repL(k).forEach(x=>row(`data-a="run" data-t="rep" data-k="${esc(x[0])}"`,'refresh','Повторить сегодня',esc(erN(x[0])),x[1]));
 if(SET.fcard&&cdSrc(k)){const n=Object.keys((store('cd')||{})[k]||{}).length;row(`data-go="sub/${k}/cards"`,'layer','Карточки',n?`знаю ${n} из ${cdSrc(k)}`:plural(cdSrc(k),'вопрос','вопроса','вопросов'))}
 if(SET.fstat&&s.q&&s.topics.length)row(`data-go="tst/weak/${k}"`,'target-lock','Слабые темы','где ошибок больше');
 if(SET.fstar)ks.forEach(x=>{const n=stG(x).length;if(n)row(`data-a="run" data-t="star" data-k="${esc(x)}"`,'star','Отмеченные вопросы',esc(erN(x)),n)});
 return r.length?`<section class="card prp"><h4 class="h4">Ещё для подготовки</h4><nav class="hml">${r.join('')}</nav></section>`:''}

/* ===== слабые темы: ошибки и знание по темам, в том числе из экзаменационных файлов ===== */
async function weakV(k){const s=S[k],Q=await quizOf(k),st={},E=store('err')||{},K=store('kn')||{},put=(id,er,kn)=>{if(er)st[id]='e';else if(kn&&!st[id])st[id]='k'};
 Q.forEach(q=>put(q.id,(E[k]||{})[q.id],(K[k]||{})[q.id]));
 for(const m of asg(k).filter(m=>m.e.t==='file')){const x=erK(m.e);if(!E[x]&&!K[x])continue;try{(await fileX(k,m.e.p)).forEach(q=>q.bid&&put(q.bid,(E[x]||{})[q.id],(K[x]||{})[q.id]))}catch(e){console.warn(e)}}
 const l=s.topics.map(t=>{const q=Q.filter(q=>q.t===t.n);return{t,n:q.length,e:q.filter(q=>st[q.id]==='e').length,k:q.filter(q=>st[q.id]==='k').length}}).filter(x=>x.n).sort((a,b)=>b.e/b.n-a.e/a.n||a.k/a.n-b.k/b.n||a.t.n-b.t.n),any=l.some(x=>x.e||x.k);
 return shell(bc(['Тестирование','tst'],['Готовые','tst/ready'],[esc(s.short),'tst/ready/'+k],'Слабые темы')+`<section class="card tsc wkt"><h4 class="h4">Слабые темы</h4><p class="mu">${any?'Сверху темы, где ошибок больше. Нажми, чтобы потренировать только её.':'Пока ответов нет. Реши любой тест, и здесь станет видно, что подтянуть. Можно начать с любой темы.'}</p>${l.map(x=>`<button data-a="run" data-k="${k}" data-t="${x.t.n}"><b>${x.t.n}. ${esc(x.t.t)}</b><span class="wkb" aria-hidden="true"><i class="y" style="width:${x.k/x.n*100}%"></i><i class="n" style="width:${x.e/x.n*100}%"></i></span><small>${x.e||x.k?`знаю ${x.k}, ошибок ${x.e}, всего ${x.n}`:plural(x.n,'вопрос','вопроса','вопросов')}</small></button>`).join('')}</section>`)}

/* ===== карточки: cd {предмет:{карточка:1}} ===== */
let CD=null;
const cdK=()=>(store('cd')||{})[CD.k]||{},cdSet=(id,v)=>{const a=store('cd')||{},m=a[CD.k]=a[CD.k]||{};if(v)m[id]=1;else delete m[id];store('cd',a)};
function cdQ(){const kn=cdK();CD.q=shuf(CD.l.filter(x=>(!CD.t||x.t===CD.t)&&!kn[x.id]));CD.fl=false}
async function cardV(k){const s=S[k];if(!CD||CD.k!==k){const l=s.open?(await learn(k)).open.map((o,i)=>({id:'o'+i,t:o.t,f:inl(o.q),b:md(o.a)})):(await quizOf(k)).map(q=>({id:q.id,t:q.t,f:fmt(q.q)+(q.img?`<img class="qi2" src="${q.img}" alt="Рисунок к вопросу">`:''),b:`<p class="cdy">${fmt(q.v[0])}</p>${q.why?md(q.why):''}`}));CD={k,l,t:0};cdQ()}
 const c=CD.q[0],set=CD.l.filter(x=>!CD.t||x.t===CD.t),kn=cdK(),n=set.filter(x=>kn[x.id]).length,ts=s.topics.filter(t=>CD.l.some(x=>x.t===t.n));
 return`<div class="cdp" style="--c:${s.color}"><header class="rh"><button class="btn o" data-go="tst/ready/${k}"><i class="bx bx-chevron-left"></i> Назад</button><select id="cdt" aria-label="Тема"><option value="0">Все темы</option>${ts.map(t=>`<option value="${t.n}"${t.n===CD.t?' selected':''}>${t.n}. ${esc(t.t)}</option>`).join('')}</select><span class="cdn num">${n} из ${set.length}</span></header><div class="cdb"><i style="width:${set.length?n/set.length*100:0}%"></i></div>
 ${c?`<div class="cdw"><article class="cdc${CD.fl?' fl':''}" ${CD.fl?'':'data-a="cdf"'}><div class="cdf">${c.f}</div>${CD.fl?`<div class="cda">${c.b}</div>`:'<p class="cdh">Вспомни ответ и нажми</p>'}</article></div><div class="cdx">${CD.fl?'<button class="btn o" data-a="cdr" data-v="0">Не знаю</button><button class="btn g" data-a="cdr" data-v="1">Знаю</button>':'<button class="btn" data-a="cdf">Показать ответ</button>'}</div>`
 :`<div class="cdw"><div class="cde"><b>${set.length?'Все карточки пройдены':'Карточек нет'}</b><p>${set.length?`Знаешь ${n} из ${set.length}`:''}</p>${set.length?'<button class="btn" data-a="cd0">Пройти заново</button>':''}</div></div>`}</div>`}
Object.assign(AC,{cdf(){CD.fl=true;draw(1);const w=$('.cdw');if(w)w.scrollTop=0},cdr(e){const c=CD.q.shift();if(!c)return;cdSet(c.id,+e.v);dyA(+e.v?{n:1,ok:1}:{n:1});if(!+e.v)CD.q.splice(Math.min(4,CD.q.length),0,c);CD.fl=false;draw(1)},cd0(){const a=store('cd')||{},m=a[CD.k]||{};CD.l.forEach(x=>{if(!CD.t||x.t===CD.t)delete m[x.id]});store('cd',a);cdQ();draw(1)}});
const onCd=()=>page==='sub'&&arg[1]==='cards'&&CD&&CD.q[0];
document.addEventListener('change',e=>{if(e.target.id==='cdt'){CD.t=+e.target.value;cdQ();draw(1)}});
document.addEventListener('keydown',e=>{if(!onCd()||$('#dlg').open||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;if(!CD.fl&&(e.key===' '||e.key==='Enter')&&!e.target.closest('button')){e.preventDefault();AC.cdf()}else if(CD.fl&&e.key==='ArrowRight')AC.cdr({v:1});else if(CD.fl&&e.key==='ArrowLeft')AC.cdr({v:0})});
/* пальцем: карточка вправо «знаю», влево «не знаю»; в тесте влево следующий вопрос */
let sw0=null;
addEventListener('touchstart',e=>{sw0=null;const t=e.target;if(e.touches.length!==1||!t.closest||$('#dlg').open||t.closest('pre,table,select,input[type=text],.tw,.stt,#owl'))return;const c=t.closest('.cdc.fl'),q=SET.fswp&&live()&&!Z.all&&t.closest('.qz');if(c||q)sw0={x:e.touches[0].clientX,y:e.touches[0].clientY,c}},{passive:true});
addEventListener('touchmove',e=>{if(!sw0)return;const dx=e.touches[0].clientX-sw0.x,dy=e.touches[0].clientY-sw0.y;if(!sw0.h){if(Math.abs(dx)<12&&Math.abs(dy)<12)return;if(Math.abs(dx)<Math.abs(dy)*1.4)return void(sw0=null);sw0.h=1}sw0.d=dx;if(sw0.c){sw0.c.style.transform=`translateX(${dx}px) rotate(${dx/28}deg)`;sw0.c.dataset.s=Math.abs(dx)<60?'':dx>0?'y':'n'}},{passive:true});
addEventListener('touchend',()=>{const s=sw0;sw0=null;if(!s||!s.h)return;if(s.c){if(Math.abs(s.d)>90)return AC.cdr({v:s.d>0?1:0});s.c.style.transform='';s.c.dataset.s='';return}if(Math.abs(s.d)>70&&live()){const i=Z.i+(s.d<0?1:-1);if(i>=0&&i<Z.ids.length)AC.q({i})}});

/* ===== таймер учёбы: pm {e:конец, m:w|b, p:остаток на паузе} ===== */
let pmAu=null;const pmG=()=>store('pm'),pmN=()=>SET.pom.split('/').map(Number),pmLf=()=>{const s=pmG();return s?Math.max(0,s.p!=null?s.p:s.e-Date.now()):0};
const pmBp=()=>{try{const c=pmAu=pmAu||new(window.AudioContext||window.webkitAudioContext)();[0,.22,.44].forEach((t,i)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=[660,784,988][i];g.gain.setValueAtTime(.0001,c.currentTime+t);g.gain.exponentialRampToValueAtTime(.18,c.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+t+.2);o.connect(g).connect(c.destination);o.start(c.currentTime+t);o.stop(c.currentTime+t+.22)})}catch(e){}};
const pmB=()=>{const s=pmG();return!s?'<button class="btn" data-a="pms">Начать</button>':`<button class="btn" data-a="pmp">${s.p!=null?'Продолжить':'Пауза'}</button><button class="btn o" data-a="pmq">Закончить</button>`};
const pmR=()=>{const s=pmG(),[w,b]=pmN(),tot=(s&&s.m==='b'?b:w)*6e4;return ringS(s?pmLf()/tot:1,`<span class="pmt">${s?mmss(pmLf()):w+':00'}</span>`,s?s.m==='b'?'перерыв':s.p!=null?'пауза':'работа':'')};
HB.pom={t:'Таймер учёбы',s:'Работа и перерыв по очереди',i:'timer',c:'a',fn:'fpom',f(){const m=(dyG()[dyD(0)]||{}).m||0;return`<section class="card gol pom">${pmR()}<div><h2>Таймер учёбы</h2><p class="mu">${m?`Сегодня ${plural(m,'минута','минуты','минут')}`:`${pmN()[0]} минут работы, ${pmN()[1]} перерыв`}</p><div class="ch">${pmB()}</div></div></section>`}};
const pmU=()=>{if($('#page .pom'))draw(1);else if($('.pmd')){$('.pmd').innerHTML=pmD()}pmTk()},pmD=()=>`${pmR()}<div class="ch cn">${pmB()}</div>`;
/* маленькие часы на других страницах */
function pmTk(){const s=pmG();let e=$('#pmp');if(!s||!SET.fpom||$('#page .pom')){if(e)e.remove()}else{if(!e){e=document.createElement('button');e.id='pmp';e.dataset.a='pmo';e.setAttribute('aria-label','Таймер учёбы');document.body.append(e)}e.className=s.m==='b'?'b':'';e.innerHTML=`<i class="bx bx-timer"></i><b class="num">${mmss(pmLf())}</b>`}
 if(!s)return;$$('.pmt').forEach(x=>x.textContent=mmss(pmLf()));$$('.pom .v,.pmd .v').forEach(x=>x.style.strokeDasharray=pmLf()/((s.m==='b'?pmN()[1]:pmN()[0])*6e4)*131.95+' 132');
 if(s.p==null&&pmLf()<=0){const[w,b]=pmN(),late=Date.now()-s.e>36e5;if(s.m==='w'){dyA({m:w});store('pm',late?null:{e:Date.now()+b*6e4,m:'b'});if(!late){pmBp();toast(`Готово! Перерыв ${b} минут`)}}else{store('pm',null);if(!late){pmBp();toast('Перерыв закончился')}}pmU()}}
setInterval(()=>{if(SET.fpom)pmTk()},1000);
Object.assign(AC,{pms(){store('pm',{e:Date.now()+pmN()[0]*6e4,m:'w'});try{pmAu=pmAu||new(window.AudioContext||window.webkitAudioContext)();pmAu.resume()}catch(e){}pmU()},pmp(){const s=pmG();if(!s)return;if(s.p!=null)store('pm',{e:Date.now()+s.p,m:s.m});else store('pm',{p:pmLf(),m:s.m});pmU()},pmq(){const s=pmG();if(s&&s.m==='w'){const m=Math.floor((pmN()[0]*6e4-pmLf())/6e4);if(m)dyA({m})}store('pm',null);if($('.pmd')&&$('#dlg').open)$('#dlg').close();pmU()},pmo(){dlg(`<h2>Таймер учёбы</h2><div class="pmd">${pmD()}</div>`,'360px')}});

/* ===== ещё блоки главной ===== */
HB.exd={t:'Дни до экзаменов',s:'Сколько осталось до каждого',i:'calendar',c:'a',d:0,f(){const l=exL();return l.length?`<section class="card ntc exd"><header><h2>Экзамены</h2></header>${l.map(x=>`<button data-a="lesg" data-w="${x.w}" data-d="${x.d}" data-r="${x.r}" data-k="${x.k}"><span>${esc(S[x.k].name)}<small>${x.at.getDate()} ${MON[x.at.getMonth()]}, ${tS(x).start}, ауд. ${esc(aud(x.room))}</small></span><b class="num">${inDays(x.at)<1?'сегодня':inDays(x.at)===1?'завтра':plural(inDays(x.at),'день','дня','дней')}</b></button>`).join('')}</section>`:''}};
HB.cnt={t:'Продолжить',s:'Незаконченный тест и последняя лекция',i:'play',c:'m',d:0,f(){const u=unf()[0],p=store('pos')||{},k=store('lastS'),t=S[k]&&!S[k].done&&p[k]&&S[k].topics.find(x=>x.n===p[k]);return u||t?`<nav class="card hml cnt">${u?`<button data-a="run" ${dAt(u.e)}>${bxI('play')}<span>${esc(u.name)}<small>${esc(u.ttl)}, отвечено ${u.n} из ${u.N}</small></span><i class="bx bx-chevron-right"></i></button>`:''}${t?`<button data-go="sub/${k}/lec/${t.n}">${bxI('book-open')}<span>${esc(t.t)}<small>${esc(S[k].short)}, лекция ${t.n}</small></span><i class="bx bx-chevron-right"></i></button>`:''}</nav>`:''}};

/* ===== заметка к паре: ln {'дата|пара|предмет':'текст'} ===== */
const lnK=(w,l)=>iso(dt(w,l.d))+'|'+l.r+'|'+l.k,lnG=(w,l)=>(store('ln')||{})[lnK(w,l)]||'',lnV=(w,l)=>SET.fnote?`<label class="lnt">Заметка<textarea data-ln="${esc(lnK(w,l))}" rows="2" maxlength="600" placeholder="Что задали, что взять с собой">${esc(lnG(w,l))}</textarea></label>`:'';
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.ln;if(!k)return;const a=store('ln')||{},v=e.target.value;if(v.trim())a[k]=v;else delete a[k];if(!store('ln',a))toast('Память браузера заполнена')});

/* ===== вслух ===== */
let RD=null;const rdB=()=>SET.fread&&'speechSynthesis'in window?`<button data-a="rda" class="rdb" aria-pressed="false" aria-label="Читать вслух" title="Читать вслух"><i class="bx bx-volume-full"></i></button>`:'';
function rdX(){if(!RD)return;RD=null;speechSynthesis.cancel();const b=$('.rdb');if(b)b.setAttribute('aria-pressed','false')}
AC.rda=(e,ev,b)=>{if(RD)return rdX();const a=$('.one'),src=a?[...a.querySelectorAll('details[open]')]:$$('#art section'),y=$('#page').getBoundingClientRect().top+80;if(!src.length)return toast('Открой вопрос, и я прочитаю ответ');
 /* лекцию читаем с того места, которое на экране */
 const i=a?0:Math.max(0,src.findIndex(s=>s.getBoundingClientRect().bottom>y)),q=[];src.slice(i).forEach(s=>s.querySelectorAll('h2,h4,summary,p,li,td,.co').forEach(n=>{if(n.closest('.ot')||n.querySelector('p,li'))return;const t=n.textContent.replace(/\s+/g,' ').trim();(t.match(/[^.!?;]{1,190}[.!?;]*|.{1,190}/g)||[]).forEach(x=>x.trim()&&q.push(x.trim()))}));
 const me=RD={};b.setAttribute('aria-pressed','true');speechSynthesis.cancel();const nx=()=>{if(RD!==me)return;const t=q.shift();if(!t)return rdX();const u=new SpeechSynthesisUtterance(t);u.lang='ru-RU';u.onend=nx;u.onerror=()=>{if(RD===me)rdX()};me.u=u;speechSynthesis.speak(u)};nx()};

/* ===== расписание в календарь телефона (.ics) с напоминаниями ===== */
const icsD=d=>d.toISOString().replace(/[-:]|\.\d+/g,''),icE=s=>String(s).replace(/[\\;,]/g,'\\$&').replace(/\n/g,'\\n');
function icsT(all){const o=[],now=Date.now(),add=(w,l,to,ex)=>{const a=at(w,l),b=at(w,{...l,r:to},1);if(b<now)return;const al=ex?[1440,60]:l.at?[60]:[];o.push(['BEGIN:VEVENT','UID:'+icsD(a)+'-'+l.k+'-'+l.r+'@kot','DTSTAMP:'+icsD(new Date()),'DTSTART:'+icsD(a),'DTEND:'+icsD(b),'SUMMARY:'+icE((l.kind==='ЭКЗ'?'Экзамен: ':l.kind==='Конс'?'Консультация: ':'')+S[l.k].name),'LOCATION:'+icE('ауд. '+aud(l.room)),'DESCRIPTION:'+icE([KL[l.kind]||l.kind,l.teacher].filter(Boolean).join(', '))].concat(al.flatMap(m=>['BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icE(S[l.k].name),`TRIGGER:-PT${m}M`,'END:VALARM']),'END:VEVENT').join('\r\n'))};
 EXA.forEach(x=>add(x.w,x,x.r,x.kind==='ЭКЗ'));if(all){const i=WK.indexOf(thisWeek());WK.slice(i,i+18).forEach(w=>{const ls=(lessons(w)||[]).filter(l=>!l.at);for(let d=0;d<6;d++)if(!holiday(w,d))merged(ls,d).forEach(m=>add(w,m.l,m.to))})}
 return{n:o.length,t:['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//kot//RU','CALSCALE:GREGORIAN','X-WR-CALNAME:Учёба',...o,'END:VCALENDAR'].join('\r\n')+'\r\n'}}
Object.assign(AC,{
 ics(){const a=icsT(0).n,b=icsT(1).n;dlg(`<h2>В календарь телефона</h2><p>Сайт сделает файл с расписанием. Открой его на телефоне, и всё появится в обычном календаре. Об экзамене он напомнит за день и за час, даже когда сайт закрыт.</p><div class="k-plq2"><button data-a="icg" data-v="0"${a?'':' disabled'}><b>Экзамены и консультации</b><small>${a?plural(a,'событие','события','событий'):'впереди их нет'}</small></button><button data-a="icg" data-v="1"${b?'':' disabled'}><b>Вместе с парами</b><small>${b?plural(b,'событие','события','событий'):'пар впереди нет'}</small></button></div>`,'440px')},
 icg(e){$('#dlg').close();save(new Blob([icsT(+e.v).t],{type:'text/calendar;charset=utf-8'}),+e.v?'raspisanie.ics':'ekzameny.ics');toast(window.PHONE?'Файл скачан. Открой его и нажми «Добавить все»':'Файл скачан, открой его в календаре')}
});

/* ===== сайт как приложение: значок на экране телефона и работа без интернета (sw.js) ===== */
let INS=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();INS=e});
const isApp=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
AC.inst=()=>{if(INS){INS.prompt();INS=null;return}dlg(`<h2>Значок на экран телефона</h2><ol class="stp"><li>Открой сайт в Safari и нажми «Поделиться» <i class="bx bx-upload"></i></li><li>Выбери «На экран „Домой“» и нажми «Добавить»</li></ol><p class="mu">Сайт станет открываться как приложение, без строки браузера, и будет работать без интернета. Ещё это бережёт оценки: Safari может стереть данные сайта, если не заходить неделю, а у приложения на экране они остаются. Оценки в приложении хранятся отдельно, поэтому перенеси их: Мои данные, «Сохранить файл».</p>`,'440px')};
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)&&!window.NOSW)addEventListener('load',()=>setTimeout(()=>navigator.serviceWorker.register('sw.js').catch(e=>console.warn('sw',e)),2500));
if(navigator.storage&&navigator.storage.persist&&isApp())navigator.storage.persist().catch(()=>{});
/* айфон увеличивает страницу, когда нажимаешь в поле с мелким шрифтом (кружки оценок). Щипком увеличить по-прежнему можно */
if(/iPhone|iPad|iPod/.test(navigator.userAgent)){const m=$('meta[name=viewport]');if(m)m.content+=',maximum-scale=1'}
