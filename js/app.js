'use strict';
/* Переходы между разделами, нажатия, запуск */
const RAIL=['tst','hw','umk','map','cal','plan','tran','aud'],live=()=>page==='run'&&Z&&!Z.done,isRead=()=>page==='sub'&&!!arg[1];
let dn=0;
/* классы окна: меню Platonus, размер */
function chrome(){const c=document.body.classList,p=page;c.toggle('pl',RAIL.includes(p)||p==='gra'&&SET.gra!=='sp'||p==='run'&&SET.test!=='sp');c.toggle('pg',!!p)}
async function draw(keep){
 const n=++dn,el=$('#page'),r=PG[page](arg);let h=r;
 if(r&&r.then){if(!keep)el.innerHTML=wait;try{h=await r}catch(e){console.error(e);h=emp('Не загрузилось','Проверь интернет и открой ещё раз.')}if(n!==dn)return}
 /* перерисовка не должна сбивать поле, в котором человек печатает */
 const a=document.activeElement,q=keep&&a&&el.contains(a)?a.id?'#'+a.id:a.dataset.ad?`[data-ad="${a.dataset.ad}"]`:a.dataset.a?`[data-a="${a.dataset.a}"]${['v','k','i','n','w','t','p'].filter(x=>a.dataset[x]!=null).map(x=>`[data-${x}="${CSS.escape(a.dataset[x])}"]`).join('')}`:a.dataset.go!=null?`[data-go="${a.dataset.go}"]`:'':'',v=q&&/^(text|textarea|search)$/.test(a.type)?[a.value,a.selectionStart]:null,sc=$('.stc,.sheet',el),st=keep&&sc?sc.scrollTop:0,top=keep?el.scrollTop:0;
 el.classList.toggle('still',!!keep);el.innerHTML=h;el.scrollTop=top;if(st){const s=$('.stc,.sheet');if(s)s.scrollTop=st}
 if(q){const f=el.querySelector(q);if(f){f.focus({preventScroll:true});if(v){f.value=v[0];try{f.setSelectionRange(v[1],v[1])}catch(e){}}}}
 if(LG!=='ru')trDom(el);
 if(isRead()&&arg[1]==='lec'){const p=store('pos')||{};p[arg[0]]=+arg[2];store('pos',p)}}
async function show(to){
 closeAll();if($('#dlg').open)$('#dlg').close();
 let[p,...a]=to.split('/').map(decodeURIComponent);if(p&&!PG[p]){p='';a=[]}if(p==='run'&&!Z){p='tst';a=[]}
 const was=page;path=[p,...a].join('/');page=p;arg=a;if(p==='sch'&&!week)week=thisWeek();if(p==='sch'&&was!=='sch')dayI=null;
 if(p){if(!was){const w=$('#win'),o=R3&&R3.where(p);if(o){w.classList.add('nt');w.style.transformOrigin='';const r=w.getBoundingClientRect();w.style.transformOrigin=`${o[0]-w.offsetLeft}px ${o[1]-w.offsetTop}px`;void r;w.classList.remove('nt')}if(SET.open==='full')setFull(true)}chrome();bar();if(R3){R3.open(p);R3.mode(full?0:2)}$('#bub').classList.remove('on');return draw()}
 chrome();if(full)setFull(false,byBtn);byBtn=false;hud();if(R3){R3.close();R3.mode(1)}}
function go(to){if(to===path){closeAll();if($('#dlg').open)$('#dlg').close();if(page)draw(1);return}try{history.pushState(null,'',to?'#'+to:location.pathname+location.search)}catch(e){}return show(to)}
addEventListener('popstate',()=>show(location.hash.slice(1)));

/* надписи в комнате */
function hud(){const e=$('.next');if(!e)return;const u=upcoming(),n=u?null:nextL();e.innerHTML=u?`<span>${cap(whenS(u.at))} в ${T[u.r].start}, ауд. ${esc(aud(u.room))}</span><b>Экзамен: ${esc(S[u.k].short)}</b><span>Осталось ${dur(u.at-Date.now())}</span><div class="lds">${mainT().some(m=>m.e.k===u.k)?`<button class="lead" data-a="exam" data-k="${u.k}">Решать тест</button>`:''}<button class="lead o" data-go="sub/${u.k}">Открыть предмет</button></div>`:n?`<span>${cap(whenS(n[0]))} в ${T[n[1].r].start}, ауд. ${esc(aud(n[1].room))}</span><b>${esc(S[n[1].k].name)}</b><button class="lead" data-go="sch">Расписание</button>`:'<b>Экзаменов больше нет</b><span>Можно выдохнуть</span>'}
function mkHud(tags){$('#hud').innerHTML=`<div class="next"></div><button class="hfs" data-a="hfs" aria-label="На весь экран" title="На весь экран"></button><div class="tgs">${tags}</div>`;$('#hud').classList.toggle('flat',!R3);hudFs();hud()}
const faces=()=>{$('#lgc').innerHTML=$('#fnd .fo').innerHTML=cat()};
/* свои клавиши: меняются в настройках */
const HK={kcat:()=>{if(!SET.cat)return;$('#pan').classList.contains('on')?closeAll():AC.pan();if(R3)R3.hi()},kfind:()=>openFind(),kfull:()=>page?AC.full():AC.hfs()};let KS='';
function setKey(e){e.preventDefault();const k=KS;if(e.key==='Escape'){KS='';return draw(1)}if(/^(Backspace|Delete)$/.test(e.key)){KS='';setv(k,'');return draw(1)}if(/^(Shift|Control|Alt|Meta|Caps)/.test(e.key))return;
 if(!keyN(e.code)||!/^(Key[A-Z]|Space|Backquote|Slash|Backslash|Comma|Period|Semicolon|Quote|Bracket(Left|Right)|F[2-9])$/.test(e.code))return toast('Эта клавиша занята, выбери букву');for(const x in HK)if(x!==k&&SET[x]===e.code)setv(x,'');KS='';setv(k,e.code);draw(1)}

/* ===== нажатия ===== */
document.addEventListener('click',ev=>{const t=ev.target;if(KS&&!t.closest('[data-a=kset]')){KS='';draw(1)}const f=t.closest('[data-f]');if(f){seeFile(FILES[f.dataset.f]);return}
 const g=t.closest('[data-go]');if(g){if($('#dlg').open)$('#dlg').close();return void go(g.dataset.go)}const b=t.closest('[data-a]');if(b){if(!b.disabled&&AC[b.dataset.a])AC[b.dataset.a](b.dataset,ev,b);return}
 if(t.closest('#bub'))return $('#bub').classList.remove('on');
 if(t===$('#dlg'))return $('#dlg').close();if(t.id==='shade'||t.id==='fnd')return closeAll();
 if(t.id==='dim'){if($('#pan').classList.contains('on')||$('#pop').classList.contains('on'))return closeAll();return live()?toast('Идёт тест. Выйти можно кнопкой «Комната», ответы сохранятся'):void go('')}
 if(!t.closest('#pan')&&t.id!=='gl')$('#pan').classList.remove('on');if(!t.closest('#pop')&&!String(getSelection()).trim())$('#pop').classList.remove('on')});
$('#wb').addEventListener('dblclick',e=>{if(!e.target.closest('button'))AC.full()});
document.addEventListener('submit',e=>{const f=e.target,v=Object.fromEntries(new FormData(f));e.preventDefault();
 if(f.id==='mkf'){const m=v.m.replace(/(\d),(\d)/g,'$1.$2').split(/[\s;,]+/).map(num0).filter(x=>x!=null);if(!m.length)return toast('Впиши оценку от 0 до 100');const k=f.dataset.k,G=gr(),g=G[k]=G[k]||{};g.m=(g.m||[]).concat(m);store('gr',G);dlg(marksV(k),'560px');$('#mkf input').focus();reG(k);if(R3)R3.redo()}
 else if(f.id==='hwf'){if(!v.t.trim())return;store('hw',(store('hw')||[]).concat({subject:v.s,text:v.t.trim(),due:v.d}));if($('#dlg').open)$('#dlg').close();hwS()}
 else if(f.id==='fdf')newDir(v.n);else if(f.id==='sayf')say(v.q);else admForm(f)});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='cr'){cEx=+t.value;$('#cv').textContent=cEx;$('#ct').innerHTML=calc()}else if(t.closest('#fnd'))find(t.value);else if(t.id==='fq'){fQ=t.value;draw(1)}else if(t.dataset.key&&Z){Z.a[t.dataset.q]=t.value;saveZ();const n=$(`.pn[data-n][data-i="${t.dataset.q}"]`),a=$('#ans');if(n)n.classList.toggle('a',ansd(+t.dataset.q));if(a)a.textContent=answN()}});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(d.g)setG(d.k,d.g,num0(t.value));else if(d.ad)adSet(t);else if(d.key);else if(d.q&&Z)pickA(t);else if(t.id==='cs'){cSub=t.value;$('#ct').innerHTML=calc()}else if(d.fm)moveF(d.fm,t.value);else if(t.id==='wsel')AC.wk({w:t.value});else if(t.id==='goal'){setv('goal',+t.value);draw(1)}else if(t.id==='qs')AC.q({i:t.value});else if(t.id==='rsel')go(`sub/${arg[0]}/${arg[1]}/${t.value}`);else if(t.id==='snm')setv('name',t.value.trim());else if(t.id==='adw'){adW=t.value;draw(1)}});
document.addEventListener('focusin',e=>{if(e.target.dataset&&e.target.dataset.g&&!e.target.readOnly)e.target.select()});
document.addEventListener('keydown',e=>{
 if(KS)return setKey(e);
 if($('#fnd').classList.contains('on')){if(e.key==='Escape')closeAll();else if(e.key==='Enter')AC.fgo({i:fi});else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();fi=(fi+(e.key==='ArrowDown'?1:-1)+fr.length)%(fr.length||1);list()}return}
 if($('#dlg').open)return;const tg=e.target;
 if(e.key==='Escape'){if(tg.matches('#pan input'))tg.blur();if(['#pan','#side','#pop'].some(s=>$(s).classList.contains('on')))closeAll();else if(live())toast('Идёт тест. Выйти можно кнопкой «Комната», ответы сохранятся');else if(isRead())go('sub/'+arg[0]);else if(page)go('');return}
 if(e.key==='Enter'&&tg.dataset.g){const a=$$('[data-g]:not([readonly])'),n=a[a.indexOf(tg)+1];n?n.focus():tg.blur();return}
 if(e.key==='Enter'&&tg.dataset.key&&inst())return void(tg.blur(),AC.chk({i:tg.dataset.q}));
 if(/^(INPUT|SELECT|TEXTAREA)$/.test(tg.tagName)&&!/^(radio|checkbox)$/.test(tg.type)||e.ctrlKey||e.metaKey||e.altKey)return;
 const hk=!e.repeat&&Object.keys(HK).find(k=>SET[k]&&SET[k]===e.code);if(hk&&!(e.code==='Space'&&/^(BUTTON|A)$/.test(tg.tagName))){e.preventDefault();return HK[hk]()}
 const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
 if(live()){if(Z.all)return;if(d){e.preventDefault();AC.q({i:Z.i+d})}else if(e.key==='Enter'&&!/^(BUTTON|A)$/.test(tg.tagName)){e.preventDefault();Z.i<Z.ids.length-1?AC.q({i:Z.i+1}):AC.fin()}else{const r=$$('.qa input')[e.key-1];if(r&&!r.disabled)r.click()}return}
 if(d&&page==='sch'){e.preventDefault();if(SET.sch==='shk'&&shkV==='day'){const n=dayI+d;if(n>=0&&n<6)return AC.dayi({v:n});const w=WK[WK.indexOf(week)+d];if(w){AC.wk({w});dayI=d>0?0:5;draw(1)}}else AC.wk({w:WK[WK.indexOf(week)+d]});return}});
/* файлы можно бросить куда угодно: в «Тестах» это вопросы, в остальных местах они ложатся в тумбочку */
['dragover','drop','dragleave'].forEach(n=>document.addEventListener(n,async e=>{const o=page==='fil'?$('.flc'):page==='sub'?$('.sheet'):$('#drop');if(n!=='dragleave')e.preventDefault();if(o)o.classList.toggle('on',n==='dragover');const l=n==='drop'?[...e.dataTransfer.files]:[];if(!l.length||page==='adm'||live())return;
 if(page==='tst'){if(!/\.(txt|docx?)$/i.test(l[0].name))return toast('Для теста подходят .docx, .doc и .txt');return addOwn(l[0].name,await l[0].arrayBuffer())}const k=intoD(l[0]);if(page!=='fil'&&page!=='sub')await go('fil/'+k);addF(l,k)}));
setInterval(()=>{hud();if(page==='sch'&&!$('#pop').classList.contains('on'))draw(1)},60000);
addEventListener('beforeunload',saveZ);

/* ===== запуск ===== */
(async()=>{
 faces();
 try{await load()}catch(e){console.error(e);$('#cover').classList.add('off');page='map';document.body.classList.add('pg');$('#page').innerHTML=emp('Данные не загрузились','Обнови страницу.');return}
 week=thisWeek();rail();
 try{await room()}catch(e){console.error('3D',e);R3=null;mkHud(SEC.map(s=>`<button class="tag" data-go="${s[0]}">${s[1]}</button>`).join('')+'<button class="tag" data-a="find">Поиск</button>')}
 faces();$('#cover').classList.add('off');const to=location.hash.slice(1);if(to)await show(to);else chrome();
 const nw=(GI.news||[]).filter(n=>n.isNew)[0];setTimeout(()=>{if(page==='run')return;if(nw){bubble((nw.title&&nw.title!=='Объявление'?nw.title+'. ':'')+nw.text,14000,1);store('seen',(store('seen')||[]).concat('n:'+nw.id))}else if(!page&&R3&&!store('hi')){store('hi',1);bubble(hello()+` Я буду тут.${SET.kcat?' Нажми '+keyN(SET.kcat)+', и я приду.':''} А поиск включается лампой.`,9000)}},1600)
})();
