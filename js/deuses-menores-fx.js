/* Efeitos vivos dos Deuses Menores (mesmo motor de js/deuses-fx.js).
   Glória, deusa da vitória: águia estilizada, raios de alvorada, penas e Asas Gloriosas. */
(function(){
'use strict';
const D=window.DZ,add=D.add,R=D.R,PK=D.PK,TAU=D.TAU,rg=D.rg,col=D.col,st=D.st,fl=D.fl,mist=D.mist;
const {ring,rad,rx,ry}=D.H,P=Math.PI,sin=Math.sin,cos=Math.cos;

/* uma asa: penas em leque a partir da origem, abrindo para a direita (espelhe para a esquerda) */
function asa(c,r,bate,n,cheia){
 for(let k=n-1;k>=0;k--){const u=k/(n-1),a=-.95+u*1.35+bate*(1-u*.6),l=r*(1-u*.55),
  x=cos(a)*l,y=sin(a)*l;
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(cos(a-.22)*l*.62,sin(a-.22)*l*.62,x,y);c.quadraticCurveTo(cos(a+.17)*l*.66,sin(a+.17)*l*.66,0,r*.06);st(c);fl(c,cheia)}}
const asas=(c,r,bate,n,cheia,dx)=>{for(const s of[1,-1]){c.save();c.scale(s,1);c.translate(dx,0);asa(c,r,bate,n,cheia);asa(c,r*.55,bate*.6+.12,Math.max(3,n-3),cheia*1.6);c.restore()}};

/* a marcha das valquírias: a cada 17 s, uma formação em V cruza o céu */
function marcha(c,S){
 const T=17,D_=8,t=(S.t+T-2)%T;if(t>D_)return;
 const u=t/D_,dir=Math.floor((S.t+T-2)/T)%2?-1:1,x=dir>0?-260+u*(S.W+520):S.W+260-u*(S.W+520),y=S.H*.3-sin(u*P)*S.H*.14,forca=Math.min(1,sin(u*P)*2.2);
 for(let i=0;i<7;i++){const f=Math.ceil(i/2),lado=i%2?1:-1,px=x-dir*f*58,py=y+lado*f*34+sin(S.t*2+i)*4,r=(i?24:36);
  const g=c.createLinearGradient(px,py,px-dir*170,py);g.addColorStop(0,rg(S.ac,.4*forca*S.k));g.addColorStop(1,rg(S.ac,0));
  c.strokeStyle=g;c.lineWidth=i?2:3.5;c.beginPath();c.moveTo(px,py);c.lineTo(px-dir*170,py+sin(S.t*3+i)*6);c.stroke();
  c.save();c.translate(px,py);c.strokeStyle=c.fillStyle=rg(i?S.ac2:S.ac,1);c.globalAlpha=.7*forca*S.k;c.lineWidth=1;
  asas(c,r,sin(S.t*6-f*.7)*.38,6,.22,2);c.beginPath();c.moveTo(dir*r*.55,0);c.lineTo(-dir*r*.25,-r*.14);c.lineTo(-dir*r*.45,r*.1);c.closePath();fl(c,1);
  /* lança em riste */
  c.beginPath();c.moveTo(-dir*r*.5,r*.18);c.lineTo(dir*r*1.25,-r*.06);c.stroke();c.restore()}}

/* armas preferidas (arco longo, espada longa e lança), cruzadas atrás da águia */
function armas(c,r){
 c.save();c.globalAlpha*=.5;
 c.save();c.rotate(.72);c.beginPath();c.moveTo(0,r*1.3);c.lineTo(0,-r*1.12);c.moveTo(0,-r*1.38);c.lineTo(r*.07,-r*1.16);c.lineTo(0,-r*1.08);c.lineTo(-r*.07,-r*1.16);c.closePath();st(c);c.restore();
 c.save();c.rotate(-.72);c.beginPath();c.moveTo(0,-r*1.38);c.lineTo(r*.05,-r*1.24);c.lineTo(r*.05,r*.92);c.lineTo(-r*.05,r*.92);c.lineTo(-r*.05,-r*1.24);c.closePath();
  c.moveTo(-r*.17,r*.92);c.lineTo(r*.17,r*.92);c.moveTo(0,r*.92);c.lineTo(0,r*1.18);st(c);c.beginPath();c.arc(0,r*1.23,r*.045,0,TAU);st(c);c.restore();
 c.beginPath();c.moveTo(-r*.95,-r*.62);c.quadraticCurveTo(0,-r*1.75,r*.95,-r*.62);st(c);c.beginPath();c.moveTo(-r*.95,-r*.62);c.lineTo(r*.95,-r*.62);c.stroke();
 c.restore()}

/* águia em voo (silhueta vista de frente), usada de tempos em tempos no céu */
function voo(c,p){
 const b=sin(D.S.t*4+p.ph)*.35-.12,r=p.r;c.globalAlpha=.6*D.S.k;c.strokeStyle=c.fillStyle=rg(col(D.S.ac),1);c.lineWidth=1.2;
 if(p.vx<0)c.scale(-1,1);asas(c,r,b,7,.35,r*.05);
 c.beginPath();c.ellipse(0,r*.05,r*.09,r*.24,0,0,TAU);fl(c,.8);c.beginPath();c.arc(0,-r*.2,r*.08,0,TAU);fl(c,.8)}
function solta(S){const d=Math.random()<.5?1:-1,y=R(S.H*.12,S.H*.45),v=S.W/7;
 add({sh:'custom',x:d>0?-80:S.W+80,y,vx:v*d,vy:-14,r:R(46,70),max:(S.W+160)/v,fi:.08,fo:.1,ph:R(0,TAU),draw:voo,
  step:(p,dt)=>{p.y+=sin(S.t*1.2+p.ph)*14*dt;if(Math.random()<dt*9)add({sh:'spark',x:p.x-d*p.r*.3,y:p.y+R(-8,8),vx:-d*R(10,40),vy:R(8,30),r:R(2,4),max:R(1,2),c:S.ac,add:1})}})}
let proxima=1.5;

/* Símbolo sagrado: águia estilizada, cabeça de perfil, sob uma coroa de louros */
D.SYM.gloria=(c,r,S,t)=>{
 armas(c,r);/* armas preferidas cruzadas: lança e espada longa */
 for(const s of[-1,1]){c.save();c.rotate(s*.62);c.beginPath();c.moveTo(0,r*1.28);c.lineTo(0,-r*1.18);
  if(s<0){c.moveTo(0,-r*1.42);c.quadraticCurveTo(r*.11,-r*1.24,0,-r*1.14);c.quadraticCurveTo(-r*.11,-r*1.24,0,-r*1.42)}
  else{c.moveTo(-r*.05,-r*1.18);c.lineTo(-r*.04,-r*1.34);c.lineTo(0,-r*1.44);c.lineTo(r*.04,-r*1.34);c.lineTo(r*.05,-r*1.18);c.moveTo(-r*.13,r*1.04);c.lineTo(r*.13,r*1.04)}
  c.globalAlpha*=.55;st(c);c.restore()}
 /* halo de alvorada, girando devagar */
 c.save();c.translate(0,-r*.4);c.rotate(t*.05);c.globalAlpha*=.5;c.beginPath();
 for(let i=0;i<24;i++){const a=i/24*TAU,l=i%2?.36:.46;c.moveTo(cos(a)*r*.25,sin(a)*r*.25);c.lineTo(cos(a)*r*l,sin(a)*r*l)}c.stroke();c.restore();
 c.save();c.translate(0,-r*.08);asas(c,r*.98,sin(t*.9)*.07,9,.1,r*.11);
 c.beginPath();c.moveTo(-r*.13,-r*.08);c.quadraticCurveTo(-r*.17,r*.22,0,r*.42);c.quadraticCurveTo(r*.17,r*.22,r*.13,-r*.08);c.quadraticCurveTo(r*.09,-r*.22,r*.08,-r*.34);
 /* cabeça e bico curvo */
 c.quadraticCurveTo(r*.12,-r*.36,r*.22,-r*.34);c.quadraticCurveTo(r*.21,-r*.45,r*.09,-r*.46);c.quadraticCurveTo(-r*.04,-r*.52,-r*.09,-r*.34);c.quadraticCurveTo(-r*.1,-r*.2,-r*.13,-r*.08);st(c);fl(c,.22);
 c.beginPath();c.arc(r*.04,-r*.4,r*.018,0,TAU);fl(c,1);
 for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*r*.035,r*.34);c.quadraticCurveTo(i*r*.14,r*.56,i*r*.12,r*(.7-Math.abs(i)*.04));c.quadraticCurveTo(i*r*.05,r*.54,0,r*.38);st(c);fl(c,.1)}
 c.restore();
 for(const s of[-1,1]){c.beginPath();c.arc(0,0,r*1.08,P/2-s*.18,P/2-s*2.05,s>0);st(c);
  for(let i=0;i<9;i++){const a=P/2-s*(.3+i*.2),x=cos(a)*r*1.08,y=sin(a)*r*1.08;
   for(const o of[-1,1]){c.save();c.translate(x,y);c.rotate(a-s*P/2+o*s*.55);c.beginPath();c.ellipse(s*r*.055,0,r*.065,r*.022,0,0,TAU);st(c);fl(c,.2);c.restore()}}}};

const pena=(x,y,o)=>({sh:'feather',x,y,r:R(5,10),rot:R(-.8,.8),vr:R(-.6,.6),c:PK(['#ffffff','#ffffff',D.S.ac,D.S.ac2]),a:.75,...o});
D.GOD.gloria={n:42,sa:.72,
 init:()=>{proxima=1.5},
 tick:(S,dt)=>{if((proxima-=dt)<=0){solta(S);proxima=R(11,18)}},
 amb:(S,init)=>Math.random()<.4?pena(init?rx():R(0,S.W),init?ry():-30,{vx:R(-10,10),vy:R(16,38),max:R(14,22),wob:R(20,48),wind:.3,a:.55})
  :{sh:'spark',x:init?rx():R(0,S.W),y:init?ry():S.H+20,vx:R(-6,6),vy:-R(20,60),r:R(2,5),max:R(7,13),a:.85,c:PK([S.ac,S.ac,'#ffffff']),add:1,tw:R(2,5)},
 /* raios de alvorada descendo do alto */
 bg:(c,S)=>{c.globalCompositeOperation=S.dark?'lighter':'source-over';
  const ox=S.W*.5,oy=-S.H*.18,L=Math.hypot(S.W,S.H)*1.2;
  for(let i=0;i<11;i++){const a=P/2+(i-5)*.19+sin(S.t*.16+i*2)*.035,w=.028+.02*sin(S.t*.4+i);
   const g=c.createRadialGradient(ox,oy,0,ox,oy,L);g.addColorStop(0,rg(i%3?S.ac:S.ac2,.17*S.k));g.addColorStop(1,rg(S.ac,0));c.fillStyle=g;
   c.beginPath();c.moveTo(ox,oy);c.lineTo(ox+cos(a-w)*L,oy+sin(a-w)*L);c.lineTo(ox+cos(a+w)*L,oy+sin(a+w)*L);c.fill()}
  marcha(c,S);
  c.globalCompositeOperation='source-over';mist(c,[[S.ac,.5,0,700,300,.1,0,.2],[S.ac2,.05,1,480,340,.08,2,.16],[S.ac2,.95,.85,460,320,.07,4,.14]])},
 /* o cursor ganha asas etéreas, que batem mais rápido sobre o que é clicável */
 fg:(c,S)=>{if(!S.has)return;c.translate(S.x,S.y-4);c.globalCompositeOperation=S.dark?'lighter':'source-over';
  c.strokeStyle=c.fillStyle=rg(S.ac,1);c.lineWidth=1;c.globalAlpha=.6*S.k;
  asas(c,S.hot?52:40,sin(S.t*(S.hot?11:3.5))*(S.hot?.45:.2),7,.2,9);
  c.globalAlpha=.85*S.k;c.lineWidth=1.6;c.beginPath();c.ellipse(0,-(S.hot?26:20)+sin(S.t*2.4)*2,11,3.6,0,0,TAU);c.stroke()},
 trail:(S,x,y)=>{if(Math.random()<.22)add({L:1,...pena(x,y,{r:R(3,6),vx:R(-25,25),vy:R(10,50),max:R(.8,1.5),drag:.97})})},
 /* clique = Asas Gloriosas: as asas se abrem e soltam penas */
 burst:(S,x,y)=>{
  add({L:1,sh:'custom',x,y,max:.9,fi:0,fo:.55,draw:(c,p,a,u)=>{const q=Math.min(1,u*5),fim=-(1-q)*420,g=c.createLinearGradient(0,fim-380,0,fim);
   g.addColorStop(0,rg(col(D.S.ac),0));g.addColorStop(1,'rgba(255,248,220,1)');c.globalAlpha=a;c.fillStyle=g;
   c.beginPath();c.moveTo(-5,fim-380);c.lineTo(5,fim-380);c.lineTo(3,fim-22);c.lineTo(9,fim-24);c.lineTo(0,fim);c.lineTo(-9,fim-24);c.lineTo(-3,fim-22);c.fill();
   /* coroa de louros que floresce no impacto */
   if(q<1)return;const R_=26+44*Math.min(1,(u-.2)*3);c.fillStyle=rg(col(D.S.ac),1);
   for(const s of[-1,1])for(let i=0;i<8;i++){const an=P/2-s*(.35+i*.3);c.save();c.translate(cos(an)*R_,sin(an)*R_);c.rotate(an-s*P/2+s*.5);c.beginPath();c.ellipse(0,0,9,3.2,0,0,TAU);c.fill();c.restore()}}});
  ring(x,y,S.ac,5,380,3,.8);ring(x,y,S.ac2,2,240,2,.6);
  add({L:1,sh:'custom',x,y,max:1.1,fi:0,fo:.5,draw:(c,p,a,u)=>{const e=1-Math.pow(1-Math.min(1,u*2.2),3);
   c.globalAlpha=a*.85;c.lineWidth=1.6;c.strokeStyle=c.fillStyle=rg(col(D.S.ac),1);asas(c,30+110*e,.55-.75*e,10,.14,6)}});
  /* pilar de luz e coroa de louros da vitória */
  add({L:1,sh:'custom',x,y,max:1.5,fi:.05,fo:.55,draw:(c,p,a,u)=>{const k=Math.min(1,u*3),g=c.createLinearGradient(0,-260,0,30);
   g.addColorStop(0,rg(col(D.S.ac),0));g.addColorStop(1,rg(col(D.S.ac),.55));c.globalAlpha=a*(1-u);c.fillStyle=g;c.fillRect(-18*(1-u)-3,-260,36*(1-u)+6,290);
   c.globalAlpha=a;c.fillStyle=rg(col(D.S.ac),1);
   for(const s of[-1,1])for(let i=0;i<Math.floor(k*9);i++){const an=P/2-s*(.25+i*.27),h=70+u*14;
    c.save();c.translate(cos(an)*h,sin(an)*h);c.rotate(an-s*P/2+s*.45);c.beginPath();c.ellipse(0,0,10,3.6,0,0,TAU);c.fill();c.restore()}}});
  rad(18,an=>{const v=R(90,330);return pena(x,y,{vx:cos(an)*v,vy:sin(an)*v-50,ay:110,vr:R(-4,4),r:R(5,9),max:R(1.2,2),drag:.95,fi:0})})}};
D.sync();
})();
