'use strict';
/* Кусок лекции прямо в тесте. По вопросу находим место в лекции этой темы и показываем в окне: тест остаётся открытым.
   Точная связь есть, когда вопрос привязан к вопросу УМКД (в объяснении или в «Устных вопросах»), остальное ищем по словам. */
const LCQ='Ответы на 10 вопросов УМКД',LCS='Коротко к экзамену',LCN=/^(Цель и план|Контрольные вопросы$|Вопросы для|\d+\. (Контрольные вопросы|Вопросы для))/i,LCE=/на английском$/i;
/* предмет теста: у своих тестов и наборов ошибок он записан по-другому */
const lcK=e=>{if(e.t==='own')return oK(ownL().find(x=>x.id==e.i)||{});if(String(e.k)[1]==='|'){const p=e.k.slice(2);return e.k[0]==='o'?lcK({t:'own',i:p}):(FILES.find(f=>f.path===p)||{}).k||''}return e.k||''},
 lcOn=()=>{if(!Z||live()&&(Z.t1||Z.e.du))return'';const k=lcK(Z.e),s=S[k];return s&&s.topics.some(t=>t.s)?k:''},
 lcB=i=>lcOn()?`<button class="lk lcb" data-a="lec" data-i="${i}"><i class="bx bx-book-open"></i>Почитать в лекции</button>`:'';
/* лекции предмета кусками: u ответ на вопрос УМКД, s короткая лекция, l раздел большой лекции */
const LCB={},lcT=t=>' '+norm(String(t).replace(/!\[[^\]]*\]\([^)]*\)|[*`#|]/g,' '))+' ';
async function lcL(k){if(LCB[k])return LCB[k];const d=await learn(k),o=[];
 d.lec.forEach(l=>l.secs.forEach((x,j)=>{const add=(y,h,m)=>{const n=lcT(h+'\n'+m);o.push({t:l.n,j,y,h,h0:x.t,m,n,z:n.length})};
  if(x.t===LCQ)x.md.split(/\n\n(?=\*\*\d+\. )/).forEach(b=>{const m=b.match(/^\*\*\d+\. ([\s\S]+?)\*\*\n([\s\S]*)$/);if(m)add('u',m[1],m[2])});
  else if(x.t===LCS)x.md.split(/\n\n(?=#### )/).forEach(b=>{const m=b.match(/^#### (.+)\n([\s\S]*)$/);m?add('s',m[1],m[2]):add('s',x.t,b)});
  else if(!LCN.test(x.t)&&x.md.length>120)add(LCE.test(x.t)?'e':'l',x.t.replace(/^\d+\.\s*/,''),x.md)}));
 return LCB[k]={o,d}}
/* слова вопроса с весом: сам вопрос и верный ответ важнее объяснения */
const LCW=/^(како|какой|какая|какие|какую|чему|равен|равна|равно|нужн|нужно|сколь|назыв|означа|являет|следую|выбери|правил|верный|верно|неверн|утверж|вопрос|ответ|вариан|друг|други|только|можно|всегда|тема|умкд|путай|базы|нет|все|каждый|кажды|один|одно|одна)/;
function lcW(q){const w={},add=(t,v)=>stm(t).forEach(x=>{if(x.length<2||x.length<3&&!/[a-z]/.test(x)||STW.has(x)||LCW.test(x)||/^\d{1,2}$/.test(x))return;w[x]=Math.max(w[x]||0,v)}),why=plain(q.why||'').replace(/Тема \d+\.[^\n]*$/,'').replace(/(Другие варианты\.|Не путай:)[\s\S]*$/,'');
 add(plain(q.q),1);add(q.key||q.v.slice(0,qn(q)).map(plain).join(' '),1);add(why.slice(0,500),.45);return w}
function lcF(l,w){const W=Object.keys(w),N=l.length,av=l.reduce((s,b)=>s+b.z,0)/(N||1),idf=W.map(x=>{let c=0;for(const b of l)if(b.n.includes(' '+x))c++;return Math.log(1+N/(c+.6))});
 return l.map(b=>{let s=0;W.forEach((x,i)=>{let c=0,p=b.n.indexOf(' '+x);while(p>=0&&c<8){c++;p=b.n.indexOf(' '+x,p+1)}if(c)s+=w[x]*idf[i]*(c/(c+.5+.7*b.z/av))*(lcT(b.h).includes(' '+x)?1.5:1)});return[s,b]}).sort((a,b)=>b[0]-a[0])}
/* что показать: {t тема, u ответы УМКД, s из короткой лекции, l раздел большой}. d.lk: места, закреплённые вручную: u по вопросу УМКД, q по номеру вопроса базы, x по началу вопроса */
async function lcQ(k,q,ht){const{o,d}=await lcL(k),why=plain(q.why||''),wn=norm(why),id=q.bid||q.id,K=d.lk||{},m=(K.q||{})[id],oi=(d.open||[]).filter(x=>x.ts&&x.ts.includes(id));
 let t=m&&m.t||+q.t||+(why.match(/(?:^|\n)Тема (\d+)\. [^\n]*$/)||[])[1]||(oi[0]||{}).t||0;if(!t&&q.bid)t=((await quizOf(k)).find(x=>x.id===q.bid)||{}).t||0;t=t||+ht||0;
 const w=lcW(q);if(!t){const r=lcF(o,w)[0];if(!r||r[0]<5)return null;t=r[1].t}
 const T=o.filter(b=>b.t===t),us=T.filter(b=>b.y==='u'),ss=T.filter(b=>b.y==='s');if(!T.length)return null;if(m)return{t,w,u:(m.u||[]).map(n=>us[n-1]).filter(Boolean),s:ss[m.s]||null,l:T.find(b=>b.h0===m.l)||null};
 let u=us.filter(b=>wn.includes('вопрос умкд')&&wn.includes(norm(b.h))||oi.some(x=>norm(x.q)===norm(b.h))),s=null;
 const lat=!/[а-яё]/i.test(plain(q.q)),pin=u.map(b=>(K.u||{})[t+'.'+(us.indexOf(b)+1)]).filter(Boolean),R=lcF(T,w).map(r=>[r[0]*(pin.includes(r[1].h0)?1.7:1)+(pin.includes(r[1].h0)?1:0),r[1]]).sort((a,b)=>b[0]-a[0]),by=y=>R.filter(r=>r[1].y===y),U=by('u'),X=by('s'),B=by('l'),E=by('e');
 if(!u.length&&U[0]&&U[0][0]>4&&U[0][0]>(U[1]||[0])[0]*1.3)u=[U[0][1]];if(X[0]&&X[0][0]>(u.length?3.2:2.2))s=X[0][1];
 const qq=norm(plain(q.q)),x=(K.x||[]).find(y=>qq.startsWith(norm(y[0]))),px=x&&T.find(b=>b.h0===x[1]);
 let l=px?px:lat&&E[0]&&E[0][0]>(B[0]||[0])[0]?E[0][1]:B[0]&&B[0][0]>1?B[0][1]:null;if(!u.length&&!s&&!l)s=ss[0]||T[0];return{t,w,u:u.slice(0,2),s,l}}
/* ===== окно ===== */
let LC=null,lcI=0;
const lcH=(b,t,hd)=>`<section class="lcp" data-y="${b.y}"${b.j!=null?` data-j="${b.j}"`:''}>${hd?`<small>${hd}</small>`:''}<h3>${inl(t||b.h)}</h3>${md(b.m)}</section>`;
function lcD(top,body,foot){dlg(`<header class="lch">${top}</header><div class="lcs" tabindex="-1">${body}</div>${foot?`<footer class="lcf">${foot}</footer>`:''}`,'780px');$('#dlg').classList.add('lec')}
/* подсветить строку, где больше всего слов вопроса */
function lcM(el,w){const W=Object.keys(w),l=[...el.querySelectorAll('p,li,tr,.co,pre')].filter(e=>!e.querySelector('p,li,tr'));if(l.length<4)return;const n=l.map(e=>lcT(e.textContent)),f=W.map(x=>Math.log(1+l.length/(n.filter(y=>y.includes(' '+x)).length+.5))),r=n.map((y,i)=>[W.reduce((s,x,j)=>s+(y.includes(' '+x)?w[x]*f[j]:0),0)/Math.pow(Math.max(y.length,60),.25),i]).sort((a,b)=>b[0]-a[0]);if(r[0][0]>1&&r[0][0]>r[1][0]*1.15)l[r[0][1]].classList.add('lcm')}
function lcV(){const{k,r,all}=LC,s=S[k],nm=(s.topics.find(x=>x.n===r.t)||{t:''}).t,top=`<small>${esc(s.short)}, тема ${r.t}</small><h2>${esc(nm)}</h2>`,bk=(LPN[k]?'<button class="btn o" data-a="lnl">С пояснениями</button>':'')+'<button class="btn" data-a="cls">К вопросу</button>';
 if(all){lcD(top,LC.d.lec.find(x=>x.n===r.t).secs.map((x,j)=>lcH({y:'a',j,h:x.t,m:x.md})).join(''),`<button class="btn o" data-a="lca">Только нужное место</button>${bk}`);const b=r.l||r.s||r.u[0],e=b&&$(`#dlg .lcp[data-j="${b.j}"]`);if(e){lcM(e,r.w);const c=$('#dlg .lcs');c.scrollTop=e.offsetTop-c.offsetTop-6}return}
 const ha=new Set(r.u.map(b=>norm(b.h))),cut=m=>m.split('\n').filter(x=>{const y=x.match(/^! Вопрос УМКД: \*\*(.+?)\*\*/);return!y||!ha.has(norm(y[1]))}).join('\n');
 lcD(top,r.u.map(b=>lcH({...b,j:null})).join('')+(r.s?lcH({...r.s,j:null},r.s.h===LCS?'Коротко о теме':0):'')+(r.l?lcH({...r.l,j:null,m:cut(r.l.m)},0,r.u.length||r.s?'Подробнее':''):''),`<button class="btn o" data-a="lca">Вся лекция</button>${bk}`);
 $$('#dlg .lcp[data-y=s],#dlg .lcp[data-y=l]').forEach(e=>lcM(e,r.w))}
/* найти место по вопросу и открыть окно. Этим же пользуется Консул */
async function lcGo(k,q,ht){const n=++lcI,bk='<button class="btn" data-a="cls">К вопросу</button>';lcD('<h2>Лекция</h2>','<p class="mu">Открываю…</p>');
  try{const r=await lcQ(k,q,ht);if(n!==lcI||!$('#dlg').classList.contains('lec'))return;if(!r)return lcD('<h2>Лекция</h2>','<p>В лекциях про это не нашлось.</p>',bk);LC={k,r,q,ht,d:await learn(k),all:0};if(n===lcI)lcV()}
  catch(x){console.error(x);if(n===lcI)lcD('<h2>Лекция</h2>','<p>Не открылась. Проверь интернет и попробуй ещё раз.</p>',bk)}}
Object.assign(AC,{lec(e){const i=+e.i,q=Z&&Z.Q[i],k=lcOn();if(!q||!k)return;jrHp(i);return lcGo(k,q,(String(Z.e.p||'').match(/Тема (\d+)/)||[])[1])},
 lca(){if(!LC)return;LC.all=!LC.all;lcV()}});
