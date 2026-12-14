/* =====================================================================
   PERSONALIDADE DE CADA DEUS — parte 1 (js/deuses-efeitos-a.js)
   Aharadak · Allihanna · Arsenal · Azgher · Hyninn · Kallyadranoch ·
   Khalmyr · Lena · Lin-Wu
   Cada deus define: n (partículas), amb (nasce no ambiente), bg (fundo),
   fg (por cima), trail (rastro do cursor), burst (clique), tick, init.
   ===================================================================== */
(function(){
'use strict';
const D=window.DZ,S=D.S,G=D.GOD,add=D.add,R=D.R,RI=D.RI,PK=D.PK,TAU=D.TAU,rg=D.rg,col=D.col,mix=D.mix,mist=D.mist,glow=D.glow;
const P=Math.PI,sin=Math.sin,cos=Math.cos;
const rx=()=>R(0,S.W),ry=()=>R(0,S.H),ang=()=>R(0,TAU);
/* anel que se expande (fica por cima) */
const ring=(x,y,c,r0,grow,lw,max,sq)=>add({L:1,sh:'ring',x,y,r:r0,grow,lw,max,c,fi:0,a:.9,add:1,sq});
/* n partículas em leque radial */
const rad=(n,f)=>D.burst(n,(i,n)=>f(i/n*TAU+R(-.12,.12),i,n));
const gold=['#ffc933','#ffe9a0','#ff8d3a','#ffffff'];
D.H={ring,rad,rx,ry,ang};

/* ---------------------------------------------------------------- AHARADAK */
G.aharadak={n:46,
 amb:(S,init)=>{const sh=Math.random()<.35?'shard':'dot';return{sh,x:init?rx():R(-20,S.W+20),y:init?ry():S.H+30,vx:R(-14,14),vy:-R(10,34),r:sh=='dot'?R(3,10):R(2,5),rot:ang(),vr:R(-1,1),max:R(9,18),a:sh=='dot'?R(.3,.7):.7,c:PK([S.ac,S.ac2,'#ff2a3a']),add:1,wob:R(8,26),pr:sh=='shard'?-40:70,pd:170}},
 bg:(c,S)=>{mist(c,[[S.ac,.92,.1,540,400,.12,0,.2],[S.ac2,.08,.92,480,360,.1,2,.12],['#7a0010',.5,.5,640,460,.07,4,.24]]);
  /* pulsos de carne: o "coração" da Tormenta bate no canto */
  const b=Math.pow(Math.max(0,sin(S.t*1.4)),6);c.globalCompositeOperation=S.dark?'lighter':'source-over';c.globalAlpha=(.1+b*.14)*S.k;c.drawImage(glow(S.ac),S.W*.95-420,-120,840,700)},
 trail:(S,x,y)=>{if(Math.random()<.55)add({L:1,sh:'shard',x,y,vx:R(-70,70),vy:R(-70,70),r:R(2,4.5),rot:ang(),vr:R(-6,6),max:R(.5,1),c:PK([S.ac,S.ac2]),add:1,drag:.96})},
 burst:(S,x,y)=>{ring(x,y,S.ac,6,460,3,.85);ring(x,y,S.ac2,2,280,2,.65);
  rad(16,(a)=>{const v=R(200,430);return{sh:'shard',x,y,vx:cos(a)*v,vy:sin(a)*v,rot:a+P/2,r:R(3,6.5),max:R(.7,1.3),c:PK([S.ac,S.ac2,'#ff2a3a']),add:1,drag:.94}})}};

/* ---------------------------------------------------------------- ALLIHANNA */
G.allihanna={n:46,
 amb:(S,init)=>{const leaf=Math.random()<.62;return{sh:leaf?'leaf':'dot',x:init?rx():R(-60,S.W),y:init?ry():-30,vx:R(10,40),vy:R(22,52),r:leaf?R(5,10):R(2,4),rot:ang(),vr:R(-2,2),max:R(14,26),a:leaf?.78:.7,c:leaf?PK(['#90d66b','#6fb34a','#d9ac6e','#b5d95a']):PK(['#f4e9a3','#ffffff']),wob:R(20,60),wf:R(1,2.2),wind:leaf?1.1:.6,pr:leaf?300:0,pd:150,add:!leaf,tw:leaf?0:3}},
 bg:(c,S)=>{mist(c,[[S.ac,.5,1.05,720,320,.08,0,.22],['#d9ac6e',.1,.1,430,300,.1,1,.09],[S.ac2,.9,.2,380,300,.09,3,.08]]);
  /* capim que balança com o vento e se afasta do cursor */
  c.strokeStyle=rg(S.ac,.34*S.k);c.lineWidth=1.7;c.lineCap='round';c.beginPath();
  for(let x=0;x<=S.W;x+=11){const h=20+((x*7919)%37)+((x*31)%11),near=S.y>S.H-220?Math.max(0,1-Math.abs(x-S.x)/130)*(x<S.x?-1:1)*30:0,s=sin(S.t*1.3+x*.05)*7+S.wind*.12+near;c.moveTo(x,S.H);c.quadraticCurveTo(x+s*.3,S.H-h*.6,x+s,S.H-h)}c.stroke()},
 trail:(S,x,y)=>{if(Math.random()<.4)add({L:1,sh:'leaf',x,y,vx:R(-30,30),vy:R(-40,10),ay:30,r:R(3,6),rot:ang(),vr:R(-5,5),max:R(.9,1.6),c:PK(['#90d66b','#b5d95a']),drag:.97})},
 burst:(S,x,y)=>{ring(x,y,S.ac,4,300,2.5,.9);
  rad(14,a=>{const v=R(110,210);return{sh:'petal',x,y,vx:cos(a)*v,vy:sin(a)*v,rot:a+P/2,r:R(5,9),vr:R(-3,3),max:R(1.1,1.9),c:PK(['#ff9fcb','#ffe29c','#ffffff','#90d66b']),drag:.95,ay:24}});
  D.burst(8,()=>({sh:'dot',x:x+R(-14,14),y:y+R(-14,14),vx:R(-20,20),vy:-R(20,70),r:R(3,6),max:R(.8,1.4),c:'#f4e9a3',add:1}))}};

/* ---------------------------------------------------------------- ARSENAL */
G.arsenal={n:34,
 amb:(S,init)=>{const x=init?rx():rx(),y=init?ry():S.H+20;
  if(Math.random()<.55)return{sh:'custom',x,y,vy:-R(14,26),vx:R(-4,4),max:R(9,15),a:.55,c:Math.random()<.5?S.ac:S.ac2,r:R(5,9),draw:(c,p,a)=>{c.globalAlpha=a;c.strokeStyle=rg(p.c,1);c.lineWidth=1.5;c.beginPath();c.moveTo(-p.r,p.r*.4);c.lineTo(0,-p.r*.5);c.lineTo(p.r,p.r*.4);c.moveTo(-p.r,p.r*1.1);c.lineTo(0,p.r*.2);c.lineTo(p.r,p.r*1.1);c.stroke()}};
  return{sh:'spark',x,y,vx:R(-10,10),vy:-R(40,110),r:R(2,4),max:R(2,4.5),c:Math.random()<.5?S.ac:S.ac2,add:1,tw:6,drag:.995}},
 bg:(c,S)=>{
  const y=((S.t*.16)%1.35-.2)*S.H,g=c.createLinearGradient(0,y-90,0,y+90);g.addColorStop(0,rg(S.ac,0));g.addColorStop(.5,rg(S.ac,.1*S.k));g.addColorStop(1,rg(S.ac,0));c.fillStyle=g;c.fillRect(0,y-90,S.W,180);
  /* quinas do HUD */
  c.strokeStyle=rg(S.ac,.55*S.k);c.lineWidth=2;const m=16,l=44;c.beginPath();
  for(const[a,b,dx,dy]of[[m,m,1,1],[S.W-m,m,-1,1],[m,S.H-m,1,-1],[S.W-m,S.H-m,-1,-1]]){c.moveTo(a,b+dy*l);c.lineTo(a,b);c.lineTo(a+dx*l,b)}c.stroke();
  c.fillStyle=rg(S.ac2,.7*S.k);c.font='10px "JetBrains Mono",monospace';c.fillText('ARSENAL // SISTEMA TÁTICO ONLINE',m+8,S.H-m-8)},
 fg:(c,S)=>{if(!S.has)return;const x=S.rx,y=S.ry,hot=S.hot,r=hot?14:24+sin(S.t*3)*1.5,k=hot?S.ac2:S.ac;
  c.save();c.translate(x,y);c.strokeStyle=rg(k,.9);c.fillStyle=rg(k,.9);c.lineWidth=1.4;
  if(hot){const q=r+5;c.beginPath();for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){c.moveTo(a*q,b*(q-8));c.lineTo(a*q,b*q);c.lineTo(a*(q-8),b*q)}c.stroke()}
  else{c.rotate(S.t*.8);c.beginPath();for(let i=0;i<4;i++)c.arc(0,0,r,i*P/2+.22,i*P/2+P/2-.22);c.stroke();c.rotate(-S.t*.8);c.beginPath();for(let i=0;i<4;i++){const a=i*P/2;c.moveTo(cos(a)*(r-7),sin(a)*(r-7));c.lineTo(cos(a)*(r+6),sin(a)*(r+6))}c.stroke()}
  c.beginPath();c.arc(0,0,1.8,0,TAU);c.fill();
  c.font='9px "JetBrains Mono",monospace';c.globalAlpha=.75;c.fillText((hot?'ALVO TRAVADO ':'X')+(x|0)+' Y'+(y|0),r+10,r+14);c.restore()},
 trail:(S,x,y)=>{if(Math.random()<.5)add({L:1,sh:'custom',x:x+R(-4,4),y:y+R(-4,4),max:.5,c:S.ac,r:R(2,4),draw:(c,p,a)=>{c.globalAlpha=a;c.strokeStyle=rg(p.c,1);c.lineWidth=1;c.strokeRect(-p.r,-p.r,p.r*2,p.r*2)}})},
 burst:(S,x,y)=>{ring(x,y,S.ac,4,380,2.5,.55);ring(x,y,S.ac2,2,200,2,.4);
  add({L:1,sh:'custom',x,y,max:.45,fi:0,c:S.ac2,draw:(c,p,a,u)=>{c.globalAlpha=a;c.strokeStyle=rg(p.c,1);c.lineWidth=2*(1-u)+.5;const l=26+u*110;c.beginPath();c.moveTo(-l,0);c.lineTo(l,0);c.moveTo(0,-l);c.lineTo(0,l);c.stroke()}});
  rad(12,a=>{const v=R(160,380);return{sh:'spark',x,y,vx:cos(a)*v,vy:sin(a)*v,r:R(2.5,5),max:R(.5,1),c:PK([S.ac,S.ac2,'#ffffff']),add:1,drag:.93}})}};

/* ---------------------------------------------------------------- AZGHER */
G.azgher={n:52,sa:.9,
 amb:(S,init)=>({sh:Math.random()<.3?'spark':'dot',x:init?rx():R(-30,S.W),y:init?ry():R(S.H*.3,S.H+30),vx:R(4,16),vy:-R(6,22),r:R(1.8,5),max:R(8,16),a:.7,c:PK(gold),add:1,tw:R(1,4),wob:R(6,18),pr:50,pd:130}),
 bg:(c,S)=>{
  const sx=S.W*.92,sy=S.H*.05,rr=Math.max(S.W,S.H)*1.5;
  c.save();c.translate(sx,sy);c.rotate(S.t*.025);c.fillStyle=rg(S.ac,1);
  for(let i=0;i<14;i++){const a=i/14*TAU,w=.055+.02*sin(S.t*.6+i*2);c.globalAlpha=(.045+.025*sin(S.t*.5+i*1.7))*S.k;c.beginPath();c.moveTo(0,0);c.lineTo(cos(a-w)*rr,sin(a-w)*rr);c.lineTo(cos(a+w)*rr,sin(a+w)*rr);c.closePath();c.fill()}c.restore();
  c.globalCompositeOperation=S.dark?'lighter':'source-over';c.globalAlpha=.6*S.k;c.drawImage(glow(S.ac),sx-420,sy-420,840,840);c.globalAlpha=.9*S.k;c.drawImage(glow(mix(S.ac,[255,255,255],.6)),sx-120,sy-120,240,240);
  /* reflexo de lente: sol → cursor */
  if(S.has){const dx=S.x-sx,dy=S.y-sy;const L=[[.22,26,S.ac2,.2],[.45,14,S.ac,.25],[.72,40,S.ac,.12],[1.15,20,S.ac2,.2],[1.5,34,S.ac,.14]];
   for(const[f,r,k,a]of L){c.globalAlpha=a*S.k;c.drawImage(glow(k),sx+dx*f-r,sy+dy*f-r,r*2,r*2)}
   c.globalAlpha=.3*S.k;c.strokeStyle=rg(S.ac,1);c.lineWidth=1.5;c.beginPath();c.arc(sx+dx*.6,sy+dy*.6,30,0,TAU);c.stroke()}},
 trail:(S,x,y)=>{if(Math.random()<.6)add({L:1,sh:'spark',x,y,vx:R(-30,30),vy:R(-50,-5),r:R(2,5),max:R(.6,1.1),c:PK(gold),add:1,drag:.96})},
 burst:(S,x,y)=>{ring(x,y,S.ac,8,520,4,.8);ring(x,y,'#ffffff',4,300,2,.5);
  rad(18,a=>{const v=R(300,560);return{sh:'streak',x,y,vx:cos(a)*v,vy:sin(a)*v,r:2.2,len:60,max:R(.5,.9),c:PK(gold),add:1,drag:.94}});
  D.burst(12,()=>({sh:'dot',x,y,vx:R(-120,120),vy:R(-120,120),r:R(4,9),max:R(.8,1.4),c:PK(gold),add:1,drag:.95}))}};

/* ---------------------------------------------------------------- HYNINN */
const suits=['♠','♥','♦','♣'];
G.hyninn={n:34,
 amb:(S,init)=>{
  if(Math.random()<.07&&D.count('eyes')<3)return{sh:'eyes',x:R(S.W*.05,S.W*.95),y:R(S.H*.1,S.H*.95),r:R(6,10),max:R(6,10),fi:.2,fo:.25,a:.9,c:S.ac,add:1};
  const red=Math.random()<.5;return{sh:'card',ch:PK(suits),x:init?rx():R(0,S.W),y:init?ry():S.H+30,vx:R(-12,12),vy:-R(14,36),r:R(8,13),rot:ang(),vr:R(-1.2,1.2),max:R(12,22),a:.55,c:red?S.ac:S.ac2,wob:R(10,30),pr:-30,pd:140}},
 bg:(c,S)=>{
  for(const k of[-1,1]){c.save();c.translate(S.W/2+k*S.W*.34,-30);c.rotate(-k*(.2+.12*sin(S.t*.5+k)));const g=c.createLinearGradient(0,0,0,S.H*1.15);g.addColorStop(0,rg(mix(S.ink,S.ac,.25),.15*S.k));g.addColorStop(1,rg(S.ac,0));c.fillStyle=g;c.beginPath();c.moveTo(-16,0);c.lineTo(16,0);c.lineTo(190,S.H*1.15);c.lineTo(-190,S.H*1.15);c.closePath();c.fill();c.restore()}
  mist(c,[[S.ac,.1,.9,420,300,.1,0,.14],[S.ac2,.9,.1,380,280,.08,2,.1]])},
 trail:(S,x,y)=>{if(Math.random()<.5)add({L:1,sh:'dot',x,y,vx:R(-15,15),vy:R(-30,-6),r:R(4,8),grow:16,max:R(.7,1.1),a:.32,c:S.mut,drag:.97})},
 burst:(S,x,y)=>{
  D.burst(12,()=>({sh:'dot',x:x+R(-8,8),y:y+R(-8,8),vx:R(-90,90),vy:R(-90,60),r:R(8,16),grow:30,max:R(.7,1.2),a:.4,c:PK([S.mut,S.ac2,S.ac]),drag:.94}));
  D.burst(6,(i,n)=>{const a=-P/2+(i/(n-1)-.5)*1.6;const v=R(260,420);return{sh:'card',ch:PK(suits),x,y,vx:cos(a)*v,vy:sin(a)*v,ay:640,r:R(9,13),rot:ang(),vr:R(-9,9),max:R(1.2,1.7),c:Math.random()<.5?S.ac:S.ac2,drag:.99}});
  ring(x,y,S.ac,4,240,2,.5)}};

/* ---------------------------------------------------------------- KALLYADRANOCH */
const cinco=['#e0453a','#3fae5a','#3b82e6','#f4f4f4','#8f8aa0'];
function bat(c,s){c.beginPath();c.moveTo(0,-.1*s);c.bezierCurveTo(.25*s,-.48*s,.72*s,-.6*s,1.06*s,-.4*s);c.quadraticCurveTo(.92*s,-.22*s,.88*s,.0);c.quadraticCurveTo(.72*s,-.04*s,.64*s,.14*s);c.quadraticCurveTo(.5*s,.02*s,.4*s,.22*s);c.quadraticCurveTo(.26*s,.08*s,.12*s,.26*s);c.lineTo(0,.3*s);c.lineTo(-.12*s,.26*s);c.quadraticCurveTo(-.26*s,.08*s,-.4*s,.22*s);c.quadraticCurveTo(-.5*s,.02*s,-.64*s,.14*s);c.quadraticCurveTo(-.72*s,-.04*s,-.88*s,0);c.quadraticCurveTo(-.92*s,-.22*s,-1.06*s,-.4*s);c.bezierCurveTo(-.72*s,-.6*s,-.25*s,-.48*s,0,-.1*s);c.closePath()}
G.kallyadranoch={n:42,sa:.8,
 amb:(S,init)=>{const sc=Math.random()<.5,k=PK(cinco);return{sh:sc?'scale':'dot',x:init?rx():R(0,S.W),y:init?ry():-24,vx:R(-8,8),vy:R(14,40),r:sc?R(4,8):R(2,5),rot:ang(),vr:R(-1.4,1.4),max:R(12,22),a:sc?.6:.8,c:k,add:!sc,wob:R(8,24),tw:sc?0:2.5}},
 bg:(c,S)=>{
  mist(c,cinco.map((k,i)=>[k,.12+i*.19,-.02,300,260,.1+i*.015,i*1.3,.13]));
  const ph=(S.t%34)/34;if(ph<.42){const u=ph/.42,x=-S.W*.25+u*S.W*1.5,y=S.H*(.25+.1*sin(u*5)),s=S.W*.3,fl_=1+sin(S.t*3.2)*.12;
   c.save();c.translate(x,y);c.scale(1,fl_);c.rotate(.05*sin(S.t));c.fillStyle=rg(S.dark?[0,0,0]:S.ink,S.dark?.34:.16);bat(c,s);c.fill();c.restore()}},
 trail:(S,x,y)=>{add({L:1,sh:'dot',x,y,vx:R(-40,40),vy:R(-90,-20),r:R(5,11),grow:-7,max:R(.5,.9),a:.85,c:PK(cinco),add:1,drag:.96})},
 burst:(S,x,y)=>{cinco.forEach((k,i)=>ring(x,y,k,4+i*3,300+i*70,3,.7+i*.07));
  D.burst(34,(i)=>{const a=ang(),v=R(120,460);return{sh:'dot',x,y,vx:cos(a)*v,vy:sin(a)*v-60,ay:140,r:R(5,13),max:R(.8,1.5),c:cinco[i%5],add:1,drag:.95}})}};

/* ---------------------------------------------------------------- KHALMYR */
G.khalmyr={n:40,
 amb:(S,init)=>({sh:Math.random()<.2?'diamond':'dot',x:init?rx():R(0,S.W),y:init?ry():R(S.H*.4,S.H+20),vx:R(-3,3),vy:-R(4,14),r:R(1.6,4),max:R(10,20),a:.7,c:Math.random()<.5?S.ac:S.ink,add:1,tw:R(1,3),wob:R(3,9)}),
 bg:(c,S)=>{
  for(let i=0;i<5;i++){const x0=S.W*(.08+i*.21)+sin(S.t*.2+i*1.7)*50,w0=40+18*sin(S.t*.3+i),w1=w0+230;c.fillStyle=(()=>{const g=c.createLinearGradient(0,0,0,S.H*.95);g.addColorStop(0,rg(mix(S.ink,S.ac,.4),(.1+.04*sin(S.t*.45+i*2))*S.k));g.addColorStop(1,rg(S.ac,0));return g})();
   c.beginPath();c.moveTo(x0-w0/2,0);c.lineTo(x0+w0/2,0);c.lineTo(x0+w1/2+60,S.H*.95);c.lineTo(x0-w1/2+60,S.H*.95);c.closePath();c.fill()}
  mist(c,[[S.ac,.5,-.05,700,260,.08,0,.2]])},
 trail:(S,x,y)=>{if(Math.random()<.5)add({L:1,sh:'diamond',x,y,vx:R(-20,20),vy:R(-30,10),r:R(2,4),rot:ang(),vr:R(-3,3),max:R(.5,.9),c:PK([S.ac,S.ink]),add:1})},
 burst:(S,x,y)=>{ring(x,y,S.ac,6,460,3,.8);ring(x,y,S.ink,2,260,2,.5);
  for(const[w,h]of[[1,0],[0,1]])add({L:1,sh:'custom',x,y,max:.75,fi:0,c:S.ac,draw:(c,p,a,u)=>{c.globalAlpha=a;c.lineWidth=(3*(1-u)+.6);const l=u*S.W*.6;const g=c.createLinearGradient(-w*l-(1-w)*0,-h*l,w*l,h*l);g.addColorStop(0,rg(p.c,0));g.addColorStop(.5,rg([255,255,255],1));g.addColorStop(1,rg(p.c,0));c.strokeStyle=g;c.beginPath();c.moveTo(-w*l,-h*l);c.lineTo(w*l,h*l);c.stroke()}});
  rad(8,a=>{const v=R(100,260);return{sh:'diamond',x,y,vx:cos(a)*v,vy:sin(a)*v,r:R(3,5),rot:a,max:R(.7,1.1),c:PK([S.ac,S.ink]),add:1,drag:.94}})}};

/* ---------------------------------------------------------------- LENA */
G.lena={n:40,
 amb:(S,init)=>{if(Math.random()<.1)return{sh:'plus',x:init?rx():R(0,S.W),y:init?ry():S.H+20,vy:-R(12,26),vx:R(-5,5),r:R(4,7),max:R(9,15),a:.5,c:S.ac2,wob:8,add:1};
  return{sh:'dot',x:init?rx():R(0,S.W),y:init?ry():R(S.H*.5,S.H+20),vx:R(-12,12),vy:R(-14,6),r:R(3,7),max:R(9,18),a:.85,c:Math.random()<.7?S.ac2:S.ac,add:1,tw:R(1.6,3.4),wob:R(10,28),wf:R(.8,1.8),pr:-60,pd:280}},
 bg:(c,S)=>{
  /* halo da lua (o símbolo sagrado) e névoa de cura */
  mist(c,[[S.ac,.5,1.02,760,300,.07,0,.22],[S.mut,.1,.1,380,320,.09,1,.15],[S.ac2,.88,.75,400,300,.08,3,.1]]);
  c.globalCompositeOperation=S.dark?'lighter':'source-over';c.globalAlpha=.2*S.k;c.drawImage(glow(S.mut),S.W*.1-300,S.H*.12-300,600,600)},
 trail:(S,x,y)=>{if(Math.random()<.5)add({L:1,sh:'spark',x,y,vx:R(-20,20),vy:R(-40,-8),r:R(2,4),max:R(.7,1.2),c:PK([S.ac,S.ac2,'#ffffff']),add:1})},
 burst:(S,x,y)=>{ring(x,y,S.ac,4,380,3,1);ring(x,y,S.ac2,2,220,2,.7);
  D.burst(6,()=>({sh:'plus',x:x+R(-30,30),y:y+R(-10,20),vx:R(-20,20),vy:-R(50,120),r:R(5,9),max:R(1,1.7),c:S.ac2,add:1,fi:.15}));
  rad(14,a=>{const v=R(60,200);return{sh:'dot',x,y,vx:cos(a)*v,vy:sin(a)*v-40,r:R(3,7),max:R(.9,1.6),c:PK([S.ac,S.ac2,'#ffffff']),add:1,drag:.95}})}};

/* ---------------------------------------------------------------- LIN-WU */
function ridge(c,base,amp,f,ph,color,alpha){c.beginPath();c.moveTo(0,S.H);for(let x=0;x<=S.W+20;x+=20){const y=base-amp*(.55*sin(x*f+ph)+.3*sin(x*f*2.3+ph*1.7)+.15*sin(x*f*5.1+ph*.6));c.lineTo(x,y)}c.lineTo(S.W,S.H);c.closePath();c.fillStyle=rg(color,alpha);c.fill()}
G.linwu={n:36,
 amb:(S,init)=>({sh:'petal',x:init?rx():R(-60,S.W),y:init?ry():-24,vx:R(8,30),vy:R(20,46),r:R(4,8),rot:ang(),vr:R(-2.2,2.2),max:R(14,26),a:.82,c:PK(['#ff9fb5','#ffc4d0','#ff7f9c','#ffd9e0']),wob:R(18,50),wf:R(1,2),wind:1,pr:200,pd:140}),
 bg:(c,S)=>{
  const m=Math.min(S.W,S.H),sx=S.W*.2,sy=S.H*.84-sin(S.t*.05)*10;
  c.globalCompositeOperation=S.dark?'lighter':'source-over';c.globalAlpha=.5*S.k;c.drawImage(glow(col('#d9382c')),sx-m*.7,sy-m*.7,m*1.4,m*1.4);
  c.globalAlpha=(S.dark?.85:.7);c.fillStyle=rg(col('#e5453a'),1);c.beginPath();c.arc(sx,sy,m*.14,0,TAU);c.fill();c.globalCompositeOperation='source-over';
  const px=(S.x/S.W-.5);
  ridge(c,S.H*.80+px*-6,S.H*.12,.0042,1,mix(S.bg,col('#c04030'),.35),.4);
  ridge(c,S.H*.86+px*-12,S.H*.10,.0058,3,mix(S.bg,S.ac2,.25),.55);
  ridge(c,S.H*.93+px*-20,S.H*.07,.0075,5,mix(S.bg,col('#0a6b50'),.4),.7);
  const g=c.createLinearGradient(0,S.H*.7,0,S.H);g.addColorStop(0,rg(S.ink,0));g.addColorStop(.6,rg(S.ink,.06*S.k));g.addColorStop(1,rg(S.ink,0));c.fillStyle=g;c.fillRect(0,S.H*.7,S.W,S.H*.3)},
 trail:(S,x,y)=>{if(Math.random()<.4)add({L:1,sh:'petal',x,y,vx:R(-40,40),vy:R(-30,20),ay:20,r:R(3,6),rot:ang(),vr:R(-5,5),max:R(.9,1.5),c:PK(['#ff9fb5','#ffc4d0']),drag:.97})},
 burst:(S,x,y)=>{const a0=R(-.9,-.3);
  add({L:1,sh:'custom',x,y,max:.55,fi:0,ang:a0,len:420,draw:(c,p,a,u)=>{c.rotate(p.ang);const L=p.len,h=Math.min(1,u*5)*L,t0=Math.max(0,(u-.12)*1.3)*L,g=c.createLinearGradient(t0-L/2,0,h-L/2,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,1)');c.globalAlpha=a;c.strokeStyle=g;c.lineWidth=4*(1-u)+1;c.lineCap='round';c.beginPath();c.moveTo(t0-L/2,0);c.lineTo(h-L/2,0);c.stroke();c.globalAlpha=a*.5;c.strokeStyle=rg(S.ac,1);c.lineWidth=9*(1-u);c.beginPath();c.moveTo(t0-L/2,0);c.lineTo(h-L/2,0);c.stroke()}});
  rad(12,a=>{const v=R(80,230);return{sh:'petal',x,y,vx:cos(a)*v,vy:sin(a)*v,r:R(4,8),rot:ang(),vr:R(-6,6),max:R(1,1.7),c:PK(['#ff9fb5','#ffc4d0','#ffffff']),drag:.95,ay:30}});
  ring(x,y,S.ac,4,200,2,.5)}};
})();
