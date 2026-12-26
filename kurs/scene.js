'use strict';
/* Доска: предметы с ключом, местом и текстом. Новый шаг = новый список, доска сама двигает и переворачивает. */
const BW = 520, BH = 320, MN = s => ('' + s).replace(/-/g, '−');
const bin = (v, n) => ((v % 2 ** n + 2 ** n) % 2 ** n).toString(2).padStart(n, '0');
const hexd = v => v.toString(16).toUpperCase();
const wts = s => [...s].map((c, i) => c === '1' ? 2 ** (s.length - 1 - i) : 0).filter(Boolean);

function Board(host) {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), M = new Map();
  let tm = [];
  svg.setAttribute('viewBox', `0 0 ${BW} ${BH}`);
  svg.setAttribute('class', 'bd');
  svg.setAttribute('role', 'img');
  host.append(svg);
  const place = (g, x, y, r) => { g.style.transform = `translate(${x}px,${y}px)` + (r !== undefined ? ` rotate(${r}deg)` : ''); };
  function text(g, t) {
    const e = g.querySelector('text');
    if (!e || g._t === t) return;
    const had = g._t !== undefined, L = ('' + t).split('\n'), z = g._s || 20;
    g._t = t;
    e.setAttribute('y', z * .35 - (L.length - 1) * z * .58);
    if (L.length < 2) e.textContent = t; else e.innerHTML = L.map((x, i) => `<tspan x="0" dy="${i ? z * 1.16 : 0}">${x.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</tspan>`).join('');
    if (had) { e.classList.remove('fl'); void e.getBBox(); e.classList.add('fl'); }
  }
  /* рисунок под тем же именем изменился: меняем его на месте, без моргания */
  function morph(a, b) {
    if (a.children.length !== b.children.length || [...a.children].some((x, i) => x.tagName !== b.children[i].tagName)) { a.innerHTML = b.innerHTML; return; }
    [...a.children].forEach((x, i) => { const y = b.children[i]; [...x.attributes].forEach(t => y.hasAttribute(t.name) || x.removeAttribute(t.name)); [...y.attributes].forEach(t => x.getAttribute(t.name) === t.value || x.setAttribute(t.name, t.value)); if (y.children.length || x.children.length) morph(x, y); else if (x.textContent !== y.textContent) x.textContent = y.textContent; });
  }
  function apply(g, o) {
    if (o.ty === 'h' && g._h !== o.h) { g._h = o.h; const n = document.createElementNS(NS, 'g'); n.innerHTML = o.h; morph(g, n); }
    g.setAttribute('class', `o ty-${o.ty} ${o.c || ''}`);
    place(g, o.x || 0, o.y || 0, o.rot);
    g.style.opacity = o.op ?? 1;
    if (o.ty === 'b') {
      const r = g.firstChild;
      r.setAttribute('x', -o.w / 2); r.setAttribute('y', -o.h / 2); r.setAttribute('width', o.w); r.setAttribute('height', o.h); r.setAttribute('rx', Math.min(9, o.w / 5));
    }
    if (o.ty === 'b' || o.ty === 't') {
      const e = g.querySelector('text');
      if (g._s !== o.s) { g._s = o.s; if (g._t !== undefined) { const t = g._t; g._t = null; text(g, t); } }
      e.setAttribute('font-size', o.s); e.setAttribute('text-anchor', o.a || 'middle');
      text(g, o.t);
    }
  }
  function make(o) {
    const g = document.createElementNS(NS, 'g');
    if (o.ty === 'b') g.innerHTML = '<rect/><text/>';
    else if (o.ty === 't') g.innerHTML = '<text/>';
    else if (o.ty === 'c') g.innerHTML = `<circle r="${o.r}"/>`;
    else { g.innerHTML = o.h; g._h = o.h; }
    g._ty = o.ty; g._k = o.k;
    g.setAttribute('class', `o ty-${o.ty} ${o.c || ''}`);
    const f = o.f || (o.p ? o.p[0] : [o.x || 0, o.y || 0]);
    place(g, f[0], f[1], o.ty === 'h' && o.rot !== undefined ? (o.r0 ?? o.rot) : undefined);
    g.style.opacity = 0;
    svg.append(g);
    M.set(o.k, g);
    return g;
  }
  const B = {
    svg, last: null,
    clear() { tm.forEach(clearTimeout); tm = []; M.clear(); svg.innerHTML = ''; },
    text(k, t) { const g = M.get(k); if (g) text(g, t); },
    at(ms, f) { tm.push(setTimeout(f, ms)); },
    show(st, fast) {
      tm.forEach(clearTimeout); tm = [];
      B.last = st;
      const seen = new Set();
      st.o.forEach(o => { seen.add(o.k); const g = M.get(o.k); if (g && g._ty !== o.ty) { g.remove(); M.delete(o.k); } if (!M.has(o.k)) make(o); });
      M.forEach((g, k) => { if (!seen.has(k)) { M.delete(k); g.style.opacity = 0; setTimeout(() => g.remove(), 320); } });
      svg.getBoundingClientRect();
      st.o.forEach(o => { const g = M.get(o.k), go = () => apply(g, o.p && !fast ? { ...o, x: o.p[0][0], y: o.p[0][1], t: o.pt ? o.pt[0] : o.t } : o); fast || !o.d ? go() : tm.push(setTimeout(go, o.d)); if (o.p && !fast) o.p.forEach((q, i) => i && tm.push(setTimeout(() => apply(g, { ...o, x: q[0], y: q[1], t: o.pt ? o.pt[i] : o.t }), (o.d || 0) + i * (o.dt || 750)))); if (o.gone) fast ? apply(g, { ...o, op: 0 }) : tm.push(setTimeout(() => apply(g, { ...o, op: 0 }), (o.d || 0) + o.p.length * (o.dt || 750) + 250)); });
      if (st.run) st.run(B, fast);
      if (st.tap) st.tap.forEach(k => { const g = M.get(k); g.classList.add('tap'); g.onclick = () => { text(g, g._t === '1' ? '0' : '1'); g.classList.toggle('one', g._t === '1'); g.classList.toggle('zero', g._t !== '1'); if (window.snd) snd('tick'); if (st.sum) st.sum(B, st.tap.map(z => M.get(z)._t).join('')); }; });
    }
  };
  return B;
}

/* ===== кирпичики ===== */
const X = (k, x, y, t, o = {}) => ({ k, ty: 't', x, y, t: '' + t, s: 20, ...o });
const G = (k, h, o = {}) => ({ k, ty: 'h', h, ...o });
const cw = n => n <= 5 ? 58 : n <= 8 ? 52 : n <= 10 ? 44 : 28;
function row(p, y, s, o = {}) {
  s = [...s];
  const n = s.length, w = o.w || cw(n), x0 = (o.rx !== undefined ? o.rx - n * w : BW / 2 - n * w / 2) + w / 2;
  const gp = i => o.g ? (Math.floor((n - 1) / o.g) / 2 - Math.floor((n - 1 - i) / o.g)) * (o.gw || 16) : 0;
  return s.map((ch, i) => ({
    k: p + (o.rx !== undefined ? n - 1 - i : i), ty: 'b', x: x0 + i * w + gp(i), y, t: ch, w: w - (w > 38 ? 6 : 3), h: o.h || (w > 38 ? 48 : 38), s: o.s || (w > 38 ? 27 : 19),
    c: (o.c ? o.c(i, ch) : '') || (ch === '1' ? 'one' : ch === '0' ? 'zero' : ch === '?' ? 'emp' : 'hexc'), d: o.d ? o.d(i) : 0, f: o.f ? [x0 + i * w, o.f] : 0
  }));
}
const lab = (k, y, t, o = {}) => X(k, 52, y, t, { a: 'start', s: 19, c: 'dim', ...o });
const line = (k, x1, x2, y) => G(k, `<path d="M${x1} 0H${x2}" class="ln"/>`, { y });
const st = (c, o, ms, x) => ({ c, o, ms: ms || Math.min(5200, Math.max(2000, 1100 + c.length * 36)) + Math.max(0, ...o.map(z => (z.d || 0) + (z.p ? z.p.length * (z.dt || 750) : 0))), ...x });
const UP = n => [...('' + n)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
const wtl = (y, n, on, w = cw(n), sign) => Array.from({ length: n }, (_, i) => X('w' + i, BW / 2 - n * w / 2 + w / 2 + i * w, y, (sign && !i ? '−' : '') + 2 ** (n - 1 - i), { s: 18, c: on && on(i) ? 'am' : 'dim' }));

/* отрицательное число: записал, перевернул, прибавил 1 */
function sNeg(v, n = 8) {
  const p = bin(v, n), q = bin(2 ** n - 1 - v, n), z = bin(-v, n), Y = [76, 164, 252], w = wts(p), ch = i => q[i] !== z[i];
  const V = t => n > 8 ? [] : wtl(300, 8, i => t[i] === '1', cw(8), t === z);
  const A = [lab('l1', 40, `${v} = ${w.join(' + ')}`), X('q', 468, 40, MN(-v), { a: 'end', s: 24, c: 'am' }), ...row('a', Y[0], p, n > 8 ? { g: 4, gw: 9 } : {})];
  const B2 = [lab('l2', 128, 'перевернул'), ...row('b', Y[1], q, { f: Y[0], d: i => i * (n > 8 ? 45 : 80), ...(n > 8 ? { g: 4, gw: 9 } : {}) })];
  const C = t => [lab('l3', 216, t), ...row('r', Y[2], z, { f: Y[1], d: i => (n - 1 - i) * (n > 8 ? 45 : 90), c: i => ch(i) ? 'hot' : '', ...(n > 8 ? { g: 4, gw: 9 } : {}) })];
  const chk = n === 8 ? `Проверка: −128 + ${wts(z.slice(1)).join(' + ')} = ${MN(-v)}.` : `По четыре бита это ${z.match(/.{4}/g).map(x => hexd(parseInt(x, 2))).join('')}. Слева у минуса всегда идут единицы.`;
  return { r: z, steps: [
    st('', [X('q', 260, 70, MN(-v), { s: 52, c: 'am' }), ...row('r', 170, '?'.repeat(n)), X('l3', 260, 226, n === 8 ? '1 байт = 8 битов' : '1 слово = 16 битов', { s: 19, c: 'dim' })]),
    st(`Беру ${v} без минуса: ${w.join(' + ')}. Каждая единица это степень двойки.`, [...A, ...V(p)], 2600),
    st('Переворачиваю каждый бит: 0 становится 1, а 1 становится 0.', [...A, ...B2], 2300),
    st('Прибавляю 1 справа. Готово, это дополнительный код.', [...A, ...B2, ...C('плюс 1')], 2300),
    st(chk, [...A, ...B2, ...C(`= ${MN(-v)}`), ...V(z)], 2800)] };
}
/* положительное: веса и сумма */
function sPos(v) {
  const p = bin(v, 8), w = wts(p);
  return { r: p, steps: [
    st('', [X('q', 260, 66, '+' + v, { s: 50, c: 'am' }), ...row('r', 180, '?'.repeat(8)), ...wtl(140, 8)]),
    st(`${v} = ${w.join(' + ')}. Включаю эти веса.`, [X('q', 260, 66, '+' + v, { s: 50, c: 'am' }), ...wtl(140, 8, i => p[i] === '1'), ...row('r', 180, p, { d: i => i * 90 })], 2400),
    st('Число с плюсом: переворачивать ничего не надо. Первый бит 0, значит плюс.', [X('q', 260, 66, '+' + v, { s: 50, c: 'am' }), ...wtl(140, 8, i => p[i] === '1'), ...row('r', 180, p, { c: i => i ? '' : 'hot' }), X('e', 260, 250, 'прямой = обратный = дополнительный', { s: 18 })], 2600)] };
}
/* прямой код */
function sDir(v) {
  const m = bin(v, 7), q = X('q', 260, 66, MN(-v), { s: 50, c: 'am' });
  return { r: '1' + m, steps: [
    st('', [q, ...row('r', 180, '????????')]),
    st(`Модуль ${v} пишу как есть: ${wts(m).join(' + ')}.`, [q, ...row('r', 180, '?' + m), X('e', 286, 236, 'модуль', { s: 19, c: 'dim' })], 2100),
    st('В старший бит ставлю 1: это минус. Больше ничего не трогаю. Это прямой код.', [q, ...row('r', 180, '1' + m, { c: i => i ? '' : 'hot' }), X('e', 286, 236, 'модуль', { s: 19, c: 'dim' }), X('e2', 78, 236, 'знак', { s: 16, c: 'am' })], 2600)] };
}
/* одна шестнадцатеричная цифра = четыре бита */
function sTet(h) {
  const D = [...h], w = 50, gx = i => 260 + (i - (D.length - 1) / 2) * 232, val = d => parseInt(d, 16);
  const dig = on => D.map((d, i) => ({ k: 'd' + i, ty: 'b', x: gx(i), y: 58, t: d, w: 70, h: 64, s: 38, c: i === on ? 'hexc hot' : 'hexc' }));
  const bits = k => D.flatMap((d, i) => [...(i < k ? bin(val(d), 4) : '????')].map((c, j) => ({ k: 'r' + (i * 4 + j), ty: 'b', x: gx(i) + (j - 1.5) * w, y: 176, t: c, w: w - 5, h: 48, s: 27, c: c === '1' ? 'one' : c === '0' ? 'zero' : 'emp', d: j * 90 })));
  const W = on => D.flatMap((d, i) => [8, 4, 2, 1].map((t, j) => X('w' + i + j, gx(i) + (j - 1.5) * w, 134, t, { s: 18, c: i === on && bin(val(d), 4)[j] === '1' ? 'am' : 'dim' })));
  const all = D.map(d => bin(val(d), 4)).join(''), r = all.replace(/^0+(?=1)/, ''), cut = all.length - r.length;
  return { r, steps: [
    st('', [...dig(-1), ...W(-1), ...bits(0)]),
    ...D.map((d, i) => st(val(d) ? `${d}${val(d) > 9 ? ` это ${val(d)}` : ''} = ${wts(bin(val(d), 4)).join(' + ')}, значит ${bin(val(d), 4)}.` : '0 это четыре нуля: 0000.', [...dig(i), ...W(i), ...bits(i + 1)], 2300)),
    st(`Ставлю рядом: ${r}.${cut ? ' Ноль впереди не пишут, как в обычном числе.' : ''}`, [...dig(-1), ...W(-1), ...bits(D.length).map((o, i) => ({ ...o, d: 0, c: o.c + (i < cut ? ' ghost' : '') })), ...D.map((d, i) => G('br' + i, '<path d="M-96 0V-10H96V0M0 -10V-22" class="br"/>', { x: gx(i), y: 118 })), X('e', 260, 262, `${h} = ${D.map(d => bin(val(d), 4)).join(' ')}`, { s: 28, c: 'am' })], 2700)] };
}
/* биты блоками по b справа: веса над блоком, цифра под ним */
const padb = (s, b) => s.padStart(Math.ceil(s.length / b) * b, '0');
function blk(s, b, y, o = {}) {
  const S = padb(s, b), n = S.length, m = n / b, w = o.w || (n > 12 ? 27 : n > 9 ? 36 : n > 8 ? 44 : 46), gw = o.gw || (n > 12 ? 14 : 30), W = n * w + (m - 1) * gw, x = i => 260 - W / 2 + w / 2 + i * w + Math.floor(i / b) * gw, D = S.match(new RegExp('.{' + b + '}', 'g')).map(t => hexd(parseInt(t, 2))), R = [];
  [...S].forEach((c, i) => {
    R.push({ k: 'z' + (n - 1 - i), ty: 'b', x: x(i), y, t: c, w: w - (w > 30 ? 5 : 3), h: w > 30 ? 48 : 38, s: w > 30 ? 26 : 19, c: (c === '1' ? 'one' : 'zero') + (i < n - s.length ? ' ghost' : '') });
    if (!o.nw) R.push(X('zw' + (n - 1 - i), x(i), y - 38, 2 ** (b - 1 - i % b), { s: 17, c: c === '1' ? 'am' : 'dim' }));
  });
  if (!o.nd) D.forEach((d, i) => { const a = x(i * b), z = x(i * b + b - 1), c = (a + z) / 2; R.push(G('zb' + (m - 1 - i) + b, `<path d="M${a - c - w / 2 + 4} 0q0 12 12 12H-8L0 22L8 12H${z - c + w / 2 - 16}q12 0 12-12" class="br"/>`, { x: c, y: y + 32 }), { k: 'zd' + (m - 1 - i), ty: 'b', x: c, y: y + 84, t: d, w: 54, h: 52, s: 32, c: i % 2 ? 'blc' : 'hexc', d: o.dd === undefined ? 0 : o.dd + i * 500 }); });
  return R;
}
/* просто ряд бит со степенями двойки, ключи те же, что у блоков */
const pw = (s, y, o = {}) => { const n = s.length, w = o.w || (n > 12 ? 27 : n > 9 ? 36 : n > 8 ? 44 : 46), x = i => 260 - n * w / 2 + w / 2 + i * w; return [...s].flatMap((c, i) => [{ k: 'z' + (n - 1 - i), ty: 'b', x: x(i), y, t: c, w: w - (w > 30 ? 5 : 3), h: w > 30 ? 48 : 38, s: w > 30 ? 26 : 19, c: c === '1' ? 'one' : 'zero', d: o.d ? (n - 1 - i) * 120 : 0 }, ...(o.nw || n > 12 ? [] : [X('zw' + (n - 1 - i), x(i), y - 38, 2 ** (n - 1 - i), { s: 17, c: c === '1' ? 'am' : 'dim' })]), ...(o.pow ? [X('zp' + (n - 1 - i), x(i), y - 66, '2' + UP(n - 1 - i), { s: 18, c: 'blt' })] : [])]); };
/* деление уголком на 16 или на 8 */
function corner(v, b, on) {
  const q = Math.floor(v / b), o = v % b, S = 40, x = 176;
  const R = [X('cv', x, 66, v, { a: 'end', s: S }), G('cl', '<path d="M0 -36V86M0 26H120" class="ln"/>', { x: x + 20, y: 66 }), X('cb', x + 44, 66, b, { a: 'start', s: S })];
  if (on > 0) R.push(X('cq', x + 44, 122, q, { a: 'start', s: S, c: 'am' }));
  if (on > 1) R.push(X('cm', x, 118, q * b, { a: 'end', s: S, f: [x + 60, 118] }), X('cn', x - 26 - ('' + v).length * 23, 92, '−', { s: 30 }), G('ch', `<path d="M${-('' + v).length * 25 - 6} 0H6" class="ln"/>`, { x, y: 146 }));
  if (on > 2) R.push(X('co', x, 176, o, { a: 'end', s: S, c: 'blt' }));
  if (on > 3) R.push(...[[q, 'one', 396, x + 90, 122], [o, 'blc', 456, x - 20, 176]].map(([t, c, X1, fx, fy], i) => ({ k: 'ce' + i, ty: 'b', x: X1, y: 120, t: hexd(t), w: 54, h: 58, s: 34, c, f: [fx, fy], d: i * 600 })), X('ct', 426, 176, q > 9 || o > 9 ? [q, o].filter(z => z > 9).map(z => `${z} = ${hexd(z)}`).join(', ') : 'частное, остаток', { s: 18, c: 'dim' }));
  return R;
}
function cornerSteps(v, b) {
  const q = Math.floor(v / b), o = v % b;
  return [st(`Столбиком: ${v} делю на ${b}. Помещается ${q} ${q % 10 > 1 && q % 10 < 5 && (q < 10 || q > 20) ? 'раза' : 'раз'}.`, corner(v, b, 1)), st(`${q} · ${b} = ${q * b}. Вычитаю: ${v} − ${q * b} = ${o}. Это остаток.`, corner(v, b, 3).map(z => z.k === 'co' || z.k === 'ch' ? { ...z, d: 700 } : z)), st(`Пишу сначала частное, потом остаток: ${hexd(q)} и ${hexd(o)}.${b === 16 && o > 9 ? ` Остаток ${o} это ${hexd(o)}.` : ''}`, corner(v, b, 4))];
}
/* деление на 2 лесенкой, остатки снизу вверх */
function sLad(v) {
  const R = [], n = v.toString(2).length, h = Math.min(40, 262 / n), y = i => 24 + h / 2 + i * h, z = Math.min(24, h * .66);
  for (let a = v; a; a >>= 1) R.push([a, a >> 1, a & 1]);
  const L = k => R.slice(0, k).flatMap(([a, q, o], i) => [X('a' + i, 150, y(i), a, { a: 'end', s: z, d: i * 420 }), X('t' + i, 160, y(i), ': 2 =', { a: 'start', s: z, c: 'dim', d: i * 420 }), X('q' + i, 266, y(i), q, { a: 'end', s: z, d: i * 420 }), { k: 'r' + i, ty: 'b', x: 336, y: y(i), t: '' + o, w: 42, h: h - 5, s: z, c: o ? 'one' : 'zero', d: i * 420 + 200 }]).concat(X('hd', 336, 12, 'остаток', { s: 16, c: 'dim' }));
  const s = v.toString(2), F = o => o.map(q => ({ ...q, d: 0 }));
  return { r: s, steps: [
    st('', [X('v', 260, 130, v, { s: 64, c: 'am' })]),
    st(`Делю ${v} на 2 столбиком, пока не выйдет 0. Остаток всегда 0 или 1.`, L(n), 1500 + n * 420),
    st('Остатки читаю снизу вверх: последний остаток это первая цифра.', [...F(L(n)), G('ar', `<path d="M0 ${y(n - 1)}V${y(0)}M-9 ${y(0) + 12}L0 ${y(0) - 2}L9 ${y(0) + 12}" class="arw"/>`, { x: 384 }), ...[...s].map((c, i) => ({ k: 'n' + i, ty: 'b', x: 260 + (i - (n - 1) / 2) * 40, y: 298, t: c, w: 36, h: 36, s: 22, c: c === '1' ? 'one' : 'zero', f: [336, y(n - 1 - i)], d: 500 + i * 330 }))], 2600 + n * 330)] };
}
/* раскладываю точки по рядам */
function sGrp(v, b) {
  const hi = Math.floor(v / b), lo = v % b, r = v.toString(b).toUpperCase(), rows = Math.max(Math.ceil(v / 10), Math.ceil(v / b)), p = Math.min(22, 268 / rows), D = f => Array.from({ length: v }, (_, i) => ({ k: 'o' + i, ty: 'c', r: Math.max(4.4, p * .38), ...f(i) }));
  const dec = D(i => ({ x: 26 + i % 10 * p, y: 28 + Math.floor(i / 10) * p, c: 'dt' })), grp = D(i => ({ x: 26 + i % b * p, y: 28 + Math.floor(i / b) * p, c: i < hi * b ? 'dt am' : 'dt bl', d: Math.floor(i / b) * 70 }));
  const num = X('q', 446, 56, v, { s: 46, c: 'am' }), dg = (a, z, c) => [{ k: 'r0', ty: 'b', x: 416, y: 206, t: a, w: 54, h: 58, s: 34, c: a === '?' ? 'emp' : 'one' }, { k: 'r1', ty: 'b', x: 476, y: 206, t: z, w: 54, h: 58, s: 34, c: z === '?' ? 'emp' : 'blc' }, X('sy', 446, 262, b === 16 ? 'по 16' : 'по 8', { s: 19, c: 'dim' })];
  const qq = t => t.map((z, i) => ({ k: 'ce' + i, ty: 'b', x: 396 + i * 60, y: 120, t: '?', w: 54, h: 58, s: 34, c: 'emp' })), nn = [X('n1', 416, 160, hi, { s: 20, c: 'am' }), X('n2', 476, 160, lo, { s: 20, c: 'blt' })];
  return { r, steps: [
    st('', [...corner(v, b, 0), ...qq([1, 2])]),
    ...cornerSteps(v, b).map((z, i) => i < 2 ? { ...z, o: [...z.o, ...qq([1, 2])] } : z),
    st(`А теперь то же самое шариками. Вот ${v} шариков, лежат десятками.`, [...dec, num]),
    st(`Раскладываю по ${b} в ряд. Полных рядов ${hi}, это частное. Осталось ${lo}, это остаток.`, [...grp, num, ...nn, ...dg(r[0], r[1])], 3200),
    st(`Проверка блоками. В двоичной ${v} = ${wts(v.toString(2)).join(' + ')}.`, [...pw(padb(v.toString(2), b === 16 ? 4 : 3), 140), X('e', 260, 230, v, { s: 40, c: 'am' })]),
    st(`Режу справа по ${b === 16 ? 4 : 3} бита: ${padb(v.toString(2), b === 16 ? 4 : 3).match(b === 16 ? /.{4}/g : /.{3}/g).map((t, i) => `${t} это ${r[i]}`).join(', ')}. Тот же ответ.`, [...blk(v.toString(2), b === 16 ? 4 : 3, 120, { dd: 500 })])] };
}
/* сложение столбиком */
function carries(a, b, n, c0 = 0) { let c = c0; const C = [], R = []; for (let i = 0; i < n; i++) { const s = (a >> i & 1) + (b >> i & 1) + c; R.push(s & 1); c = s >> 1; C.push(c); } return { R, C }; }
function sAdd(a, b, asDec) {
  const A = parseInt(a, 2), Z = parseInt(b, 2), S = A + Z, r = S.toString(2), n = r.length, w = 46, rx = 470, { C } = carries(A, Z, n), D = 330;
  const base = [...row('a', 92, a, { rx, w }), ...row('b', 146, b, { rx, w }), X('pl', rx - Math.max(a.length, b.length) * w - 22, 120, '+', { s: 30 }), line('ln', rx - n * w - 6, rx, 178)];
  const cr = Array.from({ length: n }, (_, i) => C[i] && i + 1 < n ? X('c' + (i + 1), rx - (i + 1.5) * w, 50, '1', { s: 20, c: 'hotx', d: (i + .6) * D, f: [rx - (i + .5) * w, 100] }) : 0).filter(Boolean);
  const res = row('r', 212, r, { rx, w, d: i => (n - 1 - i) * D });
  return { r: asDec ? '' + S : r, steps: [
    st('', [...base, ...row('r', 212, '?'.repeat(n), { rx, w })]),
    st('Иду справа налево. 1 + 1 = 10: пишу 0, а 1 переношу влево.', [...base, ...cr, ...res], n * D + 1200),
    st(`Проверка в обычных числах: ${A} + ${Z} = ${S}.${asDec ? '' : ` А ${S} это ${wts(r).join(' + ')}.`}`, [...base, ...cr, ...row('r', 212, r, { rx, w }), X('e', 260, 282, `${A} + ${Z} = ${S}`, { s: 26, c: 'am' })], 2600)] };
}
/* шестнадцатеричное сложение */
function sHex(a, b) {
  const A = parseInt(a, 16), Z = parseInt(b, 16), S = A + Z, r = hexd(S), w = 74, rx = 330, o = { rx, w, h: 54, s: 34, c: () => 'hexc' }, base = [...row('a', 56, a, o), ...row('b', 118, b, o), X('pl', 156, 86, '+', { s: 30 }), line('ln', 172, 336, 154), X('ta', 366, 56, `= ${A}`, { a: 'start', c: 'dim' }), X('tb', 366, 118, `= ${Z}`, { a: 'start', c: 'dim' })];
  const no = base.filter(x => x.k !== 'ta' && x.k !== 'tb'), dv = c => parseInt(c, 16);
  return { r: '' + S, steps: [
    st('', [...no, ...row('r', 196, '??', { rx, w, h: 54, s: 34 })]),
    st(`Справа ${a[1]} + ${b[1]} = ${r[1]}. Слева ${a[0]} + ${b[0]} = ${r[0]}, потому что ${dv(a[0])} + ${dv(b[0])} = ${dv(r[0])}.`, [...no, ...row('r', 196, r, { ...o, d: i => (1 - i) * 700 })], 2800),
    st(`Перевожу: ${r[0]} это ${dv(r[0])}, ${r[1]} это ${dv(r[1])}. ${dv(r[0])} · 16 + ${dv(r[1])} = ${S}.`, [...base, ...row('r', 196, r, o), X('tr', 366, 196, `= ${S}`, { a: 'start', s: 28, c: 'am' }), X('e', 260, 278, `${dv(r[0])} · 16 + ${dv(r[1])} = ${S}`, { s: 24 })], 3000)] };
}
/* умножение: копии со сдвигом */
function sMul(a, b, oct) {
  const A = parseInt(a, 2), Z = parseInt(b, 2), S = A * Z, r = S.toString(2), w = 42, rx = 450, sm = { w, h: 32, s: 21 }, top = [...row('a', 26, a, { rx, ...sm }), ...row('b', 64, b, { rx, ...sm }), X('mu', rx - Math.max(a.length, b.length) * w - 20, 46, '×', { s: 26 }), line('l1', rx - r.length * w - 4, rx, 86)];
  const cp = [...b].reverse().map((c, j) => c === '1' ? row('p' + j + '_', 108 + j * 37, a, { rx: rx - j * w, ...sm, d: () => j * 520, f: 26 }) : []).flat(), l2 = line('l2', rx - r.length * w - 4, rx, 108 + b.length * 37 - 14), ry = 108 + b.length * 37 + 10;
  const R = c => row('r', ry, r, { rx, ...sm, h: 36, d: i => (r.length - 1 - i) * 160, c }), tri = r.padStart(Math.ceil(r.length / 3) * 3, '0').match(/.{3}/g), o8 = tri.map(t => parseInt(t, 2)).join('');
  const steps = [
    st('', [...top, ...row('r', 180, oct ? '?'.repeat(o8.length) : '?'.repeat(r.length), { rx, w, h: 36, s: 21 })]),
    st(`В ${b} каждая единица даёт копию ${a}. Следующая копия едет на шаг левее.`, [...top, ...cp], 2600),
    st(`Складываю копии: ${r}.`, [...top, ...cp, l2, ...R()], 2400),
    st(`Проверка: ${A} · ${Z} = ${S}.`, [...top, ...cp, l2, ...R(), X('e', 96, 150, `${A} · ${Z}`, { s: 24, c: 'am' }), X('e1', 96, 184, `= ${S}`, { s: 28, c: 'am' })], 2300)];
  if (oct) steps.push(st(`Для восьмеричной беру по три бита: ${tri.map(t => `${t} это ${parseInt(t, 2)}`).join(', ')}. Ответ ${o8}.`, [...top, ...cp, l2, ...R(i => (Math.floor((r.length - 1 - i) / 3) % 2 ? 'blc' : 'hot')), X('e', 96, 150, `${A} · ${Z}`, { s: 24, c: 'am' }), X('e1', 96, 184, `= ${S}`, { s: 28, c: 'am' }), ...tri.map((t, i) => X('t' + i, rx - (tri.length - i - .5) * 3 * w, ry + 42, parseInt(t, 2), { s: 28, c: i % 2 ? 'am' : 'blt' }))], 3200));
  return { r: oct ? o8 : r, steps };
}
/* каждый бит удваивает */
function sDbl(n) {
  const S = 2 ** n, row0 = Array(n).fill('?').join('');
  const cells = row('r', 190, row0, {}), on = cells.map((o, i) => ({ ...o, t: '01', s: n > 8 ? 13 : 20, c: 'one', d: i * 170 }));
  return { r: '' + S, steps: [
    st('', [...cells, X('n', 260, 246, `${n} битов`, { s: 18, c: 'dim' }), X('q', 260, 96, '?', { s: 64, c: 'am' })]),
    st('1 бит: 2 варианта. Каждый следующий бит удваивает.', [...on, X('n', 260, 246, `${n} битов`, { s: 18, c: 'dim' }), X('q', 260, 96, S, { s: 64, c: 'am', d: n * 170 })], n * 170 + 1000, { run: (b, fast) => { if (!fast) for (let i = 0; i < n; i++) b.at(i * 170 + 20, () => b.text('q', '' + 2 ** (i + 1))); } }),
    st(`2 умножили само на себя ${n} раз. Получилось ${S}.`, [...on.map(o => ({ ...o, d: 0 })), X('n', 260, 246, `2 в степени ${n}`, { s: 18, c: 'dim' }), X('q', 260, 96, S, { s: 64, c: 'am' })], 2200)] };
}
/* диапазон: линейка с двумя краями */
const ruler = (y, a, b, o = {}) => [G('ru' + y, '<path d="M60 0H460M60 -12V12M460 -12V12" class="rl"/><path d="M60 0H460" class="rl2"/>', { y }), X('ra' + y, 60, y + 32, a, { s: o.s || 24, c: o.ca || 'am' }), X('rb' + y, 460, y + 32, b, { s: o.s || 24, c: o.cb || 'am' })];
function sRng(n, sg, m) {
  const lo = sg ? -(2 ** (n - 1)) : 0, hi = 2 ** (n - (sg ? 1 : 0)) - 1, z = sg ? '1' + '0'.repeat(n - 1) : '0'.repeat(n), o = sg ? '0' + '1'.repeat(n - 1) : '1'.repeat(n), top = X('q', 260, 46, m === 'N' ? 'пример: N = 8' : n === 8 ? 'байт: 8 битов' : 'слово: 16 битов', { s: 20, c: 'dim' }), f = m === 'N' ? (sg ? 'от −2ᴺ⁻¹ до 2ᴺ⁻¹ − 1' : 'от 0 до 2ᴺ − 1') : '';
  const R = { r: [MN(lo), MN(hi)], lo, hi, steps: [
    st('', [top, ...row('r', 118, '?'.repeat(n)), ...ruler(214, '?', '?')]),
    sg ? st(`Старший бит со знаком весит ${MN(lo)}. Включаю только его: это самое маленькое число.`, [top, ...row('r', 118, z, { d: i => i * 40, c: i => i ? '' : 'hot' }), ...ruler(214, MN(lo), '?')], 2500) : st('Все нули: это 0. Без знака меньше не бывает.', [top, ...row('r', 118, z, { d: i => i * 40 }), ...ruler(214, 0, '?')], 2000),
    st(sg ? `Знаковый бит 0, остальные единицы: самое большое число, ${hi}.` : `Все единицы: самое большое число, ${hi}.`, [top, ...row('r', 118, o, { d: i => i * 40, c: i => sg && !i ? 'hot' : '' }), ...ruler(214, MN(lo), hi)], 2400),
    st(sg ? `Всего ${2 ** n} чисел, половина с минусом. Ноль сидит среди плюсов, поэтому вверх на одно меньше.` : `Всего ${2 ** n} чисел, но считаем с нуля, поэтому последнее ${hi}, а не ${hi + 1}.`, [top, ...row('r', 118, o, { c: i => sg && !i ? 'hot' : '' }), ...ruler(214, MN(lo), hi), ...(sg ? [G('zz', '<path d="M0 -9V9" class="rl"/>', { x: 260, y: 214 }), X('z0', 260, 246, '0', { s: 18, c: 'dim' })] : []), ...(f ? [X('ff', 260, 296, f, { s: 24 })] : [])], 3000)] };
  if (m === 'min') { const O = o => o.filter(x => x.k !== 'q'), w = wtl(80, 8, i => !i, cw(8), 1); R.steps = [R.steps[0], { ...R.steps[1], o: [...O(R.steps[1].o), ...w] }, st('Остальные веса с плюсом. Включишь любой, и число станет больше. Значит меньше −128 не бывает.', [...O(R.steps[1].o).map(x => ({ ...x, d: 0 })), ...w], 3000)]; }
  if (m === 'hex') { R.r = 'F'.repeat(n / 4); R.steps[2] = st('Все 16 битов включаю.', [top, ...row('r', 118, o, { d: i => i * 40 }), ...row('h', 210, '????', { w: 112, h: 54, s: 34 })], 1900); R.steps[0] = st('', [top, ...row('r', 118, '?'.repeat(n)), ...row('h', 210, '????', { w: 112, h: 54, s: 34 })]); R.steps[3] = st('По четыре бита: 1111 это F. Четыре раза F. Дальше уже пять цифр, в слово не влезет.', [top, ...row('r', 118, o, { g: 4, gw: 14 }), ...row('h', 210, 'FFFF', { w: 112, h: 54, s: 34, d: i => i * 260, f: 118, c: () => 'one' })], 2900); R.steps.splice(1, 1); }
  return R;
}
/* влезает ли число */
function sFit(v) {
  const ok = v >= -128 && v <= 127, a = [X('t1', 460, 50, 'байт', { a: 'end', s: 18, c: 'dim' }), ...ruler(82, '−128', '127')], b = [X('t2', 460, 194, 'слово', { a: 'end', s: 18, c: 'dim' }), ...ruler(226, '−32768', '32767')], mk = (x, y, c) => ({ k: 'mk', ty: 'b', x, y, t: MN(v), w: 74, h: 38, s: 21, c });
  return { r: ok ? 'байт' : 'слово', steps: [
    st('', [mk(260, 140, 'one'), ...a, ...b]),
    st(`Байт со знаком начинается с −128. Число ${MN(v)} ещё левее, не влезает.`, [mk(38, 30, 'bad'), ...a, ...b], 2500),
    st('Слово начинается с −32768. Сюда влезает с запасом. Двойное слово тоже подошло бы, но просят самое маленькое.', [mk(255, 184, 'good'), ...a, ...b], 3000)] };
}
function sByte() {
  const fr = G('fr', '<rect x="44" y="86" width="432" height="98" rx="14" class="frm"/>');
  return { steps: [
    st('', [...row('r', 135, '????????'), fr, X('n', 260, 50, '8 битов без знака', { s: 22, c: 'am' })]),
    st('8 битов это ровно 1 байт.', [...row('r', 135, '01001101'), fr, X('n', 260, 50, '1 байт', { s: 26, c: 'am' })], 1900),
    st('Знака нет, все веса с плюсом. Значит число всегда положительное.', [...row('r', 135, '01001101'), fr, X('n', 260, 50, '1 байт', { s: 26, c: 'am' }), ...wtl(214, 8, i => '01001101'[i] === '1').map(o => ({ ...o, t: '+' + o.t })), X('e', 260, 268, '64 + 8 + 4 + 1 = 77', { s: 22 })], 2700)] };
}
function sWord() {
  const cpu = G('cpu', '<g class="cpu"><rect x="-92" y="-52" width="184" height="104" rx="14"/><path d="M-92-30h-14M-92 0h-14M-92 30h-14M92-30h14M92 0h14M92 30h14"/></g>', { x: 260, y: 86 }), bits = (y, s, rows) => Array.from({ length: 16 * rows }, (_, i) => ({ k: 'r' + i, ty: 'b', x: 47 + i % 16 * 28.4, y: y + Math.floor(i / 16) * 27, t: '10110100'[i % 8], w: 25, h: rows > 1 ? 24 : 34, s: rows > 1 ? 16 : 18, c: '10110100'[i % 8] === '1' ? 'one' : 'zero', d: (i % 16) * 20 }));
  return { steps: [
    st('', [cpu, X('q', 260, 86, 'процессор', { s: 24 }), ...bits(200, 0, 1)]),
    st('16-разрядный процессор берёт за один раз 16 битов. Эта порция и есть его слово.', [cpu, X('q', 260, 72, 'процессор', { s: 24 }), X('q2', 260, 104, 'за раз: 16', { s: 20, c: 'am' }), ...bits(164, 0, 1)], 2700),
    st('64-разрядный берёт сразу 64. Слово зависит от процессора, а бит и байт всегда одинаковые.', [cpu, X('q', 260, 72, 'процессор', { s: 24 }), X('q2', 260, 104, 'за раз: 64', { s: 20, c: 'am' }), ...bits(172, 0, 4)], 3000)] };
}
/* кольцо: один код, два имени */
function ringArt(n) {
  let t = '';
  for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, c = Math.sin(a), s = -Math.cos(a), k = i % 8 ? 104 : 98; t += `<path d="M${(c * 114).toFixed(1)} ${(s * 114).toFixed(1)}L${(c * k).toFixed(1)} ${(s * k).toFixed(1)}" class="${i >= 32 ? 'tb' : 'ta'}"/>`; }
  const H = 2 ** (n - 1);
  return `<circle r="128" class="rgb"/><path d="M0-128A128 128 0 0 1 0 128Z" class="rgp"/><path d="M0-128A128 128 0 0 0 0 128Z" class="rgm"/>${t}<path d="M0 100V128" class="rgr"/><text x="8" y="-80" class="ta" text-anchor="start">0</text><text x="-8" y="-80" class="tb" text-anchor="end">−1</text><text x="8" y="92" class="ta" text-anchor="start">${H - 1}</text><text x="-8" y="92" class="tb" text-anchor="end">−${H}</text>`;
}
function sRing(v, n, want) {
  const M = 2 ** n, sg = v < 0, u = sg ? M + v : v, s = u >= M / 2 ? u - M : u, x = 150, y = 160;
  const ring = (k, bits) => G(k, ringArt(bits), { x, y }), ptr = r => G('pt', '<path d="M0 0V-76" class="ptr"/><circle r="9" class="ptc"/>', { x, y, rot: r, r0: 0 });
  const big = (a, b) => [X('s1', 410, 64, 'со знаком', { s: 19, c: 'dim' }), X('s2', 410, 104, a, { s: 36, c: 'blt' }), X('u1', 410, 170, 'без знака', { s: 19, c: 'dim' }), X('u2', 410, 210, b, { s: 36, c: 'am' })], rot = u / M * 360;
  const steps = [st('', [ring('rg', n), ptr(0), ...(sg ? big(MN(v), '?') : big('?', v))])];
  if (n === 16) steps.unshift(st('', [ring('r8', 8), G('pt', '<path d="M0 0V-76" class="ptr"/><circle r="9" class="ptc"/>', { x, y, rot: 0 }), ...big(MN(v), '?')])), steps.splice(1, 1, st(`Кольцо байта кончается на −128. Числа ${MN(v)} на нём нет, нужно кольцо слова: ${M} делений.`, [ring('rg', 16), G('pt', '<path d="M0 0V-76" class="ptr"/><circle r="9" class="ptc"/>', { x, y, rot: 0 }), ...big(MN(v), '?')], 3000));
  const e = t => X('e', 410, 272, t, { s: 21 });
  if (sg) steps.push(st(`От нуля иду назад на ${-v} шагов.`, [ring('rg', n), ptr(-(-v / M) * 360), ...big(MN(v), '?')], 2300), st(`А если считать вперёд, на этом месте ${M} − ${-v} = ${u}. Код один, имени два.`, [ring('rg', n), ptr(-(-v / M) * 360), ...big(MN(v), u), e(`${M} − ${-v} = ${u}`)], 2800));
  else steps.push(st(`Иду вперёд до ${v}. Перешёл красную черту, значит со знаком это уже минус.`, [ring('rg', n), ptr(rot), ...big('?', v)], 2600), st(`Чтобы узнать минус, отнимаю целый круг: ${v} − ${M} = ${MN(s)}.`, [ring('rg', n), ptr(rot), ...big(MN(s), v), e(`${v} − ${M} = ${MN(s)}`)], 2800));
  if (want === 'hex') { const h = hexd(u); steps.push(st(`${u} по 16: ${Math.floor(u / 16)} и ${u % 16}. Значит ${h}.`, [ring('rg', n), ptr(-(-v / M) * 360), ...big(MN(v), u), X('e', 410, 272, `${u} = ${h}`, { s: 30 })], 2800), st(`Проверка блоками: ${bin(u, 8).match(/.{4}/g).map((t, i) => `${t} это ${h[i]}`).join(', ')}.`, blk(bin(u, 8), 4, 120, { dd: 400 }))); return { r: h, steps }; }
  return { r: sg ? '' + u : MN(s), steps };
}
/* сетка из n клеток: что не влезло, уходит в CF */
function grid(a, b, n, c0, la, lb) {
  const w = n > 4 ? 42 : 58, rx = 490, L = rx - n * w, { R, C } = carries(a, b, n, c0), D = n > 4 ? 260 : 420, res = [...R].reverse().join(''), cf = C[n - 1];
  const base = [G('fr', `<rect x="${L - 5}" y="178" width="${n * w + 8}" height="68" rx="12" class="frm"/>`), ...row('a', 74, bin(a, n), { rx, w }), ...row('b', 130, bin(b, n), { rx, w }), X('la', L - 16, 74, la, { a: 'end', s: 24, c: 'am' }), X('lb', L - 16, 130, lb, { a: 'end', s: 24, c: 'am' }), X('pl', 24, 102, '+', { s: 28 })];
  const cr = Array.from({ length: n - 1 }, (_, i) => C[i] ? X('c' + (i + 1), rx - (i + 1.5) * w, 32, '1', { s: 20, c: 'hotx', d: (i + .6) * D, f: [rx - (i + .5) * w, 80] }) : 0).filter(Boolean);
  const box = (v, t) => [G('cfb', '<rect x="-34" y="-34" width="68" height="68" rx="12" class="frm"/>', { x: 62, y: 212 }), X('cft', 62, 262, t || 'CF', { s: 19, c: 'dim' }), { k: 'cfv', ty: 'b', x: 62, y: 212, t: v, w: 46, h: 48, s: 27, c: v === '1' ? 'hot' : 'emp', d: v === '1' ? n * D : 0, f: v === '1' ? [L + w / 2, 160] : 0 }];
  return { base, cr, box, res, cf, w, rx, D, L, R: (d, c) => row('r', 212, res, { rx, w, d: d ? i => (n - 1 - i) * D : 0, c }), Q: row('r', 212, '?'.repeat(n), { rx, w }), dur: n * D + 1300 };
}
function sCF(a, b, n) {
  const g = grid(a, b, n, 0, a, b), S = a + b;
  return { r: `${g.res} и перенос ${g.cf}`, steps: [
    st('', [...g.base, ...g.Q, ...g.box('?')]),
    st(`Складываю справа налево. ${a} + ${b} = ${S}, это ${S.toString(2)}.`, [...g.base, ...g.cr, ...g.R(1), ...g.box('1')], g.dur),
    st(`В сетке только ${n} ${n === 4 ? 'клетки' : 'клеток'}. Лишняя единица выпала влево: загорелся CF. В сетке осталось ${g.res}.`, [...g.base, ...g.cr, ...g.R(), ...g.box('1')].map(o => ({ ...o, d: 0 })), 3000)] };
}
function sOF(a, b) {
  const g = grid(a, b, 8, 0, '+' + a, '+' + b), s = a + b - 256, fb = v => g.box(v, 'OF').map(o => ({ ...o, f: 0 }));
  return { r: MN(s), steps: [
    st('', [...g.base, ...g.Q, ...fb('?')]),
    st(`Складываю: ${a} + ${b} = ${a + b}.`, [...g.base, ...g.cr, ...g.R(1), ...fb('?')], g.dur),
    st('Смотри на первый бит: он стал 1. Сложили два плюса, а знак вышел минус.', [...g.base, ...g.cr, ...g.R(0, i => i ? '' : 'bad'), ...fb('1')].map(o => ({ ...o, d: 0 })), 2700),
    st(`Со знаком это ${a + b} − 256 = ${MN(s)}. Такая ошибка называется переполнение, флаг OF = 1.`, [...g.base, ...g.R(0, i => i ? '' : 'bad'), ...fb('1'), X('e', 326, 284, `${a + b} − 256 = ${MN(s)}`, { s: 24, c: 'am' })].map(o => ({ ...o, d: 0 })), 3200)] };
}
/* вычитание через сложение */
function sSub(a, b) {
  const n = 4, nb = 15 - b, g = grid(a, nb, n, 1, a, 'инверсия ' + b), one = X('p1', 242, 172, '+ 1', { a: 'end', s: 24, c: 'hotx' });
  return { r: '' + (a - b), steps: [
    st('', [X('q', 260, 60, `${a} − ${b}`, { s: 46, c: 'am' }), ...row('a', 140, bin(a, n), { rx: 376 }), ...row('b', 200, bin(b, n), { rx: 376 }), X('la', 128, 140, a, { a: 'end', s: 24, c: 'dim' }), X('lb', 128, 200, b, { a: 'end', s: 24, c: 'dim' })]),
    st(`Переворачиваю ${b}: было ${bin(b, n)}, стало ${bin(nb, n)}.`, [...g.base, ...g.Q].map(o => o.k[0] === 'b' ? { ...o, d: 200 + (3 - o.k[1]) * 120 } : o), 2300),
    st('Складываю и сразу добавляю ещё 1.', [...g.base, one, ...g.cr, ...g.R(1), ...g.box('1', 'лишняя')], g.dur),
    st(`Лишнюю единицу слева отбрасываю. Осталось ${g.res}, это ${a - b}. Вычел одним сложением!`, [...g.base, one, ...g.R(), ...g.box('1', 'лишняя').map(o => ({ ...o, op: .35 })), X('e', 374, 284, `${a} − ${b} = ${a - b}`, { s: 26, c: 'am' })].map(o => ({ ...o, d: 0 })), 3000)] };
}
/* два нуля прямого кода */
const sZero = () => ({ steps: [st('Беда прямого кода: два разных нуля, +0 и −0. Процессору это неудобно.', [lab('l1', 72, 'прямой код, +0'), ...row('a', 112, '00000000'), lab('l2', 176, 'прямой код, −0'), ...row('b', 216, '10000000', { c: i => i ? '' : 'bad' })], 2600)] });
/* сравнить ответ с верным */
function sCmp(good, mine, note) {
  const o = { h: good.length > 8 ? 38 : 50 };
  return st(note, [lab('l1', 66, 'верно'), ...row('r', 108, good, { ...o, c: i => good[i] !== mine[i] ? 'good' : '' }), lab('l2', 182, 'твой ответ'), ...row('m', 224, mine, { ...o, c: i => good[i] !== mine[i] ? 'bad' : '', d: i => i * 40 })], 3000);
}

/* шпаргалка: 16 цифр по 4 бита */
const sheet = () => Array.from({ length: 16 }, (_, i) => { const x = 74 + Math.floor(i / 4) * 124, y = 44 + i % 4 * 76; return [{ k: 'h' + i, ty: 'b', x: x - 26, y, t: hexd(i), w: 38, h: 42, s: 26, c: 'hexc', d: i * 90 }, X('hb' + i, x + 32, y, bin(i, 4), { s: 23, c: i === 15 ? 'am' : '', d: i * 90 })]; }).flat();
