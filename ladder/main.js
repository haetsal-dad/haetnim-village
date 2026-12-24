// 햇님 마을 사다리 게임 화면 · © 2026 햇살이 아빠 · CC BY-NC-ND 4.0
(function(){
const C=64, M=16,
      NS='http://www.w3.org/2000/svg';
const store={ get(k){ try{return localStorage.getItem(k);}catch(e){return null;} }, set(k,v){ try{localStorage.setItem(k,v);}catch(e){} } };
const SPEED={slow:1.5,normal:1,fast:0.45,turbo:0.18}, SPEED_NAME={slow:'천천히',normal:'보통',fast:'빠르게',turbo:'아주 빠르게'};
const SOUND={off:['끄기',0],low:['작게',0.35],mid:['보통',0.7],high:['크게',1]};
const MUSIC={off:['끄기',0],low:['작게',0.25],mid:['보통',0.45],high:['크게',0.7]};
const FAM={pogo:'move',pole:'move',pick:'move',train:'move',rps:'swap',up1:'move',up2:'move',dn1:'move',dn2:'move',run:'next',high:'next',careful:'next',pad:'hold',frog:'hold',swing:'swap',sawA:'swap',sawB:'swap',sawM:'swap',sawE:'swap',rotate:'swap'};
const DECADE=['#ffd9d3','#ffe6c9','#fff2b8','#e6f5c6','#cfeedb','#cdeaf6','#d8defb','#e7d8f8','#f9d6eb','#f2e4c9'];
const SEAT=['#e53935','#1e73e8','#1b9e4b','#f5b100'];
const CREDIT='<p class="credit"><b>기획·감수: 햇살이 아빠</b> · © 2026 · CC BY-NC-ND 4.0<span class="cbr"></span>코드·글: Claude · 그림: ChatGPT · Gemini</p>';
const LICENSE='<div class="lic"><p><b>만든 사람</b>기획·감수: 햇살이 아빠 (게임 구상, 규칙, 캐릭터와 관계, 대사 원칙, 그림 고르기, 확인과 고칠 점 지시)<br>코드와 글(대사·안내문): Claude (Anthropic)<br>그림: ChatGPT (OpenAI) · Gemini (Google) · Claude가 옮기고 다듬음</p><p><b>저작권과 이용 허락</b>© 2026 햇살이 아빠. 크리에이티브 커먼즈 저작자표시-비영리-변경금지 4.0 국제 라이선스(CC BY-NC-ND 4.0)를 따라요. 만든 사람을 밝히고, 돈을 받지 않고, 고치지 않은 그대로라면 누구나 자유롭게 복사하고 나눌 수 있어요. creativecommons.org/licenses/by-nc-nd/4.0/deed.ko</p><p><b>글꼴</b>주아(Jua) © 2018 The BM JUA Project Authors · 고운돋움(Gowun Dodum) © 2021 The Gowun Dodum Project Authors. 글꼴은 SIL Open Font License 1.1을 따르고, 라이선스 전문은 OFL.txt에 있어요.</p></div>';
const $=id=>document.getElementById(id);
const stage=$('stage'), hud=$('hud'), prompt=$('prompt'), bubbles=$('bubbles'), diceEl=$('dice'), dicebox=$('dicebox'), dicelbl=$('dicelbl'), cardEl=$('card'), dock=$('dock'), hint=$('hint'), ov=$('overlay'), ov2=$('overlay2');
const TURBO=/turbo/.test(location.hash);
const UI={pick:'dog', fit:false, skip:false, manualUntil:0, game:null, map:null, svg:null, vb:null,
  cam:{x:0,y:0,w:1}, tgt:{x:0,y:0,w:1}, zoom:'wide', follow:null, tok:[], bub:{}, said:{}, stats:[], forceRotate:/rotate/.test(location.hash)};
UI.spd=SPEED[store.get('pgr-speed')]?store.get('pgr-speed'):'normal';
UI.sound=SOUND[store.get('pgr-sound')]?store.get('pgr-sound'):'mid';
UI.music=MUSIC[store.get('pgr-music')]?store.get('pgr-music'):'mid';
SFX.setVol(SOUND[UI.sound][1]); BGM.setVol(MUSIC[UI.music][1]);
function speed(){ if(TURBO) return 0.02; return SPEED[UI.spd]; }
function spdLabel(){ const b=$('btnSpd'); if(b){ b.innerHTML=({turbo:'아주<br>빠르게'})[UI.spd]||SPEED_NAME[UI.spd]; b.setAttribute('aria-label','진행 속도: '+SPEED_NAME[UI.spd]); } }
const muted=()=>MUSIC[UI.music][1]<=0&&SOUND[UI.sound][1]<=0;
function muteLabel(){ const b=$('btnMute'); if(b){ b.innerHTML=FI(muted()?'mute':'music'); b.setAttribute('aria-label',muted()?'소리 켜기':'소리 끄기'); } }
function toggleMute(){
  if(muted()){ let p={}; try{p=JSON.parse(store.get('pgr-unmute')||'{}');}catch(e){}
    UI.music=MUSIC[p.music]&&MUSIC[p.music][1]>0?p.music:'mid'; UI.sound=SOUND[p.sound]&&SOUND[p.sound][1]>0?p.sound:'mid'; }
  else { store.set('pgr-unmute',JSON.stringify({music:UI.music,sound:UI.sound})); UI.music='off'; UI.sound='off'; }
  store.set('pgr-music',UI.music); store.set('pgr-sound',UI.sound);
  BGM.setVol(MUSIC[UI.music][1]); SFX.setVol(SOUND[UI.sound][1]);
  if(UI.game&&!UI.game.over&&MUSIC[UI.music][1]>0){ SFX.unlock(); if(!BGM.current()) startMusic(); } else BGM.stop();
  if(!muted()) SFX.play('tap');
  muteLabel();
}
function musicSet(){ const g=UI.game; return g&&g.mode==='wolf'?(g.wolfOn?'wolf':'wolfHide'):'race'; }
function startMusic(){ if(MUSIC[UI.music][1]>0) BGM.shuffle(210,musicSet()); else BGM.stop(); }
document.addEventListener('pointerdown',()=>SFX.unlock(),true);
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('button'); if(b&&!b.disabled) SFX.play('tap'); },true);
{ let pressed=null; const off=()=>{ if(pressed){ pressed.classList.remove('pressing'); pressed=null; } };
  document.addEventListener('pointerdown',e=>{ off(); const b=e.target.closest&&e.target.closest('button'); if(b&&!b.disabled){ b.classList.add('pressing'); pressed=b; } },true);
  ['pointerup','pointercancel','blur'].forEach(t=>addEventListener(t,off,true));
  document.addEventListener('pointermove',e=>{ if(!pressed) return; const r=pressed.getBoundingClientRect(); if(e.clientX<r.left-12||e.clientX>r.right+12||e.clientY<r.top-12||e.clientY>r.bottom+12) off(); },true); }
function sfx(n,a){ if(!TURBO) SFX.play(n,a); }
const FX_OFF=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function fxCenter(el){ if(!el||!el.getBoundingClientRect) return null; const r=el.getBoundingClientRect(); return r.width?{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width}:null; }
function fxBurst(el,shape,colors,n,scale,fall){
  const c=fxCenter(el); if(FX_OFF||!c) return; const sz=Math.max(8,Math.min(18,c.w*0.22))*(scale||1);
  for(let k=0;k<n;k++){
    const p=document.createElement('i'); p.className='fxp '+shape; p.style.width=p.style.height=sz+'px'; p.style.background=colors[k%colors.length]; document.body.appendChild(p);
    const ang=(k/n)*Math.PI*2+Math.random()*0.5, sp=c.w*(0.55+Math.random()*0.45)*(scale||1), dx=Math.cos(ang)*sp, dy=Math.sin(ang)*sp-(fall?0:c.w*0.2), r0=Math.random()*90;
    const an=p.animate([{transform:`translate(${c.x-sz/2}px,${c.y-sz/2}px) rotate(${r0}deg) scale(.3)`,opacity:1},{transform:`translate(${c.x-sz/2+dx}px,${c.y-sz/2+dy}px) rotate(${r0+160}deg) scale(1)`,opacity:1,offset:.55},{transform:`translate(${c.x-sz/2+dx*1.15}px,${c.y-sz/2+dy+(fall?c.w*0.5:c.w*0.15)}px) rotate(${r0+260}deg) scale(.7)`,opacity:0}],{duration:700+Math.random()*200,easing:'cubic-bezier(.2,.7,.4,1)',fill:'both'});
    an.onfinish=()=>p.remove();
  }
}
function fxRing(el,color,scale){
  const c=fxCenter(el); if(FX_OFF||!c) return; const d=c.w*1.1*(scale||1), r=document.createElement('i'); r.className='fxring';
  r.style.width=r.style.height=d+'px'; r.style.border=`${Math.max(3,d*0.06)}px solid ${color}`; document.body.appendChild(r);
  const an=r.animate([{transform:`translate(${c.x-d/2}px,${c.y-d/2}px) scale(.3)`,opacity:.95},{transform:`translate(${c.x-d/2}px,${c.y-d/2}px) scale(1.6)`,opacity:0}],{duration:560,easing:'ease-out',fill:'both'});
  an.onfinish=()=>r.remove();
}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
const RPS=[['rpsS','가위'],['rpsR','바위'],['rpsP','보']];
function rpsVS(a,ha,b,hb,call,res){ return `<div class="rpsw"><div class="rpc">${call}</div><div class="rps"><span class="cf" style="--s:${SEAT[a.i]}">${a.face}</span><span class="rh big">${FI(RPS[ha][0])}</span><span class="vs">VS</span><span class="rh big">${FI(RPS[hb][0])}</span><span class="cf" style="--s:${SEAT[b.i]}">${b.face}</span></div><div class="sum">${res||'&nbsp;'}</div></div>`; }
function dieHTML(v,cls,ci){ if(typeof v!=='number') return `<div class="die face ${cls||''}">${v}</div>`; return `<div class="die img s3 ${cls||''}"><img src="${DICE3D.still(v,ci==null||ci>3?4:ci)}" alt="${v}" draggable="false"></div>`; }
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
    if (FX_OFF || durMs <= 40) { renderMiniDie(mc, qEnd, 1, palIdx); return; }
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

  // ---- 세모 주사위 ----
  const TET = (() => {
    const RAD = 0.28, RC = 0.97, rc = RC / 3, rOut = rc + RAD, bc = RC * Math.sqrt(8) / 3;
    const at = d => [bc * Math.cos(d * Math.PI / 180), bc * Math.sin(d * Math.PI / 180), -rc];
    const VC = [[0, 0, RC], at(90), at(210), at(330)];
    const F = [[0, 2, 3], [0, 3, 1], [0, 1, 2], [1, 3, 2]];
    const unit3 = v => { const L = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / L, v[1] / L, v[2] / L]; };
    const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const sc3 = (v, s) => [v[0] * s, v[1] * s, v[2] * s];

    const N = F.map(f => unit3(cross3(sub3(VC[f[1]], VC[f[0]]), sub3(VC[f[2]], VC[f[0]]))));
    const FC = F.map((f, i) => add3(sc3(add3(add3(VC[f[0]], VC[f[1]]), VC[f[2]]), 1 / 3), sc3(N[i], RAD)));

    const M = 4, POLYS = [];
    F.forEach((f, fi) => {
      const n = N[fi], pts = f.map(vi => add3(VC[vi], sc3(n, RAD)));
      POLYS.push({ pts, n, c: FC[fi], face: fi + 1 });
    });
    const dirEdges = [];
    F.forEach((f, fi) => { for (let e = 0; e < 3; e++) dirEdges.push([f[e], f[(e + 1) % 3], fi]); });
    const seenEdge = new Set();
    dirEdges.forEach(([u, v, fA]) => {
      const key = u < v ? `${u}_${v}` : `${v}_${u}`;
      if (seenEdge.has(key)) return;
      seenEdge.add(key);
      const fB = dirEdges.find(([a, b]) => a === v && b === u)[2];
      const nA = N[fA], nB = N[fB], ring = [];
      for (let k = 0; k <= M; k++) {
        const t = k / M, nk = unit3(add3(sc3(nA, 1 - t), sc3(nB, t)));
        ring.push([add3(VC[u], sc3(nk, RAD)), add3(VC[v], sc3(nk, RAD)), nk]);
      }
      for (let k = 0; k < M; k++) {
        const [p0, p1, n0] = ring[k], [p3, p2, n1] = ring[k + 1], nm = unit3(add3(n0, n1));
        let pts = [p0, p1, p2, p3];
        if (dot3(cross3(sub3(pts[1], pts[0]), sub3(pts[2], pts[0])), nm) < 0) pts = [p0, p3, p2, p1];
        const c = sc3(add3(add3(pts[0], pts[1]), add3(pts[2], pts[3])), 0.25);
        POLYS.push({ pts, n: nm, c, face: 0 });
      }
    });
    for (let vi = 0; vi < 4; vi++) {
      const inc = []; F.forEach((f, fi) => { if (f.includes(vi)) inc.push(fi); });
      let n0 = N[inc[0]], n1 = N[inc[1]], n2 = N[inc[2]];
      if (dot3(cross3(sub3(n1, n0), sub3(n2, n0)), add3(add3(n0, n1), n2)) < 0) { const t = n1; n1 = n2; n2 = t; }
      const gp = (i, j) => {
        const nm = unit3(add3(add3(sc3(n0, (M - i - j) / M), sc3(n1, i / M)), sc3(n2, j / M)));
        return [add3(VC[vi], sc3(nm, RAD)), nm];
      };
      for (let i = 0; i < M; i++) for (let j = 0; j < M - i; j++) {
        const [a, na] = gp(i, j), [b, nb] = gp(i + 1, j), [c_, nc] = gp(i, j + 1);
        POLYS.push({ pts: [a, b, c_], n: unit3(add3(add3(na, nb), nc)), c: sc3(add3(add3(a, b), c_), 1 / 3), face: 0 });
        if (i + j + 1 < M) {
          const [d, nd] = gp(i + 1, j + 1);
          POLYS.push({ pts: [b, d, c_], n: unit3(add3(add3(nb, nd), nc)), c: sc3(add3(add3(b, d), c_), 1 / 3), face: 0 });
        }
      }
    }

    const gens = [qAxis(0, 0, 1, Math.PI * 2 / 3), (() => { const a = unit3(VC[1]); return qAxis(a[0], a[1], a[2], Math.PI * 2 / 3); })()];
    const ROTS12 = [[1, 0, 0, 0]];
    for (let i = 0; i < ROTS12.length; i++) for (const g of gens) {
      const q = qNorm(qMul(g, ROTS12[i]));
      if (!ROTS12.some(p => Math.abs(p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3]) > 0.999)) ROTS12.push(q);
    }

    const fi = RC * Math.sqrt(2) / 3;
    const LAY = {
      1: { r: 0.41, p: [[0, 0.02]] },
      2: { r: 0.32, p: [[-0.47, -0.09], [0.47, -0.09]] },
      3: { r: 0.30, p: [[0, 0.54], [-0.51, -0.34], [0.51, -0.34]] },
      4: { r: 0.26, p: [[0, 0.70], [-0.54, -0.04], [0.54, -0.04], [0, -0.58]] },
    };
    const PIPS = F.map((f, i) => {
      const n = N[i], ctr = sc3(add3(add3(VC[f[0]], VC[f[1]]), VC[f[2]]), 1 / 3);
      const ew = unit3(sub3(VC[f[0]], ctr)), eu = cross3(ew, n);
      const { r, p } = LAY[i + 1], pr = r * fi, lift = RAD + 0.004;
      return p.map(([a, b]) => {
        const rim = [], inn = [];
        for (let k = 0; k < 14; k++) {
          const t = (k / 14) * Math.PI * 2, ct = Math.cos(t), st = Math.sin(t);
          const ox = a * fi + ct * pr * 1.15, oy = b * fi + st * pr * 1.15;
          const ix = a * fi + ct * pr, iy = b * fi + st * pr;
          rim.push([0, 1, 2].map(j => ctr[j] + n[j] * lift + eu[j] * ox + ew[j] * oy));
          inn.push([0, 1, 2].map(j => ctr[j] + n[j] * lift + eu[j] * ix + ew[j] * iy));
        }
        return { rim, inn };
      });
    });

    const PAL = { hi: '#d3c6f5', mid: '#b7a6e6', lo: '#9785cf', gleam: '#efe9ff', line: '#1d1830', pip: '#ffffff', pipRim: '#9b8ad4' };
    const COL_ORDER = [PAL.lo, PAL.mid, PAL.hi, PAL.gleam];

    const CAMT = [0, -12.2, 13.1], CAMT_D = Math.hypot(CAMT[0], CAMT[1], CAMT[2]);
    const UZT = CAMT.map(v => v / CAMT_D), UXT = [1, 0, 0], UYT = cross3(UZT, UXT);
    const LT = unit3([-0.24, -0.78, 0.58]);

    function proj(W, H) {
      const u = Math.min((W * (W < H ? 0.94 : 0.68)) / 9.2, (H * 0.58) / 5.4) * 0.62;
      const focal = CAMT_D * u, cx = W * 0.5, cy = H * (W < H ? 0.455 : 0.47);
      return {
        unit: u, cam: UZT,
        proj: (x, y, z) => {
          const dx = x - CAMT[0], dy = y - CAMT[1], dz = z - CAMT[2];
          const dep = -(dx * UZT[0] + dy * UZT[1] + dz * UZT[2]);
          const s = focal / Math.max(2, dep);
          return [cx + (dx * UXT[0] + dy * UXT[1] + dz * UXT[2]) * s, cy - (dx * UYT[0] + dy * UYT[1] + dz * UYT[2]) * s, dep, s];
        },
      };
    }

    function shadow(c, P, st, sc = 1) {
      const h = Math.max(0, st.z - rOut);
      const [bx, by, , bs] = P.proj(st.x + 0.18 * (h + 0.3), st.y + 0.14 * (h + 0.3), 0);
      const rx = bs * sc * (1.04 + h * 0.1), ry = rx * 0.72;
      const a = 0.25 / (1 + h * 0.42);
      c.save();
      c.fillStyle = `rgba(51, 64, 44, ${a.toFixed(3)})`;
      c.beginPath(); c.ellipse(bx, by, rx, ry, 0, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    function draw(c, P, st, sc = 1) {
      const { proj: prj, unit } = P, { x, y, z, q } = st;
      const cz = z * sc;
      const all = new Path2D();
      const byCol = new Map();
      const pipFaces = [];
      const addPoly = (pa, sp) => {
        pa.moveTo(sp[0][0], sp[0][1]);
        for (let m = 1; m < sp.length; m++) pa.lineTo(sp[m][0], sp[m][1]);
        pa.closePath();
      };
      for (let k = 0; k < POLYS.length; k++) {
        const Q = POLYS[k], sp = Q.pts.map(pt => { const w = qRot(q, pt); return prj(x + w[0] * sc, y + w[1] * sc, cz + w[2] * sc); });
        let area2 = 0;
        for (let m = 0; m < sp.length; m++) {
          const p0 = sp[m], p1 = sp[(m + 1) % sp.length];
          area2 += p0[0] * p1[1] - p1[0] * p0[1];
        }
        if (area2 >= -1e-3) continue;
        const nw = qRot(q, Q.n), cw = qRot(q, Q.c);
        const vx = CAMT[0] - (x + cw[0] * sc), vy = CAMT[1] - (y + cw[1] * sc), vz = CAMT[2] - (cz + cw[2] * sc);
        const vl = Math.hypot(vx, vy, vz) || 1;
        const vd = (nw[0] * vx + nw[1] * vy + nw[2] * vz) / vl;
        const diff = Math.max(0, nw[0] * LT[0] + nw[1] * LT[1] + nw[2] * LT[2]);
        const sky = Math.max(0, nw[2]) * 0.22;
        const tone = diff * 0.82 + sky;
        let col = tone > 0.6 ? PAL.hi : tone > 0.25 ? PAL.mid : PAL.lo;
        if (!Q.face && tone > 0.52) {
          const hx = LT[0] + vx / vl, hy = LT[1] + vy / vl, hz = LT[2] + vz / vl, hl = Math.hypot(hx, hy, hz) || 1;
          const spec = Math.pow(Math.max(0, (nw[0] * hx + nw[1] * hy + nw[2] * hz) / hl), 16);
          if (spec > 0.44) col = PAL.gleam;
        }
        addPoly(all, sp);
        let pa = byCol.get(col);
        if (!pa) byCol.set(col, pa = new Path2D());
        addPoly(pa, sp);
        if (Q.face && vd > 0.48) pipFaces.push({ idx: Q.face - 1, a: clp((vd - 0.48) / 0.18, 0, 1) });
      }
      c.save();
      c.lineJoin = 'round';
      c.strokeStyle = PAL.line; c.lineWidth = Math.max(2.6, unit * 0.145 * sc); c.stroke(all);
      c.lineWidth = 1.05;
      for (const col of COL_ORDER) {
        const pa = byCol.get(col);
        if (!pa) continue;
        c.fillStyle = col; c.fill(pa); c.strokeStyle = col; c.stroke(pa);
      }
      const ring = (pa, pts) => {
        for (let m = 0; m < pts.length; m++) {
          const w = qRot(q, pts[m]), [px, py] = prj(x + w[0] * sc, y + w[1] * sc, cz + w[2] * sc);
          if (m === 0) pa.moveTo(px, py); else pa.lineTo(px, py);
        }
        pa.closePath();
      };
      for (const pf of pipFaces) {
        const pRim = new Path2D(), pIn = new Path2D();
        for (const pp of PIPS[pf.idx]) { ring(pRim, pp.rim); ring(pIn, pp.inn); }
        c.globalAlpha = pf.a;
        c.fillStyle = PAL.pipRim; c.fill(pRim);
        c.fillStyle = PAL.pip; c.fill(pIn);
      }
      c.restore();
    }

    function sim(vals) {
      const n = vals.length, FRAMES = 92, SUB = 4, dt = 1 / (70 * SUB), I0 = 0.42;
      const GW = 4.5, GH = 2.7, limX = GW - 1.15, limY = GH - 1.05;
      let bestFallback = null, bestScore = -1e9;

      for (let attempt = 0; attempt < 12; attempt++) {
        const side = Math.random() < 0.5 ? 1 : -1;
        const dice = vals.map((_, i) => {
          const q0 = qNorm([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]);
          const spread = (i - (n - 1) * 0.5) * 1.65;
          return {
            x: clp(side * (2.6 + Math.random() * 0.6) + spread * 0.35, -limX + 0.15, limX - 0.15),
            y: clp(-1.35 + spread * 0.45 + (Math.random() - 0.5) * 0.3, -limY + 0.15, limY - 0.15),
            z: 2.65 + i * 0.35 + Math.random() * 0.3,
            vx: -side * (5.8 + Math.random() * 2.2) + (Math.random() - 0.5) * 1.4,
            vy: 2.6 + Math.random() * 1.8 - spread * 0.4,
            vz: -2.2 - Math.random() * 1.5,
            wx: (Math.random() < 0.5 ? 1 : -1) * (11 + Math.random() * 9),
            wy: (Math.random() < 0.5 ? 1 : -1) * (11 + Math.random() * 9),
            wz: (Math.random() - 0.5) * 14,
            q: q0, lastHit: -24, frames: [],
          };
        });
        const events = [];
        let lastClack = -24;
        const totalSub = FRAMES * SUB;
        for (let st = 0; st < totalSub; st++) {
          const tail = st > totalSub * 0.6;
          for (let i = 0; i < n; i++) {
            const d = dice[i];
            d.vz -= 46 * dt;
            d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
            const dq = qMul([0, d.wx, d.wy, d.wz], d.q);
            d.q = qNorm([d.q[0] + 0.5 * dt * dq[0], d.q[1] + 0.5 * dt * dq[1], d.q[2] + 0.5 * dt * dq[2], d.q[3] + 0.5 * dt * dq[3]]);

            let penMax = 0, rx = 0, ry = 0, rz = 0, cnt = 0;
            for (let k = 0; k < 4; k++) {
              const r = qRot(d.q, VC[k]), cz = d.z + r[2] - RAD;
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
                const imp = -vcz, rest = tail ? 0.06 : imp > 2 ? 0.48 : imp > 0.85 ? 0.3 : 0.1;
                const Jn = (1 + rest) * imp / (1 + (rx * rx + ry * ry) / I0);
                d.vz += Jn;
                d.wx += (ry * Jn) / I0; d.wy -= (rx * Jn) / I0;
                const vts = Math.hypot(vcx, vcy);
                if (vts > 1e-4) {
                  const mu = tail ? 0.45 : 0.28, Jt = Math.min(mu * Jn, vts / (1 + (rz * rz) / I0));
                  const jx = (-vcx / vts) * Jt, jy = (-vcy / vts) * Jt;
                  d.vx += jx; d.vy += jy;
                  d.wx += (-rz * jy) / I0; d.wy += (rz * jx) / I0; d.wz += (rx * jy - ry * jx) / I0;
                }
                if (imp > 0.7 && st - d.lastHit >= 18) {
                  d.lastHit = st;
                  events.push({ f: st / SUB, x: d.x + rx, y: d.y + ry, v: clp(imp / 10.5, 0.12, 1.15), kind: 'wood' });
                }
              }
              if (tail || (Math.hypot(d.vx, d.vy, d.vz) < 2.3 && Math.hypot(d.wx, d.wy, d.wz) < 6)) {
                let bestN = [0, 0, -1], minZ = 2;
                for (let a = 0; a < 4; a++) { const w = qRot(d.q, N[a]); if (w[2] < minZ) { minZ = w[2]; bestN = w; } }
                const kA = tail ? 56 : 24;
                d.wx += -bestN[1] * kA * dt; d.wy += bestN[0] * kA * dt;
                const dmp = tail ? 0.91 : 0.972;
                d.wx *= dmp; d.wy *= dmp; d.wz *= tail ? 0.91 : 0.98;
                d.vx *= tail ? 0.92 : 0.982; d.vy *= tail ? 0.92 : 0.982;
              }
            }

            if (Math.abs(d.x) > limX) {
              const s = Math.sign(d.x); d.x = s * limX;
              if (d.vx * s > 0) { d.vx = -d.vx * 0.48; d.wz += d.vy * 0.25 * s; }
            }
            if (Math.abs(d.y) > limY) {
              const s = Math.sign(d.y); d.y = s * limY;
              if (d.vy * s > 0) { d.vy = -d.vy * 0.48; d.wz -= d.vx * 0.25 * s; }
            }
            d.vx *= 0.9985; d.vy *= 0.9985; d.wx *= 0.998; d.wy *= 0.998; d.wz *= 0.998;
          }

          for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
            const a = dice[i], b = dice[j];
            const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, dist = Math.hypot(dx, dy, dz), minD = 2.05;
            if (dist < minD && dist > 1e-4) {
              const nx = dx / dist, ny = dy / dist, nz = dz / dist, push = (minD - dist) * 0.52;
              a.x -= nx * push; a.y -= ny * push; a.z = Math.max(rOut, a.z - nz * push);
              b.x += nx * push; b.y += ny * push; b.z = Math.max(rOut, b.z + nz * push);
              const rvx = b.vx - a.vx, rvy = b.vy - a.vy, rvz = b.vz - a.vz, vn = rvx * nx + rvy * ny + rvz * nz;
              if (vn < 0) {
                const J = -1.62 * vn * 0.5;
                a.vx -= nx * J; a.vy -= ny * J; a.vz -= nz * J;
                b.vx += nx * J; b.vy += ny * J; b.vz += nz * J;
                a.wz += (nx * rvy - ny * rvx) * 0.4; b.wz -= (nx * rvy - ny * rvx) * 0.4;
                if (-vn > 1 && st - lastClack >= 16) {
                  lastClack = st;
                  events.push({ f: st / SUB, x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5, v: clp(-vn / 9, 0.18, 1.1), kind: 'clack' });
                }
              }
            }
          }
          if (st % SUB === SUB - 1) dice.forEach(d => d.frames.push({ x: d.x, y: d.y, z: d.z, q: d.q.slice() }));
        }

        let ok = true, score = 0;
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
          const sep = Math.hypot(dice[i].x - dice[j].x, (dice[i].y - dice[j].y) * 0.8);
          if (sep < 2.25) { ok = false; score -= (2.25 - sep) * 10; }
        }
        let mx = 0; dice.forEach(d => { mx += d.x; }); mx /= n;
        const shiftX = clp(-mx, -1.8, 1.8);
        const info = dice.map(d => {
          const end = d.frames[d.frames.length - 1], prev = d.frames[d.frames.length - 6], qEnd = end.q;
          let botIdx = 0, minZ = 2;
          for (let a = 0; a < 4; a++) { const nz = qRot(qEnd, N[a])[2]; if (nz < minZ) { minZ = nz; botIdx = a; } }
          if (minZ > -0.96 || Math.abs(end.z - rOut) > 0.18) { ok = false; score -= 20; }
          if (Math.hypot(end.x - prev.x, end.y - prev.y, end.z - prev.z) > 0.14) { ok = false; score -= 10; }
          let frontIdx = -1, maxD = -2;
          for (let a = 0; a < 4; a++) { if (a === botIdx) continue; const dd = dot3(qRot(qEnd, N[a]), UZT); if (dd > maxD) { maxD = dd; frontIdx = a; } }
          if (Math.abs(end.x + shiftX) > 2.9) { ok = false; score -= (Math.abs(end.x + shiftX) - 2.9) * 5; }
          let kS = 0;
          for (let k = 1; k < d.frames.length; k++) { const p = d.frames[k - 1], c = d.frames[k]; if (Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z) > 0.03) kS = k; }
          return { botIdx, frontIdx, kS };
        });

        if (ok || score > bestScore) {
          const tracks = dice.map((d, idx) => {
            const qEnd = d.frames[d.frames.length - 1].q, { botIdx, frontIdx } = info[idx];
            let topV = 0; for (let k = 0; k < 4; k++) if (!F[botIdx].includes(k)) { topV = k; break; }
            const vTopW = unit3(qRot(qEnd, VC[topV])), nfW = qRot(qEnd, N[frontIdx]);
            const tFace = clp((vals[idx] | 0) - 1, 0, 3), tApex = VC[F[tFace][0]];
            let qFix = ROTS12[0], bestM = -1e9;
            for (const r of ROTS12) {
              const qt = qMul(qEnd, r);
              const m = dot3(qRot(qt, N[tFace]), nfW) + dot3(unit3(qRot(qt, tApex)), vTopW);
              if (m > bestM) { bestM = m; qFix = r; }
            }
            const qf = qMul(qEnd, qFix);
            let botLoc = 0, bMin = 2;
            for (let a = 0; a < 4; a++) { const nz = qRot(qf, N[a])[2]; if (nz < bMin) { bMin = nz; botLoc = a; } }
            const wb = qRot(qf, N[botLoc]), ang = Math.acos(clp(-wb[2], -1, 1));
            let qFlat = qf;
            if (ang > 1e-4) {
              const ax = -wb[1], ay = wb[0], al = Math.hypot(ax, ay) || 1;
              qFlat = qNorm(qMul(qAxis(ax / al, ay / al, 0, ang), qf));
            }
            const nfF = qRot(qFlat, N[tFace]), yf = Math.atan2(nfF[0], -nfF[1]) * 180 / Math.PI;
            return { d, qFix, qFlat, yf };
          });
          const want = tracks.map(t => clp(t.yf, -28, 28));
          if (n === 2) {
            if (Math.abs(want[0] + want[1]) < 5 && Math.abs(want[0]) > 15) want[1] = clp(want[1] + (want[1] > 0 ? -11 : 11), -28, 28);
            else if (Math.abs(want[0]) < 7 && Math.abs(want[1]) < 7) { const s = Math.random() < 0.5 ? 1 : -1; want[0] = -s * 13; want[1] = s * 10; }
          }
          const out = tracks.map(({ d, qFix, qFlat, yf }, idx) => {
            const tw = (want[idx] - yf) * Math.PI / 180, qEndT = qNorm(qMul(qAxis(0, 0, 1, tw), qFlat));
            const Fl = d.frames.length, kE = Math.min(Fl - 1, Math.max(info[idx].kS + 2, 30)), kB = Math.max(0, kE - 26);
            return d.frames.map((fr, k) => {
              let qr = qMul(fr.q, qFix);
              const u = k <= kB ? 0 : k >= kE ? 1 : (k - kB) / (kE - kB), us = u * u * (3 - 2 * u);
              if (us > 0) qr = qNorm(qMul(qAxis(0, 0, 1, tw * us), qr));
              const x = fr.x + shiftX, b = k >= Fl - 10 ? (k - (Fl - 10)) / 9 : 0;
              if (b > 0) {
                const bs = b * b * (3 - 2 * b);
                return { x, y: fr.y, z: fr.z * (1 - bs) + rOut * bs, q: qSlerp(qr, qEndT, bs) };
              }
              return { x, y: fr.y, z: fr.z, q: qr };
            });
          });
          events.sort((a, b) => a.f - b.f);
          events.forEach(e => { e.x += shiftX; });
          const res = { tracks: out, frames: FRAMES, events };
          if (ok) return res;
          bestScore = score; bestFallback = res;
        }
      }
      return bestFallback;
    }

    return { proj, shadow, draw, sim };
  })();

  let raf = 0, cv = null, hud = null, doneFn = null;
  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    if (cv) { cv.remove(); cv = null; }
    if (hud) { hud.remove(); hud = null; }
    if (doneFn) { const fn = doneFn; doneFn = null; fn(); }
  }

  async function roll(vals, opts = {}) {
    stop();
    const guard = opts.guard || (() => true);
    const colors = opts.colors || vals.map(() => 4), badge = opts.badge || null, dim = opts.dim || null;
    const tet = opts.shape === 'd4', sim = tet ? TET.sim(vals) : simRoll(vals, {});
    cv = document.createElement('div'); cv.id = 'dice3d'; appEl.appendChild(cv);
    const spr = vals.map(() => { const e = document.createElement('canvas'); e.className = 'd3s'; cv.appendChild(e); return e; });
    hud = document.createElement('div'); hud.id = 'diceHud'; appEl.appendChild(hud);
    const quick = FX_OFF || !!opts.quick;
    const rollMs = quick ? 60 : (opts.rollMs || 1080), holdMs = opts.holdMs != null ? opts.holdMs : 780, outMs = opts.outMs != null ? opts.outMs : quick ? 60 : 190;
    const totalMs = rollMs + holdMs + outMs;
    const fired = new Uint8Array(sim.events.length);
    let hudBuilt = false;

    const buildHud = (states, P, W, H) => {
      if (!hud || !badge) return;
      let sx = 0, maxY = -1e9;
      for (let k = 0; k < states.length; k++) {
        const [px, py, , ps] = P.proj(states[k].x, states[k].y, states[k].z);
        sx += px; if (py + ps * (tet ? 1.1 : 1.25) > maxY) maxY = py + ps * (tet ? 1.1 : 1.25);
      }
      const el = document.createElement('div');
      el.id = 'diceBadge';
      el.innerHTML = `<span class="db-av" style="--s:${badge.color || '#33402c'}">${badge.face || ''}</span>` +
        `<span class="db-who">${esc(badge.name || '')}</span><span class="db-num">${esc(badge.num || '')}</span>`;
      hud.appendChild(el);
      const ew = el.offsetWidth || 160, eh = el.offsetHeight || 58, fit = Math.min(1, (W - 16) / ew);
      const bx = clp(sx / states.length, ew * fit * 0.5 + 8, W - ew * fit * 0.5 - 8);
      const by = clp(maxY + 12, 10, H - eh * fit - 10);
      el.style.left = `${bx.toFixed(1)}px`; el.style.top = `${by.toFixed(1)}px`;
      if (fit < 1) el.style.setProperty('--fit', fit.toFixed(3));
    };

    let half = null, halfKey = '';
    const renderFrame = (f0, f1, ft, dieSc, op, showHudNow, settled) => {
      if (!cv || !cv.isConnected) return;
      const W = appEl.clientWidth || 640, H = appEl.clientHeight || 360;
      const P = tet ? TET.proj(W, H) : W < H ? makeProj(W, H, Math.min((W * 0.94) / (5.4 * 2), (H * 0.5) / (3.25 * 2)) * 0.5, 0.44) : makeProj(W, H);
      const key = W + 'x' + H;
      if (key !== halfKey) { halfKey = key; half = sim.tracks.map(tr => { let m = 0; tr.forEach(s => { const ps = P.proj(s.x, s.y, s.z)[3]; if (ps > m) m = ps; }); return Math.ceil(m * (tet ? 4.8 : 2.4)) + 6; }); }
      cv.style.opacity = op;
      if (hud) hud.style.opacity = op;
      const dpr = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
      const states = sim.tracks.map(tr => {
        const a = tr[f0], b = tr[f1];
        return { x: a.x + (b.x - a.x) * ft, y: a.y + (b.y - a.y) * ft, z: a.z + (b.z - a.z) * ft, q: ft > 0 ? qSlerp(a.q, b.q, ft) : a.q };
      });
      const order = states.map((st, idx) => ({ idx, dep: tet ? P.proj(st.x, st.y, st.z)[2] : Math.hypot(CAM[0] - st.x, CAM[1] - st.y, CAM[2] - st.z) })).sort((p, q) => q.dep - p.dep);
      order.forEach(({ idx }, z) => {
        const st = states[idx], e = spr[idx], h = half[idx], S = h * 2, [px, py] = P.proj(st.x, st.y, st.z);
        if (e.width !== Math.round(S * dpr)) { e.width = e.height = Math.round(S * dpr); e.style.width = e.style.height = S + 'px'; }
        const ox = px - h, oy = py - h;
        e.style.transform = `translate(${ox.toFixed(1)}px,${oy.toFixed(1)}px)`; e.style.zIndex = z;
        e.style.opacity = settled && dim && dim[idx] ? '.45' : '';
        const c = e.getContext('2d');
        c.setTransform(dpr, 0, 0, dpr, -ox * dpr, -oy * dpr);
        c.clearRect(ox, oy, S, S);
        if (tet) { TET.shadow(c, P, st, dieSc); TET.draw(c, P, st, dieSc); }
        else { drawDieShadow(c, P, st, dieSc); drawDie3D(c, P, st, dieSc, colors[idx]); }
      });
      if (showHudNow) buildHud(states, P, W, H);
    };

    if (quick) sfx('diceEnd');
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
          const fPos = quick ? sim.frames - 1 : clp((el / rollMs) * (sim.frames - 1), 0, sim.frames - 1);
          const f0 = Math.floor(fPos), f1 = Math.min(sim.frames - 1, f0 + 1), ft = fPos - f0;
          if (!quick) for (let k = 0; k < sim.events.length; k++) if (!fired[k] && fPos >= sim.events[k].f) { fired[k] = 1; sfx('diceBounce', sim.events[k]); }
          const outT = el > rollMs + holdMs ? clp((el - rollMs - holdMs) / outMs, 0, 1) : 0, outEase = outT * outT;
          const needHud = !hudBuilt && el >= rollMs * 0.94;
          if (needHud) hudBuilt = true;
          renderFrame(f0, f1, ft, 1 - 0.58 * outEase, outT > 0 ? (1 - outEase).toFixed(3) : '1', needHud, el >= rollMs);
          if (el < totalMs) raf = requestAnimationFrame(step); else stop();
        } catch (err) { console.error(err); stop(); }
      };
      raf = requestAnimationFrame(step);
    });
    if (gaps.length >= 6) { gaps.sort((a, b) => a - b); last.fps = 1000 / gaps[Math.floor(gaps.length / 2)]; last.n = vals.length; } else last.fps = 0;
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
  function stillTet(v) {
    v = v >= 1 && v <= 4 ? v : 1; const key = 't' + v; let u = STILL.get(key); if (u) return u;
    const tr = TET.sim([v]).tracks[0], e = tr[tr.length - 1], st = { x: 0, y: 0, z: e.z, q: e.q };
    const P = TET.proj(600, 600), [px, py, , ps] = P.proj(0, 0, st.z), h = Math.ceil(ps * 1.32), dpr = 2;
    const cvs = document.createElement('canvas'); cvs.width = cvs.height = Math.round(h * 2 * dpr);
    const c = cvs.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, -(px - h) * dpr, -(py - h * 0.86) * dpr);
    TET.shadow(c, P, st, 1); TET.draw(c, P, st, 1);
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

  return { roll, drawThumb, rollMini, stop, last, still, stillTet, test };
})();
ICON.dice = DICE3D.still(5, 4, true);
const D3 = 'pgr-d3', use3D = () => !TURBO && store.get(D3) !== '0';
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
    if (UI.inGame) return;
    const ok = document.hidden || store.get(D3) ? null : await DICE3D.test(appEl);
    if (ok == null || UI.inGame) continue;
    if (ok) store.set(D3, '1'); else if (++slow >= 2) store.set(D3, '0');
  }
}
const ME_TAG='<i class="me" aria-label="나">나</i>';
function faceMe(p){ return p&&p.human?`<span class="fme">${p.face}${ME_TAG}</span>`:(p?p.face:''); }
function die3HTML(v, ci, cls) { return `<div class="die d3 ${cls || ''}" data-v="${v}" data-c="${ci == null || ci > 3 ? 4 : ci}"></div>`; }
function d3paint(root) { root.querySelectorAll('.die.d3').forEach(el => { if (!el.firstElementChild) DICE3D.drawThumb(el, +el.dataset.v, +el.dataset.c); }); }

// ---- 처음 화면 ----
UI.mode=store.get('pgr-mode')==='wolf'?'wolf':'race';
{ const el=document.createElement('div'); el.id='ttl'; el.setAttribute('aria-hidden','true'); $('app').insertBefore(el,stage.nextSibling);
  const G=[['grove',30,2,54],['tree',70,1,50],['pine',95,2,52],
    ['oak',8,10,104],['playJungle',23,17,62],['playSwing',80,12,86],['appleTree',93,20,112],
    ['playSlide',11,46,96],['playSeesaw',88,50,66],['sandbox',5,76,52],['ball',18,68,22],['tulipRed',95,72,30],['flowerBed',83,84,34],['cosmos',3,97,32],['tulipYellow',58,99,30],['mushroom',22,99,26]];
  const S=[['cloudA',9,13,84],['cloudB',88,19,72],['cloudE',72,21,46]], P=(k,x,y,w)=>PART[k]?`<img src="${PART[k].src}" style="left:${x}%;top:${y}%;width:calc(${w}px*var(--k,1));--d:${(x%7)*-1.3}s" alt="">`:'';
  el.innerHTML=`<div class="sk">${S.map(a=>P(...a)).join('')}</div><div class="gd">${G.map(([k,x,y,h,f])=>HN_IMG[k]?`<img src="${HN_IMG[k]}" style="left:${x}%;top:${y}%;height:calc(${h}px*var(--k,1))${f?';--f:-1':''}" alt="">`:'').join('')}</div>`; }
function showTitle(){ UI.inGame=false; applyOrientation();
  stopGame(); BGM.stop(); closeOv2(); guardOff();
  const M=['race','wolf'];
  ov.innerHTML=`<div class="panel titlep tmain" role="dialog" aria-label="햇님 마을 사다리 게임"><h1 aria-label="햇님 마을 사다리 게임"><span class="lgw">${TITLE_LOGO}</span></h1>
    <div class="tplay">${M.map(k=>`<button type="button" class="b go mdc" data-k="${k}">${MODE_LOGO[k]}</button>`).join('')}</div>${CREDIT}</div>`;
  ov.hidden=false;
  const at=performance.now();
  ov.querySelectorAll('.mdc').forEach(b=>b.onclick=()=>{ if(performance.now()-at<400) return; UI.mode=b.dataset.k; store.set('pgr-mode',UI.mode); showPick(); });
}
function showPick(){ UI.inGame=false; applyOrientation();
  stopGame(); BGM.stop(); guardOn();
  const keys=Object.keys(ANIMALS);
  ov.innerHTML=`<div class="panel titlep pickp" role="dialog" aria-label="친구 고르기"><div class="step">누구로 놀까요?</div>
    <div class="pick">${keys.map(k=>`<button type="button" class="pc${k===UI.pick?' on':''}" data-k="${k}"><span>${BD(k)||ANIMALS[k].face}</span>${ANIMALS[k].name}</button>`).join('')}</div>
    <p class="pdesc" id="pdesc"></p>
    <div class="pfix"><button type="button" class="b go" id="go">${ANIMALS[UI.pick].face} ${josa(ANIMALS[UI.pick].name,'으로/로')} 시작</button></div></div>`;
  ov.hidden=false;
  const pdesc=()=>{ const arr=PICK[UI.pick], last=UI.pickSaid&&UI.pickSaid[UI.pick];
    const ok=arr.length>1?arr.filter(l=>l!==last):arr, l=ok[Math.floor(Math.random()*ok.length)]; (UI.pickSaid=UI.pickSaid||{})[UI.pick]=l;
    const el=$('pdesc'); el.textContent=l;    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); pdPlace(); };
  const pdPlace=()=>{ const el=$('pdesc'), b=ov.querySelector('.pc.on'); if(!el||!b) return; el.style.marginLeft='0px'; el.style.width='';
    const pn=el.parentNode, cs=getComputedStyle(pn), left=e=>{ let x=0; while(e&&!e.classList.contains('titlep')){ x+=e.offsetLeft; e=e.offsetParent; } return x; },
      avail=Math.floor(pn.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)), w=Math.min(el.offsetWidth+1,avail), cx=left(b)+b.offsetWidth/2-left(el);
    const L=Math.max(0,Math.min(avail-w,cx-w/2)); el.style.width=w+'px'; el.style.marginLeft=L+'px'; el.style.setProperty('--tx',Math.max(14,Math.min(w-14,cx-L))+'px'); };
  pdesc(); addEventListener('resize',()=>{ if($('pdesc')) pdPlace(); });
  ov.querySelectorAll('.pc').forEach(b=>b.addEventListener('click',()=>{ UI.pick=b.dataset.k; ov.querySelectorAll('.pc').forEach(x=>x.classList.toggle('on',x===b)); pdesc(); $('go').innerHTML=`${ANIMALS[UI.pick].face} ${josa(ANIMALS[UI.pick].name,'으로/로')} 시작`; }));
  const at=performance.now();
  $('go').addEventListener('click',()=>{ if(performance.now()-at<300) return; store.set('pgr-char',UI.pick); goPlay(); });
}
UI.pick=ANIMALS[store.get('pgr-char')]?store.get('pgr-char'):'dog';
function goFullscreen(force){
  const d=document.documentElement;
  if(!force&&store.get('pgr-fs')==='off') return;
  try{ if(d.requestFullscreen&&!document.fullscreenElement) d.requestFullscreen().then(lockOrient).catch(()=>{}); else lockOrient(); }catch(e){}
}
function lockOrient(){ try{ const o=screen.orientation; if(o&&o.lock&&document.fullscreenElement) o.lock('landscape').catch(()=>{}); }catch(e){} }
// ---- 놀이터 ----
const TYPES={tall:{nBox:10,shape:'forest',minL:1,maxL:20,clean:true,cand:4},
  play:{nBox:10,shape:'forest',theme:'play',minL:1,maxL:20,clean:true,cand:4}};   
const PLACES={tall:{name:'나무 마을'},play:{name:'놀이터'}};
function pickType(){
  if(UI.forceType) return UI.forceType;
  const ks=['tall','play'];
  return ks[Math.floor(Math.random()*ks.length)];
}
function goPlay(){ UI.inGame=false; applyOrientation(); stopGame(); BGM.stop(); const t=pickType(); UI.type=t; goFullscreen(); startGame(t); }
// ---- 게임 방법 ----
let HART=null;
const HSEED={play:50,tall:53}, HCACHE={};
const himg=src=>new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=src; });
function helpBoard(ty){
  if(HCACHE[ty]) return HCACHE[ty];
  return HCACHE[ty]=(async()=>{
    let m=null; for(let k=0;k<20&&!m;k++) m=generate(HSEED[ty]+k,TYPES[ty]);
    m.type=ty;
    const keep={}; for(const k of ['map','L','vb','entranceX','signX','knots','skyReq']) keep[k]=UI[k];
    let H; try{ HART={}; UI.map=m; drawBoard0(); H=HART; H.L=UI.L; H.vb=UI.vb; H.dy=n=>gNumDy(n); H.nd=Array.from({length:101},(_,n)=>n?gNumDy(n):0); } finally{ HART=null; Object.assign(UI,keep); }
    const W=H.vb.W, Hh=H.vb.H, k=Math.min(2,4096/Math.max(W,Hh),Math.sqrt(9e6/(W*Hh))), cw=Math.round(W*k), ch=Math.round(Hh*k);
    const box=document.createElement('div'); box.innerHTML=`<svg>${H.svg.replace(/<text[\s\S]*?<\/text>/g,'')}</svg>`;
    box.querySelectorAll('.do').forEach(e=>e.remove());
    const root=document.createElementNS(NS,'svg'); root.setAttributeNS('http://www.w3.org/2000/xmlns/','xmlns:xlink','http://www.w3.org/1999/xlink');
    root.setAttribute('viewBox',`0 0 ${W} ${Hh}`); root.setAttribute('width',cw); root.setAttribute('height',ch); while(box.firstChild.firstChild) root.appendChild(box.firstChild.firstChild);
    const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(root)],{type:'image/svg+xml;charset=utf-8'}));
    try{ const img=await himg(url), cv=document.createElement('canvas'); cv.width=cw; cv.height=ch; cv.getContext('2d').drawImage(img,0,0,cw,ch);
      return {cv,k,m,W,H:Hh,top:H.L.top,num:n=>{ const t=H.L.top(n); return {x:t.x,y:t.y+H.nd[n]}; }}; }
    finally{ URL.revokeObjectURL(url); }
  })();
}
function hpFac(B,ok){ const L=B.m.list, T=B.top; let best=null;
  for(const f of L){ if(!ok(f)) continue; const a=T(f.s), b=T(f.e), x0=Math.min(a.x,b.x)-60, x1=Math.max(a.x,b.x)+60, y0=Math.min(a.y,b.y)-70, y1=Math.max(a.y,b.y)+30;
    let c=Math.abs(a.y-b.y)/40+(x0<0||x1>B.W?50:0);
    for(const g of L){ if(g===f) continue; const p=T(g.s), q=T(g.e); for(let i=0;i<=8;i++){ const x=p.x+(q.x-p.x)*i/8, y=p.y+(q.y-p.y)*i/8; if(x>x0&&x<x1&&y>y0&&y<y1) c+=1; } }
    if(!best||c<best.c) best={f,c}; }
  return best&&best.f; }
function hpRow(B,n){
  const D=B.m.dpos, used=new Set([...B.m.boxes]); for(const f of B.m.list){ used.add(f.s); used.add(f.e); }
  let best=null; for(let s=2;s+n<=97;s++){ let c=0; for(let i=0;i<n;i++){ if(Math.abs(D[s+i].y-D[s].y)>0.01||(i&&Math.abs(Math.abs(D[s+i].x-D[s+i-1].x)-1)>0.45)) { c=1e9; break; } if(used.has(s+i)) c+=B.m.boxes.has(s+i)?5:1; }
    if(D[s].y<0.01) c+=0.5;
    if(c<1e8){ const P=[0,n-1].map(i=>B.top(s+i)), x0=Math.min(P[0].x,P[1].x)-50, x1=Math.max(P[0].x,P[1].x)+50, y=P[0].y; for(const f of B.m.list){ const p=B.top(f.s), q=B.top(f.e); for(let i=0;i<=12;i++){ const X=p.x+(q.x-p.x)*i/12, Y=p.y+(q.y-p.y)*i/12; if(X>x0&&X<x1&&Y>y-90&&Y<y+30) c+=0.4; } } } if(c<1e8&&(!best||c<best.c)) best={s,c}; }
  return best?best.s:2; }
const HP_RED='#e0483a';
function hpRing(x,p,rx,ry){ x.save(); x.lineCap='butt'; for(const [c,w] of [['#fff',5.5],[HP_RED,3]]){ x.strokeStyle=c; x.lineWidth=w; x.setLineDash([6.4,4.2]); x.beginPath(); x.ellipse(p.x,p.y,rx||20,ry||13,0,0,7); x.stroke(); } x.restore(); }
function hpArrow(x,a,b,off){ const L=Math.hypot(b.x-a.x,b.y-a.y), u={x:(b.x-a.x)/L,y:(b.y-a.y)/L}, n={x:-u.y*(off||0),y:u.x*(off||0)}, P={x:a.x+u.x*20+n.x,y:a.y+u.y*20+n.y}, Q={x:b.x-u.x*18+n.x,y:b.y-u.y*18+n.y}, q={x:Q.x-u.x*11,y:Q.y-u.y*11};
  x.save(); x.lineCap='round'; x.lineJoin='round'; const head=e=>{ x.beginPath(); x.moveTo(Q.x+u.x*e,Q.y+u.y*e); x.lineTo(q.x-u.y*(8+e),q.y+u.x*(8+e)); x.lineTo(q.x+u.y*(8+e),q.y-u.x*(8+e)); x.closePath(); x.fill(); };
  for(const [c,w,e] of [['#fff',8,2.5],[HP_RED,4.2,0]]){ x.strokeStyle=x.fillStyle=c; x.lineWidth=w; x.beginPath(); x.moveTo(P.x,P.y); x.lineTo(q.x,q.y); x.stroke(); head(e); } x.restore(); }
async function hpTok(x,B,a,n,i,st){
  const b=BODY[a], im=await himg(b.src), t=B.top(n), H=46, W=Math.round(H*b.w/b.h); x.save(); x.translate(t.x,t.y-17-(TOK_K-1)*10); x.scale(TOK_K,TOK_K);
  x.fillStyle=a==='wolf'&&st&&st.wolf?'#6b7280':SEAT[i]; x.strokeStyle='#33402c'; x.lineWidth=2; x.beginPath(); x.ellipse(0,9,16,5.5,0,0,7); x.fill(); x.stroke();
  x.drawImage(im,-W/2,10-H,W,H);
  if(st&&st.ice){ const I=await himg(ICON.ice); x.globalAlpha=.6; x.drawImage(I,-33,-48,66,66); x.globalAlpha=1; }
  if(st&&st.bush){ const I=await himg(IPNG.bush); x.strokeStyle='#5aa34a'; x.lineWidth=3; x.setLineDash([4,4]); x.beginPath(); x.arc(0,-14,23,0,7); x.stroke(); x.setLineDash([]); x.drawImage(I,4,-44,26,26); }
  x.restore(); }
async function hpDraw(cv,B,r,asp,fn){
  let w=r.x1-r.x0, h=r.y1-r.y0, cx=(r.x0+r.x1)/2, cy=(r.y0+r.y1)/2; if(asp){ if(w/h<asp) w=h*asp; else h=w/asp; }
  if(w>B.W){ w=B.W; } cx=Math.max(w/2,Math.min(B.W-w/2,cx)); cy=Math.max(h/2,Math.min(B.H-h/2,cy));
  const x0=cx-w/2, y0=cy-h/2, k=Math.min(B.k,1100/w); cv.width=Math.round(w*k); cv.height=Math.round(h*k);
  const x=cv.getContext('2d'); x.drawImage(B.cv,x0*B.k,y0*B.k,w*B.k,h*B.k,0,0,cv.width,cv.height); x.setTransform(k,0,0,k,-x0*k,-y0*k);
  x.textAlign='center'; x.textBaseline='middle'; x.fillStyle='#33402c';
  for(let n=1;n<=100;n++){ const p=B.num(n); if(p.x<x0-20||p.x>x0+w+20||p.y<y0-20||p.y>y0+h+20) continue; x.font=`${n===100?12:13}px Jua`; x.fillText(String(n),p.x,p.y+0.5); }
  { const p=B.top(100), y=p.y-C*0.62-4; x.font='15px Jua'; x.lineJoin='round'; x.strokeStyle='#fffcf1'; x.lineWidth=4; x.strokeText('도착',p.x,y); x.fillText('도착',p.x,y); }
  if(fn) await fn(x); cv.classList.add('ok'); }
const hpBox=(B,ns,l,t,r,b)=>{ const P=ns.map(n=>B.top(n)); return {x0:Math.min(...P.map(p=>p.x))-l,x1:Math.max(...P.map(p=>p.x))+r,y0:Math.min(...P.map(p=>p.y))-t,y1:Math.max(...P.map(p=>p.y))+b}; };
const HPIC={
  race:['play',async(cv,B)=>hpDraw(cv,B,hpBox(B,[100,97,94,92],50,92,50,34),3.7,async x=>{ for(const [a,n,i] of [['cat',92,3],['pig',94,2],['dog',97,1],['rabbit',100,0]]) await hpTok(x,B,a,n,i); hpRing(x,{x:B.top(100).x,y:B.top(100).y-17},26,40); })],
  wtop:['play',async(cv,B)=>hpDraw(cv,B,hpBox(B,[100,97,94],46,92,46,34),2.1,async x=>{ await hpTok(x,B,'sheep',94,2,{ice:1}); await hpTok(x,B,'wolf',96,3,{wolf:1}); await hpTok(x,B,'dog',98,1); await hpTok(x,B,'rabbit',100,0); hpRing(x,{x:B.top(100).x,y:B.top(100).y-17},26,40); })],
  wice:['play',async(cv,B)=>{ const s=hpRow(B,5); await hpDraw(cv,B,hpBox(B,[s,s+4],40,86,40,30),2.1,async x=>{ await hpTok(x,B,'rabbit',s,0,{ice:1}); await hpTok(x,B,'dog',s+2,1,{ice:1}); await hpTok(x,B,'sheep',s+4,2,{ice:1}); await hpTok(x,B,'wolf',s+1,3,{wolf:1}); }); }],
  ladder:['tall',(cv,B)=>hpClimb(cv,B,['사다리'],1)], net:['play',(cv,B)=>hpClimb(cv,B,['그물'])], rock:['play',(cv,B)=>hpClimb(cv,B,['암벽'])], stair:['play',(cv,B)=>hpClimb(cv,B,['계단'])],
  slide:['tall',async(cv,B)=>{ const f=hpFac(B,f=>f.t==='S'); await hpDraw(cv,B,hpBox(B,[f.s,f.e],52,66,52,30),0,x=>{ hpArrow(x,B.num(f.s),B.num(f.e)); hpRing(x,B.num(f.s)); }); }],
  cushion:['play',async(cv,B)=>{ const f=hpFac(B,f=>f.t==='C'); await hpDraw(cv,B,hpBox(B,[f.s,f.e],52,62,52,30),0,x=>{ const a=B.num(f.s), b=B.num(f.e); hpArrow(x,a,b,-9); hpArrow(x,b,a,-9); hpRing(x,a); hpRing(x,b); }); }],
  box:['tall',async(cv,B)=>{ const n=[...B.m.boxes].filter(n=>n>1&&n<99).sort((a,b)=>hpNear(B,a)-hpNear(B,b))[0]; await hpDraw(cv,B,hpBox(B,[n],62,62,62,28),0); }],
  wolf:['play',(cv,B)=>hpOne(cv,B,'wolf',3,{wolf:1})], ice:['play',(cv,B)=>hpOne(cv,B,'dog',1,{ice:1})], bush:['play',(cv,B)=>hpOne(cv,B,'sheep',2,{bush:1})]
};
function hpNear(B,n){ const p=B.top(n); let c=0; for(const f of B.m.list) for(const e of [f.s,f.e]){ const q=B.top(e); if(Math.hypot(q.x-p.x,q.y-p.y)<110) c++; } return c; }
async function hpClimb(cv,B,kinds,arrow){ const f=hpFac(B,f=>f.t==='L'&&kinds.includes(f.kind))||hpFac(B,f=>f.t==='L'); await hpDraw(cv,B,hpBox(B,[f.s,f.e],46,66,46,30),0,x=>{ if(arrow){ hpArrow(x,B.num(f.s),B.num(f.e)); hpRing(x,B.num(f.s)); } }); }
async function hpOne(cv,B,a,i,st){ const n=hpRow(B,5)+2; await hpDraw(cv,B,hpBox(B,[n],52,84,52,28),0,x=>hpTok(x,B,a,n,i,st)); }
async function hpPaint(root){
  try{ await document.fonts.load('13px Jua','0123456789도착'); }catch(e){}
  for(const cv of root.querySelectorAll('canvas[data-pic]')){ if(!cv.isConnected) return;
    const k=cv.dataset.pic, [ty,fn]=HPIC[k];
    try{ if(!HCACHE['p:'+k]){ const c2=document.createElement('canvas'); await fn(c2,await helpBoard(ty)); HCACHE['p:'+k]=c2; }
      const s=HCACHE['p:'+k]; cv.width=s.width; cv.height=s.height; cv.getContext('2d').drawImage(s,0,0); cv.classList.add('ok');
    }catch(e){ cv.closest('figure,.pic').classList.add('nopic'); } }
  delete HCACHE.play; delete HCACHE.tall; }
const iceChip=(n,cls)=>`<div class="chip ice${n>=2?' dp':''}${cls?' '+cls:''}">${FI('ice')}<span>얼음 (${n}/3)</span></div>`;
function showHelp(back,pg){
  if(pg==null) pg=UI.game&&!UI.game.over&&UI.inGame?1:0;
  const pic=(k,h)=>`<canvas data-pic="${k}"${h?` style="height:${h}px"`:''}></canvas>`, fig=(k,h,cap)=>`<figure>${pic(k,h)}${cap?`<figcaption>${cap}</figcaption>`:''}</figure>`;
  const item=(p,t,x)=>`<div class="it"><div class="pic">${p}</div><div class="tx"><b>${t}</b><div>${x}</div></div></div>`;
  const cards=()=>{ const all=CARDS.concat([ROTATE,WCARDS.find(c=>c.id==='hide')]), both=new Set(WCARDS.map(c=>c.id));
    return [['move','바로 움직이는 카드'],['next','다음 차례 카드'],['hold','들고 있는 카드'],['swap','자리 바꾸는 카드']].map(([f,name])=>`<div class="step hfam f-${f}"><i></i>${name}</div><ul class="rules hcards">`+
      all.filter(c=>(FAM[c.id]||'hold')===f).map(c=>`<li class="f-${f}"><span class="hci">${c.face}</span><span><b>${esc(c.name)}</b>${esc(c.desc)}${c.id==='hide'?' <i class="wt">술래잡기만</i>':both.has(c.id)?' <i class="wt">술래잡기에도</i>':''}</span></li>`).join('')+'</ul>').join(''); };
  const hand=[['주사위 굴리기','[주사위 굴리기] 단추나 가운데 주사위를 눌러 굴려요.'],['판 옮기기 · 크기','끌어서 둘러보고 ＋/－나 두 손가락으로 크게 · 작게 봐요.'],['친구 누르기','위쪽 순위나 판 위의 친구를 누르면 들고 있는 카드가 보여요.'],
    ['빠르기 · 말풍선 단추','오른쪽 빠르기 단추로 빠르기를 바꾸고, 왼쪽 아래 말풍선 단추로 친구들이 한 말과 있었던 일을 다시 봐요.'],['나가기 · 〉 단추','문 모양 단추를 누르면 첫 화면으로 가요. 〉는 위쪽 단추를 접어 판을 넓게 봐요.']];
  const P=[()=>`<div class="wb"><h3>빨리 오르기</h3><p>꼭대기 100번 칸에 먼저 닿으면 이겨요!</p>${fig('race')}</div>
      <div class="wb"><h3>술래잡기</h3><p>나와 친구 둘이 한 편이 되어 늑대를 피해 꼭대기까지 가요. 늑대를 고르면 내가 술래예요.</p>
      <div class="two">${fig('wtop',0,'한 명이라도 꼭대기에 닿으면 <b>우리 편</b>이 이겨요')}${fig('wice',0,'셋 다 얼면 <b>늑대</b>가 이겨요 '+iceChip(3,'in'))}</div></div>`,
    ()=>`<div class="step">사다리</div>${item(pic('ladder',150),'아래 칸에 서면 꼭대기까지 올라가요',`점선 칸에 서면 화살표 끝 칸까지 한 번에 올라가요. 그물 · 암벽 · 계단도 사다리예요.<div class="vars">${fig('net',84,'그물')}${fig('rock',84,'암벽')}${fig('stair',84,'계단')}</div>`)}
      <div class="step">미끄럼틀</div>${item(pic('slide',150),'입구에 서면 아래로 미끄러져요','점선 칸(미끄럼틀 위 끝)에 서면 화살표 끝 칸까지 내려가요.')}
      <div class="step">쿠션 언덕</div>${item(pic('cushion',130),'아래 끝은 올라가고, 위 끝은 내려와요','아래 끝에 서면 통통 올라가고, 위 끝에 서면 데굴데굴 내려와요.')}
      <div class="step">깜짝 상자</div>${item(pic('box',90),'서면 카드를 한 장 뽑아요','카드 테두리 색으로 종류를 알 수 있어요. ‘카드’ 쪽에서 봐요.')}
      <div class="step">술래잡기에서</div>${item(pic('wolf',90),'늑대','주사위 두 개로 앞뒤 마음대로 가요. 사다리 · 미끄럼틀은 안 타요.')}
      ${item(pic('ice',90),'얼음 · 땡','늑대가 지나가거나 늑대 칸에 서면 얼음! 언 친구 칸을 지나가면 땡, 둘이 같이 굴려 도망쳐요.')}
      ${item(pic('bush',90),'숨는 덤불','덤불에 숨으면 다음 내 차례까지 늑대에게 안 잡혀요.')}
      ${item(iceChip(0,'in')+iceChip(2,'in'),'얼음 칩','지금 언 친구 수예요. 셋 다 얼면 늑대가 이겨요.')}
      <div class="step">누르고 끌기</div><ul class="rules">${hand.map(([a,b])=>`<li><b>${a}</b>${b}</li>`).join('')}</ul>${LICENSE}`,
    ()=>`<p>깜짝 상자 칸에 서면 한 장 뽑아요. 카드 테두리 색으로 종류를 알 수 있어요.</p>${cards()}`];
  ov2.innerHTML=`<div class="panel menu helpfs" role="dialog" aria-label="게임 방법"><div class="htop"><h2>게임 방법</h2><div class="tabs">${['이렇게 하면 이겨요','판 보는 법','카드'].map((t,k)=>`<button type="button" class="b${k===pg?' on':''}" data-p="${k}" aria-pressed="${k===pg}">${t}</button>`).join('')}</div><button type="button" class="b yes" id="hBack">돌아가기</button></div><div class="pbody"><div class="hpg">${P[pg]()}</div></div></div>`;
  ov2.hidden=false; hpPaint(ov2.querySelector('.pbody'));
  ov2.querySelectorAll('.tabs [data-p]').forEach(b=>b.onclick=()=>showHelp(back,+b.dataset.p));
  $('hBack').onclick=()=>{ if(back){ closeOv2(); back(); } else closeMenu(); };
}
function showMenu(){
  const inGame=!!(UI.game&&!UI.game.over)&&UI.inGame, atTitle=!ov.hidden&&!!ov.querySelector('.titlep'); guardOn();
  const pill=(id,o,cur)=>`<div class="pill" id="${id}">${Object.keys(o).map(k=>`<button type="button" class="${cur===k?'on':''}" data-v="${k}" aria-pressed="${cur===k}">${[].concat(o[k])[0]}</button>`).join('')}</div>`;
  const vol=(id,o,cur,ic,nm)=>{ const ks=Object.keys(o); return `<div class="vol" id="${id}" style="--k:${ks.indexOf(cur)}"><span class="ic" aria-hidden="true">${ic}</span><div class="bar"><u></u>${ks.map(k=>`<button type="button" class="${cur===k?'on':''}" data-v="${k}" aria-label="${nm} ${o[k][0]}" aria-pressed="${cur===k}"></button>`).join('')}<b></b></div><em>${o[cur][0]}</em></div>`; };
  const row=(n,c)=>`<div class="rw"><span>${n}</span>${c}</div>`, grp=(t,...r)=>`<section class="grp"><h3>${t}</h3><div>${r.join('')}</div></section>`;
  ov2.innerHTML=`<div class="panel menu setp" role="dialog" aria-label="설정"><div class="stop"><h2>설정</h2>${inGame?'<span class="sp">게임은 잠깐 멈췄어요</span>':''}<i></i>${atTitle?'':`<button type="button" class="b" id="mHelp">${FI("help")} 게임 방법</button>`}<button type="button" class="b yes" id="mClose">닫기</button></div>`+
    grp('소리',row('음악',vol('segMusic',MUSIC,UI.music,FI('music'),'음악')),row('효과음',vol('segSound',SOUND,UI.sound,'🔔','효과음')))+
    grp('진행',row('빠르기',pill('segSpeed',SPEED_NAME,UI.spd)))+'<button type="button" class="b rst" id="mReset">게임 초기화</button></div>';
  ov2.hidden=false;
  const bind=(id,fn)=>{
    const el=$(id), bs=[...el.querySelectorAll('[data-v]')]; let cur=(bs.find(b=>b.classList.contains('on'))||bs[0]).dataset.v;
    const pick=v=>{ if(v===cur) return; cur=v; bs.forEach((b,k)=>{ const on=b.dataset.v===v; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); if(on) el.style.setProperty('--k',k); }); fn(v); muteLabel(); };
    bs.forEach(b=>b.addEventListener('click',()=>pick(b.dataset.v)));
    const bar=el.querySelector('.bar'); if(!bar) return; let on=false;
    const at=e=>{ const t=document.elementFromPoint(e.clientX,e.clientY), b=t&&t.closest('#'+id+' [data-v]'); if(b) pick(b.dataset.v); };
    bar.addEventListener('pointerdown',e=>{ on=true; try{ bar.setPointerCapture(e.pointerId); }catch(err){} at(e); });
    bar.addEventListener('pointermove',e=>{ if(on) at(e); });
    ['pointerup','pointercancel'].forEach(n=>bar.addEventListener(n,()=>{ on=false; }));
  };
  bind('segMusic',v=>{ UI.music=v; store.set('pgr-music',v); $('segMusic').querySelector('em').textContent=MUSIC[v][0]; BGM.setVol(MUSIC[v][1]); if(MUSIC[v][1]<=0||!UI.game||UI.game.over) BGM.stop(); else if(!BGM.current()) startMusic(); });
  bind('segSound',v=>{ UI.sound=v; store.set('pgr-sound',v); $('segSound').querySelector('em').textContent=SOUND[v][0]; SFX.setVol(SOUND[v][1]); SFX.unlock(); SFX.play('good'); });
  bind('segSpeed',v=>{ UI.spd=v; store.set('pgr-speed',v); spdLabel(); });
  $('mReset').onclick=askReset;
  if(!atTitle) $('mHelp').onclick=()=>showHelp(showMenu);
  $('mClose').onclick=closeMenu;
}
function closeOv2(){ ov2.hidden=true; ov2.innerHTML=''; }
function closeMenu(){ closeOv2(); if(!ov.hidden&&ov.querySelector('.tmain')) guardOff(); }
ov2.addEventListener('click',e=>{ if(e.target!==ov2||ov2.hidden) return; const b=['mClose','hBack','rNo'].map(id=>ov2.querySelector('#'+id)).find(Boolean); if(b&&!b.disabled) b.click(); });
// ---- 나가기 ----
let HUB=/[?&]from=hub\b/.test(location.search);
const hubOn=()=>{ HUB=true; document.documentElement.classList.add('hub'); };
if(HUB) hubOn();
else if(/^https?:$/.test(location.protocol)) fetch('index.html').then(r=>r.ok?r.text():'').then(t=>{ if(t.indexOf('햇님 마을 놀이터')>=0) hubOn(); }).catch(()=>{});
let guarded=!!(history.state&&history.state.pgr), skipPop=0;
function guardOn(){ if(guarded) return; try{ history.pushState({pgr:1},''); guarded=true; }catch(e){} }
function guardOff(){ if(!guarded) return; guarded=false; skipPop++; try{ history.back(); }catch(e){ skipPop--; } }
function goOut(){
  if(!ov2.hidden) return;
  if(!ov.hidden){ if(ov.querySelector('.tmain')){ if(HUB) location.replace('index.html'); } else showTitle(); return; }
  if(UI.game&&!UI.game.over) askOut();
}
function askReset(){
  ov2.innerHTML=`<div class="panel menu rmenu" role="dialog" aria-label="게임 초기화"><h2>게임을 초기화할까요?</h2><p class="d">설정이 지워지고, 처음 켰을 때처럼 튜토리얼부터 시작해요.${UI.inGame?'<br>하던 놀이는 여기서 끝나요.':''}</p>
    <div class="row2"><button type="button" class="b" id="rOk">초기화하기</button><button type="button" class="b yes" id="rNo">돌아가기</button></div></div>`;
  $('rNo').onclick=showMenu;
  $('rOk').onclick=()=>{ try{ Object.keys(localStorage).forEach(k=>{ if(/^(pgr-|hn_ladder_)/.test(k)) localStorage.removeItem(k); }); }catch(e){} location.reload(); };
}
function askOut(){
  ov2.innerHTML=`<div class="panel menu rmenu" role="dialog" aria-label="나가기"><h2>그만할까요?</h2><p class="d">나가면 하던 놀이는 여기서 끝나요.</p>
    <div class="row2"><button type="button" class="b" id="rOut">나가기</button><button type="button" class="b" id="rRe">처음부터 다시</button><button type="button" class="b yes" id="rNo">계속하기</button></div></div>`;
  ov2.hidden=false;
  $('rOut').onclick=()=>showTitle(); $('rNo').onclick=closeMenu; $('rRe').onclick=()=>{ ov2.querySelectorAll('button').forEach(b=>b.disabled=true); startGame(null,'again'); };
}
addEventListener('popstate',()=>{
  if(skipPop){ skipPop--; return; }
  guarded=false;
  if(!ov2.hidden){ const b=['mClose','hBack','rNo'].map(id=>ov2.querySelector('#'+id)).find(Boolean); if(b) b.click(); }
  else if(!ov.querySelector('.tmain')) goOut();
  if(!ov2.hidden||ov.hidden||!ov.querySelector('.tmain')) guardOn();
});
$('btnRe').addEventListener('click',e=>{ e.stopPropagation(); goOut(); });
muteLabel(); $('btnHelp').innerHTML=FI('help'); $('btnHelp').addEventListener('click',e=>{ e.stopPropagation(); guardOn(); showHelp(null); });
cardEl.addEventListener('click',e=>{ e.stopPropagation(); if(UI.cardTap) UI.cardTap(); });
document.addEventListener('keydown',e=>{ if((e.key===' '||e.key==='Enter')&&UI.cardTap&&ov.hidden&&ov2.hidden&&!e.target.closest('button')){ e.preventDefault(); UI.cardTap(); return; } if((e.key===' '||e.key==='Enter')&&UI.rollTap&&ov.hidden&&ov2.hidden&&!e.target.closest('button')){ e.preventDefault(); UI.rollTap(); } });
$('btnSpd').addEventListener('click',e=>{ e.stopPropagation();
  const order=['normal','fast','turbo'], k=order.indexOf(UI.spd);
  UI.spd=order[(k+1)%order.length]; store.set('pgr-speed',UI.spd); spdLabel();
  showPrompt(SPEED_NAME[UI.spd],900);
});
spdLabel();
$('menuIc').src=ICON.gear; $('viewIc').src=ICON.map;
// ---- 왼쪽 아래 ----
UI.log=[];
function logEv(t){ logPush({ev:t}); }
function logTurn(){ const at=[]; UI.log.forEach((x,k)=>{ if(x.turn) at.push(k); }); if(at.length>=5) UI.log.splice(0,at[at.length-4]); logPush({turn:1}); }
function logPush(x){ UI.log.push(x); if(UI.log.length>160) UI.log.splice(0,UI.log.length-160); if(typeof tlRender==='function') setTimeout(tlRender,0); }
function fitMine(){
  const m=$('mine'); m.classList.remove('slim');
  if(!m.hidden&&m.parentNode.clientHeight-m.offsetHeight<354) m.classList.add('slim');
}
$('btnMenu').addEventListener('click',e=>{ e.stopPropagation(); showMenu(); });
$('btnMute').addEventListener('click',e=>{ e.stopPropagation(); toggleMute(); });
$('btnFS').addEventListener('click',e=>{ e.stopPropagation(); try{ if(document.fullscreenElement){ store.set('pgr-fs','off'); document.exitFullscreen().catch(()=>{}); } else { store.set('pgr-fs','on'); goFullscreen(true); } }catch(err){} });
const FS_ICON='<svg class="ic2" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>', FS_OFF_ICON='<svg class="ic2" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function fsLabel(){ const b=$('btnFS'); if(!b) return; b.hidden=!document.documentElement.requestFullscreen; const on=!!document.fullscreenElement; b.innerHTML=on?FS_OFF_ICON:FS_ICON; b.setAttribute('aria-label',on?'전체 화면 끄기':'전체 화면'); }
document.addEventListener('fullscreenchange',fsLabel); fsLabel();
$('btnView').addEventListener('click',e=>{ e.stopPropagation(); UI.fit=!UI.fit; e.currentTarget.setAttribute('aria-pressed',String(UI.fit)); aimCamera(); });
const ZN=[0,1,2,3], ZEND=6.67;
{ const raw=store.get('pgr-zoom4'), sv=raw==null||raw===''?NaN:+raw, z5=store.get('pgr-zoom5'), phone=Math.min(innerWidth,innerHeight)<600;
  let z=Number.isInteger(sv)&&sv>=0&&sv<ZN.length?sv:NaN;
  if(isNaN(z)&&z5!=null&&z5!==''&&Number.isInteger(+z5)) z=[0,2,3,3,3][+z5]??NaN;
  if(isNaN(z)) z=phone?3:2;
  UI.zl=z; }
UI.fit=UI.zl===0;
function zoomKnob(){ const n=UI.zl+1, pop=$('zpop'); $('zNum').textContent=n; pop.querySelector('.zv').textContent=n; pop.querySelector('.zr').setAttribute('aria-valuenow',n);
  pop.querySelectorAll('[data-z]').forEach(b=>b.classList.toggle('on',+b.dataset.z===UI.zl));
  const b=pop.querySelector(`[data-z="${UI.zl}"]`), k=pop.querySelector('.zk'); if(b&&!pop.hidden) k.style.left=(b.offsetLeft-pop.querySelector('.zr').offsetLeft+b.offsetWidth/2)+'px'; }
function setZoomLevel(i){ i=Math.max(0,Math.min(ZN.length-1,i)); UI.zl=i; UI.fit=i===0; $('btnView').setAttribute('aria-pressed',String(UI.fit)); store.set('pgr-zoom4',String(i)); zoomKnob(); zState();
  if(UI.vb&&UI.tgt){ if(UI.fit){ UI.tgt.w=widthFor('fit'); UI.tgt.x=UI.vb.W/2; UI.tgt.y=UI.vb.H/2; } else UI.tgt.w=widthFor(UI.zoom); } }
function zoomPop(on){ const p=$('zpop'); p.hidden=!on; $('zNum').classList.toggle('on',!!on); document.body.classList.toggle('zpopen',!!on); if(on) zoomKnob(); }
function zState(){ const a=$('zIn'), b=$('zOut'); if(a) a.classList.toggle('off',UI.zl>=ZN.length-1); if(b) b.classList.toggle('off',UI.zl<=0); }
$('zIn').addEventListener('click',e=>{ e.stopPropagation(); setZoomLevel(UI.zl+1); });
$('zOut').addEventListener('click',e=>{ e.stopPropagation(); setZoomLevel(UI.zl-1); });
{ const pop=$('zpop'), row=pop.querySelector('.zn'), area=pop.querySelector('.zg'); let on=false;
  const at=e=>{ let best=0,bd=1e9; row.querySelectorAll('[data-z]').forEach((b,k)=>{ const r=b.getBoundingClientRect(), d=Math.hypot((r.left+r.right)/2-e.clientX,(r.top+r.bottom)/2-e.clientY); if(d<bd){bd=d;best=k;} }); return best; };
  const go=e=>{ const i=at(e); if(i!==UI.zl) setZoomLevel(i); else zoomKnob(); };
  $('zoom').addEventListener('pointerdown',e=>e.stopPropagation());
  $('zNum').addEventListener('click',e=>{ e.stopPropagation(); zoomPop(pop.hidden); });
  area.addEventListener('pointerdown',e=>{ on=true; try{area.setPointerCapture(e.pointerId);}catch(err){} go(e); });
  area.addEventListener('pointermove',e=>{ if(on) go(e); });
  area.addEventListener('pointerup',()=>{on=false;}); area.addEventListener('pointercancel',()=>{on=false;});
  pop.addEventListener('click',e=>e.stopPropagation());
  window.addEventListener('pointerdown',e=>{ if(!pop.hidden&&!e.target.closest('#zoom')){ zoomPop(false); UI.eatTap=e.pointerId; UI.eatClick=performance.now()+500; } },true);
  window.addEventListener('pointerdown',()=>{ UI.eatTap=null; });
  window.addEventListener('click',e=>{ if(UI.eatClick&&performance.now()<UI.eatClick){ UI.eatClick=0; e.stopPropagation(); e.preventDefault(); } },true); }
zoomKnob(); zState();

let pending=null;
function stopGame(){ UI.oRow=false; confettiOff(); DICE3D.stop(); if(UI.game){UI.game.dead=true;UI.game.over=true;} if(pending){const p=pending;pending=null;p(ABORT);} clearDock(); hideDice(); cardEl.hidden=true; UI.rollTap=null; UI.ordered=false; hideProfile(); $('askpop').hidden=true; closeOv2(); UI.tq=[]; clearTimeout(UI.tT); UI.tT=0; UI.tNext=0; }
function clearDock(){ dock.innerHTML=''; document.body.classList.remove('dock','dock2'); }

function startGame(type,kind){
  type=type||pickType(); UI.type=type; lockOrient();
  const mk=$('go'); if(mk) mk.innerHTML=`${josa(PLACES[type].name,'을/를')} 짓는 중… ${FI({tall:'pTall',play:'pPlay'}[type])}`;
  ov.querySelectorAll('button').forEach(b=>b.disabled=true);
  setTimeout(()=>{
    stopGame();
    const seed=Math.floor(Math.random()*1e9);
    let map=null; for(let k=0;k<5&&!map;k++) map=generate(seed+k,TYPES[type]);
    for(let k=5;k<25&&!map;k++) map=generate(seed+k,{...TYPES[type],clean:false});
    if(!map){ showTitle(); return; }
    map.type=type; UI.map=map;
    const others=kind==='again'&&UI.others&&UI.others.length===3&&!UI.others.includes(UI.pick)&&UI.others.every(k=>ANIMALS[k])?UI.others:Object.keys(ANIMALS).filter(k=>k!==UI.pick).sort(()=>Math.random()-0.5).slice(0,3);
    UI.others=others; UI.log=[]; $('mine').dataset.k='';
    for(const k in UI.bub) UI.bub[k].el.remove(); UI.bub={}; UI.said={};
    ov.hidden=true; ov.innerHTML='';
    const wolf=UI.mode==='wolf', wc=wolf?wolfCast([UI.pick,...others]):null;
    SEAT[3]=wolf?'#6b7280':'#f5b100';
    const g=wolf?new WolfRace(map,wc.kids,wc.humanIdx,hooks):new Race(map,[UI.pick,...others],0,hooks);
    const short=kind==='again';
    hooks.forceRotate=UI.forceRotate; hooks.forceCard=(location.hash.match(/card=(\w+)/)||[])[1]||null;
    UI.game=g; UI.inGame=true; guardOn(); applyOrientation(); UI.follow=null; UI.zoom='wide'; UI.skip=false; UI.turns=0; UI.ordered=false; if(typeof dayTick==='function') dayTick();
    UI.stats=g.P.map(()=>({frozen:0,rescue:0,catch:0}));
    drawBoard();
    UI.fit=UI.zl===0; $('btnView').setAttribute('aria-pressed',String(UI.fit)); zState();
    { const b=benchCenter(); UI.cam={x:UI.vb.W/2,y:UI.vb.H/2,w:widthFor('fit')}; UI.tgt={x:b.x,y:b.y-C*2,w:widthFor('wide')}; }
    hud.innerHTML='';
    startMusic();
    openRun(g,short).then(g2=>{ if(UI.game!==g2||g2.dead) return;
      UI.stats=g2.P.map(()=>({frozen:0,rescue:0,catch:0}));
      hud.innerHTML=''; renderHud(); renderMine(); g2.run();
    }).catch(e=>{ if(e!==ABORT) console.error(e); });
  },40);
}

function castleLayout(m){ return forestLayout(m); }
const YARD_H={bush:1.3,sunflower:1.7,bench:0.9,sandbox:0.9,ball:0.7,puddle:0.7,rock:0.8,blossom:0.6,picnic:0.6,tent:1.7,grass:0.6,tree:4.5};
const YARD_FR={bush:0.83,sunflower:0.93,bench:0.65,sandbox:0.68,ball:0.93,puddle:0.61,rock:0.7,blossom:0.86,picnic:0.9,tent:0.79,grass:0.93,tree:0.94};
function decorYard(m,rows,groundY,Wpx,Hpx,X,rnd){
  const GSP=(m.forest2||m.theme==='play')&&typeof groundSpans==='function'?groundSpans(m):[];
  const R0=rows[0], d=R0.dir, ent=X(m.pos[1].x)-d*C*1.45;
  const bc=Math.max(M+70,Math.min(Wpx-M-70,X(m.pos[1].x)-d*C*1.5)), keep=[[ent-C*2.6,ent+C*2.6],[bc-C*2.6,bc+C*2.6]];
  const free=x=>x>M+C*0.4&&x<Wpx-M-C*0.4&&!keep.some(([a,b])=>x>a&&x<b);
  const kinds=(m.forest2&&m.theme!=='play')?['bush','sunflower','puddle','rock','blossom','grass']:['bush','sunflower','bench','sandbox','ball','puddle','rock','blossom','picnic','tent','grass'];
  const pngs=new Set(['bush','bench','sandbox','ball','puddle','rock']);
  let s='', x=M+C*0.6+rnd()*C*0.8, k=Math.floor(rnd()*kinds.length);
  const F6=m.forest2&&m.theme!=='play'&&typeof P3!=='undefined'&&P3.c_tulipR;
  if(F6){ const FL=['c_tulipR','c_tulipY','c_cosmos','c_daisy','c_violet','c_berry','c_bed','c_mush','c_clover','c_grassA','c_grassB','c_stump','c_stones'], PR=['c_well','c_signpost','c_fence3','c_logpile','c7_mossS','c7_soilM','c7_mossRamp']; let np=0;
    while(x<Wpx-M-C*0.6){ if(!free(x)){ x+=C*0.5; continue; }
      const prop=np<2&&PR.length&&rnd()<0.14, key=prop?PR.splice(Math.floor(rnd()*PR.length),1)[0]:FL[Math.floor(rnd()*FL.length)];
      if(key==='c_fence3'){ const A=P3.c_fence, sc=1.15, w=A.w*sc, hh=A.h*sc, ov=w*0.2, tw=w*3-ov*2, y=Math.min(Hpx-hh-4,groundY+C*1.5-hh); if(!free(x+tw/2)||!free(x+tw)){ x+=C*0.5; continue; }
        for(let i=0;i<3;i++) s+=F2IMG(A,x+i*(w-ov),y,w,hh); np++; x+=tw+C*(0.7+rnd()*1.3); continue; }
      const I=P3[key], sc=(prop?1.2:1.5)*(0.9+rnd()*0.2), w=I.w*sc, hh=I.h*sc, y=groundY+C*(rnd()<0.5?1.55:1.15)-hh;
      if(y<groundY+C*0.35&&GSP.some(([a,b])=>x+w/2>a&&x-w/2<b)){ x+=C*0.5; continue; }
      if(prop) np++; s+=F2IMG(I,x-w/2,Math.min(Hpx-hh-4,y),w,hh); x+=w*0.9+C*(0.7+rnd()*1.3); } }
  while(!F6&&x<Wpx-M-C*0.6){
    if(free(x)){ const kind=kinds[k%kinds.length]; k+=1+Math.floor(rnd()*3);
      const big=kind==='tent'||kind==='bench'||kind==='sandbox'||kind==='puddle', S=((m.theme==='play'||m.forest2)?45*YARD_H[kind]/YARD_FR[kind]:C*(big?1.35:1.0))*(0.9+rnd()*0.2);
      const y=groundY+C*(rnd()<0.5?1.55:1.15)-S;
      if(y<groundY+C*0.35&&GSP.some(([a,b])=>x+S/2>a&&x-S/2<b)){ x+=C*0.5; continue; }
      s+=SIMG(pngs.has(kind)?IPNG[kind]:ICON[kind],x-S/2,Math.min(Hpx-S-4,y),S,S);
      x+=S*0.9+C*(0.9+rnd()*1.6);
    } else x+=C*0.5;
  }
  if(m.theme==='play'&&typeof P7!=='undefined'){
    const xs=[]; for(let x=M+C*1.5;x<Wpx-M-C*1.5;x+=C*0.5) if(free(x)&&free(x-C*0.6)&&free(x+C*0.6)&&!GSP.some(([a,b])=>x+C>a&&x-C<b)) xs.push(x);
    if(xs.length){ const x=xs[Math.floor(rnd()*xs.length)], c1='BYGO'[Math.floor(rnd()*4)], c2='BYGO'[Math.floor(rnd()*4)], A1=P7['cb'+c1+'2'], A2=P7['cb'+c2+'1'], w1=C*0.95, h1=w1*A1.h/A1.w, w2=C*0.8, h2=w2*A2.h/A2.w, yb=groundY+C*1.45;
      s+=F2IMG(A1,x-w1/2,yb-h1,w1,h1)+F2IMG(A2,x-w2/2+C*0.08,yb-h1-h2+4,w2,h2); } }
  const xl=X(R0.min)-C*1.25, xr=X(R0.max)+C*1.25;
  let back='';
  const TS=(m.theme==='play'||m.forest2)?45*YARD_H.tree/YARD_FR.tree:C*1.6;
  const endTree=x=>{ if(F6){ const I=rnd()<0.5?P3.c_apple:P3.c_sapling, hh=I===P3.c_apple?TS*0.9:TS*0.75, w=I.w*hh/I.h; return F2IMG(I,x-w/2,groundY-hh+3,w,hh); } return SIMG(ICON.tree,x-TS/2,groundY-TS*0.94,TS,TS); };
  if(xl>M+C*0.3) back+=endTree(xl);
  if(xr<Wpx-M-C*0.3) back+=endTree(xr);
  return {back,front:s};
}
function decorOutside(W,H,seed,gy){
  const r=mulberry32((seed||1)^0x51ed27), X0=-W*4, XW=W*9, top=-H*6;
  let s=`<defs><linearGradient id="skyG" gradientUnits="userSpaceOnUse" x1="0" y1="${(-H*1.2).toFixed(1)}" x2="0" y2="${gy}"><stop offset="0" stop-color="#5fb8ec"/><stop offset=".7" stop-color="#a7dbf6"/><stop offset="1" stop-color="#e6f7ff"/></linearGradient></defs>`;
  s+=`<rect x="${X0}" y="${top}" width="${XW}" height="${(gy-top).toFixed(1)}" fill="url(#skyG)"/>`;
  s+=`<rect x="${X0}" y="${gy}" width="${XW}" height="${H*5}" fill="#a9d68a"/><rect x="${X0}" y="${gy}" width="${XW}" height="5" fill="#86bf66"/>`;
  s+=`<rect x="${X0}" y="${Math.max(gy+34,H-4)}" width="${XW}" height="${H*5}" fill="#f1dca6"/><rect x="${X0}" y="${Math.max(gy+34,H-4)}" width="${XW}" height="4" fill="#e3c88a"/>`;
  const ks=['cloudA','cloudB','cloudC','cloudD','cloudE','cloudF'], span=W*3.6, yTop=-H*0.5, yBot=gy-C*3.2;
  for(let i=0;i<6;i++){ const k=ks[i], w=C*(1.3+r()*0.9), h=w*PART[k].h/PART[k].w, y=yTop+(yBot-yTop)*(i+r()*0.8)/6, dur=Math.round(span/(7+r()*6));
    s+=`<g class="drift" style="--d:${dur}s;--dl:${-(r()*dur).toFixed(1)}s;--span:${span.toFixed(0)}px"><g opacity=".93">${PIMG(k,-W*1.3-w,y,w,h)}</g></g>`; }
  const side=()=>r()<0.5?-C*(1.2+r()*3.5):W+C*(0.4+r()*3.2);
  const fly=['balloons','birds','kite']; for(let i=0;i<2;i++){ const k=fly[Math.floor(r()*fly.length)], w=C*(k==='kite'?0.9:1.2), h=w*PART[k].h/PART[k].w; s+=`<g class="bob${k==='birds'?' bird':''}" style="--bd:${(3.2+r()*1.6).toFixed(1)}s;--bl:${(-r()*3).toFixed(1)}s">${PIMG(k,side()-(i?0:w),gy*(0.15+r()*0.45),w,h)}</g>`; }
  const G=[['bush',1.1],['sunflower',0.8],['blossom',0.65],['bush',1.0],['grass',0.7],['rock',1.0]];
  G.forEach(([k,sz],i)=>{ const w=C*sz, left=i%2===0, d=C*(0.3+Math.floor(i/2)*1.5+r()*0.6), x=left?-d-w:W+d, y=gy+8+r()*20-w;
    s+=SIMG(HN_IMG[k],x,y,w,w); });
  return `<g class="deco" pointer-events="none">${s}</g>`;
}
function tokInner(p,i){
  const b=BODY[p.a], H=46, W=Math.round(H*b.w/b.h);
  return `<ellipse class="halo" cy="9" rx="22" ry="8"/><ellipse class="base" cy="9" rx="16" ry="5.5" fill="${SEAT[i]}"/><g class="bdy">${SIMG(b.src,-W/2,10-H,W,H)}</g>`;
}
function tokRest(i){ const S=66, cy=-15;
  return `<g class="ice"><image class="icb" href="${ICON.ice}" x="${-S/2}" y="${cy-S/2}" width="${S}" height="${S}" opacity=".6" preserveAspectRatio="none"/></g><g class="shd"><circle r="23" fill="none" stroke="#5aa34a" stroke-width="3" stroke-dasharray="4 4"/>${SIMG(IPNG.bush||ICON.bush,4,-30,26,26)}</g><g class="cnt" style="display:none"><circle r="12" cy="-31"/><text y="-30">0</text></g>`; }
function iceBreak(i){
  const t=UI.tok&&UI.tok[i], src=t&&t.el.querySelector('.ice image'); if(!src||TURBO||FX_OFF) return;
  const c=src.cloneNode(), g=document.createElementNS(NS,'g'); g.appendChild(c); t.el.appendChild(g);
  c.style.transformBox='fill-box'; c.style.transformOrigin='50% 70%';
  c.animate([{opacity:.6,transform:'scale(1) rotate(0deg)'},{opacity:.6,transform:'scale(1.04) rotate(-4deg)',offset:.25},{opacity:.6,transform:'scale(1.04) rotate(4deg)',offset:.45},{opacity:0,transform:'scale(1.35) rotate(0deg)'}],{duration:520,easing:'ease-out'}).onfinish=()=>g.remove();
}
function makeTokens(){
  const tg=UI.svg.querySelector('#toks');
  UI.tok=[];
  UI.game.P.forEach((p,i)=>{
    const g=document.createElementNS(NS,'g'); g.setAttribute('class','tok'); g.id='tok'+i;
    g.innerHTML=tokInner(p,i)+tokRest(i);
    tg.appendChild(g);
    const b=benchXY(i); UI.tok[i]={x:b.x,y:b.y,s:0.8,el:g,cnt:g.querySelector('.cnt'),cntT:g.querySelector('.cnt text')};
  });
  paintTokens();
}
// ---- 판 그리기 2 ----
const OUTS='#1f2a17';
let PLOG=null;
function PIMG(k,x,y,w,h,extra){ const p=PART[k], d=p.pad; if(PLOG) PLOG.push({k,x,y,w,h}); if(d){ const W=w,H=h; x-=W*d[0]; y-=H*d[1]; w=W*(1+d[0]+d[2]); h=H*(1+d[1]+d[3]); } return `<image href="${p.src}" xlink:href="${p.src}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="none"${extra||''}/>`; }
let SPKN=0;
let CLK='';
const CLIMB_NAME={st:'계단',rv:'덩굴 사다리',rs:'줄사다리',cw:'암벽',ww:'암벽',nf:'그물',jg:'정글짐',ld:'사다리'};
function stackParts(A,B,width,bot,mids,topk){ CLK=bot;
  const dx=B.x-A.x, dy=B.y-A.y, L=Math.hypot(dx,dy), ang=Math.atan2(dx,-dy)*180/Math.PI;
  const P0=PART[mids[0]], f=width/(P0.core||P0.w), w=P0.w*f, hB=PART[bot].h*f, hT=PART[topk].h*f;
  let k=1; if(hB+hT>L*0.9){ k=L*0.9/(hB+hT); }
  const hb=hB*k, ht=hT*k, ov=0.5;
  const ut=(PART[topk].ut||0)*ht, ub=(PART[bot].ub||0)*hb, span=L-hb-ht+ut+ub;
  let s='';
  if(span>1){
    let seq=[], tot=0, best=null;
    for(let n=1;n<60;n++){ const mk=mids[(n-1)%mids.length]; seq.push(mk); tot+=PART[mk].h*f;
      const e=Math.abs(tot-span)/span; if(!best||e<best.e) best={n,tot,e}; if(tot>span*1.5) break; }
    const yTop=-L+ht-ut, y0=-hb+ub; let y=y0, i=0, ms='';
    while(y>yTop+0.5&&i<80){ const mk=mids[i%mids.length], h=PART[mk].h*f; ms+=PIMG(mk,-w/2,y-h-ov,w,h+ov*2); y-=h; i++; }
    const cid='spk'+(SPKN++); s+=`<clipPath id="${cid}"><rect x="${(-w).toFixed(1)}" y="${(yTop-0.6).toFixed(1)}" width="${(w*2).toFixed(1)}" height="${(y0-yTop+ov+3).toFixed(1)}"/></clipPath><g clip-path="url(#${cid})">${ms}</g>`; }
  s+=PIMG(bot,-w/2,-hb,w,hb)+PIMG(topk,-w/2,-L,w,ht);
  const gq=`<g class="cl-${bot}" data-ab="${A.x.toFixed(0)} ${A.y.toFixed(0)} ${B.x.toFixed(0)} ${B.y.toFixed(0)}" transform="translate(${A.x.toFixed(1)} ${A.y.toFixed(1)}) rotate(${ang.toFixed(2)})">${s}</g>`, qid='skc'+(SPKN++);
  return `<clipPath id="${qid}"><rect x="${(Math.min(A.x,B.x)-100).toFixed(1)}" y="${(B.y-1).toFixed(1)}" width="${(Math.abs(B.x-A.x)+200).toFixed(1)}" height="${(A.y-B.y+4).toFixed(1)}"/></clipPath><g clip-path="url(#${qid})">${gq}</g>`;
}

const hitBusy=(busy,x0,y0,x1,y1)=>busy.some(b=>x1>b.x0&&x0<b.x1&&y1>b.y0&&y0<b.y1);
function facBusy(m,L){ return m.list.map(f=>{ const a=L.top(f.s), e=L.top(f.e), xs=[a.x,e.x], ys=[a.y,e.y];
    if(f.t==='S'){ const ga=m.dpos[f.s], gb=m.dpos[f.e], q=L.S(f.bend?ctrl(ga,gb,f.bend):{x:(ga.x+gb.x)/2,y:(ga.y+gb.y)/2}); xs.push(q.x); ys.push(q.y+L.DT); }
    return {x0:Math.min(...xs)-C*0.8,x1:Math.max(...xs)+C*0.8,y0:Math.min(...ys)-C*1.0,y1:Math.max(...ys)+C*0.6}; }); }
function skyArt(m,W,H,groundY,rnd,busy){ UI.skyReq={m,W,H,groundY,seed:m.seed^0x51a7c10d,busy}; return ''; }
function skyArt0(m,W,H,groundY,rnd,busy,av){ let s=''; const placed=[];
  const sw=C*3.2, sh=sw*PART.sunF.h/PART.sunF.w, [sx,sy]=sunSpot(av,W,sw,sh,busy);
  s+=PIMG('sunF',sx,sy,sw,sh); placed.push([sx+sw/2,sy+sw/2,sw*0.8]);
  const yMax=Math.max(C*3,Math.min(groundY-C*3,H*(H>W*1.4?0.75:0.5)));
  const free=(x,y,r)=>placed.every(([a,b,q])=>Math.hypot(a-x,b-y)>(q+r)*0.75);
  const spot=(w,h)=>{ for(let k=0;k<60;k++){ const x=C*0.6+rnd()*(W-C*1.2-w), y=C*0.3+rnd()*yMax; if(free(x+w/2,y+w*0.3,w*0.55)&&!hitBusy(busy,x-4,y-4,x+w+4,y+h+4)&&!hitAv(av,x-6,y-6,x+w+6,y+h+6)){ placed.push([x+w/2,y+w*0.3,w*0.55]); return [x,y]; } } return null; };
  const big=['cloudA','cloudB','cloudC'], calm=['cloudD','cloudE','cloudF','cloudG'];
  const n=3+Math.floor(rnd()*3)+(H>W*1.6?1:0), list=[big[Math.floor(rnd()*3)]];
  for(let i=1;i<n;i++) list.push(calm[Math.floor(rnd()*calm.length)]);
  for(const k of list){ const w=C*(k==='cloudG'?1.1:1.5+rnd()*0.8), h=w*PART[k].h/PART[k].w, p=spot(w,h); if(!p) continue;
    const flip=rnd()<0.5; s+=`<g opacity=".97" transform="translate(${(p[0]+w/2).toFixed(1)} 0) scale(${flip?-1:1} 1)">${PIMG(k,-w/2,p[1],w,h)}</g>`; }
  if(rnd()<0.6){ const k=['birds','balloons','kite','rainbow'][Math.floor(rnd()*4)], w=C*(k==='rainbow'?2.2:k==='kite'?0.9:1.3), h=w*PART[k].h/PART[k].w, p=spot(w,h);
    if(p) s+=k==='rainbow'?PIMG(k,p[0],p[1],w,h):`<g class="bob${k==='birds'?' bird':''}" style="--bd:${(3.2+rnd()*1.6).toFixed(1)}s;--bl:${(-rnd()*3).toFixed(1)}s">${PIMG(k,p[0],p[1],w,h)}</g>`; }
  return `<g class="sky" id="skyl">${s}</g>`; }
// ---- 나무 마을 블럭 판 ----
function forestLayout(m){
  const EX=m.theme==='play'?C*3.8:0, TOP=C*1.3, ox=M+C*1.6+(m.dir>0?EX:0), PL=C*0.26, DT=0;
  const groundY=TOP+(m.Ht+0.2)*C, Wpx=(m.W+3.2)*C+M*2+EX, Hpx=groundY+C*1.7;
  const S=g=>({x:ox+g.x*C,y:groundY-g.y*C}), top=n=>S(m.dpos[n]), X=c=>ox+c*C, yOf=y=>groundY-y*C;
  const b0=m.segs.find(g=>g.t==='blk'), R0={top:yOf(b0.y),dir:m.dir,min:b0.x0,max:b0.x1};
  return {S,DT,PL,groundY,Wpx,Hpx,X,XD:X,top,yOf,blks:[],under:()=>null,hw:C/2,rows:[R0],below:()=>null,aboveAny:()=>false,blocks:true,forest:true};
}
// ---- 나무 마을 2차 그리기 ----
function F2IMG(I,x,y,w,h,extra){ return `<image href="${I.src}" xlink:href="${I.src}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(w==null?I.w:w).toFixed(1)}" height="${(h==null?I.h:h).toFixed(1)}" preserveAspectRatio="none"${extra||''}/>`; }
function f2Fit(set,A,B,step){
  const flip=B.x<A.x, V={x:Math.abs(B.x-A.x),y:B.y-A.y}, Vl=Math.hypot(V.x,V.y), va=Math.atan2(V.y,V.x); let best=null;
  set.forEach((v,i)=>{ const ul=Math.hypot(v.u[0],v.u[1]), d={x:v.u[0]/ul,y:v.u[1]/ul}, W0={x:v.B0[0]-v.A[0],y:v.B0[1]-v.A[1]};
    const wd=W0.x*d.x+W0.y*d.y, disc=wd*wd-(W0.x*W0.x+W0.y*W0.y)+Vl*Vl; let t=disc>0?-wd+Math.sqrt(disc):0; if(t<0) t=0;
    let n=0; if(step){ n=Math.max(0,Math.round(t/ul)); t=n*ul; }
    const W={x:W0.x+t*d.x,y:W0.y+t*d.y}, s=Vl/Math.hypot(W.x,W.y), phi=va-Math.atan2(W.y,W.x), sc=Math.abs(phi)*3+Math.abs(Math.log(s))*2;
    if(!best||sc<best.sc) best={i,v,d,t,n,s,phi,sc,ul}; });
  return {...best,flip}; }
function f2Group(A,F,inner){ return `<g transform="translate(${A.x.toFixed(1)} ${A.y.toFixed(1)})${F.flip?' scale(-1 1)':''} rotate(${(F.phi*180/Math.PI).toFixed(2)}) scale(${F.s.toFixed(3)}) translate(${(-F.v.A[0]).toFixed(1)} ${(-F.v.A[1]).toFixed(1)})">${inner}</g>`; }
function f2Slide(A,B,col,spi){
  if(spi){
    const SP=FT2.spiral[spi.v%FT2.spiral.length], I=SP.img[col], dy=B.y-A.y, fl=B.x<A.x, s=dy/(SP.B[1]-SP.A[1]), k=(Math.abs(B.x-A.x)-s*(SP.B[0]-SP.A[0]))/dy;
    return `<g transform="translate(${A.x.toFixed(1)} ${A.y.toFixed(1)})${fl?' scale(-1 1)':''} matrix(1 0 ${k.toFixed(3)} 1 0 0) scale(${s.toFixed(3)}) translate(${(-SP.A[0]).toFixed(1)} ${(-SP.A[1]).toFixed(1)})">${F2IMG(I,0,0)}</g>`; }
  const F=f2Fit(FT2.slide,A,B,false), v=F.v, I=v.img; let s=F2IMG(I['S'+col],v.S[0],v.S[1]);
  const nb=Math.ceil(F.t/F.ul); for(let k=1;k<=nb;k++) s+=F2IMG(I['Bd'+col],v.Bd[0]+k*v.u[0],v.Bd[1]+k*v.u[1]);
  s+=F2IMG(I['E'+col],v.E[0]+F.t*F.d.x,v.E[1]+F.t*F.d.y);
  return f2Group(A,F,s); }
const F2_LFOOT=18; let F2_PLAY=false;
function f2Ladder(A,B){
  const F0=f2Fit(FT2.ladder,A,B,true), v=F0.v, I=v.img, Vl=Math.hypot(B.x-A.x,B.y-A.y), W0={x:v.B0[0]-v.A[0],y:v.B0[1]-v.A[1]};
  const Wn=k=>({x:W0.x+k*v.u[0],y:W0.y+k*v.u[1]}); let n=Math.max(0,F0.n-1); while(Math.hypot(Wn(n).x,Wn(n).y)<Vl&&n<80) n++;
  const W=Wn(n), Wl=Math.hypot(W.x,W.y), e={x:W.x/Wl,y:W.y/Wl}, nr={x:-e.y,y:e.x}, va=Math.atan2(B.y-A.y,Math.abs(B.x-A.x));
  const F={...F0,n,s:1,phi:va-Math.atan2(W.y,W.x)}; let s='';
  for(let k=1;k<=n;k++) s+=F2IMG(I.Bd,v.Bd[0]+k*v.u[0],v.Bd[1]+k*v.u[1]);
  { const tid='ltc'+(SPKN++); s+=F2IMG(I.L,v.L[0]+n*v.u[0],v.L[1]+n*v.u[1])+`<clipPath id="${tid}"><rect x="-50" y="${(v.T[1]+I.T.h*0.135).toFixed(1)}" width="${I.T.w+100}" height="${I.T.h+50}"/></clipPath><g clip-path="url(#${tid})">${F2IMG(I.T,v.T[0],v.T[1])}</g>`; }
  const P=(a,b)=>`${(v.A[0]+e.x*a+nr.x*b).toFixed(1)},${(v.A[1]+e.y*a+nr.y*b).toFixed(1)}`, cid='lcl'+(SPKN++);
  s=`<clipPath id="${cid}"><polygon points="${P(-900,-900)} ${P(-900,900)} ${P(Vl,900)} ${P(Vl,-900)}"/></clipPath><g clip-path="url(#${cid})">${s}</g>`;
  return f2Group(A,F,s); }
function f2Facs(m,top,avoid){
  const COL=['r','y','b','g']; let sk=m.seed&3, st=''; const facArt=[];
  const frnd=mulberry32(m.seed^0x5eed1e55);
  for(const f of m.list){ if(f.t!=='S') continue;
    const a=top(f.s), b=top(f.e), A={x:a.x,y:a.y+1}, B={x:b.x,y:b.y+2}; frnd(); let col=COL[(sk++)%4]; if(avoid){ const no=avoid(A,B); for(let i=0;i<4&&no.includes(col);i++) col=COL[(sk++)%4]; }
    let art;
    { art=(f.sp1&&Math.abs(B.y-A.y-C*2.1)<=C*2.1*0.03)?f2Slide(A,B,col,{v:sk}):slide7(A,B,col,frnd)   ; f.scr={a:{x:A.x,y:A.y-14},b:{x:B.x,y:B.y-14},q:{x:(A.x+B.x)/2,y:(A.y+B.y)/2-14}}; }
    st+=art; const pts=[]; for(let i=0;i<=16;i++){ const t=i/16; pts.push({x:A.x+(B.x-A.x)*t,y:A.y+(B.y-A.y)*t}); } facArt.push({art,pts,s:f.s,e:f.e}); }
  for(const f of m.list){ if(f.t!=='C') continue;
    const a=top(f.s), b=top(f.e), lo={x:a.x,y:a.y+2}, hi={x:b.x,y:b.y+2};
    const g=cushion7(lo,hi,frnd);
    const art=`<g class="cushion">${g}</g>`; st+=art; f.scr={a:{x:hi.x,y:hi.y-14},b:{x:lo.x,y:lo.y-14},q:{x:(lo.x+hi.x)/2,y:(lo.y+hi.y)/2-14}};
    const pts=[]; for(let i=0;i<=16;i++){ const t=i/16; pts.push({x:lo.x+(hi.x-lo.x)*t,y:lo.y+(hi.y-lo.y)*t}); } facArt.push({art,pts,s:f.s,e:f.e}); }
  for(const f of m.list){ if(f.t!=='L') continue;
    const a=top(f.s), b=top(f.e), Bt={x:b.x,y:b.y+2}, Ab={x:a.x,y:a.y+2}, ang=Math.atan2(Ab.y-Bt.y,Math.abs(Ab.x-Bt.x))*180/Math.PI, z=frnd();
    let art;
    CLK='st'; art=climb7(Ab,Bt,ang,z,frnd); f.kind=CLIMB_NAME[CLK.slice(0,2)]||'사다리';
    st+=art; const pts=[]; for(let i=0;i<=16;i++){ const t=i/16; pts.push({x:Ab.x+(Bt.x-Ab.x)*t,y:Ab.y+(Bt.y-Ab.y)*t}); } facArt.push({art,pts,s:f.s,e:f.e}); }
  return {st,fa:facArt}; }
function drawBoardForest2(){
  const m=UI.map, L=castleLayout(m), {groundY,Wpx,Hpx,X,top,PL,S}=L, T2=FT2.tree;
  UI.L=L; UI.vb={W:Wpx,H:Hpx};
  const yOf=h=>groundY-h*C;
  const olf=(id,r)=>`<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="d"/><feFlood flood-color="${OUTS}"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  let defs=`<clipPath id="gclip"><rect x="0" y="0" width="${Wpx}" height="${groundY+3}"/></clipPath>`+olf('olY',0.5)+olf('olC',1)+`<linearGradient id="tfg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.3" stop-color="#fff" stop-opacity="1"/></linearGradient><mask id="tfade" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#tfg)"/></mask>`, st='', live='';
  const brs=m.segs.filter(g=>g.t==='br').map(g=>({...g,A:S(g.A),B:S(g.B)})), ups=m.segs.filter(g=>g.t==='up').map(g=>({...g,A:top(g.a),B:top(g.b)}));
  for(const t of m.trees){ if(t.P.some(q=>q.on===false)){ t.P=t.P.filter(q=>q.on!==false); t.nf=t.P.length; t.hh=Math.max(...t.P.map(q=>q.h)); } }
  const TW=T2.trunk.w*0.889, TR=m.trees.map(t=>{ const cs=t.cs||1, cw=T2.crown.w*cs, ch=T2.crown.h*cs, x=X(t.tx), cy=yOf(t.hh)-ch+C*0.05;
    return {t,x,cw,ch,cx:x-T2.crown.cx*cs,cy,bare:!t.cs}; });
  { const busy=TR.map(b=>b.bare?{x0:b.x-C*3.4,x1:b.x+C*3.4,y0:yOf(b.t.hh)-C*1.8,y1:Hpx}:{x0:b.cx-C*0.3,x1:b.cx+b.cw+C*0.3,y0:b.cy-C*0.3,y1:Hpx}).concat(m.plats.map(q=>({x0:X(q.x0)-C*0.5,x1:X(q.x1)+C*0.5,y0:yOf(q.h)-C*1.2,y1:Hpx})),brs.map(r=>({x0:Math.min(r.A.x,r.B.x),x1:Math.max(r.A.x,r.B.x),y0:Math.min(r.A.y,r.B.y)-C*1.2,y1:Math.max(r.A.y,r.B.y)+C*0.8})),facBusy(m,L));
    busy.push({x0:0,x1:Wpx,y0:groundY-C*1.6,y1:Hpx});
    st+=skyArt(m,Wpx,Hpx,groundY,mulberry32(m.seed^0x51a7c10d),busy); }
  st+=`<path d="M0 ${groundY} H${Wpx} V${Hpx-22} Q${Wpx} ${Hpx} ${Wpx-22} ${Hpx} H22 Q0 ${Hpx} 0 ${Hpx-22} Z" fill="#a9d68a"/><rect x="0" y="${groundY}" width="${Wpx}" height="5" fill="#86bf66"/>`;
  const t1=top(1), d0=m.dir; let entP=null;
  { const b0=m.segs.find(g=>g.t==='blk'), xa=X(d0>0?b0.x0:b0.x1), h=groundY-t1.y, xb=xa-d0*h*1.25; entP=[{x:xb,y:groundY-2},{x:xa,y:t1.y}]; UI.entranceX=xb-d0*C*0.4; if(h<2){ entP=null; UI.entranceX=xa-d0*C*0.9; } }
  const YD=decorYard(m,L.rows,groundY,Wpx,Hpx,c=>UI.entranceX+d0*C*1.45+0*c,mulberry32(m.seed^0x7a2d0b5f)); st+=`<g filter="url(#olY)">${YD.back}</g>`;
  UI.knots=[]; for(const b of TR){ const t=b.t, x=b.x, ytop=b.bare?yOf(t.hh)+4:b.cy+b.ch-2, base=T2.base, bh=base.h, by=groundY-bh*0.62;
    for(let k=1;k<t.nf;k+=2){ const side=((k+Math.round(t.tx))%4<2)?-1:1, key=k%3===0?'lfB':'lfM', w=C*(key==='lfB'?3.0:2.4), h=w*PART[key].h/PART[key].w; st+=PIMG(key,x+side*C*1.6-w/2,yOf(t.P[k].h)-h*0.55,w,h); }
    for(const q of t.P){ if(q.h<0.01) continue; const yb=yOf(q.h)+PL; for(const side of [-1,1]){ const xe=side<0?X(q.x0)+C*0.55:X(q.x1)-C*0.55, xa=x+side*(TW/2-14), Lb=Math.abs(xe-xa); if(Lb<C*0.8) continue;
      const key=Lb>C*2.2?'brLong':'brShort', h=C*(key==='brLong'?0.42:0.5), ang=-Math.atan2(C*0.45,Lb)*180/Math.PI;
      st+=`<g transform="translate(${xa.toFixed(1)} ${(yb+C*0.32).toFixed(1)}) scale(${side} 1) rotate(${ang.toFixed(1)})">${PIMG(key,-4,-h*0.75,Lb+6,h)}</g>`; } }
    st+=`<g clip-path="url(#gclip)">${F2IMG(base,x-base.cx,by)}</g>`;
    { const yE=by+bh*0.28, yS=yE-C*0.55, id="tb"+Math.round(x)+"_"+Math.round(yE); st+=`<defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="${yS.toFixed(1)}" x2="0" y2="${yE.toFixed(1)}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="${(x-T2.trunk.cx-4).toFixed(1)}" y="${(ytop-8).toFixed(1)}" width="${(T2.trunk.w+8).toFixed(1)}" height="${(yE-ytop+12).toFixed(1)}"><rect x="${(x-T2.trunk.cx-4).toFixed(1)}" y="${(ytop-8).toFixed(1)}" width="${(T2.trunk.w+8).toFixed(1)}" height="${(yE-ytop+12).toFixed(1)}" fill="url(#${id}g)"/></mask></defs>`; st+=`<image href="${T2.trunk.src}" xlink:href="${T2.trunk.src}" x="${(x-T2.trunk.cx).toFixed(1)}" y="${(ytop-4).toFixed(1)}" width="${T2.trunk.w}" height="${(by+bh*0.28-ytop+4).toFixed(1)}" preserveAspectRatio="none" mask="url(#${id})"/>`; }
    for(const u of ups.filter(u=>Math.abs(X(u.x)-x)<2)){ if(u.kind==='stair'){ const I=P4.tArch, gap=u.A.y-u.B.y, hh=Math.min(gap*0.78,I.h*1.6), ww=hh*I.w/I.h; st+=F2IMG(I,x-ww/2,u.A.y+4-hh,ww,hh); continue; } const I=FT2.climb[u.kind], y0=u.B.y+PL*0.6, y1=u.A.y+PL*0.6, hh=y1-y0, oy=I.h*0.25;
      st+=`<svg x="${(x-I.cx).toFixed(1)}" y="${y0.toFixed(1)}" width="${I.w.toFixed(1)}" height="${hh.toFixed(1)}" viewBox="0 ${oy.toFixed(1)} ${I.w} ${hh.toFixed(1)}" overflow="hidden">${F2IMG(I,0,0)}</svg>`; }
    for(let k=1;k<t.nf;k+=3){ const y0=yOf(t.P[k-1].h), y1=yOf(t.P[k].h)+PL; if(ups.some(u=>Math.abs(X(u.x)-x)<2&&u.B.y<y0+2&&u.A.y>y1-2)) continue; { const K=P5.knot0, ky=(y0+y1)/2; st+=F2IMG(K,x-K.w/2,ky-K.h/2); UI.knots.push({x,y:ky}); } }
    if(b.bare) continue;
    st+=F2IMG(T2.crown,b.cx,b.cy,b.cw,b.ch);
    st+=`<image href="${T2.trunk.src}" xlink:href="${T2.trunk.src}" x="${(x-T2.trunk.cx).toFixed(1)}" y="${(ytop-C*1.25).toFixed(1)}" width="${T2.trunk.w}" height="${(C*1.25+6).toFixed(1)}" preserveAspectRatio="none" mask="url(#tfade)"/>`; }
  { const gh=18, gw=gh*PART.grassT.w/PART.grassT.h, gp=PART.grassT.pad, gph=gh*(1+gp[1]+gp[3]), gy=groundY+7-gh, py=gy-gh*gp[1];
    defs+=`<pattern id="grs" patternUnits="userSpaceOnUse" x="0" y="${py}" width="${gw.toFixed(2)}" height="${gph.toFixed(2)}"><image href="${PART.grassT.src}" xlink:href="${PART.grassT.src}" width="${gw.toFixed(2)}" height="${gph.toFixed(2)}" preserveAspectRatio="none"/></pattern>`;
    st+=`<rect x="0" y="${py}" width="${Wpx}" height="${gph.toFixed(2)}" fill="url(#grs)"/>`; }
  st+=groundTiles(m,top,groundY,false);
  st+=`<g class="yardF" filter="url(#olY)">${YD.front}</g>`;
  const DM=PART.tDeckT, DE=PART.tDeckE, RL=PART.tRailT, ph=PL+2, pw=ph*DM.w/DM.h, ew=ph*DE.w/DE.h;
  const dd=DM.pad||[0,0,0,0], dph=ph*(1+dd[1]+dd[3]), dr=RL.pad||[0,0,0,0], rh0=C*0.62, rpw=rh0*RL.w/RL.h, rh=rh0*(1+dr[1]+dr[3]);
  let pk=0; const patt=(P,x,y,w,h)=>{ const id='bp'+(pk++); defs+=`<pattern id="${id}" patternUnits="userSpaceOnUse" x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}"><image href="${P.src}" xlink:href="${P.src}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" preserveAspectRatio="none"/></pattern>`; return `url(#${id})`; };
  const pw2=C*0.36, ph2=pw2*PART.tRailPost.h/PART.tRailPost.w;
  const HOUSES=[];
  { const drnd=mulberry32(m.seed^0x0dec0dec), occ=[]; for(const n of m.boxes) occ.push(top(n)); for(const f of m.list){ occ.push(top(f.s),top(f.e)); }
    const free=(x,y,r)=>!occ.some(p=>Math.abs(p.y-y)<C*0.5&&Math.abs(p.x-x)<r);
    for(const b of TR) for(const q of b.t.P){ if(q.h<0.01) continue; const yb=yOf(q.h)+PL; for(let xx=X(q.x0)+C*0.5;xx<X(q.x1)-C*0.3;xx+=C){ if(Math.abs(xx-b.x)<TW*0.9) continue; const z=drnd();
      if(z<0.15){  }
      else if(z<0.35){ const vw=C*0.95, vh=vw*PART.lfCur.h/PART.lfCur.w; st+=PIMG('lfCur',xx-vw/2,yb-4,vw,Math.min(vh,C*1.2)); } } }
    for(const b of TR){ const P=b.t.P;
      P.forEach((q,k)=>{ const up=P[k+1], y=yOf(q.h); if(!up&&b.t.cs===1) return; if(q.h<0.01) return;  const segs=up?[[q.x0,Math.min(q.x1,up.x0)],[Math.max(q.x0,up.x1),q.x1]]:[[q.x0,q.x1]];
        for(const [u0,u1] of segs){ const span=u1-u0; if(span<3) continue; const x0=X(u0), x1=X(u1), mx=(x0+x1)/2, hw=Math.min(C*1.7,(x1-x0)*0.6), hh=hw*PART.tHouse.h/PART.tHouse.w;
          const hx=span>=5?(u0===q.x0&&up?x0+C*1.4:x1-C*1.4):mx; if(free(hx,y,hw*0.6)) HOUSES.push(PIMG('tHouse',hx-hw/2,y+4-hh,hw,hh));
          if(span>=5){ const bw=C*1.3, bh=bw*PART.tCrownS.h/PART.tCrownS.w, bx=hx<mx?x1-C*0.7:x0+C*0.7; if(free(bx,y,bw*0.5)) HOUSES.push(PIMG('tCrownS',bx-bw*0.4,y+2-bh,bw,bh)); } } }); } }
  for(const b of TR){ const t=b.t; for(const q of t.P){ if(q.h<0.01) continue; const y=yOf(q.h), xa=X(q.x0), xb=X(q.x1);
    const ry=y-rh0+3-rh0*dr[1]; let segs=[[xa+3,xb-3]];
    for(const u of ups){ if(Math.abs(u.A.y-y)<3&&u.A.x>xa&&u.A.x<xb){ const g0=u.A.x-C*0.55, g1=u.A.x+C*0.55, nx=[]; for(const [a,c] of segs){ if(g0-a>C*0.3) nx.push([a,Math.min(c,g0)]); if(c-g1>C*0.3) nx.push([Math.max(a,g1),c]); } segs=nx; } }
    for(const [a,c] of segs){ st+=`<rect x="${a.toFixed(1)}" y="${ry.toFixed(1)}" width="${(c-a).toFixed(1)}" height="${rh.toFixed(1)}" fill="${patt(RL,a,ry,rpw,rh)}"/>`; for(const px of [a,c]) st+=PIMG('tRailPost',px-pw2/2,y-ph2+4,pw2,ph2); }
    st+=`<rect x="${xa+1}" y="${y+2}" width="${xb-xa}" height="${PL}" rx="5" fill="#33402c" opacity=".2" transform="translate(2 3)"/>`;
    { const dy=y-1-ph*dd[1]; st+=`<rect x="${xa.toFixed(1)}" y="${dy.toFixed(1)}" width="${(xb-xa).toFixed(1)}" height="${dph.toFixed(1)}" fill="${patt(DM,xa,dy,pw,dph)}"/>`; }
    st+=PIMG('tDeckE',xb-1,y-1,ew,ph)+`<g transform="translate(${xa+1} 0) scale(-1 1)">${PIMG('tDeckE',-1,y-1,ew,ph)}</g>`; } }
  { const fr=mulberry32(m.seed^0x600f1d);
    const cand=TR.filter(b=>b.bare); if(cand.length&&fr()<0.35){ const b=cand[Math.floor(fr()*cand.length)], q=b.t.P[b.t.P.length-1]; if(q&&q.h>0.01) st+=forestRoof(X(q.x0)+4,X(q.x1)-4,yOf(q.h),fr(),fr()); } }
  st+=HOUSES.join('');
  const span=(P,posts)=>{ const len=[0]; for(let i=1;i<P.length;i++) len.push(len[i-1]+Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y));
    const at=q=>{ let i=1; while(i<P.length-1&&len[i]<q) i++; const t=(q-len[i-1])/((len[i]-len[i-1])||1); return {x:P[i-1].x+(P[i].x-P[i-1].x)*t,y:P[i-1].y+(P[i].y-P[i-1].y)*t,a:Math.atan2(P[i].y-P[i-1].y,P[i].x-P[i-1].x)}; };
    const T=len[len.length-1], Hh=C*0.5, hl=P.map(p=>`${p.x.toFixed(1)} ${(p.y-Hh).toFixed(1)}`).join(' L'), pl=P.map(p=>`${p.x.toFixed(1)} ${(p.y+3).toFixed(1)}`).join(' L');
    let ties='', planks='', ends=''; const np=Math.max(2,Math.round(T/(C*0.4))), step=T/np;
    for(let k=0;k<np;k++){ const q=at(step*(k+0.5)), I=P3[k%3===1?'c_plankD':'c_plankL'], w=step*0.86,    h=w*I.h/I.w*0.8;
      planks+=`<g transform="translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${(q.a*180/Math.PI).toFixed(1)})">${F2IMG(I,-w/2,-1,w,h)}</g>`;
      if(k%2===0){ ties+=`M${q.x.toFixed(1)} ${(q.y+2).toFixed(1)}V${(q.y-Hh).toFixed(1)}`; } }
    if(posts) for(const [p,k] of [[P[0],0],[P[P.length-1],1]]){ const I=P3.c_bpost, h=C*0.72, w=h*I.w/I.h, img=F2IMG(I,p.x-w/2,p.y-h+6,w,h); ends+=k?`<g transform="translate(${(2*p.x).toFixed(1)} 0) scale(-1 1)">${img}</g>`:img; }
    return `<path d="M${pl}" stroke="${OUTS}" stroke-width="4.5" fill="none" stroke-linejoin="round"/><path d="M${pl}" stroke="#a9773f" stroke-width="2.2" fill="none" stroke-linejoin="round"/><path d="${ties}" stroke="#8a5a2b" stroke-width="1.8" fill="none"/>`+planks+ends+`<path d="M${hl}" stroke="${OUTS}" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M${hl}" stroke="#d8b27a" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`; };
  for(const r of brs) if(!(r.A.y>=groundY-2&&r.B.y>=groundY-2)) st+=span([r.A,...r.cells.map(n=>top(n)),r.B],true);
  if(entP) st+=span(entP,true);
  const boxRect={}, facArt=[];
  for(const n of m.boxes){ const t=top(n), x=t.x, gc=PART.giftC, go=PART.giftO, gl=PART.giftLid, w=C*0.8, f=w/gc.w, hc=gc.h*f, yb=t.y+2, bx=x-w/2, by=yb-hc, wo=go.w*f, ho=go.h*f, wl=gl.w*f, hl=gl.h*f;
    live+=`<g class="door box" id="door${n}"><g class="dc">${PIMG('giftC',bx,by,w,hc)}</g><g class="do">${PIMG('giftO',x-wo/2,yb-ho,wo,ho)}<g transform="rotate(-28 ${(x-w*0.5).toFixed(1)} ${(by+hc*0.25).toFixed(1)})">${PIMG('giftLid',x-w*1.0,by-hl*0.15,wl*0.9,hl*0.9)}</g></g></g>`;
    live+=`<!--BX${n}-->`; boxRect[n]={x:bx-4,y:by-4,w:w+8,h:hc+6}; }
  { const R=f2Facs(m,top); st+=R.st; for(const x of R.fa) facArt.push(x); }
  for(const n in boxRect){ const r=boxRect[n], pad=14; let add='';
    for(const f of facArt){ const up=f.s!=null&&top(f.s).y<top(f.e).y, hi=up?f.s:f.e, lo=up?f.e:f.s; if(f.s!=null&&Math.abs(n-lo)<=1) continue; if((f.s!=null&&Math.abs(n-hi)<=1)||f.pts.some(p=>p.x>r.x-pad&&p.x<r.x+r.w+pad&&p.y>r.y-pad&&p.y<r.y+r.h+pad)) add+=f.art; }
    if(add){ defs+=`<clipPath id="bxc${n}"><rect x="${r.x.toFixed(1)}" y="${r.y.toFixed(1)}" width="${r.w.toFixed(1)}" height="${r.h.toFixed(1)}"/></clipPath>`; live=live.replace(`<!--BX${n}-->`,`<g clip-path="url(#bxc${n})" pointer-events="none">${add}</g>`); } }
  { const px=Math.max(M+C*0.8,Math.min(Wpx-M-C*0.8,UI.entranceX-d0*C*0.9)), S2=C*1.55;
    st+=SIMG(IPNG.sign,px-S2/2,groundY-S2+5,S2,S2); UI.signX=px;
    live+=`<text class="lbl" x="${px}" y="${groundY-S2*0.6+3}" font-size="13" style="fill:#fffcf1;paint-order:stroke;stroke:#6b4423;stroke-width:3px">입구</text>`; UI.signX=px; }
  for(let n=1;n<=100;n++){ const t=top(n), col=n===100?'#ffd56b':n===1?'#bfe6a8':DECADE[Math.floor((n-1)/10)], w=n>=100?28:n>=10?24:18, cy=t.y+gNumDy(n);
    live+=`<rect x="${(t.x-w/2).toFixed(1)}" y="${(cy-8).toFixed(1)}" width="${w}" height="16" rx="8" fill="${col}" stroke="${OUTS}" stroke-width="1.8"/><text class="num" x="${t.x.toFixed(1)}" y="${(cy+0.5).toFixed(1)}" font-size="${n===100?12:13}">${n}</text>`; }
  let front=''; { const p=top(100), cs=28, rt=p.y-C*0.62+3, ty=rt-7, cy=ty-9-cs;
    front+=`<g filter="url(#olC)">${SIMG(IPNG.crown,p.x-cs/2,cy,cs,cs)}</g><text class="lbl" x="${p.x}" y="${ty}" font-size="15" style="paint-order:stroke;stroke:#fffcf1;stroke-width:4px">도착</text>`; }
  const head=`viewBox="0 0 ${Wpx} ${Hpx}" xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink"`;
  if(HART){ HART.svg=`<defs>${defs}</defs>${decorOutside(Wpx,Hpx,m.seed,groundY)}<g>${st}</g>${live}${front}`; return; }
  const sv=`<svg ${head} preserveAspectRatio="xMidYMid meet" role="img" aria-label="나무 마을"><defs>${defs}</defs>${decorOutside(Wpx,Hpx,m.seed,groundY)}<g id="static">${st}</g>${live}<g id="toks"></g><g id="front" pointer-events="none">${front}</g></svg>`;
  const old=stage.querySelector(':scope>svg'); if(old) old.remove();
  stage.insertAdjacentHTML('afterbegin',sv);
  UI.svg=stage.querySelector(':scope>svg');
  makeTokens();
  bakeStatic(Wpx,Hpx,m,!/url\(#/.test(live));
}
// ---- 놀이터 2차 ----
function drawBoardPlay2(){
  const m=UI.map, L=castleLayout(m), {groundY,Wpx,Hpx,X,top,PL,S}=L;
  UI.L=L; UI.vb={W:Wpx,H:Hpx};
  const yOf=h=>groundY-h*C;
  const olf=(id,r)=>`<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="d"/><feFlood flood-color="${OUTS}"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  let defs=`<clipPath id="gclip"><rect x="0" y="0" width="${Wpx}" height="${groundY+3}"/></clipPath>`+olf('olY',0.5)+olf('olC',1)+`<linearGradient id="tfg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.3" stop-color="#fff" stop-opacity="1"/></linearGradient><mask id="tfade" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#tfg)"/></mask>`, st='', live='';
  const brs=m.segs.filter(g=>g.t==='br').map(g=>({...g,A:S(g.A),B:S(g.B)})), ups=m.segs.filter(g=>g.t==='up').map(g=>({...g,A:top(g.a),B:top(g.b)}));
  for(const t of m.trees){ if(t.P.some(q=>q.on===false)){ t.P=t.P.filter(q=>q.on!==false); t.nf=t.P.length; t.hh=Math.max(...t.P.map(q=>q.h)); } }
  const PW=PP.panel0_r.w, COLT=['r','y','b','g'], drnd=mulberry32(m.seed^0x91a7c0de);
  const TR=m.trees.map((t,ti)=>{ const nw=drnd()<0.5?2:1, x=X(t.tx), xs=m.trees.map(o=>X(o.tx)), left=x<=Math.min(...xs)+1, right=x>=Math.max(...xs)-1, x0=nw===1?x-PW/2:left?x-PW*0.5:right?x-PW*1.5:x-PW; return {t,x,x0,mid:x0+PW*nw/2,c:COLT[(ti+m.seed)%4],c2:COLT[(ti+m.seed+2)%4],roof:drnd()<0.5,nw,hw:PW*nw/2}; });
  if(!m.pyr&&!TR.some(b=>b.roof)) TR.reduce((a,b)=>b.t.hh>a.t.hh?b:a).roof=true;
  { const busy=TR.map(b=>({x0:b.x-C*3,x1:b.x+C*3,y0:yOf(b.t.hh)-C*(b.roof?3.2:1.6),y1:Hpx})).concat(m.plats.map(q=>({x0:X(q.x0)-C*0.5,x1:X(q.x1)+C*0.5,y0:yOf(q.h)-C*1.2,y1:Hpx})),brs.map(r=>({x0:Math.min(r.A.x,r.B.x),x1:Math.max(r.A.x,r.B.x),y0:Math.min(r.A.y,r.B.y)-C*1.2,y1:Math.max(r.A.y,r.B.y)+C*0.8})),facBusy(m,L));
    busy.push({x0:0,x1:Wpx,y0:groundY-C*1.6,y1:Hpx});
    st+=skyArt(m,Wpx,Hpx,groundY,mulberry32(m.seed^0x51a7c10d),busy); }
  st+=`<path d="M0 ${groundY} H${Wpx} V${Hpx-22} Q${Wpx} ${Hpx} ${Wpx-22} ${Hpx} H22 Q0 ${Hpx} 0 ${Hpx-22} Z" fill="#a9d68a"/><rect x="0" y="${groundY}" width="${Wpx}" height="5" fill="#86bf66"/>`;
  const t1=top(1), d0=m.dir; let entP=null;
  { const b0=m.segs.find(g=>g.t==='blk'), xa=X(d0>0?b0.x0:b0.x1), h=groundY-t1.y, xb=xa-d0*C*(groundY-t1.y<2?0:5.2);    entP=[{x:xb,y:groundY-2},{x:xa,y:t1.y}]; UI.entranceX=xb-d0*C*0.4; if(h<2){ entP=null; UI.entranceX=xa-d0*C*0.9; } }
  const YD=decorYard(m,L.rows,groundY,Wpx,Hpx,c=>UI.entranceX+d0*C*1.45+0*c,mulberry32(m.seed^0x7a2d0b5f)); st+=`<g filter="url(#olY)">${YD.back}</g>`;
  const pipe=(c,x,y0,y1,w)=>{ const I=PP['post_'+c], ww=w||I.w, h=y1-y0; if(h<=2) return '';
    return `<svg x="${(x-ww/2).toFixed(1)}" y="${y0.toFixed(1)}" width="${ww.toFixed(1)}" height="${h.toFixed(1)}" viewBox="0 ${(I.h*0.35).toFixed(1)} ${I.w} ${(I.h*0.3).toFixed(1)}" preserveAspectRatio="none"><image href="${I.src}" xlink:href="${I.src}" width="${I.w}" height="${I.h}"/></svg>`; };
  const pipeD=(c,x1,y1,x2,y2,w)=>{ const L2=Math.hypot(x2-x1,y2-y1), th=Math.atan2(-(x2-x1),y2-y1)*180/Math.PI; return `<g transform="translate(${x1.toFixed(1)} ${y1.toFixed(1)}) rotate(${th.toFixed(2)})">${pipe(c,0,0,L2,w)}</g>`; };
  const HEX={r:'#e8483d',y:'#f6c93f',b:'#3f8fe2',g:'#45bf5b'};
  const PY=!!m.pyr;
  const stairArt=(xa,xb,yb,yt,c)=>{
    const dx=xb-xa, dy=yb-yt, n=Math.max(3,Math.round(dy/21)), rise=dy/n, run=dx/n, ang=Math.atan2(-dy,dx);
    const ox=Math.sin(ang)*9, oy=-Math.cos(ang)*9; let g='';
    const P=(pts)=>pts.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join(' L');
    g+=`<path d="M${P([[xa,yb],[xb,yt],[xb-ox*1.3,yt-oy*1.3+12],[xa-ox*1.3,yb-oy*1.3+12]])}Z" fill="${HEX[c]}" stroke="${OUTS}" stroke-width="3" stroke-linejoin="round"/>`;
    for(let i=0;i<n;i++){ const sx=xa+run*(i+0.5), sy=yb-rise*(i+1)+2, w=Math.abs(run)+10;
      g+=`<rect x="${(sx-w/2).toFixed(1)}" y="${sy.toFixed(1)}" width="${w.toFixed(1)}" height="8" rx="2.5" fill="#e2a25b" stroke="${OUTS}" stroke-width="2.6"/><rect x="${(sx-w/2+3).toFixed(1)}" y="${(sy+1.6).toFixed(1)}" width="${(w-6).toFixed(1)}" height="2" rx="1" fill="#f6cd8f"/>`; }
    const hy=C*0.55; g+=`<path d="M${xa.toFixed(1)} ${(yb-hy).toFixed(1)} L${xb.toFixed(1)} ${(yt-hy).toFixed(1)}" stroke="${OUTS}" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M${xa.toFixed(1)} ${(yb-hy).toFixed(1)} L${xb.toFixed(1)} ${(yt-hy).toFixed(1)}" stroke="${HEX[c]}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
    for(const [qx,qy] of [[xa,yb],[xb,yt]]) g+=`<path d="M${qx.toFixed(1)} ${(qy-hy).toFixed(1)} V${(qy-2).toFixed(1)}" stroke="${OUTS}" stroke-width="7" stroke-linecap="round"/><path d="M${qx.toFixed(1)} ${(qy-hy).toFixed(1)} V${(qy-2).toFixed(1)}" stroke="${HEX[c]}" stroke-width="3.4" stroke-linecap="round"/>`;
    return g; };
  const WC=[]; const pyrArt=()=>{ let g=''; const t=TR[0].t, P=t.P, off=Math.floor(drnd()*4);
    for(let k=0;k<P.length;k++) WC.push(COLT[(k+off)%4]);
    for(let k=1;k<P.length;k++){ const q=P[k], U=P[k-1], c=WC[k], xa=X(Math.max(q.x0,U.x0)), xb=X(Math.min(q.x1,U.x1)), yt=yOf(q.h)+PL-3, yb=yOf(U.h)+3; if(xb-xa<8) continue;
      const n=Math.max(1,Math.round((xb-xa)/PW)), w=(xb-xa)/n;
      const fill=[]; for(let i=0;i<n;i++) fill.push(!(i&&fill[i-1])&&drnd()<0.45);    if(n>=3&&!fill.some(v=>v)) fill[1+Math.floor(drnd()*(n-2))]=true;
      for(let i=0;i<n;i++){ if(!fill[i]) continue; g+=wallPanel(0.2+0.8*drnd(),drnd,c,xa+w*i,yt,w+0.5,yb-yt); }
      for(let i=1;i<n;i++) if(!fill[i-1]&&!fill[i]&&i%2===0) g+=pipe(c,xa+w*i,yt-6,yb,18);
      for(const px of [xa,xb]) g+=pipe(c,px,yt-6,yb,22); }
    for(const u of ups){ const yb=u.A.y+1, yt=u.B.y+1; if(yb-yt<20) continue; const ux=X(u.x), dir=(Math.round(u.x)%2)?1:-1, k=P.findIndex(q=>Math.abs(yOf(q.h)-u.B.y)<3); g+=stairArt(ux-dir*C*0.35,ux+dir*C*0.35,yb,yt,WC[Math.max(0,k)]); }
    for(let k=0;k<P.length;k++){ const q=P[k], A=P[k+1], c=WC[k], y=yOf(q.h); if(q.h<0.01) continue;
      const runs=A?[[q.x0,Math.min(q.x1,A.x0)],[Math.max(q.x0,A.x1),q.x1]]:[[q.x0,q.x1]];
      for(const [u0,u1] of runs){ if(u1-u0<(A?2:1)) continue; if(drnd()>=(A?0.35:0.6)) continue;    const top_=!A, xa=X(u0)+C*0.25, xb=X(u1)-C*0.25, ph=top_?C*1.5:C*1.35;
        g+=pipe(c,xa,y-ph+4,y+4,top_?22:16)+pipe(c,xb,y-ph+4,y+4,top_?22:16);
        const tw=xb-xa+C*(top_?1.1:0.6); g+=playRoof(c,(xa+xb)/2,y-ph+6,tw,drnd());    } }
    return g; };
  let TB='', GP='', BRC=''; const GX=[]; const gpipe=(c,x,y0,y1,w)=>{ GX.push(x); return pipe(c,x,y0,y1,w); };
  st+='%%BR%%';
  if(PY) st+=pyrArt(); else for(const b of TR){ const t=b.t, x=b.mid, ytopD=yOf(t.hh), nw=b.nw, x0=b.x0;
    const myUps=ups.filter(u=>Math.abs(X(u.x)-b.x)<2);
    for(let k=0;k<t.P.length;k++){ const yb=k?yOf(t.P[k-1].h)+PL:groundY+3, yt=yOf(t.P[k].h)+PL-3; if(yb-yt<8) continue;
      const up=myUps.find(u=>u.B.y<yb-4&&u.A.y>yt-4);
      for(let j=0;j<nw;j++){ const cx=x0+PW*j; if(up&&(nw===1||j===Math.max(0,Math.min(nw-1,Math.floor((X(up.x)-x0)/PW))))){ continue; }
        const z=drnd(); if(z<0.2&&k>0) continue;
        st+=wallPanel(z,drnd,b.c2,cx,yt,PW,yb-yt);    } }
    for(const u of myUps){ const yb=u.A.y+1, yt=u.B.y+1; if(yb-yt<20) continue; const ux=X(u.x), dir=((Math.round(u.x)+b.c.charCodeAt(0))%2)?1:-1;
      st+=stairArt(ux-dir*C*0.35,ux+dir*C*0.35,yb,yt,b.c); }
    const roofY=ytopD-C*1.15, pTop=b.roof?roofY-C*0.2:ytopD-C*0.75;
    for(let j=0;j<=nw;j++){ const px=x0+PW*j+(j===0?-1:j===nw?1:0); st+=pipe(b.c,px,j>0&&j<nw?ytopD:pTop,groundY+3);
      
      if(!b.roof&&(j===0||j===nw)){ const K=PP['cap_'+b.c]; st+=F2IMG(K,px-K.w/2,pTop-K.h*0.55); } }
    if(b.roof){ const tw=b.hw*2+C*1.1; st+=playRoof(b.c,x,roofY+6,tw,drnd()); } }
  st+='%%GP%%';
  { const gh=18, gw=gh*PART.grassT.w/PART.grassT.h, gp=PART.grassT.pad, gph=gh*(1+gp[1]+gp[3]), gy=groundY+7-gh, py=gy-gh*gp[1];
    defs+=`<pattern id="grs" patternUnits="userSpaceOnUse" x="0" y="${py}" width="${gw.toFixed(2)}" height="${gph.toFixed(2)}"><image href="${PART.grassT.src}" xlink:href="${PART.grassT.src}" width="${gw.toFixed(2)}" height="${gph.toFixed(2)}" preserveAspectRatio="none"/></pattern>`;
    st+=`<rect x="0" y="${py}" width="${Wpx}" height="${gph.toFixed(2)}" fill="url(#grs)"/>`; }
  st+=TB; st+='%%GPLAY%%'; st+=groundTiles(m,top,groundY,true);
  st+=`<g class="yardF" filter="url(#olY)">${YD.front}</g>`;
  let pk=0; const patt=(P,x,y,w,h)=>{ const id='bp'+(pk++); defs+=`<pattern id="${id}" patternUnits="userSpaceOnUse" x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}"><image href="${P.src}" xlink:href="${P.src}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" preserveAspectRatio="none"/></pattern>`; return `url(#${id})`; };
  const DM=PP.deckM, DE=PP.deckE, dh=DM.h;
  if(PY&&TR[0].t.P[0].h>0.01){ const q=TR[0].t.P[0], y=yOf(q.h), xa=X(q.x0), xb=X(q.x1), n=Math.max(1,Math.round((xb-xa-C*0.6)/(C*4.5))), c=WC[0];
    for(let i=0;i<=n;i++){ const xx=xa+C*0.3+(xb-xa-C*0.6)*i/n; GP+=gpipe(c,xx,y+4,groundY+3,20); } }
  else for(const b of TR){ const P=b.t.P, eL=b.x0-1, eR=b.x0+b.hw*2+1;
    for(const side of [-1,1]){ const edge=side<0?eL:eR, arm=q=>side<0?edge-X(q.x0):X(q.x1)-edge, LONG=C*2.6;
      const longs=P.filter(q=>arm(q)>LONG&&q.h>0.01);
      let poleX=null, yTopL=null; if(longs.length){ const a=Math.min(...longs.map(arm)); poleX=edge+side*(a-C*0.7); const yTop=Math.min(...longs.map(q=>yOf(q.h))); yTopL=yTop; GP+=gpipe(b.c,poleX,yTop+4,groundY+3,20); }
      for(const q of P){ const a=arm(q), y=yOf(q.h); if(a<C*0.6||q.h<0.01) continue;
        if(a<=LONG){ const yb=y+Math.min(C*1.2,a*0.9); BRC+=pipeD(b.c,edge,yb,edge+side*a*0.72,y+dh-6,13); }
        else if(y===yTopL){ for(const s2 of [-1,1]){ const ex=poleX+s2*Math.min(C*0.9,Math.abs(edge+side*a-poleX)-C*0.2); if(Math.abs(ex-poleX)<C*0.3) continue; st+=pipeD(b.c,poleX,y+C*0.85,ex,y+dh-6,12); }
          } }
      for(let k=1;k<P.length;k++){ const q=P[k], U=P[k-1]; if(Math.abs(U.h-(q.h-2.1))>0.3||Math.min(arm(q),arm(U))<PW+C*0.3||drnd()>=0.25) continue;
        const px=side<0?edge-PW:edge, yt=yOf(q.h)+dh-6, yb=yOf(U.h)+2, z=drnd(), key=z<0.25?'play'+(3+Math.floor(drnd()*6)):z<0.5?'panel1_'+b.c2:z<0.75?'panel2_'+b.c2:'panel0_'+b.c2;
        BRC+=F2IMG(PP[key],px,yt,PW,yb-yt)+pipe(b.c,side<0?px:px+PW,yt,yb,18); } } }
  for(const b of TR){ const t=b.t, RL=PP['rail_'+b.c], RP=PP['rpost_'+b.c]; for(const q of t.P){ if(q.h<0.01) continue; const y=yOf(q.h), xa=X(q.x0), xb=X(q.x1);
    const ry=y-RL.h+4; let segs=[[xa+4,xb-4]];
    for(const u of ups){ if(Math.abs(u.A.y-y)<3&&u.A.x>xa&&u.A.x<xb){ const g0=u.A.x-C*0.55, g1=u.A.x+C*0.55, nx=[]; for(const [a,c] of segs){ if(g0-a>C*0.3) nx.push([a,Math.min(c,g0)]); if(c-g1>C*0.3) nx.push([Math.max(a,g1),c]); } segs=nx; } }
    for(const [a,c] of segs){ st+=`<rect x="${a.toFixed(1)}" y="${ry.toFixed(1)}" width="${(c-a).toFixed(1)}" height="${RL.h}" fill="${patt(RL,a,ry,RL.w,RL.h)}"/>`; for(const px of [a,c]) st+=F2IMG(RP,px-RP.w/2,y-RP.h+3); }
    st+=`<rect x="${xa+1}" y="${y+2}" width="${xb-xa}" height="${dh-4}" rx="5" fill="#33402c" opacity=".2" transform="translate(2 3)"/>`;
    st+=`<rect x="${(xa+DE.w*0.4).toFixed(1)}" y="${(y-2).toFixed(1)}" width="${(xb-xa-DE.w*0.8).toFixed(1)}" height="${dh}" fill="${patt(DM,xa,y-2,DM.w,dh)}"/>`;
    st+=F2IMG(DE,xb-DE.w*0.6,y-3)+`<g transform="translate(${(xa+DE.w*0.6).toFixed(1)} 0) scale(-1 1)">${F2IMG(DE,0,y-3)}</g>`; } }
  const span=(P,posts,c)=>{ const len=[0]; for(let i=1;i<P.length;i++) len.push(len[i-1]+Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y));
    const at=q=>{ let i=1; while(i<P.length-1&&len[i]<q) i++; const t=(q-len[i-1])/((len[i]-len[i-1])||1); return {x:P[i-1].x+(P[i].x-P[i-1].x)*t,y:P[i-1].y+(P[i].y-P[i-1].y)*t}; };
    const T=len[len.length-1], Hh=C*0.52, n=Math.max(2,Math.round(T/(C*0.34))), Q=[]; for(let k=0;k<=n;k++) Q.push(at(T*k/n));
    const ln=(pts,dy)=>'M'+pts.map(p=>`${p.x.toFixed(1)} ${(p.y+dy).toFixed(1)}`).join(' L');
    let mesh=''; for(let k=0;k<n;k++){ const a=Q[k], b=Q[k+1], mx=(a.x+b.x)/2, my=(a.y+b.y)/2-Hh/2;
      mesh+=`M${a.x.toFixed(1)} ${(a.y+1).toFixed(1)} L${mx.toFixed(1)} ${my.toFixed(1)} L${b.x.toFixed(1)} ${(b.y-Hh).toFixed(1)} M${a.x.toFixed(1)} ${(a.y-Hh).toFixed(1)} L${mx.toFixed(1)} ${my.toFixed(1)} L${b.x.toFixed(1)} ${(b.y+1).toFixed(1)} `; }
    let ties=''; for(let k=1;k<n;k++){ const q=Q[k]; ties+=`M${q.x.toFixed(1)} ${(q.y-1).toFixed(1)} V${(q.y+7).toFixed(1)} `; }
    const R='#e6bf7a', Rd='#b8894a', rope=(d,w)=>`<path d="${d}" stroke="${OUTS}" stroke-width="${w+2.6}" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" stroke="${R}" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
    let g=`<path d="${mesh}" stroke="${OUTS}" stroke-width="3.6" fill="none" stroke-linejoin="round"/><path d="${mesh}" stroke="${Rd}" stroke-width="1.6" fill="none" stroke-linejoin="round"/>`;
    g+=rope(ln(Q,-Hh),3.6)+rope(ln(Q,6),3.4)+rope(ln(Q,1),3.8)+`<path d="${ties}" stroke="${OUTS}" stroke-width="4" stroke-linecap="round"/><path d="${ties}" stroke="${Rd}" stroke-width="2" stroke-linecap="round"/>`;
    if(posts) for(const p of [P[0],P[P.length-1]]){ const I=PP['rpost_'+(c||'r')], h=Hh+12, w=h*I.w/I.h; g+=F2IMG(I,p.x-w/2,p.y-h+6,w,h); }
    return g; };
  { const tr=mulberry32(m.seed^0x7e11a5); let nt=0;
  for(const r of brs){ if(r.A.y>=groundY-2&&r.B.y>=groundY-2) continue; const tw=TR.reduce((o,b)=>Math.abs(b.x-r.A.x)<Math.abs(o.x-r.A.x)?b:o), P=[r.A,...r.cells.map(n=>top(n)),r.B];
    if(nt<2&&tunnelOK(P)&&tr()<0.8){    st+=tunnelArt(P,tw.c,tr()); nt++; } else st+=span(P,true,tw.c); } }
  if(entP){ const A0=entP[0], B0=entP[1], A=A0.x<B0.x?A0:B0, B=A0.x<B0.x?B0:A0, len=Math.hypot(B.x-A.x,B.y-A.y), ang=Math.atan2(B.y-A.y,B.x-A.x)*180/Math.PI, c=TR.reduce((a,b)=>Math.abs(b.x-B0.x)<Math.abs(a.x-B0.x)?b:a).c;
    const RL=PP['rail_'+c], RP=PP['rpost_'+c], DMp=PP.deckM, rh=RL.h, k=len/ Math.max(1,Math.round(len/RL.w)), g0=`translate(${A.x.toFixed(1)} ${A.y.toFixed(1)}) rotate(${ang.toFixed(2)})`;
    for(const f of [0.33,0.68]){ const px=A.x+(B.x-A.x)*f, py=A.y+(B.y-A.y)*f; if(groundY-py>C*0.5) GP+=gpipe(c,px,py+14,groundY+3,18); }
    st+=`<g transform="${g0}"><rect x="0" y="${(-rh+6).toFixed(1)}" width="${len.toFixed(1)}" height="${rh}" fill="${patt(RL,0,-rh+6,k,rh)}"/><rect x="-2" y="-3" width="${(len+4).toFixed(1)}" height="${DMp.h}" fill="${patt(DMp,0,-3,DMp.w,DMp.h)}"/></g>`;
    for(const f of [0.02,0.5,0.98]){ const px=A.x+(B.x-A.x)*f, py=A.y+(B.y-A.y)*f; st+=F2IMG(RP,px-RP.w/2,py-RP.h+4); } }
  const boxRect={}, facArt=[];
  for(const n of m.boxes){ const t=top(n), x=t.x, gc=PART.giftC, go=PART.giftO, gl=PART.giftLid, w=C*0.8, f=w/gc.w, hc=gc.h*f, yb=t.y+2, bx=x-w/2, by=yb-hc, wo=go.w*f, ho=go.h*f, wl=gl.w*f, hl=gl.h*f;
    live+=`<g class="door box" id="door${n}"><g class="dc">${PIMG('giftC',bx,by,w,hc)}</g><g class="do">${PIMG('giftO',x-wo/2,yb-ho,wo,ho)}<g transform="rotate(-28 ${(x-w*0.5).toFixed(1)} ${(by+hc*0.25).toFixed(1)})">${PIMG('giftLid',x-w*1.0,by-hl*0.15,wl*0.9,hl*0.9)}</g></g></g>`;
    live+=`<!--BX${n}-->`; boxRect[n]={x:bx-4,y:by-4,w:w+8,h:hc+6}; }
  { F2_PLAY=true; const R=f2Facs(m,top,PY?((A,B)=>{ const y0=Math.min(A.y,B.y)-C, y1=Math.max(A.y,B.y)+C; return TR[0].t.P.map((q,k)=>[yOf(q.h),WC[k]]).filter(v=>v[0]>y0&&v[0]<y1).map(v=>v[1]); }):(A,B)=>{ const x0=Math.min(A.x,B.x)-C*0.3, x1=Math.max(A.x,B.x)+C*0.3; return TR.filter(b=>{ const xs=b.t.P.flatMap(q=>[X(q.x0),X(q.x1)]).concat([b.x0,b.x0+b.hw*2]); return Math.max(...xs)>x0&&Math.min(...xs)<x1; }).map(b=>b.c); }); st+=R.st; for(const x of R.fa) facArt.push(x); F2_PLAY=false; }
  for(const n in boxRect){ const r=boxRect[n], pad=14; let add='';
    for(const f of facArt){ const up=f.s!=null&&top(f.s).y<top(f.e).y, hi=up?f.s:f.e, lo=up?f.e:f.s; if(f.s!=null&&Math.abs(n-lo)<=1) continue; if((f.s!=null&&Math.abs(n-hi)<=1)||f.pts.some(p=>p.x>r.x-pad&&p.x<r.x+r.w+pad&&p.y>r.y-pad&&p.y<r.y+r.h+pad)) add+=f.art; }
    if(add){ defs+=`<clipPath id="bxc${n}"><rect x="${r.x.toFixed(1)}" y="${r.y.toFixed(1)}" width="${r.w.toFixed(1)}" height="${r.h.toFixed(1)}"/></clipPath>`; live=live.replace(`<!--BX${n}-->`,`<g clip-path="url(#bxc${n})" pointer-events="none">${add}</g>`); } }
  { const px=Math.max(M+C*0.8,Math.min(Wpx-M-C*0.8,UI.entranceX-d0*C*0.9)), S2=C*1.55;
    st+=SIMG(IPNG.sign,px-S2/2,groundY-S2+5,S2,S2); UI.signX=px;
    live+=`<text class="lbl" x="${px}" y="${groundY-S2*0.6+3}" font-size="13" style="fill:#fffcf1;paint-order:stroke;stroke:#6b4423;stroke-width:3px">입구</text>`; UI.signX=px; }
  for(let n=1;n<=100;n++){ const t=top(n), col=n===100?'#ffd56b':n===1?'#bfe6a8':DECADE[Math.floor((n-1)/10)], w=n>=100?28:n>=10?24:18, cy=t.y+gNumDy(n);
    live+=`<rect x="${(t.x-w/2).toFixed(1)}" y="${(cy-8).toFixed(1)}" width="${w}" height="16" rx="8" fill="${col}" stroke="${OUTS}" stroke-width="1.8"/><text class="num" x="${t.x.toFixed(1)}" y="${(cy+0.5).toFixed(1)}" font-size="${n===100?12:13}">${n}</text>`; }
  let front=''; { const p=top(100), cs=28, rt=p.y-C*0.62+3, ty=rt-7, cy=ty-9-cs;
    front+=`<g filter="url(#olC)">${SIMG(IPNG.crown,p.x-cs/2,cy,cs,cs)}</g><text class="lbl" x="${p.x}" y="${ty}" font-size="15" style="paint-order:stroke;stroke:#fffcf1;stroke-width:4px">도착</text>`; }
  const head=`viewBox="0 0 ${Wpx} ${Hpx}" xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink"`;
  { const blk=[]; for(const b of TR) if(!m.pyr) blk.push([b.x0-10,b.x0+b.hw*2+10]); for(const s2 of groundSpans(m)) blk.push(s2); for(const x of GX) blk.push([x-14,x+14]);
    if(entP){ const a=Math.min(entP[0].x,entP[1].x), b=Math.max(entP[0].x,entP[1].x); blk.push([a-C*1.6,b+C*1.6]); }
    const SX0=Math.min(...m.plats.map(q=>X(q.x0)))+6, SX1=Math.max(...m.plats.map(q=>X(q.x1)))-6;
    const free=(a,b)=>a>M+8&&b<Wpx-M-8&&!blk.some(([u,v])=>b>u&&a<v);
    const order=['gp1','gp2','gp3','gp4','gp5','gp6','gp7','horse','duck'].map(k=>[k,drnd()]).sort((p,q)=>p[1]-q[1]).map(v=>v[0]), want=2+Math.floor(drnd()*3); let got=0, g='';
    for(const k of order){ if(got>=want) break; const I=PP[k]||P3[k], w=I.w, h=I.h; const cand=[];
      for(let x=SX0;x+w<SX1;x+=8) if(free(x-10,x+w+10)) cand.push(x);
      if(!cand.length) continue; const x=cand[Math.floor(drnd()*cand.length)], fl=drnd()<0.5;
      g+=fl?`<g transform="translate(${(2*x+w).toFixed(1)} 0) scale(-1 1)">${F2IMG(I,x,groundY-h+4,w,h)}</g>`:F2IMG(I,x,groundY-h+4,w,h); blk.push([x-12,x+w+12]); got++; }
    st=st.replace('%%GPLAY%%',g); }
  st=st.replace('%%GP%%',GP).replace('%%BR%%',BRC);
  if(HART){ HART.svg=`<defs>${defs}</defs>${decorOutside(Wpx,Hpx,m.seed,groundY)}<g>${st}</g>${live}${front}`; return; }
  const sv=`<svg ${head} preserveAspectRatio="xMidYMid meet" role="img" aria-label="놀이터"><defs>${defs}</defs>${decorOutside(Wpx,Hpx,m.seed,groundY)}<g id="static">${st}</g>${live}<g id="toks"></g><g id="front" pointer-events="none">${front}</g></svg>`;
  const old=stage.querySelector(':scope>svg'); if(old) old.remove();
  stage.insertAdjacentHTML('afterbegin',sv);
  UI.svg=stage.querySelector(':scope>svg');
  makeTokens();
  bakeStatic(Wpx,Hpx,m,!/url\(#/.test(live));
}

function bakeStatic(W,H,m,clearDefs){
  if(UI.noBake) return;
  try{
    const svg=UI.svg, g=svg&&svg.querySelector('#static'); if(!g) return;
    const k=Math.min(3,4096/Math.max(W,H),Math.sqrt(16e6/(W*H)));
    const cw=Math.round(W*k), ch=Math.round(H*k);
    const NSX='http://www.w3.org/1999/xlink';
    const root=document.createElementNS(NS,'svg');
    root.setAttributeNS('http://www.w3.org/2000/xmlns/','xmlns:xlink',NSX);
    root.setAttribute('viewBox',`0 0 ${W} ${H}`); root.setAttribute('width',cw); root.setAttribute('height',ch);
    const d0=svg.querySelector('defs'); if(d0) root.appendChild(d0.cloneNode(true));
    root.appendChild(g.cloneNode(true));
    const str=new XMLSerializer().serializeToString(root);
    const url=URL.createObjectURL(new Blob([str],{type:'image/svg+xml;charset=utf-8'})), img=new Image();
    img.onload=()=>{
      try{
        const cv=document.createElement('canvas'); cv.width=cw; cv.height=ch;
        cv.getContext('2d').drawImage(img,0,0,cw,ch); URL.revokeObjectURL(url);
        cv.toBlob(b=>{ if(!b||UI.map!==m) return; const u=URL.createObjectURL(b);
          const g2=UI.svg&&UI.svg.querySelector('#static'); if(!g2) return;
          if(UI.bakeURL) URL.revokeObjectURL(UI.bakeURL); UI.bakeURL=u;
          g2.innerHTML='';
          const im=document.createElementNS(NS,'image');
          im.setAttribute('href',u); im.setAttributeNS(NSX,'xlink:href',u);
          im.setAttribute('x',0); im.setAttribute('y',0); im.setAttribute('width',W); im.setAttribute('height',H);
          im.setAttribute('preserveAspectRatio','none');
          g2.appendChild(im); g2.setAttribute('data-baked','1'); if(typeof dayBaked==='function') dayBaked(u,W,H);
          if(clearDefs){ const d=UI.svg.querySelector('defs'); if(d) d.innerHTML=''; }
        },'image/png');
      }catch(e){ console.log('bake fail',e&&e.message); }
    };
    img.onerror=()=>{ URL.revokeObjectURL(url); UI.noBake=true; };
    img.src=url;
  }catch(e){ console.log('bake fail',e&&e.message); }
}
function drawBoard(){ drawBoard0(); if(typeof placeSky==='function') placeSky(); if(typeof dayInit==='function') dayInit(); }
function drawBoard0(){ if(UI.map&&UI.map.theme==='play') drawBoardPlay2(); else drawBoardForest2(); }
function redrawBoard(){
  if(!UI.game||!UI.map) return;
  drawBoard();
  UI.game.P.forEach(p=>{ const t=UI.tok[p.i], w=worldOf(p); t.x=w.x; t.y=w.y; t.s=p.pos>0?1:0.8; });
  paintTokens(); renderHud();
}
function benchCenter(){ const W=UI.vb.W; return {x:Math.max(M+70,Math.min(W-M-70,UI.entranceX)), y:UI.L.groundY+C*0.85}; }
function benchXY(i){
  const g=UI.game, c=benchCenter();
  const at=g.P.filter(q=>q.pos<=0); let k=at.indexOf(g.P[i]); if(k<0) k=i;
  const n=Math.max(1,at.length);
  return {x:c.x+(k-(n-1)/2)*32*TOK_K, y:c.y};
}
function worldOf(p){ if(p.pos<=0) return benchXY(p.i); const t=UI.L.top(Math.min(100,p.pos)); return {x:t.x,y:t.y-17-(TOK_K-1)*10}; }
const TOK_K=1.3;
function paintTokens(){ for(const t of UI.tok){ const s=t.s*TOK_K, x=t.x+(t.ox||0); t.el.setAttribute('transform',`translate(${x.toFixed(1)} ${t.y.toFixed(1)}) scale(${(t.sx!=null&&t.sx!==1)||(t.sy!=null&&t.sy!==1)?(s*(t.sx??1)).toFixed(3)+' '+(s*(t.sy??1)).toFixed(3):s.toFixed(3)})`); } }
function spreadTok(dt){
  const g=UI.game; if(!g||!UI.tok||!UI.tok.length||!UI.L) return;
  const grp={};
  g.P.forEach(p=>{ const t=UI.tok[p.i]; if(!t) return; t._k=null;
    if(p.pos>0){ const w=worldOf(p); if(Math.abs(t.x-w.x)<0.5&&Math.abs(t.y-w.y)<0.5){ t._k=p.pos; (grp[p.pos]=grp[p.pos]||[]).push(p.i); } } });
  const kk=1-Math.exp(-dt/110); let ch=false;
  g.P.forEach(p=>{ const t=UI.tok[p.i]; if(!t) return; let tx=0;
    if(t._k!=null){ const a=grp[t._k], n=a.length; if(n>1) tx=(a.indexOf(p.i)-(n-1)/2)*Math.min(18,44/(n-1)); }
    const o=t.ox||0; if(o===tx) return; t.ox=Math.abs(tx-o)<0.1?tx:o+(tx-o)*kk; ch=true; });
  if(ch) paintTokens();
}
function unSpread(t){ if(t&&t.ox){ t.x+=t.ox; t.ox=0; } }

// ---- 카메라 ----
function stageSize(){ return {w:stage.clientWidth||360, h:stage.clientHeight||640}; }
function widthFor(z){
  const {w:sw,h:sh}=stageSize(), W=UI.vb.W, H=UI.vb.H;
  const fit=Math.max(W, H*sw/sh);
  if(z==='fit') return fit;
  const ms=Math.min(sw,sh), n0=fit*ms/(sw*C), zi=Math.max(1,Math.min(3,UI.zl||1)), n=n0<=ZEND?n0:n0*Math.pow(ZEND/n0,zi/3);
  return Math.min(sw*C*n/ms,fit);
}
function aimCamera(){
  if(!UI.vb) return;
  if(UI.fit){ UI.tgt.w=widthFor('fit'); UI.tgt.x=UI.vb.W/2; UI.tgt.y=UI.vb.H/2; return; }
  UI.tgt.w=widthFor(UI.zoom);
  if(UI.follow!=null){ const t=UI.tok[UI.follow]; UI.tgt.x=t.x; UI.tgt.y=t.y-(UI.zoom==='close'?12:28); }
}
function clampCam(c){
  const {w:sw,h:sh}=stageSize(), W=UI.vb.W, H=UI.vb.H, h=c.w*sh/sw;
  const ex=UI.camSlack||0;
  if(c.w>=W) c.x=W/2; else c.x=Math.max(c.w/2-20-ex,Math.min(W-c.w/2+20+ex,c.x));
  if(h>=H) c.y=H/2; else c.y=Math.max(h/2-90,Math.min(H-h/2+40,c.y));
}
let last=performance.now();
function frame(now){
  const dt=Math.min(64,now-last); last=now;
  if(UI.vb&&UI.svg){
    if(Date.now()>UI.manualUntil) aimCamera();
    clampCam(UI.tgt);
    const k=1-Math.exp(-dt/(UI.skip?90:170));
    UI.cam.x+=(UI.tgt.x-UI.cam.x)*k; UI.cam.y+=(UI.tgt.y-UI.cam.y)*k; UI.cam.w+=(UI.tgt.w-UI.cam.w)*k;
    const {w:sw,h:sh}=stageSize(), h=UI.cam.w*sh/sw;
    const vb=`${(UI.cam.x-UI.cam.w/2).toFixed(1)} ${(UI.cam.y-h/2).toFixed(1)} ${UI.cam.w.toFixed(1)} ${h.toFixed(1)}`;
    if(UI.svg.getAttribute('viewBox')!==vb) UI.svg.setAttribute('viewBox',vb);
    UI.view=`${vb} ${sw} ${sh} ${UI.rot} ${UI.k}`;
    spreadTok(dt); placeBubbles(sw,sh,h); placeODice(sw,sh,h); dayFrame(now);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
let drag=null;
const PTS=new Map(); let pinch=null;
const rotXY=(dx,dy)=>UI.rot?[dy,-dx]:[dx,dy];
const pinchGeo=()=>{ const [a,b]=[...PTS.values()]; return {d:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2}; };
stage.addEventListener('pointerdown',e=>{
  if(UI.eatTap!=null&&UI.eatTap===e.pointerId){ UI.eatTap=null; drag=null; return; }
  if(e.target.closest('#dock,#dice,#topright,#zoom,#card,#overlay,#overlay2,#mine,#hud .chip,#btnSpd,#askpop,#tlog,#tlBtn,#held')) return;
  if(e.pointerType==='touch'){ PTS.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(PTS.size>=2){ drag=null; if(PTS.size===2&&UI.vb&&!document.body.classList.contains('opening')){ const g=pinchGeo(); pinch={d:Math.max(20,g.d),x:g.x,y:g.y}; } return; }
    if(pinch) return; }
  const tk=e.target.closest('.tok');
  const inR=el=>{ if(!el||el.hidden) return false; const r=el.getBoundingClientRect(); return r.width>0&&e.clientX>=r.left-8&&e.clientX<=r.right+8&&e.clientY>=r.top-8&&e.clientY<=r.bottom+8; };
  const onDice=diceEl.classList.contains('tap')&&(inR(dicebox)||inR(dicelbl));
  drag={x:e.clientX,y:e.clientY,moved:false,tok:tk&&!onDice?+tk.id.slice(3):null,onDice};
});
stage.addEventListener('pointermove',e=>{
  if(PTS.has(e.pointerId)){ const p=PTS.get(e.pointerId); p.x=e.clientX; p.y=e.clientY; }
  if(pinch){ if(PTS.size<2||!UI.vb) return;
    const g=pinchGeo(), k=UI.cam.w/stageSize().w, [dx,dy]=rotXY(g.x-pinch.x,g.y-pinch.y);
    if(!UI.fit){ UI.tgt.x-=dx*k; UI.tgt.y-=dy*k; UI.cam.x-=dx*k; UI.cam.y-=dy*k; }
    pinch.x=g.x; pinch.y=g.y; UI.manualUntil=Date.now()+2500;
    const r=g.d/pinch.d;
    if(r>=1.3&&UI.zl<ZN.length-1){ setZoomLevel(UI.zl+1); pinch.d=g.d; } else if(r<=1/1.3&&UI.zl>0){ setZoomLevel(UI.zl-1); pinch.d=g.d; }
    else if(r>=1.3||r<=1/1.3) pinch.d=g.d;
    return; }
  if(!drag||!UI.vb) return;
  let [dx,dy]=rotXY(e.clientX-drag.x,e.clientY-drag.y);
  if(!drag.moved&&Math.hypot(dx,dy)<8) return;
  drag.moved=true; drag.x=e.clientX; drag.y=e.clientY;
  const k=UI.cam.w/stageSize().w;
  UI.tgt.x-=dx*k; UI.tgt.y-=dy*k; UI.cam.x-=dx*k; UI.cam.y-=dy*k; UI.manualUntil=Date.now()+2500;
});
const ptEnd=e=>{ PTS.delete(e.pointerId); if(pinch){ if(PTS.size===0) pinch=null; drag=null; return true; } return false; };
for(const ev of ['pointerup','pointercancel']) addEventListener(ev,e=>setTimeout(()=>{ PTS.delete(e.pointerId); if(!PTS.size) pinch=null; },0),true);
stage.addEventListener('pointerup',e=>{
  if(ptEnd(e)) return;
  if(drag&&!drag.moved){
    const g=UI.game;
    if(UI.profI!=null) hideProfile();
    else if(UI.cardTap) UI.cardTap();
    else if(drag.onDice&&UI.rollTap) UI.rollTap();
    else if(drag.tok!=null&&g&&g.P[drag.tok]) showProfile(drag.tok);
  }
  drag=null;
});
stage.addEventListener('pointercancel',e=>{ ptEnd(e); drag=null; });
{ let acc=0, last=0;
  stage.addEventListener('wheel',e=>{ if(!UI.vb) return;
    if(e.ctrlKey){ e.preventDefault(); if(document.body.classList.contains('opening')) return; const now=performance.now(); if(now-last>400) acc=0; last=now; acc+=e.deltaY;
      if(acc<=-60){ acc=0; setZoomLevel(UI.zl+1); } else if(acc>=60){ acc=0; setZoomLevel(UI.zl-1); } return; }
    UI.tgt.y+=e.deltaY*UI.cam.w/stageSize().w; UI.manualUntil=Date.now()+2500; },{passive:false}); }

// ---- 움직임 ----
function tween(ms, fn){
  const g=UI.game, dur=Math.max(1,ms*speed()); let t0=performance.now(), lastT=t0;
  return new Promise((res,rej)=>{
    function f(now){ if(g.dead){rej(ABORT);return;} if(hooks.paused()){ t0+=now-lastT; lastT=now; requestAnimationFrame(f); return; } lastT=now; const t=Math.min(1,(now-t0)/dur); fn(t); paintTokens(); if(t<1) requestAnimationFrame(f); else res(); }
    requestAnimationFrame(f);
  });
}
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const easeIn=t=>t*t;
function findSlide(a,b){ return UI.map.list.find(f=>f.t==='S'&&((f.s===a&&f.e===b)||(f.s===b&&f.e===a))); }
async function moveTok(p, from, to, kind, extra){
  unSpread(UI.tok[p.i]);
  const t=UI.tok[p.i], A={x:t.x,y:t.y,s:t.s}, B=worldOf(p), sB=p.pos>0?1:0.8;
  if(kind==='step'){
    if(extra&&extra.left!=null){ t.cnt.style.display=''; t.cntT.textContent=extra.left+1; sfx('step',extra.left); }
    const hop=Math.abs(B.y-A.y)>20?22:16;
    await tween(Math.abs(B.y-A.y)>20?420:340,k=>{ const e=ease(k); t.x=A.x+(B.x-A.x)*e; t.y=A.y+(B.y-A.y)*e-Math.sin(Math.PI*k)*hop; t.s=A.s+(sB-A.s)*e; });
    if(extra&&extra.left===0) t.cnt.style.display='none';
  }else if(kind==='slide'||kind==='slideRev'){
    const f=findSlide(from,to), sc=f&&f.scr, rev=kind==='slideRev', P0=rev?sc.b:sc.a, P2=rev?sc.a:sc.b, Q=sc.q;
    const dur=Math.min(1500,700+Math.hypot(P2.x-P0.x,P2.y-P0.y)*1.6);
    sfx(kind==='slide'?'slideDown':'slideUp', dur*speed());
    await tween(dur,k=>{ const e=rev?ease(k):easeIn(k), u=1-e; t.x=u*u*P0.x+2*u*e*Q.x+e*e*P2.x; t.y=u*u*P0.y+2*u*e*Q.y+e*e*P2.y; t.s=1; });
  }else if(kind==='ladder'||kind==='ladderRev'){
    const dur=Math.min(1400,600+Math.hypot(B.x-A.x,B.y-A.y)*1.8);
    sfx(kind==='ladder'?'climb':'ladderDown', dur*speed());
    await tween(dur,k=>{ const e=ease(k); t.x=A.x+(B.x-A.x)*e+Math.sin(k*Math.PI*10)*2; t.y=A.y+(B.y-A.y)*e; });
  }else if(kind==='cushionUp'){
    sfx('pogo'); const n=Math.max(3,Math.round(Math.hypot(B.x-A.x,B.y-A.y)/48));
    await tween(Math.min(1500,500+n*170),k=>{ const e=ease(k); t.x=A.x+(B.x-A.x)*e; t.y=A.y+(B.y-A.y)*e-Math.abs(Math.sin(Math.PI*k*n))*14; t.s=A.s+(sB-A.s)*e; });
  }else if(kind==='cushionDown'){
    const dur=Math.min(1300,600+Math.hypot(B.x-A.x,B.y-A.y)*1.4); sfx('slideDown',dur*speed());
    await tween(dur,k=>{ const e=easeIn(k); t.x=A.x+(B.x-A.x)*e+Math.sin(k*Math.PI*8)*3; t.y=A.y+(B.y-A.y)*e-Math.abs(Math.sin(k*Math.PI*4))*5; t.s=A.s+(sB-A.s)*e; });
  }else if(kind==='pogo'){
    sfx('pogo'); const pd=Math.hypot(B.x-A.x,B.y-A.y), ph=Math.max(3,Math.round(pd/(C*1.6)));
    await tween(Math.min(1800,950+Math.max(0,pd-C*3)*0.9),k=>{ const e=ease(k); t.x=A.x+(B.x-A.x)*e; t.y=A.y+(B.y-A.y)*e-Math.abs(Math.sin(Math.PI*k*ph))*26*(1-k*0.5); t.s=A.s+(sB-A.s)*e; });
  }else if(kind==='pole'){
    sfx('pole');
    const mid={x:A.x+(B.x-A.x)*0.15,y:A.y};
    await tween(260,k=>{ const e=ease(k); t.x=A.x+(mid.x-A.x)*e; t.y=A.y-Math.sin(Math.PI*k)*8; });
    await tween(Math.min(900,350+Math.abs(B.y-A.y)*1.2),k=>{ const e=easeIn(k); t.x=mid.x+(B.x-mid.x)*e; t.y=mid.y+(B.y-mid.y)*e; t.s=A.s+(sB-A.s)*e; });
  }else if(kind==='train'){
    sfx('chuff');
    await tween(Math.min(1600,500+Math.hypot(B.x-A.x,B.y-A.y)*1.4),k=>{ const e=ease(k); t.x=A.x+(B.x-A.x)*e; t.y=A.y+(B.y-A.y)*e-Math.abs(Math.sin(Math.PI*k*8))*5; t.s=A.s+(sB-A.s)*e; });
  }else if(kind==='knock'){
    sfx('boing');
    await tween(420,k=>{ const e=ease(k); t.x=A.x+(B.x-A.x)*e+Math.sin(k*Math.PI*6)*4*(1-k); t.y=A.y+(B.y-A.y)*e-Math.sin(Math.PI*k)*10; t.s=A.s+(sB-A.s)*e; });
  }else{
    const h=Math.min(140,40+Math.hypot(B.x-A.x,B.y-A.y)*0.3);
    await tween(900,k=>{ const e=ease(k); t.x=A.x+(B.x-A.x)*e; t.y=A.y+(B.y-A.y)*e-Math.sin(Math.PI*k)*h; t.s=A.s+(sB-A.s)*e; });
  }
  t.x=B.x; t.y=B.y; t.s=sB; paintTokens();
  if(!(extra&&extra.noLand)) await landFx(p,kind,from,to);
  await settleBench(p);
}
async function landFx(p,kind,from,to){
  if(TURBO||UI.skip||p.pos<=0) return;
  const up=kind==='ladder'||kind==='cushionUp'||kind==='pogo'||kind==='slideRev'||(kind==='fly'&&to>from);
  const down=kind==='slide'||kind==='cushionDown'||kind==='pole'||kind==='ladderRev'||(kind==='fly'&&to<from);
  const t=UI.tok[p.i];
  if(up){ fxBurst(t.el,'star',['#ffd54a','#ffffff','#f6b73c'],6,0.85); await hopTok(t,12); }
  else if(down){ fxDust(t.el,1); await squashTok(t); }
  else if(kind==='knock') fxDust(t.el,0.7);
}
async function hopTok(t,hgt){
  if(FX_OFF) return; const y0=t.y;
  try{ await tween(320,k=>{ const q=Math.sin(Math.PI*k); t.y=y0-q*hgt; t.sy=1+0.08*q; t.sx=1-0.06*q; }); }
  finally{ t.y=y0; t.sx=1; t.sy=1; paintTokens(); }
}
async function squashTok(t){
  if(FX_OFF) return; const y0=t.y;
  try{ await tween(420,k=>{ const q=k<0.55?Math.sin(Math.PI*k/0.55):-0.15*Math.sin(Math.PI*(k-0.55)/0.45); t.sy=1-0.3*q; t.sx=1+0.2*q; t.y=y0+10*t.s*(1-t.sy); }); }
  finally{ t.y=y0; t.sx=1; t.sy=1; paintTokens(); }
}
function fxDust(el,sc){
  if(FX_OFF||!el||!el.getBoundingClientRect) return; const r=el.getBoundingClientRect(); if(!r.width) return;
  const cx=r.left+r.width/2, cy=r.bottom-r.height*0.1;
  for(let k=0;k<8;k++){
    const d=document.createElement('i'); d.className='fxp dust'; const sz=Math.max(7,r.width*0.2)*sc*(0.7+Math.random()*0.6);
    d.style.width=d.style.height=sz+'px'; d.style.background=['#e8d9b5','#d6c193','#f3ead2'][k%3]; document.body.appendChild(d);
    const side=k%2?1:-1, dx=side*r.width*(0.35+Math.random()*0.5)*sc, dy=-r.height*(0.04+Math.random()*0.16)*sc;
    d.animate([{transform:`translate(${cx-sz/2}px,${cy-sz/2}px) scale(.4)`,opacity:.9},{transform:`translate(${cx-sz/2+dx}px,${cy-sz/2+dy}px) scale(1.3)`,opacity:0}],{duration:520+Math.random()*200,easing:'ease-out',fill:'both'}).onfinish=()=>d.remove();
  }
}
async function settleBench(except){
  const moving=UI.game.P.filter(q=>q.pos<=0&&q!==except);
  if(!moving.length) return;
  const from=moving.map(q=>({...UI.tok[q.i]})), to=moving.map(q=>benchXY(q.i));
  if(moving.every((q,k)=>Math.abs(from[k].x-to[k].x)<0.5)) return;
  await tween(220,k=>{ moving.forEach((q,j)=>{ const t=UI.tok[q.i]; t.x=from[j].x+(to[j].x-from[j].x)*k; t.y=from[j].y+(to[j].y-from[j].y)*k; }); });
}
function bringFront(p){ const el=UI.tok[p.i].el; el.parentNode.appendChild(el); }
function swapMark(q){ if(TURBO) return; const el=UI.tok[q.i].el; fxRing(el,SEAT[q.i],1.15); setTimeout(()=>fxRing(el,SEAT[q.i],1.15),260); }
function landMark(q){ if(TURBO) return; const el=UI.tok[q.i].el; fxRing(el,SEAT[q.i],1); fxBurst(el,'star',[SEAT[q.i],'#ffffff','#ffd54a'],7,0.9); }
async function flyAll(moves){
  moves.forEach(([q])=>unSpread(UI.tok[q.i]));
  const quick=TURBO||UI.skip; if(!quick) sfx(moves.length>2?'whirlGo':'swish');
  let lay=UI.svg.querySelector('#trails');
  if(!lay){ lay=document.createElementNS(NS,'g'); lay.id='trails'; const tg=UI.svg.querySelector('#toks'); tg.parentNode.insertBefore(lay,tg); }
  const tr=quick?[]:moves.map(([q])=>{ const pa=document.createElementNS(NS,'path'); pa.setAttribute('fill','none'); pa.setAttribute('stroke',SEAT[q.i]); pa.setAttribute('stroke-width','9'); pa.setAttribute('stroke-linecap','round'); pa.setAttribute('stroke-linejoin','round'); pa.setAttribute('stroke-opacity','.5'); lay.appendChild(pa); return {q,pa,pts:[]}; });
  let on=true; const draw=()=>{ for(const o of tr){ const t=UI.tok[o.q.i]; o.pts.push(`${t.x.toFixed(1)} ${(t.y-12).toFixed(1)}`); o.pa.setAttribute('d','M'+o.pts.join(' L')); } if(on) requestAnimationFrame(draw); };
  if(tr.length) draw();
  moves.forEach(([q])=>bringFront(q));
  try{ await Promise.all(moves.map(([q,f,t])=>moveTok(q,f,t,'fly',{noLand:true}))); }
  finally{ on=false;
    for(const o of tr){ if(FX_OFF){ setTimeout(()=>o.pa.remove(),700); continue; } const an=o.pa.animate([{opacity:1},{opacity:0}],{duration:700,delay:250,easing:'ease-in',fill:'both'}); an.onfinish=()=>o.pa.remove(); } }
}
async function spinAll(ps){
  sfx('whirl');
  if(FX_OFF){ await UI.game.sleep(500); return; }
  const ts=ps.map(q=>UI.tok[q.i]);
  try{ await tween(700,k=>{ const c=Math.cos(k*Math.PI*4); ts.forEach(t=>{ t.sx=Math.abs(c)<0.08?(c<0?-0.08:0.08):c; }); }); }
  finally{ ts.forEach(t=>{ t.sx=1; }); paintTokens(); }
}

// ---- 왼쪽 위 순위 칩 ----
function renderHud(){
  const g=UI.game; if(!g) return;
  if(!hud.childElementCount){ for(const p of g.P){ const d=document.createElement('div'); d.className='chip'; d.id='chip'+p.i; d.style.setProperty('--s',SEAT[p.i]); d.setAttribute('role','button'); d.addEventListener('click',e=>{ e.stopPropagation(); if(UI.profI===p.i&&UI.profTap) hideProfile(); else{ showProfile(p.i); UI.profTap=true; } });
      d.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse'){ showProfile(p.i); UI.profTap=false; } }); d.addEventListener('pointerleave',e=>{ if(e.pointerType==='mouse') hideProfile(); }); hud.appendChild(d); }
    if(g.mode==='wolf') hud.insertAdjacentHTML('beforeend',iceChip(0)); }
  if(g.mode==='wolf'){ const c=hud.querySelector('.chip.ice'), n=iceN(g), o=+(c.dataset.n||0); if(n!==o){ c.dataset.n=n; c.querySelector('span').textContent=`얼음 (${n}/3)`; c.classList.toggle('dp',n>=2);
      c.classList.remove('up','dn'); void c.offsetWidth; c.classList.add(n>o?'up':'dn'); } }
  g.ranks().forEach((p,k)=>{
    const d=document.getElementById('chip'+p.i);
    const started=g.P.some(q=>q.pos>0), rk=p.wolf?'술래':g.mode==='wolf'?'':started?(k+1)+'<small>등</small>':'';
    const html=`<span class="f">${p.face}${p.human?'<span class="me" aria-label="나">나</span>':''}</span>${rk?`<span class="rk">${rk}</span>`:''}<span class="nm">${p.name}</span>`;
    if(d.dataset.base!==html){ d.dataset.base=html; d.innerHTML=html; }
    d.style.order=String(UI.ordered&&g.order?g.order.indexOf(p.i):p.i); d.style.setProperty('--s',SEAT[p.i]); d.classList.toggle('low',k>=2); d.classList.toggle('cur',g.cur===p.i); d.classList.toggle('frozen',!!p.frozen); d.classList.toggle('wolf',!!p.wolf);
  });
  g.P.forEach(p=>{ const t=UI.tok[p.i]; if(t){ t.el.classList.toggle('cur',g.cur===p.i); t.el.classList.toggle('frozen',!!p.frozen); t.el.classList.toggle('shield',!!p.shield&&!p.frozen); } });
  renderMine(); fitMine(); fitHudRow(); renderHeld();
  if(UI.profI!=null) showProfile(UI.profI,true);
}
const iceN=g=>g.kids().filter(p=>p.frozen).length;
function showProfile(i,refresh){
  const g=UI.game; if(!g||!g.P[i]||(refresh&&UI.profI==null)) return;
  const p=g.P[i], s=UI.stats[i]||{frozen:0,rescue:0,catch:0}, held=heldOf(p), chip=$('chip'+i); if(!chip) return;
  let el=hud.querySelector('.peek'); if(!el){ el=document.createElement('div'); el.className='peek'; hud.appendChild(el); }
  el.style.setProperty('--s',SEAT[i]); el.style.left=chip.offsetLeft+'px'; UI.profI=i;
  el.innerHTML=(held.length?'':'<div class="pt">카드가 없어요</div>')
    +held.map(h=>`<div class="hr"><span class="mc f-${h.fam}">${h.face}</span><div><b>${h.name}</b><small>${h.tip.replace(/<br>/g,' ')}</small></div></div>`).join('')
    +(g.mode==='wolf'?`<div class="hr"><small>${p.wolf?`${FI('ice')} 잡음 ${s.catch}`:`${FI('ice')} 얼음 ${s.frozen} · 땡 해 줌 ${s.rescue}`}</small></div>`:'');
}
function hideProfile(){ const el=hud.querySelector('.peek'); if(el) el.remove(); UI.profI=null; UI.profTap=false; }

function heldOf(p){
  const out=[];
  if(p.hand) p.hand.forEach((c,i)=>out.push({k:'h'+i+c.id,i,face:c.face,name:c.name,fam:FAM[c.id]||'hold',tip:esc(c.desc)}));
  if(p.pad) out.push({k:'pad',face:FI('pad'),name:'찰떡',fam:'hold',tip:'미끄럼틀<br>한 번 막기'});
  if(p.frog) out.push({k:'frog',face:FI('frog'),name:'청개구리',fam:'hold',tip:'사다리·미끄럼틀<br>거꾸로'});
  if(p.next) out.push({k:'next'+p.next,face:FI(p.next==='run'?'zip':p.next==='high'?'tower':'bridge'),name:p.next==='run'?'씽씽이':p.next==='high'?'성큼성큼':'엉금엉금',fam:'next',tip:p.next==='run'?'다음 차례<br>두 개 더하기':p.next==='high'?'다음 차례<br>큰 쪽':'다음 차례<br>작은 쪽'});
  return out;
}
function renderMine(){
  const g=UI.game, el=$('mine'); if(!g){ el.hidden=true; return; }
  const H=g.P.find(x=>x.human), list=heldOf(H);
  el.hidden=!list.length||g.over; fitMine();
  const key=list.map(h=>h.k).join(','); if(el.dataset.k===key) return;
  const old=new Set((el.dataset.k||'').split(',')); el.dataset.k=key;
  el.innerHTML=`<span class="lbl">내 카드</span><div class="row">`+list.map(h=>`<div class="hc f-${h.fam}${old.has(h.k)?'':' new'}"><b>${h.face}</b>${h.name}<small>${h.tip}</small></div>`).join('')+`</div>`;
}
// ---- 말 ----
UI.tq=[]; UI.tNext=0; UI.tT=0;
const TALK_GRP=3, TALK_GRP_GAP=1.3;
function nextTalk(){ const x=UI.tq.shift(), xs=[x]; while(x.grp&&xs.length<TALK_GRP&&UI.tq.length&&UI.tq[0].grp===x.grp&&!xs.some(y=>y.p===UI.tq[0].p)) xs.push(UI.tq.shift());
  if(xs.length===1){ showTalk(x.p,x.line,0,1,x.grp); return; }
  xs.forEach((y,k)=>showTalk(y.p,y.line,k,xs.length,y.grp)); UI.tNext=performance.now()+TALK_GAP*TALK_GRP_GAP*tsp(); }
const TALK_GAP=850, TALK_BUB=2;
function tsp(){ return Math.max(0.35,speed()); }
function speak(lines,cont){
  if(!cont){ for(const x of UI.tq) logPush({i:x.p.i,line:x.line,grp:x.grp}); UI.tq=[]; }
  for(const l of lines) UI.tq.push(l);
  if(!UI.tT&&performance.now()>=UI.tNext&&UI.tq.length) nextTalk();
  pumpTalk();
}
function pumpTalk(){
  if(UI.tT||!UI.tq.length) return;
  UI.tT=setTimeout(()=>{
    UI.tT=0; const g=UI.game; if(!g||g.dead){ UI.tq=[]; return; }
    if(UI.tq.length) nextTalk();
    pumpTalk();
  }, Math.max(0,UI.tNext-performance.now()));
}
function showTalk(p,line,stag,many,grp){
  const now=performance.now(), ms=Math.round(Math.max(1800,3000*Math.max(0.6,speed())));
  UI.tNext=now+TALK_GAP*tsp();
  UI.said[p.i]={line,ms,start:now}; logPush({i:p.i,line,grp});
  const live=Object.keys(UI.bub).filter(k=>+k!==p.i&&UI.bub[k].until>now).sort((a,b)=>UI.bub[a].until-UI.bub[b].until);
  while(live.length>=Math.max(UI.bubMax||TALK_BUB,many||1)){ const o=UI.bub[live.shift()]; o.until=now; o.el.style.opacity='0'; }
  let b=UI.bub[p.i];
  if(!b){ const el=document.createElement('div'); el.className='bubble'; bubbles.appendChild(el); b=UI.bub[p.i]={el,until:0}; }
  b.el.innerHTML=`<span class="who">${p.face}</span>${esc(line)}`;
  b.el.style.opacity='1'; b.until=now+ms; b.off=null; b.on=false; b.stag=stag||0;
}
function bubbleKeep(){
  const out=[], a=appEl.getBoundingClientRect();
  const add=el=>{ if(!el||el.hidden||getComputedStyle(el).visibility==='hidden') return; const r=el.getBoundingClientRect(); if(r.width<1||r.height<1) return;
    let s; if(!UI.rot) s={l:r.left-a.left,t:r.top-a.top,r:r.right-a.left,b:r.bottom-a.top};
    else s={l:r.top-a.top,t:a.right-r.right,r:r.bottom-a.top,b:a.right-r.left};
    out.push({l:s.l-4,t:s.t-4,r:s.r+4,b:s.b+4}); };
  add($('topright')); hud.querySelectorAll('.chip').forEach(add);
  ['zoom','btnSpd','mine','dock'].forEach(id=>add($(id)));
  return out;
}
function placeBubbles(sw,sh,vh){
  const now=performance.now(), vx=UI.cam.x-UI.cam.w/2, vy=UI.cam.y-vh/2, k=sw/UI.cam.w, used=[];
  let keep=null;
  const row=UI.oRow&&UI.game?UI.game.P.filter(q=>q.pos<=0).map(q=>q.i).sort((a,b)=>UI.tok[a].x-UI.tok[b].x):null;
  for(const i in UI.bub){
    const b=UI.bub[i];
    let show=now<=b.until, off=false, x=0, y=0;
    const t=UI.tok[i];
    if(show&&t){ x=(t.x-vx)*k; y=(t.y-vy)*k-26*k*t.s*TOK_K-12; x+=(t.ox||0)*k; off=x<0||x>sw||y<20||y>sh; }
    else if(show) off=true;
    if(!show||off){ b.el.style.opacity='0'; b.on=false; continue; }
    b.el.style.opacity='1';
    if(!keep) keep=bubbleKeep();
    const bw=b.el.offsetWidth, bh=b.el.offsetHeight, M=6;
    const hit=(L,T,o)=>L<o.r&&L+bw>o.l&&T<o.b&&T+bh>o.t;
    const fits=(L,T)=>!keep.some(o=>hit(L,T,o))&&!used.some(o=>hit(L,T,o));
    const cx=L=>Math.max(M,Math.min(sw-M-bw,L)), cy=T=>Math.max(M,Math.min(sh-M-bh,T));
    const lift=(row&&row.indexOf(+i)%2===1?bh+6:0)+(b.stag%2===1?bh+6:0);
    let L=cx(x-bw/2), T=cy(y-bh-lift);
    if(fits(L,T)){
      if(b.off){ if(!b.freeAt) b.freeAt=now; const L2=cx(L+b.off[0]), T2=cy(T+b.off[1]);
        if(now-b.freeAt<600&&fits(L2,T2)){ L=L2; T=T2; } else { b.off=null; b.freeAt=0; } }
    }else{
      b.freeAt=0;
      let best=null;
      if(b.off){ const L2=cx(L+b.off[0]), T2=cy(T+b.off[1]); if(fits(L2,T2)) best=[L2,T2]; }
      for(let d=8; d<=Math.max(sw,sh)&&!best; d+=8)
        for(const [dx,dy] of [[0,-d],[-d,0],[d,0],[0,d],[-d,-d],[d,-d],[-d,d],[d,d]]){ const L2=cx(L+dx), T2=cy(T+dy); if(fits(L2,T2)){ best=[L2,T2]; break; } }
      if(best){ b.off=[best[0]-L,best[1]-T]; L=best[0]; T=best[1]; }
    }
    used.push({l:L-4,t:T-4,r:L+bw+4,b:T+bh+4});
    if(!b.on||b.L==null){ b.L=L; b.T=T; } else { const dx=L-b.L, dy=T-b.T; if(Math.hypot(dx,dy)>20){ b.L=cx(b.L+dx*0.3); b.T=cy(b.T+dy*0.3); } else { b.L=L; b.T=T; } }
    b.on=true;
    const mid=b.L+bw/2;
    b.el.style.setProperty('--tx',(x-mid).toFixed(0)+'px');
    b.el.classList.toggle('far',Math.abs(b.T+bh-y)>14||Math.abs(x-mid)>bw/2-12);
    b.el.style.transform=`translate(${b.L.toFixed(0)}px,${b.T.toFixed(0)}px)`;
  }
}

// ---- 순서 정하기 주사위 ----
function oDie(i){
  UI.odie=UI.odie||{}; let d=UI.odie[i];
  if(!d){ const el=document.createElement('div'); el.className='odie';
    el.innerHTML=`<div class="odd">${use3D()?die3HTML(1+Math.floor(Math.random()*6),i<4?i:4):dieHTML(1+Math.floor(Math.random()*6),'',i)}</div><span class="orank"></span>`;
    bubbles.appendChild(el); if(use3D()) d3paint(el);
    d=UI.odie[i]={el,box:el.firstElementChild,rk:el.lastElementChild}; }
  return d;
}
function oDiceClear(){ if(!UI.odie) return; for(const k in UI.odie){ const el=UI.odie[k].el; el.classList.add('out'); setTimeout(()=>el.remove(),350); } UI.odie=null; }
function placeODice(sw,sh,vh){
  if(!UI.odie) return;
  const vx=UI.cam.x-UI.cam.w/2, vy=UI.cam.y-vh/2, k=sw/UI.cam.w, z=Math.max(22,Math.min(60,24*k*0.8*TOK_K));
  for(const i in UI.odie){ const t=UI.tok[i], d=UI.odie[i]; if(!t) continue;
    const x=(t.x-vx)*k, y=(t.y-vy)*k+(18*(t.s||0.8)*TOK_K+3)*k;
    d.el.style.setProperty('--dz',z.toFixed(0)+'px'); d.el.style.transform=`translate(${(x-z/2).toFixed(0)}px,${y.toFixed(0)}px)`; }
}

// ---- 알림, 카드, 주사위, 버튼 ----
let promptT=0;
function fitPrompt(){ const sw=prompt.scrollWidth, cw=prompt.clientWidth; if(cw>0&&sw>cw+1){ const fs=parseFloat(getComputedStyle(prompt).fontSize)||19; prompt.style.fontSize=Math.max(12,Math.floor(fs*cw/sw*0.97))+'px'; } }
function showPrompt(t,ms,cls){ prompt.classList.remove('count','multi','ask'); if(cls) prompt.classList.add(...cls.split(' ')); prompt.innerHTML=t; prompt.style.fontSize=''; prompt.classList.add('on'); fitPrompt(); clearTimeout(promptT); promptT=setTimeout(()=>prompt.classList.remove('on'),(ms||1500)*Math.max(0.5,speed())); }
async function cardWait(g,c){ return cardWait2(g,c); }
async function card(p,c,result,extra){
  const g=UI.game;
  let r=result?`<div class="big">${result}</div>`:'';
  if(extra&&extra.swingFrom!=null){
    const f=extra.swingFrom, to=extra.swingTo, a=String(f).padStart(2,'0');
    const two=n=>{ const s=String(n).padStart(2,'0'); return `<span class="dg${n<10?' dim':''}">${s[0]}</span><span class="dg">${s[1]}</span>`; };
    r=`<div class="big swing" aria-label="${f}번 칸 숫자를 뒤집으면 ${to}"><span class="sw">${two(f)}</span><span class="arr">↔</span><span class="sw to"><span class="dg${f<10?' dim':''}" id="sw1">${a[0]}</span><span class="dg" id="sw2">${a[1]}</span></span></div>
      <div class="d" id="swMsg" style="opacity:0;font-size:17px">${f===to?'숫자를 뒤집어도 똑같아서 그대로예요!':`${to}번 칸으로 휙!`}</div>`;
  }
  const fam=c.id?(FAM[c.id]||'none'):(c.fam||'hold');
  cardEl.className='fam f-'+fam;
  const use=!!(extra&&extra.use), got=!!c.id&&!use, prt=josa(c.name,'을/를').slice(c.name.length);
  { const w=josa(p.name,'이/가'), n=c.name, kw=result&&/꽝/.test(String(result)); if(got) logEv(`${w} '${n}' 카드를 뽑았어요${kw?'. 꽝!':''}`); else if(use) logEv(`${w} '${n}' 카드를 썼어요`);
    else if(n==='찰떡!') logEv(`${w} 찰떡으로 딱 붙어서 안 미끄러졌어요`); else if(n==='늑대가 나타났다!') logEv('늑대가 나타났어요!'); else if(/꽉 찼어요/.test(n)) logEv(`${josa(p.name,'은/는')} 카드가 꽉 차서 못 뽑았어요`); }
  const head=got?`${esc(josa(p.name,'이/가'))} <b>'${esc(c.name)}'</b>${prt} 얻었어요!`:use?`${esc(josa(p.name,'이/가'))} <b>'${esc(c.name)}'</b>${prt} 써요!`:`${esc(p.name)}`;
  if(extra&&extra.ice!=null) r+=`<div class="icel${extra.ice>=2?' dp':''}">${FI('ice')}<b>얼음 ${extra.ice} / 3</b> — ${extra.ice>=3?'셋 다 얼었어요!':'셋 다 얼면 늑대가 이겨요'}</div>`;
  const one=got||use;
  cardEl.innerHTML=(c.bare?'':`<div class="band${one?' got':''}"><span class="cf" style="--s:${SEAT[p.i]};width:30px;height:30px;font-size:17px;border-width:2px">${p.face}</span><span>${head}</span></div>`)+`
    <div class="cardrow"><div class="cardic">${c.face}</div><div style="min-width:0">${one?'':`<div class="q" style="margin-top:0">${esc(c.name)}</div>`}${c.desc?`<div class="d${one?' eff':''}">${esc(c.desc)}</div>`:''}</div></div>${r}`;
  if(result&&/꽝/.test(String(result))){
    cardEl.classList.add('kwang'); const ic=cardEl.querySelector('.cardic'); if(ic) ic.insertAdjacentHTML('beforeend','<span class="kq" aria-hidden="true">?</span>');
    cardEl.insertAdjacentHTML('beforeend','<div class="kst" aria-hidden="true">꽝</div>'); }
  cardEl.hidden=false; cardEl.style.animation='none'; void cardEl.offsetWidth;
  {
    const CS={up1:'tramp',up2:'tramp',dn1:'tramp',dn2:'tramp',run:'nextGet',high:'nextGet',careful:'nextGet',pad:'nextGet',frog:'nextGet',hide:'rustle',swing:'swing',sawA:'seesaw',sawB:'seesaw',sawM:'seesaw',sawE:'seesaw',pick:'pick',rps:'rps',train:'train'};
    const nm={'찰떡!':'pop','청개구리처럼 거꾸로!':'frog','늑대가 나타났다!':'wolfHowl'};
    const snd=result&&/꽝/.test(String(result))?'fizzle':c.id?CS[c.id]:nm[c.name];
    const fm=snd==='fizzle'?null:c.id?FAM[c.id]:null;
    if(fm){ sfx('fam'+fm[0].toUpperCase()+fm.slice(1)); if((fm==='move'||fm==='swap')&&snd) setTimeout(()=>sfx(snd),220); }
    else if(snd) sfx(snd);
    if(c.name==='늑대가 나타났다!'&&MUSIC[UI.music][1]>0) BGM.switchSet('wolf');
  }
  { const bx=got&&UI.svg?UI.svg.querySelector('#door'+p.pos):null;
    if(bx&&cardEl.animate){ const a=bx.getBoundingClientRect(), b=cardEl.getBoundingClientRect(), sx=(a.left+a.width/2)-(b.left+b.width/2), sy=(a.top+a.height/2)-(b.top+b.height/2), dx=(UI.rot?sy:sx)/UI.k, dy=(UI.rot?-sx:sy)/UI.k;
      cardEl.animate([{transform:`translate(calc(-50% + ${dx.toFixed(0)}px),calc(-50% + ${dy.toFixed(0)}px)) scale(.12)`,opacity:.6},{transform:'translate(-50%,-50%) scale(1)',opacity:1}],{duration:Math.round(560*Math.min(1.3,speed())),easing:'cubic-bezier(.2,1.25,.4,1)'}); }
    else cardEl.style.animation=''; }
  if(extra&&extra.swingFrom!=null){
    await g.sleep(500);
    const s1=$('sw1'),s2=$('sw2'),msg=$('swMsg');
    if(s1&&s2){
      const dx=s2.offsetLeft-s1.offsetLeft, ms=Math.max(200,800*Math.min(1.3,speed()));
      if(s1.animate){
        s1.animate([{transform:'none'},{transform:`translate(${dx/2}px,-22px)`},{transform:`translate(${dx}px,0)`}],{duration:ms,easing:'ease-in-out',fill:'forwards'});
        s2.animate([{transform:'none'},{transform:`translate(${-dx/2}px,22px)`},{transform:`translate(${-dx}px,0)`}],{duration:ms,easing:'ease-in-out',fill:'forwards'});
      }else{ s1.style.transform=`translateX(${dx}px)`; s2.style.transform=`translateX(${-dx}px)`; }
      sfx('step',3);
      await g.sleep(800);
      s1.classList.remove('dim'); s2.classList.toggle('dim',s2.textContent==='0');
    }
    if(msg) msg.style.opacity='1';
    await g.sleep(500);
  }
  await cardWait(g,c); UI.cardAt=performance.now();
  cardEl.hidden=true; cardEl.className='';
  UI.svg&&UI.svg.querySelectorAll('.door.open').forEach(l=>l.classList.remove('open'));
  await g.sleep(150);
}
function d4HTML(v){ return `<div class="die d4"><img src="${DICE3D.stillTet(v)}" alt="${v||''}" draggable="false"></div>`; }
function waitDie(p){ const v=1+Math.floor(Math.random()*6); return use3D()?die3HTML(v,p.i):dieHTML(v,'',p.i); }
function showDice(html,tap){ dicebox.innerHTML=html; d3paint(dicebox); diceEl.classList.add('on'); document.body.classList.add('dk'); diceEl.classList.toggle('tap',!!tap); }
function hideDice(){ const _w=diceEl.querySelector('.dirbtns'); if(_w) _w.remove(); diceEl.classList.remove('on','tap','shake'); document.body.classList.remove('dk'); dicelbl.hidden=true; diceEl.onclick=null; }

const D3_TIME={slow:[1150,650,140],normal:[760,400,130],fast:[440,180,80],turbo:[60,130,40]};
async function roll3(p,vals,num,o){
  const g=UI.game, T=D3_TIME[UI.spd]||D3_TIME.normal;
  hideDice(); document.body.classList.add('dk');
  try{ await DICE3D.roll(vals,Object.assign({colors:vals.map(()=>p.i<4?p.i:4),badge:{face:p.face,name:p.name,color:SEAT[p.i],num},quick:UI.spd==='turbo',
    rollMs:T[0],holdMs:T[1],outMs:T[2],guard:()=>UI.game===g&&!g.dead,pauseCheck:hooks.paused},o||{})); }
  finally{ document.body.classList.remove('dk'); }
  if(g.dead) throw ABORT;
  d3check();
}
const RIDE_EV={ladder:'사다리를 타고 올라갔어요',slide:'미끄럼틀을 타고 내려왔어요',cushionUp:'쿠션 언덕을 통통 올라갔어요',cushionDown:'쿠션 언덕을 데굴데굴 내려왔어요',ladderRev:'사다리를 거꾸로 내려왔어요',slideRev:'미끄럼틀을 거꾸로 올라갔어요'};
const hooks={
  speed, speak, ranks:renderHud,
  paused:()=>!ov2.hidden&&!!UI.game&&!UI.game.over,
  note:t=>showPrompt(t,1300),
  card:(p,c,r,x)=>card(p,c,r,x),
  async turnStart(p){
    const g=UI.game; UI.skip=false; UI.zoom='wide'; UI.follow=p.i; UI.manualUntil=0; bringFront(p); UI.handUsed=false;
    hint.hidden=true; renderHud(); UI.turns++; dayTick();
    logTurn();
    const cl=g.countLine; g.countLine=null;
    const turnT=`${faceMe(p)} ${p.name}의 차례`;
    if(cl&&cl.only) { showPrompt(`${UI.game.W.face} ${cl.t}`,1600,'count'); sfx('step',cl.r); }
    else {
      if(cl){ showPrompt(`${UI.game.W.face} ${cl.t}`,1200,'count'); sfx('step',cl.r); await g.sleep(1300); }
      showPrompt(turnT,1400); if(UI.spd!=='turbo') sfx('animal',p.a);
    }
    await g.sleep(900);
  },
  async waitRoll(p,again,opt){
    const g=UI.game, tramp=again==='tramp';
    const face=tramp?FI('tramp'):FI('dice');
    showDice(tramp?dieHTML(face):p.wolf?d4HTML(1)+d4HTML(1):p.next?waitDie(p)+waitDie(p):waitDie(p), p.human);
    if(p.human){
      dicebox.insertAdjacentHTML('beforeend','<span class="poke" aria-hidden="true">'+FI('tap')+'</span>'); dicelbl.textContent=tramp?'- 방방이! 아무 곳이나 눌러 주세요 -':(again?'- 한 번 더! 아무 곳이나 눌러 주세요 -':'- 아무 곳이나 눌러 주세요 -');
      let picked=null;
      const press=new Promise((res,rej)=>{ pending=rej; const roll=()=>{ if(performance.now()-(UI.cardAt||0)<450) return; if(pending===rej) pending=null; UI.rollTap=null; res(1); }; UI.rollTap=roll;
        if(opt&&opt.hand&&p.hand&&p.hand.length){
          UI.handPick=async i=>{ const c=p.hand[i]; if(!c||UI.handBusy) return; UI.handBusy=true; UI.rollTap=null; const keep=pending; let ok=false;
            try{ ok=await hooks.ask(p,`${c.name} 카드를 쓸까요?`,{face:c.face,fam:FAM[c.id]||'hold',sub:c.desc,yes:'쓸래요',no:'그만두기'}); }
            catch(e){ UI.handBusy=false; rej(e); return; }
            UI.handBusy=false; pending=keep;
            if(ok&&pending===rej){ pending=null; picked={card:i}; res(1); } else UI.rollTap=roll; };
          renderHeld(); } });
      diceEl.onclick=e=>{ e.stopPropagation(); if(UI.rollTap) UI.rollTap(); };
      actBtn(`${FI(tramp?'tramp':'dice')} ${tramp?'방방이!':again?'한 번 더 굴리기':'주사위 굴리기'}`,()=>{ if(UI.rollTap) UI.rollTap(); },'roll');
      try{ await press; } finally { UI.rollTap=null; actClear('roll'); if(UI.handPick){ UI.handPick=null; renderHeld(); } }
      diceEl.onclick=null; diceEl.classList.remove('tap'); dicelbl.hidden=true;
      if(picked){ hideDice(); UI.handUsed=true; renderHeld(); return picked; }
      return null;
    } else await g.sleep(tramp?400:500);
  },
  async dice(p,a,b,mode,v){
    const g=UI.game;
    if(mode==='d4'&&use3D()){ await roll3(p,[a,b],`= ${v}칸`,{shape:'d4'}); return; }
    if(mode==='d4'){ const r4=()=>1+Math.floor(Math.random()*4);
      diceEl.classList.add('shake'); sfx('dice',{dur:7*70*speed()/1000,n:2});
      for(let k=0;k<7;k++){ showDice(d4HTML(r4())+d4HTML(r4())); await g.sleep(70); }
      diceEl.classList.remove('shake');
      showDice(d4HTML(a)+d4HTML(b)+`<div class="sum">= ${v}칸</div>`,false);
      await g.sleep(900); hideDice(); return; }
    if(mode==='pick'){ sfx('good'); showDice((use3D()?die3HTML(a,p.i):dieHTML(a,'',p.i))+`<div class="sum">${FI('pick')} ${v}칸!</div>`,false); await g.sleep(800); hideDice(); return; }
    if(use3D()){
      const two=b!=null; let num, dim=null;
      if(!two) num=mode&&/^(up|dn)/.test(mode)?`${mode.endsWith('2')?'× 2 = ':''}${v}칸 ${mode.startsWith('up')?'앞으로':'뒤로'}`:`${v}칸`;
      else { num=(mode==='run'?'= ':'')+v+'칸'; if(mode==='high') dim=[a<b,a>=b]; else if(mode==='careful') dim=[a>b,a<=b];
        showPrompt(FI(mode==='run'?'zip':mode==='high'?'tower':'bridge')+(mode==='run'?' 씽씽이! 두 주사위를 더해요':mode==='high'?' 성큼성큼! 큰 쪽으로':' 엉금엉금! 작은 쪽으로'),1500); }
      await roll3(p,two?[a,b]:[a],num,{dim}); return;
    }
    diceEl.classList.add('shake'); sfx('dice',{dur:7*70*speed()/1000,n:b==null?1:2});
    for(let k=0;k<7;k++){ showDice(b==null?dieHTML(rollD6(),'',p.i):dieHTML(rollD6(),'',p.i)+dieHTML(rollD6(),'',p.i)); await g.sleep(70); }
    diceEl.classList.remove('shake');
    let html;
    if(b==null){
      if(mode&&/^(up|dn)/.test(mode)) html=dieHTML(a,'',p.i)+`<div class="sum">${mode.endsWith('2')?'× 2 = ':''}${v}칸 ${mode.startsWith('up')?'앞으로':'뒤로'}</div>`;
      else html=dieHTML(a,'',p.i)+`<div class="sum">${v}칸</div>`;
    }else{
      const ca=mode==='high'?(a>=b?'':'dim'):mode==='careful'?(a<=b?'':'dim'):'', cb=mode==='high'?(a>=b?'dim':''):mode==='careful'?(a<=b?'dim':''):'';
      html=dieHTML(a,ca,p.i)+dieHTML(b,cb,p.i)+`<div class="sum">${mode==='run'?'= ':''}${v}칸</div>`;
      showPrompt(FI(mode==='run'?'zip':mode==='high'?'tower':'bridge')+(mode==='run'?' 씽씽이! 두 주사위를 더해요':mode==='high'?' 성큼성큼! 큰 쪽으로':' 엉금엉금! 작은 쪽으로'),1500);
    }
    showDice(html,false);
    await g.sleep(800);
    hideDice();
  },
  async openBox(pos){ const d=UI.svg&&UI.svg.querySelector('#door'+pos); if(d) d.classList.add('open'); sfx('box'); if(!TURBO&&d){ fxRing(d,'#ffe58a',1.1); fxBurst(d,'star',['#ffd54a','#fff2a8','#f6b73c'],9,1); } await UI.game.sleep(450); },
  async focus(p){ UI.zoom='close'; UI.follow=p.i; UI.manualUntil=0; await UI.game.sleep(380); },
  async trainMark(pl,a){
    if(TURBO||UI.skip) return; const g=UI.game, ta=UI.tok[pl.i], tb=UI.tok[a.i], {w:sw,h:sh}=stageSize(), w=widthFor(UI.zoom), h=w*sh/sw;
    const near=UI.fit||(Math.abs(ta.x-tb.x)<w*0.72&&Math.abs(ta.y-tb.y)<h*0.55);
    if(!near){ UI.follow=a.i; await g.sleep(560); }
    swapMark(a); await g.sleep(520);
    if(!near){ UI.follow=pl.i; await g.sleep(420); }
  },
  async trainHit(a){ if(TURBO||UI.skip) return; sfx('pop'); fxBurst(UI.tok[a.i].el,'star',['#ffd54a','#ffffff',SEAT[a.i]],5,0.7); await hopTok(UI.tok[a.i],10); },
  async turnEnd(p){ if(BGM.breakpoint) BGM.breakpoint(); UI.zoom='wide'; UI.follow=p.i; hint.hidden=true; UI.skip=false; await UI.game.sleep(450); },
  rideTalk(p,line){ if(TURBO||UI.skip||!line) return; showTalk(p,line); },
  async move(p,from,to,kind,extra){
    bringFront(p); if(UI.zoom==='close') UI.follow=p.i;
    if(RIDE_EV[kind]) logEv(`${josa(p.name,'이/가')} ${RIDE_EV[kind]}`);
    await moveTok(p,from,to,kind,extra);
  },
  async many(moves){
    const prev=UI.follow, g=UI.game, quick=TURBO||UI.skip;
    logEv(moves.length===2?`${josa(moves[0][0].name,'과/와')} ${josa(moves[1][0].name,'이/가')} 자리를 바꿨어요`:'모두의 자리가 섞였어요');
    const fly=()=>flyAll(moves);
    if(moves.length===2&&!UI.fit&&!quick){
      const [[a],[b]]=moves, ta=UI.tok[a.i], tb=UI.tok[b.i], {w:sw,h:sh}=stageSize(), w=widthFor(UI.zoom), h=w*sh/sw;
      const near=Math.abs(ta.x-tb.x)<w*0.72&&Math.abs(ta.y-tb.y)<h*0.55;
      UI.follow=null; UI.manualUntil=Date.now()+99999; UI.tgt.w=w;
      if(near){
        UI.tgt.x=(ta.x+tb.x)/2; UI.tgt.y=(ta.y+tb.y)/2-20; await g.sleep(420);
        swapMark(a); swapMark(b); await g.sleep(520);
        await fly(); moves.forEach(([q])=>landMark(q)); await g.sleep(420);
      }else{
        UI.tgt.x=ta.x; UI.tgt.y=ta.y-28; await g.sleep(420); swapMark(a); await g.sleep(480);
        UI.tgt.x=tb.x; UI.tgt.y=tb.y-28; await g.sleep(560); swapMark(b); await g.sleep(420);
        UI.manualUntil=0; UI.follow=b.i;
        await fly(); landMark(b); await g.sleep(320);
        UI.follow=a.i; await g.sleep(520); landMark(a); await g.sleep(380);
      }
    }else{
      UI.manualUntil=0; UI.follow=UI.fit?null:(g.cur!=null&&UI.tok[g.cur]?g.cur:moves[0][0].i);
      if(moves.length>2&&!quick){ await spinAll(moves.map(m=>m[0])); }
      else if(!quick){ moves.forEach(([q])=>swapMark(q)); await g.sleep(450); }
      await fly(); if(!quick) moves.forEach(([q])=>landMark(q));
      await g.sleep(quick?120:420);
    }
    UI.manualUntil=0; UI.follow=prev;
  },
  async ask(p,q,o){
    o=o||{}; const el=$('askpop');
    el.innerHTML=`<div class="ap f-${o.fam||'hold'}">${o.face?`<div class="aic">${o.face}</div>`:''}<div class="q">${esc(q)}</div>${o.sub?`<div class="d">${esc(o.sub)}</div>`:''}
      <div class="btns"><button type="button" class="db yes">${esc(o.yes||'응')}</button><button type="button" class="db no">${esc(o.no||'아니')}</button></div></div>`;
    el.hidden=false; hideProfile(); sfx('ask');
    const v=await new Promise((res,rej)=>{ pending=rej;
      el.querySelector('.yes').onclick=e=>{ e.stopPropagation(); pending=null; res(true); };
      el.querySelector('.no').onclick=e=>{ e.stopPropagation(); pending=null; res(false); }; }).finally(()=>{ el.hidden=true; el.innerHTML=''; });
    return v;
  },
  async choose(p,q,o,btns){
    o=o||{}; const el=$('askpop');
    el.innerHTML=`<div class="ap f-${o.fam||'move'}">${o.face?`<div class="aic">${o.face}</div>`:''}<div class="q">${esc(q)}</div>${o.sub?`<div class="d">${esc(o.sub)}</div>`:''}
      <div class="btns pick${btns.length>3?' many':''}">${btns.map((b,k)=>`<button type="button" class="db pk" data-k="${k}" aria-label="${esc(b.aria||'')}">${b.html}</button>`).join('')}</div></div>`;
    el.hidden=false; d3paint(el); hideProfile(); sfx('ask');
    return await new Promise((res,rej)=>{ pending=rej;
      el.querySelectorAll('.pk').forEach(b=>b.onclick=e=>{ e.stopPropagation(); pending=null; res(btns[+b.dataset.k].val); }); }).finally(()=>{ el.hidden=true; el.innerHTML=''; });
  },
  async pickDie(p){
    return await hooks.choose(p,'몇 칸 갈까요?',{face:FI('pick'),fam:'move'},
      [1,2,3,4,5,6].map(v=>({html:use3D()?die3HTML(v,p.i):dieHTML(v,'',p.i),val:v,aria:v+'칸'})));
  },
  async rpsPick(p,opp,challenger,why,k){
    return await hooks.choose(p,k?'보!':`${josa(opp.name,'과/와')} 가위바위보!`,{face:FI('rps'),fam:'swap',sub:challenger?'이기면 자리를 바꿔요':`${josa(opp.name,'이/가')} 이기면 자리를 바꿔요`},
      RPS.map((h,k)=>({html:`<span class="rh">${FI(h[0])}</span><small>${h[1]}</small>`,val:k,aria:h[1]})));
  },
  async rpsShow(a,ha,b,hb,k){
    const g=UI.game, r=(ha-hb+3)%3;
    sfx('rps');
    showDice(rpsVS(a,ha,b,hb,k?'보!':'가위, 바위, 보!',r===0?'비겼다! 보!':`${r===1?a.name:b.name} 이겼다!`),false);
    sfx(r===0?'step':'good');
    await g.sleep(r===0?520:1100); hideDice();
  },
  async rpsChant(a,b,seq){
    const g=UI.game;
    for(let k=0;k<seq.length;k++){ const [ha,hb]=seq[k], r=(ha-hb+3)%3, last=k===seq.length-1;
      showDice(rpsVS(a,ha,b,hb,k?'보!':'가위, 바위, 보!',last?`${r===1?a.name:b.name} 이겼다!`:''),false);
      sfx(last?'good':'rps');
      await g.sleep(last?1100:k?520:650); }
    hideDice();
  },

  async orderRoll(group,retry){
    const g=UI.game, alive=()=>UI.game===g&&!g.dead;
    if(!retry&&!TURBO){ const c=benchCenter(); UI.manualUntil=Date.now()+1e9; UI.follow=null; UI.camSlack=0; Object.assign(UI.tgt,{w:zMaxW(),x:c.x,y:c.y-C*0.3}); await g.sleep(450); }
    g.P.filter(p=>!p.wolf).forEach(p=>oDie(p.i));
    const out={}; for(const i of group) out[i]=rollD6();
    if(TURBO){ group.forEach(i=>{ const b=oDie(i).box; b.innerHTML=use3D()?die3HTML(out[i],i<4?i:4):dieHTML(out[i],'',i); }); return out; }
    if(retry){ group.forEach(i=>{ const e=oDie(i).el; e.classList.remove('otie'); void e.offsetWidth; e.classList.add('otie'); }); sfx('step'); await g.sleep(450); }
    else if(group.some(i=>g.P[i].human)){
      await new Promise((res,rej)=>{ pending=rej; const go=()=>{ if(pending!==rej) return; pending=null; UI.rollTap=null; actClear('roll'); res(); };
        UI.rollTap=go; actBtn(`${FI('dice')} 주사위 굴리기`,()=>{ if(UI.rollTap) UI.rollTap(); },'roll'); });
    } else await g.sleep(700);
    let wishT=0;
    if(!retry&&!UI.oShort){ wishT=performance.now(); oClear();
      const ws=group.slice().sort(()=>Math.random()-0.5).slice(0,2);
      (async()=>{ for(const i of ws){ if(!alive()) return; const p=g.P[i]; showTalk(p,OL('wish',p)); await new Promise(r=>setTimeout(r,230)); } })(); }
    if(use3D()&&!FX_OFF){
      const dur=UI.spd==='turbo'?320:UI.spd==='fast'?480:640;
      sfx('dice',{dur:(dur+(group.length-1)*60)/1000,n:Math.min(3,group.length)});
      await Promise.all(group.map((i,j)=>{ const el=oDie(i).box.firstElementChild; el.dataset.v=out[i]; return DICE3D.rollMini(el,out[i],i<4?i:4,dur+j*60,alive); }));
    }else{
      sfx('dice',{dur:7*80*speed()/1000,n:Math.min(3,group.length)});
      for(let k=0;k<7;k++){ for(const i of group) oDie(i).box.innerHTML=dieHTML(rollD6(),'',i); await g.sleep(80); }
      for(const i of group){ const b=oDie(i).box; b.innerHTML=use3D()?die3HTML(out[i],i<4?i:4):dieHTML(out[i],'',i); if(use3D()) d3paint(b); }
    }
    if(!alive()) throw ABORT;
    if(wishT){ const left=wishT+1900*speed()-performance.now(); if(left>0) await g.sleep(left/Math.max(0.1,speed())); }
    await g.sleep(retry?350:500);
    return out;
  },
  async orderDone(order){
    const g=UI.game; order=order.filter(i=>!g.P[i].wolf);
    order.forEach((i,k)=>{ const d=oDie(i); d.rk.textContent=String(k+1); d.rk.setAttribute('aria-label',(k+1)+'번'); d.rk.classList.toggle('first',k===0); d.el.classList.add('ranked'); });
    sfx('good');
    if(!TURBO){
      const who=UI.oShort?order.slice(0,1):order, line=k=>{ const p=g.P[who[k]], r=k===order.length-1?3:Math.min(k,2), a=(OPEN_LINES.friends[p.a]||{}).rank; if(a&&a[r]) showTalk(p,a[r][Math.floor(Math.random()*a[r].length)]); };
      for(let k=0;k<who.length;k+=2){ oClear(); line(k); if(k+1<who.length){ await g.sleep(300); line(k+1); } await g.sleep(UI.oShort?1500:1700); }
    }
    UI.bubMax=null; UI.oRow=false; oDiceClear();
    UI.ordered=true; renderHud(); camGame();
  },
  async freeze(q,by){
    logEv(`${josa(q.name,'이/가')} 늑대에게 잡혔어요. 얼음!`);
    UI.stats[q.i].frozen++; if(by&&by.wolf) UI.stats[by.i].catch++; sfx('freeze'); UI.follow=q.i; renderHud();
    if(!TURBO){ const el=UI.tok[q.i]&&UI.tok[q.i].el; fxRing(el,'#8fd3f5',1.2); fxBurst(el,'hex',['#cfefff','#9fdcf8','#ffffff'],9,1); }
    const t=UI.tok[q.i], x0=t.x; await tween(320,k=>{ t.x=x0+Math.sin(k*Math.PI*6)*4*(1-k); }); t.x=x0;
    await card(q,{face:FI('wolf'),name:`${q.name} 얼음!`,desc:iceN(UI.game)>=3?'늑대에게 잡혔어요':'늑대에게 잡혔어요. 친구가 지나가거나 같은 칸에 서면 땡! 풀려나요',fam:'hold',bare:true},null,{ice:iceN(UI.game)});
  },
  async thaw(q,by){
    logEv(`${josa(by.name,'이/가')} ${josa(q.name,'을/를')} 땡! 풀어 줬어요`);
    iceBreak(q.i);
    UI.stats[by.i].rescue++; sfx('ding'); UI.follow=q.i; renderHud();
    if(!TURBO){ const el=UI.tok[q.i]&&UI.tok[q.i].el; fxRing(el,'#ffd76a',1.3); fxBurst(el,'hex',['#cfefff','#9fdcf8','#ffffff'],8,1.1,true); fxBurst(el,'star',['#ffd54a','#ffb347'],6,0.9); }
    await card(by,{face:FI('rpsP'),name:'땡!',desc:`${josa(by.name,'이/가')} ${josa(q.name,'을/를')} 풀어 줬어요. 다시 달릴 수 있어요!`,fam:'move',bare:true});
  },
  async saved(q,was){
    logEv(`${josa(q.name,'은/는')} 덤불에 숨어서 안 잡혔어요`);
    sfx('rustle'); UI.follow=q.i; renderHud();
    await card(q,{face:FI('bush'),name:'덤불에 숨어서 안 잡혔어요!',desc:'숨는 덤불에 쏙 숨어서 늑대가 못 찾았어요',fam:'hold'});
  },
  async wolfCount(w,t,r){ UI.follow=w.i; showPrompt(`${w.face} ${t}`,1500,'count'); sfx('step',r); },
  async ready(w,rows){
    const g=UI.game, ln=(r,body,k)=>`<span class="ln" style="animation-delay:${k*0.25}s">${r.p.face} ${body}</span>`;
    showPrompt(`${w.face} 준비됐어~?`,1400,'count'); sfx('step',0);
    await g.sleep(1400);
    rows.forEach((r,k)=>{ if(UI.spd!=='turbo') setTimeout(()=>sfx('animal',r.p.a),k*250); });
    showPrompt(rows.map((r,k)=>ln(r,r.line,k)).join(''),2000,'multi');
    await g.sleep(2100);
  },
  chooseDir(p,d,info){
    showDice(p.wolf?`<div class="sum">${d}칸</div>`:use3D()?die3HTML(d,p.i):dieHTML(d,'',p.i),false); dicelbl.hidden=true;
    const warn=o=>o&&o.warn?'<small class="warn">늑대 조심!</small>':'';
    const wrap=document.createElement('div'); wrap.className='dirbtns';
    wrap.innerHTML=`<button type="button" class="db fw">앞으로 ▶ ${d}칸${warn(info.fwd)}</button>${info.back?`<button type="button" class="db bk">◀ 뒤로 ${d}칸${warn(info.back)}</button>`:''}`;
    dock.innerHTML=''; dock.appendChild(wrap); document.body.classList.add('dock','dock2');
    return new Promise((res,rej)=>{ pending=rej;
      const done=v=>{ if(pending===rej) pending=null; UI.rollTap=null; wrap.remove(); clearDock(); hideDice(); res(v); };
      UI.rollTap=()=>done(1);
      wrap.querySelector('.fw').onclick=e=>{ e.stopPropagation(); done(1); };
      const bk=wrap.querySelector('.bk'); if(bk) bk.onclick=e=>{ e.stopPropagation(); done(-1); }; });
  },
  async joint(by,pals,movers,vals){
    const g=UI.game, nm=pals.map(q=>q.name).join(', ');
    const txt=movers.includes(by)?`땡! ${esc(josa(by.name,'이랑/랑'))} ${esc(nm)}, 같이 굴려서 도망쳐요!`:`땡! ${esc(nm)}, 굴려서 도망쳐요!`;
    const side=(q,v,k)=>`<div class="dside"><span class="cf" style="--s:${SEAT[q.i]}">${q.face}</span><div id="jtD${k}">${use3D()?die3HTML(v,q.i):dieHTML(v,'',q.i)}</div></div>`;
    showDice(`<div class="duelw"><div class="rps duel">${movers.map((q,k)=>side(q,vals[k],k)).join('')}</div><div class="sum">${txt}</div></div>`,false);
    if(use3D()&&!FX_OFF&&!TURBO){
      const dur=UI.spd==='turbo'?320:UI.spd==='fast'?480:640;
      sfx('dice',{dur:(dur+60)/1000,n:Math.min(3,movers.length)});
      await Promise.all(movers.map((q,k)=>{ const el=$('jtD'+k).firstElementChild; el.dataset.v=vals[k]; return DICE3D.rollMini(el,vals[k],q.i<4?q.i:4,dur+k*60,()=>UI.game===g&&!g.dead); }));
      if(g.dead) throw ABORT;
    } else { sfx('dice',{dur:0.3,n:2}); await g.sleep(300); }
    sfx('good'); await g.sleep(1300); hideDice();
  },
  async hide(q){
    const g=UI.game; sfx('rustle'); UI.follow=q.i; renderHud();
    showPrompt(`${FI('bush')} ${q.face} 덤불에 쏙!`,1300);
    await g.sleep(900);
  },
  async finishWolf(w,ranks,res){
    const g=UI.game; hint.hidden=true; clearDock(); renderMine(); hideProfile();
    logEv(res==='kids'?`${josa(w.name,'이/가')} 꼭대기에 닿았어요!`:'셋 다 얼어서 늑대가 이겼어요!');
    UI.zoom='close'; UI.follow=w.i; UI.manualUntil=0;
    const meW=!!(g.W&&g.W.human);
    if(res==='kids'){ sfx(meW?'lose':'win'); if(!meW) confetti('pop'); showPrompt(meW?`${w.face} 아이들 승리! ${esc(josa(w.name,'이/가'))} 꼭대기에 닿았어요`:`${FI('popper')} 우리 편 승리! ${faceMe(w)} ${esc(josa(w.name,'이/가'))} 꼭대기에 닿았어요`,2600); }
    else { sfx(meW?'win':'lose'); if(meW) confetti('pop'); showPrompt(meW?`${w.face} 늑대 승리! 셋 다 얼렸어요!`:`${w.face} 늑대 승리! 셋 다 얼었어요.`,2600); }
    await g.sleep(2600);
    UI.zoom='wide'; await g.sleep(500);
    showResultWolf(w,ranks,res);
  },
  async finish(w,ranks,res){
    if(UI.game&&UI.game.mode==='wolf') return hooks.finishWolf(w,ranks,res);
    const g=UI.game; hint.hidden=true; clearDock(); renderMine(); hideProfile();
    logEv(`${josa(w.name,'이/가')} 꼭대기에 닿았어요!`);
    sfx(w.human?'win':'arrive'); if(w.human) confetti('pop');
    UI.zoom='close'; UI.follow=w.i; UI.manualUntil=0;
    showPrompt(`${FI('popper')} ${faceMe(w)} ${w.name} 도착! 1등!`,2400);
    await g.sleep(2400);
    for(let k=1;k<ranks.length;k++){
      const p=ranks[k]; UI.follow=p.i; bringFront(p);
      showPrompt(`${k+1}등 ${faceMe(p)} ${p.name}`,1800);
      await g.sleep(700);
      g.sayNow(p,'place',w);
      await g.sleep(1700);
    }
    g.endPair(); await g.sleep(1900);
    UI.zoom='wide'; UI.follow=w.i;
    await g.sleep(500);
    showResult(w,ranks);
  }
};

let confettiRaf=0;
function confettiOff(){ const o=$('confetti'); if(o) o.remove(); cancelAnimationFrame(confettiRaf); }
function confetti(kind){
  if(TURBO) return;
  try{ if(matchMedia('(prefers-reduced-motion: reduce)').matches) return; }catch(e){}
  confettiOff();
  const app=$('app'), cv=document.createElement('canvas'); cv.id='confetti'; app.appendChild(cv);
  const W=app.clientWidth, H=app.clientHeight, dpr=Math.min(2,window.devicePixelRatio||1);
  cv.width=W*dpr; cv.height=H*dpr; const c=cv.getContext('2d'); c.scale(dpr,dpr);
  const COL=['#ffc233','#e0564b','#3c9a57','#4a8de0','#f28fbf','#9b7de2','#3fc1b3'];
  const big=kind==='win', n=big?150:60, P=[], s=Math.max(1,Math.min(W,H)/400);
  for(let k=0;k<n;k++){
    const a=Math.random()*Math.PI*2, v=(4+Math.random()*6)*s;
    P.push(big?{x:Math.random()*W,y:-20-Math.random()*H*0.6,vx:(Math.random()-.5)*2*s,vy:(1.5+Math.random()*2)*s}
              :{x:W/2,y:H*0.42,vx:Math.cos(a)*v,vy:Math.sin(a)*v-4*s});
    Object.assign(P[k],{w:(6+Math.random()*6)*s,h:(8+Math.random()*8)*s,r:Math.random()*6,vr:(Math.random()-.5)*.3,col:COL[k%COL.length],round:Math.random()<.3,t:Math.random()*6});
  }
  const T0=performance.now(), DUR=big?4200:2200;
  const step=now=>{
    if(!cv.isConnected) return;
    const el=now-T0; c.clearRect(0,0,W,H);
    const fade=Math.min(1,Math.max(0,(DUR-el)/600));
    for(const p of P){
      p.vy+=0.12*s; p.vx*=0.99; p.vy=Math.min(p.vy,4.5*s); p.t+=0.08;
      p.x+=p.vx+Math.sin(p.t)*0.6*s; p.y+=p.vy; p.r+=p.vr;
      if(p.y>H+30) continue;
      c.save(); c.globalAlpha=fade; c.translate(p.x,p.y); c.rotate(p.r); c.scale(1,Math.cos(p.t)); c.fillStyle=p.col;
      if(p.round){ c.beginPath(); c.arc(0,0,p.w/2,0,Math.PI*2); c.fill(); } else c.fillRect(-p.w/2,-p.h/2,p.w,p.h);
      c.restore();
    }
    if(el<DUR) confettiRaf=requestAnimationFrame(step); else cv.remove();
  };
  confettiRaf=requestAnimationFrame(step);
}
const winDeco=()=>`<img class="wdeco rain" src="${PART.rainbow.src}" alt=""><img class="wdeco bal" src="${PART.balloons.src}" alt="">`;
// ---- 끝 화면 ----
function showResultWolf(w,ranks,res){
  const g=UI.game, kidsWin=res==='kids', W=g.P.find(x=>x.wolf), kids=g.P.filter(x=>!x.wolf), meW=!!(W&&W.human), WIN_CONF=meW?!kidsWin:kidsWin;
  const why=`${PLACES[UI.type]?PLACES[UI.type].name+' · ':''}술래잡기 · ${Math.max(1,g.round+1)}바퀴`;
  const crown=`<img class="fi" src="${IPNG.crown}" alt="">`;
  const hero=kidsWin
    ? `<div class="team">${kids.map(p=>`<div class="hf body${p===w?' star':''}" style="--s:${SEAT[p.i]}">${p===w?`<i class="cr">${crown}</i>${winDeco()}`:''}${BD(p.a)||p.face}</div>`).join('')}</div>
       <div><h1>${meW?'아이들 승리!':'우리 편 승리!'}</h1><div class="thx">${esc(josa(w.name,'이/가'))} 꼭대기에 닿았어요</div><div class="why">${esc(why)}</div></div>`
    : `<div class="hf body" style="--s:${SEAT[W.i]}">${BD(W.a)||W.face}</div><div><h1>늑대 승리!</h1>${meW?'<div class="thx">셋 다 얼렸어요!</div>':''}<div class="why">${esc(why)}</div>${lastLine(W)?`<div class="said">“${lastLine(W)}”</div>`:''}</div>`;
  const cards=kids.map(p=>{ const s=UI.stats[p.i];
    const tag=p.pos>=100?`${crown} 꼭대기 도착!`:p.frozen?FI('ice')+' 얼음':p.pos<=0?'출발 전':p.pos+'번 칸';
    return `<div class="kc${kidsWin&&p===w?' w':''}" style="--s:${SEAT[p.i]}"><span class="cf">${p.face}${p.human?ME_TAG:''}</span><b>${esc(p.name)}</b>
      ${kidsWin?`<span class="tg">${tag}</span>`:''}${lastLine(p)?`<q>${lastLine(p)}</q>`:''}<small>얼음 ${s.frozen} · 땡 해 줌 ${s.rescue}</small></div>`; }).join('');
  const wolfRow=kidsWin?`<div class="wr"><span class="cf" style="--s:${SEAT[W.i]}">${W.face}</span><span>${esc(W.name)}: ${lastLine(W)?'“'+lastLine(W)+'”':'아깝다~ 다음엔 꼭 잡을 거야!'}</span></div>`:'';
  ov.innerHTML=`<div class="panel fl wolfend${kidsWin?' kw':' ww'}" role="dialog" aria-label="게임 끝"><div class="hero">${hero}</div>
    <div class="kcs">${cards}</div>${wolfRow}
    ${oAskRow()}</div>`;
  ov.hidden=false;
  const openAt=performance.now(), ready=()=>performance.now()-openAt>500;
  oAskBind(ready);
  if(WIN_CONF) confetti('win');
}
// ---- 끝 화면 ----
function lastLine(p){ const s=UI.said[p.i]; return s?esc(s.line):''; }
function showResult(w,ranks){
  const g=UI.game, H=g.P.find(x=>x.human), MED=[FI('medal'),FI('medal','m2'),FI('medal','m3'),'4등'], WIN_CONF=w.human;
  const title= w.human?'1등! 내가 제일 먼저 도착했어요!':`${w.name} 1등!`;
  const why=`${PLACES[UI.type]?PLACES[UI.type].name+' · ':''}${Math.max(1,Math.ceil(UI.turns/4))}바퀴 만에 도착`;
  const rows=ranks.map((p,k)=>{
    return `<div class="prow${k===0?' w':''}"><span class="pl">${MED[k]}</span><span class="cf" style="--s:${SEAT[p.i]}">${p.face}${p.human?ME_TAG:''}</span>
      <span class="nm">${esc(p.name)}</span>
      <span class="at">${p.pos>=100?'도착':p.pos+'번 칸'}</span>${lastLine(p)?`<span class="sq">“${lastLine(p)}”</span>`:''}</div>`;
  }).join('');
  ov.innerHTML=`<div class="panel fl" role="dialog" aria-label="게임 끝"><div class="hero won"><div class="hf body" style="--s:${SEAT[w.i]}"><i class="cr"><img class="fi" src="${IPNG.crown}" alt=""></i>${winDeco()}${BD(w.a)||w.face}</div><div>
    <h1>${esc(title)}</h1><div class="why">${esc(why)}</div>${lastLine(w)?`<div class="said">“${lastLine(w)}”</div>`:''}</div></div>
    <div class="podium">${rows}</div>
    ${oAskRow()}</div>`;
  ov.hidden=false;
  const openAt=performance.now(), ready=()=>performance.now()-openAt>500;
  oAskBind(ready);
  if(WIN_CONF) confetti('win');
}

if(/debug/.test(location.hash)) window.__pgr={DICE3D,UI,hooks,card,CARDS,WCARDS,ROTATE,FI,confetti,askOut,redrawBoard,TYPES,castleLayout,drawBoard,setPlog:v=>{PLOG=v},getPlog:()=>PLOG,showHelp,helpBoard,hpFac,startGame,renderHud,tlRender,showResult,showResultWolf,wayFacs,worldOf,paintTokens};
// ---- 화면 방향 ----
const appEl=$('app');
const uiEl=document.createElement('div'); uiEl.id='ui'; appEl.appendChild(uiEl);
[...stage.children].forEach(c=>{ if(c.id!=='bubbles'&&c.tagName.toLowerCase()!=='svg') uiEl.appendChild(c); });
uiEl.appendChild(ov); uiEl.appendChild(ov2);
{ const mark=()=>{ const on=q=>!ov.hidden&&!!ov.querySelector(q), out=on('.titlep,.panel.fl'), T=(c,v)=>appEl.classList.toggle(c,v);
    T('ovopen',!ov.hidden||!ov2.hidden); T('titleopen',on('.titlep')); T('attitle',on('.tmain'));
    T('outgame',out);
    T('barup',out&&ov2.hidden); };
  const mo=new MutationObserver(mark); [ov,ov2].forEach(o=>mo.observe(o,{attributes:true,attributeFilter:['hidden'],childList:true})); mark(); }
{ const ROOTS='#overlay,#overlay2'; let d=null;
  const scroller=el=>{ const top=el.closest(ROOTS); for(let e=el;e;e=e.parentElement){ const s=getComputedStyle(e); if(/(auto|scroll)/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+2) return e; if(e===top) break; } return null; };
  document.addEventListener('pointerdown',e=>{ d=null; if(!UI.rot||e.pointerType==='mouse'||!e.target.closest||!e.target.closest(ROOTS)) return; const sc=scroller(e.target); if(sc) d={sc,x:e.clientX,top:sc.scrollTop,moved:false,id:e.pointerId}; },true);
  addEventListener('pointermove',e=>{ if(!d||e.pointerId!==d.id) return; const ly=(d.x-e.clientX)/(UI.k||1); if(Math.abs(ly)>8) d.moved=true; if(d.moved) d.sc.scrollTop=d.top-ly; },true);
  addEventListener('pointerup',e=>{ if(!d||e.pointerId!==d.id) return; if(d.moved){ const kill=ev=>{ ev.stopPropagation(); ev.preventDefault(); }; addEventListener('click',kill,{capture:true,once:true}); setTimeout(()=>removeEventListener('click',kill,true),60); } d=null; },true);
  addEventListener('pointercancel',()=>{ d=null; },true); }
{ const fit=()=>{ const w=diceEl.offsetWidth, h=diceEl.offsetHeight, W=uiEl.clientWidth-16, H=uiEl.clientHeight-16;
    diceEl.style.setProperty('--dz',Math.min(1,w?W/w:1,h?H/h:1).toFixed(3)); };
  if(window.ResizeObserver){ new ResizeObserver(fit).observe(diceEl); new ResizeObserver(fit).observe(uiEl); } }
UI.rot=0; UI.k=1; UI.inGame=false;
const canZoom='zoom' in document.body.style;
function applyScale(){
  const W=appEl.clientWidth, H=appEl.clientHeight, land=W>=H;
  const k=canZoom?Math.max(0.8,Math.min(2,land?Math.min(W/640,H/360):Math.min(W/360,H/640))):1;
  UI.k=k; const ew=W/k, eh=H/k; appEl.classList.toggle('landUI',land&&eh<=620); appEl.classList.toggle('tinyUI',land&&eh<350); appEl.classList.toggle('lowUI',land&&eh<430); appEl.classList.toggle('portUI',!land);appEl.classList.toggle('bdP',!land);appEl.classList.toggle('bdS',eh<470);appEl.classList.toggle('bdPS',!land&&eh<720); appEl.classList.toggle('w600',ew>=600); appEl.classList.toggle('nw',ew<600); appEl.classList.toggle('n420',ew<=420); appEl.classList.toggle('n380',ew<=380); uiEl.style.zoom=k; uiEl.style.width=(W/k)+'px'; uiEl.style.height=(H/k)+'px'; appEl.style.setProperty('--k',k); appEl.style.setProperty('--ew',ew+'px'); if(UI.game) fitMine();
}
function applyOrientation(){
  let touch=false; try{ touch=matchMedia('(pointer:coarse)').matches; }catch(e){}
  const vw=innerWidth, vh=innerHeight;
  if(!touch||vw>=vh){ UI.rot=0; appEl.classList.remove('rot'); appEl.style.width=''; appEl.style.height=''; appEl.style.transform=''; appEl.style.removeProperty('--vw'); appEl.style.removeProperty('--vh'); }
  else { UI.rot=90; appEl.classList.add('rot'); appEl.style.width=vh+'px'; appEl.style.height=vw+'px'; appEl.style.setProperty('--vw',vh/100+'px'); appEl.style.setProperty('--vh',vw/100+'px');
    appEl.style.transform=`translateX(${vw}px) rotate(90deg)`; }
  appEl.classList.toggle('pregame',!UI.inGame);
  applyScale();
}
addEventListener('resize',applyOrientation);


const OL=(k,p)=>{ const F=p&&OPEN_LINES.friends[p.a], a=(F&&F[k])||OPEN_LINES.common[k]||['…']; return a[Math.floor(Math.random()*a.length)]; };

// ---- 말 · 말풍선 ----
function oSay(p,line){ if(!p||!line) return; showTalk(p,line); const b=UI.bub[p.i]; if(b) b.until=performance.now()+6e5; }
function oClear(){ const now=performance.now(); for(const k in UI.bub){ const b=UI.bub[k]; b.until=now; b.el.style.opacity='0'; } }

// ---- 고르기 단추 ----
function oChoose(items){
  if(TURBO) return Promise.resolve(items[0][0]);
  return new Promise((res,rej)=>{
    pending=rej; dock.innerHTML=''; document.body.classList.add('dock','dock2','ocenter');
    for(const [k,ic,n] of items){
      const b=document.createElement('button'); b.type='button'; b.className='db opick'+(ic?'':' otxt'); b.dataset.k=k; b.innerHTML=`${ic?FI(ic):''}<span>${n}</span>`;
      b.onclick=()=>{ if(pending!==rej) return; pending=null; clearDock(); document.body.classList.remove('ocenter'); sfx('tap'); res(k); };
      dock.appendChild(b);
    }
  });
}
// ---- 놀이 타이틀 ----
async function oTitle(mode,ow){
  if(TURBO) return;
  const el=document.createElement('div'); el.className='otitle'; el.setAttribute('aria-hidden','true');
  el.innerHTML=`<div class="otl">${MODE_LOGO[mode==='wolf'?'wolfT':'raceT']}</div>`;
  $('ui').appendChild(el); sfx(mode==='wolf'?'wolfHowl':'buildNice');
  try{ await ow(1700); } finally{ el.classList.add('out'); setTimeout(()=>el.remove(),400); }
}

// ---- 카메라 ----
function camFit(){ UI.manualUntil=Date.now()+1e9; UI.follow=null; Object.assign(UI.tgt,{x:UI.vb.W/2,y:UI.vb.H/2,w:widthFor('fit')}); }
function zMaxW(){ const {w:sw,h:sh}=stageSize(); return Math.min(sw*C*ZEND/Math.min(sw,sh),widthFor('fit')); }
function camPlay(side){ const c=benchCenter(); UI.zoom='wide'; UI.fit=false; UI.manualUntil=Date.now()+1e9; UI.follow=null;
  const w=zMaxW(); UI.camSlack=side?w*0.42:0;
  Object.assign(UI.tgt,{w,x:side?c.x-(c.x>UI.vb.W/2?1:-1)*w*0.3:c.x,y:c.y-C*2}); }
function camGame(){ const c=benchCenter(); UI.manualUntil=0; UI.camSlack=0; UI.follow=null; UI.zoom='wide'; UI.fit=UI.zl===0; UI.tgt.x=c.x; UI.tgt.y=c.y-C*2; }

// ---- 판에서 짚어 주기 ----
function wayMark(o){
  wayClear(); const g=document.createElementNS(NS,'g'); g.id='wayg'; g.setAttribute('pointer-events','none');
  const at=n=>{ const t=UI.L.top(n); return {x:t.x,y:t.y+gNumDy(n)}; }; let s='';
  if(o.from!=null){ const a=at(o.from), b=at(o.to), L=Math.hypot(b.x-a.x,b.y-a.y), u={x:(b.x-a.x)/L,y:(b.y-a.y)/L}, P={x:a.x+u.x*22,y:a.y+u.y*22}, Q={x:b.x-u.x*18,y:b.y-u.y*18}, q={x:Q.x-u.x*15,y:Q.y-u.y*15}, f=v=>v.toFixed(1);
    const hd=`${f(Q.x)},${f(Q.y)} ${f(q.x-u.y*12)},${f(q.y+u.x*12)} ${f(q.x+u.y*12)},${f(q.y-u.x*12)}`, ln=`M${f(P.x)} ${f(P.y)} L${f(q.x)} ${f(q.y)}`;
    s+=`<path d="${ln}" stroke="#fff" stroke-width="12" stroke-linecap="round" fill="none"/><polygon points="${hd}" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path class="wl" d="${ln}" stroke="#e0483a" stroke-width="6" stroke-linecap="round" stroke-dasharray="11 9" fill="none"/><polygon points="${hd}" fill="#e0483a"/>`; }
  for(const n of o.rings||[]){ const p=at(n); s+=`<g class="wr"><ellipse cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="24" ry="16" fill="none" stroke="#fff" stroke-width="7"/><ellipse cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="24" ry="16" fill="none" stroke="#e0483a" stroke-width="4" stroke-dasharray="8 5"/></g>`; }
  g.innerHTML=s; UI.svg.appendChild(g); }
function wayClear(){ const g=UI.svg&&UI.svg.querySelector('#wayg'); if(g) g.remove(); }
function wayCam(ns){
  const P=ns.map(n=>UI.L.top(n)), {w:sw,h:sh}=stageSize(), x0=Math.min(...P.map(p=>p.x)), x1=Math.max(...P.map(p=>p.x)), y0=Math.min(...P.map(p=>p.y)), y1=Math.max(...P.map(p=>p.y));
  const w=Math.max(zMaxW(),(x1-x0+C*2.4),(y1-y0+C*3.2)*sw/sh); UI.manualUntil=Date.now()+1e9; UI.follow=null; UI.fit=false; UI.camSlack=C*2; Object.assign(UI.tgt,{w,x:(x0+x1)/2,y:(y0+y1)/2-C*0.2+w*sh/sw*0.05}); }
function wayFacs(){
  const T=UI.L.top, cost=f=>Math.abs(T(f.s).y-T(f.e).y)/C*1.0+Math.min(f.s,f.e)/25+(f.sp1?2:0), pick=ok=>UI.map.list.filter(ok).sort((a,b)=>cost(a)-cost(b))[0];
  const isL=f=>f.t==='L'&&/사다리/.test(f.kind||''), up=pick(isL)||pick(f=>f.t==='L'), up2=pick(f=>f.t==='L'&&f!==up&&!isL(f)&&f.kind!==up.kind);
  return {up,up2,down:pick(f=>f.t==='S')}; }
function oCap(p,line){ let el=$('ocap'); if(!el){ el=document.createElement('div'); el.id='ocap'; $('ui').appendChild(el); }
  if(!p){ el.remove(); return; } el.innerHTML=`<span class="cf" style="--s:${SEAT[p.i]}">${p.face}</span><span class="sq">${esc(line)}</span>`; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  UI.said[p.i]={line,ms:3000,start:performance.now()}; logPush({i:p.i,line}); }

// ---- 시작 장면 ----
async function openRun(g,short){
  const tok=UI.openTok={}, alive=()=>UI.openTok===tok&&UI.game&&!UI.game.dead;
  UI.oShort=!!short;
  UI.oRow=true;
  const ow=async ms=>{
    if(!TURBO){ await new Promise(r=>{ const t=setTimeout(done,ms*Math.max(0.45,speed())); function done(){ clearTimeout(t); if(UI.cardTap===done) UI.cardTap=null; r(); } UI.cardTap=done; }); }
    while(alive()&&hooks.paused()) await new Promise(r=>setTimeout(r,120));
    if(!alive()) throw ABORT; };
  const owl=line=>ow(900+70*String(line||'').length);
  let last=null, cheer=null;
  const say=async(p,line)=>{ last=p; oClear(); oSay(p,line); await owl(line); };
  const rnd=a=>a[Math.floor(Math.random()*a.length)];
  const other=(a,not)=>rnd(a.filter(p=>p!==not))||rnd(a);
  try{
    document.body.classList.add('opening');
    g.opened=true;
    const mode=g.mode==='wolf'?'wolf':'race';
    const me=g.P.find(p=>p.human)||g.P[0], W=g.P.find(p=>p.wolf), kids=g.P.filter(p=>!p.wolf), notMe=g.P.filter(p=>p!==me);
    camFit(); UI.cam={...UI.tgt};
    await ow(500); showPrompt(esc((PLACES[UI.type]||{name:'놀이터'}).name),1500,'count'); await ow(1700);
    camPlay(false); await ow(900);
    if(!short){
      if(mode==='race'){
        const ask=rnd(notMe); cheer=other(notMe,ask);
        await say(ask,OL('raceAsk',ask)); await say(me,OL('raceYes',me)); await say(cheer,OL('raceCheer',cheer));
      }else{
        cheer=rnd(kids.filter(p=>p!==me));
        await say(W,OL('wolfAsk',W)); if(me!==W) await say(me,OL('wolfYes',me)); await say(cheer,OL('wolfCheer',cheer));
      }
      oClear();
    }
    await oTitle(mode,ow);
    if(!short){
      const kday=new Date(), KNOW='pgr-know-'+mode, HEARD='pgr-heard-'+mode, today=`${kday.getFullYear()}-${kday.getMonth()+1}-${kday.getDate()}`;
      const voice=me.wolf?other(kids,cheer):me;
      const tellRule=async first=>{
        const F=wayFacs(), cap=async(t,line,ns,mk)=>{ last=t; oClear(); wayCam(ns); wayMark(mk); oCap(t,line); await ow(1300+80*line.length); };
        const roads=async t=>{
          if(F.up) await cap(t,OL('wayUp'),[F.up.s,F.up.e],{rings:[F.up.s],from:F.up.s,to:F.up.e});
          if(F.up2) await cap(t,OL('wayUp2').replace('{기구}',F.up2.kind),[F.up2.s,F.up2.e],{rings:[F.up2.s],from:F.up2.s,to:F.up2.e});
          if(F.down) await cap(t,OL('waySlide'),[F.down.s,F.down.e],{rings:[F.down.s],from:F.down.s,to:F.down.e}); };
        const home=()=>{ wayClear(); oCap(null); hideDice(); camPlay(false); };
        try{
          if(mode==='wolf'){
            if(first&&store.get('pgr-heard-race')!=='1'){ await roads(cheer); home(); await ow(500); }
            for(const l of OPEN_LINES.common.wolfRule) await say(W,l);
          } else {
            const t=rnd(notMe); if(first) await say(t,OL('raceFirst',t));
            oClear(); showDice(use3D()?die3HTML(3,t.i):dieHTML(3,'',t.i)); await cap(t,OL('wayDice'),[1,2,3],{rings:[1,2,3]}); hideDice();
            await roads(t); await cap(t,OL('raceRule',t),[100],{rings:[100]}); home(); await ow(500);
          }
        } finally{ wayClear(); oCap(null); hideDice(); }
      };
      if(store.get(HEARD)!=='1'){
        await tellRule(true); await say(voice,OL('knowOk',voice));
        store.set(HEARD,'1'); store.set(KNOW,today);
      } else if(store.get(KNOW)!==today){
        const asker=mode==='wolf'?W:rnd(notMe);
        oSay(asker,OL('know',asker)); sfx('ask'); await ow(400);
        const [b1,b2]=OPEN_LINES.common.knowBtn;
        const know=await oChoose([['yes',null,b1],['no',null,b2]]); if(!alive()) throw ABORT;
        await say(voice,OL(know==='yes'?'knowYes':'knowNo',voice));
        store.set(KNOW,today);
        if(know==='no'){ await tellRule(false); await say(voice,OL('remOk',voice)); }
      }
      const o=other(notMe,last); await say(o,OL('order',o));
    }
    oClear(); camGame();
    return g;
  }finally{
    if(UI.openTok===tok){ UI.openTok=null; UI.manualUntil=0; UI.camSlack=0; if(UI.cardTap&&!cardEl.classList.contains('show')) UI.cardTap=null; document.body.classList.remove('opening','ocenter'); }
  }
}

// ---- 끝 ----
function oAskRow(){
  const g=UI.game, ks=g.P.filter(p=>!p.human), a=ks[Math.floor(Math.random()*ks.length)]||g.P[0];
  UI.oAsk=a;
  return `<div class="row2 pfix oaskrow"><div class="oask"><span class="cf" style="--s:${SEAT[a.i]}">${a.face}</span><span class="sq" id="oaskT">${esc(OL('again',a))}</span></div><button type="button" class="b go" id="again" style="margin:0">응!</button><button type="button" class="b" id="pickAgain">아니</button></div>`;
}
function oAskBind(ready){
  $('again').onclick=()=>{ if(ready()) startGame(null,'again'); };
  $('pickAgain').onclick=()=>{ if(!ready()) return; $('again').style.display='none'; $('pickAgain').style.display='none';
    $('oaskT').textContent=OL('pickNew',UI.oAsk); sfx('tap'); setTimeout(()=>{ if(!ov.hidden&&$('oaskT')) showPick(); },1400); };
}



// ---- 속도 단추 ----
{ const z=$('zoom'), s=$('btnSpd'); if(z&&s) z.appendChild(s); }

// ---- 칩 줄이 오른쪽 위 단추와 겹치면 이름을 뺀다 ----
function fitHudRow(){
  const tr=$('topright'); if(!tr||!hud.childElementCount) return;
  hud.classList.remove('tight','tight2');
  const btns=[...tr.children].filter(b=>b.offsetParent!==null), left=btns.length?Math.min(...btns.map(b=>b.getBoundingClientRect().left)):innerWidth;
  if(hud.getBoundingClientRect().right>left-8) hud.classList.add('tight');
  { const c=hud.querySelector('.chip.ice'); if(c&&c.getBoundingClientRect().right>left-8) hud.classList.add('tight2'); }
  tlPlace();
}
addEventListener('resize',()=>setTimeout(fitHudRow,60));

// ---- 이야기 창 접기 ----
const tlog=document.createElement('div'); tlog.id='tlog'; tlog.hidden=true; tlog.setAttribute('aria-label','친구들 이야기'); $('ui').appendChild(tlog);
const tlBtn=document.createElement('button'); tlBtn.type='button'; tlBtn.id='tlBtn'; tlBtn.hidden=true; tlBtn.setAttribute('aria-label','친구들 이야기 보기'); tlBtn.setAttribute('aria-expanded','false');
tlBtn.innerHTML='<svg viewBox="0 0 62 52" aria-hidden="true"><path class="b" d="M31 4C47 4 59 12.5 59 23C59 33.5 47 42 31 42C28 42 25.2 41.7 22.6 41.1L9 49L12.6 37.6C7 34 3 28.8 3 23C3 12.5 15 4 31 4Z"/><circle class="d" cx="20" cy="23" r="3.4"/><circle class="d" cx="31" cy="23" r="3.4"/><circle class="d" cx="42" cy="23" r="3.4"/><circle class="dot" cx="55" cy="7" r="6"/></svg>';
$('ui').appendChild(tlBtn);
const TLG={open:false};
function tlPlace(){}
function tlRender(){
  const g=UI.game, L=UI.log.filter(x=>x.ev||(x.line&&g&&g.P[x.i]));
  if(!g||!L.length){ tlog.innerHTML=''; tlog.hidden=true; tlBtn.hidden=true; TLG.open=false; tlBtn.classList.remove('new'); return; }
  tlBtn.hidden=false;
  if(TLG.open) L.forEach(x=>{ x.tlShown=true; });
  tlBtn.classList.toggle('new',!TLG.open&&L.some(x=>x.line&&!x.tlShown));
  tlBtn.setAttribute('aria-expanded',TLG.open?'true':'false');
  tlog.hidden=!TLG.open; tlog.classList.toggle('open',TLG.open);
  if(!TLG.open){ tlog.innerHTML=''; return; }
  const S=L;
  tlog.innerHTML='<div class="more">지난 이야기 · 누르면 닫혀요</div>'+S.map((x,k)=>{ if(x.ev) return `<div class="ev">${esc(x.ev)}</div>`; const p=g.P[x.i], gr=x.grp&&((S[k-1]&&S[k-1].grp===x.grp)||(S[k+1]&&S[k+1].grp===x.grp));
    return `<div class="say${gr?' gr':''}"><span class="cf" style="--s:${SEAT[x.i]}">${p.face}</span><span class="sq">${esc(x.line)}</span></div>`; }).join('');
  tlog.scrollTop=tlog.scrollHeight;
}
for(const el of [tlog,tlBtn]) el.addEventListener('pointerdown',e=>e.stopPropagation());
{ const tog=e=>{ e.stopPropagation(); hideProfile(); TLG.open=!TLG.open; tlRender(); }; tlBtn.addEventListener('click',tog); tlog.addEventListener('click',tog); }
addEventListener('pointerdown',e=>{ if(TLG.open&&!e.target.closest('#tlog,#tlBtn')){ TLG.open=false; tlRender(); } },true);




// ---- 하늘 ----
function skyAvoid(W,H){
  const {w:vw,h:vh}=stageSize(), fitW=Math.max(W,H*vw/vh), k=vw/fitW, fitH=fitW*vh/vw, camL=W/2-fitW/2, camT=H/2-fitH/2, ku=UI.k||1;
  const wx=x=>camL+x/k, wy=y=>camT+y/k, R=(x0,y0,x1,y1)=>({x0:wx(x0),y0:wy(y0),x1:wx(x1),y1:wy(y1)});
  const tr=$('topright'), n=tr?[...tr.children].filter(b=>!b.hidden&&b.id!=='btnHelp').length:5;
  const bR=vw-10*ku, bL=bR-(n*40+(n-1)*8)*ku, bT=8*ku, bB=bT+40*ku;
  const hw=Math.max(hud.offsetWidth||0,470)*ku, hB=bT+44*ku;
  const z=$('zoom'), zw=(z&&z.offsetWidth||56)*ku, zh=(z&&z.offsetHeight||260)*ku;
  return { btnL:wx(bL), btnMid:wy((bT+bB)/2), band:wy(Math.max(bB,hB)+6*ku), top:wy(4*ku),
    rects:[R(bL-14*ku,-1e4,vw+1e4,bB+10*ku), R(-1e4,-1e4,10*ku+hw+12*ku,hB+10*ku), R(vw-10*ku-zw-12*ku,vh/2-zh/2-10*ku,vw+1e4,vh/2+zh/2+10*ku)] };
}
const hitAv=(av,x0,y0,x1,y1)=>!!av&&av.rects.some(b=>x1>b.x0&&x0<b.x1&&y1>b.y0&&y0<b.y1);
function sunSpot(av,W,sw,sh,busy){
  if(!av) return [W-sw-C*0.35,C*0.25];
  const x=Math.min(W-sw-C*0.2,av.btnL-C*0.3-sw), cands=[[x,Math.max(av.top,av.btnMid-sh/2)],[x,av.band+C*0.15],[x-sw*1.4,av.band+C*0.15]];
  return cands.find(([a,b])=>!hitAv(av,a,b,a+sw,b+sh)&&!hitBusy(busy,a,b,a+sw,b+sh))||cands[1];
}
function placeSky(){
  const q=UI.skyReq, svg=UI.svg; if(!q||!svg||!UI.vb) return;
  const old=svg.querySelector('#skyl'); if(old) old.remove();
  const tmp=document.createElementNS(NS,'g'); tmp.innerHTML=skyArt0(q.m,q.W,q.H,q.groundY,mulberry32(q.seed),q.busy,skyAvoid(q.W,q.H));
  const g=tmp.firstElementChild; if(!g) return; g.setAttribute('pointer-events','none');
  const deco=svg.querySelector('.deco'); svg.insertBefore(g,deco?deco.nextSibling:svg.firstChild);
}
{ let t=0; const again=()=>{ clearTimeout(t); t=setTimeout(placeSky,120); };
  addEventListener('resize',again); document.addEventListener('fullscreenchange',again); }

// ---- 이야기 줄 자리 ----

// ---- 내 카드 ----
const heldEl=document.createElement('div'); heldEl.id='held'; heldEl.hidden=true; heldEl.setAttribute('role','button'); heldEl.setAttribute('aria-label','내 카드'); $('ui').appendChild(heldEl);
heldEl.addEventListener('pointerdown',e=>e.stopPropagation());
heldEl.addEventListener('click',e=>{ e.stopPropagation(); const g=UI.game, H=g&&g.P.find(x=>x.human); if(H) showProfile(H.i); });
function renderHeld(){
  const g=UI.game; if(!g||g.over||document.body.classList.contains('opening')){ heldEl.hidden=true; return; }
  const H=g.P.find(x=>x.human), list=H?heldOf(H):[], pick=!!UI.handPick, used=!!UI.handUsed&&g.mode==='wolf';
  heldEl.hidden=!list.length; if(!list.length){ heldEl.dataset.k=''; return; }
  const key=list.map(h=>h.k).join(',')+(pick?'|p':'')+(used?'|u':''); if(heldEl.dataset.k===key) return; heldEl.dataset.k=key;
  heldEl.classList.toggle('pick',pick); heldEl.classList.toggle('used',used&&!pick);
  if(pick){
    heldEl.innerHTML=`<span class="hl">카드 쓰기</span>`+list.map(h=>h.i!=null?`<button type="button" class="hk f-${h.fam}" data-i="${h.i}"><b>${h.face}</b><small>${esc(h.name)}</small></button>`:`<span class="hk f-${h.fam} off"><b>${h.face}</b><small>${esc(h.name)}</small></span>`).join('');
    heldEl.querySelectorAll('button.hk').forEach(b=>b.addEventListener('click',e=>{ e.stopPropagation(); if(UI.handPick) UI.handPick(+b.dataset.i); }));
    return; }
  heldEl.innerHTML=list.slice(0,4).map((h,i)=>`<span class="mc f-${h.fam}" style="--i:${i}">${h.face}</span>`).join('')+`<span class="hn">${used?'이번 차례엔 한 장만':list.length+'장'}</span>`;
}

// ---- 오른쪽 아래 할 일 단추 ----
function actBtn(html,fn,cls){ dock.innerHTML=''; document.body.classList.add('dock'); document.body.classList.remove('dock2');
  const b=document.createElement('button'); b.type='button'; b.className='db act '+(cls||''); b.innerHTML=html; b.onclick=e=>{ e.stopPropagation(); fn(); }; dock.appendChild(b); return b; }
function actClear(cls){ const b=dock.querySelector('.db.act'+(cls?'.'+cls:'')); if(b) clearDock(); }

// ---- 카드 ----
const CARD_READ={slow:1.4,normal:1,fast:0.6,turbo:0.35};
function cardFirst(c){ const k=c.id||(c.bare?(/얼음!$/.test(c.name)?'ice':c.name):''); if(!k) return false;
  let s=[]; try{ s=JSON.parse(store.get('pgr-cards')||'[]'); }catch(e){} if(s.includes(k)) return false; s.push(k); store.set('pgr-cards',JSON.stringify(s)); return true; }
async function cardWait2(g,c){
  if(TURBO){ await g.sleep(c.id?2100:1700); return; }
  await new Promise(r=>setTimeout(r,500));
  if(g.dead) throw ABORT;
  const stop=cardFirst(c), len=(cardEl.textContent||'').replace(/\s+/g,'').length;
  let left=(1300+len*45)*(CARD_READ[UI.spd]||1);
  let tm=0;
  try{ await new Promise((res,rej)=>{ pending=rej;
      const done=()=>{ if(pending===rej) pending=null; UI.cardTap=null; res(); };
      UI.cardTap=done; actBtn(stop?`다음 ${FI('tap')}`:'다음',done,'cnext'); if(stop) return;
      const tick=()=>{ if(!UI.cardTap) return; if(!hooks.paused()) left-=200; if(left<=0) UI.cardTap(); else tm=setTimeout(tick,200); }; tm=setTimeout(tick,200); }); }
  finally{ clearTimeout(tm); UI.cardTap=null; actClear('cnext'); }
}


function groundCells(m){ const out=[]; for(let n=1;n<=100;n++){ const d=m.dpos[n]; if(d&&d.y<0.01) out.push(n); } return out; }
function groundRuns(m){ const g=groundCells(m), runs=[]; for(const n of g){ const r=runs[runs.length-1]; if(r&&r[r.length-1]===n-1) r.push(n); else runs.push([n]); } return runs; }
function groundSpans(m){ const L=UI.L; if(!L) return []; return groundRuns(m).map(r=>{ const xs=r.map(n=>L.top(n).x); return [Math.min(...xs)-C*0.7,Math.max(...xs)+C*0.7]; }); }

const DAYK=[
  {t:0,    sun:[.07,.70], k: 1.30, v: .34, op:.26, sky:['#8fcbec','#c9e8f7','#ffe9cc'], tint:[1,.95,.88], star:0},
  {t:3,    sun:[.24,.38], k: 0.70, v: .22, op:.30, sky:['#6cbdec','#b0def6','#f2f8ee'], tint:[1,.99,.96], star:0},
  {t:7,    sun:[.46,.24], k: 0.10, v: .02, op:.32, sky:['#5fb8ec','#a7dbf6','#e6f7ff'], tint:[1,1,1],     star:0},
  {t:10,   sun:[.60,.27], k:-0.35, v:-.14, op:.30, sky:['#62b6ea','#acdcf5','#f4f6e2'], tint:[1,.99,.95], star:0},
  {t:13,   sun:[.72,.44], k:-0.80, v:-.28, op:.26, sky:['#6aa9df','#c8d9e6','#ffe2b0'], tint:[1,.94,.84], star:0},
  {t:15.5, sun:[.80,.62], k:-1.20, v:-.36, op:.20, sky:['#7480c2','#f3a27c','#ffd49a'], tint:[1,.86,.72], star:0},
  {t:17.5, sun:[.82,.74], k:-1.50, v:-.40, op:.05, sky:['#4c4f94','#c27f8c','#f2a77c'], tint:[.82,.74,.76], star:.4},
  {t:18.5, sun:null,      k: 0,    v: 0,   op:0,   sky:['#1f2656','#474c8c','#8c78a8'], tint:[.60,.62,.82], star:1} ];
const DAY_LIT=18;
const DAY_MOON={t0:17.5, t1:26, from:[.14,.62], to:[.36,.22]};
function dayT(){ if(UI.dayForce!=null) return UI.dayForce; return UI.inGame? Math.max(0,(UI.turns||0)-1)/4 : 0; }
function dayAt(t){
  const K=DAYK; if(t<=K[0].t) return Object.assign({sunA:1},K[0],{t}); if(t>=K[K.length-1].t) return Object.assign({sunA:0},K[K.length-1],{t});
  let i=0; while(K[i+1].t<t) i++; const a=K[i], b=K[i+1], u=(t-a.t)/(b.t-a.t), L=(x,y)=>x+(y-x)*u;
  const hx=c=>[1,3,5].map(j=>parseInt(c.slice(j,j+2),16)), mix=(c1,c2)=>'#'+hx(c1).map((v,j)=>Math.round(L(v,hx(c2)[j])).toString(16).padStart(2,'0')).join('');
  return { t, sun: a.sun&&b.sun? [L(a.sun[0],b.sun[0]),L(a.sun[1],b.sun[1])] : (a.sun&&u<.5? a.sun : null), sunA: a.sun&&!b.sun? Math.max(0,1-u*2):1,
    k:L(a.k,b.k), v:L(a.v,b.v), op:L(a.op,b.op), sky:a.sky.map((c,j)=>mix(c,b.sky[j])), tint:a.tint.map((v,j)=>L(v,b.tint[j])), star:L(a.star,b.star) };
}
const DAY={ cur:null, from:null, to:null, t0:0, dur:1600 };
function dayInit(){
  const svg=UI.svg, m=UI.map; if(!svg||!m) return;
  const st=svg.querySelector('#static'), tk=svg.querySelector('#toks'), rects=[...svg.querySelectorAll('.deco>rect')]; if(!st||rects.length<2) return;
  const NSs='http://www.w3.org/2000/svg', gy=+rects[1].getAttribute('y'), W=UI.vb.W, BB=C*1.3, BF=C*1.45, f=v=>v.toFixed(1);
  const mk=(tag,at,html)=>{ const e=document.createElementNS(NSs,tag); for(const a in at) e.setAttribute(a,at[a]); if(html) e.innerHTML=html; return e; };
  DAY.gy=gy; DAY.W=W; DAY.H=UI.vb.H;
  const defs=mk('defs',{id:'dayDefs'},`<clipPath id="dayCB"><rect x="${f(-W*4)}" y="${f(gy-BB)}" width="${f(W*9)}" height="${f(BB)}"/></clipPath><clipPath id="dayCF"><rect x="${f(-W*4)}" y="${f(gy)}" width="${f(W*9)}" height="${f(BF)}"/></clipPath>`);
  const skyl=svg.querySelector('#skyl'), deco=svg.querySelector('.deco'), after=skyl||deco;
  svg.insertBefore(defs,after.nextSibling);
  let s2=''; let r=(m.seed|0)^0x2f6a; const bb=st.getBBox(); DAY.bb={x:bb.x,y:bb.y,w:bb.width,h:bb.height};
  for(let i=0;i<30;i++){ r=(Math.imul(r,1103515245)+12345)>>>0; const x=-W*0.5+(r/4294967296)*W*2; r=(Math.imul(r,1103515245)+12345)>>>0; const y=bb.y-C*3+(r/4294967296)*(gy-BB-C-bb.y+C*3);
    s2+=`<circle cx="${f(x)}" cy="${f(y)}" r="${2+i%3}" fill="#fffbe8"/>`; }
  const stars=mk('g',{id:'dayStars','pointer-events':'none',opacity:0},s2); svg.insertBefore(stars,defs.nextSibling);
  const crs=((m.seed|0)>>>3)%2===1, msrc=(typeof HN_IMG!=='undefined')&&(crs?HN_IMG.crescent:HN_IMG.moon);
  const moon=mk('g',{id:'dayMoon','pointer-events':'none',visibility:'hidden'}, msrc? `<image href="${msrc}" xlink:href="${msrc}" x="0" y="0" width="${crs?93.4:100}" height="100"/>` :
    `<circle cx="50" cy="50" r="44" fill="#fff7d6" stroke="${OUTS}" stroke-width="4"/>`);
  svg.insertBefore(moon,stars.nextSibling); DAY.moon=moon;
  const back=mk('g',{id:'dayBack','pointer-events':'none'},`<rect x="${f(-W*4)}" y="${f(gy-BB)}" width="${f(W*9)}" height="${f(BB)}" fill="#b9dd98"/><rect x="${f(-W*4)}" y="${f(gy-BB)}" width="${f(W*9)}" height="4" fill="#a3cf83"/>`);
  svg.insertBefore(back,moon.nextSibling);
  { const HZ={tree:[256,256],oak:[278,280],chestnut:[251,280],grove:[280,244],appleTree:[256,280],pine:[211,240],bush:[224,224],stump:[160,110],
      playSlide:[256,256],playSwing:[256,256],playSeesaw:[256,256],playJungle:[256,256],sandbox:[224,224],bench:[224,224],ball:[224,224]};
    const GI=k=>{ if(k.startsWith('H.')){ const n=k.slice(2), z=HZ[n]; return (typeof HN_IMG!=='undefined'&&HN_IMG[n]&&z)?{src:HN_IMG[n],w:z[0],h:z[1]}:null; }
      if(k.startsWith('PP.')) return (typeof PP!=='undefined'&&PP[k.slice(3)])||null; return (typeof P3!=='undefined'&&P3[k])||null; };
    const play=m.theme==='play', fr=mulberry32((m.seed|0)^(play?0x51ab3c:0x2e7f19)), items=[], X0=bb.x-W*0.42, X1=bb.x+bb.width+W*0.42;
    const pick=a=>a[Math.floor(fr()*a.length)];
    const bag=a=>{ let q=[]; return ()=>{ if(!q.length){ q=a.slice(); for(let i=q.length-1;i>0;i--){ const j=Math.floor(fr()*(i+1)); [q[i],q[j]]=[q[j],q[i]]; } } return q.pop(); }; };
    const SP=10;
    const row=(u0,u1,step0,step1,keys,H0,j0)=>{ for(let x=X0+fr()*C*step1*SP;x<X1;x+=C*SP*(step0+fr()*(step1-step0))) { const k=keys(); items.push([u0+fr()*(u1-u0),x,k,H0*(KH[k]||1)*(0.85+fr()*0.3),fr()<0.5]); } };
    const KH={'H.stump':0.4,'H.bush':0.7,'H.bench':0.55,'c_grove1':0.85,'c_grove2':0.85};
    const TREE_H=['H.tree','H.oak','H.chestnut','H.grove','H.appleTree','H.pine','H.bush'], TREE_S=['c_tr1','c_tr2','c_tr3','c_tr4','c_grove1','c_grove2'];
    if(!play){
      row(0,0.05,0.8,1.5,bag(TREE_H.concat(TREE_S,TREE_S)),C*1.9);
      row(0.22,0.5,1.8,3.2,bag(TREE_H.concat(['c_apple','c_sapling','c_tr1','c_tr3','c_grove1'])),C*1.9,2);
      row(0.62,0.88,3.4,5.6,bag(TREE_H.concat(['c_apple','H.stump'])),C*1.9,3);
      const K=['c_berry','c_bed','c_bed','c_tulipR','c_tulipY','c_cosmos','c_daisy','c_violet','c_grassA','c_grassB','c_grassB','c_reedC','c_mush','c_clover','c_stump'];
      for(let x=bb.x-W*0.35+fr()*C*0.95*SP;x<bb.x+bb.width+W*0.35;x+=C*SP*(0.45+fr()*0.5)){ const k=pick(K), I=GI(k); if(I) items.push([0.1+fr()*0.8,x,k,I.h*1.15,fr()<0.5]); }
    } else {
      row(0,0.05,0.9,1.7,bag(['H.tree','H.bush','H.grove','H.bush','c_tr1','c_tr3','c_grove1']),C*1.6);
      const EQ=bag(['H.playSlide','H.playSwing','H.playSeesaw','H.playJungle','H.sandbox','PP.gp1','PP.gp2','PP.gp3','PP.gp4','PP.gp5','PP.gp6','PP.gp7','horse','duck']);
      const eqH=k=>k==='horse'||k==='duck'?C*0.85:k==='H.sandbox'?C*0.9:k==='PP.gp2'||k==='PP.gp3'||k==='PP.gp6'?C*0.8:C*1.35;
      for(const [u0,u1,s0,s1] of [[0.25,0.5,2.4,3.6],[0.6,0.86,3.6,5.6]]) for(let x=X0+fr()*C*s1*SP;x<X1;x+=C*SP*(s0+fr()*(s1-s0))){ const k=EQ(); items.push([u0+fr()*(u1-u0),x,k,eqH(k),fr()<0.5]); }
      row(0.3,0.85,4,7,bag(['H.tree','H.bush','H.bench','H.oak']),C*1.4,4);
    }
    items.sort((p,q)=>p[0]-q[0]);
    const used={}, L=['','',''];
    for(const [u,x,k,H0,fl] of items){ const I=GI(k); if(!I) continue; const sc=0.42+0.8*u, h=H0*sc, w=h*I.w/I.h, yb=u<0.06?gy-BB+3+u*20:gy-BB*(1-u);
      const id='dfI'+k.replace(/\W/g,'_'); used[id]=I; const sx=w/I.w, sy=h/I.h;
      L[u<0.2?0:u<0.6?1:2]+=`<use href="#${id}" xlink:href="#${id}" transform="translate(${f(fl?x+w/2:x-w/2)} ${f(yb-h)}) scale(${(fl?-sx:sx).toFixed(4)} ${sy.toFixed(4)})"/>`; }
    let df=''; for(const id in used){ const I=used[id]; df+=`<image id="${id}" href="${I.src}" xlink:href="${I.src}" x="0" y="0" width="${I.w}" height="${I.h}" preserveAspectRatio="none"/>`; }
    const farG=mk('g',{id:'dayFar','pointer-events':'none'},`<defs>${df}</defs><g opacity=".7">${L[0]}</g><g opacity=".86">${L[1]}</g><g>${L[2]}</g>`);
    svg.insertBefore(farG,back.nextSibling); bakeFar(farG,m);
  }
  const sh=mk('g',{id:'dayShadow','pointer-events':'none'}), g2=mk('g',{id:'dayShM'}), im=mk('image',{id:'dayShImg',x:0,y:0,width:1,height:1,preserveAspectRatio:'none'});
  g2.appendChild(im); sh.appendChild(g2); svg.insertBefore(sh,back.nextSibling); DAY.back=back; DAY.sh=sh; DAY.stars=stars; DAY.shImg=im;
  const bimg=st.getAttribute('data-baked')&&st.querySelector('image'); if(bimg) dayBaked(bimg.getAttribute('href'),W,DAY.H);
  const tsh=mk('g',{id:'dayTokSh','pointer-events':'none'}); if(tk) svg.insertBefore(tsh,tk); DAY.tsh=tsh;
  const lamps=mk('g',{id:'dayLamps','pointer-events':'none'}), lights=[], glassL=[];
  const rnd=mulberry32((m.seed|0)^0x1a2b3c);
  const ends=[bb.x-C*1.5, bb.x+bb.width+C*1.5], ends2=[bb.x-C*0.55, bb.x+bb.width+C*0.55];
  let cid=0; const defsL=[];
  const lampImg=(k,x,yTop,lo,hi,glowF,R)=>{ const I0=P3[k+'0'], I1=P3[k+'1']; if(!I0||!I1) return; const x0=x-I0.w/2;
    lamps.innerHTML+=F2IMG(I0,x0,yTop); const id='dayLc'+(cid++);
    defsL.push(`<clipPath id="${id}"><rect x="${f(x0)}" y="${f(yTop+I0.h*lo)}" width="${f(I0.w)}" height="${f(I0.h*(hi-lo))}"/></clipPath>`);
    glassL.push(`<g clip-path="url(#${id})">${F2IMG(I1,x0,yTop)}</g>`); lights.push([x,yTop+I0.h*glowF,R]); };
  if(m.theme==='play'){
    ends.forEach(x=>{ const I=P3.lampT0; if(I) lampImg('lampT',x,gy+C*0.7-I.h,0.0,0.22,0.13,C*1.5); });
    ends2.forEach(x=>{ const I=P3.lampL0; if(I) lampImg('lampL',x,gy+C*0.75-I.h,0.0,0.32,0.18,C*0.8); });
  } else {
    const L=UI.L, cand=[]; for(let n=2;n<=99;n++){ const d=m.dpos&&m.dpos[n]; if(d&&d.y>0.01) cand.push(n); }
    for(let i=cand.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [cand[i],cand[j]]=[cand[j],cand[i]]; }
    const want=4+Math.floor(rnd()*3), got=[];
    for(const n of cand){ if(got.length>=want) break; const p=L.top(n); if(got.some(q=>Math.abs(q.x-p.x)<C*3&&Math.abs(q.y-p.y)<C*2.5)) continue; got.push(p); }
     (UI.knots||[]).forEach(k=>{ const K=P5.knot1; glassL.push(F2IMG(K,k.x-K.w/2,k.y-K.h/2)); lights.push([k.x,k.y,C*0.5]); });
    { const gx=[]; for(let n=1;n<=100;n++){ const d=m.dpos&&m.dpos[n]; if(d&&d.y<=0.01) gx.push(UI.L.top(n).x); } const xs=gx.length?[Math.min(...gx)-C*0.95,Math.max(...gx)+C*0.95]:ends; P3.fLamp0=P5.fLamp0; P3.fLamp1=P5.fLamp1; const I=P5.fLamp0; xs.map(x=>(typeof UI.signX==='number'&&Math.abs(x-UI.signX)<C*1.2)?UI.signX+(x<bb.x+bb.width/2?-1:1)*C*1.2:x).forEach(x=>lampImg('fLamp',x,gy+C*0.62-I.h,0.06,0.33,0.2,C*1.0));    }
  }
  defs.innerHTML+=defsL.join('');
  svg.insertBefore(lamps,st.nextSibling);
  const tint=mk('rect',{id:'dayTint',x:f(-W*4),y:f(-DAY.H*6),width:f(W*9),height:f(DAY.H*12),fill:'#ffffff','pointer-events':'none'}); tint.style.mixBlendMode='multiply'; svg.appendChild(tint); DAY.tint=tint;
  let gl=''; for(const [x,y,R] of lights) gl+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="#ffe9a0" opacity=".18"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R*0.62)}" fill="#ffe9a0" opacity=".28"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R*0.3)}" fill="#fff6cf" opacity=".5"/>`;
  const lit=mk('g',{id:'dayLit','pointer-events':'none',opacity:0},`<g style="mix-blend-mode:screen">${gl}</g>${glassL.join('')}`); svg.appendChild(lit); DAY.lit=lit; DAY.litOn=null;
  DAY.cur=dayAt(dayT()); DAY.to=null; dayApply(DAY.cur);
}
function dayBaked(u,W,H){
  if(!DAY.shImg||!u) return; const gy=DAY.gy, Hs=C*6, y0=Math.max(0,gy-Hs), hh=gy-y0; if(hh<=0) return;
  const img=new Image(), want=DAY.shImg;
  img.onload=()=>{ try{
    if(DAY.shImg!==want) return; const ky=img.height/H, sc=Math.min(0.6,4096/W), cw=Math.max(1,Math.round(W*sc)), ch=Math.max(1,Math.round(hh*sc));
    const cv=document.createElement('canvas'); cv.width=cw; cv.height=ch; const c=cv.getContext('2d');
    c.drawImage(img,0,y0*ky,img.width,hh*ky,0,0,cw,ch); c.globalCompositeOperation='source-in'; c.fillStyle='#22344f'; c.fillRect(0,0,cw,ch);
    cv.toBlob(b=>{ if(!b||DAY.shImg!==want) return; if(DAY.shURL) URL.revokeObjectURL(DAY.shURL); DAY.shURL=URL.createObjectURL(b);
      want.setAttribute('href',DAY.shURL); want.setAttribute('x',0); want.setAttribute('y',y0.toFixed(1)); want.setAttribute('width',W); want.setAttribute('height',hh.toFixed(1)); },'image/png');
  }catch(e){ console.log('day shadow fail',e&&e.message); } };
  img.src=u;
}
function dayTick(){ if(!UI.svg||!DAY.cur) return; DAY.from=DAY.cur; DAY.to=dayAt(dayT()); DAY.t0=performance.now(); }
function dayMix(a,b,u){ const L=(x,y)=>x+(y-x)*u, hx=c=>[1,3,5].map(j=>parseInt(c.slice(j,j+2),16)), mix=(c1,c2)=>'#'+hx(c1).map((v,j)=>Math.round(L(v,hx(c2)[j])).toString(16).padStart(2,'0')).join('');
  return { t:L(a.t,b.t), sun: a.sun&&b.sun?[L(a.sun[0],b.sun[0]),L(a.sun[1],b.sun[1])]:(u<.5?a.sun:b.sun), sunA:L(a.sunA,b.sunA), k:L(a.k,b.k), v:L(a.v,b.v), op:L(a.op,b.op),
    sky:a.sky.map((c,j)=>mix(c,b.sky[j])), tint:a.tint.map((v,j)=>L(v,b.tint[j])), star:L(a.star,b.star) }; }
function dayApply(p){
  const svg=UI.svg; if(!svg||!DAY.sh) return; const gy=DAY.gy, t=p.tint;
  const hx=c=>[1,3,5].map(j=>parseInt(c.slice(j,j+2),16)), hex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
  svg.querySelectorAll('#skyG stop').forEach((s,i)=>{ if(p.sky[i]) s.setAttribute('stop-color',hex(hx(p.sky[i]).map((v,j)=>v/t[j]))); });
  DAY.tint.setAttribute('fill',hex(t.map(v=>v*255)));
  const back=p.v>0, sh=DAY.sh, st=svg.querySelector('#static');
  if(back&&sh.previousSibling!==DAY.back) svg.insertBefore(sh,DAY.back.nextSibling);
  if(!back&&st&&sh.previousSibling!==st) svg.insertBefore(sh,st.nextSibling);
  sh.setAttribute('clip-path',back?'url(#dayCB)':'url(#dayCF)'); sh.setAttribute('opacity',p.op.toFixed(3)); sh.style.display=p.op>0.005?'':'none';
  const v=Math.abs(p.v)<0.004?(p.v<0?-0.004:0.004):p.v;
  svg.querySelector('#dayShM').setAttribute('transform',`matrix(1 0 ${(-p.k).toFixed(4)} ${v.toFixed(4)} ${(p.k*gy).toFixed(2)} ${(gy*(1-v)).toFixed(2)})`);
  DAY.stars.setAttribute('opacity',p.star.toFixed(2));
  const on=p.t>=DAY_LIT; DAY.lit.setAttribute('opacity',on?Math.min(1,(p.t-DAY_LIT)+0.5).toFixed(2):'0');
  DAY.cur=p; daySun(); dayMoon(); dayTok();
}
function setA(e,k,v){ v=String(v); if(e.getAttribute(k)!==v) e.setAttribute(k,v); }
function dayTok(){
  const p=DAY.cur, g=DAY.tsh; if(!p||!g||!UI.tok) return; const on=p.op>0.005;
  if(g.childNodes.length!==UI.tok.length){ g.innerHTML=UI.tok.map(()=>'<ellipse fill="#22344f"/>').join(''); }
  const len=Math.min(1.6,Math.abs(p.k))*C*0.35, dir=p.k>=0?1:-1;
  UI.tok.forEach((t,i)=>{ const e=g.childNodes[i]; if(!e) return; if(!on||!t||t.el.style.display==='none'||t.el.getAttribute('visibility')==='hidden'){ setA(e,'rx',0); return; }
    setA(e,'cx',(t.x+dir*len*0.5).toFixed(1)); setA(e,'cy',(t.y+1).toFixed(1)); setA(e,'rx',(C*0.2+len*0.5).toFixed(1)); setA(e,'ry',(C*0.07).toFixed(1)); setA(e,'opacity',Math.min(.45,p.op*1.4).toFixed(2)); });
}
function daySun(){
  const svg=UI.svg, p=DAY.cur; if(!svg||!p) return; const skyl=svg.querySelector('#skyl'), sun=skyl&&skyl.firstElementChild; if(!sun) return;
  if(!sun.dataset.ow){ const b=sun.getBBox(); sun.dataset.ox=b.x; sun.dataset.oy=b.y; sun.dataset.ow=b.width||1; }
  if(!p.sun||p.sunA<=0.01){ sun.setAttribute('visibility','hidden'); return; } sun.removeAttribute('visibility'); sun.setAttribute('opacity',p.sunA.toFixed(2));
  const ctm=svg.getScreenCTM(); if(!ctm) return; const M=ctm.inverse(), R=svg.getBoundingClientRect(), vw=R.width, vh=R.height, size=Math.min(vw,vh)*0.17;
  const a=new DOMPoint(R.left+p.sun[0]*vw-size/2, R.top+p.sun[1]*vh-size/2).matrixTransform(M), b=new DOMPoint(R.left+p.sun[0]*vw+size/2, R.top).matrixTransform(M), s=(b.x-a.x)/+sun.dataset.ow;
  sun.setAttribute('transform',`translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) scale(${s.toFixed(4)}) translate(${-sun.dataset.ox} ${-sun.dataset.oy})`);
}
function dayMoon(){
  const svg=UI.svg, p=DAY.cur, mo=DAY.moon; if(!svg||!p||!mo) return; const M0=DAY_MOON;
  if(p.t<M0.t0){ mo.setAttribute('visibility','hidden'); return; }
  const u=Math.min(1,(p.t-M0.t0)/(M0.t1-M0.t0)), x=M0.from[0]+(M0.to[0]-M0.from[0])*u, y=M0.from[1]+(M0.to[1]-M0.from[1])*u;
  const ctm=svg.getScreenCTM(); if(!ctm) return; const Mi=ctm.inverse(), R=svg.getBoundingClientRect(), size=Math.min(R.width,R.height)*0.13;
  const a=new DOMPoint(R.left+x*R.width-size/2, R.top+y*R.height-size/2).matrixTransform(Mi), b=new DOMPoint(R.left+x*R.width+size/2, R.top).matrixTransform(Mi);
  mo.removeAttribute('visibility'); mo.setAttribute('opacity',Math.min(1,(p.t-M0.t0)/1.2).toFixed(2)); mo.setAttribute('transform',`translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) scale(${((b.x-a.x)/100).toFixed(4)})`);
}
function dayFrame(now){
  if(!DAY.cur) return;
  if(DAY.to){ const u=Math.min(1,(now-DAY.t0)/DAY.dur), e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2; dayApply(dayMix(DAY.from,DAY.to,e)); if(u>=1) DAY.to=null; }
  else { const sky=UI.svg&&UI.svg.querySelector('#skyl'), sun=sky&&sky.firstElementChild; if(DAY.seen!==UI.view||DAY.seenBy!==sun||DAY.seenMoon!==DAY.moon||DAY.seenAt!==DAY.cur){ DAY.seen=UI.view; DAY.seenBy=sun; DAY.seenMoon=DAY.moon; DAY.seenAt=DAY.cur; daySun(); dayMoon(); } dayTok(); }
}
UI.dayDbg={tick:dayTick};

const G3={ top:0.08, base0:0.16 };
function gNumDy(n){ const m=UI.map; return (m&&m.dpos&&m.dpos[n]&&m.dpos[n].y<0.01&&m.forest2)? C*0.13 : 9; }
function groundTiles(m,top,groundY,play){
  const runs=groundRuns(m); if(!runs.length||typeof P3==='undefined') return '';
  const rnd=mulberry32(m.seed^0x6a0d3d), STY=play?['rubber','sand']:['stream','path','grassB'];
  const f=v=>v.toFixed(1), OL=`stroke="${OUTS}" stroke-width="2.4" stroke-linejoin="round"`;
  let defs='', back='', base='', cell='', front=''; let last=-1, pid=0, X0=1e9, X1=-1e9; const sty=[];
  const put=(k,x,yb,fl)=>{ const I=P3[k]; if(!I) return ''; const y=yb-I.h; return fl?`<g transform="translate(${f(2*x)} 0) scale(-1 1)">${F2IMG(I,x-I.w/2,y)}</g>`:F2IMG(I,x-I.w/2,y); };
  for(const r of runs){
    let k=last<0?(Math.imul(m.seed|0,2654435761)>>>0)%STY.length:Math.floor(rnd()*STY.length); if(k===last&&STY.length>1) k=(k+1)%STY.length; last=k;
    let key=STY[k]; if(key==='rubber') key='rubber_'+['r','b','g'][Math.floor(rnd()*3)];
    const P=r.map(n=>top(n)), ty=P[0].y, w=C*0.92, xa=Math.min(...P.map(p=>p.x))-w*0.75, xb=Math.max(...P.map(p=>p.x))+w*0.75; X0=Math.min(X0,xa); X1=Math.max(X1,xb); sty.push([xa,xb,key]);
    const I=P3[key], b0=ty+C*G3.base0, id='g3p'+(pid++);
    defs+=`<pattern id="${id}" patternUnits="userSpaceOnUse" x="${f(xa)}" y="${f(b0)}" width="${f(I.w)}" height="${f(I.h)}"><image href="${I.src}" xlink:href="${I.src}" width="${f(I.w)}" height="${f(I.h)}" preserveAspectRatio="none"/></pattern>`;
    base+=`<rect x="${f(xa)}" y="${f(b0)}" width="${f(xb-xa)}" height="${f(I.h)}" rx="${f(I.h*0.35)}" fill="url(#${id})"${key==='grassB'?'':' '+OL}/>`;
    r.forEach((n,i)=>{ const p=P[i], ck=play?`cush${(n>>2)%2}_${['r','b','g','y'][n%4]}`:`st${n%4}`, J=P3[ck]; if(!J) return;
      cell+=F2IMG(J,p.x-J.w/2,p.y-C*G3.top); });
  }
  const pick=a=>a[Math.floor(rnd()*a.length)], nearStream=x=>sty.some(([a,b,k])=>k==='stream'&&x>a-C&&x<b+C);
  const BACK=play?['bu0','bu1','gr2','fl5']:['c_berry','c_bed','c_tulipR','c_tulipY','c_cosmos','c_daisy','c_violet','c_grassB','c_grassA'], FRONT=play?['gr0','gr1','peb0','peb1']:['c_grassA','c_grassB','c_clover','c_daisy','c_violet','c_mush','peb0','peb1'];
  if(play){
    for(const [x,s] of [[X0-C*0.6,-1],[X1+C*0.6,1]]){ back+=put(pick(BACK),x,groundY+1,rnd()<.5); front+=put(pick(FRONT),x+s*C*0.7,groundY+C*(0.9+rnd()*0.2),rnd()<.5); }
    for(let x=X0+C*1.2;x<X1-C;x+=C*(2.2+rnd()*1.2)) if(rnd()<0.5) front+=put(pick(['gr0','gr1']),x,groundY+C*(0.95+rnd()*0.15),rnd()<.5);
  } else {
    for(let x=X0-C*1.2;x<X1+C*1.2;x+=C*(1.1+rnd()*0.6)) if(rnd()<0.7){ const k=nearStream(x)&&rnd()<0.5?'c_reedC':pick(BACK); back+=put(k,x,groundY+1,rnd()<.5); }
    for(let x=X0-C*0.8;x<X1+C*0.8;x+=C*(0.8+rnd()*0.5)) if(rnd()<0.6) front+=put(pick(FRONT),x,groundY+C*(0.85+rnd()*0.3),rnd()<.5);
  }
  return `<g class="gtiles"><defs>${defs}</defs>${back}${base}${cell}${front}</g>`;
}

const P4={tArch:{w:74,h:149,src:'data:image/webp;base64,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'}};
const P5={"knot0": {"w": 35, "h": 35.0, "src": "data:image/webp;base64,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"}, "knot1": {"w": 35, "h": 34.9, "src": "data:image/webp;base64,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"}, "fLamp0": {"w": 26.0, "h": 77, "src": "data:image/webp;base64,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"}, "fLamp1": {"w": 26.0, "h": 77, "src": "data:image/webp;base64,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"}};
function a3img(I,x,y,w,h,flip){ const s=F2IMG(I,x,y,w,h); return flip?`<g transform="translate(${(2*x+w).toFixed(1)} 0) scale(-1 1)">${s}</g>`:s; }
function a3row(L,M,W,H,cx,yb,extra){
  const lw=L.w*H/L.h, mw=M.w*H/M.h, n=Math.max(0,Math.round((W-2*lw)/mw)), mws=n?(Math.max(W,2*lw+mw)-2*lw)/n:0, tot=2*lw+n*mws, x0=cx-tot/2, y=yb-H;
  let s=a3img(L,x0,y,lw,H); for(let i=0;i<n;i++){ s+=a3img(extra&&extra.mid?extra.mid(i):M,x0+lw+i*mws,y,mws+0.6,H); } s+=a3img(L,x0+lw+n*mws,y,lw,H,true);
  return {s,x0,tot,y,n,mws,lw};
}
function playRoof(c,cx,yb,tw,u){
  if(tw<=C*3.0){
    const I=u<0.5?P3['roof6w_'+c]:P3['cirCone_'+c]; if(!I) return '';
    const w=tw, h=I.h*w/I.w, dn=h*(u<0.5?0.07:0.045)+3; return a3img(I,cx-w/2,yb-h+dn,w,h);
  }
  const L=P3['cirL_'+c], M=P3['cirM_'+c], T=P3['cirTop_'+c]; if(!L||!M) return '';
  const H=Math.min(C*1.6,Math.max(C*1.1,tw*0.32)), r=a3row(L,M,tw,H,cx,yb); let s=r.s;
  if(T){ const tw2=T.w*0.9, th=T.h*0.9; for(let i=1;i<r.n;i+=3) s+=a3img(T,r.x0+r.lw+(i+0.5)*r.mws-tw2/2,r.y-th+4,tw2,th); }
  return s;
}
function wallPanel(z,rnd,c,x,y,w,h){
  const pics=['pFlower','pButter','pFish','pRain','pStar'].concat(c==='y'?[]:['pSun']);
  let I;
  if(z<0.33) I=PP['play'+(3+Math.floor(rnd()*6))];
  else if(z<0.5) I=P3[pics[Math.floor(rnd()*pics.length)]+'_'+c];
  else if(z<0.58) I=P3['pHoles_'+c];
  else if(z<0.65) I=P3['pNet_'+c];
  else if(z<0.75) I=PP['panel1_'+c];
  else if(z<0.85) I=PP['panel2_'+c];
  else I=PP['panel0_'+c];
  return I?F2IMG(I,x,y,w,h):'';
}
function tunnelOK(P){ const A=P[0], B=P[P.length-1]; if(Math.abs(A.y-B.y)>3||Math.abs(B.x-A.x)<C*1.5) return false; return P.every(p=>Math.abs(p.y-A.y)<7); }
function tunnelArt(P,c,u){
  const A=P[0], B=P[P.length-1], xa=Math.min(A.x,B.x), xb=Math.max(A.x,B.x), y=A.y, tube=u<0.6;
  const E=P3[(tube?'tubeEnd_':'netEnd_')+c], M=P3[(tube?'tubeMid_':'netMid_')+c], Wn=P3['tubeWin_'+c]; if(!E||!M) return '';
  const H=M.h, ew=E.w*H/E.h, yb=y+(tube?9:7), mw=M.w, n=Math.max(1,Math.round((xb-xa)/mw)), ms=(xb-xa)/n;
  let s=''; for(let i=0;i<n;i++) s+=a3img(tube&&Wn&&i%3===1?Wn:M,xa+i*ms,yb-H,ms+0.6,H);
  s+=a3img(E,xa-ew*0.6,yb-H,ew,H)+a3img(E,xb-ew*0.4,yb-H,ew,H,true);
  return s;
}
function forestRoof(xa,xb,y,u,u2){
  const OL=`stroke="${OUTS}" stroke-width="2.4" stroke-linejoin="round"`, cx=(xa+xb)/2, W=xb-xa;
  const kind=u<0.4?'gab':u<0.75?'leaf':'per', ph=kind==='per'?C*1.0:C*1.25, yb=y-ph+8;
  let s=''; for(const px of [xa+C*0.18,xb-C*0.18]) s+=`<rect x="${(px-4.5).toFixed(1)}" y="${(y-ph).toFixed(1)}" width="9" height="${(ph+2).toFixed(1)}" rx="3" fill="#a8743f" ${OL}/>`;
  if(kind==='per'){ const E=P3.perE, M=P3.perM; if(E&&M) s+=a3row(E,M,W+C*0.3,E.h,cx,yb+E.h*0.35).s; return s; }
  const L=P3[kind==='gab'?'gabL':'leafL'], M=P3[kind==='gab'?'gabM':'leafM'], S=P3[kind==='gab'?'gabW':'leafS']; if(!L||!M) return s;
  if(W<C*2.3&&S){ const w=W+C*0.6, h=S.h*w/S.w; return s+a3img(S,cx-w/2,yb-h+C*0.1,w,h); }
  const r=a3row(L,M,W+C*0.5,L.h,cx,yb); s+=r.s;
  if(kind==='gab'&&P3.ridge){ const R=P3.ridge, rh=R.h, rw=R.w; for(let x=r.x0+r.lw*0.55;x<r.x0+r.tot-r.lw*0.55-rw*0.3;x+=rw*0.95) s+=a3img(R,x,r.y-rh*0.55,rw,rh); }
  return s;
}

if(typeof P6!=='undefined'&&typeof P3!=='undefined') for(const k in P6) P3['c_'+k]=P6[k];
if(typeof P7!=='undefined'){ for(const k in P7){ if(P7[k].core) PART[k]=P7[k]; else if(typeof P3!=='undefined') P3['c7_'+k]=P7[k]; } }
const WCUT={wave40:[218/497,345/497,154/713],wave50:[237/507,408/507,155/582],wave60:[231/513,415/513,129/513],tube1np:[348/834,567/834,177/705],dbl40:[0.486,0.762,0.226],dbl50:[0.519,0.79,0.208],dbl60:[0.514,0.786,0.172]};
let W8N=0;
const CUT2={tube1np:{cx:72.5/194,s:0.65/97,th:12}};
function piece8(names,col,SC,A,B){
  const V={x:B.x-A.x,y:B.y-A.y}, Vl=Math.hypot(V.x,V.y), fl=V.x<0; let best=null;
  for(const n of names){ const I=P7[n+'_'+col]; if(!I) continue; const [f1,f2,fd]=WCUT[n], P=(f2-f1)*I.h, dx=fd*I.w;
    for(let k=1;k<=16;k++){ const ex=((I.bx-I.ax)*I.w+(k-1)*dx)*SC, ey=((I.by-I.ay)*I.h+(k-1)*P)*SC, L=Math.hypot(ex,ey);
      const rot=Math.atan2(Math.abs(V.y),Math.abs(V.x))-Math.atan2(ey,ex), e=Math.abs(L-Vl)/Vl*3+Math.abs(rot)*1.2;
      if(!best||e<best.e) best={e,n,k,I,P,dx,rot,L,f1,f2}; } }
  if(!best||Math.abs(best.rot)>0.3||Math.abs(best.L-Vl)>C*0.5) return null;
  const {I,k,P,dx,rot,f1,f2}=best, id='w8i'+W8N, c1='w8a'+W8N, c2='w8b'+W8N, c3='w8c'+W8N; W8N++;
  const u=(tx,ty,c)=>`<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)})" clip-path="url(#${c})"><use href="#${id}" xlink:href="#${id}"/></g>`;
  let g=`<defs><image id="${id}" href="${I.src}" xlink:href="${I.src}" width="${I.w}" height="${I.h}" preserveAspectRatio="none"/>`;
  const S2=CUT2[best.n];
  if(S2){
    const vx=dx, vy=P, vl=Math.hypot(vx,vy), ux=vx/vl, uy=vy/vl, th=Math.atan2(uy,ux)-Math.PI/2+S2.th*Math.PI/180, ddx=Math.cos(th), ddy=Math.sin(th);
    const ox=S2.cx*I.w+ux*S2.s*I.w, oy=f1*I.h+uy*S2.s*I.w, R=I.w*4;
    const n=Math.sign(ddx*vy-ddy*vx)||1, nx=-ddy*n, ny=ddx*n;
    const poly=(x0,y0,a,b)=>`<polygon points="${[[x0-ddx*R+nx*a,y0-ddy*R+ny*a],[x0+ddx*R+nx*a,y0+ddy*R+ny*a],[x0+ddx*R+nx*b,y0+ddy*R+ny*b],[x0-ddx*R+nx*b,y0-ddy*R+ny*b]].map(p=>p[0].toFixed(2)+','+p[1].toFixed(2)).join(' ')}"/>`;
    const vn=vx*nx+vy*ny;
    g+=`<clipPath id="${c1}">${poly(ox,oy,-R,3)}</clipPath><clipPath id="${c2}">${poly(ox,oy,0,vn+0.4)}</clipPath><clipPath id="${c3}">${poly(ox,oy,vn,R)}</clipPath></defs>`;
  } else g+=`<clipPath id="${c1}"><rect x="-5" y="-5" width="${I.w+10}" height="${(f1*I.h+5.5).toFixed(2)}"/></clipPath>`+
    `<clipPath id="${c2}"><rect x="-5" y="${(f1*I.h).toFixed(2)}" width="${I.w+10}" height="${((f2-f1)*I.h+0.5).toFixed(2)}"/></clipPath>`+
    `<clipPath id="${c3}"><rect x="-5" y="${(f2*I.h).toFixed(2)}" width="${I.w+10}" height="${((1-f2)*I.h+5).toFixed(2)}"/></clipPath></defs>`;
  g+=u((k-1)*dx,(k-1)*P,c3); for(let i=k-1;i>=0;i--) g+=u(i*dx,i*P,c2); g+=u(0,0,c1);
  const cs=Math.cos(rot), sn=Math.sin(rot), W=(px,py)=>{ const x=(px-I.ax*I.w)*SC, y=(py-I.ay*I.h)*SC; return {x:A.x+(fl?-1:1)*(x*cs-y*sn), y:A.y+(x*sn+y*cs)}; };
  return {art:`<g transform="translate(${A.x.toFixed(1)} ${A.y.toFixed(1)}) scale(${fl?-1:1} 1) rotate(${(rot*180/Math.PI).toFixed(2)}) scale(${SC}) translate(${(-I.ax*I.w).toFixed(2)} ${(-I.ay*I.h).toFixed(2)})">${g}</g>`, W, k, I, P, dx}; }
function wave8(A,B,col){ const r=piece8(['wave40','wave50','wave60'],col,0.75,A,B); return r?r.art:null; }
function dbl8(A,B,di){ const r=piece8(['dbl40','dbl50','dbl60'],di,1.1,A,B); return r?r.art:null; }
function tube8(A,B,col){
  const r=piece8(['tube1np'],col,0.77,A,B); if(!r) return null;
  const pts=[[50/705,200/834]]; for(let i=0;i<r.k;i+=2) pts.push([(248+i*177)/705,(470+i*219)/834]);
  let p='';
  const FL=C*2.1, mids=[]; for(let y=B.y-FL;y>A.y+4;y-=FL) mids.push(y);
  for(const [fx,fy] of pts){ const t=r.W(fx*r.I.w,fy*r.I.h); if(B.y-t.y<C*0.3||B.y-t.y>C*2.4) continue;
    if(mids.some(y=>t.y<y+C*0.35)) continue;
    const d=`M${t.x.toFixed(1)} ${t.y.toFixed(1)} V${(B.y+1).toFixed(1)}`;
    p+=`<path d="${d}" stroke="#1b2a14" stroke-width="6.5" stroke-linecap="round" fill="none"/><path d="${d}" stroke="#bdbdbd" stroke-width="3.8" stroke-linecap="round" fill="none"/><path d="M${(t.x-0.8).toFixed(1)} ${t.y.toFixed(1)} V${(B.y-1).toFixed(1)}" stroke="#e6e6e6" stroke-width="1.2" fill="none"/>`; }
  return p+r.art; }
function slide7(A,B,col,rnd){
  const z=rnd(), di=({r:0,b:1,g:2,y:3})[col]; let art;
  if(F2_PLAY?z<0.35:z<0.45) art=f2Slide(A,B,col,null);
  else if(F2_PLAY?z<0.6:z<0.8) art=wave8(A,B,col)||f2Slide(A,B,col,null);
  else if(F2_PLAY?z<0.8:true) art=dbl8(A,B,di)||f2Slide(A,B,col,null);
  else art=tube8(A,B,col)||f2Slide(A,B,col,null);
  const d=rnd(), dir=B.x>=A.x?1:-1;
  if(F2_PLAY&&d<0.2){ const I=P7['awning_'+col], w=40, h=w*I.h/I.w; art+=F2IMG(I,A.x-w/2-dir*4,A.y-h-12,w,h); }
  if(!F2_PLAY&&d<0.3){ const fl=P7[rnd()<0.5?'flowerR':'flowerW'], w=20, h=w*fl.h/fl.w, vn=P7[rnd()<0.5?'vine0':'vine1'], w2=22, h2=w2*vn.h/vn.w;
    art+=F2IMG(fl,A.x-w/2,A.y-h-6,w,h)+F2IMG(vn,B.x-dir*14-w2/2,B.y-h2+2,w2,h2); }
  return art; }
let ST8N=0; const STEP8=C*0.3;
function stair8(Ab,Bt){
  const H=Ab.y-Bt.y, dx=Bt.x-Ab.x, dir=dx>=0?1:-1, OL='#0f260a';
  const ph=F2_PLAY?STEP8/1.22:STEP8/0.9, pw=F2_PLAY?C*0.6:ph*(P7.st8lg?P7.st8lg.w/P7.st8lg.h:2)*0.75;
  const n=Math.max(2,Math.round(H/STEP8)-1), S=i=>({x:Ab.x+dx*i/(n+1), y:Ab.y-H*i/(n+1)});
  const f=v=>v.toFixed(1); let back='', mid='', front='';
  if(F2_PLAY){
    const id='st8g'+(ST8N++), a=S(0.45), b=S(n+0.7), off=ph*0.72;
    for(const sx of [-0.27,0.27]){ const o=sx*pw; const p=`M${f(a.x+o)} ${f(a.y+off)} L${f(b.x+o)} ${f(b.y+off)}`;
      back+=`<path d="${p}" stroke="${OL}" stroke-width="${f(C*0.2)}" stroke-linecap="round" fill="none"/><path d="${p}" stroke="#d9822f" stroke-width="${f(C*0.2-6)}" stroke-linecap="round" fill="none"/>`; }
    const rh=C*0.6, bx=i=>S(i).x-dir*pw*0.32, tops=[]; let nn=n; while(nn>1&&S(nn).y-rh<Bt.y-1) nn--; for(let i=1;i<=nn;i++) tops.push({x:bx(i),y:S(i).y-rh});
    for(let i=1;i<=nn;i++){ const x=bx(i), y0=S(i).y+ph*0.3, y1=S(i).y-rh; mid+=`<path d="M${f(x)} ${f(y0)} V${f(y1)}" stroke="${OL}" stroke-width="8" fill="none"/><path d="M${f(x)} ${f(y0)} V${f(y1)}" stroke="#ed3b33" stroke-width="4" fill="none"/>`; }
    const t0=tops[0], t1=tops[tops.length-1], ex=nn>1?{x:(t1.x-t0.x)/(nn-1)*0.55,y:(t1.y-t0.y)/(nn-1)*0.55}:{x:dir*pw*0.4,y:-ph};
    const p=`M${f(t0.x-ex.x)} ${f(t0.y-ex.y)} L${f(t1.x)} ${f(t1.y)}`;
    mid+=`<path d="${p}" stroke="${OL}" stroke-width="13" stroke-linecap="round" fill="none"/><path d="${p}" stroke="#ed3b33" stroke-width="8" stroke-linecap="round" fill="none"/><path d="${p}" stroke="#fb8b7d" stroke-width="2.4" stroke-linecap="round" fill="none" transform="translate(0 -2)" opacity=".9"/>`;
    const g0={x:t0.x-ex.x,y:t0.y-ex.y}; mid+=`<path d="M${f(g0.x)} ${f(g0.y)} V${f(Ab.y+2)}" stroke="${OL}" stroke-width="12" fill="none"/><path d="M${f(g0.x)} ${f(g0.y)} V${f(Ab.y+2)}" stroke="#ed3b33" stroke-width="7" fill="none"/>`;
    front+=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7b050"/><stop offset=".55" stop-color="#f59d3d"/><stop offset="1" stop-color="#c9772f"/></linearGradient></defs>`;
    for(let i=n;i>=1;i--){ const s=S(i), x=s.x-pw/2, y=s.y;
      front+=`<rect x="${f(x)}" y="${f(y)}" width="${f(pw)}" height="${f(ph)}" rx="${f(ph*0.42)}" fill="url(#${id})" stroke="${OL}" stroke-width="3.2"/><path d="M${f(x+ph*0.45)} ${f(y+ph*0.3)} H${f(x+pw*0.5)}" stroke="#ffd79a" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>`; }
  } else {
    const L=P7.st8lg, Po=P7.st8po; if(!L||!Po) return '';
    const posts=[]; for(let i=1;i<=n;i+=2) posts.push(i); if(posts[posts.length-1]!==n) posts.push(n);
    const phh=C*0.8, pww=phh*Po.w/Po.h, tops=[];
    for(const i of posts){ const s=S(i), x=s.x-dir*pw*0.3, yb=s.y+ph*0.6; if(i>posts[0]&&yb-phh<Bt.y-2) continue; back+=F2IMG(Po,x-pww/2,yb-phh,pww,phh); tops.push({x:x+pww*0.1,y:yb-phh+5}); }
    for(let k=0;k+1<tops.length;k++){ const A=tops[k], B=tops[k+1], q=`M${f(A.x)} ${f(A.y)} Q${f((A.x+B.x)/2)} ${f((A.y+B.y)/2+7)} ${f(B.x)} ${f(B.y)}`;
      mid+=`<path d="${q}" stroke="${OL}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${q}" stroke="#e8c48a" stroke-width="3.8" fill="none" stroke-linecap="round"/><path d="${q}" stroke="#b8894f" stroke-width="3.8" stroke-dasharray="2.5 4" fill="none"/>`; }
    for(let i=n;i>=1;i--){ const s=S(i), w=pw, h=ph; const im=F2IMG(L,s.x-w/2,s.y-3,w,h); front+=dir<0?`<g transform="translate(${f(2*s.x)} 0) scale(-1 1)">${im}</g>`:im; }
  }
  return `<g class="st8">${back}${mid}${front}</g>`;
}
function climb7(Ab,Bt,ang,z,rnd){
  const A={x:Ab.x,y:Ab.y}, B={x:Bt.x,y:Bt.y-2};
  if(ang<62&&rnd()<0.5&&Ab.y-Bt.y<=C*2.1*1.5) return stair8(Ab,Bt);      
  const rope=()=>rnd()<(F2_PLAY?0.5:0.6)?stackParts(A,B,42,'rvB',Array.from({length:9},(_,i)=>'rvM'+i).sort(()=>rnd()-0.5),'rvT'):stackParts(A,B,40,'rsB',['rsM'],'rsT');
  const net=c=>stackParts(A,B,42,c+'B',[c+'M0'],c+'T');
  if(F2_PLAY){
    if(ang>=80){ if(z<0.3) return stackParts(A,B,30,'cwB',['cwR','cwY','cwBl'],'cwT'); if(z<0.55) return rope(); if(z<0.8) return net('nfP'); const c='rybg'[Math.floor(rnd()*4)]; return stackParts(A,B,42,`jg_${c}_B`,[`jg_${c}_M0`],`jg_${c}_T`); }
    if(z<0.4) return stackParts(A,B,30,'cwB',['cwR','cwY','cwBl'],'cwT'); if(z<0.75) return rope(); return net('nfP'); }
  if(z<0.35) return rope(); if(z<0.6&&(CLK='ld')) return f2Ladder(Bt,{x:Ab.x,y:Ab.y+F2_LFOOT}); if(z<0.8) return net('nfF');
  const w=rnd()<0.5?'wwA':'wwB'; return stackParts(A,B,30,w+'B',[w+'M0',w+'M1'],w+'T'); }
function cushion7(lo,hi,rnd){
  const dir=hi.x>=lo.x?1:-1, S=P7.signP, sh=34, sw=sh*S.w/S.h;
  const R=[0,1,2,3].map(i=>P7['rlR'+(F2_PLAY?'P':'F')+i]).filter(Boolean), dx=hi.x-lo.x, dy=(hi.y-2)-lo.y, L=Math.hypot(dx,dy), th=Math.atan2(dx,-dy)*180/Math.PI;
  const rw=30, rx=rw/2+3,    OL=F2_PLAY?'#1d2a14':'#3b2412', RF=F2_PLAY?'#f3e0bb':'#b5793f', RH=F2_PLAY?'#fff6e4':'#d9a066'; let g='';
  for(let i=0,y=-1;y-STEP8>-L+1&&i<80;i++,y-=STEP8){ const I=R[i%R.length]; g+=F2IMG(I,-rw/2,y-STEP8*1.04,rw,STEP8*1.04); }
  for(const sx of [-1,1]){ const x=sx*rx, d=`M${x.toFixed(1)} 3 L${x.toFixed(1)} ${(-L-2).toFixed(1)}`;
    g+=`<path d="${d}" stroke="${OL}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${RF}" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M${(x-sx*1).toFixed(1)} 1 L${(x-sx*1).toFixed(1)} ${(-L).toFixed(1)}" stroke="${RH}" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".85"/>`; }
  return `<g transform="translate(${lo.x.toFixed(1)} ${lo.y.toFixed(1)}) rotate(${th.toFixed(2)})">${g}</g>`+F2IMG(S,lo.x-dir*SIGN_OFF-sw/2,lo.y+3-sh,sw,sh)+F2IMG(S,hi.x+dir*SIGN_OFF-sw/2,hi.y+3-sh,sw,sh); }
const SIGN_OFF=22;

function bakeFar(g,m){
  if(UI.noBake) return;
  try{
    const bx=g.getBBox(); if(!bx.width||!bx.height) return;
    const x0=Math.floor(bx.x), y0=Math.floor(bx.y), w=Math.ceil(bx.width)+2, h=Math.ceil(bx.height)+2;
    const k=Math.min(2,4096/w,Math.sqrt(12e6/(w*h))), cw=Math.round(w*k), ch=Math.round(h*k);
    const NSX='http://www.w3.org/1999/xlink', root=document.createElementNS(NS,'svg');
    root.setAttributeNS('http://www.w3.org/2000/xmlns/','xmlns:xlink',NSX);
    root.setAttribute('viewBox',`${x0} ${y0} ${w} ${h}`); root.setAttribute('width',cw); root.setAttribute('height',ch);
    root.appendChild(g.cloneNode(true));
    const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(root)],{type:'image/svg+xml;charset=utf-8'})), img=new Image();
    img.onload=()=>{ try{ const cv=document.createElement('canvas'); cv.width=cw; cv.height=ch; cv.getContext('2d').drawImage(img,0,0,cw,ch); URL.revokeObjectURL(url);
      cv.toBlob(b=>{ if(!b||UI.map!==m||!g.isConnected) return; const u=URL.createObjectURL(b); if(UI.farURL) URL.revokeObjectURL(UI.farURL); UI.farURL=u;
        g.innerHTML=`<image href="${u}" xlink:href="${u}" x="${x0}" y="${y0}" width="${w}" height="${h}" preserveAspectRatio="none"/>`; g.setAttribute('data-baked','1'); },'image/png'); }catch(e){} };
    img.onerror=()=>URL.revokeObjectURL(url); img.src=url;
  }catch(e){}
}

applyOrientation();
showTitle();
d3first();
})();
