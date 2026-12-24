'use strict';
/* Автообновление: сайт сам тихо запускает «Сборщик» и забирает новое. Настройки → Мои данные.
   store('au') {g,s,f}: 0 выключено, 1 при открытии сайта, иначе раз в столько минут. store('aul') {g,s,f:{at,ok,t}}: когда и чем кончилось.
   Чаще раза в 10 минут не ходит, сколько страницу ни обновляй. Время общее для всех вкладок */
const AUK={g:['Оценки и GPA',1],s:['Расписание',0],f:['Файлы курсов',1]},AUO=[[0,'Выключено'],[1,'При открытии сайта'],[30,'Каждые 30 минут'],[60,'Каждый час'],[180,'Каждые 3 часа'],[360,'Каждые 6 часов'],[1440,'Раз в день']],AUM=10*6e4;
const auS=()=>Object.assign({g:0,s:0,f:0},store('au')||{}),auL=()=>store('aul')||{},auCan=()=>!window.PHONE&&/Windows/i.test(navigator.userAgent),auOn=()=>auCan()&&(store('pv')||0)>2;
/* Platonus ночью закрыт, Timetable работает */
const auNt=()=>{const h=new Date().getHours();return h>22||h<7};
const auDue=(k,op)=>{const m=auS()[k],p=Date.now()-((auL()[k]||{}).at||0);return!!m&&p>=AUM&&(m===1?op:p>=m*6e4-5e3)&&!(AUK[k][1]&&auNt())};
const auLog=(l,ok,t)=>{const a=auL();[...l].forEach(k=>a[k]={at:Date.now(),ok:ok?1:0,t:t||''});store('aul',a)};
let auB='',auOp=true;
const auUi=()=>{let e=$('#aub');if(!auB)return e&&e.remove();if(!e){e=document.createElement('div');e.id='aub';e.setAttribute('role','status');document.body.append(e)}e.innerHTML=`<i class="bx bx-refresh"></i><span>Обновляю ${[...auB].map(k=>({g:'оценки',s:'расписание',f:'файлы'})[k]).join(', ')}</span>`};
/* подождать, пока человек не занят: идёт тест, открыто окно или он печатает */
const auFree=async()=>{for(let i=0;i<900&&(live()||$('#dlg').open||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'')&&page!=='run');i++)await new Promise(r=>setTimeout(r,2000))};
async function auRun(){
 if(!auOn()||auB||takeN||document.visibilityState!=='visible')return;
 const job=async lk=>{if(lk===null)return;const l=Object.keys(AUK).filter(k=>auDue(k,auOp)).join('');auOp=false;if(!l)return;auLog(l,1,'идёт');auB=l;auUi();
  try{const o=await take('auto'+l,'',needN(),1),bad=k=>(o.bad||[]).find(b=>k==='s'?/^Timetable/.test(b):k==='f'?/^(Файл|Не передался)|^Platonus/.test(b)&&!o.l:/^Platonus/.test(b)&&!o.d);
   await auFree();let nw=[];if(o.d){const r=await importText(JSON.stringify(o.d),1);if(r)nw=r.nw}if(o.l){const n=await inPl(o.l,1);if(n)nw.push(plural(n,'новый файл','новых файла','новых файлов'))}
   [...l].forEach(k=>auLog(k,!bad(k),bad(k)?bad(k).replace(/^[^:]+:\s*/,''):''));if(nw.length)toast(nw.slice(0,3).join('. ')+(nw.length>3?`. И ещё ${nw.length-3}`:''))}
  catch(e){console.warn(e);auLog(l,0,e.message)}finally{auB='';auUi();if(page==='set'&&arg[0]==='data'&&!$('#dlg').open)draw(1)}};
 try{navigator.locks?await navigator.locks.request('kot-auto',{ifAvailable:true},job):await job(1)}catch(e){console.warn(e)}}
addEventListener('load',()=>setTimeout(auRun,3500));setInterval(auRun,30000);document.addEventListener('visibilitychange',()=>setTimeout(auRun,600));
/* что изменилось в оценках: «Архитектура: экзамен 85» */
function grNew(a,b){const o=[];for(const k in b){if(!S[k]||!a[k])continue;const x=a[k],y=b[k],m=(x.m||[]).slice(),n=(y.m||[]).filter(v=>{const i=m.indexOf(v);if(i<0)return true;m.splice(i,1);return false}),r=[];if(n.length&&(x.m||[]).length)r.push('новая оценка '+n.map(f2).join(', '));[['r1','РК 1'],['r2','РК 2'],['e',k==='pe'?'ДЗ':'экзамен']].forEach(([f,t])=>{if(y[f]!=null&&y[f]!==x[f])r.push(t+' '+f2(y[f]))});if(r.length)o.push(S[k].short+': '+r.join(', '))}return o}
/* один раз после первой удачной передачи */
const auAsk=()=>{if(!auOn()||store('au')||$('#dlg').open)return;store('au',{g:0,s:0,f:0});ask('Обновлять самому?','Сайт будет сам брать новые оценки, когда его открываешь, а расписание и файлы раз в день. Не чаще раза в 10 минут. Поменять можно в «Мои данные».','Включить',()=>{store('au',{g:1,s:1440,f:1440});toast('Готово. Если браузер спросит, разреши всегда открывать «Сборщик»')},'Не надо')};
const auSt=k=>{const l=auL()[k];if(!l)return'';const d=new Date(l.at),h=`${whenS(d)} в ${d.toTimeString().slice(0,5)}`;return l.t==='идёт'?'обновляется':l.ok?'Обновлено '+h:`Не вышло ${h}: ${esc(l.t)}`};
const auV=()=>!auCan()?'':(store('pv')||0)<3?sr('Автообновление','Сайт сам будет обновлять оценки, расписание и файлы. Нужен новый «Сборщик»: скачай, замени файлы в его папке, запусти, нажми «Подключить», а потом здесь «Забрать»','<a class="btn o" href="downloads/kot-sborshik.zip" download>Скачать</a>'):`<h3>Автообновление</h3>${Object.keys(AUK).map(k=>sr(AUK[k][0],auSt(k),`<select class="sel auo" data-au="${k}" aria-label="Обновлять: ${AUK[k][0]}">${AUO.map(o=>`<option value="${o[0]}"${auS()[k]===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select>`)).join('')}<p class="mu">Работает, пока сайт открыт. Если обновить страницу несколько раз подряд, сработает только первый, следующий через 10 минут. С 23 до 7 Platonus закрыт, сайт его не трогает.</p>`;
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.au;if(!k)return;const a=auS();a[k]=+e.target.value;store('au',a);if(a[k]){auOp=true;auRun()}draw(1)});
