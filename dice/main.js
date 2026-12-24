// 햇님 마을 땅따먹기 화면 · © 2026 햇살이 아빠 · CC BY-NC-ND 4.0
(() => {
  const CELL = 120;
  const SEAT = ['#e53935', '#1e73e8', '#1b9e4b', '#f5b100'], SEAT_NUM = ['#d32f2f', '#1763cf', '#15803d', '#d97a00'];
  const SPEED = { normal: 1.15, fast: 0.45 }, SPEED_NAME = { normal: '보통', fast: '빠르게' };
  const FLOW = { tap: '눌러서', auto: '저절로', skip: '건너뛰기' };
  const SOUND = { off: ['끄기', 0], low: ['작게', 0.35], mid: ['보통', 0.7], high: ['크게', 1] };
  const MUSIC = { off: ['끄기', 0], low: ['작게', 0.25], mid: ['보통', 0.45], high: ['크게', 0.7] };
  const PAPER = [255, 252, 241];
  const FS_ICON = '<svg class="ic2" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const FS_OFF_ICON = '<svg class="ic2" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const VIEW = { visibleCols: 4.5, visibleRows: 2.2, focusX: 0.5, focusY: 0.42 };
  const $ = s => document.querySelector(s);
  const app = $('#app'), uiEl = $('#ui'), stage = $('#stage'), world = $('#world'), cardEl = $('#card'), dockEl = $('#dock'), ov = $('#overlay'), peek = $('#peek');
  const cpop = document.createElement('div'); cpop.id = 'cpop'; cpop.hidden = true; uiEl.appendChild(cpop);
  const cpopBack = document.createElement('div'); cpopBack.id = 'cpopBack'; uiEl.appendChild(cpopBack);
  const cpopPress = outside => { if (dockEl.hidden) return; const bs = dockEl.querySelectorAll('.db'); const b = bs.length === 1 ? bs[0] : outside ? dockEl.querySelector('.db.no') : null; if (b) b.click(); };
  cpop.addEventListener('click', e => { e.stopPropagation(); cpopPress(false); });
  cpopBack.addEventListener('click', e => { e.stopPropagation(); if (performance.now() < suppressTap || performance.now() - (UI.cpopAt || 0) < 600) return; cpopPress(true); });
  const fitCpop = () => {
    if (cpop.hidden) return; cpop.style.zoom = '';
    const room = () => (uiEl.clientHeight - 16) / cpop.offsetHeight;
    for (let l; room() < .85 && (l = cpop.querySelector('.say'));) { const box = l.parentElement; l.remove(); if (!box.querySelector('.say')) box.remove(); }
    if (room() < 1) cpop.style.zoom = Math.max(.7, room()).toFixed(3);
  };
  const showCpop = () => { cpop.hidden = false; fitSoon(cpop); fitCpop(); setTimeout(fitCpop, 260); UI.cpopAt = performance.now(); cpop.style.animation = 'none'; void cpop.offsetWidth; cpop.style.animation = ''; };
  const CARD_ICON = k => CARD_IMG[k] ? `<img class="e" src="${CARD_IMG[k]}" alt="" draggable="false">` : '🎁';
  const CARD_KIND = { gain20: 'good', gift5: 'good', treat5: 'bad', repair: 'bad', spot: 'move', toStart: 'move', fwdR: 'move', backR: 'move', anywhere: 'move', toPicnic: 'move', toPg: 'move', toTrap: 'move',
    again: 'keep', immune: 'keep', half: 'keep', escape: 'keep', extra: 'keep', dminus: 'keep', dplus: 'keep', skip: 'keep', rain: 'house', snow: 'house', mochi: 'house', freeUp: 'house', halfUp: 'house', brick: 'house', give: 'house', swap: 'house', wind: 'house', pgInvite: 'house', share: 'share' };
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  class Abort extends Error {}
  const BODY = UI_IMG.body;
  const TRAIN = { src: UI_IMG.train, w: 340, h: 214, win: [0.726, 0.282, 0.913, 0.507], chim: [0.311, 0] };
  const PUFF = UI_IMG.puff;
  const RIDE_FACE = { rabbit: [0.5, 0.5], squirrel: [0.62, 0.4] };
  const BD = (k, cls) => BODY[k] ? `<img class="bd${cls ? ' ' + cls : ''}" src="${BODY[k]}" alt="" draggable="false">` : '';
  const UI = { sd: false, g: null, actor: 0, lines: [], talk: [], bench: null, recent: {}, storyAt: {}, speed: 'normal', flow: 'tap', shown: 0, revealMs: 0, k: 1, picking: null, cam: [60, 60], manual: false, fit: false, zoom: 1, char: null, mode: 'landscape', rot: 0 };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  UI.sd = true;
  { const s = store.get('ttm-speed'), w = store.get('ttm-flow');
    UI.speed = SPEED[s] ? s : 'normal'; UI.flow = FLOW[w] ? w : s === 'easy' || s === 'fast' ? 'auto' : 'tap';
    if (!FLOW[w] && UI.flow === 'auto') { store.set('ttm-flow', 'auto'); store.set('ttm-speed', UI.speed); } }
  UI.sound = SOUND[store.get('ttm-sound')] ? store.get('ttm-sound') : 'mid';
  SFX.setVol(SOUND[UI.sound][1]);
  UI.music = MUSIC[store.get('ttm-music')] ? store.get('ttm-music') : 'mid';
  BGM.setVol(MUSIC[UI.music][1]);
  const muted = () => MUSIC[UI.music][1] <= 0 && SOUND[UI.sound][1] <= 0;
  function muteLabel() { const b = $('#btnMute'); if (b) { b.textContent = muted() ? '🔇' : '🎵'; b.setAttribute('aria-label', muted() ? '소리 켜기' : '소리 끄기'); } }
  function toggleMute() {
    if (muted()) {
      let p = {}; try { p = JSON.parse(store.get('ttm-unmute') || '{}'); } catch (e) {}
      UI.music = MUSIC[p.music] && MUSIC[p.music][1] > 0 ? p.music : 'mid';
      UI.sound = SOUND[p.sound] && SOUND[p.sound][1] > 0 ? p.sound : 'mid';
    } else {
      store.set('ttm-unmute', JSON.stringify({ music: UI.music, sound: UI.sound }));
      UI.music = 'off'; UI.sound = 'off';
    }
    store.set('ttm-music', UI.music); store.set('ttm-sound', UI.sound);
    BGM.setVol(MUSIC[UI.music][1]); SFX.setVol(SOUND[UI.sound][1]);
    if (UI.g && MUSIC[UI.music][1] > 0) { SFX.unlock(); if (!BGM.current()) startMusic(); } else BGM.stop();
    if (!muted()) SFX.play('tap');
    muteLabel();
  }
  function startMusic(fresh) { if (fresh || !UI.trackId) UI.trackId = BGM.pickNew(); if (MUSIC[UI.music][1] > 0) BGM.playLoop(UI.trackId); else BGM.stop(); }
  document.addEventListener('pointerdown', () => SFX.unlock(), true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b && !b.disabled) SFX.play('tap'); }, true);
  { let pressed = null; const off = () => { if (pressed) { pressed.classList.remove('pressing'); pressed = null; } };
    document.addEventListener('pointerdown', e => { off(); const b = e.target.closest && e.target.closest('button'); if (b && !b.disabled) { b.classList.add('pressing'); pressed = b; } }, true);
    ['pointerup', 'pointercancel', 'blur'].forEach(t => window.addEventListener(t, off, true));
    document.addEventListener('pointermove', e => { if (!pressed) return; const r = pressed.getBoundingClientRect(); if (e.clientX < r.left - 12 || e.clientX > r.right + 12 || e.clientY < r.top - 12 || e.clientY > r.bottom + 12) off(); }, true); }
  UI.char = CHARS[store.get('ttm-char')] ? store.get('ttm-char') : null;
  UI.play = store.get('ttm-play') === 'multi' ? 'multi' : 'solo';
  UI.mp = { h: Math.min(4, Math.max(2, +store.get('ttm-mp-h') || 2)), r: 0, chars: [] }; UI.mp.r = Math.min(4 - UI.mp.h, Math.max(0, store.get('ttm-mp-r') == null ? 4 - UI.mp.h : +store.get('ttm-mp-r')));
  { const z = parseFloat(store.get('ttm-zt')); UI.zt = isFinite(z) ? z : null; }
  CONFIG.win.roundLimit = 40; CONFIG.eco.houses = 3; ['ttm-limit', 'ttm-house', 'ttm-sd'].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });

  const alive = g => { if (g !== UI.g) throw new Abort(); };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const friendGo = g => !!(g && !g.over && g.P && g.P[g.cur] && !g.P[g.cur].human);
  const quick = () => UI.speed === 'fast' && friendGo(UI.g);
  const skipOn = g => UI.flow === 'skip' && friendGo(g);
  const spd = () => SPEED[UI.speed] * (quick() ? 0.5 : 1);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const SUBV = () => { const E = CONFIG.eco; return { start: ['', '+' + E.salary], trap: ['2번 쉬기', null], train: ['다음 차례', String(E.trainFee)], picnic: ['사용료 쑥', null], chance: ['카드 뽑기', null], sports: ['이기면', '+' + E.rpsWin], tree: ['흔들기!', null] }; };
  function subInfo(c) { const v = c.t === 'coin' ? (c.mini === 'tree' ? SUBV().tree : c.amt ? ['', (c.amt < 0 ? '−' : '+') + Math.abs(c.amt)] : null) : SUBV()[c.t]; if (!v) return `<span class="sub">${esc(c.sub || '')}</span>`; return (v[0] ? `<span class="gw">${v[0]}</span>` : '') + (v[1] ? `<span class="price">🌰 ${v[1]}</span>` : ''); }
  function bandColor(h) { const a = [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)), p = [255, 252, 241]; return '#' + a.map((v, k) => Math.round(v + (p[k] - v) * 0.3).toString(16).padStart(2, '0')).join(''); }
  function tint(hex, a = 0.24) {
    const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    return 'rgb(' + c.map((v, i) => Math.round(v * a + PAPER[i] * (1 - a))).join(',') + ')';
  }

  // ---- 이모지 → 그림 ----
  const EMO_RE = new RegExp('(' + Object.keys(ICONS).sort((a, b) => b.length - a.length)
    .map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\uFE0F?', 'g');
  function twemojify(root) {
    if (!root) return;
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), todo = [];
    let n;
    while ((n = tw.nextNode())) { EMO_RE.lastIndex = 0; if (EMO_RE.test(n.nodeValue)) todo.push(n); }
    for (const t of todo) {
      const s = t.nodeValue, frag = document.createDocumentFragment(); let last = 0;
      EMO_RE.lastIndex = 0;
      s.replace(EMO_RE, (m, k, off) => {
        if (off > last) frag.appendChild(document.createTextNode(s.slice(last, off)));
        const img = document.createElement('img'); img.className = 'e'; img.alt = k; img.src = ICONS[k]; img.draggable = false;
        frag.appendChild(img); last = off + m.length; return m;
      });
      if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
      if (t.parentNode) t.parentNode.replaceChild(frag, t);
    }
  }
  new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === 'characterData') twemojify(m.target.parentNode);
      else m.addedNodes.forEach(nd => { if (nd.nodeType === 1) twemojify(nd); else if (nd.nodeType === 3) twemojify(nd.parentNode); });
    }
  }).observe(app, { childList: true, subtree: true, characterData: true });
  twemojify(app);

  const SA = SIDES[1], SB = SIDES[0];
  const BW = (SB + 1) * CELL, BH = (SA + 1) * CELL;
  function cellXY(i) {
    const w = SB, h = SA;
    return i <= w ? [w - i, h] : i <= w + h ? [0, h - (i - w)] : i <= 2 * w + h ? [i - (w + h), 0] : [w, i - (2 * w + h)];
  }

  function center(i) { const [x, y] = cellXY(i); return [x * CELL + CELL / 2, y * CELL + CELL / 2]; }

  // ---- 화면 방향 ----
  const TOUCH = (() => { try { return matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } })();
  document.body.classList.toggle('fine', !TOUCH);
  function applyOrientation() {
    const vw = window.innerWidth, vh = window.innerHeight;
    if (vw >= vh || !TOUCH) {
      UI.rot = 0; app.classList.remove('rot'); app.style.width = ''; app.style.height = ''; app.style.transform = ''; app.style.removeProperty('--vw'); app.style.removeProperty('--vh');
    } else {
      UI.rot = 90;
      app.classList.add('rot'); app.style.width = vh + 'px'; app.style.height = vw + 'px'; app.style.setProperty('--vw', vh / 100 + 'px'); app.style.setProperty('--vh', vw / 100 + 'px');
      app.style.transform = `translateX(${vw}px) rotate(90deg)`;
    }
    applyScale();
    fitHud();
    applyCam(true);
  }
  const TL = { hist: [], seen: new WeakSet(), g: null, cur: -1, off: 0, list: [] };
  const logEv = (g, t) => { if (g === UI.g) (UI.evLog || (UI.evLog = [])).push({ ev: t, at: performance.now() }); };
  const tlog = document.createElement('div'); tlog.id = 'tlog'; uiEl.appendChild(tlog);
  function tlHov(on) {
    if (tlog.classList.contains('hov') === on) return;
    tlog.classList.toggle('hov', on);
    if (on) { tlog.style.minWidth = tlog.style.maxWidth; tlDraw(); }
    else { tlog.style.minWidth = ''; tlog.style.minHeight = ''; TL.hmax = 0; TL.off = 0; tlDraw(); }
  }
  function tlMove(off) {
    off = Math.max(0, Math.min(TL.list.length - (TL.shown || 1), off)); if (off === TL.off) return;
    TL.off = off; tlDraw();
  }
  let tdrag = null;
  tlog.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') tlHov(true); });
  tlog.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !tdrag) tlHov(false); });
  tlog.addEventListener('pointerdown', e => {
    e.stopPropagation(); e.preventDefault(); tlHov(true);
    tdrag = { x: e.clientX, y: e.clientY, off: TL.off, id: e.pointerId, mouse: e.pointerType === 'mouse' };
    try { tlog.setPointerCapture(e.pointerId); } catch (err) {}
  });
  tlog.addEventListener('pointermove', e => {
    if (!tdrag || e.pointerId !== tdrag.id) return;
    const ly = toLocal(e.clientX - tdrag.x, e.clientY - tdrag.y)[1], row = (TL.rowH || 40) * (UI.k || 1) * (TL.z || 1);
    tlMove(tdrag.off + Math.round(ly / row));
  });
  const tlUp = e => { if (!tdrag || e.pointerId !== tdrag.id) return; const m = tdrag.mouse; tdrag = null;
    if (m && !tlog.matches(':hover')) tlHov(false); };
  tlog.addEventListener('pointerup', tlUp); tlog.addEventListener('pointercancel', tlUp);
  tlog.addEventListener('click', e => e.stopPropagation());
  let tlWheel = 0;
  tlog.addEventListener('wheel', e => { e.stopPropagation(); e.preventDefault(); if (!tlog.classList.contains('hov')) return;
    tlWheel += e.deltaY; if (Math.abs(tlWheel) < 40) return; tlMove(TL.off + (tlWheel < 0 ? 1 : -1)); tlWheel = 0; }, { passive: false });
  function tlDraw() {
    const list = TL.list, short = document.body.classList.contains('short'), hov = tlog.classList.contains('hov');
    if (!list.length) { tlog.innerHTML = ''; return; }
    TL.off = Math.max(0, Math.min(list.length - 1, TL.off));
    const end = list.length - TL.off, N = 6, start = Math.max(0, end - N);
    const row = h => h.ev ? `<div class="ev${h.shown ? '' : ' new'}">${esc(h.ev)}</div>` : `<div class="say tl${h.b ? ' bb' : ''}${h.shown ? '' : ' new'}"><span class="cf" style="--s:${h.s || '#c9bf9f'}">${h.f}</span><span class="sq">${esc(h.t)}</span></div>`;
    tlog.innerHTML = `<div class="more"></div><div class="tls">` + list.slice(start, end).map(row).join('') + `</div>`;
    list.slice(start, end).forEach(h => { h.shown = true; });
    tlFit();
    const sc = tlog.querySelector('.tls'), mo = tlog.querySelector('.more'); let first = start;
    const lines = () => [...sc.children].reduce((n, r) => { const q = r.querySelector('.sq'); return n + (!q ? 0.5 : q.offsetHeight > (parseFloat(getComputedStyle(q).lineHeight) || 20) * 1.6 ? 2 : 1); }, 0);
    mo.hidden = !hov && !start; mo.textContent = '▴';
    const cap = (TL.room || 9999) - (hov ? 28 : 0), used = () => sc.offsetHeight + (mo.hidden && start === first ? 0 : (mo.hidden = false, mo.offsetHeight + 7)), most = short && (UI.k || 1) < 1.4 ? 3 : 5;
    while (sc.children.length > 1 && (lines() > most || used() > cap || localBox(sc.getBoundingClientRect()).b > app.clientHeight - 3)) { sc.removeChild(sc.firstChild); first++; }
    { const s1 = sc.querySelector('.say') || sc.lastChild; if (s1) TL.rowH = s1.offsetHeight + 6; }
    if (!TL.off) TL.shown = sc.children.length;
    const up = first, dn = TL.off;
    mo.textContent = [up ? `▴ ${up}줄` : '', dn ? `▾ ${dn}줄` : ''].filter(Boolean).join('  ·  ') || (hov ? '처음부터 끝까지 다 보여요' : '');
    mo.hidden = !hov && !up; mo.classList.toggle('dim', !up && !dn);
    if (hov) { const h = tlog.scrollHeight; TL.hmax = Math.max(TL.hmax || 0, sc.offsetHeight); sc.style.minHeight = TL.hmax + 'px'; void h; }
  }
  function tlRoom() {
    const k = UI.k || 1, A = app.getBoundingClientRect(), W = app.clientWidth, H = app.clientHeight, short = document.body.classList.contains('short');
    const top = Math.max(localBox($('#hud').getBoundingClientRect()).b + 22 * k, H * (short ? 0.56 : 0.58)), room = Math.max(60, H - top - 8 * k) / k;
    const z = clamp(Math.min(1.5 / k, k < 1.4 ? 1 : room / 230), 15 / (17 * k), 1), was = TL.room || 0, wz = TL.z || 0;
    TL.z = z; TL.room = room / z; tlog.style.setProperty('--tz', z.toFixed(3)); void A;
    TL.top = top / k / z; tlog.style.top = TL.top + 'px'; tlog.style.maxWidth = W * (short ? 0.36 : 0.3) / k / z + 'px';
    return Math.abs(TL.room - was) > 1 || Math.abs(z - wz) > 0.004;
  }
  function tlTick(force) {
    if (tlRoom()) force = true;
    const g = UI.g, now = performance.now();
    if (TL.g !== g) { TL.g = g; TL.cur = -1; force = true;
      TL.hist = g && UI.openLog ? UI.openLog.map(e => { const p = g.P.findIndex(x => x.key === e.k); return { f: CHARS[e.k].face, s: p < 0 ? '' : SEAT[p], t: e.t, b: p < 0 ? 1 : 0, shown: true }; }) : []; if (g) UI.openLog = null; }
    const got = [];
    if (g) {
      for (const e of UI.talk || []) if (!TL.seen.has(e) && e.at <= now && g.P[e.p]) { TL.seen.add(e); got.push({ f: g.P[e.p].c.face, s: SEAT[e.p], t: e.t, at: e.at }); }
      for (const e of UI.specLog || []) if (!TL.seen.has(e) && e.at <= now) { TL.seen.add(e); got.push({ f: e.face, s: '', t: e.t, at: e.at, b: 1 }); }
      for (const e of UI.evLog || []) if (!TL.seen.has(e)) { TL.seen.add(e); got.push({ ev: e.ev, at: e.at }); }
      UI.evLog = [];
    }
    got.sort((x, y) => x.at - y.at); TL.hist.push(...got); const add = got.length > 0;
    if (g && g.cur !== TL.cur) { TL.cur = g.cur; const at = []; TL.hist.forEach((h, k) => { if (h.turn) at.push(k); }); if (at.length >= 5) TL.hist.splice(0, at[at.length - 4]); TL.hist.push({ turn: 1 }); tlHov(false); force = true; }
    const quiet = (!cardEl.hidden && !!cardEl.querySelector('.q, .list, .rule')) || (!cpop.hidden && !cpop.classList.contains('mini')) || !!UI.picking || !ov.hidden || !!dockEl.querySelector('.hand');
    if (quiet) tlHov(false);
    const list = TL.hist.filter(h => !h.turn), show = g && list.length > 0 && !quiet;
    const wasHidden = tlog.hidden; tlog.hidden = !show;
    const grew = got.length; TL.list = list;
    if (show && (add || force || wasHidden)) { if (TL.off && grew > 0) TL.off += grew; tlDraw(); }
    if (show) { const R = tlog.getBoundingClientRect();
      const under = [...document.querySelectorAll('#tokens > *')].some(e => { const r = e.getBoundingClientRect(); return r.right > R.left && r.left < R.right && r.bottom > R.top && r.top < R.bottom; });
      tlog.classList.toggle('under', under); }
    const k = UI.k || 1, z = k * (UI.kc || 1), A = app.getBoundingClientRect();
    const dh = dockEl.hidden ? 0 : A.bottom - dockEl.getBoundingClientRect().top;
    const cv = !cardEl.hidden && cardEl.offsetHeight, ch = cv ? cardEl.getBoundingClientRect().height + 10 : 0;
    const side = cv && cardEl.getBoundingClientRect().height + dh + 20 > A.height;
    cardEl.style.bottom = (side ? 12 : dh + 12) / z + 'px'; cardEl.style.setProperty('--cr', (side ? dockEl.getBoundingClientRect().width + 26 : 14 * z) / z + 'px');
    void ch;
  }
  setInterval(() => tlTick(false), 300);
  function tlFit() {
    tlog.querySelectorAll('.sq').forEach(q => {
      q.style.width = ''; q.classList.add('meas'); const h = q.offsetHeight, lh = parseFloat(getComputedStyle(q).lineHeight) || 24;
      if (h < lh * 1.6 || h > lh * 2.4) { q.classList.remove('meas'); return; }
      let lo = 40, hi = q.offsetWidth;
      while (hi - lo > 2) { const mid = (lo + hi) / 2; q.style.width = mid + 'px'; if (q.offsetHeight > h + 2) lo = mid; else hi = mid; }
      q.style.width = Math.ceil(hi) + 2 + 'px'; q.classList.remove('meas');
    });
  }
  app.addEventListener('pointerdown', e => { if (!tlog.contains(e.target)) tlHov(false); }, true);
  const canZoom = 'zoom' in document.body.style;
  function applyScale() {
    const W = app.clientWidth, H = app.clientHeight;
    const k = canZoom ? Math.max(1, Math.min(2, W / 640, H / 360)) : 1;
    UI.k = k; app.style.setProperty('--uk', k); uiEl.style.zoom = k; uiEl.style.width = W / k + 'px'; uiEl.style.height = H / k + 'px';
    UI.kc = 1; document.body.style.setProperty('--kc', UI.kc); document.body.style.setProperty('--kz', Math.min(1, 1.35 / k)); document.body.style.setProperty('--k1', Math.min(1, 1.6 / k));
    document.body.classList.toggle('short', H / k < 420);
  }
  function lockOrientation() {
    try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {}); } catch (e) {}
  }
  function keepAwake() { try { navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => {}); } catch (e) {} }
  function goFullscreen() {
    const d = document.documentElement;
    try {
      if (d.requestFullscreen && !document.fullscreenElement) d.requestFullscreen().then(lockOrientation).catch(() => {});
      else lockOrientation();
    } catch (e) {}
    keepAwake();
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && UI.g) keepAwake(); });
  window.addEventListener('resize', applyOrientation);

  // ---- 보드 ----
  function buildBoard() {
    world.innerHTML = '';
    world.style.width = BW + 'px'; world.style.height = BH + 'px';
    const c = document.createElement('div');
    c.className = 'center';
    c.style.left = c.style.top = CELL + 'px'; c.style.width = BW - 2 * CELL + 'px'; c.style.height = BH - 2 * CELL + 'px';
    c.innerHTML = `<img class="sun" src="${HN_IMG.sun}" alt="" style="width:160px">` +
      '<div class="logo">햇님 마을<span>땅따먹기</span></div><div class="round" id="roundTxt"></div>';
    world.appendChild(c);
    B.forEach((_, i) => {
      const [x, y] = cellXY(i), el = cellEl(i);
      el.style.left = x * CELL + 3 + 'px'; el.style.top = y * CELL + 3 + 'px';
      el.addEventListener('click', e => { e.stopPropagation(); if (performance.now() < suppressTap) return; onCellTap(i); });
      world.appendChild(el);
    });
    decorate();
    const t = document.createElement('div'); t.id = 'tokens'; world.appendChild(t);
  }
  function cellEl(i) {
    const cell = B[i], el = document.createElement('div');
    el.className = 'cell t-' + cell.t + (CORNER.includes(i) ? ' corner' : '');
    if (cell.t === 'land') { el.style.setProperty('--g', bandColor(CONFIG.groups[cell.g].color)); el.style.setProperty('--gf', CONFIG.groups[cell.g].color); }
    el.dataset.i = i;
    el.innerHTML = `<div class="band"></div><div class="flag" hidden></div><div class="tags"></div><div class="ic"><span class="pl">${cell.icon}</span><span class="hs"></span></div><div class="nm${cell.name.length >= 8 ? ' xlong' : cell.name.length >= 7 ? ' long' : ''}">${esc(cell.name)}</div><div class="info"></div>`;
    return el;
  }

  // ---- 구경꾼 ----
  const SPEC_N = 4, SPEC_MAT = () => ({ x: 590, w: 380, y: 236, gap: 56 });
  function specLayout() {
    const home = UI.spec, n = home.length, L = Math.ceil(n / 2), m = SPEC_MAT(), side = (m.w - m.gap) / 2;
    home.forEach((s, i) => { s.el.classList.remove('away'); const x = i < L ? m.x + side * (i + 0.5) / L : m.x + side + m.gap + side * (i - L + 0.5) / (n - L);
      s.el.style.left = Math.round(x - 27) + 'px'; s.el.style.top = m.y + 'px'; });
  }
  const SPEC_KIND = {
    specWow: { brick: /벽돌|집|기둥|지었|지을/, mono: /짝 완성|짝을|짝 맞|짝,|짝이/, pg: /놀이터/ },
    specOuch: { trap: /함정|발이 묶|빠졌/, toll: /사용료|도토리|냈|크네|비싸/, acq: /집|이사|주인|넘어|바뀌|지으면/ },
    srSnack: { sun: /햇볕|햇살|볕|따끈|따뜻|포근|따스|보송|반짝|나른|노곤|졸리/, wind: /바람|살랑|솔솔|시원|팔랑/, shape: /닮았|보인다|보여|보이네|모양/, smell: /냄새|킁킁|배고|배도 고파/ },
    srGood: { brick: /벽돌|기둥|지었|짓|지을|지으|튼튼|층|둥지|집/, mono: /(?<![반깜짝])짝[ 을이꿍도]|같은 색|색깔|두 곳|나란히/, pg: /놀이터|그네|미끄럼|놀러|놀고|타 보|시소/ },
    srBad: { toll: /사용료|도토리|냈|모으|모아|모을|채우|채울|곳간|저금통|주머니|창고|빚/, trap: /함정|구덩이|(?<!쥐)구멍|갇|나오|나올|빠져|사다리/, acq: /집|이사|주인|열쇠|지으|짓|쌓|기둥|둥지/ },
  };
  const SPEC_OPEN_KIND = { spSnack: [['shape', /구름.*(같|닮)/], ['wind', /바람/], ['smell', /냄새|고소|과자|간식|홍시|도시락|맛있|향기/], ['sun', /햇볕|햇살|볕|따끈|따뜻|등|말리|노곤/]] };
  const specFace = key => UI.sd && BODY[key] ? `<span class="sf sd">${BD(key)}</span>` : `<span class="sf">${CHARS[key].face}</span>`;
  function setupSpectators(g) {
    const old = world.querySelector('#spec'); if (old) old.remove();
    UI.spec = []; UI.specAt = 0; UI.watchKey = ''; UI.specLog = [];
    if (!g) return;
    const box = document.createElement('div'); box.id = 'spec';
    const playing = new Set(g.P.map(x => x.key));
    Object.keys(CHARS).filter(k => !playing.has(k)).slice(0, SPEC_N).forEach(key => {
      const c = CHARS[key], el = document.createElement('div');
      el.className = 'spec';
      el.innerHTML = specFace(key);
      el.addEventListener('click', e => { e.stopPropagation(); if (performance.now() < suppressTap) return;
        showPeek(`<div class="pk-h">${c.face} ${esc(c.name)}</div><div>오늘은 마을 돗자리에서 구경하는 중이에요.</div>`); });
      box.appendChild(el); UI.spec.push({ key, c, el });
    });
    if (g.P.some(x => x.alive === false) && g.anchor !== undefined) g.P.filter(x => !x.alive && x.i !== g.anchor).forEach(pl => {
      if (UI.spec.length >= SPEC_N + 2) return;
      const key = pl.key, c = CHARS[key], el = document.createElement('div');
      el.className = 'spec'; el.innerHTML = specFace(key);
      el.addEventListener('click', e => { e.stopPropagation(); if (performance.now() < suppressTap) return;
        showPeek(`<div class="pk-h">${c.face} ${esc(c.name)}</div><div>도토리가 바닥나서 돗자리로 와 구경하는 중이에요.</div>`); });
      box.appendChild(el); UI.spec.push({ key, c, el, out: true, join: -9 });
    });
    specLayout();
    const tk = world.querySelector('#tokens'); world.insertBefore(box, tk || null);
  }
  function specPick(s, tag, kind, vars, toKey) {
    const rec = UI.recent[s.key] || (UI.recent[s.key] = []);
    const K = kind && SPEC_KIND[tag], keep = K ? (l => (K[kind] && K[kind].test(l)) || !Object.values(K).some(re => re.test(l))) : null;
    const p2 = pairPick(s.key, toKey, tag, rec, keep);
    if (p2) { noteTic(s.key, p2); rec.push(p2); if (rec.length > 12) rec.shift(); return { t: fillLine(p2, vars), pair: true, raw: p2 }; }
    UI.lastRaw = null; const t = specLine(s, tag, kind, vars);
    return t ? { t, pair: false, raw: UI.lastRaw } : null;
  }
  function specLine(s, tag, kind, vars) {
    const arr = s.c.lines[tag]; if (!arr || !arr.length) return '';
    const K = SPEC_KIND[tag] || {}, own = kind && K[kind], any = Object.values(K);
    let pool = arr.filter(l => (own && own.test(l)) || !any.some(re => re.test(l)));
    if (vars.noLead) { const p2 = pool.filter(l => !/\{(선두|꼴찌)\}/.test(l)); if (p2.length) pool = p2; }
    else if (vars.noLead === false) { const p2 = pool.filter(l => !/비슷|차이는 크지/.test(l)); if (p2.length) pool = p2; }
    if (!pool.length) pool = arr;
    const rec = UI.recent[s.key] || (UI.recent[s.key] = []);
    const fresh = pool.filter(l => !rec.includes(l)); if (fresh.length) pool = fresh;
    const line = DECK.pick(avoidTic(s.key, pool)); noteTic(s.key, line);
    rec.push(line); if (rec.length > 12) rec.shift(); UI.lastRaw = line;
    return fillLine(line, vars);
  }
  function specJoin(g, p) {
    const box = world.querySelector('#spec'), pl = g.P[p];
    if (!box || !UI.spec || UI.spec.length >= SPEC_N + 2 || UI.spec.some(s => s.key === pl.key)) return;
    const key = pl.key, c = CHARS[key], el = document.createElement('div');
    el.className = 'spec'; el.innerHTML = specFace(key);
    el.addEventListener('click', e => { e.stopPropagation(); if (performance.now() < suppressTap) return;
      showPeek(`<div class="pk-h">${c.face} ${esc(c.name)}</div><div>도토리가 바닥나서 돗자리로 와 구경하는 중이에요.</div>`); });
    const s = { key, c, el, out: true, join: g.round };
    el.style.left = (SPEC_MAT().x + SPEC_MAT().w) + 'px'; el.style.top = SPEC_MAT().y + 'px';
    box.appendChild(el); UI.spec.push(s); void el.offsetWidth; specLayout(); specFollow(true);
    if (g.multi) return;
    const hosts = UI.spec.filter(x => x !== s), wts = hosts.map(x => (rel(x.key, key) ? 2 : 1));
    let r = Math.random() * wts.reduce((a, b) => a + b, 0), k = 0;
    while (k < hosts.length - 1 && (r -= wts[k]) >= 0) k++;
    const h = hosts[k], f = Math.min(1, spd()), ms = 700 * f, gapMs = Math.max(1200, 1500 * f);
    const hi = h && specLine(h, 'specWelcome', null, { 상대: c.name }), line = specLine(s, 'specJoin', null, {});
    UI.specAt = performance.now() + ms + (hi ? gapMs : 0);
    if (hi) setTimeout(() => { if (UI.g === g) specShow(h, hi); }, ms);
    if (line) setTimeout(() => { if (UI.g === g) specShow(s, line); }, ms + (hi ? gapMs : 0));
  }
  function specCtx(g) {
    const al = g.P.filter(x => x.alive).map(x => [x, g.wealth(x.i)]).sort((a, b) => b[1] - a[1]);
    const lim = CONFIG.win.roundLimit, gap = al.length > 1 ? al[0][1] - al[al.length - 1][1] : 0;
    return { 선두: al[0][0].c.name, 꼴찌: al[al.length - 1][0].c.name, 남은: lim ? Math.max(1, lim - g.round + 1) : '', gap, noLead: g.round < 3 || gap < 30 };
  }
  const SPEC_NEAR = new Set(['spTease', 'spSnack', 'spSleepy', 'spMemory']);
  function specChat(open, reply, vars = {}, delay = 0, alt = null) {
    if (!UI.g || UI.g.multi || !UI.spec || !UI.spec.length) return;
    const now = performance.now(); if (now - (UI.specAt || 0) < 4500) return;
    const g = UI.g, f = Math.min(1, spd()), gapMs = Math.max(1200, 1500 * f);
    const idle = SPEC_NEAR.has(open) || open === 'specIdle', pool = idle ? UI.spec.filter(s => !(s.out && g.round - s.join < 2)) : UI.spec;
    if (!pool.length) return;
    const sp = pool.slice(); for (let i = sp.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sp[i], sp[j]] = [sp[j], sp[i]]; }
    const a = sp[0];
    let rest = sp.slice(1);
    const relB = rest.filter(x => rel(x.key, a.key));
    if (relB.length && Math.random() < 0.5) { const m = relB[Math.floor(Math.random() * relB.length)]; rest = [m, ...rest.filter(x => x !== m)]; }
    const [b, c] = rest;
    const openTo = vars.subj || (SPEC_NEAR.has(open) && b ? b.key : null);
    const L1 = (alt && Math.random() < 0.3 && (t => t && { t, pair: false })(specLine(a, alt[0], alt[1], vars))) || specPick(a, open, null, vars, openTo);
    if (!L1) return;
    const ask = /[?？]\s*$/.test(L1.t) || L1.pair;
    const n = !reply || !b || (!ask && Math.random() >= 0.7) ? 1 : c && Math.random() < 0.3 ? 3 : 2;
    const near = SPEC_NEAR.has(open);
    const OK = SPEC_OPEN_KIND[open], hit = OK && OK.find(([, re]) => re.test(L1.t)), openKind = hit ? hit[0] : null;
    const answer = (s, pairOpen) => {
      const gr = (!pairOpen || !near) && L1.raw && GEN_REPLY[a.key] && GEN_REPLY[a.key][L1.raw] && GEN_REPLY[a.key][L1.raw][s.key];
      if (gr) { noteTic(s.key, gr); return { t: fillLine(gr, vars), pair: false }; }
      if (!near) return specPick(s, reply, alt ? alt[1] : null, vars, a.key);
      const pr = pairOpen && L1.raw && PAIR_REPLY[a.key] && PAIR_REPLY[a.key][s.key] && PAIR_REPLY[a.key][s.key][L1.raw];
      if (pr) { noteTic(s.key, pr); return { t: fillLine(pr, vars), pair: true }; }
      const arr = pairOpen && PAIRS[s.key] && PAIRS[s.key][a.key] && PAIRS[s.key][a.key][reply];
      if (arr && arr.length) { const l = DECK.pick(avoidTic(s.key, arr)); noteTic(s.key, l); return { t: fillLine(l, vars), pair: true }; }
      const t = specLine(s, reply, openKind, vars); return t ? { t, pair: false } : null;
    };
    const L2 = n >= 2 ? answer(b, L1.pair) : null, L3 = n >= 3 && L2 && !L1.pair && open !== 'spTease' ? answer(c, false) : null;
    UI.specAt = now + delay * f + (n - 1) * gapMs;
    const rows = [[a, L1, delay * f], [b, L2, delay * f + gapMs], [c, L3, delay * f + 2 * gapMs]].filter(r => r[1]);
    if (rows.some(r => r[1].pair)) benchRecord(rows.map(([s, L, ms]) => ({ face: s.c.face, name: s.c.name, t: L.t, at: now + ms })));
    const later = (ms, fn) => setTimeout(() => { if (UI.g === g) fn(); }, ms);
    rows.forEach(([s, L, ms]) => later(ms, () => specShow(s, L.t)));
  }
  function benchRecord(rows) {
    UI.bench = rows;
    if (cardEl.hidden) return;
    const html = benchHTML(), old = cardEl.querySelector('.says.bench');
    if (old) { old.outerHTML = html; return; }
    const s = cardEl.querySelector('.says'), q = cardEl.querySelector('.q');
    if (s) s.insertAdjacentHTML('afterend', html); else if (q) q.insertAdjacentHTML('beforebegin', html); else cardEl.insertAdjacentHTML('beforeend', html);
  }
  function benchHTML() {
    if (!UI.bench || !UI.bench.length) return '';
    return `<div class="says bench"><div class="bcap">돗자리에서</div>${UI.bench.map(e => `<div class="say bsay" style="animation-delay:${Math.max(0, Math.round(e.at - performance.now()))}ms"><span class="cf bf">${e.face}</span><span class="sq">${esc(e.t)}</span></div>`).join('')}</div>`;
  }
  const specSay = (tag, kind, vars = {}, delay = 0) => specChat(tag, null, vars, delay);
  function benchPlace(g, p, v) {
    if (!UI.g || UI.g !== g || g.multi || !UI.spec || !UI.spec.length) return;
    const now = performance.now(); if (now - (UI.specAt || 0) < 4500) return;
    const subj = g.P[p].key, wts = UI.spec.map(s => (rel(s.key, subj) ? 2 : 1));
    let r = Math.random() * wts.reduce((a, b) => a + b, 0), k = 0;
    while (k < UI.spec.length - 1 && (r -= wts[k]) >= 0) k++;
    const s = UI.spec[k], rec = UI.recent[s.key] || (UI.recent[s.key] = []);
    const line = freshPick(((PLACE_WATCH[s.key] || {})[v.장소] || []).filter(l => !l.includes('{')), rec); if (!line) return;
    rec.push(line); if (rec.length > 12) rec.shift();
    const ms = 900 * Math.min(1, spd()); UI.specAt = now + ms;
    setTimeout(() => { if (UI.g === g) specShow(s, fillLine(line, v)); }, ms);
  }
  function specIdle(g) {
    const ctx = specCtx(g), lim = CONFIG.win.roundLimit, left = lim ? lim - g.round + 1 : 99;
    if (left <= 5 && Math.random() < 0.55) return specChat('spLate', 'srLate', ctx, 400, ['specLate', null]);
    const W = [['Who', 3], ['Snack', 2], ['Tease', 2], ['Memory', 1], ['Sleepy', 1], ['solo', 1]];
    if (g.round >= 4 && ctx.gap >= 80) W.push(['Chase', 3]);
    let r = Math.random() * W.reduce((s, w) => s + w[1], 0), t = W[0][0];
    for (const [k, w] of W) { if ((r -= w) < 0) { t = k; break; } }
    if (t === 'solo') specChat('specIdle', null, ctx, 400);
    else specChat('sp' + t, 'sr' + t, ctx, 400);
  }
  function specShow(s, line) {
    (UI.specLog || (UI.specLog = [])).push({ face: s.c.face, t: line, at: performance.now() });
    let b = s.el.querySelector('.bubble'); if (!b) { b = document.createElement('div'); b.className = 'bubble'; s.el.appendChild(b); }
    b.textContent = line; b.style.animation = 'none'; void b.offsetWidth; b.style.cssText = `animation-duration:${bubbleMs()}ms`;
    s.el.classList.remove('talk'); void s.el.offsetWidth; s.el.classList.add('talk');
  }
  const SPEC_DIR = { turtle: 1, fox: -1, beaver: -1, squirrel: 1, raccoon: 1 };
  function specFollow(force) {
    const g = UI.g; if (!g || !UI.spec || !UI.spec.length) return;
    const pl = g.P[g.cur], key = pl ? g.cur + ':' + pl.pos + ':' + UI.spec.length : '';
    if (!force && key === UI.watchKey) return; UI.watchKey = key;
    if (!pl) return;
    const [cx] = center(pl.pos);
    UI.spec.forEach(s => { const x = (parseFloat(s.el.style.left) || 0) + 27; s.el.classList.toggle('fl', (cx < x ? -1 : 1) !== (SPEC_DIR[s.key] || 1)); });
  }

  const SPEC_EV = { nice: ['spBuild', 'srGood', ['specWow', 'brick']], mono: ['spMono', 'srGood', ['specWow', 'mono']], pgBuy: ['spPg', 'srGood', ['specWow', 'pg']],
    bigToll: ['spToll', 'srBad', ['specOuch', 'toll']], trap: ['spTrap', 'srBad', ['specOuch', 'trap']], acquired: ['spAcq', 'srBad', ['specOuch', 'acq']],
    rankTop: ['spTop', 'srTop', null], nearWin: ['spNear', 'srNear', null], nearMono: ['spNear', 'srNear', null], nearPg: ['spNear', 'srNear', null] };

  function season(d = new Date()) {
    const m = d.getMonth() + 1, day = d.getDate();
    return { xmas: m === 12 && day >= 10, winter: m === 12 || m <= 2, spring: (m === 3 && day >= 20) || (m === 4 && day <= 20), autumn: m === 10 || m === 11 };
  }
  function decorate() {
    const W = BW, layer = document.createElement('div'); layer.className = 'deco';
    const sky = document.createElement('div'); sky.className = 'skyband';
    sky.style.cssText = `left:-5000px;top:-6000px;width:${W + 10000}px;height:${6000 - 70}px`;
    world.appendChild(sky);
    const put = (src, x, y, w) => { const im = document.createElement('img'); im.src = src; im.alt = '';
      im.style.cssText = `left:${Math.round(x)}px;top:${Math.round(y)}px;width:${w}px;transform:translate(-50%,-100%)`; layer.appendChild(im); return im; };
    let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let x = -2600; x < W + 2600; x += 55 + rnd() * 40) { const w = 70 + rnd() * 45; put(rnd() < 0.6 ? HN_IMG.tree : HN_IMG.bush, x + w / 2, -4 - rnd() * 10, w); }
    put(HN_IMG.sun, W * 0.86, -112, 90); put(HN_IMG.kite, W * 0.12, -120, 40).className = 'vkite'; put(HN_IMG.birds, W * 0.45, -150, 64).className = 'vbirds';
    const I = HN_IMG, N = VILLAGE_IMG;
    const deco = (src, x, y, w, cls, dl) => { const im = put(src, x, y, w); if (cls) { im.className = cls; if (dl) im.style.animationDelay = dl + 's'; } return im; };
    [[N.path, 290, 374, 74], [N.path, 1290, 374, 74], [I.houseBrick, 290, 330, 130], [N.mailbox, 384, 332, 30], [I.oak, 470, 346, 138], [N.fence, 1060, 330, 62], [N.fenceGate, 1118, 330, 62], [N.fence, 1176, 330, 62], [I.houseStraw, 1290, 330, 128], [I.pine, 1384, 476, 88], [N.spring, 250, 580, 120], [N.frog, 344, 584, 34, 'vfrog'], [I.houseWood, 300, 846, 130], [N.woodpile, 194, 850, 56], [N.well, 448, 858, 74], [N.signpost, 548, 772, 44], [N.stones, 560, 930, 84], [N.merry, 1290, 600, 104], [N.trampoline, 1140, 612, 84], [I.stump, 1020, 646, 56], [I.tulipYellow, 1392, 700, 44, 'vsway', -1.2], [I.puddle, 780, 955, 150], [N.lotus, 800, 890, 30, 'vlotus'], [I.reed, 690, 930, 40, 'vsway', -2.5], [I.clover, 892, 940, 42, 'vsway', -0.6], [I.grove, 1350, 902, 150]].forEach(a => deco(...a));
    const SEASON = { tree: { base: [I.chestnut, 1150, 880, 138], spring: [I.cherry, 1150, 880, 138], autumn: [I.maple, 1150, 880, 138], winter: [I.snowPine, 1150, 880, 128], xmas: [I.xmasTree, 1150, 880, 134] }, tree2: { base: [I.appleTree, 470, 654, 128], autumn: [I.ginkgo, 470, 654, 128] }, flowerL: { base: [I.tulipRed, 182, 668, 50, 'vsway'], autumn: [I.cosmos, 182, 668, 50, 'vsway'], winter: [I.snowPile, 182, 668, 60] }, bushL: { base: [I.flowerBed, 176, 940, 58], winter: [I.snowBush, 176, 940, 58] }, flowerR: { base: [I.violet, 1000, 930, 46], winter: [I.snowman, 1000, 930, 50] }, extra: { base: [I.mushroom, 1248, 912, 48], winter: [I.snowPile, 1248, 912, 54], xmas: [I.gifts, 1248, 912, 50] } };
    const ss = season();
    Object.values(SEASON).forEach(v => { const k = ss.xmas && v.xmas ? 'xmas' : ss.winter && v.winter ? 'winter' : ss.autumn && v.autumn ? 'autumn' : ss.spring && v.spring ? 'spring' : 'base'; deco(...v[k]); });
    { const m = SPEC_MAT(), K = 30, L = m.w + 30, D = 54, x0 = m.x - 30, y0 = m.y + 28, box = document.createElement('div');
      box.className = 'mat'; box.style.cssText = `left:${x0 - 6}px;top:${y0 - 6}px`;
      box.innerHTML = `<svg width="${L + K + 12}" height="${D + 18}" viewBox="-6 -6 ${L + K + 12} ${D + 18}"><defs><pattern id="gingham" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="skewX(-29)">` +
        `<rect width="18" height="18" fill="#fff9f4"/><rect width="9" height="18" fill="rgba(250,74,68,.6)"/><rect width="18" height="9" fill="rgba(250,74,68,.6)"/></pattern></defs>` +
        `<path d="M${K} 0H${L + K}L${L} ${D}H0Z" transform="translate(0 5)" fill="#b8403a" stroke="#b8403a" stroke-width="4" stroke-linejoin="round"/>` +
        `<path d="M${K} 0H${L + K}L${L} ${D}H0Z" fill="url(#gingham)" stroke="#cf4a43" stroke-width="4" stroke-linejoin="round"/></svg>`;
      layer.appendChild(box);
      put(I.picnic, m.x + m.w / 2 + 4, m.y + 70, 38).className = 'logohide'; }
    [[N.cloudSmile, 640, 470, 96, 17, -4], [N.cloudSmall, 906, 404, 54, 13, -9], [N.cloudWide, 926, 498, 104, 21, -2]].forEach(([src, x, y, w, t, d]) => {
      const im = put(src, x, y, w); im.className = 'cl'; im.style.animationDuration = t + 's'; im.style.animationDelay = d + 's'; });
    world.appendChild(layer);
  }

  const rnd = (a, b) => a + Math.random() * (b - a);
  function wxPlace(d, k) {
    if (k === 'rain') {
      if (d.tagName === 'S') { d.style.left = rnd(8, 80) + '%'; d.style.bottom = rnd(3, 30) + 'px'; return; }
      d.style.left = rnd(2, 104) + '%'; d.style.height = rnd(9, 15) + 'px'; d.style.opacity = ''; d.style.setProperty('--a', rnd(0.55, 0.9).toFixed(2));
    } else { const z = rnd(6, 9); d.style.left = rnd(4, 88) + '%'; d.style.width = d.style.height = z + 'px'; d.style.setProperty('--w', rnd(-7, 7) + 'px'); }
  }
  function setWx(el, k) {
    const old = el.querySelector(':scope > .wx'); if (old) old.remove();
    if (!k) return;
    const box = document.createElement('div'); box.className = 'wx wx-' + k;
    const add = (tag, dur) => { const d = document.createElement(tag); wxPlace(d, k); d.style.animationDuration = dur + 's'; d.style.animationDelay = -rnd(0, dur) + 's'; box.appendChild(d); };
    if (k === 'rain') { for (let j = 0; j < 8; j++) add('i', rnd(0.75, 1.15)); for (let j = 0; j < 2; j++) add('s', rnd(1.3, 2.1)); }
    else { for (let j = 0; j < 3; j++) add('i', rnd(6, 9)); box.appendChild(document.createElement('b')); }
    box.addEventListener('animationiteration', e => { if (e.target !== box) wxPlace(e.target, k); });
    el.appendChild(box);
  }
  function pairPaths(cs) {
    const S = 114, O = 5, R = 16, xy = cs.map(j => { const [x, y] = cellXY(j); return [x * CELL + 3, y * CELL + 3, x, y]; }).sort((a, b) => a[0] - b[0] || a[1] - b[1]), [a, b] = xy;
    const W = S + 2 * O, horiz = a[3] === b[3];
    const gap = horiz ? (b[0] - O) - (a[0] - O + W) : (b[1] - O) - (a[1] - O + W), mid = W + gap / 2;
    const innerFar = horiz ? a[3] === 0 : a[2] === 0;
    const out = f => seg => seg.map(([c, ...n]) => { const pts = []; for (let k = 0; k < n.length; k += 2) pts.push(f(n[k], n[k + 1]).map(z => z.toFixed(1)).join(',')); return c + pts.join(' '); }).join(' ');
    if (gap <= 0) {
      const WW = 2 * W + gap, half = [['M', WW / 2, W], ['L', R, W], ['Q', 0, W, 0, W - R], ['L', 0, R], ['Q', 0, 0, R, 0], ['L', WW / 2, 0]];
      const mp = flip => (u, v) => { const uu = flip ? WW - u : u, vv = innerFar ? W - v : v; return horiz ? [a[0] - O + uu, a[1] - O + vv] : [a[0] - O + vv, a[1] - O + uu]; };
      return { ds: [out(mp(false))(half), out(mp(true))(half)], lp: mp(false)(WW / 2, 0) };
    }
    const loc = [['M', W - R, 0], ['L', R, 0], ['Q', 0, 0, 0, R], ['L', 0, W - R], ['Q', 0, W, R, W], ['L', W - R, W], ['Q', W, W, W, W - R], ['L', W, R], ['Q', W, 0, W - R, 0], ['L', mid, 0]];
    const map = (q, flip) => (u, v) => { const vv = innerFar ? W - v : v; if (horiz) return [flip ? q[0] - O + W - u : q[0] - O + u, q[1] - O + vv]; return [q[0] - O + vv, flip ? q[1] - O + W - u : q[1] - O + u]; };
    return { ds: [out(map(a, false))(loc), out(map(b, true))(loc)], lp: map(a, false)(mid, 0) };
  }
  function pairSvg(ds, col, cls) {
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', cls); svg.setAttribute('width', BW); svg.setAttribute('height', BH);
    const lay = (st, w) => ds.map(d => `<path d="${d}" pathLength="1" fill="none" stroke="${st}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    svg.innerHTML = lay('#33402c', 13) + lay(col, 8) + `<g opacity=".55">${lay('#fff', 2.5)}</g>`;
    return svg;
  }
  const PAIR_MS = 1040;
  function drawIn(svg, dur) { if (reduced) return; svg.querySelectorAll('path').forEach(pa => { pa.style.strokeDasharray = '1'; pa.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: dur, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' }); }); }
  function pairFrame(g, i) {
    const o = g.owner[i], cs = g.groupCells(B[i].g); if (o < 0 || cs.length < 2) return;
    const col = SEAT[o], { ds, lp } = pairPaths(cs), svg = pairSvg(ds, col, 'pfx'), ref = world.querySelector('#tokens');
    world.insertBefore(svg, ref); drawIn(svg, PAIR_MS);
    const lab = document.createElement('div'); lab.className = 'pfxlab'; lab.textContent = `짝 ×${1 + CONFIG.bonus.mono} +${CONFIG.bonus.monoFlat || 0}`;
    lab.style.cssText = `left:${lp[0]}px;top:${lp[1]}px;--c:${col}` + (o === 3 ? ';color:#33402c' : ''); world.insertBefore(lab, ref);
    setTimeout(() => { lab.classList.add('on'); if (!reduced) svg.animate([{ filter: 'drop-shadow(0 0 0 transparent)' }, { filter: `drop-shadow(0 0 10px ${col})` }, { filter: 'drop-shadow(0 0 0 transparent)' }], { duration: 600 }); }, reduced ? 0 : PAIR_MS);
    [svg, lab].forEach(e => { e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 2300, fill: 'forwards' }).onfinish = () => e.remove(); });
  }
  const BREAK_MS = 450;
  function pairBreak(g, gi, p) {
    const cs = g.groupCells(gi); if (cs.length < 2) return;
    SFX.play('unpair'); if (reduced) return;
    document.body.classList.add('unpairing'); setTimeout(() => document.body.classList.remove('unpairing'), 1500);
    glance(g, cs.map(center), () => {
      const col = SEAT[p], { ds, lp } = pairPaths(cs), svg = pairSvg(ds, col, 'pfx'), ref = world.querySelector('#tokens');
      world.insertBefore(svg, ref); svg.animate([{ opacity: 1, filter: 'grayscale(0)' }, { opacity: .9, filter: 'grayscale(1)', offset: .45 }, { opacity: 0, filter: 'grayscale(1)' }], { duration: 900, fill: 'forwards' }).onfinish = () => svg.remove();
      const txt = `짝 ×${1 + CONFIG.bonus.mono} +${CONFIG.bonus.monoFlat || 0}`, ink = p === 3 ? ';color:#33402c' : '';
      const lab = document.createElement('div'); lab.className = 'pfxlab brk'; lab.textContent = txt; lab.style.cssText = `left:${lp[0]}px;top:${lp[1]}px;--c:${col}` + ink;
      world.insertBefore(lab, ref);
      lab.animate([{ transform: 'translate(-50%,-50%) translateX(0)' }, { transform: 'translate(-50%,-50%) translateX(-4px) rotate(-2deg)' }, { transform: 'translate(-50%,-50%) translateX(4px) rotate(2deg)' }, { transform: 'translate(-50%,-50%) translateX(0)' }], { duration: 240, iterations: 1 });
      const NS = 'http://www.w3.org/2000/svg', crk = document.createElementNS(NS, 'svg'); crk.setAttribute('class', 'crk'); crk.setAttribute('viewBox', '0 0 14 60'); crk.setAttribute('preserveAspectRatio', 'none');
      crk.innerHTML = '<path d="M8 0 L4 13 L10 24 L3 37 L9 48 L6 60" fill="none" stroke="#33402c" stroke-width="3" stroke-linejoin="round" pathLength="1" style="stroke-dasharray:1"/>';
      lab.appendChild(crk); crk.firstChild.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 200, delay: 140, fill: 'both' });
      setTimeout(() => {
        [['inset(-10px 50% -10px -10px)', -1], ['inset(-10px -10px -10px 50%)', 1]].forEach(([clip, dir]) => {
          const h = lab.cloneNode(true); h.classList.remove('brk'); h.style.clipPath = clip; world.insertBefore(h, ref);
          h.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(calc(-50% + ${dir * 26}px), calc(-50% + 46px)) rotate(${dir * 22}deg)`, opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }).onfinish = () => h.remove();
        });
        lab.remove();
      }, BREAK_MS);
    });
  }
  function tollRoll(infoEl, from, to, pair, brk) {
    const pill = infoEl.querySelector('.price'), tn = infoEl.querySelector('.tn'); if (!pill || !tn) return;
    if (brk && from != null && from !== to) {
      tn.textContent = from; const t0 = performance.now() + BREAK_MS, dur = 750;
      const step = now => { if (!tn.isConnected) return; const k = Math.max(0, Math.min(1, (now - t0) / dur)); tn.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); else fxClass(pill, 'sank', 500); };
      requestAnimationFrame(step); return; }
    const d0 = pair ? PAIR_MS : 120;
    if (pair && from == null) { tn.style.visibility = 'hidden'; setTimeout(() => { if (!tn.isConnected) return; tn.style.visibility = ''; fxClass(pill, 'rolled', 500); }, d0); return; }
    if (from == null || from === to) { fxClass(pill, 'rolled', 500); return; }
    tn.textContent = from; const t0 = performance.now() + d0, dur = pair ? 750 : 450;
    const step = now => { if (!tn.isConnected) return; const k = Math.max(0, Math.min(1, (now - t0) / dur)); tn.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); else fxClass(pill, 'rolled', 500); };
    requestAnimationFrame(step);
  }
  function lossCheck(g) {
    const now = { m: CONFIG.groups.map((_, gi) => { const cs = g.groupCells(gi), o = g.owner[cs[0]]; return o >= 0 && g.hasMono(o, gi) ? o : -1; }), q: g.P.map(x => g.pgCount(x.i)) };
    const L = UI._loss; UI._loss = { g, now };
    if (!L || L.g !== g) return;
    now.m.forEach((o, gi) => { const was = L.now.m[gi]; if (was >= 0 && was !== o) { logEv(g, `${g.name(was)}네 ${CONFIG.groups[gi].name} 짝이 풀렸어요`); pairBreak(g, gi, was); } });
    if (now.q.some((n, p) => n < L.now.q[p])) SFX.play('unpair');
  }
  function renderCells(g, root = world) {
    const live = root === world;
    if (live) { lossCheck(g); world.classList.toggle('picking', !!UI.picking); }
    root.querySelectorAll('.cell').forEach(el => {
      const i = +el.dataset.i, c = B[i], o = g.owner[i], buyable = c.t === 'land' || c.t === 'pg', owned = buyable && o >= 0;
      const R = el._r || (el._r = { hs: el.querySelector('.hs'), tags: el.querySelector('.tags'), flag: el.querySelector('.flag'), info: el.querySelector('.info'), k: {} }), K = R.k;
      const set = (name, val, fn) => { if (K[name] !== val) { const was = K[name]; K[name] = val; fn(was); } };
      const hs = c.t === 'land' && o >= 0 ? g.H.icons[g.level[i]] || '' : '';
      set('hs', hs, was => { R.hs.textContent = hs; R.hs.classList.remove('blow'); if (was !== undefined && hs) fxClass(R.hs, 'pop', 600); });
      el.classList.toggle('built', !!hs);
      set('wx', c.t === 'land' && g.weather && g.weather[c.g] ? (g.weather[c.g].until ? 'snow' : 'rain') : '', () => setWx(el, K.wx));
      { const left = [hs].filter(Boolean), right = []; let ch = 0;
        if (g.fest.has(i)) right.push('🎉');
        if (g.mochi && g.mochi.has(i)) right.push('\ue11a');
        const w = c.t === 'land' && g.weather && g.weather[c.g]; el.classList.toggle('snow', !!w && !!w.until); el.classList.toggle('rain', !!w && !!w.rain && !w.until);
        if (w) { if (w.until) { const d = String(w.until - g.round); right.push('\ue119' + d); ch += d.length; } if (w.rain) { const m = w.rain > 1 ? '×' + w.rain : ''; right.push('\ue118' + m); ch += m.length; } }
        if (g.picnic === i) { const m = '×' + g.picnicMult(); right.push('🧺' + m); ch += m.length; }
        const pgN = c.t === 'pg' && o >= 0 ? g.pgCount(o) : 0; if (pgN) { right.push(B[i].icon + pgN); ch += 1; }
        const n = left.length + right.length, pad = n >= 4 ? 1 : 2, avail = owned ? 77 : 104;
        const f = n ? Math.max(9, Math.min(15, Math.floor((avail - 2 * (n - 1) - 2 * pad * n) / (1.15 * n + 0.55 * ch)))) : 15;
        set('tags', [owned, f, left.join(), right.join()].join('|'), () => { const tg = R.tags; tg.style.left = (owned ? 26 : 3) + 'px'; tg.style.fontSize = f + 'px'; tg.classList.toggle('tight', n >= 4);
          tg.innerHTML = left.map((x, k) => `<span${k === left.length - 1 ? ' class="l"' : ''}>${x}</span>`).join('') + right.map(x => `<span>${x}</span>`).join('');
          if (pgN && K._pgN != null && K._pgO === o) fxClass(tg.lastChild, pgN > K._pgN ? 'tpop' : pgN < K._pgN ? 'tdrop' : '', 700); K._pgN = pgN; K._pgO = o; }); }
      el.classList.toggle('empty', buyable && o < 0);
      el.classList.toggle('owned', owned);
      set('own', o, () => { if (o >= 0) { el.style.setProperty('--o', SEAT[o]); el.style.setProperty('--ot', tint(SEAT[o])); el.style.setProperty('--on', SEAT_NUM[o]); } else { el.style.removeProperty('--o'); el.style.removeProperty('--ot'); el.style.removeProperty('--on'); } });
      el.classList.toggle('mono', c.t === 'land' && o >= 0 && g.hasMono(o, c.g));
      el.classList.toggle('pickable', !!(live && UI.picking && UI.picking.filter(i)));
      set('flag', owned ? g.P[o].key : '', () => { R.flag.hidden = !owned; if (owned) R.flag.textContent = g.P[o].c.face; });
      const tollN = owned ? g.toll(i).total : null, pair = owned && c.t === 'land' && g.hasMono(o, c.g);
      const info = !buyable ? subInfo(c) : o < 0 ? `<span class="price">🌰 ${c.t === 'pg' ? CONFIG.eco.pgPrice : g.price(i)}</span>` : `<span class="price toll">🌰 <b class="tn">${tollN}</b></span>`;
      set('info', info, was => { R.info.innerHTML = info; const wasN = K._toll, wasP = K._pair; K._toll = tollN; K._pair = pair;
        if (was !== undefined && tollN != null && !reduced && tollN !== wasN) tollRoll(R.info, wasN, tollN, pair && !wasP, wasP && !pair); });
    });
    const r = live && $('#roundTxt'); if (r) r.textContent = `${g.round}일째`;
  }

  // ---- 대사 ----
  const bubbleMs = () => Math.round(Math.max(1800, 3000 * spd()));
  function talk(p, t, after = 0) {
    if (!t) return;
    const now = performance.now(), gap = Math.max(1200, 1500 * Math.min(1, spd()));
    let at = now + after * Math.min(1, spd());
    for (let k = UI.talk.length - 1; k >= 0; k--) if (UI.talk[k].p === p) { if (at - UI.talk[k].at < gap) at = UI.talk[k].at + gap; break; }
    if (skipOn(UI.g)) at = now;
    UI.talk.push({ p, t, at });
    const g = UI.g;
    setTimeout(() => { if (UI.g === g && g) { renderTokens(g); renderChips(g); } }, Math.max(0, at - now) + 10);
  }
  const lastTalk = p => { const now = performance.now() + 60; let fut = null; for (let k = UI.talk.length - 1; k >= 0; k--) if (UI.talk[k].p === p) { if (UI.talk[k].at <= now) return UI.talk[k]; fut = UI.talk[k]; } return fut; };
  const bubStyle = e => `animation-duration:${bubbleMs()}ms;animation-delay:${Math.round(e.at - performance.now())}ms`;

  function ridePlace(i, ms) {
    const R = UI.ride; if (!R) return; const [cx, cy] = center(i);
    R.el.style.transitionDuration = `${Math.round(ms)}ms, ${Math.round(ms)}ms, .25s`;
    R.el.style.left = cx - R.TW / 2 + 'px'; R.el.style.top = cy + 40 - R.TH + 'px';
  }
  function rideFace(from, to) {
    const R = UI.ride; if (!R) return; const [ax] = cellXY(from), [bx] = cellXY(to);
    const right = bx > ax || (bx === ax && ax === BW / CELL - 1);
    R.el.classList.toggle('r', right);
  }
  function rideCheer(g, p) {
    const others = g.P.filter(x => x.alive && x.i !== p), sp = UI.spec || [], name = g.name(p);
    const bySpec = sp.length && (!others.length || Math.random() < 0.5);
    setTimeout(() => {
      if (UI.g !== g || g.over) return;
      if (bySpec) { UI.specAt = 0; specChat('specTrain', null, { 상대: name, subj: g.P[p].key }, 0); }
      else if (others.length) { const q = others[Math.floor(Math.random() * others.length)]; g.say(q.i, 'trainWow', { 상대: name, to: p }); }
    }, 700);
  }
  function ridePuff() {
    const R = UI.ride; if (!R || reduced) return; const now = performance.now(); if (now - R.puffAt < 230) return; R.puffAt = now;
    const box = $('#tokens'), left = parseFloat(R.el.style.left), top = parseFloat(R.el.style.top), right = R.el.classList.contains('r');
    const k = Math.floor(Math.random() * PUFF.length), w = [56, 66, 78][k], im = document.createElement('img');
    im.className = 'puff'; im.src = PUFF[k]; im.alt = ''; im.style.width = w + 'px';
    const hx = left + (right ? 1 - TRAIN.chim[0] : TRAIN.chim[0]) * R.TW, hy = top + TRAIN.chim[1] * R.TH;
    im.style.left = hx - w / 2 + 'px'; im.style.top = hy - w * 0.7 + 'px'; im.style.setProperty('--px', (right ? -1 : 1) * (6 + Math.random() * 10) + 'px');
    box.appendChild(im); setTimeout(() => im.remove(), 1350);
  }
  const sideDir = i => (i >= CORNER[1] && i < CORNER[3] ? 1 : -1);
  function renderTokens(g) {
    const box = $('#tokens'); if (!box) return;
    if (UI.tokG !== g) { UI.tokG = g; UI.tokDir = {}; UI.tokPos = {}; }
    g.P.forEach(pl => {
      let t = box.querySelector(`[data-p="${pl.i}"]`);
      if (!t) {
        t = document.createElement('div'); t.className = 'token'; t.dataset.p = pl.i; t.style.setProperty('--s', SEAT[pl.i]);
        t.innerHTML = `<span class="face">${UI.sd && BODY[pl.key] ? BD(pl.key) : pl.c.face}</span><div class="bubble" hidden></div>`; t.classList.toggle('sd', UI.sd && !!BODY[pl.key]);
        box.appendChild(t);
      }
      t.hidden = !pl.alive;
      t.classList.toggle('cur', pl.i === g.cur);
      const was = UI.tokPos[pl.i];
      if (was !== pl.pos) {
        const nx = center(pl.pos)[0], ox = was == null ? nx : center(was)[0];
        UI.tokDir[pl.i] = nx !== ox ? (nx > ox ? 1 : -1) : sideDir(pl.pos); UI.tokPos[pl.i] = pl.pos;
      }
      t.classList.toggle('fl', !!BODY[pl.key] && UI.tokDir[pl.i] !== (SPEC_DIR[pl.key] || 1));
      const bub = t.querySelector('.bubble'), e = lastTalk(pl.i);
      bub.hidden = !e;
      if (e && bub.dataset.at !== String(e.at)) { bub.dataset.at = e.at; bub.textContent = e.t; bub.style.animation = 'none'; void bub.offsetWidth; bub.style.animation = ''; bub.style.cssText = bubStyle(e); }
    });
    const occ = {};
    g.P.forEach(pl => { if (pl.alive) (occ[pl.pos] = occ[pl.pos] || []).push(pl.i); });
    const OFF = UI.sd ? [[-27, -10], [27, -10], [-27, 34], [27, 34]] : [[-24, -12], [24, -12], [-24, 30], [24, 30]];
    for (const [pos, list] of Object.entries(occ)) {
      const [cx, cy] = center(+pos);
      list.forEach((p, k) => {
        const [dx, dy] = list.length === 1 ? [6, -4] : OFF[k];
        const t = box.querySelector(`[data-p="${p}"]`);
        t.style.left = cx + dx - 26 + 'px'; t.style.top = cy + dy - 26 + 'px';
        const sp = lastTalk(p); t.style.zIndex = sp ? 8 + (UI.talk || []).indexOf(sp) : p === g.cur ? 6 : 2;
      });
    }
  }

  const SV = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const EXIT_SVG = SV('<path d="M11 3.5H6A1.5 1.5 0 0 0 4.5 5v14A1.5 1.5 0 0 0 6 20.5h5"/><path d="M10 12h10.5M16.5 8l4 4-4 4"/>');

  // ---- 나가기 ----
  let HUB = /[?&]from=hub\b/.test(location.search);
  const hubOn = () => { HUB = true; document.documentElement.classList.add('hub'); };
  if (HUB) hubOn();
  else if (/^https?:$/.test(location.protocol)) fetch('index.html').then(r => r.ok ? r.text() : '').then(t => { if (t.indexOf('햇님 마을 놀이터') >= 0) hubOn(); }).catch(() => {});
  let under = null;
  const menuUp = () => !ov.hidden && !!ov.querySelector('.panel.menu');
  const ovKeep = () => { if (!menuUp()) under = ov.hidden ? null : [...ov.childNodes]; };
  const ovBack = () => { const u = under; under = null; if (u) ov.replaceChildren(...u); else { ov.hidden = true; ov.innerHTML = ''; } if (ov.querySelector('.tmain')) guardOff(); };
  let guarded = !!(history.state && history.state.ttm), skipPop = 0;
  const guardOn = () => { if (guarded) return; try { history.pushState({ ttm: 1 }, ''); guarded = true; } catch (e) {} };
  const guardOff = () => { if (!guarded) return; guarded = false; skipPop++; try { history.back(); } catch (e) { skipPop--; } };
  function goOut() {
    if (menuUp()) return;
    if (!ov.hidden) {
      if (ov.querySelector('.tmain')) { if (HUB) location.replace('index.html'); }
      else if (ov.querySelector('.pickp, .panel.fl')) showTitle();
      return;
    }
    if (UI.g || UI.opening) askOut();
  }
  function askReset() {
    ov.innerHTML = `<div class="panel menu rmenu" role="dialog" aria-label="게임 초기화"><div class="pbody"><h2>게임을 초기화할까요?</h2><p class="d">설정과 이어 하던 게임이 지워지고,<br>처음 켰을 때처럼 튜토리얼부터 시작해요.</p></div>` +
      `<div class="pfoot"><div class="row2"><button type="button" class="b" id="rOk">초기화하기</button><button type="button" class="b yes" id="rNo">돌아가기</button></div></div></div>`;
    $('#rNo').onclick = () => showMenu();
    $('#rOk').onclick = () => { UI.g = null; UI.wiped = true; try { Object.keys(localStorage).forEach(k => { if (/^ttm-/.test(k)) localStorage.removeItem(k); }); } catch (e) {} location.reload(); };
  }
  function askOut() {
    const sv = UI.g && readSave();
    ovKeep();
    ov.innerHTML = `<div class="panel menu rmenu" role="dialog" aria-label="나가기"><div class="pbody"><h2>그만할까요?</h2>${sv && saveOk(sv) ? '<p class="d">나가도 첫 화면에서 이어 할 수 있어요.</p>' : ''}</div>` +
      `<div class="pfoot"><div class="row2"><button type="button" class="b" id="rOut">나가기</button><button type="button" class="b" id="rRe">처음부터 다시</button><button type="button" class="b yes" id="rNo">계속하기</button></div></div></div>`;
    ov.hidden = false;
    $('#rOut').onclick = () => showTitle(); $('#rNo').onclick = ovBack; $('#rRe').onclick = () => { under = null; titleBase(); again(false, true); };
    if (document.body.classList.contains('kb')) $('#rNo').focus();
  }

  let confettiRaf = 0;
  function confetti(kind) {
    if (reduced) return;
    const old = $('#confetti'); if (old) old.remove(); cancelAnimationFrame(confettiRaf);
    const cv = document.createElement('canvas'); cv.id = 'confetti'; app.appendChild(cv);
    const W = app.clientWidth, H = app.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; const c = cv.getContext('2d'); c.scale(dpr, dpr);
    const COL = ['#ffc233', '#e0564b', '#3c9a57', '#4a8de0', '#f28fbf', '#9b7de2', '#3fc1b3'];
    const big = kind === 'win', n = big ? 150 : 60, P = [], s = Math.max(1, Math.min(W, H) / 400);
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, v = (4 + Math.random() * 6) * s;
      P.push(big ? { x: Math.random() * W, y: -20 - Math.random() * H * 0.6, vx: (Math.random() - .5) * 2 * s, vy: (1.5 + Math.random() * 2) * s }
                 : { x: W / 2, y: H * 0.42, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4 * s });
      Object.assign(P[k], { w: (6 + Math.random() * 6) * s, h: (8 + Math.random() * 8) * s, r: Math.random() * 6, vr: (Math.random() - .5) * .3, col: COL[k % COL.length], round: Math.random() < .3, t: Math.random() * 6 });
    }
    const T0 = performance.now(), DUR = big ? 4200 : 2200;
    const step = now => {
      const el = now - T0; c.clearRect(0, 0, W, H);
      const fade = Math.min(1, Math.max(0, (DUR - el) / 600));
      for (const p of P) {
        p.vy += 0.12 * s; p.vx *= 0.99; p.vy = Math.min(p.vy, 4.5 * s); p.t += 0.08;
        p.x += p.vx + Math.sin(p.t) * 0.6 * s; p.y += p.vy; p.r += p.vr;
        if (p.y > H + 30) continue;
        c.save(); c.globalAlpha = fade; c.translate(p.x, p.y); c.rotate(p.r); c.scale(1, Math.cos(p.t)); c.fillStyle = p.col;
        if (p.round) { c.beginPath(); c.arc(0, 0, p.w / 2, 0, Math.PI * 2); c.fill(); } else c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        c.restore();
      }
      if (el < DUR) confettiRaf = requestAnimationFrame(step); else cv.remove();
    };
    confettiRaf = requestAnimationFrame(step);
  }
  function leaderOf(g) {
    const ws = g.P.map(x => (x.alive ? g.wealth(x.i) : -1)), mx = Math.max(...ws);
    return ws.filter(w => w === mx).length === 1 ? ws.indexOf(mx) : -1;
  }

  UI.chipHold = new Map(); UI.chipQuiet = new Set();
  function chipFly(i, d) {
    if (reduced || !UI.g || UI.opening) return;
    const tok = world.querySelector(`#tokens [data-p="${i}"]`), b = $(`#chips .chip[data-p="${i}"]`);
    if (!tok || !b) return;
    const A = tok.getBoundingClientRect(), C = b.getBoundingClientRect();
    if (!A.width || !C.width || A.bottom < 0 || A.top > innerHeight || A.right < 0 || A.left > innerWidth) return;
    const [from, to] = d > 0 ? [A, C] : [C, A], sx = from.left + from.width / 2, sy = from.top + from.height / 2, tx = to.left + to.width / 2, ty = to.top + to.height / 2;
    const size = Math.max(18, C.height * 0.62), n = Math.min(5, Math.max(2, Math.round(Math.abs(d) / 6)));
    for (let k = 0; k < n; k++) {
      const im = document.createElement('img'); im.src = ICONS['🌰']; im.className = 'flyac'; im.alt = '';
      im.style.width = im.style.height = size + 'px'; im.style.left = (sx - size / 2) + 'px'; im.style.top = (sy - size / 2) + 'px';
      document.body.appendChild(im);
      const ox = (Math.random() - 0.5) * size * 2.4, oy = -size * (0.8 + Math.random());
      im.animate([
        { transform: 'translate(0,0) scale(.6)', opacity: 0 },
        { transform: `translate(${ox}px,${oy}px) scale(1.05)`, opacity: 1, offset: 0.3 },
        { transform: `translate(${tx - sx}px,${ty - sy}px) scale(.7)`, opacity: d > 0 ? 1 : 0.2 }
      ], { duration: 650 + k * 40, delay: k * 70, easing: 'cubic-bezier(.5,0,.75,.4)', fill: 'both' }).onfinish = () => im.remove();
    }
  }
  function chipDelta(b, from, to, quiet) {
    if (!quiet) chipFly(+b.dataset.p, to - from);
    const d = to - from, cv = b.querySelector('.cv');
    b.classList.remove('gain', 'lose'); void b.offsetWidth; b.classList.add(d > 0 ? 'gain' : 'lose'); clearTimeout(b._dt); b._dt = setTimeout(() => b.classList.remove('gain', 'lose'), 1100);
    const t = document.createElement('span'); t.className = 'cdl ' + (d > 0 ? 'up' : 'dn'); t.textContent = (d > 0 ? '+' : '−') + Math.abs(d);
    b.appendChild(t); setTimeout(() => t.remove(), 1500);
    if (reduced || !cv) { if (cv) cv.textContent = to; return; }
    const T = Math.min(900, 300 + Math.abs(d) * 12), t0 = performance.now();
    const step = now => { if (!cv.isConnected) return; const k = Math.min(1, (now - t0) / T), e = 1 - (1 - k) * (1 - k); cv.textContent = Math.round(from + d * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  const chipHold = (g, i) => { if (!UI.chipHold.has(i)) { const b = $(`#chips .chip[data-p="${i}"]`); UI.chipHold.set(i, b && b._cash != null ? b._cash : g.P[i].cash); } };
  const chipLet = (g, i) => { if (UI.chipHold.delete(i)) { UI.chipQuiet.add(i); if (UI.g === g) renderChips(g); } };
  const chipLetAll = g => { if (!UI.chipHold.size) return; [...UI.chipHold.keys()].forEach(i => UI.chipQuiet.add(i)); UI.chipHold.clear(); if (UI.g === g) renderChips(g); };
  function renderChips(g) {
    const lead = leaderOf(g), box = $('#chips');
    if (box._g !== g || box.children.length !== g.P.length) {
      box._g = g; UI.chipHold.clear(); box.innerHTML = g.P.map(pl => `<button type="button" class="chip" data-p="${pl.i}" style="--s:${SEAT[pl.i]}"></button>`).join('');
      box.querySelectorAll('.chip').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); peekPlayer(+b.dataset.p); }));
    }
    g.P.forEach((pl, k) => {
      const b = box.children[k], e = lastTalk(pl.i);
      b.classList.toggle('cur', pl.i === g.cur); b.classList.toggle('dead', !pl.alive);
      const bub = e ? e.at + '|' + e.t : '';
      const held = UI.chipHold.get(pl.i), shown = held != null ? held : pl.cash;
      const main = shown + '|' + (pl.i === lead) + '|' + !!pl.human;
      if (b._m !== main) { b._m = main; b._b = null; const was = b._cash;
        b.innerHTML = `<span class="f">${pl.c.face}</span>🌰 <span class="cv">${was != null && was !== shown && !reduced ? was : shown}</span>${pl.human ? `<em>${youTag(g)}</em>` : ''}` + (pl.i === lead ? `<img class="crown" src="${ICONS['\ue107']}" alt="1등">` : '');
        if (was != null && was !== shown) chipDelta(b, was, shown, UI.chipQuiet.delete(pl.i));
        b._cash = shown; }
      if (b._b !== bub) { b._b = bub; const old = b.querySelector('.cb'); if (old) old.remove();
        if (e) b.insertAdjacentHTML('beforeend', `<span class="cb" style="${bubStyle(e)}">${esc(e.t)}</span>`); }
    });
    const rl = $('#roundLine'), lim = CONFIG.win.roundLimit;
    rl.hidden = false;
    { const t = lim ? `${g.round}일째 / ${lim}일` : `${g.round}일째`;
      if (rl._t !== t || !rl.firstChild) { const first = !rl.firstChild; rl._t = t; rl.innerHTML = `<span class="sky"><span class="sun">☀️</span></span><span class="dt">${t}</span>`; if (!first) { fxClass(rl.querySelector('.dt'), 'daypop', 600); if (lim && (g.round === lim - 4 || g.round === lim)) SFX.play('lateBell', g.round === lim); } }
      const al = g.P.filter(x => x.alive), n = al.length, k = Math.max(0, al.findIndex(x => x.i === g.cur));
      const ph = n < 2 ? 'day' : k === 0 ? 'morn' : k === n - 1 ? 'dusk' : 'day', f = { morn: 0, day: 0.5, dusk: 1 }[ph];
      rl.style.setProperty('--f', f); rl.style.setProperty('--h', ph === 'day' ? 1 : 0); rl.dataset.t = ph; }
    rl.classList.toggle('late', !!lim && lim - g.round < 5);
    fitHud();
  }

  function renderWarn(g) {
    const w = g.nearWin(), el = $('#warn');
    if (!w.length) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = w.slice(0, 2).map(x => {
      const pl = g.P[x.p], names = x.cells.map(i => B[i].name).join(', ');
      return pl.human ? `<div>🎯 ${g.multi ? esc(pl.c.name) + ', ' : ''}${esc(names)}만 있으면 승리!</div>` : `<div>${pl.c.face} ${esc(pl.c.name)} 승리 직전! 막을 곳: ${esc(names)}</div>`;
    }).join('');
  }

  function render(g) { renderCells(g); renderTokens(g); renderChips(g); renderWarn(g); specFollow(false); }

  // ---- 카메라 ----
  const view = () => VIEW;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  function fitHud() {
    const hud = $('#hud'), tr = $('#topright'); if (!hud) return; hud.style.zoom = ''; if (tr) tr.style.zoom = '';
    if (!$('#chips').children.length) return;
    const z0 = UI.kc || 1; hud.style.zoom = z0;
    const hb = localBox(hud.getBoundingClientRect());
    const right = Math.max(...[...hud.children].filter(c => !c.hidden && c.offsetWidth).map(c => localBox(c.getBoundingClientRect()).r));
    const tb = tr && tr.offsetWidth ? localBox(tr.getBoundingClientRect()) : null, trW = tb ? tb.r - tb.l : 0;
    const room = stage.clientWidth - 44, need = right - hb.l + trW;
    if (need > room && room > 0) { const t = Math.max(0.75, room / need); hud.style.zoom = z0 * clamp((room - trW * t) / (right - hb.l), 0.56, 1); if (tr) tr.style.zoom = z0 * t; }
  }
  const hudBand = () => { const c = $('#chips'); return c && c.children.length ? Math.max(0, localBox(c.getBoundingClientRect()).b + 6) : 0; };
  function fitScale() {
    return Math.min(stage.clientWidth / BW, (stage.clientHeight - hudBand()) / BH) * 0.96; }
  function zoomRange() { const lo = fitScale(); return [lo, Math.max(Math.max(stage.clientWidth, stage.clientHeight) / (2 * CELL), lo * 1.01)]; }
  function zoomSteps() { const [lo, hi] = zoomRange(); return Math.max(1, Math.round(Math.log(hi / lo) / Math.log(1.25))); }
  function scaleAt(t) { const [lo, hi] = zoomRange(); return lo * Math.pow(hi / lo, clamp(t, 0, 1)); }
  function tAt(s) { const [lo, hi] = zoomRange(); return Math.log(s / lo) / Math.log(hi / lo); }
  const ZSTOPS = [0, 0.22, 0.45, 0.72, 1];
  const zIdx = t => ZSTOPS.reduce((b, v, k) => Math.abs(v - t) < Math.abs(ZSTOPS[b] - t) ? k : b, 0);
  function defaultZoomT() { return ZSTOPS[2]; }
  function zoomKnob() {
    const n = zIdx(curT()) + 1, num = $('#zNum'); if (!num) return;
    num.textContent = n; $('#zpop .zv').textContent = n;
    $('#zpop .zr').setAttribute('aria-valuenow', n);
    $('#zpop').querySelectorAll('[data-z]').forEach(b => b.classList.toggle('on', +b.dataset.z === n - 1));
    const b = $('#zpop').querySelector(`[data-z="${n - 1}"]`), k = $('#zpop .zk');
    if (b && !$('#zpop').hidden) k.style.left = (b.offsetLeft - $('#zpop .zr').offsetLeft + b.offsetWidth / 2) + 'px';
  }
  function zoomPop(on) { const p = $('#zpop'); if (!p) return; p.hidden = !on; $('#zNum').classList.toggle('on', !!on); document.body.classList.toggle('zpopen', !!on); if (on) zoomKnob(); }
  function curT() { return clamp((UI.zt == null ? defaultZoomT() : UI.zt) + (UI.ztTemp || 0), 0, 1); }
  function setZoomT(t, instant) { UI.zt = clamp(t, 0, 1); store.set('ttm-zt', String(UI.zt)); applyCam(instant); }
  function stepZoom(d) { const c = curT(); UI.ztTemp = 0; setZoomT(ZSTOPS[clamp(zIdx(c) + d, 0, ZSTOPS.length - 1)]); }
  function scaleNow() { return UI.fit ? fitScale() : scaleAt(curT()); }
  function localBox(b) {
    const S = stage.getBoundingClientRect();
    const loc = (x, y) => UI.rot === 90 ? [y - S.top, S.right - x] : [x - S.left, y - S.top];
    const ps = [loc(b.left, b.top), loc(b.right, b.top), loc(b.left, b.bottom), loc(b.right, b.bottom)], xs = ps.map(p => p[0]), ys = ps.map(p => p[1]);
    return { l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), b: Math.max(...ys) };
  }
  const CAM_ML = 0.2, CAM_MR = 0.276, CAM_MT = 0.2, CAM_MB = 0.44;
  function applyCam(instant) {
    const vw = stage.clientWidth, vh = stage.clientHeight;
    if (!vw || !vh) return;
    const OC = UI.openCam;
    const OW = OC ? vw - (OC.l || 0) - (OC.r || 0) : 0, OH = OC ? vh - (OC.top || 0) - (OC.bot || 0) : 0;
    const s = OC ? Math.min(OW / (OC.x1 - OC.x0), OH / (OC.y1 - OC.y0)) * (OC.fill ? 1 : 0.94) : scaleNow();
    const W = BW * s, Hh = BH * s;
    const [x, y] = UI.cam;
    let tx = OC ? (OC.l || 0) + OW / 2 - (OC.x0 + OC.x1) / 2 * s : UI.fit ? (vw - W) / 2 : vw * view().focusX - x * s;
    let ty = OC ? (OC.top || 0) + OH / 2 - (OC.y0 + OC.y1) / 2 * s : UI.fit ? (vh - Hh) / 2 : vh * view().focusY - y * s;
    if (!OC && !UI.fit && !UI.manual) {
      const w = 0.55 + 0.45 * clamp(curT() * zoomSteps() / 2, 0, 1);
      if (w < 1) { const cx = (vw - W) / 2, cy = (vh - Hh) / 2; tx = cx + (tx - cx) * w; ty = cy + (ty - cy) * w; }
    }
    if (!OC && !UI.fit && UI.manual) { tx = vw * view().focusX - x * s; ty = vh * view().focusY - y * s; }
    if (!OC && !UI.fit && !UI.manual) {
      const ml = vw * CAM_ML, mr = vw * CAM_MR, mt = vh * CAM_MT, mb = vh * (document.body.classList.contains('short') ? 0.46 : CAM_MB);
      tx = W <= vw ? (vw - W) / 2 : clamp(tx, vw - W - mr, ml);
      const hudB = hudBand();
      if (Hh <= vh - hudB) ty = hudB + (vh - hudB - Hh) / 2;
      else ty = clamp(ty, vh - Hh - mb, Math.max(mt, hudB));
    }
    UI.tx = tx; UI.ty = ty;
    world.style.setProperty('--iws', ((UI.k || 1) / s).toFixed(3));
    world.classList.toggle('instant', !!instant);
    world.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
    if (instant) { void world.offsetWidth; world.classList.remove('instant'); }
    zoomKnob();
  }
  function camTo(i, instant) {
    if (UI.manual) return;
    if (performance.now() < (UI.lookUntil || 0)) { UI.camAfter = i; return; }
    UI.cam = center(i); applyCam(instant);
  }
  // ---- 다른 칸에서 벌어지는 일 잠깐 보여 주기 ----
  function onScreen(x, y) {
    const s = scaleNow(), vw = stage.clientWidth, vh = stage.clientHeight, sx = UI.tx + x * s, sy = UI.ty + y * s, m = CELL * s * 0.6;
    if (sx < m || sx > vw - m || sy < hudBand() + m || sy > vh - m) return false;
    if (sx < vw * 0.32 && sy > vh * 0.56) return false;
    if (sx > vw * 0.72 && sy > vh * 0.8) return false;
    return true;
  }
  async function lookPts(g, pts) {
    UI.lookMoved = false;
    if (UI.manual || UI.fit || !pts.length || pts.every(([x, y]) => onScreen(x, y))) return;
    UI.lookMoved = true; UI.camAfter = null; UI.lookUntil = performance.now() + 20000;
    UI.cam = [pts.reduce((a, q) => a + q[0], 0) / pts.length, pts.reduce((a, q) => a + q[1], 0) / pts.length]; applyCam();
    await sleep(quick() ? 280 : 480); alive(g);
  }
  async function lookBack(g, hold) {
    if (!UI.lookMoved) return;
    await sleep((hold || 900) * clamp(spd(), quick() ? 0.35 : 0.6, 1)); alive(g);
    UI.lookMoved = false; UI.lookUntil = 0; UI.camAfter = null;
    if (!UI.manual && g.P[UI.actor]) { camTo(g.P[UI.actor].pos); await sleep(quick() ? 200 : 420); alive(g); }
  }
  function glance(g, pts, fx) {
    if (UI.lookMoved || UI.manual || UI.fit || !pts.length || pts.every(([x, y]) => onScreen(x, y))) { fx(); return; }
    UI.camAfter = null; UI.lookUntil = performance.now() + 1700;
    UI.cam = [pts.reduce((a, q) => a + q[0], 0) / pts.length, pts.reduce((a, q) => a + q[1], 0) / pts.length]; applyCam();
    setTimeout(() => { if (UI.g === g) fx(); }, 460);
    setTimeout(() => { if (UI.g !== g || UI.lookMoved) return; UI.lookUntil = 0; const a = UI.camAfter; UI.camAfter = null; if (!UI.manual) camTo(a != null ? a : g.P[UI.actor].pos); }, 1700);
  }
  function chase() {
    if (drag) { drag = null; document.body.classList.remove('dragging'); }
    UI.manual = false;
    if (!UI.lookMoved) { UI.lookUntil = 0; UI.camAfter = null; }
  }
  function follow() {
    if (!UI.manual) return;
    UI.manual = false;
    if (UI.g) camTo(UI.g.P[UI.actor].pos);
  }

  let drag = null, suppressTap = 0;
  function toLocal(dx, dy) { return UI.rot === 90 ? [dy, -dx] : [dx, dy]; }
  { let d = null;
    const scroller = el => { for (let e = el; e && e !== ov; e = e.parentElement) { const s = getComputedStyle(e); if (/(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 2) return e; } return null; };
    ov.addEventListener('pointerdown', e => { if (!UI.rot || e.pointerType === 'mouse') return; const sc = scroller(e.target); d = sc ? { sc, x: e.clientX, y: e.clientY, top: sc.scrollTop, moved: false, id: e.pointerId } : null; }, true);
    window.addEventListener('pointermove', e => { if (!d || e.pointerId !== d.id) return; const ly = toLocal(e.clientX - d.x, e.clientY - d.y)[1]; if (Math.abs(ly) > 8) d.moved = true; if (d.moved) d.sc.scrollTop = d.top - ly; }, true);
    window.addEventListener('pointerup', e => { if (!d || e.pointerId !== d.id) return; if (d.moved) { const kill = ev => { ev.stopPropagation(); ev.preventDefault(); }; window.addEventListener('click', kill, { capture: true, once: true }); setTimeout(() => window.removeEventListener('click', kill, true), 60); } d = null; }, true);
    window.addEventListener('pointercancel', () => { d = null; }, true); }
  const pts = new Map(); let pinch = null;
  const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  function shownCam() {
    const s = scaleNow(), vw = stage.clientWidth, vh = stage.clientHeight;
    if (UI.tx == null) return UI.cam.slice();
    return [clamp((vw * view().focusX - UI.tx) / s, 0, BW), clamp((vh * view().focusY - UI.ty) / s, 0, BH)];
  }
  function startDrag(e, card) {
    const rows = card && e.target.closest && e.target.closest('#card > .list.rows'), rs = rows && rows.scrollHeight > rows.clientHeight + 2 ? rows : null;
    if ((UI.fit && !rs) || UI.opening) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) { pinch = { d: dist(), s: scaleNow() }; UI.ztTemp = 0; drag = null; }
    else if (pts.size === 1) {
      const box = rs || card && (card.querySelector(':scope > .cscroll') || card), sc = box && box.scrollHeight > box.clientHeight + 2 ? box : null;
      drag = { x: e.clientX, y: e.clientY, moved: false, cam: shownCam(), sc, st: sc ? sc.scrollTop : 0, th: card && e.target.closest && e.target.closest('button') ? 18 : e.pointerType === 'touch' ? 16 : 8 };
    }
  }
  stage.addEventListener('pointerdown', e => startDrag(e, null));
  app.addEventListener('click', e => { if (UI.manual && e.target.closest && e.target.closest('#card [data-v], #dock button, #dice button') && performance.now() >= suppressTap) follow(); }, true);
  let wheelAt = 0, wheelAcc = 0;
  function onWheel(e) {
    if (UI.fit || !UI.g || UI.opening || e.ctrlKey || !stage.contains(e.target)) return;
    wheelAcc += e.deltaY;
    const now = performance.now();
    if (Math.abs(wheelAcc) < 40 || now - wheelAt < 110) return;
    stepZoom(wheelAcc < 0 ? 1 : -1); wheelAt = now; wheelAcc = 0;
  }
  window.addEventListener('wheel', onWheel, { passive: true });
  $('#card').addEventListener('pointerdown', e => { if (!e.target.closest('a, input')) startDrag(e, $('#card')); });
  $('#card').addEventListener('click', e => { if (performance.now() < suppressTap) { e.stopPropagation(); e.preventDefault(); } }, true);
  window.addEventListener('pointermove', e => {
    if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size >= 2) { setZoomT(tAt(pinch.s * dist() / Math.max(1, pinch.d)), true); suppressTap = performance.now() + 300; return; }
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < (drag.th || 8)) return;
    if (!drag.moved) document.body.classList.add('dragging');
    drag.moved = true;
    const [lx, ly] = toLocal(dx, dy), s = scaleNow();
    if (drag.sc && Math.abs(ly) > Math.abs(lx)) { drag.sc.scrollTop = drag.st - ly; return; }
    if (UI.fit) return;
    UI.manual = !!UI.g;
    UI.cam = [Math.max(0, Math.min(BW, drag.cam[0] - lx / s)), Math.max(0, Math.min(BH, drag.cam[1] - ly / s))];
    applyCam(true);
  });
  const lift = e => { pts.delete(e.pointerId); if (pts.size < 2 && pinch) { pinch = null; drag = null; suppressTap = performance.now() + 250; setZoomT(ZSTOPS[zIdx(curT())]); } if (drag && drag.moved) suppressTap = performance.now() + 250; drag = null; document.body.classList.remove('dragging'); };
  window.addEventListener('pointerup', lift);
  window.addEventListener('pointercancel', lift);

  // ---- 카드와 버튼 자리 ----
  const youTag = g => (g && g.multi ? '사람' : '나');
  const meOf = g => { if (!g) return -1; if (!g.multi) { const H = g.P.find(x => x.human); return H ? H.i : -1; } return g.P[g.cur] && g.P[g.cur].human ? g.cur : -1; };
  function head(g, p) {
    const pl = g.P[p];
    return `<div class="ch"><span class="cf" style="--s:${SEAT[p]}">${pl.c.face}</span>${esc(pl.c.name)}${pl.human ? ` (${youTag(g)})` : ''}<span class="cc">🌰 ${pl.cash}</span></div>`;
  }
  function linesHTML() {
    if (!UI.lines.length) return '';
    const st = 280 * spd(), from = UI.shown;
    const out = UI.lines.map((l, k) => (k < from ? `<li>${esc(l)}</li>` : `<li class="nw" style="animation-delay:${Math.round((k - from) * st)}ms">${esc(l)}</li>`)).join('');
    UI.revealMs = reduced ? 0 : Math.max(0, UI.lines.length - from) * st;
    UI.shown = UI.lines.length;
    return `<ul class="lines">${out}</ul>`;
  }
  function sayHTML() {
    const g = UI.g; if (!g) return '';
    const list = UI.talk.slice(-4);
    if (!list.length) return benchHTML();
    return benchHTML() ? sayList(g, list) + benchHTML() : sayList(g, list);
  }
  function sayList(g, list) {
    return `<div class="says">${list.map(e => `<div class="say" style="animation-delay:${Math.max(0, Math.round(e.at - performance.now()))}ms"><span class="cf" style="--s:${SEAT[e.p]}">${g.P[e.p].c.face}</span><span class="sq">${esc(e.t)}</span></div>`).join('')}</div>`;
  }
  function clearLines() { UI.lines = []; UI.shown = 0; UI.revealMs = 0; UI.seen = 0; }
  const sawLine = extra => { UI.seen = (UI.seen || 0) + (UI.lines[UI.lines.length - 1] || '').length + (extra || 0); };
  const qHTML = (q, detail) => `<div class="q">${esc(q)}</div>` + (detail || []).filter(Boolean).map(d => `<div class="d">${esc(d)}</div>`).join('');
  function fitSoon(root) { fitOverflow(root); requestAnimationFrame(() => fitOverflow(root)); setTimeout(() => fitOverflow(root), 250); }
  function fitOverflow(root) {
    if (!root || root.hidden) return;
    for (let pass = 0; pass < 3; pass++) {
      const groups = new Map();
      root.querySelectorAll('*').forEach(x => {
        if (x.clientWidth <= 0 || x.scrollWidth <= x.clientWidth + 1) return;
        const ox = getComputedStyle(x).overflowX; if (ox === 'auto' || ox === 'scroll') return;
        const g = x.closest('ul, ol') || x, r = x.clientWidth / x.scrollWidth;
        groups.set(g, Math.min(groups.get(g) || 1, r));
      });
      if (!groups.size) return;
      let relaid = false;
      groups.forEach((r, g) => {
        if (r < 0.8 && !g._one && getComputedStyle(g).display === 'grid' && getComputedStyle(g).gridTemplateColumns.split(' ').length > 1) { g._one = true; g.style.gridTemplateColumns = 'minmax(0, 1fr)';
          if (root.scrollHeight > root.clientHeight + 1) g.style.gridTemplateColumns = ''; else relaid = true; }
      });
      if (relaid) continue;
      groups.forEach((r, g) => {
        const base = g._fs0 || (g._fs0 = parseFloat(getComputedStyle(g).fontSize));
        const now = parseFloat(getComputedStyle(g).fontSize);
        g.style.fontSize = Math.max(base * 0.6, now * r * 0.97) + 'px';
      });
    }
  }
  { const dz = $('#dice'); const fit = () => { if (dz.hidden) return; const w = dz.offsetWidth, h = dz.offsetHeight, W = uiEl.clientWidth - 16, H = uiEl.clientHeight - 16;
      const s = Math.min(1, w ? W / w : 1, h ? H / h : 1); dz.style.setProperty('--dz', s.toFixed(3)); };
    new ResizeObserver(fit).observe(dz); new ResizeObserver(fit).observe(uiEl); new ResizeObserver(fitCpop).observe(uiEl);
  }
  function openCard(html) { follow(); $('#dice').hidden = true; cardEl.innerHTML = html; const cs = cardEl.querySelector(':scope > .cscroll'); cardEl.classList.toggle('haslist', !!cs); cardEl.hidden = false; fitSoon(cardEl); cardEl.scrollTop = cardEl.scrollHeight; if (cs) cs.scrollTop = cs.scrollHeight; foldCard(false); }
  function closeCard() { cardEl.hidden = true; cardEl.innerHTML = ''; document.body.classList.remove('dim'); foldCard(false); }
  function foldCard(on) {
    const stub = $('#cardStub');
    UI.folded = !!on && !cardEl.hidden;
    document.body.classList.toggle('cardfold', UI.folded);
    if (UI.folded) {
      const q = cardEl.querySelector('.q');
      stub.innerHTML = q ? `📜 <b>${esc(q.textContent)}</b>` : '📜 기록 보기';
    }
    stub.hidden = !UI.folded;
  }

  async function handoff(g, p) {
    if (!g || !g.multi || !g.P[p] || !g.P[p].human || UI.handTo === p) return;
    UI.handTo = p; const pl = g.P[p];
    alive(g); render(g); camTo(pl.pos); closeCard();
    openCard(`<div class="handoff"><div class="hf${BODY[pl.key] ? ' body' : ''}" style="--s:${SEAT[p]}">${BD(pl.key) || pl.c.face}</div><div><div class="q">${esc(pl.c.name)} 차례예요!</div><div class="d">${esc(josa(pl.c.name, '을', '를'))} 맡은 사람에게 넘겨 주세요.</div></div></div>`);
    SFX.play('card');
    await next('준비됐어요 ▶'); alive(g); closeCard();
  }
  async function dock(buttons, col, hand, auto) {
    follow();
    if (UI.revealMs) { const g0 = UI.g, w = Math.min(UI.revealMs, 320 * spd()); UI.revealMs = 0; await sleep(w); if (UI.g !== g0) return new Promise(() => {}); }
    dockEl.className = col ? 'col locked' : 'locked';
    document.body.classList.toggle('dockcol', !!col && buttons.length > 1);
    document.body.classList.toggle('dockhand', !!(hand && hand.length));
    const all = buttons.concat(hand || []);
    dockEl.innerHTML = (hand && hand.length ? `<div class="hand">${hand.map((b, k) => `<button type="button" class="hc${b.dim ? ' dim' : ''}" data-k="${buttons.length + k}" title="${esc(b.title || '')}">${b.html}</button>`).join('')}</div>` : '') +
      `<div class="dbs">${buttons.map((b, k) => `<button type="button" class="db ${b.kind || ''}${auto && !k ? ' autonext' : ''}" data-k="${k}"${auto && !k ? ` data-ms="${auto}"` : ''}>${esc(b.label)}</button>`).join('')}</div>`;
    dockEl.hidden = false; fitSoon(dockEl);
    const tok = dockEl._tok = {};
    if (document.body.classList.contains('kb')) { const d = dockEl.querySelector('.db.yes') || dockEl.querySelector('.db'); if (d) d.focus({ preventScroll: true }); }
    const unlockAt = performance.now() + 300;
    setTimeout(() => dockEl.classList.remove('locked'), 300);
    return new Promise(res => {
      let iv = 0;
      const done = k => { clearInterval(iv); if (dockEl._tok !== tok) return; dockEl._tok = null; dockEl.hidden = true; dockEl.innerHTML = ''; document.body.classList.remove('dockcol', 'dockhand'); res(all[k].v); };
      dockEl.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
        if (performance.now() < unlockAt) return;
        done(+btn.dataset.k);
      }));
      if (auto) {
        let left = auto;
        iv = setInterval(() => {
          if (dockEl._tok !== tok) { clearInterval(iv); return; }
          const hold = !ov.hidden || !peek.hidden || document.hidden;
          if (!hold && (left -= 100) <= 0) done(0);
        }, 100);
      }
    });
  }
  const readMs = () => {
    if (UI.flow === 'tap') return 0;
    const n = (cardEl.hidden ? 0 : Math.max(0, cardEl.textContent.length - (UI.seen || 0))) + (cpop.hidden ? 0 : cpop.textContent.length);
    if (quick()) return clamp(150 + n * 3, 250, 600);
    const base = UI.speed !== 'fast' ? clamp(800 + n * 33, 1200, 6000) : clamp(250 + n * 6, 450, 1500);
    if (UI.speed !== 'fast') return base;
    const now = performance.now(), due = UI.talk.reduce((m, e) => Math.max(m, e.at + 1100 - now), 0);
    return Math.round(Math.max(base, Math.min(due, base + 1500)));
  };
  const next = (label, auto) => dock([{ label: label || '다음 ▶', v: 1 }], false, null, auto ? readMs() : 0);
  function cardAsk(html, btns) {
    openCard(`<div class="qc">${html}` + (btns ? `<div class="list qb">${btns.map((b, k) => `<button type="button" class="b ${b.kind || ''}" data-v="${k}">${esc(b.label)}</button>`).join('')}</div>` : '') + '</div>');
    fitSoon(cardEl);
    const unlockAt = performance.now() + 300;
    if (document.body.classList.contains('kb')) { const d = cardEl.querySelector('[data-v]'); if (d) d.focus({ preventScroll: true }); }
    return new Promise(res => { cardEl.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => {
      if (performance.now() < unlockAt) return;
      cardEl.querySelectorAll('[data-v]').forEach(x => { x.disabled = true; });
      res(btns ? btns[+b.dataset.v].v : +b.dataset.v); })); });
  }
  const COLOR_NAME = { 빨강: '빨간색', 노랑: '노란색', 파랑: '파란색', 갈색: '갈색', 회색: '회색' }, colorName = n => COLOR_NAME[n] || n + '색';
  function pairBand(g, p, i, gain) {
    const c = B[i], gr = CONFIG.groups[c.g], cells = g.groupCells(c.g);
    const mine = cells.filter(j => j !== i && g.owner[j] === p).length + 1, done = mine === cells.length;
    const pair = cells.map(j => `<span class="pp${j === i ? ' now' : ''}">${B[j].icon}${g.owner[j] >= 0 ? `<i class="cf" style="--s:${SEAT[g.owner[j]]}">${g.P[g.owner[j]].c.face}</i>` : ''}<em>${esc(B[j].name)}</em></span>`).join('');
    return `<div class="bgp" style="--gc:${gr.color}"><b>${colorName(gr.name)} 짝</b>${pair}<span class="bn${done ? ' done' : ''}">${done ? `${gain} 짝 완성!` : `${gain} ${mine}/${cells.length}`}</span></div>` +
      (g.fest.has(i) ? '<div class="d bx">🎉 축제 장소예요! 사용료가 두 배</div>' : '');
  }
  const houseBtn = (v, icon, name, price, toll) => `<button type="button" class="b hbt" data-v="${v}"><span class="hi">${icon}</span><b>${name}</b><span class="hp">${price}</span><small>친구가 서면 🌰 ${toll}</small></button>`;
  const noBtn = label => `<button type="button" class="b no hbt nob" data-v="0"><span class="hi">✋</span><b>${label}</b></button>`;
  function buyHTML(g, p, i, lvls) {
    const c = B[i];
    return `<div class="buy"><div class="q">${esc(josa(c.name, '을', '를'))} 살까요?</div>` + pairBand(g, p, i, '사면') +
      `<div class="list hb">${lvls.map(l => houseBtn(l, g.H.icons[l], l >= 2 ? esc(g.H.names[l]) + '까지' : esc(g.H.names[l]), `🌰 ${g.cum(i, l)}`, g.tollIfOwned(i, p, l))).join('')}${noBtn('안 살래요')}</div>` +
      '</div>';
  }
  const ownerTag = (g, o) => `<span class="ow" style="--s:${SEAT[o]}"><span class="cf" style="--s:${SEAT[o]}">${g.P[o].c.face}</span>${esc(g.P[o].c.name)}네</span>`;
  function pgBand(g, p, i, gain) {
    const n = PGS.filter(j => j !== i && g.owner[j] === p).length + 1, all = n === PGS.length;
    const row = PGS.map(j => `<span class="pp${j === i ? ' now' : ''}">${B[j].icon}${g.owner[j] >= 0 ? `<i class="cf" style="--s:${SEAT[g.owner[j]]}">${g.P[g.owner[j]].c.face}</i>` : ''}<em>${esc(B[j].name)}</em></span>`).join('');
    return `<div class="bgp pgb" style="--gc:#e9a33a"><b>놀이터</b>${row}<span class="bn${all ? ' done' : ''}">${all ? `${gain} 넷 다 모아 승리!` : `${gain} ${n}/${PGS.length}`}</span></div>`;
  }
  function pgHTML(g, p, { pg: i, o, cost }) {
    const c = B[i], E = CONFIG.eco, buy = o == null, own = PGS.filter(j => j !== i && g.owner[j] === p).length + 1;
    const toll = E.pgToll[Math.min(own, E.pgToll.length - 1)];
    const q = (buy ? '' : ownerTag(g, o)) + `<span class="qi">${c.icon}</span>${esc(josa(c.name, '을', '를'))} 살까요?`;
    return `<div class="buy"><div class="q">${q}</div>` + pgBand(g, p, i, buy ? '사면' : '사 오면') +
      `<div class="list hb">${houseBtn(1, c.icon, buy ? '사기' : '사 오기', `🌰 ${cost}`, toll)}${noBtn(buy ? '안 살래요' : '안 사요')}</div>` +
      '</div>';
  }
  function acqHTML(g, p, { acq: i, o, cost, up }) {
    const c = B[i], lv = g.level[i];
    return `<div class="buy"><div class="q">${ownerTag(g, o)}<span class="qi">${c.icon}</span>${esc(c.name)} <span class="qi">${g.H.icons[lv]}</span>집을 살까요?</div>` + pairBand(g, p, i, '사 오면') +
      `<div class="list hb">${houseBtn(1, g.H.icons[lv], '사 오기', `🌰 ${cost}`, g.tollIfOwned(i, p, lv))}` +
      (up ? houseBtn(2, g.H.icons[2], '사 오면서 올리기', `🌰 ${cost + up}`, g.tollIfOwned(i, p, 2)) : '') + `${noBtn('안 사요')}</div>` +
      '</div>';
  }
  function drawDie(el, n, pal) {
    let im = el.firstElementChild;
    if (!im || im.tagName !== 'IMG') { el.innerHTML = '<img alt="" draggable="false">'; im = el.firstElementChild; }
    im.src = DICE3D.still(n, pal == null ? 4 : pal); im.alt = String(n);
  }
  const rollD6 = () => 1 + Math.floor(Math.random() * 6);
  // ---- 3D 주사위 ----
  const DICE3D = (() => {
    const CORE = 0.72, RAD = 0.28, STOPS = [-1, -0.89, -0.72, 0.72, 0.89, 1];
    const PALETTES = [
      { hi: '#ff6e63', mid: '#e53935', lo: '#b3231f', gleam: '#ffd0cc', pip: '#ffffff', pipRim: '#7d1512', pip1: '#ffe45e', pip1Rim: '#7a1411', pipHi: '#ffffff' },
      { hi: '#5ea2ff', mid: '#1e73e8', lo: '#1352ab', gleam: '#c6ddff', pip: '#ffffff', pipRim: '#0d3472', pip1: '#ffe45e', pip1Rim: '#0c306a', pipHi: '#ffffff' },
      { hi: '#4fcb7c', mid: '#1b9e4b', lo: '#107238', gleam: '#bdf1cf', pip: '#ffffff', pipRim: '#0a4a24', pip1: '#ffe45e', pip1Rim: '#094221', pipHi: '#ffffff' },
      { hi: '#ffd84f', mid: '#f5b100', lo: '#c78700', gleam: '#fff4c2', pip: '#232d1e', pipRim: '#8a5d00', pip1: '#dc3d32', pip1Rim: '#8c221b', pipHi: '#fffbe6' },
      { hi: '#fffaee', mid: '#f0e3c4', lo: '#cdb98f', gleam: '#ffffff', pip: '#232d1e', pipRim: '#8c7a52', pip1: '#232d1e', pip1Rim: '#8c7a52', pipHi: '#fffdf6' },
    ];
    const palOf = idx => PALETTES[(idx != null && idx >= 0 && idx < PALETTES.length) ? idx : 4];
    const FACES = [
      [1,  1, 0, 0,  0, 1, 0,  0, 0, 1],
      [6, -1, 0, 0,  0, 1, 0,  0, 0,-1],
      [2, -1, 0, 0,  0, 0, 1,  0, 1, 0],
      [5,  1, 0, 0,  0, 0, 1,  0,-1, 0],
      [3,  0, 1, 0,  0, 0, 1,  1, 0, 0],
      [4,  0,-1, 0,  0, 0, 1, -1, 0, 0],
    ];
    const FACE_W = {};
    FACES.forEach(([v, , , , , , , wx, wy, wz]) => { FACE_W[v] = [wx, wy, wz]; });
    const clp = (x, a, b) => (x < a ? a : x > b ? b : x);
    const QUADS = [], PIPS = {};
    FACES.forEach(([val, ux, uy, uz, vx, vy, vz, wx, wy, wz]) => {
      const surf = (s, t) => {
        const px = s * ux + t * vx + wx, py = s * uy + t * vy + wy, pz = s * uz + t * vz + wz;
        const x0 = clp(px, -CORE, CORE), y0 = clp(py, -CORE, CORE), z0 = clp(pz, -CORE, CORE);
        const dx = px - x0, dy = py - y0, dz = pz - z0, L = Math.hypot(dx, dy, dz) || 1;
        const nx = dx / L, ny = dy / L, nz = dz / L;
        return { p: [x0 + RAD * nx, y0 + RAD * ny, z0 + RAD * nz], n: [nx, ny, nz] };
      };
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
        const a = surf(STOPS[i], STOPS[j]), b = surf(STOPS[i + 1], STOPS[j]), c = surf(STOPS[i + 1], STOPS[j + 1]), d = surf(STOPS[i], STOPS[j + 1]);
        const nx = a.n[0] + b.n[0] + c.n[0] + d.n[0], ny = a.n[1] + b.n[1] + c.n[1] + d.n[1], nz = a.n[2] + b.n[2] + c.n[2] + d.n[2];
        const nl = Math.hypot(nx, ny, nz) || 1;
        const ctr = [(a.p[0] + b.p[0] + c.p[0] + d.p[0]) * 0.25, (a.p[1] + b.p[1] + c.p[1] + d.p[1]) * 0.25, (a.p[2] + b.p[2] + c.p[2] + d.p[2]) * 0.25];
        QUADS.push({ pts: [a.p, b.p, c.p, d.p], n: [nx / nl, ny / nl, nz / nl], c: ctr, face: i === 2 && j === 2 ? val : 0 });
      }
      const D = 0.39;
      const layout = val === 1 ? [[0, 0]] : val === 2 ? [[-D, -D], [D, D]] : val === 3 ? [[-D, -D], [0, 0], [D, D]]
        : val === 4 ? [[-D, -D], [D, -D], [-D, D], [D, D]] : val === 5 ? [[-D, -D], [D, -D], [0, 0], [-D, D], [D, D]]
        : [[-D, -D], [D, -D], [-D, 0], [D, 0], [-D, D], [D, D]];
      const pr = val === 1 ? 0.258 : 0.168;
      PIPS[val] = layout.map(([ps, pt]) => {
        const ring = [], rim = [], dot = [];
        for (let k = 0; k < 12; k++) {
          const ang = (k / 12) * Math.PI * 2;
          const os = ps + Math.cos(ang) * pr * 1.14, ot = pt + Math.sin(ang) * pr * 1.14;
          ring.push([os * ux + ot * vx + wx * 1.002, os * uy + ot * vy + wy * 1.002, os * uz + ot * vz + wz * 1.002]);
          const is = ps + Math.cos(ang) * pr, it = pt + Math.sin(ang) * pr;
          rim.push([is * ux + it * vx + wx * 1.002, is * uy + it * vy + wy * 1.002, is * uz + it * vz + wz * 1.002]);
        }
        if (val === 1) {
          for (let k = 0; k < 8; k++) {
            const ang = (k / 8) * Math.PI * 2;
            const hs = ps - pr * 0.3 + Math.cos(ang) * pr * 0.26, ht = pt + pr * 0.28 + Math.sin(ang) * pr * 0.26;
            dot.push([hs * ux + ht * vx + wx * 1.004, hs * uy + ht * vy + wy * 1.004, hs * uz + ht * vz + wz * 1.004]);
          }
        }
        return { ring, rim, dot, red: val === 1 };
      });
    });

    const CORNERS = [];
    [-CORE, CORE].forEach(x => [-CORE, CORE].forEach(y => [-CORE, CORE].forEach(z => CORNERS.push([x, y, z]))));

    const qMul = (a, b) => [
      a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
      a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
      a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
      a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
    ];
    const qNorm = q => { const L = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / L, q[1] / L, q[2] / L, q[3] / L]; };
    const qAxis = (ax, ay, az, ang) => { const h = ang * 0.5, s = Math.sin(h); return [Math.cos(h), ax * s, ay * s, az * s]; };
    const qSlerp = (a, b, t) => {
      let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
      const b2 = d < 0 ? (d = -d, [-b[0], -b[1], -b[2], -b[3]]) : b;
      if (d > 0.9995) return qNorm([a[0] + (b2[0] - a[0]) * t, a[1] + (b2[1] - a[1]) * t, a[2] + (b2[2] - a[2]) * t, a[3] + (b2[3] - a[3]) * t]);
      const th = Math.acos(clp(d, -1, 1)), sn = Math.sin(th), w0 = Math.sin((1 - t) * th) / sn, w1 = Math.sin(t * th) / sn;
      return [a[0] * w0 + b2[0] * w1, a[1] * w0 + b2[1] * w1, a[2] * w0 + b2[2] * w1, a[3] * w0 + b2[3] * w1];
    };
    const qRot = (q, v) => {
      const [w, qx, qy, qz] = q, [vx, vy, vz] = v;
      const tx = 2 * (qy * vz - qz * vy), ty = 2 * (qz * vx - qx * vz), tz = 2 * (qx * vy - qy * vx);
      return [vx + w * tx + (qy * tz - qz * ty), vy + w * ty + (qz * tx - qx * tz), vz + w * tz + (qx * ty - qy * tx)];
    };

    const CUBE_ROTS = [];
    [[1, 0, 0, 0], qAxis(1, 0, 0, Math.PI), qAxis(1, 0, 0, Math.PI / 2), qAxis(1, 0, 0, -Math.PI / 2), qAxis(0, 1, 0, Math.PI / 2), qAxis(0, 1, 0, -Math.PI / 2)].forEach(b => {
      for (let k = 0; k < 4; k++) CUBE_ROTS.push(qNorm(qMul(b, qAxis(0, 0, 1, k * Math.PI / 2))));
    });
    const FACE_TOP_Q = {};
    for (let v = 1; v <= 6; v++) FACE_TOP_Q[v] = CUBE_ROTS.find(r => qRot(r, FACE_W[v])[2] > 0.99) || [1, 0, 0, 0];
    const AXES6 = [[0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0]];


    function simRoll(vals, opts = {}) {
      const n = vals.length, arena = !!opts.arena, bouncy = !!opts.bouncy || arena;
      const FRAMES = bouncy ? 82 : 72, SUB = 4, dt = 1 / (60 * SUB), I0 = 0.62;
      const GW = arena ? 6.4 : (n >= 4 ? 8.6 : 6.2), GH = arena ? 3.55 : (n >= 4 ? 4.8 : 3.6);
      const limX = GW - 1.08, limY = GH - 1.08;
      const sides = opts.sides || null;
      for (let attempt = 0; attempt < 14; attempt++) {
        const side = Math.random() < 0.5 ? 1 : -1;
        const dice = vals.map((_, i) => {
          const q0 = qNorm([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]);
          if (arena) {
            const sInfo = sides && sides[i] ? sides[i] : { lr: i % 2 === 0 ? -1 : 1, row: Math.floor(i / 2) === 0 ? 1 : -1 };
            if (sInfo.tx != null) {
              return {
                x: clp(sInfo.tx, -limX + 0.2, limX - 0.2),
                y: clp(limY - 0.12, -limY + 0.2, limY - 0.1),
                z: 3.35 + (i % 2) * 0.4 + Math.random() * 0.35,
                vx: -sInfo.tx * (0.45 + Math.random() * 0.35) + (Math.random() - 0.5) * 1.4,
                vy: -(4.0 + Math.random() * 2.1),
                vz: -3.6 - Math.random() * 1.8,
                wx: (Math.random() < 0.5 ? 1 : -1) * (13 + Math.random() * 11),
                wy: (Math.random() < 0.5 ? 1 : -1) * (13 + Math.random() * 11),
                wz: (Math.random() - 0.5) * 16,
                q: q0, lastHit: -20, frames: []
              };
            }
            return {
              x: clp(sInfo.lr * (limX - 0.15), -limX + 0.1, limX - 0.1),
              y: clp(sInfo.row * (1.35 + Math.random() * 0.55), -limY + 0.2, limY - 0.2),
              z: 3.5 + (i % 2) * 0.45 + Math.random() * 0.4,
              vx: -sInfo.lr * (4.6 + Math.random() * 2.1),
              vy: -sInfo.row * (1.2 + Math.random() * 1.1) + (Math.random() - 0.5) * 1.3,
              vz: -4.2 - Math.random() * 2.2,
              wx: (Math.random() < 0.5 ? 1 : -1) * (13 + Math.random() * 11),
              wy: (Math.random() < 0.5 ? 1 : -1) * (13 + Math.random() * 11),
              wz: (Math.random() - 0.5) * 16,
              q: q0, lastHit: -20, frames: []
            };
          }
          if (n >= 4) {
            const lr = i % 2 === 0 ? -1 : 1, row = Math.floor(i / 2) === 0 ? -1 : 1;
            return {
              x: lr * (5.2 + Math.random() * 0.9),
              y: row * (1.85 + Math.random() * 0.55),
              z: 2.95 + i * 0.36 + Math.random() * 0.35,
              vx: -lr * (4.6 + Math.random() * 2.0),
              vy: -row * (1.1 + Math.random() * 1.1) + (Math.random() - 0.5) * 1.2,
              vz: -3.0 - Math.random() * 1.6,
              wx: (Math.random() < 0.5 ? 1 : -1) * (12 + Math.random() * 11),
              wy: (Math.random() < 0.5 ? 1 : -1) * (12 + Math.random() * 11),
              wz: (Math.random() - 0.5) * 16,
              q: q0, lastHit: -20, frames: []
            };
          }
          const spread = (i - (n - 1) * 0.5) * 1.62;
          return {
            x: clp(side * (3.5 + Math.random() * 0.6) + spread * 0.32, -limX + 0.2, limX - 0.2),
            y: clp(-1.95 + spread * 0.52 + (Math.random() - 0.5) * 0.28, -limY + 0.2, limY - 0.2),
            z: 3.15 + i * 0.42 + Math.random() * 0.35,
            vx: -side * (7.6 + Math.random() * 2.4) + (Math.random() - 0.5) * 1.4,
            vy: 3.8 + Math.random() * 2.1 - spread * 0.45,
            vz: -3.2 - Math.random() * 1.8,
            wx: (Math.random() < 0.5 ? 1 : -1) * (12 + Math.random() * 11),
            wy: (Math.random() < 0.5 ? 1 : -1) * (12 + Math.random() * 11),
            wz: (Math.random() - 0.5) * 16,
            q: q0, lastHit: -20, frames: []
          };
        });
        const events = [];
        let lastClack = -20;
        const totalSub = FRAMES * SUB;
        for (let st = 0; st < totalSub; st++) {
          const tail = st > totalSub * 0.62;
          for (let i = 0; i < n; i++) {
            const d = dice[i];
            d.vz -= 52 * dt;
            d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
            const dq = qMul([0, d.wx, d.wy, d.wz], d.q);
            d.q = qNorm([d.q[0] + 0.5 * dt * dq[0], d.q[1] + 0.5 * dt * dq[1], d.q[2] + 0.5 * dt * dq[2], d.q[3] + 0.5 * dt * dq[3]]);

            let penMax = 0, rx = 0, ry = 0, rz = 0, cnt = 0;
            for (let k = 0; k < 8; k++) {
              const r = qRot(d.q, CORNERS[k]), cz = d.z + r[2] - RAD;
              if (cz < 0) {
                if (-cz > penMax) penMax = -cz;
                rx += r[0]; ry += r[1]; rz += r[2] - RAD; cnt++;
              }
            }
            if (cnt > 0) {
              rx /= cnt; ry /= cnt; rz /= cnt;
              d.z += penMax;
              const vcx = d.vx + (d.wy * rz - d.wz * ry), vcy = d.vy + (d.wz * rx - d.wx * rz), vcz = d.vz + (d.wx * ry - d.wy * rx);
              if (vcz < 0) {
                const imp = -vcz, rest = tail ? (bouncy ? 0.14 : 0.08) : imp > 2.2 ? (bouncy ? 0.68 : 0.5) : imp > 0.9 ? (bouncy ? 0.48 : 0.32) : (bouncy ? 0.2 : 0.1);
                const Jn = (1 + rest) * imp / (1 + (rx * rx + ry * ry) / I0);
                d.vz += Jn;
                d.wx += (ry * Jn) / I0; d.wy -= (rx * Jn) / I0;
                const vts = Math.hypot(vcx, vcy);
                if (vts > 1e-4) {
                  const mu = tail ? 0.42 : 0.23, Jt = Math.min(mu * Jn, vts / (1 + (rz * rz) / I0));
                  const jx = (-vcx / vts) * Jt, jy = (-vcy / vts) * Jt;
                  d.vx += jx; d.vy += jy;
                  d.wx += (ry * 0 - rz * jy) / I0; d.wy += (rz * jx - rx * 0) / I0; d.wz += (rx * jy - ry * jx) / I0;
                }
                if (imp > 0.72 && st - d.lastHit >= 11) {
                  d.lastHit = st;
                  events.push({ f: st / SUB, x: d.x + rx, y: d.y + ry, v: clp(imp / 11.5, 0.1, 1.15), kind: 'wood' });
                }
              }
              if (tail || (Math.hypot(d.vx, d.vy, d.vz) < 2.4 && Math.hypot(d.wx, d.wy, d.wz) < 6.5)) {
                let best = [0, 0, 1], bz = -2;
                for (let a = 0; a < 6; a++) { const w = qRot(d.q, AXES6[a]); if (w[2] > bz) { bz = w[2]; best = w; } }
                const kA = tail ? 46 : 22;
                d.wx += best[1] * kA * dt; d.wy -= best[0] * kA * dt;
                const dmp = tail ? 0.92 : 0.975;
                d.wx *= dmp; d.wy *= dmp; d.wz *= (tail ? 0.93 : 0.985);
                d.vx *= (tail ? 0.93 : 0.985); d.vy *= (tail ? 0.93 : 0.985);
              }
            }

            if (Math.abs(d.x) > limX) {
              const s = Math.sign(d.x); d.x = s * limX;
              if (d.vx * s > 0) { d.vx = -d.vx * 0.5; d.wz += d.vy * 0.2 * s; }
            }
            if (Math.abs(d.y) > limY) {
              const s = Math.sign(d.y); d.y = s * limY;
              if (d.vy * s > 0) { d.vy = -d.vy * 0.5; d.wz -= d.vx * 0.2 * s; }
            }
            d.vx *= 0.9985; d.vy *= 0.9985; d.wx *= 0.998; d.wy *= 0.998; d.wz *= 0.998;
          }

          for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
            const a = dice[i], b = dice[j];
            const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, dist = Math.hypot(dx, dy, dz), minD = 2.15;
            if (dist < minD && dist > 1e-4) {
              const nx = dx / dist, ny = dy / dist, nz = dz / dist, push = (minD - dist) * 0.52;
              a.x -= nx * push; a.y -= ny * push; a.z = Math.max(1, a.z - nz * push);
              b.x += nx * push; b.y += ny * push; b.z = Math.max(1, b.z + nz * push);
              const rvx = b.vx - a.vx, rvy = b.vy - a.vy, rvz = b.vz - a.vz, vn = rvx * nx + rvy * ny + rvz * nz;
              if (vn < 0) {
                const J = -(1 + (bouncy ? 0.78 : 0.6)) * vn * 0.5;
                a.vx -= nx * J; a.vy -= ny * J; a.vz -= nz * J;
                b.vx += nx * J; b.vy += ny * J; b.vz += nz * J;
                a.wz += (nx * rvy - ny * rvx) * 0.35; b.wz -= (nx * rvy - ny * rvx) * 0.35;
                if (-vn > 1.1 && st - lastClack >= 14) {
                  lastClack = st;
                  events.push({ f: st / SUB, x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5, v: clp(-vn / 9.5, 0.18, 1.1), kind: 'clack' });
                }
              }
            }
          }
          if (st % SUB === SUB - 1) dice.forEach(d => d.frames.push({ x: d.x, y: d.y, z: d.z, q: d.q.slice() }));
        }

        let ok = true;
        const minSep = arena ? 2.85 : (n >= 4 ? 3.05 : 2.15);
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
          if (Math.hypot(dice[i].x - dice[j].x, dice[i].y - dice[j].y) < minSep) ok = false;
        }
        const tracks = dice.map((d, idx) => {
          const qEnd = d.frames[d.frames.length - 1].q, fw = FACE_W[vals[idx]];
          const cands = CUBE_ROTS.map(r => ({ r, z: qRot(qMul(qEnd, r), fw)[2] })).sort((a, b) => b.z - a.z);
          if (cands[0].z < 0.97) ok = false;
          const top4 = cands.filter(c => c.z >= cands[0].z - 0.02);
          const qFix = top4[Math.floor(Math.random() * top4.length)].r;
          const qFlat = (() => {
            const qf = qMul(qEnd, qFix), w = qRot(qf, fw);
            const ang = Math.acos(clp(w[2], -1, 1));
            if (ang < 1e-4) return qf;
            const ax = w[1], ay = -w[0], al = Math.hypot(ax, ay) || 1;
            return qNorm(qMul(qAxis(ax / al, ay / al, 0, ang), qf));
          })();
          const F = d.frames.length;
          const frames = d.frames.map((fr, k) => {
            const qr = qMul(fr.q, qFix);
            const blend = k >= F - 8 ? (k - (F - 8)) / 7 : 0;
            return { x: fr.x, y: fr.y, z: blend > 0 ? fr.z * (1 - blend) + 1.0 * blend : fr.z, q: blend > 0 ? qSlerp(qr, qFlat, blend) : qr };
          });
          return frames;
        });
        if (ok || attempt === 13) return { tracks, events, frames: FRAMES };
      }
    }

    const CAM = [0, -4.7, 19.2], CAM_D = Math.hypot(CAM[0], CAM[1], CAM[2]);
    const UZ = [CAM[0] / CAM_D, CAM[1] / CAM_D, CAM[2] / CAM_D], UX = [1, 0, 0];
    const UY = [UZ[1] * UX[2] - UZ[2] * UX[1], UZ[2] * UX[0] - UZ[0] * UX[2], UZ[0] * UX[1] - UZ[1] * UX[0]];
    const L1 = (() => { const v = [-0.48, -0.34, 0.81]; const L = Math.hypot(...v); return v.map(x => x / L); })();

    function makeProj(W, H, unitOverride, cyRatio = 0.455, cxOverride = null, cyOverride = null) {
      const unit = unitOverride || Math.min((W * 0.62) / (5.4 * 2), (H * 0.55) / (3.25 * 2)) * 0.5;
      const focal = CAM_D * unit;
      const cx = cxOverride != null ? cxOverride : W * 0.5;
      const cy = cyOverride != null ? cyOverride : H * cyRatio;
      const proj = (x, y, z) => {
        const dx = x - CAM[0], dy = y - CAM[1], dz = z - CAM[2];
        const dep = -(dx * UZ[0] + dy * UZ[1] + dz * UZ[2]);
        const s = focal / Math.max(2, dep);
        return [cx + (dx * UX[0] + dy * UX[1] + dz * UX[2]) * s, cy - (dx * UY[0] + dy * UY[1] + dz * UY[2]) * s, dep, s];
      };
      return { proj, unit, cx, cy };
    }

    function drawDieShadow(c, P, st, sc = 1) {
      const { proj } = P, h = Math.max(0, st.z - 1);
      c.save();
      const [bx, by, , bs] = proj(st.x + 0.24 * (h + 0.32), st.y - 0.28 * (h + 0.32), 0);
      const rx = bs * sc * (1.02 + h * 0.12), ry = rx * 0.84;
      const a = 0.26 / (1 + h * 0.45);
      c.fillStyle = `rgba(51, 64, 44, ${a.toFixed(3)})`;
      c.beginPath(); c.ellipse(bx, by, rx, ry, 0, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    function drawDie3D(c, P, st, sc = 1, palIdx = 4) {
      const { proj, unit } = P, { x, y, z, q } = st, pal = palOf(palIdx);
      const cz = (z - 1) * sc + sc;
      const vis = [];
      for (let k = 0; k < QUADS.length; k++) {
        const Q = QUADS[k], nw = qRot(q, Q.n), cw = qRot(q, Q.c);
        const wx = x + cw[0] * sc, wy = y + cw[1] * sc, wz = cz + cw[2] * sc;
        const vx = CAM[0] - wx, vy = CAM[1] - wy, vz = CAM[2] - wz;
        if (nw[0] * vx + nw[1] * vy + nw[2] * vz <= 0) continue;
        const dep = Math.hypot(vx, vy, vz);
        const sp = Q.pts.map(pt => { const w = qRot(q, pt); return proj(x + w[0] * sc, y + w[1] * sc, cz + w[2] * sc); });
        const diff = Math.max(0, nw[0] * L1[0] + nw[1] * L1[1] + nw[2] * L1[2]);
        const sky = Math.max(0, nw[2]) * 0.25;
        const tone = diff * 0.8 + sky;
        let col = tone > 0.62 ? pal.hi : tone > 0.24 ? pal.mid : pal.lo;
        if (!Q.face && tone > 0.56) {
          const vl = dep || 1, hx = L1[0] + vx / vl, hy = L1[1] + vy / vl, hz = L1[2] + vz / vl, hl = Math.hypot(hx, hy, hz) || 1;
          const spec = Math.pow(Math.max(0, (nw[0] * hx + nw[1] * hy + nw[2] * hz) / hl), 18);
          if (spec > 0.46) col = pal.gleam;
        }
        vis.push({ sp, dep, col, face: Q.face });
      }
      const quad = (pa, s) => { pa.moveTo(s[0][0], s[0][1]); pa.lineTo(s[1][0], s[1][1]); pa.lineTo(s[2][0], s[2][1]); pa.lineTo(s[3][0], s[3][1]); pa.closePath(); };
      const ring = (pa, pts) => { for (let m = 0; m < pts.length; m++) { const w = qRot(q, pts[m]), [px, py] = proj(x + w[0] * sc, y + w[1] * sc, cz + w[2] * sc); if (m === 0) pa.moveTo(px, py); else pa.lineTo(px, py); } pa.closePath(); };
      c.save();
      c.lineJoin = 'round';
      const all = new Path2D(); vis.forEach(V => quad(all, V.sp));
      c.strokeStyle = '#1f281a'; c.lineWidth = Math.max(2.6, unit * 0.175 * sc); c.stroke(all);
      const byCol = new Map(); vis.forEach(V => { let pa = byCol.get(V.col); if (!pa) byCol.set(V.col, pa = new Path2D()); quad(pa, V.sp); });
      c.lineWidth = 0.95; byCol.forEach((pa, col) => { c.fillStyle = col; c.fill(pa); c.strokeStyle = col; c.stroke(pa); });
      const pRim = new Path2D(), pRim1 = new Path2D(), pIn = new Path2D(), pIn1 = new Path2D(), pDot = new Path2D(); let has1 = false, hasN = false, hasDot = false;
      vis.forEach(V => { if (!V.face) return; PIPS[V.face].forEach(pp => { if (pp.red) { has1 = true; ring(pRim1, pp.ring); ring(pIn1, pp.rim); } else { hasN = true; ring(pRim, pp.ring); ring(pIn, pp.rim); } if (pp.dot.length) { hasDot = true; ring(pDot, pp.dot); } }); });
      if (hasN) { c.fillStyle = pal.pipRim; c.fill(pRim); c.fillStyle = pal.pip; c.fill(pIn); }
      if (has1) { c.fillStyle = pal.pip1Rim; c.fill(pRim1); c.fillStyle = pal.pip1; c.fill(pIn1); }
      if (hasDot) { c.fillStyle = pal.pipHi; c.fill(pDot); }
      c.restore();
    }

    function renderMiniDie(cvEl, q, z, palIdx) {
      const W = cvEl.clientWidth || 68, H = cvEl.clientHeight || 68;
      const dpr = Math.min(3, Math.max(2, (window.devicePixelRatio || 1) * Math.max(1, UI.k || 1)));
      if (cvEl.width !== Math.round(W * dpr) || cvEl.height !== Math.round(H * dpr)) { cvEl.width = Math.round(W * dpr); cvEl.height = Math.round(H * dpr); }
      const c = cvEl.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const P = makeProj(W, H, Math.min(W, H) * 0.305, 0.56);
      const st = { x: 0, y: 0, z, q };
      drawDieShadow(c, P, st, 1);
      drawDie3D(c, P, st, 1, palIdx);
    }

    function drawThumb(el, faceVal, palIdx = 4) {
      if (!el) return;
      let mc = el.querySelector('canvas.die3d-m');
      if (!mc) { el.innerHTML = '<canvas class="die3d-m"></canvas>'; mc = el.firstElementChild; }
      const q = qNorm(qMul(qAxis(0, 0, 1, 0.34), FACE_TOP_Q[faceVal] || FACE_TOP_Q[1]));
      renderMiniDie(mc, q, 1, palIdx);
    }

    async function rollMini(el, faceVal, palIdx = 4, durMs = 540, guardFn) {
      if (!el) return;
      let mc = el.querySelector('canvas.die3d-m');
      if (!mc) { el.innerHTML = '<canvas class="die3d-m"></canvas>'; mc = el.firstElementChild; }
      const qEnd = qNorm(qMul(qAxis(0, 0, 1, 0.34), FACE_TOP_Q[faceVal] || FACE_TOP_Q[1]));
      if (reduced || durMs <= 40) { renderMiniDie(mc, qEnd, 1, palIdx); return; }
      const ax = (Math.random() < 0.5 ? 1 : -1) * (0.6 + Math.random() * 0.4);
      const ay = (Math.random() < 0.5 ? 1 : -1) * (0.6 + Math.random() * 0.4);
      const az = (Math.random() - 0.5) * 0.6;
      const al = Math.hypot(ax, ay, az) || 1;
      const spinAxis = [ax / al, ay / al, az / al];
      const totalAng = Math.PI * (3.6 + Math.random() * 1.4);
      await new Promise(res => {
        let t0 = 0;
        const step = now => {
          if ((guardFn && !guardFn()) || !mc.isConnected) { res(); return; }
          if (!t0) t0 = now;
          const u = clp((now - t0) / durMs, 0, 1);
          const ease = 1 - Math.pow(1 - u, 3);
          const remAng = totalAng * (1 - ease);
          const q = qNorm(qMul(qAxis(spinAxis[0], spinAxis[1], spinAxis[2], remAng), qEnd));
          const z = u < 0.62 ? 1 + Math.sin((u / 0.62) * Math.PI) * 1.45
            : u < 0.88 ? 1 + Math.sin(((u - 0.62) / 0.26) * Math.PI) * 0.45 : 1;
          renderMiniDie(mc, q, z, palIdx);
          if (u < 1) requestAnimationFrame(step); else res();
        };
        requestAnimationFrame(step);
      });
    }

    function faceSrcOf(face) {
      return ICONS[face] || ICONS[(face || '').replace(/\uFE0F/g, '')] || '';
    }

    function appRectOf(el) {
      if (!el || !el.isConnected) return null;
      const ar = app.getBoundingClientRect(), r = el.getBoundingClientRect();
      if (r.width < 10 || r.height < 10) return null;
      if (UI.rot === 90) {
        return { x: r.top - ar.top, y: ar.right - r.right, w: r.height, h: r.width };
      }
      return { x: r.left - ar.left, y: r.top - ar.top, w: r.width, h: r.height };
    }

    let raf = 0, cv = null, hud = null, doneFn = null, resizeFn = null;
    function stop() {
      cancelAnimationFrame(raf); raf = 0;
      if (resizeFn) { window.removeEventListener('resize', resizeFn); resizeFn = null; }
      if (cv) { cv.remove(); cv = null; }
      if (hud) { hud.remove(); hud = null; }
      if (doneFn) { const fn = doneFn; doneFn = null; fn(); }
    }

    async function roll(g, vals, label, isTwin, spdMul, opts = {}) {
      stop();
      if (g) alive(g);
      const guard = opts.guard || (() => UI.g === g);
      const colors = opts.colors || vals.map(() => 4);
      const tags = opts.tags || null;
      const badge = opts.badge || null;
      const boundsEl = opts.boundsEl || null;
      const keepOnEnd = !!opts.keepOnEnd;
      const sim = simRoll(vals, { arena: !!boundsEl, bouncy: !!opts.bouncy, sides: opts.sides || null });

      cv = document.createElement('div'); cv.id = 'dice3d'; app.appendChild(cv);
      const spr = vals.map(() => { const e = document.createElement('canvas'); e.className = 'd3s'; cv.appendChild(e); return e; });
      hud = document.createElement('div'); hud.id = 'diceHud'; app.appendChild(hud);

      const fast = UI.speed === 'fast', qk = quick() && !opts.holdMs && !keepOnEnd;
      const rollMs = reduced ? 60 : (fast ? 580 : 1080) * Math.max(0.55, Math.min(1.2, spdMul || 1));
      const holdMs = keepOnEnd ? 180 : (opts.holdMs != null ? (reduced ? 300 : opts.holdMs) : (qk ? 240 : fast ? 420 : 780 * Math.max(0.7, spdMul || 1)));
      const outMs = keepOnEnd ? 0 : (reduced ? 60 : qk ? 110 : 190);
      const totalMs = rollMs + holdMs + outMs;
      const fired = new Uint8Array(sim.events.length);
      let endPlayed = false, hudBuilt = false;

      const buildHud = (states, P, W, H, box, noAnim = false) => {
        if (!hud) return;
        hud.innerHTML = '';
        if (tags && tags.length) {
          const minX = box ? box.x + 6 : 8, maxX = box ? box.x + box.w - 6 : W - 8;
          const minY = box ? box.y + 4 : 8, maxY = box ? box.y + box.h - 4 : H - 8;
          const els = states.map((st, k) => {
            const tg = tags[k]; if (!tg) return null;
            const [px, py, , ps] = P.proj(st.x, st.y, st.z);
            const el = document.createElement('div');
            el.className = noAnim ? 'dtag noanim' : 'dtag';
            el.style.setProperty('--s', tg.color || '#33402c');
            const src = faceSrcOf(tg.face);
            el.innerHTML = `${src ? `<img class="e" src="${src}" alt="" draggable="false">` : ''}<span class="dv">${tg.val}</span>`;
            hud.appendChild(el);
            const ew = el.offsetWidth || 64, eh = el.offsetHeight || 34;
            let tx = clp(px, minX + ew * 0.5, maxX - ew * 0.5);
            let ty = py - ps * 1.12;
            if (box && ty - eh < minY) {
              const belowY = py + ps * 1.15 + eh;
              if (belowY <= maxY) {
                ty = belowY;
              } else {
                const rightOk = px + ps * 1.2 + ew <= maxX;
                const leftOk = px - ps * 1.2 - ew >= minX;
                if (rightOk && (!leftOk || (maxX - px) >= (px - minX))) {
                  tx = px + ps * 1.22 + ew * 0.5;
                } else {
                  tx = px - ps * 1.22 - ew * 0.5;
                }
                tx = clp(tx, minX + ew * 0.5, maxX - ew * 0.5);
                ty = clp(py + eh * 0.5, minY + eh, maxY);
              }
            }
            return { el, ew, eh, x: tx, y: clp(ty, minY + eh, maxY) };
          }).filter(Boolean);
          els.sort((a, b) => a.y - b.y);
          for (let i = 1; i < els.length; i++) {
            for (let j = 0; j < i; j++) {
              const a = els[j], b = els[i];
              if (Math.abs(a.x - b.x) < (a.ew + b.ew) * 0.52 && Math.abs(a.y - b.y) < (a.eh + b.eh) * 0.56) {
                b.y = Math.min(maxY, a.y + b.eh + 4);
              }
            }
          }
          els.forEach(it => { it.el.style.left = `${it.x.toFixed(1)}px`; it.el.style.top = `${it.y.toFixed(1)}px`; });
        }
        if (badge) {
          let sx = 0, maxY = -1e9;
          for (let k = 0; k < states.length; k++) {
            const [px, py, , ps] = P.proj(states[k].x, states[k].y, states[k].z);
            sx += px; if (py + ps * 1.25 > maxY) maxY = py + ps * 1.25;
          }
          const el = document.createElement('div');
          el.id = 'diceBadge';
          if (isTwin) el.className = 'twin';
          const src = faceSrcOf(badge.face);
          el.innerHTML = `<span class="db-av" style="--s:${badge.color || '#33402c'}">${src ? `<img class="e" src="${src}" alt="" draggable="false">` : ''}</span>` +
            `<span class="db-who">${esc(badge.name || '')}</span>` +
            `<span class="db-num">${esc(badge.num || label || '')}</span>` +
            (badge.twin ? `<span class="db-tw">${esc(badge.twin)}</span>` : '');
          hud.appendChild(el);
          const ew = el.offsetWidth || 160, eh = el.offsetHeight || 58;
          const bx = clp(sx / states.length, ew * 0.5 + 10, W - ew * 0.5 - 10);
          const by = clp(maxY + 12, 10, H - eh - 10);
          el.style.left = `${bx.toFixed(1)}px`;
          el.style.top = `${by.toFixed(1)}px`;
        }
      };

      let half = null, halfKey = '';
      const renderFrame = (f0, f1, ft, dieSc, op, showHudNow, noAnim = false) => {
        if (!cv || !cv.isConnected) return null;
        const W = app.clientWidth || 640, H = app.clientHeight || 360;
        const box = boundsEl ? appRectOf(boundsEl) : null;
        const P = box
          ? makeProj(W, H, Math.min(box.w / 7.8, box.h / 4.8) * 0.56, 0.54, box.x + box.w * 0.5, box.y + box.h * 0.52)
          : makeProj(W, H);
        const key = W + 'x' + H + (box ? `${box.x},${box.y},${box.w},${box.h}` : '');
        if (key !== halfKey) { halfKey = key; half = sim.tracks.map(tr => { let m = 0; tr.forEach(s => { const ps = P.proj(s.x, s.y, s.z)[3]; if (ps > m) m = ps; }); return Math.ceil(m * 2.4) + 6; }); }
        cv.style.opacity = op;
        if (hud) hud.style.opacity = op;
        const dpr = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
        const states = sim.tracks.map(tr => {
          const a = tr[f0], b = tr[f1];
          return { x: a.x + (b.x - a.x) * ft, y: a.y + (b.y - a.y) * ft, z: a.z + (b.z - a.z) * ft, q: ft > 0 ? qSlerp(a.q, b.q, ft) : a.q };
        });
        const order = states.map((st, idx) => ({ idx, dep: Math.hypot(CAM[0] - st.x, CAM[1] - st.y, CAM[2] - st.z) })).sort((p, q) => q.dep - p.dep);
        order.forEach(({ idx }, z) => {
          const st = states[idx], e = spr[idx], h = half[idx], S = h * 2, [px, py] = P.proj(st.x, st.y, st.z);
          if (e.width !== Math.round(S * dpr)) { e.width = e.height = Math.round(S * dpr); e.style.width = e.style.height = S + 'px'; }
          const ox = px - h, oy = py - h;
          e.style.transform = `translate(${ox.toFixed(1)}px,${oy.toFixed(1)}px)`; e.style.zIndex = z;
          const c = e.getContext('2d');
          c.setTransform(dpr, 0, 0, dpr, -ox * dpr, -oy * dpr);
          c.clearRect(ox, oy, S, S);
          c.save();
          if (box) { c.beginPath(); c.rect(box.x, box.y, box.w, box.h); c.clip(); }
          drawDieShadow(c, P, st, dieSc);
          drawDie3D(c, P, st, dieSc, colors[idx]);
          c.restore();
        });
        if (showHudNow) buildHud(states, P, W, H, box, noAnim);
        return { states, P, W, H, box };
      };

      if (reduced) SFX.play('diceEnd', isTwin);

      const gaps = []; let prevNow = 0;
      await new Promise(res => {
        doneFn = res;
        let t0 = 0, lastNow = 0;
        const step = now => {
          if (!guard() || !cv || !cv.isConnected) { stop(); return; }
          try {
            if (!t0) { t0 = now; lastNow = now; }
            if (opts.pauseCheck && opts.pauseCheck()) {
              t0 += Math.max(0, now - lastNow); lastNow = now;
              cv.style.visibility = 'hidden'; if (hud) hud.style.visibility = 'hidden';
              raf = requestAnimationFrame(step); return;
            }
            lastNow = now;
            cv.style.visibility = ''; if (hud) hud.style.visibility = '';
            const el = Math.max(0, now - t0);
            if (prevNow && el < rollMs && !document.hidden) gaps.push(now - prevNow); prevNow = now;

            const fPos = reduced ? sim.frames - 1 : clp((el / rollMs) * (sim.frames - 1), 0, sim.frames - 1);
            const f0 = Math.floor(fPos), f1 = Math.min(sim.frames - 1, f0 + 1), ft = fPos - f0;

            if (!reduced) {
              for (let k = 0; k < sim.events.length; k++) {
                if (!fired[k] && fPos >= sim.events[k].f) {
                  fired[k] = 1;
                  SFX.play('diceBounce', sim.events[k]);
                }
              }
            }
            if (!endPlayed && el >= rollMs) {
              endPlayed = true;
              if (!reduced) SFX.play('diceEnd', isTwin, true);
            }

            const outT = outMs > 0 && el > rollMs + holdMs ? clp((el - rollMs - holdMs) / outMs, 0, 1) : 0;
            const outEase = outT * outT;
            const dieSc = 1 - 0.58 * outEase;
            const op = outT > 0 ? (1 - outEase).toFixed(3) : '1';
            const needHud = !hudBuilt && el >= rollMs * 0.94;
            if (needHud) hudBuilt = true;
            renderFrame(f0, f1, ft, dieSc, op, needHud);

            if (el < totalMs) {
              raf = requestAnimationFrame(step);
            } else if (keepOnEnd) {
              const needFirst = !hudBuilt; hudBuilt = true;
              renderFrame(sim.frames - 1, sim.frames - 1, 0, 1, '1', needFirst, true);
              resizeFn = () => { if (guard() && cv && cv.isConnected) renderFrame(sim.frames - 1, sim.frames - 1, 0, 1, '1', true, true); else stop(); };
              window.addEventListener('resize', resizeFn);
              raf = 0;
              if (doneFn) { const fn = doneFn; doneFn = null; fn(); }
            } else {
              stop();
            }
          } catch (err) {
            console.error(err);
            stop();
          }
        };
        raf = requestAnimationFrame(step);
      });
      if (gaps.length >= 6) { gaps.sort((a, b) => a - b); last.fps = 1000 / gaps[Math.floor(gaps.length / 2)]; last.n = vals.length; } else last.fps = 0;
      if (g) alive(g);
    }
    const last = { fps: 0, n: 0 };

    const STILL = new Map();
    function still(faceVal, palIdx = 4, icon) {
      const key = (icon ? 'i' : 's') + palIdx + '_' + faceVal; let u = STILL.get(key); if (u) return u;
      const S = 68, dpr = 2.5, cvs = document.createElement('canvas'); cvs.width = cvs.height = Math.round(S * dpr);
      const c = cvs.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const P = icon ? makeProj(S, S, S * 0.29, 0.585) : makeProj(S, S, S * 0.305, 0.56);
      const st = { x: 0, y: 0, z: 1, q: qNorm(qMul(qAxis(0, 0, 1, 0.34), FACE_TOP_Q[faceVal] || FACE_TOP_Q[1])) };
      if (!icon) drawDieShadow(c, P, st, 1);
      drawDie3D(c, P, st, 1, palIdx);
      u = cvs.toDataURL('image/png'); STILL.set(key, u); return u;
    }

    async function test(host) {
      const box = document.createElement('div'); box.id = 'dice3d'; box.style.opacity = '.01'; host.appendChild(box);
      const med = a => a.sort((p, q) => p - q)[a.length >> 1];
      const run = (n, draw) => new Promise(res => { const g = []; let prev = 0, k = 0; const f = now => { if (document.hidden || !box.isConnected) return res(0); if (prev) g.push(now - prev); prev = now; if (draw) draw(k); if (++k > n) res(med(g)); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
      try {
        const base = await run(20); if (!base) return null;
        const sim = simRoll([3, 5], {}), W = host.clientWidth || 640, H = host.clientHeight || 360, P = makeProj(W, H), dpr = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
        const sp = sim.tracks.map(tr => { const h = Math.ceil(Math.max(...tr.map(s => P.proj(s.x, s.y, s.z)[3])) * 2.4) + 6, e = document.createElement('canvas'); e.className = 'd3s'; e.width = e.height = Math.round(h * 2 * dpr); e.style.width = e.style.height = h * 2 + 'px'; box.appendChild(e); return { tr, h, e, c: e.getContext('2d') }; });
        const ms = await run(45, k => sp.forEach(({ tr, h, e, c }, i) => { const st = tr[Math.min(tr.length - 1, Math.floor(k * (tr.length - 1) / 45))], [x, y] = P.proj(st.x, st.y, st.z), ox = x - h, oy = y - h;
          e.style.transform = `translate(${ox.toFixed(1)}px,${oy.toFixed(1)}px)`; c.setTransform(dpr, 0, 0, dpr, -ox * dpr, -oy * dpr); c.clearRect(ox, oy, h * 2, h * 2); drawDieShadow(c, P, st, 1); drawDie3D(c, P, st, 1, i); }));
        return ms ? !(ms > 34 && ms > base * 1.3) : null;
      } finally { box.remove(); }
    }

    return { roll, drawThumb, rollMini, stop, last, still, test };
  })();
  ICONS['🎲'] = DICE3D.still(5, 4, true); document.querySelectorAll('img.e').forEach(im => { if (im.alt === '🎲') im.src = ICONS['🎲']; });

  const D3 = 'ttm-d3', use3D = () => store.get(D3) !== '0';
  let d3slowN = 0;
  const d3check = () => {
    const f = DICE3D.last.fps; DICE3D.last.fps = 0;
    if (store.get(D3) || !f || document.hidden) return;
    if (f >= 30) store.set(D3, '1'); else if (++d3slowN >= 2) store.set(D3, '0');
  };
  async function d3first() {
    let slow = 0;
    while (!store.get(D3)) {
      await new Promise(r => setTimeout(r, slow ? 700 : 1200));
      if (UI.g || UI.opening) return;
      const ok = document.hidden || store.get(D3) ? null : await DICE3D.test(app);
      if (ok == null || UI.g || UI.opening) continue;
      if (ok) store.set(D3, '1'); else if (++slow >= 2) store.set(D3, '0');
    }
  }
  function waitList(root) {
    return new Promise(res => {
      root.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => {
        root.querySelectorAll('[data-v]').forEach(x => { x.disabled = true; });
        res(b.dataset.v);
      }, { once: true }));
    });
  }

  const PAIR_P = 0.6;
  const VOC = n => { if (!n) return ''; const c = n.charCodeAt(n.length - 1) - 0xAC00; return n + (c >= 0 && c < 11172 && c % 28 ? '아' : '야'); };
  const fillLine = (l, vars) => l.replace(/\{(장소|도토리|상대야|상대|색|선두|꼴찌|남은|도둑|등)\}/g, (_, k) => k === '상대야' ? VOC(vars.상대) : vars[k] ?? '');
  const PLACE_P = 0.35, CARD_P = 0.65, PLACE_TAGS = new Set(['buy', 'festBuy', 'buyWood', 'payToll', 'tollSmall', 'home', 'pgBuy', 'pgHome']);
  const DECK = (() => { const K = 'ttm-deck'; let m = {}, r = {}, n = 0, dirty = 0;
    try { const v = JSON.parse(store.get(K) || 'null'); if (v && v.m && Object.keys(v.m).length < 40000) { m = v.m; r = v.r || {}; n = v.n || 0; } } catch (e) {}
    const h = t => { let x = 2166136261; for (let i = 0; i < t.length; i++) x = Math.imul(x ^ t.charCodeAt(i), 16777619); return (x >>> 0).toString(36); };
    const save = () => { if (!dirty || UI.wiped) return; dirty = 0; store.set(K, JSON.stringify({ m, r, n })); };
    addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
    return { save, pick(arr) { if (!arr || !arr.length) return '';
      const ks = arr.map(h), pk = h(ks.join('.')); let c = arr.filter((a, i) => (m[ks[i]] || 0) <= (r[pk] || 0));
      if (!c.length) { r[pk] = n; c = arr; const last = Math.max(...ks.map(k => m[k] || 0)); if (arr.length > 1) c = arr.filter((a, i) => (m[ks[i]] || 0) < last); }
      const x = c[Math.floor(Math.random() * c.length)]; m[h(x)] = ++n; if (++dirty >= 20) save(); return x; } };
  })();
  const TIC_RE = { tiger: /어흥|크르릉|하하/, rabbit: /깡충|지롱|헤헤|(^|[^가-힣])힝/, turtle: /엉금|느릿/, squirrel: /쪼르르|히히/, fox: /후후/, raccoon: /찍찍|(^|[^가-힣])찍(?![가-힣])/, beaver: /깍깍|(^|[^가-힣])깍(?![가-힣])/, sparrow: /짹/ };
  const TIC_GAP = 5, ticN = {};
  const avoidTic = (key, arr) => { const re = TIC_RE[key]; if (!arr || !re || (ticN[key] ?? TIC_GAP) >= TIC_GAP) return arr; const a = arr.filter(l => !re.test(l)); return a.length ? a : arr; };
  const noteTic = (key, line) => { const re = TIC_RE[key]; if (!re || !line) return; ticN[key] = re.test(line) ? 0 : (ticN[key] ?? TIC_GAP) + 1; };
  const freshPick = (arr, rec) => { const f = (arr || []).filter(l => !rec.includes(l)); return f.length ? DECK.pick(f) : ''; };
  function pairPick(key, toKey, tag, rec, keep = null) {
    const arr = toKey && PAIRS[key] && PAIRS[key][toKey] && PAIRS[key][toKey][tag];
    if (!arr || !arr.length || Math.random() >= PAIR_P) return '';
    const fresh = arr.filter(l => !rec.includes(l) && (!keep || keep(l))); if (!fresh.length) return '';
    return DECK.pick(avoidTic(key, fresh));
  }
  const WATCH_KIND = { brick: /벽돌|기둥|지었|짓|지을|지으|튼튼|층|둥지|집|지붕|늑대/, mono: /(?<![반깜짝])짝[ 을이꿍도]|같은 색|색깔|두 곳|나란히/, card: /카드|상자|행운|운이 좋|(?<!기)운 좋|뽑/ };
  const DODGE_KIND = { ahead: /코앞|바로 앞|딱 앞에서|앞에서 (딱 )?멈|멈췄|멈춘|멈추|한 칸만 더|한 걸음만 더|한 번만 더|하나만 더|앞이었|앞까지|문턱 앞|안 들렀|구경만/, passed: /넘어갔|넘었|넘어|건너뛰|지나갔|지나왔|지나간|지나가|지나쳤|지나쳐|통과|스쳤|비켜 갔|비켜 가|비켜 날|비켰|휙|쌩|그냥 가|그냥 갔|빠져나|돌아갔|돌았다/ };
  const dodgeKeep = dk => { const own = DODGE_KIND[dk], other = DODGE_KIND[dk === 'ahead' ? 'passed' : 'ahead']; return l => own.test(l) || !other.test(l); };
  const kindKeep = kind => { const own = WATCH_KIND[kind], any = Object.values(WATCH_KIND); return l => (own && own.test(l)) || !any.some(re => re.test(l)); };
  const CELL_TAGS = new Set(['payToll', 'tollSmall', 'bigToll', 'getToll', 'letGo', 'letThanks', 'acquire', 'acquired']);
  const HOUSE_RE = /집|지붕|기둥|벽돌|지푸라기|둥지|창문|창밖|창가|마당|정원|(?<!새)벽|커튼|화분|장식|계단|지었|지은|짓길|지어 둔/;
  function cellBad(pl, tag) {
    const g = UI.g; if (!g || !CELL_TAGS.has(tag) || !g.P[g.cur]) return null;
    const i = g.P[g.cur].pos; if (!B[i]) return null;
    return B[i].t === 'pg' ? HOUSE_RE : null;
  }
  const KW = t => t.replace(/\{[^}]*\}/g, ' ').split(/[^가-힣]+/).filter(w => w.length >= 2).map(w => w.slice(0, 2));
  const TIC = {};
  function ticsOf(pl) {
    if (TIC[pl.key]) return TIC[pl.key];
    const cnt = {}; let n = 0;
    for (const arr of Object.values(pl.c.lines)) if (Array.isArray(arr)) for (const l of arr) if (typeof l === 'string') { n++; for (const w of new Set(KW(l))) cnt[w] = (cnt[w] || 0) + 1; }
    return TIC[pl.key] = new Set(Object.keys(cnt).filter(w => cnt[w] > n * 0.04));
  }
  const saidOf = pl => (UI.said || (UI.said = {}))[pl.key] || (UI.said[pl.key] = new Set());
  const OPEN_TAGS = new Set(['tease', 'comfort', 'rpsAsk']), REPLY_TAGS = new Set(['retort', 'thanks', 'rpsOk']);
  function pickLine(pl, tag, vars = {}) {
    const t = pickLine1(pl, tag, vars); noteTic(pl.key, t);
    if (t) { const tc = ticsOf(pl), sd = saidOf(pl); for (const w of KW(t)) if (!tc.has(w)) sd.add(w); }
    return t;
  }
  function pickLine1(pl, tag, vars = {}) {
    if (UI.g && UI.g.multi) return '';
    const rec = UI.recent[pl.key] || (UI.recent[pl.key] = []);
    const toKey = vars.to != null && vars.to >= 0 && UI.g && UI.g.P[vars.to] ? UI.g.P[vars.to].key : null;
    const bad0 = cellBad(pl, tag);
    let keep = bad0 ? l => !bad0.test(l) : tag === 'watch' && vars.kind ? kindKeep(vars.kind) : (tag === 'dodge' || tag === 'ownerMiss') && vars.dk ? dodgeKeep(vars.dk) : null;
    if (vars.noCall) { const k0 = keep; keep = l => (!k0 || k0(l)) && !/^\{상대/.test(l); }
    const lo = UI.lastOpen || (UI.lastOpen = {});
    let noPair = false;
    if (REPLY_TAGS.has(tag) && toKey) {
      const o = lo[toKey + '>' + pl.key]; delete lo[toKey + '>' + pl.key];
      if (o && performance.now() - o.at < 10000) {
        const r = o.raw && PAIR_REPLY[toKey] && PAIR_REPLY[toKey][pl.key] && PAIR_REPLY[toKey][pl.key][o.raw];
        if (r) { rec.push(r); if (rec.length > 5) rec.shift(); return fillLine(r, vars); }
        const gr = !o.raw && o.gen && GEN_REPLY[toKey] && GEN_REPLY[toKey][o.gen] && GEN_REPLY[toKey][o.gen][pl.key];
        if (gr) { rec.push(gr); if (rec.length > 5) rec.shift(); return fillLine(gr, vars); }
        if (!o.raw) noPair = true;
      }
    }
    const pl2 = noPair ? '' : pairPick(pl.key, toKey, tag, rec, keep);
    if (OPEN_TAGS.has(tag) && toKey) lo[pl.key + '>' + toKey] = { raw: pl2 || '', at: performance.now() };
    if (pl2) { rec.push(pl2); if (rec.length > 5) rec.shift(); return fillLine(pl2, vars); }
    let ex = '';
    if (vars.card) { if (vars.cardOnly || Math.random() < CARD_P) ex = freshPick(avoidTic(pl.key, (CARD_LINES[pl.key] || {})[vars.card]), rec); if (!ex && vars.cardOnly) return ''; }
    else if (vars.장소 && PLACE_TAGS.has(tag) && Math.random() < PLACE_P) ex = freshPick(avoidTic(pl.key, (PLACE_LINES[pl.key] || {})[vars.장소]), rec);
    else if (tag === 'placeWatch') { ex = freshPick(avoidTic(pl.key, (PLACE_WATCH[pl.key] || {})[vars.장소]), rec); if (!ex) return ''; }
    const og = OPEN_TAGS.has(tag) && toKey && lo[pl.key + '>' + toKey];
    if (ex) { if (og) og.gen = ex; rec.push(ex); if (rec.length > 5) rec.shift(); return fillLine(ex, vars); }
    const arr = pl.c.lines[tag]; if (!arr) return '';
    const ok = keep ? arr.filter(keep) : arr, base = ok.length ? ok : arr;
    let pool = base.filter(l => !rec.includes(l)); if (!pool.length) pool = base;
    const sd = saidOf(pl); if (sd.size) { const p3 = pool.filter(l => !KW(l).some(w => sd.has(w))); if (p3.length) pool = p3; }
    const line = DECK.pick(avoidTic(pl.key, pool)); if (og) og.gen = line;
    rec.push(line); if (rec.length > 5) rec.shift();
    return fillLine(line, vars);
  }

  function rankOf(g, p) { const w = g.wealth(p); return 1 + g.P.filter(x => x.alive && x.i !== p && g.wealth(x.i) > w).length; }
  function charCardHTML(g, p) {
    const pl = g.P[p], L = pl.alive ? g.lapPay(p) : { amt: 0 }, rk = pl.alive ? rankOf(g, p) : 0;
    let h = `<div class="ch"><span class="cf" style="--s:${SEAT[p]}">${pl.c.face}</span>${esc(pl.c.name)}${pl.human ? ` (${youTag(g)})` : ''}<span class="crk">${pl.alive ? (rk === 1 ? `<img class="e" src="${ICONS['\ue107']}" alt="">` : '') + rk + '등' : '빠졌어요'}</span></div>`;
    const done = CONFIG.groups.map((_, gi) => gi).filter(gi => g.hasMono(p, gi)), npg = PGS.filter(i => g.owner[i] === p).length;
    const pairDots = Array.from({ length: Math.max(CONFIG.win.mono, done.length) }, (_, k) => k < done.length ? `<i class="wd on" style="background:${CONFIG.groups[done[k]].color}"></i>` : '<i class="wd"></i>').join('');
    const pgDots = Array.from({ length: PGS.length }, (_, k) => `<i class="wd pgd${k < npg ? ' on' : ''}"></i>`).join('');
    h += `<div class="mwin"><span><b>짝</b>${pairDots}</span><span><b>놀이터</b>${pgDots}</span></div>` +
      `${pl.alive ? `<div class="macorn"><span><b>용돈</b><small>한 바퀴에</small>🌰 ${CONFIG.eco.salary + L.amt}</span></div>` : ''}`;
    if (pl.cards.length) h += `<p class="held">${pl.cards.map(k => `${CARD_IMG[k] ? `<img class="e" src="${CARD_IMG[k]}" alt="">` : CARD[k].held} ${CARD[k].title}`).join(' · ')} <small>(${pl.cards.length}/${CONFIG.eco.hand}장)</small></p>`;
    if (pl.loaned) h += '<p class="held">햇님 은행에서 한 번 빌렸어요</p>';
    if (pl.trap > 0) h += `<p class="held">🕳️ 함정에 갇혀 있어요 (최대 ${pl.trap}번 더 쉬어요)</p>`;
    if (pl.train) h += `<p class="held">🚂 다음 차례에 기차를 탈 수 있어요</p>`;
    if (!pl.alive) h += '<p class="held">게임에서 빠졌어요.</p>';
    return h;
  }

  // ---- 살펴보기 ----
  const ROW_TAG = { '짝': '짝 ×2', '축제': '축제 ×2' };
  function lightCol(c) { const m = /^#([0-9a-f]{6})$/i.exec(c || ''); if (!m) return false; const n = parseInt(m[1], 16); return 0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255) > 165; }
  function hRowHTML(g, r, k) {
    const c = B[r.cell], pg = c.t === 'pg', H = g.H, col = pg ? '#9b7de2' : CONFIG.groups[c.g].color;
    const tile = `<span class="tile${pg ? ' pg' : ''}"><i></i><span>${c.icon}${pg ? '' : `<em>${H.icons[r.lv] || ''}</em>`}</span></span>`;
    const tags = r.tags.map(t => `<em class="tg${t === '짝' ? '' : t === '축제' ? ' fest' : ' pic'}">${esc(ROW_TAG[t] || t)}</em>`).join('');
    const who = r.who != null ? `<span class="who">${g.P[r.who].c.face}</span>` : '';
    const chips = r.chips.map(([t, kk]) => `<span class="hcp${kk ? ' ' + kk : ''}">${esc(t)}</span>`).join('');
    let t2 = '';
    if (r.to != null) t2 += `<span class="hh">${H.icons[r.lv] || ''}</span><span class="ar">➜</span>` + (r.to > 0 ? `<span class="hh">${H.icons[r.to] || ''}</span>` : '<span class="gone">날아가요</span>');
    if (r.toll) {
      const [a, b] = r.toll;
      t2 += r.toll.length > 1 ? `<span class="up">사용료 ${a}➜<b>${b}</b></span>` : `<span class="up">사용료 <b>${a}</b></span>`;
    }
    if (r.lap) t2 += r.lap.length > 1 ? `<span class="lp">수당 <b>+${r.lap[1] - r.lap[0]}</b></span>` : `<span class="lp">수당 ${r.lap[0]}</span>`;
    const cost = r.cost == null ? '' : `<span class="cost">${r.cost === 0 ? '<b class="free">공짜</b>' : `🌰<b>${r.cost}</b>`}</span>`;
    const on = r.tollTo != null && r.tollTo >= 0 ? SEAT_NUM[r.tollTo] : 'var(--ink)';
    return `<button type="button" class="b hr" style="--g:${col};--gt:${lightCol(col) ? 'var(--ink)' : '#fff'};--on:${on}" data-v="${k}">${tile}<span class="mid">` +
      `<span class="t1">${who}<b class="nm">${esc(c.name)}</b>${tags}${chips}</span>${t2 ? `<span class="t2">${t2}</span>` : ''}</span>${cost}</button>`;
  }
  const cardBand = k => k && CARD[k] ? `<div class="cband kf k-${CARD_KIND[k] || 'share'}"><span class="ci">${CARD_ICON(k)}</span><span><b>${esc(CARD[k].title)}</b><small>${esc(CARD[k].text)}</small></span></div>` : '';
  function markCands() {
    const set = new Set(UI.cands || []);
    world.querySelectorAll('.cell.cand').forEach(el => { if (!set.has(+el.dataset.i)) el.classList.remove('cand'); });
    for (const i of set) { const el = world.querySelector(`.cell[data-i="${i}"]`); if (el) el.classList.add('cand'); }
  }
  function showPeek(html) { peek.innerHTML = html; peek.hidden = false; }
  function peekPlayer(p) { if (UI.g) showPeek(charCardHTML(UI.g, p)); }
  function peekCell(i) {
    const g = UI.g; if (!g) return;
    const c = B[i], o = g.owner[i], E = CONFIG.eco, me = meOf(g);
    const chip = t => `<span class="pk-c">${t}</span>`;
    const num = (label, v, toll) => `<span class="pk-v"><small>${label}</small><b${toll ? ' class="toll"' : ''}>🌰 ${v}</b></span>`;
    const note = t => `<span class="pk-v"><small>${t}</small></span>`;
    const PART = { '짝': '짝 완성', '축제': '🎉 축제', '비': '\ue118 비' };
    const gr = c.t === 'land' ? CONFIG.groups[c.g] : null;
    let h = `<div class="pk-h">${c.icon} ${esc(c.name)}${gr ? `<span class="pk-g"><i class="dot" style="background:${gr.color}"></i>${gr.name} 짝</span>` : ''}</div>`;
    const st = STORY[c.name];
    if (st && st.length) { const k = UI.storyAt[c.name] = ((UI.storyAt[c.name] ?? Math.floor(Math.random() * st.length) - 1) + 1) % st.length; h += `<div class="pk-s">${esc(st[k])}</div>`; }
    const S = [], V = [];
    const who = o >= 0 ? chip(`${g.P[o].c.face} ${o === me ? '내 땅' : esc(g.P[o].c.name) + '네'}`) : '';
    if (c.t === 'land') {
      const w = g.weather[c.g];
      if (o < 0) {
        S.push(chip('빈 땅'));
        if (g.fest.has(i)) S.push(chip('🎉 축제'));
        V.push(num('사는 값', g.price(i)), num('사면 사용료', g.toll(i, 1).total, true));
      } else {
        const lv = g.level[i], t = g.toll(i);
        S.push(who, chip(`${g.H.icons[lv]} ${g.H.names[lv]}`));
        for (const p of t.parts) { if (p.label === '눈') continue; const nm = PART[p.label] || (p.label.startsWith('소풍') ? '🧺 ' + p.label.replace('×', ' ×') : esc(p.label)); S.push(chip(`${nm} ${p.amount < 0 ? '−' : '+'}${Math.abs(p.amount)}`)); }
        V.push(num(o === me ? '받는 사용료' : '사용료', t.total, true));
        if (o !== me) V.push(lv < g.top ? num('사 오는 값', g.acqCost(i)) : note('벽돌집은 못 사 와요'));
        else { if (lv < g.top) V.push(num(`${g.H.names[lv + 1]} 짓는 값`, g.upCost(i))); V.push(num('한 바퀴 수당', g.lapOf(i))); }
      }
      if (w && w.until) S.push(chip(`\ue119 눈 ${w.until - g.round}일 · ${E.snowMode === 'skip' ? '건너뛰어요' : '그냥 지나가요'}`));
      if (w && w.rain && (o < 0 || w.until || w.rain > 1)) S.push(chip(`\ue118 비${w.rain > 1 ? ' ×' + w.rain : ''}${w.until ? ' · 눈 녹으면' : ''}`));
    } else if (c.t === 'pg') {
      if (o < 0) { S.push(chip('빈 놀이터')); V.push(num('사는 값', E.pgPrice), num('사면 사용료', E.pgToll[1], true)); }
      else { S.push(who, chip(`놀이터 ${g.pgCount(o)}/${PGS.length}`)); V.push(num(o === me ? '받는 사용료' : '사용료', g.toll(i).total, true)); }
      if (o >= 0 && o !== me) V.push(num('사 오는 값', g.pgAcqCost(o)));
      V.push(note(`${PGS.length}개를 모두 가지면 승리 · 한 바퀴 수당 ${[1, 2, 3].map(n => `${n}곳 ${n * n * E.lapPg}`).join(' · ')}`));
    } else h += `<div class="pk-i">${esc(c.info || c.sub || '')}</div>`;
    if (g.mochi.has(i)) S.push(chip(`\ue11a 찹쌀떡 · 닿으면 −${E.mochiCut}칸`));
    if (S.length) h += `<div class="pk-st">${S.join('')}</div>`;
    if (V.length) h += `<div class="pk-n">${V.join('')}</div>`;
    peek.style.setProperty('--on', o >= 0 ? SEAT_NUM[o] : 'var(--acorn)');
    showPeek(h);
  }
  function onCellTap(i) {
    if (UI.picking) SFX.play('tap');
    if (UI.picking) { if (UI.picking.filter(i)) UI.picking.res(i); return; }
    peekCell(i);
  }
  stage.addEventListener('click', e => {
    if (!UI.g || UI.picking || performance.now() < suppressTap) return;
    if (e.target.closest('.cell, .token')) return;
    if (!peek.hidden) return;
    if (!cardEl.hidden) foldCard(!UI.folded);
  });
  $('#cardStub').addEventListener('click', e => { e.stopPropagation(); foldCard(false); });
  document.addEventListener('click', e => { if (!peek.hidden && !peek.contains(e.target)) peek.hidden = true; });
  peek.addEventListener('click', () => { peek.hidden = true; });

  function fxClass(el, c, ms) {
    if (reduced || !el) return;
    el.classList.remove(c); void el.offsetWidth; el.classList.add(c);
    const T = el._fx || (el._fx = {}); clearTimeout(T[c]);
    if (ms) T[c] = setTimeout(() => el.classList.remove(c), ms);
  }
  const BURST = { straw: { n: 8, c: ['#f2c94c', '#e0b23a', '#fbe38a'], w: 4, h: 12 }, wood: { n: 8, c: ['#a86b3c', '#c98a50', '#7a4a2e'], w: 9, h: 7 },
    gold: { n: 10, c: ['#ffd54a', '#ffe98a', '#f6b73c'], w: 13, h: 13, star: true }, confetti: { n: 7, c: ['#ef6f6c', '#4a8de0', '#5aa84b', '#f2c94c'], w: 11, h: 11, star: true } };
  function burstAt(x, y, kind, color, scale = 1) {
    if (reduced) return; const K = BURST[kind] || BURST.gold;
    for (let k = 0; k < K.n; k++) {
      const el = document.createElement('i'); el.className = 'fxp' + (K.star ? ' star' : '');
      const w = K.w * scale, h = K.h * scale; el.style.width = w + 'px'; el.style.height = h + 'px';
      el.style.background = color || K.c[k % K.c.length]; if (!K.star) el.style.borderRadius = '2px';
      document.body.appendChild(el);
      const ang = -Math.PI / 2 + (k / (K.n - 1) - 0.5) * 2.4 + (Math.random() - 0.5) * 0.3, sp = (38 + Math.random() * 30) * scale;
      const dx = Math.cos(ang) * sp, dy = Math.sin(ang) * sp, r0 = Math.random() * 180, r1 = r0 + (Math.random() - 0.5) * 540;
      const an = el.animate([
        { transform: `translate(${x - w / 2}px,${y - h / 2}px) rotate(${r0}deg) scale(.4)`, opacity: 1 },
        { transform: `translate(${x - w / 2 + dx}px,${y - h / 2 + dy}px) rotate(${(r0 + r1) / 2}deg) scale(1)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${x - w / 2 + dx * 1.3}px,${y - h / 2 + dy * 0.2 + 26 * scale}px) rotate(${r1}deg) scale(.8)`, opacity: 0 }
      ], { duration: 720 + Math.random() * 200, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' });
      an.onfinish = () => el.remove();
    }
  }
  function cellBurst(i, kind, color) {
    const el = world.querySelector(`.cell[data-i="${i}"]`); if (!el) return;
    const r = el.getBoundingClientRect(); if (!r.width) return;
    burstAt(r.left + r.width * 0.68, r.top + r.height * 0.62, kind, color, Math.max(0.7, Math.min(1.6, r.width / 90)));
  }
  function flyBetween(from, to, n = 6) {
    if (reduced || !from || !to) return;
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(); if (!a.width || !b.width) return;
    const size = Math.max(22, Math.min(40, a.width * 0.3)), sx = a.left + a.width / 2, sy = a.top + a.height / 2, tx = b.left + b.width / 2, ty = b.top + b.height / 2;
    for (let k = 0; k < n; k++) {
      const im = document.createElement('img'); im.src = ICONS['🌰']; im.className = 'flyac'; im.alt = '';
      im.style.width = im.style.height = size + 'px'; im.style.left = (sx - size / 2) + 'px'; im.style.top = (sy - size / 2) + 'px';
      document.body.appendChild(im);
      const ox = (tx - sx) * 0.5 + (Math.random() - 0.5) * size * 2, oy = -size * (1.6 + Math.random() * 1.6);
      const an = im.animate([
        { transform: 'translate(0,0) scale(.6)', opacity: 0 },
        { transform: `translate(${ox}px,${oy}px) scale(1.1)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${tx - sx}px,${ty - sy}px) scale(.8)`, opacity: 1 }
      ], { duration: 620 + k * 30, delay: k * 55, easing: 'ease-in-out', fill: 'both' });
      an.onfinish = () => im.remove();
    }
  }
  async function chipFlow(g, moves) {
    const ms = moves.filter(m => m.amt > 0); if (!ms.length) return;
    const recv = [...new Set(ms.map(m => m.to))];
    if (reduced) { render(g); return; }
    ms.forEach(m => UI.chipQuiet.add(m.from));
    recv.forEach(i => { const b = $(`#chips .chip[data-p="${i}"]`); UI.chipHold.set(i, (b && b._cash != null) ? b._cash : g.P[i].cash - ms.filter(m => m.to === i).reduce((x, m) => x + m.amt, 0)); });
    render(g);
    const left = new Map(recv.map(i => [i, ms.filter(m => m.to === i).length])), f = spd();
    await Promise.all(ms.map((m, j) => new Promise(res => setTimeout(() => {
      const A = $(`#chips .chip[data-p="${m.from}"]`), Bc = $(`#chips .chip[data-p="${m.to}"]`);
      const done = () => { const n = left.get(m.to) - 1; left.set(m.to, n); if (n <= 0) { chipLet(g, m.to); if (g.P[m.to].human) SFX.play('coinIn'); const ch = $(`#chips .chip[data-p="${m.to}"]`); if (ch) fxClass(ch, 'hop', 400); } res(); };
      const a = A && A.getBoundingClientRect(), b = Bc && Bc.getBoundingClientRect();
      if (!a || !b || !a.width || !b.width || UI.g !== g) return done();
      const size = Math.max(20, b.height * 0.7), sx = a.left + a.width / 2, sy = a.top + a.height / 2, tx = b.left + b.width / 2, ty = b.top + b.height / 2, n = Math.min(5, Math.max(2, Math.round(m.amt / 3)));
      let k2 = 0;
      for (let k = 0; k < n; k++) {
        const im = document.createElement('img'); im.src = ICONS['🌰']; im.className = 'flyac'; im.alt = '';
        im.style.width = im.style.height = size + 'px'; im.style.left = (sx - size / 2) + 'px'; im.style.top = (sy - size / 2) + 'px';
        document.body.appendChild(im);
        const dip = size * (1.4 + Math.random() * 0.8);
        im.animate([
          { transform: 'translate(0,0) scale(.5)', opacity: 0 },
          { transform: `translate(${(tx - sx) * 0.35}px,${dip}px) scale(1.1)`, opacity: 1, offset: 0.35 },
          { transform: `translate(${tx - sx}px,${ty - sy}px) scale(.7)`, opacity: 1 }
        ], { duration: 700 * Math.max(0.7, f), delay: k * 90, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'both' }).onfinish = () => { im.remove(); if (++k2 === n) done(); };
      }
    }, j * 260 * Math.max(0.6, f)))));
    await sleep(250); alive(g);
  }
  function flyAcorns(g, p, to = p, src = null) {
    if (reduced) return;
    const tok = src || world.querySelector(`#tokens [data-p="${p}"]`) || world.querySelector('.cell[data-i="0"]');
    const chip = $(`#chips .chip[data-p="${to}"]`), dst = chip && (chip.querySelector(':scope > img.e') || chip);
    if (!tok || !dst) return;
    const a = tok.getBoundingClientRect(), b = dst.getBoundingClientRect();
    if (!a.width || !b.width) return;
    chipHold(g, to); setTimeout(() => chipLet(g, to), 1900);
    const size = Math.max(22, b.width * 1.6), sx = a.left + a.width / 2, sy = a.top + a.height / 2, tx = b.left + b.width / 2, ty = b.top + b.height / 2;
    for (let k = 0; k < 6; k++) {
      const im = document.createElement('img'); im.src = ICONS['🌰']; im.className = 'flyac'; im.alt = '';
      im.style.width = im.style.height = size + 'px'; im.style.left = (sx - size / 2) + 'px'; im.style.top = (sy - size / 2) + 'px';
      document.body.appendChild(im);
      const ox = (Math.random() - 0.5) * size * 3, oy = -size * (1 + Math.random() * 1.5);
      const an = im.animate([
        { transform: 'translate(0,0) scale(.6)', opacity: 0 },
        { transform: `translate(${ox}px,${oy}px) scale(1.1)`, opacity: 1, offset: 0.3 },
        { transform: `translate(${tx - sx}px,${ty - sy}px) scale(.7)`, opacity: 1 }
      ], { duration: 750 + k * 40, delay: k * 70, easing: 'cubic-bezier(.5,0,.75,.4)', fill: 'both' });
      an.onfinish = () => {
        im.remove();
        if (k === 5) chipLet(g, to);
      };
    }
  }

  // ---- 엔진이 부르는 함수들 ----
  const cardNew = k => { let s = []; try { s = JSON.parse(store.get('ttm-cards') || '[]'); } catch (e) {} if (s.includes(k)) return false; s.push(k); store.set('ttm-cards', JSON.stringify(s)); return true; };
  const seenHints = () => { try { return new Set(JSON.parse(localStorage.getItem('ttm-seen') || '[]')); } catch (e) { return new Set(); } };
  function sceneEnd(box, end, hold, mine) {
    if (UI.flow === 'tap' || !mine) return setTimeout(end, hold);
    return setTimeout(() => { if (!box.isConnected || box.classList.contains('out')) return; box._dock = true; UI.hitMe = false; next().then(end); }, Math.max(1200, hold - 1400));
  }
  function sceneTap(box, end) { if (!box._dock) { end(); return; } const b = dockEl.querySelector('.db'); if (b) b.click(); }
  const sceneMine = (g, e) => [e.p, e.o].concat(...(e.mv || []).map(m => [m.from, m.to])).some(i => i != null && i >= 0 && g.P[i].human);
  const io = {
    log(t) { UI.lines.push(t); },
    ev(g, t) { logEv(g, t); },
    save(g) { writeSave(g); },
    async resumeIntro(g) {
      alive(g); render(g); UI.cam = center(0);
      openCard(`<div class="q">이어서 해요! ${g.round}일째</div><div class="d">순서: ${g.P.map(x => `${x.c.face}${x.human ? `(${youTag(g)})` : ''}${x.alive ? '' : '(바닥)'}`).join(' → ')}</div>` +
        `<div class="d">${g.P[g.cur].c.face} ${esc(g.P[g.cur].c.name)} 차례부터 해요.</div>`);
      await next('이어서 하기 ▶'); alive(g);
      UI.fit = false; closeCard(); camTo(g.P[g.cur].pos);
    },
    async exchange(g, e) {
      alive(g);
      const A = g.P[e.from], O = g.P[e.to]; if (!A || !O || A === O) return;
      const c = e.i >= 0 ? B[e.i] : null, place = c ? (c.t === 'pg' ? `${c.name} 놀이터` : `${c.name} ${g.hName(e.i)}`) : '';
      const pic = c ? (c.t === 'land' ? c.icon + (g.H.icons[g.level[e.i]] || '') : c.icon) : '🌰';
      const nm = x => x.human && g.multi ? `${x.c.name}(사람)` : x.c.name;
      const ga = (w, a, b) => w === '나' ? (a === '이' ? '내가' : '나는') : josa(w, a, b);
      const title = e.kind === 'acq'
        ? `${ga(nm(A), '이', '가')} ${nm(O) + '네'} ${place}${c ? josa(place, '을', '를').slice(place.length) : ''} 사 왔어요!`
        : `${ga(nm(A), '이', '가')} ${nm(O) + '네'} ${place}에 걸렸어요!`;
      const meGet = O.human && !A.human, mePay = A.human && !O.human;
      const sign = meGet ? '+' : mePay ? '−' : '';
      const recent = q => { const t = lastTalk(q.i); return t && t.at > performance.now() - 1500 ? t.t : ''; };
      const sa = recent(A), so = recent(O);
      const fig = (x, side, line) => `<div class="xs-who ${side}" style="--s:${SEAT[x.i]}">${line ? `<div class="xs-b">${esc(line)}</div>` : ''}<div class="xs-f">${BD(x.key) || `<span class="xs-face">${x.c.face}</span>`}</div></div>`;
      const ease = e.eased ? `<div class="xs-ease">☀️ 재산이 제일 적어서 ${e.eased}개 덜 받아요</div>` + (CONFIG.eco.lowBank ? `<div class="xs-ease bank">햇님 은행이 착한 일이라고 ${esc(g.name(e.to))}에게 ${e.eased}개 채워 줘요</div>` : '') : '';
      const lab = e.kind === 'acq' ? '사 오는 값' : '사용료';
      const box = document.createElement('div');
      box.className = `xs xs-${e.kind}${e.big ? ' big' : ''}${meGet ? ' get' : ''}${mePay ? ' pay' : ''}`;
      box.innerHTML = `<div class="xs-box" role="status" aria-live="polite"><div class="xs-t">${esc(title)}</div><div class="xs-row">${fig(A, 'a', sa)}` +
        `<div class="xs-mid"><div class="xs-pl">${pic}</div><div class="xs-lab">${lab}</div><div class="xs-amt">${sign}🌰 <span>${reduced ? e.amt : 0}</span></div><div class="xs-mul"></div>${ease}</div>` +
        `${fig(O, 'o', '')}</div></div>`;
      $('#ui').appendChild(box); UI.xs = box; xsRoom(box);
      const B2 = CONFIG.bonus, mulTxt = x => {
        if (x.amount < 0) return x.label === '눈' ? '눈 ×0' : `${x.label} ½`;
        if (B2.stack !== 'mult') return `${x.label.replace(/×\d+$/, '')} +${x.amount}`;
        const m = /^소풍×(\d+)/.exec(x.label); if (m) return `소풍 ×${m[1]}`;
        return x.label === '짝' ? `짝 ×${1 + B2.mono}` : x.label === '축제' ? `축제 ×${1 + B2.fest}` : `${x.label} +${x.amount}`;
      };
      const chips = e.steps && !reduced ? e.steps.parts.map(x => ({ t: mulTxt(x), a: x.amount, dn: x.amount < 0 })) : [];
      if (e.steps && !reduced) { const run = e.steps.parts.reduce((s2, x) => s2 + x.amount, e.steps.base); if (run !== e.amt) chips.push({ t: e.eased ? '☀️ 덜 받아요' : '🎫 사용권', a: e.amt - run, ez: true }); }
      const mine = A.human || O.human, qk = quick() && !mine, stepMs = 420 * (qk ? 0.3 : UI.speed === 'fast' ? 0.6 : 1), seqMs = chips.length ? chips.length * stepMs + 200 : 0;
      if (e.big && !reduced && !chips.length) { fxClass(box.querySelector('.xs-box'), 'xs-shake', 520); if (A.human || O.human) SFX.play('impact'); }
      if (e.steps && reduced) box.querySelector('.xs-mul').innerHTML = e.steps.parts.map(x => `<i${x.amount < 0 ? ' class="dn"' : ''}>${esc(mulTxt(x))}</i>`).join('');
      const fastX = UI.speed === 'fast', af = qk ? 0.35 : fastX ? 0.6 : 1;
      const hold = qk ? 850 + seqMs : (fastX ? (mine ? 2000 : 1500) : (mine ? 3400 : 2600)) + (e.big ? (fastX ? 300 : 600) : 0) + seqMs;
      sawLine(sa.length + so.length);
      let done;
      const fin = new Promise(r => { done = r; });
      const end = () => { chipLetAll(g); if (!box.isConnected) { done(); return; } box.classList.add('out'); setTimeout(() => { box.remove(); if (UI.xs === box) UI.xs = null; done(); }, 180); };
      box.addEventListener('click', () => sceneTap(box, end));
      const tA = setTimeout(() => {
        if (!box.isConnected) return;
        if (!reduced) {
          const a = box.querySelector('.xs-who.a .xs-f'), b = box.querySelector('.xs-who.o .xs-f');
          flyBetween(a, b, Math.min(8, 3 + Math.floor(e.amt / 15)));
          if (e.kind === 'acq') { const h = box.querySelector('.xs-pl'); if (h) fxClass(h, 'xs-swap', 700); }
          const sp = box.querySelector('.xs-amt span'), amtEl = box.querySelector('.xs-amt'), mulEl = box.querySelector('.xs-mul');
          const count = (from, to, dur, done) => {
            const t0 = performance.now(); let last = -1, n = 0;
            const step = () => {
              const k = Math.min(1, (performance.now() - t0) / dur), v = Math.round(from + (to - from) * k); sp.textContent = v;
              const q = Math.floor(k * 6); if (mine && q !== last && k < 1) { last = q; SFX.play('countTick', n++); }
              if (k < 1 && box.isConnected) requestAnimationFrame(step); else if (done) done();
            };
            requestAnimationFrame(step);
          };
          if (!chips.length) count(0, e.amt, 650 * af);
          else {
            let run = e.steps.base; count(0, run, 380 * af);
            chips.forEach((c, k) => setTimeout(() => {
              if (!box.isConnected) return;
              const it = document.createElement('i'); it.textContent = c.t; if (c.dn) it.className = 'dn'; if (c.ez) it.className = 'ez'; mulEl.appendChild(it);
              if (mine || !c.ez) SFX.play(c.ez ? 'coinIn' : c.dn ? 'down' : 'stack', k);
              const from = run; run += c.a; count(from, run, 220 * af); fxClass(amtEl, 'jump', 320);
              if (k === chips.length - 1 && e.big) { fxClass(box.querySelector('.xs-box'), 'xs-shake', 520); if (mine && !c.ez) setTimeout(() => SFX.play('impact'), 120); }
            }, 380 * af + k * stepMs));
          }
        }
        setTimeout(() => {
          if (!box.isConnected) return;
          const ow = box.querySelector('.xs-who.o'); fxClass(ow, 'xs-got', 600);
          if (so) { const bb = document.createElement('div'); bb.className = 'xs-b'; bb.textContent = so; ow.prepend(bb); }
          const chip = $(`#chips .chip[data-p="${O.i}"]`); if (chip) { chip.classList.remove('gain'); void chip.offsetWidth; chip.classList.add('gain'); }
        }, reduced ? 0 : 820 * af + seqMs);
      }, reduced ? 0 : 260 * af);
      const tEnd = sceneEnd(box, end, hold, mine);
      await fin; clearTimeout(tA); clearTimeout(tEnd);
      alive(g);
    },
    async cardScene(g, e) {
      alive(g);
      const A = g.P[e.p], O = e.o != null ? g.P[e.o] : null; if (!A) return;
      const nm = x => x.human && g.multi ? `${x.c.name}(사람)` : x.c.name;
      const ga = (w, a, b) => w === '나' ? (a === '이' ? '내가' : '나는') : josa(w, a, b);
      const recent = q => { const now = performance.now(); for (let k = UI.talk.length - 1; k >= 0; k--) { const t = UI.talk[k]; if (t.p === q.i) return t.at > now - 2500 ? t.t : ''; } return ''; };
      const fig = (x, side, line) => `<div class="xs-who ${side}" style="--s:${SEAT[x.i]}">${line ? `<div class="xs-b">${esc(line)}</div>` : ''}<div class="xs-f">${BD(x.key) || `<span class="xs-face">${x.c.face}</span>`}</div><b>${x.c.face} ${esc(x.c.name)}</b></div>`;
      const house = (i, t) => `<span class="cs-h"><span class="cs-p">${B[i].icon}${g.H.icons[g.level[i]] || ''}</span><em>${esc(B[i].name)}</em>${t != null ? `<i class="cs-t">🌰 <b>${t}</b></i>` : ''}</span>`;
      const sa = e.kind === 'miss' && !e.amt ? '' : recent(A), so = O ? recent(O) : '';
      let title, mid, right = '<div></div>', left = null;
      const fig1 = (x, side, line) => `<div class="xs-who ${side}" data-p="${x.i}" style="--s:${SEAT[x.i]}">${line ? `<div class="xs-b">${esc(line)}</div>` : ''}<div class="xs-f">${BD(x.key) || `<span class="xs-face">${x.c.face}</span>`}</div><b>${esc(x.c.name)}</b></div>`;
      if (e.kind === 'swap') {
        title = `${ga(nm(A), '이', '가')} ${nm(O)}${josa(nm(O), '과', '와').slice(-1)} 집을 바꿨어요!`;
        mid = `<div class="cs-swap">${house(e.a, e.ta0)}<span class="cs-arr">⇄</span>${house(e.b, e.tb0)}</div><div class="xs-lab">${e.ta0 != null ? '사용료' : '집 바꾸기'}</div>`;
        right = fig(O, 'o', '');
      } else if (e.kind === 'give') {
        title = `${ga(nm(A), '이', '가')} ${nm(O)}에게 ${B[e.i].name} 집을 줬어요!`;
        mid = `<div class="cs-one"><span class="cs-mov">${house(e.i)}</span><span class="cs-arr">→</span><span class="cs-slot" aria-hidden="true">${house(e.i)}</span></div><div class="xs-lab">☀️ 착한 일 +🌰 ${e.bank || 10}</div>`;
        right = fig(O, 'o', '');
      } else if (e.kind === 'pgInvite') {
        title = `${ga(nm(A), '이', '가')} 열쇠로 ${nm(O) + '의'} ${B[e.i].name} 놀이터를 가져왔어요!`;
        const pgH = `<span class="cs-h"><span class="cs-p">${B[e.i].icon}</span><em>${esc(B[e.i].name)} (${e.cnt}/${PGS.length})</em></span>`;
        mid = `<div class="cs-one"><span class="cs-slot" aria-hidden="true">${pgH}</span><span class="cs-arr flip">→</span><span class="cs-mov">${pgH}</span></div><div class="xs-lab">대신 🌰 ${e.amt}개를 줬어요</div>`;
        right = fig(O, 'o', '');
      } else if (e.kind === 'mart') {
        title = `${ga(nm(A), '이', '가')} 마트에서 간식을 샀어요!`;
        mid = `<div class="xs-pl"><img class="xs-pi" src="${ICONS['🛒']}" alt=""></div><div class="xs-lab">간식값</div><div class="xs-amt">🌰 <span>0</span></div>`;
        right = `<div class="xs-who o cs-shop" style="--s:#b5552e"><div class="xs-f"><img class="shop" src="${UI_IMG.mart}" alt="" draggable="false"></div><b>마트</b></div>`;
      } else if (e.kind === 'gift' || e.kind === 'treat') {
        const gift = e.kind === 'gift';
        title = gift ? `친구들이 ${nm(A)}에게 생일 선물을 줬어요!` : `${ga(nm(A), '이', '가')} 다과회를 열었어요!`;
        mid = `<div class="xs-pl">${CARD_ICON(gift ? 'gift5' : 'treat5')}</div><div class="xs-lab">${gift ? '생일 선물 · 5개씩' : '다과회 · 5개씩 대접'}</div><div class="xs-amt">🌰 <span>0</span></div>`;
        const grp = (ids, side) => `<div class="xs-grp ${side}">${ids.map(i => fig1(g.P[i], side, '')).join('')}</div>`;
        const ids = e.mv.filter(m => m.amt > 0).map(m => gift ? m.from : m.to);
        if (gift) { left = grp(ids, 'a'); right = fig(A, 'o', ''); } else { right = grp(ids, 'o'); }
      } else if (e.kind === 'share' || e.kind === 'acornGive') {
        title = `${ga(nm(A), '이', '가')} ${nm(O)}에게 도토리 ${e.amt}개를 ${e.kind === 'share' ? '나눠 ' : ''}줬어요!`;
        mid = `<div class="xs-pl">${CARD_ICON(e.kind === 'share' ? 'share' : 'give')}</div><div class="xs-lab">${e.kind === 'share' ? '나눠 먹기' : '줄 집 대신 · 착한 일 +🌰 10'}</div><div class="xs-amt">🌰 <span>${e.amt}</span></div>`;
        right = fig(O, 'o', '');
      } else {
        title = e.why;
        mid = `<div class="cs-card">${CARD_ICON(e.k)}<span class="cs-q">❓</span></div>` + (e.amt ? `<div class="xs-lab">${e.lunch ? '도시락값으로' : '대신'}</div><div class="xs-amt">+🌰 <span>${e.amt}</span></div>` : '');
      }
      const box = document.createElement('div');
      box.className = `xs cs csk-${e.kind}`;
      const fl = e.kind === 'gift' || e.kind === 'treat';
      box.innerHTML = `<div class="xs-box" role="status" aria-live="polite"><div class="xs-t">${esc(title)}</div><div class="xs-row">${left != null ? left : fig(A, 'a', fl ? '' : sa)}<div class="xs-mid">${mid}</div>${right}</div></div>`;
      $('#ui').appendChild(box); UI.xs = box; xsRoom(box);
      const mine = sceneMine(g, e), qk = quick() && !mine, fastX = UI.speed === 'fast', af = qk ? 0.35 : fastX ? 0.6 : 1;
      const nMv = fl ? e.mv.filter(m => m.amt > 0).length : 0, flStep = 0, flowMs = fl ? (300 + 700 + (nMv > 1 ? 900 : 0)) * af : 0;
      const hold = qk ? (fl ? flowMs + 400 : 900) : fl ? flowMs + (fastX ? (mine ? 1300 : 900) : (mine ? 2200 : 1500)) : fastX ? (mine ? 2200 : 1600) : (mine ? 3600 : 2800);
      sawLine(sa.length + so.length);
      let done; const fin = new Promise(r => { done = r; });
      const end = () => { chipLetAll(g); if (!box.isConnected) { done(); return; } box.classList.add('out'); setTimeout(() => { box.remove(); if (UI.xs === box) UI.xs = null; done(); }, 180); };
      box.addEventListener('click', () => sceneTap(box, end));
      const tA = setTimeout(() => {
        if (!box.isConnected) return;
        if (e.kind === 'swap') {
          const sw = box.querySelector('.cs-swap'), hs = sw.querySelectorAll('.cs-h'); sw.style.setProperty('--d', (hs[1].offsetLeft - hs[0].offsetLeft) + 'px');
          sw.classList.add('cs-go');
          setTimeout(() => { if (!box.isConnected) return;
            [box.querySelector('.xs-who.a'), box.querySelector('.xs-who.o')].forEach(w => fxClass(w, 'xs-got', 600));
            if (e.ta0 != null) {
              const hs = sw.querySelectorAll('.cs-h'), MT = { on: `짝 ×${1 + CONFIG.bonus.mono}`, off: '짝 풀림' };
              [[hs[0], e.ta0, e.ta1, e.mono && e.mono.a], [hs[1], e.tb0, e.tb1, e.mono && e.mono.b]].forEach(([h, t0, t1, m]) => {
                const tg = h.querySelector('.cs-t'); if (!tg || t0 === t1) return;
                tg.querySelector('b').textContent = t1; fxClass(tg, 'jump', 320);
                if (m) { const c = document.createElement('i'); c.className = 'cs-m ' + m; c.textContent = MT[m]; h.appendChild(c); }
              });
              [['.xs-who.a', e.tb1 - e.ta0], ['.xs-who.o', e.ta1 - e.tb0]].forEach(([q, d]) => {
                if (!d) return; const el = document.createElement('span'); el.className = 'cs-d ' + (d > 0 ? 'up' : 'dn'); el.textContent = (d > 0 ? '▲ ' : '▼ ') + Math.abs(d); box.querySelector(q).appendChild(el); });
            }
            if (so) { const ow = box.querySelector('.xs-who.o'), bb = document.createElement('div'); bb.className = 'xs-b'; bb.textContent = so; ow.prepend(bb); } }, 760 * af);
        } else if (e.kind === 'give') {
          const one = box.querySelector('.cs-one'); if (one) one.classList.add('cs-go');
          setTimeout(() => {
            if (!box.isConnected) return;
            const ow = box.querySelector('.xs-who.o'); fxClass(ow, 'xs-got', 600);
            if (so && ow) { const bb = document.createElement('div'); bb.className = 'xs-b'; bb.textContent = so; ow.prepend(bb); }
          }, 800 * af);
          setTimeout(() => {
            if (!box.isConnected) return;
            if (!reduced) flyBetween(box.querySelector('.xs-lab'), box.querySelector('.xs-who.a .xs-f'), 3);
            setTimeout(() => { if (box.isConnected) fxClass(box.querySelector('.xs-who.a'), 'xs-got', 600); }, 520);
          }, 1250 * af);
        } else if (e.kind === 'pgInvite') {
          const one = box.querySelector('.cs-one'), a = box.querySelector('.xs-who.a .xs-f'), b = box.querySelector('.xs-who.o .xs-f');
          if (!reduced) flyBetween(a, b, 5);
          setTimeout(() => {
            if (!box.isConnected) return;
            fxClass(box.querySelector('.xs-who.o'), 'xs-got', 600);
            if (one) one.classList.add('cs-go');
          }, 700 * af);
          setTimeout(() => {
            if (!box.isConnected) return;
            const ow = box.querySelector('.xs-who.o'); fxClass(box.querySelector('.xs-who.a'), 'xs-got', 600);
            if (so && ow) { const bb = document.createElement('div'); bb.className = 'xs-b'; bb.textContent = so; ow.prepend(bb); }
          }, 1500 * af);
        } else if (e.kind === 'mart') {
          const a = box.querySelector('.xs-who.a .xs-f'), b = box.querySelector('.xs-who.o .xs-f'), sp = box.querySelector('.xs-amt span');
          if (!reduced) flyBetween(a, b, Math.min(6, 2 + Math.floor(e.amt / 3)));
          const t0 = performance.now(), dur = 600 * af; const step = () => { const k = Math.min(1, (performance.now() - t0) / dur); sp.textContent = Math.round(e.amt * k); if (k < 1 && box.isConnected) requestAnimationFrame(step); }; requestAnimationFrame(step);
          setTimeout(() => { if (!box.isConnected) return; chipLet(g, A.i); fxClass(box.querySelector('.xs-who.o'), 'xs-got', 600); if (A.human) SFX.play('coinOut'); }, reduced ? 0 : 680 * af);
        } else if (fl) {
          const talkOf = (i, ms) => { const now = performance.now(); for (let k = UI.talk.length - 1; k >= 0; k--) { const t = UI.talk[k]; if (t.p === i) return t.at > now - ms ? t.t : ''; } return ''; };
          const bub = (who, t) => { if (!who || !t) return; const bb = document.createElement('div'); bb.className = 'xs-b'; bb.textContent = t; who.prepend(bb); };
          const whoOf = i => box.querySelector(`.xs-grp .xs-who[data-p="${i}"]`) || (i === A.i ? box.querySelector(e.kind === 'gift' ? '.xs-who.o' : '.xs-who.a') : null);
          const gift = e.kind === 'gift', spk = new Set([].concat(e.spk ?? []).filter(i => i >= 0));
          const said = {}; spk.forEach(i => { said[i] = talkOf(i, 3000); });
          const grpBub = (i) => { const w = whoOf(i); if (!w || !said[i]) return; bub(w, said[i]); fxClass(w, 'xs-got', 600); fitBubs(); };
          const fitBubs = () => {
            const bs = [...box.querySelectorAll('.xs-grp .xs-b')], all = [...box.querySelectorAll('.xs-b')], frame = box.querySelector('.xs-box').getBoundingClientRect();
            const near = (p, q, g) => p.left < q.right + g && q.left < p.right + g && p.top < q.bottom + 2 && q.top < p.bottom + 2;
            const hit = () => { const r = all.map(b => b.getBoundingClientRect()), ob = [...box.querySelectorAll('.xs-mid > *, .xs-t')].map(x => x.getBoundingClientRect()).filter(x => x.width);
              for (let a = 0; a < r.length; a++) { if (r[a].left < frame.left + 2 || r[a].right > frame.right - 2 || r[a].top < frame.top + 2) return true;
                if (bs.includes(all[a]) && ob.some(q => near(r[a], q, 0))) return true;
                for (let c = a + 1; c < r.length; c++) if (near(r[a], r[c], 6)) return true; } return false; };
            const set = (fs, wrap) => bs.forEach(b => { const w = b.parentElement; b.style.fontSize = fs + 'px'; b.style.padding = fs < 14 ? '2px 7px' : '';
              const grp = w.parentElement, slot = Math.max(76, Math.floor(grp.offsetWidth / grp.children.length) - 6);
              b.style.whiteSpace = wrap ? 'normal' : ''; b.style.width = b.style.maxWidth = wrap ? slot + 'px' : ''; b.style.textAlign = wrap ? 'center' : '';
              if (wrap) { b.style.left = '50%'; b.style.right = 'auto'; b.style.transform = 'translateX(-50%)'; } else { b.style.left = b.style.right = b.style.transform = ''; } b.style.bottom = ''; });
            const lift = () => { const mid = bs.find(b => b.parentElement === b.parentElement.parentElement.children[1]); if (!mid || bs.length < 3) return; const h = Math.max(...bs.filter(b => b !== mid).map(b => b.getBoundingClientRect().height)); mid.style.bottom = `calc(100% - 8px + ${Math.ceil(h) + 4}px)`; };
            all.forEach(b => { b.style.animation = 'none'; });
            for (const [fs, wrap] of [[15, 0], [14, 0], [13, 0], [13, 1], [12, 1]]) { set(fs, wrap); lift(); if (!hit()) break; }
            const room = () => { if (!box.isConnected) return; const row = box.querySelector('.xs-row'), fb = box.querySelector('.xs-box'), k = fb.getBoundingClientRect().width / fb.offsetWidth || 1;
              const top = Math.min(...[...box.querySelectorAll('.xs-b')].map(b => b.getBoundingClientRect().top)), lim = fb.getBoundingClientRect().top + 10 * k;
              if (top < lim - 1) { row.style.marginTop = (parseFloat(row.style.marginTop) || 0) + Math.ceil((lim - top) / k) + 'px'; requestAnimationFrame(room); } };
            requestAnimationFrame(room);
            all.forEach(b => { b.style.animation = ''; });
          };
          if (!gift) bub(whoOf(A.i), talkOf(A.i, 30000));
          const sp = box.querySelector('.xs-amt span'), amtEl = box.querySelector('.xs-amt'); let run = 0;
          const ms = e.mv.filter(m => m.amt > 0);
          ms.forEach((m, j) => setTimeout(() => {
            if (!box.isConnected) return;
            const fa = whoOf(m.from), ta = whoOf(m.to);
            if (gift && spk.has(m.from)) grpBub(m.from);
            if (!reduced) flyBetween(fa && fa.querySelector('.xs-f'), ta && ta.querySelector('.xs-f'), 3);
            chipLet(g, m.from);
            if (mine && j === 0) SFX.play('coinOut');
            setTimeout(() => {
              if (!box.isConnected) return;
              run += m.amt; if (j === ms.length - 1) { const tot = run, t0 = performance.now(); const st = () => { const k = Math.min(1, (performance.now() - t0) / 450); sp.textContent = Math.round(tot * k); if (k < 1 && box.isConnected) requestAnimationFrame(st); }; requestAnimationFrame(st); fxClass(amtEl, 'jump', 320); }
              if (ta) fxClass(ta, 'xs-got', 600);
              if (!gift && spk.has(m.to)) grpBub(m.to);
              if (!gift) chipLet(g, m.to);
              if (mine && j === 0) SFX.play('countTick', 0);
              if (j === ms.length - 1) { if (gift) chipLet(g, m.to); if (mine) SFX.play('coinIn'); if (gift) setTimeout(() => { if (box.isConnected) bub(whoOf(A.i), talkOf(A.i, 30000)); }, 200); }
            }, reduced ? 0 : 700 * af);
          }, reduced ? 0 : j * flStep * af));
        } else if (e.kind === 'share' || e.kind === 'acornGive') {
          const a = box.querySelector('.xs-who.a .xs-f'), b = box.querySelector('.xs-who.o .xs-f');
          if (!reduced) flyBetween(a, b, Math.min(7, 3 + Math.floor((e.amt || 10) / 6)));
          setTimeout(() => {
            if (!box.isConnected) return;
            const ow = box.querySelector('.xs-who.o'); fxClass(ow, 'xs-got', 600);
            if (so && ow) { const bb = document.createElement('div'); bb.className = 'xs-b'; bb.textContent = so; ow.prepend(bb); }
          }, 680 * af);
        } else {
          fxClass(box.querySelector('.cs-card'), 'cs-tilt', 700);
          if (e.amt && !reduced) { const a = box.querySelector('.xs-who.a .xs-f'), m = box.querySelector('.xs-amt'); setTimeout(() => { if (box.isConnected) { flyBetween(m, a, 3); fxClass(box.querySelector('.xs-who.a'), 'xs-got', 600); if (A.human) SFX.play('coinIn'); } }, 600 * af); }
        }
      }, reduced ? 0 : 260 * af);
      const tEnd = sceneEnd(box, end, hold, mine);
      await fin; clearTimeout(tA); clearTimeout(tEnd);
      alive(g);
    },
    sfx(g, kind, p, o, i) {
      const H = i => i >= 0 && !!g.P[i] && g.P[i].human;
      if ((kind === 'wind' && H(o)) || ((kind === 'rps' || kind === 'rpsBust') && (H(p) || H(o)))) UI.hitMe = true;
      if (kind === 'mochiStop' || kind === 'mochiSlow') fxClass(world.querySelector(`#tokens [data-p="${p}"]`), kind === 'mochiStop' ? 'stuck' : 'sticky', kind === 'mochiStop' ? 760 : 420);
      if (kind === 'wind' && i != null) fxClass(world.querySelector(`.cell[data-i="${i}"] .hs`), 'blow', 2600);
      if (kind === 'build' || kind === 'buildNice') {
        const lv = i != null && i >= 0 && g.level[i] > 0 ? (g.level[i] >= g.top ? 3 : g.level[i]) : kind === 'buildNice' ? 3 : 1;
        SFX.play('build' + lv); if (i != null && i >= 0) setTimeout(() => cellBurst(i, ['straw', 'wood', 'gold'][lv - 1]), 120); return;
      }
      if (kind === 'picnic') { SFX.play('good'); if (i != null && i >= 0) setTimeout(() => cellBurst(i, 'confetti'), 100); return; }
      if (kind === 'mono') { SFX.play('mono'); if (i != null) { if (!reduced) { document.body.classList.add('pairing'); setTimeout(() => document.body.classList.remove('pairing'), 1800); } glance(g, g.groupCells(B[i].g).map(center), () => pairFrame(g, i)); } return; }
      if (kind === 'coinIn') { if (H(p)) SFX.play('coinIn'); return; }
      if (kind === 'salary') { if (H(p)) SFX.play('coinIn'); flyAcorns(g, p, p, world.querySelector('.cell[data-i="0"]')); return; }
      if (kind === 'toll') { if (H(p)) SFX.play('coinOut'); else if (H(o)) SFX.play('coinIn'); return; }
      if (kind === 'coinOut') { if (H(p)) SFX.play('coinOut'); return; }
      if (kind === 'acquire') { SFX.play(H(o) ? 'bad' : 'build'); return; }
      if (kind === 'rps') { SFX.play(H(p) ? 'good' : 'coinIn'); flyAcorns(g, p); return; }
      if (kind === 'rpsBust') { SFX.play(H(p) ? 'bad' : H(o) ? 'good' : 'coinOut'); render(g); return; }
      if (kind === 'treeGot') { if (H(p)) SFX.play('coinIn'); flyAcorns(g, p); return; }
      if (kind === 'sell') { if (H(p)) SFX.play('sell'); return; }
      SFX.play(kind);
    },
    benchPlace(g, p, v) { benchPlace(g, p, v); },
    async chipFlow(g, moves) { await chipFlow(g, moves); },
    hold(g, ids) { ids.forEach(i => { if (i != null && i >= 0) chipHold(g, i); }); clearTimeout(UI.holdT); UI.holdT = setTimeout(() => chipLetAll(g), 6000); },
    say(g, p, tag, vars, after) {
      talk(p, pickLine(g.P[p], tag, vars), after || 0);
      if (tag === 'mono' && g.P[p].human) setTimeout(() => { if (UI.g === g) confetti('pop'); }, (after || 0) + PAIR_MS + 150);
      const ev = SPEC_EV[tag]; if (ev && Math.random() < 0.55) specChat(ev[0], ev[1], { ...specCtx(g), 상대: g.P[p].c.name, subj: g.P[p].key }, (after || 0) + 900, ev[2]);
    },

    async intro(g) {
      alive(g); render(g);
      UI.fit = false; TL.cur = -1; closeCard(); camTo(g.P[g.cur].pos);
    },

    async turnStart(g, p) {
      alive(g);
      if (Math.random() < 0.4) specIdle(g);
      tlTick(false); UI.hitMe = false; UI.actor = p; UI.said = {}; clearLines(); chase(); render(g); camTo(g.P[p].pos);
      const pl = g.P[p];
      if (pl.human) await handoff(g, p);
      if (pl.human && !(pl.train && B[pl.pos].t === 'train' && pl.cash >= CONFIG.eco.trainFee)) {
        const lim = CONFIG.win.roundLimit, left = lim - g.round + 1;
        const late = lim && left <= 5 ? `<p class="late">${left <= 1 ? '⏰ 오늘이 마지막 날이에요! 오늘이 끝났을 때' : `⏰ 이제 ${left}일 남았어요. ${lim}일이 지났을 때`} 재산이 가장 많은 친구가 이겨요.</p>` : '';
        for (;;) {
          const trapNote = pl.trap > 0 ? `<p class="late">🕳️ 함정에 빠졌어요! (앞으로 ${pl.trap}번 더 쉬어요) 앞길이 무서우면 안 굴리고 쉬어도 돼요.</p>` : '';
          openCard(charCardHTML(g, p) + trapNote + late + linesHTML() + sayHTML());
          const go = pl.trap > 0 ? '🕳️ 함정에서 나가기' : pl.skipNow ? '이번 차례 쉬기 ▶' : pl.diceN === 1 ? '🎲 주사위 하나 굴리기' : pl.diceN === 3 ? '🎲 주사위 셋 굴리기' : '🎲 주사위 굴리기';
          const now = pl.skipNow ? [] : g.usable(p), hand = [];
          [...new Set(pl.cards)].forEach(k => { const n = pl.cards.filter(x => x === k).length;
            hand.push({ v: 'c:' + k, dim: !now.includes(k), title: CARD[k].title, html: `${CARD_ICON(k)}<small>${esc(CARD[k].title)}</small>${n > 1 ? `<i>×${n}</i>` : ''}` }); });
          const v = await dock([{ label: go, v: 'go' }].concat(pl.trap > 0 ? [{ label: '안 굴리고 쉬기', v: 'stay', kind: 'no' }] : []), false, hand); alive(g); closeCard();
          if (v === 'go' || v === 'stay') { if (pl.trap > 0) pl.trapPick = v === 'go' ? 'out' : 'stay'; break; }
          const k = v.slice(2), ok = now.includes(k);
          cpop.className = 'k-' + (CARD_KIND[k] || 'share');
          cpop.innerHTML = `<div class="band"><span class="cf" style="--s:${SEAT[p]}">${pl.c.face}</span><span>${ok ? '이 카드를 지금 쓸까요?' : '지금은 쓸 수 없는 카드예요'}</span></div>` +
            `<div class="row"><div class="ic">${CARD_ICON(k)}</div><div style="min-width:0"><div class="tt">${esc(CARD[k].title)}</div><div class="tx">${esc(ok ? CARD[k].text.replace(/ ?가지고 있다가[^.]*\./, '').trim() : CARD[k].text)}</div></div></div>` + (ok ? '' : `<img class="nx" src="${TAP_IMG}" alt="" draggable="false">`);
          showCpop();
          let use = false;
          try { use = ok ? await dock([{ label: '쓸래요', v: true, kind: 'yes' }, { label: '그만두기', v: false, kind: 'no' }]) : await dock([{ label: '알겠어요', v: false }]); }
          finally { cpop.hidden = true; cpop.innerHTML = ''; }
          alive(g);
          if (use) { g.useCard(p, k); render(g); }
        }
      } else { await sleep(500 * spd()); alive(g); }
    },

    async dice(g, p, d, ctx = {}) {
      alive(g); const el = $('#dice'), ds = el.querySelectorAll('.die'), f = spd(), n = d.length;
      el.classList.remove('big', 'rpsv', 'treev'); ds.forEach((x, k) => { x.hidden = k >= n; });
      el.hidden = false; el.querySelector('.sum').textContent = '';
      const late = (CONFIG.win.roundLimit ? g.round >= CONFIG.win.roundLimit * 0.7 : g.round >= 30) || g.P[p].cash < 40;
      const just = UI.talk.some(e => e.p === p && e.at > performance.now() - 1500);
      const first = g.round === 1 && !ctx.trap && UI.rolled && !UI.rolled.has(p);
      if (first) { UI.rolled.add(p); if (!just) talk(p, pickLine(g.P[p], 'first')); renderTokens(g); renderChips(g); }
      else if (!g.P[p].human) { if (!just) talk(p, pickLine(g.P[p], ctx.trap ? 'diceTrap' : late && Math.random() < 0.6 ? 'diceLate' : 'dice')); renderTokens(g); renderChips(g); }
      const s = d.reduce((x, y) => x + y, 0), twin = n >= 2 && d.every(x => x === d[0]);
      if (use3D()) {
        el.hidden = true; const pl = g.P[p];
        await DICE3D.roll(g, d, String(s), twin, f, { colors: d.map(() => p % 4), badge: { face: pl.c.face, name: pl.c.name, color: SEAT[p % 4], num: String(s), twin: twin ? (n === 3 ? '셋 다 같아요!' : '쌍둥이!') : '' } });
        d3check(); UI.stepN = 0;
        UI.lines.push(n === 1 ? `🎲 ${s}` : `🎲 ${d.join(' + ')} = ${s}`); sawLine();
      } else {
      const frames = reduced ? 1 : Math.max(4, Math.round(9 * f));
      el.classList.add('shake');
      for (let k = 0; k < frames; k++) {
        for (let j = 0; j < n; j++) drawDie(ds[j], rollD6(), p % 4);
        if (k % 2 === 0) SFX.play('rattle', { dur: frames * 0.07, n });
        await sleep(70); alive(g);
      }
      el.classList.remove('shake');
      d.forEach((v, j) => drawDie(ds[j], v, p % 4)); SFX.play('diceEnd', twin); UI.stepN = 0;
      el.querySelector('.sum').textContent = twin ? `${s} ${n === 3 ? '셋 다 같아요!' : '쌍둥이!'}` : `${s}`;
      UI.lines.push(n === 1 ? `🎲 ${s}` : `🎲 ${d.join(' + ')} = ${s}`); sawLine();
      await sleep(750 * f); alive(g);
      el.hidden = true;
      } if (UI.speed !== 'fast') UI.talk = UI.talk.filter(e => e.p !== p);
      const noDbl = ctx.again || ctx.dbl === 2 || ctx.noAgain;
      const tag = ctx.trap ? null : twin ? (noDbl ? null : ctx.dbl === 1 ? 'diceDbl2' : 'diceDbl') : s <= (n === 1 ? 1 : 2 * n) && Math.random() < 0.6 ? 'diceLow' : s >= (n === 1 ? 6 : 5 * n) && Math.random() < 0.6 ? 'diceHigh' : null;
      if (tag) talk(p, pickLine(g.P[p], tag));
      renderTokens(g); renderChips(g);
    },
    async bigDie(g, p, n) {
      alive(g); const el = $('#dice'), f = spd();
      if (use3D()) {
        el.hidden = true; const pl = g.P[p];
        let vals; if (n === 1) vals = [1]; else { const lo = Math.max(1, n - 6), hi = Math.min(6, n - 1), a = lo + Math.floor(Math.random() * (hi - lo + 1)); vals = [a, n - a]; }
        await DICE3D.roll(g, vals, `${n}칸!`, false, f, { colors: vals.map(() => p % 4), badge: { face: pl.c.face, name: pl.c.name, color: SEAT[p % 4], num: `${n}칸!` } });
        d3check(); UI.stepN = 0; return;
      }
      el.classList.add('big'); el.classList.remove('rpsv', 'treev'); el.querySelectorAll('.die').forEach(d => { d.hidden = true; });
      el.hidden = false; const sum = el.querySelector('.sum');
      const frames = reduced ? 1 : Math.max(3, Math.round(10 * f));
      for (let k = 0; k < frames; k++) { sum.textContent = `🎲 ${1 + Math.floor(Math.random() * 12)}`; if (k % 2 === 0) SFX.play('rattle', { dur: frames * 0.07, n: 2 }); await sleep(70); alive(g); }
      SFX.play('diceEnd', false); UI.stepN = 0;
      sum.textContent = `🎲 ${n}칸!`;
      await sleep(900 * f); alive(g); el.hidden = true;
    },

    async trainOn(g, p, dest) {
      alive(g); const pl = g.P[p], box = $('#tokens'); if (!box) return;
      let el = box.querySelector('.ride'); if (el) el.remove();
      el = document.createElement('div'); el.className = 'ride';
      const TW = 140, TH = Math.round(TW * TRAIN.h / TRAIN.w), [x0, y0, x1, y1] = TRAIN.win;
      const ww = (x1 - x0) * TW, bw = Math.round(ww * 1.6), bh = Math.round(bw * 235 / 231), [fx, fy] = RIDE_FACE[pl.key] || [0.5, 0.4];
      const bl = (x0 + x1) / 2 * TW - fx * bw, bt = Math.max(0, (y0 + y1) / 2 * TH - fy * bh);
      el.innerHTML = `<div class="rw">${BODY[pl.key] ? `<img class="rb" src="${BODY[pl.key]}" alt="" draggable="false" style="left:${bl.toFixed(1)}px;top:${bt.toFixed(1)}px;width:${bw}px;height:${bh}px">` : ''}<img class="rt" src="${TRAIN.src}" alt="" draggable="false"></div>`;
      box.appendChild(el);
      UI.ride = { p, el, TW, TH, at: pl.pos, puffAt: 0, n: 0 };
      const tok = box.querySelector(`[data-p="${p}"]`); if (tok) tok.style.visibility = 'hidden';
      rideFace(pl.pos, (pl.pos + 1) % N); ridePlace(pl.pos, 0);
      camTo(pl.pos);
      BGM.hush(true);
      const fast = UI.speed === 'fast'; UI.ride.T = quick() ? 1400 : fast ? 2000 : 3600;
      if (fast) SFX.play('trainRide'); else SFX.play('trainRun', { T: 4.05, w: 2.3, wl: 1.2 });
      await sleep(fast ? 200 : 450); alive(g);
      if (UI.speed !== 'fast') rideCheer(g, p);
    },
    async trainOff(g, p) {
      const R = UI.ride; UI.ride = null; if (!R) return;
      SFX.play('steamHiss'); await sleep(UI.speed === 'fast' ? 300 : 600); BGM.hush(false);
      R.el.style.opacity = '0';
      const tok = $('#tokens') && $('#tokens').querySelector(`[data-p="${p}"]`); if (tok) tok.style.visibility = '';
      setTimeout(() => R.el.remove(), 320);
      alive(g); renderTokens(g);
    },
    async step(g, p, n, snow) {
      if (UI.ride && UI.ride.p === p) {
        alive(g); const R = UI.ride, to = g.P[p].pos, k = R.n++;
        const T = R.T || 4800, e = [1.9, 1.5, 1.2];
        const wOf = j => Math.max(j < 3 ? e[j] : 1, n - 1 - j < 3 ? e[n - 1 - j] : 1);
        let W = 0; for (let j = 0; j < n; j++) W += wOf(j);
        const ms = T * wOf(k) / W;
        rideFace(R.at, to); ridePuff(); ridePlace(to, ms); R.at = to;
        chase(); renderTokens(g); renderChips(g); camTo(to); 
        await sleep(ms); alive(g); return;
      }
      alive(g); chase(); if (snow) SFX.play('skip'); else SFX.play('step', UI.stepN = (UI.stepN || 0) + 1); renderTokens(g); renderChips(g); camTo(g.P[p].pos);
      if (snow) fxClass(world.querySelector(`#tokens [data-p="${p}"]`), 'hop', 280);
      await sleep(Math.min(CONFIG.ui.stepMs, CONFIG.ui.maxMoveMs / n) * spd()); alive(g);
    },
    async jump(g, p) { alive(g); chase(); render(g); camTo(g.P[p].pos); await sleep(600 * spd()); alive(g); },
    async arrive(g, p, i) {
      alive(g); SFX.play('arrive'); const el = world.querySelector(`.cell[data-i="${i}"]`);
      el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
      setTimeout(() => el.classList.remove('hit'), 700);
    },
    async rpsStart(g, p, o) {
      alive(g); render(g); camTo(g.P[p].pos);
      const el = $('#dice'), sum = el.querySelector('.sum'), A = g.P[p], O = g.P[o];
      el.classList.add('big', 'rpsv'); el.classList.remove('treev'); el.querySelectorAll('.die').forEach(d => { d.hidden = true; }); el.hidden = false;
      sum.innerHTML = `<div class="rt">\ue10a 가위바위보 칸!</div><div class="rf">${A.c.face}<small>대</small>${O.c.face}</div>` +
        `<div class="rd">${(g.rpsNow || '').split(/(?<=[.!?]"?)\s+/).map(s => `<span>${esc(s)}</span>`).join('')}</div><div class="rs">이긴 친구가 도토리 ${CONFIG.eco.rpsWin}개를 가져가요!</div>`;
      SFX.play('good'); sawLine();
      await sleep(2600 * spd()); alive(g);
      if (A.human || O.human) el.hidden = true;
    },
    async rps(g, p, o, a, b) {
      alive(g); render(g); camTo(g.P[g.cur].pos);
      const el = $('#dice'), sum = el.querySelector('.sum'), H = ['✌️', '✊', '✋'], f = spd(), A = g.P[p], O = g.P[o];
      el.classList.add('big', 'rpsv'); el.classList.remove('treev'); el.hidden = false; el.querySelectorAll('.die').forEach(d => { d.hidden = true; });
      const show = (x, y, say) => { sum.innerHTML = `<div class="rf"><span class="rfa">${A.c.face}</span><b>${H[x]}</b><b>${H[y]}</b><span class="rfo">${O.c.face}</span></div><div class="rc">${say}</div>`; };
      const CH = ['가위!', '바위!', '보!'], per = reduced ? 1 : 2;
      for (let k = 0; k < 3 * per; k++) { show(k % 3, (k + 1) % 3, CH[Math.floor(k / per)]); SFX.play('tick'); await sleep((reduced ? 200 : 260) * Math.max(0.6, f)); alive(g); }
      const tie = a === b, w = (a - b + 3) % 3 === 1 ? A : O;
      const nm = esc(josa(w.c.name, '이', '가')), again = g.rpsW >= 0;
      show(a, b, tie ? '비겼어요! 한 번 더!' : !again ? `${nm} 이겼어요!` : w.i === g.rpsW ? `${nm} 또 이겼어요!` : `${nm} 막았어요!`); SFX.play('diceEnd', false);
      if (!tie) {
        const prize = CONFIG.eco.rpsWin, pot = g.rpsPot || prize, win = !again || w.i === g.rpsW;
        const who = (win ? w : g.P[g.rpsW]) === A ? '.rfa' : '.rfo', face = sum.querySelector(who), amt = !again ? prize : win ? pot : pot - prize;
        if (face && amt > 0) {
          const tag = document.createElement('i'); tag.className = 'rgain' + (win ? '' : ' dn'); tag.textContent = (win ? '+' : '−') + amt; face.appendChild(tag);
          if (!reduced) { if (win) flyBetween(sum.querySelector('.rf'), face, 4); else fxClass(face, 'rlose', 700); }
        }
      }
      await sleep((tie ? 1000 : 1300) * f); alive(g); el.hidden = true;
    },

    async tree(g, p, e) {
      alive(g); render(g); camTo(g.P[p].pos);
      const el = $('#dice'), sum = el.querySelector('.sum'), f = spd(), pl = g.P[p], per = CONFIG.eco.tree.per;
      el.classList.remove('wob'); el.classList.add('big', 'rpsv', 'treev'); el.querySelectorAll(':scope > .die').forEach(d => { d.hidden = true; }); el.hidden = false;
      if (e.kind === 'first' || e.first || !sum.querySelector('.tg')) sum.innerHTML = `<div class="rt"> 도토리 나무 흔들기!</div><div class="tg"><img class="ti" src="${UI_IMG.tree}" alt="" draggable="false"><div class="tdie"></div></div><div class="tb"></div><div class="rc"></div><div class="rs"><span>더 흔들면 품에 모여요</span> · <span>1이나 6이 나오면 도둑이 가져가요</span></div>`;
      const ti = sum.querySelector('.ti'), td = sum.querySelector('.tdie'), tb = sum.querySelector('.tb'), rc = sum.querySelector('.rc'), rs = sum.querySelector('.rs');
      const nums = (bk, ar) => { tb.innerHTML = `<span class="tf">${pl.c.face}</span> <span class="tbk">🧺 바구니 <b>${bk}</b></span> · <span class="tar">품 <b>${ar}</b></span>`; };
      const draw = (face, msg, bad, bk = e.basket, ar = e.arms) => {
        td.hidden = !face; if (face) { if (use3D()) DICE3D.drawThumb(td, face, p % 4); else drawDie(td, face, p % 4); }
        nums(bk, ar); rc.textContent = msg; rc.classList.toggle('bad', !!bad); rs.hidden = e.kind === 'end';
      };
      const drop = (to, n, onLand) => {
        const done = () => { if (onLand) onLand(); };
        if (reduced || !to || !ti.isConnected) return done();
        const A = ti.getBoundingClientRect(), Bx = to.getBoundingClientRect(); if (!A.width || !Bx.width) return done();
        const size = Math.max(18, Math.min(34, A.height * 0.14)), tx = Bx.left + Bx.width / 2, ty = Bx.top + Bx.height / 2; let left = n;
        for (let k = 0; k < n; k++) {
          const sx = A.left + A.width * (0.22 + 0.56 * Math.random()), sy = A.top + A.height * (0.12 + 0.34 * Math.random());
          const im = document.createElement('img'); im.src = ICONS['🌰']; im.className = 'flyac'; im.alt = '';
          im.style.width = im.style.height = size + 'px'; im.style.left = (sx - size / 2) + 'px'; im.style.top = (sy - size / 2) + 'px'; document.body.appendChild(im);
          const dx = tx - sx + (Math.random() - 0.5) * size, dy = ty - sy;
          im.animate([
            { transform: 'translate(0,0) scale(.7)', opacity: 0 },
            { transform: `translate(${dx * 0.08}px,${-size * 0.5}px) scale(1)`, opacity: 1, offset: 0.18 },
            { transform: `translate(${dx}px,${dy}px) scale(.85)`, opacity: 1 }
          ], { duration: 560 * Math.max(0.6, f), delay: k * 80 * Math.max(0.6, f), easing: 'cubic-bezier(.45,0,.9,.55)', fill: 'both' }).onfinish = () => { im.remove(); if (--left === 0) done(); };
        }
      };
      const thiefRun = th => new Promise(res => {
        if (reduced || !ti.isConnected) return res();
        const Er = el.getBoundingClientRect(), Tr = ti.getBoundingClientRect(), z = (Er.width / (el.offsetWidth || Er.width)) || 1;
        const R = { width: el.clientWidth }, T = { width: Tr.width / z, height: Tr.height / z }, H = T.height * 0.44, k = Math.max(0.6, f);
        const box = document.createElement('div'); box.className = 'thf'; const im = document.createElement('img'); im.alt = ''; im.draggable = false; box.appendChild(im); el.appendChild(box);
        const take = (to, cb) => {
          if (!e.lost) return cb();
          if (e.first) drop(to, Math.min(5, e.face), cb); else { flyBetween(tb.querySelector('.tar'), to, 4); setTimeout(cb, 650 * k); }
        };
        const T0 = { l: (Tr.left - Er.left) / z - el.clientLeft, t: (Tr.top - Er.top) / z - el.clientTop };
        if (th.k === 'cousin') {
          im.src = UI_IMG.cousinDown; box.style.height = H + 'px'; box.style.left = (T0.l + T.width * 0.5 - H * 0.55) + 'px'; box.style.top = (T0.t + T.height * 0.2) + 'px';
          box.animate([{ transform: `translateY(${-T.height * 0.25}px)`, opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translateY(${T.height * 0.3}px)`, opacity: 1 }],
            { duration: 620 * k, easing: 'cubic-bezier(.3,.1,.4,1)', fill: 'forwards' }).onfinish = () => take(box, () => {
            im.src = UI_IMG.cousinRun; if (e.lost) fxClass(im, 'xs-got', 600);
            box.animate([{ transform: `translateY(${T.height * 0.3}px)` }, { transform: `translate(${R.width - (T0.l + T.width * 0.5 - H * 0.55) + H}px,${T.height * 0.3}px)`, opacity: 0.2 }],
              { duration: 700 * k, delay: 180 * k, easing: 'ease-in', fill: 'forwards' }).onfinish = () => { box.remove(); res(); };
          });
        } else {
          im.src = UI_IMG.crow; box.style.height = H + 'px'; box.style.left = (T0.l + T.width * 0.5 - H * 0.6) + 'px'; box.style.top = (T0.t + T.height * 0.18) + 'px';
          const from = -(T0.l + T.width * 0.5) - H;
          box.animate([{ transform: `translate(${from}px,${-H * 0.9}px)`, opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: 'translate(0,0)', opacity: 1 }],
            { duration: 620 * k, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }).onfinish = () => take(box, () => {
            if (e.lost) { const ac = document.createElement('img'); ac.src = ICONS['🌰']; ac.className = 'thb'; ac.alt = ''; box.appendChild(ac); }
            box.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${R.width}px,${-H * 1.3}px)`, opacity: 0.2 }],
              { duration: 720 * k, delay: 200 * k, easing: 'ease-in', fill: 'forwards' }).onfinish = () => { box.remove(); res(); };
          });
        }
      });
      if (e.kind === 'end') {
        draw(0, !e.got ? '이번에는 하나도 못 주웠어요.' : e.lost && !e.arms ? `바구니의 도토리 ${e.got}개를 가져가요.` : `도토리 ${e.got}개를 주웠어요!`, !e.got);
        await sleep(1100 * f); alive(g); el.hidden = true; el.classList.remove('treev', 'wob'); return;
      }
      const pb = e.kind === 'first' || e.first ? 0 : e.basket, pa = e.kind === 'shake' ? e.arms - e.face * per : e.kind === 'thief' && !e.first ? e.lost : 0;
      el.classList.add('wob'); SFX.play('treeShake');
      const frames = reduced ? 1 : Math.max(4, Math.round(8 * f));
      if (use3D() && !reduced) { draw(e.face, '흔들흔들…', false, pb, pa); await DICE3D.rollMini(td, e.face, p % 4, Math.max(280, Math.round(560 * f)), () => UI.g === g); alive(g); }
      else for (let k = 0; k < frames; k++) { draw(rollD6(), '흔들흔들…', false, pb, pa); await sleep(70); alive(g); }
      el.classList.remove('wob');
      if (e.kind === 'thief') {
        const th = e.thief; draw(e.face, e.first ? `앗, ${th.come} 떨어지는 도토리 ${e.lost}개를 ${th.take}!` : e.lost ? `앗, ${th.come} 품에 있던 ${e.lost}개를 ${th.take}!` : `앗, ${th.name}다! 품이 비어서 괜찮아요.`, !!e.lost, pb, pa); SFX.play(th.sfx);
        const t0 = performance.now(); await thiefRun(th); alive(g);
        nums(e.basket, e.arms); if (e.lost && !e.first) fxClass(tb.querySelector('.tar'), 'jump', 320);
        await sleep(Math.max(500 * f, 2300 * f - (performance.now() - t0))); alive(g);
      } else {
        const first = e.kind === 'first', n = e.face * per;
        draw(e.face, first ? `도토리 ${n}개가 바구니에 쏙!` : `도토리 ${n}개가 더! 품에 안아요.`, false, pb, pa); SFX.play('treeDrop', e.face);
        drop(tb.querySelector(first ? '.tbk' : '.tar'), Math.min(5, e.face), () => { if (!tb.isConnected) return; nums(e.basket, e.arms); fxClass(tb.querySelector(first ? '.tbk' : '.tar'), 'jump', 320); });
        await sleep(1250 * f); alive(g);
      }
    },
    async treeAsk(g, p, st) {
      await handoff(g, p); alive(g); render(g); camTo(g.P[p].pos);
      $('#dice').hidden = true; document.body.classList.add('dim');
      openCard(head(g, p) + linesHTML() + sayHTML() + qHTML('\ue115 한 번 더 흔들까요?', [`🧺 바구니 ${st.basket}개 · 품 ${st.arms}개`]));
      const v = await dock([{ label: '\ue115 한 번 더 흔들기', v: true, kind: 'yes' }, { label: `🧺 그만 주울래요 (${st.basket + st.arms}개)`, v: false, kind: 'no' }], true);
      alive(g); closeCard(); return v;
    },
    async rpsAgain(g, w, l, pot) {
      alive(g); render(g); camTo(g.P[g.cur].pos);
      const el = $('#dice'), sum = el.querySelector('.sum'), W = g.P[w], L = g.P[l], prize = CONFIG.eco.rpsWin;
      el.classList.add('big', 'rpsv'); el.classList.remove('treev', 'wob'); el.querySelectorAll(':scope > .die').forEach(d => { d.hidden = true; }); el.hidden = false;
      sum.innerHTML = `<div class="rt">\ue10a 또 하기!</div><div class="rf">${W.c.face}<small>대</small>${L.c.face}</div><div class="rc">이기면 🌰 ${pot * 2}개!</div>` +
        `<div class="rs w">${pot > prize ? `지면 늘어난 ${pot - prize}개는 굴러가고 처음 딴 ${prize}개만 남아요` : `져도 처음 딴 ${prize}개는 그대로예요`}</div>`;
      SFX.play('again'); sawLine();
      await sleep(1700 * spd()); alive(g);
      if (W.human || L.human) el.hidden = true;
    },

    async ask(g, p, q, detail, meta) {
      await handoff(g, p); alive(g); render(g); camTo(g.P[p].pos);
      document.body.classList.add('dim');
      const v = meta && meta.buy != null ? !!(await cardAsk(buyHTML(g, p, meta.buy, [1])))
        : meta && meta.pg != null ? !!(await cardAsk(pgHTML(g, p, meta)))
        : await cardAsk((meta && meta.spend ? '<i class="spend" hidden></i>' : '') + qHTML(q, detail), [{ label: '예', v: true, kind: 'yes' }, { label: '아니오', v: false, kind: 'no' }]);
      alive(g); closeCard(); return v;
    },
    async choose(g, p, q, detail, opts, meta) {
      await handoff(g, p); alive(g); render(g);
      if (meta && meta.rps != null) {
        camTo(g.P[g.cur].pos);
        const el = $('#dice'), sum = el.querySelector('.sum'), A = g.P[p], O = g.P[meta.rps];
        el.classList.add('big', 'rpsv'); el.classList.remove('treev', 'wob'); el.querySelectorAll(':scope > .die').forEach(d => { d.hidden = true; }); el.hidden = false;
        sum.innerHTML = `<div class="rt">${esc(q)}</div><div class="rf">${A.c.face}<small>대</small>${O.c.face}</div>` + (detail || []).filter(Boolean).map(d => `<div class="rs">${esc(d)}</div>`).join('');
        const v = await dock(opts.map(o => ({ label: o.label, v: o.v, kind: 'hand3' })), false);
        alive(g); return v;
      }
      camTo(g.P[p].pos);
      document.body.classList.add('dim');
      const v = meta && meta.buy != null ? await cardAsk(buyHTML(g, p, meta.buy, opts.map(o => o.v).filter(Boolean)))
        : meta && meta.acq != null ? await cardAsk(acqHTML(g, p, meta))
        : meta && meta.pg != null ? await cardAsk(pgHTML(g, p, meta))
        : await cardAsk(qHTML(q, detail), opts.map(o => ({ label: o.label, v: o.v, kind: 'opt' })));
      alive(g); closeCard(); return v;
    },
    async pickList(g, p, title, items, cancel, k) {
      await handoff(g, p); alive(g); render(g);
      const rows = items.length && items.every(it => it.row);
      if (rows) { UI.pickFit = UI.fit; UI.fit = true; applyCam(); UI.cands = items.map(it => it.row.cell); markCands(); }
      else document.body.classList.add('dim');
      openCard(cardBand(k) + `<div class="cscroll">${head(g, p) + linesHTML() + sayHTML() + qHTML(title)}</div>` + `<div class="list${!rows && items.length >= 4 ? ' two' : ''}${rows ? ' rows' : ''}">${items.map((it, n) => rows ? hRowHTML(g, it.row, n) :
        `<button type="button" class="b" data-v="${n}">${esc(it.label)}${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</button>`).join('')}` +
        (cancel ? `<button type="button" class="b" data-v="x">${esc(cancel)}</button>` : '') + '</div>');
      if (rows) { const L = cardEl.querySelector('.list.rows'), x = L.querySelector('[data-v="x"]');
        if (L.scrollHeight > L.clientHeight + 8) { const m = document.createElement('div'); m.className = 'hmore'; m.innerHTML = '<span>▾ 더 있어요</span>'; L.insertBefore(m, x); L.style.setProperty('--hm', (x ? x.offsetHeight + 8 : 6) + 'px'); L.onscroll = () => { m.hidden = L.scrollTop + L.clientHeight > L.scrollHeight - 8; }; } }
      let v;
      try { v = await waitList(cardEl); }
      finally { if (rows) { UI.cands = null; markCands(); UI.fit = !!UI.pickFit; UI.pickFit = null; applyCam(); if (!UI.manual && !UI.fit && g.P[UI.actor]) camTo(g.P[UI.actor].pos); } }
      alive(g); closeCard();
      return v === 'x' ? null : items[+v].v;
    },
    async pickCell(g, p, title, filter, opt = {}) {
      await handoff(g, p); alive(g); follow(); peek.hidden = true;
      UI.ztTemp = -0.15; applyCam(); $('#dice').hidden = true;
      const banner = $('#prompt'); $('#hud').hidden = true;
      const back = () => { $('#hud').hidden = false; UI.manual = false; UI.ztTemp = 0; applyCam(); };
      for (;;) {
        banner.classList.toggle('hascard', !!opt.card); banner.innerHTML = cardBand(opt.card) + `<div class="pt">${esc(title)}</div>`; banner.hidden = false;
        const i = await new Promise(res => {
          UI.picking = { filter, res }; render(g);
          if (opt.cancel) { dockEl.className = ''; dockEl.innerHTML = '<button type="button" class="db no">그만두기</button>'; dockEl.hidden = false; dockEl.firstChild.onclick = () => res(-1); }
        });
        if (opt.cancel) { dockEl.hidden = true; dockEl.innerHTML = ''; }
        alive(g); UI.picking = null; render(g); banner.hidden = true;
        if (i < 0) { back(); return null; }
        const c = B[i];
        let d = c.t === 'land' ? (g.owner[i] < 0 ? `빈 땅 · 🌰 ${g.price(i)}` : `${g.P[g.owner[i]].c.face} ${g.P[g.owner[i]].c.name}의 집 · 사용료 ${g.toll(i).total}`) : (c.sub || '');
        if (g.owner[i] === p) d = '내 장소';
        if (g.mochi.has(i)) d += ' · \ue11a 찹쌀떡';
        if (c.t === 'land' && g.weather[c.g]) { const w = g.weather[c.g]; if (w.until) d += ' · \ue119 눈'; if (w.rain) d += ' · \ue118 비' + (w.rain > 1 ? ' ×' + w.rain : ''); }
        const v = await cardAsk(qHTML(opt.ask ? `${c.icon} ${opt.ask(i)}` : `${c.icon} ${ro(c.name)} 갈까요?`, [d]), [{ label: '예', v: true, kind: 'yes' }, { label: '아니오', v: false, kind: 'no' }]); alive(g); closeCard();
        if (v) { back(); return i; }
      }
    },
    async notice(g, p, card) {
      alive(g); render(g); $('#dice').hidden = true; closeCard();
      const pl = g.P[p];
      if ((UI.lines[UI.lines.length - 1] || '').includes(card.title)) sawLine();
      const first = cardNew(card.k), tap = UI.flow === 'tap' || pl.human || first;
      if (!tap && UI.speed === 'fast') {
        cpop.className = 'mini k-' + (CARD_KIND[card.k] || 'share');
        cpop.innerHTML = `<div class="row"><span class="cf" style="--s:${SEAT[p]}">${pl.c.face}</span><div class="ic">${CARD_ICON(card.k)}</div><div class="tt">${esc(card.title)}</div></div>`;
        showCpop(); SFX.play('card');
        try { await sleep(600); } finally { cpop.hidden = true; cpop.innerHTML = ''; }
        alive(g); return;
      }
      cpop.className = 'k-' + (CARD_KIND[card.k] || 'share');
      cpop.innerHTML = `<div class="band"><span class="cf" style="--s:${SEAT[p]}">${pl.c.face}</span><span>${esc(josa(pl.c.name, '이', '가'))} <b>‘${esc(card.title)}’</b> 카드를 뽑았어요!</span></div>` +
        `<div class="row"><div class="ic">${CARD_ICON(card.k)}</div><div class="tx one">${esc(card.text)}</div></div>` +
        `${sayHTML()}` + (tap ? `<img class="nx" src="${TAP_IMG}" alt="" draggable="false">` : '');
      showCpop();
      SFX.play('card');
      try { await next('확인 ▶', !tap); } finally { cpop.hidden = true; cpop.innerHTML = ''; }
      alive(g);
    },

    sell(g, p, amt) {
      alive(g);
      return new Promise(res => {
        const pl = g.P[p], list = g.assets(p).sort((a, b) => g.sellValue(a) - g.sellValue(b)), sel = new Set();
        const sum = () => [...sel].reduce((s, i) => s + g.sellValue(i), 0);
        function draw() {
          const keep = [...ov.querySelectorAll('.panel, .slist')].map(e => e.scrollTop);
          const need = amt - pl.cash, short = need - sum();
          ov.innerHTML = `<div class="panel sellp" role="dialog" aria-label="팔기">` +
            `<h2>도토리가 모자라요!</h2><p class="st">내야 할 도토리 <b>${amt}</b> · 가진 도토리 <b>${pl.cash}</b> · 모자란 도토리 <b>${need}</b></p><p class="st hint">급하게 팔면 들인 도토리의 반만 받아요.</p>` +
            `<div class="auto"><button type="button" class="b" data-a="cheap">싼 것부터 딱 맞게</button><button type="button" class="b" data-a="exp">비싼 것부터 딱 맞게</button></div>` +
            `<div class="slist">${list.map(i => `<label class="srow"><input type="checkbox" id="sell-${i}" data-i="${i}"${sel.has(i) ? ' checked' : ''}>` +
              `<span class="sn">${B[i].icon} ${esc(B[i].name)}</span><span class="ss">${B[i].t === 'pg' ? '놀이터' : g.hName(i)}</span>` +
              `<span class="sv">+${g.sellValue(i)}</span><span class="stl">사용료 ${g.toll(i).total}</span></label>`).join('')}</div>` +
            `<div class="sfoot"><span class="${short > 0 ? 'bad' : 'good'}">팔 도토리 ${sum()} · ${short > 0 ? `아직 ${short} 모자라요` : `충분해요! 남는 도토리 ${-short}`}</span>` +
            `<button type="button" class="b yes" id="sellOk"${short > 0 ? ' disabled' : ''}>팔고 내기</button></div></div>`;
          ov.hidden = false;
          ov.querySelectorAll('.panel, .slist').forEach((e, k) => { if (keep[k]) e.scrollTop = keep[k]; });
          ov.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { sel.clear(); g.autoSell(p, amt, b.dataset.a === 'cheap' ? 'cheap' : 'exp').forEach(i => sel.add(i)); draw(); }));
          ov.querySelectorAll('input[data-i]').forEach(cb => cb.addEventListener('change', () => { const i = +cb.dataset.i; cb.checked ? sel.add(i) : sel.delete(i); draw(); }));
          $('#sellOk').addEventListener('click', () => { if (UI.g !== g) return; ov.hidden = true; ov.innerHTML = ''; res([...sel]); });
        }
        draw();
      });
    },

    async borrow(g, p, to, amt) {
      alive(g); render(g); camTo(g.P[p].pos);
      document.body.classList.add('dim');
      openCard(head(g, p) + linesHTML() + sayHTML() + qHTML('도토리가 바닥났어요! 햇님 은행에서 빌릴까요?', [
        `땅과 집을 다 팔아도 ${g.P[to].c.name}에게 낼 사용료 🌰 ${amt}개가 모자라요.`,
        `빌리면 사용료는 은행이 대신 내 줘요. 가진 땅과 집은 모두 내놓고, 도토리 🌰 ${CONFIG.eco.borrow}개로 다시 시작해요. 갚지 않아도 돼요.`,
        '한 판에 한 번만 빌릴 수 있어요. 또 바닥나면 그때는 게임이 끝나요.']));
      const v = await dock([{ label: '빌리기', v: true, kind: 'yes' }, { label: '그만할래요', v: false, kind: 'no' }]); alive(g); closeCard(); return v;
    },
    async bankrupt(g, p, to, total) {
      alive(g); render(g); camTo(g.P[p].pos);
      openCard(head(g, p) + linesHTML() + sayHTML() + qHTML(`😢 ${g.P[p].c.name}의 도토리가 바닥났어요`,
        [`땅까지 모두 팔아도 🌰 ${total}뿐이라 모자라요.`, to >= 0 ? `${g.P[to].c.name}에게 🌰 ${total}개를 주고 게임에서 빠져요.` : null]));
      await next(null, !(UI.flow !== 'tap' && (g.P[p].human || (to >= 0 && g.P[to].human)))); alive(g);
      tlTick(false); closeCard(); clearLines(); UI.talk = []; UI.bench = null; render(g);
      if (p !== g.anchor && g.P.filter(x => x.alive).length > 1) {
        const M = SPEC_MAT(); await lookPts(g, [[M.x + M.w / 2, M.y + 30]]); specJoin(g, p); await lookBack(g, 2200); }
    },

    async look(g, cells) { alive(g); if (friendGo(g) && cells.some(i => g.owner[i] >= 0 && g.P[g.owner[i]].human)) UI.hitMe = true; render(g); UI.lookCells = cells; await lookPts(g, cells.map(center)); },
    async lookEnd(g, hold, pre) {
      alive(g); if (pre) { await sleep(pre); alive(g); }
      render(g); (UI.lookCells || []).forEach(i => fxClass(world.querySelector(`.cell[data-i="${i}"]`), 'lookp', 950)); UI.lookCells = null;
      await lookBack(g, hold);
    },

    async endStep(g, p, again) {
      alive(g); render(g); camTo(g.P[p].pos);
      const pl = g.P[p], label = again ? (pl.human ? '🎲 한 번 더 굴리기' : '다음 ▶ 한 번 더') : '다음 ▶';
      openCard(head(g, p) + linesHTML() + sayHTML());
      const wait = (again && pl.human) || (UI.flow !== 'tap' && UI.hitMe); UI.hitMe = false;
      await dock([{ label, v: 'go' }], false, [], wait ? 0 : readMs()); alive(g);
      tlTick(false); closeCard(); $('#dice').hidden = true; clearLines(); UI.talk = []; UI.bench = null; render(g);
    },

    async gameOver(g) {
      alive(g); dropSave(); render(g);
      BGM.fadeOut(1.7); SFX.play(g.over && g.over.winner >= 0 && g.P[g.over.winner].human ? 'win' : 'lose');
      if (UI.lines.length) { openCard(head(g, g.cur) + linesHTML() + sayHTML()); await next(null, true); alive(g); closeCard(); }
      $('#dice').hidden = true;
      showGameOver(g);
    },
  };
  {
    const hu = (g, ...ids) => ids.some(i => i != null && i >= 0 && g.P[i] && g.P[i].human), no = () => false;
    const skipIf = (name, show, instead) => { const f = io[name]; io[name] = function (g, ...a) { if (!skipOn(g) || show(g, ...a)) return f.call(io, g, ...a); alive(g); return instead ? instead(g, ...a) : undefined; }; };
    skipIf('turnStart', no, (g, p) => { tlTick(false); UI.hitMe = false; UI.actor = p; UI.said = {}; clearLines(); });
    skipIf('dice', no, (g, p, d) => { UI.lines.push(d.length === 1 ? `🎲 ${d[0]}` : `🎲 ${d.join(' + ')} = ${d.reduce((x, y) => x + y, 0)}`); });
    ['bigDie', 'trainOn', 'step', 'jump', 'arrive', 'tree', 'notice', 'benchPlace'].forEach(k => skipIf(k, no));
    skipIf('exchange', (g, e) => hu(g, e.from, e.to)); skipIf('cardScene', sceneMine);
    skipIf('chipFlow', (g, mv) => mv.some(m => hu(g, m.from, m.to)));
    skipIf('sfx', (g, k, p, o) => hu(g, p, o));
    skipIf('look', (g, cells) => cells.some(i => hu(g, g.owner[i]))); skipIf('lookEnd', () => !!UI.lookCells);
    ['rpsStart', 'rps', 'rpsAgain'].forEach(k => skipIf(k, (g, a, b) => hu(g, a, b)));
    skipIf('endStep', () => !!UI.hitMe, async g => { tlTick(false); chipLetAll(g); clearLines(); UI.talk = []; UI.bench = null; render(g); await sleep(160); alive(g); });
  }

  // ---- 화면 전환 ----
  function resetTransient() {
    document.body.classList.remove('ttl', 'o-hop', 'festshow', 'introview', 'o-nocell', 'o-wave', 'o-nologo', 'o-nospec', 'o-hl', 'o-day', 'o-names', 'o-meta');
    UI.openCam = null; UI.opening = false; UI.openTok = null;
    document.body.classList.remove('dockcol');
    DICE3D.stop(); closeCard(); cpop.hidden = true; cpop.innerHTML = ''; dockEl.hidden = true; dockEl.innerHTML = ''; $('#dice').hidden = true; $('#prompt').hidden = true;
    { const cf = $('#confetti'); if (cf) cf.remove(); cancelAnimationFrame(confettiRaf); }
    if (UI.xs) { UI.xs.remove(); UI.xs = null; } document.querySelectorAll('#ui > .xs').forEach(x => x.remove());
    peek.hidden = true; UI.picking = null; UI.fit = false; UI.manual = false; UI.ztTemp = 0; clearLines(); UI.talk = []; UI.bench = null;
    $('#hud').hidden = false; $('#zoom').hidden = false; fsLabel(); muteLabel();
  }
  const canFS = !!(document.documentElement.requestFullscreen);
  function fsLabel() {
    const b = $('#btnFS'); b.hidden = !canFS;
    const on = !!document.fullscreenElement; b.innerHTML = on ? FS_OFF_ICON : FS_ICON; b.setAttribute('aria-label', on ? '전체 화면 끄기' : '전체 화면');
  }
  document.addEventListener('fullscreenchange', fsLabel);

  // ---- 시작 장면 ----
  const OPEN_LINE = { x0: 470, y0: 380, x1: 1090, y1: 740 }, OPEN_FRONT = { x0: 470, y0: 410, x1: 1090, y1: 830 }, OPEN_STEP = 84, OPEN_NEAR = { x0: 600, y0: 470, x1: 990, y1: 760 }, OPEN_WIDE = { x0: 500, y0: 180, x1: 1060, y1: 770 };
  const OPEN_FEET = 630, OPEN_MID = 780, OPEN_GAP = 96, OPEN_SEEN = 'opening';
  const OPEN_DAY = 'ttm-open-day';
  const openToday = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const openFullDue = () => { if (!seenHints().has(OPEN_SEEN)) return true; try { return localStorage.getItem(OPEN_DAY) !== openToday(); } catch (e) { return true; } };
  const topBand = () => { const tr = $('#topright'); return tr && tr.offsetWidth ? localBox(tr.getBoundingClientRect()).b + 6 : 0; };
  const dockBand = () => UI.dockBox || { w: Math.round(stage.clientWidth * 0.2), h: Math.round(stage.clientHeight * 0.17) };
  const openCam = (box, dock) => {
    UI.fit = false; const top = topBand(); UI.openCam = { ...box, top };
    if (!dock) return;
    const vw = stage.clientWidth, vh = stage.clientHeight, d = dockBand(), bw = box.x1 - box.x0, bh = box.y1 - box.y0;
    const sc = (r, b) => Math.min((vw - r) / bw, (vh - top - b) / bh) * 0.94;
    const s0 = sc(0, 0), cx = (box.x0 + box.x1) / 2, xs = [...world.querySelectorAll('#ostage .ofig')].map(e => +e.dataset.x);
    if (!xs.length || top + (vh - top) / 2 + (box.y1 - (box.y0 + box.y1) / 2) * s0 <= vh - d.h) return;
    const half = 42, need = vw / 2 + (Math.max(...xs) - cx) * s0 + half - (vw - d.w) + 4, room = vw / 2 + (Math.min(...xs) - cx) * s0 - half - 4;
    if (need <= 0) return;
    UI.openCam = need <= room ? { ...box, top, l: -need, r: need } : sc(d.w, 0) >= sc(0, d.h) ? { ...box, top, r: d.w } : { ...box, top, bot: d.h };
  };
  function openBoardCam() {
    UI.fit = false;
    const box = { x0: -14, y0: -14, x1: BW + 14, y1: BH + 14, fill: 1 }, vw = stage.clientWidth, vh = stage.clientHeight, top = topBand(), d = dockBand();
    const sc = (r, b) => Math.min((vw - r) / (box.x1 - box.x0), (vh - top - b) / (box.y1 - box.y0));
    const s0 = sc(0, 0), bw = (box.x1 - box.x0) * s0, bh = (box.y1 - box.y0) * s0;
    if ((vw + bw) / 2 <= vw - d.w || top + (vh - top + bh) / 2 <= vh - d.h) { UI.openCam = { ...box, top }; return; }
    UI.openCam = sc(d.w, 0) >= sc(0, d.h) ? { ...box, top, r: d.w } : { ...box, top, bot: d.h };
  }
  const oFill = t => String(t).replace(/\{날\}/g, CONFIG.win.roundLimit);
  function oFig(k, me) {
    const el = document.createElement('div'); el.className = 'ofig'; el.dataset.k = k;
    el.innerHTML = `<span class="face">${BD(k) || CHARS[k].face}</span><div class="ounder">${me ? `<span class="ome">${esc(me)}</span>` : ''}</div>`;
    return el;
  }
  function oPlace(el, x) {
    el.style.left = (x - 26) + 'px'; el.style.top = (OPEN_FEET - 39) + 'px'; el.dataset.x = x;
    el.classList.toggle('fl', Math.abs(x - OPEN_MID) > 1 && (x < OPEN_MID ? 1 : -1) !== (SPEC_DIR[el.dataset.k] || 1));
  }
  let oN = 0;
  const oBox = e => localBox(e.getBoundingClientRect());
  const oHit = (a, c) => !(a.r <= c.l + 2 || a.l >= c.r - 2 || a.b <= c.t + 2 || a.t >= c.b - 2);
  function oFlip(b) {
    b.classList.add('dn'); b.dataset.oy = 0; b.style.setProperty('--oy', '0px');
    const u = b.parentElement && b.parentElement.querySelector(':scope > .ounder');
    if (u && u.offsetHeight) b.style.top = (u.offsetTop + u.offsetHeight + 6) + 'px';
  }
  const oBlocked = b => { const r = oBox(b), tr = $('#topright'), tb = tr && tr.offsetWidth ? oBox(tr) : null; return r.t < 2 || (tb && oHit(r, tb)); };
  function oResolve(round = 0, line = false) {
    const bs = [...world.querySelectorAll(line ? '#ostage .ofig > .obub' : '.obub')].sort((x, y) => x.dataset.n - y.dataset.n), k = UI.k || 1;
    for (let pass = 0; pass < 5; pass++) {
      let moved = false;
      for (let j = bs.length - 1; j > 0; j--) for (let i = j - 1; i >= 0; i--) {
        const A = oBox(bs[i]), N = oBox(bs[j]); if (!oHit(A, N)) continue;
        const o = bs[i], px = o.classList.contains('dn') ? N.b + 4 - A.t : A.b - (N.t - 4);
        if (px <= 0) continue;
        const v = (+o.dataset.oy || 0) + px / k; o.dataset.oy = v; o.style.setProperty('--oy', v.toFixed(1) + 'px'); moved = true;
      }
      if (!moved) break;
    }
    if (round < 2) { const up = bs.filter(b => !b.classList.contains('dn') && oBlocked(b)); if (up.length) { up.forEach(oFlip); oResolve(round + 1); } }
  }
  const oPool = (k, key) => (OPEN_CHAR[k] && OPEN_CHAR[k][key]) || OPEN_LINES[key];
  const OPEN_TIC = { tiger: /어흥|크르릉|하하/, rabbit: /깡충|지롱|헤헤|(^|[^가-힣])힝/, turtle: /엉금|느릿/, squirrel: /쪼르르|히히/, fox: /후후/, raccoon: /(^|[^가-힣])찍/, beaver: /(^|[^가-힣])깍/, sparrow: /(^|[^가-힣])짹/ };
  const oTicked = new Set(), oHeads = [];
  const oHead = l => ((l.replace(/^[^가-힣]+/, '').match(/^[가-힣]+/) || [''])[0]).slice(0, 2);
  const oPick = (k, pool) => {
    const re = OPEN_TIC[k]; let p = pool;
    if (re && oTicked.has(k)) { const q = pool.filter(l => !re.test(l)); if (q.length) p = q; }
    { const q = p.filter(l => { const h = oHead(l); return !oHeads.some(x => x.startsWith(h) || h.startsWith(x)); }); if (q.length) p = q; }
    const l = DECK.pick(p); if (re && re.test(l)) oTicked.add(k); oHeads.push(oHead(l)); if (oHeads.length > 3) oHeads.shift(); return l;
  };
  const oLine = (k, key) => { const p = oPool(k, key); return Array.isArray(p) ? oPick(k, p) : p; };
  const oKey = el => el.dataset.k || ((UI.spec || []).find(s => s.el === el) || {}).key;
  const oRow = el => { const xs = [...world.querySelectorAll('#ostage .ofig')].map(e => +e.dataset.x).sort((a, b) => a - b); return xs.indexOf(+el.dataset.x) % 2; };
  function oBub(el, text, dn, pd) {
    if (!el || !text) return null;
    const b = document.createElement('div'); b.className = 'obub' + (dn ? ' dn' : ''); b.dataset.n = ++oN; el.appendChild(b);
    const k = oKey(el);
    if (UI.openCam && UI.openCam.fill && k && CHARS[k]) { const f = document.createElement('span'); f.className = 'obf'; f.textContent = CHARS[k].face; b.appendChild(f); }
    b.appendChild(document.createTextNode(oFill(text)));
    { const L = UI.openLog, z = L && L[L.length - 1], t = oFill(text); if (L && k && CHARS[k] && !(z && z.k === k && z.t === t)) L.push({ k, t }); }
    fxClass(el, el.classList.contains('spec') ? 'talk' : 'hop', 600);
    oLay(b, el, dn, pd); return b;
  }
  function oLay(b, el, dn, pd) {
    const pops = [...world.querySelectorAll('#ostage .ofig')].flatMap(e => e.getAnimations()).filter(a => a.animationName === 'oPop').map(a => [a, a.currentTime || 0]);
    pops.forEach(([a]) => { a.currentTime = a.effect.getComputedTiming().endTime - 0.1; });
    try { oLay0(b, el, dn, pd); } finally { pops.forEach(([a, t]) => { a.currentTime = t; }); }
  }
  function oLay0(b, el, dn, pd) {
    if (!(el.matches('#ostage .ofig') && !(UI.openCam && UI.openCam.fill))) { oFit(b, el, !!dn); return; }
    b.classList.remove('dn'); b.style.top = ''; b.dataset.oy = 0; ['--oy', '--bx', '--tx'].forEach(v => b.style.removeProperty(v));
    if (pd && oRow(el) === 1) { const v = b.offsetHeight + 6 / (UI.k || 1); b.dataset.oy = v; b.style.setProperty('--oy', v.toFixed(1) + 'px'); }
    const line = [...world.querySelectorAll('#ostage .ofig > .obub')].sort((x, y) => x.dataset.n - y.dataset.n);
    b.style.animation = 'none';
    world.querySelectorAll('.obub').forEach(e => e.getAnimations().forEach(a => a.finish()));
    const fitted = line.some(x => x !== b && x.dataset.fit);
    if (fitted) { b.dataset.fit = 1; oFit(b, el, false); return; }
    oResolve(2, true);
    const SW = stage.clientWidth, SH = stage.clientHeight, k = UI.k || 1; let nudged = false;
    line.forEach(x => { const r = oBox(x), lim = (r.r - r.l) / 2 - 16, dx = r.l < 4 ? 4 - r.l : r.r > SW - 4 ? SW - 4 - r.r : 0;
      if (dx && Math.abs(dx) <= lim) { const v = (parseFloat(x.style.getPropertyValue('--bx')) || 0) + dx / k; x.style.setProperty('--bx', v.toFixed(1) + 'px'); x.style.setProperty('--tx', (-v).toFixed(1) + 'px'); nudged = true; } });
    if (nudged) oResolve(2, true);
    const dk = oDock();
    const ov = (r, o) => Math.min(r.r, o.r) - Math.max(r.l, o.l) > 2 && Math.min(r.b, o.b) - Math.max(r.t, o.t) > 2;
    const bad = x => { const r = oBox(x), own = x.parentElement;
      return oBlocked(x) || r.l < 2 || r.r > SW - 2 || r.b > SH - 2 || ov(r, dk) || [...world.querySelectorAll('.obub')].some(y => y !== x && !line.includes(y) && ov(r, oBox(y)))
        || [...world.querySelectorAll('#ostage .ofig .face, #spec .spec .sf, #ostage .ofig .ounder')].some(f => !own.contains(f) && f.offsetWidth && ov(r, oBox(f)))
        || line.some(y => y !== x && ov(r, oBox(y))); };
    if (line.some(bad)) {
      line.forEach(x => { x.style.display = 'none'; });
      line.forEach(x => { x.style.display = ''; x.dataset.fit = 1; x.dataset.oy = 0; x.style.setProperty('--oy', '0px'); oFit(x, x.parentElement, false); });
    }
    b.style.animation = '';
  }
  function oFit(b, el, pref) {
    const k = UI.k || 1, W = stage.clientWidth, H = stage.clientHeight;
    const u = el.querySelector(':scope > .ounder'), uTop = u && u.offsetHeight ? u.offsetTop + u.offsetHeight + 6 : null;
    const put = (dn, dx, dy) => {
      b.classList.toggle('dn', dn); b.style.top = dn && uTop != null ? uTop + 'px' : '';
      b.dataset.oy = (dn ? dy : -dy) / k;
      b.style.setProperty('--bx', (dx / k).toFixed(1) + 'px'); b.style.setProperty('--oy', ((dn ? dy : -dy) / k).toFixed(1) + 'px');
      b.style.setProperty('--tx', (-dx / k).toFixed(1) + 'px');
    };
    const live = e => { e.getAnimations().forEach(a => a.finish()); return oBox(e); };
    b.style.animation = 'none';
    put(false, 0, 0); const up = oBox(b); put(true, 0, 0); const dnB = oBox(b);
    const w = up.r - up.l, h = up.b - up.t;
    if (!(w > 0 && h > 0)) { put(pref, 0, 0); b.style.animation = ''; return; }
    const obs = [];
    const tr = $('#topright'); if (tr && tr.offsetWidth) obs.push([oBox(tr), 6]);
    const dk = $('#dock'); if (dk && !dk.hidden) dk.querySelectorAll('button, .db').forEach(x => { if (x.offsetWidth) obs.push([oBox(x), 6]); });
    else if (UI.opening) obs.push([oDock(), 6]);
    world.querySelectorAll('.obub').forEach(x => { if (x !== b && x.style.display !== 'none') obs.push([live(x), 4]); });
    world.querySelectorAll('#ostage .ofig .face, #spec .spec .sf').forEach(x => obs.push([oBox(x), 2]));
    world.querySelectorAll('#ostage .ofig .ounder').forEach(x => { if (x.offsetHeight) obs.push([oBox(x), 1.5]); });
    if (document.body.classList.contains('o-day')) { const d = $('#roundTxt'); if (d && d.offsetWidth) obs.push([oBox(d), 5]); }
    const area = (r, o) => Math.max(0, Math.min(r.r, o.r) - Math.max(r.l, o.l)) * Math.max(0, Math.min(r.b, o.b) - Math.max(r.t, o.t));
    const cost = r => { let c = 0; obs.forEach(([o, wt]) => { c += wt * area(r, o); });
      const inside = area(r, { l: 4, t: 4, r: W - 4, b: H - 4 }); c += 6 * (w * h - inside); return c; };
    const s = w * 0.3, lim = w / 2 - 16, dxs = [0, s, -s, 2 * s, -2 * s].filter(d => d === 0 || Math.abs(d) <= lim);
    const sides = pref ? [true, false] : [false, true], cand = [];
    for (const dn of sides) for (const dx of dxs) cand.push([dn, dx, 0]);
    for (const dn of sides) for (const dx of [0, s, -s].filter(d => d === 0 || Math.abs(d) <= lim)) cand.push([dn, dx, dn ? h + 6 : -(h + 6)]);
    const box = ([dn, dx, dy]) => { const q = dn ? dnB : up; return { l: q.l + dx, r: q.r + dx, t: q.t + dy, b: q.b + dy }; };
    let best = cand.find(c => cost(box(c)) < 1);
    if (!best) { let bc = Infinity; cand.forEach((c, i) => { const v = cost(box(c)) + i * 0.01; if (v < bc) { bc = v; best = c; } }); }
    put(...best);
    b.style.animation = '';
  }
  const oDock = () => { const d = dockBand(), W = stage.clientWidth, H = stage.clientHeight; return { l: W - d.w, t: H - d.h, r: W, b: H }; };
  function xsRoom(box) {
    const t = box.querySelector('.xs-t'), row = box.querySelector('.xs-row'); if (!t || !row) return;
    const tb = t.offsetTop + t.offsetHeight + 6; let need = 0;
    box.querySelectorAll('.xs-row > .xs-who').forEach(w => {
      let bb = w.querySelector(':scope > .xs-b'), tmp = null;
      if (!bb) { tmp = bb = document.createElement('div'); bb.className = 'xs-b xs-tmp'; bb.style.visibility = 'hidden'; bb.style.animation = 'none'; bb.textContent = '가'; w.prepend(bb); }
      need = Math.max(need, tb - (w.offsetTop + bb.offsetTop));
      if (tmp) tmp.remove();
    });
    if (need > 0) row.style.paddingTop = ((parseFloat(row.style.paddingTop) || 0) + need).toFixed(1) + 'px';
    if (!box._xsObs) { box._xsObs = new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(n => n.classList && n.classList.contains('xs-b') && !n.classList.contains('xs-tmp')))) xsRoom(box); }); box._xsObs.observe(box, { childList: true, subtree: true }); }
  }
  const oClear = () => world.querySelectorAll('.obub').forEach(b => b.remove());
  const oSay = (el, text) => { oClear(); return oBub(el, text); };
  const oBubTurn = async (el, text, dn, pd) => {
    let b = oBub(el, text, dn, pd); if (!b) return b;
    const box = x => { x.getAnimations().forEach(a => a.finish()); return x.getBoundingClientRect(); };
    const r = box(b), hit = [...world.querySelectorAll('.obub[data-turn]')].filter(x => { const q = box(x); return Math.min(r.right, q.right) - Math.max(r.left, q.left) > 4 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 4; });
    if (hit.length) { b.remove(); await sleep(UI.speed === 'fast' ? 350 : 700); hit.forEach(x => x.remove()); b = oBub(el, text, dn, pd); }
    else { b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; }
    if (b) b.dataset.turn = 1; return b;
  };
  function oArc(cells, color) {
    if (cells.length < 2) return;
    const sv = pairSvg(pairPaths(cells).ds, color, 'oarc');
    world.insertBefore(sv, world.querySelector('#ostage')); drawIn(sv, 700);
    cells.forEach(i => cellBurst(i, 'gold'));
  }
  function oHl(cls, cells) {
    world.querySelectorAll('.cell.ohl').forEach(e => e.classList.remove('ohl')); world.querySelectorAll('.oarc').forEach(e => e.remove());
    document.body.classList.remove('o-hl', 'o-day');
    if (cls) document.body.classList.add(cls);
    (cells || []).forEach(i => { const e = world.querySelector(`.cell[data-i="${i}"]`); if (e) e.classList.add('ohl'); });
  }

  async function openingRun(keys, hk, multi, fest, demo, tok, mode = 'full', prev = []) {
    UI.openLog = []; oTicked.clear(); const specSaid = new Set();
    const OA = () => { if (UI.openTok !== tok) throw new Abort(); };
    const ow = async ms => { await sleep(ms * (UI.speed === 'fast' ? 0.5 : 1)); while (UI.openTok === tok && !ov.hidden) await sleep(100); OA(); };
    const oNext = async label => {
      const p = next(label);
      if (!dockEl.hidden) { const r = localBox(dockEl.getBoundingClientRect()); UI.dockBox = { w: stage.clientWidth - r.l + 6, h: stage.clientHeight - r.t + 6 }; }
      const r = await p; OA(); return r;
    };
    const n = keys.length, X = i => OPEN_MID + (i - (n - 1) / 2) * OPEN_GAP, me = hk[0];
    const slot = {};
    if (multi) keys.forEach((k, i) => { slot[k] = i; });
    else { slot[me] = Math.min(1, n - 1); let s = 0; keys.filter(k => k !== me).forEach(k => { if (s === slot[me]) s++; slot[k] = s++; }); }
    const os = document.createElement('div'); os.id = 'ostage'; world.insertBefore(os, world.querySelector('#tokens'));
    const figs = {};
    keys.forEach(k => { const el = oFig(k); figs[k] = el; oPlace(el, X(slot[k])); os.appendChild(el); });
    const caller = multi ? me : keys[Math.floor(Math.random() * keys.length)], answer = keys.filter(k => k !== caller);
    const riser = answer[Math.floor(Math.random() * answer.length)], props = [...answer.filter(k => k !== riser), riser];
    const specLook = () => (UI.spec || []).forEach(s => { const x = (parseFloat(s.el.style.left) || 0) + 27; s.el.classList.toggle('fl', (x < OPEN_MID ? 1 : -1) !== (SPEC_DIR[s.key] || 1)); });
    specLook();
    const lineup = () => {
      const all = (UI.lineOrder && UI.lineOrder.length === Object.keys(CHARS).length) ? UI.lineOrder : Object.keys(CHARS), sp = UI.spec || [], temp = {}, gap = 72;
      all.forEach((k, i) => {
        const x = OPEN_MID + (i - (all.length - 1) / 2) * gap; let el = figs[k];
        if (!el) { const s0 = sp.find(t => t.key === k); if (!s0) return; el = oFig(k); el.classList.add('otemp'); os.appendChild(el); temp[k] = el; s0.el.classList.add('owait'); }
        el.classList.remove('owait'); el.style.transition = 'none'; oPlace(el, x);
      });
      document.body.classList.remove('o-nospec');
      { const hide = new Set([VILLAGE_IMG.trampoline, VILLAGE_IMG.frog, HN_IMG.stump, HN_IMG.appleTree, HN_IMG.ginkgo].filter(Boolean));
        world.querySelectorAll('img').forEach(im => { if (hide.has(im.getAttribute('src'))) im.classList.add('ohide'); }); }
      void os.offsetWidth;
      Object.values(figs).concat(Object.values(temp)).forEach(e => { e.style.transition = ''; });
      return temp;
    };
    const toPlaces = async (temp, thanks) => {
      const sp = UI.spec || [], ks = Object.keys(temp);
      if (thanks) oBub(thanks.el, thanks.line, true);
      openCam(OPEN_WIDE); applyCam();
      document.body.classList.add('o-hop');
      world.querySelectorAll('img.ohide').forEach(im => { im.classList.add('ohidefade'); im.classList.remove('ohide'); });
      ks.forEach((k, j) => { const el = temp[k], s0 = sp.find(t => t.key === k);
        setTimeout(() => { el.style.transition = 'left .6s ease-in-out, top .6s cubic-bezier(.4,-.6,.6,1)'; el.style.left = (parseFloat(s0.el.style.left) + 1) + 'px'; el.style.top = (parseFloat(s0.el.style.top) + 1) + 'px'; fxClass(el, 'hop', 300); SFX.play('step'); }, j * 140); });
      keys.forEach(k => { figs[k].style.transition = 'left .6s ease-in-out, top .45s ease'; oPlace(figs[k], X(slot[k])); });
      await ow(720 + ks.length * 140);
      ks.forEach(k => { const s0 = sp.find(t => t.key === k); temp[k].remove(); s0.el.classList.remove('owait'); });
      keys.forEach(k => { figs[k].style.transition = ''; }); specLook(); document.body.classList.remove('o-hop');
    };
    const gather = async callKey => {
      document.body.classList.add('o-nocell', 'o-nologo');
      openCam(OPEN_LINE); applyCam(true);
      const temp = lineup(), cf = figs[caller];
      const keep1 = () => { const bs = [...world.querySelectorAll('.obub')].sort((p, q) => q.dataset.n - p.dataset.n); bs.slice(1).forEach(b => b.remove()); };
      const front = (el, x) => { el.style.transition = 'left .45s ease, top .4s cubic-bezier(.3,-.6,.6,1)'; oPlace(el, x); el.style.top = (OPEN_FEET - 39 + OPEN_STEP) + 'px'; fxClass(el, 'hop', 300); SFX.play('step'); };
      await ow(600);
      const cx = +cf.dataset.x;
      openCam(OPEN_FRONT); applyCam(); front(cf, cx);
      await ow(550); oClear(); oBub(cf, oLine(caller, callKey), true);
      await ow(900);
      const G = 76, lim = 250, cand = [];
      for (let d = 1; d <= 3; d++) for (const sg of [Math.sign(OPEN_MID - cx) || 1, -(Math.sign(OPEN_MID - cx) || 1)]) { const x = cx + sg * d * G; if (Math.abs(x - OPEN_MID) <= lim) cand.push(x); }
      const spots = cand.slice(0, answer.length).sort((p, q) => p - q), byX = [...answer].sort((p, q) => +figs[p].dataset.x - +figs[q].dataset.x), spotOf = {};
      byX.forEach((k, i) => { spotOf[k] = spots[i] ?? (cx + (i + 1) * G); });
      for (const k of answer) { front(figs[k], spotOf[k]); await ow(420); keep1(); oBub(figs[k], oLine(k, 'yes'), true, true); await ow(480); }
      await ow(1100);
      oClear(); oBub(cf, oLine(caller, 'full'), true); await ow(800);
      const lateK = Object.keys(temp); for (let i = lateK.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [lateK[i], lateK[j]] = [lateK[j], lateK[i]]; }
      const LATE4 = ['late', 'regret', 'cheer', 'fight'];
      for (const [i, k] of lateK.entries()) { if (i) await ow(i === 2 ? 1100 : 900); keep1(); oBub(temp[k], oLine(k, LATE4[i] || 'fight')); specSaid.add(k); }
      await oNext();
      oClear(); await toPlaces(temp, { el: cf, line: oLine(caller, 'thanks') });
      await ow(300); oClear();
    };
    const riseBoard = async instant => {
      oClear(); openBoardCam();
      if (instant || reduced) { document.body.classList.remove('o-nocell'); applyCam(!!instant); return; }
      applyCam(); await ow(420);
      const cells = [...world.querySelectorAll('.cell')], STEP = 30;
      cells.forEach(el => { el.style.transitionDelay = (+el.dataset.i * STEP) + 'ms'; });
      document.body.classList.add('o-wave', 'o-drop'); void world.offsetWidth;
      document.body.classList.remove('o-nocell');
      for (let i = 0; i < B.length; i += 4) setTimeout(() => { if (UI.openTok === tok && ov.hidden) SFX.play('step'); }, i * STEP);
      await ow(B.length * STEP + 480);
      document.body.classList.remove('o-wave', 'o-drop'); cells.forEach(el => { el.style.transitionDelay = ''; });
    };
    const boardSay = async again => { oSay(figs[caller], oLine(caller, again ? 'boardAgain' : 'board')); await ow(again ? 750 : 1100); };
    const fests = fest.map(i => world.querySelector(`.cell[data-i="${i}"]`)).filter(Boolean);
    const festOn = () => {
      document.body.classList.add('festshow'); fests.forEach(e => e.classList.add('hit'));
      fest.forEach(i => { cellBurst(i, 'gold'); cellBurst(i, 'confetti'); }); setTimeout(() => { if (UI.openTok === tok) fest.forEach(i => cellBurst(i, 'gold')); }, 280);
      confetti('pop'); SFX.play('mono');
    };
    const festOff = () => { document.body.classList.remove('festshow'); fests.forEach(e => e.classList.remove('hit')); };
    const L = OPEN_LINES;
    const wantRules = mode === 'full';
    let recall = false, asker = caller, recallSp = null;
    const winShow = async (lines, sp, closer, closeLine) => {
      const vw = stage.clientWidth, vh = stage.clientHeight, top = topBand(), d = dockBand();
      const clear = i => { const e = world.querySelector(`.cell[data-i="${i}"]`); if (!e) return false; const r = localBox(e.getBoundingClientRect());
        return !(r.r > vw * 0.6 && r.t < top) && !(r.r > vw - d.w && r.b > vh - d.h); };
      const groups = [...new Set(LANDS.map(i => B[i].g))].map(gi => demo.groupCells(gi));
      const pairs = [...groups.filter(cs => cs.every(clear)), ...groups.filter(cs => !cs.every(clear))].slice(0, CONFIG.win.mono);
      const lit = cells => cells.forEach(i => { const e = world.querySelector(`.cell[data-i="${i}"]`); if (e) e.classList.add('ohl'); });
      oHl('o-hl'); oBub(figs[sp[0]], lines[0]);
      for (const cs of pairs) { await ow(420); lit(cs); oArc(cs, CONFIG.groups[B[cs[0]].g].color); SFX.play('tap'); }
      await oNext();
      oHl('o-hl', PGS); oSay(figs[sp[1]], lines[1]); await oNext();
      oHl('o-day'); $('#roundTxt').innerHTML = `${CONFIG.win.roundLimit}일<small>재산 = 🌰 도토리 + ${demo.H.icons[demo.top] || '🏠'} 땅 · 집</small>`;
      oSay(figs[sp[2]], lines[2]);
      await ow(900); oBub(closer, closeLine);
      await oNext();
      oHl(null); $('#roundTxt').textContent = '';
    };

    if (!multi) {
      if (mode === 'short' || mode === 'ask') await gather('callAgain');
      if (mode === 'ask') {
        document.body.classList.add('o-nocell', 'o-nologo');
        openCam(OPEN_WIDE); applyCam(true); await ow(450);
        asker = caller !== me ? caller : answer.find(k => k !== me) || caller;
        oSay(figs[asker], oLine(asker, 'remAsk')); await ow(500);
        const v = await dock([{ label: L.remBtn[0], v: 1, kind: 'yes' }, { label: L.remBtn[1], v: 0 }]); OA();
        recall = v === 0;
        oSay(figs[me], oLine(me, recall ? 'remNo' : 'remYes'));
        try { localStorage.setItem(OPEN_DAY, openToday()); } catch (e) {}
        await ow(1000);
      }
      if (mode === 'full') {
       if (mode === 'full') await gather('call');
        {
          await boardSay(false); await riseBoard(false);
          oSay(figs[riser], oLine(riser, 'rise')); await ow(700);
          { const sp = UI.spec || []; if (sp.length) { const s0 = sp[Math.floor(Math.random() * sp.length)]; oBub(s0.el, oLine(s0.key, 'peek'), true); specSaid.add(s0.key); } }
          await ow(1200);
          oSay(figs[caller], oLine(caller, 'ask')); await ow(900);
          await winShow(L.win, props, figs[caller], oLine(caller, 'agree'));
        }
      } else {
        document.body.classList.add('o-nocell', 'o-nologo');
        openCam(OPEN_WIDE); applyCam(true);
        if (mode === 'next') {
          const ins = keys.filter(k => !hk.includes(k));
          ins.forEach(k => figs[k].classList.add('owait'));
          await ow(500); oBub(figs[me], oLine(me, 'callAgain')); await ow(1900); oClear();
          for (const k of ins) { figs[k].classList.remove('owait'); fxClass(figs[k], 'opop', 600); SFX.play('step'); oBub(figs[k], oLine(k, 'join'), false, true); await ow(520); }
          const back = (UI.spec || []).filter(s => prev.includes(s.key));
          if (back.length) { await ow(300); const s0 = back[Math.floor(Math.random() * back.length)]; oBub(s0.el, oLine(s0.key, 'rest'), true); specSaid.add(s0.key); }
          await oNext();
        } else await ow(450);
        await boardSay(true); await riseBoard(false); await ow(400);
        if (recall) {
          const two = keys.filter(k => k !== me && k !== asker);
          recallSp = [two[0] || asker, two[1] || asker, asker];
          oSay(figs[asker], oLine(asker, 'remLead')); await ow(900);
          await winShow(L.rem, recallSp, figs[me], oLine(me, 'remOk'));
        }
      }
      {
        const fa = recallSp ? asker : caller, fk = recallSp ? recallSp[1] : wantRules ? props[2] || caller : answer[0] || caller;
        oClear();
        if (wantRules) { oBub(figs[props[0]], L.festMake); await ow(1500); oBub(figs[props[1]], L.festName); await ow(300); await oNext(); oClear(); }
        else if (recallSp) { oBub(figs[recallSp[0]], L.festRem); await ow(1700); oClear(); }
        const fq = oBub(figs[fa], wantRules || recallSp ? L.festWhere : L.festAgain); await ow(1500);
        oBub(figs[fk], L.festPick); festOn(); await ow(1100); if (fq) fq.remove();
        for (const k of keys.filter(x => x !== fk)) { await oBubTurn(figs[k], oLine(k, 'wow')); await ow(380); }
        if (mode === 'full' && UI.spec && UI.spec.length) {
          const say = UI.spec.filter(s => !specSaid.has(s.key));
          for (const s0 of say) { oBub(s0.el, oLine(s0.key, 'specWow'), true); specSaid.add(s0.key); await ow(380); }
        }
        await oNext();
        festOff();
        if (wantRules) { const seen = seenHints(); seen.add(OPEN_SEEN); try { localStorage.setItem('ttm-seen', JSON.stringify([...seen])); localStorage.setItem(OPEN_DAY, openToday()); } catch (e) {} }
      }
    } else {
      document.body.classList.add('o-nocell', 'o-nologo');
      openCam(OPEN_WIDE); applyCam(true);
      { openCam(OPEN_LINE); applyCam(true); const t = lineup(); await ow(700); await toPlaces(t); }
      await ow(500); await riseBoard(false);
      festOn();
      const li = i => `<li><i class="dot" style="background:${CONFIG.groups[B[i].g].color}"></i>${B[i].icon} ${esc(B[i].name)}</li>`;
      document.body.classList.add('introview');
      openCard(`<div class="q">🎉 이번 게임 축제 장소</div><ul class="fests">${fest.map(li).join('')}</ul><div class="d">이번 게임 내내 사용료가 두 배예요.</div>`);
      await oNext();
      closeCard(); document.body.classList.remove('introview'); festOff();
    }

    oClear(); openCam(OPEN_NEAR, true); applyCam(); await ow(480);
    if (!multi) { oSay(figs[caller], wantRules ? L.order : L.orderAgain); await ow(600); const one = answer[Math.floor(Math.random() * answer.length)]; await oBubTurn(figs[one], oLine(one, wantRules ? 'ok' : 'okAgain'), false, true); await ow(380); }
    await oNext('🎲 주사위 굴리기');
    oClear();
    const score = Object.fromEntries(keys.map(k => [k, []]));
    const cmp = (a, b) => { for (let i = 0; i < Math.max(score[a].length, score[b].length); i++) { const d = (score[b][i] || 0) - (score[a][i] || 0); if (d) return d; } return 0; };
    const dieOf = k => { const u = figs[k].querySelector('.ounder'); let d = u.querySelector('.odie'); if (!d) { d = document.createElement('div'); d.className = 'odie'; u.appendChild(d); } return d; };
    let group = keys.slice(), firstRoll = true;
    while (group.length) {
      keys.forEach(k => figs[k].classList.remove('otie'));
      group.forEach(k => fxClass(figs[k], 'hop', 300));
      let wishT = 0;
      if (firstRoll && !multi) { wishT = performance.now(); const ws = keys.slice().sort(() => Math.random() - 0.5);
        (async () => { for (const k of ws) { if (UI.openTok !== tok) return; oBub(figs[k], oLine(k, 'wish'), false, true); await sleep(230); } })(); }
      firstRoll = false;
      if (use3D() && !reduced) {
        const vs = group.map(() => rollD6());
        SFX.play('rattle', { dur: 0.6, n: group.length });
        await Promise.all(group.map((k, j) => DICE3D.rollMini(dieOf(k), vs[j], 4, 620 + j * 60, () => UI.openTok === tok))); OA();
        group.forEach((k, j) => score[k].push(vs[j]));
      } else {
      const frames = reduced ? 1 : 9;
      for (let f = 0; f < frames; f++) {
        group.forEach(k => drawDie(dieOf(k), rollD6()));
        if (f % 2 === 0) SFX.play('rattle', { dur: frames * 0.07, n: group.length });
        await sleep(75); OA();
      }
      group.forEach(k => { const v = rollD6(); score[k].push(v); (use3D() ? (el, x) => DICE3D.drawThumb(el, x, 4) : drawDie)(dieOf(k), v); });
      }
      SFX.play('diceEnd', false);
      if (wishT) { const left = wishT + 1900 - performance.now(); if (left > 0) await ow(left); oClear(); }
      const ties = keys.filter(k => keys.some(o => o !== k && cmp(k, o) === 0));
      if (!ties.length) break;
      await ow(550);
      ties.forEach(k => figs[k].classList.add('otie'));
      if (!multi) {
        oClear(); const tl = [L.tie, ...L.tieMore];
        const grp = []; ties.forEach(k => { const g0 = grp.find(gr => cmp(gr[0], k) === 0); g0 ? g0.push(k) : grp.push([k]); });
        for (const gr of grp) { const pool = tl.slice(1).sort(() => Math.random() - 0.5); for (const [j, k] of gr.entries()) { oBub(figs[k], j ? pool[(j - 1) % pool.length] : tl[0]); await ow(300); } }
      }
      await ow(1100); oClear();
      group = ties;
    }
    keys.forEach(k => figs[k].classList.remove('otie'));
    const order = keys.slice().sort(cmp);
    order.forEach((k, i) => {
      figs[k].style.setProperty('--s', SEAT[i]); figs[k].classList.add('seated');
      if (use3D()) DICE3D.drawThumb(dieOf(k), score[k][score[k].length - 1], 4); else drawDie(dieOf(k), score[k][score[k].length - 1], 4);
      figs[k].querySelector('.ounder').insertAdjacentHTML('beforeend', `<span class="orank${i ? '' : ' first'}">${i + 1}번</span>`);
    });
    SFX.play('good');
    if (!multi) {
      await ow(350);
      for (let i = 0; i < order.length; i++) { const k = order[i], ri = i === order.length - 1 ? 3 : Math.min(i, 2); oBub(figs[k], oPick(k, oPool(k, 'rank')[ri]), false, true); await ow(300); }
      await ow(700);
    }
    if (CONFIG.eco.seatBonus) {
      for (const [i, k] of order.entries()) { figs[k].querySelector('.ounder').insertAdjacentHTML('beforeend', `<span class="oacorn">🌰 ${CONFIG.eco.start + i * CONFIG.eco.seatBonus}</span>`); SFX.play('coinIn'); await ow(220); }
      await ow(500);
      if (!multi && (wantRules || recall)) {
        const others = keys.filter(k => k !== me).sort(() => Math.random() - 0.5), qk = others[0], wk = others[1] || others[0];
        oClear(); oSay(figs[qk], DECK.pick(L.seatAsk)); await ow(1800);
        const w0 = DECK.pick(L.seatWhy.map(x => x[0])), why = L.seatWhy.find(x => x[0] === w0);
        oClear(); oBub(figs[wk], why[0], false, true); await ow(1900);
        oClear(); oBub(figs[wk], why[1], false, true); await ow(2000);
        oBub(figs[me], DECK.pick(L.seatOk), false, true); await ow(1000);
      }
    }
    await oNext('출발! ▶');
    oClear();
    order.forEach((k, i) => setTimeout(() => { if (UI.openTok === tok) figs[k].classList.add('out'); }, i * 90));
    await ow(460);
    return order;
  }

  async function startGame(who, next, rest, redo) {
    const hk = Array.isArray(who) ? who.slice() : [who], multi = hk.length > 1;
    const nOthers = multi ? (rest ?? (UI.lastSetup && UI.lastSetup.rest) ?? 0) : 3;
    const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const prev = next && UI.others ? UI.others.filter(k => !hk.includes(k)) : [];
    const free = Object.keys(CHARS).filter(k => !hk.includes(k));
    const others = redo && UI.others && UI.others.length === nOthers && !UI.others.some(k => hk.includes(k)) ? UI.others : next && prev.length ? [...shuf(free.filter(k => !prev.includes(k))), ...shuf(free.filter(k => prev.includes(k)))].slice(0, nOthers) : shuf(free).slice(0, nOthers);
    UI.others = others; UI.lastSetup = { humans: hk, rest: nOthers };
    const keys = [...hk, ...others];
    dropSave(); makeBoard();
    UI.g = null; UI.handTo = null; resetTransient(); ov.hidden = true; ov.innerHTML = ''; startMusic(true); zoomPop(false);
    const tok = UI.openTok = {}; UI.opening = true;
    const demo = new Game({ chars: keys, io: {} }), fest = [...demo.fest].sort((a, b) => a - b);
    buildBoard(); setupSpectators({ P: keys.map(k => ({ key: k })) }); renderCells(demo);
    $('#hud').hidden = true; $('#zoom').hidden = true;
    let order;
    const mode = multi ? 'full' : redo ? 'redo' : next && prev.length ? 'next' : !seenHints().has(OPEN_SEEN) ? 'full' : openFullDue() ? 'ask' : 'short';
    try { order = await openingRun(keys, hk, multi, fest, demo, tok, mode, prev); }
    catch (e) { if (!(e instanceof Abort)) { console.error(e); showError(e); } return; }
    if (UI.openTok !== tok) return;
    const hs = hk.map(k => order.indexOf(k));
    const g = new Game({ chars: order, human: multi ? hs : hs[0], anchor: hs[0], fest, io });
    UI.g = g; UI.actor = 0; UI.opening = false; UI.openTok = null; UI.openCam = null; UI.rolled = new Set();
    { const os = world.querySelector('#ostage'); if (os) os.remove(); world.querySelectorAll('.obub').forEach(b => b.remove()); }
    document.body.classList.remove('o-nocell', 'o-nologo', 'o-nospec', 'o-hl', 'o-day', 'o-names', 'o-meta');
    $('#hud').hidden = false; $('#zoom').hidden = false;
    render(g); fitHud();
    g.P.forEach(x => { const t = world.querySelector(`#tokens [data-p="${x.i}"]`); if (t) fxClass(t, 'hop', 460); });
    UI.fit = false; UI.cam = center(0); applyCam();
    g.run().catch(e => { if (!(e instanceof Abort)) { console.error(e); showError(e); } });
  }
  function resumeGame(sv) {
    let g;
    try { g = Game.restore(sv.g, io); } catch (e) { console.warn(e); dropSave(); showTitle(true); return; }
    UI.others = sv.others || g.P.filter(x => !x.human).map(x => x.key);
    UI.lastSetup = sv.setup || { humans: g.P.filter(x => x.human).map(x => x.key), rest: g.P.filter(x => !x.human).length };
    UI.play = UI.lastSetup.humans.length > 1 ? 'multi' : 'solo';
    if (UI.play === 'solo') UI.char = UI.lastSetup.humans[0];
    goFullscreen();
    guardOn();
    UI.g = null; UI.handTo = null; resetTransient(); UI.trackId = sv.track || null; startMusic(!sv.track); zoomPop(false);
    UI.g = g; UI.actor = g.cur; resetTransient(); ov.hidden = true; ov.innerHTML = ''; UI.rolled = new Set(g.P.map(x => x.i));
    buildBoard(); setupSpectators(g); render(g); UI.cam = center(0); UI.fit = true; applyCam(true);
    g.run().catch(e => { if (!(e instanceof Abort)) { console.error(e); showError(e); } });
  }
  const again = (next, redo) => (UI.lastSetup && UI.lastSetup.humans.length > 1 ? startGame(UI.lastSetup.humans, next, UI.lastSetup.rest, redo) : startGame((UI.lastSetup && UI.lastSetup.humans[0]) || UI.char, next, undefined, redo));

  function showError(e) {
    ov.innerHTML = `<div class="panel"><h2>문제가 생겼어요</h2><p>${esc(e && e.message || e)}</p><div class="row2"><button type="button" class="b" id="errBack">첫 화면으로</button></div></div>`;
    ov.hidden = false; $('#errBack').onclick = () => showTitle();
  }




  // ---- 이어 하기 ----
  const SAVE_KEY = 'ttm-save', SAVE_VER = 3;
  const readSave = () => { try { const v = JSON.parse(store.get(SAVE_KEY) || 'null'); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } };
  const dropSave = () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} };
  function writeSave(g) {
    if (g !== UI.g || g.over) return;
    try { store.set(SAVE_KEY, JSON.stringify({ v: SAVE_VER, at: Date.now(), g: g.snapshot(), others: UI.others, setup: UI.lastSetup, track: UI.trackId })); } catch (e) {}
  }
  const saveLabel = sv => {
    const P = sv.g.P, hs = sv.g.humans || [], who = hs.length > 1 ? `사람 ${hs.length}명` : hs.length ? (CHARS[P[hs[0]].key] || {}).name || '' : '';
    return `${who} · ${sv.g.round}일째`;
  };
  const saveOk = sv => !!(sv && sv.v === SAVE_VER && sv.g && Array.isArray(sv.g.P) && sv.g.P.every(x => CHARS[x.key]) && (sv.g.humans || []).length);

  const cntHTML = (w, label) => `<span class="cl0">${label}</span><div class="cnt"><button type="button" class="b" data-c="${w}+" aria-label="${label} 늘리기">+</button><b id="cv-${w}"></b><button type="button" class="b" data-c="${w}-" aria-label="${label} 줄이기">−</button></div><span class="cl">명</span>`;
  function titleBase() {
    UI.g = null; resetTransient(); BGM.stop(); SFX.stopRun();
    const demo = new Game({ chars: Object.keys(CHARS).slice(0, 4), io: {} });
    buildBoard(); renderCells(demo); $('#chips').innerHTML = ''; $('#warn').hidden = true; $('#roundLine').hidden = true; zoomPop(false);
    document.body.classList.add('o-nocell', 'o-nologo', 'ttl');
    { const hide = new Set([VILLAGE_IMG.trampoline, VILLAGE_IMG.frog, HN_IMG.stump, HN_IMG.appleTree, HN_IMG.ginkgo].filter(Boolean));
      world.querySelectorAll('img').forEach(im => { if (hide.has(im.getAttribute('src'))) im.classList.add('ttlhide'); }); }
    openCam(OPEN_WIDE); $('#zoom').hidden = true; applyCam(true);
  }
  const TITLE_H1 = () => `<h1 aria-label="햇님 마을 땅따먹기"><span class="lgw">${TITLE_LOGO}</span></h1>`;
  function showTitle(lost) {
    lost = lost === true;
    under = null; titleBase(); guardOff();
    let sv = readSave();
    if (sv && !saveOk(sv)) { dropSave(); sv = null; lost = true; }
    { const o = Object.keys(CHARS); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } UI.lineOrder = o; }
    ov.innerHTML = `<div class="panel titlep tmain${sv ? ' hassave' : ''}" role="dialog" aria-label="햇님 마을 땅따먹기">${TITLE_H1()}` +
      (sv ? `<button type="button" class="b go tresume" id="pResume">▶ 이어 하기 <small>${esc(saveLabel(sv))}</small></button>` : '') +
      (lost ? `<p class="tlost">게임이 새 판으로 바뀌어서, 하던 게임은 이어 할 수 없어요. 새로 시작해 주세요.</p>` : '') +
      `<div class="tplay"><button type="button" class="b go" id="pSolo">🙋 혼자 하기</button><button type="button" class="b go" id="pMulti">👨‍👩‍👧 여럿이서 하기</button></div>${CREDIT}</div>`;
    ov.hidden = false;
    const shownAt = performance.now(), ok = () => performance.now() - shownAt > 400;
    if (sv) $('#pResume').onclick = () => { if (ok()) resumeGame(sv); };
    $('#pSolo').onclick = () => { if (ok()) { UI.play = 'solo'; store.set('ttm-play', 'solo'); showPick(); } };
    $('#pMulti').onclick = () => { if (ok()) { UI.play = 'multi'; store.set('ttm-play', 'multi'); showPick(); } };
  }
  function showPick() {
    under = null; titleBase(); guardOn();
    const multi = UI.play === 'multi';
    ov.innerHTML = `<div class="panel titlep pickp${multi ? ' mp' : ''}" role="dialog" aria-label="친구 고르기"><div class="phead">` +
      (multi ? `<div class="mpcount" id="mpCount">${cntHTML('h', '사람')}<span class="mpsep">·</span>${cntHTML('r', '컴퓨터')}</div></div><div class="step" id="pickStep"></div>` : '<div class="step" id="pickStep"></div></div>') +
      `<div class="pickwrap"><div class="pick">${Object.entries(CHARS).map(([k, c]) => `<button type="button" class="pc" data-k="${k}"><span>${BD(k) || c.face}</span>${esc(c.name)}<i class="pn"></i></button>`).join('')}</div>` +
      `<p class="pdesc" id="pickDesc"></p></div>` +
      `<div class="startrow"><button type="button" class="b go" id="go" disabled>친구를 골라 주세요</button></div></div>`;
    ov.hidden = false;
    const sayPick = () => { const el = $('#pickDesc'), k = UI.char; if (!k) { el.textContent = ''; return; }
      const arr = PICK[k], seen = UI.pickSaid = UI.pickSaid || {}, ok = arr.length > 1 ? arr.filter(l => l !== seen[k]) : arr, l = seen[k] = ok[Math.floor(Math.random() * ok.length)];
      el.textContent = l;  el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); placePick(); };
    const placePick = () => { const el = $('#pickDesc'), b = ov.querySelector('.pc.on'); if (multi || !el || !b) return;
      el.style.width = ''; el.style.marginLeft = '0px';
      const left = e => { let x = 0; while (e && !e.classList.contains('titlep')) { x += e.offsetLeft; e = e.offsetParent; } return x; },
        cs = getComputedStyle(el.parentNode), avail = Math.floor(el.parentNode.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)),
        w = Math.min(el.offsetWidth + 1, avail), cx = left(b) + b.offsetWidth / 2 - left(el), L = Math.max(0, Math.min(avail - w, cx - w / 2));
      el.style.width = w + 'px'; el.style.marginLeft = L + 'px'; el.style.setProperty('--tx', Math.max(16, Math.min(w - 16, cx - L)) + 'px'); };
    const paintPick = () => {
      const M = UI.mp, go = $('#go');
      if (multi) { $('#cv-h').textContent = M.h; $('#cv-r').textContent = M.r; $('#mpCount').querySelectorAll('[data-c]').forEach(b => { const [w, d] = b.dataset.c.split(''); const v = M[w] + (d === '+' ? 1 : -1); b.disabled = w === 'h' ? v < 2 || v > 4 : v < 0 || v > 4 - M.h; }); }
      $('#pickStep').textContent = multi ? (M.chars.length < M.h ? `사람 ${M.chars.length + 1}, 친구를 골라요` : '모두 골랐어요!') : '누구로 놀까요?';
      ov.querySelectorAll('.pc').forEach(b => { const k = b.dataset.k, n = multi ? M.chars.indexOf(k) : -1;
        b.classList.toggle('on', multi ? n >= 0 : k === UI.char); b.querySelector('.pn').textContent = n >= 0 ? `사람 ${n + 1}` : ''; });
      if (multi) {
        $('#pickDesc').textContent = Array.from({ length: M.h }, (_, n) => M.chars[n] ? `사람 ${n + 1}: ${CHARS[M.chars[n]].face} ${CHARS[M.chars[n]].name}` : `사람 ${n + 1}: (고르는 중)`).join(' · ');
        const done = M.chars.length === M.h; go.disabled = !done; go.textContent = done ? `▶ ${M.h + M.r}명이서 시작` : '다 고르면 시작해요';
      } else {
        sayPick();
        go.disabled = !UI.char; go.textContent = UI.char ? `${CHARS[UI.char].face} ${ro(CHARS[UI.char].name)} 시작` : '친구를 골라 주세요';
      }
    };
    ov.querySelectorAll('.pc').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.k;
      if (multi) { const M = UI.mp, n = M.chars.indexOf(k); if (n >= 0) M.chars.splice(n, 1); else if (M.chars.length < M.h) M.chars.push(k); }
      else UI.char = k;
      paintPick();
    }));
    if (multi) $('#mpCount').querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => {
      const M = UI.mp, [w, d] = b.dataset.c.split(''), v = M[w] + (d === '+' ? 1 : -1);
      if (w === 'h') { if (v < 2 || v > 4) return; M.h = v; M.r = 4 - v; M.chars = M.chars.slice(0, v); }
      else { if (v < 0 || v > 4 - M.h) return; M.r = v; }
      store.set('ttm-mp-h', String(M.h)); store.set('ttm-mp-r', String(M.r)); paintPick();
    }));
    paintPick();
    if (!multi) { const row = ov.querySelector('.pick'), obs = new ResizeObserver(() => { if (row.isConnected) placePick(); else if (!(under && under.some(n => n.contains(row)))) obs.disconnect(); }); obs.observe(row); }
    const shownAt = performance.now();
    $('#go').addEventListener('click', () => {
      if (performance.now() - shownAt < 400) return;
      if (multi ? UI.mp.chars.length !== UI.mp.h : !UI.char) return;
      if (!multi) store.set('ttm-char', UI.char);
      const go = () => {
        goFullscreen();
        if (multi) startGame(UI.mp.chars.slice(), false, UI.mp.r); else startGame(UI.char);
      };
      const sv = readSave();
      if (!sv) { go(); return; }
      ovKeep();
      ov.innerHTML = `<div class="panel menu" role="dialog" aria-label="새로 시작"><div class="pbody"><h2>이어 하던 게임이 있어요</h2><p class="d">${esc(saveOk(sv) ? saveLabel(sv) : '')}</p><p>새로 시작하면 이어 하던 게임은 지워져요.</p></div>` +
        `<div class="pfoot"><div class="row2"><button type="button" class="b" id="nsNo">돌아가기</button><button type="button" class="b yes" id="nsYes">새로 시작</button></div></div></div>`;
      $('#nsYes').onclick = () => { under = null; dropSave(); go(); };
      $('#nsNo').onclick = ovBack;
    });
  }

  function showGameOver(g) {
    const o = g.over, H = g.P.find(x => x.human);
    const WHY = { mono: `색깔 짝 ${CONFIG.win.mono}개를 맞췄어요!`, pg: `놀이터 ${PGS.length}개를 모두 모았어요!`, economy: '다른 친구들 도토리가 모두 바닥났어요!', limit: `${CONFIG.win.roundLimit}일이 지났어요! 재산이 가장 많아요.` };
    let hero, title, why, said = '', extra = '';
    if (o.type === 'out') { hero = H; title = '도토리가 다 떨어졌어요'; why = g.multi ? '사람 친구들 도토리가 모두 바닥나서 게임이 끝났어요.' : '도토리가 바닥나서 게임이 끝났어요.'; said = pickLine(H, 'bankrupt'); }
    else {
      hero = g.P[o.winner]; why = WHY[o.type] || '';
      if (hero.human && !g.multi) { title = pickLine(hero, 'win'); }
      else if (hero.human) { title = `${hero.c.name} 승리!`; said = pickLine(hero, 'win'); }
      else { title = `${hero.c.name} 승리!`; said = pickLine(hero, 'win'); extra = g.multi ? '' : g.P.filter(x => x.human).map(x => `<div class="loser"><span class="cf" style="--s:${SEAT[x.i]}">${x.c.face}</span>“${esc(pickLine(x, 'lose'))}”</div>`).join(''); }
    }
    const sorted = [...g.P].sort((a, b) => {
      if (o.winner === a.i) return -1; if (o.winner === b.i) return 1;
      if (a.alive !== b.alive) return a.alive ? -1 : 1;
      if (!a.alive) return a.i - b.i;
      return (g.wealth(b.i) - g.wealth(a.i)) || (b.cash - a.cash) || (a.i - b.i);
    });
    let prevW = null, prevRk = 1;
    const tag = x => g.multi && x.human ? '<small> (사람)</small>' : !g.multi && x.human ? '<small> (나)</small>' : '';
    const stand = sorted.map((x, idx) => {
      const d = `--s:${SEAT[x.i]};--k:${idx}`;
      if (!x.alive) return `<div class="${x.human ? 'me' : ''}" style="${d}"><span class="srk">바닥</span><span class="snm"><b>${x.c.face}</b>${esc(x.c.name)}${tag(x)}</span><span class="stot out">도토리 바닥</span></div>`;
      const w = g.wealth(x.i); let rk = idx + 1;
      if (idx > 0 && o.winner !== x.i && o.winner !== sorted[idx - 1].i && sorted[idx - 1].alive && prevW === w) rk = prevRk;
      prevW = w; prevRk = rk;
      return `<div class="${o.winner === x.i ? 'w' : ''}${x.human ? ' me' : ''}" style="${d}"><span class="srk">${o.winner === x.i ? '🏆 1등' : rk + '등'}</span><span class="snm"><b>${x.c.face}</b>${esc(x.c.name)}${tag(x)}</span><span class="stot">재산 🌰 ${w}</span><span class="ssub">🌰 ${x.cash} + ${g.H.icons[g.top]} ${w - x.cash}</span></div>`;
    }).join('');
    const won = o.type !== 'out', deco = won ? `<img class="wdeco rain" src="${ICONS['\ue109']}" alt=""><img class="wdeco bal" src="${ICONS['\ue108']}" alt="">` : '';
    const html = `<div class="panel fl" role="dialog" aria-label="게임 끝">${deco}<div class="pbody"><div class="hero${won ? ' won' : ''}"><div class="hf${BODY[hero.key] ? ' body' : ''}" style="--s:${SEAT[hero.i]}">${BD(hero.key) || hero.c.face}${won ? `<img class="hcrown" src="${ICONS['\ue107']}" alt="">` : ''}</div><div>` +
      `<h1>${esc(title)}</h1><div class="why">${esc(why)} · ${Math.min(g.round, CONFIG.win.roundLimit || g.round)}일째</div>${said ? `<div class="said">“${esc(said)}”</div>` : ''}</div></div>${extra}` +
      `<div class="stand">${stand}</div></div><div class="pfoot"><div class="row2"><button type="button" class="b go" id="again" style="margin:0">${g.multi ? '🔄' : H.c.face} 한 판 더</button><button type="button" class="b" id="pickAgain">친구 다시 고르기</button></div></div></div>`;
    const openAt = performance.now(), ready = () => performance.now() - openAt > 500;
    ov.innerHTML = html; ov.hidden = false;
    requestAnimationFrame(fitDeco); ov.querySelectorAll('.wdeco').forEach(d => d.decode && d.decode().then(fitDeco, () => {}));
    $('#again').onclick = () => { if (ready()) again(true); };
    $('#pickAgain').onclick = () => { if (ready()) showPick(); };
    if (won && hero.human) confetti('win');
  }
  function fitDeco() {
    const fl = $('.panel.fl'); if (!fl) return;
    const ds = [...fl.querySelectorAll('.wdeco')]; if (!ds.length) return;
    ds.forEach(d => { d.style.visibility = ''; });
    const txt = [...fl.querySelectorAll('.hero h1, .hero .why, .hero .said')].map(e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); });
    const hit = d => { const a = d.getBoundingClientRect(); return a.height > 0 && txt.some(b => a.left < b.right - 2 && a.right > b.left + 2 && a.top < b.bottom - 2 && a.bottom > b.top + 2); };
    ['rain', 'bal'].forEach(c => { const d = fl.querySelector('.wdeco.' + c); if (d && hit(d)) d.style.visibility = 'hidden'; });
  }
  addEventListener('resize', () => requestAnimationFrame(fitDeco));

  // ---- 설정 ----
  const CREDIT = '<p class="credit"><b>기획·감수: 햇살이 아빠</b> · © 2026 · CC BY-NC-ND 4.0<span class="cbr"></span>코드·글: Claude · 그림: ChatGPT · Gemini</p>';
  const LICENSE = '<div class="lic"><p><b>만든 사람</b>기획·감수: 햇살이 아빠 (게임 구상, 규칙, 캐릭터와 관계, 대사 원칙, 그림 고르기, 확인과 고칠 점 지시)<br>코드와 글(대사·안내문): Claude (Anthropic)<br>그림: ChatGPT (OpenAI) · Gemini (Google) · Claude가 옮기고 다듬음</p><p><b>저작권과 이용 허락</b>© 2026 햇살이 아빠. 크리에이티브 커먼즈 저작자표시-비영리-변경금지 4.0 국제 라이선스(CC BY-NC-ND 4.0)를 따라요. 만든 사람을 밝히고, 돈을 받지 않고, 고치지 않은 그대로라면 누구나 자유롭게 복사하고 나눌 수 있어요. creativecommons.org/licenses/by-nc-nd/4.0/deed.ko</p><p><b>글꼴</b>주아(Jua) © 2018 The BM JUA Project Authors · 고운돋움(Gowun Dodum) © 2021 The Gowun Dodum Project Authors. 글꼴은 SIL Open Font License 1.1을 따르고, 라이선스 전문은 OFL.txt에 있어요.</p></div>';
  // ---- 게임 방법 ----
  const HM = { red: '#e0483a', blue: '#2f6fc4', green: '#1e9650' };
  const helpCast = () => { const ks = UI.g ? UI.g.P.map(x => x.key) : []; for (const k of ['tiger', 'squirrel', 'rabbit', 'fox', 'turtle']) if (ks.length < 4 && !ks.includes(k)) ks.push(k); return ks.slice(0, 4); };
  function helpGame(own, fest) { const g = new Game({ chars: helpCast(), human: 0, io: {}, fest: fest || [] }); own.forEach(([i, o, lv]) => { g.owner[i] = o; g.level[i] = lv || 1; }); return g; }
  function helpCell(box, g, i, k, marks) {
    const h = document.createElement('div'), el = cellEl(i); h.className = 'hin'; h.style.transform = `scale(${k})`; el.style.left = el.style.top = '0'; h.appendChild(el); box.appendChild(h);
    if (!box.classList.contains('hstrip')) { box.style.width = 114 * k + 'px'; box.style.height = 114 * k + 'px'; }
    renderCells(g, h);
    if (marks) setTimeout(() => {
      const W = el.offsetWidth || 114, at = q => { let x = 0, y = 0; for (let e = q; e && e !== el; e = e.offsetParent) { x += e.offsetLeft + (e === q ? 0 : e.clientLeft); y += e.offsetTop + (e === q ? 0 : e.clientTop); } return { x: (x + el.clientLeft) * 114 / W, y: (y + el.clientTop) * 114 / W, w: q.offsetWidth * 114 / W, h: q.offsetHeight * 114 / W }; };
      marks.forEach(([pick, col, no, spot]) => { const qs = [].concat(pick(el)).filter(Boolean); if (!qs.length) return;
        const r = qs.map(at), x0 = Math.min(...r.map(a => a.x)) - 1.5, y0 = Math.min(...r.map(a => a.y)) - 1.5, x1 = Math.max(...r.map(a => a.x + a.w)) + 1.5, y1 = Math.max(...r.map(a => a.y + a.h)) + 1.5;
        h.insertAdjacentHTML('beforeend', `<i class="hm" style="left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px;--c:${HM[col]}"></i>` + (no ? `<b class="hn" style="left:${spot[0]}px;top:${spot[1]}px;--c:${HM[col]}">${no}</b>` : '')); });
    }, 60);
  }
  function helpBoard(box, own, mine) {
    const b = document.createElement('div'); b.className = 'hb'; b.style.width = BW + 'px'; b.style.height = BH + 'px'; box.appendChild(b);
    for (const q of [':scope > .deco', ':scope > .center']) { const e = world.querySelector(q); if (e) b.appendChild(e.cloneNode(true)); }
    b.querySelectorAll('.ttlhide, .ohide').forEach(e => e.classList.remove('ttlhide', 'ohide')); b.querySelectorAll('.round').forEach(e => { e.removeAttribute('id'); e.textContent = ''; });
    B.forEach((_, i) => { const [x, y] = cellXY(i), el = cellEl(i); el.style.left = x * CELL + 3 + 'px'; el.style.top = y * CELL + 3 + 'px'; el.classList.toggle('hmine', mine.includes(i)); b.appendChild(el); });
    renderCells(helpGame(own), b);
    const fit = () => { if (!box.isConnected) { ro.disconnect(); return; } const k = box.clientWidth / BW; b.style.transform = `scale(${k})`; box.style.height = BH * k + 'px'; }, ro = new ResizeObserver(fit); ro.observe(box); fit();
  }
  function helpPaint(root) {
    const odd = i => Math.abs(B[i].name.length - 3.4), gs = [...new Set(LANDS.map(i => B[i].g))], pair = gi => LANDS.filter(i => B[i].g === gi), byLen = gs.filter(gi => CONFIG.groups[gi].name !== '파랑').sort((a, b) => Math.max(...pair(a).map(odd)) - Math.max(...pair(b).map(odd))), P0 = pair(byLen[0]), P1 = pair(byLen[1]);
    const tag = q => el => [...el.querySelectorAll('.tags span')].filter((_, n, a) => q(n, a)), q1 = s => el => el.querySelector(s), last = tag((n, a) => n === a.length - 1);
    const strip = (box, g, i, m) => helpCell(box, g, i, 2, [[m, 'red']]);
    const D = {
      big: box => { const g = helpGame(P0.map(i => [i, 0, 2]), [P0[0]]); g.picnic = P0[0]; g.picnicN = 1; g.picnicOwner = 0;
        helpCell(box, g, P0[0], 1.8, [[q1('.band'), 'blue', 1, [57, -8]], [q1('.flag'), 'red', 2, [-8, 26]], [q1('.ic .hs'), 'red', 3, [122, 52]], [tag(n => n > 0), 'green', 4, [122, 12]], [q1('.price'), 'red', 5, [122, 98]]]); },
      pairA0: box => helpCell(box, helpGame([[P1[0], 0, 1]]), P1[0], 1, [[q1('.band'), 'red']]), pairA1: box => helpCell(box, helpGame([[P1[0], 0, 1]]), P1[1], 1, [[q1('.band'), 'red']]),
      pairB0: box => helpCell(box, helpGame(P1.map(i => [i, 0, 1])), P1[0], 1, [[q1('.band'), 'red']]), pairB1: box => helpCell(box, helpGame(P1.map(i => [i, 0, 1])), P1[1], 1, [[q1('.band'), 'red']]),
      h1: box => helpCell(box, helpGame([[P0[0], 0, 1]]), P0[0], 1, [[q1('.ic .hs'), 'red']]), h2: box => helpCell(box, helpGame([[P0[0], 0, 2]]), P0[0], 1, [[q1('.ic .hs'), 'red']]), h3: box => helpCell(box, helpGame([[P0[0], 0, 3]]), P0[0], 1, [[q1('.ic .hs'), 'red']]),
      fest: box => strip(box, helpGame([[P0[0], 0, 1]], [P0[0]]), P0[0], last),
      picnic: box => { const g = helpGame([[P0[0], 0, 1]]); g.picnic = P0[0]; g.picnicN = 1; g.picnicOwner = 0; strip(box, g, P0[0], last); },
      pg: box => strip(box, helpGame([[PGS[0], 0], [PGS[1], 0]]), PGS[0], last),
      rain: box => { const g = helpGame([[P0[0], 0, 1]]); g.weather[B[P0[0]].g] = { rain: 1 }; strip(box, g, P0[0], last); },
      snow: box => { const g = helpGame([[P0[0], 0, 1]]); g.weather[B[P0[0]].g] = { until: g.round + CONFIG.eco.snowDays }; strip(box, g, P0[0], last); },
      mochi: box => { const g = helpGame([[P0[0], 0, 1]]); g.mochi.add(P0[0]); strip(box, g, P0[0], last); },
      winPair: box => { const w = CONFIG.win.mono, mine = gs.filter((_, n) => n % 4 === 1).slice(0, w).flatMap(pair), rest = LANDS.filter((i, n) => !mine.includes(i) && n % 3 === 0).slice(0, 5); helpBoard(box, [...mine.map((i, n) => [i, 0, n % 2 + 1]), ...rest.map((i, n) => [i, n % 3 + 1, 1])], mine); },
      winPg: box => helpBoard(box, [...PGS.map(i => [i, 0]), ...LANDS.filter((_, n) => n % 5 === 0).map((i, n) => [i, n % 4, 1])], PGS.slice()),
    };
    root.querySelectorAll('[data-h]').forEach(e => D[e.dataset.h](e));
  }
  function showHelp(back, pg) {
    back = back || showMenu; if (pg == null) pg = UI.g && !UI.g.over ? 1 : 0;
    const cast = helpCast(), lim = CONFIG.win.roundLimit, win = CONFIG.win.mono, npg = PGS.length;
    const chip = (n, cash, o = {}) => `<span class="chip${o.dead ? ' dead' : ''}${o.on ? ' cur' : ''}${o.mark ? ' hmine' : ''}" style="--s:${SEAT[n]}"><span class="f">${CHARS[cast[n]].face}</span>🌰 ${cash}${n ? '' : '<em>나</em>'}${o.crown ? `<img class="crown" src="${ICONS['\ue107']}" alt="">` : ''}</span>`;
    const card = (pic, t, x, cls) => `<div class="wc ${cls || ''}"><div class="wt"><b>${t}</b>${x}</div>${pic}</div>`;
    const cell = k => `<div class="hcell" data-h="${k}"></div>`, strip = (k, t, x) => `<li class="it"><div class="hcell hstrip" data-h="${k}"></div><div><b>${t}</b>${x}</div></li>`;
    const read = [['blue', '띠 색', '같은 색 띠 두 곳이 한 짝이에요.'], ['red', '얼굴 · 테두리', '이 칸의 주인이에요.'], ['red', '집', '지푸라기집, 나무집, 벽돌집 차례로 높아져요. 높을수록 사용료가 커요.'], ['green', '띠 오른쪽 그림', '사용료를 바꾸는 것들이에요. 아래에서 하나씩 봐요.'], ['red', '동그란 숫자', '여기 서면 내는 도토리예요. 숫자 색이 받아 갈 친구예요.']];
    const hand = [['칸 · 친구 얼굴 누르기', '그 칸 설명이나, 그 친구의 등수 · 짝 · 놀이터 · 도토리가 떠요.'], ['판 옮기기 · 크기', '끌어서 옮기고 ＋/－(PC는 휠)로 크게 · 작게 봐요. 가운데 숫자를 누르면 1(판 전체)~5를 골라요.'],
      ['왼쪽 아래 이야기', '친구들이 한 말과 있었던 일이에요. 끌거나 휠을 굴리면 지난 것도 봐요.'], ['빈 곳 누르기', '안내창을 잠깐 접어요.'],
      ['친구 차례 · 빠르기', '설정에서 골라요.<br>눌러서 — [다음]을 눌러야 넘어가요.<br>저절로 — 나에게 일어난 일과 처음 나온 카드만 눌러서 넘겨요.<br>건너뛰기 — 친구 차례는 안 보고, 나에게 일어난 일만 봐요.<br>빠르게를 고르면 화면이 휙휙 넘어가요.'],
      ['나가기', '오른쪽 위 문 모양 단추예요. 첫 화면으로 가요. 하던 게임은 첫 화면의 [이어 하기]로 다시 해요.'],
      ['PC 키', '스페이스 · 엔터 = 예 · 다음, 화살표 = 다른 단추, Esc = 아니오 · 닫기, 숫자 = 바로 고르기, ＋/－ 크기, M 소리, F 전체 화면.']];
    const FAMS = [['good', '도토리가 생겨요'], ['bad', '도토리를 내요'], ['move', '움직여요'], ['keep', '가지고 있다가 써요'], ['house', '땅 · 집 · 날씨'], ['share', '나눠요']];
    const pages = [
      () => `<div class="two">${card('<div class="hbox" data-h="winPair"></div>', `🎨 짝 ${win}개`, `같은 색 두 곳을 다 가지면 띠가 진해져서 짝이 돼요. 짝 ${win}개를 먼저 모으면 이겨요.`)}${card('<div class="hbox" data-h="winPg"></div>', `🛝 놀이터 ${npg}곳`, `놀이터 ${KNUM[npg] || npg} 곳을 다 가지면 이겨요.`)}</div>` +
        card(`<div class="hchips">${chip(0, 250, { on: 1, crown: 1 })}${[1, 2, 3].map(n => chip(n, 0, { dead: 1 })).join('')}</div>`, '💸 마지막 한 명', '다른 친구들 도토리가 다 바닥나면 이겨요.', 'row') +
        (lim ? card(`<div class="hchips"><span class="rline late" data-t="dusk" style="--f:1;--h:0"><span class="sky"><span class="sun">☀️</span></span><span class="dt">${lim}일째 / ${lim}일</span></span></div>`, `☀️ ${lim}일`, `${lim}일이 지났을 때 재산이 제일 많으면 이겨요. 재산은 가진 도토리와 땅 · 집에 쓴 도토리를 더한 거예요.`, 'row') : '') +
        card(`<div class="hchips">${chip(0, 0, { on: 1, mark: 1 })}${chip(1, 217)}${chip(2, 254)}${chip(3, 291, { crown: 1 })}</div>`, '😢 조심!', '내 도토리가 바닥나면 게임이 끝나요.', 'row'),
      () => `<div class="step">칸 하나 읽기</div><div class="hread"><div class="hpad">${cell('big')}</div><ul class="rules">${read.map(([c, t, x], n) => `<li><i class="hn" style="--c:${HM[c]}">${n + 1}</i><span><b>${t}</b>${x}</span></li>`).join('')}</ul></div>` +
        `<div class="step">짝</div><div class="hrow2"><figure><div>${cell('pairA0')}${cell('pairA1')}</div><figcaption>한 곳만 — 띠가 옅어요</figcaption></figure><span class="har">➜</span><figure><div>${cell('pairB0')}${cell('pairB1')}</div><figcaption>두 곳 다 — 띠가 진해져요. 짝!</figcaption></figure></div>` +
        `<p>짝이 되면 사용료가 크게 오르고, 짝 ${win}개를 모으면 이겨요.</p>` +
        `<div class="step">집</div><div class="hrow2"><figure><div>${cell('h1')}</div><figcaption>지푸라기집</figcaption></figure><span class="har">➜</span><figure><div>${cell('h2')}</div><figcaption>나무집</figcaption></figure><span class="har">➜</span><figure><div>${cell('h3')}</div><figcaption>벽돌집</figcaption></figure></div>` +
        `<p>벽돌집은 큰바람에도 안 부서지고, 아무도 못 가져가요.</p>` +
        `<div class="step">띠 오른쪽에 뜨는 그림</div><ul class="rules">${strip('fest', '축제', '사용료가 두 배예요.')}${strip('picnic', '소풍', '소풍 간 곳이에요. 사용료가 숫자만큼 곱해져요.')}${strip('pg', '놀이터 수', '주인이 가진 놀이터 수예요. 많을수록 사용료가 올라요.')}` +
        `${strip('rain', '비', '비 오는 짝은 사용료가 반이에요. 누가 한 번 내면 그쳐요.')}${strip('snow', '눈', '숫자만큼의 날 동안 그 짝은 칸 수에 안 세고 건너뛰어요.')}${strip('mochi', '찹쌀떡', `닿으면 ${CONFIG.eco.mochiCut}칸 덜 가요.`)}</ul>` +
        `<div class="step">누르고 끌기</div><ul class="rules">${hand.map(([a, b]) => `<li><span><b>${a}</b>${b}</span></li>`).join('')}</ul>${LICENSE}`,
      () => `<p>깜짝 상자 칸에 서면 한 장 뽑아요. 카드 테두리 색으로 종류를 알 수 있어요.</p>` + FAMS.map(([f, name]) => { const ks = CONFIG.chance.map(c => c.k).filter(k => (CARD_KIND[k] || 'share') === f);
        return ks.length ? `<div class="step hfam kf k-${f}"><i></i>${name}</div><ul class="rules hcards">${ks.map(k => `<li class="kf k-${f}"><span class="hci">${CARD_ICON(k)}</span><span><b>${esc(CARD[k].title)}</b>${esc(CARD[k].text)}</span></li>`).join('')}</ul>` : ''; }).join('')];
    ov.innerHTML = `<div class="panel menu helpfs" role="dialog" aria-label="게임 방법"><div class="htop"><h2>게임 방법</h2><div class="tabs">${['이렇게 하면 이겨요', '칸 보는 법', '카드'].map((t, k) => `<button type="button" class="b${k === pg ? ' on' : ''}" data-p="${k}" aria-pressed="${k === pg}">${t}</button>`).join('')}</div><button type="button" class="b yes" id="hBack">돌아가기</button></div><div class="pbody"><div class="hpg">${pages[pg]()}</div></div></div>`;
    ov.hidden = false; helpPaint(ov.querySelector('.hpg'));
    ov.querySelectorAll('.tabs [data-p]').forEach(b => b.onclick = () => showHelp(back, +b.dataset.p));
    $('#hBack').onclick = back;
  }
  function showMenu() {
    ovKeep(); guardOn();
    const inGame = (UI.g && !UI.g.over) || UI.opening, atTitle = !!(under && under.some(n => n.matches && n.matches('.titlep')));
    const pill = (id, o, cur) => `<div class="pill" id="${id}">${Object.keys(o).map(k => `<button type="button" class="${cur === k ? 'on' : ''}" data-v="${k}" aria-pressed="${cur === k}">${o[k]}</button>`).join('')}</div>`;
    const vol = (id, o, cur, ic, nm) => { const ks = Object.keys(o); return `<div class="vol" id="${id}" style="--k:${ks.indexOf(cur)}"><span class="ic" aria-hidden="true">${ic}</span><div class="bar"><u></u>${ks.map(k => `<button type="button" class="${cur === k ? 'on' : ''}" data-v="${k}" aria-label="${nm} ${o[k][0]}" aria-pressed="${cur === k}"></button>`).join('')}<b></b></div><em>${o[cur][0]}</em></div>`; };
    const row = (n, c) => `<div class="rw"><span>${n}</span>${c}</div>`, grp = (t, ...r) => `<section class="grp"><h3>${t}</h3><div>${r.join('')}</div></section>`;
    ov.innerHTML = `<div class="panel menu setp" role="dialog" aria-label="설정"><div class="stop"><h2>설정</h2>${inGame ? '<span class="sp">게임은 잠깐 멈췄어요</span>' : ''}<i></i>${atTitle ? '' : '<button type="button" class="b" id="mHelp">❓ 게임 방법</button>'}<button type="button" class="b yes" id="mClose">닫기</button></div>` +
      grp('소리', row('음악', vol('segMusic', MUSIC, UI.music, '🎵', '음악')), row('효과음', vol('segSound', SOUND, UI.sound, '🔔', '효과음'))) +
      grp('진행', row('친구 차례', pill('segFlow', FLOW, UI.flow)), row('빠르기', pill('segSpeed', SPEED_NAME, UI.speed))) + '<button type="button" class="b rst" id="mReset">게임 초기화</button></div>';
    ov.hidden = false;
    const bind = (id, fn) => {
      const el = $('#' + id), bs = [...el.querySelectorAll('[data-v]')]; let cur = (bs.find(b => b.classList.contains('on')) || bs[0]).dataset.v;
      const pick = v => { if (v === cur) return false; cur = v; bs.forEach((b, k) => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); if (on) el.style.setProperty('--k', k); }); fn(v); muteLabel(); return true; };
      bs.forEach(b => b.addEventListener('click', () => pick(b.dataset.v)));
      const bar = el.querySelector('.bar'); if (!bar) return; let on = false;
      const at = e => { const t = document.elementFromPoint(e.clientX, e.clientY), b = t && t.closest('#' + id + ' [data-v]'); if (b) pick(b.dataset.v); };
      bar.addEventListener('pointerdown', e => { on = true; try { bar.setPointerCapture(e.pointerId); } catch (err) {} at(e); });
      bar.addEventListener('pointermove', e => { if (on) at(e); });
      ['pointerup', 'pointercancel'].forEach(n => bar.addEventListener(n, () => { on = false; }));
    };
    bind('segMusic', v => {
      const was = MUSIC[UI.music][1] > 0; UI.music = v; store.set('ttm-music', v); BGM.setVol(MUSIC[v][1]); $('#segMusic em').textContent = MUSIC[v][0];
      if (!UI.g || MUSIC[v][1] <= 0) BGM.stop(); else if (!was || !BGM.current()) startMusic();
    });
    bind('segSound', v => { UI.sound = v; store.set('ttm-sound', v); SFX.setVol(SOUND[v][1]); $('#segSound em').textContent = SOUND[v][0]; SFX.unlock(); SFX.play('good'); });
    bind('segFlow', v => { UI.flow = v; store.set('ttm-flow', v); });
    bind('segSpeed', v => { UI.speed = v; store.set('ttm-speed', v); });
    $('#mReset').onclick = askReset;
    if (!atTitle) $('#mHelp').onclick = () => showHelp();
    $('#mClose').onclick = ovBack;
  }

  window.addEventListener('popstate', () => {
    if (skipPop) { skipPop--; return; }
    guarded = false;
    if (menuUp()) { const b = ['#mClose', '#hBack', '#rNo', '#nsNo'].map(x => ov.querySelector(x)).find(Boolean); if (b) b.click(); }
    else if (!ov.querySelector('.tmain')) goOut();
    if (ov.hidden || !ov.querySelector('.tmain')) guardOn();
  });

  window.__ttm = UI; window.__ttmOver = showGameOver; window.__ttmSpec = specSay; window.__ttmChat = (o, r, ev) => { UI.specAt = 0; if (ev) specChat(o, r, { ...specCtx(UI.g), 상대: UI.g.P[0].c.name }, 0); else specIdle(UI.g); }; window.__ttmCam = i => camTo(i, true); window.__ttmPts = () => [pts.size, !!drag, !!pinch];
  // ---- 시작 ----
  $('#btnFS').addEventListener('click', e => {
    e.stopPropagation();
    try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else goFullscreen(); } catch (err) {}
  });
  $('#zIn').addEventListener('click', e => { e.stopPropagation(); stepZoom(1); });
  $('#zOut').addEventListener('click', e => { e.stopPropagation(); stepZoom(-1); });
  {
    const pop = $('#zpop'), row = pop.querySelector('.zn'); let on = false;
    const at = e => { const bs = row.querySelectorAll('[data-z]'), p = localBox({ left: e.clientX, right: e.clientX, top: e.clientY, bottom: e.clientY });
      let best = 0, bd = 1e9; bs.forEach((b, k) => { const r = localBox(b.getBoundingClientRect()), d = Math.abs((r.l + r.r) / 2 - p.l); if (d < bd) { bd = d; best = k; } }); return best; };
    const go = e => { const i = at(e); UI.ztTemp = 0; if (i !== zIdx(curT())) setZoomT(ZSTOPS[i]); else zoomKnob(); };
    $('#zoom').addEventListener('pointerdown', e => e.stopPropagation());
    $('#zNum').addEventListener('click', e => { e.stopPropagation(); zoomPop(pop.hidden); });
    const area = pop.querySelector('.zg');
    area.addEventListener('pointerdown', e => { on = true; try { area.setPointerCapture(e.pointerId); } catch (err) {} go(e); });
    area.addEventListener('pointermove', e => { if (on) go(e); });
    area.addEventListener('pointerup', () => { on = false; }); area.addEventListener('pointercancel', () => { on = false; });
    window.addEventListener('pointerdown', e => { if (!pop.hidden && !e.target.closest('#zoom')) zoomPop(false); }, true);
  }
  ov.addEventListener('click', e => {
    if (e.target !== ov || ov.hidden || performance.now() < suppressTap) return;
    const b = ['#mClose', '#hBack', '#rNo', '#nsNo'].map(s => ov.querySelector(s)).find(Boolean);
    if (b && !b.disabled) b.click();
  });
  // ---- PC 키보드 ----
  function kbScope() {
    const q = s => ov.querySelector(s), all = s => [...ov.querySelectorAll(s)];
    if (!ov.hidden) {
      if (q('.tmain')) return { btns: [q('#pResume'), q('#pSolo'), q('#pMulti')].filter(Boolean), def: q('#pResume') || q('#pSolo') };
      if (q('#nsYes')) return { btns: [q('#nsNo'), q('#nsYes')], def: q('#nsYes'), esc: q('#nsNo') };
      if (q('.pickp')) return { kind: q('.pickp.mp') ? undefined : 'title', btns: all('.pc'), def: q('#go'), esc: $('#btnRe') };
      if (q('#again')) return { btns: [q('#again'), q('#pickAgain')], def: q('#again') };
      if (q('#rNo')) return { btns: all('button'), def: q('#rNo'), esc: q('#rNo') };
      if (q('#sellOk')) return { btns: [...all('[data-a]'), q('#sellOk')], def: q('#sellOk'), num: all('[data-a]') };
      if (q('#errBack')) return { btns: [q('#errBack')], def: q('#errBack') };
      return { btns: all('button'), def: null, esc: q('#mClose') || q('#hBack') };
    }
    if (!dockEl.hidden && dockEl.querySelector('.db')) {
      const bs = [...dockEl.querySelectorAll('.db')];
      return { btns: bs, def: bs.find(b => b.classList.contains('yes')) || bs[0], esc: dockEl.querySelector('.db.no'), num: bs.length > 1 ? bs : null };
    }
    const list = [...cardEl.querySelectorAll('.list [data-v]')].filter(b => !b.disabled);
    if (list.length) return { btns: list, def: null, esc: list.find(b => b.dataset.v === 'x'), num: list.filter(b => b.dataset.v !== 'x') };
    return null;
  }
  window.addEventListener('pointerdown', () => document.body.classList.remove('kb'), true);
  window.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const c = e.code, sc = kbScope(), act = document.activeElement;
    const press = b => { e.preventDefault(); if (e.repeat || !b || b.disabled) return; if (act && act.blur) act.blur(); b.click(); };
    document.body.classList.add('kb');
    if (c === 'Escape') {
      if (!$('#zpop').hidden) { e.preventDefault(); zoomPop(false); return; }
      if (!peek.hidden) { e.preventDefault(); peek.hidden = true; return; }
      if (sc && sc.esc) press(sc.esc);
      return;
    }
    if (c === 'Space' || c === 'Enter' || c === 'NumpadEnter') {
      if (!sc) return;
      if (sc.kind === 'title') { press(sc.def); return; }
      const t = sc.btns.includes(act) ? act : sc.def;
      if (t) { press(t); return; }
      if (sc.btns.length) { e.preventDefault(); sc.btns[0].focus(); }
      return;
    }
    if (/^Arrow/.test(c)) {
      if (!sc || !sc.btns.length) return;
      e.preventDefault(); if (e.repeat && sc.kind !== 'title') return;
      const d = c === 'ArrowRight' || c === 'ArrowDown' ? 1 : -1, n = sc.btns.length;
      let k = sc.btns.indexOf(act); if (k < 0) k = sc.kind === 'title' ? sc.btns.findIndex(b => b.classList.contains('on')) : sc.btns.indexOf(sc.def);
      const b = sc.btns[k < 0 ? (d > 0 ? 0 : n - 1) : (k + d + n) % n];
      b.focus(); if (sc.kind === 'title') b.click();
      return;
    }
    const dg = /^(Digit|Numpad)([1-9])$/.exec(c);
    if (dg) { if (sc && sc.num && sc.num[+dg[2] - 1]) press(sc.num[+dg[2] - 1]); return; }
    if (!ov.hidden) return;
    if (c === 'KeyM') { e.preventDefault(); if (!e.repeat) toggleMute(); return; }
    if (!UI.g) return;
    if (c === 'Equal' || c === 'NumpadAdd') { e.preventDefault(); stepZoom(1); return; }
    if (c === 'Minus' || c === 'NumpadSubtract') { e.preventDefault(); stepZoom(-1); return; }
    if (c === 'KeyF') { e.preventDefault(); if (!e.repeat) $('#btnFS').click(); return; }
    if (c === 'Slash' && e.shiftKey) { e.preventDefault(); openHelp(); return; }
  }, true);
  $('#btnMenu').addEventListener('click', e => { e.stopPropagation(); showMenu(); });
  $('#btnRe').addEventListener('click', e => { e.stopPropagation(); goOut(); });
  const openHelp = () => { ovKeep(); guardOn(); showHelp(ovBack); };
  $('#btnHelp').addEventListener('click', e => { e.stopPropagation(); openHelp(); });
  $('#btnRe').innerHTML = EXIT_SVG; $('#zIn').innerHTML = SV('<path d="M12 5v14M5 12h14"/>'); $('#zOut').innerHTML = SV('<path d="M5 12h14"/>');
  $('#btnMute').addEventListener('click', e => { e.stopPropagation(); toggleMute(); });
  new MutationObserver(() => {
    const menu = menuUp(), on = q => !ov.hidden && (menu ? under || [] : [...ov.childNodes]).some(n => n.matches && n.matches(q)), c = document.body.classList;
    c.toggle('ovopen', !ov.hidden);
    c.toggle('titleopen', on('.titlep'));
    c.toggle('attitle', on('.tmain'));
    c.toggle('outgame', on('.titlep, .panel.fl'));
    c.toggle('barup', !menu && on('.titlep, .panel.fl'));
  }).observe(ov, { attributes: true, attributeFilter: ['hidden'], childList: true });
  muteLabel();

  applyOrientation();
  showTitle();
  d3first();
})();

