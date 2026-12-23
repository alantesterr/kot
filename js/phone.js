'use strict';
/* Телефон: расписание (Shokan) и оценки с размерами и расположением StudyPlay, во весь экран, без верхней полосы. Остальные виды не меняются */
const isPh=()=>document.body.classList.contains('ph'),ib=(a,ic,t,x='')=>`<button class="k-pib" data-a="${a}" aria-label="${t}" title="${t}"${x}><i class="bx bx-${ic}"></i></button>`;
/* ===== расписание ===== */
const schP0=PG.sch;let phV=store('phv')||'week';
function phS(){
 const ls=lessons(week)||[],td=-inDays(dt(week));if(dayI==null)dayI=td>=0&&td<6?td:Math.max(0,[0,1,2,3,4,5].findIndex(d=>ls.some(l=>l.d===d)));
 const i=WK.indexOf(week),on=(d,r)=>ls.filter(l=>l.d===d&&l.r===r&&(l.at||!holiday(week,d))),kn=l=>KL[l.kind]||l.kind,ar=(j,ic,t)=>`<button class="k-par" data-a="wk" data-w="${WK[j]||''}"${WK[j]?'':' disabled'} aria-label="${t}"><i class="bx bx-chevron-${ic}"></i></button>`;
 const top=`<header class="k-psh">${seg('phv',phV,[['day','День'],['week','Неделя']],'k-psg')}<span></span>${phV==='week'?ar(i-1,'left','Прошлая неделя')+ar(i+1,'right','Следующая неделя'):''}${ib('phc','calendar','Выбрать дату')}</header>`;
 if(phV==='week'){const ds=[0,1,2,3,4].concat(ls.some(l=>l.d===5)?5:[]);
  return`<div class="k-ps">${top}<table class="k-pw"><thead><tr><th class="tc"></th>${ds.map(d=>`<th${d===td?' class="td"':''}><span>${SL[d]}</span><b>${dt(week,d).getDate()}</b></th>`).join('')}</tr></thead><tbody>${T.map((t,r)=>`<tr><th class="tc"><b>${t.start}</b><span>${t.end}</span></th>${ds.map(d=>{const l=on(d,r)[0];return l?`<td><button data-a="les" data-i="${ls.indexOf(l)}" data-to="${l.r}"${l.kind==='ЭКЗ'?' class="ex"':''}><b>${esc(S[l.k].name)}</b><span>${esc(kn(l))}</span></button></td>`:'<td class="e"></td>'}).join('')}</tr>`).join('')}</tbody></table></div>`}
 const us=T.map((_,r)=>on(dayI,r)),a=us.findIndex(x=>x.length),b=us.length-1-[...us].reverse().findIndex(x=>x.length),ho=holiday(week,dayI),mn=t=>{const[h,m]=t.split(':');return h*60+ +m},day=dt(week,dayI);
 return`<div class="k-ps">${top}<div class="k-pst">${ar(i-1,'left','Прошлая неделя')}<div>${SL.map((x,d)=>`<button class="k-pdy" data-a="dayi" data-v="${d}" aria-pressed="${d===dayI}" aria-label="${D[d]} ${dt(week,d).getDate()}"><span>${x}</span><i class="${ls.some(l=>l.d===d&&(l.at||!holiday(week,d)))?'on':''}"></i></button>`).join('')}</div>${ar(i+1,'right','Следующая неделя')}</div>
 <div class="k-pbn">${D[dayI].toUpperCase()}, ${day.getDate()} ${MON[day.getMonth()].toUpperCase()}</div><ol class="k-pl">${T.map((t,r)=>`<li${us[r].length?' class="has"':''}><div class="k-ptm"><b>${t.start}</b><span>${t.end}</span></div><div>${us[r].map(l=>`<button data-a="les" data-i="${ls.indexOf(l)}" data-to="${l.r}"${l.kind==='ЭКЗ'?' class="ex"':''}><small>${esc(kn(l).toUpperCase())}${l.room?`<u>${esc(aud(l.room))}</u>`:''}</small><b>${esc(S[l.k].name)}</b></button>`).join('')||(a>=0&&r>a&&r<b?`<em>Окно ${mn(t.end)-mn(t.start)} минут</em>`:'')}</div></li>`).join('')}</ol>${a<0?`<p class="k-pfr">${ho?'Выходной: '+esc(ho.name):'В этот день пар нет'}</p>`:''}</div>`}
PG.sch=a=>isPh()&&schM()==='shk'?phS():schP0(a);
/* шаг пальцем: в виде «День» день, в «Неделе» неделя */
function phStep(d){const i=WK.indexOf(week);if(phV==='day'){const n=dayI+d;if(n>=0&&n<6)dayI=n;else{if(!WK[i+d])return;week=WK[i+d];dayI=d>0?0:5}}else{if(!WK[i+d])return;week=WK[i+d]}closeAll();draw(1)}
let phT=null,phB=null;const phX=()=>{if(phB)phB.remove();phB=null;phT=null};
addEventListener('touchstart',e=>{phT=null;if(e.touches.length===1&&e.target.closest&&e.target.closest('.k-ps')&&!$('#dlg').open)phT={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});
addEventListener('touchmove',e=>{if(!phT)return;const t=e.touches[0],dx=t.clientX-phT.x,dy=t.clientY-phT.y;if(!phT.h){if(Math.abs(dx)<10&&Math.abs(dy)<10)return;if(Math.abs(dx)<=Math.abs(dy)*1.3)return phX();phT.h=1}
 const d=dx>0?-1:1,p=Math.min(1,Math.abs(dx)/80);phT.d=d;phT.p=p;if(!phB){phB=document.createElement('div');phB.className='k-psw';phB.setAttribute('aria-hidden','true');document.body.append(phB)}phB.innerHTML=`<i class="bx bx-chevron-${d<0?'left':'right'}"></i>`;phB.classList.toggle('ok',p>=1);phB.style.cssText=`top:${Math.max(60,Math.min(innerHeight-110,t.clientY-22))}px;${d<0?'left':'right'}:${-46+p*62}px;opacity:${Math.min(1,p*1.6)}`},{passive:true});
addEventListener('touchend',()=>{const s=phT;phX();if(s&&s.d&&s.p>=1)phStep(s.d)});addEventListener('touchcancel',phX);
/* ===== оценки ===== */
const graP0=PG.gra;
const pCol=v=>v==null||!v?'':v>=90?'g':v>=70?'b':v>=50?'y':'r',gV=x=>({c:avg(x),r:rate(x),f:total(x)});
const pV=k=>{const g=gr()[k]||{};return{...gV(g),r1:g.r1,r2:g.r2,e:g.e}},RGP=k=>[['c','Ср. тек.'],['r','Рейтинг'],['e',exN(k)],['f','Итоговая'],['r1','РК 1'],['r2','РК 2']],arcS=x=>`stroke-dasharray:${(x||0)*1.3195} 132`;
let pO='';/* предмет, у которого открыты текущие */
const pmC=k=>{const g=gr()[k]||{},m=g.m||(g.c!=null?[g.c]:[]);return m.map((x,i)=>`<button class="gmk ${gMc(x)}" data-a="pmx" data-k="${k}" data-i="${i}" aria-label="Убрать ${f2(x)}">${f2(x)}<i class="bx bx-x"></i></button>`).join('')};
const pmH=k=>`<div class="k-pm"><span class="k-pmc">${pmC(k)}</span><span class="k-pmn"><input id="pmi" data-k="${k}" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="Оценка" aria-label="Новая текущая оценка"><button data-a="pma" data-k="${k}" aria-label="Добавить ещё"><i class="bx bx-plus"></i></button></span></div>`;
function pjV(s){const v=pV(s.k),rg=([f,n])=>{const x=v[f],w=`<span>${n}</span><i><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><circle class="v ${pCol(x)}" cx="24" cy="24" r="21" style="${arcS(x)}"/></svg>`;
  return f==='c'?`<button class="k-pr ed" data-r="c" data-a="pmk" data-k="${s.k}" aria-expanded="${pO===s.k}">${w}<b${x==null?' class="z"':''}>${x==null?'+':f2(x)}</b></i></button>`:f==='r'||f==='f'?`<div class="k-pr" data-r="${f}">${w}<b>${x==null?0:f2(x)}</b></i></div>`:`<label class="k-pr ed" data-r="${f}">${w}<input data-g="${f}" data-k="${s.k}" inputmode="decimal" enterkeyhint="done" autocomplete="off" maxlength="5" placeholder="+" value="${x==null?'':x}" aria-label="${n}"></i></label>`};
 return`<article class="k-pj" data-c="${s.k}"><header><div><h3>${esc(s.name)}</h3><small>Преподаватель: ${esc((SCH.tpl.find(x=>x.k===s.k&&x.kind==='Л')||SCH.tpl.find(x=>x.k===s.k)||{teacher:'не указан'}).teacher)}</small></div></header><div class="k-prs">${RGP(s.k).map(rg).join('')}</div>${pO===s.k?pmH(s.k):''}<p>${hintG(s.k,gr()[s.k])}</p></article>`}
const pSum=()=>{const a=gpa();return a?`Средний итог ${f2(a.avg)}, GPA ${a.gpa.toFixed(2)}`:trs('Нажми на кружок и впиши балл')};
/* обновить карточку на месте: поле, где стоит курсор, не трогаем, иначе телефон спрячет клавиатуру */
function pUp(k){const el=$(`.k-pj[data-c="${k}"]`);if(!el)return;const v=pV(k);RGP(k).forEach(([f])=>{const r=el.querySelector(`[data-r="${f}"]`),x=v[f],c=r.querySelector('.v'),b=r.querySelector('b'),i=r.querySelector('input');c.setAttribute('class','v '+pCol(x));c.style.cssText=arcS(x);if(b){b.textContent=x==null?f==='c'?'+':0:f2(x);b.className=f==='c'&&x==null?'z':''}if(i&&i!==document.activeElement)i.value=x==null?'':x});
 const p=el.querySelector(':scope>p'),m=el.querySelector('.k-pmc'),s=$('.k-pgs');p.textContent=hintG(k,gr()[k]);if(m)m.innerHTML=pmC(k);if(s)s.textContent=pSum();$('.k-pgh>i').className=gpa()?'on':'';if(LG!=='ru')trDom(p)}
/* текущие одного предмета: запомнить список целиком */
function pmS(k,m){const G=gr(),g=G[k]=G[k]||{};delete g.c;if(m.length)g.m=m;else delete g.m;if(!Object.keys(g).length)delete G[k];store('gr',G);pUp(k)}
const pmL=k=>{const g=gr()[k]||{};return g.m||(g.c!=null?[g.c]:[])};
function pmA(){const i=$('#pmi');if(!i)return;const v=i.value.replace(/(\d),(\d)/g,'$1.$2').split(/[\s;,]+/).filter(Boolean).map(num0);if(!v.length)return;if(v.some(x=>x==null))return void toast('Впиши оценку от 0 до 100');i.value='';pmS(i.dataset.k,pmL(i.dataset.k).concat(v))}
function phG(){if(!$('.k-pg'))pO='';return`<div class="k-pg"><header class="k-pgh"><i class="${gpa()?'on':''}"></i><b>Оценки</b>${ib('pjh','help-circle','Как считать оценку')}</header><div class="k-pgb"><p class="mu k-pgs">${pSum()}</p>${SUBS.map(pjV).join('')}</div></div>`}
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.g&&t.closest('.k-pj'))setG(t.dataset.k,t.dataset.g,num0(t.value))});
document.addEventListener('focusout',e=>{if(e.target.id==='pmi')pmA()});
document.addEventListener('keydown',e=>{if(e.target.id==='pmi'&&e.key==='Enter'){e.preventDefault();pmA()}});
['pointerdown','mousedown'].forEach(n=>document.addEventListener(n,e=>{if(e.target.closest&&e.target.closest('.k-pm button'))e.preventDefault()}));
PG.gra=a=>isPh()&&graM()==='sp'?phG():graP0(a);
Object.assign(AC,{
 phv(e){phV=e.v;store('phv',phV);draw(1)},
 phl(){dlg(`<h2>Вид расписания</h2><div class="k-plq2">${[['shk','День и неделя','Shokan, как в StudyPlay'],['tt','Таблица','Вся неделя с аудиториями'],['orig','Точно как Timetable','']].map(x=>`<button data-a="phm" data-v="${x[0]}" aria-pressed="${schM()===x[0]}"><b>${x[1]}</b><small>${x[2]}</small></button>`).join('')}</div>`,'420px')},
 phm(e){setv(schK(),e.v);dayI=null;$('#dlg').close();draw(1)},
 phc(){const l=exL();dlg(`<h2>Выбрать дату</h2><label class="k-pdt">Дата<input type="date" id="phd" value="${iso(dt(week,phV==='day'?dayI||0:0))}" min="${WK[0]}" max="${iso(dt(WK[WK.length-1],5))}"></label><div class="ch cn"><button class="btn" data-a="pht">Сегодня</button></div>${l.length?`<h3>Экзамены</h3><div class="k-plq2">${l.map(x=>`<button data-a="phe" data-v="${iso(x.at)}"><b>${esc(S[x.k].name)}</b><small>${x.at.getDate()} ${MON[x.at.getMonth()]}, ${T[x.r].start}</small></button>`).join('')}</div>`:''}`,'420px')},
 pht(){AC.phe({v:iso(new Date())})},
 phe(e){const d=new Date(e.v+'T12:00:00');if(isNaN(d))return;let n=(d.getDay()+6)%7;const m=new Date(d);m.setDate(m.getDate()-n);if(n===6){n=0;m.setDate(m.getDate()+7)}const w=iso(m);if(!WK.includes(w))return toast('На эту дату расписания нет');week=w;dayI=n;$('#dlg').close();draw(1)},
 pmk(e){const k=e.k,was=pO,o=$('.k-pm');pmA();if(o)o.remove();$$('.k-pr[aria-expanded=true]').forEach(b=>b.setAttribute('aria-expanded','false'));pO=was===k?'':k;if(!pO)return;const c=$(`.k-pj[data-c="${k}"]`);c.querySelector('[data-r=c]').setAttribute('aria-expanded','true');c.querySelector('.k-prs').insertAdjacentHTML('afterend',pmH(k));$('#pmi').focus()},
 pma(){pmA();$('#pmi').focus()},pmx(e){const m=pmL(e.k).slice();m.splice(+e.i,1);pmS(e.k,m)},
 pjh(){dlg(`<h2>Как считать оценку</h2><p><b>Рейтинг</b> = средняя текущая × 0,6 + РК 1 × 0,2 + РК 2 × 0,2</p><p style="margin-top:10px"><b>Итоговая</b> = рейтинг × 0,6 + экзамен × 0,4</p><p class="mu" style="margin-top:10px">Допуск к экзамену, если рейтинг не ниже 50.</p><label class="gl1" style="display:block;margin-top:14px">Моя цель <select id="goal" class="sel ibl">${[50,60,70,75,80,85,90,95].map(x=>`<option${x===SET.goal?' selected':''}>${x}</option>`).join('')}</select></label><div class="ch" style="margin-top:16px"><button class="btn o" data-a="pji">Перенести оценки с компьютера</button></div>`,'440px')},
 pji(){dlg(`<h2>Загрузить оценки</h2><p>Программа «Сборщик» работает на компьютере. Чтобы перенести оттуда:</p><ol class="stp"><li>На компьютере: Настройки, Мои данные, «Сохранить файл». Отправь файл себе, например в Telegram.</li><li>Здесь открой этот файл. Данные сайта на телефоне заменятся теми, что в файле.<br><button class="btn" data-a="impd">Открыть файл</button></li></ol>`,'460px')}
});
document.addEventListener('change',e=>{if(e.target.id==='phd')AC.phe({v:e.target.value})});
