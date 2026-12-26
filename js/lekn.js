'use strict';
/* Лекции с пояснениями и рисунками: отдельная страница lekcii/<предмет>.html, старые лекции (js/lec.js) остаются как были.
   В тесте её открывает совёнок сразу на нужной строке. Место знает сама страница: в адресе номер вопроса, его тема и слова (по словам ищет, если вопрос незнакомый). */
const LPN={arch:'lekcii/arch.html'};
const lpK=()=>{const k=lcOn();return LPN[k]?k:''},
 lpH=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)},
 lpU=(k,q,ht)=>{const a=q.key||q.v[0],t=+q.t||(plain(q.why||'').match(/(?:^|\n)Тема (\d+)\. [^\n]*$/)||[])[1]||ht||'';
  return LPN[k]+'#k='+lpH(kN(q.q)+'|'+kN(a))+'|'+t+'|'+encodeURIComponent((plain(q.q)+' '+(q.key||q.v.slice(0,qn(q)).map(plain).join(' '))).replace(/[|\s]+/g,' ').slice(0,220))},
 lpT=e=>(String(e.p||'').match(/Тема (\d+)/)||[])[1];
/* вопрос, на который сейчас смотрят. Когда открыты все сразу, это тот, что ближе к середине экрана */
function lpI(){if(!Z.all)return Z.i;const m=innerHeight*.42;let r=Z.i,d=1e9;$$('#page .qq').forEach((e,i)=>{const b=e.parentElement.getBoundingClientRect(),x=b.top<=m&&b.bottom>=m?0:Math.min(Math.abs(b.top-m),Math.abs(b.bottom-m));if(x<d){d=x;r=i}});return r}
function lpD(k,q,ht,n){const u=lpU(k,q,ht);
 dlg(`<header class="lch"><h2>${trs('Лекция с пояснениями')}${n!=null?`<small>${trs('Вопрос')} ${n+1}</small>`:''}</h2></header><div class="lnf"><p class="mu">Открываю…</p><iframe src="${esc(u)}" title="${trs('Лекция с пояснениями')}"></iframe></div><footer class="lcf"><a class="btn o" href="${esc(u)}" target="_blank" rel="noopener">${trs('В новой вкладке')}</a><button class="btn" data-a="cls">${trs('К вопросу')}</button></footer>`,'1240px');
 $('#dlg').classList.add('lec','lekn');const f=$('#dlg iframe');
 f.onload=()=>{f.parentElement.classList.add('ok');f.focus();try{f.contentWindow.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented)$('#dlg').close()})}catch(x){}}}
/* закрыли окно: страницу лекции выгружаем */
$('#dlg').addEventListener('close',()=>{const f=$('#dlg.lekn .lnf');if(f)f.replaceChildren()});
Object.assign(AC,{lnq(e){const k=lpK(),i=e.i!=null?+e.i:lpI(),q=k&&Z.Q[i];if(!q)return;owPan(0);jrHp(i);lpD(k,q,lpT(Z.e),i)},
 lnl(){if(LC&&LPN[LC.k])lpD(LC.k,LC.q,LC.ht)}});
/* все лекции целиком: sub/arch/new или sub/arch/new/5 */
const lpV=(k,n)=>`<div class="rdr lnr" style="--c:${S[k].color}"><header class="rh"><button class="btn o" data-go="sub/${k}/top"><i class="bx bx-chevron-left"></i> ${trs('Все темы')}</button><b>${trs('Лекции с пояснениями')}</b><a class="lk inl" href="${LPN[k]}${n?'#t'+n:''}" target="_blank" rel="noopener">${trs('В новой вкладке')}</a></header><iframe src="${LPN[k]}${n?'#t'+n:''}" title="${trs('Лекции с пояснениями')}"></iframe></div>`,
 lpB=(k,n)=>!LPN[k]?'':n?`<button class="lk inl" data-go="sub/${k}/new/${n}">${trs('Лекция с пояснениями')}</button>`:`<button class="tp lnb" data-go="sub/${k}/new"><i class="ck"><i class="bx bx-book-open"></i></i><span class="tt1">${trs('Лекции с пояснениями')}</span><small>${trs('с рисунками и примерами')}</small><i class="bx bx-chevron-right"></i></button>`;
const lpS=PG.sub;PG.sub=a=>a[1]==='new'&&LPN[a[0]]&&S[a[0]]&&!S[a[0]].done?lpV(a[0],+a[2]||0):lpS(a);
