// 햇님 마을 땅따먹기 음악 · 효과음 · © 2026 햇살이 아빠 · CC BY-NC-ND 4.0
const SFX = (() => {
  let ctx = null, master = null, vol = 0.7, lastMajor = 0;
  function audio() {
    if (vol <= 0) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
      master = ctx.createGain(); master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    master.gain.value = Math.pow(vol, 1.6) * 0.9;
    return ctx;
  }
  const NOTE = {};
  ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].forEach((n, i) => { for (let o = 2; o <= 8; o++) NOTE[n + o] = 440 * Math.pow(2, (i - 9) / 12 + (o - 4)); });
  const f = n => (typeof n === 'number' ? n : NOTE[n]);
  const PARTS = [[1, 1], [3.93, 0.35], [9.2, 0.08]], DECAY = 0.55;

  function noise(t, dur, freq, v, q) {
    const c = audio(); if (!c) return; const start = c.currentTime + t;
    const len = Math.max(1, Math.floor(c.sampleRate * dur)), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = q || 4; g.gain.value = v;
    s.connect(bp); bp.connect(g); g.connect(master); s.start(start);
  }
  function mallet(n, t, len, v) {
    const c = audio(); if (!c) return; t = t || 0; len = len || 1; v = v == null ? 1 : v;
    const start = c.currentTime + t + 0.01, fr = f(n);
    PARTS.forEach(([mul, g], k) => {
      const o = c.createOscillator(), a = c.createGain();
      o.type = 'sine'; o.frequency.value = fr * mul;
      const d = DECAY * len / (1 + k * 1.6);
      a.gain.setValueAtTime(0.0001, start);
      a.gain.exponentialRampToValueAtTime(0.32 * g * v, start + 0.004);
      a.gain.exponentialRampToValueAtTime(0.0001, start + d);
      o.connect(a); a.connect(master); o.start(start); o.stop(start + d + 0.05);
    });
    noise(t + 0.01, 0.012, 3000 + fr, 0.125 * v);
  }
  function wood(freq, t, v) {
    const c = audio(); if (!c) return; t = t || 0; v = v == null ? 1 : v;
    const start = c.currentTime + t + 0.01, o = c.createOscillator(), a = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq * 1.5, start); o.frequency.exponentialRampToValueAtTime(freq, start + 0.02);
    a.gain.setValueAtTime(0.0001, start); a.gain.exponentialRampToValueAtTime(0.35 * v, start + 0.003); a.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);
    o.connect(a); a.connect(master); o.start(start); o.stop(start + 0.12);
    noise(t + 0.01, 0.01, freq * 2.5, 0.25 * v, 6);
  }
  function slide(from, to, t, dur, v) {
    const c = audio(); if (!c) return; const start = c.currentTime + t + 0.01, o = c.createOscillator(), a = c.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(f(from), start); o.frequency.exponentialRampToValueAtTime(f(to), start + dur);
    a.gain.setValueAtTime(0.0001, start); a.gain.exponentialRampToValueAtTime(0.12 * v, start + 0.02); a.gain.exponentialRampToValueAtTime(0.0001, start + dur + 0.08);
    o.connect(a); a.connect(master); o.start(start); o.stop(start + dur + 0.12);
  }
  const major = () => { lastMajor = performance.now(); };
  function thump(t, freq, v) {
    const c = audio(); if (!c) return; const start = c.currentTime + t + 0.01, o = c.createOscillator(), a = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq * 2.2, start); o.frequency.exponentialRampToValueAtTime(freq, start + 0.09);
    a.gain.setValueAtTime(0.0001, start); a.gain.exponentialRampToValueAtTime(0.55 * v, start + 0.006); a.gain.exponentialRampToValueAtTime(0.0001, start + 0.32);
    o.connect(a); a.connect(master); o.start(start); o.stop(start + 0.36);
    noise(t + 0.01, 0.06, 400, 0.3 * v, 1.2);
  }
  let diceStyle = 'classic', rollIdx = 0;
  function toneG(type, f1, f2, dt, dur, v) {
    const c = audio(); if (!c) return; const t = c.currentTime + dt + 0.01, o = c.createOscillator(), g = c.createGain(); o.type = type;
    o.frequency.setValueAtTime(f1, t); if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + Math.min(0.035, dur));
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.03);
  }
  function feltHit(t, v, thunk) {
    const c = audio(); if (!c) return; const st = c.currentTime + t + 0.01, d = 0.045, len = Math.floor(c.sampleRate * d), buf = c.createBuffer(1, len, c.sampleRate), x = buf.getChannelData(0);
    for (let i = 0; i < len; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const s = c.createBufferSource(), bp = c.createBiquadFilter(), lp = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 1500 * (0.85 + Math.random() * 0.35); bp.Q.value = 2.2; lp.type = 'lowpass'; lp.frequency.value = 2600; g.gain.value = v * 0.9;
    s.connect(bp); bp.connect(g); g.connect(lp); lp.connect(master); s.start(st);
    if (thunk) { const k = c.createOscillator(), a = c.createGain(); k.type = 'sine'; k.frequency.setValueAtTime(120, st); k.frequency.exponentialRampToValueAtTime(84, st + 0.06);
      a.gain.setValueAtTime(0.0001, st); a.gain.exponentialRampToValueAtTime(0.5 * thunk * v, st + 0.004); a.gain.exponentialRampToValueAtTime(0.0001, st + 0.09); k.connect(a); a.connect(master); k.start(st); k.stop(st + 0.11); }
  }
  function feltRoll(t0, dur) {
    let t = t0, gap = 0.1 + Math.random() * 0.03, v = 1.45, k = 1;
    t += gap; gap *= 0.85;
    const end = t0 + dur - 0.02;
    while (t < end && k < 14) { const vv = v * (0.85 + Math.random() * 0.3); feltHit(t, vv, 0.9 * 0.25 * v); t += gap; gap *= 0.8 + Math.random() * 0.08; v *= 0.8; k++; if (gap < 0.028) gap = 0.028 + Math.random() * 0.01; }
    feltHit(t0 + dur - 0.05, 0.22, 0); feltHit(t0 + dur, 0.32, 0.18);
  }
  const ROLLY = { modes: [[210, 0.45, 18], [360, 0.5, 30], [600, 1, 42], [780, 0.85, 45], [900, 0.9, 50], [1030, 0.6, 55], [1500, 0.35, 40]], bright: 0.1,
    hits: [[0, 1], [0.116, 0.92], [0.205, 0.92], [0.224, 0.21], [0.269, 0.72], [0.291, 0.25], [0.327, 0.9], [0.346, 0.25], [0.379, 0.57], [0.423, 0.4], [0.491, 0.19], [0.515, 0.45], [0.543, 0.32]] };
  function modalHit(t, modes, v, bright) {
    const c = audio(); if (!c) return; const st = c.currentTime + t + 0.01, len = Math.floor(c.sampleRate * 0.0015), buf = c.createBuffer(1, len, c.sampleRate), x = buf.getChannelData(0);
    for (let i = 0; i < len; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    for (const [f, g, q] of modes) { const bp = c.createBiquadFilter(), a = c.createGain(); bp.type = 'bandpass'; bp.frequency.value = f * (0.96 + Math.random() * 0.08); bp.Q.value = q; a.gain.value = g * v * q * 0.5; src.connect(bp); bp.connect(a); a.connect(master); }
    if (bright) { const hp = c.createBiquadFilter(), a = c.createGain(); hp.type = 'highpass'; hp.frequency.value = 3500; a.gain.value = bright * v; src.connect(hp); hp.connect(a); a.connect(master); }
    src.start(st);
  }
  function rollyRoll(n, dur) {
    const L = ROLLY, last = L.hits[L.hits.length - 1][0], k = (dur - 0.06) / last;
    L.hits.forEach(([t, a], i) => {
      if (n === 1 && i > 0 && Math.random() < 0.4) return;
      const modes = L.modes.filter((m, j) => j === 2 || Math.random() < 0.8);
      modalHit(Math.max(0, t * k + (i ? (Math.random() - 0.5) * 0.016 : 0)), modes, a * (0.85 + Math.random() * 0.3) * 0.75, L.bright);
    });
    modalHit(dur, L.modes.slice(2, 4), 0.12, L.bright * 0.5);
  }
  const DICE = {
    classic: { rattle(i, dt = 0) { wood(700 + Math.random() * 700, dt, 0.55); wood(700 + Math.random() * 700, dt + 0.03, 0.4); }, end(dt = 0) { wood(520, dt, 1); wood(610, dt + 0.08, 0.9); } },
    marimba: { rattle(i, dt = 0) { const seq = [523, 587, 659, 587, 784, 659, 880], fr = seq[i % seq.length]; toneG('sine', fr, fr, dt, 0.09, 0.26); },
      end(dt = 0) { toneG('triangle', 523, 523, dt, 0.18, 0.36); toneG('triangle', 784, 784, dt + 0.09, 0.2, 0.34); } },
    felt: { roll(dur, n) { for (let j = 0; j < n; j++) feltRoll(j * (0.025 + Math.random() * 0.02), dur); } },
    rolly: { roll(dur, n) { rollyRoll(n, dur); } }
  };
  const LEVEL = {"treeShake": 1.2, "treeDrop": 1.3, "crow": 2.6, "cousin": 2.4, "again": 1.7, "trainRun": 1.0, "trainRide": 1.4, "whistle": 1.1, "steamHiss": 1.0, "down": 1.57, "skip": 1.74, "mochiStop": 1.38, "mochiSlow": 1.76, "mochiPut": 2.07};
  const DICE_GAIN = {"classic": 2.72, "marimba": 2.54, "felt": 1.76, "rolly": 3.05};
  let diceBus = null, diceBoost = null;
  function diceOut(fn) {
    const c = audio(); if (!c) return;
    if (!diceBus || diceBus.context !== c) {
      const g = c.createGain(), b = c.createGain(), k = c.createDynamicsCompressor(), z = c.createGain();
      k.threshold.value = -3; k.knee.value = 0; k.ratio.value = 20; k.attack.value = 0.001; k.release.value = 0.1; z.gain.value = 0.82;
      g.connect(b); b.connect(k); k.connect(z); z.connect(c.destination); diceBus = g; diceBoost = b;
    }
    diceBus.gain.value = master.gain.value; diceBoost.gain.value = DICE_GAIN[diceStyle] || 1;
    const m = master; master = diceBus; try { fn(); } catch (e) {} master = m;
  }
  let runBus = null;
  const S = {
    tap() { mallet('G6', 0, 0.25, 0.6); },
    tick() { wood(820, 0, 0.7); },
    rattle(o) { const D = DICE[diceStyle] || DICE.classic; diceOut(() => { if (D.roll) { if (rollIdx++ === 0) D.roll((o && o.dur) || 0.63, Math.min(3, (o && o.n) || 2)); } else D.rattle(rollIdx++); }); },
    diceBounce(o) {
      const v = Math.max(0.08, Math.min(1.2, (o && o.v) || 0.75)), kind = (o && o.kind) || 'wood';
      diceOut(() => {
        if (diceStyle === 'classic') wood((kind === 'clack' ? 960 : 680) + Math.random() * 520, 0, 0.72 * v);
        else if (diceStyle === 'marimba') { const seq = [523, 587, 659, 587, 784, 659, 880], fr = seq[(rollIdx++) % seq.length]; toneG('sine', fr, fr, 0, 0.09, 0.28 * v); }
        else if (diceStyle === 'felt') feltHit(0, 1.15 * v, v > 0.45 && kind !== 'clack' ? 0.26 : 0);
        else modalHit(0, ROLLY.modes.filter((_, j) => j === 2 || Math.random() < 0.8), 0.74 * v, ROLLY.bright);
      });
    },
    diceEnd(dbl, quietEnd) { const D = DICE[diceStyle] || DICE.classic; rollIdx = 0; if (!quietEnd && D.end) diceOut(() => D.end()); if (dbl) ['E6', 'G6', 'C7'].forEach((n, k) => mallet(n, 0.2 + k * 0.07, 0.6, 0.55)); },
    dicePreview() { const D = DICE[diceStyle] || DICE.classic; diceOut(() => { if (D.roll) D.roll(0.63, 2); else { for (let k = 0; k < 5; k++) D.rattle(k, k * 0.14); D.end(0.63); } }); },

    step(i) { wood(900 + ((i || 0) % 6) * 60, 0, 0.7); },
    trainRun(o) {
      const c = audio(); if (!c) return; const T = (o && o.T) || 4.05, W = (o && o.w) || 2.3, WL = (o && o.wl) || 1.2;
      const AC = Math.min(1.6, T * 0.25), DC = Math.min(1.2, T * 0.22);
      const bus = c.createGain(); bus.connect(master); const m = master; master = bus; runBus = bus;
      try {
        const len = Math.floor(c.sampleRate * (T + 0.6)), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
        let last = 0; for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
        const src = c.createBufferSource(), lp = c.createBiquadFilter(), g = c.createGain(), t0 = c.currentTime + 0.02;
        src.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = 320;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.16, t0 + AC); g.gain.setValueAtTime(0.16, t0 + T - DC); g.gain.exponentialRampToValueAtTime(0.0001, t0 + T + 0.4);
        src.connect(lp); lp.connect(g); g.connect(master); src.start(t0); src.stop(t0 + T + 0.6);
        const gapAt = t => (t < AC ? 0.42 - (0.42 - 0.19) * (t / AC) : t > T - DC ? 0.19 + (0.36 - 0.19) * ((t - (T - DC)) / DC) : 0.19);
        for (let t = 0.05, j = 0; t < T; t += gapAt(t), j++) {
          const b = j % 4, dur = Math.min(0.17, gapAt(t) * 0.85), fade = t < 0.6 ? 0.5 + t / 1.2 : t > T - 0.6 ? Math.max(0.3, (T - t) / 0.6) : 1;
          if (b < 2) { noise(t, dur, 1300, (b ? 0.45 : 0.62) * fade, 0.7); noise(t, dur * 0.6, 3000, 0.1 * fade, 1); }
          else { noise(t, dur * 1.2, 450, (b === 2 ? 0.72 : 0.55) * fade, 0.7); if (b === 2) thump(t, 70, 0.3 * fade); }
        }
        for (let t = 0.7; t < T - 0.4; t += 0.9) { noise(t, 0.03, 1800, 0.14, 9); wood(170, t, 0.3); noise(t + 0.09, 0.03, 2000, 0.11, 9); wood(190, t + 0.09, 0.22); }
        if (W < T) S.whistle({ len: WL, dt: W });
      } finally { master = m; bus.gain.value = 1; }
    },
    trainRide() {
      const gap = 0.2, t0 = 0.12;
      for (let j = 0; j < 4; j++) { const t = t0 + j * gap;
        if (j < 2) { noise(t, 0.16, 1500, 0.3, 0.7); noise(t, 0.1, 3200, 0.08, 1); }
        else { noise(t, 0.2, 420, 0.6, 0.7); thump(t, 68, 0.35); } }
      S.whistle({ len: 0.5, dt: t0 + 4 * gap + 0.05 });
    },
    whistle(o) {
      const c = audio(); if (!c) return; const len = (o && o.len) || 0.6, t = c.currentTime + 0.02 + ((o && o.dt) || 0);
      [[290, 0.11], [500, 0.14], [580, 0.12]].forEach(([fr, v]) => {
        const os = c.createOscillator(), a = c.createGain(), lp = c.createBiquadFilter();
        os.type = 'sawtooth'; os.frequency.setValueAtTime(fr * 0.95, t); os.frequency.linearRampToValueAtTime(fr, t + 0.14); os.frequency.setValueAtTime(fr, t + len - 0.12); os.frequency.linearRampToValueAtTime(fr * 0.97, t + len + 0.1);
        lp.type = 'lowpass'; lp.frequency.value = 1600;
        a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(v, t + 0.1); a.gain.setValueAtTime(v, t + len - 0.1); a.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.18);
        os.connect(lp); lp.connect(a); a.connect(master); os.start(t); os.stop(t + len + 0.22);
      });
      noise(t - c.currentTime, len + 0.15, 560, 0.12, 1.5);
    },
    steamHiss() { noise(0, 0.95, 4200, 0.3, 0.6); noise(0.04, 0.5, 2400, 0.12, 0.8); },
    arrive() { mallet('C5', 0, 1.1, 0.9); mallet('G5', 0.005, 0.6, 0.35); },
    coinIn() { if (performance.now() - lastMajor < 500) return; mallet('E6', 0, 0.5, 0.8); mallet('C7', 0.08, 0.9, 0.8); },
    coinOut() { if (performance.now() - lastMajor < 500) return; mallet('G4', 0, 0.35, 0.8); mallet('C4', 0.09, 0.5, 0.9); },
    build1() { major(); wood(760, 0, 0.8); wood(980, 0.1, 0.7); mallet('E6', 0.2, 0.6, 0.7); },
    build3() { major(); thump(0, 70, 0.9); wood(260, 0.02, 1); mallet('G4', 0.14, 0.9, 0.7); ['C6', 'E6', 'G6', 'C7', 'E7'].forEach((n, k) => mallet(n, 0.32 + k * 0.07, 1.1, 0.5)); mallet('C6', 0.72, 2, 0.35); },
    build(nice) { nice ? S.build3() : S.build1(); },
    buildNice() { S.build3(); },
    down() { slide('G5', 'C5', 0, 0.12, 1.2); wood(700, 0.13, 0.7); mallet('E5', 0.16, 0.5, 0.5); },
    lateBell(last) { (last ? ['G5', 'C6', 'E6', 'G6'] : ['E5', 'A5', 'E6']).forEach((n, k) => mallet(n, k * 0.11, 1.0, 0.48)); },
    treeShake() { for (let k = 0; k < 5; k++) noise(k * 0.07, 0.09, 2600 + k * 200, 0.22, 0.9); },
    treeDrop(n) { const m = Math.max(1, Math.min(6, n || 3)); for (let k = 0; k < m; k++) wood(820 + ((k * 137) % 300), 0.05 + k * 0.08, 0.7); },
    crow() { const c = audio(); if (!c) return; [0, 0.34].forEach(dt => { const t = c.currentTime + 0.02 + dt, o = c.createOscillator(), a = c.createGain(), bp = c.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(760, t); o.frequency.exponentialRampToValueAtTime(430, t + 0.26); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 1.4;
      a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(0.22, t + 0.03); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      o.connect(bp); bp.connect(a); a.connect(master); o.start(t); o.stop(t + 0.3); noise(dt + 0.02, 0.12, 1100, 0.1, 2); }); },
    cousin() { const c = audio(); if (!c) return; for (let k = 0; k < 4; k++) noise(k * 0.05, 0.07, 3200 + k * 300, 0.2, 1.1);
      [0.26, 0.36, 0.46].forEach(dt => { const t = c.currentTime + dt, o = c.createOscillator(), a = c.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(2900, t); o.frequency.exponentialRampToValueAtTime(2300, t + 0.05);
        a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(0.16, t + 0.008); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
        o.connect(a); a.connect(master); o.start(t); o.stop(t + 0.07); }); },
    again() { slide('C5', 'G5', 0, 0.12, 1.1); slide('E5', 'C6', 0.13, 0.12, 1.1); mallet('C6', 0.27, 0.5, 0.5); },
    mono() {
      major();
      [['G5', 0], ['G5', 0.13], ['C6', 0.26], ['E6', 0.52], ['D6', 0.65], ['G6', 0.78]].forEach(([n, t]) => mallet(n, t, 0.7, 0.8));
      ['C6', 'E6', 'G6'].forEach(n => mallet(n, 1.04, 1.8, 0.5)); mallet('C5', 1.04, 1.8, 0.55);
    },
    unpair() { major(); noise(0, 0.05, 3400, 0.5, 1.6); wood(210, 0.01, 1); noise(0.05, 0.14, 900, 0.3, 1); [['E6', 0.22], ['C6', 0.38], ['G5', 0.54]].forEach(([n, t]) => mallet(n, t, 0.6, 0.75)); slide('E5', 'A4', 0.72, 0.5, 0.9); },
    countTick(k) { wood(1100 + Math.min(10, k || 0) * 45, 0, 0.35); },
    impact() { major(); thump(0, 55, 1); mallet('C4', 0.02, 0.8, 0.5); },
    stack(k) { major(); k = k || 0; thump(0, 62 + k * 10, 0.75 + k * 0.12); ['C5', 'E5', 'G5', 'C6', 'E6'].slice(0, 2 + k).forEach((n, j) => mallet(n, 0.05 + j * 0.04, 0.5, 0.55)); },
    good() { major(); ['C5', 'E5', 'G5', 'C6'].forEach((n, k) => mallet(n, k * 0.08, 0.8, 0.85)); mallet('E6', 0.34, 1.2, 0.5); },
    bad() { major(); mallet('G4', 0, 0.6, 0.8); mallet('D#4', 0.16, 0.6, 0.8); slide('C4', 'G3', 0.32, 0.45, 0.9); },
    win() {
      major();
      [['C5', 0], ['E5', 0.12], ['G5', 0.24], ['C6', 0.36], ['G5', 0.6], ['C6', 0.72]].forEach(([n, t]) => mallet(n, t, 0.9, 0.85));
      ['C6', 'E6', 'G6'].forEach(n => mallet(n, 0.96, 2.2, 0.55)); mallet('C5', 0.96, 2.2, 0.6);
    },
    lose() { major(); [['G4', 0], ['F4', 0.28], ['E4', 0.56]].forEach(([n, t]) => mallet(n, t, 1, 0.8)); slide('D#4', 'A3', 0.86, 0.8, 1); },
    card() { noise(0, 0.07, 2600, 0.22, 1.2); mallet('A5', 0.06, 0.45, 0.55); mallet('D6', 0.13, 0.45, 0.55); mallet('A6', 0.2, 0.7, 0.5); },
    rain() { major(); for (let k = 0; k < 10; k++) mallet(1400 + Math.random() * 1400, k * 0.055 + Math.random() * 0.03, 0.18, 0.6); slide('E5', 'A4', 0.05, 0.5, 0.8); },
    snow() { major(); ['E7', 'C7', 'G6', 'E6', 'C6'].forEach((n, k) => mallet(n, k * 0.13, 1.6, 0.42)); },
    skip() { slide('G5', 'E6', 0, 0.11, 2); noise(0, 0.09, 1800, 0.3, 1); },
    mochiStop() { major(); slide('A4', 'D4', 0, 0.1, 1.1); wood(170, 0.07, 1); noise(0.06, 0.07, 500, 0.35, 1.5); mallet('D4', 0.1, 0.5, 0.6); },
    mochiSlow() { slide('D4', 'A4', 0, 0.16, 1.8); wood(900, 0.2, 0.7); },
    mochiPut() { slide('E4', 'B4', 0, 0.1, 1.4); wood(300, 0.11, 0.8); },
    sell() { noise(0, 0.05, 2600, 0.18, 1.2); mallet('G6', 0.05, 0.4, 0.7); mallet('E7', 0.12, 0.7, 0.6); },
    cardUse() { major(); noise(0, 0.05, 3000, 0.2, 1.5); ['E6', 'G6', 'B6', 'E7'].forEach((n, k) => mallet(n, 0.05 + k * 0.05, 0.5, 0.6)); },
    wind() { major(); noise(0, 0.7, 700, 0.6, 0.7); slide('A4', 'F5', 0, 0.35, 1); slide('F5', 'G4', 0.35, 0.4, 1); },
    swap() { major(); slide('C5', 'A5', 0, 0.22, 1.6); slide('A5', 'C5', 0.02, 0.22, 1.2); mallet('E5', 0.3, 0.6, 0.7); mallet('C6', 0.36, 0.8, 0.6); },
  };
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    try { if (document.visibilityState === 'hidden') ctx.suspend(); else ctx.resume(); } catch (e) {}
  });
  return {
    play(name, arg) { if (vol <= 0 || !S[name]) return; const lv = LEVEL[name], c = lv ? audio() : null;
      if (c) { const g = c.createGain(), b = c.createGain(); g.gain.value = master.gain.value; b.gain.value = lv; g.connect(b); b.connect(c.destination);
        const m = master; master = g; try { S[name](arg); } catch (e) {} master = m; return; }
      try { S[name](arg); } catch (e) {} },
    unlock() { audio(); },
    setVol(v) { vol = v; if (master) master.gain.value = Math.pow(vol, 1.6) * 0.9; },
    setDice(k) { if (DICE[k]) diceStyle = k; },
    stopRun() { if (runBus) { try { runBus.disconnect(); } catch (e) {} runBus = null; } },
  };
})();

const BGM = (() => {
  // ---- 악보 ----
  const TRACKS = [
    { id: 'waltzX', title: '구름 왈츠 · 늘린 안', by: '새로 쓴 곡 · 왈츠', style: 'waltz', beats: 3, bpm: 152, lead: 'musicbox', lead2: 'flute',
      form: ['A', 'B', 'A1', 'C'], random: true,
      parts: {
        A: { lead: 'musicbox', bars: [
          ['B4:8 D5:4', 'G'], ['G5:8 F#5:4', 'G'], ['E5:8 G5:4', 'C'], ['D5:12', 'G'],
          ['C5:8 E5:4', 'Am'], ['A5:8 G5:4', 'D7'], ['F#5:4 E5:4 D5:4', 'D7'], ['A4:12', 'D7'],
          ['B4:8 D5:4', 'G'], ['G5:8 A5:4', 'G'], ['B5:4 A5:4 G5:4', 'C'], ['E5:12', 'Em'],
          ['C5:4 E5:4 A5:4', 'Am'], ['F#5:4 A5:4 C6:4', 'D7'], ['B5:4 A5:4 F#5:4', 'D7'], ['G5:12', 'G'] ] },
        A1: { lead: 'flute', bars: [
          ['B4:2 D5:2 G5:2 B5:2 A5:2 G5:2', 'G'], ['G5:2 F#5:2 G5:2 B5:2 A5:2 F#5:2', 'G'], ['E5:2 G5:2 C6:2 B5:2 A5:2 G5:2', 'C'], ['D5:2 G5:2 B5:2 G5:2 D5:4', 'G'],
          ['C5:2 E5:2 A5:2 C6:2 B5:2 A5:2', 'Am'], ['A5:4 C6:2 A5:2 G5:4', 'D7'], ['F#5:2 G5:2 F#5:2 E5:2 D5:2 C5:2', 'D7'], ['A4:4 D5:2 C5:2 A4:2 C5:2', 'D7'],
          ['B4:2 D5:2 G5:2 B5:2 A5:2 G5:2', 'G'], ['G5:2 F#5:2 G5:2 B5:2 A5:4', 'G'], ['B5:2 C6:2 A5:2 B5:2 G5:2 E5:2', 'C'], ['E5:4 G5:2 B5:2 G5:2 E5:2', 'Em'],
          ['C5:2 E5:2 A5:2 E5:2 A5:2 C6:2', 'Am'], ['F#5:2 A5:2 C6:2 A5:2 D6:2 C6:2', 'D7'], ['B5:2 A5:2 F#5:2 A5:2 D5:2 F#5:2', 'D7'], ['G5:12', 'G'] ] },
        B: { lead: 'musicbox', bars: [
          ['B4:4 D5:4 G5:4', 'G'], ['C6:8 G5:4', 'C'], ['A5:4 C6:4 A5:4', 'F'], ['G5:12', 'C'],
          ['F5:4 D5:4 F5:4', 'G7'], ['B5:8 F5:4', 'G7'], ['E5:4 G5:4 C6:4', 'C'], ['B5:8 G5:4', 'G7'],
          ['G5:4 E5:4 G5:4', 'C'], ['C6:8 E6:4', 'C'], ['D6:4 C6:4 A5:4', 'Dm'], ['F5:12', 'G7'],
          ['G5:4 C6:4 E5:4', 'C'], ['D5:4 F#5:4 A5:4', 'D7'], ['C6:4 B5:4 A5:4', 'D7'], ['G5:12', 'G'] ] },
        C: { lead: 'flute', bars: [
          ['B4:4 r:4 D5:4', 'G'], ['B5:4 A5:2 G5:2 D5:4', 'G'], ['r:4 E5:4 G5:4', 'Em'], ['B5:8 E5:4', 'Em'],
          ['r:4 C5:4 E5:4', 'Am'], ['A5:4 G5:2 F#5:2 E5:4', 'Am'], ['D5:4 F#5:4 A5:4', 'D7'], ['C6:8 A5:4', 'D7'],
          ['r:4 D5:4 G5:4', 'G'], ['B5:4 A5:2 G5:2 B5:4', 'G'], ['C6:4 E6:4 C6:4', 'C'], ['A5:8 E5:4', 'Am'],
          ['G5:4 B5:4 D6:4', 'G'], ['C6:4 B5:2 A5:2 G5:4', 'C'], ['A5:4 F#5:4 A5:4', 'D7'], ['G5:12', 'G'] ] },
      } },

    { id: 'waltz', title: '구름 왈츠', by: '새로 쓴 곡 · 왈츠', style: 'waltz', beats: 3, bpm: 152, lead: 'musicbox', lead2: 'flute', keep: true,
      bars: [
        ['B4:8 D5:4', 'G'], ['G5:8 F#5:4', 'G'], ['E5:8 G5:4', 'C'], ['D5:12', 'G'],
        ['C5:8 E5:4', 'Am'], ['A5:8 G5:4', 'D7'], ['F#5:4 E5:4 D5:4', 'D7'], ['A4:12', 'D7'],
        ['B4:8 D5:4', 'G'], ['G5:8 A5:4', 'G'], ['B5:4 A5:4 G5:4', 'C'], ['E5:12', 'Em'],
        ['C5:4 E5:4 A5:4', 'Am'], ['F#5:4 A5:4 C6:4', 'D7'], ['B5:4 A5:4 F#5:4', 'D7'], ['G5:12', 'G'],
      ] },
    { id: 'polka', title: '깡충 폴카', by: '새로 쓴 곡 · 폴카', style: 'polka', beats: 2, bpm: 124, lead: 'accordion', lead2: 'piano', keep: true,
      bars: [
        ['F#5:1 G5:1 A5:2 A5:2 F#5:2', 'D'], ['D5:2 F#5:2 A5:4', 'D'], ['G5:1 A5:1 G5:2 E5:2 C#5:2', 'A7'], ['D5:2 F#5:2 D5:4', 'D'],
        ['F#5:1 G5:1 A5:2 A5:2 D6:2', 'D'], ['B5:2 A5:2 G5:4', 'G'], ['E5:2 G5:2 C#5:2 E5:2', 'A7'], ['D5:4 r:4', 'D'],
        ['B5:2 B5:2 A5:2 G5:2', 'G'], ['F#5:2 F#5:2 E5:2 D5:2', 'D'], ['E5:2 F#5:2 G5:2 E5:2', 'A7'], ['F#5:2 D5:2 A4:4', 'D'],
        ['B5:2 B5:2 A5:2 G5:2', 'G'], ['F#5:2 A5:2 D6:4', 'D'], ['C#6:2 B5:2 A5:2 G5:2', 'A7'], ['D6:2 A5:2 D5:4', 'D'],
      ] },
    { id: 'island', title: '섬 소풍', by: '새로 쓴 곡 · 칼립소', style: 'calypso', beats: 4, bpm: 104, lead: 'steel', lead2: 'marimba', keep: true,
      bars: [
        ['A4:2 C5:2 F5:3 E5:1 D5:2 C5:2 A4:4', 'F'], ['Bb4:2 D5:2 F5:3 D5:1 Bb4:2 D5:2 C5:4', 'Bb'],
        ['C5:2 E5:2 G5:3 F5:1 E5:2 C5:2 Bb4:4', 'C7'], ['A4:3 C5:1 A4:2 G4:2 F4:8', 'F'],
        ['A4:2 C5:2 F5:3 E5:1 D5:2 C5:2 A4:4', 'F'], ['Bb4:2 D5:2 F5:3 D5:1 G5:2 F5:2 D5:4', 'Bb'],
        ['C5:2 E5:2 G5:2 Bb5:2 A5:2 G5:2 E5:4', 'C7'], ['F5:4 C5:2 A4:2 F4:8', 'F'],
      ] },
    { id: 'acorn', title: '도토리 모으기', by: '새로 쓴 곡 · 부드러운 칩튠', style: 'chip', beats: 4, bpm: 132, lead: 'pulse', lead2: 'musicbox', keep: true,
      bars: [
        ['E5:2 G5:2 C6:2 G5:2 E5:2 G5:2 A5:4', 'C'], ['A5:2 C6:2 E6:2 C6:2 A5:2 G5:2 E5:4', 'Am'],
        ['F5:2 A5:2 C6:2 A5:2 G5:2 F5:2 D5:4', 'F'], ['D5:2 E5:2 F5:2 G5:2 B5:4 G5:4', 'G'],
        ['E5:2 G5:2 C6:2 G5:2 E5:2 G5:2 A5:4', 'C'], ['A5:2 C6:2 E6:2 D6:2 C6:2 A5:2 G5:4', 'Am'],
        ['F5:2 E5:2 D5:2 F5:2 E5:2 D5:2 C5:2 B4:2', 'F,G'], ['C5:8 r:8', 'C'],
      ] },
    { id: 'samba', title: '카니발 퍼레이드', by: '새로 쓴 곡 · 삼바', style: 'samba', beats: 4, bpm: 104, lead: 'flute', lead2: 'steel',
      bars: [
        ['F#5:3 A5:3 F#5:2 D5:3 E5:3 F#5:2', 'D'], ['D5:3 F#5:3 B5:2 A5:4 F#5:4', 'Bm'],
        ['G5:3 E5:3 B4:2 C#5:3 E5:3 A5:2', 'Em,A7'], ['F#5:6 E5:2 D5:8', 'D'],
        ['A5:3 B5:3 A5:2 F#5:3 A5:3 D6:2', 'D'], ['B5:3 A5:3 G5:2 E5:4 D5:4', 'G'],
        ['E5:3 F#5:3 G5:2 A5:3 G5:3 E5:2', 'Em,A7'], ['D5:4 r:2 A4:2 D5:8', 'D'],
      ] },
    { id: 'shuffle', title: '깡총 셔플', by: '새로 쓴 곡 · 셔플 칩튠', style: 'shuffle', beats: 4, bpm: 116, swing: 0.67, lead: 'pulse', lead2: 'tri',
      bars: [
        ['C5:2 F5:2 A5:2 C6:4 A5:2 F5:4', 'F'], ['D5:2 F5:2 Bb5:2 D6:4 Bb5:2 F5:4', 'Bb'],
        ['A5:2 G5:2 F5:2 A5:2 C6:4 A5:4', 'F'], ['G5:4 E5:2 C5:2 Bb4:4 G4:4', 'C7'],
        ['C5:2 F5:2 A5:2 C6:4 D6:2 C6:4', 'F'], ['Bb5:2 A5:2 G5:2 F5:2 D5:4 F5:4', 'Bb'],
        ['E5:2 G5:2 Bb5:2 A5:2 G5:2 E5:2 C5:4', 'C7'], ['F5:6 C5:2 F4:8', 'F'],
      ] },
    { id: 'hero', title: '도토리 용사', by: '새로 쓴 곡 · 칩튠 행진', style: 'chipmarch', beats: 4, bpm: 124, lead: 'pulse', lead2: 'brass',
      bars: [
        ['G4:2 G4:2 B4:2 D5:2 G5:4 D5:4', 'G'], ['B4:2 B4:2 D5:2 G5:2 B5:4 G5:4', 'G'],
        ['C6:4 B5:2 A5:2 G5:4 E5:4', 'C'], ['F#5:4 E5:2 D5:2 A4:4 D5:4', 'D'],
        ['G5:2 G5:2 G5:2 A5:2 B5:4 G5:4', 'G'], ['E5:2 E5:2 E5:2 F#5:2 G5:4 B5:4', 'Em'],
        ['C6:2 B5:2 A5:2 G5:2 F#5:2 G5:2 A5:4', 'C,D'], ['G5:6 D5:2 G4:8', 'G'],
      ] },
  ];

  const EXTRA = {
    polka: {
      B: { lead: 'accordion', bars: [
        ['F#5:2 A5:2 D6:4', 'D'], ['B5:2 G5:2 D5:4', 'G'], ['C#5:2 E5:2 A5:4', 'A7'], ['F#5:2 A5:2 D6:4', 'D'],
        ['D6:2 C#6:2 B5:2 A5:2', 'G'], ['B5:2 G5:2 D5:4', 'G'], ['E5:2 F#5:2 G5:2 E5:2', 'A7'], ['F#5:4 r:4', 'D'],
        ['A5:2 F#5:2 A5:2 D6:2', 'D'], ['C#6:2 A5:2 E5:4', 'A7'], ['G5:2 E5:2 C#5:2 E5:2', 'A7'], ['F#5:2 A5:2 D5:4', 'D'],
        ['G5:2 B5:2 D6:2 B5:2', 'G'], ['A5:2 F#5:2 D5:4', 'D'], ['E5:2 G5:2 C#6:2 B5:2', 'A7'], ['D6:2 A5:2 D5:4', 'D'] ] },
      A1: { lead: 'piano', bars: [
        ['F#5:1 G5:1 A5:1 F#5:1 A5:1 B5:1 A5:1 F#5:1', 'D'], ['D5:1 E5:1 F#5:1 G5:1 A5:2 F#5:2', 'D'], ['G5:1 A5:1 B5:1 A5:1 G5:1 E5:1 C#5:2', 'A7'], ['D5:1 E5:1 F#5:1 A5:1 D5:4', 'D'],
        ['F#5:1 G5:1 A5:1 B5:1 A5:2 D6:2', 'D'], ['B5:1 C#6:1 B5:1 A5:1 G5:4', 'G'], ['E5:1 F#5:1 G5:1 E5:1 C#5:1 D5:1 E5:2', 'A7'], ['D5:2 A4:2 D5:4', 'D'],
        ['B5:1 A5:1 B5:1 G5:1 A5:1 F#5:1 G5:2', 'G'], ['F#5:1 E5:1 F#5:1 D5:1 E5:1 C#5:1 D5:2', 'D'], ['E5:1 F#5:1 G5:1 A5:1 G5:1 F#5:1 E5:2', 'A7'], ['F#5:1 G5:1 F#5:1 E5:1 D5:2 A4:2', 'D'],
        ['B5:1 A5:1 B5:1 G5:1 A5:1 F#5:1 G5:2', 'G'], ['F#5:1 G5:1 A5:1 B5:1 A5:1 F#5:1 D6:2', 'D'], ['C#6:1 D6:1 B5:1 C#6:1 A5:1 B5:1 G5:2', 'A7'], ['D6:2 A5:2 D5:4', 'D'] ] },
      C: { lead: 'piano', bars: [
        ['F#5:2 r:2 F#5:2 r:2', 'D'], ['B5:2 r:2 B5:2 A5:2', 'Bm'], ['G5:2 F#5:2 E5:2 D5:2', 'Em'], ['C#5:2 E5:2 A5:4', 'A7'],
        ['F#5:2 r:2 F#5:2 r:2', 'D'], ['B5:2 r:2 B5:2 C#6:2', 'Bm'], ['D6:2 C#6:2 B5:2 G5:2', 'G'], ['A5:4 r:4', 'A7'],
        ['B5:2 A5:2 G5:2 F#5:2', 'Em'], ['E5:2 F#5:2 G5:4', 'Em'], ['A5:2 G5:2 F#5:2 E5:2', 'D'], ['F#5:2 D5:2 A4:4', 'D'],
        ['B5:2 A5:2 G5:2 F#5:2', 'G'], ['E5:2 D5:2 C#5:4', 'A7'], ['E5:2 G5:2 C#6:2 B5:2', 'A7'], ['D6:2 A5:2 D5:4', 'D'] ] },
    },
    island: {
      B: { lead: 'steel', bars: [
        ['A4:3 C5:3 F5:2 A5:4 G5:4', 'F'], ['F5:3 D5:3 Bb4:2 D5:4 F5:4', 'Bb'], ['E5:3 G5:3 C6:2 Bb5:4 G5:4', 'C7'], ['A5:3 F5:3 C5:2 F5:8', 'F'],
        ['C6:3 A5:3 F5:2 A5:4 C6:4', 'F'], ['D6:3 Bb5:3 G5:2 Bb5:4 D5:4', 'Gm'], ['C5:3 E5:3 G5:2 Bb5:3 A5:3 G5:2', 'C7'], ['F5:4 C5:2 A4:2 F4:8', 'F'] ] },
      A1: { lead: 'marimba', bars: [
        ['A4:1 C5:1 F5:2 A5:2 G5:1 F5:1 E5:2 D5:2 C5:2 A4:2', 'F'], ['Bb4:2 D5:2 F5:2 Bb5:2 A5:2 F5:2 D5:2 C5:2', 'Bb'],
        ['C5:2 E5:2 G5:2 Bb5:2 G5:2 E5:2 C5:2 Bb4:2', 'C7'], ['A4:2 C5:2 F5:2 C5:2 A4:2 G4:2 F4:4', 'F'],
        ['A4:1 C5:1 F5:2 A5:2 C6:2 A5:2 F5:2 D5:2 C5:2', 'F'], ['Bb4:2 D5:2 F5:2 D5:2 G5:2 F5:2 D5:2 Bb4:2', 'Bb'],
        ['C5:2 E5:2 G5:2 Bb5:2 A5:2 G5:2 F5:2 E5:2', 'C7'], ['F5:4 C5:2 A4:2 F4:8', 'F'] ] },
      C: { lead: 'marimba', bars: [
        ['A4:2 r:2 A4:2 C5:2 F5:2 r:2 A5:4', 'F'], ['D5:2 r:2 D5:2 F5:2 A5:2 r:2 F5:4', 'Dm'], ['G5:2 r:2 G5:2 Bb5:2 D6:2 r:2 Bb5:4', 'Gm'], ['C5:2 E5:2 G5:2 Bb5:2 A5:4 G5:4', 'C7'],
        ['A4:2 r:2 A4:2 C5:2 F5:2 r:2 A5:4', 'F'], ['D6:2 C6:2 A5:2 F5:2 D5:4 F5:4', 'Dm'], ['E5:2 G5:2 Bb5:2 G5:2 E5:2 C5:2 Bb4:4', 'C7'], ['F5:4 C5:2 A4:2 F4:8', 'F'] ] },
    },
    acorn: {
      B: { lead: 'pulse', bars: [
        ['E5:2 C5:2 E5:2 G5:2 C6:4 B5:4', 'C'], ['A5:2 F5:2 A5:2 C6:2 D6:4 C6:4', 'F'], ['D6:2 B5:2 G5:2 B5:2 D6:4 G5:4', 'G'], ['C6:2 G5:2 E5:2 G5:2 C6:8', 'C'],
        ['E5:2 C5:2 E5:2 G5:2 A5:4 C6:4', 'Am'], ['F5:2 A5:2 C6:2 A5:2 D6:4 A5:4', 'Dm'], ['G5:2 F5:2 E5:2 D5:2 F5:2 E5:2 D5:4', 'G'], ['C5:8 r:8', 'C'] ] },
      A1: { lead: 'musicbox', bars: [
        ['E5:1 F5:1 G5:1 A5:1 C6:2 G5:2 E5:1 F5:1 G5:2 A5:4', 'C'], ['A5:1 B5:1 C6:1 D6:1 E6:2 C6:2 A5:2 G5:2 E5:4', 'Am'],
        ['F5:1 G5:1 A5:1 B5:1 C6:2 A5:2 G5:1 A5:1 F5:2 D5:4', 'F'], ['D5:1 E5:1 F5:1 G5:1 A5:2 B5:2 D6:4 B5:4', 'G'],
        ['E5:1 G5:1 C6:2 E6:2 C6:2 G5:2 E5:2 A5:4', 'C'], ['A5:1 C6:1 E6:2 D6:2 C6:2 B5:2 A5:2 G5:4', 'Am'],
        ['F5:1 G5:1 F5:1 E5:1 D5:2 F5:2 E5:1 F5:1 E5:1 D5:1 C5:2 B4:2', 'F,G'], ['C5:8 r:8', 'C'] ] },
      C: { lead: 'musicbox', bars: [
        ['E5:2 r:2 E6:2 r:2 D6:2 C6:2 G5:4', 'C'], ['A5:2 r:2 A5:2 C6:2 E6:4 r:4', 'Am'], ['F5:2 r:2 A5:2 r:2 C6:2 A5:2 F5:4', 'F'], ['G5:2 B5:2 D6:2 B5:2 F5:2 D5:2 B4:4', 'G7'],
        ['E5:2 r:2 E6:2 r:2 D6:2 C6:2 E6:4', 'C'], ['F5:2 A5:2 C6:2 A5:2 F5:4 A5:4', 'F'], ['B5:2 A5:2 G5:2 F5:2 E5:2 D5:2 C5:2 B4:2', 'G'], ['C5:8 r:8', 'C'] ] },
    },
    samba: {
      B: { lead: 'flute', bars: [
        ['F#5:3 D5:3 A5:2 F#5:4 D5:4', 'D'], ['G5:3 B5:3 D6:2 B5:4 G5:4', 'G'], ['E5:3 G5:3 B5:2 G5:4 E5:4', 'Em'], ['C#5:3 E5:3 A5:2 G5:4 E5:4', 'A7'],
        ['F#5:3 A5:3 D6:2 C#6:4 A5:4', 'D'], ['B5:3 G5:3 D5:2 E5:4 G5:4', 'G'], ['G5:3 F#5:3 E5:2 C#5:3 E5:3 G5:2', 'Em,A7'], ['D5:4 r:2 A4:2 D5:8', 'D'] ] },
      A1: { lead: 'steel', bars: [
        ['F#5:1 G5:1 A5:1 B5:1 A5:2 F#5:2 D5:2 E5:2 F#5:2 A5:2', 'D'], ['D5:2 F#5:2 B5:2 D6:2 C#6:2 B5:2 A5:2 F#5:2', 'Bm'],
        ['G5:2 E5:2 B4:2 E5:2 C#5:2 E5:2 G5:2 A5:2', 'Em,A7'], ['F#5:2 A5:2 G5:2 E5:2 D5:4 A4:4', 'D'],
        ['A5:1 B5:1 C#6:1 B5:1 A5:2 F#5:2 A5:2 D6:2 C#6:2 D6:2', 'D'], ['B5:2 C#6:2 B5:2 A5:2 G5:2 E5:2 D5:2 E5:2', 'G'],
        ['E5:2 F#5:2 G5:2 B5:2 A5:2 G5:2 F#5:2 E5:2', 'Em,A7'], ['D5:4 r:2 A4:2 D5:8', 'D'] ] },
      C: { lead: 'steel', bars: [
        ['F#5:2 F#5:2 r:2 F#5:2 A5:2 A5:2 r:2 A5:2', 'D'], ['B5:2 B5:2 r:2 B5:2 D6:4 B5:4', 'Bm'], ['A5:2 A5:2 r:2 A5:2 F#5:4 D5:4', 'D'], ['E5:2 E5:2 r:2 G5:2 C#6:4 A5:4', 'A7'],
        ['F#5:2 F#5:2 r:2 F#5:2 A5:2 A5:2 r:2 D6:2', 'D'], ['D6:2 B5:2 G5:2 B5:2 D6:4 B5:4', 'G'], ['G5:2 F#5:2 E5:2 D5:2 C#5:2 E5:2 A5:4', 'Em,A7'], ['D5:4 r:2 A4:2 D5:8', 'D'] ] },
    },
    shuffle: {
      B: { lead: 'pulse', bars: [
        ['C5:2 F5:2 r:2 F5:2 A5:2 F5:2 C5:4', 'F'], ['D5:2 Bb5:2 r:2 Bb5:2 A5:2 G5:2 F5:4', 'Bb'], ['C5:2 F5:2 r:2 F5:2 A5:2 C6:2 A5:4', 'F'], ['Bb4:2 C5:2 E5:2 G5:2 Bb5:4 G5:4', 'C7'],
        ['C6:2 A5:2 F5:2 A5:2 C6:4 A5:4', 'F'], ['D6:2 Bb5:2 F5:2 Bb5:2 D6:4 C6:4', 'Bb'], ['Bb5:2 G5:2 E5:2 G5:2 C5:4 E5:4', 'C7'], ['F5:6 C5:2 F4:8', 'F'] ] },
      A1: { lead: 'tri', bars: [
        ['C5:2 F5:2 A5:2 C6:2 D6:2 C6:2 A5:2 F5:2', 'F'], ['D5:2 F5:2 Bb5:2 D6:2 C6:2 Bb5:2 F5:2 D5:2', 'Bb'],
        ['A5:2 G5:2 F5:2 A5:2 C6:2 D6:2 C6:2 A5:2', 'F'], ['G5:2 A5:2 G5:2 E5:2 C5:2 Bb4:2 G4:2 Bb4:2', 'C7'],
        ['C5:2 F5:2 A5:2 C6:2 F6:2 D6:2 C6:2 A5:2', 'F'], ['Bb5:2 A5:2 G5:2 F5:2 D5:2 F5:2 Bb5:2 D6:2', 'Bb'],
        ['E5:2 G5:2 Bb5:2 C6:2 Bb5:2 G5:2 E5:2 C5:2', 'C7'], ['F5:6 C5:2 F4:8', 'F'] ] },
      C: { lead: 'tri', bars: [
        ['C5:4 F5:4 A5:6 G5:2', 'F'], ['F5:4 D5:4 A5:6 F5:2', 'Dm'], ['G5:4 Bb5:4 D6:6 C6:2', 'Gm'], ['Bb5:4 G5:4 E5:6 C5:2', 'C7'],
        ['C5:4 F5:4 A5:6 C6:2', 'F'], ['D6:4 A5:4 F5:6 D5:2', 'Dm'], ['E5:4 G5:4 Bb5:4 E5:4', 'C7'], ['F5:6 C5:2 F4:8', 'F'] ] },
    },
    hero: {
      B: { lead: 'pulse', bars: [
        ['G4:4 D5:4 G5:6 F#5:2', 'G'], ['E5:4 G5:4 C6:6 B5:2', 'C'], ['A5:4 C6:4 E6:4 C6:4', 'Am'], ['D6:4 C6:2 B5:2 A5:4 F#5:4', 'D'],
        ['G5:4 B5:4 D6:6 C6:2', 'G'], ['B5:4 G5:4 E5:6 G5:2', 'Em'], ['C6:2 B5:2 A5:2 G5:2 A5:2 B5:2 A5:4', 'C,D'], ['G5:6 D5:2 G4:8', 'G'] ] },
      A1: { lead: 'brass', bars: [
        ['G4:1 A4:1 B4:1 C5:1 D5:2 G5:2 B5:2 A5:2 G5:2 D5:2', 'G'], ['B4:2 D5:2 G5:2 D5:2 B5:2 A5:2 G5:2 D5:2', 'G'],
        ['C6:2 B5:2 A5:2 B5:2 G5:2 A5:2 E5:4', 'C'], ['F#5:2 G5:2 A5:2 F#5:2 D5:2 E5:2 F#5:2 D5:2', 'D'],
        ['G5:1 F#5:1 G5:1 A5:1 B5:2 G5:2 D6:2 B5:2 G5:4', 'G'], ['E5:2 F#5:2 G5:2 E5:2 B5:2 A5:2 G5:2 E5:2', 'Em'],
        ['C6:2 D6:2 C6:2 B5:2 A5:2 B5:2 A5:2 F#5:2', 'C,D'], ['G5:6 D5:2 G4:8', 'G'] ] },
      C: { lead: 'brass', bars: [
        ['G4:3 B4:1 D5:3 G5:1 B5:4 G5:4', 'G'], ['E5:3 G5:1 B5:3 E6:1 D6:4 B5:4', 'Em'], ['A5:3 C6:1 E6:3 C6:1 A5:4 E5:4', 'Am'], ['F#5:3 A5:1 D6:3 A5:1 F#5:4 D5:4', 'D'],
        ['G5:3 B5:1 D6:3 B5:1 G5:4 B5:4', 'G'], ['C6:3 B5:1 A5:3 G5:1 E5:4 C6:4', 'C'], ['C6:2 B5:2 A5:2 G5:2 F#5:2 G5:2 A5:4', 'C,D'], ['G5:6 D5:2 G4:8', 'G'] ] },
    },
  };
  for (const [id, X] of Object.entries(EXTRA)) {
    const T = TRACKS.find(t => t.id === id);
    TRACKS.push({ ...T, id: id + 'X', title: T.title + ' · 늘린 안', bars: undefined, form: ['A', 'B', 'A1', 'C'], random: true, parts: { A: { lead: T.lead, bars: T.bars }, ...X } });
  }

  for (const X of TRACKS.filter(t => /X$/.test(t.id))) {
    const id = X.id.slice(0, -1), k = TRACKS.findIndex(t => t.id === id);
    TRACKS[k] = { ...X, id, title: TRACKS[k].title, bars: undefined };
  }
  for (let k = TRACKS.length - 1; k >= 0; k--) if (/X$/.test(TRACKS[k].id)) TRACKS.splice(k, 1);

  // ---- 반주 틀 ----
  const STYLE = {
    samba:   { acc: [[0, 'b', 2], [6, 'b5', 2], [8, 'b', 2], [14, 'b5', 2], [0, 'c', 1], [3, 'c', 1], [6, 'c', 1], [10, 'c', 1], [12, 'c', 1]],
               drum: [[4, 'lt'], [12, 'lt'], [0, 'w'], [3, 'w'], [6, 'w'], [8, 'w'], [11, 'w'], [14, 'w'], [0, 'h'], [1, 'h'], [2, 'h'], [3, 'h'], [4, 'h'], [5, 'h'], [6, 'h'], [7, 'h'], [8, 'h'], [9, 'h'], [10, 'h'], [11, 'h'], [12, 'h'], [13, 'h'], [14, 'h'], [15, 'h']], bass: 'bass', chord: 'uke' },
    shuffle: { acc: [[0, 'w0', 3], [4, 'w1', 3], [8, 'w2', 3], [12, 'w3', 3], [2, 'c', 1], [6, 'c', 1], [10, 'c', 1], [14, 'c', 1]],
               drum: [[0, 'k'], [8, 'k'], [4, 's'], [12, 's'], [0, 'h'], [2, 'h'], [4, 'h'], [6, 'h'], [8, 'h'], [10, 'h'], [12, 'h'], [14, 'h']], bass: 'bass', chord: 'chipArp' },
    chipmarch: { acc: [[0, 'b', 2], [2, 'bo', 2], [4, 'b', 2], [6, 'bo', 2], [8, 'b', 2], [10, 'bo', 2], [12, 'b', 2], [14, 'bo', 2],
                       [0, 'c', 1], [4, 'c', 1], [8, 'c', 1], [12, 'c', 1]],
               drum: [[0, 'k'], [8, 'k'], [4, 's'], [12, 's'], [14, 's'], [15, 's']], bass: 'bass', chord: 'chipArp' },
    polka:   { acc: [[0, 'b', 2], [2, 'c', 1], [4, 'b5', 2], [6, 'c', 1]], drum: [[0, 'k'], [2, 'h'], [4, 's'], [6, 'h']], bass: 'bass', chord: 'accordion' },
    waltz:   { acc: [[0, 'b', 4], [4, 'c', 2], [8, 'c', 2]], drum: [[0, 'k']], bass: 'bass', chord: 'musicbox' },
    calypso: { acc: [[0, 'b', 3], [6, 'b5', 2], [8, 'b', 3], [14, 'b5', 2], [2, 'c', 1], [6, 'c', 1], [10, 'c', 1], [14, 'c', 1]],
               drum: [[0, 'k'], [8, 'k'], [2, 'h'], [4, 'h'], [6, 'w'], [10, 'h'], [12, 'h'], [14, 'w']], bass: 'bass', chord: 'marimba' },
    chip:    { acc: [[0, 'b', 2], [4, 'b8', 2], [8, 'b', 2], [12, 'b8', 2],
                     [0, 'a0', 1], [1, 'a1', 1], [2, 'a2', 1], [3, 'a3', 1], [4, 'a0', 1], [5, 'a1', 1], [6, 'a2', 1], [7, 'a3', 1],
                     [8, 'a0', 1], [9, 'a1', 1], [10, 'a2', 1], [11, 'a3', 1], [12, 'a0', 1], [13, 'a1', 1], [14, 'a2', 1], [15, 'a3', 1]],
               drum: [[0, 'k'], [8, 'k'], [4, 's'], [12, 's'], [2, 'h'], [6, 'h'], [10, 'h'], [14, 'h']], bass: 'bass', chord: 'chipArp' },
  };

  // ---- 음 이름 ----
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(n) { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return 12 * (+m[3] + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function chordNotes(sym) {
    const m = /^([A-G])(#|b)?(m|7|dim)?$/.exec(sym); let r = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    const q = m[3] || '', iv = q === 'm' ? [0, 3, 7] : q === 'dim' ? [0, 3, 6] : q === '7' ? [0, 4, 7, 10] : [0, 4, 7];
    return { root: r, iv };
  }

  function sectionOf(T, k) {
    if (!T.form) return { bars: T.bars, lead: 'lead', key: 'A' };
    const P = T.parts[k];
    const sec = { lead: 'lead', ...P, bars: typeof P.bars === 'string' ? T.parts[P.bars].bars : P.bars, key: k };
    if (T.link) {
      const last = sec.bars[sec.bars.length - 1], toks = last[0].trim().split(/\s+/).filter(x => x[0] !== 'r');
      const note = toks[toks.length - 1].split(':')[0], chs = last[1].split(','), endCh = chs[chs.length - 1];
      sec.link = [[note + ':' + T.beats * 4, endCh], ...T.link];
    }
    return sec;
  }
  function compileSec(T, sec) {
    const per = T.beats * 4, ev = [];
    const all = sec.link ? [...sec.bars, ...sec.link] : sec.bars, nMain = sec.bars.length;
    all.forEach(([mel, ch], j) => {
      const b0 = j * per, isLink = j >= nMain, vel = (sec.vel || 1) * (isLink ? 0.8 : 1);
      const st = STYLE[sec.style || T.style];
      let pos = 0;
      for (const tok of mel.trim().split(/\s+/)) {
        const [n, l] = tok.split(':'); const len = +l;
        if (n !== 'r') ev.push([b0 + pos, len, sec.lead, midi(n) + (sec.shift || 0), 0.9 * vel, 'm']);
        pos += len;
      }
      if (pos !== per) console.warn('마디 길이 확인', T.id, sec.key, j + 1, pos, per);
      if (sec.mel2 && !isLink) { let p2 = 0; for (const tok of sec.mel2[j].trim().split(/\s+/)) { const [n, l] = tok.split(':'); if (n !== 'r') ev.push([b0 + p2, +l, sec.lead2i, midi(n), 0.62 * vel, 'm']); p2 += +l; } }
      const parts = ch.split(','), plen = per / parts.length;
      const at = p => chordNotes(parts[Math.min(parts.length - 1, Math.floor(p / plen))]);
      for (const [p, kind, len] of st.acc) {
        if (p >= per) continue;
        const c = at(p), root = 48 + c.root;
        if (kind === 'b' || kind === 'bl') ev.push([b0 + p, len, st.bass, root - 12, 0.9 * (isLink ? 0.85 : 1), 'b']);
        else if (kind === 'b5' || kind === 'b5l') ev.push([b0 + p, len, st.bass, root - 12 + 7 - (kind === 'b5l' ? 12 : 0), 0.8, 'b']);
        else if (kind === 'b8') ev.push([b0 + p, len, st.bass, root, 0.7, 'b']);
        else if (kind === 'bo') ev.push([b0 + p, len, st.bass, root, 0.7, 'b']);
        else if (kind[0] === 'w') { const W = [0, c.iv[1], 7, 9][+kind[1]]; ev.push([b0 + p, len, st.bass, root - 12 + W, 0.85, 'b']); }
        else if (kind === 'c') c.iv.slice(0, 3).forEach(iv => ev.push([b0 + p, len, st.chord, root + 12 + iv, 0.45 * vel, 'c']));
        else if (kind[0] === 'a') { const k = +kind[1], tones = [...c.iv.slice(0, 3), 12]; ev.push([b0 + p, len, st.chord, root + 12 + tones[k % tones.length], 0.5 * vel, 'c']); }
      }
      for (const [p, d] of st.drum) if (p < per) ev.push([b0 + p, 1, d, 0, 0.8 * vel, 'd']);
    });
    const base = 60 / T.bpm / 4, mainSteps = nMain * per;
    const rate = st => st < mainSteps ? 1 : (st < mainSteps + per ? 1.06 : 1.14);
    const timeAt = x => { let t = 0, p = 0; while (p + 1 <= x) { t += base * rate(p); p++; } return t + (x - p) * base * rate(p); };
    for (const e of ev) { const sw = T.swing && e[0] % 4 === 2 ? T.swing : 0; e.push(timeAt(e[0] + sw), e[1] * base * rate(e[0])); }
    ev.sort((a, b) => a[6] - b[6]);
    return { ev, steps: all.length * per, sec: timeAt(all.length * per), bars: all.length, link: sec.link ? sec.link.length : 0 };
  }
  function compile(T) {
    const keys = T.form ? [...new Set(T.form)] : ['A'], secs = {};
    for (const k of keys) secs[k] = compileSec(T, sectionOf(T, k));
    const order = T.form || ['A'];
    return { secs, keys, order, total: order.reduce((s, k) => s + secs[k].sec, 0) };
  }

  // ---- 악기 ----
  let ctx = null, out = null, vol = 0.5, hushed = false;
  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4; comp.connect(ctx.destination);
      out = ctx.createGain(); out.gain.value = vol * 0.5; out.connect(comp);
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }
  function env(g, t, a, peak, hold, rel) {
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a);
    if (hold > 0) g.gain.setValueAtTime(peak, t + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + Math.max(0, hold) + rel);
    return t + a + Math.max(0, hold) + rel + 0.05;
  }
  function osc(type, f, t, end, dest, detune) {
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; if (detune) o.detune.value = detune;
    o.connect(dest); o.start(t); o.stop(end); return o;
  }
  function lp(freq, dest) { const b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = freq; b.connect(dest); return b; }
  function noiseBuf() {
    if (noiseBuf.b) return noiseBuf.b;
    const len = ctx.sampleRate * 0.3, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return (noiseBuf.b = b);
  }
  function hit(t, dur, type, freq, v) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf(); f.type = type; f.frequency.value = freq; g.connect(out); f.connect(g); s.connect(f);
    env(g, t, 0.002, v, 0, dur); s.start(t); s.stop(t + dur + 0.05);
  }
  const INST = {
    piano(t, f, d, v) { const g = ctx.createGain(); g.connect(out); const e = env(g, t, 0.005, 0.22 * v, 0, Math.max(0.35, d * 1.4));
      osc('triangle', f, t, e, g); const g2 = ctx.createGain(); g2.gain.value = 0.25; g2.connect(g); osc('sine', f * 2, t, e, g2); },
    musicbox(t, f, d, v) { const g = ctx.createGain(); g.connect(out); const e = env(g, t, 0.003, 0.2 * v, 0, 1.1);
      osc('sine', f * 2, t, e, g); const g2 = ctx.createGain(); g2.gain.value = 0.18; g2.connect(g); osc('sine', f * 8.1, t, e, g2); },
    flute(t, f, d, v) { const g = ctx.createGain(); g.connect(lp(3000, out)); const e = env(g, t, 0.04, 0.2 * v, d * 0.8, 0.12);
      const o = osc('sine', f, t, e, g); const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.2; lg.gain.value = f * 0.006;
      l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(e); const g2 = ctx.createGain(); g2.gain.value = 0.15; g2.connect(g); osc('triangle', f, t, e, g2); },
    accordion(t, f, d, v) { const g = ctx.createGain(); g.connect(lp(1800, out)); const e = env(g, t, 0.02, 0.085 * v, d * 0.8, 0.08);
      osc('sawtooth', f, t, e, g, -7); osc('sawtooth', f, t, e, g, 7); osc('square', f / 2, t, e, g); },
    brass(t, f, d, v) { const g = ctx.createGain(); const fl = ctx.createBiquadFilter(); fl.type = 'lowpass';
      fl.frequency.setValueAtTime(700, t); fl.frequency.exponentialRampToValueAtTime(2600, t + 0.05); fl.frequency.exponentialRampToValueAtTime(1400, t + 0.3);
      fl.connect(out); g.connect(fl); const e = env(g, t, 0.025, 0.1 * v, d * 0.75, 0.1); osc('sawtooth', f, t, e, g, -4); osc('sawtooth', f, t, e, g, 4); },
    tri(t, f, d, v) { const g = ctx.createGain(); g.connect(out); const e = env(g, t, 0.01, 0.19 * v, d * 0.8, 0.1);
      const o = osc('triangle', f, t, e, g); const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.007, t + 0.3);
      l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(e); },
        steel(t, f, d, v) { const g = ctx.createGain(); g.connect(out); const e = env(g, t, 0.004, 0.2 * v, 0, 0.7);
      osc('sine', f, t, e, g); const g2 = ctx.createGain(); g2.gain.value = 0.35; g2.connect(g); osc('sine', f * 2.02, t, e, g2);
      const g3 = ctx.createGain(); g3.gain.value = 0.12; g3.connect(g); osc('sine', f * 3.9, t, e, g3); },
    marimba(t, f, d, v) { const g = ctx.createGain(); g.connect(out); const e = env(g, t, 0.003, 0.2 * v, 0, 0.45);
      osc('sine', f, t, e, g); const g2 = ctx.createGain(); g2.gain.value = 0.2; g2.connect(g); osc('sine', f * 3.99, t, t + 0.12, g2); },
    uke(t, f, d, v) { const g = ctx.createGain(); const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(3000, t); fl.frequency.exponentialRampToValueAtTime(700, t + 0.3);
      fl.connect(out); g.connect(fl); const e = env(g, t, 0.003, 0.14 * v, 0, 0.35); osc('triangle', f, t, e, g); osc('sawtooth', f, t, e, g); },
    pulse(t, f, d, v) { const g = ctx.createGain(); g.connect(lp(2400, out)); const e = env(g, t, 0.005, 0.07 * v, d * 0.75, 0.06); osc('square', f, t, e, g); },
    chipArp(t, f, d, v) { const g = ctx.createGain(); g.connect(lp(1800, out)); const e = env(g, t, 0.003, 0.04 * v, 0, 0.1); osc('square', f, t, e, g); },
    bass(t, f, d, v) { const g = ctx.createGain(); g.connect(lp(900, out)); const e = env(g, t, 0.006, 0.3 * v, d * 0.5, 0.12);
      osc('triangle', f, t, e, g); osc('sine', f, t, e, g); },
    k(t, v) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
      o.connect(g); g.connect(out); const e = env(g, t, 0.002, 0.35 * v, 0, 0.16); o.start(t); o.stop(e); },
    s(t, v) { hit(t, 0.12, 'bandpass', 1800, 0.18 * v); },
    lt(t, v) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(115, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.2);
      o.connect(g); g.connect(out); const e = env(g, t, 0.003, 0.3 * v, 0, 0.26); o.start(t); o.stop(e); },
    h(t, v) { hit(t, 0.04, 'highpass', 7000, 0.07 * v); },
    w(t, v) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 1100; o.connect(g); g.connect(out);
      const e = env(g, t, 0.001, 0.09 * v, 0, 0.05); o.start(t); o.stop(e); },
  };

  // ---- 재생 ----
  let cur = null, timer = null, lastGame = null, gen = 0;
  const COMPILED = {};
  const getC = T => COMPILED[T.id] || (COMPILED[T.id] = compile(T));
  function nextKey() {
    const { T, C } = cur;
    if (!T.random || C.keys.length < 2) { cur.fi = (cur.fi + 1) % C.order.length; if (cur.fi === 0) cur.loop++; return C.order[cur.fi]; }
    cur.loop++;
    if (cur.sinceA >= 3 && cur.key !== 'A') return 'A';
    const pool = C.keys.filter(k => k !== cur.key);
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function play(id, at) {
    gen++; stop(true); const c = audio(); if (!c) return;
    const T = TRACKS.find(x => x.id === id); if (!T) return;
    const C = getC(T), key = (at && at.key) || C.order[0];
    cur = { T, C, key, fi: Math.max(0, C.order.indexOf(key)), i: 0, t0: c.currentTime + 0.12 - ((at && at.offset) || 0), loop: 0, sinceA: 0 };
    hushed = false; out.gain.cancelScheduledValues(c.currentTime); out.gain.setValueAtTime(vol * 0.5, c.currentTime);
    timer = setInterval(tick, 40); tick();
  }
  function tick() {
    if (!cur || !ctx) return;
    const ahead = ctx.currentTime + 0.25;
    for (;;) {
      let S = cur.C.secs[cur.key];
      if (cur.i >= S.ev.length) {
        cur.t0 += S.sec; const k = nextKey(); cur.sinceA = k === 'A' ? 0 : cur.sinceA + 1; cur.key = k; cur.i = 0; S = cur.C.secs[k];
      }
      const e = S.ev[cur.i], t = cur.t0 + e[6];
      if (t > ahead) break;
      cur.i++;
      if (t < ctx.currentTime - 0.05) continue;
      const [, , inst, m, v, part] = e, T = cur.T;
      try {
        if (part === 'd') INST[inst](t, v);
        else {
          const name = inst === 'lead' ? (cur.loop % 2 && !T.form ? T.lead2 : T.lead) : inst;
          INST[name](t, hz(m), e[7], v);
        }
      } catch (err) {}
    }
  }
  function fadeOut(sec = 1.7) {
    if (!ctx || !out || !cur) { stop(); return; }
    const g0 = ++gen, t = ctx.currentTime, gn = out.gain;
    gn.cancelScheduledValues(t); gn.setValueAtTime(Math.max(0.0001, gn.value), t);
    gn.setTargetAtTime(0.0001, t, sec / 4);
    setTimeout(() => { if (gen === g0) stop(true); }, sec * 1000);
  }
  function stop(quick) {
    if (timer) { clearInterval(timer); timer = null; }
    if (ctx && out && cur && !quick) { out.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3); }
    cur = null;
  }
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return; try { if (document.visibilityState === 'hidden') ctx.suspend(); else ctx.resume(); } catch (e) {}
  });
  return {
    TRACKS, stop, fadeOut,
    pickNew() { const ids = TRACKS.map(t => t.id).filter(id => id !== lastGame); lastGame = ids[Math.floor(Math.random() * ids.length)]; return lastGame; },
    playLoop: play,
    setVol(v) { vol = v; if (out && cur) { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.value = hushed ? 0.0001 : vol * 0.5; } },
    hush(on) { hushed = !!on; if (!ctx || !out) return; const t = ctx.currentTime, g = out.gain; g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.setTargetAtTime(on ? 0.0001 : vol * 0.5, t, 0.15); },
    current() { return cur && cur.T.id; },
  };
})();
