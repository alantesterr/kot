'use strict';
/* Остальные страницы Platonus и три языка меню */
PG.umk=()=>shell(bc('Учебно-методические комплексы дисциплин')+`<div class="card in umt"><div class="fl2"><p class="fx1"><span>Учебный год:</span><b>2026-2027</b></p><p class="fx1"><span>Академический период:</span><b>${trT()}</b></p></div><table class="tbl s"><thead><tr><th>Дисциплина</th><th>Материалов</th><th>Скачать</th></tr></thead><tbody>${ACT.map(s=>`<tr><td>${esc(s.name)}</td><td>${FILES.filter(f=>f.k===s.k).length+s.topics.length+fls().f.filter(f=>f.k===s.k&&f.sha).length}</td><td><button class="lk" data-go="sub/${s.k}${s.topics.length?'/top':''}">Открыть материалы</button></td></tr>`).join('')}</tbody></table></div>`);
PG.map=()=>{const b=(x,g=x)=>`<button data-go="${g}">${SX[x][1]}<span>${trs(SX[x][phM()?2:0])}</span></button>`,a=(g,i,t)=>`<button data-go="${g}">${bxI(i)}<span>${t}</span></button>`;
 return shell(bc('Карта сайта')+`<div class="card mpn in"><div class="mpg">${b('home',homP())}${['sch','gra','sub','tst','set'].map(x=>b(x)).join('')}</div>${more('map',`<div class="mpg sm">${['lek','hw','fil','umk','cal','tran','plan','aud','own','kons'].map(x=>b(x)).join('')}${a('adm','wrench','Админ')}<a href="${PLAT}" target="_blank" rel="noopener">${bxI('link-external')}<span>Настоящий Platonus</span></a></div>`)}</div>`)};
const rngD=(a,b)=>dm(dt(a))+' – '+dm(dt(b));
PG.cal=()=>{const n=iso(new Date()),now=x=>x.from<=n&&x.to>=n;return shell(bc('Календарь')+calV()+`<div class="card in"><h4 class="h4">2026-2027 учебный год</h4><table class="tbl s"><thead><tr><th>Период</th><th>Даты</th><th>Недель</th></tr></thead><tbody>${SCH.calendar.map(c=>`<tr${now(c)?' class="nw"':''}><td>${esc(c.name)}${now(c)?' <em class="mu">сейчас</em>':''}</td><td class="num">${rngD(c.from,c.to)}</td><td class="num">${wTotal(c)}</td></tr>${(SCH.events||[]).filter(e=>e.from>=c.from&&e.from<=c.to).map(e=>`<tr class="su"><td>${esc(e.name)}</td><td class="num">${rngD(e.from,e.to)}</td><td></td></tr>`).join('')}`).join('')}</tbody></table>${(SCH.holidays||[]).length?`<h4 class="h4" style="margin-top:24px">Праздничные дни</h4><table class="tbl s"><tbody>${SCH.holidays.map(h=>`<tr><td>${esc(h.name)}</td><td class="num">${dm(dt(h.date))}</td></tr>`).join('')}</tbody></table>`:''}</div>`)};
PG.plan=()=>shell(bc('Индивидуальный учебный план')+`<div class="card in tov"><table class="tbl s"><thead><tr><th>Дисциплина</th><th>Кредиты</th><th>Преподаватель</th><th>Занятия в неделю</th><th>Контроль</th></tr></thead><tbody>${SUBS.map(s=>{const l=SCH.tpl.filter(x=>x.k===s.k),c={};l.forEach(x=>c[x.kind]=(c[x.kind]||0)+1);return`<tr><td>${esc(s.name)}</td><td class="num">${s.cr||''}</td><td>${tchs(s.k).map(esc).join('<br>')}</td><td>${Object.keys(c).map(k=>`${KT[k]||k}: ${c[k]}`).join('<br>')||(s.kd||[]).map(k=>KT[k]||k).join('<br>')}</td><td>${isDZ(s.k)?'Дифзачёт':exOf(s.k)?'Экзамен':'Пока не указан'}</td></tr>`}).join('')}</tbody></table></div>`);
document.addEventListener('change',e=>{if(e.target.id==='hwq')go('hw'+(e.target.value?'/'+e.target.value:''))});
const hwId=h=>norm((h.subject||'')+' '+h.text).slice(0,90);
const hwS=()=>{if(page)draw(1);if(R3){R3.redo();R3.tags()}};
/* все задания: от группы и свои, ближайшие сверху, сделанные внизу */
const hwL=k=>{const dn=store('hwd')||[];return(GI.homework||[]).map(h=>({...h,g:1})).concat(store('hw')||[]).filter(h=>!k||h.subject===S[k].name).map(h=>({...h,id:hwId(h),ok:dn.includes(hwId(h))})).sort((a,b)=>a.ok-b.ok||((a.due||'9')<(b.due||'9')?-1:1))},hwN=()=>hwL().filter(h=>!h.ok).length;
/* вид задания и файлы к нему. Сами файлы лежат в тумбочке, в папке предмета */
const HWK=[['lab','Лабораторная'],['prac','Практическая'],['srs','СРС'],['etc','Другое']],hwKN=v=>v&&v!=='etc'?(HWK.find(x=>x[0]===v)||['',''])[1]:'',kOfN=n=>(ACT.find(s=>s.name===n)||{k:''}).k;
const hwFl=id=>{const x=fls().f;return((store('hwf')||{})[id]||[]).map(i=>x.find(f=>f.i===i)).filter(Boolean)},hwLn=(id,ids)=>{const a=store('hwf')||{};a[id]=[...new Set((a[id]||[]).concat(ids))];store('hwf',a)};
const hwR=(h,sm)=>{const n=h.due?inDays(dt(h.due)):9,fl=hwFl(h.id),s=[hwKN(h.kind),sm?'':esc(h.subject||'Без предмета'),h.g?'от группы':''].filter(Boolean).join(', ');return`<div class="hwr${h.ok?' ok':''}"><button class="hck" data-a="hwd" data-i="${esc(h.id)}" aria-pressed="${h.ok}" aria-label="Сделано" title="Сделано"><i class="bx bx-check"></i></button><div><b>${esc(h.text)}</b>${s?`<small>${s}</small>`:''}${fl.length?`<div class="hwa">${fl.map(f=>`<span><button data-a="fop" data-i="${f.i}"><i class="bx ${fIco({name:f.n})}"></i>${esc(f.n)}</button><button data-a="hwz" data-i="${esc(h.id)}" data-v="${f.i}" aria-label="Открепить ${esc(f.n)}" title="Открепить">×</button></span>`).join('')}</div>`:''}</div>${h.due||!sm?`<span class="hwt${!h.ok&&n<2?' hot':''}">${h.due?(n<0?'срок прошёл':cap(whenS(dt(h.due)))):'без срока'}</span>`:''}${dots('hwm',`data-i="${esc(h.id)}" data-k="${kOfN(h.subject)}"${h.g?' data-g="1"':''}`)}</div>`};
let hwP=[];const hwPl=()=>{const e=$('#hwpl');if(e)e.innerHTML=hwP.map((f,i)=>`<span><button type="button" disabled>${esc(f.name)}</button><button type="button" data-a="hwq" data-i="${i}" aria-label="Убрать ${esc(f.name)}">×</button></span>`).join('')};
function hwDlg(k){closeAll();dlg(`<h2>Новое задание</h2><form id="hwf" class="adf"><label class="w2">Что сделать<input class="sel" name="t" maxlength="200" placeholder="Например: Лабораторная 5"></label><label>Предмет<select class="sel" name="s">${opt([['','Без предмета']].concat(ACT.map(s=>[s.name,s.name])),k&&S[k]?S[k].name:'')}</select></label><label>Вид<select class="sel" name="v">${opt(HWK,'lab')}</select></label><label>Сдать до<input class="sel" name="d" type="date"></label><div class="hwpb"><button type="button" class="btn o" data-a="hwp"><i class="bx bx-paperclip"></i> Прикрепить файлы</button></div><div class="w2 hwa" id="hwpl"></div><div class="ch cn w2" style="margin:0"><button class="btn g">Добавить</button></div></form>`,'560px');hwPl();$('#hwf input').focus()}
async function hwAdd(v){const t=v.t.trim()||(hwP[0]?hwP[0].name.replace(/\.[^.]+$/,''):'');if(!t)return toast('Напиши, что сделать, или прикрепи файл');const h={subject:v.s,text:t,due:v.d,kind:v.v},id=hwId(h),l=store('hw')||[];if(!hwL().some(x=>x.id===id))store('hw',l.concat(h));const p=hwP;hwP=[];if($('#dlg').open)$('#dlg').close();if(p.length)hwLn(id,await addF(p,kOfN(v.s),1));hwS()}
/* задания по срокам: сначала то, что горит, сданное свёрнуто внизу */
let hwO=0;const hwG=(l,k)=>{const G=[['Срок прошёл'],['Сегодня'],['Завтра'],['На этой неделе'],['Позже'],['Без срока'],['Сдано']].map(x=>[x[0],[]]),d=(new Date().getDay()+6)%7;
 l.forEach(h=>{const n=h.due?inDays(dt(h.due)):null;G[h.ok?6:n==null?5:n<0?0:n===0?1:n===1?2:n<=6-d?3:4][1].push(h)});
 return G.map(([t,x],i)=>!x.length?'':i===6?`<details class="hwg"${hwO?' open':''}><summary>${t} <i>${x.length}</i></summary>${x.map(h=>hwR(h,!!k)).join('')}</details>`:`<section class="hwg hs${i}"><h2>${t}</h2>${x.map(h=>{const s=hwR(h,!!k);return i?s:s.replace('срок прошёл</span>',dt(h.due).toLocaleDateString(LG==='kz'?'kk':LG,{day:'numeric',month:'long'})+'</span>')}).join('')}</section>`).join('')};
document.addEventListener('toggle',e=>{if(e.target.matches&&e.target.matches('details.hwg'))hwO=e.target.open?1:0},true);
PG.hw=a=>{const k=ACT.some(s=>s.k===a[0])?a[0]:'',l=hwL(k),lf=k?labF(k):'';return shell(bc('Задания')+`<div class="tsp"><div class="hwh">${ACT.length>5?`<select class="sel" id="hwq" aria-label="Предмет">${opt([['','Все предметы']].concat(ACT.map(s=>[s.k,s.name])),k)}</select>`:`<div class="seg">${[['','Все']].concat(ACT.map(s=>[s.k,s.short])).map(x=>`<button data-go="hw${x[0]?'/'+x[0]:''}" aria-pressed="${x[0]===k}">${esc(x[1])}</button>`).join('')}</div>`}<button class="btn" data-a="hwn" data-k="${k}"><i class="bx bx-plus"></i> Добавить задание</button></div><div class="card hwc">${hwG(l,k)||'<p class="fle"><b>Заданий нет</b>Добавь лабораторную или СРС. Можно приложить файлы и срок сдачи</p>'}</div>${lf?`<div class="card lbs"><h2>Материалы к заданиям</h2>${lf}</div>`:''}</div>`)};
PG.aud=()=>{const l=[];const i=WK.indexOf(thisWeek());WK.slice(i,i+2).forEach(w=>{const ls=lessons(w)||[];for(let d=0;d<6;d++)if(!holiday(w,d))merged(ls,d).forEach(m=>{const e=at(w,{...m.l,r:m.to},1);if(e>Date.now())l.push({a:at(w,m.l),m})})});return shell(bc('Учебная аудитория')+`<div class="card in tov"><table class="tbl s"><thead><tr><th>Когда</th><th>Дисциплина</th><th>Аудитория</th><th>Онлайн</th></tr></thead><tbody>${l.slice(0,16).map(x=>`<tr><td>${cap(whenS(x.a))}, ${tS(x.m.l).start}</td><td>${esc(S[x.m.l.k].name)}<br><span class="mu">${KT[x.m.l.kind]||''}, ${esc(x.m.l.teacher)}</span></td><td>${esc(aud(x.m.l.room))}</td><td>${x.m.url?`<a class="btn i" href="${esc(x.m.url)}" target="_blank" rel="noopener">Войти</a>`:'<span class="mu">ссылки нет</span>'}</td></tr>`).join('')||'<tr><td colspan="4">Ближайшие две недели свободны</td></tr>'}</tbody></table></div>`)};
Object.assign(AC,{hwd(e){const d=store('hwd')||[],i=d.indexOf(e.i);i<0?d.push(e.i):d.splice(i,1);store('hwd',d);hwS()},hwx(e){const h=hwL().find(h=>h.id===e.i),n=hwFl(e.i).length;ask('Удалить задание?',esc(h.text)+(n?'<br>Файлы останутся в разделе «Файлы».':''),'Удалить',()=>{store('hw',(store('hw')||[]).filter(h=>hwId(h)!==e.i));const a=store('hwf')||{};delete a[e.i];store('hwf',a);store('hwd',(store('hwd')||[]).filter(i=>i!==e.i));hwS()})},
 hwm(e,ev,b){const i=esc(e.i);mnu(b,[['paperclip','Прикрепить файл',`data-a="hwa" data-i="${i}" data-k="${e.k}"`]].concat(e.g?[]:[['trash','Удалить',`data-a="hwx" data-i="${i}"`]]))},
 hwn(e){hwP=[];hwDlg(e.k)},hwp(){pickFile('',l=>{hwP.push(...l);hwPl()},1)},hwq(e){hwP.splice(e.i,1);hwPl()},hwa(e){pickFile('',async l=>{hwLn(e.i,await addF(l,e.k,1));hwS();toast('Файл прикреплён, он лежит и в разделе «Файлы»')},1)},hwz(e){const a=store('hwf')||{};a[e.i]=(a[e.i]||[]).filter(i=>i!==e.v);store('hwf',a);hwS();toast('Файл откреплён, но остался в разделе «Файлы»')}});

/* ===== KZ / EN: меню и подписи Platonus. Лекции, тесты и имена остаются как есть ===== */
let LG=store('lang')||'ru';
const TR0=`Добро пожаловать|Қош келдіңіз|Welcome
Добавить событие|Оқиға қосу|Add event
Персональные|Жеке|Personal
Рубежный контроль|Аралық бақылау|Midterm control
Академические|Академиялық|Academic
Месяц|Ай|Month
Добавить быструю ссылку|Жылдам сілтеме қосу|Add a quick link
Объявления|Хабарландырулар|Announcements
Новых уведомлений нет|Жаңа хабарлама жоқ|No new notifications
Объявлений нет|Хабарландыру жоқ|No announcements
Какие тесты открыть?|Қандай тесттерді ашу керек?|Which tests to open?
Свои|Өз тесттерім|My own
Из файла Word или текста|Word файлынан немесе мәтіннен|From a Word file or text
Не закончены|Аяқталмаған|Not finished
Выберите дисциплину|Пәнді таңдаңыз|Choose a subject
Назначенные на сегодня тестирования:|Бүгінге тағайындалған тестілеулер:|Tests assigned for today:
Наименование|Атауы|Name
Начало тестирования|Тестілеудің басталуы|Start
Завершение тестирования|Тестілеудің аяқталуы|End
Перейти к тестированию|Тестілеуге өту|Go to the test
Продолжить тестирование|Тестілеуді жалғастыру|Continue the test
Вид|Көрініс|Look
Цветная таблица|Түрлі түсті кесте|Colour table
День и неделя|Күн және апта|Day and week
Таблица|Кесте|Table
Размер сайта|Сайт өлшемі|Site size
Размер расписания|Кесте өлшемі|Schedule size
Мелкий|Ұсақ|Small
Обычный|Қалыпты|Normal
Больше|Үлкенірек|Larger
Крупный|Ірі|Big
Огромный|Өте ірі|Huge
Мини|Мини|Mini
Цвет кнопок|Батырма түсі|Button colour
Язык меню|Мәзір тілі|Menu language
Обычный сайт|Қарапайым сайт|Plain site
Ввести оценки|Бағаларды енгізу|Enter grades
Взять из Platonus|Platonus-тан алу|Get from Platonus
Цель|Мақсат|Goal
Текущие оценки|Ағымдағы бағалар|Current grades
Итог|Қорытынды|Total
Очистить|Тазалау|Clear
Закрыть|Жабу|Close
Файлы и заметки|Файлдар мен жазбалар|Files and notes
Главная|Басты бет|Home
Панель внизу|Төменгі панель|Bottom bar
Панель слева|Сол жақ панель|Left panel
Блоки главной|Басты бет блоктары|Home blocks
Функции|Функциялар|Features
Меню|Мәзір|Menu
Карточки|Карточкалар|Flashcards
Слабые темы|Әлсіз тақырыптар|Weak topics
Цель на день|Күндік мақсат|Daily goal
Таймер учёбы|Оқу таймері|Study timer
Повторить сегодня|Бүгін қайталау|Review today
Календарь|Күнтізбе|Calendar
Заметка|Ескертпе|Note
Сегодня|Бүгін|Today
Светлая|Жарық|Light
Тёмная|Қараңғы|Dark
Тема сайта|Сайт тақырыбы|Site theme
Как в системе|Жүйедегідей|As in system
На весь экран|Толық экран|Full screen
Все разделы|Барлық бөлімдер|All sections
Кот|Мысық|Cat
Админ|Админ|Admin
Консультация|Консультация|Consultation
Ещё настройки|Қосымша баптаулар|More settings
Вид сайта|Сайт көрінісі|Site look
Свои тесты|Өз тесттерім|My own tests
Готовые тесты|Дайын тесттер|Ready-made tests
Имя|Аты|Name
Забрать|Алу|Get
Сбросить|Қайтару|Reset
Стереть|Өшіру|Erase
Стереть всё|Бәрін өшіру|Erase everything
Сбросить настройки|Баптауларды қайтару|Reset settings
Как считать?|Қалай есептеу?|How to count?
ПН|ДС|MO
ВТ|СС|TU
СР|СР|WE
ЧТ|БС|TH
ПТ|ЖМ|FR
СБ|СН|SA
ВС|ЖС|SU
Учебный процесс|Оқу үдерісі|Learning process
Учебные материалы|Оқу материалдары|Learning materials
Личные данные|Жеке деректер|Personal data
Академический календарь|Академиялық күнтізбе|Academic calendar
Индивидуальный учебный план|Жеке оқу жоспары|Individual study plan
Учебная аудитория|Оқу аудиториясы|Classroom
Расписание|Сабақ кестесі|Schedule
Журнал оценок|Бағалар журналы|Grade book
Журнал обучающегося|Білім алушының журналы|Student grade book
Задания|Тапсырмалар|Assignments
Тестирование|Тестілеу|Testing
Транскрипт|Транскрипт|Transcript
Транскрипт и GPA|Транскрипт және GPA|Transcript and GPA
GPA и перевод|GPA және курстан курсқа көшу|GPA and next year
УМКД|ПОӘК|Course materials
Учебно-методические комплексы дисциплин|Пәндердің оқу-әдістемелік кешендері|Course materials
Библиотека|Кітапхана|Library
Карта сайта|Сайт картасы|Site map
ГЛАВНАЯ|БАСТЫ БЕТ|HOME
Уведомления|Хабарламалар|Notifications
Комната|Бөлме|Room
Предметы|Пәндер|Subjects
Тесты|Тесттер|Tests
Оценки|Бағалар|Grades
Настройки|Баптаулар|Settings
Файлы|Файлдар|Files
Группа|Топ|Group
Выбрать тест|Тест таңдау|Choose a test
Выбрать из доступных|Қолжетімділерден таңдау|Choose from available
Загрузить своё|Өзіңдікін жүктеу|Upload your own
Начать тестирование|Тестілеуді бастау|Start the test
Продолжить|Жалғастыру|Continue
Начать заново|Қайта бастау|Start over
Тест|Тест|Test
Выбрать файл|Файл таңдау|Choose a file
Добавить задание|Тапсырма қосу|Add an assignment
Мои задания|Менің тапсырмаларым|My assignments
Загрузить свой тест|Өз тестін жүктеу|Upload your own test
Мои данные|Менің деректерім|My data
Готовые|Дайын тесттер|Ready-made
Загрузить свои|Өз тестін жүктеу|Upload your own
Название тестирования|Тестілеу атауы|Test name
Вопросов|Сұрақ саны|Questions
Лучший балл|Ең жоғары балл|Best score
Пройти тестирование|Тестілеуден өту|Take the test
Верный ответ|Дұрыс жауап|Correct answer
Вид теста|Тест көрінісі|Test view
Все|Барлығы|All
В конце|Соңында|At the end
Сразу|Бірден|Instantly
Завершить|Аяқтау|Finish
Завершить тестирование?|Тестілеуді аяқтау керек пе?|Finish the test?
Показать все вопросы|Барлық сұрақтарды көрсету|Show all questions
По одному вопросу|Бір сұрақтан|One at a time
Тестирование завершено|Тестілеу аяқталды|Test completed
Итоговые оценки|Қорытынды бағалар|Final grades
Результаты тестирования|Тестілеу нәтижелері|Test results
Балл|Балл|Score
Буквенная оценка|Әріптік баға|Letter grade
Буквенная|Әріптік|Letter
Цифровой эквивалент|Сандық баламасы|Grade points
Всего вопросов|Барлық сұрақтар|Total questions
Из них правильно|Оның ішінде дұрысы|Correct
Оценка за тестирование|Тестілеу бағасы|Test grade
Ещё раз|Қайтадан|Again
К списку тестов|Тесттер тізіміне|To the test list
Год:|Жыл:|Year:
Академический период:|Академиялық кезең:|Academic period:
Учебный год:|Оқу жылы:|Academic year:
Дисциплина|Пән|Course
Преподаватель|Оқытушы|Teacher
Аудитория|Аудитория|Room
Материалов|Материалдар|Materials
Скачать|Жүктеу|Download
Открыть материалы|Материалдарды ашу|Open materials
Ср.тек.|Ағ.орт.|Avg.
РК 1|АБ 1|MT 1
РК 2|АБ 2|MT 2
Рейтинг|Рейтинг|Rating
Экз.|Емт.|Exam
Экзамен|Емтихан|Exam
Период|Кезең|Period
Даты|Күндері|Dates
Недель|Апта|Weeks
Праздничные дни|Мереке күндері|Public holidays
Неделя|Апта|Week
День|Күн|Day
Экзамены|Емтихандар|Exams
Как в Timetable|Timetable сияқты|As in Timetable
Сегодня|Бүгін|Today
Предметы и расписание группы|Топ пәндері мен кестесі|Group subjects and schedule
Вид тестов|Тест көрінісі|Test view
Клавиши|Пернелер|Keys
Настоящий Platonus|Нағыз Platonus|Original Platonus
Понедельник|Дүйсенбі|Monday
Вторник|Сейсенбі|Tuesday
Среда|Сәрсенбі|Wednesday
Четверг|Бейсенбі|Thursday
Пятница|Жұма|Friday
Суббота|Сенбі|Saturday
Отмена|Бас тарту|Cancel
Активировать совёнка|Үкіні қосу|Turn on the owl
Совёнок|Үкі|Owl
Загуглить вопрос|Сұрақты Google-ден іздеу|Google this question
Почитать в лекции|Дәрістен оқу|Read the lecture
Лекция к вопросу|Дәріс, сұрақ|Lecture for question
Лекция с пояснениями|Түсіндірмесі бар дәріс|Explained lecture
Лекции с пояснениями|Түсіндірмесі бар дәрістер|Explained lectures
С пояснениями|Түсіндірмемен|Explained
с рисунками и примерами|суреттер мен мысалдар|with pictures and examples
В новой вкладке|Жаңа бетте|In a new tab
Вся лекция|Толық дәріс|Full lecture
Только нужное место|Тек керекті жері|Only this part
К вопросу|Сұраққа қайту|Back to question
Подробнее|Толығырақ|More details
Когда отвечать|Қашан жауап беру|When to answer
Совёнок рад|Үкі қуанды|The owl is happy
Совёнок грустит|Үкі мұңайды|The owl is sad
3D-комната|3D бөлме|3D room
С комнатой|Бөлмемен|With the room
Без 3D|3D-сіз|Without 3D
Загрузить свой тест|Өз тестіңді жүктеу|Upload your test
Мои тесты|Менің тестілерім|My tests
Доступные тесты|Қолжетімді тестілер|Available tests
Ещё|Тағы|More
Пары|Сабақ|Classes
Оценки|Бағалар|Grades
Все темы|Барлық тақырып|All topics
Как открывать сайт?|Сайтты қалай ашу керек?|How should the site open?
Сейчас сайт открыт без неё|Сайт қазір онсыз ашық|The site is open without it now
Без неё сайт сразу открывает разделы и легче для ноутбука|Онсыз сайт бөлімдерді бірден ашады және ноутбукке жеңіл|Without it the site opens the sections at once and is lighter for a laptop
Открыть с комнатой|Бөлмемен ашу|Open with the room
Открыть без 3D|3D-сіз ашу|Open without 3D
Нажми на компьютер|Компьютерді бас|Click the computer
Здесь все тесты|Барлық тест осында|All the tests are here
Выбери предмет и тест|Пән мен тестті таңда|Pick a subject and a test
Потом нажми «Начать тестирование»|Содан кейін «Тестілеуді бастау» түймесін бас|Then press «Start the test»
Можно открыть на весь экран|Толық экранда ашуға болады|You can go full screen
Кому как удобнее, это не обязательно|Өзіңе ыңғайлысын таңда, міндетті емес|Only if you like it, it is optional
Дальше|Әрі қарай|Next
Понятно|Түсінікті|Got it
Пропустить|Өткізіп жіберу|Skip
Обучение|Оқыту|Tour
Предметы и задания|Пәндер мен тапсырмалар|Subjects and tasks
К столу|Үстелге|To the desk
Студент|Студент|Student
Таймер|Таймер|Timer
Для вида: минута на вопрос, но не больше 40 минут. Когда время выйдет, тест не закроется|Көрініс үшін: әр сұраққа бір минут, бірақ 40 минуттан аспайды. Уақыт біткенде тест жабылмайды|For show: a minute per question, 40 minutes at most. The test stays open when time runs out
Под каждым ответом будет короткий тест по этому вопросу|Әр жауаптың астында осы сұрақ бойынша қысқа тест болады|A short test on the question appears under each answer
Устные вопросы|Ауызша сұрақтар|Oral questions
Проверь себя|Өзіңді тексер|Check yourself
Пройти ещё раз|Қайта өту|Try again
До завершения осталось|Аяқталуына қалды|Time left
До завершения осталось:|Аяқталуына қалды:|Time left:
Открыть Platonus|Platonus-ты ашу|Open Platonus
Переложить|Ауыстыру|Move
Переложить в папку|Қалтаға ауыстыру|Move to folder
Подписать|Атын өзгерту|Rename
Удалить|Жою|Delete
Файл|Файл|File
Задание|Тапсырма|Task
Прикрепить файл|Файл тіркеу|Attach file
Событие|Оқиға|Event
Лабораторная|Зертханалық жұмыс|Lab
Скачать вопросы темы|Тақырып сұрақтарын жүктеу|Download topic questions
Нажми на кружок и впиши балл|Шеңберді басып, балды жаз|Tap a ring and type the score
Нажми на клетку и впиши балл. Оценки остаются только на этом устройстве.|Ұяшықты басып, балды жаз. Бағалар тек осы құрылғыда қалады.|Click a cell and type the score. Grades stay on this device only.
Не официальный сайт. Вид как в Platonus|Ресми сайт емес. Көрінісі Platonus сияқты|Unofficial site. Looks like Platonus`;
const TRD={};TR0.split('\n').forEach(l=>{const[a,b,c]=l.split('|');TRD[a]={kz:b,en:c}});
const trs=t=>LG!=='ru'&&TRD[t]?TRD[t][LG]:t;
function trDom(el){if(LG==='ru'||!el)return;const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.nodeValue.trim();if(TRD[t])n.nodeValue=n.nodeValue.replace(t,TRD[t][LG])}}
