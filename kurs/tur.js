'use strict';
(async () => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], esc = s => ('' + s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const slow = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = t => new Promise(r => setTimeout(r, t)), mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const TT = ['Целые числа в памяти', 'Дробные числа, IEEE 754', 'Логические элементы', 'ДНФ, КНФ, карта Карно', 'Сумматоры, дешифраторы, мультиплексоры', 'Триггеры', 'Счётчики', 'Процессор и цикл команды', 'Иерархия памяти, регистры', 'Кэш, ПЗУ, BIOS', 'Оперативная память', 'Режимы процессора, сегменты', 'Адреса и код Хэмминга', 'Шины', 'Прерывания'];
/* тема грузится целиком: вопросы, рассказ, картинки и то, что дописано сверху */
/* интернет моргнул: пробуем ещё три раза */
const get = (f, k = 3) => fetch(f + (window.SAIT ? '?v=' + SAIT : ''), { signal: AbortSignal.timeout(20000) }).then(r => r.ok ? r.text() : r.status === 404 ? '' : Promise.reject(r.status)).catch(e => k ? wait(900).then(() => get(f, k - 1)) : Promise.reject(e)), MODS = {};
let RKP = null;
const mod = t => MODS[t] ??= Promise.all([get(`data${t}.js`), get(`stops${t}.js`), t > 3 ? get(`deep${t}.js`) : '']).then(([d, s, x]) => { const m = new Function(`${d}\n${s}\n${x}\nreturn { TESTS, UMK, LEC, STOPS, VIS, D: typeof DEEP === 'undefined' ? null : DEEP };`)(); return zMake(m, m.D, t); }).then(async m => {
  /* вопросы как на РК2 (rk2.js) встают в конец тестов темы: номера старых вопросов и ответы на них не меняются */
  const R = (await (RKP ??= get('rk2.js').then(s => s ? new Function(s + '\nreturn RK2')() : {})))[t] || []; m.RK = [];
  R.forEach(x => { m.TESTS.push(x); const q = m.TESTS.length; m.RK.push(q); m.VIS[q] = () => calc(x.r, x.s, { m: 27 }); }); return m;
});
const I = { l: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', r: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>', pl: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>', pa: '<svg viewBox="0 0 24 24"><path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/></svg>', big: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>', sm: '<svg viewBox="0 0 24 24"><path d="M20 10h-6V4M4 14h6v6M14 10l6-6M10 14l-6 6"/></svg>' };
const CAT = `<svg viewBox="775 722 175 152" aria-hidden="true">${art.cat()}</svg>`;

/* ===== что пройдено: тот же ключ, что раньше, старые ответы остаются ===== */
const KEY = t => 'dom-tur-' + t, SET = { mute: 0, voice: 0, self: 1 };
try { Object.assign(SET, JSON.parse(localStorage.getItem('dom-tur-set') || '{}')); } catch (e) {}
/* живой голос появился 25.12: первый раз включаем его сами, дальше как выберет человек */
if (!SET.vo) { SET.vo = 'xenia'; SET.voice = SET.vset = 1; } SET.fx = ZVUK.fix(SET.fx);
function load(t, m) {
  let s = {}; try { s = JSON.parse(localStorage.getItem(KEY(t)) || '{}') || {}; } catch (e) {}
  const S = { i: 0, done: [], first: {}, or: {}, a: {}, fix: {}, um: {}, seen: {}, ...s };
  if (!S.v2) { Object.entries(S.first).forEach(([q, v]) => { if (v) S.a[q] = 0; }); S.done.forEach(i => { S.seen[i] = 1; const z = m.STOPS.find(z => z.id === i); if (z) z.u.forEach(u => S.um[u] = 1); }); Object.entries(S.or).forEach(([u, v]) => { if (v) S.um[u] = 1; }); if (S.fin) S.pos = 'end'; else if (S.cur || S.done.length) S.pos = 'L' + Math.min(S.cur ?? S.i, m.STOPS.length - 3); S.v2 = 1; }
  return S;
}
const save = () => { try { localStorage.setItem(KEY(T), JSON.stringify(S)); } catch (e) {} }, saveSet = () => { try { localStorage.setItem('dom-tur-set', JSON.stringify(SET)); } catch (e) {} };
/* ответы, которые дали в концепте (kurs2), один раз переходят сюда */
try { for (let t = 1; t <= 15; t++) { const k = 'kurs2-' + t, n = localStorage.getItem(k); if (!n) continue; const b = JSON.parse(n), a = JSON.parse(localStorage.getItem(KEY(t)) || '{}'), o = { ...b, ...a }; ['a', 'um', 'first', 'fix', 'seen'].forEach(x => o[x] = { ...b[x], ...a[x] }); localStorage.setItem(KEY(t), JSON.stringify(o)); localStorage.removeItem(k); } ['kurs2-pg', 'kurs2-set', 'kurs2-run'].forEach(k => localStorage.removeItem(k)); } catch (e) {}

/* ===== звук и голос ===== */
let AC;
function tone(f, t = .3, v = .08, type = 'triangle', at = 0) { if (SET.mute || !AC) return; const o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .01); g.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(g).connect(AC.destination); o.start(n); o.stop(n + t + .05); }
function snd(k) { if (!AC) try { AC = new (window.AudioContext || webkitAudioContext)(); } catch (e) { return; } ({ tick: () => tone(760, .06, .04), ok: () => [523, 659, 784].forEach((f, i) => tone(f, .5, .07, 'triangle', i * .08)), bad: () => [233, 196].forEach((f, i) => tone(f, .3, .07, 'sine', i * .12)), win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .9, .07, 'triangle', i * .1)) })[k](); }
window.snd = snd;
/* ===== тема: ряд шагов ===== */
let T = Math.min(15, Math.max(1, +new URLSearchParams(location.search).get('t') || 1)), M, S, Z, L, at = 0, ONLY = null, FILM = 0;
function build() {
  let n = 0; const s = (o, v) => ({ ...o, s: v });
  Z = M.STOPS.map((z, i) => [s({ k: 'look', z: i, id: 'L' + z.id }, S.seen[z.id] ? 1 : undefined), ...z.u.map(u => s({ k: 'um', z: i, u, n: u, id: 'U' + u, op: S.um[u] }, S.um[u] ? 1 : undefined)), ...z.q.map(q => s({ k: 'test', z: i, q, n: ++n, id: 'T' + q, j: S.a[q] }, S.a[q] === undefined ? undefined : S.a[q] ? 0 : 1)), ...z.q.filter(q => S.a[q] > 0).map(q => s({ k: 'test', z: i, q, re: 1, id: 'R' + q, j: S.fix[q] ? 0 : undefined }, S.fix[q] ? 1 : undefined))]);
  Z.forEach(z => z.filter(o => o.re).forEach(o => o.n = z.find(x => x.id === 'T' + o.q).n)); Z.push([{ k: 'end', z: Z.length - 1, id: 'end' }]); L = Z.flat();
}
const tests = () => L.filter(o => o.k === 'test' && !o.re), okT = s => Object.keys(s.a).filter(q => !s.a[q] || s.fix[q]).length, okU = s => Object.values(s.um).filter(Boolean).length;
const step = d => { if (ONLY) { const i = ONLY.indexOf(L[at].id) + d; return i < 0 ? -1 : i < ONLY.length ? L.findIndex(o => o.id === ONLY[i]) : L.length - 1; } return at + d; };
const nameOf = o => !o ? '' : { look: L[at].k === 'look' ? 'Следующая часть' : 'Дальше: видео', um: L[at].k === 'um' ? 'Следующий вопрос' : 'Открыть УМКД', test: o.re ? 'Вопрос ещё раз' : L[at].k === 'test' ? 'Следующий вопрос' : 'К тестам', end: FILM ? 'К вопросам УМКД' : 'Вернуться к теме' }[o.k];
function go(i) { if (i < 0 || i >= L.length) return; const d = i < at ? -1 : 1; at = i; snd('tick'); show(d); }
const next = () => { const i = step(1); L[i].k === 'end' ? (FILM ? home() : page({ t: T, k: 'top' })) : go(i); }, back = () => { const i = step(-1); i < 0 ? (FILM ? page({ t: T, k: 'top' }) : home()) : go(i); };
/* отметить шаг: сохранить, обновить кнопки сверху */
function mark(o) {
  if (o.k === 'look') S.seen[M.STOPS[o.z].id] = 1; if (o.k === 'um') { S.um[o.u] = 1; o.op = 1; } if (o.k !== 'test') o.s = 1;
  const d = M.STOPS[o.z].id; if (typeof d === 'number' && !S.done.includes(d) && Z[o.z].every(x => x.s !== undefined)) S.done.push(d); save(); head();
}

/* ===== верх: тема и две кнопки, где видно, сколько пройдено ===== */
function head() {
  const n = M.TESTS.length, a = okT(S), b = okU(S), pg = (id, nm, sh, x, y) => { const e = $(id); e.innerHTML = `<span><i>${nm}</i><s>${sh}</s></span><b>${x} из ${y}</b><u style="width:${100 * x / y}%"></u>`; e.setAttribute('aria-label', `Открыть: ${nm.toLowerCase()}, пройдено ${x} из ${y}`); };
  pg('#bu', 'Вся УМКД', 'УМКД', b, M.UMK.length); pg('#bt', 'Все тесты', 'Тесты', a, n); $('#ttl').innerHTML = `<b>Тема ${T}</b> ${TT[T - 1]}`;
}
function wall(i) { const w = $('#way'), k = T + '.' + i; if (w.dataset.k === k) return; w.dataset.k = k; const o = $$('.pn', w); w.insertAdjacentHTML('beforeend', panel(i, T, 1)); if (o.length) { const p = w.lastElementChild; p.style.opacity = 0; void p.getBoundingClientRect(); p.style.opacity = 1; setTimeout(() => o.forEach(e => e.remove()), 650); } }

/* ===== голос: записи нейроголоса, их отдаёт наш сервер (koncept/klod/golos.py), по одной фразе ===== */
const { VOI } = ZVUK;
const AU = new Audio(), CL = new Map(); ['click', 'keydown'].forEach(e => addEventListener(e, () => ZVUK.first(AU), { capture: true, once: true }));
let talkEnd = Promise.resolve(1), SK = 0, LK = 0, WANT = 0, VOK = 0;
const getS = t => {
  const k = SET.vo + '|' + SET.fx.p + '|' + t; if (!CL.has(k)) {
    CL.set(k, ZVUK.get(SET.vo, SET.fx.p, t).then(b => URL.createObjectURL(b)).catch(() => { CL.delete(k); return ''; }));
    if (CL.size > 90) { const [o, p] = CL.entries().next().value; CL.delete(o); p.then(u => u && URL.revokeObjectURL(u)); }
  }
  return CL.get(k);
};
/* пауза: запись встаёт на месте, «играть» продолжает её с того же слова */
const hush = () => { WANT = 0; AU.pause(); };
const wake = () => { if (!SET.voice || WANT) return; WANT = 1; if (LK === SK && AU.src && !AU.ended) AU.play().catch(() => {}); };
function speak(t) {
  hush(); if (!SET.voice || !VOK || !t) { SK++; talkEnd = Promise.resolve(0); return; } const k = ++SK; WANT = 1; const ld = v => $('.vb [data-v=o]')?.classList.toggle('ld', v), w = setTimeout(() => k === SK && ld(true), 350);
  /* не успела за 7 секунд: читаем эту фразу молча, курс не стоит */
  let late = 0; talkEnd = new Promise(r => { setTimeout(() => { if (k === SK && LK !== k) { late = 1; ld(false); r(0); } }, 7000); getS(t).then(async u => {
    if (u) await ZVUK.on(AU, SET.fx); clearTimeout(w); if (k !== SK || late) return r(0); ld(false); if (!u) return r(0);
    AU.src = u; AU.playbackRate = SET.sp || 1; AU.muted = !!SET.mute; LK = k; AU.onended = () => k === SK && r(1); AU.onerror = () => r(0);
    if (WANT) AU.play().catch(e => e.name === 'AbortError' || r(0));
  }); });
}
/* следующие фразы готовим заранее, чтобы кот не молчал между ними */
const ahead = j => { if (SET.voice && VOK) for (const p of V.P.slice(j + 1, j + 4)) { if (p.t) getS(p.t); if (p.x) getS(p.x.ok); } };
/* студия: там настраивают звук, пробуют свой текст и правят ударения; вернёшься сюда же */
const studio = t => { try { sessionStorage.setItem('studio', JSON.stringify({ t: t || '', n: PG ? CUR.t : T })); } catch (e) {} location.href = 'studio.html'; };
/* выбор голоса прямо на доске: нажал и сразу слышишь эту же фразу */
function voices() {
  const old = $('.vom'); if (old) return old.remove(); const was = V.on || V.was; stop(); bar();
  const m = el('<div class="pm vom"><b>Чей голос?</b><div class="vg"></div><div class="vf"><button data-st>Студия голоса</button><button data-ok>Готово</button></div></div>'); $('.brd').append(m); m.onclick = e => e.stopPropagation(); $('[data-st]', m).onclick = () => studio(V.P[V.j]?.t); if (!VOK.studia) $('[data-st]', m).remove();
  const draw = () => { $('.vg', m).innerHTML = VOI.filter(v => VOK.golosa.includes(v[0])).map(([k, n, d]) => `<button data-vo="${k}" aria-pressed="${!!SET.voice && SET.vo === k}">${n}<small>${d}</small></button>`).join('') + `<button data-vo="" aria-pressed="${!SET.voice}">Без голоса<small>читаю сам</small></button>`; $$('[data-vo]', m).forEach(b => b.onclick = () => { SET.voice = b.dataset.vo ? 1 : 0; if (b.dataset.vo) SET.vo = b.dataset.vo; SET.vset = 1; saveSet(); draw(); bar(); SET.voice ? speak(V.done?.has(V.P[V.j]?.i) && V.P[V.j].x ? V.P[V.j].x.ok : V.P[V.j]?.t || 'Привет! Я кот, буду рассказывать вслух.') : hush(); }); };
  draw(); $('[data-ok]', m).onclick = () => { m.remove(); if (was && !V.lock) run(); };
}

/* ===== видео: доска и одна фраза под ней ===== */
const board = Board($('.brd')), V = { S: [], P: [], j: 0, i: -1, on: 0, tm: 0, go: 0, run: 0, lock: 0 };
/* речь режем на короткие фразы: на экране всегда только та, что звучит сейчас */
const cut = c => { const r = []; (c || '').split(/(?<=[.!?…])\s+(?=[«А-ЯЁA-Z0-9¬−])/).forEach(x => { const p = r[r.length - 1]; if (p && (p.length < 26 || x.length < 22) && p.length + x.length < 84) r[r.length - 1] = p + ' ' + x; else r.push(x); }); return r; };
const parts = (Q, m) => [...Q.flatMap((x, i) => { const c = cut(x.s.c); return [...c.map((t, k) => ({ i, t, f: !k })), ...(x.ask ? [{ i, t: x.ask, x }] : [])]; }), ...(m || []).map((t, k) => ({ i: Q.length - 1, t, mm: k + 1 }))];
const plain = Q => Q.flatMap((x, i) => [...cut(x.s.c), ...(x.ask ? [x.ask, x.ok] : [])].map((t, k) => ({ i, t, f: !k })));
const vis = S => S.flatMap((s, i) => cut(s.c).map((t, k) => ({ i, t, f: !k })));
const cap = (t, q, top) => { $('.sub').innerHTML = `${CAT}<p class="${top === 1 ? 'aq' : ''}">${top && top !== 1 ? `<i>${esc(top)}</i>` : ''}${t ? esc(t) : ''}</p>`; if (!q) speak(t); };
/* подсветить на доске то, о чём сейчас речь */
const toks = s => [...('' + s).toLowerCase().replace(/ё/g, 'е').replace(/[­-](?=\s)/g, '').matchAll(/[а-я]+|[a-z0-9⁰¹²³⁴-⁹]+/g)].map(m => m[0]).filter(w => /[а-я]/.test(w) ? w.length > 3 : w.length > 1).map(w => /[а-я]/.test(w) ? w.slice(0, 5) : w);
const DULL = new Set(['когда', 'котор', 'этого', 'этому', 'каждо', 'кажды', 'тольк', 'потом', 'поэто', 'такой', 'такая', 'может', 'можно', 'нужно', 'будет', 'всего', 'вмест', 'тогда', 'здесь', 'после', 'перед', 'чтобы', 'тоже', 'есть', 'было', 'если', 'один', 'одна', 'одно', 'темы', 'тема', 'теме', 'друго', 'сразу']);
function point(t) {
  const g = [...board.svg.children]; g.forEach(e => e.classList.remove('say')); const W = new Set(toks(t).filter(w => !DULL.has(w))); if (!W.size) return;
  const hit = g.filter(e => e._k !== 'hd' && +e.style.opacity !== 0 && e.textContent.length < 60 && toks(e.textContent).some(w => W.has(w))); if (hit.length < 7) hit.forEach(e => e.classList.add('say'));
}
/* «Запомни»: строчки ложатся на доску по одной */
function card(p) {
  let c = $('.mmc'); if (!p || !p.mm) return c && c.remove(); const A = V.P.filter(x => x.mm); if (!c) $('.brd').append(c = el('<div class="mmc"><b>Запомни</b><ul></ul></div>'));
  $('ul', c).innerHTML = A.slice(0, p.mm).map((x, i) => `<li class="${i === p.mm - 1 ? 'on' : ''}">${esc(x.t)}</li>`).join('');
}
function piece(j, fast) {
  const p = V.P[j]; if (!p) return; V.j = j; if (p.i !== V.i) { board.show(V.S[p.i], fast); V.i = p.i; }
  card(p); V.lock = 0; const d = p.x && V.done?.has(p.i); d ? cap(p.x.ok, 0, p.t) : cap(p.t, 0, p.x ? 1 : 0); if (!p.mm) point(p.x && !d ? '' : d ? p.x.ok : p.t); if (V.each) V.each(p, j); bar(); ahead(j);
}
/* сколько держать фразу: по длине текста, с голосом ждём голос */
function tick() {
  clearTimeout(V.tm); const k = ++V.run; if (!V.on) return; const p = V.P[V.j], s = V.S[p.i], c = s.c || '', mv = p.f ? 900 + Math.max(0, (s.ms || 0) - Math.min(5200, Math.max(2000, 1100 + c.length * 36))) : 0;
  const rd = Math.max(1500, 700 + (V.long || p.t).length * 58);
  V.tm = setTimeout(async () => {
    if (SET.voice) await wait(await talkEnd ? SET.fx.pau : rd); if (!V.on || V.run !== k) return;
    if (V.lock) { V.on = 0; V.was = 1; return bar(); } if (V.j >= V.P.length - 1) { V.on = 0; bar(); return V.fin && V.fin(); }
    piece(V.j + 1); tick();
  }, Math.max(mv, SET.voice ? 250 : rd) / (SET.sp || 1));
}
function stop() { V.on = V.was = 0; V.run++; clearTimeout(V.tm); clearTimeout(V.go); $('.vb .cnt5')?.classList.remove('cnt5'); hush(); }
const run = () => { V.on = 1; wake(); bar(); tick(); };
function play(o) { stop(); Object.assign(V, { each: null, fin: null, hint: null, done: null, lock: 0, long: '', i: -1, j: 0, ...o }); board.clear(); card(); $('.qz').innerHTML = ''; $('#stg').classList.remove('qs'); ctl(); piece(o.from || 0); if (o.auto !== false && !slow) run(); }
/* кнопки под доской */
const VO = '<svg viewBox="0 0 24 24"><path d="M12 4a3 3 0 0 1 3 3v4a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4"/></svg>';
function ctl() {
  const m = V.mode === 'look'; $('.vb').innerHTML = `<button data-v="p" aria-label="Фраза назад" title="Фраза назад">${I.l}</button><button class="pl" data-v="t"></button>${m ? '' : `<button data-v="f" aria-label="Следующая фраза" title="Следующая фраза">${I.r}</button>`}<input type="range" min="0" max="${Math.max(1, V.P.length - 1)}" value="0" aria-label="Место в рассказе" ${V.P.length > 1 ? '' : 'disabled'}><button data-v="s" title="Скорость" aria-label="Скорость"></button>${VOK ? `<button data-v="o" title="Голос кота" aria-label="Голос кота">${VO}</button>` : ''}<button data-v="b" title="Крупнее" aria-label="Крупнее"></button>${m ? '<button class="nx" data-v="f"></button>' : ''}`;
  $('.vb input').oninput = e => { stop(); piece(+e.target.value); }; bar();
}
function bar() {
  const q = v => $(`.vb [data-v=${v}]`), r = $('.vb input'), n = V.P.length, end = V.j >= n - 1, m = V.mode === 'look'; if (!r) return;
  q('p').disabled = !V.j && !m; const t = q('t'); t.innerHTML = V.on ? I.pa : I.pl; t.setAttribute('aria-label', V.on ? 'Пауза' : 'Смотреть'); t.title = V.on ? 'Пауза' : 'Смотреть'; t.disabled = n < 2 && !V.hint || V.lock;
  r.value = V.j; r.style.setProperty('--p', 100 * V.j / Math.max(1, n - 1) + '%'); q('s').textContent = (SET.sp || 1).toString().replace('.', ',') + '×'; q('o')?.setAttribute('aria-pressed', !!SET.voice);
  const b = $('#vid').classList.contains('big'); q('b').innerHTML = b ? I.sm : I.big; q('b').title = b ? 'Свернуть' : 'Крупнее'; const f = q('f'); f.disabled = !!V.lock || !m && end; if (m) f.textContent = end ? nameOf(L[step(1)]) : 'Дальше';
}
$('.vb').onclick = e => {
  const v = e.target.closest('[data-v]')?.dataset.v; if (!v) return; if (v === 'b') return big();
  if (v === 's') { SET.sp = [.75, 1, 1.25, 1.5].find(x => x > (SET.sp || 1)) || .75; AU.playbackRate = SET.sp; saveSet(); return bar(); }
  if (v === 'o') return voices();
  if (v === 't') { if (V.hint) return V.hint(); if (V.on) { stop(); return bar(); } if (V.j >= V.P.length - 1) piece(0); return run(); }
  if (v === 'p') { stop(); return V.j ? piece(V.j - 1) : V.mode === 'look' && back(); }
  if (V.j >= V.P.length - 1) { if (V.mode === 'look') next(); return; } const on = V.on || V.was; stop(); piece(V.j + 1); if (on) run();
};
/* крупно и обратно: блок вырастает из своего места */
function big(on) {
  const v = $('#vid'), b = $('.vi'), was = v.classList.contains('big'); on = on ?? !was; if (!!on === was) return;
  const r = b.getBoundingClientRect(); v.classList.toggle('big', !!on); bar(); const q = b.getBoundingClientRect(), rot = getComputedStyle(b).transform !== 'none';
  if (!slow && !rot && r.width && q.width) b.animate([{ transformOrigin: '0 0', transform: `translate(${r.left - q.left}px,${r.top - q.top}px) scale(${r.width / q.width})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.3,.8,.3,1)' });
}
$('.brd').onclick = e => { if (e.target.closest('.tap')) { stop(); return bar(); } if (!e.target.closest('.pm') && V.mode !== 'none') big(); }; $('#vid').onclick = e => { if (e.target.id === 'vid') big(0); };
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('#lec')) $('#lec').remove(); else if ($('#vid.big')) big(0); else if (PG) hideP(); else home(); }
  const tg = e.target; if ($('#lec') || tg.matches?.('select,textarea,input:not([type=radio])') || e.ctrlKey || e.altKey || e.metaKey) return;
  const m = $('#vid.big') || !PG && L[at].k === 'look', bx = PG ? CUR.k === 'test' ? TAB === 'tst' ? '#run' : `#t${CUR.t} .tst` : '#none' : '#win', hit = s => { const b = $(s); if (b && !b.disabled) b.click(); };
  if (e.key === 'ArrowLeft') { e.preventDefault(); hit(m ? '[data-v=p]' : PG ? bx + ' .ft [data-d]' : '#win [data-b]'); }
  if (e.key === 'ArrowRight') { e.preventDefault(); hit(m ? '[data-v=f]' : PG ? bx + ' .ft [data-f]' : '#win [data-n]'); }
  if (e.key === ' ' && !tg.closest?.('button,a,summary') && (m || $('#stg.sp'))) { e.preventDefault(); hit('[data-v=t]'); }
  if (/^[1-5]$/.test(e.key)) ($$(bx + ' .qas:not(.fn) input')[e.key - 1] || $$('.qz button')[e.key - 1])?.click();
});

/* ===== экраны ===== */
let SV = null;   /* что показать сбоку на этом экране */
function show(d) {
  const o = L[at], s = $('#stg'), kind = { look: 'look', um: 'win', test: 'win', end: 'end' }[o.k], same = s.classList.contains('m-win') && kind === 'win'; big(0); stop(); SV = null; V.mode = 'none'; $('.pm')?.remove();
  s.className = 'm-' + kind + (kind === 'win' && SET.side ? ' sp' : ''); head(); wall(Math.min(o.z, M.STOPS.length - 1)); S.pos = o.id; if (typeof M.STOPS[o.z].id === 'number') { S.cur = M.STOPS[o.z].id; S.i = Math.max(S.i, S.cur); } S.fin = o.k === 'end' ? 1 : 0; save();
  ({ look, test, um, end })[o.k](o); s.scrollTo({ top: 0 }); tome();
  const e = kind === 'look' ? $('.vi') : $('#win'); if (d && !slow && !(same && o.k === 'um' && $('.um0'))) e.animate([{ opacity: 0, transform: `translateX(${d * (same ? 40 : 110)}px)` }, { opacity: 1, transform: 'none' }], { duration: same ? 260 : 420, easing: 'cubic-bezier(.2,.8,.3,1)' });
}
/* окно стало уже или шире: вопрос, на котором мы стоим, остаётся на виду */
let eye = new ResizeObserver(() => 0);
const keep = () => { const l = $('#win .um0 .ls'), m = l && $('.me', l); if (m && innerWidth >= 700 && l.scrollHeight > l.clientHeight) l.scrollTop = Math.max(0, m.offsetTop - ls0()); }, ls0 = () => innerHeight < 680 ? 12 : 58;
/* узкий экран: страница УМКД длинная, сразу подводим к нужному вопросу */
const tome = b => { if (innerWidth < 700 && L[at].k === 'um' && !SET.side) $('#win .me')?.scrollIntoView({ block: 'start', behavior: b && !slow ? 'smooth' : 'auto' }); };
const winH = h => { $('#win').innerHTML = h; return $('#win'); };
const pickStop = () => `<select class="ps" aria-label="Часть темы">${M.STOPS.map((z, i) => `<option value="${i}" ${i === L[at].z ? 'selected' : ''}>${i + 1}. ${esc(z.t)}${Z[i].every(x => x.s !== undefined) ? ' ✓' : ''}</option>`).join('')}</select>`;
/* открыть и закрыть анимацию сбоку */
const anim = (b, no) => { b.classList.toggle('no', !!no); b.innerHTML = SET.side ? 'Скрыть анимацию' : `${I.pl}${no ? 'Показать, почему так' : 'Показать анимацией'}`; b.setAttribute('aria-expanded', !!SET.side); };
function side(on) { SET.side = on ? 1 : 0; saveSet(); $('#stg').classList.toggle('sp', !!on); const b = $('#win [data-a]'); if (b) anim(b, b.classList.contains('no')); keep(); if (on) { if (SV) SV(); if (innerWidth < 700) $('#stg').scrollTo({ top: 0, behavior: slow ? 'auto' : 'smooth' }); } else { stop(); V.mode = 'none'; tome(1); } }
const sideHead = t => { $('.vh').innerHTML = `<b>${t}</b><button data-lec>Лекция</button><button data-hide>Скрыть</button>`; $('.vh [data-lec]').onclick = () => lecture(L[at].z); $('.vh [data-hide]').onclick = () => side(0); };
const foot = (a = '', n = nameOf(L[step(1)])) => `<div class="ft"><button class="o" data-b>Назад</button><button class="an" data-a></button>${a}<button data-n>${n}</button></div>`;
const wireFoot = (w, no) => { const a = $('[data-a]', w); anim(a, no); a.onclick = () => side(!SET.side); $('[data-b]', w).onclick = back; $('[data-n]', w).onclick = next; };

/* 1. лекция: большая анимация и одна фраза */
function look(o) {
  const z = M.STOPS[o.z], Q = z.l(), P = parts(Q, z.m), done = new Set(), q = $('.qz'), s = $('#stg'), aft = 1;
  $('.vh').innerHTML = `${pickStop()}<span>часть ${o.z + 1} из ${M.STOPS.length}</span>${aft ? '<button data-sk>Сразу к вопросам УМКД</button>' : ''}`; $('.vh .ps').onchange = e => go(L.indexOf(Z[+e.target.value][0])); const sk = $('.vh [data-sk]'); if (sk) sk.onclick = () => page({ t: T, k: 'um', n: 1 });
  const each = (p, j) => {
    const x = p.x, need = x && !done.has(p.i); V.lock = need ? 1 : 0; s.classList.toggle('qs', !!need); V.long = x && !need ? x.ok : ''; if (j === P.length - 1 && !need && o.s !== 1) mark(o);
    q.innerHTML = need ? mix(x.a.map((t, k) => [t, k])).map(([t, k]) => `<button data-j="${k}">${esc(t)}</button>`).join('') : ''; if (!need) return;
    $$('button', q).forEach(b => b.onclick = async () => {
      if (b.dataset.j !== '0') { snd('bad'); b.classList.add('r'); b.disabled = true; return cap(x.no, 0, x.ask); }
      const on = V.on || V.was; stop(); snd('ok'); done.add(p.i); b.classList.add('g'); $$('button', q).forEach(k => k.disabled = true); cap(x.ok, 0, x.ask); point(x.ok); V.long = x.ok; if (j === P.length - 1 && o.s !== 1) mark(o);
      const r = V.run; await wait(slow ? 0 : 650); if (V.run !== r || V.j !== j || L[at] !== o) return; V.lock = 0; s.classList.remove('qs'); q.innerHTML = ''; bar(); if (on && !slow) run();
    });
  };
  /* рассказ кончился: через пять секунд сами идём дальше, пауза это отменяет */
  const fin = () => { const b = $('.vb .nx'); b.classList.add('cnt5'); V.go = setTimeout(() => { if (L[at] === o && $('#all').hidden && !$('#lec') && !document.hidden) next(); else b.classList.remove('cnt5'); }, 5000); };
  const ask = VOK && (SET.vset === undefined || SET.voice && navigator.userActivation && !navigator.userActivation.hasBeenActive);
  play({ mode: 'look', S: Q.map(x => x.s), P, each, fin, done, auto: !ask });
  if (ask) {
    hush(); const m = el(`<div class="pm">${SET.vset === undefined ? '<b>Как смотреть?</b><button data-y>Кот рассказывает вслух</button><button data-y0>Без голоса, читаю сам</button>' : `<button data-y>${I.pl}Смотреть</button>`}</div>`); $('.brd').append(m);
    const f = v => () => { m.remove(); if (v !== undefined) SET.voice = v; SET.vset = 1; saveSet(); snd('tick'); cap(P[0].t); run(); }; $('[data-y]', m).onclick = f(SET.vset === undefined ? 1 : undefined); const n = $('[data-y0]', m); if (n) n.onclick = f(0);
  }
}

/* 2. вопросы УМКД: большая страница, ответ сразу под вопросом */
const lines = f => { f = f.replace(/ — /g, ' - '); if (!/1\) [^]*2\) /.test(f)) return `<p>${esc(f)}</p>`; const [a, ...b] = f.split(/\s*(?:^|[\s:;,.])\d\) /); return `${a.trim() ? `<p>${esc(a.trim().replace(/[:;,]?$/, ':'))}</p>` : ''}<ol>${b.map(x => `<li>${esc(x.trim().replace(/[;,]$/, ''))}</li>`).join('')}</ol>`; };
const ans = ([, a, f]) => `<p class="sh">${esc(a)}</p>${f ? `<div class="fu"><b>Подробнее</b>${lines(f)}</div>` : ''}`;
/* кусок анимации к вопросу */
function ufOf(t, m, u) { const f = UF[t][u]; if (typeof f === 'number') { const S0 = m.VIS[f]().steps.slice(1); return { S: S0, P: vis(S0) }; } const A = m.STOPS.find(z => z.u.includes(u)).l(), Q = f.map(i => A[i]).filter(Boolean); return { S: Q.map(x => x.s), P: plain(Q) }; }
function um(o) {
  const old = $('.um0 .ls'), y0 = old && old.dataset.t == T ? old.scrollTop : null; mark(o);
  const w = winH(`<div class="w um0"><div class="top"><span>Вопросы УМКД, ${o.u} из ${M.UMK.length}</span><button data-all>Вернуться к теме</button></div><div class="ls" data-t="${T}"><h2>${T}. ${TT[T - 1]}</h2><ol class="uq">${M.UMK.map((q, i) => { const me = i + 1 === o.u; return me ? `<li class="me">${CAT}<h3 class="h" data-n1="${i + 1}">${esc(q[0])}</h3><div class="anb">${ans(q)}</div></li>` : `<li class="${S.um[i + 1] ? 'dn' : ''}"><button class="h" data-n1="${i + 1}">${esc(q[0])}</button></li>`; }).join('')}</ol></div>${foot()}</div>`);
  const ls = $('.ls', w), li = $('.me', w), y = Math.max(0, li.offsetTop - ls0()); if (y0 !== null && !slow) { ls.scrollTop = y0; ls.scrollTo({ top: y, behavior: 'smooth' }); $('.anb', li).animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 380 }); } else ls.scrollTop = y;
  $('[data-all]', w).onclick = home; wireFoot(w); eye.disconnect(); let w0 = ls.clientWidth; eye = new ResizeObserver(() => { if (Math.abs(ls.clientWidth - w0) > 1) { w0 = ls.clientWidth; keep(); } }); eye.observe(ls);
  $$('button.h', w).forEach(b => b.onclick = () => { const e = b.nextElementSibling; if (e) return e.remove(); const u = +b.dataset.n1; b.insertAdjacentHTML('afterend', `<div class="anb">${ans(M.UMK[u - 1])}<button class="vv">Перейти к этому вопросу</button></div>`); $('.vv', b.parentNode).onclick = () => { go(L.findIndex(x => x.k === 'um' && x.u === u)); }; });
  SV = () => { sideHead('Как это выглядит'); play({ mode: 'side', ...ufOf(T, M, o.u) }); }; if (SET.side) SV();
}

/* 3. тест: окно как в Platonus */
const like = s => /^[01A-FА-Я]{2,16}$/i.test(s) && /[01A-F]/.test(s), up1 = s => s ? s[0].toUpperCase() + s.slice(1) + '.' : '';
function seqOf(m, q, j) { const Q = m.VIS[q]().steps.slice(), t = m.TESTS[q - 1]; if (j && like(t.v[j]) && like(t.v[0]) && t.v[j].length === t.v[0].length) Q.push(sCmp(t.v[0], t.v[j], 'Красным те клетки, где твой ответ разошёлся с верным.')); return Q; }
const why = (m, q, j) => { const A = seqOf(m, q, j).slice(1); return { S: A, P: vis(A) }; };
const opts = (t, o, nm, dis) => `<div class="qas${o.j !== undefined ? ' fn' : ''}">${o.mx.map(j => `<label class="qa${o.j === undefined ? '' : !j ? ' y' : j === o.j ? ' n' : ''}"><input type="radio" name="${nm}" value="${j}" ${o.j === j ? 'checked' : ''} ${o.j !== undefined || dis ? 'disabled' : ''}><span>${esc(t.v[j])}</span></label>`).join('')}</div>`;
const fbk = (t, o) => o.j === undefined ? '' : `<div class="fb${o.j ? ' no' : ''}"><b>${o.j ? 'Неверно.' : 'Верно.'}</b> ${esc(o.j ? up1(t.w[o.j]) + ' ' + (t.e || '') : t.e || '')}${o.j && t.p ? ` <strong>Не путай.</strong> ${esc(t.p)}` : ''}</div>`;
function test(o) {
  const t = M.TESTS[o.q - 1], A = tests(), k = A.findIndex(x => x.q === o.q), me = L[at]; o.mx ??= mix(t.v.map((_, j) => j));
  const draw = () => {
    const w = winH(`<div class="w pt"><div class="top"><em>${o.re ? 'Вопрос ещё раз' : `Вы ответили на <b>${A.filter(x => x.j !== undefined).length}</b> из <b>${A.length}</b>`}</em><button class="pbt" data-all>Вернуться к теме</button></div><div class="in"><div class="qn"><button data-q="${k - 1}" aria-label="Предыдущий вопрос" ${k ? '' : 'disabled'}>${I.l}</button><select aria-label="Вопрос">${A.map((_, i) => `<option value="${i}" ${i === k ? 'selected' : ''}>Вопрос ${i + 1}</option>`).join('')}</select><button data-q="${k + 1}" aria-label="Следующий вопрос" ${k < A.length - 1 ? '' : 'disabled'}>${I.r}</button></div><div class="qq">${esc(t.q)}${t.i ? `<img src="${t.i}" alt="Рисунок к вопросу">` : ''}</div>${opts(t, o, 'v')}${fbk(t, o)}</div>${foot()}<div class="cps" aria-label="Все вопросы темы">${A.map((x, i) => `<button data-q="${i}" class="${x.j === undefined ? '' : x.j && !S.fix[x.q] ? 'bad' : 'ok'}${i === k ? ' on' : ''}" aria-label="Вопрос ${i + 1}">${i + 1}</button>`).join('')}</div></div>`);
    const p = $('.pt', w), n = $('.in', w), im = $('img', n), fit = () => { p.classList.remove('sm'); if (innerWidth >= 700 && n.scrollHeight > n.clientHeight + 1) p.classList.add('sm'); }; fit(); if (im && !im.complete) im.onload = fit; wireFoot(w, o.j);
    $$('[data-q]', w).forEach(b => b.onclick = () => go(L.indexOf(A[+b.dataset.q]))); $('select', w).onchange = e => go(L.indexOf(A[+e.target.value])); $('[data-all]', w).onclick = home;
    $$('.in input', w).forEach(r => r.onchange = () => answer(+r.value));
  };
  SV = () => { if (o.j !== undefined) { sideHead('Почему так'); return play({ mode: 'side', ...why(M, o.q, o.j) }); } sideHead('Подсказка'); hintP(M, o.q, o.z); };
  const answer = j => {
    o.j = j; o.s = j ? 0 : 1; snd(j ? 'bad' : 'ok'); if (!(o.q in S.first)) S.first[o.q] = j ? 0 : 1;
    if (o.re) { if (!j) { S.fix[o.q] = 1; S.first[o.q] = 2; } } else { S.a[o.q] = j; if (j && !L.some(x => x.id === 'R' + o.q)) { const g = Z[o.z]; g.splice(g.findLastIndex(x => x.k === 'test') + 1, 0, { k: 'test', z: o.z, q: o.q, n: o.n, re: 1, id: 'R' + o.q }); L = Z.flat(); at = L.indexOf(me); if (ONLY) ONLY.push('R' + o.q); } }
    mark(o); draw(); if (SET.side) SV(); $('#win .fb')?.scrollIntoView({ block: 'nearest', behavior: slow ? 'auto' : 'smooth' });
  };
  draw(); if (SET.side) SV();
}
const end = () => page({ t: T, k: 'top' });
const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
function md(s) {
  let o = '', L = s.split('\n'), i = 0;
  while (i < L.length) {
    const l = L[i], g = re => { const a = []; while (i < L.length && re.test(L[i])) a.push(L[i++]); return a; };
    if (!l.trim()) { i++; continue; }
    if (l.startsWith('```')) { i++; const a = []; while (i < L.length && !L[i].startsWith('```')) a.push(L[i++]); i++; o += `<pre>${esc(a.join('\n'))}</pre>`; continue; }
    if (l[0] === '|') { const a = g(/^\|/).filter(x => !/^[|\s:-]+$/.test(x)).map(x => x.replace(/^\||\|\s*$/g, '').split('|')); o += `<div class="tb"><table>${a.map((x, k) => `<tr>${x.map(c => k ? `<td>${inl(c.trim())}</td>` : `<th>${inl(c.trim())}</th>`).join('')}</tr>`).join('')}</table></div>`; continue; }
    if (/^- /.test(l)) { o += `<ul>${g(/^- /).map(x => `<li>${inl(x.slice(2))}</li>`).join('')}</ul>`; continue; }
    if (/^\d+\. /.test(l)) { o += `<ol>${g(/^\d+\. /).map(x => `<li>${inl(x.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`; continue; }
    const m = l.match(/^!\[(.*?)\]\((.*?)\)/); i++;
    o += m ? `<img src="${esc(m[2])}" alt="${esc(m[1])}">` : /^! /.test(l) ? `<p class="cl">${inl(l.slice(2))}</p>` : `<p>${inl(l)}</p>`;
  }
  return o;
}

/* ===== курс: все темы на одной странице. Видео, вопросы УМКД, блок тестов, следующая тема ===== */
const A = $('#all'); let TAB = 'um'; let D = [], SS = [], PG = false, CUR = { t: 1, k: 'top' }, OPN = new Set(), BL = {}, MX = {}, sec = t => $('#t' + t);
try { const s = JSON.parse(localStorage.getItem('dom-pg') || '{}'); if (s.c) CUR = s.c; (s.o || []).forEach(t => OPN.add(t)); } catch (e) {}
const keepPg = () => { if (PG && !location.search.endsWith('t=' + CUR.t)) history.replaceState(null, '', '?t=' + CUR.t); try { localStorage.setItem('dom-pg', JSON.stringify({ o: [...OPN], c: CUR })); } catch (e) {} };
const use = t => { T = t; M = D[t - 1]; S = SS[t - 1]; }, saveT = t => { use(t); save(); };
const ord = t => [...D[t - 1].STOPS.flatMap(z => z.q), ...D[t - 1].RK], stopOf = (t, k, n) => { const x = k !== 'um' && D[t - 1].TESTS[n - 1]; return D[t - 1].STOPS.findIndex(z => x && x.r ? z.t === x.z : (k === 'um' ? z.u : z.q).includes(n)); }, badOf = t => ord(t).filter(q => SS[t - 1].a[q] > 0 && !SS[t - 1].fix[q]);
const cnt = t => [okU(SS[t - 1]), D[t - 1].UMK.length, okT(SS[t - 1]), D[t - 1].TESTS.length], full = t => { const [a, b, c, d] = cnt(t); return a >= b && c >= d; };
/* сколько идёт видео: по тем же паузам, что в плеере */
const mins = t => Math.max(1, Math.round(D[t - 1].STOPS.reduce((s, z) => s + parts(z.l(), z.m).reduce((x, p) => x + Math.max(1500, 700 + p.t.length * 58), 0), 0) / 60000));

/* куда дальше: первый неоткрытый вопрос, потом первый нерешённый тест */
function nextOf(t0 = 1) {
  for (let i = 0; i < 15; i++) { const t = (t0 - 1 + i) % 15 + 1, s = SS[t - 1], u = D[t - 1].UMK.findIndex((_, n) => !s.um[n + 1]); if (!okU(s) && !Object.keys(s.a).length) return { t, k: 'top' }; if (u >= 0) return { t, k: 'um', n: u + 1 }; const q = ord(t).find(q => s.a[q] === undefined); if (q) return { t, k: 'test', n: q }; }
  return { t: t0, k: allBad().length ? 'bad' : 'top' };
}
function headP() {
  const c = D.map((_, i) => cnt(i + 1)), sum = k => c.reduce((s, x) => s + x[k], 0), pg = (id, nm, x, y, tip) => { const e = $(id); e.innerHTML = `<span><i>${nm}</i><s>${nm}</s></span><b>${x} из ${y}</b><u style="width:${100 * x / y}%"></u>`; e.title = tip; };
  pg('#bu', 'УМКД', sum(0), sum(1), 'Открыто вопросов УМКД'); pg('#bt', 'Тесты', sum(2), sum(3), 'Решено тестов'); $('#bn').textContent = 'Тренажёры'; $('#ttl').innerHTML = '<b>Архитектура компьютера</b>'; document.title = 'Архитектура компьютера: УМКД и тесты';
}
const tally = t => { const [a, b, c, d] = cnt(t); return `<span class="ty${full(t) ? ' ok' : ''}">УМКД ${a} из ${b}, тесты ${c} из ${d}${full(t) ? ' ✓' : ''}</span>`; };
function counts(t) { headP(); $$(`.ty[data-t="${t}"]`, A).forEach(e => e.innerHTML = tally(t)); }

/* рисуем страницу */
async function page(to) {
  stop(); big(0); V.mode = 'none'; SV = null; if (!D.length) D = await Promise.all(TT.map((_, i) => mod(i + 1))).catch(e => { A.hidden = false; A.innerHTML = '<p class="net">Не получилось загрузить курс. Проверь интернет и обнови страницу.</p>'; throw e; }); SS = D.map((m, i) => load(i + 1, m)); PG = true; joinR(); FILM = 0; TAB = 'um'; $$('[data-tab]').forEach(b => b.setAttribute('aria-current', b.dataset.tab === 'um')); ONLY = null; if (to) CUR = { n: 0, ...to }; use(CUR.t); OPN.add(CUR.t); keepPg();
  document.body.classList.add('kurs'); document.body.classList.remove('psp'); $('#stg').className = 'm-win m-pg'; $('#win').innerHTML = ''; A.hidden = false; history.replaceState(null, '', '?t=' + CUR.t); wall(0); headP();
  A.innerHTML = `<article class="doc" id="d-um"><div class="h1r"><h1>Архитектура компьютера: вопросы УМКД</h1>${exam()}</div><nav class="toc" aria-label="Темы">${TT.map((x, i) => `<button data-t="${i + 1}">${i + 1}. ${x} <span class="ty" data-t="${i + 1}">${tally(i + 1)}</span></button>`).join('')}</nav><div class="sets"><label class="sw"><input type="checkbox" id="self" ${SET.self ? 'checked' : ''}><i></i><b>Отвечу сам</b><span></span></label></div>${TT.map((x, i) => `<section class="tm" id="t${i + 1}" data-t="${i + 1}"><p class="pv"><button class="kp">${I.pl}Открыть видео</button><button class="vv" data-lec>Лекция текстом</button><button class="vv" data-tr>Тренажёр</button></p><h2><button class="th"><b>${i + 1}. ${x}</b><span class="ty" data-t="${i + 1}">${tally(i + 1)}</span></button></h2></section>`).join('')}<p class="z0"><button class="vv" data-z>Начать всё с нуля</button></p></article><article class="doc" id="d-tst" hidden></article><article class="doc" id="d-tre" hidden></article>`;
  { const c = $('#self'), d = () => { $('.sw span', A).textContent = SET.self ? 'сначала только вопрос, ответ по кнопке' : 'ответ виден сразу'; }; d(); c.onchange = () => { SET.self = c.checked ? 1 : 0; saveSet(); d(); snd('tick'); if (!SET.self) $$('.anb [data-s]', A).forEach(b => b.click()); }; }
  
  $$('.toc button', A).forEach(b => b.onclick = () => { const t = +b.dataset.t; fold(t, 1); see(sec(t)); }); $$('.th', A).forEach(b => b.onclick = () => { const t = +b.closest('.tm').dataset.t; fold(t, !OPN.has(t)); });
  $('[data-z]', A).onclick = () => { if (!confirm('Стереть все ответы во всех темах и начать с нуля?')) return; for (let t = 1; t <= 15; t++) localStorage.removeItem(KEY(t)); OPN.clear(); BL = {}; RUN = null; RUNS = {}; keepR(); page({ t: 1, k: 'top' }); A.scrollTop = 0; };
  [...OPN].forEach(t => fold(t, 1)); if (to || CUR.k !== 'top' || CUR.t > 1) land(CUR); else A.scrollTop = 0;
}
/* подвести к месту: вопрос раскрыт, блок стоит на нужном тесте */
function land(c, soft) {
  if (c.k === 'fin') c = { t: c.t, k: 'top' }; fold(c.t, 1); CUR = c; let e = sec(c.t);
  if (c.k === 'um') { e = $(`li[data-u="${c.n}"]`, e); if (!$('.anb', e)) openU(c.t, c.n); } else if (c.k === 'test') { const b = BL[c.t] ??= { i: 0 }; b.rep = null; b.i = Math.max(0, ord(c.t).indexOf(c.n)); drawT(c.t); e = $('.tst', e); }
  see(e, !soft); keepPg();
}
const see = (e, fast) => { if (e) A.scrollTo({ top: Math.max(0, e.getBoundingClientRect().top - A.getBoundingClientRect().top + A.scrollTop - (e.matches('.tm') ? 0 : ($('.th', e.closest('.tm') || A)?.offsetHeight || 50) + 8)), behavior: fast || slow ? 'auto' : 'smooth' }); };
function fold(t, on) {
  const s = sec(t), b = $('.tbd', s); if (!!b === !!on) return; $('.th', s).setAttribute('aria-expanded', !!on); if (!on) { OPN.delete(t); keepPg(); if (CUR.t === t) hideP(); s.classList.remove('op'); return b.remove(); }
  OPN.add(t); keepPg(); const m = D[t - 1], un = m.STOPS.find(z => !SS[t - 1].seen[z.id]), w = m.STOPS.filter(z => SS[t - 1].seen[z.id]).length;
  s.append(el(`<div class="tbd"><ol class="uq">${m.UMK.map((q, n) => `<li data-u="${n + 1}"><div class="h" role="button" tabindex="0" data-n1="${n + 1}" aria-expanded="false">${esc(q[0])}</div></li>`).join('')}</ol><section class="cd tst" aria-label="Тесты темы ${t}"></section></div>`));
  $('.kp', s).onclick = () => enter(t, un ? 'L' + un.id : null, 1); $('[data-lec]', s).onclick = () => { use(t); lecture(0); }; $('[data-tr]', s).onclick = () => { snd('tick'); TRE = TR.find(x => x[0] === t)[2]; tab('tre'); A.scrollTop = 0; }; s.classList.add('op'); $$('li[data-u]', s).forEach(li => { dn(t, li); const h = $('.h', li); h.onclick = () => $('.anb', li) ? shutU(li) : openU(t, +li.dataset.u); h.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); h.click(); } }; }); drawT(t);
}
const dn = (t, li) => li.classList.toggle('dn', !!SS[t - 1].um[li.dataset.u]);

/* вопрос УМКД */
function shutU(li) { $('.anb', li).remove(); li.classList.remove('me'); $('.h', li).setAttribute('aria-expanded', false); if (CUR.k === 'um' && CUR.n === +li.dataset.u) hideP(); }
function cur(c) { $$('.me', A).forEach(e => e.classList.remove('me')); CUR = c; use(c.t); keepPg(); }
function openU(t, n) {
  const m = D[t - 1], li = $(`li[data-u="${n}"]`, sec(t)), last = n === m.UMK.length; cur({ t, k: 'um', n }); li.classList.add('me'); $('.h', li).setAttribute('aria-expanded', true);
  const b = el('<div class="anb"></div>'), low = () => slow || b.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 260 }); li.append(b);
  const full = () => {
    SS[t - 1].um[n] = 1; saveT(t); dn(t, li); counts(t); b.innerHTML = `${ans(m.UMK[n - 1])}<div class="nv"><button class="an" data-a></button><button data-n>${last ? 'К тестам темы' : 'Следующий вопрос'}</button></div>`; lbl(); low();
    $('[data-a]', b).onclick = () => PV === key({ t, k: 'um', n }) ? hideP() : (at1({ t, k: 'um', n }), li.classList.add('me'), showP());
    $('[data-n]', b).onclick = () => { snd('tick'); if (last) { shutU(li); return land({ t, k: 'test', n: ord(t).find(q => SS[t - 1].a[q] === undefined) || ord(t)[0] }, 1); } const x = $(`li[data-u="${n + 1}"]`, sec(t)), y = x.getBoundingClientRect().top; if (!$('.anb', x)) openU(t, n + 1); shutU(li); A.scrollTop += x.getBoundingClientRect().top - y; see(x); }; if (PV) showP();
  };
  if (!SET.self) return full(); if (PV) hideP(); b.innerHTML = '<div class="nv"><button data-s>Показать ответ</button></div>'; low(); $('[data-s]', b).onclick = () => { snd('tick'); full(); };
}
const at1 = c => { if (key(c) !== key(CUR)) cur(c); };

/* блок тестов: один вопрос на экране, листается вперёд и назад */
const listT = t => BL[t].rep || ord(t), jOf = (t, q) => { const b = BL[t], s = SS[t - 1]; return b.rep ? b.rj[q] : s.fix[q] ? 0 : s.a[q]; };
const cardT = (t, q, i, one) => { const x = D[t - 1].TESTS[q - 1], o = { j: jCur({ t, k: 'test', n: q }), mx: MX[t + '.' + q] ??= mix(x.v.map((_, j) => j)) }; return `<div class="qq">${one ? '' : `<small>Вопрос ${i + 1}</small>`}${esc(x.q)}${x.i ? `<img src="${x.i}" alt="Рисунок к вопросу">` : ''}</div>${opts(x, o, `v${t}.${q}`)}${(TAB === 'tst' || BL[t].rep) && o.j ? fbk(x, o) : fbk(x, o)}`; };
function drawT(t, d) {
  const e = $('.tst', sec(t)); if (!e) return; const b = BL[t] ??= { i: Math.max(0, ord(t).findIndex(q => SS[t - 1].a[q] === undefined)) }, X = listT(t), n = X.length, q = X[b.i], j = jOf(t, q), done = X.filter(q => jOf(t, q) !== undefined).length, bad = badOf(t);
  e.innerHTML = `<div class="hdq"><h3>${b.rep ? 'Повтор ошибок' : 'Тесты'}: ${TT[t - 1]}</h3><span>Вы ответили на <b>${done}</b> из <b>${n}</b></span>${b.rep ? '<button class="pbt o" data-x>Закончить повтор</button>' : `<button class="pbt${b.all ? ' o' : ''}" data-all>${b.all ? 'По одному вопросу' : 'Показать все вопросы'}</button>${bad.length ? `<button class="pbt o" data-r>Повторить ошибки: ${bad.length}</button>` : ''}${done === n ? '<button class="pbt o" data-z1>Решать заново</button>' : ''}`}</div>`
    + (b.all ? `<div class="lst">${X.map((q, i) => `<div class="c1" data-q="${q}">${cardT(t, q, i)}<div class="nv"><button class="pbt o" data-one="${i}">Открыть отдельно</button></div></div>`).join('')}</div>`
      : `<div class="qn"><button data-d="-1" aria-label="Предыдущий вопрос" ${b.i ? '' : 'disabled'}>${I.l}</button><select aria-label="Вопрос">${X.map((_, i) => `<option value="${i}" ${i === b.i ? 'selected' : ''}>Вопрос ${i + 1}</option>`).join('')}</select><button data-d="1" aria-label="Следующий вопрос" ${b.i < n - 1 ? '' : 'disabled'}>${I.r}</button></div><div class="sl"><div class="c1" data-q="${q}">${cardT(t, q, b.i, 1)}</div></div><div class="ft"><button class="o" data-d="-1" ${b.i ? '' : 'disabled'}>Назад</button><button class="an${j ? ' no' : ''}" data-a></button><button data-f>${b.i < n - 1 ? 'Вперёд' : b.rep ? 'Закончить' : t < 15 ? 'Следующая тема' : 'К списку тем'}</button></div><div class="cps" aria-label="Все вопросы темы">${X.map((q, i) => { const j = jOf(t, q); return `<button data-i="${i}" class="${j === undefined ? '' : j ? 'bad' : 'ok'}${i === b.i ? ' on' : ''}" aria-label="Вопрос ${i + 1}">${i + 1}</button>`; }).join('')}</div>`);
  const turn = i => { if (i < 0 || i >= n || i === b.i) return; const k = i > b.i ? 1 : -1; b.i = i; at1({ t, k: 'test', n: X[i] }); snd('tick'); drawT(t, k); if (PV) showP(); }, on = (s, f) => $$(s, e).forEach(x => x.onclick = () => f(x));
  if (d && !slow) $('.c1', e).animate([{ opacity: 0, transform: `translateX(${d * 90}px)` }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.3,1)' });
  on('[data-d]', x => turn(b.i + +x.dataset.d)); on('.cps [data-i]', x => turn(+x.dataset.i)); on('[data-f]', () => { if (b.i < n - 1) return turn(b.i + 1); if (!b.rep) return nextT(t); b.rep = null; b.i = 0; hideP(); drawT(t); see($('.tst', sec(t)), 1); }); on('[data-go]', () => enter(t, 'T' + q));
  on('[data-x]', () => { b.rep = null; b.i = 0; drawT(t); see($('.tst', sec(t))); }); on('[data-all]', () => { b.all = !b.all; hideP(); drawT(t); see(e, 1); }); on('[data-one]', x => { b.all = 0; b.i = +x.dataset.one; drawT(t); see(e, 1); }); const s = $('select', e); if (s) s.onchange = () => turn(+s.value);
  on('[data-r]', () => { BL[t] = { i: 0, rep: bad, rj: {} }; bad.forEach(q => delete MX[t + '.' + q]); cur({ t, k: 'test', n: bad[0] }); drawT(t); see($('.tst', sec(t)), 1); if (PV) showP(); });
  on('[data-z1]', () => { if (!confirm(`Стереть ответы на тесты темы ${t} и решать их заново?`)) return; const s = SS[t - 1]; s.a = {}; s.fix = {}; s.first = {}; saveT(t); ord(t).forEach(q => delete MX[t + '.' + q]); delete BL[t]; hideP(); drawT(t); counts(t); see($('.tst', sec(t)), 1); });
  on('[data-a]', () => PV === key({ t, k: 'test', n: q }) ? hideP() : (at1({ t, k: 'test', n: q }), showP()));
  $$('.qas input', e).forEach(r => r.onchange = () => { const c = r.closest('.c1'), q = +c.dataset.q; say(t, q, +r.value); if (b.all) { c.querySelectorAll('.qq,.qas,.fb').forEach(x => x.remove()); c.insertAdjacentHTML('afterbegin', cardT(t, q, X.indexOf(q))); $('.hdq b', e).textContent = X.filter(q => jOf(t, q) !== undefined).length; } else drawT(t); if (PV) showP(); }); lbl();
}
function say(t, q, j) {
  const b = BL[t], s = SS[t - 1]; at1({ t, k: 'test', n: q }); snd(j ? 'bad' : 'ok'); if (b.rep) { b.rj[q] = j; if (!j) { s.fix[q] = 1; s.first[q] = 2; } } else { s.a[q] = j; if (!(q in s.first)) s.first[q] = j ? 0 : 1; } saveT(t); counts(t);
}

/* последний тест темы: дальше следующая тема */
function nextT(t) { snd('tick'); hideP(); if (t > 14) return A.scrollTo({ top: 0, behavior: slow ? 'auto' : 'smooth' }); fold(t, 0); fold(t + 1, 1); cur({ t: t + 1, k: 'top' }); see(sec(t + 1), 1); if (!slow) $('.tbd', sec(t + 1)).animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' }); }

/* анимация слева: страница отъезжает вправо, место, где читаешь, не прыгает */
let PV = ''; const key = c => c.t + c.k + c.n, elOf = c => TAB !== 'um' ? $('#run') : c.k === 'um' ? $(`li[data-u="${c.n}"]`, sec(c.t)) : c.k === 'test' ? $('.tst', sec(c.t)) : null;
const lbl = () => $$('.tbd [data-a]', A).forEach(b => { const li = b.closest('li'), t = +b.closest('.tm').dataset.t, k = li ? 'um' : 'test', n = li ? +li.dataset.u : listT(t)[BL[t].i], on = PV === key({ t, k, n }); b.innerHTML = on ? 'Скрыть анимацию' : I.pl + (k === 'test' && jOf(t, n) !== undefined ? 'Показать, почему так' : 'Показать анимацию'); b.setAttribute('aria-expanded', on); });
function hold(f, open) {
  const e = elOf(CUR), top = () => A.getBoundingClientRect().top, lo = top(), rel = e && e.getBoundingClientRect().top - lo; f(); if (!e) return; const st = open && innerWidth < 700;
  const fix = () => { if (!e.isConnected) return; const h = TAB === 'um' ? $('.th', e.closest('.tm')).offsetHeight + 8 : 8, to = st ? h : rel < 0 ? rel : Math.max(rel, h); A.scrollTop += e.getBoundingClientRect().top - top() - to; }, r = new ResizeObserver(fix); fix(); r.observe(A); setTimeout(() => { fix(); r.disconnect(); }, 700);
}
function showP() {
  const c = CUR, m = D[c.t - 1]; if (c.k !== 'um' && c.k !== 'test') return; use(c.t); const was = PV; PV = key(c); SV = showP; if (!was) hold(() => { document.body.classList.add('psp'); $('#stg').classList.add('sp'); }, 1);
  const hd = x => { $('.vh').innerHTML = `<b>${x}</b><button data-hide>Скрыть</button>`; $('.vh button').onclick = hideP; };
  if (c.k === 'um') { hd('Как это выглядит'); play({ mode: 'side', ...ufOf(c.t, m, c.n) }); }
  else { const j = jCur(c); if (j !== undefined) { hd('Почему так'); play({ mode: 'side', ...why(m, c.n, j) }); } else { hd('Подсказка'); hintP(m, c.n, stopOf(c.t, 'test', c.n)); } } lbl();
}
function hideP() { if (!PV) return; PV = ''; stop(); V.mode = 'none'; SV = null; big(0); hold(() => { document.body.classList.remove('psp'); $('#stg').classList.remove('sp'); }); lbl(); const b = $('#run [data-a]'); if (b) b.innerHTML = lbR(CUR.t, CUR.n, jCur(CUR)); }
/* пока нет ответа: кадр с вопросом, а по кнопке ▶ повтор темы без подсказки ответа */
function hintP(m, q, z) { const hint = () => { const Q = m.STOPS[z].l(); play({ mode: 'side', S: Q.map(x => x.s), P: plain(Q) }); }; play({ mode: 'side', S: [m.VIS[q]().steps[0]], P: [{ i: 0, t: '' }], auto: false }); V.hint = hint; bar(); cap('Ответь, и я покажу, почему так. Если тема забылась, нажми ▶, повторим её.', 1); }

/* уйти со страницы к коту: курс темы (film 1), один вопрос крупно (0) */
function enter(t, id, film) {
  stop(); PG = false; PV = ''; SV = null; FILM = film === 1 ? 1 : 0; use(t); S = SS[t - 1] = load(t, M); build(); document.body.classList.remove('kurs', 'psp'); A.hidden = true; 
  ONLY = film ? L.filter(o => o.k === 'look').map(o => o.id) : [...M.UMK.map((_, i) => 'U' + (i + 1)), ...tests().map(o => o.id), ...L.filter(o => o.re && o.s !== 1).map(o => o.id)]; if (!film) SET.side = 1; at = L.findIndex(o => o.id === (id || ONLY[0])); CUR = { t, k: 'top' }; show(1);
}
/* вернуться на страницу туда же */
const home = () => { const o = L[at]; page(FILM ? { t: T, k: 'um', n: 1 } : o.k === 'um' ? { t: T, k: 'um', n: o.u } : o.k === 'test' ? { t: T, k: 'test', n: o.q } : { t: T, k: 'top' }); };
$('#hm').onclick = () => FILM ? page({ t: T, k: 'top' }) : home();
$('#go').onclick = () => { snd('tick'); if (TAB !== 'um') tab('um'); const c = nextOf(1); if (PV) hideP(); if (c.k === 'bad') { tab('tst'); return startR('bad'); } land(c, 1); };
/* ===== разделы сверху, сколько до экзамена, все тесты по режимам ===== */
const EXAM = new Date(2026, 11, 29, 12, 30);
const dayW = n => n % 10 === 1 && n % 100 !== 11 ? 'день' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? 'дня' : 'дней';
function exam() { const d0 = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()), n = Math.round((d0(EXAM) - d0(new Date())) / 864e5); return Date.now() > +EXAM ? '' : `<p class="exm">${n ? `<b>${n}</b> ${dayW(n)} до экзамена` : 'Экзамен сегодня в 12:30'}</p>`; }

/* разделы: УМКД, Тесты, Тренажёры. Место на странице у каждого своё */
const POS = {};
function tab(k, fast) {
  if (!PG) return page({ t: T, k: 'top' }).then(() => tab(k)); if (k === TAB && !fast) { if (k === 'tst' && RUN) endR(); if (k === 'tre' && TRE) { TRE = null; drawTre(); } return A.scrollTo({ top: 0, behavior: slow ? 'auto' : 'smooth' }); }
  if (PV) hideP(); POS[TAB] = A.scrollTop; TAB = k; $$('.doc', A).forEach(d => d.hidden = d.id !== 'd-' + k); $$('[data-tab]').forEach(b => b.setAttribute('aria-current', b.dataset.tab === k)); if (k === 'um') OPN.forEach(t => drawT(t)); if (k === 'tst') RUN ? drawR() : listR(); if (k === 'tre') drawTre();
  A.scrollTop = POS[k] || 0; document.title = { um: 'Архитектура компьютера: УМКД и тесты', tst: 'Тесты', tre: 'Тренажёры' }[k];
}

/* ===== все тесты ===== */
let RUN = null, RUNS = {}; try { RUNS = JSON.parse(localStorage.getItem('dom-run') || '{}'); } catch (e) {}
const keepR = () => { try { localStorage.setItem('dom-run', JSON.stringify(RUNS)); } catch (e) {} }, rk = (t, q) => t + '.' + q;
/* «Вперемешку», «Как на РК2» и виды РК2 помнят место и ответы. Вид: k:название */
const LONG = m => m === 'mix' || m === 'rk' || ('' + m).startsWith('k:'), allR = k => D.flatMap((m, i) => m.RK.filter(q => !k || m.TESTS[q - 1].r === k).map(q => [i + 1, q])), poolR = m => m === 'mix' ? allQ() : allR(m === 'rk' ? '' : m.slice(2));
/* появились новые вопросы: подмешиваем их к тем, на которые ещё нет ответа */
function joinR() { for (const [m, r] of Object.entries(RUNS)) { if (!LONG(m)) continue; const h = new Set(r.X.map(([t, q]) => rk(t, q))), n = poolR(m).filter(([t, q]) => !h.has(rk(t, q))); if (!n.length) continue; const d = r.X.filter(([t, q]) => r.own[rk(t, q)] !== undefined), l = r.X.filter(([t, q]) => r.own[rk(t, q)] === undefined); r.X = [...d, ...mix([...l, ...n])]; r.i = d.length; } keepR(); }
const allQ = () => D.flatMap((_, i) => ord(i + 1).map(q => [i + 1, q])), allBad = () => D.flatMap((_, i) => badOf(i + 1).map(q => [i + 1, q]));
const jR = (t, q) => { const s = SS[t - 1]; return RUN.own ? RUN.own[rk(t, q)] : s.fix[q] ? 0 : s.a[q]; };
/* ответ на тот вопрос, что сейчас открыт: в теме или в общем списке */
const jCur = c => c.k !== 'test' ? undefined : TAB === 'tst' && RUN ? jR(c.t, c.n) : BL[c.t] ? jOf(c.t, c.n) : SS[c.t - 1].a[c.n];
function startR(m, again) {
  if (PV) hideP(); const X = m === 'all' ? allQ() : m === 'bad' ? mix(allBad()) : LONG(m) ? null : ord(+m).map(q => [+m, q]); if (X && !X.length) return;
  if (LONG(m)) { if (!RUNS[m] || again) RUNS[m] = { X: mix(poolR(m)), own: {}, i: 0 }; RUN = RUNS[m]; } else RUN = { X, i: 0, own: m === 'bad' ? {} : null }; RUN.m = m; if (RUN.own) RUN.X.forEach(([t, q]) => { if (RUN.own[rk(t, q)] === undefined) delete MX[rk(t, q)]; });
  RUN.i = Math.max(0, RUN.X.findIndex(([t, q]) => jR(t, q) === undefined)); drawR(); A.scrollTop = 0;
}
const endR = () => { if (PV) hideP(); RUN = null; keepR(); listR(); A.scrollTop = 0; };
function listR() {
  const all = D.reduce((s, m) => s + m.TESTS.length, 0), ok = SS.reduce((s, x) => s + okT(x), 0), bad = allBad().length, dnR = m => RUNS[m] ? Object.keys(RUNS[m].own).length : 0, mx = dnR('mix'), rn = allR().length, kinds = [...new Set(D.flatMap(m => m.RK.map(q => m.TESTS[q - 1].r)))].map(k => [k, allR(k).length, dnR('k:' + k)]).sort((a, b) => b[1] - a[1]), row = (m, a, b, off) => `<button class="rw" data-m="${m}" ${off ? 'disabled' : ''}><b>${a}</b><span>${b}</span></button>`;
  $('#d-tst').innerHTML = `<h1>Тесты</h1><div class="rws">${rn ? row('rk', 'Как на РК2', dnR('rk') ? `продолжить, отвечено ${dnR('rk')} из ${rn}` : `${rn} вперемешку: кэш, Карно, схемы, AMAT`) : ''}${row('all', 'Все подряд', `по порядку тем, решено ${ok} из ${all}`)}${row('mix', 'Вперемешку', mx ? `продолжить, отвечено ${mx} из ${all}` : `${all} из всех тем сразу`)}${row('bad', 'Мои ошибки', bad ? `повторить ${bad}` : 'пока нет', !bad)}</div>${rn ? `<h2 class="h2t">РК2 по видам</h2><div class="toc">${kinds.map(([k, n, d]) => `<button data-m="k:${k}">${k} <span class="ty${d >= n ? ' ok' : ''}">${d} из ${n}</span></button>`).join('')}</div>` : ''}<h2 class="h2t">По темам</h2><div class="toc">${TT.map((x, i) => `<button data-m="${i + 1}">${i + 1}. ${x} <span class="ty${cnt(i + 1)[2] >= cnt(i + 1)[3] ? ' ok' : ''}">${cnt(i + 1)[2]} из ${cnt(i + 1)[3]}</span></button>`).join('')}</div>`;
  $$('[data-m]', $('#d-tst')).forEach(b => b.onclick = () => { snd('tick'); startR(b.dataset.m); });
}
const nmR = () => ({ all: 'Все подряд', mix: 'Вперемешку', rk: 'Как на РК2', bad: 'Мои ошибки' })[RUN.m] || (LONG(RUN.m) && RUN.m.slice(2)) || `${RUN.m}. ${TT[RUN.m - 1]}`;
function drawR(d) {
  const X = RUN.X, n = X.length, i = RUN.i, [t, q] = X[i], j = jR(t, q), dn = X.filter(([t, q]) => jR(t, q) !== undefined).length, one = +RUN.m > 0 || n < 60; keepR();
  $('#d-tst').innerHTML = `<p class="bkp"><button data-e>${I.l} Все тесты</button>${LONG(RUN.m) && dn ? '<button data-z>Перемешать заново</button>' : ''}</p><section class="cd tst" id="run"><div class="hdq"><h3>${nmR()}</h3><span>Вы ответили на <b>${dn}</b> из <b>${n}</b></span></div><div class="qn"><button data-d="-1" aria-label="Предыдущий вопрос" ${i ? '' : 'disabled'}>${I.l}</button><select aria-label="Вопрос">${X.map((_, k) => `<option value="${k}" ${k === i ? 'selected' : ''}>Вопрос ${k + 1}</option>`).join('')}</select><button data-d="1" aria-label="Следующий вопрос" ${i < n - 1 ? '' : 'disabled'}>${I.r}</button></div><div class="sl"><div class="c1">${+RUN.m > 0 ? '' : `<small class="tn">Тема ${t}. ${TT[t - 1]}</small>`}${cardT(t, q, i, 1)}</div></div><div class="ft"><button class="o" data-d="-1" ${i ? '' : 'disabled'}>Назад</button><button class="an${j ? ' no' : ''}" data-a>${lbR(t, q, j)}</button><button data-f>${i < n - 1 ? 'Вперёд' : 'Закончить'}</button></div>${one ? `<div class="cps">${X.map(([t, q], k) => { const j = jR(t, q); return `<button data-i="${k}" class="${j === undefined ? '' : j ? 'bad' : 'ok'}${k === i ? ' on' : ''}" aria-label="Вопрос ${k + 1}">${k + 1}</button>`; }).join('')}</div>` : ''}</section>`;
  const R = $('#d-tst'), on = (s, f) => $$(s, R).forEach(x => x.onclick = () => f(x)), c = { t, k: 'test', n: q }, turn = k => { if (k < 0 || k >= n || k === i) return; RUN.i = k; snd('tick'); drawR(k > i ? 1 : -1); if (PV) { const [t, q] = X[k]; cur({ t, k: 'test', n: q }); showP(); } };
  if (d && !slow) $('.c1', R).animate([{ opacity: 0, transform: `translateX(${d * 90}px)` }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.3,1)' });
  cur(c); on('[data-e]', endR); on('[data-z]', () => startR(RUN.m, 1)); on('[data-d]', x => turn(i + +x.dataset.d)); on('.cps [data-i]', x => turn(+x.dataset.i)); on('[data-f]', () => i < n - 1 ? turn(i + 1) : endR()); $('select', R).onchange = e => turn(+e.target.value);
  on('[data-a]', () => { if (PV === key(c)) hideP(); else { cur(c); showP(); } $('[data-a]', R).innerHTML = lbR(t, q, jR(t, q)); });
  $$('.qas input', R).forEach(r => r.onchange = () => { const v = +r.value, s = SS[t - 1]; snd(v ? 'bad' : 'ok'); if (RUN.own) { RUN.own[rk(t, q)] = v; if (!v && s.a[q] > 0) s.fix[q] = 1; else if (v || s.a[q] === undefined) { s.a[q] = v; delete s.fix[q]; } } else s.a[q] = v; if (!(q in s.first)) s.first[q] = v ? 0 : 1; saveT(t); counts(t); drawR(); if (PV) showP(); });
}
const lbR = (t, q, j) => PV === key({ t, k: 'test', n: q }) ? 'Скрыть анимацию' : I.pl + (j !== undefined ? 'Показать, почему так' : 'Показать анимацию');

/* выделяешь текст мышкой: это не нажатие, вопрос не закрывается и ответ не выбирается */
A.addEventListener('click', e => { if (('' + getSelection()).trim() && e.target.closest('.h,.qa')) { e.preventDefault(); e.stopPropagation(); } }, true);
$$('[data-tab]').forEach(b => b.onclick = () => { snd('tick'); tab(b.dataset.tab); });

/* ===== тренажёры: свои числа и решение по шагам. Формулы те же, что в вопросах курса ===== */
let TRE = null; const TR = [[1, 'Дополнительный код', 'dk'], [1, 'Сложение и флаги CF, OF', 'fl'], [2, 'Число в формате IEEE 754', 'fp'], [3, 'Логические элементы', 'le'], [4, 'Карта Карно', 'kk'], [5, 'Дешифратор, мультиплексор, сумматор', 'ds'], [6, 'Триггеры', 'tg'], [7, 'Счётчики', 'sc'], [8, 'Процессор по шагам', 'pr'], [9, 'Стек: PUSH и POP', 'st'], [10, 'Среднее время доступа', 'am'], [11, 'Скорость памяти DDR', 'dd'], [12, 'Физический адрес', 'fa'], [13, 'Код Хэмминга', 'hm'], [14, 'Пропускная способность шины', 'sh'], [15, 'Очередь прерываний', 'ir']];
function drawTre() {
  const e = $('#d-tre'); if (TRE) { const x = TR.find(x => x[2] === TRE); e.innerHTML = `<p class="bkp"><button data-e>${I.l} Все тренажёры</button><button data-t0>К теме ${x[0]}</button></p><h1>${x[1]}</h1><div class="tr"></div>`; $('[data-e]', e).onclick = () => { TRE = null; drawTre(); A.scrollTop = 0; }; $('[data-t0]', e).onclick = () => { tab('um'); fold(x[0], 1); see(sec(x[0]), 1); }; return TRF[TRE]($('.tr', e)); }
  e.innerHTML = `<h1>Тренажёры</h1><div class="rws g2">${TR.map(([t, n, k]) => `<button class="rw" data-k="${k}"><b>${n}</b><span>Тема ${t}. ${TT[t - 1]}</span></button>`).join('')}</div>`; $$('[data-k]', e).forEach(b => b.onclick = () => { snd('tick'); TRE = b.dataset.k; drawTre(); A.scrollTop = 0; });
}
const TRF = (() => {
  /* число по-русски: запятая, настоящий минус, лишних знаков нет */
  const ru = (n, d = 4) => ('' + +n.toFixed(d)).replace('.', ',').replace('-', '−'), big3 = n => n >= 10000 || n <= -10000 ? ru(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : ru(n), rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), one = a => a[rnd(0, a.length - 1)];
  const bin = (n, w) => n.toString(2).padStart(w, '0'), hx = (n, w = 4) => n.toString(16).toUpperCase().padStart(w, '0'), W8 = [-128, 64, 32, 16, 8, 4, 2, 1].map(x => ru(x));
  const cells = (s, W, c = '') => `<div class="bt8" ${s.length === 8 ? '' : `style="grid-template-columns:repeat(${s.length},minmax(34px,52px))"`}>${W ? s.split('').map((_, i) => `<i>${W[i]}</i>`).join('') : ''}${s.split('').map((x, i) => `<b class="${typeof c === 'function' ? c(i) : c}">${x}</b>`).join('')}</div>`;
  const tbl = (H, R, on = -1) => `<div class="tw"><table class="ttb">${H ? `<tr>${H.map(x => `<th>${x}</th>`).join('')}</tr>` : ''}${R.map((r, i) => `<tr class="${i === on ? 'on' : ''}">${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
  const good = t => `<p class="okp">${t}</p>`, bad = t => `<p class="erp">${t}</p>`, sw = (k, v, l) => `<label class="bsw">${l}<button data-b="${k}" class="${v ? 'v1' : ''}" aria-label="${l.replace(/<[^>]+>/g, '')}: ${v}">${v}</button></label>`;
  /* поля сверху и ответ под ними. Поле: l подпись, k имя, v значение, a..b границы, int целое, hex шестнадцатеричное, o список */
  function form(e, F, draw, luck) {
    e.innerHTML = `<div class="trh">${F.map(f => f.o ? `<label>${f.l}<select data-k="${f.k}">${f.o.map(([v, t]) => `<option value="${v}" ${v === f.v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>` : `<label>${f.l}<input data-k="${f.k}" value="${f.hex ? hx(f.v) : ru(f.v)}" inputmode="${f.hex ? 'text' : 'decimal'}" autocomplete="off" spellcheck="false" ${f.w ? `style="width:${f.w}px"` : ''}></label>`).join('')}${luck ? `<button data-r>${F.length > 1 ? 'Случайные' : 'Случайное'}</button>` : ''}</div><div class="tro"></div>`;
    const go = () => {
      const V = {}; let er = ''; F.forEach(f => { const x = $(`[data-k="${f.k}"]`, e), s = x.value.trim().replace(/[−–]/g, '-').replace(/\s/g, '').replace(',', '.'); if (f.o) return V[f.k] = +s; const v = f.hex ? /^[0-9a-f]{1,4}h?$/i.test(s) ? parseInt(s, 16) : NaN : s === '' ? NaN : +s, ok = v >= f.a && v <= f.b && (!f.int || Number.isInteger(v)); x.classList.toggle('bad', !ok); if (!ok) er ||= `${f.l}: ${f.hex ? 'число от 0000 до FFFF' : `${f.int ? 'целое число' : 'число'} от ${big3(f.a)} до ${big3(f.b)}`}.`; V[f.k] = v; });
      $('.tro', e).innerHTML = er ? bad(er) : draw(V);
    };
    e.oninput = go; if (luck) $('[data-r]', e).onclick = () => { snd('tick'); Object.entries(luck()).forEach(([k, v]) => { const f = F.find(f => f.k === k); $(`[data-k="${k}"]`, e).value = f.o ? v : f.hex ? hx(v) : ru(v); }); go(); }; go();
  }
  /* схема с кнопками: каждое нажатие меняет состояние и рисует заново */
  const live = (e, draw, act) => { const r = () => { e.innerHTML = draw(); $$('[data-b]', e).forEach(b => b.onclick = () => { const k = b.dataset.b; act(k); r(); $(`[data-b="${k}"]`, e)?.focus({ preventScroll: true }); }); $$('select[data-s]', e).forEach(b => b.onchange = () => { act(b.dataset.s, b.value); r(); }); }; r(); };

  return {
    dk: e => form(e, [{ l: 'Число от −128 до 127', k: 'v', v: -5, a: -128, b: 127, int: 1 }], ({ v }) => {
      const m = Math.abs(v), B = bin(m, 8), N = B.replace(/./g, x => x === '1' ? '0' : '1'), C = bin(v & 255, 8), sum = C.split('').map((x, i) => x === '1' ? W8[i] : 0).filter(Boolean).join(' + '), last = i => i ? 'gr' : 'gr sg';
      return v < 0 ? `<h3>1. Модуль числа: ${m}</h3>${cells(B, W8.map((x, i) => i ? x : 128))}<h3>2. Инвертируем каждый бит</h3>${cells(N, null, 'or')}<h3>3. Прибавляем 1</h3>${cells(C, W8, last)}<p>Проверка по весам: ${sum} = <b>${ru(v)}</b></p>${good(`Дополнительный код числа ${ru(v)}: <b>${C}</b>`)}`
        : `<h3>Число неотрицательное: код такой же, как обычный двоичный</h3>${cells(C, W8, last)}<p>${sum ? `Проверка по весам: ${sum} = <b>${v}</b>` : 'Все биты нулевые.'}</p>`;
    }, () => ({ v: rnd(-128, 127) })),

    fl: e => form(e, [{ l: 'A', k: 'a', v: 100, a: -128, b: 255, int: 1 }, { l: 'B', k: 'b', v: 50, a: -128, b: 255, int: 1 }], ({ a, b }) => {
      const x = a & 255, y = b & 255, s = x + y, r = s & 255, C = [0]; for (let i = 0; i < 8; i++) C.push((x >> i & 1) + (y >> i & 1) + C[i] >> 1); const cf = C[8], of = C[8] ^ C[7], sg = n => n > 127 ? n - 256 : n, row = (l, s, c = '') => `<em>${l}</em>${s.split('').map(t => t === ' ' ? '<b class="no"></b>' : `<b class="${c}">${t}</b>`).join('')}`;
      return `<h3>Складываем столбиком, 8 бит</h3><div class="adt">${row('перенос', C.slice().reverse().map((t, i) => i === 8 || !t ? ' ' : '1').join(''), 'cy')}${row('A', ' ' + bin(x, 8))}${row('B', ' ' + bin(y, 8))}${row('сумма', (cf ? '1' : ' ') + bin(r, 8), 'gr')}</div>${cf ? '<p>Девятая единица слева не помещается в 8 бит. Она уходит в флаг CF.</p>' : ''}${tbl(['Флаг', 'Значение', 'Почему'], [['CF', `<b>${cf}</b>`, cf ? 'из старшего разряда вышел перенос' : 'из старшего разряда переноса нет'], ['OF', `<b>${of}</b>`, of ? `складывали два ${x > 127 ? 'отрицательных' : 'положительных'}, а знак результата другой` : (x ^ y) & 128 ? 'знаки у чисел разные, переполнения быть не может' : 'знак результата такой же, как у чисел'], ['SF', `<b>${r >> 7}</b>`, 'старший бит результата'], ['ZF', `<b>${r ? 0 : 1}</b>`, r ? 'результат не ноль' : 'результат ноль']])}${tbl(['Как читаем', 'Пример', 'Итог'], [['без знака', `${x} + ${y} = ${s}`, cf ? `<span class="er">в байте осталось ${r}, об этом говорит CF = 1</span>` : '<span class="ok">помещается, верно</span>'], ['со знаком', `${ru(sg(x))} + ${sg(y) < 0 ? `(${ru(sg(y))})` : sg(y)} = ${ru(sg(x) + sg(y))}`, of ? `<span class="er">в байте получилось ${ru(sg(r))}, об этом говорит OF = 1</span>` : '<span class="ok">помещается, верно</span>']])}`;
    }, () => ({ a: rnd(-128, 127), b: rnd(-128, 127) })),

    fp: e => form(e, [{ l: 'Число', k: 'v', v: -13.625, a: -1e6, b: 1e6, w: 130 }], ({ v }) => {
      const d = new DataView(new ArrayBuffer(4)); d.setFloat32(0, v); const u = d.getUint32(0), B = bin(u, 32), f = Math.abs(Math.fround(v)), a = Math.abs(v), int = Math.floor(a), P = B.slice(1, 9), E = parseInt(P, 2), sgn = `<h3>1. Знак</h3><p>${v < 0 ? 'Число отрицательное: S = <b>1</b>' : 'Число не отрицательное: S = <b>0</b>'}</p>`;
      const all = `<h3>Все 32 бита</h3><div class="fpb"><span class="sg1"><b>${B[0]}</b><i>знак</i></span><span class="po"><b>${P}</b><i>порядок, 8 бит</i></span><span class="ma"><b>${B.slice(9)}</b><i>мантисса, 23 бита</i></span></div>${good(`В памяти: <b>${hx(u, 8)}h</b>`)}`;
      if (!f) return sgn + '<p>Ноль записывают особо: порядок и мантисса из одних нулей.</p>' + all; if (E === 0) return bad('Число слишком близко к нулю, возьми побольше.');
      let x = a - int, R = []; while (x && R.length < 6) { const y = x * 2; R.push(`${ru(x, 6)} · 2 = ${ru(y, 6)} → <b>${Math.floor(y)}</b>`); x = y - Math.floor(y); }
      const T = f.toString(2), [T1, T2 = ''] = T.split('.'), k = E - 127, sig = T.replace('.', '').replace(/^0+/, '').replace(/0+$/, '') || '1', cutz = (s, n = 30) => s.length > n ? s.slice(0, n) + '…' : s;
      return `${sgn}<h3>2. Переводим в двоичную систему</h3><p>Целая часть: ${big3(int)} = <b>${int.toString(2)}</b></p>${R.length ? `<p>Дробную часть умножаем на 2 и снимаем целую:</p><ul class="stl">${R.map(r => `<li>${r}</li>`).join('')}${x ? '<li>и так дальше</li>' : ''}</ul>` : ''}<p>Вместе: ${T1}${T2 ? ',' + cutz(T2) : ''}</p><h3>3. Двигаем запятую к первой единице</h3><p>${sig[0]},${cutz(sig.slice(1), 26) || '0'} · 2<sup>${ru(k)}</sup></p><h3>4. Порядок: прибавляем 127</h3><p>${ru(k)} + 127 = ${E} = <b>${P}</b></p><h3>5. Мантисса</h3><p>Берём всё после запятой и дополняем до 23 бит. Первую единицу не храним.${f !== a ? ' Это число в 23 бита целиком не помещается, поэтому хвост округляется.' : ''}</p>${all}`;
    }, () => ({ v: (Math.random() < .5 ? -1 : 1) * rnd(1, 1600) / one([2, 4, 8, 16]) })),

    le(e) {
      const G = { and: ['И', 'AND', (a, b) => a & b, '1 только когда на всех входах 1', 'F = A · B'], or: ['ИЛИ', 'OR', (a, b) => a | b, '1, если хотя бы на одном входе 1', 'F = A + B'], not: ['НЕ', 'NOT', a => 1 - a, 'переворачивает: 0 в 1, 1 в 0', 'F = ¬A'], nand: ['И-НЕ', 'NAND', (a, b) => 1 - (a & b), '0 только когда на всех входах 1', 'F = ¬(A · B)'], nor: ['ИЛИ-НЕ', 'NOR', (a, b) => 1 - (a | b), '1 только когда на всех входах 0', 'F = ¬(A + B)'], xor: ['Исключающее ИЛИ', 'XOR', (a, b) => a ^ b, '1, если входы разные', 'F = A ⊕ B'], xnor: ['Исключающее ИЛИ-НЕ', 'XNOR', (a, b) => 1 - (a ^ b), '1, если входы одинаковые', 'F = ¬(A ⊕ B)'] }; let g = 'and', a = 1, b = 0;
      live(e, () => { const [n, en, f, say, F] = G[g], u = g === 'not', R = u ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]]; return `<div class="trh"><label>Элемент<select data-s="g">${Object.entries(G).map(([k, x]) => `<option value="${k}" ${k === g ? 'selected' : ''}>${x[0]} (${x[1]})</option>`).join('')}</select></label></div><div class="gtr"><div class="gin">${sw('a', a, 'A')}${u ? '' : sw('b', b, 'B')}</div><img src="img/gate-${g}.svg" alt="Элемент ${n}"><div class="lmp ${f(a, b) ? 'v1' : ''}">F = ${f(a, b)}</div></div><p>${n}: ${say}. <b>${F}</b></p><h3>Таблица истинности</h3>${tbl(u ? ['A', 'F'] : ['A', 'B', 'F'], R.map(r => [...r, `<b>${f(...r)}</b>`]), u ? a : a * 2 + b)}`; }, (k, v) => { snd('tick'); if (k === 'g') g = v; if (k === 'a') a ^= 1; if (k === 'b') b ^= 1; });
    },

    kk(e) {
      let n = 3, S = new Set([1, 3, 5, 7, 6]); const GR = [0, 1, 3, 2], NM = 'ABCD', CL = ['#d8452e', '#2f7fc1', '#1b9a5a', '#b9770e', '#8e44ad', '#0f8b8d', '#c2185b', '#5d6d7e'];
      /* склейка: импликанта это маска переменных, которые остались, и их значения */
      const term = ([m, v]) => { let s = []; for (let i = 0; i < n; i++) { const b = n - 1 - i; if (m >> b & 1) s.push((v >> b & 1 ? '' : '¬') + NM[i]); } return s.join('·') || '1'; }, cov = ([m, v]) => [...Array(1 << n).keys()].filter(x => (x & m) === v);
      const least = () => {
        const all = []; for (let m = 0; m < 1 << n; m++) for (let v = 0; v < 1 << n; v++) if ((v & m) === v && cov([m, v]).every(x => S.has(x))) all.push([m, v]); const pr = all.filter(p => !all.some(q => q !== p && (q[0] & p[0]) === q[0] && q[0] !== p[0] && (p[1] & q[0]) === q[1])); const C = pr.map(cov), need = [...S], lit = p => p[0].toString(2).split('1').length - 1; let best = null;
        const go = (left, use, from) => { if (best && use.length >= best.length && !(use.length === best.length && !left.length)) return; if (!left.length) { const w = u => u.reduce((s, i) => s + lit(pr[i]), 0); if (!best || use.length < best.length || w(use) < w(best)) best = use; return; } const x = left[0]; pr.forEach((_, i) => { if (C[i].includes(x)) go(left.filter(y => !C[i].includes(y)), [...use, i]); }); }; go(need, []); return (best || []).map(i => pr[i]);
      };
      const mint = x => [...Array(n).keys()].map(i => (x >> n - 1 - i & 1 ? '' : '¬') + NM[i]).join('·');
      live(e, () => {
        const rows = n === 4 ? GR : [0, 1], cb = 2, G = least(), rn = NM.slice(0, n - 2), at = (r, c) => r << cb | c, w = n - 2;
        return `<div class="trh"><label>Переменных<select data-s="n"><option value="3" ${n === 3 ? 'selected' : ''}>3 (A, B, C)</option><option value="4" ${n === 4 ? 'selected' : ''}>4 (A, B, C, D)</option></select></label><button data-b="r">Случайная</button><button data-b="c">Очистить</button></div><p>Нажимай на клетки: 0 станет 1.</p><div class="tw"><table class="krn"><tr><th>${rn} \\ ${NM.slice(n - 2, n)}</th>${GR.map(c => `<th>${bin(c, 2)}</th>`).join('')}</tr>${rows.map(r => `<tr><th>${bin(r, w)}</th>${GR.map(c => { const x = at(r, c); return `<td><button data-b="${x}" class="${S.has(x) ? 'v1' : ''}" aria-label="набор ${bin(x, n)}: ${S.has(x) ? 1 : 0}">${S.has(x) ? 1 : 0}<i>${G.map((p, i) => cov(p).includes(x) ? `<u style="background:${CL[i % 8]}"></u>` : '').join('')}</i></button></td>`; }).join('')}</tr>`).join('')}</table></div>
          ${!S.size ? good('Единиц нет: <b>F = 0</b>') : S.size === 1 << n ? good('Везде единицы: <b>F = 1</b>') : `<h3>Группы единиц</h3><ul class="grl">${G.map((p, i) => { const k = cov(p).length, out = [...Array(n).keys()].filter(i => !(p[0] >> n - 1 - i & 1)).map(i => NM[i]); return `<li><u style="background:${CL[i % 8]}"></u><span>${k === 1 ? 'одна клетка, склеить не с чем' : `группа из ${k}: ${out.length > 1 ? `меняются ${out.join(' и ')}, они` : `меняется ${out[0]}, она`} сокраща${out.length > 1 ? 'ются' : 'ется'}`}, остаётся <b>${term(p)}</b></span></li>`; }).join('')}</ul>${good(`Короткая запись: <b>F = ${G.map(term).join(' + ')}</b>`)}<p class="sm1">До упрощения (СДНФ), по одному минтерму на каждую единицу: F = ${[...S].sort((a, b) => a - b).map(mint).join(' + ')}</p>`}`;
      }, (k, v) => { snd('tick'); if (k === 'n') { n = +v; S = new Set(n === 3 ? [1, 3, 5, 7, 6] : [0, 2, 8, 10, 5, 7, 13]); } else if (k === 'c') S.clear(); else if (k === 'r') S = new Set([...Array(1 << n).keys()].filter(() => Math.random() < .5)); else S.has(+k) ? S.delete(+k) : S.add(+k); });
    },

    ds(e) {
      const v = { a2: 1, a1: 0, a0: 1, d0: 0, d1: 1, d2: 1, d3: 0, s1: 1, s0: 0, a: 1, b: 0, c: 1 }, inv = (n, x) => (x ? '' : '¬') + n;
      live(e, () => { const y = v.a2 * 4 + v.a1 * 2 + v.a0, m = v.s1 * 2 + v.s0, s = v.a + v.b + v.c; return `<p>Нажимай на биты.</p><h3>Дешифратор 3 → 8</h3><div class="gin rw1">${sw('a2', v.a2, 'A2')}${sw('a1', v.a1, 'A1')}${sw('a0', v.a0, 'A0')}</div>${cells([...Array(8)].map((_, i) => i === y ? 1 : 0).join(''), [...Array(8)].map((_, i) => 'Y' + i), i => i === y ? 'gr' : '')}<p>Код ${v.a2}${v.a1}${v.a0} это ${y}, поэтому включился только выход <b>Y${y}</b> = ${inv('A2', v.a2)}·${inv('A1', v.a1)}·${inv('A0', v.a0)}</p>
        <h3>Мультиплексор 4 → 1</h3><div class="gin rw1">${[0, 1, 2, 3].map(i => sw('d' + i, v['d' + i], i === m ? `<b class="pk">D${i}</b>` : 'D' + i)).join('')}<span class="sep"></span>${sw('s1', v.s1, 'S1')}${sw('s0', v.s0, 'S0')}</div><p>Адрес ${v.s1}${v.s0} это ${m}, поэтому на выход идёт вход D${m}: <b>Y = ${v['d' + m]}</b></p>
        <h3>Полный сумматор</h3><div class="gin rw1">${sw('a', v.a, 'A')}${sw('b', v.b, 'B')}${sw('c', v.c, 'Cin')}</div><p>${v.a} + ${v.b} + ${v.c} = ${s} = ${bin(s, 2)} в двоичной. Младшая цифра это S, старшая это перенос.</p>${good(`<b>S = ${s & 1}, Cout = ${s >> 1}</b>`)}<p class="sm1">S = A ⊕ B ⊕ Cin, Cout = A·B + Cin·(A ⊕ B)</p>`; }, k => { v[k] ^= 1; snd('tick'); });
    },

    tg(e) {
      const K = { rs: ['RS', ['S', 'R'], 'Q = S + ¬R·Q', 'S ставит 1, R сбрасывает в 0. Вместе нельзя.'], d: ['D', ['D'], 'Q = D', 'По такту запоминает то, что на входе D.'], jk: ['JK', ['J', 'K'], 'Q = J·¬Q + ¬K·Q', 'J ставит 1, K сбрасывает, вместе переключают.'], t: ['T', ['T'], 'Q = T ⊕ Q', 'При T = 1 каждый такт переключает.'] }; let k = 'jk', v = [1, 1], q = 0, H = [], no = 0;
      const step = () => { const [a, b] = v, p = q; let t; no = 0; if (k === 'rs') { if (a && b) { no = 1; q = 0; t = 'запрещено: оба выхода стали 0'; } else if (a) { q = 1; t = 'установка в 1'; } else if (b) { q = 0; t = 'сброс в 0'; } else t = 'хранит'; } else if (k === 'd') { q = a; t = a === p ? 'запомнил то же самое' : 'запомнил D'; } else if (k === 'jk') { q = a && b ? 1 - q : a ? 1 : b ? 0 : q; t = a && b ? 'переключение' : a ? 'установка в 1' : b ? 'сброс в 0' : 'хранит'; } else { q = a ? 1 - q : q; t = a ? 'переключение' : 'хранит'; } H.unshift([H.length + 1, ...v.slice(0, K[k][1].length), p, `<b>${no ? '−' : q}</b>`, t]); };
      live(e, () => { const [n, X, F, say] = K[k]; return `<div class="trh"><label>Триггер<select data-s="k">${Object.entries(K).map(([i, x]) => `<option value="${i}" ${i === k ? 'selected' : ''}>${x[0]}${i === 'rs' ? ' на ИЛИ-НЕ' : ''}</option>`).join('')}</select></label></div><p>${say} <b>${F}</b></p><div class="gtr"><div class="gin">${X.map((x, i) => sw('i' + i, v[i], x)).join('')}</div><div class="chip">${n}</div><div class="gin"><div class="lmp ${q && !no ? 'v1' : ''}">Q = ${q}</div><div class="lmp ${no || q ? '' : 'v1'}">¬Q = ${no ? 0 : 1 - q}</div></div></div><div class="nv lft"><button data-b="go">${k === 'rs' ? 'Подать на входы' : 'Тактовый импульс'}</button><button class="o" data-b="z">Сначала</button></div>${no ? bad('S = R = 1: оба выхода равны 0. Что будет, когда снимут оба сигнала, предсказать нельзя.') : ''}${H.length ? tbl(['№', ...X, 'было Q', 'стало Q', 'что произошло'], H.slice(0, 8), 0) : ''}`; }, (b, x) => { if (b === 'k') { k = x; v = [1, k === 'jk' ? 1 : 0]; q = 0; H = []; no = 0; } else if (b === 'go') { step(); return snd(no ? 'bad' : 'ok'); } else if (b === 'z') { q = 0; H = []; no = 0; } else v[+b[1]] ^= 1; snd('tick'); });
    },

    sc(e) {
      let M = 8, up = 1, c = 0, H = [0], note = '', f = 8; const N = () => Math.max(1, Math.ceil(Math.log2(M)));
      live(e, () => {
        const n = N(), pw = 1 << n === M, h = H.slice(-17), W = 30, wave = (l, g) => `<g transform="translate(0 ${l * 34})"><text x="0" y="22">Q${l}</text><path d="${h.map((x, i) => { const y = x >> l & 1 ? 6 : 26, X = 34 + i * W; return i ? `L${X} ${y}L${X + W} ${y}` : `M${X} ${y}L${X + W} ${y}`; }).join('')}"/></g>`;
        return `<div class="trh"><label>Модуль счёта<select data-s="M">${[...Array(15)].map((_, i) => `<option ${i + 2 === M ? 'selected' : ''}>${i + 2}</option>`).join('')}</select></label><label>Считает<select data-s="up"><option value="1" ${up ? 'selected' : ''}>вверх</option><option value="0" ${up ? '' : 'selected'}>вниз</option></select></label><label>На входе<select data-s="f">${[1, 2, 4, 8, 16, 32, 64].map(x => `<option value="${x}" ${x === f ? 'selected' : ''}>${x} МГц</option>`).join('')}</select></label></div><p>Нужно триггеров: <b>${n}</b>, потому что ${n > 1 ? `2<sup>${n - 1}</sup> = ${1 << n - 1} мало, а ` : ''}2<sup>${n}</sup> = ${1 << n}${pw ? ' ровно' : ' хватает'}.${pw ? '' : ` Лишних состояний: ${(1 << n) - M}.`}</p>
          <div class="ctr">${cells(bin(c, n), [...Array(n)].map((_, i) => 'Q' + (n - 1 - i)), i => bin(c, n)[i] === '1' ? 'gr' : '')}<span>= ${c}</span></div><div class="nv lft"><button data-b="go">Импульс</button><button class="o" data-b="z">Сбросить в 0</button></div><p>${note || 'Подай импульс: число изменится на 1.'}</p><div class="tw"><svg class="wv" viewBox="0 0 ${34 + 17 * W} ${n * 34}" style="max-width:${34 + 17 * W}px" role="img" aria-label="Временная диаграмма">${[...Array(n)].map((_, i) => wave(i)).join('')}</svg></div>
          <h3>Частота на выходах</h3><p>${pw ? `Каждый триггер делит на 2: ${[...Array(n)].map((_, i) => `Q${i}: ${ru(f / (2 << i))} МГц`).join(', ')}` : `Старший разряд повторяется раз в ${M} импульсов: ${f} : ${M} = ${ru(f / M)} МГц`}</p>`;
      }, (k, v) => {
        if (k === 'go') { const n = N(), p = c; if (up) { c = (c + 1) % M; note = c ? `${bin(p, n)} + 1 = ${bin(c, n)}` : 1 << n === M ? `После ${bin(p, n)} все разряды обнулились, счёт пошёл заново.` : `Код ${bin(M, n)} сразу сбрасывает счётчик. Число ${M} не показываем, снова 0.`; } else { c = (c - 1 + M) % M; note = p ? `${bin(p, n)} − 1 = ${bin(c, n)}` : `После нуля счёт вниз начинается с ${M - 1}.`; } H.push(c); return snd('tick'); }
        if (k === 'f') f = +v; else { if (k === 'M') M = +v; if (k === 'up') up = +v; c = 0; H = [0]; note = ''; } snd('tick');
      });
    },

    pr(e) {
      let a = 7, b = 5, s = 0; const P = ['LOAD R1, [100]', 'LOAD R2, [101]', 'ADD R1, R2', 'STORE [200], R1'];
      const st = () => { const x = { PC: 0, IR: 'пусто', R1: 0, R2: 0, m: '', t: 'Нажимай «Шаг»: процессор берёт команду, расшифровывает и выполняет.', ch: [] }; for (let i = 0; i < s; i++) { const k = Math.floor(i / 3), w = i % 3; x.ch = []; if (!w) { x.IR = P[k]; x.PC = k + 1; x.ch = ['IR', 'PC']; x.t = `<b>Выборка.</b> Берём команду по адресу ${k} в IR. PC сразу показывает на следующую: ${k + 1}.`; } else if (w === 1) x.t = `<b>Расшифровка.</b> Устройство управления видит: ${['прочитать число из памяти по адресу 100 в R1', 'прочитать число из памяти по адресу 101 в R2', 'сложить R1 и R2, работать будет АЛУ', 'записать R1 в память по адресу 200'][k]}.`; else { if (k === 0) x.R1 = a; if (k === 1) x.R2 = b; if (k === 2) x.R1 = a + b; if (k === 3) x.m = a + b; x.ch = [['R1'], ['R2'], ['R1'], ['m']][k]; x.t = `<b>Выполнение.</b> ${[`R1 = ${ru(a)}`, `R2 = ${ru(b)}`, `АЛУ: ${ru(a)} + ${b < 0 ? `(${ru(b)})` : b} = ${ru(a + b)}. Ответ встал в R1, а R2 не изменился`, `в ячейке 200 теперь ${ru(a + b)}`][k]}.`; } } return x; };
      const draw = () => {
        const x = st(), k = s ? Math.floor((s - 1) / 3) : -1, r = (n, v) => `<div class="rg${x.ch.includes(n) ? ' ch' : ''}"><i>${n}</i><b>${typeof v === 'number' ? ru(v) : v}</b></div>`;
        $('.tro', e).innerHTML = `<div class="cpu"><div><h3>Программа</h3>${tbl(['Адрес', 'Команда'], P.map((c, i) => [i, c]), k)}</div><div><h3>Процессор</h3><div class="rgs">${r('PC', x.PC)}${r('IR', x.IR)}${r('R1', x.R1)}${r('R2', x.R2)}</div></div><div><h3>Память</h3>${tbl(['Адрес', 'Число'], [[100, ru(a)], [101, ru(b)], [200, x.m === '' ? '' : `<b>${ru(x.m)}</b>`]], x.ch.includes('m') ? 2 : -1)}</div></div><p class="say1">${x.t}</p><div class="nv lft"><button data-go ${s >= 12 ? 'disabled' : ''}>${s >= 12 ? 'Программа закончилась' : `Шаг ${s + 1} из 12`}</button><button class="o" data-bk ${s ? '' : 'disabled'}>Назад</button><button class="o" data-z ${s ? '' : 'disabled'}>Сначала</button></div>`;
        const on = (q, f) => $(q, e).onclick = () => { f(); snd('tick'); draw(); }; on('[data-go]', () => s++); on('[data-bk]', () => s--); on('[data-z]', () => s = 0);
      };
      e.innerHTML = `<div class="trh"><label>Число по адресу 100<input data-k="a" value="7" inputmode="numeric" autocomplete="off"></label><label>по адресу 101<input data-k="b" value="5" inputmode="numeric" autocomplete="off"></label></div><div class="tro"></div>`; e.oninput = ev => { const v = parseInt(ev.target.value.replace('−', '-')); ev.target.classList.toggle('bad', isNaN(v) || Math.abs(v) > 9999); if (isNaN(v) || Math.abs(v) > 9999) return; if (ev.target.dataset.k === 'a') a = v; else b = v; s = 0; draw(); }; draw();
    },

    st(e) {
      let S = [], t = 'SP показывает на вершину стека. Сейчас стек пуст.', got = ''; const top = 0x100;
      const draw = () => {
        const sp = top - S.length * 2, R = []; for (let i = 0; i <= 6; i++) { const ad = top - i * 2, v = i ? S[i - 1] : undefined; R.push([`${hx(ad)}h`, i ? v === undefined ? '' : `<b>${hx(v)}</b>` : 'дно стека', ad === sp ? '<b class="pk">← SP</b>' : '']); }
        $('.tro', e).innerHTML = `<div class="cpu"><div><h3>Стек в памяти</h3>${tbl(['Адрес', 'Число', ''], R, S.length)}</div><div class="wd"><h3>Регистры</h3><div class="rgs"><div class="rg ch"><i>SP</i><b>${hx(sp)}h</b></div><div class="rg"><i>BX</i><b>${got === '' ? 'пусто' : hx(got) + 'h'}</b></div></div><p>${t}</p></div></div>`; $('[data-pu]', e).disabled = S.length >= 6; $('[data-po]', e).disabled = !S.length;
      };
      e.innerHTML = `<div class="trh"><label>AX<input data-k="v" value="1234" maxlength="5" autocomplete="off" spellcheck="false"></label><button data-pu>PUSH AX</button><button data-po>POP BX</button></div><div class="tro"></div>`; const inp = $('input', e), val = () => { const s = inp.value.trim().replace(/h$/i, ''), ok = /^[0-9a-f]{1,4}$/i.test(s); inp.classList.toggle('bad', !ok); return ok ? parseInt(s, 16) : null; }; inp.oninput = val;
      $('[data-pu]', e).onclick = () => { const v = val(); if (v === null) { t = 'В AX помещается число от 0000 до FFFF.'; snd('bad'); return draw(); } const p = top - S.length * 2; S.push(v); t = `PUSH: сначала SP уменьшился на 2 (${hx(p)}h − 2 = ${hx(p - 2)}h), потом число ${hx(v)}h записалось по этому адресу.${S.length === 6 ? ' Больше строк здесь не рисуем, снимай через POP.' : ''}`; snd('tick'); inp.value = hx(rnd(0, 65535)); draw(); };
      $('[data-po]', e).onclick = () => { const p = top - S.length * 2; got = S.pop(); t = `POP: сначала прочитали ${hx(got)}h по адресу ${hx(p)}h, потом SP увеличился на 2 (${hx(p + 2)}h). Сняли то, что положили последним.`; snd('ok'); draw(); }; draw();
    },

    am: e => form(e, [{ l: 'Hit Time, нс', k: 't', v: 2, a: 0, b: 1000 }, { l: 'Hit Rate, %', k: 'h', v: 95, a: 0, b: 100 }, { l: 'Miss Penalty, нс', k: 'p', v: 40, a: 0, b: 100000 }], ({ t, h, p }) => {
      const m = 100 - h, r = t + m / 100 * p; return `<h3>1. Доля промахов</h3><p>Miss Rate = 100% − ${ru(h)}% = ${ru(m)}% = ${ru(m / 100, 6)}</p><h3>2. Формула</h3><p>AMAT = Hit Time + Miss Rate · Miss Penalty</p><h3>3. Подставляем</h3><p>AMAT = ${ru(t)} + ${ru(m / 100, 6)} · ${ru(p)} = ${ru(t)} + ${ru(m / 100 * p)}</p>${good(`<b>AMAT = ${ru(r)} нс</b>`)}<h3>Проверка на 100 обращениях</h3><p>${ru(h)} попаданий по ${ru(t)} нс и ${ru(m)} промахов по ${ru(t + p)} нс. Всего ${big3(h * t + m * (t + p))} нс, в среднем ${ru(r)} нс.</p>`;
    }, () => ({ t: one([.8, 1, 2, 3, 4]), h: one([80, 90, 92, 95, 98, 99]), p: one([20, 40, 50, 80, 100]) })),

    dd: e => form(e, [{ l: 'Память DDR', k: 'm', v: 3200, a: 100, b: 20000, int: 1, w: 92 }, { l: 'Каналов', k: 'n', v: 1, o: [[1, '1'], [2, '2'], [4, '4']] }, { l: 'CL', k: 'c', v: 16, a: 1, b: 100, int: 1, w: 62 }, { l: 'tRCD', k: 'd', v: 18, a: 1, b: 100, int: 1, w: 62 }, { l: 'tRP', k: 'p', v: 18, a: 1, b: 100, int: 1, w: 62 }], ({ m, n, c, d, p }) => {
      const tk = 2000 / m, r = (l, s, x) => [l, s, `<b>${x}</b>`, `${ru(x * tk, 2)} нс`]; return `<h3>1. Частота</h3><p>${big3(m)} это миллионы передач в секунду. За один такт их две, поэтому частота ${big3(m)} : 2 = <b>${big3(m / 2)} МГц</b></p><h3>2. Пропускная способность</h3><p>Шина 64 бита это 8 байт. ${big3(m)} · 8${n > 1 ? ` · ${n} канала` : ''} = <b>${big3(m * 8 * n)} МБ/с</b> = ${ru(m * 8 * n / 1000, 2)} ГБ/с</p><h3>3. Один такт</h3><p>2000 : ${big3(m)} = <b>${ru(tk)} нс</b></p><h3>4. Сколько ждать данные</h3>${tbl(['Что со строкой', 'Считаем', 'Тактов', 'Время'], [r('нужная уже открыта', `CL = ${c}`, c), r('строки закрыты', `tRCD + CL = ${d} + ${c}`, d + c), r('открыта другая', `tRP + tRCD + CL = ${p} + ${d} + ${c}`, p + d + c)])}${good(`Задержка CAS: ${c} · ${ru(tk)} = <b>${ru(c * tk, 2)} нс</b>`)}`;
    }, () => one([{ m: 1600, c: 11, d: 11, p: 11 }, { m: 2400, c: 15, d: 15, p: 15 }, { m: 2666, c: 19, d: 19, p: 19 }, { m: 3200, c: 16, d: 18, p: 18 }, { m: 3600, c: 18, d: 22, p: 22 }, { m: 4800, c: 40, d: 39, p: 39 }, { m: 6000, c: 30, d: 38, p: 38 }])),

    fa: e => form(e, [{ l: 'Сегмент', k: 's', v: 0x1234, a: 0, b: 65535, hex: 1 }, { l: 'Смещение', k: 'o', v: 0x5678, a: 0, b: 65535, hex: 1 }], ({ s, o }) => {
      const x = s * 16, r = x + o, w = r > 0xFFFFF, n = w ? 6 : 5, row = (l, t, c = '') => `<em>${l}</em>${t.padStart(6, ' ').split('').map(t => t === ' ' ? '<b class="no"></b>' : `<b class="${c}">${t}</b>`).join('')}`, D = []; let k = 0; for (let i = 0; i < 5; i++) { const a = x >> 4 * i & 15, b = o >> 4 * i & 15, q = a + b + k, dg = v => v.toString(16).toUpperCase(); D.push(`${dg(a)} + ${dg(b)}${k ? ' + 1' : ''} = ${q > 15 ? `${q} в десятичной, пишем ${dg(q - 16)}, один в уме` : dg(q)}`); k = q > 15 ? 1 : 0; }
      return `<h3>1. Сегмент умножаем на 16</h3><p>В шестнадцатеричной записи это просто ноль справа: ${hx(s)}h → <b>${hx(x, 5)}h</b></p><h3>2. Прибавляем смещение</h3><div class="adt six">${row('сегмент', hx(x, 5))}${row('смещение', hx(o))}${row('сумма', hx(r, n), 'gr')}</div><ul class="stl">${D.map(t => `<li>${t}</li>`).join('')}</ul>${good(`Физический адрес: <b>${hx(r, n)}h</b>`)}${w ? '<p>Получилось больше FFFFFh. У 8086 только 20 линий адреса, старшая единица теряется: на шине будет <b>' + hx(r & 0xFFFFF, 5) + 'h</b>.</p>' : ''}`;
    }, () => ({ s: rnd(0x100, 0xEFFF), o: rnd(0, 0xFFFF) })),

    hm(e) {
      let d = [1, 0, 1, 1], br = 0; const G = [[1, [1, 3, 5, 7]], [2, [2, 3, 6, 7]], [4, [4, 5, 6, 7]]];
      const draw = () => {
        const c = [0, 0, 0, d[0], 0, d[1], d[2], d[3]]; c[1] = c[3] ^ c[5] ^ c[7]; c[2] = c[3] ^ c[6] ^ c[7]; c[4] = c[5] ^ c[6] ^ c[7]; const ok = c.slice(1).join(''); if (br) c[br] ^= 1; const S = G.map(([p, g]) => [p, g, g.reduce((s, i) => s + c[i], 0)]), no = S.filter(x => x[2] % 2).map(x => x[0]), P = i => [1, 2, 4].includes(i), nn = [1, 2, 3, 4, 5, 6, 7];
        e.innerHTML = `<div class="trh"><span>Данные, нажми на бит:</span><div class="bt8 dt">${d.map((x, i) => `<button data-d="${i}">${x}</button>`).join('')}</div><button data-r>Случайные</button></div><h3>Код целиком. Нажми на любой бит, чтобы сломать его</h3><div class="hmt"><i></i>${nn.map(i => `<i class="${P(i) ? 'cp' : ''}">${i}</i>`).join('')}<i></i><em>код</em>${nn.map(i => `<button data-b="${i}" class="${i === br ? 'xx' : P(i) ? 'or' : 'bl'}">${c[i]}</button>`).join('')}<span></span>${S.map(([p, g, s]) => `<em>P${p}</em>${nn.map(i => g.includes(i) ? `<b class="${P(i) ? 'or' : ''}">${c[i]}</b>` : '<b class="no"></b>').join('')}<span class="${s % 2 ? 'er' : 'ok'}">единиц ${s}: ${s % 2 ? 'ошибка' : 'верно'}</span>`).join('')}</div>${br ? `${bad(`Не сошлись группы ${no.join(', ')}. ${no.length > 1 ? `Складываем номера: ${no.join(' + ')} = ${br}. ` : ''}Ошибка в бите <b>${br}</b>, меняем его обратно: <b>${ok}</b>`)}<div class="nv"><button data-f>Исправить</button></div>` : good(`Во всех группах единиц чётное число, ошибки нет. Код: <b>${ok}</b>`)}`;
        $$('[data-d]', e).forEach(b => b.onclick = () => { d[b.dataset.d] ^= 1; br = 0; snd('tick'); draw(); }); $$('[data-b]', e).forEach(b => b.onclick = () => { br = br === +b.dataset.b ? 0 : +b.dataset.b; snd(br ? 'bad' : 'ok'); draw(); }); $('[data-r]', e).onclick = () => { d = d.map(() => rnd(0, 1)); br = 0; snd('tick'); draw(); }; const f = $('[data-f]', e); if (f) f.onclick = () => { br = 0; snd('ok'); draw(); };
      }; draw();
    },

    sh: e => form(e, [{ l: 'Ширина', k: 'w', v: 64, o: [8, 16, 32, 64, 128].map(x => [x, x + ' бит']) }, { l: 'Частота, МГц', k: 'f', v: 200, a: 1, b: 100000 }, { l: 'Передач за такт', k: 'n', v: 2, o: [[1, '1'], [2, '2'], [4, '4'], [8, '8']] }], ({ w, f, n }) => {
      const r = w / 8 * f * n; return `<h3>1. Биты в байты</h3><p>${w} бит : 8 = <b>${w / 8} Б</b> за одну передачу</p><h3>2. Умножаем на частоту и передачи</h3><p>${w / 8} · ${big3(f)} · ${n} = <b>${big3(r)} МБ/с</b></p>${good(`Пропускная способность: <b>${big3(r)} МБ/с</b>${r >= 1000 ? ` = ${ru(r / 1000, 3)} ГБ/с` : ''}`)}<p>В мегабитах в 8 раз больше: ${big3(r * 8)} Мбит/с. Не перепутай МБ и Мбит.</p>`;
    }, () => ({ w: one([8, 16, 32, 64]), f: one([33, 66, 100, 133, 200, 400, 800]), n: one([1, 2, 4]) })),

    ir(e) {
      const DV = ['системный таймер', 'клавиатура', 'второй контроллер', 'порт COM2', 'порт COM1', 'порт LPT2', 'дисковод', 'принтер']; let Q = new Set([7, 1]), F = 1, C = [], log = []; const nm = x => x === 'n' ? 'NMI' : 'IRQ' + x, vec = x => x === 'n' ? 2 : 8 + x, say = t => { log.unshift(t); };
      const step = () => {
        const inN = C.includes('n'); if (Q.has('n') && !inN) { Q.delete('n'); C.push('n'); return say(`<b>NMI</b> запретить нельзя, IF на него не действует. Вектор 2, адрес вектора 2 · 4 = 8h.`); }
        if (C.length) { const x = C.pop(); return say(`${nm(x)} обработан. Команда IRET достаёт из стека IP, CS, FLAGS: процессор возвращается ${C.length ? 'к обработчику ' + nm(C[C.length - 1]) : 'в программу'}.`); }
        const P = [...Q].filter(x => x !== 'n').sort((a, b) => a - b); if (!P.length) return say('Запросов нет, процессор выполняет программу.'); if (!F) return say(`IF = 0: ${P.map(nm).join(', ')} ${P.length > 1 ? 'ждут' : 'ждёт'}. Разреши прерывания командой STI.`);
        const x = P[0]; Q.delete(x); C.push(x); say(`<b>${nm(x)}, ${DV[x]}</b>${P.length > 1 ? `: у него самый высокий приоритет, ${P.slice(1).map(nm).join(', ')} ${P.length > 2 ? 'ждут' : 'ждёт'}` : ''}. FLAGS, CS, IP ушли в стек. Вектор 8 + ${x} = ${vec(x)}, его адрес ${vec(x)} · 4 = ${vec(x) * 4} = ${(vec(x) * 4).toString(16).toUpperCase()}h.`);
      };
      live(e, () => { const now = C[C.length - 1]; return `<p>Нажми на устройство, чтобы оно попросило внимания. Чем меньше номер, тем выше приоритет.</p><div class="irq">${DV.map((n, i) => `<button data-b="${i}" class="${now === i ? 'nw' : Q.has(i) ? 'v1' : ''}"><b>IRQ${i}</b><span>${n}</span><i>${now === i ? 'выполняется' : Q.has(i) ? 'ждёт' : ''}</i></button>`).join('')}<button data-b="n" class="${now === 'n' ? 'nw' : Q.has('n') ? 'v1' : ''}"><b>NMI</b><span>сбой памяти</span><i>${now === 'n' ? 'выполняется' : Q.has('n') ? 'ждёт' : ''}</i></button></div><div class="nv lft"><button data-b="go">Дальше</button><button class="o" data-b="f">${F ? 'CLI: запретить (сейчас IF = 1)' : 'STI: разрешить (сейчас IF = 0)'}</button><button class="o" data-b="z">Сначала</button></div><p class="say1">Сейчас: <b>${now === undefined ? 'идёт программа' : 'обработчик ' + nm(now)}</b></p>${log.length ? `<ul class="stl lg">${log.slice(0, 6).map(t => `<li>${t}</li>`).join('')}</ul>` : ''}`; },
        k => { if (k === 'go') step(); else if (k === 'f') { F ^= 1; say(F ? 'STI: IF = 1, прерывания разрешены.' : 'CLI: IF = 0, маскируемые прерывания запрещены.'); } else if (k === 'z') { Q = new Set([7, 1]); F = 1; C = []; log = []; } else { const x = k === 'n' ? k : +k; if (!C.includes(x)) Q.has(x) ? Q.delete(x) : Q.add(x); } snd('tick'); });
    }
  };
})();

/* лекция целиком: рассказ кота по частям, ниже полный текст */
function lecture(z) {
  if ($('#lec')) return; stop(); bar();
  const d = el(`<dialog id="lec" aria-label="Лекция"><div class="lh"><b>Тема ${T}. ${TT[T - 1]}</b><button data-x aria-label="Закрыть"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="lb"><h2>Простыми словами</h2>${M.STOPS.map((z, i) => `<h3 data-z="${i}">${i + 1}. ${esc(z.t)}</h3><p>${z.l().map(x => x.s.c).filter(Boolean).join(' ')}</p>${z.m ? `<ul class="cl">${z.m.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}`).join('')}${M.LEC.map(x => `<h2>${esc(x[1])}</h2>${md(x[2])}`).join('')}</div></dialog>`);
  document.body.append(d); d.showModal(); d.onclose = () => d.remove(); $('[data-x]', d).onclick = () => d.close(); d.onclick = e => { if (e.target === d) d.close(); }; if (z > 0) { const h = $(`[data-z="${z}"]`, d), b = $('.lb', d); b.scrollTop = h.offsetTop - b.offsetTop - 8; }
}
$('#bk').onclick = () => lecture(L[at].z);
{ const b = $('#mu'), d = () => b.setAttribute('aria-pressed', !SET.mute); b.onclick = () => { SET.mute ^= 1; AU.muted = !!SET.mute; saveSet(); d(); }; d(); }
/* голос поменяли в студии (другая вкладка или кнопка «назад»): берём новый */
const resync = () => { try { const { vo, voice, sp, fx } = JSON.parse(localStorage.getItem('dom-tur-set') || '{}'); if (vo) Object.assign(SET, { vo, voice, sp, fx: ZVUK.fix(fx) }); CL.clear(); if ($('.vb input')) bar(); } catch (e) {} };
addEventListener('storage', e => { if (e.key === 'dom-tur-set') resync(); }); addEventListener('pageshow', e => { if (e.persisted) resync(); });
addEventListener('pagehide', hush); document.addEventListener('visibilitychange', () => { if (document.hidden && V.on) { stop(); bar(); } });
VOK = window.SAIT ? { golosa: ['xenia'], studia: false } : await fetch('golos', { headers: { 'X-Kot': '1' } }).then(r => r.ok ? r.json() : 0, () => 0); /* какие голоса есть на этом компьютере */ if (VOK && !VOK.golosa.length) VOK = 0; if (VOK && !VOK.golosa.includes(SET.vo)) SET.vo = VOK.golosa[0];
window.TUR = { near: e => { const li = PG && !PV && TAB === 'um' && e?.closest('li[data-u]'), b = PG && !PV && TAB === 'um' && e?.closest('.tst'), t = +(li || b || A).closest('.tm')?.dataset.t; if (li) at1({ t, k: 'um', n: +li.dataset.u }); else if (b) at1({ t, k: 'test', n: +(e.closest('.c1') || $('.c1', b)).dataset.q }); }, AU, voices, L: () => L, at: () => at, S: () => S, SS: () => SS, Z: () => Z, M: () => M, T: () => T, TT, D: () => D, go, V, page, enter, land, home, mod, next, step, side, md, pg: () => PG, only: () => ONLY, stop: () => { stop(); if ($('.vb input')) bar(); },
  /* все фразы темы, которые кот может сказать: для записи голоса */
  vox: t => { const m = D[t - 1], o = new Set(), p = A => A.forEach(x => { x.t && o.add(x.t); x.x && [x.x.ok, x.x.no].forEach(y => y && o.add(y)); }); m.STOPS.forEach(z => { p(parts(z.l(), z.m)); p(plain(z.l())); }); m.UMK.forEach((_, u) => p(ufOf(t, m, u + 1).P)); m.TESTS.forEach((x, q) => x.v.forEach((_, j) => p(why(m, q + 1, j).P))); return [...o]; },
  cur: () => { if (!PG) { const o = L[at]; return { k: o.k, t: T, m: M, z: o.z, n: o.k === 'um' ? o.u : o.q, j: o.j, v: 1 }; } const c = CUR; return { k: c.k, t: c.t, m: D[c.t - 1], z: c.n && c.k !== 'fin' ? stopOf(c.t, c.k, c.n) : 0, n: c.n, j: jCur(c), tr: TAB === 'tre' && TRE ? TR.find(x => x[2] === TRE)[1] : '', tx: TAB === 'tre' && TRE ? ($('#d-tre .tr')?.innerText || '').replace(/\s+/g, ' ').slice(0, 900) : '' }; } };
{ const t = +new URLSearchParams(location.search).get('t'); await page(t && t !== CUR.t && t <= 15 ? { t, k: 'top' } : null); }
})();
