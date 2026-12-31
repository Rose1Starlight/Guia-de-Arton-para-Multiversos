/* Dados dos 20 deuses do Panteão: cores, material, símbolo sagrado gravado em cada face e partículas.
   Troca pelo chat: botão 🎲 no cabeçalho ou /dado nome (/dado tema volta ao normal). */
(function(){
'use strict';
/* id, nome, corpo, 2º corpo, número, aresta/filigrana, partícula, material, forma da partícula, símbolo (caixa 100×100) */
const G=[
['aharadak','Aharadak','#5a0b17','#2a0309','#ffe1e1','#e0344a','#ff5266','pedra','espinho','M8 50Q50 12 92 50Q50 88 8 50ZM50 27Q64 50 50 73Q36 50 50 27ZM50 2L56 20H44ZM50 98L44 80H56ZM12 14L30 26L22 33ZM88 14L78 33L70 26ZM12 86L22 67L30 74ZM88 86L70 74L78 67Z'],
['allihanna','Allihanna','#2f6b2c','#5a3b1e','#f4ffe0','#a9d65c','#c6f06a','madeira','folha','M46 98L48 68Q14 72 14 46Q14 30 30 30Q28 6 50 6Q72 6 70 30Q86 30 86 46Q86 72 52 68L54 98Z'],
['arsenal','Arsenal','#43206b','#12402c','#f1e6ff','#c9ccd6','#ffd27a','metal','faisca','M14 8L32 14L82 70L90 66L92 74L82 78L90 90L84 94L74 84L68 92L66 84L72 78L20 30ZM86 8L94 30L80 44L66 30L76 22L22 92L12 86L64 14L58 8Z'],
['azgher','Azgher','#f3ecd6','#d9a521','#4a3000','#c8920c','#ffd94d','marmore','faisca','M50 28A22 22 0 1 1 49.9 28ZM50 0L56 20H44ZM50 100L44 80H56ZM0 50L20 44V56ZM100 50L80 56V44ZM15 15L33 25L25 33ZM85 15L75 33L67 25ZM15 85L25 67L33 75ZM85 85L67 75L75 67Z'],
['hyninn','Hyninn','#8e1220','#1d1b20','#ffffff','#a9a9b2','#ff4d5e','resina','losango','M20 14Q50 2 80 14Q86 62 50 80Q14 62 20 14ZM28 32Q36 24 44 34Q36 42 28 32ZM56 34Q64 24 72 32Q64 42 56 34ZM4 98L62 56L56 50L68 46L74 58L68 64L64 60Z'],
['kallyadranoch','Kallyadranoch','#111827','#6e0f12','#fff3d0','#d9a441','multi','holo','brasa','M10 62L26 34L46 28L58 4L60 28L80 8L74 36Q96 46 92 64L70 62L58 70L76 78L50 90L40 72L24 74ZM54 42L68 44L60 52Z'],
['khalmyr','Khalmyr','#1d3f8f','#dfe5ee','#ffffff','#c4d4f2','#9cc0ff','metal','faisca','M46 4H54L57 70L50 80L43 70ZM38 84H62V90H53V98H47V90H38ZM10 26H90V33H10ZM22 31L36 58Q22 70 8 58ZM78 31L92 58Q78 70 64 58Z'],
['lena','Lena','#2e8b57','#f4e7a1','#ffffff','#e8eef2','#e9fff0','cristal','brilho','M66 6Q20 8 16 50Q20 92 66 94Q42 76 42 50Q42 24 66 6ZM70 38L75 48L86 50L75 53L70 64L66 53L56 50L66 48Z'],
['linwu','Lin-Wu','#a3161b','#14573a','#ffe9a8','#e3b23c','#ffb7c5','metal','folha','M20 92Q4 66 30 60Q62 54 46 40Q32 28 52 16L44 2L60 12L74 2L72 16Q90 20 92 34L72 34L80 44Q62 46 62 34Q48 36 64 48Q82 68 46 72Q22 74 36 92Z'],
['marah','Marah','#fbeef6','#d9ecfb','#7a3b69','#e59ac4','#ffb3da','marmore','coracao','M50 96C10 68 6 44 22 34C34 27 46 34 50 46C54 34 66 27 78 34C94 44 90 68 50 96ZM78 2Q40 2 28 44Q52 40 62 30L50 30Q66 26 72 18L62 18Q76 14 78 2Z'],
['megalokk','Megalokk','#a8701f','#4a2a10','#fff0d2','#ecdcb5','#ff8a2a','osso','espinho','M14 8Q42 34 36 96Q14 62 14 8ZM40 4Q68 36 58 98Q38 56 40 4ZM68 8Q94 40 80 90Q64 54 68 8Z'],
['nimb','Nimb','#f4f4f4','#17121c','#b0102e','#8a2be2','multi','holo','losango','M50 3L92 27V73L50 97L8 73V27ZM50 15L20 32L50 49L80 32ZM16 42V68L44 85V58ZM84 42L56 58V85L84 68Z'],
['oceano','Oceano','#0b2a5b','#0f8f86','#e6ffff','#7fe3d6','#a8f3ff','cristal','bolha','M50 92L6 40Q4 26 18 26Q20 10 36 16Q50 0 64 16Q80 10 82 26Q96 26 94 40ZM48 84L20 30L28 28ZM49 82L38 20H46ZM51 82L54 20H62ZM52 84L72 28L80 30Z'],
['sszzaas','Sszzaas','#0f4a1c','#4d0a12','#e9ffd0','#8cff3f','#8cff3f','neon','gota','M50 4Q94 8 88 44Q84 62 62 68L64 98L36 98L38 68Q16 62 12 44Q6 8 50 4ZM28 30L44 40L30 42ZM72 30L70 42L56 40ZM36 52Q50 62 64 52L58 76L54 60H46L42 76Z'],
['tannatoh','Tanna-Toh','#e9dcae','#8d8a82','#2b2410','#7a6a2f','#fff0a8','papel','brilho','M14 14H68Q80 14 76 28H28V80Q28 92 16 90Q6 86 10 78H18V22Q8 20 14 14ZM36 36H64V42H36ZM36 50H60V56H36ZM36 64H56V70H36ZM94 4Q62 30 56 82L46 98L62 86Q92 56 94 4Z'],
['tenebra','Tenebra','#0d0920','#2c1458','#e4d9ff','#8f6bff','#b59cff','neon','brilho','M50 2L79 92L2 36H98L21 92ZM50 34L43 55L61 68L79 36ZM39 68L50 76L57 71Z'],
['thwor','Thwor','#3f5a1e','#7a1c12','#f6ecd2','#c2763a','#ff6a3d','pedra','faisca','M22 44V24Q29 16 36 24V14Q44 6 51 14V16Q58 8 66 16V22Q74 16 80 24V60Q80 74 68 80V98H34V80L14 62Q8 48 20 46L36 60L40 52L22 44Z'],
['thyatis','Thyatis','#d9560f','#f0a81e','#fff8dc','#ffe27a','#ffb02e','resina','brasa','M50 98Q38 78 46 64Q14 62 2 14Q22 34 40 36Q28 26 28 14Q42 30 46 34Q42 14 56 2Q54 14 64 20L56 26Q60 34 60 36Q78 34 98 14Q86 62 54 64Q62 78 50 98Z'],
['valkaria','Valkaria','#9c1233','#4b176e','#ffffff','#ff9ec4','#ff7ab0','resina','brilho','M50 8A9 9 0 1 1 49.9 8ZM6 16Q30 40 46 30H54Q70 40 94 16Q86 52 60 48L66 96H56L50 66L44 96H34L40 48Q14 52 6 16Z'],
['wynna','Wynna','#565c6b','#2a2e3a','#ffffff','#f0f0ff','multi','holo','brilho','M50 4A46 46 0 1 1 49.9 4ZM50 17A33 33 0 1 0 50.1 17ZM50 22L58 42L80 50L58 58L50 78L42 58L20 50L42 42Z']];
const ARCO=['#ff5470','#ffb02e','#ffe66d','#4ade80','#38bdf8','#a78bfa'];
const M={};G.forEach(g=>M[g[0]]={id:g[0],nome:g[1],a:g[2],b:g[3],num:g[4],edge:g[5],part:g[6],mat:g[7],forma:g[8],d:g[9]});
const atual=()=>{try{return M[localStorage.getItem('arton_d3d_deus')]||null}catch(e){return null}};
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
function paleta(MAT,claro){
 const g=vez===undefined?atual():M[vez];if(!g)return null;
 const m=Object.assign({},MAT[g.mat],{deus:g,alfa:.28,num:'pint',tex:'',glow:0,env:0,bis:1,gloss:1,spec:.9,shin:30});
 const it=[g.a,g.b,g.a,g.b,g.a,g.b].map(h=>{const c=rgb(h),lum=.299*c[0]+.587*c[1]+.114*c[2],n=rgb(g.num),ln=.299*n[0]+.587*n[1]+.114*n[2];
  return {c,n:Math.abs(lum-ln)<80?(lum<140?[255,255,255]:[30,22,28]):n,e:rgb(g.edge),r:rgb(g.edge),v:rgb(g.edge),h0:0}});
 return {id:g.mat,m,it,claro}}
/* ---------- miolo 3D dentro da resina: posições no espaço do dado, giram com ele ---------- */
const TAU=6.2832;
let vez; /* dado de quem rolou: undefined = o meu; '' = seguir o tema */
const rd=(s,i)=>{const x=Math.sin(s*91.7+i*47.3)*43758.5;return x-Math.floor(x)};
/* esfera de pontos bem distribuídos */
const esf=(i,n,r)=>{const y=1-2*(i+.5)/n,a=i*2.39996,q=Math.sqrt(1-y*y);return [Math.cos(a)*q*r,y*r,Math.sin(a)*q*r]};
const anel=(a,r,incl,gira)=>{const x=Math.cos(a)*r,y=Math.sin(a)*r*Math.cos(incl),z=Math.sin(a)*r*Math.sin(incl);return [x*Math.cos(gira)-y*Math.sin(gira),x*Math.sin(gira)+y*Math.cos(gira),z]};
/* cada deus: [fios, pontos, forma, cores]. fio: (k,u,s)->posição, u de 0 a 1; ponto: (i,s)->posição */
const V={
aharadak:[[7,(k,u,s)=>{const d=esf(k,7,.72*u),w=.16*u*Math.sin(u*9-s*4+k);return [d[0]+w,d[1]-w,d[2]+w]},.13],[7,(i,s)=>esf(i,7,.74),'olho'],['#8f1026','#ff4766']],
allihanna:[[4,(k,u,s)=>anel(u*TAU*1.3+k*1.6,.2+u*.45,k*.8,s*.3),.05],[38,(i,s)=>esf(i,38,.45+.25*rd(1,i)),'folha'],['#8b5a2b','#a9e65c','#4fae3a']],
arsenal:[[3,(k,u,s)=>anel(u*TAU,.66,k*1.05,s*(.4+k*.2)),.045],[24,(i,s)=>anel(i*TAU/24+s,.66,i%3*1.05,0),'losango'],['#c9ccd6','#a06bff','#2fd38f']],
azgher:[[18,(k,u,s)=>esf(k,18,.22+u*(.5+.1*Math.sin(s*3+k))),.04],[40,(i,s)=>esf(i,40,.5+.2*Math.sin(s*2+i)),'brilho'],['#ffb300','#fff3a0','#ffd94d']],
hyninn:[[2,(k,u,s)=>anel(u*TAU,.5,.9+k*1.3,s*(k?-1:1)),.03],[22,(i,s)=>esf(i,22,.6),'losango'],['#d9d9e0','#ff2b45','#141018']],
kallyadranoch:[[5,(k,u,s)=>{const a=u*5+k*TAU/5+s,r=.66*(1-u*.7);return [Math.cos(a)*r,u*1.2-.6,Math.sin(a)*r]},.1],[30,(i,s)=>esf(i,30,.62),'brilho'],['#ff3b4e','#3ddc5a','#3b82f6','#111111','#ffffff']],
khalmyr:[[9,(k,u,s)=>k<3?anel(u*TAU,.6,k*1.571,k*1.571):[((k-3)%3-1)*.3,u*1.1-.55,((k-3)>>1)*.25-.25],.03],[12,(i,s)=>esf(i,12,.6),'losango'],['#e6efff','#7aa7ff']],
lena:[[1,(k,u,s)=>anel(u*4.4+.9,.55,.25,s*.4),.18],[36,(i,s)=>esf(i,36,.3+.4*rd(2,i)+.05*Math.sin(s*3+i)),'brilho'],['#f2f7ff','#eaffb0','#ffffff']],
linwu:[[2,(k,u,s)=>{const a=u*9+s*1.6+k*.25,r=.55-.1*u;return [Math.cos(a)*r,u*1.25-.62+k*.04,Math.sin(a)*r]},.17],[20,(i,s)=>esf(i,20,.68),'folha'],['#e0242b','#ffcf4d','#ffb7c5']],
marah:[[0],[34,(i,s)=>{const p=esf(i,34,.3+.38*rd(3,i));return [p[0],p[1]+.08*Math.sin(s*2+i),p[2]]},'coracao'],['#ff8fc7','#8fd0ff','#ffe98a','#ffffff']],
megalokk:[[6,(k,u,s)=>{const d=esf(k,6,1),r=.2+u*.55;return [d[0]*r+.22*u*u,d[1]*r,d[2]*r-.22*u*u]},.2],[26,(i,s)=>esf(i,26,.55),'gota'],['#f3e6c4','#ff8a2a']],
nimb:[[6,(k,u,s)=>{const q=Math.floor(s*3),j=Math.floor(u*5);return esf((rd(k+q,j)*40)|0,40,.65)},.05],[30,(i,s)=>esf(i,30,.2+.5*rd(Math.floor(s*5),i)),'losango'],['#ffffff','#d1102e','#8a2be2','#0a0a0a']],
oceano:[[6,(k,u,s)=>{const a=u*TAU,r=.62-Math.abs(k-2.5)*.06;return [Math.cos(a)*r,(k-2.5)*.17+.08*Math.sin(a*3+s*4+k),Math.sin(a)*r]},.07],[30,(i,s)=>[rd(4,i)*.8-.4,.6-((s*.3+rd(5,i))%1)*1.2,rd(6,i)*.8-.4],'bolha'],['#1fb6a6','#2f7fe0','#e6ffff']],
sszzaas:[[1,(k,u,s)=>{const a=u*11-s*2.4,r=.3+.28*Math.sin(u*3.14);return [Math.cos(a)*r,u*1.2-.6,Math.sin(a)*r]},.24],[24,(i,s)=>[rd(7,i)*.9-.45,((s*.25+rd(8,i))%1)*1.2-.6,rd(9,i)*.9-.45],'gota'],['#35c43a','#c3ff4d','#b0102e']],
tannatoh:[[3,(k,u,s)=>{const a=u*14+k*2.1+s*.5;return [Math.cos(a)*u*.65,(k-1)*.28+.04*Math.sin(a*2),Math.sin(a)*u*.65]},.035],[32,(i,s)=>anel(i*.7+s*.5,.3+.35*rd(1,i),i,i),'folha'],['#7a5c12','#fff3c0','#c9b458']],
tenebra:[[5,(k,u,s)=>{const p=esf(k*2,10,.64),q=esf(((k+2)%5)*2,10,.64);return p.map((v,x)=>v+(q[x]-v)*u)},.035],[60,(i,s)=>esf(i,60,.15+.6*rd(2,i)),'brilho'],['#9a6bff','#ffffff','#5b7cff']],
thwor:[[10,(k,u,s)=>{const d=esf(k,10,u*.72),j=.14*(rd(k,Math.floor(u*5))-.5);return [d[0]+j,d[1]-j,d[2]+j]},.09],[24,(i,s)=>esf(i,24,((s*.6+i*.04)%1)*.7),'losango'],['#ff5a2a','#ffc14d','#2a0d05']],
thyatis:[[9,(k,u,s)=>{const a=k*.7+u*2.5,r=.45*(1-u)+.04*Math.sin(s*8+k);return [Math.cos(a)*r,.55-u*(1+.25*rd(1,k)),Math.sin(a)*r]},.2],[30,(i,s)=>{const v=(s*.5+rd(3,i))%1;return [Math.cos(i*2.4)*.4*(1-v),.5-v*1.2,Math.sin(i*2.4)*.4*(1-v)]},'gota'],['#ff5a0a','#ffb51f','#fff2a6']],
valkaria:[[6,(k,u,s)=>anel(u*TAU,.6,k*.524,k*1.047+s*.5),.07],[18,(i,s)=>esf(i,18,.35),'brilho'],['#ff4d79','#a855f7','#ff9ec4']],
wynna:[[6,(k,u,s)=>{const a=u*4+k*TAU/6+s*1.2,r=u*.7;return [Math.cos(a)*r,Math.sin(a*1.5+k)*r*.6,Math.sin(a)*r]},.15],[48,(i,s)=>anel(i*.9+s,.2+.5*rd(2,i),i,i),'brilho'],['#ff5470','#ffb02e','#ffe66d','#4ade80','#38bdf8','#a78bfa']]};
function forma(c,t,r){
 c.beginPath();
 if(t=='bolha'){c.arc(0,0,r,0,TAU);c.lineWidth=r*.3;c.stroke();return}
 if(t=='olho'){c.ellipse(0,0,r*2,r*1.3,0,0,TAU);c.fill();c.fillStyle='#1a0005';c.beginPath();c.ellipse(0,0,r*.45,r*1.15,0,0,TAU);c.fill();return}
 if(t=='folha')c.ellipse(0,0,r*1.8,r*.75,0,0,TAU);
 else if(t=='coracao'){c.moveTo(0,r*1.3);c.bezierCurveTo(-r*2.2,-r*.3,-r*.7,-r*1.7,0,-r*.5);c.bezierCurveTo(r*.7,-r*1.7,r*2.2,-r*.3,0,r*1.3)}
 else if(t=='gota'){c.moveTo(0,-r*1.8);c.quadraticCurveTo(r*1.3,r*.7,0,r);c.quadraticCurveTo(-r*1.3,r*.7,0,-r*1.8)}
 else{const q=t=='brilho'?2:1.2,p=t=='brilho'?.3:.8;c.moveTo(0,-r*q);[[p,-p],[q,0],[p,p],[0,q],[-p,p],[-q,0],[-p,-p]].forEach(a=>c.lineTo(a[0]*r*(Math.abs(a[0])==p?p:1),a[1]*r*(Math.abs(a[1])==p?p:1)))}
 c.fill()}
/* desenha o miolo de trás para a frente, com perspectiva: o que está longe fica menor e mais escuro */
/* relíquia: o símbolo sagrado em 3D no coração do dado, girando devagar */
const REL={};
function reliquia(cx,g,proj,s,alfa){
 const p=REL[g.id]||(REL[g.id]=new Path2D(g.d)),a=s*1.4,k=.44,c=Math.cos(a),n=Math.sin(a);
 for(let i=0;i<6;i++){const d=(i-2.5)*.022,o=[-n*d,0,c*d],C=proj(o),X=proj([o[0]+c*k,0,o[2]+n*k]),Y=proj([o[0],k,o[2]]);
  cx.save();cx.transform(X[0]-C[0],X[1]-C[1],Y[0]-C[0],Y[1]-C[1],C[0],C[1]);cx.scale(.02,.02);cx.translate(-50,-50);
  cx.globalAlpha=alfa*(i==5?1:.55);cx.fillStyle=i==5?g.num:g.edge;cx.fill(p,'evenodd');
  if(i==5){cx.strokeStyle=g.edge;cx.lineWidth=2.5;cx.stroke(p)}cx.restore()}}
/* núcleo pulsante, nuvens coloridas e poeira cintilante */
function atmosfera(cx,o,proj,s,alfa,cor){
 const S=o.S,C=proj([0,0,0]);
 cx.save();cx.globalCompositeOperation='lighter';
 for(let i=0;i<4;i++){const P=i?proj([Math.cos(s*1.3+i*2.1)*.4,Math.sin(s*1.7+i)*.35,Math.sin(s*1.3+i*2.1)*.4]):C,r=S*(i?.55:.62+.08*Math.sin(s*4)),
  g=cx.createRadialGradient(P[0],P[1],0,P[0],P[1],r),h=cor[i%cor.length];
  g.addColorStop(0,h+(i?'30':'4d'));g.addColorStop(1,h+'00');cx.globalAlpha=alfa;cx.fillStyle=g;cx.beginPath();cx.arc(P[0],P[1],r,0,TAU);cx.fill()}
 for(let i=0;i<44;i++){const v=esf(i,44,.3+.5*rd(11,i)),a=s*(.5+rd(12,i)),P=proj([v[0]*Math.cos(a)-v[2]*Math.sin(a),v[1],v[0]*Math.sin(a)+v[2]*Math.cos(a)]),b=Math.sin(s*5+i*1.9)**2;
  cx.globalAlpha=alfa*(.25+.75*b);cx.fillStyle=i%3?cor[i%cor.length]:'#ffffff';cx.beginPath();cx.arc(P[0],P[1],S*(.008+.016*b),0,TAU);cx.fill()}
 cx.restore()}
function miolo(cx,o,proj,R,t,alfa){
 const g=o.m.deus,[fio,pt,cor]=V[g.id],s=t/1000,S=o.S,itens=[];
 const z=p=>R[6]*p[0]+R[7]*p[1]+R[8]*p[2];
 for(let k=0;k<fio[0];k++){let a=fio[1](k,0,s);for(let j=1;j<=18;j++){const b=fio[1](k,j/18,s);itens.push({z:(z(a)+z(b))/2,a,b,c:cor[k%cor.length],w:(fio[2]||.05)*S*(1-.7*j/18)+1});a=b}}
 for(let i=0;i<pt[0];i++){const p=pt[1](i,s);itens.push({z:z(p),p,i,c:cor[(i+1)%cor.length]})}
 atmosfera(cx,o,proj,s,alfa,cor);
 cx.save();cx.lineCap='round';
 let rel=false;
 itens.sort((a,b)=>a.z-b.z).forEach(q=>{if(!rel&&q.z>0){rel=true;reliquia(cx,g,proj,s,alfa)}const d=.55+.45*Math.max(0,Math.min(1,q.z+.5));cx.globalAlpha=alfa*d;cx.fillStyle=cx.strokeStyle=q.c;
  if(q.a){const A=proj(q.a),B=proj(q.b);cx.beginPath();cx.moveTo(A[0],A[1]);cx.lineTo(B[0],B[1]);cx.globalAlpha=alfa*d*.22;cx.lineWidth=q.w*d*2.6;cx.stroke();cx.globalAlpha=alfa*d;cx.lineWidth=q.w*d;cx.stroke();
   cx.strokeStyle='#ffffff';cx.globalAlpha=alfa*d*.55;cx.lineWidth=q.w*d*.28;cx.stroke()}
  else{const P=proj(q.p);cx.save();cx.translate(P[0],P[1]);cx.rotate(q.i*1.7+s);forma(cx,pt[2],S*.065*d);cx.restore()}});
 if(!rel)reliquia(cx,g,proj,s,alfa);
 cx.restore()}
/* luz suave do deus atrás do dado */
function luz(cx,o,px,py,alfa){
 const e=o.m.deus.edge,g=cx.createRadialGradient(px,py,o.S*.4,px,py,o.S*1.6);
 g.addColorStop(0,e+'55');g.addColorStop(1,e+'00');cx.save();cx.globalAlpha=alfa;cx.fillStyle=g;cx.beginPath();cx.arc(px,py,o.S*1.6,0,TAU);cx.fill();cx.restore()}
/* arestas de metal com um reflexo que percorre o dado */
function arestas(cx,o,ord,proj,alfa,t){
 const e=o.m.deus.edge,S=o.S,x=Math.sin(t/600)*S;
 cx.save();cx.lineJoin=cx.lineCap='round';cx.globalAlpha=alfa;
 ord.forEach(i=>{const p=o.g.F[i].idx.map(k=>proj(o.g.V[k])),g=cx.createLinearGradient(p[0][0]+x-S,p[0][1]-S,p[0][0]+x+S,p[0][1]+S);
  g.addColorStop(0,e);g.addColorStop(.5,'#ffffff');g.addColorStop(1,e);cx.strokeStyle=g;cx.lineWidth=Math.max(1,S*.045);
  cx.beginPath();p.forEach((q,j)=>j?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath();cx.stroke()});
 cx.restore()}
/* ---------- escolha pelo chat ---------- */
const DX=s=>String(s).toLowerCase().normalize('NFD').replace(/[^a-z]/g,'');
const icone=g=>`<svg viewBox="0 0 100 100" width="58" height="58" aria-hidden="true"><path d="M50 2L93 26V74L50 98L7 74V26Z" fill="${g.a}" stroke="${g.edge}" stroke-width="3"/><path d="M50 2L93 74H7ZM7 26H93L50 98Z" fill="${g.b}" opacity=".35"/><path transform="translate(22 22) scale(.56)" d="${g.d}" fill="${g.num}" fill-rule="evenodd"/></svg>`;
function escolhe(txt){
 const k=DX(txt),g=M[k];
 if(!g&&!['tema','normal','nenhum'].includes(k))return false;
 try{localStorage.setItem('arton_d3d_deus',g?g.id:'');localStorage.setItem('arton_d3d','on')}catch(e){}
 const b=document.getElementById('chd3d');if(b)b.setAttribute('aria-pressed','true');
 if(typeof toast=='function')toast(g?'🎲 Dados de '+g.nome:'🎲 Dados seguindo o tema');
 if(window.D3D)D3D.play([{detalhe:'1d20['+(1+Math.floor(Math.random()*20))+']'}]);
 return true}
function fechar(){const e=document.getElementById('dd-pick');if(e)e.remove()}
function abrir(){
 if(document.getElementById('dd-pick'))return fechar();
 const d=document.createElement('div'),at=atual();d.id='dd-pick';d.setAttribute('role','dialog');d.setAttribute('aria-label','Dados dos deuses');
 d.innerHTML=`<style>#dd-pick{position:fixed;z-index:2147482000;left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,94vw);max-height:80dvh;overflow:auto;padding:14px;border-radius:14px;background:#12101a;color:#f4efe4;border:1px solid #b9964f;box-shadow:0 20px 60px #000c}#dd-pick div{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px;margin:10px 0}#dd-pick button{background:none;color:inherit;border:1px solid transparent;border-radius:10px;padding:6px 2px;font-size:12px;cursor:pointer}#dd-pick button svg{display:block;margin:0 auto 4px}#dd-pick button:hover,#dd-pick button[aria-pressed=true]{border-color:#d9b765;background:#ffffff12}</style>
 <b>Dados do Panteão</b><div>${G.map(x=>{const g=M[x[0]];return `<button type="button" data-dd="${g.id}" aria-pressed="${at==g}">${icone(g)}${g.nome}</button>`}).join('')}</div><button type="button" data-dd="tema">Seguir o tema do site</button> <button type="button" data-dd="x">Fechar</button>`;
 (document.querySelector('dialog[open]')||document.body).appendChild(d)}
document.addEventListener('click',e=>{
 if(e.target.closest('#chdeus'))return abrir();
 const b=e.target.closest('[data-dd]');if(!b)return;
 if(b.dataset.dd!='x')escolhe(b.dataset.dd);fechar()});
document.addEventListener('keydown',e=>{if(e.key=='Escape')fechar()});
window.DADOS_DEUSES={arestas,luz,de:v=>{vez=v},escolha:()=>(atual()||{id:''}).id,paleta,miolo,escolhe,abrir,lista:M};
})();
