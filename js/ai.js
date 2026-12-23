'use strict';
/* Кот: панель, ответы без ИИ, ответы через Claude по ключу студента, голос */
const KEY=()=>SET.cat&&store('key')||'';let LOG=[],HIST=[],AI=null,busyA=false,bT;
const hello=()=>`${new Date().getHours()<6?'Поздно уже':new Date().getHours()<12?'Доброе утро':new Date().getHours()<18?'Привет':'Добрый вечер'}${SET.name?', '+SET.name:''}!`;
const catHop=()=>{if(R3&&SET.cat)R3.hi()};
/* реплика рядом с котом. Кот выключен: важное покажем обычным сообщением */
function bubble(t,ms=6000,imp){if(!SET.cat||!page&&!R3)return imp&&toast(t);const b=$('#bub');b.textContent=t;b.classList.add('on');clearTimeout(bT);bT=setTimeout(()=>b.classList.remove('on'),ms);if(R3){R3.cat.talk(Math.min(ms,2500));R3.bub()}if(SET.voice)speak(t)}
function speak(t,force){if(!('speechSynthesis'in window))return force&&toast('Браузер не умеет читать вслух');speechSynthesis.cancel();t=plain(String(t).replace(/<[^>]+>/g,' '));const u=new SpeechSynthesisUtterance(t.slice(0,1500));u.lang=/[а-яё]/i.test(t)?'ru-RU':'en-US';const v=speechSynthesis.getVoices().find(v=>v.lang.startsWith(u.lang.slice(0,2)));if(v)u.voice=v;speechSynthesis.speak(u)}

/* ===== панель ===== */
let cSub='',cEx=70;
const calc=()=>{const g=gr()[cSub],f=Math.round(.6*rate(g)+.4*cEx);return`Итог будет <b>${f}</b>. Для ${SET.goal} нужно: ${needT(need(g,SET.goal))}. Для 90: ${needT(need(g,90))}.`};
function acts(){
 const B=(a,t,x='')=>`<button class="btn o" data-a="${a}" ${x}>${t}</button>`,Q=t=>B('sayq',t,`data-q="${t}"`);
 if(page==='run'&&Z&&!Z.done){const q=Z.Q[Z.i],lk=locked(Z.i);return`<div class="ch">${Z.all?'':(!lk&&!q.key&&qn(q)===1&&q.v.length>2?B('half','Убрать 2 неверных'):'')+(lk?'':B('why','Почему?'))+(KEY()?B('askq','Объясни вопрос',`data-i="${Z.i}"`):'')+B('voice','Вслух')+B('goog','Google')}${Z.Q.some(q=>q.tr)?B('tr',Z.tr?'Убрать перевод':'Перевести'):''}</div>`}
 if(page==='gra'){const G=gr(),a=SUBS.filter(s=>full3(G[s.k])&&G[s.k].e==null);if(a.length){if(!a.some(s=>s.k===cSub))cSub=a[0].k;return`<div class="clc"><select class="sel" id="cs" aria-label="Предмет">${a.map(s=>`<option value="${s.k}"${s.k===cSub?' selected':''}>${esc(s.short)}</option>`).join('')}</select><label>Если сдам на <b id="cv">${cEx}</b><input type="range" id="cr" min="0" max="100" value="${cEx}"></label><p id="ct">${calc()}</p></div>`}}
 if(page==='sub'&&arg[2]&&KEY())return`<div class="ch">${Q('Объясни эту тему простыми словами')}${Q('Дай 3 вопроса по теме')}</div>`;
 return`<div class="ch">${Q('Что сегодня?')}${Q('Когда экзамен?')}${Q('Что мне учить?')}</div>`}
function pan(){
 if(!SET.cat)return;
 if(!LOG.length)LOG.push({t:hello()+' '+(upcoming()?`Ближайший экзамен: ${esc(S[upcoming().k].short)}, ${whenS(upcoming().at)}.`:'Спроси про пары, экзамены или тему.')});
 const p=$('#pan');p.innerHTML=`<header>${cat()}<div><b>Кот учёный</b><small>${KEY()?'объясню любую тему':'знаю пары, экзамены и оценки'}</small></div>${LOG.length>1?'<button data-a="clr" aria-label="Очистить разговор" title="Очистить разговор"><i class="bx bx-eraser"></i></button>':''}<button data-a="panx" aria-label="Закрыть"><i class="bx bx-x"></i></button></header><div class="lg" id="lg">${LOG.map(lgH).join('')}</div>${acts()}<form id="sayf"><input name="q" placeholder="${KEY()?'Спроси о чём угодно':'Пара, экзамен, тема, аудитория'}" aria-label="Вопрос коту" autocomplete="off">${KEY()&&(window.SpeechRecognition||window.webkitSpeechRecognition)?'<button type="button" data-a="mic" aria-label="Сказать голосом"><i class="bx bx-microphone"></i></button>':''}<button aria-label="Отправить"><i class="bx bx-up-arrow-alt"></i></button></form>`;
 p.classList.add('on');$('#bub').classList.remove('on');const l=$('#lg');l.scrollTop=l.scrollHeight}
const lgH=m=>`<div class="ms${m.me?' me':''}">${m.t}</div>`;
Object.assign(AC,{pan(){if(!SET.cat)return;pan();const i=$('#sayf input');if(i)i.focus({preventScroll:true})},panx(){$('#pan').classList.remove('on')},clr(){LOG=[];HIST=[];pan()},sayq(e){say(e.q)},
 askq(e){const i=+e.i;if(!KEY())return;AC.pan();say('Объясни вопрос '+(i+1),qCtx(i))},
 mic(e,ev,b){const R=window.SpeechRecognition||window.webkitSpeechRecognition,r=new R();r.lang=LG==='en'?'en-US':LG==='kz'?'kk-KZ':'ru-RU';r.interimResults=true;b.classList.add('rec');r.onresult=x=>{const t=[...x.results].map(y=>y[0].transcript).join('');$('#sayf input').value=t;if(x.results[x.results.length-1].isFinal){r.stop();say(t)}};r.onerror=x=>toast(x.error==='not-allowed'?'Разреши микрофон в браузере':'Не расслышал, попробуй ещё раз');r.onend=()=>b.classList.remove('rec');r.start()}});

/* ===== ответы без ИИ ===== */
const subIn=q=>SUBS.find(s=>(s.k==='cpp'&&/c\+\+|с\+\+|ооп|билдер|builder|программир/i.test(q))||(s.k==='ict'&&/икт|ict/i.test(q))||norm(s.name+' '+s.short).split(' ').some(w=>w.length>5&&norm(q).includes(w.slice(0,6))));
const exT=e=>`<b>${esc(S[e.k].name)}</b>: ${whenS(e.at)} в ${T[e.r].start}, ауд. ${esc(aud(e.room))}, осталось ${dur(e.at-Date.now())}`;
function dayT(d){const mo=new Date(d);mo.setDate(mo.getDate()-(mo.getDay()+6)%7);const w=iso(mo),i=(d.getDay()+6)%7,h=i<6&&holiday(w,i),l=i>5||h?[]:merged(lessons(w)||[],i);return`<b>${cap(whenS(d))}</b>: `+(l.length?l.map(m=>`<br>${T[m.l.r].start} ${esc(S[m.l.k].short)}, ${KT[m.l.kind]||''}, ауд. ${esc(aud(m.l.room))}`).join(''):h?esc(h.name)+', пар нет':'пар нет')}
function local(q){
 const n=norm(q),s=subIn(q),has=r=>r.test(n);
 if(has(/^(привет|здравств|салем|сәлем|hi|hello)/))return hello()+' Спрашивай.';if(has(/спасибо|рахмет/))return'Мурр. Обращайся.';if(has(/кто ты|как тебя/))return'Я кот учёный. Хожу по цепи кругом и знаю расписание, экзамены и лекции группы.';
 if(has(/нужно|стипенд|сколько.*(сдать|набрать)|хватит/)){const G=gr(),a=(s?[s]:SUBS).filter(x=>rate(G[x.k])!=null);return a.length?a.map(x=>`<b>${esc(x.short)}</b>: ${hintG(x.k,G[x.k])}`).join('<br>'):'Сначала впиши баллы в <button class="lk inl" data-go="gra">Оценки</button>, и я посчитаю.'}
 if(has(/экзамен|сесси|консультац/)){const l=EXA.filter(e=>e.at>Date.now()&&(s?e.k===s.k:!S[e.k].done)&&(has(/консультац/)||e.kind==='ЭКЗ'));return l.length?l.slice(0,s?3:5).map(exT).join('<br>'):s?'По этому предмету экзамен уже прошёл или его нет.':'Экзаменов впереди нет.'}
 if(has(/что.*(учить|делать|дальше|повтор)|готов/)){const u=upcoming();if(!u)return'Экзаменов впереди нет, отдыхай.';const er=errs(u.k).length,r=readT(u.k).length,t=S[u.k],mt=mainT().find(m=>m.e.k===u.k);return`Сейчас главное ${esc(t.short)}: экзамен ${whenS(u.at)}. ${er?`Начни с ошибок, их ${er}.`:mt?'Пройди тест и посмотри, где слабо.':'Перечитай лекции.'}${t.topics.length?` Прочитано тем: ${r} из ${t.topics.length}.`:''}<div class="ch"><button class="btn" data-go="sub/${u.k}">Открыть</button>${er?`<button class="btn o" data-a="run" data-k="${u.k}" data-t="err">Мои ошибки</button>`:mt?`<button class="btn o" data-a="exam" data-k="${u.k}">Тест</button>`:''}</div>`}
 const di=has(/послезавтра/)?2:has(/завтра/)?1:has(/сегодня/)?0:null;if(di!=null){const d=new Date();d.setDate(d.getDate()+di);return dayT(d)}
 const wd=D.findIndex(x=>n.includes(norm(x).slice(0,-1)));if(wd>=0){const d=new Date();d.setDate(d.getDate()+(wd-(d.getDay()+6)%7+7)%7);return dayT(d)}
 if(has(/сейчас|следующ|ближайш|пара|куда|где|кабинет|аудитор/)&&!s)return nowH()||'Ближайшие недели свободны.';
 if(has(/оценк|балл|gpa|гпа/)){const a=gpa();return a?`Средний итог ${f2(a.avg)}, GPA ${a.gpa.toFixed(2)}.`:'Оценки ещё не вписаны. <button class="lk inl" data-go="gra">Открыть журнал</button>'}
 const f=findIn(q.replace(/^(открой|покажи|найди|где|что такое|расскажи про|объясни)\s+/i,'')).slice(0,4);if(f.length&&norm(q)){fr=f;return'Вот что нашёл:<div class="fnds">'+f.map((x,i)=>`<button data-a="fgo" data-i="${i}">${esc(x[0])}<small>${esc(x[1])}</small></button>`).join('')+'</div>'}
 return'Не нашёл. Спроси про пары, экзамены, оценки или напиши название темы.'}

/* ===== Claude ===== */
const SYS=()=>`Ты «Кот учёный», помощник на учебном сайте студентов-айтишников 2 курса. Отвечай по-русски, если не спросили на другом языке. Объясняй просто и коротко, как другу: сначала прямой ответ, потом почему, при пользе один маленький пример. Обычно хватает 3–8 предложений. Без таблиц и длинных списков. Код пиши в тройных кавычках. Если не уверен, так и скажи. В сообщениях бывает блок <context>: это то, что студент сейчас видит на сайте, а не его слова. Сейчас учат: ${ACT.map(s=>s.name).join('; ')}. Сайт для подготовки: тесты тренировочные, верный ответ в контексте помечен.`;
const qCtx=i=>{const q=Z.Q[i],a=Z.a[i];return`Тренировочный тест «${Z.name}», вопрос ${i+1}:\n${plain(q.q)}\n${q.key?'Верный ответ: '+q.key:q.v.map((v,j)=>`${j<qn(q)?'[верный] ':''}${plain(v)}`).join('\n')}${ansd(i)?`\nСтудент выбрал: ${q.key?a:[].concat(a).map(j=>plain(q.v[j])).join('; ')}`:''}${q.why?`\nОбъяснение на сайте: ${plain(q.why)}`:''}`};
function ctx(){const o=[`Сейчас ${new Date().toLocaleString('ru-RU')}.`],u=EXA.filter(e=>e.at>Date.now()&&e.kind==='ЭКЗ');if(u.length)o.push('Экзамены: '+u.map(e=>`${S[e.k].short} ${whenS(e.at)} ${T[e.r].start}`).join('; ')+'.');if(page==='run'&&Z)o.push(qCtx(Z.i));else if(page==='sub'&&arg[2]&&$('#art'))o.push('Открыта лекция:\n'+$('#art').innerText.slice(0,14000));else if(page==='sub'&&arg[0]&&S[arg[0]])o.push('Открыт предмет: '+S[arg[0]].name+'. Темы: '+S[arg[0]].topics.map(t=>t.n+'. '+t.t).join('; '));return o.join('\n')}
const cli=async k=>{const m=await import('../lib/anthropic/sdk.js');return{k,m,c:new m.Anthropic({apiKey:k,dangerouslyAllowBrowser:true,...(window.AIBASE?{baseURL:window.AIBASE}:{})})}};
const errT=(e,m)=>e instanceof m.AuthenticationError||e instanceof m.PermissionDeniedError?'Ключ не подошёл. Проверь его в настройках.':e instanceof m.RateLimitError?'Слишком много вопросов подряд. Подожди минуту.':/credit balance/i.test(e.message)||e instanceof m.PaymentRequiredError?'На счёте ключа закончились деньги.':e instanceof m.NotFoundError?'Эта модель недоступна по твоему ключу. Выбери другую в настройках.':e instanceof m.APIConnectionError?'Нет связи с Claude. Проверь интернет.':e instanceof m.APIError?'Claude ответил ошибкой: '+e.message.slice(0,140):'Что-то пошло не так: '+String(e.message||e).slice(0,140);
async function tryKey(k){let a;try{a=await cli(k);await a.c.models.retrieve(SET.model);return true}catch(e){console.warn(e);return a?errT(e,a.m):'Библиотека ИИ не загрузилась'}}
async function say(q,x){
 q=String(q||'').trim();if(!q||busyA)return;LOG.push({me:1,t:esc(q)});
 if(!KEY()){const t=local(q);LOG.push({t});pan();if(SET.voice)speak(t);if(R3)R3.cat.talk();return}
 busyA=true;const me={t:'<span class="dots"><i></i><i></i><i></i></span>'};LOG.push(me);pan();const el=()=>{const a=$$('#lg .ms');return a[a.length-1]};let txt='';const put=()=>{me.t=md(txt);const e=el(),l=$('#lg');if(e&&l){e.innerHTML=me.t;l.scrollTop=l.scrollHeight}};
 HIST.push({role:'user',content:[{type:'text',text:`<context>\n${x||ctx()}\n</context>\n\n${q}`}]});
 try{if(!AI||AI.k!==KEY())AI=await cli(KEY());const hk=/haiku/.test(SET.model),st=AI.c.beta.messages.stream({model:SET.model,max_tokens:16000,output_config:{effort:'low'},system:SYS(),messages:HIST,cache_control:{type:'ephemeral'},...(hk?{}:{betas:['server-side-fallback-2026-07-01'],fallbacks:'default'})});
  st.on('text',t=>{txt+=t;put();if(R3)R3.cat.talk(500)});const f=await st.finalMessage();
  if(f.stop_reason==='refusal'){HIST.pop();txt=txt||'На это я ответить не могу. Спроси по-другому.';put()}else{HIST.push({role:'assistant',content:f.content});if(!txt){txt='Не получилось ответить, спроси ещё раз.';put()}else if(f.stop_reason==='max_tokens'){txt+='\n\n(ответ оборвался, напиши «продолжай»)';put()}}
  if(SET.voice)speak(txt)}
 catch(e){console.warn(e);HIST.pop();me.t=AI?esc(errT(e,AI.m)):'Библиотека ИИ не загрузилась. Проверь интернет.';const o=el();if(o)o.innerHTML=me.t}
 busyA=false}
/* выделил кусок лекции: спросить, вслух, найти */
document.addEventListener('mouseup',e=>{if(!e.target.closest||!e.target.closest('#art'))return;setTimeout(()=>{const s=getSelection(),t=String(s).trim();if(t.length<4||t.length>1500||!s.rangeCount)return;const r=s.getRangeAt(0).getBoundingClientRect(),p=$('#pop');p.style.width='auto';p.innerHTML=`<div class="ch sm">${KEY()?'<button class="btn" data-a="selq">Объяснить</button>':''}<button class="btn o" data-a="selv">Вслух</button><button class="btn o" data-a="selg">Google</button></div>`;selT=t;p.style.left=Math.max(8,Math.min(innerWidth-330,r.left))+'px';p.style.top=Math.max(8,r.top-74)+'px';p.classList.add('on')},10)});
let selT='';Object.assign(AC,{selq(){$('#pop').classList.remove('on');say('Объясни: '+selT)},selv(){$('#pop').classList.remove('on');speak(selT,1)},selg(){$('#pop').classList.remove('on');window.open('https://www.google.com/search?q='+encodeURIComponent(selT),'_blank','noopener')}});
