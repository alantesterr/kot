'use strict';
/* Спросить у Клода: вопрос уходит в открытый чат Claude Code, ответ приходит сюда же (serv.py, zhdat.py, otvet.py).
   Чат не слушает: тот же вопрос можно открыть обычным чатом на claude.ai.
   На сайте (window.SAIT) чата рядом нет: вопрос сразу открывается в claude.ai у того, кто спрашивает. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), esc = s => ('' + s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const KEY = 'dom-ask', B = $('#cl'), SITE = !!window.SAIT; let mine = [], live = null, ctx = null, box = null, tm = 0, seen = 0, bad = 0;
  try { mine = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  const save = () => { mine = mine.slice(-40); try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch (e) {} };
  const req = (m, b) => fetch('klod' + (m === 'GET' ? '?ids=' + mine.map(x => x.id).filter(Boolean).slice(-40).join(',') : ''), { method: m, headers: { 'X-Kot': '1', ...(b ? { 'Content-Type': 'application/json' } : {}) }, body: b && JSON.stringify(b), cache: 'no-store' }).then(r => { if (!r.ok) throw 0; return r.json(); });
  /* что сейчас на экране: вопрос, варианты, ответ */
  function here(sel) {
    const U = window.TUR, o = U.cur(), m = o.m, t = o.t, z = m.STOPS[o.z], c = { tema: t + '. ' + U.TT[t - 1], chast: z.t };
    if (o.k === 'test') { const x = m.TESTS[o.n - 1]; Object.assign(c, { vid: 'тест', id: t + '.' + o.n, vopros: x.q, varianty: x.v, verno: x.v[0], otvet: o.j === undefined ? null : x.v[o.j] }); c.head = x.q; }
    else if (o.k === 'um') { Object.assign(c, { vid: 'УМКД', id: t + '.У' + o.n, vopros: m.UMK[o.n - 1][0], na_stranice: m.UMK[o.n - 1][1] }); c.head = c.vopros; }
    else if (o.tr) { Object.assign(c, { vid: 'тренажёр', id: o.tr, na_stranice: o.tx }); c.head = 'Тренажёр: ' + o.tr; }
    else { const p = o.v && U.V.P[U.V.j]; Object.assign(c, { vid: o.k === 'look' ? 'лекция' : 'тема', id: 'часть ' + (o.z + 1), fraza: p ? p.t : '', kadr: p && U.V.S[p.i] ? U.V.S[p.i].c : '' }); c.head = o.k === 'look' && p ? p.t : 'Тема ' + c.tema; }
    if (sel) { c.vydeleno = sel; c.head = sel; } return c;
  }
  const X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function make() {
    box = document.createElement('aside'); box.id = 'ask'; box.setAttribute('aria-label', 'Спросить у Клода');
    box.innerHTML = `<div class="ah"><b>Клод</b><span></span><button data-x aria-label="Закрыть">${X}</button></div><div class="al" aria-live="polite"></div><div class="af"><div class="aq0"></div><div class="ch"></div><div class="ar"><textarea rows="1" maxlength="1500" placeholder="Что непонятно?" aria-label="Вопрос Клоду"></textarea><button data-mic aria-pressed="false" aria-label="Сказать голосом" title="Сказать голосом"><svg viewBox="0 0 24 24"><path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4"/></svg></button><button data-s>Спросить</button></div></div>`;
    document.body.append(box); $('[data-x]', box).onclick = shut; $('[data-s]', box).onclick = () => { ear(0); send($('textarea', box).value); }; $('[data-mic]', box).onclick = () => ear(!R);
    $('textarea', box).onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(e.target.value); } }; $('textarea', box).oninput = e => { e.target.style.height = 'auto'; e.target.style.height = Math.min(130, e.target.scrollHeight + 2) + 'px'; };
    box.addEventListener('keydown', e => { if (e.key !== 'Escape') e.stopPropagation(); });
  }
  function open(sel) {
    if (!box) { make(); void box.offsetWidth; } window.TUR.stop(); ctx = here(sel); $('.aq0', box).innerHTML = `${esc(ctx.head.slice(0, 400))}`;
    const C = ctx.vid === 'тест' ? (ctx.otvet === null ? ['Объясни тему, но без ответа', 'На похожем примере'] : ['Объясни проще', 'Почему не другие варианты?', 'На другом примере']) : ['Объясни проще', 'Приведи пример', 'Что из этого спросят?'];
    $('.ch', box).innerHTML = C.map(t => `<button>${t}</button>`).join(''); [...$('.ch', box).children].forEach(b => b.onclick = () => send(b.textContent));
    seen = mine.filter(x => x.a).length; B.classList.remove('new'); box.classList.add('on'); draw(); poll(); if (innerWidth > 699) setTimeout(() => on() && $('textarea', box).focus({ preventScroll: true }), 80);
  }
  /* голос: слова сами встают в поле, их можно поправить и отправить. Слышит сам браузер (Chrome, Edge),
     а в панели приложения Клода микрофон закрыт, там речь печатает Windows (Win + H нажимает serv.py) */
  const tel = /Android|iPhone|iPad/.test(navigator.userAgent), mac = /Mac/.test(navigator.platform); let R = null, deaf = 0; const tip = t => { let e = $('.mt', box); if (!e) $('.af', box).append(e = Object.assign(document.createElement('div'), { className: 'mt' })); e.textContent = t; };
  async function win() {
    deaf = 1; const x = $('textarea', box); x.focus(); let r = {}; if (!SITE) try { r = await fetch('mik', { method: 'POST', headers: { 'X-Kot': '1' } }).then(r => r.ok ? r.json() : {}); } catch (e) {}
    x.focus(); tip(r.ok ? 'Говори, Windows печатает слова в это поле. Нажми микрофон ещё раз, чтобы остановить.' : r.lang ? 'Переключи язык ввода на русский (Alt + Shift) и нажми микрофон ещё раз.' : tel ? 'Нажми микрофон на клавиатуре телефона и говори, слова встанут в это поле.' : mac ? 'Нажми на клавиатуре клавишу с микрофоном (F5) и говори, слова встанут в это поле. Если не слышит: Системные настройки, Клавиатура, Диктовка.' : 'Нажми Win + H и говори: Windows напечатает слова в это поле.');
  }
  async function ear(on) {
    const b = $('[data-mic]', box), x = $('textarea', box), K = window.SpeechRecognition || window.webkitSpeechRecognition; if (!on) { const r = R; R = null; b.setAttribute('aria-pressed', false); if (r) { r.stop(); tip(''); } return; }
    if (!K || deaf || await navigator.permissions?.query({ name: 'microphone' }).then(p => p.state === 'denied', () => 0)) return win();
    const was = x.value.trim(), t0 = Date.now(); let got = 0; R = new K(); R.lang = 'ru-RU'; R.continuous = R.interimResults = true; b.setAttribute('aria-pressed', true); tip('Говори, что непонятно…');
    R.onresult = e => { got = 1; x.value = (was ? was + ' ' : '') + [...e.results].map(r => r[0].transcript).join(' ').trim(); x.dispatchEvent(new Event('input')); }; R.onerror = e => { if (e.error !== 'no-speech' && e.error !== 'aborted') { ear(0); win(); } }; R.onend = () => { if (!R) return; ear(0); if (!got && Date.now() - t0 < 2500) win(); }; try { R.start(); } catch (e) { ear(0); win(); }
  }
  function shut() { ear(0);  box.classList.remove('on'); B.focus({ preventScroll: true }); }
  const on = () => box && box.classList.contains('on');
  function draw() {
    if (!box) return; const l = $('.al', box), s = $('.ah span', box), w = mine.filter(x => !x.a);
    s.className = live && live.on ? 'up' : ''; s.textContent = SITE ? 'ответит в claude.ai' : bad ? 'нет связи с чатом' : !live ? '' : live.on ? 'на связи, отвечает из нашего чата' : live.busy ? 'читает и пишет ответ' : 'сейчас не слушает';
    l.innerHTML = mine.length ? mine.map(x => `<div class="me1"><small>${esc(x.id0 ? x.id0 + '. ' : '')}${esc(x.head.slice(0, 110))}${x.head.length > 110 ? '…' : ''}</small>${esc(x.t)}</div>${x.a ? `<div class="kl">${window.TUR.md(x.a)}</div>` : SITE ? `<button class="cai" data-i="${mine.indexOf(x)}">Открыть ещё раз</button>` : x === w[w.length - 1] ? `<div class="wt">${!x.id || bad || live && !live.on && !live.busy ? 'Чат сейчас не слушает. Напиши Клоду в чате «ответь» или открой этот вопрос в claude.ai.' : 'Клод пишет ответ. Обычно это занимает меньше минуты, можно пока идти дальше.'}</div>${!x.id || bad || live && !live.on && !live.busy ? `<button class="cai" data-i="${mine.indexOf(x)}">Открыть в claude.ai</button>` : ''}` : ''}`).join('') : '<p class="em">Спроси про то, что сейчас на экране. ' + (SITE ? 'Вопрос вместе с этим местом курса откроется в твоём Клоде на claude.ai. ' : '') + 'Можно выделить любой кусок текста мышкой, и он попадёт в вопрос.</p>';
    l.querySelectorAll('.cai').forEach(b => b.onclick = () => web(mine[b.dataset.i])); l.scrollTop = l.scrollHeight; const k = l.querySelectorAll('.kl'), e = k[k.length - 1]; if (e && mine[mine.length - 1].a) l.scrollTop = e.offsetTop - l.offsetTop - 70;
  }
  async function send(t) {
    t = t.trim(); if (!t) return $('textarea', box).focus(); const { head, ...c } = ctx;
    const it = { id: '', id0: ctx.vid === 'тест' || ctx.vid === 'УМКД' ? ctx.id : '', head, t, p: text(t, c) };
    if (SITE) { mine.push(it); save(); $('textarea', box).value = ''; $('textarea', box).style.height = ''; draw(); return web(it); }
    try { const r = await req('POST', { t, ...c }); it.id = r.id; bad = 0; live = r.live; } catch (e) { bad = 1; }
    mine.push(it); save(); $('textarea', box).value = ''; $('textarea', box).style.height = ''; draw(); if (it.id) poll();
  }
  /* вопрос целиком одним текстом: для обычного чата */
  const text = (t, c) => [`Я готовлюсь к экзамену по архитектуре компьютера. Объясни по-русски, просто и коротко, с примером.`, `Тема ${c.tema}.`, c.vopros ? `Вопрос: ${c.vopros}` : c.vid === 'тренажёр' ? `Тренажёр «${c.id}», на экране: ${c.na_stranice}` : c.fraza ? `Из лекции: ${c.fraza}` : '', c.varianty ? `Варианты: ${c.varianty.join('; ')}.` + (c.otvet ? ` Мой ответ: ${c.otvet}. Верный ответ: ${c.verno}.` : ' Ответ не называй, объясни только тему: ответить хочу без подсказки.') : '', c.vid === 'УМКД' && c.na_stranice ? `Ответ в учебнике: ${c.na_stranice}` : '', c.vydeleno && c.vydeleno !== c.vopros ? `Непонятное место: ${c.vydeleno}` : '', `Мой вопрос: ${t}`].filter(Boolean).join('\n');
  function web(x) { const p = x.p || `${x.head}\n${x.t}`; navigator.clipboard?.writeText(p).catch(() => 0); window.open('https://claude.ai/new?q=' + encodeURIComponent(p.slice(0, 3000)), '_blank', 'noopener'); tip('Вопрос скопирован. Если поле в чате пустое, нажми ' + (mac ? 'Cmd' : 'Ctrl') + ' + V.'); }
  async function poll() {
    if (SITE) return;
    clearTimeout(tm); const w = mine.some(x => x.id && !x.a), was = JSON.stringify([live, bad]); let ch = 0;
    try { const r = await req('GET'); live = r.live; bad = 0; mine.forEach(x => { if (!x.a && r.a[x.id]) { x.a = r.a[x.id]; ch = 1; } }); if (ch) save(); } catch (e) { bad = 1; }
    if (on()) { if (ch || JSON.stringify([live, bad]) !== was) draw(); seen = mine.filter(x => x.a).length; } else if (ch) { B.classList.add('new'); if (window.snd) try { window.snd('ok'); } catch (e) {} }
    if (w || on()) tm = setTimeout(poll, w ? 2000 : 6000);
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && on()) { e.stopImmediatePropagation(); shut(); } }, true);
  if (mac && B.title) B.title = B.title.replace('Alt', 'Option');
  B.onclick = () => on() ? shut() : open(('' + getSelection()).trim().slice(0, 700)); addEventListener('keydown', e => { if (e.altKey && e.code === 'KeyC') { e.preventDefault(); B.click(); } });
  /* выделили текст: рядом появляется кнопка */
  let pill = null; const off = () => { if (pill) { pill.remove(); pill = null; } };
  document.addEventListener('selectionchange', () => { if (!('' + getSelection()).trim()) off(); });
  addEventListener('pointerup', e => setTimeout(() => {
    if (e.target.closest && e.target.closest('#ask,#pill')) return; const g = getSelection(), t = ('' + g).trim(); off(); if (t.length < 3 || !g.rangeCount || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return; const r = g.getRangeAt(0).getBoundingClientRect(), nd = g.getRangeAt(0).startContainer.parentElement; if (!r.width) return;
    pill = document.createElement('button'); pill.id = 'pill'; pill.textContent = 'Спросить у Клода'; ($('#lec') || document.body).append(pill); pill.style.left = Math.max(8, Math.min(innerWidth - pill.offsetWidth - 8, r.left + r.width / 2 - pill.offsetWidth / 2)) + 'px'; pill.style.top = (r.bottom + 52 < innerHeight ? r.bottom + 8 : Math.max(8, r.top - 48)) + 'px';
    pill.onpointerdown = x => x.preventDefault(); pill.onclick = () => { const s = t.slice(0, 700); off(); g.removeAllRanges(); $('#lec')?.close(); window.TUR.near(nd); open(s); };
  }, 10));
  if (mine.some(x => x.id && !x.a)) setTimeout(poll, 1500); window.ASK = { open, here, mine: () => mine };
})();
