'use strict';
/* Общие функции и загрузка данных. Данные лежат в data/, формат расписания как в StudyPlay. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store=(k,v)=>{try{if(v===undefined){const x=localStorage.getItem('sova-'+k);return x==null?null:JSON.parse(x)}if(v===null)localStorage.removeItem('sova-'+k);else localStorage.setItem('sova-'+k,JSON.stringify(v));if(window.syMark&&!syQ)syMark(k);return true}catch(e){return v===undefined?null:false}};
const p2=n=>('0'+n).slice(-2),iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const dt=(i,n=0)=>{const d=new Date(i+'T12:00:00');d.setDate(d.getDate()+n);return d},dm=(d,s='.')=>p2(d.getDate())+s+p2(d.getMonth()+1)+s+d.getFullYear();
const D=['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'],DS=['Пн','Вт','Ср','Чт','Пт','Сб'];
const MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const day0=d=>new Date(d).setHours(0,0,0,0),inDays=d=>Math.round((day0(d)-day0(Date.now()))/864e5);
const cap=s=>s[0].toUpperCase()+s.slice(1),plural=(n,a,b,c)=>n+' '+(n%10===1&&n%100!==11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c);
const whenS=d=>{const n=inDays(d);return n===0?'сегодня':n===1?'завтра':n===2?'послезавтра':d.getDate()+' '+MON[d.getMonth()]};
const left=d=>{const h=(d-Date.now())/36e5;return h<1?Math.max(0,Math.floor(h*60))+' мин':h<48?Math.floor(h)+' ч '+Math.floor(h%1*60)+' мин':Math.floor(h/24)+' дн.'};
const CATP='<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true"><path d="M11 27L13 6l13 9h12l13-9 2 21c0 17-9 27-21 27S11 44 11 27z" fill="#e0812f"/><path d="M16 13l1 9 6-5zM48 13l-1 9-6-5z" fill="#d99a8d"/><path d="M29 13h6l-1 10h-4zM21 41c0-6 5-9 11-9s11 3 11 9c0 7-5 11-11 11s-11-4-11-11z" fill="#fbf1df"/><g class="ey"><circle cx="22" cy="30" r="6.500" fill="#8cc152"/><circle cx="42" cy="30" r="6.500" fill="#8cc152"/><ellipse cx="22" cy="30" rx="2.300" ry="4.600" fill="#111"/><ellipse cx="42" cy="30" rx="2.300" ry="4.600" fill="#111"/></g><path d="M29.500 37h5L32 40z" fill="#c8685c"/><path d="M32 40c0 3-4 4-6 2M32 40c0 3 4 4 6 2" fill="none" stroke="#6b2f24" stroke-width="1.300"/><g fill="none" stroke="#e8b23a" stroke-width="1.800"><circle cx="22" cy="30" r="8.500"/><circle cx="42" cy="30" r="8.500"/><path d="M30.500 29q1.500-1.500 3 0"/></g></svg>';
/* портрет кота: снимки 3D-модели (room.js), пока их нет, рисунок */
let CATI=null;const cat=(c='')=>CATI?`<span class="cat ${c}"><img src="${CATI[0]}" alt=""><img class="c2" src="${CATI[1]}" alt=""><img class="c3" src="${CATI[2]}" alt=""></span>`:`<span class="cat ${c}">${CATP}</span>`;

/* ===== настройки (хранятся на этом устройстве) ===== */
const SET0={gra:'plat',gram:'sp',sch:'orig',schm:'shk',z:1,zs:1,clr:'',test:'plat',inst:null,tmr:1,owl:1,noks:1,owt:5,otest:0,ord:'new',auto:0,open:'win',snow:1,gar:1,anim:1,hq:1,peek:1,cat:0,kcat:'KeyS',kfind:'',kfull:'',voice:0,name:'',goal:70,whif:1,thm:'',fex:1,exn:40,frep:0,fstat:0,fstar:0,fcard:0,fread:0,fgoal:0,goaln:40,fpom:0,pom:'25/5',fnote:1,fswp:0,fz:18,model:'claude-opus-5-6',gmod:'gemini-3.8-flash',ggr:0,ailen:0,aimnm:1,aichk:0,aiscr:1,aimem:1,ailim:5,
 /* Сверхрасширение (js/ext.js). Всё включается только вместе с xon */
 xon:0,xed:1,xrep:1,xmap:1,xfeed:1,xgame:1,xduel:1,xnum:1,xpl:0,xsch:1,xpic:1,xsub:1,xnote:1,xvid:1,xlook:1,xsnd:1,xsfx:0,xsel:0,xpet:1,xlk:null};
const SET=Object.assign({},SET0);{const o=store('set')||{};for(const k in o)if(k in SET0)SET[k]=o[k];if(!['tt','orig','shk'].includes(SET.sch))SET.sch='orig'}
const setv=(k,v)=>{SET[k]=v;const o={};for(const x in SET)if(SET[x]!==SET0[x])o[x]=SET[x];store('set',o)};
/* клавиши: по месту на клавиатуре, поэтому русская раскладка не мешает */
const keyN=c=>c?c.replace(/^(Key|Digit)/,'').replace('Space','Пробел').replace('Backquote','Ё').replace('Slash','/').replace('Backslash','\\').replace('Comma',',').replace('Period','.').replace('Semicolon',';').replace('Quote',"'").replace('BracketLeft','[').replace('BracketRight',']'):'';
const norm=t=>String(t||'').toLowerCase().replace(/ё/g,'е').replace(/[«»"'.,:;!?()–—-]/g,' ').replace(/\s+/g,' ').trim();
/* большие вещи (загруженные тесты с картинками) лежат в IndexedDB */
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('sova',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const db=async(k,v)=>{const d=await idb();return new Promise((ok,no)=>{const t=d.transaction('kv',v===undefined?'readonly':'readwrite'),s=t.objectStore('kv'),q=v===undefined?s.get(k):v===null?s.delete(k):s.put(v,k);t.oncomplete=()=>{d.close();ok(v===undefined?q.result:true)};t.onerror=()=>{d.close();no(t.error)}})};
const shuf=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);

/* ===== данные ===== */
/* SUBS: все предметы (оценки, расписание); ACT: те, что ещё учим (предметы, тесты, файлы) */
let GI=null,SCH=null,T=[],S={},SUBS=[],ACT=[],FILES=[],WK=[],EXA=[];
const J=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json()});
const KN={'Лекция':'Л','Лабораторная':'ЛЗ','Практика, семинар':'СПЗ'},KT={'Л':'лекция','ЛЗ':'лабораторная','СПЗ':'практика','Конс':'консультация','ЭКЗ':'экзамен'};
async function load(){const[g,s]=await Promise.all([J('data/group.json'),J('data/schedule.json')]);setData(g,s)}
function setData(g,sc){
 const T0=sc.timeSlots,X=typeof xSubs==='function';GI=g;SCH=sc;S={};WK=[];T=X?xSlots(T0):T0;SUBS=X?xSubs(GI.subjects):GI.subjects;const byName={};SUBS.forEach(s=>S[s.k]=s);GI.subjects.forEach(s=>byName[s.name]=s.k);ACT=SUBS.filter(s=>!s.done);FILES=GI.files.filter(f=>S[f.k]&&!S[f.k].done);
 const kOf={};SCH.subjects.forEach(s=>kOf[s.id]=byName[s.name]);SCH.kOf=kOf;
 const one=l=>({d:l.day,r:T.findIndex(t=>t.id===l.slotId),k:kOf[l.subjectId],kind:KN[l.kind]||l.kind,room:l.room,teacher:l.teacher,no:l.no||'',url:l.url||'',src:l});
 SCH.tpl=SCH.schedule.map(one);SCH.own={};for(const w in SCH.weeks||{})SCH.own[w]=SCH.weeks[w].map(one);
 /* расписание, которое студент сам взял программой: важнее общего */
 const my=store('ttw')||{};for(const w in my)SCH.own[w]=my[w].map(l=>({...l,teacher:noHrs(l.teacher).trim(),r:T0.findIndex(t=>t.start===l.t),k:l.k})).filter(l=>l.r>=0&&S[l.k]);
 /* своё расписание из Сверхрасширения: js/my.js */
 SCH.mine=X?xSched():null;
 const C=SCH.calendar;for(let d=C[0].from;d<=C[C.length-1].to;d=iso(dt(d,7)))WK.push(d);
 const xs=SCH.exams||[],mx=(store('ttx')||[]).filter(e=>S[e.k]&&!xs.some(x=>x.date===e.date&&kOf[x.subjectId]===e.k&&x.kind===e.kind));
 EXA=xs.concat(mx).map(e=>{const a=dt(e.date),r=T0.findIndex(t=>t.start===e.start),[h,m]=e.start.split(':');a.setHours(+h,+m,0,0);const mo=new Date(a);mo.setDate(mo.getDate()-(mo.getDay()+6)%7);return{at:a,w:iso(mo),d:(a.getDay()+6)%7,r,k:e.k||kOf[e.subjectId],kind:e.kind==='exam'?'ЭКЗ':'Конс',room:e.room,teacher:noHrs(e.teacher).trim(),no:e.no||'',url:'',src:e}}).filter(e=>e.r>=0&&e.k).sort((a,b)=>a.at-b.at);
 /* новое = то, чего не было в прошлый раз и что ещё не открывали */
 let seen=store('seen');const ids=FILES.map(fid).concat((GI.news||[]).map(n=>'n:'+n.id));if(!seen){seen=ids;store('seen',seen)}FILES.forEach(f=>f.isNew=!seen.includes(fid(f)));(GI.news||[]).forEach(n=>n.isNew=!seen.includes('n:'+n.id));
}
const setSeen=id=>store('seen',(store('seen')||[]).filter(x=>x!==id).concat(id)),fid=f=>f.path||f.url,seeFile=f=>{if(!f.isNew)return;f.isNew=false;setSeen(fid(f))};
const cache={},pull=u=>cache[u]||(cache[u]=J(u).catch(e=>{delete cache[u];throw e})),learn=k=>pull('data/learn/'+k+'.json'),quizOf=k=>pull('data/quiz/'+k+'.json');

/* ===== недели ===== */
const period=w=>{const m=iso(dt(w));return SCH.calendar.find(c=>m>=c.from&&m<=c.to)||SCH.calendar[SCH.calendar.length-1]};
const wNo=w=>Math.round((dt(w)-dt(period(w).from))/6048e5)+1;
const wTotal=c=>Math.round((dt(c.to)-dt(c.from)+864e5)/6048e5);
const wEv=w=>(SCH.events||[]).find(e=>e.from<=iso(dt(w,5))&&e.to>=w);
/* часы вида «(5 / 5ч)», которые Timetable пишет рядом с преподавателем */
const noHrs=s=>String(s||'').replace(/\(?\s*\d+\s*\/\s*\d+\s*ч(?:ас[а-я]*)?(?![а-яё])\.?\s*\)?/gi,' ');
const hasTpl=w=>{const p=SCH.period;return w>=p.start&&w<iso(dt(p.start,p.weeks*7))};
/* пары недели; null = расписание ещё не выложили */
const lessons=w=>{const base=SCH.mine&&xWeek(w)||SCH.own[w]||(hasTpl(w)&&SCH.tpl.length?SCH.tpl:null),ex=EXA.filter(e=>e.w===w);if(!base&&!ex.length)return period(w).kind==='study'?null:[];return(base||[]).concat(ex)};
const holiday=(w,d)=>{const i=iso(dt(w,d)),m=SCH.mine&&SCH.mine.h;return m&&i in m?m[i]?{date:i,name:m[i]}:undefined:(SCH.holidays||[]).find(h=>h.date===i)};
/* время пары; у экзамена и консультации всегда настоящее, даже если время пар поменяли */
const tS=l=>(l.at?SCH.timeSlots:T)[l.r];
const at=(w,l,end)=>{const d=dt(w,l.d),[h,m]=(end?tS(l).end:tS(l).start).split(':');d.setHours(+h,+m,0,0);return d};
const thisWeek=()=>{const d=new Date(),n=(d.getDay()+6)%7;d.setDate(d.getDate()-n+(n===6?7:0));const w=iso(d);return WK.includes(w)?w:w<WK[0]?WK[0]:WK[WK.length-1]};
const wTitle=w=>{const p=period(w),e=wEv(w);return(p.kind==='study'?`${p.name}, неделя ${wNo(w)} из ${wTotal(p)}`:p.name)+(e?'. '+e.name:'')};
const aud=r=>r.replace(' (Главный корпус)','').replace(/ \(Корпус №(\d)\)/,', корпус $1').replace('223 (спортзал)','спортзал 223');
/* преподаватели предмета: из расписания, а пока его нет, из Platonus (поле t) */
const tchs=k=>[...new Set(SCH.tpl.filter(l=>l.k===k).map(l=>l.teacher).filter(Boolean).concat((S[k]||{}).t||[]))],tcS1=t=>String(t||'').replace(/^(\S+) (\S)\S* (\S)\S*$/,'$1 $2.$3.');
/* зачёт вместо экзамена; ключи прошлых семестров */
const isDZ=k=>k==='pe'||!!(S[k]||{}).dz,pastL=()=>GI.past||[];
const exOf=k=>EXA.find(x=>x.k===k&&x.kind==='ЭКЗ'),upcoming=()=>EXA.find(x=>x.kind==='ЭКЗ'&&x.at>Date.now()&&!S[x.k].done);
/* порядок книг: свой, если человек переставил (store('so')), иначе ближайший экзамен первым, сданные в конце */
const order=()=>ACT.map(s=>s.k).sort((a,b)=>{const so=store('so');if(so){const n=k=>{const i=so.indexOf(k);return i<0?99:i};if(n(a)!==n(b))return n(a)-n(b)}const f=k=>{const e=exOf(k);return!e?9e14:e.at<Date.now()?8e14:+e.at};return f(a)-f(b)});

/* ===== текст конспектов ===== */
const inl=t=>esc(t).replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g,'<img src="$2" alt="$1">').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\*\*/g,'');
/* рисунок от помощника: показываем картинкой, внутри неё скрипты и чужие ссылки не работают */
const svgI=t=>{const m=String(t).match(/<svg[\s\S]*<\/svg>/i);if(!m)return'<p class="mu">Рисую</p>';let x=m[0];if(!/\sxmlns=/.test(x.slice(0,x.indexOf('>'))))x=x.replace(/<svg/i,'<svg xmlns="http://www.w3.org/2000/svg"');const n=(x.match(/<title[^>]*>([^<]*)/)||[])[1]||'Рисунок';return`<figure class="svi"><img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(x)}" alt="${esc(n.replace(/&\w+;/g,' '))}"></figure>`};
function md(src){
 const L=String(src).replace(/\r/g,'').split('\n'),o=[];let i=0;
 while(i<L.length){const s=L[i];
  if(/^\s*```/.test(s)){const b=[];i++;while(i<L.length&&!/^\s*```/.test(L[i]))b.push(L[i++]);i++;if(/^\s*```\s*svg/i.test(s)||/^\s*<svg[\s>]/i.test(b[0]||'')){o.push(svgI(b.join('\n')));continue}o.push('<pre>'+esc(b.join('\n'))+'</pre>');continue}
  if(/^\s*\|/.test(s)){const r=[];while(i<L.length&&/^\s*\|/.test(L[i]))r.push(L[i++]);const cells=x=>x.trim().replace(/^\||\|$/g,'').split(/(?<!\\)\|/).map(c=>inl(c.trim().replace(/\\\|/g,'|')));const hd=r[1]&&/^[\s|:\-]+$/.test(r[1]);
   o.push('<div class="tw"><table>'+r.map((x,n)=>hd&&n===1?'':'<tr>'+cells(x).map(c=>hd&&n===0?`<th>${c}</th>`:`<td>${c}</td>`).join('')+'</tr>').join('')+'</table></div>');continue}
  if(/^\s*[-•]\s+/.test(s)){const b=[];while(i<L.length&&/^\s*[-•]\s+/.test(L[i]))b.push('<li>'+inl(L[i++].replace(/^\s*[-•]\s+/,''))+'</li>');o.push('<ul>'+b.join('')+'</ul>');continue}
  if(/^\s*\d+[.)]\s+/.test(s)){const b=[],n=parseInt(s.trim(),10);while(i<L.length&&/^\s*\d+[.)]\s+/.test(L[i]))b.push('<li>'+inl(L[i++].replace(/^\s*\d+[.)]\s+/,''))+'</li>');o.push(`<ol start="${n}">`+b.join('')+'</ol>');continue}
  if(/^#{1,5}\s/.test(s)){o.push('<h4>'+inl(s.replace(/^#+\s*/,''))+'</h4>');i++;continue}
  if(/^!\s+/.test(s)){const m=s.replace(/^!\s+/,'').match(/^([А-ЯЁA-Z][а-яёa-z ]{2,18}):\s*(.*)$/);o.push(`<div class="co${m&&/Ловушка|Важно|Поправка/.test(m[1])?' w':''}">${m?`<b>${m[1]}.</b> ${inl(m[2])}`:inl(s.replace(/^!\s+/,''))}</div>`);i++;continue}
  if(s.trim())o.push('<p>'+inl(s)+'</p>');i++}
 return o.join('')}
/* вопрос теста: код и переносы строк */
/* строки «a | b | c» подряд это таблица */
const lns=x=>{const L=inl(x).split('\n');let o='',i=0,t=1;while(i<L.length){let j=i;while(j<L.length&&L[j].includes(' | '))j++;if(j-i>1){o+='<table class="qtb">'+L.slice(i,j).map(r=>'<tr>'+r.split(' | ').map(c=>`<td>${c.trim()}</td>`).join('')+'</tr>').join('')+'</table>';i=j;t=1}else{o+=(t?'':'<br>')+L[i++];t=0}}return o};
const fmt=t=>String(t).split(/\u0002(data:image\/\w+;base64,[A-Za-z0-9+\/=]+)\u0003/).map((p,n)=>n%2?`<img class="qi2" src="${p}" alt="Рисунок">`:p.split(/```(?:\w+)?\n?/).map((x,i)=>i%2?'<pre>'+esc(x.replace(/\n$/,''))+'</pre>':lns(x.replace(/^\n+|\n+$/g,''))).join('')).join('');

/* соседние одинаковые часы одной пары склеиваем: [{l,to,ls}] */
const merged=(ls,d)=>{const o=[];ls.filter(x=>x.d===d).sort((a,b)=>a.r-b.r).forEach(l=>{const p=o[o.length-1];if(p&&p.to===l.r-1&&p.l.k===l.k&&p.l.kind===l.kind&&p.l.room===l.room&&!l.at){p.to=l.r;if(!p.url)p.url=l.url}else o.push({l,to:l.r,url:l.url})});return o};
const dur=ms=>{const m=Math.max(0,Math.round(ms/6e4));return m<60?m+' мин':(m/60|0)<48?(m/60|0)+' ч'+(m%60?' '+m%60+' мин':''):plural(Math.round(m/1440),'день','дня','дней')};
/* телефон решает index.html и turbo.html ещё до загрузки; вид расписания на телефоне и компьютере свой */
const phM=()=>!!window.PHONE||document.body.classList.contains('ph'),schK=()=>phM()?'schm':'sch',graK=()=>phM()?'gram':'gra',schM=()=>SET[schK()],graM=()=>SET[graK()];
/* размер и цвет сайта из настроек */
const lookS=()=>{const s=document.documentElement.style,sc=typeof page!=='undefined'&&page==='sch';s.setProperty('--z',SET.z*(sc?SET.zs:1));const cl=typeof xLook==='function'&&xo('xlook')&&(SET.xlk||{}).c||SET.clr;cl?s.setProperty('--red',cl):s.removeProperty('--red');if(document.body)document.body.classList.toggle('big',phM()&&SET.z*(sc?SET.zs:1)>1.13)};
/* тёмная тема: css/dark.css собран tools/build_dark.py из обычных стилей и просто включается. '' на телефоне значит «как в телефоне», на компьютере светлая */
const DKQ=matchMedia('(prefers-color-scheme:dark)'),dkOn=()=>{const v=SET.thm||(window.PHONE?'auto':'light');return v==='dark'||v==='auto'&&DKQ.matches};
const thmS=()=>{const d=dkOn(),l=document.getElementById('dkc'),m=document.querySelector('meta[name=theme-color]');if(l)l.media=d?'all':'not all';document.documentElement.classList.toggle('dk',d);if(m)m.content=d?'#111216':'#ffffff'};
thmS();DKQ.addEventListener('change',thmS);
