'use strict';
/* Остальные страницы Platonus и три языка меню */
PG.umk=()=>shell(bc('Учебно-методические комплексы дисциплин')+`<div class="card in"><div class="fl2"><label>Учебный год<select><option>2026-2027</option></select></label><label>Академический период<select><option>1</option></select></label></div><table class="tbl s"><thead><tr><th>Дисциплина</th><th>Материалов</th><th>Скачать</th></tr></thead><tbody>${ACT.map(s=>`<tr><td>${esc(s.name)}</td><td>${FILES.filter(f=>f.k===s.k).length+s.topics.length}</td><td><button class="lk" data-go="sub/${s.k}">Открыть материалы</button></td></tr>`).join('')}</tbody></table></div>`);
PG.map=()=>{const s=i=>`<section><h2>${MI[i]}${MN[i][0]}</h2>${lks(i)}</section>`;return shell(bc('Карта сайта')+`<div class="card map in"><div>${s(0)}${s(5)}</div><div>${s(1)}${s(2)}</div><div>${s(3)}${s(4)}<a class="lk" href="${PLAT}" target="_blank" rel="noopener">Настоящий Platonus <i class="bx bx-link-external"></i></a></div></div>`)};
const rngD=(a,b)=>dm(dt(a))+' – '+dm(dt(b));
PG.cal=()=>{const n=iso(new Date()),now=x=>x.from<=n&&x.to>=n;return shell(bc('Академический календарь')+`<div class="card in"><h4 class="h4">2026-2027 учебный год</h4><table class="tbl s"><thead><tr><th>Период</th><th>Даты</th><th>Недель</th></tr></thead><tbody>${SCH.calendar.map(c=>`<tr${now(c)?' class="nw"':''}><td>${esc(c.name)}${now(c)?' <em class="mu">сейчас</em>':''}</td><td class="num">${rngD(c.from,c.to)}</td><td class="num">${wTotal(c)}</td></tr>${(SCH.events||[]).filter(e=>e.from>=c.from&&e.from<=c.to).map(e=>`<tr class="su"><td>${esc(e.name)}</td><td class="num">${rngD(e.from,e.to)}</td><td></td></tr>`).join('')}`).join('')}</tbody></table>${(SCH.holidays||[]).length?`<h4 class="h4" style="margin-top:24px">Праздничные дни</h4><table class="tbl s"><tbody>${SCH.holidays.map(h=>`<tr><td>${esc(h.name)}</td><td class="num">${dm(dt(h.date))}</td></tr>`).join('')}</tbody></table>`:''}</div>`)};
PG.plan=()=>shell(bc('Индивидуальный учебный план')+`<div class="card in tov"><table class="tbl s"><thead><tr><th>Дисциплина</th><th>Преподаватель</th><th>Занятия в неделю</th><th>Контроль</th></tr></thead><tbody>${SUBS.map(s=>{const l=SCH.tpl.filter(x=>x.k===s.k),c={};l.forEach(x=>c[x.kind]=(c[x.kind]||0)+1);return`<tr><td>${esc(s.name)}</td><td>${[...new Set(l.map(x=>x.teacher))].map(esc).join('<br>')}</td><td>${Object.keys(c).map(k=>`${KT[k]||k}: ${c[k]}`).join('<br>')}</td><td>${s.k==='pe'?'Дифзачёт':'Экзамен'}</td></tr>`}).join('')}</tbody></table></div>`);
PG.tran=()=>{const G=gr(),a=gpa();return shell(bc('Транскрипт')+`<div class="card in tov"><p class="mu" style="margin-bottom:14px">Считается по баллам, которые ты вписал в «Журнал оценок».</p><table class="tbl s c"><thead><tr><th>Дисциплина</th><th>Итог, %</th><th>Буквенная</th><th>Цифровой эквивалент</th></tr></thead><tbody>${SUBS.map(s=>{const t=total(G[s.k]),g=t==null?null:letter(Math.round(t));return`<tr><td style="text-align:left">${esc(s.name)}</td><td class="num">${t==null?'':t.toFixed(2)}</td><td>${g?g[1]:''}</td><td class="num">${g?g[2]:''}</td></tr>`}).join('')}${a?`<tr><td style="text-align:left"><b>Средний балл</b></td><td class="num"><b>${a.avg.toFixed(2)}</b></td><td></td><td class="num"><b>GPA ${a.gpa.toFixed(2).replace('.',',')}</b></td></tr>`:''}</tbody></table>${a?'':'<div class="ch" style="margin-top:16px"><button class="btn" data-go="gra">Вписать оценки</button></div>'}</div>`)};
const hwId=h=>norm((h.subject||'')+' '+h.text).slice(0,90);
const hwS=()=>{draw(1);hud();if(R3)R3.redo()};
/* все задания: от группы и свои, ближайшие сверху, сделанные внизу */
const hwL=k=>{const dn=store('hwd')||[];return(GI.homework||[]).map(h=>({...h,g:1})).concat(store('hw')||[]).filter(h=>!k||h.subject===S[k].name).map(h=>({...h,id:hwId(h),ok:dn.includes(hwId(h))})).sort((a,b)=>a.ok-b.ok||((a.due||'9')<(b.due||'9')?-1:1))},hwN=()=>hwL().filter(h=>!h.ok).length;
const hwR=(h,sm)=>{const n=h.due?inDays(dt(h.due)):9;return`<div class="hwr${h.ok?' ok':''}"><button class="hck" data-a="hwd" data-i="${esc(h.id)}" aria-pressed="${h.ok}" aria-label="Сделано" title="Сделано"><i class="bx bx-check"></i></button><div><b>${esc(h.text)}</b><small>${[sm?'':esc(h.subject||'Без предмета'),h.g?'от группы':sm?'':'своё',sm&&h.due?`<span class="${!h.ok&&n<2?'hot':''}">${n<0?'срок прошёл':'сдать '+whenS(dt(h.due))}</span>`:''].filter(Boolean).join(', ')}</small></div>${sm?'':`<span class="${!h.ok&&n<2?'hot':''}">${h.due?(n<0?'срок прошёл':cap(whenS(dt(h.due)))):'без срока'}</span>`}${h.g?'':`<button class="fb" data-a="hwx" data-i="${esc(h.id)}" aria-label="Убрать" title="Убрать"><i class="bx bx-trash"></i></button>`}</div>`};
const hwF=k=>`<form id="hwf" class="hwf${k?' v':''}"><input class="sel" name="t" placeholder="Что сделать, например: лаба 5" aria-label="Задание" required maxlength="200"><select class="sel" name="s" aria-label="Предмет"><option value="">Без предмета</option>${ACT.map(s=>`<option${s.k===k?' selected':''}>${esc(s.name)}</option>`).join('')}</select><label>Сдать до<input class="sel" name="d" type="date"></label><button class="btn">Добавить</button></form>`;
PG.hw=()=>{const l=hwL();return shell(bc('Задания')+`<div class="tsp">${hwF()}<div class="card hwc">${l.map(h=>hwR(h)).join('')||'<p class="fle"><b>Заданий нет</b>Впиши лабу или СРС, и сайт напомнит в комнате, когда сдавать</p>'}</div></div>`)};
PG.aud=()=>{const l=[];const i=WK.indexOf(thisWeek());WK.slice(i,i+2).forEach(w=>{const ls=lessons(w)||[];for(let d=0;d<6;d++)if(!holiday(w,d))merged(ls,d).forEach(m=>{const e=at(w,{...m.l,r:m.to},1);if(e>Date.now())l.push({a:at(w,m.l),m})})});return shell(bc('Учебная аудитория')+`<div class="card in tov"><table class="tbl s"><thead><tr><th>Когда</th><th>Дисциплина</th><th>Аудитория</th><th>Онлайн</th></tr></thead><tbody>${l.slice(0,16).map(x=>`<tr><td>${cap(whenS(x.a))}, ${T[x.m.l.r].start}</td><td>${esc(S[x.m.l.k].name)}<br><span class="mu">${KT[x.m.l.kind]||''}, ${esc(x.m.l.teacher)}</span></td><td>${esc(aud(x.m.l.room))}</td><td>${x.m.url?`<a class="btn i" href="${esc(x.m.url)}" target="_blank" rel="noopener">Войти</a>`:'<span class="mu">ссылки нет</span>'}</td></tr>`).join('')||'<tr><td colspan="4">Ближайшие две недели свободны</td></tr>'}</tbody></table></div>`)};
Object.assign(AC,{hwd(e){const d=store('hwd')||[],i=d.indexOf(e.i);i<0?d.push(e.i):d.splice(i,1);store('hwd',d);hwS()},hwx(e){store('hw',(store('hw')||[]).filter(h=>hwId(h)!==e.i));hwS()},hwn(e){dlg('<h2>Новое задание</h2>'+hwF(e.k),'520px');$('#hwf input').focus()}});

/* ===== KZ / EN: меню и подписи Platonus. Лекции, тесты и имена остаются как есть ===== */
let LG=store('lang')||'ru';
const TR0=`Учебный процесс|Оқу үдерісі|Learning process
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
Все тесты|Барлық тесттер|All tests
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
Учебный год|Оқу жылы|Academic year
Академический период|Академиялық кезең|Academic period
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
Не официальный сайт. Вид как в Platonus|Ресми сайт емес. Көрінісі Platonus сияқты|Unofficial site. Looks like Platonus`;
const TRD={};TR0.split('\n').forEach(l=>{const[a,b,c]=l.split('|');TRD[a]={kz:b,en:c}});
const trs=t=>LG!=='ru'&&TRD[t]?TRD[t][LG]:t;
function trDom(el){if(LG==='ru'||!el)return;const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.nodeValue.trim();if(TRD[t])n.nodeValue=n.nodeValue.replace(t,TRD[t][LG])}}
