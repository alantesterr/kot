'use strict';
/* звук голоса: какие голоса есть, тембр, воздух, комната. Один и тот же для курса и для студии */
const ZVUK = (() => {
  /* имя, описание, 1 = голос из интернета, кто заменит, если интернет пропал */
  const VOI = [['andrew', 'Андрей', 'рассказчик', 1, 'eugene'], ['xenia', 'Ксения', 'мягкая'], ['baya', 'Бая', 'спокойная'], ['kseniya', 'Ксюша', 'звонкая'], ['eugene', 'Евгений', 'спокойный'], ['aidar', 'Айдар', 'бодрый'], ['dima', 'Дмитрий', 'диктор, сеть', 1, 'eugene'], ['sveta', 'Светлана', 'ровная, сеть', 1, 'xenia'], ['ava', 'Ава', 'живая, сеть', 1, 'xenia']];
  /* p высота (готовится при записи), tep теплота, yas чёткость, kom комната, pau пауза между фразами */
  const READY = [['Ролик', { p: '', tep: 6, yas: 8, kom: 0, pau: 120 }], ['Уютный', { p: '', tep: 6, yas: 3, kom: 1, pau: 280 }], ['Чистый', { p: '', tep: 2, yas: 4, kom: 0, pau: 180 }], ['Диктор', { p: 'low', tep: 6, yas: 7, kom: 0, pau: 220 }], ['Котик', { p: 'high', tep: 2, yas: 6, kom: 1, pau: 160 }], ['Зал', { p: '', tep: 4, yas: 5, kom: 6, pau: 320 }]];
  const TON = ['x-low', 'low', '', 'high', 'x-high'], DEF = READY[1][1], fix = o => ({ ...DEF, ...(o || {}) });
  const same = (a, b) => Object.keys(DEF).every(k => a[k] === b[k]), name = o => (READY.find(([, x]) => same(x, fix(o))) || ['Свой звук'])[0];
  /* комната: короткий затухающий шум, каждый раз одинаковый */
  const room = ac => { const n = Math.round(ac.sampleRate * .7), b = ac.createBuffer(2, n, ac.sampleRate); let s = 7; for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 1073741823 - 1) * Math.exp(-6.5 * i / n) * Math.min(1, i / 260); } } return b; };
  function chain(ac) {
    const bq = (type, f, q) => { const n = ac.createBiquadFilter(); n.type = type; n.frequency.value = f; if (q) n.Q.value = q; return n; };
    const inn = bq('highpass', 70), lo = bq('lowshelf', 230), mid = bq('peaking', 2900, .8), hi = bq('highshelf', 7200), cp = ac.createDynamicsCompressor(), dry = ac.createGain(), wet = ac.createGain(), cv = ac.createConvolver(), dark = bq('lowpass', 4200), out = ac.createGain();
    cp.threshold.value = -22; cp.ratio.value = 2.4; cp.knee.value = 14; cp.attack.value = .006; cp.release.value = .18; cv.buffer = room(ac); out.gain.value = .74;
    inn.connect(lo).connect(mid).connect(hi).connect(cp); cp.connect(dry).connect(out); cp.connect(cv).connect(dark).connect(wet).connect(out);
    return { inn, out, set(o, now) { o = fix(o); const t = ac.currentTime, v = (p, x) => now ? p.value = x : p.setTargetAtTime(x, t, .04); v(lo.gain, o.tep * .85 - 1.5); v(mid.gain, (o.yas - 4) * .9); v(hi.gain, (o.yas - 4) * 1.1); v(wet.gain, o.kom * .055); v(dry.gain, 1 - o.kom * .025); } };
  }
  let ac, ch, an, el;
  /* провести плеер через обработку; не дали звук сразу, значит играем как есть */
  async function on(au, o) {
    try {
      ac ??= new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' }); if (ac.state !== 'running') await Promise.race([ac.resume(), new Promise(r => setTimeout(r, 300))]); if (ac.state !== 'running') return 0;
      if (!ch) { ch = chain(ac); an = ac.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = .75; ch.out.connect(an).connect(ac.destination); ch.set(o, 1); }
      if (el !== au) { ac.createMediaElementSource(au).connect(ch.inn); el = au; } ch.set(o); return 1;
    } catch (e) { return 0; }
  }
  /* готовая запись целиком: фразы подряд, с паузами и тем же звуком */
  async function mix(bufs, o) {
    const R = 32000, d = new OfflineAudioContext(1, 1, R), B = []; for (const b of bufs) B.push(await d.decodeAudioData(b)); o = fix(o); const gap = o.pau / 1000;
    const len = B.reduce((s, b) => s + b.duration + gap, .9), c = new OfflineAudioContext(1, Math.ceil(len * R), R), h = chain(c); h.set(o, 1); h.out.connect(c.destination); let t = .1; B.forEach(b => { const s = c.createBufferSource(); s.buffer = b; s.connect(h.inn); s.start(t); t += b.duration + gap; }); return c.startRendering();
  }
  function wav(b) {
    const x = b.getChannelData(0), v = new DataView(new ArrayBuffer(44 + x.length * 2)), S = (p, s) => [...s].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0))); let m = 0; for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i])); const k = m > .97 ? .97 / m : 1;
    S(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); S(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, b.sampleRate, true); v.setUint32(28, b.sampleRate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); S(36, 'data'); v.setUint32(40, x.length * 2, true);
    for (let i = 0; i < x.length; i++) v.setInt16(44 + i * 2, Math.round(x[i] * k * 32767), true); return new Blob([v], { type: 'audio/wav' });
  }
  const url = (vo, p, t) => `golos?v=${vo}&p=${p}&t=${encodeURIComponent(t)}`, H = { 'X-Kot': '1' };
  /* запись фразы; голос из интернета не ответил за 6 секунд, тогда эту фразу скажет свой */
  /* сайт без программы (window.SAIT): записи лежат файлами golos/<имя>.mp3, имя это начало SHA-1 от фразы (koncept/sait/sobrat_sait.py) */
  const fajl = async t => 'golos/' + [...new Uint8Array(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(t.trim())))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('') + '.mp3';
  const get = window.SAIT ? async (vo, p, t) => { const r = await fetch(await fajl(t), { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw 0; return r.blob(); } : (vo, p, t) => { const x = VOI.find(v => v[0] === vo) || VOI[1], one = (v, ms) => fetch(url(v, p, t), { headers: H, signal: AbortSignal.timeout(ms) }).then(r => r.ok ? r.blob() : Promise.reject()); return x[3] ? one(vo, 6000).catch(() => one(x[4], 14000)) : one(vo, 20000); };
  /* Safari даёт звук только после нажатия: первое же нажатие на странице его включает */
  const first = au => { try { ac ??= new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' }); ac.resume().catch(() => {}); if (!au.src) { au.src = URL.createObjectURL(wav({ sampleRate: 8000, getChannelData: () => new Float32Array(400) })); au.play().catch(() => {}); } } catch (e) {} };
  return { get, fajl, first, VOI, READY, TON, DEF, fix, same, name, on, set: o => ch && ch.set(o), an: () => an, mix, wav, url, H };
})();
