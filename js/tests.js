'use strict';
/* Тесты: выбрал предмет и сразу решаешь. Вид самого теста (Platonus или StudyPlay) выбирается в настройках. Незаконченные тесты хранятся каждый отдельно. */
let Z=null;
/* с совёнком верный ответ сразу не показываем: ответ можно менять */
const inst=()=>SET.owl&&live()?false:SET.inst==null?SET.test==='sp':!!SET.inst;
const savedZ=()=>store('zs')||{},ownL=()=>store('ownl')||[];
/* наборы из своих ответов: ошибки, повторение, отмеченные */
const MYT={err:'Мои ошибки',rep:'Повторение',star:'Отмеченные вопросы'};
const zKey=e=>(e.t==='file'?'f|'+e.p:e.t==='own'?'o|'+e.i:e.k+'|'+e.t)+(e.sim?'|sim':'');
/* в Google уходит вопрос и варианты в том порядке, как на экране; верный не помечаем */
const gooQ=i=>{jrHp(i);const q=Z.Q[i],t=plain(q.q)+(q.key?'':'\n'+Z.o[i].map((j,n)=>(n+1)+') '+plain(q.v[j])).join('\n'));window.open('https://www.google.com/search?q='+encodeURIComponent(t.slice(0,1200)),'_blank','noopener')};
const saveZ=()=>{if(!Z)return;const a=savedZ();const{Q,...z}=Z;z.n=answN();z.N=Z.ids.length;if(Z.done||!z.n)delete a[Z.key];else a[Z.key]=z;if(!store('zs',a))toast('Память браузера заполнена, ответы не сохраняются')};
const ansd=i=>{const a=Z.a[i];return a!=null&&a!==''&&(!Array.isArray(a)||a.length>0)},answN=()=>Z.a.filter((_,i)=>ansd(i)).length;
const qn=q=>q.n||1,right=i=>{const q=Z.Q[i],a=Z.a[i];if(!ansd(i))return false;if(q.key)return q.key.split(/[;|]/).some(k=>norm(k)===norm(a));return Array.isArray(a)?a.length===qn(q)&&a.every(j=>j<qn(q)):a<qn(q)};
const okN=()=>Z.a.filter((_,i)=>right(i)).length,locked=i=>inst()&&!Z.done&&(Z.Q[i].key||qn(Z.Q[i])>1?!!(Z.ck||{})[i]:ansd(i));

/* таймер только для вида: минута на вопрос, но не больше 40. Вышло время: тест идёт дальше. Считает, пока тест на экране */
const mmss=ms=>{const s=Math.ceil(ms/1000);return String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0')},tmLeft=()=>Math.max(0,Math.min(Z.ids.length,40)*6e4-(Z.el||0));
let tmL=Date.now(),tmN=0;setInterval(()=>{const n=Date.now(),d=Math.min(n-tmL,2000);tmL=n;if(typeof live==='undefined'||!live()||document.hidden)return;Z.el=(Z.el||0)+d;const e=$('#tm');if(e)e.textContent=mmss(tmLeft());if(++tmN%15===0)saveZ()},1000);

/* ===== список: только полные тесты. РК1 и РК2 появятся сами, когда их добавит админ ===== */
const SECT=[['rk1','РК1'],['rk2','РК2'],['ex','Экзамен']],qN=n=>plural(n,'вопрос','вопроса','вопросов'),bare=n=>n.replace(/\.(docx?|txt)$/i,'');
const mainT=()=>{const fq=store('fq')||{};return order().flatMap(k=>{const s=S[k];/* вопросы из УМКД: часть базы с пометкой u, прогресс у них общий с базой */return(s.umk?[{e:{k,t:'umk'},n:s.umk,sec:'ex',t:'УМКД 2026'}]:[]).concat(s.q&&s.full?[{e:{k,t:'all'},n:s.q,sec:'ex',t:'Все вопросы'}]:[]).concat(FILES.filter(f=>f.k===k&&isTest(f)&&!TOPF.test(f.name)&&f.sec!=='no').map(f=>({e:{k,t:'file',p:f.path},n:f.n||fq[f.path],sec:f.sec||'ex',t:bare(f.name)})))})};
/* где лежат ошибки этого теста */
const erK=e=>e.t==='file'?'f|'+e.p:e.t==='own'?'o|'+e.i:e.k,dAt=e=>Object.keys(e).map(x=>`data-${x}="${esc(e[x])}"`).join(' ');
/* на сколько вопросов хоть раз ответил верно, и последний ответ тоже был верный */
const knO=k=>(store('kn')||{})[k]||{},knN=k=>Object.keys(knO(k)).length;
/* ===== тестирование как в Platonus: «Готовые» или «Свои», потом предмет, и там назначенные тесты ===== */
const oK=o=>o.k&&S[o.k]&&!S[o.k].done?o.k:'';
const asg=k=>mainT().filter(m=>m.e.k===k),aNm=m=>{const n=m.t.match(/\d+\s+вопрос\S*/i);return m.e.t==='all'?'Экзамен, все вопросы':m.e.t==='umk'?m.t:n?n[0]:m.t.replace(/\s*\(тесты?\)\s*$/i,'')};
/* начатые и не законченные */
/* есть ли ещё сам тест: свой могли удалить или загрузить заново, файл админ мог убрать */
const hasT=e=>{if(e.t==='own')return ownL().some(o=>o.id==e.i);if(e.t==='file')return FILES.some(f=>f.path===e.p);const k=String(e.k);if(MYT[e.t]&&k[1]==='|')return hasT(k[0]==='o'?{t:'own',i:k.slice(2)}:{t:'file',p:k.slice(2)});return!!(S[k]&&S[k].q)};
const unf=k=>Object.values(savedZ()).filter(z=>z.e&&z.name&&(!k||z.e.k===k)&&hasT(z.e)).sort((x,y)=>(y.t0||0)-(x.t0||0));
const unfV=l=>l.length?`<h4 class="h4 tsu">Не закончены</h4>${l.slice(0,4).map(z=>`<div class="tsr"><div><b>${esc(z.name)}</b><small>${esc(z.ttl)}. Отвечено ${z.n} из ${z.N}</small></div><button class="btn i" data-a="run" ${dAt(z.e)}>Продолжить</button><button class="fb" data-a="unfx" data-i="${esc(z.key)}" aria-label="Убрать" title="Убрать"><i class="bx bx-x"></i></button></div>`).join('')}`:'';
const exS=k=>{const e=k&&exOf(k);return e&&e.at>Date.now()?`экзамен ${e.at.getDate()} ${MON[e.at.getMonth()]}`:''};
function tstV(a){
 const ks=order().filter(k=>asg(k).length);
 if(a[0]!=='ready')return shell(bc('Тестирование')+fnB()+`<section class="card tsc"><h4 class="h4">Какие тесты открыть?</h4><div class="tch"><button data-go="tst/ready"><i class="bx bx-task"></i><b>Готовые</b><small>${ks.map(k=>esc(S[k].short)).join(', ')||'Пока нет'}</small></button><button data-go="own"><i class="bx bx-upload"></i><b>Свои</b><small>${ownL().length?plural(ownL().length,'тест','теста','тестов'):'Из файла Word или текста'}</small></button></div>${unfV(unf())}${jrW()}</section>`);
 if(!ks.length)return shell(bc(['Тестирование','tst'],'Готовые')+'<section class="card"><p>На сегодня нет назначенных тестирований</p></section>');
 const k=ks.includes(a[1])?a[1]:ks.length===1?ks[0]:'';
 if(!k)return shell(bc(['Тестирование','tst'],'Готовые')+`<section class="card tsc"><h4 class="h4">Выберите дисциплину</h4><div class="tsd">${ks.map(k=>`<button data-go="tst/ready/${k}">${tgA(S[k],46)}<span><b>${esc(phM()?S[k].short:S[k].name)}</b><small>Назначено тестов: ${asg(k).length}${exS(k)?', '+exS(k):''}</small></span><i class="bx bx-chevron-right"></i></button>`).join('')}</div></section>`);
 const d=dm(new Date());
 return shell(bc(['Тестирование','tst'],['Готовые','tst/ready'],esc(S[k].short))+`<section class="card tsc"><h4 class="h4">Назначенные на сегодня тестирования:</h4><table class="tbl s tsa"><thead><tr><th>Наименование</th><th>Начало тестирования</th><th>Завершение тестирования</th><th>Пройти тестирование</th></tr></thead><tbody>${asg(k).map(m=>{const uk=m.e.t==='umk',z=savedZ()[zKey(m.e)],er=uk?0:errs(erK(m.e)).length,kn=uk?0:Math.min(m.n||0,knN(erK(m.e))),bs=bestOf(zKey(m.e)),at=dAt(m.e);
  return`<tr><td><b>${esc(S[k].name)} — ${esc(aNm(m))}</b><small>${[m.n?qN(m.n):'',kn?`знаю ${kn}`:'',bs!=null?`лучший результат ${bs}%`:'',z?`отвечено ${z.n} из ${z.N}`:''].filter(Boolean).join(', ')}</small>${kn&&m.n?`<i class="kpr"><i style="width:${kn/m.n*100}%"></i></i>`:''}</td><td class="num">${d} 00:00</td><td class="num">${d} 23:59</td><td><button class="lk go" data-a="run" ${at}>${z?'Продолжить тестирование':'Перейти к тестированию'}</button>${z?`<button class="lk sm" data-a="fresh" ${at}>Начать заново</button>`:''}${SET.fex&&m.n>SET.exn?`<button class="lk sm" data-a="run" ${at} data-sim="1">${savedZ()[zKey({...m.e,sim:1})]?'Продолжить пробный экзамен':'Пробный экзамен: '+qN(SET.exn)}</button>`:''}${er?`<button class="lk sm" data-a="run" data-t="err" data-k="${esc(erK(m.e))}">Мои ошибки: ${er}</button>`:''}</td></tr>`}).join('')}</tbody></table></section>${prepV(k)}`)}
/* свои тесты: отдельный раздел */
PG.own=()=>{const own=ownL();return shell(bc(['Тестирование','tst'],'Свои')+`<div class="tpk"><section class="card tpc"><h2>Загрузить своё</h2><div class="drop" id="drop" data-a="load" role="button" tabindex="0"><i class="bx bx-upload"></i><b>Выбрать файл</b><span>или перетащи сюда. Word (.docx, .doc) или текст (.txt)</span></div>
 <p class="tsh"><button class="lk inl" data-a="ptxt">Вставить текстом</button><button class="lk inl" data-a="fhelp">Какие форматы подходят</button></p>
 </section>${own.length?`<section class="card tpc"><h2>Мои тесты</h2><div class="ownl">${own.map(o=>`<div><button class="lk" data-a="ownp" data-i="${o.id}"><b>${esc(o.name)}</b><small>${[oK(o)?esc(S[o.k].short):'',o.sec?SECT.find(x=>x[0]===o.sec)[1]:'',qN(o.n),savedZ()['o|'+o.id]?'не закончен':''].filter(Boolean).join(', ')}</small></button>${dots('ownm',`data-i="${o.id}"`)}</div>`).join('')}</div></section>`:''}</div>`)};
/* подписать свой тест: предмет и что это */
function ownDlg(id,nw){const o=ownL().find(x=>x.id===id);if(!o)return;dlg(`<h2>${nw?'Тест загружен':'Подписать тест'}</h2><form id="ownf" class="adf" data-i="${id}"><label class="w2">Название<input class="sel" name="n" value="${esc(o.name)}" maxlength="90" required></label><label>Предмет<select class="sel" name="k">${opt([['','Без предмета']].concat(ACT.map(s=>[s.k,s.name])),oK(o))}</select></label><label>Что это<select class="sel" name="sec">${opt([['','Без отметки'],['rk1','Рубежный контроль 1'],['rk2','Рубежный контроль 2'],['ex','Экзамен']],o.sec||'')}</select></label><p class="w2 mu">Вопросов нашлось: ${o.n}</p><div class="ch cn w2" style="margin:0"><button class="btn g">Сохранить</button></div></form>`,'560px')}
function ownS(id,v){const l=ownL(),o=l.find(x=>x.id===id);if(!o)return;Object.assign(o,{name:v.n.trim()||o.name,k:v.k,sec:v.sec});store('ownl',l);$('#dlg').close();draw(1);if(R3)R3.redo()}
/* угадать подпись по имени файла */
const gSec=n=>/(рк|rk|рубеж\D{0,12})\s*[-№]?\s*1|1\s*-?\s*(й\s*)?(рк|рубеж)/i.test(n)?'rk1':/(рк|rk|рубеж\D{0,12})\s*[-№]?\s*2|2\s*-?\s*(й\s*)?(рк|рубеж)/i.test(n)?'rk2':/экз|exam/i.test(n)?'ex':'',gSub=n=>(ACT.find(s=>norm(n).includes(norm(s.short))||norm(n).includes(norm(s.name)))||{k:''}).k;
/* сколько вопросов в файлах, если админ это не записал: читаем их по одному в фоне */
let cntB=0;async function countF(){if(cntB)return;cntB=1;for(const m of mainT())if(!m.n)try{await fileQ(m.e.p);if(page==='tst')draw(1)}catch(e){console.warn(m.e.p,e)}}
PG.tst=a=>{setTimeout(countF,300);if(a[0]==='weak'&&S[a[1]]&&S[a[1]].q)return weakV(a[1]);return tstV(a)};
/* к вопросам из файла берём объяснения из базы предмета, если вопрос там есть */
const kN=x=>norm(plain(x)).replace(/ /g,'');
async function fileX(k,p){const q=await fileQ(p);if(!S[k]||!S[k].q)return q;try{const m={};(await quizOf(k)).forEach(x=>m[kN(x.q)+'|'+kN(x.v[0])]=x);return q.map(x=>{const y=!x.key&&m[kN(x.q)+'|'+kN(x.v[0])];if(!y)return x;if(x.why)return{...x,bid:y.id};const w={};(y.wo||[]).forEach((t,i)=>w[kN(y.v[i+1])]=t);return{...x,bid:y.id,why:y.why,wo:x.v.slice(1).map(v=>w[kN(v)]||'')}})}catch(e){return q}}

/* ===== вопрос ===== */
function qh(i,res){const q=Z.Q[i],lk=res||locked(i),cut=(Z.cut||{})[i]||[],tr=(Z.tr||lk&&q.tr)&&q.tr,why=lk||(Z.why||{})[i],a=Z.a[i],mul=qn(q)>1,sel=j=>Array.isArray(a)?a.includes(j):a===j;
 return`<div class="qq">${stH(i)}${fmt(q.q)}${tr?`<div class="tr">${fmt(q.tr)}</div>`:''}${q.img?`<img class="qi2" src="${q.img}" alt="Рисунок к вопросу">`:''}${mul?`<div class="tr">Верных ответов: ${qn(q)}</div>`:''}</div>${q.key?`<div class="qk"><input class="sel" data-q="${i}" data-key="1" value="${esc(a||'')}" placeholder="Впиши ответ" aria-label="Ответ"${lk?' disabled':''}>${lk?`<p class="${right(i)?'yy':'nn'}">${right(i)?'Верно':'Верный ответ: '+esc(q.key)}</p>`:''}</div>`:`<div class="qas">${Z.o[i].map(j=>`<label class="qa${lk?j<qn(q)?' y':sel(j)?' n':' z':cut.includes(j)?' cut':''}${sel(j)?' s':''}"><input type="${mul?'checkbox':'radio'}" name="v${i}" data-q="${i}" data-v="${j}"${sel(j)?' checked':''}${lk?' disabled':''}><span>${fmt(q.v[j])}${tr&&q.vt&&q.vt[j]&&q.vt[j]!==q.v[j]?`<div class="tr">${fmt(q.vt[j])}</div>`:''}${lk&&j&&sel(j)&&j>=qn(q)&&q.wo&&q.wo[j-1]?`<div class="tr">${inl(q.wo[j-1].replace(/^!/,''))}</div>`:''}</span></label>`).join('')}</div>`}${inst()&&!lk&&!res&&(mul||q.key)?`<button class="btn" data-a="chk" data-i="${i}" style="margin-top:14px">Проверить</button>`:''}${why&&q.why?`<div class="why">${md(q.why)}</div>`:''}`}
const PH='<div class="rl"><svg viewBox="0 0 40 40" width="100" height="100"><circle cx="20" cy="15" r="7" fill="#1f2937"/><path d="M6 40c1-11 7-15 14-15s13 4 14 15" fill="#1f2937"/></svg></div>';
const GRD=[[95,'A','4,0'],[90,'A-','3,67'],[85,'B+','3,33'],[80,'B','3,0'],[75,'B-','2,67'],[70,'C+','2,33'],[65,'C','2,0'],[60,'C-','1,67'],[55,'D+','1,33'],[50,'D','1,0'],[0,'F','0']],letter=p=>GRD.find(x=>p>=x[0]);
const PGN=40,chips=()=>{const N=Z.ids.length,b=Math.floor(Z.i/PGN)*PGN;return`${b?`<button class="pn" data-a="q" data-i="${b-1}" aria-label="Предыдущие вопросы">‹</button>`:''}${Z.ids.slice(b,b+PGN).map((_,j)=>{const i=b+j,l=locked(i);return`<button class="pn${l?right(i)?' ok':' bad':ansd(i)?' a':''}${i===Z.i?' on':''}" data-a="q" data-i="${i}" data-n="1" aria-label="Вопрос ${i+1}">${i+1}</button>`}).join('')}${b+PGN<N?`<button class="pn" data-a="q" data-i="${b+PGN}" aria-label="Следующие вопросы">›</button>`:''}`};
function resV(){
 const N=Z.ids.length,ok=okN(),p=Math.round(ok/N*100),g=letter(p),bad=Z.a.map((_,i)=>i).filter(i=>ansd(i)&&!right(i)),no=N-answN(),pa=N-no?Math.round(ok/(N-no)*100):0,sh=(Z.full?Z.a.map((_,i)=>i):bad),lim=Z.lim||40;
 const btn=`${bad.length?`<button class="btn" data-a="again" data-e="1">Только ошибки: ${bad.length}</button>`:''}<button class="btn${bad.length?' o':''}" data-a="again">Ещё раз</button><button class="lk" data-a="quit">К списку тестов</button>`;
 const rev=jrV()+`<div class="card in" style="--i:4"><div class="ch" style="justify-content:space-between"><h4 class="h4">${Z.full?'Все вопросы':bad.length?'Разбор ошибок':'Ошибок нет'}</h4><button class="btn o" data-a="fullr">${Z.full?'Только ошибки':'Показать все вопросы'}</button></div>${sh.slice(0,lim).map(i=>`<div class="rq"><p>Вопрос № ${i+1}${ansd(i)?'':', без ответа'}</p>${qh(i,1)}</div>`).join('')}${sh.length>lim?`<button class="btn o" data-a="more" style="margin-top:18px">Показать ещё, осталось ${sh.length-lim}</button>`:''}</div>`;
 if(SET.test==='sp')return`<div class="qz" data-t="sp"><div class="card in spr"><svg viewBox="0 0 40 40" width="150" height="150" aria-hidden="true"><circle cx="20" cy="20" r="16"/><circle class="v" cx="20" cy="20" r="16" style="stroke:${p>=70?'#15803d':p>=50?'#d19a00':'#dc2626'};stroke-dasharray:${p*1.005} 101"/></svg><b class="num">${p}%</b><div><h1>${esc(Z.name)}</h1><p>Верно ${ok} из ${N}. Ошибок ${N-ok-no}${no?`, без ответа ${no}`:''}.</p><p class="mu">По шкале университета это ${g[1]}.${Z.el?` Потрачено времени: ${mmss(Z.el)}.`:''}${no&&N-no?` Из отвеченных верно ${pa}%.`:''}</p><div class="ch">${btn}</div></div></div>${rev}</div>`;
 return nav()+`<div class="qz" data-t="plat"><div class="card acc"><div class="acb" style="cursor:default"><span>Тестирование завершено</span></div><div class="acd">${PH}<ul class="ful"><li><i class="fas fa-book"></i>Дисциплина: <b>${esc(Z.name)}</b></li><li><i class="fas fa-list"></i>${Z.ttl}</li>${Z.el?`<li><i class="fas fa-clock"></i>Потрачено времени: <b class="num">${mmss(Z.el)}</b></li>`:''}</ul><div class="acr"><div class="ch cn">${btn}</div></div></div></div><div class="card in"><h4 class="h4">Итоговые оценки</h4><table class="tbl c"><thead><tr><th>Балл</th><th>Буквенная оценка</th><th>Цифровой эквивалент</th></tr></thead><tbody><tr><td>${p}</td><td>${g[1]}</td><td>${g[2]}</td></tr></tbody></table></div><div class="card in" style="--i:2"><h4 class="h4">Результаты тестирования</h4><table class="tbl c"><thead><tr><th>Всего вопросов</th><th>Из них правильно</th><th>Оценка за тестирование</th></tr></thead><tbody><tr><td>${N}</td><td>${ok}</td><td>${p}</td></tr></tbody></table>${no&&N-no?`<p class="mu" style="margin-top:12px">Без ответа ${no}. Из отвеченных верно ${pa}%.</p>`:''}</div>${rev}</div>`+foot}
PG.run=()=>{
 if(!Z)return tstV([]);if(Z.done)return resV();
 const N=Z.ids.length,n=answN();
 if(SET.test==='sp'){const ok=inst()?okN():0;return`<div class="qz" data-t="sp"><header class="sph"><button class="btn o" data-go="tst"><i class="bx bx-chevron-left"></i> Тесты</button><div><b>${esc(Z.name)}</b><span>${Z.ttl}. Отвечено <i id="ans">${n}</i> из ${N}${inst()&&n?`, верно ${ok}`:''}</span></div>${SET.tmr?`<span class="tmr num" id="tm" title="Осталось времени">${mmss(tmLeft())}</span>`:''}<button class="btn" data-a="fin">Завершить</button></header><div class="spb"><i style="width:${n/N*100}%"></i></div><div class="sp2"><div class="card"><p class="qno">Вопрос ${Z.i+1}${owC()}</p>${qh(Z.i)}<div class="spn"><button class="btn o" data-a="q" data-i="${Z.i-1}"${Z.i?'':' disabled'}>Назад</button><button class="btn i" data-a="${Z.i<N-1?'q':'fin'}" data-i="${Z.i+1}">${Z.i<N-1?'Дальше':'Завершить'}</button></div></div><aside class="card"><div class="cps">${chips()}</div></aside></div></div>`}
 return nav()+`<div class="qz" data-t="plat"><div class="card acc"><button class="acb${Z.hid?' cl':''}" data-a="fold" aria-expanded="${!Z.hid}"><span>${esc(Z.name)}</span>${Z.hid?`${SET.tmr?`<em>До завершения осталось: <b id="tm" class="num">${mmss(tmLeft())}</b></em>`:''}<em>Вы ответили на <b id="ans">${n}</b> из <b>${N}</b></em>`:''}</button>${Z.hid?'':`<div class="acd">${PH}<ul class="ful"><li><i class="fas fa-book"></i>Дисциплина: <b>${esc(Z.name)}</b></li><li><i class="fas fa-list"></i>Вид контроля: <b>${esc(Z.ttl)}</b></li></ul><div class="acr">${SET.tmr?`<div class="l">До завершения осталось</div><div class="t num" id="tm">${mmss(tmLeft())}</div>`:''}<p>Вы ответили на <em id="ans">${n}</em> из <em>${N}</em></p><button class="btn i" data-a="all">${Z.all?'По одному вопросу':'Показать все вопросы'}</button></div></div>`}</div>${Z.all?`<div class="owa">${owC()}</div>`+Z.ids.map((_,i)=>`<div class="card"><div style="font-size:18px">Вопрос № ${i+1}</div>${qh(i)}</div>`).join('')+'<div style="text-align:right;margin-bottom:70px"><button class="btn g" data-a="fin">Завершить</button></div>':`<div class="card"><div class="qn"><button data-a="q" data-i="${Z.i-1}"${Z.i?'':' disabled'} aria-label="Предыдущий вопрос"><i class="fas fa-chevron-left"></i></button><select id="qs" aria-label="Вопрос">${Z.ids.map((_,i)=>`<option value="${i}"${i===Z.i?' selected':''}>Вопрос ${i+1}</option>`).join('')}</select><button data-a="q" data-i="${Z.i+1}"${Z.i<N-1?'':' disabled'} aria-label="Следующий вопрос"><i class="fas fa-chevron-right"></i></button>${owC()}</div>${qh(Z.i)}<div class="spn"><button class="btn o" data-a="q" data-i="${Z.i-1}"${Z.i?'':' disabled'}>Назад</button><button class="btn i" data-a="${Z.i<N-1?'q':'fin'}" data-i="${Z.i+1}">${Z.i<N-1?'Следующий вопрос':'Завершить'}</button></div><div class="qb"><div>${chips()}</div><button class="btn g" data-a="fin">Завершить</button></div></div>`}</div>`+foot};

/* ===== начать, продолжить, закончить ===== */
async function srcQ(e){if(e.t==='file')return fileX(e.k,e.p);if(e.t==='own'){const q=await oQ(e.i);if(!q)throw new Error('own');return q.map((x,i)=>({...x,id:'o'+i}))}if(MYT[e.t]&&e.k[1]==='|'){const p=e.k.slice(2);return srcQ(e.k[0]==='o'?{t:'own',i:p}:{t:'file',p,k:(FILES.find(f=>f.path===p)||{}).k})}return quizOf(e.k)}
/* как называется тест: предмет и что за вопросы */
function nameT(e,n){if(e.t==='own'){const o=ownL().find(x=>x.id==e.i)||{name:'Свой тест'},k=oK(o);return k?[S[k].name,(o.sec?SECT.find(x=>x[0]===o.sec)[1]:o.name)+', '+qN(n)]:[o.name,qN(n)]}if(MYT[e.t]&&e.k[1]==='|')return[nameT(e.k[0]==='o'?{t:'own',i:e.k.slice(2)}:{t:'file',p:e.k.slice(2)},n)[0],MYT[e.t]];if(e.t==='file'){const f=FILES.find(f=>f.path===e.p)||{name:'Тест'};return[S[f.k]?S[f.k].name:bare(f.name),(SECT.find(x=>x[0]===(f.sec||'ex'))||SECT[2])[1]+', '+qN(n)]}return[S[e.k].name,MYT[e.t]?MYT[e.t]:e.t==='all'?'Экзамен, '+qN(n):e.t==='umk'?'УМКД 2026, '+qN(n):'Тема '+e.t]}
async function openZ(z){const by={};(await srcQ(z.e)).forEach(x=>by[x.id]=x);if(!z.ids.every(i=>by[i]))return false;z.Q=z.ids.map(i=>by[i]);Z=z;return true}
async function startT(e,o={}){
 const key=zKey(e),sv=savedZ()[key];closeAll();
 try{if(sv&&!o.fresh&&!o.ids){if(await openZ(sv)){toast(`Продолжаем: отвечено ${sv.n} из ${sv.N}`);return path==='run'?draw():go('run')}}
  let q=await srcQ(e);if(o.ids)q=q.filter(x=>o.ids.includes(x.id));else if(MYT[e.t]){const er=(e.t==='err'?errs:e.t==='rep'?due:stG)(e.k).map(String);q=q.filter(x=>er.includes(String(x.id)))}else if(e.t==='umk')q=q.filter(x=>x.u);else if(!['all','file','own'].includes(e.t))q=q.filter(x=>x.t===+e.t);
  if(!q.length)return toast('Здесь пока нет вопросов');if(SET.ord!=='ord')q=shuf(q);if(SET.ord==='new'){const kn=knO(erK(e));q.sort((a,b)=>(kn[a.id]||0)-(kn[b.id]||0))}if(e.sim)q=shuf(q).slice(0,SET.exn);const[name,tt0]=nameT(e,q.length),ttl=e.sim?'Пробный экзамен, '+qN(q.length):tt0;
  Z={key,e:{...e},er:erK(e),name,ttl:o.ids?'Работа над ошибками':ttl,sub:o.ids?1:0,ids:q.map(x=>x.id),o:q.map(x=>shuf(x.v.map((_,j)=>j))),a:q.map(()=>null),i:0,cut:{},why:{},ck:{},t0:Date.now(),Q:q};
  if(o.fresh){const a=savedZ();delete a[key];store('zs',a)}path==='run'?draw():go('run')}
 catch(x){console.error(x);toast('Вопросы не открылись. Проверь интернет и попробуй ещё раз.')}}
/* то же для одного вопроса базы: маленькие тесты под устными вопросами */
function markQ(k,id,ok){const e=store('err')||{},m=e[k]=e[k]||{},a=store('kn')||{},n=a[k]=a[k]||{};ansM(k,id,ok);if(ok){delete m[id];n[id]=1}else{m[id]=1;delete n[id]}if(!Object.keys(m).length)delete e[k];store('err',e);store('kn',a)}
/* запомнить ошибку или убрать её, когда ответил верно */
function markE(l){const e=store('err')||{},k=Z.er||Z.k,m=e[k]=e[k]||{};const cl=i=>right(i)&&!(Z.w||{})[i],cn=Z.cn=Z.cn||{};/* каждый ответ идёт в счёт дня и в повторение один раз */l.forEach(i=>{if(ansd(i)&&!cn[i]){cn[i]=1;ansM(k,Z.ids[i],cl(i))}});l.forEach(i=>{if(cl(i))delete m[Z.ids[i]];else if(ansd(i))m[Z.ids[i]]=1});if(!Object.keys(m).length)delete e[k];store('err',e);
 const a=store('kn')||{},n=a[k]=a[k]||{};l.forEach(i=>{if(cl(i))n[Z.ids[i]]=1;else if(ansd(i))delete n[Z.ids[i]]});store('kn',a)}
/* после ответа сразу следующий вопрос, если так выбрано в настройках */
const nextA=(i,ms)=>SET.auto&&!Z.all&&setTimeout(()=>{if(live()&&Z.i===i&&!Z.all)AC.q({i:i+1})},ms);
function finish(){
 Z.done=Date.now();const N=Z.ids.length,ok=okN(),p=Math.round(ok/N*100);
 markE(Z.ids.map((_,i)=>i));jrAdd();
 if(!MYT[Z.e.t]&&!Z.help&&!Z.sub){const b=store('best')||{};b[Z.key]=Math.max(b[Z.key]||0,p);store('best',b)}
 saveZ();closeAll();draw();bubble(p>=90?`Отлично! ${ok} из ${N}. Мурр.`:p>=70?`Хорошо, ${ok} из ${N}. Ошибки разобраны ниже.`:`Верно ${ok} из ${answN()} отвеченных. Внизу разбор ошибок.`);if(p>=70)catHop();if(R3)R3.redo()}
async function addOwn(name,buf,text,k){
 let q;try{q=parseQ(text!=null?text:await readDoc(name,buf))}catch(e){console.error(e);return toast('Файл не прочитался. Попробуй сохранить его как .docx или .txt')}
 if(!q.length)return toast('Не нашёл вопросов. Нажми «Какие форматы подходят»');name=name.replace(/\.(docx?|txt)$/i,'');const l=ownL().filter(x=>x.name!==name),was=ownL().find(x=>x.name===name)||{},id=Date.now().toString(36);
 try{await db('own:'+id,q);for(const x of ownL().filter(x=>x.name===name))await db('own:'+x.id,null)}catch(e){return toast('Браузер не дал сохранить файл')}const o={id,name,n:q.length,d:iso(new Date()),k:was.k||k||gSub(name),sec:was.sec||gSec(name)};if(!S[o.k])o.k='';l.unshift(o);store('ownl',l);
 if(path!=='own')await go('own');else{closeAll();draw(1)}ownDlg(id,1)}
const pickFile=(acc,f,many)=>{const i=document.createElement('input');i.type='file';i.accept=acc;i.multiple=!!many;i.onchange=()=>i.files.length&&f([...i.files]);i.click()};
Object.assign(AC,{
 /* главный тест предмета одной кнопкой */
 exam(e){go('tst/ready/'+e.k)},
 unfx(e){const z=savedZ()[e.i];if(z)ask('Убрать незаконченный тест?',esc(z.name)+'. Отвечено '+z.n+' из '+z.N+', эти ответы сотрутся.','Убрать',()=>{const a=savedZ();delete a[e.i];store('zs',a);if(Z&&Z.key===e.i)Z=null;draw(1)})},
 run(e){const o={};['k','t','p','i','sim'].forEach(x=>{if(e[x]!=null)o[x]=e[x]});startT(o)},fresh(e){const o={};['k','t','p','i','sim'].forEach(x=>{if(e[x]!=null)o[x]=e[x]});ask('Начать заново?','Ответы незаконченного теста сотрутся.','Начать',()=>startT(o,{fresh:1}))},
 again(e){startT(Z.e,e.e?{ids:Z.ids.filter((_,i)=>ansd(i)&&!right(i))}:{fresh:1})},quit(){const e=Z&&Z.e||{},o=e.t==='own'||String(e.k)[1]==='|'&&e.k[0]==='o';Z=null;go(o?'own':S[e.k]?'tst/ready/'+e.k:'tst')},ownx(e){const o=ownL().find(x=>x.id===e.i);ask('Удалить тест?',esc(o.name),'Удалить',async()=>{await db('own:'+e.i,null);store('ownl',ownL().filter(x=>x.id!==e.i));const a=savedZ();delete a['o|'+e.i];store('zs',a);const r=store('err')||{};delete r['o|'+e.i];store('err',r);draw(1)})},
 ownp(e){startT({t:'own',i:e.i})},owne(e){ownDlg(e.i)},ownm(e,ev,b){mnu(b,[['pencil','Подписать',`data-a="owne" data-i="${e.i}"`],['trash','Удалить',`data-a="ownx" data-i="${e.i}"`]])},
 load(){pickFile('.txt,.docx,.doc',async f=>addOwn(f[0].name,await f[0].arrayBuffer()))},ptxt(){dlg(`<h2>Вставить вопросы</h2><textarea id="ptx" class="ptx" rows="11" aria-label="Вопросы" placeholder="1. Столица Казахстана?&#10;+ Астана&#10;- Алматы&#10;- Кокшетау"></textarea><div class="ch cn"><button class="btn g" data-a="paste">Сделать тест</button></div>`,'640px');$('#ptx').focus()},paste(){const t=$('#ptx').value;if(!t.trim())return toast('Вставь вопросы в поле');addOwn('Вставленный тест '+dm(new Date()).slice(0,5)+' '+new Date().toTimeString().slice(0,5),null,t)},
 fhelp(){dlg(`<h2>Какие форматы подходят</h2><div class="g3"><div><h3>С тегами</h3><pre>&lt;question&gt; Вопрос
&lt;variantright&gt; верный
&lt;variant&gt; неверный
&lt;variant&gt; неверный</pre><p>Если &lt;variantright&gt; нет, верным считается первый вариант.</p></div><div><h3>Плюс и минус</h3><pre>1. Вопрос
+ верный
- неверный
- неверный</pre></div><div><h3>С буквами</h3><pre>1. Вопрос
A) вариант
B) вариант
Ответ: B</pre></div></div>`,'820px')},
 q(e){const i=+e.i;if(i<0||i>=Z.ids.length)return;Z.i=i;saveZ();draw(1)},all(){Z.all=!Z.all;draw()},fold(){Z.hid=!Z.hid;draw(1)},fullr(){Z.full=!Z.full;Z.lim=40;draw(1)},more(){Z.lim=(Z.lim||40)+40;draw(1)},
 chk(e){if(!ansd(+e.i))return toast('Сначала ответь');(Z.ck=Z.ck||{})[e.i]=1;markE([+e.i]);saveZ();draw(1)},
 half(){Z.help=1;jrHp(Z.i);const q=Z.Q[Z.i],w=shuf(Z.o[Z.i].filter(j=>j>=qn(q)));Z.cut[Z.i]=w.slice(0,Math.min(2,w.length-1));draw(1)},why(){const q=Z.Q[Z.i];if(!ansd(Z.i))return toast('Сначала выбери ответ');Z.help=1;Z.why[Z.i]=1;draw(1);if(!q.why)KEY()?AC.askq({i:Z.i}):toast('К этому вопросу объяснения нет')},tr(){Z.tr=!Z.tr;draw(1);pan()},
 goog(){gooQ(Z.i)},voice(){const q=Z.Q[Z.i];speak(q.q+'. '+Z.o[Z.i].map((j,n)=>(n+1)+'. '+q.v[j]).join('. '),1)},
 fin(){const n=Z.ids.length-answN();if(!n)return finish();ask('Завершить тестирование?','Без ответа: '+n,'Завершить',finish,'Вернуться')}
});
const plain=t=>String(t).replace(/\u0002[^\u0003]*\u0003/g,' ').replace(/```\w*|[`*]/g,'').trim();
/* выбор ответа */
function pickA(el){const i=+el.dataset.q,j=+el.dataset.v;if(locked(i))return;if(el.type==='checkbox'){const a=new Set(Z.a[i]||[]);el.checked?a.add(j):a.delete(j);Z.a[i]=[...a]}else Z.a[i]=j;saveZ();if(inst()&&el.type!=='checkbox'){markE([i]);draw(1);if(right(i))nextA(i,900);return}if(el.type!=='checkbox'&&!owOn())nextA(i,350);
 const n=$(`.pn[data-n][data-i="${i}"]`);if(n)n.classList.toggle('a',ansd(i));const a=$('#ans');if(a)a.textContent=answN();$$(`.qa input[data-q="${i}"]`).forEach(x=>x.closest('.qa').classList.toggle('s',x.checked));const b=$('.spb i');if(b)b.style.width=answN()/Z.ids.length*100+'%';owPick(i)}
