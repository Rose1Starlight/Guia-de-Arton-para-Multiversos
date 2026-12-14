/* =====================================================================
   PERSONALIDADE DE CADA DEUS — parte 2 (js/deuses-efeitos-b.js)
   Marah · Megalokk · Nimb · Oceano · Sszzaas · Tanna-Toh · Tenebra ·
   Thwor · Thyatis · Valkaria · Wynna
   ===================================================================== */
(function(){
'use strict';
const D=window.DZ,S=D.S,G=D.GOD,add=D.add,R=D.R,RI=D.RI,PK=D.PK,TAU=D.TAU,rg=D.rg,col=D.col,mix=D.mix,mist=D.mist,glow=D.glow;
const {ring,rad,rx,ry,ang}=D.H;
const P=Math.PI,sin=Math.sin,cos=Math.cos;

/* ---------------------------------------------------------------- MARAH */
const pastel=['#ff9fcb','#ffe29c','#ffffff','#c9b6ff','#9fe3d6'];
G.marah={n:40,
 amb:(S,init)=>{const r=Math.random(),y=init?ry():S.H+30,x=init?rx():R(0,S.W);
  if(r<.5)return{sh:'heart',x,y,vx:R(-8,8),vy:-R(20,48),r:R(5,11),rot:R(-.5,.5),vr:R(-.5,.5),max:R(12,20),a:.7,c:PK(pastel.slice(0,4)),wob:R(14,34),pr:80,pd:130};
  if(r<.8)return{sh:'bubble',x,y,vx:R(-8,8),vy:-R(14,34),r:R(6,16),max:R(12,20),a:.6,c:PK(pastel),wob:R(8,22),pr:60,pd:130};
  return{sh:'spark',x,y,vx:R(-6,6),vy:-R(10,30),r:R(2,5),max:R(8,14),a:.8,c:PK(pastel),add:1,tw:3}},
 bg:(c,S)=>{mist(c,[[pastel[0],.15,.2,520,380,.1,0,.2],[pastel[1],.85,.85,500,360,.09,2,.18],[pastel[3],.85,.15,420,320,.08,4,.14],[pastel[4],.2,.9,400,300,.07,1,.12]])},
 trail:(S,x,y)=>{if(Math.random()<.45)add({L:1,sh:'heart',x,y,vx:R(-20,20),vy:-R(20,60),r:R(3,6),rot:R(-.4,.4),max:R(.8,1.4),c:PK(pastel.slice(0,2)),drag:.97})},
 burst:(S,x,y)=>{ring(x,y,S.ac,6,420,3,.9);ring(x,y,S.ac2,2,260,2,.6);
  rad(14,a=>{const v=R(120,300);return{sh:'heart',x,y,vx:cos(a)*v,vy:sin(a)*v-40,ay:60,r:R(5,12),rot:R(-.5,.5),vr:R(-2,2),max:R(1.2,1.9),c:PK(pastel.slice(0,4)),drag:.95}});
  D.burst(10,()=>({sh:'spark',x,y,vx:R(-160,160),vy:R(-160,160),r:R(3,6),max:R(.7,1.2),c:PK(pastel),add:1,drag:.94}))}};

/* ---------------------------------------------------------------- MEGALOKK */
G.megalokk={n:40,
 init:()=>{G.megalokk._tr=R(8,12)},
 amb:(S,init)=>{const r=Math.random();
  if(r<.04&&D.count('eyes')<2)return{sh:'eyes',x:R(S.W*.05,S.W*.95),y:R(S.H*.15,S.H*.9),r:R(11,17),max:R(7,11),fi:.25,fo:.3,a:.85,c:S.ac,add:1};
  if(r<.5)return{sh:'dot',x:init?rx():R(-40,S.W*.4),y:init?ry():R(S.H*.3,S.H),vx:R(24,60),vy:R(-6,6),r:R(2.5,6),max:R(8,14),a:.35,c:PK([S.mut,S.ac2]),wob:12,wind:.8};
  return{sh:'core',x:init?rx():R(0,S.W),y:init?ry():S.H+20,vx:R(-16,16),vy:-R(24,70),r:R(2,4.5),max:R(5,10),a:.85,c:PK([S.ac,'#ffb066']),add:1,tw:5,wob:R(8,20)}},
 tick:(S,dt)=>{const g=G.megalokk;g._tr-=dt;if(g._tr<0){g._tr=R(12,18);S.shake=5.5;S.pulse=1;
   D.burst(32,()=>({sh:'dot',x:R(0,S.W),y:S.H+10,vx:R(-80,80),vy:-R(120,380),ay:260,r:R(3,9),max:R(1.4,2.6),a:.5,c:PK([S.mut,S.ac2,'#8a6a3a']),drag:.97,fi:.05}))}},
 bg:(c,S)=>{
  const b=.5+.5*sin(S.t*.9);c.globalCompositeOperation=S.dark?'lighter':'source-over';const g=c.createLinearGradient(0,S.H,0,S.H*.55);g.addColorStop(0,rg(S.ac,(.28+.1*b)*S.k));g.addColorStop(1,rg(S.ac,0));c.fillStyle=g;c.fillRect(0,S.H*.55,S.W,S.H*.45);
  c.globalCompositeOperation='source-over';mist(c,[[S.mut,.2,.1,600,300,.07,0,.12],['#000000',.8,.2,640,380,.05,2,S.dark?.2:.05]]);
  /* dentes no rodapé */
  c.fillStyle=rg(S.dark?S.ink:S.mut,S.dark?.1:.14);c.beginPath();for(let x=0;x<S.W+50;x+=50){c.moveTo(x-25,S.H);c.lineTo(x,S.H-30-12*sin(x*.07+S.t*.5));c.lineTo(x+25,S.H)}c.fill()},
 trail:(S,x,y)=>{if(Math.random()<.6)add({L:1,sh:'dot',x,y,vx:R(-30,30),vy:R(-40,0),r:R(4,8),grow:18,max:R(.6,1),a:.3,c:PK([S.mut,'#8a6a3a']),drag:.96})},
 burst:(S,x,y)=>{S.shake=4;const a0=R(.5,1.1);
  for(let i=-1;i<=1;i++){const ox=x+cos(a0+P/2)*i*26,oy=y+sin(a0+P/2)*i*26;
   add({L:1,sh:'custom',x:ox,y:oy,max:1.1,fi:0,fo:.55,ang:a0,len:230+R(-20,20),c:S.ac,draw:(c,p,a,u)=>{c.rotate(p.ang);const L=p.len,h=Math.min(1,u*4.5),pts=22;c.fillStyle=rg(p.c,1);c.globalAlpha=a;c.beginPath();
     for(let j=0;j<=pts*h;j++){const q=j/pts,x=-L/2+q*L,w=Math.sin(q*P)*7+.6,cv=Math.sin(q*P)*-16;j?c.lineTo(x,cv-w/2):c.moveTo(x,cv-w/2)}
     for(let j=Math.floor(pts*h);j>=0;j--){const q=j/pts,x=-L/2+q*L,w=Math.sin(q*P)*7+.6,cv=Math.sin(q*P)*-16;c.lineTo(x,cv+w/2)}c.closePath();c.fill();c.globalAlpha=a*.4;c.drawImage(glow(p.c),-L*.6,-L*.35,L*1.2,L*.7)}})}
  rad(12,a=>{const v=R(120,320);return{sh:'shard',x,y,vx:cos(a)*v,vy:sin(a)*v-60,ay:520,r:R(2,5),rot:ang(),vr:R(-8,8),max:R(.8,1.4),c:PK([S.mut,S.ac,'#8a6a3a']),drag:.97}})}};

/* ---------------------------------------------------------------- NIMB */
const caos=['#ff5470','#b784ff','#ffffff','#ffd24a','#4fd6c8'];
const forms=['die','die','star','heart','diamond','spark','card'];
G.nimb={n:36,
 init:()=>{G.nimb._g=R(3,5)},
 amb:(S,init)=>{const f=PK(forms),v=R(30,90),a=ang();return{sh:f,f:RI(1,6),ch:PK(['♠','♥','♦','♣']),x:init?rx():PK([-20,S.W+20]),y:init?ry():ry(),vx:cos(a)*v,vy:sin(a)*v,r:R(7,15),rot:ang(),vr:R(-3,3),max:R(8,16),a:.62,c:PK(caos),pr:80,pd:130,
  step:(p,dt)=>{p.cz=(p.cz==null?R(.5,2):p.cz)-dt;if(p.cz<=0){p.cz=R(.6,2.2);const v=R(30,110),a=ang();p.vx=cos(a)*v;p.vy=sin(a)*v;p.vr=R(-5,5);if(p.sh=='die')p.f=RI(1,6)}}}},
 tick:(S,dt)=>{const g=G.nimb;g._g-=dt;if(g._g<0){g._g=R(3,6);g._b=.35;g._y=R(0,S.H);g._h=R(6,26)}if(g._b>0)g._b-=dt},
 bg:(c,S)=>{const g=G.nimb;
  mist(c,[[S.ac,.1,.2,460,360,.35,0,.18],[S.ac2,.9,.8,460,360,.3,2,.18],['#ffffff',.5,.5,380,300,.4,4,S.dark?.05:.0],['#ffd24a',.85,.15,320,260,.25,1,.1]]);
  if(g._b>0){c.fillStyle=rg(PK([S.ac,S.ac2]),.06*S.k);c.fillRect(R(-10,10),g._y,S.W,g._h);c.fillStyle=rg(S.ac2,.05*S.k);c.fillRect(R(-14,14),g._y+g._h*1.6,S.W,g._h*.5)}},
 trail:(S,x,y)=>{if(Math.random()<.55)add({L:1,sh:PK(['star','spark','heart','diamond']),x,y,vx:R(-60,60),vy:R(-60,60),r:R(3,6),rot:ang(),vr:R(-8,8),max:R(.6,1.1),c:PK(caos),drag:.95,add:Math.random()<.5})},
 burst:(S,x,y)=>{
  const f=RI(1,6);add({L:1,sh:'die',f,x,y,vx:R(-150,150),vy:-R(360,520),ay:1100,r:26,rot:0,vr:R(-8,8),max:1.8,c:PK(caos),fi:0,fo:.25,
   step:(p,dt)=>{if(p.y>S.H-20&&p.vy>0){p.vy*=-.55;p.y=S.H-20;p.vx*=.8;p.vr*=.7}if(p.life<1.1){p.cf=(p.cf||0)-dt;if(p.cf<=0){p.cf=.07;p.f=RI(1,6)}}else p.f=f}});
  ring(x,y,PK(caos),6,360,3,.7);
  rad(20,a=>{const v=R(100,420);return{sh:PK(forms),f:RI(1,6),ch:PK(['♠','♥','♦','♣']),x,y,vx:cos(a)*v,vy:sin(a)*v,ay:300,r:R(5,11),rot:ang(),vr:R(-10,10),max:R(.9,1.8),c:PK(caos),drag:.96}})}};

/* ---------------------------------------------------------------- OCEANO */
function wave(c,base,amp,f,sp,ph,color,alpha){const sp_=G.oceano._sp;c.beginPath();c.moveTo(0,S.H);
 for(let x=0;x<=S.W+16;x+=16){let y=base+sin(x*f+S.t*sp+ph)*amp+sin(x*f*.43-S.t*sp*.7+ph)*amp*.6;if(sp_&&sp_.a>.5)y-=sp_.a*Math.exp(-Math.pow((x-sp_.x)/120,2))*sin(S.t*10-Math.abs(x-sp_.x)*.05);c.lineTo(x,y)}
 c.lineTo(S.W,S.H);c.closePath();c.fillStyle=rg(color,alpha);c.fill()}
G.oceano={n:34,
 init:()=>{const o=G.oceano;o._sp=null;o._j=[0,1,2].map(i=>({x:R(.1,.9),y:R(.3,.9),s:R(.7,1.2),ph:R(0,TAU),v:R(.006,.012)}))},
 amb:(S,init)=>{if(Math.random()<.3)return{sh:'dot',x:init?rx():R(0,S.W),y:init?ry():S.H+20,vx:R(-6,6),vy:-R(6,18),r:R(2,5),max:R(10,18),a:.7,c:PK([S.ac,S.ac2,'#bffcff']),add:1,tw:R(1,3),wob:R(6,16)};
  return{sh:'bubble',x:init?rx():R(0,S.W),y:init?ry():S.H+30,vx:R(-5,5),vy:-R(22,60),r:R(3,13),max:R(10,18),a:.65,c:PK([S.ac,S.ac2]),wob:R(8,24),wf:R(1,3),pr:70,pd:120}},
 tick:(S,dt)=>{const o=G.oceano;if(o._sp){o._sp.a*=Math.exp(-dt*1.5);if(o._sp.a<.5)o._sp=null}},
 bg:(c,S)=>{
  c.globalCompositeOperation=S.dark?'lighter':'source-over';
  for(let i=0;i<4;i++){const x=S.W*(.15+i*.25)+sin(S.t*.25+i*2)*60,w=60+25*sin(S.t*.4+i);const g=c.createLinearGradient(0,0,0,S.H*.8);g.addColorStop(0,rg(S.ac,.1*S.k));g.addColorStop(1,rg(S.ac,0));c.fillStyle=g;c.beginPath();c.moveTo(x-w/2,0);c.lineTo(x+w/2,0);c.lineTo(x+w*1.7,S.H*.8);c.lineTo(x-w*1.7,S.H*.8);c.closePath();c.fill()}
  c.globalCompositeOperation='source-over';
  /* águas-vivas */
  for(const j of G.oceano._j){j.y-=j.v*S.dt;j.x+=sin(S.t*.4+j.ph)*.0004;if(j.y<-.2){j.y=1.15;j.x=R(.1,.9)}
   const x=j.x*S.W,y=j.y*S.H,r=26*j.s,pl=1+.14*sin(S.t*2.2+j.ph),a=(S.dark?.34:.4)*S.k;c.strokeStyle=rg(S.ac2,a);c.fillStyle=rg(S.ac,a*.35);c.lineWidth=1.4;
   c.beginPath();c.ellipse(x,y,r*pl,r*.8/pl,0,P,TAU);c.closePath();c.fill();c.stroke();
   c.beginPath();for(let k=-3;k<=3;k++){const bx=x+k*r*.28;c.moveTo(bx,y);for(let q=1;q<=8;q++)c.lineTo(bx+sin(S.t*2.4+q*.8+k+j.ph)*4*q*.3,y+q*r*.28)}c.stroke();
   c.globalCompositeOperation=S.dark?'lighter':'source-over';c.globalAlpha=.4*S.k;c.drawImage(glow(S.ac),x-r*2,y-r*2,r*4,r*3);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  wave(c,S.H-58,12,.006,.9,0,S.ac2,S.dark?.16:.12);wave(c,S.H-40,10,.0085,-1.1,2,S.ac,S.dark?.2:.14);wave(c,S.H-22,8,.011,1.5,4,mix(S.ac,S.ac2,.5),S.dark?.26:.18)},
 trail:(S,x,y)=>{if(Math.random()<.5)add({L:1,sh:'bubble',x,y,vx:R(-12,12),vy:-R(20,60),r:R(2.5,6),max:R(.9,1.6),a:.8,c:PK([S.ac,S.ac2]),wob:10})},
 burst:(S,x,y)=>{for(let i=0;i<3;i++)add({L:1,sh:'ring',x,y,r:4,grow:240+i*80,lw:3,max:1+i*.15,c:i%2?S.ac2:S.ac,fi:0,a:.9,add:1,sq:.38});
  D.burst(12,()=>({sh:'bubble',x:x+R(-20,20),y,vx:R(-60,60),vy:-R(60,190),ay:-20,r:R(3,10),max:R(1,1.9),a:.8,c:PK([S.ac,S.ac2]),wob:18}));
  G.oceano._sp={x,a:44}}};

/* ---------------------------------------------------------------- SSZZAAS */
const SN={n:36,seg:8.5,pts:[],idle:0};
G.sszzaas={n:26,sa:.9,noaura:0,
 init:()=>{SN.pts=Array.from({length:SN.n},(_,i)=>({x:S.W*.5-i*SN.seg,y:S.H*.6}));SN.idle=0},
 amb:(S,init)=>({sh:'drop',x:init?rx():R(0,S.W),y:init?ry():-20,vx:R(-4,4),vy:R(30,80),ay:30,r:R(2.5,5),max:R(8,14),a:.6,c:PK([S.ac,S.ac,S.ac2]),add:1,wob:3}),
 tick:(S,dt)=>{SN.idle=S.mv>1?0:SN.idle+dt;const wander=!S.has||SN.idle>4,h=SN.pts[0];if(!h)return;
  const tx=wander?S.W*.5+sin(S.t*.55)*S.W*.34:S.rx,ty=wander?S.H*.55+sin(S.t*.9+1)*S.H*.28:S.ry,k=1-Math.exp(-dt*(wander?1.7:4.5));
  const ox=h.x,oy=h.y;h.x+=(tx-h.x)*k;h.y+=(ty-h.y)*k;SN.sp=Math.hypot(h.x-ox,h.y-oy)/dt;
  for(let i=1;i<SN.n;i++){const p=SN.pts[i],q=SN.pts[i-1],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1;p.x=q.x-dx/d*SN.seg;p.y=q.y-dy/d*SN.seg}},
 bg:(c,S)=>{mist(c,[[S.ac,.1,.9,520,380,.1,0,.2],[S.ac2,.9,.1,380,300,.08,2,.12],['#103a14',.5,.5,620,420,.06,4,S.dark?.3:.05]])},
 fg:(c,S)=>{const N=SN.n,sp=SN.pts,amp=2.5+Math.min(6,(SN.sp||0)/110),pts=[];
  for(let i=0;i<N;i++){const a=sp[Math.max(0,i-1)],b=sp[Math.min(N-1,i+1)],dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||1,off=sin(i*.55-S.t*7)*amp*(.25+.75*i/N);pts.push({x:sp[i].x-dy/d*off,y:sp[i].y+dx/d*off})}
  const wd=i=>Math.max(1.2,10.5*Math.pow(1-i/N,.55)),k=S.dark?1:.9;c.lineCap='round';c.lineJoin='round';
  for(let i=N-1;i>0;i--){c.lineWidth=wd(i)+2.4;c.strokeStyle=rg(S.bg,.55);c.beginPath();c.moveTo(pts[i].x,pts[i].y);c.lineTo(pts[i-1].x,pts[i-1].y);c.stroke()}
  for(let i=N-1;i>0;i--){c.lineWidth=wd(i);c.strokeStyle=rg(i%6<3?S.ac:mix(S.ac,S.bg,.4),.92*k);c.beginPath();c.moveTo(pts[i].x,pts[i].y);c.lineTo(pts[i-1].x,pts[i-1].y);c.stroke();
   if(i%3==0){c.lineWidth=1;c.strokeStyle=rg(S.ac2,.7);const a=pts[i],b=pts[i-1],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,w=wd(i)*.5;c.beginPath();c.moveTo(a.x-dy/d*w,a.y+dx/d*w);c.lineTo(a.x+dy/d*w,a.y-dx/d*w);c.stroke()}}
  const h=pts[0],n=pts[1],ha=Math.atan2(h.y-n.y,h.x-n.x);c.save();c.translate(h.x,h.y);c.rotate(ha);
  c.fillStyle=rg(S.ac,.95);c.strokeStyle=rg(S.bg,.7);c.lineWidth=1.4;c.beginPath();c.ellipse(5,0,9.5,6.4,0,0,TAU);c.fill();c.stroke();
  c.fillStyle='#ff3030';for(const s of[-1,1]){c.beginPath();c.arc(7,s*3.4,1.5,0,TAU);c.fill()}
  const fl_=(S.t%1.7)<.4?(S.t%1.7)/.4:0;if(fl_>0){const l=6+fl_*10*(1-fl_*.3);c.strokeStyle=rg(S.ac2,1);c.lineWidth=1.3;c.beginPath();c.moveTo(14,0);c.lineTo(14+l,0);c.moveTo(14+l,0);c.lineTo(14+l+4,-3);c.moveTo(14+l,0);c.lineTo(14+l+4,3);c.stroke()}
  c.restore()},
 trail:(S,x,y)=>{if(Math.random()<.3)add({L:1,sh:'drop',x,y,vx:R(-20,20),vy:R(10,40),ay:240,r:R(2,4),max:R(.7,1.2),c:S.ac,add:1,fi:0})},
 burst:(S,x,y)=>{ring(x,y,S.ac,4,300,2.5,.7);ring(x,y,S.ac2,2,180,2,.5);
  add({L:1,sh:'custom',x,y,max:.4,fi:0,c:S.ac2,draw:(c,p,a,u)=>{c.globalAlpha=a;c.fillStyle='#ff3b3b';const s=1+u*.6;for(const k of[-1,1]){c.beginPath();c.moveTo(k*16*s,-18);c.lineTo(k*10*s,14*s);c.lineTo(k*5*s,-14);c.closePath();c.fill()}}});
  rad(18,a=>{const v=R(120,380);return{sh:'drop',x,y,vx:cos(a)*v,vy:sin(a)*v-80,ay:520,r:R(2.5,5.5),rot:a-P/2,max:R(.9,1.5),c:PK([S.ac,S.ac2]),add:1,drag:.97}})}};

/* ---------------------------------------------------------------- TANNA-TOH */
const letras='ABCDEFGHIJLMNOPQRSTUVΑΒΓΔΕΖΘΛΞΠΣΦΨΩᚠᚢᚦᚨᚱᚲ§¶∑∫';
const INK={pts:[]};
G.tannatoh={n:34,
 init:()=>{INK.pts=[]},
 amb:(S,init)=>{if(Math.random()<.12)return{sh:'custom',x:init?rx():R(0,S.W),y:init?ry():S.H+30,vx:R(-6,6),vy:-R(18,40),rot:R(-.5,.5),vr:R(-.6,.6),r:R(9,15),max:R(14,22),a:.4,c:S.ac2,wob:R(10,26),draw:(c,p,a)=>{c.globalAlpha=a;const w=p.r*1.4,h=p.r*1.9;c.fillStyle=rg(mix(S.card,[255,255,255],.85),.9);c.fillRect(-w/2,-h/2,w,h);c.strokeStyle=rg(p.c,1);c.lineWidth=1;c.strokeRect(-w/2,-h/2,w,h);c.beginPath();for(let i=1;i<6;i++){c.moveTo(-w/2+3,-h/2+i*h/6);c.lineTo(w/2-3-(i%3)*3,-h/2+i*h/6)}c.stroke()}};
  return{sh:'txt',ch:letras[RI(0,letras.length-1)],x:init?rx():R(0,S.W),y:init?ry():-20,vx:R(-4,4),vy:R(14,34),r:R(6,12),rot:R(-.3,.3),max:R(12,22),a:R(.25,.5),c:Math.random()<.5?S.ac:S.mut,wob:6,pr:60,pd:110,ff:'"IM Fell English SC",serif'}},
 tick:(S,dt)=>{if(S.mv>1&&S.has)INK.pts.push({x:S.rx,y:S.ry,t:S.t});while(INK.pts.length&&S.t-INK.pts[0].t>1.7)INK.pts.shift()},
 bg:(c,S)=>{mist(c,[[S.ac,.12,.0,620,340,.07,0,.2],[S.ac2,.9,1,500,320,.06,2,.1]]);
  c.globalCompositeOperation=S.dark?'lighter':'source-over';c.globalAlpha=.16*S.k;c.drawImage(glow(S.ac),S.W*.1-280,-120,560,420)},
 fg:(c,S)=>{const pt=INK.pts;if(pt.length<2)return;c.lineCap='round';c.lineJoin='round';const k=S.dark?S.ac:mix(S.ink,S.ac,.3);
  for(let i=1;i<pt.length;i++){const a=pt[i-1],b=pt[i],age=(S.t-b.t)/1.7,sp=Math.hypot(b.x-a.x,b.y-a.y);c.strokeStyle=rg(k,(1-age)*.85);c.lineWidth=Math.max(.6,(3.4-Math.min(2.4,sp*.08))*(1-age*.7));c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}},
 trail:(S,x,y)=>{if(Math.random()<.12)add({L:1,sh:'dot',x:x+R(-3,3),y:y+R(-3,3),vy:R(20,60),ay:200,r:R(1.5,3),max:R(.5,.9),a:.8,c:S.ac,fi:0})},
 burst:(S,x,y)=>{
  const nz=Array.from({length:14},()=>R(.55,1.2));
  add({L:1,sh:'custom',x,y,max:1.5,fi:0,fo:.6,nz,draw:(c,p,a,u)=>{const r=14+Math.min(1,u*5)*24;c.globalAlpha=a*.7;c.fillStyle=rg(S.dark?S.ac:S.ink,1);c.beginPath();p.nz.forEach((n,i)=>{const q=i/p.nz.length*TAU,rr_=r*n;i?c.lineTo(cos(q)*rr_,sin(q)*rr_):c.moveTo(cos(q)*rr_,sin(q)*rr_)});c.closePath();c.fill()}});
  rad(14,a=>{const v=R(80,300);return{sh:'dot',x,y,vx:cos(a)*v,vy:sin(a)*v,ay:300,r:R(2,5),max:R(.7,1.3),a:.9,c:PK([S.ac,S.ink]),drag:.94,fi:0}});
  rad(6,a=>{const v=R(120,260);return{sh:'txt',ch:letras[RI(0,letras.length-1)],x,y,vx:cos(a)*v,vy:sin(a)*v-80,ay:200,r:R(8,13),rot:R(-.5,.5),vr:R(-3,3),max:R(1,1.6),c:S.ac,drag:.95,ff:'"IM Fell English SC",serif'}})}};

/* ---------------------------------------------------------------- TENEBRA */
G.tenebra={n:0,
 init:()=>{const m=S.W<720?.55:1;G.tenebra._st=Array.from({length:Math.round(190*m)},()=>({x:R(0,1),y:R(0,1),z:R(.15,1),tw:R(.6,3),ph:R(0,TAU),k:PK([0,0,0,1,2])}));G.tenebra._sh=R(3,6)},
 tick:(S,dt)=>{const g=G.tenebra;g._sh-=dt;if(g._sh<0){g._sh=R(5,9);add({L:0,sh:'streak',x:R(S.W*.3,S.W),y:R(0,S.H*.4),vx:-R(520,820),vy:R(240,420),r:2,len:170,max:1,c:'#ffffff',add:1,fi:.05,fo:.5})}},
 bg:(c,S)=>{const g=G.tenebra,st=g._st;if(!st)return;mist(c,[[S.ac,.8,.1,560,380,.07,0,.16],[S.ac2,.1,.9,520,360,.06,2,.12]]);
  const px=(S.x/S.W-.5),py=(S.y/S.H-.5),near=[];
  for(const s of st){const x=s.x*S.W-px*34*s.z,y=s.y*S.H-py*26*s.z,r=.5+s.z*1.3,tw=.55+.45*sin(S.t*s.tw+s.ph),d=S.has?Math.hypot(x-S.x,y-S.y):999,boost=d<170?(1-d/170):0,cc=s.k==1?S.ac:s.k==2?S.ac2:S.ink;
   c.globalAlpha=Math.min(1,(.3+.5*s.z)*tw+boost*.8)*S.k*(S.dark?1:.7);c.fillStyle=rg(cc,1);c.beginPath();c.arc(x,y,r*(1+boost*.9),0,TAU);c.fill();
   if(boost>0)near.push([x,y,boost]);if(s.z>.8){c.globalAlpha*=.35;c.drawImage(glow(cc),x-r*5,y-r*5,r*10,r*10)}}
  c.lineWidth=1;for(let i=0;i<near.length;i++)for(let j=i+1;j<near.length;j++){const a=near[i],b=near[j],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<95){c.globalAlpha=(1-d/95)*.5*Math.min(a[2],b[2])*S.k;c.strokeStyle=rg(S.ac,1);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}}
  c.globalAlpha=1},
 trail:(S,x,y)=>{if(Math.random()<.4)add({L:1,sh:'dot',x,y,vx:R(-12,12),vy:R(-12,12),r:R(2,5),max:R(.7,1.3),a:.8,c:PK([S.ac,S.ac2,'#ffffff']),add:1})},
 burst:(S,x,y)=>{ring(x,y,S.ac,6,300,2.5,.9);
  add({L:1,sh:'custom',x,y,max:1.4,fi:0,fo:.5,draw:(c,p,a,u)=>{const r=24+Math.min(1,u*3)*60,prog=Math.min(1,u*3.2);c.rotate(u*.9);c.globalAlpha=a;c.strokeStyle=rg(S.ac,1);c.lineWidth=2;c.lineJoin='round';
    c.beginPath();c.arc(0,0,r,0,TAU*Math.min(1,prog*1.4));c.stroke();c.beginPath();const n=Math.floor(prog*5.99);for(let i=0;i<=n;i++){const q=-P/2+i*TAU*2/5;i?c.lineTo(cos(q)*r,sin(q)*r):c.moveTo(cos(q)*r,sin(q)*r)}c.stroke();c.globalAlpha=a*.5;c.drawImage(glow(S.ac),-r*1.6,-r*1.6,r*3.2,r*3.2)}});
  rad(14,a=>{const v=R(60,260);return{sh:'spark',x,y,vx:cos(a)*v,vy:sin(a)*v,r:R(2,5),max:R(.8,1.5),c:PK([S.ac,S.ac2,'#ffffff']),add:1,drag:.94}});
  add({L:0,sh:'streak',x:x+R(-100,100),y:y-R(100,200),vx:-R(500,760),vy:R(260,420),r:2,len:150,max:.9,c:'#ffffff',add:1,fi:.05,fo:.5})}};

/* ---------------------------------------------------------------- THWOR */
G.thwor={n:44,
 init:()=>{G.thwor._bt=1;G.thwor._b2=-1},
 amb:(S,init)=>{if(Math.random()<.4)return{sh:'dot',x:init?rx():R(0,S.W),y:init?ry():ry(),vx:R(8,34),vy:R(10,28),r:R(2,5),max:R(10,18),a:.3,c:S.mut,wob:10,wind:.5};
  return{sh:'core',x:init?rx():R(0,S.W),y:init?ry():S.H+20,vx:R(-20,20),vy:-R(40,130),r:R(1.8,4),max:R(4,9),a:.85,c:PK([S.ac2,S.ac,'#ffb066']),add:1,tw:6,wob:R(6,20)}},
 tick:(S,dt)=>{const g=G.thwor;g._bt-=dt;if(g._bt<0){g._bt=2.4;g._b2=.34;S.pulse=Math.max(S.pulse,.65)}if(g._b2>0){g._b2-=dt;if(g._b2<=0)S.pulse=Math.max(S.pulse,.9)}},
 bg:(c,S)=>{mist(c,[[S.ac2,.1,.1,560,400,.1,0,.2],[S.ac,.9,.9,520,380,.09,2,.1],['#3a1208',.5,.5,680,480,.05,4,S.dark?.3:.06]]);
  const b=.5+.5*sin(S.t*1.2);c.globalCompositeOperation=S.dark?'lighter':'source-over';const g=c.createLinearGradient(0,S.H,0,S.H*.62);g.addColorStop(0,rg(S.ac2,(.22+.08*b+S.pulse*.12)*S.k));g.addColorStop(1,rg(S.ac2,0));c.fillStyle=g;c.fillRect(0,S.H*.62,S.W,S.H*.38);
  c.globalCompositeOperation='source-over';
  /* a batida do tambor escurece as bordas */
  const v=c.createRadialGradient(S.W/2,S.H/2,Math.min(S.W,S.H)*.35,S.W/2,S.H/2,Math.max(S.W,S.H)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(40,0,0,'+((S.dark?.28:.1)+S.pulse*.18)+')');c.fillStyle=v;c.fillRect(0,0,S.W,S.H)},
 trail:(S,x,y)=>{if(Math.random()<.6)add({L:1,sh:'core',x,y,vx:R(-80,80),vy:R(-100,10),ay:160,r:R(1.8,3.6),max:R(.5,1),c:PK([S.ac2,S.ac,'#ffb066']),add:1,drag:.96})},
 burst:(S,x,y)=>{S.shake=5.5;ring(x,y,S.ac2,6,520,5,.7);ring(x,y,S.ac,2,300,3,.5);
  const cr=Array.from({length:9},()=>{const a=ang(),pts=[[0,0]];let px=0,py=0;for(let i=0;i<6;i++){const l=R(18,46);px+=cos(a+R(-.5,.5))*l;py+=sin(a+R(-.5,.5))*l;pts.push([px,py])}return pts});
  add({L:1,sh:'custom',x,y,max:1.4,fi:0,fo:.55,cr,draw:(c,p,a,u)=>{const h=Math.min(1,u*5);c.globalAlpha=a;c.strokeStyle=rg(S.ac2,1);c.lineWidth=2.2;c.lineJoin='miter';p.cr.forEach(pts=>{c.beginPath();const n=Math.max(1,Math.floor((pts.length-1)*h));for(let i=0;i<=n;i++)i?c.lineTo(pts[i][0],pts[i][1]):c.moveTo(0,0);c.stroke()})}});
  rad(22,a=>{const v=R(160,520);return{sh:'core',x,y,vx:cos(a)*v,vy:sin(a)*v-80,ay:420,r:R(2,4.5),max:R(.6,1.4),c:PK([S.ac2,S.ac,'#ffb066']),add:1,drag:.95}})}};

/* ---------------------------------------------------------------- THYATIS */
G.thyatis={n:48,
 amb:(S,init)=>{if(Math.random()<.14)return{sh:'feather',x:init?rx():R(0,S.W),y:init?ry():S.H+30,vx:R(-10,10),vy:-R(26,56),r:R(5,9),rot:R(-.6,.6),vr:R(-.7,.7),max:R(9,15),a:.7,c:PK([S.ac,S.ac2]),add:1,wob:R(14,34)};
  return{sh:'core',x:init?rx():R(0,S.W),y:init?ry():S.H+20,vx:R(-18,18),vy:-R(40,130),r:R(1.8,4.8),max:R(5,11),a:.9,c:PK([S.ac,S.ac2,'#ffe9a0']),add:1,tw:5,wob:R(8,26)}},
 bg:(c,S)=>{
  c.globalCompositeOperation=S.dark?'lighter':'source-over';const gh=S.H*.4;
  for(let L=0;L<3;L++){const g=c.createLinearGradient(0,S.H,0,S.H-gh);g.addColorStop(0,rg(L==2?S.ac2:S.ac,(.3-L*.07)*S.k));g.addColorStop(.55,rg(S.ac,.09*S.k));g.addColorStop(1,rg(S.ac,0));c.fillStyle=g;
   const w=84+L*30,n=Math.ceil(S.W/w)+2;c.beginPath();
   for(let i=-1;i<n;i++){const x=i*w+(L*29)%w,h=gh*(.5+.5*Math.abs(sin(S.t*(1.1+L*.3)+i*1.9+L)))*(.7-L*.12)+gh*.12,sw=sin(S.t*1.7+i+L*2)*w*.22;c.moveTo(x-w*.55,S.H);c.quadraticCurveTo(x-w*.12+sw*.5,S.H-h*.6,x+sw,S.H-h);c.quadraticCurveTo(x+w*.1+sw*.4,S.H-h*.5,x+w*.55,S.H)}
   c.fill()}
  c.globalCompositeOperation='source-over';mist(c,[[S.ac,.5,1.05,820,300,.1,0,.2],[S.ac2,.2,.0,420,300,.08,2,.08]])},
 trail:(S,x,y)=>{add({L:1,sh:'core',x,y,vx:R(-30,30),vy:-R(20,90),r:R(2,5),max:R(.5,1),c:PK([S.ac,S.ac2,'#ffe9a0']),add:1,drag:.97})},
 burst:(S,x,y)=>{ring(x,y,S.ac2,6,420,4,.8);ring(x,y,S.ac,3,260,2.5,.6);add({L:1,sh:'dot',x,y,r:130,max:.6,fi:0,a:.6,c:S.ac2,add:1});
  for(let i=0;i<34;i++){const a0=i*.42;add({L:1,sh:'core',x,y,sx:x,sa:a0,rr:R(4,12),vx:0,vy:-R(110,300),r:R(2,5),max:R(1,1.9),c:PK([S.ac,S.ac2,'#ffe9a0']),add:1,fi:0,step:(p,dt)=>{p.sa+=dt*(5+i*.03);p.rr+=dt*(28+i);p.x=p.sx+cos(p.sa)*p.rr}})}}};

/* ---------------------------------------------------------------- VALKARIA */
const RB={pts:[]};
G.valkaria={n:44,
 init:()=>{RB.pts=[]},
 amb:(S,init)=>{if(Math.random()<.55){const v=R(70,190);return{sh:'streak',x:R(0,S.W),y:init?ry():S.H+30,vx:R(-6,6),vy:-v,r:R(1.1,2.2),len:R(30,90),max:R(S.H/v*.7,S.H/v*1.2)+.5,a:.6,c:PK([S.ac,S.ac2,'#ffffff']),add:1,fi:.05,fo:.4}}
  return{sh:'star',x:init?rx():R(0,S.W),y:init?ry():S.H+20,vx:R(-6,6),vy:-R(20,56),r:R(2.5,6),rot:ang(),vr:R(-1,1),max:R(10,18),a:.7,c:PK([S.ac,S.ac2,'#ffffff']),add:1,tw:R(2,4)}},
 tick:(S,dt)=>{if(S.has){RB.pts.push({x:S.x,y:S.y});if(RB.pts.length>34)RB.pts.shift()}},
 bg:(c,S)=>{mist(c,[[S.ac,.5,1.1,760,360,.1,0,.28],[S.ac2,.15,.0,420,300,.08,2,.1],[S.ac2,.5,1.0,520,260,.12,1,.14]]);
  c.lineWidth=36;c.lineCap='round';
  for(let i=0;i<3;i++){c.strokeStyle=rg(i%2?S.ac2:S.ac,.055*S.k);c.beginPath();for(let x=-20;x<=S.W+20;x+=24){const y=S.H*(.35+i*.17)+sin(x*.0032+S.t*.35+i*1.9)*S.H*.09+sin(x*.0091-S.t*.5+i)*S.H*.025;x<0?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}},
 fg:(c,S)=>{const pt=RB.pts;if(pt.length<4||!S.has)return;c.lineCap='round';c.lineJoin='round';
  for(let r=0;r<2;r++){const k=r?S.ac2:S.ac;for(let i=1;i<pt.length;i++){const u=i/pt.length,a=pt[i-1],b=pt[i],o=sin(i*.38+S.t*5+r*P)*(5+u*7);c.strokeStyle=rg(k,u*.55*S.k);c.lineWidth=Math.max(.5,u*5.2);c.beginPath();c.moveTo(a.x,a.y+o*(i>1?1:0));c.lineTo(b.x,b.y+sin((i+1)*.38+S.t*5+r*P)*(5+(i+1)/pt.length*7));c.stroke()}}},
 trail:(S,x,y)=>{if(Math.random()<.3)add({L:1,sh:'star',x,y,vx:R(-20,20),vy:R(-30,0),r:R(2,4),rot:ang(),vr:R(-4,4),max:R(.6,1.1),c:PK([S.ac,S.ac2,'#ffffff']),add:1})},
 burst:(S,x,y)=>{ring(x,y,S.ac,4,240,2.5,.6);
  add({L:1,sh:'star',x,y,vx:R(-20,20),vy:-R(520,680),ay:260,r:7,rot:0,vr:5,max:.85,c:'#ffffff',add:1,fi:0,fo:.01,
   step:(p)=>{add({L:1,sh:'dot',x:p.x,y:p.y,r:R(4,8),max:.55,a:.7,c:PK([S.ac,S.ac2]),add:1,fi:0})},
   die:(p)=>{ring(p.x,p.y,S.ac2,4,300,2.5,.7);rad(26,a=>{const v=R(120,420);return{sh:'spark',x:p.x,y:p.y,vx:cos(a)*v,vy:sin(a)*v,r:R(2.5,6),max:R(.9,1.7),ay:90,c:PK([S.ac,S.ac2,'#ffffff']),add:1,drag:.94}})}})}};

/* ---------------------------------------------------------------- WYNNA */
const seis=['#2ec4b6','#ef476f','#4c8dff','#4ccf5f','#f2f2f2','#9a9ab0'];
const runas='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊ';
G.wynna={n:44,
 amb:(S,init)=>{const k=PK(seis);if(Math.random()<.3)return{sh:'txt',ch:runas[RI(0,runas.length-1)],x:init?rx():R(0,S.W),y:init?ry():S.H+20,vx:R(-6,6),vy:-R(14,34),r:R(7,12),rot:R(-.3,.3),vr:R(-.5,.5),max:R(12,20),a:.45,c:k,add:1,wob:R(8,22)};
  const cx0=init?rx():R(0,S.W),cy0=init?ry():R(0,S.H),rr_=R(18,50),w=R(.5,1.3)*(Math.random()<.5?-1:1),ph=R(0,TAU);
  return{sh:'dot',x:cx0,y:cy0,sx:cx0,sy:cy0,rr:rr_,w,r:R(2.5,5.5),max:R(10,18),a:.85,c:k,add:1,tw:R(1.5,3),step:(p,dt)=>{const t=S.t*p.w+ph;p.x=p.sx+cos(t)*p.rr;p.y=p.sy+sin(t)*p.rr*.7;p.sy-=6*dt;p.sx+=3*dt}}},
 bg:(c,S)=>{mist(c,seis.map((k,i)=>[k,.1+i*.16,.1+(i%3)*.4,300,260,.09+i*.01,i*1.1,.09]))},
 fg:(c,S)=>{if(!S.has)return;const r=S.hot?15:26,sp=S.hot?5:2.4;c.globalCompositeOperation=S.dark?'lighter':'source-over';
  for(let i=0;i<6;i++){const a=S.t*sp+i*TAU/6,x=S.rx+cos(a)*r,y=S.ry+sin(a)*r*.82;c.globalAlpha=.9*S.k;c.drawImage(glow(col(seis[i])),x-8,y-8,16,16);c.globalAlpha=S.k;c.fillStyle=rg(col(seis[i]),1);c.beginPath();c.arc(x,y,1.8,0,TAU);c.fill()}},
 trail:(S,x,y)=>{if(Math.random()<.5)add({L:1,sh:'dot',x,y,vx:R(-30,30),vy:R(-30,30),r:R(2,4.5),max:R(.6,1.2),c:PK(seis),add:1,drag:.95})},
 burst:(S,x,y)=>{
  add({L:1,sh:'custom',x,y,max:1.5,fi:0,fo:.55,draw:(c,p,a,u)=>{const r=18+Math.min(1,u*3.2)*96;c.globalAlpha=a;c.lineWidth=2;
    c.strokeStyle=rg(S.ac,1);c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();c.beginPath();c.arc(0,0,r*.78,0,TAU);c.stroke();
    c.save();c.rotate(u*2.4);c.fillStyle=rg(S.ac,1);c.font=((r*.12)|0)+'px serif';c.textAlign='center';c.textBaseline='middle';for(let i=0;i<12;i++){c.save();c.rotate(i/12*TAU);c.translate(0,-r*.89);c.fillText(runas[i],0,0);c.restore()}c.restore();
    c.save();c.rotate(-u*1.8);c.beginPath();for(let i=0;i<=6;i++){const q=-P/2+i*TAU/3;const[xx,yy]=[cos(q)*r*.7,sin(q)*r*.7];i?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.stroke();c.restore()}});
  rad(24,(a,i)=>{const v=R(120,380);return{sh:'spark',x,y,vx:cos(a)*v,vy:sin(a)*v,r:R(2.5,6),max:R(.8,1.5),c:seis[i%6],add:1,drag:.94}})}};

/* inicia o motor depois que todos os deuses estão registrados */
D.start();
})();
