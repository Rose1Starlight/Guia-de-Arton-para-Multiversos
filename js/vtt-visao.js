/* =====================================================================
   🌫️ VTT — VISÃO E MAPA (js/vtt-visao.js · css/vtt-combate.css)
   Recursos inspirados no Foundry VTT e no Roll20, só para o mestre editar (jogadores veem o resultado):
   • 🌫️ Névoa de guerra: o mestre revela/oculta áreas (retângulo, círculo ou polígono); opcional visão dinâmica.
   • 🧱 Paredes, 🚪 portas (clique abre/fecha), 🪟 janelas (bloqueiam passagem, não a visão) e portas secretas.
     Paredes e portas fechadas bloqueiam o movimento dos jogadores.
   • 💡 Luzes (tocha, lanterna, magia Luz) com raio forte + penumbra; "cena escura"; visão no escuro por token.
   • ✏️ Desenho livre, linha, retângulo, círculo, seta e texto; 📌 notas fixadas no mapa (com imagem);
     🪑 objetos (tiles) sobre o mapa; 🟫 terreno difícil (custo de movimento).
   Tudo é guardado na própria cena (jsonb do vtt_cenas): C.par, C.luz, C.nev, C.des, C.pin, C.til, C.reg.
   Carrega DEPOIS de vtt-combate.js.
   ===================================================================== */
(()=>{
if(typeof VT=='undefined'||typeof vtLigaCanvas!='function'||!window.VX||!VX.janela)return;
const esc2=VX.esc,num=VX.num,gmI=VX.gm,L=VX.lista,uid=VX.uid;
const edita=()=>gmI()&&!VX.previa;
const ST={par:{t:'p',del:false,lapis:false},luz:{r:9,d:9,cor:'#ffd9a0',i:100},nev:{forma:'r',acao:1},des:{forma:'l',cor:'#ff4d4d',w:3,fill:false,del:false},pin:{},til:{src:'',w:2},reg:{c:2,cor:'#9a6a2b',n:'Terreno difícil'}};
const FERR=[['par','🧱','Paredes e portas'],['luz','💡','Luzes'],['nev','🌫️','Névoa de guerra'],['des','✏️','Desenhar'],['pin','📌','Notas no mapa'],['til','🪑','Objetos'],['reg','🟫','Terreno difícil']];
const FIDS=FERR.map(f=>f[0]);
const sn=(p,e)=>e&&e.shiftKey?{x:Math.round(p.x*100)/100,y:Math.round(p.y*100)/100}:{x:Math.round(p.x*2)/2,y:Math.round(p.y*2)/2};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const mesh=()=>VT.cena;
const COR=/^#[0-9a-f]{6}$/i;
const okCor=(c,d)=>COR.test(c)?c:d;

/* ---------- geometria ---------- */
function interSeg(a,b,c,d){const r={x:b.x-a.x,y:b.y-a.y},s={x:d.x-c.x,y:d.y-c.y},den=r.x*s.y-r.y*s.x;if(Math.abs(den)<1e-9)return false;
 const t=((c.x-a.x)*s.y-(c.y-a.y)*s.x)/den,u=((c.x-a.x)*r.y-(c.y-a.y)*r.x)/den;return t>1e-6&&t<1-1e-6&&u>=0&&u<=1}
function distSeg(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy;let t=l2?((p.x-a.x)*dx+(p.y-a.y)*dy)/l2:0;t=Math.max(0,Math.min(1,t));return Math.hypot(p.x-(a.x+t*dx),p.y-(a.y+t*dy))}
const bloqMov=w=>w.t=='p'||w.t=='j'||((w.t=='d'||w.t=='s')&&!w.ab);
const bloqVis=w=>w.t=='p'||((w.t=='d'||w.t=='s')&&!w.ab);
/* mestre atravessa paredes? Ligado por padrão; desligado, ele é barrado como os jogadores (para testar as paredes). Fica salvo no aparelho. */
let gmAtrav=true;try{gmAtrav=localStorage.getItem('vtt-gm-atravessa')!=='0'}catch(e){}
VX.gmAtravessa=()=>gmAtrav;
VX.colide=(a,b)=>(mesh().par||[]).some(w=>bloqMov(w)&&(interSeg(a,b,w.a,w.b)||distSeg(b,w.a,w.b)<.02));   /* também barra parar em cima da parede (senão atravessa em dois passos) */
/* polígono de visão a partir de (ox,oy), limitado a um quadrado de lado 2R */
const CACHE=new Map();
function visPoly(ox,oy,R,segs){const key=ox+','+oy+','+R;let c=CACHE.get(key);if(c)return c;
 const x0=ox-R,x1=ox+R,y0=oy-R,y1=oy+R,S=[],ang=[],pontas=new Set();
 const ponta=(x,y)=>{const k=x+','+y;if(pontas.has(k))return;pontas.add(k);const a=Math.atan2(y-oy,x-ox);ang.push(a-1e-4,a,a+1e-4)};   /* paredes encadeadas dividem as pontas: cada canto gera raios uma vez só */
 const junta=(ax,ay,bx,by)=>{S.push(ax,ay,bx-ax,by-ay);ponta(ax,ay);ponta(bx,by)};
 segs.L.forEach(s=>{if(Math.max(s.a.x,s.b.x)<x0||Math.min(s.a.x,s.b.x)>x1||Math.max(s.a.y,s.b.y)<y0||Math.min(s.a.y,s.b.y)>y1)return;junta(s.a.x,s.a.y,s.b.x,s.b.y)});
 junta(x0,y0,x1,y0);junta(x1,y0,x1,y1);junta(x1,y1,x0,y1);junta(x0,y1,x0,y0);
 ang.sort((p,q)=>p-q);const V=Float64Array.from(S),n=V.length,pts=[];
 for(let j=0;j<ang.length;j++){const dx=Math.cos(ang[j]),dy=Math.sin(ang[j]);let tm=Infinity;
  for(let i=0;i<n;i+=4){const sx=V[i+2],sy=V[i+3],den=dx*sy-dy*sx;if(den<1e-9&&den>-1e-9)continue;
   const qx=V[i]-ox,qy=V[i+1]-oy,t=(qx*sy-qy*sx)/den;if(t<0||t>=tm)continue;const u=(qx*dy-qy*dx)/den;if(u>=-1e-9&&u<=1+1e-9)tm=t}
  if(tm<Infinity)pts.push({x:ox+dx*tm,y:oy+dy*tm})}
 if(CACHE.size>400)CACHE.clear();CACHE.set(key,pts);return pts}
let sigPar='';
function segsVis(){const C=mesh(),W=(C.par||[]).filter(bloqVis),sig=W.map(w=>w.a.x+':'+w.a.y+':'+w.b.x+':'+w.b.y).join('|');if(sig!==sigPar){sigPar=sig;CACHE.clear()}return{L:W,sig}}

/* =====================================================================
   NÉVOA, LUZ E VISÃO (canvas próprio por cima do mapa)
   ===================================================================== */
const CV={};
const cvs=(k,w,h)=>{let c=CV[k];if(!c)c=CV[k]=document.createElement('canvas');if(c.width!=w||c.height!=h){c.width=w;c.height=h}return c};
function ov(){let o=$('vxfog');if(o)return o;const t=$('vtt');if(!t)return null;o=document.createElement('canvas');o.id='vxfog';t.appendChild(o);return o}
const fontes=()=>{const eu=typeof vtMe=='function'?vtMe():null,m=gmI()||!!VT.esp||!!(window.VX&&VX.previa);   /* espectador e “ver como jogador” veem o que o conjunto dos jogadores vê */
 return vtToks().filter(t=>t.vz||(VT.cid?(m?!!t.owner:(!!eu&&t.owner==eu)):!!t.char))};
const luzes=()=>{const C=mesh(),A=(C.luz||[]).filter(l=>l.on!==false).map(l=>({x:l.x,y:l.y,r:l.r,d:l.d,cor:l.cor,i:l.i}));
 vtToks().forEach(t=>{if(t.luz&&(t.luz.r>0||t.luz.d>0)&&(!t.oculto||VT.gm))A.push({x:t.x+t.tam/2,y:t.y+t.tam/2,r:t.luz.r,d:t.luz.d,cor:t.luz.cor,i:t.luz.i})});return A.map(l=>({x:l.x,y:l.y,r:Math.max(0,l.r)/C.m,d:Math.max(0,l.d)/C.m,cor:okCor(l.cor,'#ffd9a0'),i:Math.max(.1,Math.min(2,num(l.i,100)/100))}))};
function polyPath(g,pts,X,Y){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(X(p.x),Y(p.y)):g.moveTo(X(p.x),Y(p.y)));g.closePath()}
function formaPath(g,o,X,Y,S){g.beginPath();
 if(o.t=='r'){g.rect(X(o.x),Y(o.y),o.w*S,o.h*S)}
 else if(o.t=='c'){g.arc(X(o.x),Y(o.y),o.r*S,0,7)}
 else if(o.t=='p'){for(let i=0;i<o.pts.length;i+=2)i?g.lineTo(X(o.pts[i]),Y(o.pts[i+1])):g.moveTo(X(o.pts[i]),Y(o.pts[i+1]));g.closePath()}}
/* ---------- 🧠 memória da névoa: o que já foi visto fica “lembrado” (meio escuro) em vez de voltar ao preto ----------
   Só vale com visão dinâmica ligada e N.mem !== false. Guarda um mapa em baixa resolução (6 px por casa, de −60 a 180 casas)
   por cena, no navegador de cada pessoa (localStorage arton_fogmem_<mesa>_<cena>); cada jogador lembra o que os próprios tokens viram. */
const MEM={k:6,x0:-60,y0:-60,n:240,c:null,key:'',dirty:false,tm:0,ver:0,ger:0};
const memOn=N=>!!(N&&N.din&&N.mem!==false);
/* já: ao fechar a página grava na hora; no resto do tempo o PNG é gerado sem travar a tela (toBlob) */
function salvaMem(ja){if(!MEM.c||!MEM.dirty)return;MEM.dirty=false;const key=MEM.key,ger=MEM.ger,grava=u=>{if(ger!==MEM.ger)return;try{localStorage.setItem(key,u)}catch(e){}};
 try{if(ja===true)return grava(MEM.c.toDataURL('image/png'));MEM.c.toBlob(b=>{if(!b)return;const f=new FileReader();f.onload=()=>grava(f.result);f.readAsDataURL(b)},'image/png')}catch(e){}}
function memCanvas(){const key='arton_fogmem_'+(VT.cid||'local')+'_'+(typeof vtVerId=='function'?vtVerId():'c0');if(MEM.c&&MEM.key==key)return MEM.c;
 salvaMem();MEM.key=key;const c=document.createElement('canvas');c.width=c.height=MEM.n*MEM.k;MEM.c=c;
 try{const u=localStorage.getItem(key);if(u){const im=new Image();im.onload=()=>{if(MEM.c===c){c.getContext('2d').drawImage(im,0,0);MEM.ver++;try{vtDraw()}catch(e){}}};im.src=u}}catch(e){}
 return c}
function memAcum(T,r,S){const c=memCanvas(),g=c.getContext('2d'),k=MEM.k;g.globalCompositeOperation='source-over';
 g.drawImage(T,0,0,T.width,T.height,((-VT.px)/S-MEM.x0)*k,((-VT.py)/S-MEM.y0)*k,(r.width/S)*k,(r.height/S)*k);MEM.dirty=true;clearTimeout(MEM.tm);MEM.tm=setTimeout(salvaMem,6000)}
function memAplica(fg,r,d,S){const c=memCanvas();fg.save();fg.setTransform(d,0,0,d,0,0);fg.globalCompositeOperation='destination-out';fg.globalAlpha=.55;
 fg.drawImage(c,MEM.x0*S+VT.px,MEM.y0*S+VT.py,MEM.n*S,MEM.n*S);fg.restore()}
function memEsquece(){const c=memCanvas();MEM.ver++;MEM.ger++;c.getContext('2d').clearRect(0,0,c.width,c.height);MEM.dirty=false;try{localStorage.removeItem(MEM.key)}catch(e){}}
VX.fogMem={esquece:memEsquece,ligada:()=>memOn(mesh().nev)};
addEventListener('pagehide',()=>salvaMem(true));
/* A névoa/luz só é recalculada quando algo que aparece nela muda (câmera, paredes, luzes, tokens que enxergam, opções).
   Nos outros redesenhos (animações, seleção, chat, iniciativa…) o canvas #vxfog e o brilho guardado são reaproveitados. */
let feito='';
const qual=()=>typeof vtQual=='function'?vtQual():'alta';
addEventListener('visibilitychange',()=>{feito=''});
function tinge(cv){const T=CV.Tn;if(!T)return;const m=cv.getContext('2d');m.save();m.setTransform(1,0,0,1,0,0);
 /* no celular e no modo leve, cor normal: o "overlay" sumia com a câmera afastada e pesa mais */
 m.globalCompositeOperation=qual()=='leve'||matchMedia('(pointer:coarse)').matches?'source-over':'overlay';m.drawImage(T,0,0,cv.width,cv.height);m.restore()}
function pintaFog(){const o=ov(),cv=$('vtcv');if(!o)return;if(!VT.open||!cv){o.style.display='none';feito='';return}
 const C=mesh(),N=C&&C.nev;if(!N||!N.on){o.style.display='none';feito='';return}
 const r=cv.getBoundingClientRect(),q=qual(),dm=vtDpr(),d=q=='alta'?dm:q=='media'?Math.min(dm,1):.5,   /* resolução da névoa: as bordas são suaves, não precisa da resolução da tela */
  W=Math.round(r.width*d),H=Math.round(r.height*d);
 o.style.display='';o.style.left=r.left+'px';o.style.top=r.top+'px';o.style.width=r.width+'px';o.style.height=r.height+'px';
 const S=vtS(),X=x=>x*S+VT.px,Y=y=>y*S+VT.py,mestre=edita(),segs=segsVis(),LZ=luzes(),fs=N.din?fontes():[];
 if(memOn(N))memCanvas();
 const sig=[q,W,H,r.width,r.height,S,VT.px,VT.py,C.m,mestre,!!N.din,!!N.esc,N.eo,memOn(N)&&MEM.key+MEM.ver,JSON.stringify(N.ops||[]),segs.sig,JSON.stringify(LZ),fs.map(t=>[t.x,t.y,t.tam,t.vs].join()).join(';')].join('#');
 if(sig===feito){if(N.esc)tinge(cv);return}
 if(o.width!=W||o.height!=H){o.width=W;o.height=H}
 o.style.opacity=1;   /* a escuridão vale por inteiro também para o mestre; só a névoa (F) é semitransparente para ele */
 const g=o.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,r.width,r.height);
 const F=cvs('F',W,H),fg=F.getContext('2d');fg.setTransform(d,0,0,d,0,0);fg.globalCompositeOperation='source-over';fg.clearRect(0,0,r.width,r.height);fg.fillStyle='#000';fg.fillRect(0,0,r.width,r.height);
 (N.ops||[]).forEach(op=>{fg.globalCompositeOperation=op.op?'destination-out':'source-over';fg.fillStyle='#000';formaPath(fg,op,X,Y,S);fg.fill()});
 fg.globalCompositeOperation='source-over';
 /* luzes fora da tela não custam nada */
 const naTela=N.esc?LZ.filter(l=>{const R=l.r+l.d;return R>0&&X(l.x+R)>0&&X(l.x-R)<r.width&&Y(l.y+R)>0&&Y(l.y-R)<r.height}):[];
 /* disco com degradê, recortado pelas paredes. A luz é um CÍRCULO: o polígono de visão é um quadrado de lado 2R */
 const disco=(c,x,y,R,paradas,antes)=>{c.save();polyPath(c,visPoly(x,y,R,segs),X,Y);c.clip();if(antes)antes();
  const gr=c.createRadialGradient(X(x),Y(y),0,X(x),Y(y),R*S);paradas.forEach(p=>gr.addColorStop(p[0],p[1]));c.fillStyle=gr;c.beginPath();c.arc(X(x),Y(y),R*S,0,7);c.fill();c.restore()};
 const visao=t=>Math.max(1.1,(+t.vs||0)/C.m),escuro=[[0,'rgba(255,255,255,1)'],[.8,'rgba(255,255,255,1)'],[1,'rgba(255,255,255,0)']];
 let Lm=null;
 if(N.esc){Lm=cvs('Lm',W,H);const lg=Lm.getContext('2d');lg.setTransform(d,0,0,d,0,0);lg.globalCompositeOperation='source-over';lg.clearRect(0,0,r.width,r.height);
  naTela.forEach(l=>{const R=l.r+l.d,a='rgba(255,255,255,'+Math.min(1,l.i)+')';disco(lg,l.x,l.y,R,[[0,a],[Math.max(0,Math.min(.999,l.r/R)),a],[1,'rgba(255,255,255,0)']])})}
 /* máscara do que NÃO escurece: luzes + a visão (visão no escuro; mín. 1,1 casa) de cada token-fonte, com paredes bloqueando */
 let Ld=Lm;
 if(N.esc&&fs.length){Ld=cvs('Ld',W,H);const dg=Ld.getContext('2d');dg.setTransform(1,0,0,1,0,0);dg.globalCompositeOperation='source-over';dg.clearRect(0,0,W,H);dg.drawImage(Lm,0,0);dg.setTransform(d,0,0,d,0,0);
  fs.forEach(t=>disco(dg,t.x+t.tam/2,t.y+t.tam/2,visao(t),escuro))}
 if(N.din){
  if(fs.length){const A=cvs('A',W,H),ag=A.getContext('2d');ag.setTransform(d,0,0,d,0,0);ag.globalCompositeOperation='source-over';ag.clearRect(0,0,r.width,r.height);
   /* A = o que o grupo enxerga. Em cena escura: (linha de visão) ∩ (luz ou visão no escuro), desenhado direto, sem canvases intermediários */
   fs.forEach(t=>{const cx=t.x+t.tam/2,cy=t.y+t.tam/2,pts=visPoly(cx,cy,80,segs);
    if(!N.esc){ag.fillStyle='#fff';polyPath(ag,pts,X,Y);ag.fill();return}
    ag.save();polyPath(ag,pts,X,Y);ag.clip();ag.setTransform(1,0,0,1,0,0);ag.drawImage(Lm,0,0);ag.setTransform(d,0,0,d,0,0);disco(ag,cx,cy,visao(t),escuro);ag.restore()});
   if(memOn(N)){memAcum(A,r,S);memAplica(fg,r,d,S)}
   fg.setTransform(1,0,0,1,0,0);fg.globalCompositeOperation='destination-out';fg.drawImage(A,0,0);fg.globalCompositeOperation='source-over';fg.setTransform(d,0,0,d,0,0)}
  else if(mestre){fg.globalCompositeOperation='destination-out';fg.fillStyle='#000';fg.fillRect(0,0,r.width,r.height);fg.globalCompositeOperation='source-over'}}   // mestre sem tokens-fonte: sem névoa; jogador sem token: tudo escuro
 /* cena escura: escurece o que está visível mas sem luz */
 if(N.esc){g.save();const eo=N.eo==null||!isFinite(+N.eo)?50:Math.max(0,Math.min(100,+N.eo));g.fillStyle='rgba(4,6,30,'+(eo/100)+')';g.fillRect(0,0,r.width,r.height);g.globalCompositeOperation='destination-out';g.setTransform(1,0,0,1,0,0);g.drawImage(Ld,0,0);g.restore();g.setTransform(d,0,0,d,0,0)}
 /* brilho colorido das luzes: entra no PRÓPRIO mapa (#vtcv), que tinge e realça sem apagar o contraste. Fica guardado em Tn para os próximos quadros. */
 if(N.esc){const T=cvs('Tn',W,H),tg=T.getContext('2d');tg.setTransform(d,0,0,d,0,0);tg.clearRect(0,0,r.width,r.height);
  const [a0,a1]=q=='leve'||matchMedia('(pointer:coarse)').matches?[0x48,0x30]:[0x77,0x50];
  naTela.forEach(l=>{const R=l.r+l.d,hx=a=>Math.min(255,Math.round(a*l.i)).toString(16).padStart(2,'0');disco(tg,l.x,l.y,R,[[0,l.cor+hx(a0)],[Math.max(0,Math.min(.999,l.r/R)),l.cor+hx(a1)],[1,l.cor+'00']])});
  tinge(cv)}
 /* mestre: a névoa semitransparente não cobre o que está aceso */
 if(mestre&&Lm){fg.save();fg.setTransform(1,0,0,1,0,0);fg.globalCompositeOperation='destination-out';fg.drawImage(Lm,0,0);fg.restore()}
 g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=mestre?.5:1;g.drawImage(F,0,0);g.restore();
 feito=sig}
const d0=window.vtDraw;
let lastEd=null;
/* na prévia, explica a tela preta quando nenhum token enxerga */
function avisaPrevia(){const b=$('vxprev');if(!b||b.hidden)return;const N=(mesh()||{}).nev,cego=!!(N&&N.on&&N.din&&!fontes().length);
 const t=cego?'👁 Prévia: nenhum token de jogador para enxergar (defina o “Dono” do token) — clique para voltar':'👁 Vendo como jogador — clique para voltar ao mestre';if(b.textContent!=t)b.textContent=t}
window.vtDraw=function(){const x=d0.apply(this,arguments);try{avisaPrevia();const e=edita();if(e!==lastEd){lastEd=e;if(window.VX&&VX.atualizaBotoes)VX.atualizaBotoes()}pintaFog()}catch(er){}return x};

/* =====================================================================
   DESENHO NO MAPA (ganchos do vtt-combate.js)
   ===================================================================== */
const TIPOS_PAR={p:['Parede','#f2f2f2'],d:['Porta','#c98a3d'],j:['Janela','#5fb8ff'],s:['Porta secreta','#b777ff']};
const verParedes=()=>edita()&&(FIDS.includes(VT.fer)&&VT.fer=='par'||ST.mostraPar);
function desenhaDes(g,o,X,Y,S){g.save();g.strokeStyle=okCor(o.cor,'#ff4d4d');g.fillStyle=okCor(o.cor,'#ff4d4d')+'44';g.lineWidth=Math.max(1,(o.w||3)*Math.min(1.6,Math.max(.6,S/50)));g.lineCap='round';g.lineJoin='round';
  if(o.t=='l'){g.beginPath();for(let i=0;i<o.pts.length;i+=2)i?g.lineTo(X(o.pts[i]),Y(o.pts[i+1])):g.moveTo(X(o.pts[i]),Y(o.pts[i+1]));g.stroke()}
  else if(o.t=='n'){g.beginPath();g.moveTo(X(o.a.x),Y(o.a.y));g.lineTo(X(o.b.x),Y(o.b.y));g.stroke()}
  else if(o.t=='s'){const ax=X(o.a.x),ay=Y(o.a.y),bx=X(o.b.x),by=Y(o.b.y),an=Math.atan2(by-ay,bx-ax),h=10+g.lineWidth*2;g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();g.beginPath();g.moveTo(bx,by);g.lineTo(bx-h*Math.cos(an-.45),by-h*Math.sin(an-.45));g.lineTo(bx-h*Math.cos(an+.45),by-h*Math.sin(an+.45));g.closePath();g.fillStyle=g.strokeStyle;g.fill()}
  else if(o.t=='r'){const x=X(Math.min(o.a.x,o.b.x)),y=Y(Math.min(o.a.y,o.b.y)),w=Math.abs(o.b.x-o.a.x)*S,h=Math.abs(o.b.y-o.a.y)*S;if(o.f)g.fillRect(x,y,w,h);g.strokeRect(x,y,w,h)}
  else if(o.t=='o'){const R=dist(o.a,o.b)*S;g.beginPath();g.arc(X(o.a.x),Y(o.a.y),R,0,7);if(o.f)g.fill();g.stroke()}
  else if(o.t=='x'){g.font=`700 ${Math.max(10,(o.w||3)*5*Math.min(1.6,Math.max(.6,S/50)))}px sans-serif`;g.fillStyle=okCor(o.cor,'#ff4d4d');g.strokeStyle='#000';g.lineWidth=3;g.textAlign='left';g.textBaseline='middle';g.strokeText(o.txt||'',X(o.a.x),Y(o.a.y));g.fillText(o.txt||'',X(o.a.x),Y(o.a.y))}
  g.restore()
}
VX.desenhaDes=desenhaDes;
VX.hookBaixo((g,S,X,Y,r,C)=>{
 /* terreno difícil (visível a todos) */
 (C.reg||[]).forEach(z=>{g.save();g.fillStyle=okCor(z.cor,'#9a6a2b')+'44';g.fillRect(X(z.x),Y(z.y),z.w*S,z.h*S);g.strokeStyle=okCor(z.cor,'#9a6a2b');g.setLineDash([6,4]);g.lineWidth=1.5;g.strokeRect(X(z.x),Y(z.y),z.w*S,z.h*S);
  g.clip();g.beginPath();g.strokeStyle=okCor(z.cor,'#9a6a2b')+'88';const st=14;for(let k=-z.h*S;k<z.w*S;k+=st){g.moveTo(X(z.x)+k,Y(z.y)+z.h*S);g.lineTo(X(z.x)+k+z.h*S,Y(z.y))}g.stroke();g.restore();
  if(S>=24&&z.n){g.save();g.font='700 10px sans-serif';g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=3;g.textAlign='left';g.strokeText(`${z.n} ×${z.c}`,X(z.x)+4,Y(z.y)+12);g.fillText(`${z.n} ×${z.c}`,X(z.x)+4,Y(z.y)+12);g.restore()}});
 /* objetos (tiles) */
 (C.til||[]).forEach(t=>{if(t.oc&&!VT.gm)return;const u=typeof vtSrc=='function'?vtSrc(t.src):t.src,im=typeof vtImg=='function'?vtImg(u):null;if(!im||!im.complete||!im.naturalWidth)return;
  const w=t.w*S,h=w*im.naturalHeight/im.naturalWidth;g.save();g.globalAlpha=t.oc?.5:1;g.translate(X(t.x)+w/2,Y(t.y)+h/2);g.rotate((t.rot||0)*Math.PI/180);g.drawImage(im,-w/2,-h/2,w,h);g.restore();
  if(VT.fer=='til'&&edita()&&ST.til.sel==t.id){g.save();g.strokeStyle='#00d0ff';g.setLineDash([6,4]);g.lineWidth=2;g.strokeRect(X(t.x),Y(t.y),w,h);g.fillStyle='#00d0ff';g.fillRect(X(t.x)+w-6,Y(t.y)+h-6,12,12);g.restore()}});
 /* desenhos */
 (C.des||[]).forEach(o=>desenhaDes(g,o,X,Y,S))});
const pre={};   // pré-visualizações enquanto o mestre arrasta
VX.hookAlto((g,S,X,Y,r,C)=>{const ed=edita();
 /* paredes (só o mestre, com a ferramenta ou a opção ligada) e portas (todos) */
 (C.par||[]).forEach(w=>{const a={x:X(w.a.x),y:Y(w.a.y)},b={x:X(w.b.x),y:Y(w.b.y)},cx=(a.x+b.x)/2,cy=(a.y+b.y)/2,ver=ed&&(VT.fer=='par'||ST.mostraPar);
  if((w.t=='p'||w.t=='j')&&!ver)return;
  if(w.t=='s'&&!ed)return;
  g.save();g.lineCap='round';
  if(w.t=='p'){g.strokeStyle='#f2f2f2';g.lineWidth=3;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();g.strokeStyle='#000';g.lineWidth=1;g.stroke()}
  else if(w.t=='j'){g.strokeStyle='#5fb8ff';g.lineWidth=3;g.setLineDash([2,4]);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}
  else{const cor=w.t=='s'?'#b777ff':'#c98a3d';g.strokeStyle=w.ab?'#6fd08c':cor;g.lineWidth=w.ab?2:4;if(w.ab)g.setLineDash([5,4]);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
   g.setLineDash([]);g.font='13px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(8,8,20,.8)';g.beginPath();g.arc(cx,cy,9,0,7);g.fill();g.fillStyle='#fff';g.fillText(w.ab?'🔓':'🚪',cx,cy+1)}
  g.restore()});
 /* luzes (editor) */
 if(ed&&VT.fer=='luz')(C.luz||[]).forEach(l=>{const x=X(l.x),y=Y(l.y);g.save();g.strokeStyle=okCor(l.cor,'#ffd9a0');g.setLineDash([4,4]);g.beginPath();g.arc(x,y,l.r/C.m*S,0,7);g.stroke();g.beginPath();g.arc(x,y,(l.r+l.d)/C.m*S,0,7);g.globalAlpha=.5;g.stroke();g.globalAlpha=1;g.setLineDash([]);g.font='16px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(l.on===false?'🌑':'💡',x,y);g.restore()});
 /* pinos */
 (C.pin||[]).forEach(p=>{if(!ed&&!p.rev)return;const x=X(p.x),y=Y(p.y);g.save();g.globalAlpha=p.rev||!ed?1:.6;g.font='20px sans-serif';g.textAlign='center';g.textBaseline='bottom';g.fillText('📌',x,y+4);
  if(p.tit&&S>=26){g.font='700 11px sans-serif';g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=3;g.textBaseline='top';g.strokeText(p.tit,x,y+6);g.fillText(p.tit,x,y+6)}g.restore()});
 /* pré-visualizações */
 if(pre.tra){g.save();g.strokeStyle='#ffd24a';g.lineWidth=2.5;g.beginPath();pre.tra.forEach((q,i)=>i?g.lineTo(X(q.x),Y(q.y)):g.moveTo(X(q.x),Y(q.y)));g.stroke();g.restore()}
 if(pre.seg){const a=pre.seg[0],b=pre.seg[1];g.save();g.strokeStyle='#ffd24a';g.setLineDash([6,4]);g.lineWidth=2.5;g.beginPath();g.moveTo(X(a.x),Y(a.y));g.lineTo(X(b.x),Y(b.y));g.stroke();g.restore()}
 if(pre.rect){const o=pre.rect;g.save();g.strokeStyle=o.op?'#6fd08c':'#ff6b6b';g.fillStyle=o.op?'rgba(111,208,140,.2)':'rgba(255,107,107,.2)';g.setLineDash([5,4]);g.lineWidth=2;g.fillRect(X(o.x),Y(o.y),o.w*S,o.h*S);g.strokeRect(X(o.x),Y(o.y),o.w*S,o.h*S);g.restore()}
 if(pre.circ){const o=pre.circ;g.save();g.strokeStyle=o.op?'#6fd08c':'#ff6b6b';g.fillStyle=o.op?'rgba(111,208,140,.2)':'rgba(255,107,107,.2)';g.setLineDash([5,4]);g.lineWidth=2;g.beginPath();g.arc(X(o.x),Y(o.y),o.r*S,0,7);g.fill();g.stroke();g.restore()}
 if(pre.poly&&pre.poly.pts.length){const o=pre.poly,P=o.pts;g.save();g.strokeStyle=o.op?'#6fd08c':'#ff6b6b';g.setLineDash([5,4]);g.lineWidth=2;g.beginPath();for(let i=0;i<P.length;i+=2)i?g.lineTo(X(P[i]),Y(P[i+1])):g.moveTo(X(P[i]),Y(P[i+1]));if(o.cur)g.lineTo(X(o.cur.x),Y(o.cur.y));g.stroke();P.forEach((v,i)=>{if(i%2==0){g.fillStyle='#fff';g.fillRect(X(v)-3,Y(P[i+1])-3,6,6)}});g.restore()}
 if(pre.des)VX.desenhaDes&&VX.desenhaDes(g,pre.des,X,Y,S);
 if(pre.reg){const o=pre.reg;g.save();g.strokeStyle='#d9822b';g.setLineDash([5,4]);g.lineWidth=2;g.strokeRect(X(o.x),Y(o.y),o.w*S,o.h*S);g.restore()}});

/* terreno difícil: custo extra ao mover (reta entre origem e destino) */
VX.custoTerreno=(o,t)=>{const Z=mesh().reg||[];if(!Z.length)return 0;const ax=o.x+t.tam/2,ay=o.y+t.tam/2,bx=t.x+t.tam/2,by=t.y+t.tam/2,n=Math.max(Math.abs(bx-ax),Math.abs(by-ay));let ex=0;
 for(let i=1;i<=Math.ceil(n);i++){const u=n?i/Math.ceil(n):1,px=ax+(bx-ax)*u,py=ay+(by-ay)*u;let c=1;Z.forEach(z=>{if(px>=z.x&&px<=z.x+z.w&&py>=z.y&&py<=z.y+z.h)c=Math.max(c,z.c||2)});ex+=c-1}return ex};

/* =====================================================================
   FERRAMENTAS (entrada do mouse/toque)
   ===================================================================== */
let act=null,W={cur:null,pre:null};
const desfazLista=(k,id)=>VX.desfaz(()=>{mesh()[k]=(mesh()[k]||[]).filter(x=>x.id!=id);VX.salvaC()});
const salva=()=>{VX.salvaC()};
const refazLuz=()=>{if(VT.fer=='luz')abrePaleta('luz')};
const desfazLuz=fn=>VX.desfaz(()=>{fn();salva();refazLuz()});
const porId=(k,id)=>(mesh()[k]||[]).find(x=>x.id==id);
function acharParede(p,max){let m=null,md=max||.3;(mesh().par||[]).forEach(w=>{const d=distSeg(p,w.a,w.b);if(d<md){md=d;m=w}});return m}
function acharPorta(p){let m=null,md=.5;(mesh().par||[]).forEach(w=>{if(w.t!='d'&&w.t!='s')return;const d=dist(p,{x:(w.a.x+w.b.x)/2,y:(w.a.y+w.b.y)/2});if(d<md){md=d;m=w}});return m}
function acharPin(p){const ed=edita();let m=null,md=.5;(mesh().pin||[]).forEach(q=>{if(!ed&&!q.rev)return;const d=dist(p,{x:q.x,y:q.y-.2});if(d<md){md=d;m=q}});return m}
function bbox(o){if(o.t=='l'){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<o.pts.length;i+=2){x0=Math.min(x0,o.pts[i]);x1=Math.max(x1,o.pts[i]);y0=Math.min(y0,o.pts[i+1]);y1=Math.max(y1,o.pts[i+1])}return{x0,y0,x1,y1}}
 if(o.t=='o'){const R=dist(o.a,o.b);return{x0:o.a.x-R,y0:o.a.y-R,x1:o.a.x+R,y1:o.a.y+R}}
 if(o.t=='x')return{x0:o.a.x,y0:o.a.y-.4,x1:o.a.x+Math.max(1,(o.txt||'').length*.3),y1:o.a.y+.4};
 return{x0:Math.min(o.a.x,o.b.x),y0:Math.min(o.a.y,o.b.y),x1:Math.max(o.a.x,o.b.x),y1:Math.max(o.a.y,o.b.y)}}
function acharDes(p){const A=mesh().des||[];for(let i=A.length-1;i>=0;i--){const b=bbox(A[i]),m=.25;if(p.x>=b.x0-m&&p.x<=b.x1+m&&p.y>=b.y0-m&&p.y<=b.y1+m)return A[i]}return null}
function acharTile(p){const A=mesh().til||[];for(let i=A.length-1;i>=0;i--){const t=A[i],u=vtSrc(t.src),im=vtImg(u);if(!im||!im.complete||!im.naturalWidth)continue;const h=t.w*im.naturalHeight/im.naturalWidth;if(p.x>=t.x&&p.x<=t.x+t.w&&p.y>=t.y&&p.y<=t.y+h)return t}return null}
const TOOLS={
 par:{down(p,e){const s=sn(p,e);if(ST.par.del){const w=acharParede(p);if(w){const C=mesh(),i=C.par.indexOf(w);C.par.splice(i,1);VX.desfaz(()=>{C.par.splice(i,0,w);salva()});salva()}return null}
   const w=acharParede(p,.35);if(w&&(w.t=='d'||w.t=='s')&&!e.altKey&&!W.cur){w.ab=!w.ab;salva();return null}
   if(ST.par.lapis){W.cur=null;pre.seg=null;pre.tra=[{x:p.x,y:p.y}];return{d0:s,tra:pre.tra}}
   if(!W.cur)W.cur=s;return{d0:s}},
  move(p,e){if(act&&act.tra){if(e.buttons&&dist(act.tra[act.tra.length-1],p)>=.08){act.tra.push({x:p.x,y:p.y});vtDraw()}return}
   W.pre=sn(p,e);pre.seg=W.cur?[act.d0&&e.buttons?act.d0:W.cur,W.pre]:null;vtDraw()},
  up(p,e){const s=sn(p,e),d0=act.d0;pre.seg=null;
   if(act.tra){pre.tra=null;const P=VX.simplifica([...act.tra,{x:p.x,y:p.y}],.08),r=v=>Math.round(v*100)/100,novas=[];
    for(let i=0;i+1<P.length;i++)if(dist(P[i],P[i+1])>=.1)novas.push({id:uid(),a:{x:r(P[i].x),y:r(P[i].y)},b:{x:r(P[i+1].x),y:r(P[i+1].y)},t:ST.par.t,ab:false});
    if(novas.length){const C=mesh();L(C,'par').push(...novas);VX.desfaz(()=>{C.par=C.par.filter(w=>!novas.some(n=>n.id==w.id));salva()});salva()}vtDraw();return}
   const add=(a,b)=>{if(dist(a,b)<.2)return;const w={id:uid(),a:{x:a.x,y:a.y},b:{x:b.x,y:b.y},t:ST.par.t,ab:false};L(mesh(),'par').push(w);desfazLista('par',w.id);salva()};
   if(dist(s,d0)>=.4){add(d0,s);W.cur=s}
   else if(W.cur&&dist(W.cur,s)>=.2&&!(W.cur.x==d0.x&&W.cur.y==d0.y&&W.fresh)){add(W.cur,s);W.cur=s}
   W.fresh=false;vtDraw()},
  tecla(k){if(k=='escape'){if(act&&act.tra){act=null;pre.tra=null}W.cur=null;pre.seg=null;vtDraw()}}},
 luz:{down(p,e){const s={x:+p.x.toFixed(2),y:+p.y.toFixed(2)},C=mesh();let h=null,md=.4;(C.luz||[]).forEach(l=>{const d=dist(l,s);if(d<md){md=d;h=l}});   /* a luz fica exatamente onde foi clicado, sem encaixar na grade */
   if(h){if(e.altKey){const i=C.luz.indexOf(h);C.luz.splice(i,1);desfazLuz(()=>C.luz.splice(i,0,h))}else{const v=h.on;h.on=v===false;desfazLuz(()=>{h.on=v})}salva();refazLuz();return null}
   const l={id:uid(),x:s.x,y:s.y,r:ST.luz.r,d:ST.luz.d,cor:ST.luz.cor,i:ST.luz.i,on:true};L(C,'luz').push(l);desfazLuz(()=>{C.luz=C.luz.filter(x=>x!==l)});if(!(C.nev&&C.nev.on))toast('💡 Luz criada. Ligue 🌫️ névoa + “cena escura” para ela fazer efeito.');salva();refazLuz();return null}},
 nev:{down(p,e){const s=sn(p,e),a=ST.nev.acao?1:0;
   if(ST.nev.forma=='p'){const o=pre.poly=pre.poly||{pts:[],op:a};o.op=a;o.pts.push(s.x,s.y);vtDraw();return null}
   return{d0:s}},
  move(p,e){const s=sn(p,e),a=ST.nev.acao?1:0;
   if(ST.nev.forma=='p'){if(pre.poly)pre.poly.cur=s;vtDraw();return}
   if(!act)return;const d0=act.d0;if(ST.nev.forma=='r'){pre.rect={x:Math.min(d0.x,s.x),y:Math.min(d0.y,s.y),w:Math.abs(s.x-d0.x),h:Math.abs(s.y-d0.y),op:a}}else pre.circ={x:d0.x,y:d0.y,r:dist(d0,s),op:a};vtDraw()},
  up(p,e){const s=sn(p,e),d0=act.d0,a=ST.nev.acao?1:0,N=nevC();let o=null;
   if(ST.nev.forma=='r'&&Math.abs(s.x-d0.x)>=.5&&Math.abs(s.y-d0.y)>=.5)o={op:a,t:'r',x:Math.min(d0.x,s.x),y:Math.min(d0.y,s.y),w:Math.abs(s.x-d0.x),h:Math.abs(s.y-d0.y)};
   else if(ST.nev.forma=='c'&&dist(d0,s)>=.5)o={op:a,t:'c',x:d0.x,y:d0.y,r:dist(d0,s)};
   pre.rect=pre.circ=null;if(o){N.ops.push(o);VX.desfaz(()=>{N.ops=N.ops.filter(x=>x!==o);salva()});salva()}vtDraw()},
  tecla(k){if(k=='enter'||k=='escape')fechaPoly(k=='enter')}},
 des:{down(p,e){const D=ST.des,s=sn(p,e);
   if(D.del){const o=acharDes(p);if(o){const C=mesh(),i=C.des.indexOf(o);C.des.splice(i,1);VX.desfaz(()=>{C.des.splice(i,0,o);salva()});salva()}return null}
   if(D.forma=='x'){const tx=prompt('Texto:','');if(tx&&tx.trim()){const o={id:uid(),t:'x',a:s,txt:tx.trim().slice(0,60),cor:D.cor,w:D.w};L(mesh(),'des').push(o);desfazLista('des',o.id);salva()}return null}
   return{d0:D.forma=='l'?{x:p.x,y:p.y}:s,pts:[p.x,p.y]}},
  move(p,e){const D=ST.des,s=D.forma=='l'?p:sn(p,e);if(!act)return;
   if(D.forma=='l'){const P=act.pts,n=P.length;if(Math.hypot(p.x-P[n-2],p.y-P[n-1])>=.12&&n<400){P.push(+p.x.toFixed(2),+p.y.toFixed(2))}pre.des={t:'l',pts:P,cor:D.cor,w:D.w}}
   else pre.des={t:{n:'n',s:'s',r:'r',o:'o'}[D.forma]||'n',a:act.d0,b:s,cor:D.cor,w:D.w,f:D.fill};vtDraw()},
  up(p,e){const D=ST.des;let o=null;const s=D.forma=='l'?p:sn(p,e);
   if(D.forma=='l'){if(act.pts.length>=4)o={id:uid(),t:'l',pts:act.pts.map(v=>+v.toFixed(2)),cor:D.cor,w:D.w}}
   else if(dist(act.d0,s)>=.2)o={id:uid(),t:{n:'n',s:'s',r:'r',o:'o'}[D.forma]||'n',a:act.d0,b:{x:s.x,y:s.y},cor:D.cor,w:D.w,f:D.fill};
   pre.des=null;if(o){L(mesh(),'des').push(o);desfazLista('des',o.id);salva()}vtDraw()}},
 pin:{down(p,e){const ex=acharPin(p);if(ex){abrePin(ex);return null}const s=sn(p,e),o={id:uid(),x:s.x,y:s.y,tit:'Nota',txt:'',img:'',rev:false};L(mesh(),'pin').push(o);desfazLista('pin',o.id);salva();abrePin(o);return null}},
 til:{down(p,e){const C=mesh();let t=acharTile(p);
   if(t&&ST.til.sel==t.id){const im=vtImg(vtSrc(t.src)),h=im&&im.naturalWidth?t.w*im.naturalHeight/im.naturalWidth:t.w;if(Math.abs(p.x-(t.x+t.w))<.3&&Math.abs(p.y-(t.y+h))<.3)return{rs:t,w0:t.w,d0:p}}
   if(t){ST.til.sel=t.id;paletaTil();vtDraw();return{ox:t.x,oy:t.y,mv:t,dx:p.x-t.x,dy:p.y-t.y}}
   if(ST.til.src){const s=sn(p,e),o={id:uid(),src:ST.til.src,x:s.x,y:s.y,w:ST.til.w||2,rot:0};L(C,'til').push(o);ST.til.sel=o.id;desfazLista('til',o.id);salva();paletaTil()}else toast('Escolha uma imagem na janela “Objetos”.');return null},
  move(p,e){if(!act)return;const sv=v=>e.shiftKey?Math.round(v*2)/2:Math.round(v*100)/100;if(act.mv){act.mv.x=sv(p.x-act.dx);act.mv.y=sv(p.y-act.dy)}else if(act.rs)act.rs.w=Math.max(.3,sv(p.x-act.rs.x));vtDraw()},
  up(){salva();paletaTil()}},
 reg:{down(p,e){return{d0:sn(p,e)}},move(p,e){if(!act)return;const s=sn(p,e),d0=act.d0;pre.reg={x:Math.min(d0.x,s.x),y:Math.min(d0.y,s.y),w:Math.abs(s.x-d0.x),h:Math.abs(s.y-d0.y)};vtDraw()},
  up(p,e){const s=sn(p,e),d0=act.d0;pre.reg=null;if(Math.abs(s.x-d0.x)>=.5&&Math.abs(s.y-d0.y)>=.5){const R=ST.reg,o={id:uid(),x:Math.min(d0.x,s.x),y:Math.min(d0.y,s.y),w:Math.abs(s.x-d0.x),h:Math.abs(s.y-d0.y),c:R.c,n:R.n,cor:R.cor};L(mesh(),'reg').push(o);desfazLista('reg',o.id);salva();paletaReg()}vtDraw()}}};
const nevC=()=>{const C=mesh();if(!C.nev||typeof C.nev!='object')C.nev={on:false,din:false,esc:false,ops:[]};if(!Array.isArray(C.nev.ops))C.nev.ops=[];return C.nev};
function fechaPoly(ok){const o=pre.poly;pre.poly=null;if(ok&&o&&o.pts.length>=6){const N=nevC(),op={op:o.op,t:'p',pts:o.pts.map(v=>+v.toFixed(2))};N.ops.push(op);VX.desfaz(()=>{N.ops=N.ops.filter(x=>x!==op);salva()});salva()}vtDraw()}

VX.emCurso.push(()=>{const poli=pre.poly,muro=W.cur;if(!act&&!poli&&!muro)return false;const a=act;act=null;W.cur=null;W.pre=null;
 if(a&&a.mv){a.mv.x=a.ox;a.mv.y=a.oy}if(a&&a.rs)a.rs.w=a.w0;
 pre.tra=pre.seg=pre.rect=pre.circ=pre.poly=pre.des=pre.reg=null;vtDraw();return !!(poli||(a&&(a.mv||a.rs||a.d0)))});
function liga(cv){
 cv.addEventListener('pointerdown',e=>{if(e.button!==0||VT.espaco)return;const f=VT.fer,p=vtPt(e);
  if(f=='sel'){if(e.shiftKey||vtHit(p))return;
   const pin=acharPin(p);if(pin){e.stopImmediatePropagation();e.preventDefault();abrePin(pin);return}
   if(edita()){const d=acharPorta(p);if(d){e.stopImmediatePropagation();e.preventDefault();d.ab=!d.ab;salva();toast(d.ab?'🔓 Porta aberta':'🚪 Porta fechada');return}}
   return}
  if(!FIDS.includes(f))return;e.stopImmediatePropagation();e.preventDefault();if(!edita()){toast('Só o mestre usa esta ferramenta.');return}
  try{cv.setPointerCapture(e.pointerId)}catch(er){}
  if(e.pointerType!='mouse'&&(f=='luz'||f=='pin'))return aoSoltar(p,e,f);   /* no toque, só cria depois de soltar */
  if(f=='par')W.fresh=!W.cur;
  const r=TOOLS[f].down(p,e);act=r?Object.assign({f},r):null},true);
 cv.addEventListener('pointermove',e=>{const f=VT.fer;if(!FIDS.includes(f)||!edita())return;const t=TOOLS[f];if(!t.move)return;if(act||(f=='par'&&W.cur)||(f=='nev'&&pre.poly))t.move(vtPt(e),e)});
 cv.addEventListener('pointerup',e=>{if(!act)return;const f=act.f;if(!FIDS.includes(VT.fer)){act=null;return}const t=TOOLS[f];try{t.up&&t.up(vtPt(e),e)}finally{act=null}});
 cv.addEventListener('dblclick',e=>{if(VT.fer=='nev'&&pre.poly){e.stopImmediatePropagation();fechaPoly(true)}else if(VT.fer=='par'){W.cur=null;pre.seg=null;vtDraw()}},true)}
document.addEventListener('keydown',e=>{if(!VT.open||e.target.matches('input,select,textarea'))return;const k=e.key.toLowerCase(),t=TOOLS[VT.fer];if(t&&t.tecla&&FIDS.includes(VT.fer)){t.tecla(k);if(k=='escape'||k=='enter')e.stopPropagation()}},true);

/* =====================================================================
   JANELAS: paleta de cada ferramenta, nota, objetos, terreno
   ===================================================================== */
const opts=(L,v)=>L.map(([k,n])=>`<option value="${k}"${k==v?' selected':''}>${n}</option>`).join('');
/* 📱 luz e nota: valem só no toque simples; pinça ou arraste não criam nada (escuta na window para ver o 2º dedo antes da pinça) */
function aoSoltar(p,e,f){let vale=true;
 const outro=ev=>{if(ev.pointerId!==e.pointerId)vale=false},move=ev=>{if(ev.pointerId===e.pointerId&&Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)>10)vale=false};
 const fim=ev=>{if(ev.pointerId!==e.pointerId)return;
  removeEventListener('pointerdown',outro,true);removeEventListener('pointermove',move,true);removeEventListener('pointerup',fim,true);removeEventListener('pointercancel',fim,true);
  if(vale&&ev.type=='pointerup'&&VT.fer==f)TOOLS[f].down(p,e)};
 addEventListener('pointerdown',outro,true);addEventListener('pointermove',move,true);addEventListener('pointerup',fim,true);addEventListener('pointercancel',fim,true)}
function paleta(f){const T={par:'🧱 Paredes e portas',luz:'💡 Luzes',nev:'🌫️ Névoa de guerra',des:'✏️ Desenhar',pin:'📌 Notas no mapa',til:'🪑 Objetos',reg:'🟫 Terreno difícil'}[f];
 const w=VX.janela('vxw-pal',T,'',300);w.style.left='auto';w.style.right='calc(var(--vt-rp,70px) + 6px)';w.style.top='calc(var(--vt-t,60px) + 4px)';w._fecha=()=>{};return w}
function abrePaleta(f){if(!FIDS.includes(f)||!edita()){VX.fecha('vxw-pal');return}
 const C=mesh(),w=paleta(f),b=w.querySelector('.vxb'),I=(k,t,x)=>`<label>${t}${x||''}</label>`;
 if(f=='par'){b.innerHTML=`<div class="vxrow"><label>Tipo <select id="pt">${opts(Object.entries(TIPOS_PAR).map(([k,v])=>[k,v[0]]),ST.par.t)}</select></label></div>
  <label class="vxck"><input type="checkbox" id="pl"${ST.par.lapis?' checked':''}> ✏️ Lápis (desenhar parede à mão livre)</label>
  <label class="vxck"><input type="checkbox" id="pd"${ST.par.del?' checked':''}> 🗑 Modo apagar (clique na parede)</label>
  <label class="vxck"><input type="checkbox" id="pm"${ST.mostraPar?' checked':''}> Mostrar paredes mesmo fora desta ferramenta</label>
  <label class="vxck"><input type="checkbox" id="pg"${gmAtrav?' checked':''}> 👻 Mestre atravessa paredes (desmarque para testar; depois mova o token com a ferramenta de seleção)</label>
  <small class="mut">Clique para marcar pontos (encadeia); ou arraste. Esc/duplo clique termina. Shift = sem encaixe. Clique numa porta 🚪 abre/fecha (no modo normal também).</small>
  <div class="vxrow"><button type="button" id="pz">🧹 Apagar todas (${(C.par||[]).length})</button></div>`;
  b.onchange=e=>{ST.par.t=b.querySelector('#pt').value;ST.par.del=b.querySelector('#pd').checked;ST.par.lapis=b.querySelector('#pl').checked;W.cur=null;pre.seg=null;ST.mostraPar=b.querySelector('#pm').checked;gmAtrav=b.querySelector('#pg').checked;try{localStorage.setItem('vtt-gm-atravessa',gmAtrav?'1':'0')}catch(e){}vtDraw()};
  b.onclick=e=>{if(e.target.id=='pz'&&(C.par||[]).length&&confirm('Apagar todas as paredes, portas e janelas desta cena?')){C.par=[];salva();abrePaleta('par')}}}
 else if(f=='luz'){b.innerHTML=`<div class="vxrow"><label>Forte (m) <input id="lr" type="number" min="0" step="1.5" value="${ST.luz.r}" style="width:60px"></label><label>Penumbra (m) <input id="ld" type="number" min="0" step="1.5" value="${ST.luz.d}" style="width:60px"></label><input id="lc" type="color" value="${ST.luz.cor}"></label></div>
  <div class="vxrow"><label style="flex:1">Intensidade das novas luzes: <b id="liv">${ST.luz.i}%</b> <input type="range" id="li" min="10" max="200" step="5" value="${ST.luz.i}" style="width:100%"></label></div>
  <div class="vxrow">${[['🕯️ Vela',1.5,1.5],['🔥 Tocha',6,6],['🏮 Lanterna',9,9],['✨ Magia Luz',9,9]].map(([n,r,d])=>`<button type="button" data-lp="${r},${d}">${n}</button>`).join('')}</div>
  <small class="mut">Clique no mapa para criar, no ponto exato · clique numa luz liga/desliga · Alt+clique apaga · Ctrl+Z desfaz. Os alcances são só sugestões: ajuste ao livro/mesa.</small>
  ${(C.luz||[]).map((l,i)=>`<div class="vxrow"><span>${l.on===false?'🌑':'💡'} ${l.r}+${l.d} m (${l.x},${l.y})</span><input type="range" data-li="${l.id}" data-v0="${l.i==null?100:l.i}" min="10" max="200" step="5" value="${l.i==null?100:l.i}" title="Intensidade desta luz" style="flex:1;min-width:60px"><b>${l.i==null?100:l.i}%</b><button type="button" data-lx="${i}">✕</button></div>`).join('')}`;
  b.oninput=e=>{const el=e.target;if(el.dataset.li){const l=porId('luz',el.dataset.li);if(l){l.i=+el.value;el.nextElementSibling.textContent=l.i+'%';vtDraw()}return}
   ST.luz.r=num(b.querySelector('#lr').value,9);ST.luz.d=num(b.querySelector('#ld').value,9);ST.luz.cor=b.querySelector('#lc').value;ST.luz.i=num(b.querySelector('#li').value,100);b.querySelector('#liv').textContent=ST.luz.i+'%'};
  b.onchange=e=>{const el=e.target;if(!el.dataset.li)return;const l=porId('luz',el.dataset.li),v=+el.dataset.v0;if(!l)return;l.i=+el.value;el.dataset.v0=l.i;desfazLuz(()=>{l.i=v});salva()};
  b.onclick=e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.lp){const [r,d]=t.dataset.lp.split(',').map(Number);ST.luz.r=r;ST.luz.d=d;b.querySelector('#lr').value=r;b.querySelector('#ld').value=d}
   if(t.dataset.lx!==undefined){const i=+t.dataset.lx,[fora]=C.luz.splice(i,1);desfazLuz(()=>C.luz.splice(i,0,fora));salva();abrePaleta('luz')}}}
 else if(f=='nev'){const N=nevC();
  b.innerHTML=`<label class="vxck"><input type="checkbox" id="no"${N.on?' checked':''}> Névoa ligada (jogadores só veem o que for revelado)</label>
  <label class="vxck"><input type="checkbox" id="nd"${N.din?' checked':''}> 👁 Visão dinâmica (tokens de jogadores enxergam; paredes bloqueiam)</label>
  <label class="vxck"><input type="checkbox" id="nm"${N.mem!==false?' checked':''}> 🧠 Lembrar o que já foi explorado (fica meio escuro em vez de voltar ao preto; só com visão dinâmica)</label>
  <label class="vxck"><input type="checkbox" id="ne"${N.esc?' checked':''}> 🌑 Cena escura (precisa de luz ou visão no escuro)</label>
  <div class="vxrow"><label style="flex:1">🌑 Intensidade da escuridão: <b id="neov">${N.eo==null?50:N.eo}%</b> <input type="range" id="neo" min="0" max="100" step="1" value="${N.eo==null?50:N.eo}" style="width:100%"></label></div>
  <small class="mut">Escurece todo o mapa (menos o que estiver iluminado por luz ou visão no escuro). 0% = claro · 100% = breu. Vale para o mestre também; para ver o mapa, use 💡 nos tokens.</small>
  <div class="vxrow"><label>Forma <select id="nf">${opts([['r','Retângulo'],['c','Círculo'],['p','Polígono (cliques; Enter fecha)']],ST.nev.forma)}</select></label><label>Ação <select id="na">${opts([['1','Revelar'],['0','Ocultar']],String(ST.nev.acao))}</select></label></div>
  <div class="vxrow"><button type="button" data-nv="rev">☀️ Revelar tudo</button><button type="button" data-nv="oc">🌑 Ocultar tudo</button><button type="button" data-nv="ud">↶ Última</button><button type="button" data-nv="esq" title="Apaga a memória do que este aparelho já explorou nesta cena">🧹 Esquecer o explorado</button></div>
  <small class="mut">Mestre vê a névoa semitransparente. Em “Ver como jogador” ela fica opaca. Dica: com visão dinâmica, dê 👁 e 💡 aos tokens em 🎛️ Token+.</small>`;
  b.oninput=e=>{if(e.target.id=='neo'){N.eo=+e.target.value;b.querySelector('#neov').textContent=N.eo+'%';vtDraw()}};
  b.onchange=e=>{if(e.target.id=='neo'){N.eo=+e.target.value;salva();return}N.on=b.querySelector('#no').checked;N.din=b.querySelector('#nd').checked;N.esc=b.querySelector('#ne').checked;N.mem=b.querySelector('#nm').checked;ST.nev.forma=b.querySelector('#nf').value;ST.nev.acao=+b.querySelector('#na').value;pre.poly=null;salva()};
  b.onclick=e=>{const t=e.target.closest('[data-nv]');if(!t)return;const k=t.dataset.nv;
   if(k=='rev'){N.ops=[{op:1,t:'r',x:-500,y:-500,w:1000,h:1000}];N.on=true}else if(k=='oc'){N.ops=[];N.on=true}else if(k=='ud'){N.ops.pop()}else if(k=='esq'){memEsquece()}
   salva();abrePaleta('nev')}}
 else if(f=='des'){const D=ST.des;b.innerHTML=`<div class="vxrow"><label>Forma <select id="df">${opts([['l','Livre'],['n','Linha'],['s','Seta'],['r','Retângulo'],['o','Círculo'],['x','Texto']],D.forma)}</select></label><input id="dc" type="color" value="${D.cor}"></div>
  <div class="vxrow"><label>Espessura <input id="dw" type="range" min="1" max="12" value="${D.w}"></label></div>
  <label class="vxck"><input type="checkbox" id="dp"${D.fill?' checked':''}> Preencher (retângulo/círculo)</label>
  <label class="vxck"><input type="checkbox" id="dd"${D.del?' checked':''}> 🗑 Modo apagar (clique no desenho)</label>
  <div class="vxrow"><button type="button" id="dz">🧹 Apagar todos (${(C.des||[]).length})</button></div>`;
  b.oninput=b.onchange=()=>{D.forma=b.querySelector('#df').value;D.cor=b.querySelector('#dc').value;D.w=+b.querySelector('#dw').value;D.fill=b.querySelector('#dp').checked;D.del=b.querySelector('#dd').checked};
  b.onclick=e=>{if(e.target.id=='dz'&&(C.des||[]).length&&confirm('Apagar todos os desenhos desta cena?')){C.des=[];salva();abrePaleta('des')}}}
 else if(f=='pin'){b.innerHTML=`<small class="mut">Clique no mapa para criar uma nota. Clique numa nota para editar. Notas só aparecem aos jogadores depois de “reveladas”.</small>
  ${(C.pin||[]).map(p=>`<div class="vxrow"><button type="button" data-pe="${p.id}" style="flex:1;text-align:left">${p.rev?'👁':'🙈'} ${esc2(p.tit||'Nota')}</button><button type="button" data-px="${p.id}">✕</button></div>`).join('')||'<small class="mut">Nenhuma nota nesta cena.</small>'}`;
  b.onclick=e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.pe){const p=porId('pin',t.dataset.pe);if(p)abrePin(p)}if(t.dataset.px){C.pin=C.pin.filter(x=>x.id!=t.dataset.px);salva();abrePaleta('pin')}}}
 else if(f=='til')paletaTil();
 else if(f=='reg')paletaReg();
 vtDraw()}
function paletaTil(){if(VT.fer!='til'||!edita())return;const C=mesh(),w=paleta('til'),b=w.querySelector('.vxb'),bib=(VT.mesa.bib||[]);
 const s=porId('til',ST.til.sel);
 b.innerHTML=`<div class="vxrow"><label>Imagem <select id="ts"><option value="">— escolha —</option>${bib.map(x=>`<option value="${esc2(x.src)}"${x.src==ST.til.src?' selected':''}>${esc2(x.nome||'Imagem')}</option>`).join('')}</select></label></div>
  <div class="vxrow"><input id="tu" placeholder="ou cole um link de imagem (PNG com fundo transparente)" style="flex:1"><button type="button" id="tuo">OK</button></div>
  <div class="vxrow"><label>Largura (q) <input id="tw" type="number" min=".3" step=".5" value="${ST.til.w}" style="width:64px"></label></div>
  <small class="mut">Clique no mapa para colocar · clique num objeto para selecionar/mover · alça azul redimensiona. As imagens da biblioteca 🖼️ aparecem aqui.</small>
  ${s?`<div class="vxrow"><b>Selecionado</b><label>Rot° <input id="tr" type="number" step="15" value="${s.rot||0}" style="width:60px"></label><label class="vxck"><input type="checkbox" id="to"${s.oc?' checked':''}> só mestre</label><button type="button" id="tx">🗑</button></div>`:''}
  <small class="mut">${(C.til||[]).length} objeto(s) na cena.</small>`;
 b.onchange=e=>{const g=k=>b.querySelector(k);if(e.target.id=='ts')ST.til.src=g('#ts').value;if(e.target.id=='tw')ST.til.w=num(g('#tw').value,2);
  if(s){if(e.target.id=='tr'){s.rot=num(g('#tr').value,0);salva()}if(e.target.id=='to'){s.oc=g('#to').checked;salva()}}};
 b.onclick=e=>{const id=e.target.id;if(id=='tuo'){const u=b.querySelector('#tu').value.trim();if(/^https?:\/\//i.test(u)){ST.til.src=u;toast('🪑 Agora clique no mapa para colocar.')}else toast('Cole um link http(s).')}
  if(id=='tx'&&s){C.til=C.til.filter(x=>x!==s);ST.til.sel=null;salva();paletaTil()}}}
function paletaReg(){if(VT.fer!='reg'||!edita())return;const C=mesh(),w=paleta('reg'),b=w.querySelector('.vxb'),R=ST.reg;
 b.innerHTML=`<div class="vxrow"><label>Nome <input id="rn" value="${esc2(R.n)}" maxlength="24" style="width:130px"></label><input id="rc" type="color" value="${R.cor}"></div>
  <div class="vxrow"><label>Custo por quadrado <input id="rk" type="number" min="2" max="4" value="${R.c}" style="width:56px"></label></div>
  <small class="mut">Arraste um retângulo. Ao mover um token por cima, o VTT mostra o custo extra de deslocamento. No T20, terreno difícil custa o dobro (×2).</small>
  ${(C.reg||[]).map(z=>`<div class="vxrow"><span>🟫 ${esc2(z.n)} ×${z.c} (${z.w}×${z.h})</span><button type="button" data-rx="${z.id}">✕</button></div>`).join('')}`;
 b.oninput=()=>{R.n=b.querySelector('#rn').value.slice(0,24);R.cor=b.querySelector('#rc').value;R.c=Math.max(2,Math.min(4,Math.round(num(b.querySelector('#rk').value,2))))};
 b.onclick=e=>{const t=e.target.closest('[data-rx]');if(t){C.reg=C.reg.filter(x=>x.id!=t.dataset.rx);salva();paletaReg()}}}
function abrePin(p){const ed=edita(),w=VX.janela('vxw-pin',ed?'📌 Editar nota':'📌 '+esc2(p.tit||'Nota'),'',340),b=w.querySelector('.vxb');
 const img=/^https?:\/\//i.test(p.img||'')?`<img src="${esc2(p.img)}" alt="" referrerpolicy="no-referrer" style="max-width:100%;border-radius:8px;margin:6px 0">`:'';
 if(ed){b.innerHTML=`<div class="vxrow"><input id="pn" value="${esc2(p.tit)}" maxlength="40" placeholder="Título" style="flex:1"></div>
  <textarea id="px" rows="5" maxlength="1500" placeholder="Texto da nota…" style="width:100%">${esc2(p.txt)}</textarea>
  <div class="vxrow"><input id="pi" value="${esc2(p.img||'')}" placeholder="Link de imagem (opcional)" style="flex:1"></div>${img}
  <label class="vxck"><input type="checkbox" id="pr"${p.rev?' checked':''}> 👁 Revelada aos jogadores</label>
  <div class="vxrow"><button type="button" id="ps" class="pri">Salvar</button>${window.VX&&VX.handout?'<button type="button" id="ph">📢 Mostrar a todos</button>':''}<button type="button" id="pd2">🗑</button></div>`;
  b.onclick=e=>{const g=k=>b.querySelector(k),id=e.target.id;const le=()=>{p.tit=g('#pn').value.trim().slice(0,40)||'Nota';p.txt=g('#px').value.slice(0,1500);p.img=g('#pi').value.trim();p.rev=g('#pr').checked};
   if(id=='ps'){le();salva();w.hidden=true;if(VT.fer=='pin')abrePaleta('pin')}
   if(id=='ph'){le();salva();VX.handout(p.tit,p.txt,p.img)}
   if(id=='pd2'){const C=mesh();C.pin=C.pin.filter(x=>x!==p);salva();w.hidden=true;if(VT.fer=='pin')abrePaleta('pin')}}}
 else b.innerHTML=`<div style="white-space:pre-wrap">${esc2(p.txt||'')}</div>${img}`}

/* ---------- ferramentas na barra e ligações ---------- */
const ferr0=window.vtFerr;
window.vtFerr=function(f){const r=ferr0.apply(this,arguments);if(FIDS.includes(f))abrePaleta(f);else VX.fecha('vxw-pal');if(f!='par'){W.cur=null;pre.seg=null}if(f!='nev')pre.poly=null;try{vtDraw()}catch(e){}return r};
const lig0=window.vtLigaCanvas;
window.vtLigaCanvas=function(cv){liga(cv);lig0(cv);
 const g=document.querySelector('#vtt .vtferr');
 if(g&&!g.querySelector('[data-vtf="par"]')){FERR.forEach(([k,ic,t])=>{const b=document.createElement('button');b.type='button';b.dataset.vtf=k;b.title=t+' (só o mestre)';b.setAttribute('aria-pressed','false');b.innerHTML=`<span class="vti">${ic}</span><span class="vtl"> ${t.split(' ')[0]}</span>`;g.appendChild(b)})}
 if(g&&!$('vxqual')){const b=document.createElement('button');b.type='button';b.id='vxqual';b.title='Desempenho: luz, névoa e resolução (só neste aparelho)';b.innerHTML='<span class="vti">⚡</span><span class="vtl"> Desempenho</span>';b.onclick=abreDesempenho;g.appendChild(b)}};
function abreDesempenho(){const w=VX.janela('vxw-perf','⚡ Desempenho','',300),b=w.querySelector('.vxb'),v=vtQualEscolha();
 b.innerHTML=`<div class="vxrow"><label>Qualidade <select id="vxq">${opts([['auto','Automática'],['alta','Alta'],['media','Média'],['leve','Leve (PC/celular fraco)']],v)}</select></label></div>
  <small class="mut">Vale só para este aparelho. Em uso agora: <b>${{alta:'Alta',media:'Média',leve:'Leve'}[vtQual()]}</b>. “Leve” reduz a resolução do mapa e da luz e usa um brilho mais simples.</small>`;
 b.onchange=e=>{vtQualMuda(e.target.value);abreDesempenho();vtDraw()}}
const atualizaBotoes=()=>{document.querySelectorAll('#vtt .vtferr [data-vtf]').forEach(b=>{if(FIDS.includes(b.dataset.vtf))b.hidden=!edita()})};
VX.atualizaBotoes=atualizaBotoes;
const fecha0=window.vtFechar;
window.vtFechar=function(){W.cur=null;act=null;pre.seg=pre.rect=pre.circ=pre.poly=pre.des=pre.reg=null;CACHE.clear();feito='';Object.keys(CV).forEach(k=>delete CV[k]);VX.fecha('vxw-perf');['vxw-pal','vxw-pin'].forEach(VX.fecha);const o=$('vxfog');if(o)o.style.display='none';return fecha0.apply(this,arguments)};
VX.fog={ligada:()=>{const N=mesh().nev;return !!(N&&N.on)}};
})();
