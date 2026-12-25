'use strict';
/* Сверхрасширение: Настройки → Ещё → «Сверхрасширение». Пока SET.xon выключен, ничего отсюда на сайте не видно.
   Каждая функция это своя галочка x…, в коде проверяется через xo('x…').
   Здесь: список функций, страница инструментов, карта вопросов, репетиция экзамена, вызов другу, тренажёр чисел, кот.
   Редактор тестов: js/ed.js. Своё расписание, предметы, конспекты, картинка: js/my.js. Лента, игры, видео, звуки, вид: js/play.js */
const xo=k=>!!(SET.xon&&SET[k]);
/* ключ, название, пояснение, значок, куда ведёт */
const XT=[
 ['Тесты',[
  ['xed','Редактор тестов','Создать свой тест или исправить готовый, скачать файл для Platonus','edit','ed'],
  ['xrep','Репетиция экзамена','Как в аудитории: время настоящее, подсказок нет, в конце балл и буква','timer','rep'],
  ['xmap','Карта вопросов','Все вопросы сразу: что знаешь, где ошибки, что не открывал, и прогноз балла','grid-alt','qmap'],
  ['xfeed','Лента вопросов','По одному вопросу на экран, листай вверх','mobile-alt','feed'],
  ['xgame','Мини-игры','Блиц на минуту, правда или ложь, пары','game','game'],
  ['xduel','Вызов другу','Реши 10 вопросов и отправь ссылку: друг решает те же, и видно, кто лучше','trophy','duel'],
  ['xnum','Тренажёр чисел','Двоичная, HEX, дополнительный код, Хэмминг. Для архитектуры','calculator','num'],
  ['xpl','Баллы как в Platonus','Звёзды сложности, вес вопроса, часть балла за неполный ответ','star','']]],
 ['Расписание и предметы',[
  ['xsch','Своё расписание','Добавить, убрать или перетащить пару, своё время пар и выходные','calendar-edit','mysch'],
  ['xpic','Расписание картинкой','Обои на телефон или картинка для чата','image','pic'],
  ['xsub','Свои предметы','Добавить кружок или курс, поменять цвет, скрыть лишнее','folder-plus','mysub'],
  ['xnote','Конспекты','Свои записи, которые удобно читать. ИИ может сделать из лекции конспект и тест сразу','notepad','note'],
  ['xvid','Видео с вопросами','Смотришь лекцию, а сайт ставит паузу и спрашивает','movie-play','vid']]],
 ['Вид и звук',[
  ['xlook','Мастерская вида','Свой цвет, шрифт, углы и картинка на фоне','brush','look'],
  ['xsnd','Звуки для учёбы','Дождь, костёр, море или тихая музыка. Без интернета','headphone','snd'],
  ['xsfx','Звуки ответов','Короткий звук на верный и неверный ответ','bell',''],
  ['xsel','Меню на выделенном тексте','Выделил слово, и рядом: перевести, найти, в заметки','select-multiple',''],
  ['xpet','Кот растёт','Чем больше верных ответов, тем старше кот. Наряды и награды','bone','pet']]]];
const XL=XT.flatMap(g=>g[1]),xName=k=>XL.find(x=>x[0]===k)[1];
/* страница -> какой галочкой включается */
const XPG={ext:'xon'};XL.forEach(x=>{if(x[4])XPG[x[4]]=x[0]});
const XPL=['ext','ed','rep','qmap','game','duel','num','mysch','pic','mysub','note','vid','look','snd','pet'];
Object.keys(XPG).forEach(p=>{PN[p]=[p==='ext'?'Сверхрасширение':xName(XPG[p]),4];PAR[p]=p==='ed'?'tst':p==='ext'?'set':'ext'});
SX.ext=['Сверхрасширение',bxI('extension'),'Ещё больше','extension'];
/* куда ведёт «назад» с этих страниц */
const xUp=()=>{if(!page||page==='ext'||!XPG[page])return'';if(!SET.xon)return page==='duel'?'tst':'set/ext';if(page==='ed')return arg.length>1?'ed/'+arg[0]:'own';if(arg.length)return path.split('/').slice(0,-1).join('/');return'ext'};
/* страница доступна, только если её функция включена */
const xPage=(p,f)=>PG[p]=a=>xo(XPG[p])||p==='duel'&&a[0]?f(a):shell(bc(PN[p][0])+`<section class="card xof">${cat('xct')}<h2>${PN[p][0]}</h2><p>Эта функция выключена.</p><button class="btn" data-go="set/ext">Включить в настройках</button></section>`);
const xBc=(...t)=>bc(['Сверхрасширение','ext'],...t);

/* ===== настройки ===== */
MOR.splice(MOR.findIndex(x=>x[0]==='kons'),0,['ext','Сверхрасширение','bx-extension','Редактор тестов, своё расписание, игры, звуки и другое']);
ST.ext=()=>`<div class="xhd"><div><h2>Сверхрасширение</h2><p class="mu">${SET.xon?'Включено. Лишнее можно выключить ниже, остальное останется.':'Дополнительные функции для тех, кто любит настраивать всё сам. Пока выключено, сайт обычный.'}</p></div>${sw('xon','Сверхрасширение')}</div>${SET.xon?`<button class="btn xgo" data-go="ext"><i class="bx bx-extension"></i> Открыть инструменты</button>${XT.map(g=>`<h2>${g[0]}</h2>${g[1].map(x=>sr(x[1],x[2],`<div class="ch xsw">${SET[x[0]]&&x[4]?`<button class="lk" data-go="${x[4]}">Открыть</button>`:''}${sw(x[0],x[1])}</div>`)).join('')}`).join('')}<p class="mu" style="margin-top:16px">Если выключить, созданное не пропадёт: тесты, расписание и конспекты вернутся, когда включишь снова.</p>`:`<ul class="xls">${XL.map(x=>`<li><i class="bx bx-${x[3]}"></i><span><b>${x[1]}</b><small>${x[2]}</small></span></li>`).join('')}</ul>`}`;
/* после переключения */
const xSync=()=>{setData(GI,SCH);IX=null;week=WK.includes(week)?week:thisWeek()};
function xApply(k){if(k==='xon'||k==='xsch'||k==='xsub')xSync();if(k==='xon'||k==='xlook')xLook();if((k==='xon'||k==='xsnd')&&!xo('xsnd'))sndStop();if(k==='xon'){rail();chrome();bar();if(SET.xon)toast(PHONE?'Готово. Раздел «Сверхрасширение» теперь в «Настройках»':'Готово. В меню появился раздел «Сверхрасширение»')}xS()}

/* ===== страница инструментов ===== */
PG.ext=()=>{if(!SET.xon)return shell(bc('Сверхрасширение')+`<section class="card xof">${cat('xct')}<h2>Сверхрасширение</h2><p>Сейчас выключено.</p><button class="btn" data-go="set/ext">Открыть настройки</button></section>`);
 const l=XT.map(g=>[g[0],g[1].filter(x=>x[4]&&SET[x[0]])]).filter(g=>g[1].length);
 return shell(bc('Сверхрасширение')+(xo('xpet')?petMini():'')+l.map(g=>`<h4 class="h4 xgh">${g[0]}</h4><div class="xgr">${g[1].map(x=>`<button data-go="${x[4]}"><i class="bx bx-${x[3]}"></i><span><b>${x[1]}</b><small>${x[2]}</small></span></button>`).join('')}</div>`).join('')+(SET.xgame?`<h4 class="h4 xgh">Большие игры</h4><div class="xgr"><a href="https://alantesterr.github.io/ucheba/" target="_blank" rel="noopener"><i class="bx bx-library"></i><span><b>Библиотека</b><small>Игра с книгами и репетитором, откроется в новой вкладке</small></span></a><a href="https://alantesterr.github.io/testerw/dungeon/" target="_blank" rel="noopener"><i class="bx bx-ghost"></i><span><b>Подземелье знаний</b><small>Монстры задают вопросы, откроется в новой вкладке</small></span></a></div>`:'')+`<p class="xft"><button class="lk inl" data-go="set/ext">Выбрать, что показывать</button></p>`)};
/* поиск по сайту тоже знает об инструментах */
const xIdx=o=>{if(SET.xon)XL.filter(x=>x[4]&&SET[x[0]]).forEach(x=>o.push([x[1],'инструмент',x[2]+' сверхрасширение',()=>go(x[4])]))};

/* ===== общее: выбор теста и его вопросы ===== */
const XQ=()=>mainT().concat(ownL().map(o=>({e:{t:'own',i:o.id},n:o.n,t:o.name,own:o}))),xqN=m=>m.own?m.t:S[m.e.k].short+(asg(m.e.k).length>1?', '+(m.n||'')+' вопр.':''),xqK=m=>erK(m.e);
const xqG=k=>XQ().find(m=>xqK(m)===k)||XQ()[0];
/* вопросы, которые помещаются на карточку */
const xOk=(q,L=260,A=130)=>!q.key&&qn(q)===1&&!q.img&&q.v.length>1&&plain(q.q).length<L&&!/\u0002|```/.test(q.q)&&q.v.every(v=>plain(v).length<A&&!/\u0002|```/.test(v));
const xSel=(a,cur)=>{const l=XQ();return l.length<2?'':`<select class="sel xsl" data-x="${a}" aria-label="Тест">${l.map(m=>`<option value="${esc(xqK(m))}"${xqK(m)===cur?' selected':''}>${esc(xqN(m))}</option>`).join('')}</select>`};
let xCur=store('xc')||'';const xM=()=>{const m=xqG(xCur);if(m)xCur=xqK(m);return m},xSetM=v=>{xCur=v;store('xc',v)};
const xNo=()=>'<section class="card"><p>Тестов пока нет. Загрузи свой в разделе «Свои тесты».</p></section>';

/* ===== карта вопросов и прогноз ===== */
/* прогноз: знаешь 0,92, ошибся 0,4, не видел: шанс угадать */
const xFore=(Q,kn,er)=>{let v=0;Q.forEach(q=>v+=kn[q.id]?.92:er[q.id]?.4:q.key?0:1/Math.max(2,q.v.length));return Q.length?Math.round(v/Q.length*100):0};
xPage('qmap',async()=>{const m=xM();if(!m)return shell(xBc('Карта вопросов')+xNo());
 const Q=await srcQ(m.e),K=xqK(m),kn=knO(K),er=(store('err')||{})[K]||{},s=S[m.e.k],nk=Q.filter(q=>kn[q.id]&&!er[q.id]).length,ne=Q.filter(q=>er[q.id]).length,nn=Q.length-nk-ne;
 const cell=(q,i)=>`<button class="${er[q.id]?'n':kn[q.id]?'y':''}" data-a="xmq" data-i="${i}" aria-label="Вопрос ${i+1}: ${er[q.id]?'ошибка':kn[q.id]?'знаю':'не открывал'}">${i+1}</button>`;
 const by=s&&Q[0]&&Q[0].t?s.topics.map(t=>[`${t.n}. ${t.t}`,Q.map((q,i)=>[q,i]).filter(x=>x[0].t===t.n)]).filter(x=>x[1].length):[['',Q.map((q,i)=>[q,i])]];XMQ=Q;
 return shell(xBc('Карта вопросов')+`<section class="card xmp"><div class="xmh">${xSel('qmap',K)}<div class="xmf"><b class="num">${xFore(Q,kn,er)}</b><span>прогноз балла<small>если бы экзамен был сейчас</small></span></div></div>
 <div class="xmb" role="img" aria-label="Знаю ${nk}, ошибок ${ne}, не открывал ${nn}"><i class="y" style="flex:${nk}"></i><i class="n" style="flex:${ne}"></i><i style="flex:${nn}"></i></div>
 <p class="xml"><span class="y">Знаю ${nk}</span><span class="n">Ошибки ${ne}</span><span>Не открывал ${nn}</span></p>
 <div class="ch">${nn?`<button class="btn" data-a="run" data-t="new" data-k="${esc(K)}">Решать незнакомые${nn>40?': 40':''}</button>`:''}${ne?`<button class="btn o" data-a="run" data-t="err" data-k="${esc(K)}">Мои ошибки: ${ne}</button>`:''}</div>
 ${by.map(x=>`${x[0]?`<h3>${esc(x[0])}</h3>`:''}<div class="xmg">${x[1].map(y=>cell(y[0],y[1])).join('')}</div>`).join('')}</section>`)});
let XMQ=[];
const xQV=q=>`<div class="qz"><div class="qq">${fmt(q.q)}${q.img?`<img class="qi2" src="${q.img}" alt="Рисунок к вопросу">`:''}</div>${q.key?`<p class="yy">Ответ: ${esc(q.key)}</p>`:`<div class="qas">${q.v.map((v,i)=>`<div class="qa ${i<qn(q)?'y':'z'}"><span>${fmt(v)}</span></div>`).join('')}</div>`}${q.why?`<div class="why">${md(q.why)}</div>`:''}</div>`;
AC.xmq=e=>dlg(xQV(XMQ[e.i]),'760px');

/* ===== репетиция экзамена: Z.t1 это время конца, Z.lv сколько раз ушёл со страницы ===== */
xPage('rep',()=>{const m=xM();if(!m)return shell(xBc('Репетиция экзамена')+xNo());const n=Math.min(SET.exn,m.n||SET.exn),z=savedZ()[zKey({...m.e,rep:1})],b=(store('xrp')||{})[xqK(m)];
 return shell(xBc('Репетиция экзамена')+`<section class="card xrp"><h4 class="h4">Репетиция экзамена</h4>${xSel('rep',xqK(m))}<div class="xr3"><div><b class="num">${n}</b><span>вопросов</span></div><div><b class="num">${n}</b><span>минут</span></div><div><b class="num">1</b><span>попытка</span></div></div>
 <ul><li>Время настоящее. Когда выйдет, тест закроется сам.</li><li>Совёнка, помощника и подсказок нет.</li><li>Если уйдёшь на другую вкладку, время идёт, а в итоге это будет видно.</li><li>В конце балл, буква и итог по предмету.</li></ul>
 ${sr('Сколько вопросов','',sg('exn',[[20,'20'],[30,'30'],[40,'40'],[50,'50']]))}<div class="ch" style="margin-top:18px"><button class="btn" data-a="xrs">${z?'Вернуться к экзамену':'Начать экзамен'}</button></div>${b?`<p class="mu" style="margin-top:14px">Прошлые попытки: ${b.slice(-6).map(x=>x+'%').join(', ')}</p>`:''}</section>`)});
AC.xrs=()=>{const m=xM();startT({...m.e,rep:1}).then(()=>{if(live()&&!document.fullscreenElement&&document.documentElement.requestFullscreen&&!phM())document.documentElement.requestFullscreen().catch(()=>{});xS()})};
/* раз в секунду, пока тест на экране; и когда вернулся на вкладку */
const xTick=()=>{if(live()&&Z.t1&&Date.now()>=Z.t1){toast('Время вышло');finish()}};
document.addEventListener('visibilitychange',()=>{if(live()&&Z.t1){if(document.hidden)Z.lv=(Z.lv||0)+1;else xTick();saveZ()}});
/* после каждой перерисовки */
function xS(){const b=document.body.classList;b.toggle('xrep',!!(live()&&Z.t1));if(!window.xBoot){window.xBoot=1;xLook()}sndB();edX();if(page!=='vid')vidX();gaX()}

/* ===== что добавить на страницу итогов ===== */
const xWt=q=>q.d||1,xPt=i=>{const q=Z.Q[i],a=Z.a[i],n=qn(q);if(!ansd(i))return 0;if(!Array.isArray(a)||n<2)return right(i)?1:0;const h=a.filter(j=>j<n).length;return Math.max(0,(h-(a.length-h))/n)};
/* балл: обычный или с весом вопросов, как в Platonus */
const xPct=(ok,N)=>{if(!xo('xpl'))return Math.round(ok/N*100);let s=0,w=0;Z.ids.forEach((_,i)=>{const k=xWt(Z.Q[i]);w+=k;s+=k*xPt(i)});return Math.round(s/w*100)};
const XDF=['','Простой','Средний','Сложный'],xStr=q=>xo('xpl')?`<span class="xst" role="img" aria-label="Сложность: ${XDF[xWt(q)].toLowerCase()}" title="${XDF[xWt(q)]}">${'★'.repeat(xWt(q))}<u>${'★'.repeat(3-xWt(q))}</u></span>`:'';
function xRes(p){let h='';
 if(xo('xpl')&&Z.Q.some(q=>q.d))h+=`<div class="card in"><h4 class="h4">По сложности</h4><table class="tbl c"><thead><tr><th>Вопросы</th><th>Всего</th><th>Из них правильно</th></tr></thead><tbody>${[1,2,3].map(d=>{const l=Z.ids.map((_,i)=>i).filter(i=>xWt(Z.Q[i])===d);return l.length?`<tr><td>${XDP[d]}</td><td>${l.length}</td><td>${l.filter(right).length}</td></tr>`:''}).join('')}</tbody></table><p class="mu" style="margin-top:10px">Простой вопрос весит 1, средний 2, сложный 3. За неполный ответ даётся часть балла.</p></div>`;
 if(Z.e.rep){const k=S[Z.e.k]?Z.e.k:oK(ownL().find(o=>o.id==Z.e.i)||{}),r=k?rate(gr()[k]):null,t=r==null?null:r2(.6*r+.4*p),g=letter(p),y=t!=null&&letter(t);
  h+=`<div class="card in xrr"><h4 class="h4">Репетиция экзамена</h4><p class="xrb"><b class="num">${p}</b> ${g[1]}</p>${t!=null?`<p>С таким экзаменом итог по предмету: <b>${f2(t)}</b>, это ${y[1]}. Рейтинг допуска ${f2(r)}.</p>`:k?'<p class="mu">Когда в журнале будут оценки, здесь появится и итог по предмету.</p>':''}<p class="mu">${Z.lv?`Уход со страницы: ${plural(Z.lv,'раз','раза','раз')}. На настоящем экзамене так нельзя.`:'Со страницы не уходил никто, всё честно.'}</p></div>`}
 return h}
/* запомнить попытку */
const xFin=p=>{if(Z.e.rep){const a=store('xrp')||{},k=erK(Z.e);a[k]=(a[k]||[]).concat(p).slice(-20);store('xrp',a);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
 if(xo('xpet')){if(p===100&&Z.ids.length>=10)awG('p100');if(Z.e.rep&&p>=90)awG('rep');awG('one')}setTimeout(xS,0)};

/* ===== вызов другу: всё лежит в самой ссылке, сервера нет ===== */
const duE=o=>ub64(new TextEncoder().encode(JSON.stringify(o))),duD=s=>{try{const o=JSON.parse(new TextDecoder().decode(bub(s)));if(!o||o.v!==1||!Array.isArray(o.i)||!o.i.length||o.i.length>20||!o.i.every(x=>/^[\w-]{1,12}$/.test(x))||typeof o.s!=='string'||!/^[01]+$/.test(o.s)||o.s.length!==o.i.length||!S[o.k])return null;o.n=String(o.n||'Друг').slice(0,24);o.m=Math.max(1,+o.m||1);if(o.p&&!FILES.some(f=>f.path===o.p))return null;return o}catch(e){return null}};
const duN=o=>o.s.split('').filter(x=>x==='1').length,duT=s=>s<60?s+' с':Math.floor(s/60)+' мин '+(s%60?s%60+' с':'');
/* 1 я лучше, -1 друг, 0 поровну: сначала верные, потом время */
const duW=(a,b)=>duN(a)-duN(b)||(b.m-a.m)||0;
let DU=null,duC='';
xPage('duel',a=>{if(a[0]){if(!DU||duC!==a[0]){DU=duD(a[0]);duC=a[0]}
  if(!DU)return shell(bc('Вызов другу')+'<section class="card xof"><h2>Ссылка не открылась</h2><p>Возможно, она скопирована не целиком. Попроси прислать ещё раз.</p></section>');
  return shell(bc('Вызов другу')+`<section class="card xdu">${cat('xct')}<h2>${esc(DU.n)} бросает вызов</h2><p>${esc(S[DU.k].name)}, ${qN(DU.i.length)}</p><p class="xds"><b class="num">${duN(DU)} из ${DU.i.length}</b><span>за ${duT(DU.m)}</span></p><p class="mu">Вопросы те же самые. Кто ответит верно больше, тот победил, при равном счёте решает время.</p><button class="btn" data-a="xdg">Принять вызов</button></section>`)}
 const l=mainT(),m=l.find(m=>xqK(m)===xCur)||l[0];if(!m)return shell(xBc('Вызов другу')+xNo());
 return shell(xBc('Вызов другу')+`<section class="card xdu">${cat('xct')}<h2>Брось вызов</h2><p>Сначала ты решаешь 10 случайных вопросов. Потом сайт сделает ссылку, и друг получит те же вопросы.</p>${l.length>1?`<select class="sel xsl" data-x="duel" aria-label="Тест">${l.map(x=>`<option value="${esc(xqK(x))}"${x===m?' selected':''}>${esc(xqN(x))}</option>`).join('')}</select>`:''}<input class="sel" id="xdn" value="${esc(SET.name)}" placeholder="Как тебя подписать" maxlength="24" aria-label="Как тебя подписать"><button class="btn" data-a="xdn">Решать 10 вопросов</button></section>`)});
Object.assign(AC,{
 async xdn(){const l=mainT(),m=l.find(m=>xqK(m)===xCur)||l[0],n=$('#xdn').value.trim();if(n!==SET.name)setv('name',n);const q=shuf((await srcQ(m.e)).filter(q=>!q.key)).slice(0,10);await startT({...m.e,du:1},{ids:q.map(x=>x.id),ttl:'Вызов другу, '+qN(q.length)});Z.du={n:n||'Друг'};saveZ()},
 async xdg(){const o=DU;await startT(o.p?{k:o.k,t:'file',p:o.p,du:1}:{k:o.k,t:'all',du:1},{ids:o.i,ttl:'Вызов: '+o.n});if(live()){Z.du={n:SET.name||'Друг',vs:o};saveZ()}},
 async xds(){const o=duMe(),u=location.origin+location.pathname.replace(/[^/]*$/,'')+'#duel/'+duE(o),t=Z.du.vs?`Вызов принят: ${duN(o)} из ${o.i.length} за ${duT(o.m)}. Попробуй обогнать`:`${duN(o)} из ${o.i.length} за ${duT(o.m)}. Сможешь лучше?`;
  if(navigator.share&&phM())try{return await navigator.share({title:'Кот учёный: вызов',text:t,url:u})}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(t+'\n'+u);toast('Ссылка скопирована, отправь её другу')}catch(e){dlg(`<h2>Ссылка</h2><textarea class="ptx" rows="5" readonly>${esc(t+'\n'+u)}</textarea>`,'560px')}}
});
const duMe=()=>({v:1,k:Z.e.k,...(Z.e.t==='file'?{p:Z.e.p}:{}),i:Z.ids.map(String),s:Z.ids.map((_,i)=>right(i)?1:0).join(''),m:Math.max(1,Math.round((Z.el||0)/1000)),n:Z.du.n});
function duRes(){if(!Z.du)return'';const me=duMe(),o=Z.du.vs;if(o){const by={};o.i.forEach((x,i)=>by[x]=o.s[i]);const w=duW(me,o);if(w>0&&xo('xpet'))awG('duel');
  return`<div class="card in xdu xdr"><h2>${w>0?'Победа!':w<0?esc(o.n)+' впереди':'Ничья'}</h2><div class="xdv"><p><b class="num">${duN(me)}</b>ты<small>${duT(me.m)}</small></p><p><b class="num">${duN(o)}</b>${esc(o.n)}<small>${duT(o.m)}</small></p></div><button class="btn" data-a="xds">Отправить свой результат</button></div>`}
 return`<div class="card in xdu xdr"><h2>Теперь отправь другу</h2><p>Верно ${duN(me)} из ${me.i.length} за ${duT(me.m)}. Друг увидит этот счёт и получит те же вопросы.</p><button class="btn" data-a="xds">Отправить вызов</button></div>`}

/* ===== тренажёр чисел (из «Библиотеки») ===== */
const rnI=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),bnW=(n,w)=>n.toString(2).padStart(w,'0'),bn4=s=>s.replace(/(.{4})(?=.)/g,'$1 '),dvS=(n,b)=>{const L=[];let x=n;while(x>0){L.push(`${x} : ${b} = ${Math.floor(x/b)}, остаток ${(x%b).toString(16).toUpperCase()}`);x=Math.floor(x/b)}return L.join('\n')+'\nОстатки читаем снизу вверх.'};
const NUM=[
 ['Десятичное в двоичное',()=>{const n=rnI(9,255);return[`Переведи ${n} в двоичную`,n.toString(2),dvS(n,2),'bin']}],
 ['Двоичное в десятичное',()=>{const n=rnI(9,255),b=n.toString(2);return[`Переведи ${b}₂ в десятичную`,''+n,b.split('').map((c,i)=>c==='1'?2**(b.length-1-i):0).filter(Boolean).join(' + ')+' = '+n]}],
 ['Десятичное в HEX',()=>{const n=rnI(17,255);return[`Переведи ${n} в шестнадцатеричную`,n.toString(16).toUpperCase(),dvS(n,16),'hex']}],
 ['HEX в двоичное',()=>{const n=rnI(17,255),h=n.toString(16).toUpperCase();return[`Переведи ${h}₁₆ в двоичную`,n.toString(2),h.split('').map(c=>c+' = '+bnW(parseInt(c,16),4)).join('\n')+'\nКаждая цифра это 4 бита.','bin']}],
 ['Дополнительный код',()=>{const n=rnI(1,127),b=bnW(n,8),v=b.replace(/./g,c=>c==='1'?'0':'1');return[`Дополнительный код числа −${n} (8 бит)`,bnW(256-n,8),`1) ${n} = ${bn4(b)}\n2) инверсия: ${bn4(v)}\n3) +1: ${bn4(bnW(256-n,8))}`,'bin8']}],
 ['Знаковое и беззнаковое',()=>{const n=rnI(128,255);return[`Какое знаковое число имеет тот же байт, что и беззнаковое ${n}?`,''+(n-256),`Больше 127, значит число отрицательное: ${n} − 256 = ${n-256}`]}],
 ['Сложение в двоичной',()=>{const a=rnI(5,120),b=rnI(5,120);return[`Сложи ${a.toString(2)} + ${b.toString(2)}`,(a+b).toString(2),`Проверка: ${a} + ${b} = ${a+b} = ${(a+b).toString(2)}₂`,'bin']}],
 ['Код Хэмминга',()=>{const d=bnW(rnI(0,15),4).split('').map(Number),w=[0,0,0,d[0],0,d[1],d[2],d[3]];w[1]=w[3]^w[5]^w[7];w[2]=w[3]^w[6]^w[7];w[4]=w[5]^w[6]^w[7];const e=rnI(1,7);w[e]^=1;const o=[1,2,3,4,5,6,7].filter(i=>w[i]);return[`Код Хэмминга ${w.slice(1).join('')}. В каком бите ошибка?`,''+e,`Номера единиц: ${o.join(', ')||'нет'}\nИсключающее ИЛИ этих номеров: ${o.map(x=>bnW(x,3)).join(' ⊕ ')} = ${bnW(e,3)} = ${e}`]}],
 ['Порядок IEEE 754',()=>{const e=rnI(0,12),m=1+rnI(0,3)/4,v=m*2**e;return[`Смещённый порядок числа ${v} в формате single`,''+(127+e),`${v} = ${m} · 2^${e}\nПорядок ${e} + смещение 127 = ${127+e}`]}],
 ['Линии адреса и память',()=>{const n=rnI(10,32),u=n<20?['КБ',10]:n<30?['МБ',20]:['ГБ',30];return[`Сколько ${u[0]} адресует процессор с ${n} линиями адреса?`,''+2**(n-u[1]),`2^${n} байт = 2^${n-u[1]} ${u[0]} = ${2**(n-u[1])} ${u[0]}`]}],
 ['AMAT',()=>{const h=rnI(1,4),m=rnI(1,10),p=rnI(2,12)*10,r=r2(h+m*p/100);return[`AMAT: попадание ${h} нс, промахов ${m}%, штраф ${p} нс`,''+r,`AMAT = попадание + доля промахов × штраф\n${h} + ${m/100} × ${p} = ${r} нс`]}],
 ['Логический элемент',()=>{const g=[['И',(a,b)=>a&b],['ИЛИ',(a,b)=>a|b],['И-НЕ',(a,b)=>1-(a&b)],['ИЛИ-НЕ',(a,b)=>1-(a|b)],['Исключающее ИЛИ',(a,b)=>a^b]][rnI(0,4)],a=rnI(0,1),b=rnI(0,1);return[`${g[0]}: A = ${a}, B = ${b}. Что на выходе?`,''+g[1](a,b),`Таблица ${g[0]} для 00, 01, 10, 11: ${[0,1,2,3].map(x=>g[1](x>>1,x&1)).join(', ')}`]}]];
const nmS=(v,a,k)=>{v=String(v).trim().replace(/\s/g,'').replace(',','.').replace(/[−–]/g,'-').toUpperCase().replace(/А/g,'A').replace(/В/g,'B').replace(/С/g,'C').replace(/Е/g,'E');if(k==='bin8')return v===a;if(k==='bin')return/^[01]+$/.test(v)&&v.replace(/^0+(?=.)/,'')===a;if(k==='hex')return v.replace(/^0X/,'').replace(/H$/,'').replace(/^0+(?=.)/,'')===a;return v!==''&&Number(v)===Number(a)};
let NM=null;const nmNew=k=>{const i=k===''||k==null?rnI(0,NUM.length-1):+k;NM={k:k==null?'':k,i,q:NUM[i][1](),st:0,v:''}};
xPage('num',()=>{if(!NM)nmNew('');const n=NM,st=store('xn')||{},a=st[n.i]||[0,0];
 return shell(xBc('Тренажёр чисел')+`<section class="card xnm"><select class="sel xsl" data-x="num" aria-label="Что тренируем"><option value="">Всё вперемешку</option>${NUM.map((x,i)=>`<option value="${i}"${String(n.k)===String(i)?' selected':''}>${x[0]}${st[i]?` (${st[i][1]} из ${st[i][0]})`:''}</option>`).join('')}</select><p class="mu">${NUM[n.i][0]}</p><p class="xnq">${esc(n.q[0])}</p><form id="xnf"><input class="sel" id="xnv" value="${esc(n.v)}" autocomplete="off" autocapitalize="off" placeholder="Ответ" aria-label="Ответ"${n.st?' disabled':''}>${n.st?'<button class="btn" id="xnx">Дальше</button>':'<button class="btn">Проверить</button><button type="button" class="btn o" data-a="xnh">Показать решение</button>'}</form>${n.st?`<div class="xna ${n.st>0?'y':'n'}" role="status"><b>${n.st>0?'Верно':'Верный ответ: '+esc(n.q[1])}</b><pre>${esc(n.q[2])}</pre></div>`:''}</section>`)});
const nmA=v=>{const n=NM,ok=v!=null&&nmS(v,n.q[1],n.q[3]);n.v=v||'';n.st=ok?1:-1;const s=store('xn')||{},a=s[n.i]=s[n.i]||[0,0];a[0]++;if(ok)a[1]++;store('xn',s);dyA(ok?{n:1,ok:1}:{n:1});xAns(ok);if(ok&&xo('xpet')&&Object.values(s).reduce((x,y)=>x+y[1],0)>=20)awG('num');draw(1).then(()=>{const b=$('#xnx');if(b)b.focus()})};
AC.xnh=()=>nmA(null);
document.addEventListener('submit',e=>{if(e.target.id!=='xnf')return;if(NM.st){nmNew(NM.k);draw(1).then(()=>{const i=$('#xnv');if(i)i.focus()})}else{const v=$('#xnv').value;if(!v.trim())return toast('Впиши ответ');nmA(v)}});

/* ===== кот растёт: xp {ok, start}, награды aw {имя: дата} ===== */
const LVL=[[0,'Котёнок'],[50,'Первокурсник'],[150,'Студент'],[350,'Отличник'],[700,'Бакалавр'],[1200,'Магистр'],[2000,'Доктор наук'],[3000,'Академик']];
/* наряды: с какого уровня открываются и рисунок поверх портрета */
const CLO=[['','Без наряда',0,''],['bow','Бантик',1,'<path d="M32 55l-10-5v11zM32 55l10-5v11z" fill="#d60435"/><circle cx="32" cy="55" r="3" fill="#8f0223"/>'],['scarf','Шарф',2,'<path d="M13 47q19 11 38 0l2 6q-21 12-42 0z" fill="#1f6fb5"/><path d="M42 53l7-2 3 12-8 1z" fill="#195a94"/>'],['hat','Шляпа',3,'<path d="M14 14q18-7 36 0l-4 3H18z" fill="#343f4b"/><path d="M21 13q-1-13 11-13t11 13q-11-3-22 0z" fill="#46525f"/><path d="M21 12q11-4 22 0v-3q-11-4-22 0z" fill="#d60435"/>'],['cap','Шапка бакалавра',4,'<path d="M32 1L8 10l24 9 24-9z" fill="#22303d"/><path d="M19 14v7q13 6 26 0v-7l-13 5z" fill="#2f4152"/><path d="M53 11v11" stroke="#e8b23a" stroke-width="2"/><circle cx="53" cy="24" r="2.500" fill="#e8b23a"/>'],['medal','Медаль',5,'<path d="M24 48l8 9 8-9" stroke="#1f6fb5" stroke-width="4" fill="none"/><circle cx="32" cy="58" r="6" fill="#e8b23a" stroke="#b17f12" stroke-width="1.500"/><path d="M32 54.500l1.200 2.300 2.500.3-1.800 1.800.4 2.500-2.300-1.200-2.300 1.200.4-2.500-1.800-1.800 2.500-.3z" fill="#fff6d8"/>'],['crown','Корона',7,'<path d="M15 14l3-13 8 7 6-8 6 8 8-7 3 13z" fill="#f0c03a" stroke="#b17f12" stroke-width="1.500"/><circle cx="32" cy="10" r="2" fill="#d60435"/>']];
const AWD=[['one','Первый шаг','Закончить любой тест','flag'],['d100','Сотня за день','100 вопросов за один день','bolt-circle'],['s7','Неделя подряд','Отвечать на вопросы 7 дней подряд','calendar-check'],['p100','Без единой ошибки','100% в тесте от 10 вопросов','badge-check'],['rep','Готов к экзамену','90 и выше на репетиции','target-lock'],['duel','Победа в дуэли','Обогнать друга в вызове','trophy'],['num','Человек-калькулятор','20 верных в тренажёре чисел','calculator'],['ed','Сам себе преподаватель','Создать свой тест в редакторе','edit'],['night','Ночная сова','Ответить на вопрос после полуночи','moon'],['blitz','Молния','15 верных в блице','timer'],['k500','Полтысячи','500 верных ответов','crown']];
/* начинаем не с нуля: считаем то, что уже решено */
const xpG=()=>{let x=store('xp');if(!x){x={ok:Math.max(Object.values(dyG()).reduce((a,d)=>a+(d.ok||0),0),Object.values(store('kn')||{}).reduce((a,o)=>a+Object.keys(o).length,0)),c:''};store('xp',x)}return x},lvN=n=>{let i=0;LVL.forEach((l,j)=>{if(n>=l[0])i=j});return i};
const petS=(c,w='')=>`<svg class="xps ${w}" viewBox="-2 -6 68 74" aria-hidden="true">${CATP.replace(/^<svg[^>]*>|<\/svg>$/g,'')}${(CLO.find(x=>x[0]===c)||CLO[0])[3]}</svg>`;
const petP=()=>{const x=xpG(),i=lvN(x.ok),n=LVL[i+1];return{x,i,n,p:n?(x.ok-LVL[i][0])/(n[0]-LVL[i][0]):1}};
const petMini=()=>{const a=petP();return`<button class="card xpm" data-go="pet">${petS(a.x.c)}<span><b>${LVL[a.i][1]}</b><small>${a.n?`Верных ответов ${a.x.ok}, до уровня «${a.n[1]}» ещё ${a.n[0]-a.x.ok}`:`Верных ответов ${a.x.ok}, выше уже некуда`}</small><i class="kpr"><i style="width:${a.p*100}%"></i></i></span><i class="bx bx-chevron-right"></i></button>`};
xPage('pet',()=>{const a=petP(),w=store('aw')||{};return shell(xBc('Кот растёт')+`<section class="card xpt"><div class="xpa">${petS(a.x.c,'big')}<div><h2>${LVL[a.i][1]}</h2><p>${plural(a.x.ok,'верный ответ','верных ответа','верных ответов')}</p><i class="kpr"><i style="width:${a.p*100}%"></i></i><p class="mu">${a.n?`До уровня «${a.n[1]}» осталось ${a.n[0]-a.x.ok}`:'Последний уровень, поздравляю'}</p></div></div>
 <h3>Наряд</h3><div class="xcl">${CLO.map(c=>`<button data-a="xcl" data-v="${c[0]}" aria-pressed="${(a.x.c||'')===c[0]}"${a.i<c[2]?' disabled':''} title="${a.i<c[2]?'Откроется на уровне «'+LVL[c[2]][1]+'»':c[1]}">${petS(c[0])}<span>${a.i<c[2]?LVL[c[2]][1]:c[1]}</span></button>`).join('')}</div>
 <h3>Награды: ${Object.keys(w).length} из ${AWD.length}</h3><div class="xaw">${AWD.map(x=>`<div class="${w[x[0]]?'on':''}"><i class="bx bx-${x[3]}"></i><span><b>${x[1]}</b><small>${x[2]}</small></span></div>`).join('')}</div></section>`)});
AC.xcl=e=>{const x=xpG();x.c=e.v;store('xp',x);draw(1)};
const awG=k=>{const w=store('aw')||{};if(w[k]||!xo('xpet'))return;w[k]=iso(new Date());store('aw',w);const a=AWD.find(x=>x[0]===k);setTimeout(()=>toast('Награда: '+a[1]),600)};
/* ответ засчитан (вызывает ansM) */
let xAt=0;function xAns(ok){if(xo('xsfx')&&!(Z&&Z.done)&&Date.now()-xAt>120){xAt=Date.now();sfx(ok)}
 if(!xo('xpet'))return;const x=xpG(),a=lvN(x.ok);if(ok){x.ok++;store('xp',x);const b=lvN(x.ok);if(b>a)setTimeout(()=>toast('Кот вырос! Теперь он '+LVL[b][1].toLowerCase()),500);if(x.ok>=500)awG('k500')}
 const d=dyG()[dyD(0)]||{};if((d.n||0)>=100)awG('d100');if(new Date().getHours()<4)awG('night');let n=0;while(((dyG()[dyD(-n)]||{}).n||0)>0)n++;if(n>=7)awG('s7')}

document.addEventListener('change',e=>{const x=e.target.dataset&&e.target.dataset.x;if(!x)return;const v=e.target.value;if(x==='num'){nmNew(v);draw(1).then(()=>{const i=$('#xnv');if(i)i.focus()})}else{xSetM(v);if(x==='feed')FD=null;draw(1)}});
