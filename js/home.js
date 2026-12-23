'use strict';
/* Главная как в Platonus: приветствие, быстрые ссылки, календарь событий, уведомления и объявления.
   Своё: карточка «что дальше» с дорожкой дня. Свои события store('ev'), ссылки store('ql'), скрытые виды событий store('cf') */
const tmn=t=>{const[h,m]=t.split(':');return h*60+ +m},monO=i=>{const d=dt(i);return iso(dt(i,-((d.getDay()+6)%7)))},WDN=['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
/* ближайший день с парами: сегодня, пока они не кончились */
function dayL(){const n=Date.now(),i=WK.indexOf(thisWeek());for(const w of WK.slice(i,i+5)){const ls=lessons(w)||[];for(let d=0;d<6;d++){const m=merged(ls.filter(l=>l.at||!holiday(w,d)),d);if(m.length&&Math.max(...m.map(x=>+at(w,{...x.l,r:x.to},1)))>n)return{w,d,m}}}return null}
function todV(){
 const x=dayL();if(!x)return'<section class="card tod"><div class="tdn"><small>Расписание</small><b>Ближайших пар нет</b></div></section>';
 const n=inDays(dt(x.w,x.d)),S0=m=>tmn(T[m.l.r].start),E0=m=>tmn(T[m.to].end),a=Math.min(...x.m.map(S0)),b=Math.max(...x.m.map(E0)),q=new Date(),t=q.getHours()*60+q.getMinutes();
 const cur=n===0&&x.m.find(m=>S0(m)<=t&&t<E0(m)),nx=cur||x.m.find(m=>n>0||S0(m)>t)||x.m[0],l=nx.l,w=cur?`Идёт сейчас, до конца ${dur((E0(nx)-t)*6e4)}`:n===0?`Сегодня в ${T[l.r].start}, через ${dur((S0(nx)-t)*6e4)}`:`${cap(whenS(dt(x.w,x.d)))} в ${T[l.r].start}`;
 return`<section class="card tod k-${KC[l.kind]||'lec'}"><button class="tdn" data-a="tdl" data-i="${x.m.indexOf(nx)}"><small${cur?' class="lv"':''}>${w}</small><b>${esc(S[l.k].name)}</b><span>${KL[l.kind]||esc(l.kind)}${l.teacher?', '+esc(l.teacher):''}</span></button><div class="tdr"><small>Аудитория</small><b>${esc(aud(l.room))||'—'}</b></div>${nx.url?`<a class="btn i" href="${esc(nx.url)}" target="_blank" rel="noopener">Войти на пару</a>`:''}
 ${x.m.length>1?`<div class="tdt" aria-label="${n===0?'Сегодня':cap(whenS(dt(x.w,x.d)))}">${x.m.map((m,i)=>`<button class="k-${KC[m.l.kind]||'lec'}${n===0&&E0(m)<=t?' gone':''}${m===nx?' on':''}" style="left:min(${(S0(m)-a)/(b-a)*100}%,100% - 58px);width:${(E0(m)-S0(m))/(b-a)*100}%" data-a="tdl" data-i="${i}"><b>${T[m.l.r].start}</b><span> ${esc(S[m.l.k].short)}</span></button>`).join('')}${n===0&&t>a&&t<b?`<i style="left:${(t-a)/(b-a)*100}%"></i>`:''}</div>`:''}</section>`}
/* ===== быстрые ссылки: три места, как в Platonus ===== */
const qls=()=>{const a=store('ql')||[['Предметы','sub'],['Тестирование','tst'],null];return[0,1,2].map(i=>a[i]||null)};
const qlV=()=>`<div class="qls">${qls().map((q,i)=>q?`<span class="ql">${/^https?:/i.test(q[1])?`<a href="${esc(q[1])}" target="_blank" rel="noopener">${esc(q[0])}</a>`:`<button data-go="${esc(q[1])}">${esc(q[0])}</button>`}<button class="qlx" data-a="qlx" data-i="${i}" aria-label="Убрать ссылку ${esc(q[0])}" title="Убрать">×</button></span>`:`<button class="ql ad" data-a="qla" data-i="${i}">Добавить быструю ссылку</button>`).join('')}</div>`;
const qlS=(i,v)=>{const a=qls();a[i]=v;store('ql',a);if($('#dlg').open)$('#dlg').close();draw(1)};
/* ===== календарь ===== */
const CT=[['me','Персональные','#7a4fd0'],['rk','Рубежный контроль','#2272c3'],['ex','Экзамены','#d60435'],['ac','Академические','#0f8873']];
let cV='month',cD='';
function evD(i,all){
 const o=[],hid=all?[]:store('cf')||[];
 EXA.forEach(x=>{if(iso(x.at)===i)o.push({c:'ex',h:T[x.r].start,t:(x.kind==='ЭКЗ'?'Экзамен: ':'Консультация: ')+S[x.k].short,s:x.room?'ауд. '+aud(x.room):''})});
 (SCH.events||[]).forEach(e=>{if(e.from<=i&&e.to>=i)o.push({c:/рубеж|^рк/i.test(e.name)?'rk':'ac',t:e.name,f:e.from<i})});
 SCH.calendar.forEach(c=>{if(c.kind!=='study'&&c.from<=i&&c.to>=i)o.push({c:'ac',t:c.name,f:c.from<i})});
 (SCH.holidays||[]).forEach(h=>{if(h.date===i)o.push({c:'ac',t:h.name})});
 (store('ev')||[]).forEach(e=>{if(e.d===i)o.push({c:'me',h:e.h,t:e.t,i:e.i})});
 hwL().forEach(h=>{if(!h.ok&&h.due===i)o.push({c:'me',t:'Сдать: '+h.text,g:'hw'})});
 return o.filter(e=>!hid.includes(e.c)).sort((a,b)=>(a.h||'')<(b.h||'')?-1:1)}
const CC=c=>CT.find(x=>x[0]===c)[2];
/* один день строкой: пары и события */
function dayR(i){const w=monO(i),d=Math.round((dt(i)-dt(w))/864e5),ls=d<6&&WK.includes(w)?merged((lessons(w)||[]).filter(l=>!l.at&&!holiday(w,d)),d):[],ev=evD(i),q=dt(i);
 return`<div class="cr${i===iso(new Date())?' td':''}"><div class="crd"><b>${q.getDate()}</b><span>${WDN[q.getDay()]}</span></div><div class="crl">${ev.map(e=>`<p style="--c:${CC(e.c)}">${e.h?`<b>${e.h}</b>`:''}<span>${esc(e.t)}${e.s?`<small>${esc(e.s)}</small>`:''}</span>${e.i?`<button data-a="evx" data-i="${e.i}" aria-label="Удалить событие" title="Удалить">×</button>`:''}</p>`).join('')}${ls.map(m=>`<p class="ls"><b>${T[m.l.r].start}</b><span>${esc(S[m.l.k].name)}<small>${KT[m.l.kind]||esc(m.l.kind)}, ауд. ${esc(aud(m.l.room))}</small></span></p>`).join('')}${ev.length||ls.length?'':'<p class="no">Ничего нет</p>'}</div></div>`}
function calV(){
 const td=iso(new Date()),hid=store('cf')||[],ph=phM();cD=cD||td;const q=dt(cD),y=q.getFullYear(),m=q.getMonth(),mo=monO(cD),ttl=cV==='month'?cap(q.toLocaleDateString('ru',{month:'long'}))+' '+y:cV==='week'?range(mo):`${q.getDate()} ${MON[m]}, ${WDN[q.getDay()]}`;let b='';
 if(cV==='month'){const s=monO(iso(new Date(y,m,1,12))),n=Math.ceil((dt(iso(new Date(y,m+1,0,12)))-dt(s)+864e5)/6048e5-.02);
  b=`<table class="cm"><thead><tr>${['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС'].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${[...Array(n)].map((_,r)=>`<tr>${[0,1,2,3,4,5,6].map(c=>{const i=iso(dt(s,r*7+c)),e=evD(i),o=dt(i).getMonth()!==m;return`<td class="${o?'ot':''}${i===td?' td':''}${ph&&i===cD?' on':''}"><button data-a="cdy" data-v="${i}" aria-label="${dt(i).getDate()} ${MON[dt(i).getMonth()]}${e.length?', '+plural(e.length,'событие','события','событий'):''}"><b>${dt(i).getDate()}</b>${e.slice(0,3).map(x=>`<span${x.f?' class="f"':''} style="--c:${CC(x.c)}" title="${esc(x.t)}">${x.f&&c?'&nbsp;':(x.h?x.h+' ':'')+esc(x.t)}</span>`).join('')}${e.length>3?`<small>ещё ${e.length-3}</small>`:''}</button></td>`}).join('')}</tr>`).join('')}</tbody></table>${ph?dayR(cD):''}`}
 else b=(cV==='week'?[0,1,2,3,4,5,6].map(n=>iso(dt(mo,n))):[cD]).map(dayR).join('');
 return`<section class="card cal"><button class="btn cab" data-a="evn">Добавить событие</button><div class="caf">${CT.map(c=>`<label style="--c:${c[2]}"><input type="checkbox" data-cf="${c[0]}"${hid.includes(c[0])?'':' checked'}>${c[1]}</label>`).join('')}</div>
 <div class="cah"><div><button class="cnb" data-a="cst" data-v="-1" aria-label="Назад"><i class="bx bx-chevron-left"></i></button><button class="cnb" data-a="cst" data-v="1" aria-label="Вперёд"><i class="bx bx-chevron-right"></i></button></div><h2>${ttl}</h2>${seg('cvw',cV,[['month','Месяц'],['week','Неделя'],['day','День']],'csg')}</div>${b}</section>`}
/* ===== уведомления: новые файлы, объявления, сдать завтра ===== */
const ntfL=()=>news().map(f=>['Новый файл: '+f.name,'sub/'+f.k,S[f.k].name]).concat(hwL().filter(h=>!h.ok&&h.due&&inDays(dt(h.due))>=0&&inDays(dt(h.due))<2).map(h=>['Сдать '+whenS(dt(h.due))+': '+h.text,'hw',h.subject||'']));
const ntfV=()=>{const n=ntfL(),a=GI.news||[];return`<section class="card ntc"><header><h2>Уведомления</h2>${n.length>4?'<button class="lk" data-a="bell">Все</button>':''}</header>${n.slice(0,4).map(x=>`<button data-go="${esc(x[1])}"><i></i><span>${esc(x[0])}<small>${esc(x[2])}</small></span></button>`).join('')||'<p class="mu">Новых уведомлений нет</p>'}</section><section class="card ntc${a.length?'':' e'}"><header><h2>Объявления</h2></header>${a.slice(0,4).map(x=>`<div><b>${esc(x.title||'Объявление')}</b><p>${esc(x.text).replace(/\n/g,'<br>')}</p><small>${esc(x.date||'')}</small></div>`).join('')||'<p class="mu">Объявлений нет</p>'}</section>`};
/* на телефоне вместо быстрых ссылок остальные разделы списком */
const MORE=[['hw','Задания','note'],['fil','Файлы','file'],['umk','УМКД','book-open'],['cal','Академический календарь','calendar'],['tran','Транскрипт','bar-chart-alt-2'],['map','Все разделы','sitemap'],['set','Настройки','cog']];
if(window.TB){
 PN.home=['Главная',5];
 PG.home=()=>phM()?`<div class="hm">${todV()}<nav class="card hml">${MORE.map(x=>`<button data-go="${x[0]}"><i class="bx bx-${x[2]}"></i><span>${x[1]}</span><i class="bx bx-chevron-right"></i></button>`).join('')}</nav>${calV()}${ntfV()}</div>`
  :shell(`<h1 class="hi">Добро пожаловать${SET.name?', '+esc(SET.name):''}</h1><div class="hm2"><div>${todV()}${calV()}</div><aside>${qlV()}${ntfV()}</aside></div>`)}
Object.assign(AC,{
 tdl(e,ev,b){const x=dayL(),m=x&&x.m[e.i];if(m)popAt(b,lesH(m.l,m.to,m.url))},
 qlx(e){qlS(+e.i,null)},
 qla(e){dlg(`<h2>Быстрая ссылка</h2><div class="qlp">${[['Расписание','sch'],['Журнал оценок','gra'],['Предметы','sub'],['Тестирование','tst'],['Задания','hw'],['Файлы','fil'],['УМКД','umk'],['Транскрипт','tran']].concat(ACT.map(s=>[s.short,'sub/'+s.k])).filter(x=>!qls().some(q=>q&&q[1]===x[1])).map(x=>`<button class="btn o" data-a="qlg" data-i="${e.i}" data-t="${esc(x[0])}" data-v="${x[1]}">${esc(x[0])}</button>`).join('')}</div><h3>Или своя ссылка</h3><form id="qlf" class="adf" data-i="${e.i}"><label>Название<input class="sel" name="t" maxlength="40" placeholder="Например: чат группы"></label><label>Адрес<input class="sel" name="u" maxlength="500" placeholder="https://"></label><div class="ch cn w2" style="margin:0"><button class="btn">Добавить</button></div></form>`,'560px')},
 qlg(e){qlS(+e.i,[e.t,e.v])},
 cvw(e){cV=e.v;draw(1)},cdy(e){cD=e.v;if(!phM())cV='day';draw(1)},
 cst(e){const q=dt(cD),n=+e.v;cD=iso(cV==='month'?new Date(q.getFullYear(),q.getMonth()+n,1,12):dt(cD,cV==='week'?7*n:n));const t=new Date();if(cV==='month'&&dt(cD).getMonth()===t.getMonth()&&dt(cD).getFullYear()===t.getFullYear())cD=iso(t);draw(1)},
 evn(){dlg(`<h2>Новое событие</h2><form id="evf" class="adf"><label class="w2">Что<input class="sel" name="t" maxlength="120" required placeholder="Например: отработка"></label><label>Дата<input class="sel" name="d" type="date" required value="${cD||iso(new Date())}"></label><label>Время, если нужно<input class="sel" name="h" type="time"></label><div class="ch cn w2" style="margin:0"><button class="btn">Добавить</button></div></form>`,'480px');$('#evf input').focus()},
 evx(e){const x=(store('ev')||[]).find(x=>x.i==e.i);if(x)ask('Удалить событие?',esc(x.t),'Удалить',()=>{store('ev',(store('ev')||[]).filter(x=>x.i!=e.i));draw(1)})}
});
document.addEventListener('change',e=>{const c=e.target.dataset&&e.target.dataset.cf;if(!c)return;const h=(store('cf')||[]).filter(x=>x!==c);if(!e.target.checked)h.push(c);store('cf',h.length?h:null);draw(1)});
document.addEventListener('submit',e=>{const f=e.target;if(f.id!=='evf'&&f.id!=='qlf')return;e.preventDefault();e.stopImmediatePropagation();const v=Object.fromEntries(new FormData(f));
 if(f.id==='evf'){if(!v.t.trim()||!v.d)return toast('Впиши, что и когда');store('ev',(store('ev')||[]).concat({i:Date.now(),t:v.t.trim(),d:v.d,h:v.h||''}));cD=v.d;$('#dlg').close();return draw(1)}
 let u=v.u.trim();if(u&&!/^[a-z][a-z0-9+.-]*:/i.test(u))u='https://'+u;let ok=false;try{ok=/^https?:$/.test(new URL(u).protocol)&&u.includes('.')}catch(x){}if(!ok)return toast('Впиши адрес сайта, например https://t.me/…');qlS(+f.dataset.i,[v.t.trim()||new URL(u).hostname,u])},true);
