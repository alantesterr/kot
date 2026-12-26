'use strict';
/* Общие картинки для всех тем. Каждая функция отдаёт {steps}: steps[0] это вопрос без ответа, дальше решение по шагам. */
const re = (s, c, x = {}) => ({ ...s, c, ...x }), big = (t, y = 160, s = 60) => X('q', 260, y, t, { s, c: 'am' });
const wd = t => [...t].reduce((a, c) => a + (/[ .,:;!|'·()\[\]]/.test(c) ? .34 : /[MWШЩЖЮФМШЩЫшщжюмфы@]/.test(c) ? .8 : c !== c.toLowerCase() ? .73 : .57), 0);
function wrapL(t, w, s) { const o = []; ('' + t).split('\n').forEach(p => { let l = ''; p.split(' ').forEach(z => { const n = l ? l + ' ' + z : z; if (l && wd(n) * s > w) { o.push(l); l = z; } else l = n; }); o.push(l); }); return o; }
/* размер букв подбирается сам: самый крупный, при котором текст влезает */
function fitT(t, w, h, m = 22, lo = 12) { for (let s = m; ; s--) { const L = wrapL(t, w, s); if (s <= lo || Math.max(...L.map(wd)) * s <= w && L.length * s * 1.17 <= h) return [L.join('\n'), s]; } }
const P = (k, x, y, t, w, h, c = 'box', o = {}) => { const [a, s] = fitT(t, w - 8, h - 6, o.m); return { k, ty: 'b', x, y, t: a, w, h, s, c, ...o }; };
const TX = (k, x, y, t, w, h, c = '', o = {}) => { const [a, s] = fitT(t, w, h, o.m || 21); return { k, ty: 't', x, y, t: a, s, a: 'start', c, ...o }; };
const HD = (t, y = 28, m = 24) => t ? [TX('hd', 260, y, t, 496, 48, 'am', { a: 'middle', m })] : [];

/* короткий рассказ из готовой картинки: Q = {шаг: 'надпись кнопки' | [вопрос, ответы, ок, нет]} */
const lec = (V, c0, Q = {}, from = 0, to) => V.steps.slice(from, to).map((s, i) => { const q = Q[i], z = { s: !i && c0 ? re(s, c0) : s }; return typeof q === 'string' ? { ...z, b: q } : q ? { ...z, ask: q[0], a: q[1], ok: q[2], no: q[3] } : z; });

/* кто что делает: строки «имя: смысл», нужная загорается */
function who(h, R, on, cap, o = {}) {
  const n = R.length, top = h ? 58 : 10, H = Math.min(o.h || 66, (314 - top) / n), w1 = o.w || 168, y = i => top + H / 2 + i * H, A = [].concat(on);
  const F = (k, lit) => [...HD(h), ...R.flatMap(([a, b], i) => { const y1 = lit && A.includes(i), g = lit && !y1 ? ' ghost' : ''; return [P('n' + i, 10 + w1 / 2, y(i), a, w1, H - 8, y1 ? 'one' : 'hexc' + g, { m: o.m || 20 }), TX('m' + i, w1 + 26, y(i), k ? b : '?', 516 - w1 - 26, H - 6, (y1 ? 'am' : '') + g, { m: 20, d: k === 1 ? i * 380 : 0 })]; })];
  return { steps: [st('', F(0)), st(o.c || 'Вспомним, что есть что.', F(1)), st(cap, F(2, 1))] };
}
/* вычисление строчка за строчкой: L = [[слова кота, строка]] */
function calc(h, L, o = {}) {
  const n = L.length, top = h ? 74 : 20, H = Math.min(58, (308 - top) / n);
  const F = k => [...(h ? [TX('hd', 260, 38, h, 496, 62, 'am', { a: 'middle', m: 30 })] : []), ...L.slice(0, k).map(([, t], i) => TX('c' + i, 260, top + H / 2 + i * H, t, 500, H - 4, i === k - 1 ? k === n ? 'am' : '' : 'dim', { m: o.m || 30, a: 'middle' }))];
  return { steps: [st('', F(0)), ...L.map((l, i) => st(l[0], F(i + 1)))] };
}
/* полоски: R = [[имя, длина 0..1, подпись]] */
function bars(h, R, on, caps, o = {}) {
  const n = R.length, top = h ? 58 : 14, H = Math.min(66, (312 - top) / n), w1 = o.w || 150, W = 356 - w1 + (o.x || 0), y = i => top + H / 2 + i * H;
  const F = (k, lit) => [...HD(h), ...R.flatMap(([a, v, t], i) => { const y1 = lit && i === on, g = lit && !y1 ? ' ghost' : ''; return [TX('n' + i, 12, y(i), a, w1 - 8, H - 4, (y1 ? 'am' : '') + g, { m: 20 }), ...(k ? [G('b' + i, `<rect x="0" y="${-(H - 20) / 2}" width="${Math.max(5, W * v)}" height="${H - 20}" rx="5" class="br0 gro"/>`, { x: w1 + 8, y: y(i), c: (y1 ? 'bon' : 'boff') + g, d: k === 1 ? i * 350 : 0 }), TX('v' + i, w1 + 16 + Math.max(5, W * v), y(i), t, 500 - w1 - 16 - W * v, H - 4, (y1 ? 'am' : '') + g, { m: 20, d: k === 1 ? i * 350 + 300 : 0 })] : [])]; })];
  return { steps: [st('', F(0)), st(caps[0], F(1)), st(caps[1], F(2, 1))] };
}
/* таблица: H заголовки, R строки, o.w ширины, o.c(строка, столбец, текст) класс */
function tbl(p, x, y, H, R, o = {}) {
  const w = [].concat(o.w || 46), W = H.map((_, i) => w[Math.min(i, w.length - 1)]), S = W.reduce((a, b) => a + b, 0), X0 = i => x + W.slice(0, i).reduce((a, b) => a + b, 0) + W[i] / 2, h = o.h || 34;
  return [...H.map((t, c) => TX(p + 'h' + c, X0(c), y + h / 2, t, W[c] - 4, h, 'dim', { a: 'middle', m: o.hs || 20 })), G(p + 'l', `<path d="M${x} 0H${x + S}" class="ln"/>`, { y: y + h + 1 }),
    ...R.slice(0, o.n ?? R.length).flatMap((r, i) => r.map((v, c) => P(p + i + '_' + c, X0(c), y + h * (i + 1.5) + 4, v, W[c] - 2, h - 3, (o.c && o.c(i, c, v)) || 'pl', { m: o.s || 21, d: o.d ? o.d(i, c) : 0 })))];
}

/* схема: N = {имя: [x, y, w, h, текст, класс]}, L = [[откуда, куда, подпись, 'both'|'none']]. S = [[слова, {on, go, tx, set, lit, add, hide, ok, fade}]] */
function dia(sc, h, S, o = {}) {
  const [N, L] = sc, edge = ([a, b, t, m], i, s) => {
    const A = N[a], Z = N[b], lap = (p, q, u, v) => { const l = Math.max(p - q / 2, u - v / 2), r = Math.min(p + q / 2, u + v / 2); return r - l > 14 ? (l + r) / 2 : null; };
    let x1, y1, x2, y2; const vx = lap(A[0], A[2], Z[0], Z[2]), hy = lap(A[1], A[3], Z[1], Z[3]);
    if (vx !== null && hy === null) { const u = Z[1] > A[1] ? 1 : -1; x1 = x2 = vx; y1 = A[1] + u * A[3] / 2; y2 = Z[1] - u * Z[3] / 2; }
    else if (hy !== null) { const u = Z[0] > A[0] ? 1 : -1; y1 = y2 = hy; x1 = A[0] + u * A[2] / 2; x2 = Z[0] - u * Z[2] / 2; }
    else { const dx = Z[0] - A[0], dy = Z[1] - A[1], c = q => Math.min((q[2] / 2) / Math.abs(dx || 1e-6), (q[3] / 2) / Math.abs(dy || 1e-6)), p = c(A), q = c(Z); x1 = A[0] + dx * p; y1 = A[1] + dy * p; x2 = Z[0] - dx * q; y2 = Z[1] - dy * q; }
    const an = Math.atan2(y2 - y1, x2 - x1), hd = (x, y, u) => `M${(x - 9 * Math.cos(u - .5)).toFixed(1)} ${(y - 9 * Math.sin(u - .5)).toFixed(1)}L${x} ${y}L${(x - 9 * Math.cos(u + .5)).toFixed(1)} ${(y - 9 * Math.sin(u + .5)).toFixed(1)}`;
    const on = (s.on || []).map(String), lt = s.lit ? s.lit.includes(i) : on.includes('' + a) && on.includes('' + b);
    return [G('e' + i, `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>${m === 'none' ? '' : `<path d="${hd(x2, y2, an)}"/>`}${m === 'both' ? `<path d="${hd(x1, y1, an + Math.PI)}"/>` : ''}`, { c: 'lk' + (lt ? ' lit' : '') }), ...(t ? [X('et' + i, (x1 + x2) / 2 + (x1 === x2 ? 8 : 0), (y1 + y2) / 2 - (x1 === x2 ? 0 : 13), t, { s: 16, c: lt ? 'am' : 'dim', a: x1 === x2 ? 'start' : 'middle' })] : [])];
  };
  const F = (s, z) => {
    const on = (s.on || []).map(String), hd = (s.hide || []).map(String), O = [...(s.h === '' ? [] : HD(s.h || h, o.hy, o.hm)), ...L.flatMap((l, i) => hd.includes('' + l[0]) || hd.includes('' + l[1]) ? [] : edge(l, i, s))];
    Object.entries(N).forEach(([k, [x, y, w, hh, t, c]]) => { if (hd.includes(k)) return; const y1 = on.includes(k); O.push(P('n_' + k, x, y, s.set && s.set[k] !== undefined ? s.set[k] : t, w, hh, (y1 ? s.ok ? 'good' : 'one' : c || 'box') + (s.fade && !y1 ? ' ghost' : ''), { m: o.m || 20, d: s.go && s.set && s.set[k] !== undefined && s.go[s.go.length - 1] === k ? (s.go.length - 1) * (s.dt || 750) : 0 })); });
    if (s.add) O.push(...s.add);
    if (s.go) { const p = s.go.map(q => Array.isArray(q) ? q : [N[q][0], Math.min(302, N[q][1] + (s.dy ?? N[q][3] / 2 + 5))]), T = [].concat(s.tx || ''), w = Math.max(30, ...T.map(t => ('' + t).length * 11 + 16)); O.push({ k: 'tk' + z, ty: 'b', w, h: 30, s: 18, c: 'tok', x: p[p.length - 1][0], y: p[p.length - 1][1], t: '' + T[T.length - 1], p, pt: p.map((_, i) => '' + T[Math.min(i, T.length - 1)]), dt: s.dt || 750, gone: !s.keep }); }
    return O;
  };
  return { steps: [st('', F(o.q || {}, 0)), ...S.map(([c, s = {}], i) => st(c, F(s, i + 1)))] };
}
/* цепочка блоков змейкой */
function chain(T, o = {}) {
  const n = T.length, per = o.per || (n <= 4 ? n : Math.ceil(n / 2)), gp = o.gp || 30, w = (500 - (per - 1) * gp) / per, h = o.h || 66, N = {}, L = [];
  T.forEach((t, i) => { const r = Math.floor(i / per), c = r % 2 ? per - 1 - i % per : i % per; N[i] = [10 + w / 2 + c * (w + gp), (o.y || (n > per ? 116 : 160)) + r * (o.dy || 110), w, h, t]; if (i) L.push([i - 1, i]); });
  return [N, L];
}
/* цепочка, где фишка идёт по порядку: caps[i] слова у блока i, last = [слова, номера] */
function flow(T, h, caps, last, o = {}) {
  const S = caps.map((c, i) => [c, { on: [i], go: i ? [i - 1, i] : [i], tx: o.tx || '' }]);
  return dia(chain(T, o), h, (o.tx === undefined ? caps.map((c, i) => [c, { on: Array.from({ length: i + 1 }, (_, z) => z) }]) : S).concat(last ? [[last[0], { on: [].concat(last[1]), ok: 1, fade: 1 }]] : []), o);
}

/* логические элементы: рисунки как в учебнике, вход слева, выход справа */
const GP = { and: ['M-44 -32H0A32 32 0 0 1 0 32H-44Z', 32], or: ['M-46 -32Q-22 0 -46 32Q18 34 44 0Q18 -34 -46 -32Z', 44], xor: ['M-40 -32Q-16 0 -40 32Q18 34 44 0Q18 -34 -40 -32ZM-54 -32Q-30 0 -54 32', 44], not: ['M-32 -30L28 0L-32 30Z', 28] };
const GB = { nand: 'and', nor: 'or', xnor: 'xor', and: 'and', or: 'or', xor: 'xor', not: 'not' }, GN = { and: 'И', or: 'ИЛИ', not: 'НЕ', nand: 'И-НЕ', nor: 'ИЛИ-НЕ', xor: 'исключающее ИЛИ', xnor: 'равнозначность' };
const GF = { and: (...a) => +a.every(Boolean), or: (...a) => +a.some(Boolean), not: a => 1 - a, nand: (...a) => 1 - a.every(Boolean), nor: (...a) => 1 - a.some(Boolean), xor: (...a) => a.reduce((x, y) => x ^ y), xnor: (...a) => 1 - a.reduce((x, y) => x ^ y) };
const inv = g => /^n/.test(g) || g === 'xnor';
const gate = (k, g, x, y, z = 1, c = '') => { const [p, t] = GP[GB[g]]; return G(k, `<g transform="scale(${z})"><path d="${p}" class="gt"/>${inv(g) ? `<circle cx="${t + 8}" r="7.5" class="gt gb"/>` : ''}</g>`, { x, y, c }); };
const tip = g => GP[GB[g]][1] + (inv(g) ? 16 : 0);
/* провод: точки, значение 0/1/undefined */
const wire = (k, pts, v) => G(k, `<path d="M${pts.map(p => p.join(' ')).join('L')}"/>`, { c: 'wr' + (v === undefined ? '' : ' v' + v) });
const sig = (k, x, y, v, o = {}) => ({ k, ty: 'b', x, y, t: v === undefined ? '?' : '' + v, w: 38, h: 38, s: 22, c: v === undefined ? 'emp' : v ? 'one' : 'zero', ...o });
/* один элемент с сигналами слева на доске */
function g1(g, A, out, o = {}) {
  const x = o.x || 130, y = o.y || 160, n = g === 'not' ? 1 : A.length, ys = n === 1 ? [y] : n === 2 ? [y - 34, y + 34] : [y - 48, y, y + 48], yi = n === 1 ? [y] : n === 2 ? [y - 16, y + 16] : [y - 20, y, y + 20], nm = o.nm || 'ABC';
  return [...ys.flatMap((q, i) => [wire('wi' + i, [[x - 82, q], [x - 62, q], [x - 62, yi[i]], [x - 34, yi[i]]], A[i]), sig('i' + i, x - 100, q, A[i]), X('in' + i, x - 100, q + (i === n - 1 && n > 1 ? 32 : -32), nm[i], { s: 18, c: 'dim' })]), wire('wo', [[x + tip(g), y], [x + 82, y]], out), gate('g', g, x, y), sig('o', x + 100, y, out), X('on', x + 100, y - 34, o.on || 'выход', { s: 17, c: 'dim' })];
}
const BITS = n => Array.from({ length: 2 ** n }, (_, i) => [...bin(i, n)].map(Number));
/* элемент перебирает все наборы, таблица заполняется */
function sGate(g, h, cap, o = {}) {
  const n = g === 'not' ? 1 : 2, R = BITS(n), f = GF[g], T = (k, last) => tbl('t', n === 1 ? 330 : 300, 84, n === 1 ? ['A', 'выход'] : ['A', 'B', 'выход'], R.map((r, i) => [...r, i < k ? f(...r) : '?']), { w: n === 1 ? [56, 86] : [50, 50, 86], h: 40, c: (i, c, v) => c === n ? v === 1 ? 'one' : v === '?' ? 'emp' : 'zero' : !last && i === k - 1 ? 'hexc' : 'pl' });
  const nm = o.name || GN[g];
  return { r: nm, steps: [st('', [...HD(h), ...g1(g, R[0].map(() => undefined)), ...T(0)]), ...R.map((r, i) => st(o.row ? o.row(r, f(...r)) : n === 1 ? `Вошёл ${r[0]}, вышла ${f(r[0]) ? 'единица' : 'ноль'}.` : `${r.join(' и ')}: на выходе ${f(...r)}.`, [...HD(h), ...g1(g, r, f(...r)), ...T(i + 1)], 1500)), st(cap, [...HD(h), ...g1(g, R[o.k ?? R.length - 1], f(...R[o.k ?? R.length - 1])), ...T(R.length, 1)])] };
}
/* временная диаграмма: S = [[имя, строка уровней 0/1, класс]] */
function waves(S, o = {}) {
  const n = S[0][1].length, x0 = o.x || 84, y0 = o.y || 62, H = o.h || Math.min(70, (300 - y0) / S.length), W = (506 - x0) / n, up = o.upto ?? n;
  return [...S.flatMap(([a, s, c], i) => { const Y = v => y0 + i * H + (v === '1' ? 8 : H - 18); let d = `M${x0} ${Y(s[0])}`; for (let k = 0; k < n; k++) d += `V${Y(s[k])}H${(x0 + (k + 1) * W).toFixed(1)}`; return [TX('wn' + i, 8, y0 + i * H + H / 2 - 5, a, x0 - 16, H - 8, c === 'wo' ? 'am' : '', { m: 21 }), G('ww' + i, `<path d="${d}" class="wv ${c || ''}"/>`)]; }),
    G('cov', `<rect x="-2" y="${y0 - 2 + H * (o.from ?? S.length - 1)}" width="440" height="${H * (S.length - (o.from ?? S.length - 1)) + 4}" class="cv"/>`, { x: x0 + W * up, c: 'slo' }), ...(o.cur !== undefined ? [G('cur', `<path d="M0 ${y0 - 2}V${y0 + H * S.length - 6}" class="cu"/>`, { x: x0 + W * o.cur, c: 'slo' })] : [])];
}
/* примеряем варианты по очереди: R = [[вариант, почему, верно?]] */
function pick(h, R, last, o = {}) {
  const n = R.length, top = h ? 60 : 12, H = Math.min(74, ((o.e ? 262 : 312) - top) / n), w = o.w || 210, y = i => top + H / 2 + i * H;
  const F = (k, e) => [...HD(h), ...R.flatMap(([a, b, g], i) => [P('a' + i, 10 + w / 2, y(i), a, w, H - 10, i < k ? g ? 'good' : 'bad' : 'box', { m: o.m || 26 }), ...(i < k ? [TX('b' + i, w + 26, y(i), b, 484 - w, H - 6, g ? 'am' : 'dim', { m: 21 })] : [])]), ...(e && o.e ? [TX('e', 260, 290, o.e, 500, 44, 'am', { a: 'middle', m: 30 })] : [])];
  return { steps: [st('', F(0)), ...R.map((r, i) => st(r[3] || `${r[0]}: ${r[1]}.`, F(i + 1))), ...(last ? [st(last, F(n, 1))] : [])] };
}
/* микросхема: I входы слева, O выходы справа, C управление снизу, o.path = [вход, выход] провод внутри */
function chip(name, I, O, C = [], o = {}) {
  const x1 = 176, x2 = 344, yt = 34, yb = C.length ? 236 : 286, H = yb - yt, Y = (L, i) => yt + H * (i + .5) / L.length, hs = Math.min(38, H / Math.max(I.length, O.length) - 6), w = (k, p, v) => wire(k, p, v), R = [P('chip', 260, (yt + yb) / 2, '', x2 - x1, H, 'cp')];
  const side = (L, p, xs, xe, xn, a) => L.forEach(([n, v], i) => { const y = Y(L, i); R.push(w(p + 'w' + i, [[xs, y], [xe, y]], v), sig(p + i, xs + (xs < 260 ? -20 : 20), y, v, { w: Math.min(38, hs + 6), h: hs, s: Math.min(22, hs - 8) }), X(p + 'n' + i, xn, y, n, { s: Math.min(20, hs - 6), c: v ? 'am' : 'dim', a })); });
  side(I, 'i', 118, x1, 70, 'end'); side(O, 'o', 402, x2, 448, 'start');
  C.forEach(([n, v], i) => { const x = 260 + (i - (C.length - 1) / 2) * Math.min(70, 160 / C.length); R.push(w('cw' + i, [[x, 258], [x, yb]], v), sig('c' + i, x, 276, v, { w: 34, h: 34, s: 21 }), X('cn' + i, x, 308, n, { s: 18, c: 'dim' })); });
  if (o.path) { const [i, j] = o.path; R.push(G('pt' + i + '_' + j, `<path d="M${x1 + 4} ${Y(I, i)}L${x2 - 4} ${Y(O, j)}" class="arw"/>`)); }
  R.push(TX('cht', 260, o.path ? yt + 20 : (yt + yb) / 2, name, 156, o.path ? 26 : 90, 'am', { a: 'middle', m: 24 }));
  if (o.t) R.push(...o.t);
  return R;
}
/* стопка: L = что положили снизу вверх, адреса уменьшаются, SP показывает верх */
const h4 = v => v.toString(16).toUpperCase().padStart(4, '0');
function stack(L, o = {}) {
  const x = o.x || 210, b = o.base || 0x100, h = o.h || 44, y = i => (o.y || 286) - h / 2 - i * h, sp = b - L.length * 2, R = [G('stb', `<path d="M-90 0H90" class="ln"/>`, { x, y: (o.y || 286) + 3 })];
  L.forEach((t, i) => { const top = i === L.length - 1; R.push(P('st' + i, x, y(i), t, 170, h - 6, top && !o.flat ? 'one' : 'hexc', { m: 21, f: [x, 30] }), X('sa' + i, x - 98, y(i), h4(b - 2 * (i + 1)) + 'h', { s: 18, a: 'end', c: 'dim' })); });
  R.push(G('sp', '<path d="M60 0H8M20 -9L6 0L20 9" class="arw"/>', { x: x + 88, y: L.length ? y(L.length - 1) : (o.y || 286) - 10 }), X('spt', x + 158, L.length ? y(L.length - 1) : (o.y || 286) - 10, `SP = ${h4(sp)}h`, { s: 23, a: 'start', c: 'am' }));
  return R;
}
/* ряды кирпичей разной длины: R = [[имя, [длины], подпись]] */
function brick(h, R, on, caps, o = {}) {
  const n = R.length, top = h ? 58 : 14, H = Math.min(62, (312 - top) / n), y = i => top + H / 2 + i * H, k0 = o.k || 1;
  const F = (k, lit) => [...HD(h), ...R.flatMap(([a, L, t], i) => { const y1 = lit && i === on, g = lit && !y1 ? ' ghost' : ''; let x = 112; return [TX('n' + i, 12, y(i), a, 96, H - 6, (y1 ? 'am' : '') + g, { m: 23 }), ...(k ? L.map((w, j) => { const q = P('b' + i + '_' + j, x + w * k0 / 2, y(i), o.t ? o.t(i, j, w) : '', w * k0 - 5, H - 22, (y1 ? 'one' : 'hexc') + g, { d: k === 1 ? i * 260 + j * 60 : 0, m: 18 }); x += w * k0; return q; }) : []), ...(k && t ? [TX('t' + i, 372, y(i), t, 144, H - 6, (y1 ? 'am' : 'dim') + g, { m: 18 })] : [])]; })];
  return { steps: [st('', F(0)), st(caps[0], F(1)), st(caps[1], F(2, 1))] };
}
/* адресные линии: n проводов, справа группы по десять: К, М, Г */
const AL = (n, k, t, h) => { const w = Math.min(30, 484 / (n + 1.2)), G3 = i => Math.min(3, i / 10 | 0), x = i => 496 - (i + .5) * w - G3(i) * w * .4, C = ['blc', 'one', 'good', 'hot'], M = ['К', 'М', 'Г'], full = n / 10 | 0, rest = n % 10, R = [...HD(h || `${n} адресных линий`)]; for (let i = 0; i < n; i++) R.push({ k: 'l' + i, ty: 'b', x: x(i), y: 110, t: '', w: w - 3, h: 54, s: 14, c: G3(i) >= full ? k > full ? 'hot' : 'box' : k > G3(i) ? C[G3(i)] : 'box' }); for (let g = 0; g < full; g++) if (k > g) { const m = (x(g * 10) + x(g * 10 + 9)) / 2; R.push(X('g' + g, m, 160, '2' + UP(10), { s: 22, c: ['blt', 'am', ''][g] }), X('m' + g, m, 188, M[g], { s: 24, c: ['blt', 'am', ''][g] })); } if (rest && k > full) { const m = (x(full * 10) + x(n - 1)) / 2; R.push(X('gr', m, 160, '2' + UP(rest), { s: 22 }), X('mr', m, 188, '= ' + 2 ** rest, { s: 21 })); } return t ? [...R, TX('t', 260, 258, t, 500, 60, 'am', { a: 'middle', m: 32 })] : R; };
/* сложение столбиком в шестнадцатеричной: сегмент со сдвигом плюс смещение */
function phys(sg, of) {
  const A = sg + '0', B = of.padStart(5, ' '), S = (parseInt(A, 16) + parseInt(of, 16)).toString(16).toUpperCase().padStart(5, '0'), x = i => 180 + i * 58, hx1 = c => parseInt(c, 16) || 0;
  const row5 = (p, s, y, c, sh) => [...s].flatMap((ch, i) => ch === ' ' ? [] : [{ k: p + i, ty: 'b', x: x(i), y, t: ch, w: 50, h: 52, s: 30, c: typeof c === 'function' ? c(i) : c, ...(sh ? { f: sh(i) } : {}) }]);
  const F = (k, d) => [X('q', 260, 26, `${sg}h : ${of}h`, { s: 27, c: 'am' }), ...(k ? [...row5('a', A, 84, i => i === 4 ? 'hot' : 'hexc'), X('na', 92, 84, 'сегмент', { s: 20, c: 'dim' })] : []), ...(k > 1 ? [...row5('b', B, 146, 'blc'), X('nb', 92, 146, 'смещение', { s: 20, c: 'dim' }), G('ln', '<path d="M146 0H446" class="ln"/>', { y: 182 }), X('pl', 146, 116, '+', { s: 30 })] : []), ...(k > 2 ? [...row5('s', S, 218, 'one').filter((_, i) => i >= 5 - d), X('ns', 92, 218, 'адрес', { s: 20, c: 'dim' })] : []), ...(k > 3 ? [X('t', 260, 286, S.replace(/^0+/, '') + 'h', { s: 38, c: 'am' })] : [])];
  const S1 = [st('', F(0)), st('Умножить на 16 в шестнадцатеричной легко: дописываю справа один ноль.', F(1)), st('Под ним пишу смещение, края справа ровно.', F(2))]; let c = 0; const D = []; for (let i = 4; i >= 0; i--) { const a = hx1(A[i]), b = hx1(B[i]), s = a + b + c, dg = (s % 16).toString(16).toUpperCase(); D.push([a, b, c, s, dg]); c = s >> 4; }
  const simple = D.every(d => d[3] < 10); if (simple) S1.push(st('Складываю по столбикам, переносов нет.', F(3, 5))); else D.forEach(([a, b, , s, dg], i) => S1.push(st(b || i < 4 ? `${a.toString(16).toUpperCase()} + ${b.toString(16).toUpperCase()} = ${s}${s > 9 ? `, это ${dg}` : ''}.` : `Слева просто ${dg}.`, F(3, i + 1), 1300)));
  S1.push(st(`Физический адрес ${S.replace(/^0+/, '')}h.`, F(4, 5))); return { r: S.replace(/^0+/, '') + 'h', steps: S1 };
}
/* бегущая фишка: точки пути и подпись */
const TK = (k, p, t, dt = 800, o = {}) => ({ k, ty: 'b', w: Math.max(34, ('' + t).length * 11 + 16), h: 30, s: 18, c: 'tok', x: p[p.length - 1][0], y: p[p.length - 1][1], t: '' + t, p, pt: p.map(() => '' + t), dt, gone: !o.keep, ...o });
