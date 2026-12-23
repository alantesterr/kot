'use strict';
/* Переходы между разделами, нажатия, запуск */
const PLT=['home','own','tst','hw','umk','map','cal','plan','tran','aud'],live=()=>page==='run'&&Z&&!Z.done,isRead=()=>page==='sub'&&!!arg[1];
let dn=0;
/* боковое меню есть везде; pl это страницы со шрифтом и шапкой Platonus */
function chrome(){const c=document.body.classList,p=page;c.toggle('pl',PLT.includes(p)||p==='gra'&&SET.gra!=='sp'||p==='run'&&SET.test!=='sp');c.toggle('pg',!!p);if(p)$$('#rail .r').forEach((b,i)=>b.classList.toggle('cur',!!PN[p]&&PN[p][1]===i))}
async function draw(keep){
 const n=++dn,el=$('#page'),r=PG[page](arg);let h=r;
 if(r&&r.then){if(!keep)el.innerHTML=wait;try{h=await r}catch(e){console.error(e);h=emp('Не загрузилось','Проверь интернет и открой ещё раз.')}if(n!==dn)return}
 /* перерисовка не должна сбивать поле, в котором человек печатает */
 const a=document.activeElement,q=keep&&a&&el.contains(a)?a.id?'#'+a.id:a.dataset.ad?`[data-ad="${a.dataset.ad}"]`:a.dataset.a?`[data-a="${a.dataset.a}"]${['v','k','i','n','w','t','p'].filter(x=>a.dataset[x]!=null).map(x=>`[data-${x}="${CSS.escape(a.dataset[x])}"]`).join('')}`:a.dataset.go!=null?`[data-go="${a.dataset.go}"]`:'':'',v=q&&/^(text|textarea|search)$/.test(a.type)?[a.value,a.selectionStart]:null,sc=$('.stc,.sheet,.tgm',el),st=keep&&sc?sc.scrollTop:0,top=keep?el.scrollTop:0;
 el.classList.toggle('still',!!keep);el.innerHTML=h;el.scrollTop=top;if(st){const s=$('.stc,.sheet,.tgm');if(s)s.scrollTop=st}
 if(q){const f=el.querySelector(q);if(f){f.focus({preventScroll:true});if(v){f.value=v[0];try{f.setSelectionRange(v[1],v[1])}catch(e){}}}}
 if(LG!=='ru')trDom(el);
 owS();
 if(isRead()&&arg[1]==='lec'){const p=store('pos')||{};p[arg[0]]=+arg[2];store('pos',p)}}
async function show(to){
 closeAll();if($('#dlg').open)$('#dlg').close();
 let[p,...a]=to.split('/').map(decodeURIComponent);if(p&&!PG[p]){p='';a=[]}if(window.TB&&!p)p='home';if(p==='run'&&!Z){p='tst';a=[]}
 const was=page;path=p==='home'?'':[p,...a].join('/');page=p;arg=a;if(p==='sch'&&!week)week=thisWeek();if(p==='sch'&&was!=='sch')dayI=null;
 if(p){if(!was){const w=$('#win'),o=R3&&R3.where(p);if(o){w.classList.add('nt');w.style.transformOrigin='';const r=w.getBoundingClientRect();w.style.transformOrigin=`${o[0]-w.offsetLeft}px ${o[1]-w.offsetTop}px`;void r;w.classList.remove('nt')}if(SET.open==='full'||wantF)setFull(true)}wantF=0;chrome();bar();if(R3){R3.open(p);R3.mode(full?0:2)}$('#bub').classList.remove('on');return draw()}
 chrome();owS();if(full)setFull(false,byBtn);byBtn=false;if(R3){R3.close();R3.mode(1)}}
function go(to){if(to===path){closeAll();if($('#dlg').open)$('#dlg').close();if(page)draw(1);return}try{history.pushState(null,'',to?'#'+to:location.pathname+location.search)}catch(e){}return show(to)}
addEventListener('popstate',()=>show(location.hash.slice(1)));

/* таблички в комнате */
function mkHud(tags){$('#hud').innerHTML=`<button class="hfs" data-a="hfs" aria-label="На весь экран" title="На весь экран"></button>${R3?`<button class="sdb l" data-a="look" data-v="-1"><i class="bx bx-chevron-left"></i><span></span></button><button class="sdb r" data-a="look" data-v="1"><i class="bx bx-chevron-right"></i><span></span></button>`:''}<div class="tgs">${tags}</div>`;$('#hud').classList.toggle('flat',!R3);hudFs()}
const faces=()=>{$('#fnd .fo').innerHTML=cat()};
/* свои клавиши: меняются в настройках */
const HK={kcat:()=>{if(!SET.cat)return;$('#pan').classList.contains('on')?closeAll():AC.pan();if(R3)R3.hi()},kfind:()=>openFind(),kfull:()=>page?AC.full():AC.hfs()};let KS='';
function setKey(e){e.preventDefault();const k=KS;if(e.key==='Escape'){KS='';return draw(1)}if(/^(Backspace|Delete)$/.test(e.key)){KS='';setv(k,'');return draw(1)}if(/^(Shift|Control|Alt|Meta|Caps)/.test(e.key))return;
 if(!keyN(e.code)||!/^(Key[A-Z]|Space|Backquote|Slash|Backslash|Comma|Period|Semicolon|Quote|Bracket(Left|Right)|F[2-9])$/.test(e.code))return toast('Эта клавиша занята, выбери букву');for(const x in HK)if(x!==k&&SET[x]===e.code)setv(x,'');KS='';setv(k,e.code);draw(1)}

/* ===== нажатия ===== */
document.addEventListener('click',ev=>{const t=ev.target;if(KS&&!t.closest('[data-a=kset]')){KS='';draw(1)}if(DD&&!t.closest('.ddw')){DD='';if(page==='tst')draw(1)}const f=t.closest('[data-f]');if(f){seeFile(FILES[f.dataset.f]);return}
 const g=t.closest('[data-go]');if(g){if($('#dlg').open)$('#dlg').close();return void go(g.dataset.go)}const b=t.closest('[data-a]');if(b){if(!b.disabled&&AC[b.dataset.a])AC[b.dataset.a](b.dataset,ev,b);return}
 if(t.closest('#bub'))return $('#bub').classList.remove('on');
 if(t===$('#dlg'))return $('#dlg').close();if(t.id==='shade'||t.id==='fnd')return closeAll();
 if(t.id==='dim'){if($('#pan').classList.contains('on')||$('#pop').classList.contains('on'))return closeAll();return live()?toast('Идёт тест. Выйти можно кнопкой «'+HOMN+'», ответы сохранятся'):void go('')}
 if(!t.closest('#pan')&&t.id!=='gl')$('#pan').classList.remove('on');if(!t.closest('#pop')&&!String(getSelection()).trim())$('#pop').classList.remove('on')});
$('#wb').addEventListener('dblclick',e=>{if(!e.target.closest('button'))AC.full()});
document.addEventListener('submit',e=>{const f=e.target,v=Object.fromEntries(new FormData(f));e.preventDefault();
 if(f.id==='mkf'){const m=v.m.replace(/(\d),(\d)/g,'$1.$2').split(/[\s;,]+/).map(num0).filter(x=>x!=null);if(!m.length)return toast('Впиши оценку от 0 до 100');const k=f.dataset.k,G=gr(),g=G[k]=G[k]||{};g.m=(g.m||[]).concat(m);store('gr',G);dlg(marksV(k),'560px');$('#mkf input').focus();reG(k);if(R3)R3.redo()}
 else if(f.id==='hwf')hwAdd(v);else if(f.id==='ownf')ownS(f.dataset.i,v);
 else if(f.id==='fdf')newDir(v.n);else if(f.id==='sayf')say(v.q);else admForm(f)});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='cr'){cEx=+t.value;$('#cv').textContent=cEx;$('#ct').innerHTML=calc()}else if(t.closest('#fnd'))find(t.value);else if(t.id==='fq'){fQ=t.value;draw(1)}else if(t.dataset.key&&Z){Z.a[t.dataset.q]=t.value;saveZ();const n=$(`.pn[data-n][data-i="${t.dataset.q}"]`),a=$('#ans');if(n)n.classList.toggle('a',ansd(+t.dataset.q));if(a)a.textContent=answN();owPick(+t.dataset.q)}});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(d.g)setG(d.k,d.g,num0(t.value));else if(d.ad)adSet(t);else if(d.key);else if(d.q&&Z)pickA(t);else if(t.id==='cs'){cSub=t.value;$('#ct').innerHTML=calc()}else if(d.fm)moveF(d.fm,t.value);else if(t.id==='wsel')AC.wk({w:t.value});else if(t.id==='goal'){setv('goal',+t.value);draw(1)}else if(t.id==='qs')AC.q({i:t.value});else if(t.id==='rsel')go(`sub/${arg[0]}/${arg[1]}/${t.value}`);else if(t.id==='snm'){setv('name',t.value.trim());rail()}else if(t.id==='adw'){adW=t.value;draw(1)}});
document.addEventListener('focusin',e=>{if(e.target.dataset&&e.target.dataset.g&&!e.target.readOnly)e.target.select()});
document.addEventListener('keydown',e=>{
 if(KS)return setKey(e);
 if($('#fnd').classList.contains('on')){if(e.key==='Escape')closeAll();else if(e.key==='Enter')AC.fgo({i:fi});else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();fi=(fi+(e.key==='ArrowDown'?1:-1)+fr.length)%(fr.length||1);list()}return}
 if($('#dlg').open)return;const tg=e.target;
 if(DD&&page==='tst'){const o=$$('.ddl button'),i=o.indexOf(document.activeElement);if(e.key==='Escape'){DD='';return draw(1)}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=o[(i+(e.key==='ArrowDown'?1:-1)+o.length)%o.length];if(n)n.focus();return}}
 if(e.key==='Enter'&&tg.id==='drop')return AC.load();
 if(e.key==='Escape'){if(tg.matches('#pan input'))tg.blur();if(['#pan','#side','#pop'].some(s=>$(s).classList.contains('on')))closeAll();else if(live())toast('Идёт тест. Выйти можно кнопкой «'+HOMN+'», ответы сохранятся');else if(isRead())go('sub/'+arg[0]);else if(page&&page!=='home')go('');return}
 if(e.key==='Enter'&&tg.dataset.g){const a=$$('[data-g]:not([readonly])'),n=a[a.indexOf(tg)+1];n?n.focus():tg.blur();return}
 if(e.key==='Enter'&&tg.dataset.key&&inst())return void(tg.blur(),AC.chk({i:tg.dataset.q}));
 if(/^(INPUT|SELECT|TEXTAREA)$/.test(tg.tagName)&&!/^(radio|checkbox)$/.test(tg.type)||e.ctrlKey||e.metaKey||e.altKey)return;
 const hk=!e.repeat&&Object.keys(HK).find(k=>SET[k]&&SET[k]===e.code);if(hk&&!(e.code==='Space'&&/^(BUTTON|A)$/.test(tg.tagName))){e.preventDefault();return HK[hk]()}
 const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
 if(live()){if(Z.all)return;if(d){e.preventDefault();AC.q({i:Z.i+d})}else if(e.key==='Enter'&&!/^(BUTTON|A)$/.test(tg.tagName)){e.preventDefault();Z.i<Z.ids.length-1?AC.q({i:Z.i+1}):AC.fin()}else{const r=$$('.qa input')[e.key-1];if(r&&!r.disabled)r.click()}return}
 if(d&&page==='sch'){e.preventDefault();if(schM()==='shk'&&shkV==='day'){const n=dayI+d;if(n>=0&&n<6)return AC.dayi({v:n});const w=WK[WK.indexOf(week)+d];if(w){AC.wk({w});dayI=d>0?0:5;draw(1)}}else AC.wk({w:WK[WK.indexOf(week)+d]});return}});
/* файлы можно бросить куда угодно: в «Тестах» это вопросы, в остальных местах они ложатся в тумбочку */
['dragover','drop','dragleave'].forEach(n=>document.addEventListener(n,async e=>{const o=page==='fil'?$('.flc'):page==='sub'?$('.tgc')||$('.sheet'):$('#drop');if(n!=='dragleave')e.preventDefault();if(o)o.classList.toggle('on',n==='dragover');const l=n==='drop'?[...e.dataTransfer.files]:[];if(!l.length||page==='adm'||live())return;
 if($('#hwf')&&$('#dlg').open){hwP.push(...l);return hwPl()}if(page==='hw'){hwP=l;return hwDlg(arg[0])}
 if(page==='tst'||page==='own'){if(!/\.(txt|docx?)$/i.test(l[0].name))return toast('Для теста подходят .docx, .doc и .txt');return addOwn(l[0].name,await l[0].arrayBuffer())}const k=intoD(l[0]);if(page!=='fil'&&page!=='sub')await go('fil/'+k);addF(l,k)}));
setInterval(()=>{if(page==='sch'&&!$('#pop').classList.contains('on'))draw(1)},60000);
addEventListener('beforeunload',saveZ);

/* ===== запуск ===== */
const phC=()=>document.body.classList.toggle('ph',innerWidth<=700);phC();let phO=innerWidth<=700;addEventListener('resize',()=>{phC();if(phO!==(phO=innerWidth<=700)&&page&&page!=='run')draw(1)});
(async()=>{
 faces();
 try{await load()}catch(e){console.error(e);$('#cover').classList.add('off');page='map';document.body.classList.add('pg');$('#page').innerHTML=emp('Данные не загрузились','Обнови страницу.');return}
 week=thisWeek();rail();
 if(!window.TB)try{await room()}catch(e){console.error('3D',e);R3=null;mkHud(SEC.map(s=>`<button class="tag" data-go="${s[0]}">${s[1]}</button>`).join('')+'<button class="tag" data-a="find">Поиск</button>')}
 faces();$('#cover').classList.add('off');let to=location.hash.slice(1),pd='',kk='';if(/^kot\/[a-z0-9]{16,40}$/.test(to)){kk=to.slice(4);to='adm/go';try{history.replaceState(null,'',location.pathname+'#adm/go')}catch(e){}}if(to.startsWith('data/')){pd=to.slice(5);to='gra';try{history.replaceState(null,'',location.pathname+'#gra')}catch(e){}}if(to||window.TB)await show(to);else chrome();if(pd)importText('studyplay-grades:'+pd);if(kk)collect('all',kk);
 const nw=(GI.news||[]).filter(n=>n.isNew)[0];const tell=()=>{if(page==='run'||!nw)return;bubble((nw.title&&nw.title!=='Объявление'?nw.title+'. ':'')+nw.text,14000,1);store('seen',(store('seen')||[]).concat('n:'+nw.id))};setTimeout(()=>{if(!page&&!window.TB&&!store('mode'))return modeQ(()=>store('tour')?tell():trGo(tell));if(!page&&!window.TB&&!store('tour'))trGo(tell);else tell()},1500)
})();
