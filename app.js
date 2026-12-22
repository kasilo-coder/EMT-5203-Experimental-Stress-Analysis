'use strict';
const DEG = Math.PI / 180, RAD = 180 / Math.PI;
const $ = id => document.getElementById(id);
function num(id){ const v = parseFloat($(id).value); return Number.isFinite(v) ? v : NaN; }
function fmt(v, d){ if(d===undefined) d=3; if(!Number.isFinite(v)) return '&mdash;'; if(Math.abs(v)<5e-13) return '0'; return v.toFixed(d); }
function row(label, value, cls){ return '<div class="rrow"><span class="rlab">'+label+'</span><span class="rval '+(cls||'')+'">'+value+'</span></div>'; }
function setupCanvas(canvas){ const dpr=window.devicePixelRatio||1; const W=canvas.clientWidth||600, H=canvas.clientHeight||380;
  canvas.width=Math.round(W*dpr); canvas.height=Math.round(H*dpr); const ctx=canvas.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0); return {ctx:ctx,W:W,H:H}; }
function niceStep(range, target){ target=target||6; const raw=range/target; const mag=Math.pow(10,Math.floor(Math.log10(raw))); const n=raw/mag;
  let m; if(n<=1) m=1; else if(n<=2) m=2; else if(n<=5) m=5; else m=10; return m*mag; }
function arrow(ctx,x1,y1,x2,y2,color,head){ head=head||8; const dx=x2-x1, dy=y2-y1, len=Math.hypot(dx,dy); if(len<1e-6) return;
  head=Math.min(head, len*0.5); const ux=dx/len, uy=dy/len; const hx=x2-ux*head, hy=y2-uy*head;
  ctx.strokeStyle=color; ctx.fillStyle=color; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(hx,hy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2,y2); ctx.lineTo(hx-uy*head*0.55, hy+ux*head*0.55); ctx.lineTo(hx+uy*head*0.55, hy-ux*head*0.55); ctx.closePath(); ctx.fill(); }

function stressState(sx, sy, txy, thetaDeg){
  const mean=(sx+sy)/2, half=(sx-sy)/2, R=Math.hypot(half,txy);
  const s1=mean+R, s2=mean-R;
  const thp1=0.5*Math.atan2(2*txy, sx-sy), thp2=thp1+Math.PI/2, ths=thp1+Math.PI/4;
  const th=thetaDeg*DEG, c2=Math.cos(2*th), s2_=Math.sin(2*th);
  const sxR=mean+half*c2+txy*s2_, syR=mean-half*c2-txy*s2_, txR=-half*s2_+txy*c2;
  return {sx:sx,sy:sy,txy:txy,theta:thetaDeg,mean:mean,half:half,R:R,s1:s1,s2:s2,thp1:thp1,thp2:thp2,ths:ths,tmax:R,sxR:sxR,syR:syR,txR:txR};
}
function normDeg(rad){ let a=rad*RAD; while(a<=-90) a+=180; while(a>90) a-=180; return a; }

function drawMohrCircle(canvas, p){
  const c=setupCanvas(canvas), ctx=c.ctx, W=c.W, H=c.H;
  ctx.clearRect(0,0,W,H);
  const MX=62, MY=46, R=p.R, Rvis=R>1e-9?R:Math.max(1e-9, Math.abs(p.mean)*0.25+1);
  const lo0=Math.min(p.mean-R,0), hi0=Math.max(p.mean+R,0);
  const span=Math.max(hi0-lo0,1e-9), pad=0.16*span, lo=lo0-pad, hi=hi0+pad;
  const kH=(W-2*MX)/(hi-lo), kV=(H-2*MY)/(2*Rvis*1.45), k=Math.min(kH,kV);
  const px=MX+k*(0-lo), py=H/2;
  const X=s=>px+k*s, Y=t=>py+k*t;
  const step=niceStep(hi-lo,7), vlim=(H/2-MY)/k;
  ctx.strokeStyle='#eef1f6'; ctx.lineWidth=1;
  for(let s=Math.ceil(lo/step)*step; s<=hi+1e-9; s+=step){ ctx.beginPath(); ctx.moveTo(X(s),MY); ctx.lineTo(X(s),H-MY); ctx.stroke(); }
  for(let t=Math.ceil(-vlim/step)*step; t<=vlim+1e-9; t+=step){ ctx.beginPath(); ctx.moveTo(MX,Y(t)); ctx.lineTo(W-MX,Y(t)); ctx.stroke(); }
  ctx.strokeStyle='#94a3b8'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(MX,py); ctx.lineTo(W-MX,py); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px,MY); ctx.lineTo(px,H-MY); ctx.stroke();
  ctx.fillStyle='#5b6b82'; ctx.font='11px system-ui, sans-serif'; ctx.textAlign='center'; ctx.textBaseline='top';
  for(let s=Math.ceil(lo/step)*step; s<=hi+1e-9; s+=step) ctx.fillText(Number(s.toFixed(6)), X(s), H-MY+6);
  ctx.textAlign='right'; ctx.textBaseline='middle';
  for(let t=Math.ceil(-vlim/step)*step; t<=vlim+1e-9; t+=step){ if(Math.abs(t)<1e-9) continue; ctx.fillText(Number(t.toFixed(6)), MX-8, Y(t)); }
  ctx.fillStyle='#16202e'; ctx.font='600 12px system-ui, sans-serif'; ctx.textAlign='right'; ctx.textBaseline='bottom';
  ctx.fillText(p.sigmaLabel||'σ (MPa)', W-MX, H-MY-2);
  ctx.textAlign='left'; ctx.textBaseline='top';
  ctx.fillText(p.tauLabel||'τ (MPa)  ↓ positive', MX-40, MY-30);
  const cx=X(p.mean), cy=py, rad=k*R;
  ctx.strokeStyle='#1e5fbf'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.arc(cx,cy,Math.max(rad,0.5),0,2*Math.PI); ctx.stroke();
  ctx.fillStyle='#1e5fbf'; ctx.beginPath(); ctx.arc(cx,cy,3,0,2*Math.PI); ctx.fill();
  ctx.font='11px system-ui, sans-serif'; ctx.textAlign='center'; ctx.textBaseline='bottom';
  ctx.fillText('C ('+fmt(p.mean,1)+', 0)', cx, cy-8);
  const phiX=Math.atan2(-p.txy, p.sx-p.mean), phiXp=phiX+2*p.theta*DEG;
  const ptX={x:X(p.sx),y:Y(p.txy)}, ptY={x:X(p.sy),y:Y(-p.txy)};
  const ptXp={x:px+k*(p.mean+R*Math.cos(phiXp)), y:py-k*R*Math.sin(phiXp)};
  ctx.strokeStyle='#cbd5e1'; ctx.lineWidth=1.2; ctx.setLineDash([5,4]);
  ctx.beginPath(); ctx.moveTo(ptX.x,ptX.y); ctx.lineTo(ptY.x,ptY.y); ctx.stroke(); ctx.setLineDash([]);
  if(Math.abs(p.theta)>1e-9 && rad>2){
    ctx.strokeStyle='#7c3aed'; ctx.lineWidth=1.8; ctx.beginPath();
    ctx.arc(cx,cy,rad*0.62,-phiX,-phiXp,true); ctx.stroke();
    const mid=phiX+p.theta*DEG;
    ctx.fillStyle='#7c3aed'; ctx.font='600 11px system-ui, sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText('2θ = '+fmt(2*p.theta,1)+'°', px+k*p.mean+k*R*0.78*Math.cos(mid), py-k*R*0.78*Math.sin(mid));
  }
  const dot=(pt,color,label,dx,dy)=>{ ctx.fillStyle=color; ctx.beginPath(); ctx.arc(pt.x,pt.y,5,0,2*Math.PI); ctx.fill();
    ctx.fillStyle=color; ctx.font='600 11px system-ui, sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(label, pt.x+(dx||0), pt.y+(dy||0)); };
  dot(ptX,'#1e5fbf','X',0,-14); dot(ptY,'#0f8a6a','Y',0,14); dot(ptXp,'#c2410c','X′',0,-14);
  ctx.fillStyle='#1e5fbf'; ctx.font='11px system-ui, sans-serif'; ctx.textAlign='center'; ctx.textBaseline='top';
  if(R>1e-9){ ctx.fillText('σ₁='+fmt(p.mean+R,1), X(p.mean+R), py+6); ctx.fillText('σ₂='+fmt(p.mean-R,1), X(p.mean-R), py+6); }
}

function drawElement(canvas, p){
  const c=setupCanvas(canvas), ctx=c.ctx, W=c.W, H=c.H;
  ctx.clearRect(0,0,W,H);
  const a=Math.min(W,H)*0.42, cx=W/2, cy=H/2, th=p.theta*DEG;
  const pfx=p.prefix||'σ', sh=p.shearPrefix||'τ', unit=p.unit||'MPa';
  const maxS=Math.max(Math.abs(p.sxR),Math.abs(p.syR),Math.abs(p.txR),1e-9);
  const L=a*0.30;
  ctx.save(); ctx.translate(cx,cy); ctx.rotate(-th);
  ctx.fillStyle='#f8fafc'; ctx.strokeStyle='#94a3b8'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.rect(-a/2,-a/2,a,a); ctx.fill(); ctx.stroke();
  ctx.strokeStyle='#cbd5e1'; ctx.lineWidth=1; ctx.setLineDash([4,4]);
  ctx.beginPath(); ctx.moveTo(-a/2-18,0); ctx.lineTo(a/2+18,0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0,-a/2-18); ctx.lineTo(0,a/2+18); ctx.stroke(); ctx.setLineDash([]);
  const lenOf=v=>(0.18+0.82*Math.abs(v)/maxS)*L;
  const label=(lx,ly,text,color)=>{ ctx.save(); ctx.translate(lx,ly); ctx.rotate(th); ctx.fillStyle=color;
    ctx.font='600 11px system-ui, sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(text,0,0); ctx.restore(); };
  if(Math.abs(p.sxR)>1e-9){
    const Lx=lenOf(p.sxR);
    if(p.sxR>0){ arrow(ctx,a/2+5,0,a/2+5+Lx,0,'#1e5fbf'); arrow(ctx,-a/2-5,0,-a/2-5-Lx,0,'#1e5fbf'); }
    else { arrow(ctx,a/2+5+Lx,0,a/2+5,0,'#c2410c'); arrow(ctx,-a/2-5-Lx,0,-a/2-5,0,'#c2410c'); }
    label(a/2+5+Lx*0.55,-16, pfx+"x′ = "+fmt(p.sxR,2), p.sxR>=0?'#1e5fbf':'#c2410c');
  }
  if(Math.abs(p.syR)>1e-9){
    const Ly=lenOf(p.syR);
    if(p.syR>0){ arrow(ctx,0,-a/2-5,0,-a/2-5-Ly,'#1e5fbf'); arrow(ctx,0,a/2+5,0,a/2+5+Ly,'#1e5fbf'); }
    else { arrow(ctx,0,-a/2-5-Ly,0,-a/2-5,'#c2410c'); arrow(ctx,0,a/2+5+Ly,0,a/2+5,'#c2410c'); }
    label(0,-a/2-5-Ly-14, pfx+"y′ = "+fmt(p.syR,2), p.syR>=0?'#1e5fbf':'#c2410c');
  }
  if(Math.abs(p.txR)>1e-9){
    const Ls=lenOf(p.txR), sgn=p.txR>0?1:-1, off=8;
    if(sgn>0){
      arrow(ctx,a/2+off,a*0.28,a/2+off,a*0.28-Ls,'#7c3aed');
      arrow(ctx,-a*0.28,-a/2-off,-a*0.28+Ls,-a/2-off,'#7c3aed');
      arrow(ctx,-a/2-off,-a*0.28,-a/2-off,-a*0.28+Ls,'#7c3aed');
      arrow(ctx,a*0.28,a/2+off,a*0.28-Ls,a/2+off,'#7c3aed');
    } else {
      arrow(ctx,a/2+off,a*0.28-Ls,a/2+off,a*0.28,'#7c3aed');
      arrow(ctx,-a*0.28+Ls,-a/2-off,-a*0.28,-a/2-off,'#7c3aed');
      arrow(ctx,-a/2-off,-a*0.28+Ls,-a/2-off,-a*0.28,'#7c3aed');
      arrow(ctx,a*0.28-Ls,a/2+off,a*0.28,a/2+off,'#7c3aed');
    }
    label(a/2+off+34, a*0.28+16, sh+"x′y′ = "+fmt(p.txR,2)+' '+unit, '#7c3aed');
  }
  ctx.fillStyle='#64748b'; ctx.font='600 11px system-ui, sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle';
  ctx.fillText('x′', a/2+22, 4); ctx.fillText('y′', 4, -a/2-22);
  ctx.restore();
  ctx.fillStyle='#16202e'; ctx.font='600 12px system-ui, sans-serif'; ctx.textAlign='left'; ctx.textBaseline='top';
  ctx.fillText('θ = '+fmt(p.theta,2)+'° (CCW from +x)', 12, 10);
}

function updateStress(){
  const sx=num('sx'), sy=num('sy'), txy=num('txy'), theta=num('theta');
  const out=$('stressResults');
  if(![sx,sy,txy,theta].every(Number.isFinite)){ out.innerHTML='<p class="err">Please enter valid numbers in all fields.</p>'; return; }
  const r=stressState(sx,sy,txy,theta);
  let html='';
  html+=row('σ<sub>x</sub>', fmt(sx,3)+' MPa');
  html+=row('σ<sub>y</sub>', fmt(sy,3)+' MPa');
  html+=row('τ<sub>xy</sub>', fmt(txy,3)+' MPa');
  html+=row('θ', fmt(theta,3)+'°');
  html+=row('&mdash;','&mdash;');
  html+=row('<strong>σ<sub>x′</sub></strong> (on plane)','<strong>'+fmt(r.sxR,3)+' MPa</strong>','primary');
  html+=row('<strong>σ<sub>y′</sub></strong> (on plane)','<strong>'+fmt(r.syR,3)+' MPa</strong>','primary');
  html+=row('<strong>τ<sub>x′y′</sub></strong> (on plane)','<strong>'+fmt(r.txR,3)+' MPa</strong>','shear');
  html+=row('&mdash;','&mdash;');
  html+=row('σ<sub>1</sub> (major principal)', fmt(r.s1,3)+' MPa','primary');
  html+=row('σ<sub>2</sub> (minor principal)', fmt(r.s2,3)+' MPa','primary');
  html+=row('θ<sub>p1</sub> (to σ<sub>1</sub>)', fmt(normDeg(r.thp1),3)+'°');
  html+=row('θ<sub>p2</sub> (to σ<sub>2</sub>)', fmt(normDeg(r.thp2),3)+'°');
  html+=row('&mdash;','&mdash;');
  html+=row('τ<sub>max</sub> (in-plane)', fmt(r.tmax,3)+' MPa','shear');
  html+=row('θ<sub>s</sub> (plane of τ<sub>max</sub>)', fmt(normDeg(r.ths),3)+'°');
  html+=row('σ<sub>avg</sub> on τ<sub>max</sub> planes', fmt(r.mean,3)+' MPa');
  html+=row('Mohr radius R', fmt(r.R,3)+' MPa');
  html+=row('Invariant σ<sub>x</sub>+σ<sub>y</sub>', fmt(sx+sy,3)+' MPa');
  html+=row('Invariant σ<sub>x′</sub>+σ<sub>y′</sub>', fmt(r.sxR+r.syR,3)+' MPa');
  out.innerHTML=html;
  drawMohrCircle($('mohrStress'), {mean:r.mean,R:r.R,sx:sx,sy:sy,txy:txy,theta:theta,sigmaLabel:'σ (MPa)',tauLabel:'τ (MPa)  ↓ positive'});
  drawElement($('elemStress'), {sxR:r.sxR,syR:r.syR,txR:r.txR,theta:theta,prefix:'σ',shearPrefix:'τ',unit:'MPa'});
}

function rosetteAnalysis(type, e0, eA, eB, E_GPa, nu){
  let ex,ey,gxy;
  if(type==='rect'){ ex=e0; ey=eB; gxy=2*eA-e0-eB; }
  else { ex=e0; ey=(2*eA+2*eB-e0)/3; gxy=(2/Math.sqrt(3))*(eA-eB); }
  const meanE=(ex+ey)/2, halfE=(ex-ey)/2, Re=Math.hypot(halfE,gxy/2);
  const e1=meanE+Re, e2=meanE-Re, gmax=2*Re, thp=0.5*Math.atan2(gxy,ex-ey);
  const E_MPa=E_GPa*1000, c=E_MPa/(1-nu*nu), G=E_MPa/(2*(1+nu));
  const exs=ex*1e-6, eys=ey*1e-6, gxys=gxy*1e-6, e1s=e1*1e-6, e2s=e2*1e-6;
  const sx=c*(exs+nu*eys), sy=c*(eys+nu*exs), txy=G*gxys;
  const s1=c*(e1s+nu*e2s), s2=c*(e2s+nu*e1s);
  const ez=-(nu/(1-nu))*(ex+ey);
  return {ex:ex,ey:ey,gxy:gxy,e1:e1,e2:e2,gmax:gmax,Re:Re,thp:thp,meanE:meanE,sx:sx,sy:sy,txy:txy,s1:s1,s2:s2,ez:ez};
}

function updateRosette(){
  const type=$('rosType').value;
  const e0=num('e0'), eA=num('eA'), eB=num('eB'), E=num('E'), nu=num('nu');
  const out=$('rosResults');
  if(![e0,eA,eB,E,nu].every(Number.isFinite)){ out.innerHTML='<p class="err">Please enter valid numbers in all fields.</p>'; return; }
  if(E<=0){ out.innerHTML='<p class="err">Young&rsquo;s modulus E must be positive.</p>'; return; }
  if(nu<=-1||nu>=0.5){ out.innerHTML='<p class="err">Poisson&rsquo;s ratio must satisfy &minus;1 &lt; &nu; &lt; 0.5.</p>'; return; }
  const r=rosetteAnalysis(type,e0,eA,eB,E,nu);
  let html='';
  html+=row('Rosette type', type==='rect'?'Rectangular 0/45/90':'Delta 0/60/120');
  html+=row('&mdash;','&mdash;');
  html+=row('ε<sub>x</sub>', fmt(r.ex,3)+' µε');
  html+=row('ε<sub>y</sub>', fmt(r.ey,3)+' µε');
  html+=row('γ<sub>xy</sub> (engineering)', fmt(r.gxy,3)+' µε','shear');
  html+=row('&mdash;','&mdash;');
  html+=row('ε<sub>1</sub> (major principal)', fmt(r.e1,3)+' µε','primary');
  html+=row('ε<sub>2</sub> (minor principal)', fmt(r.e2,3)+' µε','primary');
  html+=row('θ<sub>p</sub> (to ε<sub>1</sub>)', fmt(normDeg(r.thp),3)+'°');
  html+=row('γ<sub>max</sub> (in-plane)', fmt(r.gmax,3)+' µε','shear');
  html+=row('ε<sub>z</sub> (plane stress)', fmt(r.ez,3)+' µε');
  html+=row('&mdash;','&mdash;');
  html+=row('σ<sub>x</sub>', fmt(r.sx,3)+' MPa','primary');
  html+=row('σ<sub>y</sub>', fmt(r.sy,3)+' MPa','primary');
  html+=row('τ<sub>xy</sub>', fmt(r.txy,3)+' MPa','shear');
  html+=row('σ<sub>1</sub>', fmt(r.s1,3)+' MPa','primary');
  html+=row('σ<sub>2</sub>', fmt(r.s2,3)+' MPa','primary');
  html+=row('Invariant σ<sub>1</sub>+σ<sub>2</sub>', fmt(r.s1+r.s2,3)+' MPa');
  out.innerHTML=html;
  drawMohrCircle($('mohrStrain'), {mean:r.meanE,R:r.Re,sx:r.ex,sy:r.ey,txy:r.gxy/2,theta:normDeg(r.thp),sigmaLabel:'ε (µε)',tauLabel:'γ/2 (µε)  ↓ positive'});
  drawElement($('elemStrain'), {sxR:r.e1,syR:r.e2,txR:0,theta:normDeg(r.thp),prefix:'ε',shearPrefix:'γ',unit:'µε'});
}

function updateRosetteLabels(){
  const t=$('rosType').value;
  $('lblA').innerHTML = t==='rect' ? '&epsilon;<sub>45</sub> (&micro;&epsilon;)' : '&epsilon;<sub>60</sub> (&micro;&epsilon;)';
  $('lblB').innerHTML = t==='rect' ? '&epsilon;<sub>90</sub> (&micro;&epsilon;)' : '&epsilon;<sub>120</sub> (&micro;&epsilon;)';
}
function redrawAll(){ updateStress(); updateRosette(); }

document.querySelectorAll('.tab').forEach(btn=>{
  btn.addEventListener('click',()=>{
    document.querySelectorAll('.tab').forEach(b=>b.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
    btn.classList.add('active'); $('panel-'+btn.dataset.tab).classList.add('active');
    requestAnimationFrame(redrawAll);
  });
});
['sx','sy','txy','theta','e0','eA','eB','E','nu'].forEach(id=>$(id).addEventListener('input',redrawAll));
$('theta').addEventListener('input',function(){ const v=parseFloat(this.value); if(Number.isFinite(v)) $('thetaSlider').value=Math.max(-90,Math.min(90,v)); });
$('thetaSlider').addEventListener('input',function(){ $('theta').value=this.value; updateStress(); });
$('rosType').addEventListener('change',function(){ updateRosetteLabels(); updateRosette(); });
$('loadCase1').addEventListener('click',function(){ $('sx').value=80; $('sy').value=-40; $('txy').value=25; $('theta').value=30; $('thetaSlider').value=30; redrawAll(); });
$('loadCase2').addEventListener('click',function(){ $('sx').value=120; $('sy').value=60; $('txy').value=-40; $('theta').value=-25; $('thetaSlider').value=-25; redrawAll(); });
$('loadRosRect').addEventListener('click',function(){ $('rosType').value='rect'; $('e0').value=400; $('eA').value=200; $('eB').value=-100; $('E').value=200; $('nu').value=0.3; updateRosetteLabels(); redrawAll(); });
$('loadRosDelta').addEventListener('click',function(){ $('rosType').value='delta'; $('e0').value=600; $('eA').value=300; $('eB').value=-100; $('E').value=70; $('nu').value=0.33; updateRosetteLabels(); redrawAll(); });
window.addEventListener('resize',()=>requestAnimationFrame(redrawAll));
document.addEventListener('DOMContentLoaded',()=>{ updateRosetteLabels(); redrawAll(); });
