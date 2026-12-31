/* =====================================================================
   EFEITOS VIVOS DOS TEMAS DOS DEUSES DE ARTON  (js/deuses-fx.js)
   Motor de partículas em <canvas> que acompanha os temas "deus-…".
   - #dz-bg  (atrás da página): símbolo sagrado do deus em traço de luz,
             luzes, névoa e partículas próprias de cada divindade.
   - #dz-fg  (por cima, sem bloquear cliques): efeitos do cursor e do clique.
   Cada deus tem sua personalidade em js/deuses-efeitos.js; os símbolos
   sagrados estão em js/deuses-simbolos.js.
   Desliga sozinho fora dos temas dos deuses, com "Animações: desligadas",
   com a aba escondida e quando o VTT está aberto.
   ===================================================================== */
(function(){
'use strict';
const root=document.documentElement,TAU=Math.PI*2;
const D=window.DZ={GOD:{},SYM:{},SH:{}};
const R=(a,b)=>a+Math.random()*(b-a),RI=(a,b)=>Math.floor(R(a,b+1)),PK=a=>a[(Math.random()*a.length)|0];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
Object.assign(D,{R,RI,PK,TAU,clamp,lerp});

/* ---------- cores ---------- */
const cn=document.createElement('canvas').getContext('2d'),CC={};
const col=x=>{if(typeof x!='string')return x;let v=CC[x];if(v)return v;cn.fillStyle='#000';cn.fillStyle=x;const h=cn.fillStyle;
 if(h[0]=='#'){const n=parseInt(h.slice(1),16);v=[n>>16&255,n>>8&255,n&255]}else{const m=h.match(/[\d.]+/g);v=[+m[0],+m[1],+m[2]]}return CC[x]=v};
const rg=(c,a)=>'rgba('+c[0]+','+c[1]+','+c[2]+','+(a==null?1:a)+')';
const mix=(a,b,t)=>[(a[0]+(b[0]-a[0])*t)|0,(a[1]+(b[1]-a[1])*t)|0,(a[2]+(b[2]-a[2])*t)|0];
Object.assign(D,{col,rg,mix});

/* ---------- estado compartilhado ---------- */
const S=D.S={t:0,dt:.016,W:1,H:1,x:0,y:0,rx:0,ry:0,mv:0,spd:0,has:0,hot:0,down:0,pulse:0,shake:0,wind:0,q:1,k:1,dark:1,on:0,fxc:1,frozen:0,id:null,
 sx:0,sy:0,sr:100,ac:[0,240,255],ac2:[255,43,214],ink:[255,255,255],mut:[150,150,150],bg:[0,0,0],card:[20,20,30]};
let cv,cx,fv,fx,dpr=1,raf=0,last=0,G=null,PA=[],ft=16,ftN=0,burstT=0;

/* ---------- sprites de brilho (cache) ---------- */
const SPR={};
function glow(c){const k=c[0]+','+c[1]+','+c[2];let s=SPR[k];if(s)return s;
 s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,rg(c,1));gr.addColorStop(.22,rg(c,.6));gr.addColorStop(.55,rg(c,.16));gr.addColorStop(1,rg(c,0));g.fillStyle=gr;g.fillRect(0,0,64,64);return SPR[k]=s}
D.glow=glow;
/* desenha um clarão em (x,y) */
D.lamp=(c,x,y,r,col_,a)=>{c.globalAlpha=a;c.drawImage(glow(col_),x-r,y-r,r*2,r*2)};
/* manchas grandes e lentas de cor (névoa) */
D.mist=(c,list)=>{for(const m of list){const t=S.t*m[5]+m[6],x=m[1]*S.W+Math.sin(t)*m[3]*.35,y=m[2]*S.H+Math.cos(t*.8)*m[4]*.3;
 c.globalAlpha=m[7]*S.k;c.drawImage(glow(col(m[0])),x-m[3],y-m[4],m[3]*2,m[4]*2)}c.globalAlpha=1};
const rr=D.rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
/* traço com brilho (duas passadas) e preenchimento suave — usados pelos símbolos */
D.st=c=>{const a=c.globalAlpha,w=c.lineWidth;c.globalAlpha=a*.2;c.lineWidth=w*5;c.stroke();c.globalAlpha=a;c.lineWidth=w;c.stroke()};
D.fl=(c,k)=>{const a=c.globalAlpha;c.globalAlpha=a*(k==null?.45:k);c.fill();c.globalAlpha=a};

/* ---------- formas das partículas ---------- */
const SH=D.SH;
const path=(c,f)=>{c.beginPath();f(c);c.fill()};
SH.dot=(c,p,a)=>{c.globalAlpha=a;const r=p.r;c.drawImage(glow(p.c),-r,-r,r*2,r*2)};
SH.core=(c,p,a)=>{c.globalAlpha=a;const r=p.r;c.drawImage(glow(p.c),-r*2,-r*2,r*4,r*4);c.fillStyle=rg(mix(p.c,[255,255,255],.75),1);c.beginPath();c.arc(0,0,r*.42,0,TAU);c.fill()};
SH.spark=(c,p,a)=>{c.globalAlpha=a;const r=p.r,k=r*.13;c.fillStyle=rg(p.c,1);c.beginPath();c.moveTo(0,-r);c.quadraticCurveTo(k,-k,r,0);c.quadraticCurveTo(k,k,0,r);c.quadraticCurveTo(-k,k,-r,0);c.quadraticCurveTo(-k,-k,0,-r);c.fill();
 c.globalAlpha=a*.5;c.drawImage(glow(p.c),-r*1.4,-r*1.4,r*2.8,r*2.8)};
SH.star=(c,p,a)=>{c.globalAlpha=a;c.fillStyle=rg(p.c,1);c.beginPath();for(let i=0;i<10;i++){const r=i%2?p.r*.45:p.r,t=-Math.PI/2+i*Math.PI/5;c.lineTo(Math.cos(t)*r,Math.sin(t)*r)}c.closePath();c.fill()};
SH.heart=(c,p,a)=>{c.globalAlpha=a;const r=p.r;c.fillStyle=rg(p.c,1);path(c,c=>{c.moveTo(0,r*.9);c.bezierCurveTo(-r*1.35,r*.1,-r*.9,-r*.95,0,-r*.35);c.bezierCurveTo(r*.9,-r*.95,r*1.35,r*.1,0,r*.9)})};
SH.leaf=(c,p,a)=>{c.globalAlpha=a;const r=p.r;c.fillStyle=rg(p.c,1);path(c,c=>{c.moveTo(0,-r);c.quadraticCurveTo(r*.95,-r*.25,0,r);c.quadraticCurveTo(-r*.95,-r*.25,0,-r)});
 c.strokeStyle=rg(mix(p.c,[0,0,0],.45),.7);c.lineWidth=Math.max(.6,r*.07);c.beginPath();c.moveTo(0,-r*.9);c.lineTo(0,r*.95);c.stroke()};
SH.petal=(c,p,a)=>{c.globalAlpha=a;const r=p.r;c.fillStyle=rg(p.c,1);path(c,c=>{c.moveTo(0,r);c.bezierCurveTo(r*.95,r*.3,r*.75,-r*.9,r*.12,-r*.8);c.lineTo(0,-r*.55);c.lineTo(-r*.12,-r*.8);c.bezierCurveTo(-r*.75,-r*.9,-r*.95,r*.3,0,r)})};
SH.diamond=(c,p,a)=>{c.globalAlpha=a;const r=p.r;c.fillStyle=rg(p.c,1);path(c,c=>{c.moveTo(0,-r*1.2);c.lineTo(r*.7,0);c.lineTo(0,r*1.2);c.lineTo(-r*.7,0)})};
SH.shard=(c,p,a)=>{c.globalAlpha=a;const r=p.r;c.fillStyle=rg(p.c,1);path(c,c=>{c.moveTo(0,-r*1.7);c.lineTo(r*.5,r*.7);c.lineTo(-r*.5,r*.7)})};
SH.drop=(c,p,a)=>{c.globalAlpha=a;const r=p.r;c.fillStyle=rg(p.c,1);path(c,c=>{c.moveTo(0,-r*1.5);c.bezierCurveTo(r*.9,-r*.1,r,r*.9,0,r);c.bezierCurveTo(-r,r*.9,-r*.9,-r*.1,0,-r*1.5)})};
SH.bubble=(c,p,a)=>{c.globalAlpha=a;const r=p.r;c.fillStyle=rg(p.c,.1);c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.lineWidth=Math.max(.8,r*.08);c.strokeStyle=rg(p.c,.95);c.stroke();
 c.strokeStyle=rg([255,255,255],.85);c.beginPath();c.arc(0,0,r*.7,Math.PI*1.1,Math.PI*1.45);c.stroke()};
SH.ring=(c,p,a,u)=>{c.globalAlpha=a;if(p.sq)c.scale(1,p.sq);c.lineWidth=(p.lw||3)*(1-u)+.6;c.strokeStyle=rg(p.c,1);c.beginPath();c.arc(0,0,p.r,0,TAU);c.stroke()};
SH.card=(c,p,a)=>{c.globalAlpha=a;const r=p.r,w=r*1.5,h=r*2.1;c.fillStyle=rg(mix(S.card,[255,255,255],S.dark?.82:.9),.92);rr(c,-w/2,-h/2,w,h,r*.18);c.fill();c.strokeStyle=rg(p.c,1);c.lineWidth=1;c.stroke();
 c.fillStyle=rg(p.c,1);c.font='700 '+((r*1.15)|0)+'px serif';c.textAlign='center';c.textBaseline='middle';c.fillText(p.ch||'♠',0,r*.04)};
SH.die=(c,p,a)=>{c.globalAlpha=a;const r=p.r,f=p.f||1;c.fillStyle=rg(mix(S.card,[255,255,255],.88),.95);rr(c,-r,-r,r*2,r*2,r*.3);c.fill();c.strokeStyle=rg(p.c,1);c.lineWidth=Math.max(1,r*.09);c.stroke();c.fillStyle=rg(p.c,1);
 const q=r*.5,P={1:[[0,0]],2:[[-q,-q],[q,q]],3:[[-q,-q],[0,0],[q,q]],4:[[-q,-q],[q,-q],[-q,q],[q,q]],5:[[-q,-q],[q,-q],[0,0],[-q,q],[q,q]],6:[[-q,-q],[q,-q],[-q,0],[q,0],[-q,q],[q,q]]};
 for(const [x,y] of P[f]){c.beginPath();c.arc(x,y,r*.16,0,TAU);c.fill()}};
SH.txt=(c,p,a)=>{c.globalAlpha=a;c.fillStyle=rg(p.c,1);c.font=(p.fw||400)+' '+((p.r*2)|0)+'px '+(p.ff||'serif');c.textAlign='center';c.textBaseline='middle';c.fillText(p.ch,0,0)};
SH.plus=(c,p,a)=>{c.globalAlpha=a;const r=p.r,w=r*.38;c.fillStyle=rg(p.c,1);rr(c,-r,-w/2,r*2,w,w/2);c.fill();rr(c,-w/2,-r,w,r*2,w/2);c.fill()};
SH.feather=(c,p,a)=>{c.globalAlpha=a;const r=p.r;c.fillStyle=rg(p.c,1);path(c,c=>{c.moveTo(0,r*1.5);c.bezierCurveTo(r*.95,r*.4,r*.85,-r*.8,0,-r*1.5);c.bezierCurveTo(-r*.55,-r*.4,-r*.45,r*.4,0,r*1.5)});
 c.strokeStyle=rg(mix(p.c,[255,255,255],.6),.9);c.lineWidth=Math.max(.7,r*.08);c.beginPath();c.moveTo(0,r*1.6);c.quadraticCurveTo(r*.1,0,0,-r*1.3);c.stroke()};
SH.scale=(c,p,a)=>{c.globalAlpha=a;const r=p.r;c.fillStyle=rg(p.c,.55);c.beginPath();c.arc(0,-r*.2,r,0,Math.PI);c.closePath();c.fill();c.strokeStyle=rg(mix(p.c,[255,255,255],.4),1);c.lineWidth=Math.max(.7,r*.1);c.stroke()};
SH.streak=(c,p,a)=>{c.globalAlpha=a;const l=Math.hypot(p.vx,p.vy)||1,k=(p.len||40)/l,gr=c.createLinearGradient(0,0,-p.vx*k,-p.vy*k);gr.addColorStop(0,rg(p.c,1));gr.addColorStop(1,rg(p.c,0));
 c.strokeStyle=gr;c.lineWidth=p.r;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(-p.vx*k,-p.vy*k);c.stroke();c.globalAlpha=a*.9;c.drawImage(glow(p.c),-p.r*2,-p.r*2,p.r*4,p.r*4)};
/* par de olhos que piscam e seguem o cursor */
SH.eyes=(c,p,a)=>{const r=p.r,sp=r*2.3,bl=((S.t*.8+p.ph)%5)<.2?.12:1,dx=S.x-p.x,dy=S.y-p.y,dl=Math.hypot(dx,dy)||1,ox=dx/dl*r*.2,oy=dy/dl*r*.12;
 for(const s of[-1,1]){const x=s*sp/2;c.globalAlpha=a*.6;c.drawImage(glow(p.c),x-r*2.2,-r*2.2,r*4.4,r*4.4);c.globalAlpha=a;c.fillStyle=rg(p.c,1);c.beginPath();c.moveTo(x-r,0);c.quadraticCurveTo(x,-r*.8*bl,x+r,0);c.quadraticCurveTo(x,r*.8*bl,x-r,0);c.fill();
  c.fillStyle=rg([0,0,0],.9);c.beginPath();c.ellipse(x+ox,oy,r*.13,r*.42*bl,0,0,TAU);c.fill()}};
SH.custom=(c,p,a,u)=>p.draw(c,p,a,u);

/* ---------- partículas ---------- */
function add(p,init){p.max=p.max||4;p.life=init?R(0,p.max*.85):0;p.a=p.a==null?1:p.a;p.r=p.r||3;p.rot=p.rot||0;p.vx=p.vx||0;p.vy=p.vy||0;p.c=col(p.c||S.ac);p.sh=p.sh||'dot';p.ph=p.ph==null?R(0,TAU):p.ph;
 if(p.L==null)p.L=0;PA.push(p);return p}
D.add=add;D.all=()=>PA;D.count=sh=>{let n=0;for(const p of PA)if(p.sh==sh)n++;return n};
D.burst=(n,f)=>{for(let i=0;i<n;i++){const p=f(i,n);if(p){p.L=1;if(p.fi==null)p.fi=0;add(p)}}};
function step(p,dt){
 p.life+=dt;if(p.life>=p.max){p.dead=1;if(p.die)p.die(p);return}
 if(p.step)p.step(p,dt,S);
 if(p.ax)p.vx+=p.ax*dt;if(p.ay)p.vy+=p.ay*dt;
 if(p.drag){const d=Math.pow(p.drag,dt*60);p.vx*=d;p.vy*=d}
 if(p.wob)p.x+=Math.sin(S.t*(p.wf||1.5)+p.ph)*p.wob*dt;
 if(p.wind)p.vx+=S.wind*p.wind*dt;
 if(p.pr&&S.has){const dx=p.x-S.x,dy=p.y-S.y,d2=dx*dx+dy*dy,rr_=p.pd||150;if(d2<rr_*rr_&&d2>1){const d=Math.sqrt(d2),f=(1-d/rr_)*Math.abs(p.pr)*dt*(p.pr>0?1:-1);p.vx+=dx/d*f;p.vy+=dy/d*f}}
 p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.vr)p.rot+=p.vr*dt;if(p.grow)p.r=Math.max(.1,p.r+p.grow*dt);
 if(p.amb&&(p.y<-90||p.y>S.H+90||p.x<-90||p.x>S.W+90))p.dead=1}
function draw(c,p){
 const u=p.life/p.max,fi=p.fi==null?.12:p.fi,fo=p.fo==null?.3:p.fo;let e=1;if(fi&&u<fi)e=u/fi;if(fo&&u>1-fo)e=Math.min(e,(1-u)/fo);
 const a=p.a*e*S.k*(p.tw?.62+.38*Math.sin(S.t*p.tw+p.ph):1);if(a<=.004)return;
 c.save();c.translate(p.x,p.y);if(p.rot)c.rotate(p.rot);c.globalCompositeOperation=(p.add&&S.dark)?'lighter':'source-over';
 (SH[p.sh]||SH.dot)(c,p,a,u);c.restore()}

/* ---------- ciclo de vida ---------- */
function mk(id,z){const c=document.createElement('canvas');c.id=id;c.setAttribute('aria-hidden','true');c.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:'+z+';display:none';document.body.appendChild(c);return c}
function size(){S.W=innerWidth;S.H=innerHeight;dpr=1;
 for(const[c,x]of[[cv,cx],[fv,fx]]){c.width=Math.round(S.W*dpr);c.height=Math.round(S.H*dpr);x.setTransform(dpr,0,0,dpr,0,0)}
 if(!S.has){S.rx=S.x=S.W*.72;S.ry=S.y=S.H*.38}}
function theme(){const cs=getComputedStyle(root),g=n=>col(cs.getPropertyValue(n).trim()||'#888');
 S.ac=g('--ac');S.ac2=g('--ac2');S.ink=g('--ink');S.mut=g('--mut');S.bg=g('--bg');S.card=g('--card');S.dark=root.dataset.theme!='light';S.k=S.dark?1:.82;
 for(const k in SPR)delete SPR[k]}
const target=()=>Math.round((G&&G.n||40)*S.q*(S.W<720?.55:1));
function fill(){PA=[];if(!G||S.frozen)return;const n=target();for(let i=0;i<n;i++){const p=G.amb&&G.amb(S,1);if(p){p.amb=1;add(p,1)}}}
function sigil(c){
 const f=D.SYM[S.id];if(!f||G.nosig)return;
 const m=S.W<760,r=Math.min(S.W,S.H)*(m?.36:.32),px=m?S.W*.5:S.W*.79,py=m?S.H*.4:S.H*.47,ax=S.x/S.W-.5,ay=S.y/S.H-.5;
 S.sx=px-ax*30;S.sy=py-ay*22;S.sr=r;
 c.save();c.translate(S.sx,S.sy);const sc=1+Math.sin(S.t*.7)*.012+S.pulse*.06;c.scale(sc,sc);
 c.lineCap='round';c.lineJoin='round';c.lineWidth=Math.max(1.3,r*.018);c.strokeStyle=rg(S.ac,1);c.fillStyle=rg(S.ac,1);
 c.globalAlpha=(S.dark?.36:.26)*(G.sa||1)+S.pulse*.18;c.globalCompositeOperation=S.dark?'lighter':'source-over';
 f(c,r,S,S.t);c.restore()}
function render(dt){
 cx.clearRect(0,0,S.W,S.H);cx.save();
 if(S.shake>.3)cx.translate(R(-1,1)*S.shake,R(-1,1)*S.shake);
 if(G.bg){cx.save();G.bg(cx,S);cx.restore()}
 sigil(cx);
 if(S.has&&!G.noaura){cx.save();cx.globalCompositeOperation=S.dark?'lighter':'source-over';cx.globalAlpha=(S.dark?.13:.09)+S.pulse*.12;cx.drawImage(glow(S.ac),S.x-260,S.y-260,520,520);cx.restore()}
 cx.restore();
 fx.clearRect(0,0,S.W,S.H);
 if(!S.frozen){for(const p of PA)draw(p.L?fx:cx,p)}
 if(S.fxc&&G.fg&&!S.frozen){fx.save();G.fg(fx,S);fx.restore()}}
function frame(ts){
 raf=0;if(!S.on||document.hidden)return;
 const dt=Math.min(.05,(ts-last)/1000||.016);last=ts;
 const v=document.getElementById('vtt');if(v&&!v.hidden){cx.clearRect(0,0,S.W,S.H);fx.clearRect(0,0,S.W,S.H);raf=requestAnimationFrame(frame);return}
 try{
 S.t+=dt;S.dt=dt;
 const k=1-Math.exp(-dt*12);S.x+=(S.rx-S.x)*k;S.y+=(S.ry-S.y)*k;S.spd=S.mv/dt;
 S.wind=Math.sin(S.t*.23)*26+Math.sin(S.t*.071+1)*40;
 S.pulse*=Math.exp(-dt*2.6);S.shake*=Math.exp(-dt*7);
 if(G.tick)G.tick(S,dt);
 if(S.fxc&&G.trail&&S.mv>2){G.trail(S,S.rx,S.ry,S.spd)}
 S.mv=0;
 /* ambiente: mantém o número de partículas */
 let na=0;for(const p of PA)if(p.amb)na++;const tg=target();let sp=0;
 while(na<tg&&sp<2){const p=G.amb&&G.amb(S,0);if(!p)break;p.amb=1;add(p);na++;sp++}
 if(na>tg+4){let x=na-tg;for(const p of PA)if(p.amb&&x-->0)p.dead=1}
 for(const p of PA)step(p,dt);PA=PA.filter(p=>!p.dead);
 if(PA.length>700)PA.splice(0,PA.length-700);
 render(dt);
 }catch(e){if(!frame.err){frame.err=1;console.error('[deuses-fx]',e)}}
 /* qualidade adaptativa */
 ft+=((dt*1000)-ft)*.05;if(++ftN>90){ftN=0;if(ft>27&&S.q>.35)S.q=Math.max(.35,S.q-.2);else if(ft<18.5&&S.q<1)S.q=Math.min(1,S.q+.1)}
 raf=requestAnimationFrame(frame)}
function loop(){if(!raf&&S.on&&!S.frozen&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame)}}
function still(){if(!S.on||!G)return;cancelAnimationFrame(raf);raf=0;S.t=S.t||3;requestAnimationFrame(()=>{S.dt=.016;render(0)})}

function sync(){
 const sk=root.dataset.skin||'',id=sk.indexOf('deus-')==0?sk.slice(5):null,g=id&&D.GOD[id];
 if(!g){S.on=0;G=null;S.id=null;cancelAnimationFrame(raf);raf=0;if(cv){cv.style.display=fv.style.display='none';cv.width=cv.height=fv.width=fv.height=0;PA=[];for(const k in SPR)delete SPR[k]}root.removeAttribute('data-fx');return}
 if(!cv){cv=mk('dz-bg',-1);fv=mk('dz-fg',4);cx=cv.getContext('2d');fx=fv.getContext('2d');size()}
 if(!cv.width)size();
 const novo=id!=S.id;S.id=id;G=g;S.on=1;
 S.fxc=root.dataset.fxc!='off';
 S.frozen=(root.dataset.anim=='off'||root.dataset.vtt)?1:0; /* data-anim já considera o "reduzir movimento" do sistema (js/temas.js): só o botão Animações manda */
 theme();cv.style.display='block';fv.style.display=S.fxc?'block':'none';root.dataset.fx='on';
 if(novo){PA=[];S.pulse=S.shake=0;S.q=1;if(G.init)G.init(S)}
 if(novo||S.frozen||!PA.length)fill();
 if(S.frozen){cancelAnimationFrame(raf);raf=0;still()}else{loop()}}

/* ---------- ponteiro ---------- */
const HOT='button,a,input,select,textarea,summary,.item,.card,[data-nav],[role=button]';
addEventListener('pointermove',e=>{if(!S.on)return;S.mv+=Math.hypot(e.clientX-S.rx,e.clientY-S.ry);S.rx=e.clientX;S.ry=e.clientY;if(!S.has){S.has=1;S.x=S.rx;S.y=S.ry}
 const t=e.target;S.hot=!!(t&&t.closest&&t.closest(HOT))},{passive:true});
addEventListener('pointerdown',e=>{if(!S.on||S.frozen)return;S.rx=e.clientX;S.ry=e.clientY;if(!S.has){S.has=1;S.x=S.rx;S.y=S.ry}S.down=1;
 const t=e.target;if(t&&t.closest&&t.closest('#vtt'))return;
 const n=performance.now();if(n-burstT<140)return;burstT=n;S.pulse=Math.min(1,S.pulse+.8);
 if(S.fxc&&G.burst)G.burst(S,e.clientX,e.clientY,e)},{passive:true});
addEventListener('pointerup',()=>{S.down=0},{passive:true});
addEventListener('pointerleave',()=>{S.hot=0});
let rz=0;addEventListener('resize',()=>{if(!cv||!S.on)return;clearTimeout(rz);rz=setTimeout(()=>{size();if(S.frozen){still()}else if(S.on){fill()}},120)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else loop()});
new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-skin','data-theme','data-anim','data-fxc','data-vtt']});
D.sync=sync;
/* o motor só inicia depois que os deuses (js/deuses-efeitos.js) foram registrados */
D.start=()=>{sync()};
})();
