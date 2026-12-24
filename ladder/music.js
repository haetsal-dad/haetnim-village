// 햇님 마을 사다리 게임 음악 · 효과음 · © 2026 햇살이 아빠 · CC BY-NC-ND 4.0
const SFX = (() => {
  let ctx = null, master = null, vol = 0.7;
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
  function tone(o) {
    const c = audio(); if (!c) return; const t0 = c.currentTime + (o.t || 0) + 0.01, d = o.d || 0.2, v = o.v == null ? 1 : o.v;
    const os = c.createOscillator(), a = c.createGain(); os.type = o.type || 'sine';
    os.frequency.setValueAtTime(f(o.f), t0); if (o.f2) os.frequency.exponentialRampToValueAtTime(f(o.f2), t0 + (o.glide || d));
    if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vibRate || 6; lg.gain.value = f(o.f) * o.vib; l.connect(lg); lg.connect(os.frequency); l.start(t0); l.stop(t0 + d + 0.1); }
    a.gain.setValueAtTime(0.0001, t0); a.gain.exponentialRampToValueAtTime(0.16 * v, t0 + (o.a || 0.008));
    a.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    let dest = master;
    if (o.lp) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = o.lp; b.Q.value = o.q || 1; b.connect(master); dest = b; }
    os.connect(a); a.connect(dest); os.start(t0); os.stop(t0 + d + 0.05);
  }
  const ANIMAL = {
    dog()   { [['C5', 0], ['G5', 0.08], ['C6', 0.16]].forEach(([n, t]) => tone({ type: 'square', f: n, t, d: 0.12, v: 0.55, lp: 2600 })); },
    cat()   { tone({ type: 'triangle', f: 'G4', t: 0, d: 0.22, v: 0.9, lp: 1400 }); tone({ type: 'triangle', f: 'D5', f2: 'E5', glide: 0.12, t: 0.14, d: 0.3, v: 0.8, lp: 1400 }); },
    rabbit(){ ['E6', 'G6', 'A6', 'C7'].forEach((n, k) => mallet(n, k * 0.055, 0.3, 0.45)); },
    pig()   { tone({ type: 'triangle', f: 'C3', t: 0, d: 0.28, v: 1.3, a: 0.03, lp: 600 }); tone({ type: 'triangle', f: 'G2', t: 0.22, d: 0.4, v: 1.3, a: 0.03, lp: 600 }); },
    sheep() { tone({ f: 'E5', f2: 'D5', glide: 0.5, t: 0, d: 0.55, v: 0.7, a: 0.05, vib: 0.018, vibRate: 7 }); },
    wolf()  { tone({ type: 'sawtooth', f: 'A3', f2: 'D4', glide: 0.25, t: 0, d: 0.5, v: 0.7, a: 0.05, lp: 900 }); tone({ type: 'sawtooth', f: 'D4', f2: 'A3', glide: 0.35, t: 0.45, d: 0.45, v: 0.55, lp: 800 }); },
  };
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
  const LEVEL = {"slideDown": 1.6, "slideUp": 1.4, "famMove": 3.16, "famHold": 1.24, "famSwap": 1.5, "boing": 3.16, "ask": 1.4, "tramp": 2.24, "pogo": 3.16, "chuff": 2.4, "train": 2.14, "swing": 3.16, "seesaw": 2.02, "rps": 1.26, "pop": 2.21, "frog": 2.69, "fizzle": 3.09, "wolfHowl": 3.16};
  const DICE_GAIN = {"classic": 2.88, "marimba": 2.54, "felt": 2.0, "rolly": 2.45};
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
  const S = {
    animal(a) { if (ANIMAL[a]) ANIMAL[a](); },
    climb(ms) { const sc = ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6', 'D6', 'E6', 'F6', 'G6', 'A6', 'C7'], n = Math.max(5, Math.min(sc.length, Math.round((ms || 700) / 95))), gap = Math.max(0.05, ((ms || 700) / 1000 - 0.1) / n);
      sc.slice(0, n).forEach((x, k) => mallet(x, k * gap, 0.45, 0.7)); mallet(sc[n - 1], n * gap, 0.9, 0.45); },
    ladderDown(ms) { const sc = ['C7', 'A6', 'G6', 'F6', 'E6', 'D6', 'C6', 'B5', 'A5', 'G5', 'F5', 'E5', 'D5', 'C5'], n = Math.max(5, Math.min(sc.length, Math.round((ms || 700) / 95))), gap = Math.max(0.05, ((ms || 700) / 1000 - 0.1) / n);
      sc.slice(sc.length - n).forEach((x, k) => mallet(x, k * gap, 0.45, 0.6)); },
    slideDown(ms) { const d = Math.max(0.6, (ms || 900) / 1000); tone({ type: 'triangle', f: 'G6', f2: 'C5', glide: d * 0.9, d: d, v: 0.8 }); noise(0, d * 0.8, 1800, 0.05, 1.5); mallet('C6', d * 0.95, 0.6, 0.6); },
    slideUp(ms) { const d = Math.max(0.55, (ms || 800) / 1000); tone({ type: 'triangle', f: 'C5', f2: 'G6', glide: d * 0.85, d: d, v: 0.7 }); mallet('G6', d * 0.9, 0.6, 0.6); },
    famMove() { tone({ type: 'triangle', f: 'C5', f2: 'G5', glide: 0.07, d: 0.09, v: 0.8 }); tone({ type: 'triangle', f: 'G5', f2: 'C6', glide: 0.07, t: 0.09, d: 0.1, v: 0.8 }); },
    famNext() { mallet('E6', 0, 0.5, 0.55); mallet('A6', 0.08, 0.7, 0.5); },
    famHold() { slide('C6', 'G5', 0, 0.08, 1.2); wood(520, 0.1, 0.8); mallet('C6', 0.13, 0.5, 0.45); },
    famSwap() { slide('C5', 'A5', 0, 0.14, 1.3); slide('A5', 'C5', 0.02, 0.14, 1); mallet('E6', 0.17, 0.4, 0.4); },
    boing() { tone({ type: 'triangle', f: 'C4', f2: 'C5', glide: 0.12, d: 0.3, v: 0.9, vib: 0.06, vibRate: 18 }); },
    box() { wood(500, 0, 0.8); ['E6', 'G6', 'C7'].forEach((n, k) => mallet(n, 0.08 + k * 0.06, 0.6, 0.55)); },
    ask() { mallet('G6', 0, 0.35, 0.5); mallet('C7', 0.06, 0.5, 0.45); },
    tramp() { [0, 0.22].forEach((t, k) => tone({ type: 'triangle', f: k ? 'E4' : 'C4', f2: k ? 'E5' : 'C5', glide: 0.14, t, d: 0.3, v: 0.9, vib: 0.05, vibRate: 16 })); },
    pogo() { ['C5', 'E5', 'G5'].forEach((n, k) => tone({ type: 'triangle', f: n, f2: NOTE[n] * 1.5, glide: 0.08, t: k * 0.2, d: 0.16, v: 0.8 })); },
    pole() { tone({ f: 'E6', f2: 'E5', glide: 0.45, d: 0.5, v: 0.6 }); noise(0, 0.4, 2500, 0.04, 2); mallet('E5', 0.5, 1.2, 0.6); mallet('B5', 0.505, 0.8, 0.25); },
    chuff() { [0, 0.16, 0.32, 0.48].forEach((t, k) => noise(t, 0.09, 1200, k % 2 ? 0.1 : 0.16, 1.2)); },
    train() { S.chuff(); [['E5', 0.66], ['C5', 0.66]].forEach(([n], k) => tone({ f: n, t: 0.66, d: 0.5, v: 0.5, a: 0.04 })); tone({ f: 'G5', t: 0.66, d: 0.5, v: 0.35, a: 0.04 }); },
    swing() { tone({ f: 'C5', f2: 'G5', glide: 0.35, d: 0.38, v: 0.6 }); tone({ f: 'G5', f2: 'C5', glide: 0.35, t: 0.4, d: 0.38, v: 0.5 }); noise(0, 0.3, 900, 0.03, 1); noise(0.4, 0.3, 900, 0.03, 1); },
    seesaw() { tone({ f: 'A6', f2: 'F6', glide: 0.12, d: 0.14, v: 0.35, vib: 0.03, vibRate: 30 }); wood(220, 0.18, 1); tone({ f: 'F6', f2: 'A6', glide: 0.12, t: 0.42, d: 0.14, v: 0.35, vib: 0.03, vibRate: 30 }); wood(260, 0.6, 0.9); },
    swish() { noise(0, 0.32, 2200, 0.05, 1.2); tone({ type: 'triangle', f: 'E5', f2: 'B5', glide: 0.25, d: 0.3, v: 0.4 }); tone({ type: 'triangle', f: 'B5', f2: 'E5', glide: 0.25, t: 0.03, d: 0.3, v: 0.3 }); },
    whirl() { [0, 0.17, 0.34, 0.51].forEach((t, k) => tone({ type: 'triangle', f: k % 2 ? 'G5' : 'C5', f2: k % 2 ? 'C5' : 'G5', glide: 0.15, t, d: 0.16, v: 0.6 })); mallet('C6', 0.68, 0.5, 0.45); },
    whirlGo() { noise(0, 0.45, 1800, 0.05, 1.2); ['G5', 'C6', 'E6', 'G6'].forEach((n, k) => mallet(n, 0.1 + k * 0.07, 0.5, 0.35)); },
    pick() { ['C6', 'E6', 'G6', 'B6', 'D7'].forEach((n, k) => mallet(n, k * 0.05, 0.5, 0.45)); },
    rps() { [0, 0.18, 0.36].forEach((t, k) => wood(520 + k * 120, t, 0.9)); },
    pop() { tone({ f: 'A5', f2: 'A4', glide: 0.07, d: 0.1, v: 1 }); mallet('E6', 0.09, 0.4, 0.4); },
    frog() { [0, 0.2].forEach(t => tone({ type: 'square', f: 'D3', f2: 'A2', glide: 0.12, t, d: 0.14, v: 0.7, lp: 700, q: 6 })); },
    nextGet() { mallet('E6', 0, 0.5, 0.55); mallet('A6', 0.08, 0.7, 0.5); },
    fizzle() { tone({ type: 'triangle', f: 'G4', f2: 'C4', glide: 0.35, d: 0.4, v: 0.55 }); },
    wolfHowl() { ANIMAL.wolf(); },
    freeze() { ['G6', 'D7', 'B6', 'C7'].forEach((n, k) => mallet(n, k * 0.05, 0.9, 0.35)); noise(0, 0.25, 6000, 0.05, 3); },
    ding() { mallet('A6', 0, 1.6, 0.8); mallet('C#7', 0.002, 1.0, 0.3); },
    rustle() { [0, 0.07, 0.15, 0.24].forEach(t => noise(t, 0.08, 3500 + Math.random() * 1500, 0.06, 1.5)); },
    tap() { mallet('G6', 0, 0.25, 0.6); },
    dice(o) {
      const dur = (o && o.dur) || 0.5, n = (o && o.n) || 1, D = DICE[diceStyle] || DICE.classic;
      diceOut(() => {
      if (D.roll) D.roll(dur, n);
      else if (diceStyle === 'classic') { for (let k = 0; k < 9; k++) wood(700 + Math.random() * 700, k * dur / 9 + Math.random() * 0.02, 0.55); D.end(dur + 0.07); }
      else { for (let k = 0; k * 0.14 < dur; k++) D.rattle(k, k * 0.14); D.end(dur); }
      });
    },
    diceBounce(o) {
      const v = Math.max(0.08, Math.min(1.2, (o && o.v) || 0.75)), kind = (o && o.kind) || 'wood';
      diceOut(() => {
        if (diceStyle === 'classic') wood((kind === 'clack' ? 960 : 680) + Math.random() * 520, 0, 0.72 * v);
        else if (diceStyle === 'marimba') { const seq = [523, 587, 659, 587, 784, 659, 880], fr = seq[(rollIdx++) % seq.length]; toneG('sine', fr, fr, 0, 0.09, 0.28 * v); }
        else if (diceStyle === 'felt') feltHit(0, 1.15 * v, v > 0.45 && kind !== 'clack' ? 0.26 : 0);
        else modalHit(0, ROLLY.modes.filter((_, j) => j === 2 || Math.random() < 0.8), 0.74 * v, ROLLY.bright);
      });
    },
    dicePreview() { const D = DICE[diceStyle] || DICE.classic; diceOut(() => { if (D.roll) D.roll(0.63, 2); else { for (let k = 0; k < 5; k++) D.rattle(k, k * 0.14); D.end(0.63); } }); },

    diceEnd(dbl) { wood(520, 0, 1); wood(610, 0.08, 0.9); if (dbl) ['E6', 'G6', 'C7'].forEach((n, k) => mallet(n, 0.2 + k * 0.07, 0.6, 0.55)); },
    step(i) { wood(900 + ((i || 0) % 6) * 60, 0, 0.7); },
    arrive() { mallet('C5', 0, 1.1, 0.9); mallet('G5', 0.005, 0.6, 0.35); },
    build(nice) {
      wood(420, 0, 1); wood(640, 0.13, 1); mallet('G5', 0.24, 0.8, 0.8);
      if (nice) ['C6', 'E6', 'G6', 'C7', 'E7'].forEach((n, k) => mallet(n, 0.4 + k * 0.06, 0.55, 0.5));
    },
    buildNice() { S.build(true); },
    good() { ['C5', 'E5', 'G5', 'C6'].forEach((n, k) => mallet(n, k * 0.08, 0.8, 0.85)); mallet('E6', 0.34, 1.2, 0.5); },
    win() {
      [['C5', 0], ['E5', 0.12], ['G5', 0.24], ['C6', 0.36], ['G5', 0.6], ['C6', 0.72]].forEach(([n, t]) => mallet(n, t, 0.9, 0.85));
      ['C6', 'E6', 'G6'].forEach(n => mallet(n, 0.96, 2.2, 0.55)); mallet('C5', 0.96, 2.2, 0.6);
    },
    lose() { [['G4', 0], ['F4', 0.28], ['E4', 0.56]].forEach(([n, t]) => mallet(n, t, 1, 0.8)); slide('D#4', 'A3', 0.86, 0.8, 1); },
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
  };
})();

const BGM = (() => {
  // ---- 악보 ----
  const TRACKS = [
    { id: "soldiers", title: "나무 병정의 행진", by: "차이콥스키 · 어린이를 위한 앨범(1878)", style: "march", beats: 2, bpm: 108, lead: "musicbox", lead2: "tri", set: "race",
      bars: [
        ["D5:2 r:2 D5:2 r:2", "D"], ["B4:3 A#4:1 B4:2 r:1 C#5:1", "G"],
        ["D5:2 r:2 D5:2 r:2", "D"], ["B4:3 A#4:1 B4:2 r:1 C#5:1", "G"],
        ["D5:2 r:2 E5:2 r:2", "D"], ["F#5:2 r:2 F#5:2 r:2", "D"],
        ["G5:2 r:1 F#5:1 E5:2 r:1 D5:1", "Em,A7"], ["E5:2 r:2 A4:1 A4:1 A4:1 A4:1", "A"],
        ["D5:2 r:2 D5:2 r:2", "D"], ["B4:3 A#4:1 B4:2 r:1 C#5:1", "G"],
        ["D5:2 r:2 D5:2 r:2", "D"], ["B4:3 A#4:1 B4:2 r:1 C#5:1", "G"],
        ["D5:2 r:2 E5:2 r:2", "D"], ["F#5:2 r:2 F#5:2 r:2", "D"],
        ["E5:2 r:1 D5:1 C#5:2 r:1 B4:1", "A,E7"], ["A4:2 r:2 A4:1 A4:1 A4:1 A4:1", "A"],
        ["A4:2 r:2 A4:2 r:2", "A"], ["A#4:3 A4:1 A#4:2 r:1 G#4:1", "Bb"],
        ["A4:2 r:2 A4:2 r:2", "A"], ["A#4:3 A4:1 A#4:2 r:1 G#4:1", "Bb"],
        ["A4:2 r:2 B4:2 r:2", "A"], ["C#5:2 r:2 C#5:2 r:2", "A"],
        ["D5:2 r:1 C#5:1 B4:2 r:1 A4:1", "Bm,E7"], ["G#4:2 r:1 D4:1 C#4:2 r:1 B3:1", "E7"],
        ["A4:2 r:2 A4:2 r:2", "A"], ["A#4:3 A4:1 A#4:2 r:1 G#4:1", "Bb"],
        ["A4:2 r:2 A4:2 r:2", "A"], ["A#4:3 A4:1 A#4:2 r:1 G#4:1", "Bb"],
        ["A4:2 r:2 B4:2 r:2", "A"], ["C#5:2 r:2 C#5:2 r:2", "A"],
        ["D5:2 r:1 C#5:1 B4:2 r:1 C#5:1", "Bm,E7"], ["A4:2 r:2 A4:1 A4:1 A4:1 A4:1", "A7"],
      ] },
    { id: "smarch", title: "병정 행진곡", by: "슈만 · 어린이를 위한 앨범(1848)", style: "march", beats: 2, bpm: 104, lead: "flute", lead2: "pulse", set: "race",
      bars: [
        ["B4:3 C5:1 D5:2 r:2", "G"], ["E5:2 r:2 D5:2 r:2", "C"],
        ["C5:2 r:2 B4:2 r:2", "G"], ["A4:2 r:2 G4:2 r:2", "D7,G"],
        ["B4:3 C5:1 D5:2 r:2", "G"], ["E5:2 r:2 D5:2 r:2", "C"],
        ["G5:2 r:2 F#5:2 r:2", "A7"], ["E5:2 r:2 D5:2 r:2", "D"],
        ["B4:3 C5:1 D5:2 r:2", "G"], ["E5:2 r:2 D5:2 r:2", "C"],
        ["C5:2 r:2 B4:2 r:2", "G"], ["A4:2 r:2 G4:2 r:2", "D7,G"],
        ["B4:3 C5:1 D5:2 r:2", "G"], ["E5:2 r:2 D5:2 r:2", "C"],
        ["G5:2 r:2 F#5:2 r:2", "A7"], ["E5:2 r:2 D5:2 r:2", "D"],
        ["D5:3 E5:1 F#5:4", "D"], ["E5:4 D5:4", "A7,D"],
        ["E5:2 r:2 D5:2 r:2", "G"], ["C5:2 r:2 B4:2 r:2", "C,G"],
        ["D5:3 E5:1 F#5:4", "D"], ["E5:4 D5:4", "A7,D"],
        ["C5:2 r:2 B4:2 r:2", "D7"], ["A4:2 r:2 B4:2 r:2", "D7"],
        ["B4:3 C5:1 D5:2 r:2", "G"], ["E5:2 r:2 D5:2 r:2", "C"],
        ["C5:2 r:2 B4:2 r:2", "G"], ["A4:2 r:2 G4:2 r:2", "D7,G"],
        ["B4:3 C5:1 D5:2 r:2", "G"], ["E5:2 r:2 D5:2 r:2", "C"],
        ["A4:2 r:2 F#4:2 r:2", "D7"], ["G4:4 r:4", "G"],
      ] },
    { id: "schubert", title: "군대 행진곡", by: "슈베르트(1818)", style: "march", beats: 2, bpm: 112, lead: "brass", lead2: "flute", set: "race",
      bars: [
        ["A4:4 G4:1 r:1 F#4:1 r:1", "D"], ["E4:4 F#4:1 r:1 E4:1 r:1", "A7"],
        ["D4:4 E4:1 r:1 F#4:1 r:1", "D"], ["A3:3 B3:1 A3:2 r:2", "A7"],
        ["A4:4 G4:1 r:1 F#4:1 r:1", "D"], ["B4:4 A4:1 r:1 F#4:1 r:1", "B7"],
        ["G4:2 A4:1 G4:1 F#4:2 G4:1 F#4:1", "Em"], ["E4:1 E4:1 F#4:1 G4:1 A4:1 B4:1 C#5:1 D5:1", "A7"],
        ["E5:2 E5:1 E5:1 D5:1 r:1 E5:1 r:1", "A"], ["F#5:1 r:1 G5:1 r:1 A5:4", "D"],
        ["E5:1 r:1 F#5:1 r:1 G5:4", "A7"], ["F#5:1 r:1 E5:1 r:1 D5:4", "D"],
        ["E5:2 E5:1 E5:1 D5:1 r:1 E5:1 r:1", "A"], ["F#5:1 r:1 G5:1 r:1 A5:4", "D"],
        ["G#5:1 r:1 A5:1 r:1 B5:3 C#6:1", "E7"], ["A5:4 r:4", "A7"],
      ] },
    { id: "chop", title: "젓가락 행진곡", by: "율리아 앨런(1877)", style: "waltz", beats: 3, bpm: 150, lead: "piano", lead2: "musicbox", set: "race",
      bars: [
        ["G4:4 G4:4 G4:4", "G7"], ["G4:4 G4:4 G4:4", "G7"],
        ["G4:4 G4:4 G4:4", "C"], ["G4:4 G4:4 G4:4", "C"],
        ["B4:4 B4:4 B4:4", "G7"], ["B4:4 B4:4 B4:4", "G7"],
        ["C5:4 C5:4 C5:4", "C"], ["C5:4 B4:4 A4:4", "C,G,Am"],
      ] },
    { id: "mking", title: "산왕의 궁전에서 · 살금살금", by: "그리그 · 페르 귄트(1875)", style: "sneak", beats: 4, bpm: 100, lead: "pizz", lead2: "marimba", set: "wolfHide",
      bars: [
        ["B4:2 C#5:2 D5:2 E5:2 F#5:2 D5:2 F#5:4", "Bm"], ["F5:2 C#5:2 F5:4 E5:2 C5:2 E5:4", "C#,C"],
        ["B4:2 C#5:2 D5:2 E5:2 F#5:2 D5:2 F#5:2 B5:2", "Bm"], ["A5:2 F#5:2 D5:2 F#5:2 A5:8", "D"],
        ["B4:2 C#5:2 D5:2 E5:2 F#5:2 D5:2 F#5:4", "Bm"], ["F5:2 C#5:2 F5:4 E5:2 C5:2 E5:4", "C#,C"],
        ["B4:2 C#5:2 D5:2 E5:2 F#5:2 D5:2 F#5:2 B5:2", "Bm"], ["A5:2 F#5:2 D5:2 F#5:2 A5:8", "D"],
        ["F#5:2 G#5:2 A#5:2 B5:2 C#6:2 A#5:2 C#6:4", "F#"], ["D6:2 A#5:2 D6:4 C#6:2 A#5:2 C#6:4", "F#"],
        ["F#5:2 G#5:2 A#5:2 B5:2 C#6:2 A#5:2 C#6:4", "F#"], ["D6:2 A#5:2 D6:4 C#6:8", "F#"],
        ["B4:2 C#5:2 D5:2 E5:2 F#5:2 D5:2 F#5:4", "Bm"], ["F5:2 C#5:2 F5:4 E5:2 C5:2 E5:4", "C#,C"],
        ["B4:2 C#5:2 D5:2 E5:2 F#5:2 D5:2 F#5:2 B5:2", "Bm"], ["A5:2 F#5:2 D5:2 F#5:2 B5:8", "Bm"],
      ] },
    { id: "mkingRun", title: "산왕의 궁전에서 · 술래잡기", by: "그리그 · 페르 귄트(1875)", style: "chase", beats: 4, bpm: 136, lead: "pulse", lead2: "pizz", set: "wolf",
      bars: [
        ["B4:2 C#5:2 D5:2 E5:2 F#5:2 D5:2 F#5:4", "Bm"], ["F5:2 C#5:2 F5:4 E5:2 C5:2 E5:4", "C#,C"],
        ["B4:2 C#5:2 D5:2 E5:2 F#5:2 D5:2 F#5:2 B5:2", "Bm"], ["A5:2 F#5:2 D5:2 F#5:2 A5:8", "D"],
        ["B4:2 C#5:2 D5:2 E5:2 F#5:2 D5:2 F#5:4", "Bm"], ["F5:2 C#5:2 F5:4 E5:2 C5:2 E5:4", "C#,C"],
        ["B4:2 C#5:2 D5:2 E5:2 F#5:2 D5:2 F#5:2 B5:2", "Bm"], ["A5:2 F#5:2 D5:2 F#5:2 A5:8", "D"],
        ["F#5:2 G#5:2 A#5:2 B5:2 C#6:2 A#5:2 C#6:4", "F#"], ["D6:2 A#5:2 D6:4 C#6:2 A#5:2 C#6:4", "F#"],
        ["F#5:2 G#5:2 A#5:2 B5:2 C#6:2 A#5:2 C#6:4", "F#"], ["D6:2 A#5:2 D6:4 C#6:8", "F#"],
        ["B4:2 C#5:2 D5:2 E5:2 F#5:2 D5:2 F#5:4", "Bm"], ["F5:2 C#5:2 F5:4 E5:2 C5:2 E5:4", "C#,C"],
        ["B4:2 C#5:2 D5:2 E5:2 F#5:2 D5:2 F#5:2 B5:2", "Bm"], ["A5:2 F#5:2 D5:2 F#5:2 B5:8", "Bm"],
      ] },
    { id: "rider", title: "거친 기수", by: "슈만 · 어린이를 위한 앨범(1848)", style: "gallop68", beats: 3, bpm: 126, lead: "pulse", lead2: "flute", set: "wolf",
      bars: [
        ["A4:1 r:1 E4:1 r:1 A4:1 r:1 C5:1 r:1 A4:1 r:1 C5:1 r:1", "Am"], ["E5:2 C5:2 F5:1 r:1 E5:1 r:1 C5:1 r:1 A4:1 r:1", "Am,F"],
        ["B4:2 G#4:2 C5:1 r:1 B4:1 r:1 G#4:1 r:1 E4:1 r:1", "E"], ["A4:1 r:1 E4:1 r:1 C5:1 r:1 B4:1 r:3 E4:1 r:1", "Am,E"],
        ["A4:1 r:1 E4:1 r:1 A4:1 r:1 C5:1 r:1 A4:1 r:1 C5:1 r:1", "Am"], ["E5:2 C5:2 F5:1 r:1 E5:1 r:1 C5:1 r:1 A4:1 r:1", "Am,F"],
        ["B4:2 G#4:2 C5:1 r:1 B4:1 r:1 G#4:1 r:1 E4:1 r:1", "E"], ["A4:1 r:1 E4:1 r:1 G#4:1 r:1 A4:1 r:3 C4:1 r:1", "Am,E7"],
        ["F4:1 r:1 C4:1 r:1 F4:1 r:1 A4:1 r:1 F4:1 r:1 A4:1 r:1", "F"], ["C5:2 A4:2 D5:1 r:1 C5:1 r:1 A4:1 r:1 F4:1 r:1", "F,Bb"],
        ["G4:2 E4:2 A4:1 r:1 G4:1 r:1 E4:1 r:1 C4:1 r:1", "C"], ["F4:1 r:1 C4:1 r:1 A4:1 r:1 G4:1 r:3 C4:1 r:1", "F,C"],
        ["F4:1 r:1 C4:1 r:1 F4:1 r:1 A4:1 r:1 F4:1 r:1 A4:1 r:1", "F"], ["C5:2 A4:2 D5:1 r:1 C5:1 r:1 A4:1 r:1 F4:1 r:1", "F,Bb"],
        ["G4:2 E4:2 A4:1 r:1 G4:1 r:1 E4:1 r:1 C4:1 r:1", "C"], ["F4:1 r:1 C4:1 r:1 E4:1 r:1 F4:1 r:3 E4:1 r:1", "C7,F"],
        ["A4:1 r:1 E4:1 r:1 A4:1 r:1 C5:1 r:1 A4:1 r:1 C5:1 r:1", "Am"], ["E5:2 C5:2 F5:1 r:1 E5:1 r:1 C5:1 r:1 A4:1 r:1", "Am,F"],
        ["B4:2 G#4:2 C5:1 r:1 B4:1 r:1 G#4:1 r:1 E4:1 r:1", "E"], ["A4:1 r:1 E4:1 r:1 C5:1 r:1 B4:1 r:3 E4:1 r:1", "Am,E"],
        ["A4:1 r:1 E4:1 r:1 A4:1 r:1 C5:1 r:1 A4:1 r:1 C5:1 r:1", "Am"], ["E5:2 C5:2 F5:1 r:1 E5:1 r:1 C5:1 r:1 A4:1 r:1", "Am,F"],
        ["B4:2 G#4:2 C5:1 r:1 B4:1 r:1 G#4:1 r:1 E4:1 r:1", "E"], ["A4:1 r:1 E4:1 r:1 G#4:1 r:1 A4:1 r:3 E4:1 r:1", "Am,E7"],
      ] },
    { id: "tin", title: "장난감 병정의 행진", by: "예셀(1897)", style: "march", beats: 2, res: 3, bpm: 100, lead: "tri", lead2: "musicbox", set: "race",
      bars: [
        ["C#4:6 E4:6 E4:6 E4:2 E4:2 E4:2", "A"], ["D4:6 E4:6 E4:6 E4:2 E4:2 E4:2", "E7"],
        ["C#4:6 E4:6 G#4:6 F#4:6", "A"], ["E4:3 D#4:3 D4:3 C#4:3 B3:6 E4:2 E4:2 E4:2", "E7"],
        ["C#4:6 E4:6 E4:6 E4:2 E4:2 E4:2", "A"], ["B3:6 G#4:6 G#4:6 G#4:2 G#4:2 G#4:2", "E"],
        ["F#4:6 r:6 B4:6 r:6", "B7"], ["E4:6 r:12 E5:2 E5:2 E5:2", "E"],
        ["C#5:6 E5:6 E5:6 E5:2 E5:2 E5:2", "A"], ["D5:6 E5:6 E5:6 E5:2 E5:2 E5:2", "E7"],
        ["C#5:6 E5:6 G#5:6 F#5:6", "A"], ["E5:3 D#5:3 D5:3 C#5:3 B4:6 E5:2 E5:2 E5:2", "E7"],
        ["C#5:6 E5:6 E5:6 E5:2 E5:2 E5:2", "A"], ["B4:6 G#5:6 G#5:6 G#5:2 G#5:2 G#5:2", "E"],
        ["F#5:6 r:6 B5:6 r:6", "B7"], ["E5:6 r:12 E4:2 E4:2 E4:2", "E"],
      ] },
    { id: "radetzky", title: "라데츠키 행진곡", by: "요한 슈트라우스 1세(1848)", style: "march4", beats: 4, bpm: 112, lead: "flute", lead2: "brass", set: "race",
      bars: [
        ["F#5:2 r:2 F#5:2 E#5:2 F#5:2 r:2 F#5:2 E5:2", "D"], ["F#5:2 r:2 E5:2 r:2 D5:2 r:2 F#5:2 E#5:2", "D"],
        ["F#5:2 r:2 F#5:2 E#5:2 F#5:2 r:2 F#5:2 E5:2", "D"], ["F#5:2 r:2 B5:2 r:2 A5:2 r:2 A5:2 F#5:2", "D"],
        ["G5:2 r:2 B5:2 r:2 A5:2 r:2 A5:2 E5:2", "A7"], ["F#5:2 r:2 B5:2 r:2 A5:2 r:2 A5:2 F#5:2", "D"],
        ["E5:2 r:2 C#6:4 D5:2 r:2 B5:4", "E7"], ["C#5:2 r:2 A5:2 G#5:2 A5:2 B5:2 A5:2 G5:2", "A7"],
        ["F#5:2 r:2 F#6:2 E#6:2 F#6:2 r:2 F#6:2 E6:2", "D"], ["F#6:2 r:2 E6:2 r:2 D6:2 r:2 F#6:2 E#6:2", "D"],
        ["F#6:4 F#6:2 E#6:2 F#6:4 F#6:2 E6:2", "D"], ["F#6:2 r:2 B5:2 r:2 A5:2 r:2 A5:2 F#5:2", "D"],
        ["G#5:2 r:2 F#6:2 r:2 E6:8", "E7,A"], ["r:4 E6:2 r:2 D6:8", "A7,D"],
        ["C#6:6 B5:2 A5:2 G5:2 F#5:2 E5:2", "G,A7"], ["D5:4 D6:4 D6:4 F#5:2 E#5:2", "D"],
      ] },
    { id: "cavalry", title: "경기병 서곡 · 말 달리기", by: "주페(1866)", style: "gallop68", beats: 3, bpm: 138, lead: "brass", lead2: "pulse", set: "wolf",
      bars: [
        ["C#6:2 r:2 C#6:1 C#6:1 C#6:2 r:2 A5:1 B5:1", "A"], ["C#6:2 r:2 C#6:1 C#6:1 C#6:2 B5:2 C#6:2", "A"],
        ["F#6:6 E6:6", "D,A"], ["D6:2 r:2 E5:1 E5:1 E5:2 r:2 D6:2", "E7"],
        ["C#6:2 r:2 E5:1 E5:1 E5:2 r:2 C#6:2", "A"], ["B5:2 C#6:2 B5:2 A5:2 G#5:2 F#5:2", "Bm,E7"],
        ["B5:6 E5:2 r:2 A5:1 B5:1", "E7"], ["C#6:2 r:2 C#6:1 C#6:1 C#6:2 r:2 A5:1 B5:1", "A"],
        ["C#6:2 r:2 C#6:1 C#6:1 C#6:2 B5:2 C#6:2", "A"], ["F#6:6 E6:6", "D,A"],
        ["D6:2 r:2 E5:1 E5:1 E5:2 r:2 D6:2", "E7"], ["C#6:2 r:2 E5:1 E5:1 E5:2 r:2 C#6:2", "A"],
        ["B5:2 C#6:2 B5:2 F#5:4 G#5:2", "Bm,E7"], ["A5:6 r:4 A5:1 B5:1", "A"],
      ] },
  ];

  const YANKEE = [
    ['G5:2 G5:2 A5:2 B5:2', 'G'], ['G5:2 B5:2 A5:2 D5:2', 'G,D7'], ['G5:2 G5:2 A5:2 B5:2', 'G'], ['G5:4 F#5:4', 'G,D7'],
    ['G5:2 G5:2 A5:2 B5:2', 'G'], ['C6:2 B5:2 A5:2 G5:2', 'C'], ['F#5:2 D5:2 E5:2 F#5:2', 'D7'], ['G5:4 G5:4', 'G'],
    ['E5:3 F#5:1 E5:2 D5:2', 'C'], ['E5:2 F#5:2 G5:4', 'C'], ['D5:3 E5:1 D5:2 C5:2', 'G'], ['B4:4 D5:4', 'G'],
    ['E5:3 F#5:1 E5:2 D5:2', 'C'], ['E5:2 F#5:2 G5:2 E5:2', 'C'], ['D5:2 G5:2 F#5:2 A5:2', 'D7'], ['G5:4 G5:4', 'G']];
  TRACKS.push({ id: 'yankee', title: '양키 두들', by: '미국 민요(18세기)', style: 'march', beats: 2, bpm: 100, lead: 'flute', lead2: 'pulse', set: 'race', bars: YANKEE });

  const PZ_I = [['G5:2 r:2 r:2 G4:2', 'C'], ['A4:2 A4:2 r:4', 'G7'], ['G5:2 r:2 r:2 A4:2', 'C'], ['B4:2 B4:2 r:2 C6:2', 'G7']];
  const PZ_A = [['F5:2 F5:2 F5:1 D5:1 F5:1 D5:1', 'G7'], ['E5:2 E5:2 E5:1 C5:1 E5:1 C5:1', 'C'], ['F5:2 B4:2 F5:2 B4:2', 'G7'], ['E5:2 G5:2 G5:2 C6:2', 'C'],
                ['F5:2 F5:2 F5:1 D5:1 F5:1 D5:1', 'G7'], ['E5:2 E5:2 E5:1 C5:1 E5:1 C5:1', 'C'], ['A5:2 F5:2 A5:2 F5:2', 'F,G7']];
  TRACKS.push({ id: 'pizz', title: '피치카토 폴카', by: '요한 · 요제프 슈트라우스(1869)', style: 'polka', beats: 2, bpm: 100, lead: 'pizz', lead2: 'marimba', set: 'wolfHide',
    bars: [...PZ_I, ...PZ_A, ['E5:2 E5:2 E5:2 D5:2', 'C,D7'],
      ['B5:2 A5:2 G5:2 F#5:2', 'D7'], ['E5:2 D5:2 D5:2 D5:2', 'G'], ['D5:2 E5:2 F#5:2 r:2', 'D'], ['E5:2 Eb5:2 D5:2 r:2', 'C,G'],
      ['B5:2 A5:2 G5:2 F#5:2', 'D7'], ['E5:2 D5:2 D5:2 D5:2', 'G'], ['D5:2 E5:2 E#5:2 F#5:2', 'D7'], ['G5:2 r:2 r:2 G5:2', 'G'],
      ['G4:2 r:2 r:2 G5:2', 'G'], ['G4:2 r:2 r:2 G5:2', 'G'], ['G4:2 r:2 A4:2 r:2', 'D7'], ['B4:2 r:2 r:2 C6:2', 'G,G7'],
      ...PZ_A, ['C5:2 r:2 r:4', 'C'],
      ['r:6 B5:2', 'C7'],
      ['C6:2 r:2 r:2 C#6:2', 'C7'], ['D6:2 r:2 r:2 D#6:2', 'Gm'], ['E6:2 r:2 r:2 E6:2', 'C7'], ['D6:2 r:2 r:2 A5:2', 'G7'],
      ['C6:2 Eb6:2 D6:2 C6:2', 'D7'], ['Bb5:2 D6:2 G5:2 G5:2', 'Gm,C7'], ['A5:2 G5:2 E5:2 G5:2', 'F,C7'], ['F5:2 r:2 r:2 B5:2', 'F,C7'],
      ['C6:2 r:2 r:2 C#6:2', 'C7'], ['D6:2 r:2 r:2 D#6:2', 'Gm'], ['E6:2 r:2 r:2 E6:2', 'C7'], ['D6:2 r:2 r:2 A5:2', 'G7'],
      ['C6:2 Eb6:2 D6:2 C6:2', 'D7'], ['Bb5:2 D6:2 G5:2 G5:2', 'Gm,C7'], ['A5:2 G5:2 E5:2 G5:2', 'F,C7'], ['F5:2 r:2 r:4', 'F'],
      ['A5:2 r:2 A5:2 r:2', 'F'], ['A5:2 C6:2 C6:2 r:2', 'F'], ['F6:2 r:2 F6:2 r:2', 'F'], ['E6:2 D6:2 D6:4', 'C7'],
      ['D6:2 C6:2 Bb5:2 A5:2', 'C7'], ['G#5:2 G5:2 F#5:2 F5:2', 'C7'], ['F5:2 E5:2 A5:2 G5:2', 'C7'], ['F5:2 C5:2 C5:2 r:2', 'F'],
      ['A5:2 r:2 A5:2 r:2', 'F'], ['A5:2 C6:2 C6:2 r:2', 'F'], ['F6:2 r:2 F6:2 r:2', 'F'], ['E6:2 D6:2 D6:4', 'C7'],
      ['D6:2 C6:2 Bb5:2 A5:2', 'C7'], ['G#5:2 G5:2 F#5:2 F5:2', 'C7'], ['F5:2 E5:2 D6:2 C6:2', 'C7'], ['F5:2 F5:2 F5:2 r:2', 'F'],
      ...PZ_I, ...PZ_A, ['E5:2 E5:2 E5:2 D5:2', 'C,D7'],
      ['r:4 r:2 C6:2', 'G7'], ['B5:2 A5:2 G5:2 F5:2', 'G7'], ['E5:2 D5:2 C5:2 A4:2', 'C,F'], ['G4:2 A4:2 G4:2 A4:2', 'G7'], ['G4:2 C5:2 E5:2 C6:2', 'C'],
      ['B5:2 A5:2 G5:2 F5:2', 'G7'], ['E5:2 D5:2 C5:2 A4:2', 'C,F'], ['G4:2 G#4:2 A4:2 B4:2', 'G7'], ['C5:2 r:2 B4:2 r:2', 'C,G7'],
      ['C5:2 r:2 B4:2 r:2', 'C,G7'], ['C5:2 E6:2 C6:2 G5:2', 'C'], ['E5:2 C5:2 G4:2 E4:2', 'C'], ['C4:2 r:2 r:4', 'C'], ['C4:2 r:2 r:4', 'C'], ['C6:2 r:2 r:4', 'C']] });

  // ---- 늘린 곡 ----
  const MORE = {
    radetzky: { form: ['I', 'A', 'A2', 'B', 'A2', 'L', 'T', 'U', 'U2', 'A2', 'B', 'A2'], lead: { I: 'lead', A: 'lead', A2: 'lead', B: 'lead', L: 'lead', T: 'lead', U: 'lead', U2: 'lead' }, parts: {
      I: [['D6:2 D6:2 D6:2 r:2 D6:2 D6:2 D6:2 r:2', 'D'], ['F#6:4 E6:4 D6:6 C#6:2', 'D,A7'], ['B5:2 A#5:2 B5:2 C#6:2 D6:4 E6:4', 'Bm,Em'], ['A5:4 r:4 r:8', 'A7']],
      A2: 'A',
      B: [['D5:2 r:2 D5:2 C#5:2 D5:2 r:2 D5:2 C#5:2', 'A7'], ['D5:2 r:2 G5:2 r:2 B4:2 r:2 D5:2 C#5:2', 'A7'], ['D5:2 r:2 D5:2 C#5:2 D5:2 r:2 D5:2 C#5:2', 'A7'],
          ['D5:2 r:2 F#5:2 r:2 A4:2 r:2 A4:1 A5:1 r:2', 'D'], ['A5:8 G5:2 r:2 A4:1 B5:1 r:2', 'A7'], ['B5:8 A5:2 r:2 F#5:1 D6:1 r:2', 'G,D'],
          ['A5:2 r:2 A5:2 G5:2 F#5:2 r:2 G5:2 r:2', 'D,A7'], ['B5:2 r:2 B5:2 A5:2 G5:2 r:2 F#5:2 r:2', 'G,D'], ['A5:8 G5:2 r:2 A4:1 B5:1 r:2', 'A7'],
          ['B5:8 A5:2 r:2 F#5:1 D6:1 r:2', 'G,D'], ['A5:2 r:2 A5:2 A#5:2 B5:2 r:2 D6:2 r:2', 'D,Bm'], ['A5:2 r:2 A5:2 A#5:2 B5:2 r:2 D6:2 r:2', 'D,Bm'],
          ['F#6:4 F#6:2 F#6:2 F#6:4 F#6:2 F#6:2', 'D'], ['F#6:4 F#6:2 F#6:2 F#6:4 F#6:2 F#6:2', 'A7']],
      L: [['F#5:12 B4:4', 'E7'], ['G#5:4 E5:4 B5:4 G#5:4', 'E7'], ['E6:4 r:4 r:8', 'E7'], ['r:16', 'E7']],
      T: [['E4:2 C#5:2 C#5:6 r:2 r:4', 'A'], ['E4:2 C#5:2 C#5:8 D5:4', 'A'], ['E5:2 A5:2 C#6:2 r:2 C#6:2 r:2 C#6:2 r:2', 'A'], ['C#5:12 B4:2 C#5:2', 'A'],
          ['D5:2 B5:2 B5:8 A5:4', 'E7'], ['G#5:4 F#5:2 r:2 F#5:2 r:2 F#5:2 r:2', 'E7'], ['E5:2 A5:2 C#6:2 r:2 C#6:2 r:2 C#6:2 r:2', 'A'], ['C#5:12 r:4', 'A'],
          ['E4:2 C#5:2 C#5:6 r:2 r:4', 'A'], ['E4:2 C#5:2 C#5:8 D5:4', 'A'], ['E5:2 A5:2 C#6:2 r:2 C#6:2 r:2 C#6:2 r:2', 'A'], ['C#5:12 B4:2 C#5:2', 'A'],
          ['D5:2 B5:2 B5:8 A5:4', 'E7'], ['G#5:4 F#5:2 r:2 F#5:2 r:2 F#5:2 r:2', 'E7'], ['E5:2 A5:2 C#6:2 r:2 D5:2 G#5:2 B5:2 r:2', 'A,E7'], ['A5:8 r:4 G#4:2 A4:2', 'A']],
      U: [['B4:2 D5:2 F#5:8 F#5:4', 'E7'], ['E5:4 D5:2 r:2 D5:2 r:2 D5:2 r:2', 'E7'], ['C#5:2 E5:2 A5:2 r:2 A5:2 r:2 A5:2 r:2', 'A'], ['A4:12 G#4:2 A4:2', 'A'],
          ['B4:2 D5:2 F#5:8 F#5:4', 'E7'], ['E5:4 D5:2 r:2 D5:2 r:2 D5:2 r:2', 'E7'], ['C#5:2 E5:2 A5:2 C#6:2 E6:4 D6:2 C#6:2', 'A'], ['B5:2 A5:2 G#5:2 F#5:2 E5:2 D5:2 C#5:2 B4:2', 'E7'],
          ['E4:2 C#5:2 C#5:6 r:2 r:4', 'A'], ['E4:2 C#5:2 C#5:8 D5:4', 'A'], ['E5:2 A5:2 C#6:2 r:2 C#6:2 r:2 C#6:2 r:2', 'A'], ['C#5:12 B4:2 C#5:2', 'A'],
          ['D5:2 B5:2 B5:8 A5:4', 'E7'], ['G#5:4 F#5:2 r:2 F#5:2 r:2 F#5:2 r:2', 'E7'], ['E5:2 A5:2 C#6:2 r:2 D5:2 G#5:2 B5:2 r:2', 'A,E7'], ['C#5:8 r:4 G#4:2 A4:2', 'A']],
      U2: 'U',
    } },
    yankee: { form: ['A', 'A1', 'A', 'A2'], lead: { A: 'flute', A1: 'pulse', A2: 'brass' }, parts: {
      A1: [['G5:1 D5:1 G5:1 B5:1 A5:1 G5:1 B5:1 D6:1', 'G'], ['G5:1 A5:1 B5:1 G5:1 A5:1 F#5:1 D5:2', 'G,D7'],
           ['G5:1 D5:1 G5:1 B5:1 A5:1 G5:1 B5:1 D6:1', 'G'], ['G5:1 A5:1 G5:1 E5:1 F#5:1 A5:1 D5:2', 'G,D7'],
           ['G5:1 D5:1 G5:1 B5:1 A5:1 G5:1 B5:1 D6:1', 'G'], ['C6:1 D6:1 B5:1 C6:1 A5:1 B5:1 G5:2', 'C'],
           ['F#5:1 E5:1 D5:1 E5:1 F#5:1 G5:1 A5:1 F#5:1', 'D7'], ['G5:2 D5:2 G5:4', 'G'],
           ['E5:1 F#5:1 G5:1 F#5:1 E5:1 D5:1 C5:1 D5:1', 'C'], ['E5:1 F#5:1 G5:1 A5:1 G5:2 E5:2', 'C'],
           ['D5:1 E5:1 F#5:1 E5:1 D5:1 C5:1 B4:1 C5:1', 'G'], ['B4:1 C5:1 D5:1 E5:1 D5:2 G5:2', 'G'],
           ['E5:1 F#5:1 G5:1 F#5:1 E5:1 D5:1 C5:1 D5:1', 'C'], ['E5:1 F#5:1 G5:1 A5:1 G5:1 F#5:1 E5:2', 'C'],
           ['D5:1 E5:1 G5:1 B5:1 A5:1 F#5:1 D5:1 F#5:1', 'D7'], ['G5:4 G5:4', 'G']],
      A2: [['G5:3 G5:1 A5:3 B5:1', 'G'], ['G5:3 B5:1 A5:3 D5:1', 'G,D7'], ['G5:3 G5:1 A5:3 B5:1', 'G'], ['G5:3 A5:1 F#5:4', 'G,D7'],
           ['G5:3 G5:1 A5:3 B5:1', 'G'], ['C6:3 B5:1 A5:3 G5:1', 'C'], ['F#5:3 D5:1 E5:3 F#5:1', 'D7'], ['G5:3 D5:1 G5:4', 'G'],
           ['E5:3 F#5:1 E5:3 D5:1', 'C'], ['E5:3 F#5:1 G5:4', 'C'], ['D5:3 E5:1 D5:3 C5:1', 'G'], ['B4:3 C5:1 D5:4', 'G'],
           ['E5:3 F#5:1 E5:3 D5:1', 'C'], ['E5:3 F#5:1 G5:3 E5:1', 'C'], ['D5:3 G5:1 F#5:3 A5:1', 'D7'], ['G5:4 G5:4', 'G']],
    } },
    chop: { form: ['A', 'A', 'B', 'A1', 'A1', 'B'], lead: { A: 'piano', A1: 'musicbox', B: 'piano' }, parts: {
      B: [['G4:4 r:4 D5:4', 'G7'], ['C5:4 r:4 B4:4', 'G7'], ['G4:4 r:4 E5:4', 'C'], ['E5:4 r:4 G4:4', 'C'],
          ['F4:4 r:4 D5:4', 'G7'], ['D5:4 r:4 F4:4', 'G7'], ['E4:4 r:4 C5:4', 'C'], ['C5:4 r:4 E5:4', 'C'],
          ['D5:4 r:4 C5:4', 'G7'], ['B4:4 r:4 A4:4', 'G7'], ['G4:4 r:4 E5:4', 'C'], ['E5:4 r:4 G4:4', 'C'],
          ['F4:4 r:4 D5:4', 'G7'], ['D5:4 r:4 B4:4', 'G7'], ['C5:4 G4:4 E4:4', 'C'], ['C5:4 B4:4 A4:4', 'C,G,Am']],
      A1: [['F4:2 G4:2 F4:2 G4:2 F4:2 G4:2', 'G7'], ['F4:2 G4:2 F4:2 G4:2 F4:2 G4:2', 'G7'], ['E4:2 G4:2 E4:2 G4:2 E4:2 G4:2', 'C'], ['E4:2 G4:2 E4:2 G4:2 E4:2 G4:2', 'C'],
           ['D4:2 B4:2 D4:2 B4:2 D4:2 B4:2', 'G7'], ['D4:2 B4:2 D4:2 B4:2 D4:2 B4:2', 'G7'], ['C4:2 C5:2 C4:2 C5:2 C4:2 C5:2', 'C'], ['C4:2 C5:2 D4:2 B4:2 E4:2 A4:2', 'C,G,Am']],
    } },
    tin: { form: ['A', 'B', 'A1', 'C'], lead: { A: 'tri', B: 'tri', A1: 'musicbox', C: 'musicbox' }, parts: {
      B: [['C#4:6 E4:6 A4:6 E4:6', 'A'], ['F#4:6 A4:6 D5:12', 'D'], ['B4:6 A4:6 G#4:6 F#4:6', 'E7'], ['A4:12 E4:6 r:6', 'A'],
          ['C#5:6 B4:3 A4:3 B4:6 C#5:6', 'A'], ['D5:6 C#5:3 B4:3 A4:12', 'D'], ['G#4:6 B4:6 E5:6 D5:6', 'E7'], ['C#5:12 r:6 E4:6', 'A'],
          ['F#4:6 A4:6 D5:6 F#5:6', 'D'], ['E5:6 C#5:6 A4:12', 'A'], ['B4:6 D5:6 G#5:6 B5:6', 'E7'], ['A5:12 E5:6 r:6', 'A'],
          ['D5:6 F#5:6 A5:6 F#5:6', 'D'], ['E5:6 C#5:6 A4:6 C#5:6', 'A'], ['F#5:6 r:6 B5:6 r:6', 'B7'], ['E5:6 r:12 E4:2 E4:2 E4:2', 'E']],
      A1: [['C#4:3 E4:3 A4:3 E4:3 C#5:3 A4:3 E4:2 E4:2 E4:2', 'A'], ['D4:3 E4:3 G#4:3 B4:3 D5:3 B4:3 E4:2 E4:2 E4:2', 'E7'],
           ['C#4:3 E4:3 A4:3 E4:3 G#4:3 A4:3 F#4:3 E4:3', 'A'], ['E4:3 D#4:3 D4:3 C#4:3 B3:3 D4:3 E4:2 E4:2 E4:2', 'E7'],
           ['C#4:3 E4:3 A4:3 C#5:3 E5:3 C#5:3 E4:2 E4:2 E4:2', 'A'], ['B3:3 E4:3 G#4:3 B4:3 G#4:3 E4:3 G#4:2 G#4:2 G#4:2', 'E'],
           ['F#4:3 A4:3 B4:3 D#5:3 B4:3 A4:3 F#4:3 D#4:3', 'B7'], ['E4:3 G#4:3 B4:3 E5:3 B4:6 E5:2 E5:2 E5:2', 'E'],
           ['C#5:3 E5:3 A5:3 E5:3 C#6:3 A5:3 E5:2 E5:2 E5:2', 'A'], ['D5:3 E5:3 G#5:3 B5:3 D6:3 B5:3 E5:2 E5:2 E5:2', 'E7'],
           ['C#5:3 E5:3 A5:3 E5:3 G#5:3 A5:3 F#5:3 E5:3', 'A'], ['E5:3 D#5:3 D5:3 C#5:3 B4:3 D5:3 E5:2 E5:2 E5:2', 'E7'],
           ['C#5:3 E5:3 A5:3 C#6:3 E6:3 C#6:3 E5:2 E5:2 E5:2', 'A'], ['B4:3 E5:3 G#5:3 B5:3 G#5:3 E5:3 G#5:2 G#5:2 G#5:2', 'E'],
           ['F#5:3 A5:3 B5:3 D#6:3 B5:3 A5:3 F#5:3 D#5:3', 'B7'], ['E5:6 r:12 E4:2 E4:2 E4:2', 'E']],
      C: [['C#4:12 A4:12', 'A'], ['F#4:6 A4:6 D5:12', 'D'], ['F#4:6 A4:6 D5:6 F#5:6', 'D'], ['E5:12 C#5:12', 'A'],
          ['E4:6 G#4:6 B4:6 E5:6', 'E7'], ['D5:12 B4:12', 'E7'], ['C#5:6 B4:6 A4:6 G#4:6', 'A'], ['A4:12 r:12', 'A'],
          ['C#4:12 A4:12', 'A'], ['F#4:6 A4:6 D5:12', 'D'], ['F#4:6 A4:6 D5:6 F#5:6', 'D'], ['A5:12 F#5:12', 'D'],
          ['E5:6 C#5:6 A4:6 C#5:6', 'A'], ['B4:6 G#4:6 E4:6 G#4:6', 'E7'], ['F#5:6 r:6 B5:6 r:6', 'B7'], ['E5:6 r:12 E4:2 E4:2 E4:2', 'E']],
    } },
    schubert: { form: ['A', 'A', 'S2', 'A', 'S2', 'A', 'T1', 'T1', 'T2', 'T2', 'A', 'S2', 'A'], lead: { A: 'brass', S2: 'brass', T1: 'flute', T2: 'flute' }, parts: {
      S2: [['A5:2 E5:1 E5:1 E5:2 E5:2', 'A'], ['G5:2 E5:1 E5:1 D#5:2 E5:2', 'Em'], ['G5:2 E5:1 E5:1 D#5:2 E5:2', 'Em'],
           ['G5:2 E5:2 G5:2 E5:2', 'C'], ['G5:2 E5:2 G5:2 E5:2', 'C'], ['E5:2 E5:1 E5:1 D5:2 E5:2', 'C'], ['F5:2 E5:1 E5:1 D5:2 E5:2', 'G7'],
           ['F5:2 E5:2 F5:2 E5:2', 'G7'], ['F5:2 E5:2 F5:2 E5:2', 'G7'],
           ['E5:4 D#5:2 D5:2', 'C'], ['C5:4 B4:2 A4:2', 'Am'], ['G#4:4 A4:2 B4:2', 'E'], ['A4:1 G#4:1 A4:1 B4:1 C5:2 C#5:2', 'Am,A7'],
           ['D5:4 C#5:2 C5:2', 'D'], ['B4:4 A4:2 G4:2', 'G'], ['F#4:4 G4:2 A4:2', 'D'],
           ['G4:1 F#4:1 G4:1 A4:1 B4:2 B4:1 B4:1', 'G'], ['B4:4 C#5:2 D#5:2', 'B'], ['E5:2 F#5:2 G5:2 G#5:2', 'E'],
           ['A5:4 B5:1 A5:1 B5:1 C#6:1', 'A'], ['A5:2 r:2 r:4', 'A']],
      T1: [['D5:4 D5:4', 'G'], ['D5:4 D5:4', 'G'], ['D5:2 C5:1 B4:1 A4:2 B4:1 A4:1', 'D7'], ['G4:2 r:1 F#4:1 G4:1 A4:1 B4:1 C5:1', 'G'],
           ['D5:4 D5:4', 'G'], ['D5:4 D5:4', 'G'], ['E5:2 F#5:1 G5:1 A5:2 G5:1 E5:1', 'C'], ['D5:2 r:1 D4:1 G4:1 A4:1 B4:1 C5:1', 'G'],
           ['D5:4 D5:4', 'G'], ['D5:4 D5:4', 'G'], ['C#5:2 B4:2 A4:2 G4:2', 'A7'], ['F#4:2 A4:2 D5:2 F#5:2', 'D'],
           ['E5:2 D#5:2 E5:2 F#5:2', 'A7'], ['F5:4 A4:2 A4:1 D5:1', 'Dm'], ['D5:1 C#5:1 C5:1 B4:1 B4:1 A4:1 A4:1 G4:1', 'D7'],
           ['F#4:2 A4:2 D5:2 F#5:2', 'D'], ['E5:2 D#5:2 E5:2 F#5:2', 'A7'], ['F5:4 r:4', 'G7']],
      T2: [['D4:4 D4:4', 'Bb'], ['D4:4 D4:4', 'Bb'], ['D4:2 C4:1 D4:1 Eb4:2 F4:1 E4:1', 'F7'], ['D4:3 C4:1 Bb3:1 C4:1 D4:1 Eb4:1', 'Bb'],
           ['F4:4 F4:4', 'F'], ['F4:4 G4:4', 'C7'], ['F4:2 Eb4:1 D4:1 C4:2 D4:1 E4:1', 'F7'], ['D4:4 r:4', 'Bb'],
           ['D5:4 D5:4', 'Bb'], ['D5:4 D5:4', 'Bb'], ['D5:2 C5:1 D5:1 Eb5:2 F5:1 E5:1', 'F7'], ['D5:3 C5:1 Bb4:1 C5:1 D5:1 Eb5:1', 'Bb'],
           ['F5:4 F5:4', 'F'], ['F5:4 G5:4', 'C7'], ['D5:2 C5:1 Bb4:1 A4:2 Bb4:1 A4:1', 'D7'], ['G4:4 r:4', 'G'],
           ['D4:4 D4:4', 'G'], ['D4:4 D4:4', 'G'], ['D4:2 F#4:2 A4:2 C5:2', 'D7'], ['B4:2 E5:2 D5:4', 'G'],
           ['D4:4 D4:4', 'G'], ['D4:2 G4:2 B4:2 D5:2', 'G'], ['F#5:2 E5:2 C5:2 A4:2', 'D7'], ['G4:4 r:4', 'G']],
    } },
    cavalry: { form: ['A', 'A1'], lead: { A: 'brass', A1: 'pulse' }, parts: {
      A1: [['C#6:2 A5:2 C#6:1 C#6:1 C#6:2 E6:2 A5:1 B5:1', 'A'], ['C#6:2 E6:2 C#6:1 C#6:1 C#6:2 B5:2 C#6:2', 'A'],
           ['F#6:2 D6:2 A5:2 E6:2 C#6:2 A5:2', 'D,A'], ['D6:2 B5:2 E5:1 E5:1 G#5:2 B5:2 D6:2', 'E7'],
           ['C#6:2 A5:2 E5:1 E5:1 A5:2 C#6:2 E6:2', 'A'], ['D6:2 C#6:2 B5:2 A5:2 G#5:2 F#5:2', 'Bm,E7'],
           ['B5:2 G#5:2 E5:2 G#5:2 r:2 A5:1 B5:1', 'E7'], ['C#6:2 A5:2 C#6:1 C#6:1 C#6:2 E6:2 A5:1 B5:1', 'A'],
           ['C#6:2 E6:2 C#6:1 C#6:1 C#6:2 B5:2 C#6:2', 'A'], ['F#6:2 D6:2 A5:2 E6:2 C#6:2 A5:2', 'D,A'],
           ['D6:2 B5:2 E5:1 E5:1 G#5:2 B5:2 D6:2', 'E7'], ['C#6:2 A5:2 E5:1 E5:1 A5:2 C#6:2 E6:2', 'A'],
           ['B5:2 C#6:2 B5:2 F#5:2 A5:2 G#5:2', 'Bm,E7'], ['A5:6 r:4 A5:1 B5:1', 'A']],
    } },
  };
  for (const [id, M] of Object.entries(MORE)) {
    const T = TRACKS.find(t => t.id === id); if (!T) continue;
    const P = { A: T.bars, ...M.parts };
    for (const k of Object.keys(P)) if (typeof P[k] === 'string') P[k] = P[P[k]].slice();
    if (id === 'radetzky') { P.A2[P.A2.length - 1] = ['D5:4 D6:4 D6:4 r:4', 'D']; P.U2[P.U2.length - 1] = ['C#5:8 r:8', 'A']; }
    T.parts = P; T.form = M.form;
    T.bars = M.form.flatMap(k => P[k].map(([m, c]) => [m, c, M.lead[k]]));
  }

  // ---- 반주 틀 ----
  const STYLE = {
    march4:  { acc: [[0, 'b', 3], [4, 'c', 2], [8, 'b5', 3], [12, 'c', 2]],
               drum: [[0, 'k'], [4, 's'], [8, 'k'], [12, 's'], [14, 'w'], [15, 'w']], bass: 'bass', chord: 'piano' },
    polka:   { acc: [[0, 'b', 2], [2, 'c', 1], [4, 'b5', 2], [6, 'c', 1]], drum: [[0, 'k'], [2, 'h'], [4, 's'], [6, 'h']], bass: 'bass', chord: 'accordion' },
    march:   { acc: [[0, 'b', 2], [2, 'c', 1], [4, 'b5', 2], [6, 'c', 1]], drum: [[0, 'k'], [2, 'w'], [4, 'k'], [6, 'w']], bass: 'bass', chord: 'piano' },
    waltz:   { acc: [[0, 'b', 4], [4, 'c', 2], [8, 'c', 2]], drum: [[0, 'k']], bass: 'bass', chord: 'musicbox' },
    sneak:   { acc: [[0, 'b', 1], [4, 'b5', 1], [8, 'b', 1], [12, 'b5', 1], [2, 'c', 1], [10, 'c', 1]], drum: [[0, 'w'], [8, 'w']], bass: 'bass', chord: 'pizz' },
    chase:   { acc: [[0, 'b', 2], [2, 'c', 1], [4, 'b5', 2], [6, 'c', 1], [8, 'b', 2], [10, 'c', 1], [12, 'b5', 2], [14, 'c', 1]],
               drum: [[0, 'k'], [8, 'k'], [4, 's'], [12, 's'], [2, 'h'], [6, 'h'], [10, 'h'], [14, 'h']], bass: 'bass', chord: 'marimba' },
    gallop68: { acc: [[0, 'b', 3], [6, 'b5', 3], [2, 'c', 1], [4, 'c', 1], [8, 'c', 1], [10, 'c', 1]], drum: [[0, 'k'], [6, 'k'], [3, 'h'], [9, 'h']], bass: 'bass', chord: 'marimba' },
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

  function compile(T) {
    const st = STYLE[T.style], R = T.res || 1, per = T.beats * 4 * R, ev = [];
    T.bars.forEach(([mel, ch, li], bi) => {
      const b0 = bi * per; let pos = 0;
      for (const tok of mel.trim().split(/\s+/)) {
        const [n, l] = tok.split(':'); const len = +l;
        if (n !== 'r') ev.push([b0 + pos, len, li || 'lead', midi(n), 0.9, 'm']);
        pos += len;
      }
      if (pos !== per) console.warn('마디 길이 확인', T.id, bi + 1, pos, per);
      const parts = ch.split(','), plen = per / parts.length;
      const at = p => chordNotes(parts[Math.min(parts.length - 1, Math.floor(p / plen))]);
      for (const [p0, kind, len0] of st.acc) {
        const p = p0 * R, len = len0 * R;
        if (p >= per) continue;
        const c = at(p), root = 48 + c.root;
        if (kind === 'b' || kind === 'bl') ev.push([b0 + p, len, st.bass, root - 12 + (kind === 'bl' ? 0 : 0), 0.9, 'b']);
        else if (kind === 'b5' || kind === 'b5l') ev.push([b0 + p, len, st.bass, root - 12 + 7 - (kind === 'b5l' ? 12 : 0), 0.8, 'b']);
        else if (kind === 'b8') ev.push([b0 + p, len, st.bass, root, 0.7, 'b']);
        else if (kind === 'bo') ev.push([b0 + p, len, st.bass, root, 0.7, 'b']);
        else if (kind[0] === 'w') { const W = [0, c.iv[1], 7, 9][+kind[1]]; ev.push([b0 + p, len, st.bass, root - 12 + W, 0.85, 'b']); }
        else if (kind === 'c') c.iv.slice(0, 3).forEach(iv => ev.push([b0 + p, len, st.chord, root + 12 + iv, 0.45, 'c']));
        else if (kind[0] === 'a') { const k = +kind[1], tones = [...c.iv.slice(0, 3), 12]; ev.push([b0 + p, len, st.chord, root + 12 + tones[k % tones.length], 0.5, 'c']); }
      }
      for (const [p, d] of st.drum) if (p * R < per) ev.push([b0 + p * R, R, d, 0, 0.8, 'd']);
    });
    ev.sort((a, b) => a[0] - b[0]);
    return { ev, steps: T.bars.length * per, stepSec: 60 / T.bpm / 4 / R };
  }

  // ---- 악기 ----
  let ctx = null, out = null, vol = 0.5;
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
    marimba(t, f, d, v) { const g = ctx.createGain(); g.connect(out); const e = env(g, t, 0.003, 0.2 * v, 0, 0.45);
      osc('sine', f, t, e, g); const g2 = ctx.createGain(); g2.gain.value = 0.2; g2.connect(g); osc('sine', f * 3.99, t, t + 0.12, g2); },
    pulse(t, f, d, v) { const g = ctx.createGain(); g.connect(lp(2400, out)); const e = env(g, t, 0.005, 0.07 * v, d * 0.75, 0.06); osc('square', f, t, e, g); },
    pizz(t, f, d, v) { const g = ctx.createGain(); const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(2400, t); fl.frequency.exponentialRampToValueAtTime(500, t + 0.25);
      fl.connect(out); g.connect(fl); const e = env(g, t, 0.003, 0.2 * v, 0, 0.26); osc('triangle', f, t, e, g); const g2 = ctx.createGain(); g2.gain.value = 0.35; g2.connect(g); osc('sawtooth', f, t, e, g2); },
    bass(t, f, d, v) { const g = ctx.createGain(); g.connect(lp(900, out)); const e = env(g, t, 0.006, 0.3 * v, d * 0.5, 0.12);
      osc('triangle', f, t, e, g); osc('sine', f, t, e, g); },
    k(t, v) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
      o.connect(g); g.connect(out); const e = env(g, t, 0.002, 0.35 * v, 0, 0.16); o.start(t); o.stop(e); },
    s(t, v) { hit(t, 0.12, 'bandpass', 1800, 0.18 * v); },
    h(t, v) { hit(t, 0.04, 'highpass', 7000, 0.07 * v); },
    w(t, v) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 1100; o.connect(g); g.connect(out);
      const e = env(g, t, 0.001, 0.09 * v, 0, 0.05); o.start(t); o.stop(e); },
  };

  // ---- 재생 ----
  let cur = null, timer = null, changeAt = 0, lastId = null, gen = 0;
  const COMPILED = {};
  function play(id) {
    stop(true); const c = audio(); if (!c) return;
    const T = TRACKS.find(x => x.id === id); if (!T) return;
    const C = COMPILED[id] || (COMPILED[id] = compile(T));
    cur = { T, C, i: 0, t0: c.currentTime + 0.12, loop: 0 };
    out.gain.cancelScheduledValues(c.currentTime); out.gain.setValueAtTime(vol * 0.5, c.currentTime);
    lastId = id; timer = setInterval(tick, 40); tick();
  }
  function tick() {
    if (!cur || !ctx) return;
    const { T, C } = cur, ahead = ctx.currentTime + 0.25;
    for (;;) {
      if (cur.i >= C.ev.length) { cur.i = 0; cur.t0 += C.steps * C.stepSec; cur.loop++; }
      const e = C.ev[cur.i], sw = T.swing && e[0] % 4 === 2 ? T.swing : 0, t = cur.t0 + (e[0] + sw) * C.stepSec;
      if (t > ahead) break;
      cur.i++;
      if (t < ctx.currentTime - 0.05) continue;
      const [, len, inst, m, v, part] = e;
      try {
        if (part === 'd') INST[inst](t, v);
        else {
          const name = inst === 'lead' ? (cur.loop % 2 ? T.lead2 : T.lead) : inst;
          INST[name](t, hz(m), len * C.stepSec, v);
        }
      } catch (err) {}
    }
    if (changeAt && ctx.currentTime > changeAt) { changeAt = 0; wantNext = true; }
  }
  function stop(quick) {
    if (!quick) { gen++; changeAt = 0; }
    if (timer) { clearInterval(timer); timer = null; }
    if (ctx && out && cur && !quick) { out.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3); }
    cur = null;
  }
  let curSet = null;
  const inSet = () => TRACKS.filter(t => !curSet || t.set === curSet).map(t => t.id);
  function next() {
    let ids = inSet().filter(id => id !== lastId); if (!ids.length) ids = inSet();
    const id = ids[Math.floor(Math.random() * ids.length)];
    const c = audio(); if (!c) return;
    out.gain.setTargetAtTime(0.0001, c.currentTime, 0.4); fadeUntil = performance.now() + 1700;
    const g0 = gen; setTimeout(() => { if (g0 !== gen) return; play(id); if (rotateSec) changeAt = ctx.currentTime + rotateSec; }, 1500);
  }
  let rotateSec = 0, fadeUntil = 0, wantNext = false;
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return; try { if (document.visibilityState === 'hidden') ctx.suspend(); else ctx.resume(); } catch (e) {}
  });
  return {
    TRACKS,
    play, stop, next,
    breakpoint() { if (wantNext && cur) { wantNext = false; next(); } },
    shuffle(sec, set) { gen++; curSet = set || null; rotateSec = sec || 200; lastId = null; const ids = inSet(); play(ids[Math.floor(Math.random() * ids.length)]); changeAt = ctx ? ctx.currentTime + rotateSec : 0; },
    switchSet(set, sec) { if (curSet === set) return; curSet = set; rotateSec = sec || rotateSec || 200; lastId = null; if (!cur) return; next(); },
    setVol(v) { vol = v; if (out && cur) { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.value = vol * 0.5; } },
    duck(hold = 0.85, depth = 0.18) {
      if (!ctx || !out || !cur || vol <= 0 || performance.now() < fadeUntil) return;
      const t = ctx.currentTime, base = vol * 0.5, g = out.gain;
      if (g.value < base * depth * 0.9) return; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.setTargetAtTime(base * depth, t, 0.025); g.setTargetAtTime(base, t + hold, 0.3);
    },
    current() { return cur && cur.T.id; },
  };
})();

