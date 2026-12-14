/* =====================================================================
   SÍMBOLOS SAGRADOS (js/deuses-simbolos.js)
   Cada função desenha o símbolo sagrado do deus (conforme o livro
   "Deuses de Arton") em traço de luz, centrado em (0,0) com raio r.
   Assinatura: (ctx, r, S, t). O motor já aplica cor, brilho e posição.
   ===================================================================== */
(function(){
'use strict';
const D=window.DZ,SYM=D.SYM,st=D.st,fl=D.fl,TAU=D.TAU,P=Math.PI,clamp=D.clamp,rg=D.rg,col=D.col;
const sin=Math.sin,cos=Math.cos;
const arc=(c,x,y,r,a0,a1,ccw)=>{c.beginPath();c.arc(x,y,r,a0||0,a1==null?TAU:a1,ccw)};
const look=(S,r,k)=>{const dx=S.x-S.sx,dy=S.y-S.sy,d=Math.hypot(dx,dy)||1,m=Math.min(1,d/(S.W*.45));return[dx/d*r*k*m,dy/d*r*k*m]};
const ringDash=(c,r,t,n,len,sp)=>{c.beginPath();for(let i=0;i<n;i++){const a=i/n*TAU+t*sp;c.arc(0,0,r,a,a+len)}c.stroke()};
const fish=(c,r,n,rs,t)=>{c.beginPath();for(let i=0;i<n;i++){const a=i/n*TAU+t,x=cos(a)*r,y=sin(a)*r;c.moveTo(x+cos(a+P/2)*rs,y+sin(a+P/2)*rs);c.arc(x,y,rs,a+P/2,a+P*1.5,true)}c.stroke()};

/* --- Aharadak: olho macabro de pupila vertical cercado de espinhos --- */
SYM.aharadak=(c,r,S,t)=>{
 const n=22;c.beginPath();
 for(let i=0;i<n;i++){const a=i/n*TAU+t*.06,l=r*(.98+.1*sin(t*1.7+i*2.3)),w=.05;
  c.moveTo(cos(a-w)*r*.7,sin(a-w)*r*.7);c.lineTo(cos(a)*l,sin(a)*l);c.lineTo(cos(a+w)*r*.7,sin(a+w)*r*.7)}
 st(c);arc(c,0,0,r*.7);st(c);arc(c,0,0,r*.64);c.save();c.globalAlpha*=.45;c.stroke();c.restore();
 const bl=(t%7)<.16?.12:1+sin(t*1.1)*.04,[ox,oy]=look(S,r,.17);
 c.beginPath();c.moveTo(-r*.62,0);c.quadraticCurveTo(0,-r*.62*bl,r*.62,0);c.quadraticCurveTo(0,r*.62*bl,-r*.62,0);st(c);fl(c,.1);
 arc(c,ox,oy,r*.27*Math.min(1,bl*1.2));st(c);fl(c,.3);
 c.beginPath();c.ellipse(ox,oy,r*.045,r*.23*Math.min(1,bl*1.2),0,0,TAU);fl(c,1);st(c);
 c.beginPath();for(let i=0;i<7;i++){const a=-P/2+(i-3)*.17;c.moveTo(cos(a)*r*.62,sin(a)*r*.62);c.lineTo(cos(a)*r*(.62+.1+.04*sin(t*3+i)),sin(a)*r*(.62+.1+.04*sin(t*3+i)))}c.stroke()};

/* --- Allihanna: uma pequena árvore --- */
SYM.allihanna=(c,r,S,t)=>{
 c.beginPath();c.moveTo(-r*.07,r*.7);c.bezierCurveTo(-r*.05,r*.35,-r*.1,0,-r*.04,-r*.28);c.moveTo(r*.07,r*.7);c.bezierCurveTo(r*.05,r*.35,r*.1,0,r*.04,-r*.28);
 c.moveTo(-r*.07,r*.7);c.quadraticCurveTo(-r*.24,r*.74,-r*.42,r*.9);c.moveTo(r*.07,r*.7);c.quadraticCurveTo(r*.24,r*.74,r*.42,r*.9);c.moveTo(0,r*.7);c.quadraticCurveTo(-r*.04,r*.82,0,r*.95);
 c.moveTo(-r*.04,-r*.02);c.quadraticCurveTo(-r*.25,-r*.14,-r*.4,-r*.36);c.moveTo(r*.04,-r*.1);c.quadraticCurveTo(r*.25,-r*.2,r*.38,-r*.42);st(c);
 const sw=sin(t*.8)*.015;
 for(const[x,y,q]of[[0,-.55,.34],[-.34,-.36,.25],[.34,-.4,.25],[-.2,-.8,.22],[.22,-.78,.22],[0,-.28,.2]]){arc(c,x*r+sin(t*.9+x*5)*r*sw*2,y*r,q*r);st(c);fl(c,.1)}
 c.beginPath();for(let i=0;i<6;i++){const a=i/6*TAU+t*.12,x=cos(a)*r*.62,y=-r*.52+sin(a)*r*.5;c.moveTo(x,y);c.quadraticCurveTo(x+r*.05,y-r*.08,x+r*.1,y)}c.stroke();
 arc(c,0,0,r*.99);c.save();c.setLineDash([r*.03,r*.06]);c.lineDashOffset=-t*8;c.stroke();c.restore()};

/* --- Arsenal: duas armas cruzadas, o Martelo dos Trovões e a Holy Avenger --- */
SYM.arsenal=(c,r,S,t)=>{
 c.save();c.rotate(-.72);
 c.beginPath();c.moveTo(0,-r*.98);c.lineTo(r*.075,-r*.74);c.lineTo(r*.075,r*.28);c.lineTo(-r*.075,r*.28);c.lineTo(-r*.075,-r*.74);c.closePath();st(c);fl(c,.14);
 c.beginPath();c.moveTo(0,-r*.7);c.lineTo(0,r*.22);c.save();c.globalAlpha*=.5;c.stroke();c.restore();
 c.beginPath();c.moveTo(-r*.27,r*.28);c.lineTo(r*.27,r*.28);c.lineTo(r*.27,r*.36);c.lineTo(-r*.27,r*.36);c.closePath();st(c);
 c.beginPath();c.moveTo(0,r*.36);c.lineTo(0,r*.78);st(c);arc(c,0,r*.85,r*.07);st(c);c.restore();
 c.save();c.rotate(.72);
 c.beginPath();c.rect(-r*.045,-r*.45,r*.09,r*1.35);st(c);
 D.rr(c,-r*.34,-r*.92,r*.68,r*.46,r*.06);st(c);fl(c,.14);
 c.beginPath();c.moveTo(-r*.34,-r*.69);c.lineTo(-r*.5,-r*.69);c.moveTo(r*.34,-r*.69);c.lineTo(r*.5,-r*.69);c.stroke();
 c.beginPath();c.moveTo(r*.06,-r*.86);c.lineTo(-r*.07,-r*.7);c.lineTo(r*.05,-r*.7);c.lineTo(-r*.06,-r*.52);c.stroke();
 arc(c,0,r*.94,r*.05);st(c);c.restore();
 arc(c,0,0,r*.99);c.save();c.setLineDash([r*.18,r*.05]);c.lineDashOffset=t*14;c.stroke();c.restore()};

/* --- Azgher: um sol dourado --- */
SYM.azgher=(c,r,S,t)=>{
 arc(c,0,0,r*.32);st(c);fl(c,.3);arc(c,0,0,r*.41);c.save();c.globalAlpha*=.6;c.stroke();c.restore();
 const N=16;
 for(let i=0;i<N;i++){const a=i/N*TAU+t*.05;
  if(i%2==0){const l=r*(.96+.04*sin(t*2+i)),w=.075;c.beginPath();c.moveTo(cos(a-w)*r*.5,sin(a-w)*r*.5);c.lineTo(cos(a)*l,sin(a)*l);c.lineTo(cos(a+w)*r*.5,sin(a+w)*r*.5);st(c);fl(c,.12)}
  else{c.beginPath();for(let j=0;j<=10;j++){const q=j/10,rad=r*(.52+.38*q),off=sin(j*1.3+t*3+i)*r*.028*q,x=cos(a)*rad-sin(a)*off,y=sin(a)*rad+cos(a)*off;j?c.lineTo(x,y):c.moveTo(x,y)}st(c)}}
 arc(c,0,0,r*1.02);c.save();c.globalAlpha*=.4;c.setLineDash([2,r*.07]);c.stroke();c.restore()};

/* --- Hyninn: uma adaga atravessando uma máscara --- */
SYM.hyninn=(c,r,S,t)=>{
 c.save();c.rotate(sin(t*.5)*.04);
 c.beginPath();c.moveTo(-r*.52,-r*.5);c.bezierCurveTo(-r*.2,-r*.72,r*.2,-r*.72,r*.52,-r*.5);c.bezierCurveTo(r*.66,-r*.05,r*.42,r*.46,0,r*.64);c.bezierCurveTo(-r*.42,r*.46,-r*.66,-r*.05,-r*.52,-r*.5);st(c);fl(c,.1);
 for(const s of[-1,1]){c.beginPath();c.moveTo(s*r*.4,-r*.2);c.quadraticCurveTo(s*r*.22,-r*.38,s*r*.07,-r*.1);c.quadraticCurveTo(s*r*.24,-r*.04,s*r*.4,-r*.2);st(c);fl(c,.8)}
 c.beginPath();c.moveTo(-r*.3,r*.2);c.quadraticCurveTo(0,r*.5,r*.3,r*.2);st(c);
 c.beginPath();c.moveTo(0,-r*.62);c.lineTo(r*.07,-r*.5);c.lineTo(0,-r*.38);c.lineTo(-r*.07,-r*.5);c.closePath();st(c);
 c.restore();
 c.save();c.rotate(.62);const sl=sin(t*.9)*r*.02;c.translate(0,sl);
 c.beginPath();c.moveTo(0,-r*1.0);c.lineTo(r*.06,-r*.8);c.lineTo(r*.06,r*.26);c.lineTo(-r*.06,r*.26);c.lineTo(-r*.06,-r*.8);c.closePath();st(c);fl(c,.18);
 c.beginPath();c.moveTo(-r*.24,r*.26);c.lineTo(r*.24,r*.26);c.lineTo(r*.24,r*.33);c.lineTo(-r*.24,r*.33);c.closePath();st(c);
 c.beginPath();c.moveTo(0,r*.33);c.lineTo(0,r*.7);st(c);arc(c,0,r*.76,r*.06);st(c);c.restore();
 c.beginPath();for(let i=0;i<4;i++){const a=i*P/2+P/4+t*.1,x=cos(a)*r*.98,y=sin(a)*r*.98;c.moveTo(x,y-r*.06);c.lineTo(x+r*.045,y);c.lineTo(x,y+r*.06);c.lineTo(x-r*.045,y);c.closePath()}c.stroke()};

/* --- Kallyadranoch: escamas de cinco cores (dragão) --- */
SYM.kallyadranoch=(c,r,S,t)=>{
 const cores=['#e0453a','#3fae5a','#3b82e6','#f4f4f4','#8f8aa0'];
 c.save();c.rotate(t*.04);
 for(let i=0;i<5;i++){c.save();c.rotate(i*TAU/5);c.strokeStyle=cores[i];c.fillStyle=cores[i];
  c.beginPath();c.moveTo(0,-r*.2);c.bezierCurveTo(r*.42,-r*.35,r*.34,-r*.78,0,-r*.98);c.bezierCurveTo(-r*.34,-r*.78,-r*.42,-r*.35,0,-r*.2);st(c);fl(c,.14);
  c.beginPath();c.moveTo(0,-r*.3);c.lineTo(0,-r*.84);c.save();c.globalAlpha*=.5;c.stroke();c.restore();
  c.beginPath();c.arc(0,-r*.55,r*.12,P*1.1,P*1.9);c.stroke();c.restore()}
 c.restore();
 c.strokeStyle=rg(S.ac,1);fish(c,r*1.04,36,r*.045,-t*.05);
 c.beginPath();c.moveTo(-r*.2,0);c.quadraticCurveTo(0,-r*.17,r*.2,0);c.quadraticCurveTo(0,r*.17,-r*.2,0);st(c);c.beginPath();c.ellipse(0,0,r*.028,r*.12,0,0,TAU);c.fillStyle=rg(S.ac,1);c.fill()};

/* --- Khalmyr: espada sobreposta a uma balança (a balança pesa o seu cursor) --- */
SYM.khalmyr=(c,r,S,t)=>{
 const tilt=clamp((S.x-S.sx)/(S.W*.5),-1,1)*.3+sin(t*.9)*.025;
 c.beginPath();c.moveTo(0,-r*1.0);c.lineTo(r*.055,-r*.82);c.lineTo(r*.055,r*.66);c.lineTo(-r*.055,r*.66);c.lineTo(-r*.055,-r*.82);c.closePath();st(c);fl(c,.14);
 c.beginPath();c.moveTo(-r*.24,r*.66);c.lineTo(r*.24,r*.66);c.moveTo(0,r*.66);c.lineTo(0,r*.9);c.stroke();arc(c,0,r*.95,r*.055);st(c);
 c.beginPath();c.moveTo(-r*.3,r*.7);c.lineTo(r*.3,r*.7);c.stroke();
 c.save();c.translate(0,-r*.42);c.rotate(tilt);
 c.beginPath();c.moveTo(-r*.8,0);c.lineTo(r*.8,0);st(c);arc(c,0,0,r*.07);st(c);fl(c,.6);
 for(const s of[-1,1]){const x=s*r*.8;arc(c,x,0,r*.035);st(c);
  c.save();c.translate(x,0);c.rotate(-tilt);
  c.beginPath();c.moveTo(0,0);c.lineTo(-r*.3,r*.55);c.moveTo(0,0);c.lineTo(r*.3,r*.55);c.stroke();
  c.beginPath();c.moveTo(-r*.36,r*.55);c.quadraticCurveTo(0,r*.8,r*.36,r*.55);c.closePath();st(c);fl(c,.2);c.restore()}
 c.restore();
 arc(c,0,0,r*1.02);c.save();c.globalAlpha*=.35;c.stroke();c.restore()};

/* --- Lena: lua crescente prateada --- */
SYM.lena=(c,r,S,t)=>{
 const R=r*.82,cxI=r*.34,RI=r*.68;
 c.save();c.beginPath();c.rect(-r*2,-r*2,r*4,r*4);c.arc(cxI,0,RI,0,TAU,true);c.clip('evenodd');arc(c,0,0,R);st(c);fl(c,.3);c.restore();
 c.save();c.beginPath();c.arc(0,0,R,0,TAU);c.clip();arc(c,cxI,0,RI);st(c);c.restore();
 const k=[[.62,-.62,.1],[-.15,-.9,.06],[.92,.18,.07],[.5,.78,.08]];
 for(const[x,y,q]of k){const s=q*r*(1+.35*sin(t*2+x*9));c.beginPath();c.moveTo(x*r,y*r-s*1.6);c.lineTo(x*r+s*.35,y*r);c.lineTo(x*r,y*r+s*1.6);c.lineTo(x*r-s*.35,y*r);c.closePath();c.moveTo(x*r-s*1.6,y*r);c.lineTo(x*r,y*r+s*.35);c.lineTo(x*r+s*1.6,y*r);c.lineTo(x*r,y*r-s*.35);c.closePath();fl(c,.9)}
 arc(c,r*.12,0,r*1.04);c.save();c.globalAlpha*=.4;c.setLineDash([r*.012,r*.055]);c.lineDashOffset=-t*6;c.stroke();c.restore()};

/* --- Lin-Wu: um dragão celestial enroscado --- */
SYM['linwu']=(c,r,S,t)=>{
 const N=140,th=s=>s*TAU*1.55-P*.35,rad=s=>r*(.88-.56*s),pt=s=>{const a=th(s),q=rad(s),w=sin(s*17-t*2.2)*r*.018;return[cos(a)*q+cos(a+P/2)*w,sin(a)*q+sin(a+P/2)*w,a]};
 const wd=s=>r*(.075*(1-s*.8)+.012);
 c.beginPath();const L=[],Rr=[];
 for(let i=0;i<=N;i++){const s=i/N,[x,y,a]=pt(s),nx=cos(a+P/2),ny=sin(a+P/2),w=wd(s);L.push([x+nx*w,y+ny*w]);Rr.push([x-nx*w,y-ny*w])}
 L.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));for(let i=N;i>=0;i--)c.lineTo(Rr[i][0],Rr[i][1]);c.closePath();st(c);fl(c,.12);
 c.beginPath();for(let i=4;i<N;i+=5){const s=i/N,[x,y,a]=pt(s),w=wd(s),nx=cos(a+P/2),ny=sin(a+P/2);c.moveTo(x-nx*w,y-ny*w);c.lineTo(x+cos(a-1.2)*w*1.4+nx*w*.2,y+sin(a-1.2)*w*1.4+ny*w*.2);c.lineTo(x+nx*w,y+ny*w)}c.stroke();
 c.beginPath();for(let i=2;i<N;i+=3){const s=i/N,[x,y,a]=pt(s),w=wd(s);c.moveTo(x+cos(a+P/2)*w*.3,y+sin(a+P/2)*w*.3);c.arc(x,y,w*.3,a+P/2,a-P/2,false)}c.save();c.globalAlpha*=.45;c.stroke();c.restore();
 const[hx,hy,ha]=pt(0);c.save();c.translate(hx,hy);c.rotate(ha+P);
 c.beginPath();c.moveTo(0,-r*.09);c.quadraticCurveTo(r*.2,-r*.11,r*.3,-r*.04);c.quadraticCurveTo(r*.34,0,r*.3,r*.04);c.quadraticCurveTo(r*.2,r*.11,0,r*.09);c.closePath();st(c);fl(c,.2);
 c.beginPath();c.moveTo(r*.02,-r*.08);c.quadraticCurveTo(-r*.08,-r*.28,-r*.26,-r*.26);c.moveTo(r*.05,-r*.09);c.quadraticCurveTo(-r*.02,-r*.34,-r*.18,-r*.4);
 c.moveTo(r*.02,r*.08);c.quadraticCurveTo(-r*.08,r*.28,-r*.26,r*.26);c.moveTo(r*.05,r*.09);c.quadraticCurveTo(-r*.02,r*.34,-r*.18,r*.4);c.stroke();
 const f=sin(t*2.5)*r*.04;c.beginPath();c.moveTo(r*.3,-r*.03);c.bezierCurveTo(r*.45,-r*.12+f,r*.55,-r*.02,r*.7,-r*.1+f);c.moveTo(r*.3,r*.03);c.bezierCurveTo(r*.45,r*.12-f,r*.55,r*.02,r*.7,r*.1-f);c.stroke();
 arc(c,r*.17,-r*.035,r*.018);fl(c,1);c.restore()};

/* --- Marah: uma pena sobre um coração --- */
SYM.marah=(c,r,S,t)=>{
 const b=1+sin(t*1.8)*.025;c.save();c.scale(b,b);
 c.beginPath();c.moveTo(0,r*.82);c.bezierCurveTo(-r*1.12,r*.1,-r*.82,-r*.78,0,-r*.32);c.bezierCurveTo(r*.82,-r*.78,r*1.12,r*.1,0,r*.82);st(c);fl(c,.12);
 c.beginPath();c.moveTo(0,r*.66);c.bezierCurveTo(-r*.9,r*.08,-r*.66,-r*.6,0,-r*.2);c.save();c.globalAlpha*=.4;c.stroke();c.restore();c.restore();
 c.save();c.rotate(.5+sin(t*.8)*.04);
 c.beginPath();c.moveTo(0,r*.85);c.quadraticCurveTo(r*.05,-r*.1,0,-r*.95);st(c);
 c.beginPath();c.moveTo(0,r*.1);c.bezierCurveTo(r*.42,-r*.1,r*.4,-r*.7,0,-r*.97);c.bezierCurveTo(-r*.3,-r*.7,-r*.34,-r*.15,0,r*.1);st(c);fl(c,.18);
 c.beginPath();for(let i=0;i<9;i++){const y=r*.05-i*r*.11,w=r*.3*sin(P*(i+1)/10);c.moveTo(0,y);c.lineTo(w,y-r*.1);c.moveTo(0,y);c.lineTo(-w*.8,y-r*.08)}c.save();c.globalAlpha*=.55;c.stroke();c.restore();c.restore();
 for(let i=0;i<3;i++){const a=t*.4+i*TAU/3,x=cos(a)*r*1.0,y=sin(a)*r*.95,q=r*.05;c.beginPath();c.moveTo(x,y-q*1.6);c.lineTo(x+q*.35,y);c.lineTo(x,y+q*1.6);c.lineTo(x-q*.35,y);c.closePath();fl(c,.9)}};

/* --- Megalokk: uma garra de monstro cercada de presas --- */
SYM.megalokk=(c,r,S,t)=>{
 const tr=S.shake*.01;c.save();c.rotate(-.35+tr);
 for(let i=-1;i<=1;i++){c.save();c.translate(i*r*.34,0);
  c.beginPath();c.moveTo(-r*.1,-r*.85);c.bezierCurveTo(r*.28,-r*.4,r*.3,r*.3,-r*.02,r*.88);c.bezierCurveTo(r*.06,r*.3,r*.1,-r*.4,-r*.1,-r*.85);c.closePath();st(c);fl(c,.2);
  c.beginPath();c.moveTo(-r*.06,-r*.7);c.bezierCurveTo(r*.18,-r*.3,r*.18,r*.2,0,r*.7);c.save();c.globalAlpha*=.4;c.stroke();c.restore();c.restore()}
 c.restore();
 const n=24,pl=1+sin(t*1.2)*.03+S.pulse*.05;c.beginPath();
 for(let i=0;i<n;i++){const a=i/n*TAU+t*.03,w=.075;c.moveTo(cos(a-w)*r*1.04*pl,sin(a-w)*r*1.04*pl);c.lineTo(cos(a)*r*.84*pl,sin(a)*r*.84*pl);c.lineTo(cos(a+w)*r*1.04*pl,sin(a+w)*r*1.04*pl)}st(c);
 arc(c,0,0,r*1.06*pl);c.save();c.globalAlpha*=.5;c.stroke();c.restore()};

/* --- Nimb: um dado de seis faces rolando no vazio --- */
SYM.nimb=(c,r,S,t)=>{
 const ax=t*.45,ay=t*.62,az=t*.2,s=r*.46,
  rot=v=>{let[x,y,z]=v,c1=cos(ax),s1=sin(ax);[y,z]=[y*c1-z*s1,y*s1+z*c1];c1=cos(ay);s1=sin(ay);[x,z]=[x*c1+z*s1,-x*s1+z*c1];c1=cos(az);s1=sin(az);[x,y]=[x*c1-y*s1,x*s1+y*c1];return[x,y,z]},
  F=[{n:[1,0,0],u:[0,1,0],v:[0,0,1],f:2},{n:[-1,0,0],u:[0,1,0],v:[0,0,1],f:5},{n:[0,1,0],u:[1,0,0],v:[0,0,1],f:3},{n:[0,-1,0],u:[1,0,0],v:[0,0,1],f:4},{n:[0,0,1],u:[1,0,0],v:[0,1,0],f:1},{n:[0,0,-1],u:[1,0,0],v:[0,1,0],f:6}],
  PIP={1:[[0,0]],2:[[-.5,-.5],[.5,.5]],3:[[-.55,-.55],[0,0],[.55,.55]],4:[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]],5:[[-.55,-.55],[.55,-.55],[0,0],[-.55,.55],[.55,.55]],6:[[-.5,-.6],[.5,-.6],[-.5,0],[.5,0],[-.5,.6],[.5,.6]]};
 const vis=F.map(f=>({f,n:rot(f.n)})).filter(o=>o.n[2]>0).sort((a,b)=>a.n[2]-b.n[2]);
 for(const{f,n}of vis){
  const pts=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>{const v=rot([f.n[0]+f.u[0]*a+f.v[0]*b,f.n[1]+f.u[1]*a+f.v[1]*b,f.n[2]+f.u[2]*a+f.v[2]*b]);return[v[0]*s,v[1]*s]});
  c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();st(c);fl(c,.08+n[2]*.1);
  for(const[a,b]of PIP[f.f]){const v=rot([f.n[0]+f.u[0]*a*.62+f.v[0]*b*.62,f.n[1]+f.u[1]*a*.62+f.v[1]*b*.62,f.n[2]+f.u[2]*a*.62+f.v[2]*b*.62]);c.beginPath();c.ellipse(v[0]*s,v[1]*s,s*.1,s*.1*(.4+.6*n[2]),0,0,TAU);fl(c,1)}}
 c.beginPath();for(let i=0;i<7;i++){const a=i/7*TAU-t*.3;c.arc(0,0,r*.98,a,a+.2)}c.stroke();
 c.beginPath();for(let i=0;i<5;i++){const a=i/5*TAU+t*.5,x=cos(a)*r*.8,y=sin(a)*r*.8,q=r*.04;c.moveTo(x+q,y);c.arc(x,y,q,0,TAU)}c.stroke()};

/* --- Oceano: uma concha --- */
SYM.oceano=(c,r,S,t)=>{
 const hx=0,hy=r*.62,N=9,L=r*1.5,tips=[];
 for(let i=0;i<N;i++){const k=(i-(N-1)/2)/((N-1)/2),a=k*1.12,l=L*(1-.18*k*k);tips.push([hx+sin(a)*l,hy-cos(a)*l])}
 c.beginPath();c.moveTo(hx,hy);c.lineTo(tips[0][0],tips[0][1]);
 for(let i=1;i<N;i++){const a=tips[i-1],b=tips[i],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=mx-hx,dy=my-hy,d=Math.hypot(dx,dy);c.quadraticCurveTo(mx+dx/d*r*.07,my+dy/d*r*.07,b[0],b[1])}
 c.closePath();st(c);fl(c,.1);
 c.beginPath();for(let i=1;i<N-1;i++){c.moveTo(hx,hy);c.lineTo(tips[i][0]*.97+hx*.03,tips[i][1]*.97+hy*.03)}c.stroke();
 for(const q of[.45,.7]){c.beginPath();for(let i=0;i<N;i++){const k=(i-(N-1)/2)/((N-1)/2),a=k*1.12,l=L*q*(1-.18*k*k),x=hx+sin(a)*l,y=hy-cos(a)*l;i?c.lineTo(x,y):c.moveTo(x,y)}c.save();c.globalAlpha*=.5;c.stroke();c.restore()}
 c.beginPath();c.moveTo(-r*.24,r*.62);c.quadraticCurveTo(-r*.3,r*.84,0,r*.9);c.quadraticCurveTo(r*.3,r*.84,r*.24,r*.62);c.closePath();st(c);fl(c,.2);
 const p=.6+.4*sin(t*2);arc(c,0,r*.3,r*.05*p+r*.02);fl(c,1);
 c.beginPath();for(let w=0;w<3;w++){const y=r*(.98+w*.07);for(let i=0;i<=24;i++){const x=(i/24-.5)*r*1.6,yy=y+sin(i*.9+t*2+w)*r*.015;i?c.lineTo(x,yy):c.moveTo(x,yy)}}c.save();c.globalAlpha*=.4;c.stroke();c.restore()};

/* --- Sszzaas: uma naja vertendo veneno pelas presas --- */
SYM.sszzaas=(c,r,S,t)=>{
 const sw=sin(t*1.1)*r*.04;
 c.beginPath();c.moveTo(-r*.14+sw,r*.98);c.bezierCurveTo(-r*.5,r*.7,r*.36,r*.5,-r*.06+sw*.5,r*.26);c.moveTo(r*.14+sw,r*.98);c.bezierCurveTo(-r*.2,r*.78,r*.52,r*.5,r*.1+sw*.5,r*.26);st(c);
 c.beginPath();c.moveTo(-r*.08,r*.3);c.bezierCurveTo(-r*.5,r*.15,-r*.62,-r*.35,-r*.3,-r*.58);c.quadraticCurveTo(0,-r*.74,r*.3,-r*.58);c.bezierCurveTo(r*.62,-r*.35,r*.5,r*.15,r*.08,r*.3);c.closePath();st(c);fl(c,.1);
 for(const s of[-1,1]){arc(c,s*r*.2,-r*.05,r*.13);c.save();c.globalAlpha*=.6;c.stroke();c.restore()}
 c.beginPath();c.moveTo(-r*.07,r*.2);c.quadraticCurveTo(0,r*.1,r*.07,r*.2);c.save();c.globalAlpha*=.6;c.stroke();c.restore();
 c.beginPath();c.moveTo(-r*.19,-r*.62);c.quadraticCurveTo(0,-r*.8,r*.19,-r*.62);c.quadraticCurveTo(r*.2,-r*.4,0,-r*.34);c.quadraticCurveTo(-r*.2,-r*.4,-r*.19,-r*.62);st(c);fl(c,.25);
 for(const s of[-1,1]){c.beginPath();c.moveTo(s*r*.1,-r*.52);c.lineTo(s*r*.2,-r*.57);c.stroke();c.beginPath();c.moveTo(s*r*.07,-r*.38);c.lineTo(s*r*.045,-r*.2);c.lineTo(s*r*.11,-r*.36);c.closePath();fl(c,1);c.stroke()}
 for(let i=0;i<3;i++){const u=(t*.55+i/3)%1;for(const s of[-1,1]){const x=s*(r*.06+(i%2)*.01*r),y=-r*.2+u*r*.7;arc(c,x,y,r*.022*(1-u*.4));c.globalAlpha*=1-u;fl(c,1);c.globalAlpha/= (1-u)||1}}};

/* --- Tanna-Toh: rolo de pergaminho e pena --- */
SYM.tannatoh=(c,r,S,t)=>{
 D.rr(c,-r*.62,-r*.34,r*1.24,r*.68,r*.03);st(c);fl(c,.08);
 for(const s of[-1,1]){c.beginPath();c.ellipse(s*r*.62,0,r*.085,r*.4,0,0,TAU);st(c);fl(c,.18);c.beginPath();c.ellipse(s*r*.62,0,r*.035,r*.18,0,0,TAU);c.stroke()}
 const pr=(t*.12)%1.4;
 for(let i=0;i<6;i++){const y=-r*.2+i*r*.08,len=r*(.7+.4*((i*37)%5)/5)*.9,l=Math.min(len,Math.max(0,(pr-i*.14))*len*2.4);c.beginPath();c.moveTo(-r*.5,y);c.lineTo(-r*.5+l,y);c.save();c.globalAlpha*=.8;c.stroke();c.restore()}
 c.save();c.translate(r*.22,r*.3);c.rotate(.62+sin(t*1.3)*.05);
 c.beginPath();c.moveTo(0,0);c.lineTo(-r*.025,-r*.12);c.lineTo(r*.025,-r*.12);c.closePath();st(c);fl(c,.9);
 c.beginPath();c.moveTo(0,-r*.1);c.lineTo(0,-r*1.0);st(c);
 c.beginPath();c.moveTo(0,-r*.2);c.bezierCurveTo(r*.3,-r*.34,r*.3,-r*.8,0,-r*1.04);c.bezierCurveTo(-r*.2,-r*.8,-r*.22,-r*.4,0,-r*.2);st(c);fl(c,.16);
 c.beginPath();for(let i=0;i<7;i++){const y=-r*.26-i*r*.1,w=r*.2*sin(P*(i+1)/8);c.moveTo(0,y);c.lineTo(w,y-r*.07);c.moveTo(0,y);c.lineTo(-w*.8,y-r*.06)}c.save();c.globalAlpha*=.5;c.stroke();c.restore();c.restore();
 arc(c,0,0,r*1.0);c.save();c.globalAlpha*=.35;c.setLineDash([r*.02,r*.05]);c.lineDashOffset=t*5;c.stroke();c.restore()};

/* --- Tenebra: estrela de cinco pontas --- */
SYM.tenebra=(c,r,S,t)=>{
 c.save();c.rotate(t*.05);
 arc(c,0,0,r*.9);st(c);arc(c,0,0,r*.96);c.save();c.globalAlpha*=.45;c.stroke();c.restore();
 c.beginPath();for(let i=0;i<=5;i++){const a=-P/2+i*TAU*2/5,x=cos(a)*r*.9,y=sin(a)*r*.9;i?c.lineTo(x,y):c.moveTo(x,y)}st(c);
 c.beginPath();for(let i=0;i<5;i++){const a=-P/2+i*TAU/5,x=cos(a)*r*.9,y=sin(a)*r*.9;c.moveTo(x+r*.03,y);c.arc(x,y,r*.03,0,TAU)}fl(c,1);
 c.beginPath();for(let i=0;i<60;i++){const a=i/60*TAU,l=i%5?r*.025:r*.06;c.moveTo(cos(a)*r*.97,sin(a)*r*.97);c.lineTo(cos(a)*(r*.97+l),sin(a)*(r*.97+l))}c.stroke();c.restore();
 for(let i=0;i<3;i++){const a=-t*.35+i*TAU/3,x=cos(a)*r*1.08,y=sin(a)*r*1.08,q=r*.05*(1+.3*sin(t*3+i));c.beginPath();c.moveTo(x,y-q*1.7);c.lineTo(x+q*.4,y);c.lineTo(x,y+q*1.7);c.lineTo(x-q*.4,y);c.closePath();fl(c,1)}};

/* --- Thwor: um grande punho fechado --- */
SYM.thwor=(c,r,S,t)=>{
 const b=Math.pow(Math.max(0,sin(t*2.6)),8)*r*.03;c.save();c.translate(0,-b);
 D.rr(c,-r*.46,-r*.5,r*.92,r*.5,r*.14);st(c);fl(c,.1);
 for(let i=0;i<4;i++){const x=-r*.345+i*r*.23;D.rr(c,x-r*.105,-r*.62,r*.21,r*.26,r*.1);st(c);fl(c,.2);c.beginPath();c.moveTo(x,-r*.3);c.lineTo(x,-r*.08);c.save();c.globalAlpha*=.5;c.stroke();c.restore()}
 c.beginPath();c.moveTo(-r*.5,-r*.02);c.bezierCurveTo(-r*.5,r*.16,-r*.3,r*.24,r*.0,r*.2);c.lineTo(r*.12,r*.04);c.bezierCurveTo(-r*.08,r*.06,-r*.3,r*.02,-r*.42,-r*.04);c.closePath();st(c);fl(c,.14);
 D.rr(c,-r*.4,r*.0,r*.8,r*.55,r*.1);c.save();c.globalAlpha*=.0;c.stroke();c.restore();
 c.beginPath();c.moveTo(-r*.36,r*.18);c.lineTo(-r*.34,r*.56);c.lineTo(r*.36,r*.56);c.lineTo(r*.36,r*.04);st(c);
 for(let i=0;i<3;i++){const y=r*.3+i*r*.08;c.beginPath();c.moveTo(-r*.34,y);c.lineTo(r*.34,y);c.save();c.globalAlpha*=.4;c.stroke();c.restore()}
 c.restore();
 const beat=Math.pow(Math.max(0,sin(t*2.6)),6);
 c.beginPath();for(let i=0;i<14;i++){const a=i/14*TAU+.2,l1=r*(.82+beat*.04),l2=r*(.9+beat*.12+.03*sin(i*3));c.moveTo(cos(a)*l1,sin(a)*l1);c.lineTo(cos(a)*l2,sin(a)*l2)}c.stroke();
 arc(c,0,0,r*.99);c.save();c.globalAlpha*=.5;c.stroke();c.restore();
 c.beginPath();for(let i=0;i<12;i++){const a=i/12*TAU;c.moveTo(cos(a)*r*.99+r*.02,sin(a)*r*.99);c.arc(cos(a)*r*.99,sin(a)*r*.99,r*.02,0,TAU)}c.stroke()};

/* --- Thyatis: uma ave fênix --- */
SYM.thyatis=(c,r,S,t)=>{
 const fl_=sin(t*1.3)*.07;
 for(const s of[-1,1]){c.save();c.scale(s,1);
  for(let k=0;k<7;k++){const a=-2.55+k*.3+fl_*(k/6),l=r*(.58+.5*sin(P*(k+.6)/7.4)),x0=r*.08,y0=-r*.12,x1=x0+cos(a)*l,y1=y0+sin(a)*l;
   c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x0+cos(a-.28)*l*.6,y0+sin(a-.28)*l*.6,x1,y1);c.quadraticCurveTo(x0+cos(a+.2)*l*.55,y0+sin(a+.2)*l*.55,x0,y0);st(c);fl(c,.1)}
  c.beginPath();for(let k=0;k<3;k++){const w=sin(t*2.2+k*1.3)*r*.05,x=r*(.08+k*.12);c.moveTo(r*.03*(k+1),r*.36);c.bezierCurveTo(x+r*.2+w,r*.56,x-r*.08+w,r*.78,x*.4+w*2,r*(.96+k*.02))}c.stroke();c.restore()}
 c.beginPath();c.moveTo(0,-r*.5);c.bezierCurveTo(r*.14,-r*.3,r*.16,r*.1,0,r*.4);c.bezierCurveTo(-r*.16,r*.1,-r*.14,-r*.3,0,-r*.5);st(c);fl(c,.25);
 arc(c,0,-r*.56,r*.07);st(c);fl(c,.4);c.beginPath();c.moveTo(0,-r*.63);c.lineTo(r*.035,-r*.74);c.lineTo(-r*.035,-r*.74);c.closePath();st(c);
 c.beginPath();c.moveTo(0,-r*.62);c.quadraticCurveTo(-r*.07,-r*.8+sin(t*3)*r*.01,-r*.14,-r*.88);c.moveTo(0,-r*.62);c.quadraticCurveTo(r*.02,-r*.82,r*.04,-r*.93);c.moveTo(0,-r*.62);c.quadraticCurveTo(r*.09,-r*.78,r*.15,-r*.84);c.stroke();
 arc(c,0,0,r*1.02,-P*.9,-P*.1);c.save();c.globalAlpha*=.45;c.stroke();c.restore()};

/* --- Valkaria: seis faixas entrelaçadas --- */
SYM.valkaria=(c,r,S,t)=>{
 c.save();c.rotate(t*.06);
 for(let i=0;i<6;i++){c.save();c.rotate(i*P/6);c.strokeStyle=rg(i%2?S.ac2:S.ac,1);c.fillStyle=c.strokeStyle;c.beginPath();c.ellipse(0,0,r*.96,r*.3,0,0,TAU);st(c);fl(c,.04);
  c.beginPath();c.ellipse(0,0,r*.9,r*.24,0,0,TAU);c.save();c.globalAlpha*=.4;c.stroke();c.restore();c.restore()}
 c.restore();
 c.strokeStyle=rg(S.ac,1);c.fillStyle=rg(S.ac,1);
 c.beginPath();for(let i=0;i<12;i++){const a=-P/2+i*P/6,q=i%2?r*.2:r*.38;c.lineTo(cos(a)*q,sin(a)*q)}c.closePath();st(c);fl(c,.2);
 arc(c,0,0,r*1.06);c.save();c.globalAlpha*=.4;c.setLineDash([r*.012,r*.06]);c.lineDashOffset=-t*5;c.stroke();c.restore()};

/* --- Wynna: anel metálico com runas e as seis cores da magia --- */
SYM.wynna=(c,r,S,t)=>{
 const cores=['#2ec4b6','#ef476f','#4c8dff','#4ccf5f','#f2f2f2','#9a9ab0'],runas='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊ';
 arc(c,0,0,r*.98);st(c);arc(c,0,0,r*.72);st(c);arc(c,0,0,r*.76);c.save();c.globalAlpha*=.4;c.stroke();c.restore();
 c.save();c.font=(r*.13|0)+'px serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=rg(S.ac,1);
 for(let i=0;i<runas.length;i++){const a=i/runas.length*TAU+t*.08;c.save();c.rotate(a);c.translate(0,-r*.85);c.fillText(runas[i],0,0);c.restore()}c.restore();
 c.save();c.rotate(-t*.1);
 for(let k=0;k<2;k++){c.beginPath();for(let i=0;i<3;i++){const a=-P/2+k*P/3+i*TAU/3;i?c.lineTo(cos(a)*r*.6,sin(a)*r*.6):c.moveTo(cos(a)*r*.6,sin(a)*r*.6)}c.closePath();st(c)}
 for(let i=0;i<6;i++){const a=-P/2+i*P/3,x=cos(a)*r*.6,y=sin(a)*r*.6;c.fillStyle=cores[i];c.strokeStyle=cores[i];const q=r*.065*(1+.2*sin(t*2+i));arc(c,x,y,q);fl(c,1);c.globalAlpha*=.4;c.lineWidth*=1;arc(c,x,y,q*1.8);c.stroke();c.globalAlpha/=.4}
 c.restore();
 c.strokeStyle=rg(S.ac,1);c.fillStyle=rg(S.ac,1);arc(c,0,0,r*.12);st(c);fl(c,.5);
 for(let i=0;i<6;i++){const a=t*.5+i*TAU/6,x=cos(a)*r*1.05,y=sin(a)*r*1.05;c.fillStyle=cores[i];arc(c,x,y,r*.025);fl(c,1)}};
})();
