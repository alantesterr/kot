'use strict';
/* Журнал совёнка: где была ошибка, что выбрал сначала и потом, где брал подсказку. Готовый текст для любого ИИ.
   store('jr'): последние 20 тестов {i,d,e,er,n,t,N,ok,no,it:[[номер вопроса, 0 ошибка | 1 исправил | 2 с подсказкой, что выбирал сначала [...], последний ответ]]}
   Самих вопросов тут нет, они берутся из теста. Z.lg: все ответы, на которые отреагировал совёнок, Z.hp: где брал подсказку */
const JRN=20,JRA=30,JRK=['Ошибка','Исправлено','С подсказкой'],jrL=()=>store('jr')||[];
const jrHp=i=>{if(!live()||ansd(i))return;(Z.hp=Z.hp||{})[i]=1;saveZ()};
const jrLg=i=>{const a=(Z.lg=Z.lg||{})[i]=Z.lg[i]||[];if(JSON.stringify(a[a.length-1])!==owKey(i))a.push(JSON.parse(owKey(i)))};
/* запись про открытый тест. Пока он идёт, берём только то, на что уже был ответ и реакция */
function jrNow(z=Z){const it=[];z.ids.forEach((id,i)=>{if(!ansd(i)||!z.done&&!locked(i)&&(z.rx||{})[i]!==owKey(i))return;
  const k=!right(i)?0:(z.w||{})[i]?1:(z.hp||{})[i]?2:-1;if(k<0)return;const h=((z.lg||{})[i]||[]).filter(x=>JSON.stringify(x)!==owKey(i));it.push([id,k,h,z.a[i]])});
 return{i:'t'+z.t0,d:z.done||Date.now(),e:z.e,er:z.er,n:z.name,t:z.ttl,N:z.ids.length,ok:okN(),no:z.ids.length-answN(),it}}
function jrAdd(){const j=jrNow();if(j.it.length)store('jr',[j,...jrL().filter(x=>x.i!==j.i)].slice(0,JRN))}
const jrC=(j,k)=>j.it.filter(x=>x[1]===k).length,jrS=j=>[[0,'ошибок'],[1,'исправлено'],[2,'с подсказкой']].map(([k,t])=>jrC(j,k)?t+' '+jrC(j,k):'').filter(Boolean).join(', ');
/* вопросы записи: сначала ошибки. Если тест удалён, вернётся пусто */
async function jrQ(j){const by={};(Z&&'t'+Z.t0===j.i?Z.Q:await srcQ(j.e)).forEach(q=>by[q.id]=q);return j.it.filter(x=>by[x[0]]).map(x=>({q:by[x[0]],k:x[1],h:x[2],a:x[3],n:jrR(j,x[0])})).sort((x,y)=>x.k-y.k)}
/* сколько раз этот вопрос уже был в прошлых тестах с ошибкой */
const jrR=(j,id)=>jrL().filter(x=>x.i!==j.i&&x.d<j.d&&x.er===j.er&&x.it.some(y=>String(y[0])===String(id)&&y[1]<2)).length;
const jrA=(q,a)=>q.key?String(a):[].concat(a).map(n=>plain(q.v[n]||'')).join('; '),jrY=q=>q.key?q.key:q.v.slice(0,qn(q)).map(plain).join('; ');
const JRP=`Это журнал моих тренировочных тестов. Помоги проработать ошибки.
1. Сначала скажи в двух-трёх фразах, какие темы я путаю.
2. Потом разбери ошибки по темам, похожие вместе: почему верный ответ верный, чем от него отличается то, что выбрано у меня, простой пример и как запомнить.
3. Про «Исправлено» и «С подсказкой» скажи коротко.
4. В конце задай один новый вопрос по самой слабой теме и подожди моего ответа. Потом ещё один, всего три.
Пиши простыми словами. Верные ответы взяты из самого теста. Если какой-то кажется неправильным, скажи об этом.`;
const jrT1=(x,n)=>`${n}. [${JRK[x.k]}${x.n?`, уже ${x.n+1}-й раз`:''}] ${plain(x.q.q)}${x.q.img?' (к вопросу есть рисунок, тут его нет)':''}\n${x.q.key?'':'Варианты: '+x.q.v.map(plain).sort((a,b)=>a<b?-1:1).join(' | ')+'\n'}${x.h.length?'Сначала выбрано: '+x.h.map(a=>jrA(x.q,a)).join(', потом ')+'\n':''}${x.k?'':'Мой ответ: '+jrA(x.q,x.a)+'\n'}Верный ответ: ${jrY(x.q)}${x.q.why?'\nОбъяснение на сайте: '+plain(x.q.why).slice(0,400):''}`;
/* текст для ИИ: одна запись или несколько сразу */
async function jrX(l,max=1e9){let left=max,all=0,o=[];for(const j of l){const q=await jrQ(j).catch(()=>[]);all+=q.length;const s=q.slice(0,Math.max(0,left));left-=s.length;if(s.length)o.push(`Тест: ${j.n}. ${j.t}. ${dm(new Date(j.d))}\nВерно ${j.ok} из ${j.N}${j.no?', без ответа '+j.no:''}. В журнале: ${jrS(j)}.\n\n${s.map((x,n)=>jrT1(x,n+1)).join('\n\n')}`)}
 return{t:o.join('\n\n==========\n\n'),n:max-left,all}}
const jrG=i=>i==='now'?[jrNow()]:i==='day'?jrD():jrL().filter(x=>x.i===i),jrD=()=>jrL().filter(x=>iso(new Date(x.d))===iso(new Date()));
const jrB=i=>`${KEY()?`<button class="btn" data-a="jrai" data-i="${i}">Разобрать с помощником</button>`:''}<button class="btn${KEY()?' o':''}" data-a="jrcp" data-i="${i}">Скопировать для ИИ</button>`;
/* на странице итогов */
const jrV=()=>{const j=jrNow();return j.it.length?`<div class="card in jrc" style="--i:3">${OWLS}<div><h4 class="h4">Журнал совёнка</h4><p>${cap(jrS(j))}. Скинь его ИИ, и он разберёт ошибки по темам.</p><div class="ch">${jrB('now').replace('class="btn"','class="btn o"')}<button class="lk" data-a="jro" data-i="now">Открыть журнал</button></div></div></div>`:''};
/* строка на странице «Тестирование» */
const jrW=()=>{const n=jrL().length;return n?`<div class="tsr jrw"><div><b>Журнал совёнка</b><small>Ошибки прошлых тестов, чтобы разобрать их с ИИ</small></div><button class="btn o" data-a="jrl">Открыть</button></div>`:''};
Object.assign(AC,{
 jrl(){const l=jrL(),d=jrD();dlg(`<h2>Журнал совёнка</h2>${l.length?`${d.length>1?`<div class="tsr"><div><b>Всё за сегодня</b><small>${plural(d.length,'тест','теста','тестов')} одним текстом</small></div><button class="btn" data-a="${KEY()?'jrai':'jrcp'}" data-i="day">${KEY()?'Разобрать':'Скопировать'}</button></div>`:''}${l.map(j=>`<div class="tsr"><div><b>${esc(j.n)}</b><small>${dm(new Date(j.d)).slice(0,5)}, верно ${j.ok} из ${j.N}. ${cap(jrS(j))}</small></div><button class="btn o" data-a="jro" data-i="${j.i}">Открыть</button></div>`).join('')}<div class="ch cn"><button class="lk" data-a="jrz">Очистить журнал</button></div>`:'<p style="text-align:center">Пока пусто. Закончи тест, и ошибки появятся здесь.</p>'}`,'640px')},
 async jro(e){const j=jrG(e.i)[0];if(!j)return;let q;try{q=await jrQ(j)}catch(x){q=[]}if(!q.length)return toast(j.it.length?'Этого теста на сайте больше нет':'Ошибок пока нет');
  const ag=!live()&&!savedZ()[zKey(j.e)];
  dlg(`<h2>Журнал совёнка</h2><p class="mu" style="text-align:center">${esc(j.n)}. ${cap(jrS(j))}</p><div class="ch cn">${jrB(e.i)}</div><div class="jrq">${q.slice(0,80).map(x=>`<section data-k="${x.k}"><small>${JRK[x.k]}${x.n?`, уже ${x.n+1}-й раз`:''}</small><p>${fmt(x.q.q)}</p>${x.h.concat(x.k?[]:[x.a]).map(a=>`<p class="nn">${esc(jrA(x.q,a))}</p>`).join('')}<p class="yy">${esc(jrY(x.q))}</p></section>`).join('')}</div>${q.length>80?`<p class="mu">Здесь первые 80. В тексте для ИИ все ${q.length}.</p>`:''}<div class="ch cn">${ag?`<button class="lk" data-a="jrg" data-i="${e.i}">Пройти эти вопросы ещё раз</button>`:''}<button class="lk" data-a="jrf" data-i="${e.i}">Скачать файлом</button></div>`,'720px')},
 async jrcp(e){const x=await jrX(jrG(e.i));if(!x.t)return toast('Копировать пока нечего');const t=JRP+'\n\n'+x.t;try{await navigator.clipboard.writeText(t);toast('Скопировано. Вставь в любой ИИ')}catch(r){dlg(`<h2>Журнал для ИИ</h2><textarea class="ptx" rows="14" readonly aria-label="Журнал">${esc(t)}</textarea><p class="mu">Браузер не дал скопировать сам. Выдели текст и скопируй.</p>`,'640px');$('#dlg textarea').select()}},
 async jrf(e){const x=await jrX(jrG(e.i));if(x.t)save(new Blob(['\ufeff'+JRP+'\n\n'+x.t],{type:'text/plain'}),'Журнал ошибок '+dm(new Date())+'.txt')},
 async jrai(e){if(!KEY())return AC.jrcp(e);if(busyA)return toast('Сейчас ответит на прошлый вопрос');const x=await jrX(jrG(e.i),JRA);if(!x.t)return toast('Разбирать пока нечего');if($('#dlg').open)$('#dlg').close();owPan(0);
  say(x.all>x.n?`Разбери мои ошибки: первые ${x.n} из ${x.all}`:'Разбери мои ошибки','Журнал ошибок студента:\n'+x.t,JRP)},
 jrg(e){const j=jrG(e.i)[0];if(!j)return;$('#dlg').close();startT(j.e,{ids:j.it.map(x=>x[0])})},
 jrz(){ask('Очистить журнал?','Записи о прошлых тестах сотрутся. Раздел «Мои ошибки» останется.','Очистить',()=>{store('jr',null);draw(1)})}});
