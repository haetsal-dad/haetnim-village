// 햇님 마을 사다리 게임 규칙 · © 2026 햇살이 아빠 · CC BY-NC-ND 4.0
const PITCH=1.55;
const CAP={L:35,S:40,C:20};
const BASE_L=[16,20,20,21,22,37,56];
const BASE_S=[10,20,20,20,21,38,43,63];
const BASE_C=[6,8,10,12];
const RULE={gap:0.8,endClear:0.55,tilt:0.75,maxRows:6,sMin:0.45,sMax:1.1,sTall:3.0,tMax:0,sSpin:-1,spMin:0.6,spMax:1.05,spP:0.6,mMin:0.25,mMax:0.9,cMin:0.6,cMax:1.6};
const CANDIDATES=12;

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function ri(r,a,b){return a+Math.floor(r()*(b-a+1))}
function shuffle(r,arr){for(let i=arr.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}




// ---- 블럭 판 ----
const FBUDGET=700;
// ---- 나무 마을 2차 ----
const FR2={floor:2.1,h0:0,    armMin:2.4,armMax:6,stub:0.95,trunkGap:6.5,brMin:1.2,brMax:6.4,slope:0.5,clear:1.3,through:0.97,unused:2,capMin:86,capMax:104,crownW:10.75,crownH:6.33};
function vtree2(r,nf,first,last,G){
  const aMin=G?G.armMin:FR2.armMin, aMax=G?G.armMax:FR2.armMax;
  const P=[]; for(let k=0;k<nf;k++){ const h=FR2.h0+k*FR2.floor, z=r(), arm=()=>aMin+r()*(aMax-aMin);
    let L=arm(), R=arm(), c='';
    if(z<0.15) L=FR2.stub; else if(z<0.3) R=FR2.stub;
    if(first) L=FR2.stub; if(last) R=FR2.stub;
    P.push({h,x0:-L,x1:R,c}); }
  return {nf,P,ck:r()<0.5?'stair':'vine',hh:FR2.h0+(nf-1)*FR2.floor}; }
function tryForest2(r,O,G){
  O=O||FR2;
  let n=3, nfs;
  if(G&&G.n===2){ n=2; const top=ri(r,G.top[0],G.top[1]); nfs=shuffle(r,[top,top-ri(r,1,2)]); }
  else { const top=ri(r,5,7), pool=[]; for(let h=Math.max(3,top-3);h<top;h++) pool.push(h); shuffle(r,pool); nfs=shuffle(r,[top,pool[0],pool[1]]); }
  const trees=nfs.map((f,i)=>vtree2(r,f,i===0,i===n-1,G));
  const capOf=t=>t.P.reduce((a,q)=>a+Math.max(1,Math.round(q.x1-q.x0)),0), cap=trees.reduce((a,t)=>a+capOf(t),0);
  if(cap<O.capMin||cap>O.capMax) return null;
  let x=0; trees.forEach((t,i)=>{ if(i){ const pv=trees[i-1]; let need=pv.tx+O.trunkGap;
      for(const a of pv.P) for(const b of t.P) if(Math.abs(a.h-b.h)<0.3) need=Math.max(need,a.x1+O.brMin-b.x0);
      x=need+r()*1.6; }
    t.tx=x; t.x=x; for(const p of t.P){ p.x0+=x; p.x1+=x; } });
  const cells=[], segs=[], ban=new Set(), seen=new Set(), brLines=[], vis=new Set();
  const key=(i,p)=>i*10+p, canClimb=(i,p)=>{ const t=trees[i]; return p+1<t.P.length?t.ck:0; };
  const lvOf=h=>Math.max(0,Math.round((h-FR2.h0)/0.7));
  const walk=(i,p,xa,xb,n)=>{ const pl=trees[i].P[p], len=Math.abs(xb-xa), d=Math.sign(xb-xa)||1; n=n||Math.max(1,Math.round(len)); const st=cells.length+1;
    for(let k=0;k<n;k++) cells.push({x:xa+d*len*(k+0.5)/n,y:pl.h,lv:lvOf(pl.h),ti:i,p});
    segs.push({t:'blk',lv:lvOf(pl.h),y:pl.h,n0:st,n1:cells.length,x0:Math.min(xa,xb),x1:Math.max(xa,xb),ti:i,p}); vis.add(i); return n; };
  const trunkX=(t,pl)=>Math.max(pl.x0+0.5,Math.min(pl.x1-0.5,t.tx));
  const bridgeOk=(A,B,skip)=>{ const G=Math.abs(B.x-A.x); if(G<O.brMin||G>O.brMax) return false; if(Math.abs(B.y-A.y)/G>O.slope) return false;
    for(let i=0;i<trees.length;i++) for(let p=0;p<trees[i].P.length;p++){ if(skip.has(key(i,p))) continue; const q=trees[i].P[p]; if(q.x1<Math.min(A.x,B.x)-1.2||q.x0>Math.max(A.x,B.x)+1.2) continue;
      if(segDist(A,B,{x:q.x0,y:q.h},{x:q.x1,y:q.h})<O.clear) return false; }
    for(const L of brLines) if(segDist(A,B,L[0],L[1])<O.clear) return false;
    return true; };
  const d0=1, T0=trees[0], e0=T0.P[0].x0;
  let nodes=0;
  const order=(pool)=>{ const a=pool.slice(), out=[]; while(a.length){ let z=r()*a.reduce((s,m)=>s+m.w,0), k=0; for(;k<a.length-1;k++){ if((z-=a[k].w)<0) break; } out.push(a.splice(k,1)[0]); } return out; };
  const rec=(i,p,d,ent,fromClimb,maxH)=>{
    if(++nodes>FBUDGET) return false;
    const t=trees[i], pl=t.P[p], K=key(i,p); maxH=Math.max(maxH,pl.h);
    const far=d>0?pl.x1:pl.x0, farOpen=!(pl.c===(d>0?'R':'L')), cnt=cells.length;
    ent=Math.max(pl.x0,Math.min(pl.x1,ent));
    const nat=Math.max(1,Math.round(Math.abs(far-ent)));
    const mark=()=>({c:cells.length,s:segs.length,b:brLines.length,v:[...vis]}), back=k=>{ for(let n=k.c+1;n<=cells.length;n++) ban.delete(n); cells.length=k.c; segs.length=k.s; brLines.length=k.b; vis.clear(); for(const x of k.v) vis.add(x); };
    if(cnt+nat+1>=100){ const n=100-cnt; if(n<3||n>nat+1||pl.h<maxH-0.5) return false;
      if(n>=nat-1) walk(i,p,ent,far,n); else { const pit=Math.abs(far-ent)/nat; walk(i,p,ent,ent+d*pit*n,n); }
      for(let k=0;k<trees.length;k++) if(!vis.has(k)){ cells.length=cnt; segs.pop(); return false; }
      { let un=0; for(let a=0;a<trees.length;a++) for(let b=0;b<trees[a].P.length;b++) if(!seen.has(key(a,b))&&!(a===i&&b===p)) un++; if(un>O.unused){ cells.length=cnt; segs.pop(); return false; } }
      seen.add(K); return true; }
    seen.add(K);
    const M=[];
    if(farOpen){ const A={x:far,y:pl.h};
      for(const j of [i+d]){ if(j<0||j>=trees.length) continue; const u=trees[j];
        for(let q=0;q<u.P.length;q++){ if(seen.has(key(j,q))) continue; const ql=u.P[q]; if(ql.c===(d>0?'L':'R')) continue;
          const B={x:d>0?ql.x0:ql.x1,y:ql.h}; if((B.x-A.x)*d<=0) continue;
          if(!bridgeOk(A,B,new Set([K,key(j,q)]))) continue;
          const dh=B.y-A.y; M.push({k:'br',j,q,A,B,w:Math.exp(-1.6*Math.abs(dh)-0.25*Math.abs(B.x-A.x))*(dh<-0.4?0.15:1)}); } } }
    const ck=canClimb(i,p), Mu=[];
    if(ck&&!seen.has(key(i,p+1))&&!(fromClimb&&ck!=='stair')){ const edge=(i+d<0||i+d>=trees.length); Mu.push({k:'up',d2:-d,ck,w:edge?3:1}); if(!edge) Mu.push({k:'up',d2:d,ck,w:0.4}); }
    const first=M.length&&(!Mu.length||r()<O.through), list=first?order(M).concat(order(Mu)):order(Mu).concat(order(M));
    for(const m of list){ const k0=mark();
      if(m.k==='br'){
        walk(i,p,ent,far); const a=cells.length, G=Math.abs(m.B.x-m.A.x), n=Math.max(1,Math.round(G/1.45)), br={t:'br',a,cells:[],A:m.A,B:m.B}, sag=(m.A.y<0.01&&m.B.y<0.01)?0:Math.min(0.3,0.06*G);
        for(let k=1;k<=n;k++){ const tt=(k-0.5)/n; cells.push({x:m.A.x+(m.B.x-m.A.x)*tt,y:m.A.y+(m.B.y-m.A.y)*tt-sag*Math.sin(Math.PI*tt),lv:lvOf(tt<0.5?m.A.y:m.B.y),br:1}); br.cells.push(cells.length); ban.add(cells.length); }
        br.b=cells.length+1; segs.push(br); brLines.push([m.A,m.B]);
        if(cells.length<98&&rec(m.j,m.q,d,m.B.x,false,maxH)) return true;
      } else {
        const tc=trunkX(t,pl), stop=Math.max(pl.x0,Math.min(pl.x1,tc+0.5*d)); let ok=true;
        if((stop-ent)*d<0.4){ if(!fromClimb) ok=false; else walk(i,p,tc-0.5,tc+0.5,1); } else walk(i,p,ent,stop);
        if(ok){ const nl=t.P[p+1], tc2=trunkX(t,nl); segs.push({t:'up',a:cells.length,b:cells.length+1,kind:m.ck,ti:i,x:t.tx});
          if(cells.length<98&&rec(i,p+1,m.d2,tc2-0.5*m.d2,true,maxH)) return true; }
      }
      back(k0); }
    seen.delete(K); return false; };
  if(!rec(0,0,d0,e0,false,0)) return null;
  if(cells.length!==100) return null;
  if(cells.filter(c=>c.y<0.01).length<6) return null;
  const last=segs.filter(g=>g.t==='blk').pop(); if(last.n1-last.n0<2) return null;
  { trees.forEach((t,i)=>{ t.cs=(i===0||i===trees.length-1)?1:(r()<0.5?1:0); }); }
  {
     }
  let x0=Infinity, x1=-Infinity; for(const t of trees){ const h=t.cs===1?FR2.crownW/2:t.cs?2.4:2.6; x0=Math.min(x0,t.tx-h,...t.P.map(q=>q.x0)); x1=Math.max(x1,t.tx+h,...t.P.map(q=>q.x1)); }
  x0-=0.4; const W=x1-x0+0.4, mir=r()<0.5, fx=x=>mir?W-(x-x0):x-x0;
  { const u=[...new Set(cells.map(c=>c.lv))].sort((a,b)=>a-b), mp=new Map(u.map((v,k)=>[v,k])); for(const c of cells) c.lv=mp.get(c.lv); for(const g of segs) if(g.t==='blk') g.lv=mp.get(g.lv); }
  const pos=[null], dpos=[null]; for(const c of cells){ pos.push({x:Math.round(fx(c.x)),y:c.lv}); dpos.push({x:fx(c.x),y:c.y}); }
  for(const g of segs){ if(g.t==='blk'){ const a=fx(g.x0), b=fx(g.x1); g.x0=Math.min(a,b); g.x1=Math.max(a,b); } if(g.t==='br'){ g.A={x:fx(g.A.x),y:g.A.y}; g.B={x:fx(g.B.x),y:g.B.y}; } if(g.t==='up') g.x=fx(g.x); }
  const tl=trees.map((t,ti)=>({tx:fx(t.tx),nf:t.nf,hh:t.hh,cs:t.cs,ck:t.ck,P:t.P.map((q,b)=>({h:q.h,x0:Math.min(fx(q.x0),fx(q.x1)),x1:Math.max(fx(q.x0),fx(q.x1)),on:seen.has(key(ti,b))}))}));
  const plats=[]; trees.forEach((t,a)=>t.P.forEach((q,b)=>plats.push({h:q.h,x0:Math.min(fx(q.x0),fx(q.x1)),x1:Math.max(fx(q.x0),fx(q.x1)),on:seen.has(key(a,b))})));
  const Hu=Math.max(...cells.map(c=>c.y)), lvs=new Set(cells.map(c=>c.lv));
  return {pos,dpos,runs:[],rows:lvs.size,W:Math.ceil(W),H:Math.max(...lvs)+2,Hu,Ht:Math.max(...trees.map(t=>t.hh+(t.cs===1?FR2.crownH:t.cs?3.0:1.6))),segs,ban,axes:null,blocks:true,forest:true,forest2:true,trees:tl,plats,ent:'ground',K:0,dir:mir?-1:1};
}

// ---- 놀이터 2차 ----
const PG2={armMin:4,armMax:8.5,top:[7,8],n:2};
function tryPlay1(r){
  const SX=1.35;
  const F=ri(r,7,8), w=[ri(r,3,6)]; for(let i=1;i<F;i++) w.unshift(w[0]+ri(r,1,3));
  if(w.reduce((a,b)=>a+b,0)!==100) return null;
  const cells=[], segs=[], P=[]; let x=0, d=r()<0.5?1:-1;
  for(let lv=0;lv<F;lv++){ const h=FR2.h0+lv*FR2.floor, st=cells.length+1;
    for(let i=0;i<w[lv];i++) cells.push({x:x+d*i*SX,y:h,lv});
    const xs=cells.slice(st-1).map(c=>c.x), x0=Math.min(...xs)-0.6, x1=Math.max(...xs)+0.6;
    segs.push({t:'blk',lv,y:h,n0:st,n1:cells.length,x0,x1,ti:0,p:lv}); P.push({h,x0,x1});
    x+=d*(w[lv]-1)*SX; if(lv<F-1) segs.push({t:'up',a:cells.length,b:cells.length+1,kind:'stair',ti:0,x}); d=-d; }
  const gx0=Math.min(...P.map(q=>q.x0))-0.4, W=Math.max(...P.map(q=>q.x1))-gx0+0.4, fx=v=>v-gx0;
  const pos=[null], dpos=[null]; for(const c of cells){ pos.push({x:Math.round(fx(c.x)),y:c.lv}); dpos.push({x:fx(c.x),y:c.y}); }
  for(const g of segs){ if(g.t==='blk'){ g.x0=fx(g.x0); g.x1=fx(g.x1); } if(g.t==='up') g.x=fx(g.x); }
  const PP2=P.map(q=>({h:q.h,x0:fx(q.x0),x1:fx(q.x1),on:true})), tx=(PP2[F-1].x0+PP2[F-1].x1)/2;
  const tl=[{tx,nf:F,hh:PP2[F-1].h,cs:1,ck:'stair',P:PP2}];
  return {pos,dpos,runs:[],rows:F,W:Math.ceil(W),H:F+1,Hu:PP2[F-1].h,Ht:PP2[F-1].h+FR2.crownH,segs,ban:new Set(),axes:null,blocks:true,forest:true,forest2:true,trees:tl,plats:PP2.map(q=>({...q})),ent:'ground',K:0,dir:Math.sign(dpos[2].x-dpos[1].x)||1,pyr:true};
}
function genPathPlay2(r){ const n=ri(r,1,3);
  for(let attempt=1;attempt<=400;attempt++){ const out=n===1?tryPlay1(r):n===2?tryForest2(r,{...FR2,capMin:86,capMax:104},PG2):tryForest2(r); if(out){ out.shape='fo'; out.attempt=attempt; out.axN=n; return out; } } return null; }

function genPathForest(r){ for(let attempt=1;attempt<=400;attempt++){ const out=tryForest2(r); if(out){ out.shape='fo'; out.attempt=attempt; return out; } } return null; }

function cross(a,b,c,d){
  const o=(p,q,s)=>(q.x-p.x)*(s.y-p.y)-(q.y-p.y)*(s.x-p.x);
  const d1=o(c,d,a),d2=o(c,d,b),d3=o(a,b,c),d4=o(a,b,d);
  return ((d1>0&&d2<0)||(d1<0&&d2>0))&&((d3>0&&d4<0)||(d3<0&&d4>0));
}
function ptSeg(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy;let t=L?((p.x-a.x)*dx+(p.y-a.y)*dy)/L:0;t=Math.max(0,Math.min(1,t));return Math.hypot(a.x+t*dx-p.x,a.y+t*dy-p.y)}
function segDist(a,b,c,d){if(cross(a,b,c,d))return 0;return Math.min(ptSeg(a,c,d),ptSeg(b,c,d),ptSeg(c,a,b),ptSeg(d,a,b))}
function polyDist(A,B,stop){let m=Infinity;for(let i=0;i<A.length-1;i++)for(let j=0;j<B.length-1;j++){m=Math.min(m,segDist(A[i],A[i+1],B[j],B[j+1]));if(m<stop)return m}return m}
function polyCross(A,B){for(let i=0;i<A.length-1;i++)for(let j=0;j<B.length-1;j++)if(cross(A[i],A[i+1],B[j],B[j+1]))return true;return false}
function ptPoly(p,A){let m=Infinity;for(let i=0;i<A.length-1;i++)m=Math.min(m,ptSeg(p,A[i],A[i+1]));return m}
function ctrl(a,b,bend){const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);return{x:(a.x+b.x)/2-dy/len*bend,y:(a.y+b.y)/2+dx/len*bend}}
function spiralBox(a,b){ const x0=Math.min(a.x,b.x)-0.4, x1=Math.max(a.x,b.x)+0.4, y0=Math.min(a.y,b.y)-0.1, y1=Math.max(a.y,b.y)+0.7, pts=[]; for(let k=0;k<=3;k++){ const y=y1-(y1-y0)*k/3; if(k%2) pts.push({x:x1,y},{x:x0,y}); else pts.push({x:x0,y},{x:x1,y}); } pts.push({x:x0,y:y1}); return pts; }
function geom(a,b,bend){if(!bend)return[a,b];const q=ctrl(a,b,bend),pts=[];for(let i=0;i<=10;i++){const t=i/10,u=1-t;pts.push({x:u*u*a.x+2*u*t*q.x+t*t*b.x,y:u*u*a.y+2*u*t*q.y+t*t*b.y})}return pts}

function lengthsFor(r){
  const L=BASE_L.map(l=>l>CAP.L?ri(r,28,CAP.L):Math.min(CAP.L,Math.max(6,l+ri(r,-2,2))));
  const S=BASE_S.map(l=>l>CAP.S?ri(r,32,CAP.S):Math.min(CAP.S,Math.max(3,l+ri(r,-2,2))));
  const Cu=BASE_C.map(l=>Math.min(CAP.C,Math.max(4,l+ri(r,-2,2))));
  return {L,S,Cu};
}

function localCost(G,a,b,s,e,list,dpos,rowTiles,r0,r1,usedEnds,tilt){
  let tiles=0;
  for(let row=r0;row<=r1;row++)for(const n of rowTiles[row]){if(n===s||n===e)continue;if(ptPoly(dpos[n],G)<0.42)tiles++}
  let crowd=0;
  for(const f of list){const d=polyDist(G,f.G,0);if(d<2.2)crowd+=(2.2-d)}
  let near=0;
  for(const u of usedEnds){const p=dpos[u];if(Math.hypot(p.x-a.x,p.y-a.y)<1.6)near++;if(Math.hypot(p.x-b.x,p.y-b.y)<1.6)near++}
  return tiles*3+crowd*2+near*2+tilt*1.5;
}

const CAND_PER=10, GAP={min:4,max:20};
function sameCost(t,s,list){
  let c=0,near=99;
  for(const f of list){ if(f.t!==t) continue; const d=Math.abs(f.s-s); if(d<GAP.min) c+=25*(GAP.min-d); near=Math.min(near,d); }
  return c-Math.min(near,12)*0.35;
}
function gapScore(list){
  let p=0;
  for(const t of ['L','S']){
    const st=list.filter(f=>f.t===t).map(f=>f.s).sort((a,b)=>a-b); if(!st.length) continue;
    const pts=t==='L'?[1,...st]:[...st,99];
    for(let i=1;i<pts.length;i++){ const g=pts[i]-pts[i-1]; if(g<GAP.min) p+=(GAP.min-g)*3; if(g>GAP.max) p+=(g-GAP.max); }
  }
  return p;
}
function placeFacilities(r,pos,dpos,clean,ban,soft){
  const {L,S,Cu}=lengthsFor(r);
  const specs=shuffle(r,[...L.map(l=>({t:'L',l})),...S.map(l=>({t:'S',l})),...Cu.map(l=>({t:'C',l}))]).sort((a,b)=>b.l-a.l);
  const used=new Set(),list=[];let total=0;
  const rowTiles=[];for(let n=1;n<=100;n++){(rowTiles[pos[n].y]||(rowTiles[pos[n].y]=[])).push(n)}
  for(const sp of specs){
    const cap=CAP[sp.t],lo=sp.t==='L'?6:3;
    const lens=[...new Set([0,-1,1,-2,2,-3,3,-4,4,-5,5,-6,6].map(d=>sp.l+d))].filter(v=>v>=lo&&v<=cap);
    const cands=[];
    for(const ln of lens){
      const starts=[];
      if(sp.t!=='S'){for(let s=2;s<=99-ln;s++)starts.push(s)}else{for(let s=Math.max(ln+2,2);s<=99;s++)starts.push(s)}
      shuffle(r,starts);
      for(const s of starts){
        const e=sp.t!=='S'?s+ln:s-ln;
        if(used.has(s)||used.has(e))continue;
        if(ban&&(ban.has(s)||ban.has(e)))continue;
        const rowSpan=pos[e].y-pos[s].y;
        if(sp.t==='L'&&rowSpan<1)continue;
        if(sp.t==='C'&&rowSpan!==1)continue;
        if(sp.t==='S'&&rowSpan>-1)continue;
        const a=dpos[s],b=dpos[e];
        const dx=Math.abs(b.x-a.x),dy=Math.abs(b.y-a.y),len=Math.hypot(dx,dy);
        if(!clean){
          if(dx>Math.abs(rowSpan)+3)continue;
          let cr=0;for(const f of list)if(cross(a,b,dpos[f.s],dpos[f.e]))cr++;
          if(cr>0)continue;
          const bend=sp.t==='S'?(list.length%2?1:-1)*Math.min(1.5,len*0.2):0;
          cands.push({t:sp.t,s,e,l:ln,bend,G:geom(a,b,bend),cost:0});break;
        }
        if(Math.abs(rowSpan)>RULE.maxRows)continue;
        if(sp.t==='C'?(dx<RULE.cMin*dy||dx>RULE.cMax*dy):sp.t==='S'?(dy>RULE.sTall?(dx<RULE.mMin*dy||dx>RULE.mMax*dy):((dx<RULE.sMin*dy||dx>RULE.sMax*dy+0.2)&&!(dy>1.6&&dy<2.6&&dx<=RULE.sSpin))):dx>RULE.tilt*dy+0.5)continue;
        const b0=Math.min(1.0,len*0.15);
        for(const bend of (sp.t==='S'&&(dy<=RULE.sTall||RULE.tMax>0)?shuffle(r,[b0,-b0]):[0])){
          const G=geom(a,b,bend);let ok=true;
          for(const f of list){if(polyCross(G,f.G)||polyDist(G,f.G,RULE.gap)<RULE.gap){ok=false;break}}
          if(ok)for(const u of used){if(ptPoly(dpos[u],G)<RULE.endClear){ok=false;break}}
          if(ok)for(const f of list){if(ptPoly(a,f.G)<RULE.endClear||ptPoly(b,f.G)<RULE.endClear){ok=false;break}}
          if(!ok)continue;
          const r0=Math.min(pos[s].y,pos[e].y),r1=Math.max(pos[s].y,pos[e].y);
          cands.push({t:sp.t,s,e,l:ln,bend,G,cost:localCost(G,a,b,s,e,list,dpos,rowTiles,r0,r1,used,sp.t==='C'?Math.abs(dx/dy-1.0)*0.8:sp.t==='S'&&dy<=RULE.sTall?Math.abs(dx/dy-0.7)*0.8:dx/dy)+Math.abs(ln-sp.l)*0.5+sameCost(sp.t,s,list)+(soft?(soft.has(s)?3:0)+(soft.has(e)?3:0):0)});break;
        }
        if(cands.length>=CAND_PER)break;
      }
      if(cands.length>=(clean?3:1))break;
    }
    if(!cands.length){ if(sp.t==='C') continue; return null; }
    cands.sort((x,y)=>x.cost-y.cost);const c=cands[0];
    list.push(c);used.add(c.s);used.add(c.e);total+=c.cost;
  }
  for(const f of list){ if(f.t!=='S') continue; const a=dpos[f.s],b=dpos[f.e],dx=Math.abs(b.x-a.x),dy=a.y-b.y; if(!(dy>1.6&&dy<2.6&&dx>=RULE.spMin*dy&&dx<=RULE.spMax*dy)) continue; if(r()>=(PLAY_SP||RULE.spP)) continue;
    const G=spiralBox(a,b); let ok=true; for(const g of list){ if(g===f) continue; if(polyCross(G,g.G)||polyDist(G,g.G,RULE.gap)<RULE.gap||ptPoly(dpos[g.s],G)<RULE.endClear||ptPoly(dpos[g.e],G)<RULE.endClear){ ok=false; break; } } if(ok){ f.sp1=true; f.G=G; } }
  return {list,used,cost:total};
}

function expectedLen(list){
  const jump=new Int16Array(101);for(let i=0;i<=100;i++)jump[i]=i;
  for(const f of list){ jump[f.s]=f.e; if(f.t==='C') jump[f.e]=f.s; }
  let v=new Float64Array(101);v[0]=1;let E1=0,E4=0;
  for(let n=0;n<800;n++){
    const S=1-v[100];if(S<1e-10)break;E1+=S;E4+=S*S*S*S;
    const nv=new Float64Array(101);nv[100]=v[100];
    for(let s=0;s<100;s++){const p=v[s];if(!p)continue;for(let d=1;d<=6;d++){const t=jump[Math.min(100,s+d)];nv[t]+=p/6}}
    v=nv;
  }
  return {E1,E4};
}

function spread(list,dpos,H,W){
  const bands=[0,0,0,0];let left=0,right=0;
  for(const f of list){const a=dpos[f.s],b=dpos[f.e];const my=(a.y+b.y)/2/((H-1)*PITCH||1),mx=(a.x+b.x)/2;
    bands[Math.min(3,Math.floor(my*4))]++;if(mx<(W-1)/2)left++;else right++}
  const avg=list.length/4;return bands.reduce((s,c)=>s+(c-avg)**2,0)+Math.abs(left-right);
}

const BOX_CLR=0.22, BOX_W=0.39, BOX_H=0.85;
function boxCross(n,list,dpos){
  const p=dpos[n], x0=p.x-BOX_W, x1=p.x+BOX_W, y0=p.y, y1=p.y+BOX_H; let m=BOX_CLR;
  for(const f of list){ const a=dpos[f.s], b=dpos[f.e];
    for(let i=0;i<=48&&m>0;i++){ const t=i/48, x=a.x+(b.x-a.x)*t, y=a.y+(b.y-a.y)*t; m=Math.min(m,Math.hypot(Math.max(x0-x,0,x-x1),Math.max(y0-y,0,y-y1))); } }
  return 1-m/BOX_CLR;
}
function placeBoxes(r,used,n,ban,list,dpos){
  const bad=[]; for(let x=2;x<=99;x++) bad[x]=boxCross(x,list,dpos);
  for(const gap of [4,3,2]){
    let best=null, bs=1e9;
    for(let t=0;t<60&&bs>0;t++){
      const out=[];let ok=true,sum=0;
      for(let b=0;b<n;b++){
        const lo=2+Math.floor(b*98/n),hi=1+Math.floor((b+1)*98/n),c=[];
        for(let x=lo;x<=hi;x++) if(!used.has(x)&&!(ban&&ban.has(x))&&(!out.length||x-out[out.length-1]>=gap)) c.push(x);
        if(!c.length){ok=false;break}
        const m=Math.min(...c.map(x=>bad[x])), g=c.filter(x=>bad[x]<=m+1e-9); sum+=m; out.push(g[Math.floor(r()*g.length)]);
      }
      if(ok&&sum<bs){ best=out; bs=sum; }
    }
    if(best) return best;
  }
  const free=[];for(let x=2;x<=99;x++)if(!used.has(x)&&!(ban&&ban.has(x)))free.push(x);
  const q=shuffle(r,free).sort((a,b)=>bad[a]-bad[b]), out=[];
  for(const gap of [4,2,1]) for(const x of q) if(out.length<n&&out.every(v=>Math.abs(v-x)>=gap)) out.push(x);
  return out.sort((a,b)=>a-b);
}
let PLAY_SP=0;
function generate(seed,o){
  const r=mulberry32(seed); PLAY_SP=o.theme==='play'?0.9:0;
  const maxL=Array.isArray(o.maxL)?ri(r,o.maxL[0],o.maxL[1]):o.maxL==='rand'?ri(r,8,10):o.maxL;
  let best=null,tried=0,valid=0;
  const N=o.clean?(o.cand||CANDIDATES):1;
  let fpath=null;
  for(let c=0;c<N*6&&valid<N;c++){
    const path=o.shape==='forest'?(c%6?fpath:(fpath=(o.theme==='play'?genPathPlay2(r):genPathForest(r)))):null;if(!path)return null;
    tried++;
    const fac=path.forest?placeFacilities(r,path.pos,path.dpos,o.clean,null,path.ban):placeFacilities(r,path.pos,path.dpos,o.clean,path.ban);if(!fac)continue;
    const ex=expectedLen(fac.list);
    if(ex.E4<12||ex.E4>22)continue;
    valid++;
    const score=fac.cost+spread(fac.list,path.dpos,path.H,path.W)*3+Math.abs(ex.E4-16.5)*1.5+gapScore(fac.list)*5;
    if(!best||score<best.score)best={path,fac,ex,score};
  }
  if(!best)return null;
  const boxes=new Set(placeBoxes(r,best.fac.used,o.nBox,best.path.ban,best.fac.list,best.path.dpos));
  const p=best.path;
  return {seed,maxL,W:p.W,H:p.H,pos:p.pos,dpos:p.dpos,runs:p.runs,rows:p.rows,list:best.fac.list,boxes,blocks:p.blocks,segs:p.segs,ban:p.ban,axes:p.axes,Hu:p.Hu,shape:p.shape,sx:p.sx||1,castle:!!p.castle,forest:!!p.forest,forest2:!!p.forest2,theme:o.theme||null,axN:p.axN||0,pyr:!!p.pyr,trees:p.trees,plats:p.plats,ent:p.ent,K:p.K,Ht:p.Ht,dir:p.dir,
          E1:best.ex.E1,E4:best.ex.E4,score:best.score,tried,valid};
}

const ANIMALS = {
  rabbit:{face:FI('rabbit'),name:'토끼'},
  dog:{face:FI('dog'),name:'개'},
  sheep:{face:FI('sheep'),name:'양'},
  pig:{face:FI('pig'),name:'돼지'},
  cat:{face:FI('cat'),name:'고양이'},
  wolf:{face:FI('wolf'),name:'늑대'}
};
function wolfCast(cast){
  const kids=cast.filter(a=>a!=='wolf').slice(0,3);
  return {kids, humanIdx:cast[0]==='wolf'?3:kids.indexOf(cast[0])};
}
const CARDS = [
  {id:'up1',n:8,face:TRAMP(1,1),name:'앞으로 가는 방방이',desc:'주사위를 굴려서 앞으로 가요'},
  {id:'up2',n:4,face:TRAMP(1,2),name:'앞으로 가는 왕방방이',desc:'주사위를 굴려서 두 배로 앞으로 가요'},
  {id:'dn1',n:8,face:TRAMP(0,1),name:'뒤로 가는 방방이',desc:'주사위를 굴려서 뒤로 가요'},
  {id:'dn2',n:4,face:TRAMP(0,2),name:'뒤로 가는 왕방방이',desc:'주사위를 굴려서 두 배로 뒤로 가요'},
  {id:'run',n:2,face:FI('zip'),name:'씽씽이',desc:'다음 차례에 주사위 2개를 굴려요. 더해서 멀리 가요!'},
  {id:'high',n:2,face:FI('tower'),name:'성큼성큼',desc:'다음 차례에 주사위 2개를 굴려요. 큰 수로 가요!'},
  {id:'careful',n:2,face:FI('bridge'),name:'엉금엉금',desc:'다음 차례에 주사위 2개를 굴려요. 작은 수로 가요!'},
  {id:'pad',n:2,face:FI('pad'),name:'찰떡',desc:'미끄럼틀에 닿으면 딱 붙어서 한 번 안 미끄러져요'},
  {id:'frog',n:3,face:FI('frog'),name:'청개구리',desc:'한 번 거꾸로! 사다리 꼭대기에선 내려가고, 미끄럼틀 바닥에선 올라가요'},
  {id:'swing',n:1,face:FI('swing'),name:'그네',desc:'칸 번호의 앞뒤 숫자를 바꿔서 휙 가요'},
  {id:'sawA',n:1,face:FI('seesaw'),name:'시소',desc:'바로 앞 친구와 자리를 바꿔요'},
  {id:'sawB',n:1,face:FI('seesaw'),name:'시소',desc:'바로 뒤 친구와 자리를 바꿔요'},
  {id:'sawM',n:1,face:FI('seesaw'),name:'시소',desc:'내 앞 친구와 뒤 친구가 자리를 바꿔요'},
  {id:'sawE',n:1,face:FI('seesaw'),name:'시소',desc:'1등과 꼴찌가 자리를 바꿔요'},
  {id:'pogo',n:2,face:FI('pogo'),name:'콩콩이',desc:'바로 위층으로 콩콩 올라가요'},
  {id:'pole',n:2,face:FI('pole'),name:'미끄럼 봉',desc:'바로 아래층으로 쭈욱 내려가요'},
  {id:'pick',n:1,face:FI('pick'),name:'내 맘대로 주사위',desc:'1부터 6까지 마음대로 골라서 가요'},
  {id:'rps',n:2,face:FI('rps'),name:'가위바위보',desc:'바로 앞 친구와 가위바위보! 이기면 자리를 바꿔요'},
  {id:'train',n:2,face:FI('train'),name:'기차놀이',desc:'바로 앞 친구 뒤에 칙칙폭폭 따라붙어요'}
];
const ROTATE = {id:'rotate',face:FI('rotate'),name:'뺑뺑이',desc:'모두의 자리가 빙글빙글 섞여요'};
const HOT = new Set([34,35,36,43,44,45,46,63,64,65,66,67]);
const ABORT = {abort:true};

function josa(w,pair){
  const [a,b]=pair.split('/'), c=w.charCodeAt(w.length-1);
  if(c<0xAC00||c>0xD7A3) return w+b;
  const jong=(c-0xAC00)%28;
  if(pair==='으로/로') return w+(jong===0||jong===8?'로':'으로');
  return w+(jong?a:b);
}
function rollD6(){ return 1+Math.floor(Math.random()*6); }
const EARLY={turns:5,w:[0.4,0.7,1,1.2,1.3,1.4]};
function rollEarly(){ const w=EARLY.w, t=w.reduce((a,b)=>a+b,0); let r=Math.random()*t; for(let i=0;i<6;i++){ r-=w[i]; if(r<0) return i+1; } return 6; }
const SEEN=(()=>{ let set=new Set(), n=0; const K='hn_ladder_seen_v1';
  try{ const r=localStorage.getItem(K); if(r) set=new Set(JSON.parse(r)); }catch(e){}
  const save=()=>{ try{ localStorage.setItem(K,JSON.stringify([...set])); }catch(e){} };
  return { has:l=>set.has(l), save,
    add(l){ set.delete(l); set.add(l); if(set.size>3000){ const it=set.values(); for(let i=0;i<300;i++) set.delete(it.next().value); } if(++n%25===0) save(); } };
})();
function pickLine(arr, key, memo){
  if(!arr||!arr.length) return null;
  if(arr.length===1) return arr[0];
  let bag=memo[key];
  if(!bag||bag.src!==arr||!bag.left.length){
    const last=bag&&bag.src===arr?bag.last:-1, all=arr.map((_,i)=>i).filter(i=>i!==last);
    let left=all.filter(i=>!SEEN.has(arr[i]));
    if(left.length<Math.max(1,Math.ceil(arr.length/4))) left=all;
    bag=memo[key]={src:arr,left,last};
  }
  const k=bag.left.splice(Math.floor(Math.random()*bag.left.length),1)[0]; bag.last=k; SEEN.add(arr[k]); return arr[k];
}
function swingOf(p){ if(p<10) return p*10; if(p%10===0) return p/10; return (p%10)*10+Math.floor(p/10); }

// ---- 말 ----
const TALK_PAIR=0.6, TALK_WREL=0.3;

for(const k in LINES) if(LINES[k].rpswin) LINES[k].rpskeep=LINES[k].rpswin.filter(l=>!l.includes('자리'));
const MEET_FROM=50;
class Race {
  constructor(map, animals, humanIdx, hooks){
    this.map=map; this.h=hooks; this.over=false; this.dead=false; this.rotUsed=false; this.memo={};
    this.lad={}; this.sli={}; this.revL={}; this.revS={};
    this.cusU={}; this.cusD={};
    for(const f of map.list){ if(f.t==='C'){ this.lad[f.s]=f.e; this.sli[f.e]=f.s; this.cusU[f.s]=f.e; this.cusD[f.e]=f.s; } else if(f.t==='L'){this.lad[f.s]=f.e; this.revL[f.e]=f.s;} else {this.sli[f.s]=f.e; this.revS[f.e]=f.s;} }
    this.P=animals.map((a,i)=>({i, a, name:ANIMALS[a].name, face:ANIMALS[a].face, pos:0, pad:false, frog:false, next:null, human:i===humanIdx, order:i}));
    this.order=[0,1,2,3]; this.cur=null; this.beat=null; this.talkN=0; this.dropped=0; this.grpN=0;
  }
  sleep(ms){ const self=this; return new Promise((res,rej)=>{ const done=()=>{ if(self.dead) return rej(ABORT); if(self.h.paused&&self.h.paused()) return setTimeout(done,120); res(); }; setTimeout(done, ms*this.h.speed()); }); }
  check(){ if(this.dead) throw ABORT; }
  talkCap(){ const s=this.h.speed?this.h.speed():1; return s>=0.9?4:s>=0.4?3:2; }
  beatStart(p){ if(this.beat&&this.beat.items.length) this.flush(); this.beat={p,items:[]}; }
  say(p,key,other,vars,opt){ if(!p||!key) return; this._push(Object.assign({solo:true,p,key,other,vars,ord:4},opt||{})); }
  duo(a,b,ka,kb,pk,opt){ if(!a||!b) return; this._push(Object.assign({a,b,ka,kb,pk,ord:4},opt||{})); }
  _push(it){ if(!this.beat) this.beat={p:this.P[this.cur]||null,items:[]}; it.n=this.beat.items.length; this.beat.items.push(it); }
  pick(p,key,other){ return pickLine((LINES[p.a]||{})[key], p.a+key, this.memo); }
  fill(line,other,vars){ return line.replace(/\{상대(?::([^}]+))?\}/g,(m,pp)=>{ const w=other?other.name:'친구'; return pp?josa(w,pp):w; }).replace(/\{칸\}/g, vars&&vars.n!=null?vars.n:''); }
  expand(it){
    if(it.solo){ const l=this.pick(it.p,it.key,it.other); return {core:l?[{p:it.p,line:this.fill(l,it.other,it.vars),raw:l,key:it.key,other:it.other,vars:it.vars}]:[],more:[]}; }
    const {a,b}=it, P=PAIRS[a.a+'>'+b.a];
    if(it.pk&&P&&P[it.pk]&&!it.noPair&&(it.forcePair||Math.random()<TALK_PAIR)){
      const seq=pickLine(P[it.pk],'x'+a.a+'>'+b.a+it.pk,this.memo).split('|').map((t,k)=>({p:k%2?b:a,line:this.fill(t,k%2?a:b)}));
      return {core:seq.slice(0,2),more:seq.slice(2),pair:true};
    }
    if(it.forcePair) return {core:[],more:[]};
    const out=[], la=it.ka&&this.pick(a,it.ka,b), lb=it.kb&&this.pick(b,it.kb,a), bo=it.kbOther||a;
    if(la) out.push({p:a,line:this.fill(la,b),raw:la,key:it.ka,other:b}); if(lb) out.push({p:b,line:this.fill(lb,bo),raw:lb,key:it.kb,other:bo});
    return {core:out,more:[]};
  }
  flush(o){
    const bt=this.beat; this.beat=null; o=o||{};
    let items=bt?bt.items:[];
    if(o.plain&&bt&&bt.p&&!items.some(it=>!it.extra)){ const p=bt.p;
      if((p.quiet||0)>0) p.quiet--; else { items=items.concat([{solo:true,p,key:o.plain,ord:4,n:99}]); p.quiet=2+Math.floor(Math.random()*2); } }
    items=items.filter(it=>!(it.solo&&it.key==='rescue'&&items.some(x=>x.pk==='ttaeng'&&x.a===it.p)));
    if(!items.length) return;
    const cap=Math.max(0,(o.cap!=null?o.cap:this.talkCap()+(items.some(it=>it.big)?2:0))-(o.reserve||0));
    const core=items.filter(it=>!it.extra).sort((x,y)=>x.ord-y.ord||x.n-y.n), extra=items.filter(it=>it.extra);
    const keyOf=it=>it.solo?null:[it.a.i,it.b.i].sort().join('-'), keep=[];
    for(const it of core){ const k=keyOf(it); if(k){ const j=keep.findIndex(x=>keyOf(x)===k); if(j>=0){ if(keep[j].soft&&!it.soft) keep[j]=it; continue; } } keep.push(it); }
    const ex=keep.map(it=>Object.assign({it},this.expand(it))).filter(e=>e.core.length);
    for(const e of ex) if(e.it.grp) e.core.forEach(l=>l.grp=e.it.grp);
    const total=()=>ex.reduce((t,e)=>t+e.core.length,0);
    for(const e of ex.filter(e=>e.it.soft).concat(ex.filter(e=>!e.it.soft).reverse())){ if(total()<=cap) break; if(e.core.length>1){ e.core=e.core.slice(0,1); e.more=[]; } }
    while(total()>cap&&ex.length){ let k=ex.findIndex(e=>e.it.soft); if(k<0){ k=ex.length-1; while(k>0&&ex[k].it.keep) k--; } ex.splice(k,1); this.dropped++; }
    let room=cap-total(); const lines=[];
    for(const e of ex){ lines.push(...e.core); while(room>0&&e.more.length){ lines.push(e.more.shift()); room--; } }
    for(const e of ex){ if(room<=0) break; const it=e.it; if(it.solo||e.core.length<2) continue;
      const cat=PAIRCAT[[it.a.a,it.b.a].sort().join('|')]; if(!cat||Math.random()>=TALK_WREL) continue;
      const cs=this.P.filter(q=>q!==it.a&&q!==it.b&&!q.frozen&&WREL[q.a]&&WREL[q.a][cat]); if(!cs.length) continue;
      const c=cs[Math.floor(Math.random()*cs.length)], l=pickLine(WREL[c.a][cat],'w'+c.a+cat,this.memo);
      const at=lines.indexOf(e.core[e.core.length-1])+1; lines.splice(at,0,{p:c,line:this.fill(l)}); room--; }
    for(let k=0;k<lines.length;k++){ const l=lines[k]; if(!this.needOf(l)) continue;
      const rs=this.replies(l,room); if(rs.length){ lines.splice(k+1,0,...rs); room-=rs.length; k+=rs.length; }
      else { const r=this.repick(l); if(r) lines[k]=r; else { lines.splice(k,1); k--; } } }
    for(const it of extra){ if(room<=0) break; const e=this.expand(it); for(let l of e.core){ if(room<=0) break; if(it.grp) l.grp=it.grp;
      if(this.needOf(l)){ const rs=room>=2?this.replies(l,room-1):[]; if(rs.length){ lines.push(l,...rs); room-=1+rs.length; continue; } l=this.repick(l); if(!l) continue; }
      lines.push(l); room--; } }
    if(!lines.length) return;
    this.talkN+=lines.length;
    this.h.speak(lines,!!o.cont);
  }
  sayNow(p,key,other){ const l=this.pick(p,key,other); if(l){ const x={p,line:this.fill(l,other),raw:l,key,other}, out=[x].concat(this.needOf(x)?this.replies(x,2):[]); this.talkN+=out.length; this.h.speak(out,true); } }
  sayGroup(xs){ const g='g'+(++this.grpN), out=[]; for(const [p,key,other] of xs){ const l=this.pick(p,key,other); if(l) out.push({p,line:this.fill(l,other),grp:g}); } if(out.length){ this.talkN+=out.length; this.h.speak(out,true); } }
  needOf(l){ return l&&l.raw&&NEED[l.p.a]?NEED[l.p.a][l.raw]:null; }
  replies(l,room){ const kind=this.needOf(l); if(!kind||room<1) return [];
    let to=l.other&&l.other!==l.p&&this.P.includes(l.other)?[l.other]:this.P.filter(q=>q!==l.p).sort((a,b)=>Math.abs(a.pos-l.p.pos)-Math.abs(b.pos-l.p.pos)||Math.random()-0.5);
    to=to.slice(0,Math.min(room,l.other?1:(l.raw.includes('다들')?2:1)));
    const out=[]; for(const r of to){ const t=pickLine((REPLY[r.a]||{})[kind],'r'+r.a+kind,this.memo); if(t) out.push({p:r,line:this.fill(t,l.p)}); }
    return out; }
  repick(l){ const arr=(LINES[l.p.a]||{})[l.key]; if(!arr) return null; const ok=arr.filter(t=>!(NEED[l.p.a]&&NEED[l.p.a][t])); if(!ok.length) return null;
    const t=pickLine(ok,l.p.a+l.key+'~',this.memo); return Object.assign({},l,{line:this.fill(t,l.other,l.vars),raw:t}); }
  endPair(){
    const xs=[]; for(const a of this.P) for(const b of this.P){ if(a.i>=b.i) continue; const E=(PAIRS[a.a+'|'+b.a]||PAIRS[b.a+'|'+a.a]||{}).end; if(E) xs.push({a,b,E}); }
    if(!xs.length) return; const x=xs[Math.floor(Math.random()*xs.length)], parts=pickLine(x.E,'end'+x.a.a+x.b.a,this.memo).split('|');
    const f=parts[0]===x.a.a?x.a:x.b, g=f===x.a?x.b:x.a;
    const lines=parts.slice(1).map((t,k)=>({p:k%2?g:f,line:this.fill(t,k%2?f:g)})); this.talkN+=lines.length; this.h.speak(lines,true);
  }
  watchFar(pl,key){ const o=this.P.filter(q=>q!==pl&&!q.frozen); if(o.length&&Math.random()<0.6) this.say(o[Math.floor(Math.random()*o.length)],key,pl,null,{extra:true}); }
  ranks(){ return [...this.P].sort((a,b)=>b.pos-a.pos||a.order-b.order); }
  async step(pl, target){
    target=Math.max(0,Math.min(100,target));
    const dir=target>pl.pos?1:-1; let left=Math.abs(target-pl.pos);
    while(pl.pos!==target){ const from=pl.pos; pl.pos+=dir; left--; await this.h.move(pl,from,pl.pos,'step',{left}); this.check(); }
    this.h.ranks();
  }
  async jump(pl, to, kind){ const from=pl.pos;
    if(this.cusU){ if(kind==='ladder'&&this.cusU[from]!=null) kind='cushionUp'; else if(kind==='slide'&&this.cusD[from]!=null) kind='cushionDown'; }
    pl.pos=Math.max(0,Math.min(100,to)); await this.h.move(pl,from,pl.pos,kind,{}); this.check(); this.h.ranks(); }

  async decideOrder(){
    this.order=await this._tie([0,1,2,3],false);
    this.order.forEach((i,k)=>this.P[i].order=k);
    await this.h.orderDone(this.order);
  }
  async _tie(group, retry){
    const res=await this.h.orderRoll(group,retry);
    const vals=[...new Set(group.map(i=>res[i]))].sort((a,b)=>b-a);
    const out=[];
    for(const v of vals){ const g=group.filter(i=>res[i]===v); if(g.length===1) out.push(g[0]); else out.push(...await this._tie(g,true)); }
    return out;
  }
  async run(){
    try{
      await this.decideOrder();
      if(!this.opened) await this.sleep(900);
      while(!this.over){
        for(const i of this.order){ if(this.over) break; this.cur=i; this.h.ranks(); await this.turn(this.P[i]); }
      }
    }catch(e){ if(e!==ABORT) throw e; }
  }
  async rollFor(pl){
    const mode=pl.next; pl.next=null; this.h.ranks();
    const r=this.mode!=='wolf'&&(pl.turns||0)<=EARLY.turns?rollEarly:rollD6;
    let a=r(), b=null, v=a;
    if(mode){ b=r(); v= mode==='run'?a+b : mode==='high'?Math.max(a,b) : Math.min(a,b); }
    await this.h.dice(pl,a,b,mode,v);
    if(mode) this.say(pl,'use');
    return v;
  }
  async turn(pl){
    pl.turns=(pl.turns||0)+1;
    await this.h.turnStart(pl);
    let again=false, guard=0;
    do{
      guard++;
      const before=this.ranks();
      this.beatStart(pl);
      await this.h.waitRoll(pl, again);
      const d=await this.rollFor(pl);
      await this.sleep(450);
      await this.h.focus(pl);
      await this.step(pl, pl.pos+d);
      if(pl.pos>=100){ await this.win(pl); return; }
      await this.resolve(pl);
      if(this.over) return;
      this.afterMove(pl, before);
      this.meetAt(pl);
      this.flush({plain:'race'});
      again=false;
    }while(again && !this.over && guard<12);
    await this.sleep(500);
    await this.h.turnEnd(pl);
  }
  async resolve(pl){
    let viaFac=false;
    for(let g=0; g<12 && !this.over; g++){
      const t=pl.pos;
      if(t>=100){ await this.win(pl); return; }
      if(t<=0) return;
      if(!viaFac && pl.frog && this.revL[t]!=null){
        pl.frog=false; this.h.ranks();
        await this.h.card(pl,{face:FI('frog'),name:'청개구리처럼 거꾸로!',desc:'올라가는 대신 거꾸로 내려가요'});
        this.say(pl,'frogbad',null,null,{ord:1});
        const to=this.revL[t];
        if(await this.usePad(pl,t-to,true)) return;
        await this.jump(pl,to,'ladderRev'); viaFac=true; continue;
      }
      if(!viaFac && pl.frog && this.revS[t]!=null){
        pl.frog=false; this.h.ranks();
        await this.h.card(pl,{face:FI('frog'),name:'청개구리처럼 거꾸로!',desc:'미끄럼틀을 거꾸로 올라가요'});
        this.say(pl,'froggood',null,null,{ord:1});
        await this.jump(pl,this.revS[t],'slideRev'); viaFac=true; continue;
      }
      if(!viaFac && this.lad[t]!=null){
        const to=this.lad[t];
        await this.sleep(350);
        const cu=this.ride(pl,t,'up'); await this.jump(pl,to,'ladder'); viaFac=true;
        this.say(pl,cu?'cup':'up',null,{n:to-t},{ord:1});
        if(to-t>=15) this.watchFar(pl,'wup');
        await this.sleep(300);
        continue;
      }
      if(!viaFac && this.sli[t]!=null){
        const to=this.sli[t];
        if(await this.usePad(pl,t-to)) return;
        await this.sleep(350);
        const cd=this.ride(pl,t,'down'); await this.jump(pl,to,'slide'); viaFac=true;
        this.say(pl,cd?'cdown':'down',null,{n:t-to},{ord:1});
        if(t-to>=10) this.watchFar(pl,'wdown');
        await this.sleep(300);
        continue;
      }
      if(this.map.boxes.has(t)){
        const moved=await this.drawCard(pl);
        if(moved){ viaFac=false; continue; }
        return;
      }
      return;
    }
  }
  async usePad(pl, drop, rev){
    if(!pl.pad) return false;
    const use = pl.human ? await this.h.ask(pl,'찰떡을 쓸까요?',{face:FI('pad'),fam:'hold',yes:'쓸래요',no:'그만두기',sub:rev?`안 쓰면 사다리를 거꾸로 타고 ${drop}칸 내려가요`:`안 쓰면 미끄럼틀을 타고 ${drop}칸 내려가요`}) : drop>=10;
    if(use){ pl.pad=false; this.h.ranks(); this.say(pl,'paduse',null,null,{ord:1}); await this.h.card(pl,{face:FI('pad'),name:'찰떡!',desc:'찰떡처럼 딱 붙어서 안 미끄러졌어요'}); return true; }
    return false;
  }
  pickCard(pl,t){
    if(this.h.forceRotate && !this.rotUsed){ this.h.forceRotate=false; return ROTATE; }
    if(this.h.forceCard){ const fc=CARDS.find(c=>c.id===this.h.forceCard); if(fc) return fc; }
    if(!this.rotUsed && Math.random()<0.01) return ROTATE;
    const pool=[],w=[];
    for(const c of CARDS){
      if(c.id==='pad'&&pl.pad) continue;
      if(c.id==='frog'&&pl.frog) continue;
      let wt=c.n;
      if(c.id==='swing'){ if(HOT.has(t)) wt*=10; if(Math.abs(swingOf(t)-t)>=36) wt*=0.2; }
      pool.push(c); w.push(wt);
    }
    let r=Math.random()*w.reduce((a,b)=>a+b,0);
    for(let k=0;k<pool.length;k++){ r-=w[k]; if(r<0) return pool[k]; }
    return pool[pool.length-1];
  }
  async drawCard(pl){
    const t=pl.pos;
    if(this.h.openBox) await this.h.openBox(t); else await this.sleep(300);
    const c=this.pickCard(pl,t);
    if(c.id==='up1'||c.id==='up2'||c.id==='dn1'||c.id==='dn2'){
      const up=c.id[0]==='u', mul=c.id.endsWith('2')?2:1;
      await this.h.card(pl,c);
      await this.h.waitRoll(pl,'tramp');
      const d=rollD6();
      await this.h.dice(pl,d,null,c.id,d*mul);
      this.say(pl,up?'fwd':'back',null,null,{ord:1});
      await this.sleep(300);
      await this.step(pl, t+(up?1:-1)*d*mul);
      return true;
    }
    if(c.id==='run'||c.id==='high'||c.id==='careful'){ await this.h.card(pl,c); pl.next=c.id; this.h.ranks(); this.say(pl,'get'); return false; }
    if(c.id==='pad'){ await this.h.card(pl,c); pl.pad=true; this.h.ranks(); this.say(pl,'padget'); return false; }
    if(c.id==='frog'){ await this.h.card(pl,c); pl.frog=true; this.h.ranks(); this.say(pl,'frogget'); return false; }
    if(c.id==='swing'){
      const n=swingOf(t);
      await this.h.card(pl,c,null,{swingFrom:t,swingTo:n});
      if(n===t){ this.fizzle(pl,'map'); return false; }
      this.say(pl,n>t?'swapgood':'swapbad',null,null,{ord:1}); await this.jump(pl,n,'fly'); return true;
    }
    if(c.id.startsWith('saw')){
      const rk=this.ranks();
      const ahead=q=>{ const c2=this.P.filter(x=>x!==q&&x.pos>q.pos); return c2.length?c2.sort((a,b)=>a.pos-b.pos)[0]:null; };
      const behind=q=>{ const c2=this.P.filter(x=>x!==q&&x.pos<q.pos); return c2.length?c2.sort((a,b)=>b.pos-a.pos)[0]:null; };
      let a=null,b=null;
      if(c.id==='sawA'){ a=pl; b=ahead(pl); }
      else if(c.id==='sawB'){ a=pl; b=behind(pl); }
      else if(c.id==='sawM'){ a=ahead(pl); b=behind(pl); }
      else { a=rk[0]; b=rk[3]; if(a.pos===b.pos) b=null; }
      if(!a||!b){
        const why=c.id==='sawA'?'top':c.id==='sawB'?'last':'one';
        await this.h.card(pl,c,why==='top'?'앞에 친구가 없어요. 꽝!':why==='last'?'뒤에 친구가 없어요. 꽝!':c.id==='sawE'?'1등과 꼴찌가 같은 칸이에요. 꽝!':'바꿀 친구가 한쪽뿐이에요. 꽝!');
        this.fizzle(pl,why); return false; }
      await this.h.card(pl,c,`${a.face} ${a.name} ↔ ${b.face} ${b.name}`);
      const pa=a.pos,pb=b.pos; a.pos=pb; b.pos=pa;
      await this.h.many([[a,pa,pb],[b,pb,pa]]); this.check(); this.h.ranks();
      this.duo(a,b,pb>pa?'swapgood':'swapbad',pa>pb?'swapgood':'swapbad',null,{ord:1});
      await this.sleep(900);
      return false;
    }
    if(c.id==='pogo'){
      const to=this.cellAbove(t);
      if(to==null){ await this.h.card(pl,c,'바로 위에 칸이 없어요. 꽝!'); this.fizzle(pl,'map'); return false; }
      await this.h.card(pl,c,`${t}번 → ${to}번`);
      this.say(pl,'fwd',null,{n:to-t},{ord:1}); await this.jump(pl,to,'pogo'); return true;
    }
    if(c.id==='pole'){
      const to=this.cellBelow(t), bottom=this.map.pos[t].y===0;
      if(to===t){ await this.h.card(pl,c,'벌써 맨 아래예요. 꽝!'); this.fizzle(pl,'map'); return false; }
      await this.h.card(pl,c,bottom?'맨 아래층이라 1번 칸까지 쭈욱!':`${t}번 → ${to}번`);
      this.say(pl,'back',null,{n:t-to},{ord:1}); await this.jump(pl,to,'pole'); return true;
    }
    if(c.id==='pick'){
      await this.h.card(pl,c);
      this.say(pl,'pick',null,null,{ord:1}); this.flush(); await this.sleep(500);
      const best=this.bestPick(pl);
      const v=pl.human ? await this.h.pickDie(pl) : best.v;
      await this.h.dice(pl,v,null,'pick',v);
      await this.sleep(300);
      await this.step(pl,t+v); return true;
    }
    if(c.id==='rps'||c.id==='train'){
      const ahead=this.P.filter(x=>x!==pl&&x.pos>pl.pos).sort((a,b)=>a.pos-b.pos)[0];
      if(!ahead){ await this.h.card(pl,c,'앞에 친구가 없어요. 꽝!'); this.fizzle(pl,'top'); return false; }
      if(c.id==='train'){
        const to=ahead.pos-1;
        if(to<=t){ await this.h.card(pl,c,`벌써 ${ahead.name} 바로 뒤예요. 꽝!`); this.fizzle(pl,'map'); return false; }
        await this.h.card(pl,c,`${ahead.face} ${ahead.name} 뒤로 칙칙폭폭!`);
        this.duo(pl,ahead,'traingo','traingot',null,{ord:1}); if(this.h.trainMark) await this.h.trainMark(pl,ahead); await this.jump(pl,to,'train'); if(this.h.trainHit) await this.h.trainHit(ahead,pl);
        return true;
      }
      await this.h.card(pl,c,`${pl.face} ${pl.name} ${FI('rps')} ${ahead.face} ${ahead.name}`);
      this.say(pl,'rps',ahead,null,{ord:1}); this.flush(); await this.sleep(700);
      const win=await this.playRps(pl,ahead);
      if(win) this.duo(pl,ahead,'rpswin','rpslose',null,{ord:1}); else this.duo(ahead,pl,'rpskeep','rpslose',null,{ord:1});
      this.flush({cont:true});
      if(!win) return false;
      await this.sleep(900);
      const pa=pl.pos,pb=ahead.pos; pl.pos=pb; ahead.pos=pa;
      await this.h.many([[pl,pa,pb],[ahead,pb,pa]]); this.check(); this.h.ranks();
      await this.sleep(700);
      return false;
    }
    if(c.id==='rotate'){
      this.rotUsed=true;
      await this.h.card(pl,c,'모두의 자리가 섞여요!');
      const poss=this.P.map(q=>q.pos); let perm=poss;
      for(let k=0;k<300;k++){ const p2=[...poss].sort(()=>Math.random()-0.5); if(p2.every((v,i)=>v!==poss[i]||poss.filter(x=>x===poss[i]).length>1)){ perm=p2; break; } }
      const moves=this.P.map((q,i)=>[q,poss[i],perm[i]]);
      this.P.forEach((q,i)=>q.pos=perm[i]);
      await this.h.many(moves); this.check(); this.h.ranks();
      { const g='g'+(++this.grpN); this.P.forEach((q,i)=>{ if(perm[i]!==poss[i]) this.say(q, perm[i]>poss[i]?'swapgood':'swapbad',null,null,{ord:1,big:true,grp:g}); }); }
      await this.sleep(1200);
      return false;
    }
    return false;
  }
  fizzle(pl, why){ this.say(pl,'fizzle',null,null,{ord:1}); }
  cellAbove(t){ const P=this.map.pos, D=this.map.dpos||P, y0=P[t].y, x=D[t].x;
    const pick=lim=>{ let best=null, by=1e9, bd=1e9;
      for(let q=t+1;q<=100;q++){ if(!P[q]||P[q].y<=y0||D[q].y-D[t].y>3.05) continue; const d=Math.abs(D[q].x-x); if(d>lim) continue;
        if(P[q].y<by||(P[q].y===by&&(d<bd-0.05||(Math.abs(d-bd)<=0.05&&q>best)))){ by=P[q].y; bd=d; best=q; } }
      return best; };
    const q=pick(0.98); return q!=null?q:pick(3); }
  cellBelow(t){ const P=this.map.pos, p=P[t]; if(p.y===0) return 1;
    let best=null, bd=1e9; for(let q=1;q<t;q++) if(P[q].y===p.y-1){ const d=Math.abs(P[q].x-p.x); if(d<bd){bd=d;best=q;} } return best==null?1:best; }
  landOf(pl,v){ const t=pl.pos+v; if(t>=100) return {t,end:100,kind:'win'};
    if(this.lad[t]!=null) return {t,end:this.lad[t],kind:'ladder'};
    if(this.sli[t]!=null) return {t,end:pl.pad?t:this.sli[t],kind:'slide'};
    if(this.map.boxes.has(t)) return {t,end:t,kind:'box'};
    return {t,end:t,kind:'plain'}; }
  bestPick(pl){ let best=null;
    for(let v=1;v<=6;v++){ const L=this.landOf(pl,v); const sc=L.end+(L.kind==='win'?1000:L.kind==='box'?1.5:0)+v*0.01;
      if(!best||sc>best.sc) best={v,sc}; }
    return best; }
  async playRps(a,b,why){
    const rnd3=()=>Math.floor(Math.random()*3);
    if(!a.human&&!b.human){
      const seq=[]; let r=0;
      do{ const ha=rnd3(), hb=rnd3(); seq.push([ha,hb]); r=(ha-hb+3)%3; }while(r===0&&seq.length<12);
      if(r===0){ const ha=rnd3(), hb=(ha+2)%3; seq.push([ha,hb]); r=1; }
      await this.h.rpsChant(a,b,seq); this.check();
      return r===1;
    }
    for(let k=0;k<12;k++){
      const ha=a.human?((await this.h.rpsPick(a,b,true,why,k))??rnd3()):rnd3();
      const hb=b.human?((await this.h.rpsPick(b,a,false,why,k))??rnd3()):rnd3();
      await this.h.rpsShow(a,ha,b,hb,k); this.check();
      const res=(ha-hb+3)%3;
      if(res===0) continue;
      return res===1;
    }
    return Math.random()<0.5;
  }
  ride(pl,from,dir){
    const cus=dir==='up'?!!(this.cusU&&this.cusU[from]!=null):!!(this.cusD&&this.cusD[from]!=null);
    const l=this.pick(pl,cus?(dir==='up'?'rcup':'rcdown'):(dir==='up'?'rup':'rdown'));
    if(l&&this.h.rideTalk) this.h.rideTalk(pl,this.fill(l,null));
    return cus;
  }
  meetAt(pl){
    if(pl.pos<MEET_FROM||pl.pos>=100) return;
    const occ=this.P.filter(q=>q!==pl&&q.pos===pl.pos&&!q.frozen);
    if(!occ.length) return;
    this.say(occ[Math.floor(Math.random()*occ.length)],'meet',pl,null,{ord:2});
  }

  afterMove(pl, before){
    const after=this.ranks(), b=before.indexOf(pl), a=after.indexOf(pl);
    const lb=before[before.length-1], la=after[after.length-1], ok=q=>(q.turns||0)-(q.elTurn!=null?q.elTurn:-9)>=3, mark=q=>{ q.elTurn=q.turns||0; };
    let esc=la!==lb&&lb===pl&&ok(pl), last=la!==lb&&la.pos>0&&la!==pl&&ok(la)?la:(la!==lb&&la===pl&&la.pos>0&&ok(pl)?pl:null);
    if(a<b){
      const victim=after.slice(a+1).filter(q=>before.indexOf(q)<b)[0];
      if(victim){
        const vl=last===victim;
        this.duo(pl,victim,esc?'esc':a===0?'ot1':'ot',vl?'last':before[0]===victim?'od1':'od','ot',{ord:3,noPair:esc||vl});
        if(esc){ mark(pl); esc=false; } if(vl){ mark(victim); last=null; }
      }
    }
    if(esc){ this.say(pl,'esc',null,null,{ord:3}); mark(pl); }
    if(last){ const it=this.beat&&this.beat.items.find(x=>x.solo&&x.p===last&&x.key==='down'); if(it) it.key='last'; else this.say(last,'last',null,null,{ord:3}); mark(last); }
    if(pl.pos>=88&&!pl.goalNear){ pl.goalNear=true; this.say(pl,'goal'); }
  }
  async win(pl){
    if(this.over) return;
    SEEN.save();
    this.over=true; pl.pos=100; this.h.ranks();
    this.flush();
    this.sayNow(pl,'first');
    await this.h.finish(pl,this.ranks());
  }
}

// ---- 술래잡기 ----
const WOLF={a:'wolf',face:ANIMALS.wolf.face,name:ANIMALS.wolf.name};
const WC_MOVE=['up1','dn1','up2','dn2'].map(id=>CARDS.find(c=>c.id===id)), WC_MOVE_N=[3,3,1,1];
const WCARDS=WC_MOVE.concat([
  {id:'pad',face:FI('pad'),name:'찰떡',desc:'미끄럼틀에 닿으면 딱 붙어서 한 번 안 미끄러져요'},
  {id:'hide',face:FI('bush'),name:'숨는 덤불',desc:'덤불에 숨어요. 다음 내 차례까지 늑대에게 안 잡혀요!'}
]);
const WOLF_WAKE=2, WOLF_BACK=1, HAND_MAX=3, WOLF_REACH=8;
const WOLF_PC=[1,1,1,0.94,0.81,0.63,0.38,0.19,0.06];
const WOLF_COUNT=['시작한다! 하나~','둘~ 셋~','넷~ 다섯~','여섯~','일곱~','여덟~','아홉~','열! 찾는다!'];
function d4(){ return 1+Math.floor(Math.random()*4); }
function drawWolfMove(){ let r=Math.random()*8; for(let k=0;k<4;k++){ r-=WC_MOVE_N[k]; if(r<0) return WC_MOVE[k]; } return WC_MOVE[0]; }
class WolfRace extends Race {
  constructor(map, animals, humanIdx, hooks){
    super(map, [animals[0],animals[1],animals[2],animals[0]], humanIdx, hooks);
    this.mode='wolf'; this.round=0; this.wolfOn=false; this.warned=new Set();
    this.P[3]={i:3, a:'wolf', name:WOLF.name, face:WOLF.face, pos:0, pad:false, frog:false, next:null, human:humanIdx===3, order:3, wolf:true};
    for(const p of this.P){ p.frozen=false; p.shield=null; p.hand=[]; p.pals=[]; p.didThaw=false; }
  }
  get W(){ return this.P[3]; }
  kids(){ return this.P.filter(p=>!p.wolf); }
  ranks(){ return [...this.kids()].sort((a,b)=>b.pos-a.pos||a.order-b.order).concat([this.W]); }
  handCount(p){ return p.hand.length+(p.pad?1:0); }
  async decideOrder(){
    const o=await this._tie([0,1,2],false);
    o.forEach((i,k)=>this.P[i].order=k);
    this.order=o.concat([3]);
    await this.h.orderDone(this.order);
  }
  async run(){
    try{
      await this.decideOrder();
      if(!this.opened) await this.sleep(900);
      await this.readyCall();
      while(!this.over){
        for(let k=0;k<this.order.length;k++){ const i=this.order[k]; if(this.over) break; this.cur=i; this.h.ranks(); const p=this.P[i];
          if(p.wolf) await this.wolfTurn(p,this.round*this.order.length+k); else { if(!this.wolfOn) this.countFor(this.round*this.order.length+k); await this.kidTurn(p); } }
        this.round++;
      }
    }catch(e){ if(e!==ABORT) throw e; }
  }
  async readyCall(){
    const rows=this.order.filter(i=>!this.P[i].wolf).map(i=>this.P[i]).map(p=>{ const a=READY[p.a]||['응!']; return {p,line:a[Math.floor(Math.random()*a.length)]}; });
    await this.h.ready(this.W,rows);
    await this.sleep(300);
  }
  countFor(slot){ if(slot<WOLF_COUNT.length) this.countLine={t:WOLF_COUNT[slot],r:slot}; }
  async freeze(q, by){
    if(q.frozen||q.pos<=0||q.pos>=100) return false;
    if(q.shield==='hide'){
      this.duo(q,this.W,'saved','fooled',null,{ord:2});
      await this.h.saved(q,'hide');
      return false;
    }
    q.frozen=true; this.h.ranks();
    const fz=this.kids().filter(x=>x.frozen), fr=this.kids().filter(x=>!x.frozen);
    if(fz.length===1){
      this.duo(this.W,q,'catch1','frozen','catch',{ord:2,big:true});
      const g='g'+(++this.grpN); for(const x of fr) this.say(x,'ffrozen',q,null,{ord:2,big:true,grp:g});
    } else if(fz.length===2&&fr.length===1){
      const last=fr[0], first=fz.find(x=>x!==q);
      this.duo(this.W,q,'catch2','frozen2','catch',{ord:2,big:true});
      this.beat.items[this.beat.items.length-1].kbOther=last;
      this.say(first,'flast',last,null,{ord:2,big:true});
      this.say(last,'alone',null,null,{ord:2,big:true,keep:true});
    }
    await this.h.freeze(q,by);
    return true;
  }
  async thaw(q, by){
    if(!q.frozen) return;
    q.frozen=false; by.didThaw=true; if(!by.pals.includes(q)) by.pals.push(q); this.h.ranks();
    this.duo(by,q,'ttaeng','thawed','ttaeng',{ord:2});
    if(Math.random()<0.5) this.say(this.W,'wthawed',q,null,{extra:true});
    await this.h.thaw(q,by);
  }
  async thawAt(pl){ for(const q of this.kids()) if(q!==pl&&q.frozen&&q.pos===pl.pos) await this.thaw(q,pl); }
  async landCheck(pl){
    if(pl.wolf||pl.pos<=0||pl.pos>=100) return;
    await this.thawAt(pl);
    if(this.wolfOn&&!pl.frozen&&this.W.pos===pl.pos) await this.freeze(pl,this.W);
  }
  async jump(pl, to, kind){ await super.jump(pl,to,kind); if(!pl.wolf) await this.landCheck(pl); }
  async walk(pl, dir, n){
    if(pl.pos>0&&n>0) await this.thawAt(pl);
    for(let k=0;k<n;k++){
      const nx=pl.pos+dir; if(nx<1||nx>100) break;
      const from=pl.pos; pl.pos=nx;
      await this.h.move(pl,from,nx,'step',{left:n-k-1}); this.check();
      if(pl.pos>=100) break;
      if(k<n-1) await this.thawAt(pl);
    }
    this.h.ranks();
    await this.landCheck(pl);
  }
  evalMove(pl,dir,d){ let end=pl.pos+dir*d; if(end>=100) return {win:true,fin:100,thaw:0}; if(end<1) end=1;
    const lo=Math.min(pl.pos,end), hi=Math.max(pl.pos,end); let thaw=0;
    for(const q of this.kids()) if(q!==pl&&q.frozen&&q.pos>=lo&&q.pos<=hi) thaw++;
    let fin=end; if(this.lad[end]!=null&&dir>0) fin=this.lad[end]; else if(this.sli[end]!=null&&!pl.pad) fin=this.sli[end];
    if(fin>=100) return {win:true,fin:100,thaw};
    if(fin!==end) for(const q of this.kids()) if(q!==pl&&q.frozen&&q.pos===fin) thaw++;
    return {fin,thaw}; }
  score(pl,m){ if(m.win) return 1e6; let s=m.fin+m.thaw*40;
    const fz=this.kids().filter(q=>q!==pl&&q.frozen);
    if(fz.length&&!m.thaw){ const f=fz.sort((a,b)=>Math.abs(a.pos-pl.pos)-Math.abs(b.pos-pl.pos))[0]; s+=2*(Math.min(Math.abs(pl.pos-f.pos),30)-Math.min(Math.abs(m.fin-f.pos),30)); }
    if(this.wolfOn||this.round>=WOLF_WAKE-1){ const k=Math.abs(m.fin-this.W.pos); let p=k<=8?WOLF_PC[k]:0; if(pl.shield) p*=0.15;
      const last=this.kids().filter(q=>q!==pl&&!q.frozen).length===0&&!m.thaw; s-=p*(last?90:30); }
    return s; }
  kidDir(pl,d){ const a=this.score(pl,this.evalMove(pl,1,d)), b=this.score(pl,this.evalMove(pl,-1,d)); return b>a?-1:1; }
  dirInfo(pl,d){ const one=dir=>{ const m=this.evalMove(pl,dir,d), w=this.W;
      return {fin:m.fin, win:!!m.win, warn:!m.win&&this.wolfOn&&pl.shield!=='hide'&&Math.abs(m.fin-w.pos)<=WOLF_REACH}; };
    return {fwd:one(1), back:pl.pos<=1?null:one(-1)}; }
  kidCard(pl){ if(!pl.hand.length) return null; const has=(dir,x2)=>pl.hand.findIndex(c=>c.id!=='hide'&&(c.id[0]==='u'?1:-1)===dir&&c.id.endsWith('2')===x2);
    { const hi=pl.hand.findIndex(c=>c.id==='hide'); if(hi>=0&&this.wolfOn&&!pl.shield&&Math.abs(pl.pos-this.W.pos)<=10&&!(this.kids().some(q=>q!==pl&&q.frozen&&Math.abs(q.pos-pl.pos)<=6))) return hi; }
    const pick=(dir,pref2)=>{ let i=has(dir,pref2); if(i<0) i=has(dir,!pref2); return i<0?null:i; };
    const fz=this.kids().filter(q=>q!==pl&&q.frozen&&q.pos!==pl.pos).sort((a,b)=>Math.abs(a.pos-pl.pos)-Math.abs(b.pos-pl.pos));
    if(fz.length){ const f=fz[0], D=Math.abs(f.pos-pl.pos), s=f.pos>pl.pos?1:-1; if(D<=14){ const i=pick(s,D>6); if(i!=null) return i; } }
    if(this.wolfOn&&!pl.shield&&Math.abs(pl.pos-this.W.pos)<=6){ const i=pick(pl.pos>=this.W.pos?1:-1,true); if(i!=null) return i; }
    if(pl.pos>=82){ const i=pick(1,pl.pos<=88); if(i!=null) return i; }
    if(pl.hand.filter(c=>c.id!=='hide').length>=HAND_MAX-1&&this.handCount(pl)>=HAND_MAX&&!(this.wolfOn&&this.W.pos>pl.pos&&this.W.pos-pl.pos<=14)){ const i=has(1,false); if(i>=0) return i; }
    return null; }
  async kidTurn(pl){
    await this.h.turnStart(pl); this.nearReplied=false;
    if(pl.shield==='hide'){ pl.shield=null; this.h.ranks(); }
    if(pl.frozen){
      this.beatStart(pl); this.flush({plain:'wait'});
      this.h.note(`${FI('ice')} ${pl.face} ${pl.name}${pl.human?'(나)':''}${josa(pl.name,'은/는').slice(pl.name.length)} 얼음! 이번 차례는 쉬어요`);
      await this.sleep(1200); await this.h.turnEnd(pl); return;
    }
    pl.didThaw=false; pl.pals=[];
    this.cheer(pl);
    let ci=null, pressed=false;
    if(pl.human){ const r=await this.h.waitRoll(pl,false,{hand:true}); if(r&&r.card!=null&&pl.hand[r.card]) ci=r.card; else pressed=true; }
    else ci=this.kidCard(pl);
    if(ci!=null){ const c=pl.hand.splice(ci,1)[0]; this.h.ranks(); await this.useCard(pl,c); if(this.over) return; }
    if(!pl.frozen){ await this.kidMove(pl,pressed); if(this.over) return; }
    if(pl.didThaw){
      const pals=pl.pals.filter(q=>!q.frozen&&q.pos<100); pl.didThaw=false; pl.pals=[];
      const movers=(pl.frozen?[]:[pl]).concat(pals);
      if(pals.length&&movers.length){
        const vals=movers.map(()=>rollD6());
        await this.h.joint(pl,pals,movers,vals);
        for(let k=0;k<movers.length&&!this.over;k++){ const q=movers[k]; if(q.frozen) continue; q.didThaw=false; q.pals=[];
          await this.moveBy(q,vals[k]); }
        for(const q of this.kids()){ q.didThaw=false; q.pals=[]; }
        if(this.over) return;
      }
    }
    if(this.kids().every(q=>q.frozen)){ await this.wolfWin(); return; }
    this.warnNear(); this.flush();
    await this.sleep(500);
    await this.h.turnEnd(pl);
  }
  cheer(pl){ const fz=this.kids().filter(q=>q.frozen&&q!==pl); if(!fz.length){ this.cheerT=0; return; }
    const one=this.kids().filter(q=>!q.frozen).length===1; this.cheerT=(this.cheerT||0)+1; if(this.cheerT%(one?2:3)) return;
    const a=fz[Math.floor(Math.random()*fz.length)], b=fz.find(q=>q!==a), g='g'+(++this.grpN);
    this.beatStart(pl); this.say(a,'fcheer',pl,null,{grp:g}); if(b) this.say(b,'fyes',pl,null,{grp:g}); this.flush(); }
  async useCard(pl,c){
    this.beatStart(pl);
    if(c.id==='hide'){
      await this.h.card(pl,c,null,{use:true});
      pl.shield='hide'; this.h.ranks(); this.say(pl,'hideUse'); this.flush();
      await this.h.hide(pl);
      return;
    }
    const dir=c.id[0]==='u'?1:-1, mul=c.id.endsWith('2')?2:1;
    await this.h.card(pl,c,null,{use:true});
    await this.h.waitRoll(pl,'tramp');
    const d=rollD6();
    await this.h.dice(pl,d,null,c.id,d*mul);
    this.say(pl,dir>0?'fwd':'back',null,null,{ord:1});
    await this.sleep(300);
    await this.h.focus(pl);
    await this.walk(pl,dir,d*mul);
    if(this.over) return;
    if(pl.pos>=100){ await this.win(pl); return; }
    if(!pl.frozen) await this.resolve(pl,dir);
    this.warnNear(); this.flush();
  }
  async kidMove(pl,pressed){
    if(!pressed) await this.h.waitRoll(pl,false);
    const d=rollD6();
    await this.h.dice(pl,d,null,null,d);
    await this.sleep(300);
    await this.moveBy(pl,d);
  }
  async moveBy(pl,d){
    this.beatStart(pl);
    let dir;
    if(pl.human){ dir=(await this.h.chooseDir(pl,d,this.dirInfo(pl,d)))===-1?-1:1; }
    else dir=this.kidDir(pl,d);
    { const f=this.kids().filter(q=>q!==pl&&q.frozen&&(q.pos-pl.pos)*dir>0&&Math.abs(q.pos-pl.pos)<=d+12).sort((a,b)=>Math.abs(a.pos-pl.pos)-Math.abs(b.pos-pl.pos))[0];
      if(f&&dir<0) this.say(pl,'rescue',f,null,{ord:4}); }
    await this.h.focus(pl);
    await this.walk(pl,dir,d);
    if(this.over) return;
    if(pl.pos>=100){ await this.win(pl); return; }
    if(!pl.frozen) await this.resolve(pl,dir);
    this.warnNear(); this.flush({plain:'tag'});
  }
  async resolve(pl,dir){
    let viaFac=false;
    for(let g=0; g<12 && !this.over; g++){
      if(pl.frozen) return;
      const t=pl.pos;
      if(t>=100){ await this.win(pl); return; }
      if(t<=0) return;
      if(!viaFac && dir!==-1 && this.lad[t]!=null){
        const to=this.lad[t];
        await this.sleep(350); const cu=this.ride(pl,t,'up'); await this.jump(pl,to,'ladder'); viaFac=true;
        this.say(pl,cu?'cup':'up',null,{n:to-t},{ord:1}); if(to-t>=15) this.watchFar(pl,'wup'); await this.sleep(300); continue;
      }
      if(!viaFac && this.sli[t]!=null){
        const to=this.sli[t];
        if(await this.usePad(pl,t-to)) return;
        await this.sleep(350); const cd=this.ride(pl,t,'down'); await this.jump(pl,to,'slide'); viaFac=true;
        this.say(pl,cd?'cdown':'down',null,{n:t-to},{ord:1}); if(t-to>=10) this.watchFar(pl,'wdown'); await this.sleep(300); continue;
      }
      if(this.map.boxes.has(t)){ await this.drawCard(pl); return; }
      return;
    }
  }
  async drawCard(pl){
    const t=pl.pos;
    if(this.h.openBox) await this.h.openBox(t); else await this.sleep(300);
    if(this.handCount(pl)>=HAND_MAX){ await this.h.card(pl,{face:FI('pad'),name:'카드가 꽉 찼어요',desc:`카드는 ${HAND_MAX}장까지 들 수 있어요`,fam:'hold'}); return false; }
    const r=Math.random()*11;
    let c=r<8?drawWolfMove():r<10?(pl.pad?drawWolfMove():WCARDS[4]):WCARDS[5];
    await this.h.card(pl,c); if(c.id==='pad') pl.pad=true; else pl.hand.push(c);
    this.h.ranks();
    this.say(pl, c.id==='pad'?'padget':'get');
    return false;
  }
  warnNear(){
    if(!this.wolfOn) return;
    const W=this.W;
    for(const q of this.kids()){
      if(q.frozen||q.pos<=0) { this.warned.delete(q.i); continue; }
      const gap=Math.abs(q.pos-W.pos), close=gap>0&&gap<=5;
      if(close&&!this.warned.has(q.i)){ this.warned.add(q.i);
        const dg=q.a==='sheep'&&!this.warnedDS&&gap<=1?this.kids().find(x=>x.a==='dog'&&!x.frozen):null;
        if(dg){ this.warnedDS=true; this.duo(q,dg,null,null,'warn',{ord:2,forcePair:true}); continue; }
        const reply=!this.nearReplied; this.duo(q,W,'near',reply?'nearreply':null,'near',{ord:2,noPair:!reply}); if(reply) this.nearReplied=true; }
      if(!close) this.warned.delete(q.i);
    }
  }
  wolfDir(w,v,free){
    const reach=dir=>free.filter(q=>q.shield!=='hide'&&(q.pos-w.pos)*dir>0&&Math.abs(q.pos-w.pos)<=v);
    const up=reach(1), dn=reach(-1);
    if(up.length) return 1; if(dn.length) return -1;
    const c=free.filter(q=>q.pos!==w.pos).sort((a,b)=>(a.shield==='hide'?50:0)+Math.abs(a.pos-w.pos)-(b.shield==='hide'?50:0)-Math.abs(b.pos-w.pos))[0];
    if(!c) return 1;
    return c.pos>w.pos?1:-1; }
  wolfCard(w,free){ for(let i=0;i<w.hand.length;i++){ const c=w.hand[i], dir=c.id[0]==='u'?1:-1, r=c.id.endsWith('2')?8:4;
      if(free.some(q=>q.shield!=='hide'&&(q.pos-w.pos)*dir>0&&Math.abs(q.pos-w.pos)<=r)) return i; }
    const near=free.filter(q=>q.shield!=='hide'&&q.pos!==w.pos).sort((a,b)=>Math.abs(a.pos-w.pos)-Math.abs(b.pos-w.pos))[0];
    if(near&&Math.abs(near.pos-w.pos)>10){ const s=near.pos>w.pos?1:-1; const i=w.hand.findIndex(c=>(c.id[0]==='u'?1:-1)===s); if(i>=0) return i; }
    return null; }
  async wmove(w,dir,v,draw){
    let caught=false;
    for(let k=0;k<v&&!caught;k++){
      const nx=w.pos+dir; if(nx<1||nx>99) break;
      const from=w.pos; w.pos=nx;
      await this.h.move(w,from,nx,'step',{left:v-k-1}); this.check();
      for(const q of this.kids()) if(!q.frozen&&q.pos===w.pos){ if(await this.freeze(q,w)) caught=true; }
    }
    this.h.ranks();
    if(this.kids().every(q=>q.frozen)){ await this.wolfWin(); return; }
    if(caught){
      await this.sleep(300);
      this.say(w,'sniff',null,null,{extra:true});
      for(let k=0;k<WOLF_BACK;k++){ const nx=w.pos-dir; if(nx<1||nx>99) break; const from=w.pos; w.pos=nx; await this.h.move(w,from,nx,'step',{left:WOLF_BACK-k-1}); this.check(); }
      this.h.ranks();
    } else {
      const free=this.kids().filter(q=>!q.frozen);
      if(free.some(q=>Math.abs(q.pos-w.pos)<=4)) this.say(w,'wnear');
      if(draw&&this.map.boxes.has(w.pos)){
        if(this.h.openBox) await this.h.openBox(w.pos);
        if(w.hand.length<HAND_MAX){ const c=drawWolfMove(); this.say(w,'get',null,null,{extra:true}); await this.h.card(w,c); w.hand.push(c); this.h.ranks(); }
        else await this.h.card(w,{face:FI('pad'),name:'카드가 꽉 찼어요',desc:`카드는 ${HAND_MAX}장까지 들 수 있어요`,fam:'hold'});
      }
    }
  }
  async wolfTurn(w,slot){
    if(this.round<WOLF_WAKE){
      await this.h.wolfCount(w,WOLF_COUNT[Math.min(slot,WOLF_COUNT.length-1)],slot);
      await this.sleep(1300); return;
    }
    await this.h.turnStart(w); this.nearReplied=false;
    if(!this.wolfOn){
      this.wolfOn=true;
      this.beatStart(w); this.say(w,'wake',null,null,{ord:1});
      await this.h.card(w,{face:w.face,name:'늑대가 나타났다!',desc:w.human?'주사위 두 개로 앞뒤 마음대로 쫓아가요. 셋 다 얼리면 내가 이겨요!':'늑대는 주사위 두 개로 2~8칸, 앞뒤 마음대로 가요. 늑대가 지나가면 얼음!',fam:'move',bare:true});
      for(const k of this.kids()) if(Math.random()<0.7) this.say(k,'appear',w);
      this.flush();
      await this.sleep(400);
    }
    let free=this.kids().filter(q=>!q.frozen);
    if(!free.length){ await this.wolfWin(); return; }
    let ci=null, pressed=false;
    if(w.human){ if(w.hand.length){ const r=await this.h.waitRoll(w,false,{hand:true}); if(r&&r.card!=null&&w.hand[r.card]) ci=r.card; else pressed=true; } }
    else if(w.hand.length) ci=this.wolfCard(w,free);
    { const i=ci; if(i!=null){ const c=w.hand.splice(i,1)[0], dir=c.id[0]==='u'?1:-1, mul=c.id.endsWith('2')?2:1;
      this.h.ranks(); this.beatStart(w); await this.h.card(w,c,null,{use:true}); await this.h.waitRoll(w,'tramp');
      const d=rollD6(); await this.h.dice(w,d,null,c.id,d*mul); this.say(w,dir>0?'fwd':'back',null,null,{ord:1}); await this.sleep(300); await this.h.focus(w);
      await this.wmove(w,dir,d*mul,false); this.flush(); if(this.over) return;
      free=this.kids().filter(q=>!q.frozen); if(!free.length){ await this.wolfWin(); return; } } }
    this.beatStart(w);
    if(w.human&&!pressed) await this.h.waitRoll(w,false); else await this.sleep(400);
    const a=d4(), b=d4(), v=a+b;
    await this.h.dice(w,a,b,'d4',v);
    const dir=w.human?((await this.h.chooseDir(w,v,{fwd:{fin:Math.min(99,w.pos+v)},back:w.pos<=1?null:{fin:Math.max(1,w.pos-v)}}))===-1?-1:1):this.wolfDir(w,v,free);
    const turned=dir<0&&!this.wentBack; this.wentBack=dir<0;
    if(turned) await this.sleep(400);
    await this.sleep(300);
    await this.h.focus(w);
    await this.wmove(w,dir,v,true);
    if(this.over) return;
    this.warnNear(); this.flush({plain:turned?'turn':'miss'});
    await this.sleep(400);
    await this.h.turnEnd(w);
  }
  async win(pl){
    if(this.over) return;
    SEEN.save();
    this.over=true; pl.pos=100; pl.frozen=false; this.h.ranks();
    this.flush();
    this.sayNow(pl,'arrive');
    this.sayGroup(this.kids().filter(q=>q!==pl).map(q=>[q,'teamwin',pl]));
    this.sayNow(this.W,'wlose');
    await this.h.finish(pl,this.ranks(),'kids');
  }
  async wolfWin(){
    if(this.over) return;
    SEEN.save();
    this.over=true; this.h.ranks();
    this.flush();
    this.sayNow(this.W,'wwin');
    this.sayGroup(this.kids().map(q=>[q,'wolfwin',this.W]));
    await this.h.finish(this.W,this.ranks(),'wolf');
  }
}

