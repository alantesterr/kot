'use strict';
/* Обучение при первом заходе, три шага: компьютер, выбор теста, кнопка «На весь экран».
   Проходит один раз (store('tour')), потом сайт сам ничего не подсказывает. Показать снова: Настройки → Комната */
let TUR=null;
const trR=s=>{const e=$(s);if(!e)return null;const r=e.getBoundingClientRect();return r.width?[r.left,r.top,r.right,r.bottom]:null};
const TRS=[
 {at:()=>R3?R3.lap():trR('#hud .tag[data-go=tst]'),t:'Нажми на компьютер',s:'Здесь все тесты',pad:12},
 {at:()=>{const a=trR('#page .tpc'),b=a&&trR('#page .ddl');return b?[Math.min(a[0],b[0]),a[1],Math.max(a[2],b[2]),Math.max(a[3],b[3])]:a},t:'Выбери предмет и тест',s:'Потом нажми «Начать тестирование»',b:'Дальше',pad:8},
 {at:()=>trR('#wb [data-a=full]'),t:'Можно открыть на весь экран',s:'Кому как удобнее, это не обязательно',b:'Понятно',pad:4}];
function trStep(n){if(!TUR)return;const s=TRS[n];Object.assign(TUR,{n,gone:0,f0:full});
 TUR.el.classList.toggle('lock',n===0);const c=TUR.el.querySelector('.tc');
 c.innerHTML=`<b>${trs(s.t)}</b><p>${trs(s.s)}</p><div><span>${n+1} / ${TRS.length}</span>${n<TRS.length-1?`<button class="trx" data-a="trx">${trs('Пропустить')}</button>`:''}${s.b?`<button class="btn g" data-a="trn">${trs(s.b)}</button>`:''}</div>`;
 const b=c.querySelector('.btn');if(b)b.focus({preventScroll:true})}
function trEnd(){if(!TUR)return;const t=TUR;TUR=null;store('tour',1);cancelAnimationFrame(t.raf);document.body.classList.remove('trn');t.el.classList.remove('on');setTimeout(()=>t.el.remove(),260);if(t.after)t.after()}
function trGo(after){if(TUR)return;const el=document.createElement('div');el.id='tour';el.innerHTML='<div class="sh"></div><i class="trg"></i><div class="tc" role="status"></div>';document.body.append(el);
 TUR={el,after,r:[-40,-40,innerWidth+40,innerHeight+40],t:performance.now()};document.body.classList.add('trn');if(R3){R3.home();R3.wake()}trStep(0);trTick(TUR.t);requestAnimationFrame(()=>el.classList.add('on'))}
function trTick(now){const T=TUR;if(!T)return;T.raf=requestAnimationFrame(trTick);
 /* шаг меняется сам: открыл тесты, начал тест, развернул или закрыл окно */
 if(T.n===0&&page)return page==='tst'?trStep(1):trEnd();
 if(T.n===1&&page!=='tst')return page?trStep(2):trEnd();
 if(T.n===2&&(!page||full!==T.f0))return trEnd();
 const dt=Math.min(100,now-T.t);T.t=now;const s=TRS[T.n],W=innerWidth,H=innerHeight,q0=s.at(),a=q0&&q0[0]<W&&q0[1]<H&&q0[2]>0&&q0[3]>0?q0:null,c=T.el.querySelector('.tc');
 if(!a){T.gone+=dt;c.style.opacity=0;if(T.gone>8000)trEnd();return}T.gone=0;
 const to=[Math.max(4,a[0]-s.pad),Math.max(4,a[1]-s.pad),Math.min(W-4,a[2]+s.pad),Math.min(H-4,a[3]+s.pad)],k=calm?1:1-Math.exp(-dt/95);T.r=T.r.map((v,i)=>Math.abs(to[i]-v)<.4?to[i]:v+(to[i]-v)*k);
 const[x,y,X,Y]=T.r,q=Math.max(0,Math.min(12,(X-x)/2,(Y-y)/2)),sh=T.el.querySelector('.sh'),rg=T.el.querySelector(".trg");
 sh.style.clipPath=`path(evenodd,"M0 0H${W}V${H}H0Z M${x+q} ${y}H${X-q}A${q} ${q} 0 0 1 ${X} ${y+q}V${Y-q}A${q} ${q} 0 0 1 ${X-q} ${Y}H${x+q}A${q} ${q} 0 0 1 ${x} ${Y-q}V${y+q}A${q} ${q} 0 0 1 ${x+q} ${y}Z")`;
 rg.style.cssText=`left:${x}px;top:${y}px;width:${X-x}px;height:${Y-y}px`;
 /* табличка: снизу, сверху или сбоку, где есть место */
 const w=c.offsetWidth,h=c.offsetHeight,g=16,cx=Math.max(10,Math.min(W-w-10,(to[0]+to[2]-w)/2)),cy=Math.max(10,Math.min(H-h-10,(to[1]+to[3]-h)/2));
 const p=to[3]+g+h<H-8?[cx,to[3]+g,'b']:to[1]-g-h>8?[cx,to[1]-g-h,'t']:to[2]+g+w<W-8?[to[2]+g,cy,'r']:to[0]-g-w>8?[to[0]-g-w,cy,'l']:[cx,H-h-12,'n'];
 c.style.left=p[0]+'px';c.style.top=p[1]+'px';c.dataset.s=p[2];c.style.setProperty('--a',(p[2]==='b'||p[2]==='t'?Math.max(20,Math.min(w-20,(to[0]+to[2])/2-p[0])):Math.max(20,Math.min(h-20,(to[1]+to[3])/2-p[1])))+'px');c.style.opacity=1}
Object.assign(AC,{trx:trEnd,trn(){TUR&&TUR.n<TRS.length-1?trStep(TUR.n+1):trEnd()},async tour(){await go('');setTimeout(()=>trGo(),700)}});
/* Esc закрывает обучение, а не раздел. На первом шаге остальные клавиши молчат, Enter открывает тесты */
addEventListener('keydown',e=>{if(!TUR||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();return trEnd()}
 if(TUR.n===0&&e.key!=='Tab'&&!/^F\d/.test(e.key)){e.stopPropagation();if(e.key==='Enter'&&!e.target.closest('.tc')){e.preventDefault();go('tst')}}},true);
