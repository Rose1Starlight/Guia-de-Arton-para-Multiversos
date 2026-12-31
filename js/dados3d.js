/* =====================================================================
   DADOS 3D LEVES (js/dados3d.js) — inspirado no "Dice So Nice", mas sem three.js, sem WebGL e sem
   arquivos de textura/modelo: tudo é desenhado num <canvas> 2D (poliedros projetados, sombreados face a face).
   Pesa ~33 KB, não baixa nada extra e só gasta CPU/GPU enquanto os dados estão rolando.

   Como funciona: o site JÁ sorteia o resultado (js/fichas/base.js, js/dados.js). Aqui só se lê o detalhe da
   rolagem (ex.: "2d8[3,5]", "d20=17 (vantagem: 12, 17)") e se anima cada dado jogado, quicando e rolando,
   até parar com a face certa para cima. A mensagem do chat espera os dados pararem (sem estragar a surpresa).
   - d2 d3 d4 d6 d8 d10 d12 d20, d% (dois d10: dezenas + unidades) e dF (dado Fate) são animados.
   - Outros tamanhos (d30, d1000…) e rolagens com mais de 24 dados: sem animação, o chat segue normal.
   - Ligar/desligar: 🎨 Temas → 🎲 Dados 3D, ou o botão 🧊 no cabeçalho do chat.
   - MATERIAL E COR SEGUEM O TEMA: cada tema tem um material (metal, pedra, mármore, cristal, neon, madeira, osso, papel,
     holográfico ou resina) e as cores saem das variáveis do tema (--ac, --ac2, --card…), no modo claro e no escuro.
     Dá para forçar um material em 🎨 Temas → Material dos dados. Tabela dos temas: POR (logo abaixo de MAT).
   - Rolagens dos outros jogadores da mesa também aparecem (opção separada).
   ===================================================================== */
(function(){
'use strict';
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const reduz=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
/* sem escolha salva: segue o "reduzir movimento" do sistema (igual às animações do fundo) */
const ligado=()=>{const v=LS.get('arton_d3d','');return v=='on'||(v!='off'&&!reduz())};
const outros=()=>LS.get('arton_d3d_o','on')!='off';

/* ---------- vetores / matrizes 3x3 (linha a linha) ---------- */
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
const ID=[1,0,0,0,1,0,0,0,1];
function eixo(a,g){const c=Math.cos(g),s=Math.sin(g),t=1-c,x=a[0],y=a[1],z=a[2];
 return [t*x*x+c,t*x*y-s*z,t*x*z+s*y, t*x*y+s*z,t*y*y+c,t*y*z-s*x, t*x*z-s*y,t*y*z+s*x,t*z*z+c]}
function mul(A,B){const R=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)R[i*3+j]=A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j];return R}
const apl=(M,v)=>[M[0]*v[0]+M[1]*v[1]+M[2]*v[2],M[3]*v[0]+M[4]*v[1]+M[5]*v[2],M[6]*v[0]+M[7]*v[1]+M[8]*v[2]];
function alinha(n){const d=n[2];if(d>.99999)return ID;if(d<-.99999)return eixo([1,0,0],Math.PI);return eixo(unit(cross(n,[0,0,1])),Math.acos(d))}   /* gira n para +z (de frente para quem olha) */

/* ---------- geometria dos poliedros ---------- */
const PHI=(1+Math.sqrt(5))/2;
/* faces de um poliedro convexo a partir dos vértices: cada plano que deixa todos os outros vértices de um lado só */
function casco(V){
 const n=V.length,F=[],vistos=new Set(),E=1e-4;
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++){
  let nr=cross(sub(V[j],V[i]),sub(V[k],V[i]));const l=len(nr);if(l<1e-9)continue;nr=[nr[0]/l,nr[1]/l,nr[2]/l];
  let pos=0,neg=0;for(let m=0;m<n;m++){const d=dot(nr,sub(V[m],V[i]));if(d>E)pos++;else if(d<-E)neg++}
  if(pos&&neg)continue;if(pos)nr=[-nr[0],-nr[1],-nr[2]];
  const key=nr.map(x=>Math.round(x*500)).join(',');if(vistos.has(key))continue;vistos.add(key);
  const idx=[];for(let m=0;m<n;m++)if(Math.abs(dot(nr,sub(V[m],V[i])))<=E)idx.push(m);
  const c=[0,0,0];idx.forEach(m=>{c[0]+=V[m][0];c[1]+=V[m][1];c[2]+=V[m][2]});c[0]/=idx.length;c[1]/=idx.length;c[2]/=idx.length;
  const e1=unit(sub(V[idx[0]],c)),e2=cross(nr,e1);
  idx.sort((a,b)=>Math.atan2(dot(sub(V[a],c),e2),dot(sub(V[a],c),e1))-Math.atan2(dot(sub(V[b],c),e2),dot(sub(V[b],c),e1)));
  F.push({n:nr,idx,c})}
 return F}
function vertices(tipo){
 const P=[];
 if(tipo=='d4')return [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];
 if(tipo=='d6'){for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])P.push([x,y,z]);return P}
 if(tipo=='d8')return [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
 if(tipo=='d12'){const a=1/PHI;for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])P.push([x,y,z]);
  for(const s of[-1,1])for(const t of[-1,1]){P.push([0,s*a,t*PHI]);P.push([s*a,t*PHI,0]);P.push([t*PHI,0,s*a])}return P}
 if(tipo=='d20'){for(const s of[-1,1])for(const t of[-1,1]){P.push([0,s,t*PHI]);P.push([s,t*PHI,0]);P.push([t*PHI,0,s])}return P}
 if(tipo=='d10'){   /* trapezoedro pentagonal: anel em zigue-zague + dois ápices; a altura do ápice sai da condição de a face (pipa) ser plana */
  const a=.11,r=k=>[Math.cos(k*Math.PI/5),Math.sin(k*Math.PI/5),(k%2?-a:a)];
  const f=c=>dot(cross(sub(r(2),r(0)),sub([0,0,c],r(0))),sub(r(1),r(0))),f0=f(0),f1=f(1),c=-f0/(f1-f0);
  for(let k=0;k<10;k++)P.push(r(k));P.push([0,0,c]);P.push([0,0,-c]);return P}
 return null}
const GEO={};
function semente(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function geo(tipo){
 if(GEO[tipo])return GEO[tipo];
 const base=tipo=='d10t'||tipo=='d10u'?'d10':(tipo=='dF'||tipo=='d3'||tipo=='d2')?'d6':tipo;
 const V0=vertices(base),mx=Math.max(...V0.map(len)),V=V0.map(v=>[v[0]/mx,v[1]/mx,v[2]/mx]),F=casco(V);
 /* eixo "para cima" do texto de cada face: o ápice do d10, ou o primeiro vértice nos demais */
 F.forEach(f=>{let ref=f.idx[0];if(base=='d10'){let b=-1;f.idx.forEach(m=>{if(Math.abs(V[m][2])>b){b=Math.abs(V[m][2]);ref=m}})}
  f.u=unit(sub(V[ref],f.c));f.ref=ref;
  let r=1e9;for(let a=0;a<f.idx.length;a++){const p=V[f.idx[a]],q=V[f.idx[(a+1)%f.idx.length]],m=[(p[0]+q[0])/2-f.c[0],(p[1]+q[1])/2-f.c[1],(p[2]+q[2])/2-f.c[2]];r=Math.min(r,len(m))}
  f.r=r;
  f.X=cross(f.n,f.u);f.Y=[-f.u[0],-f.u[1],-f.u[2]]});   /* base 2D da face (mesma do rótulo) */
 /* textura procedural de cada face (pontos, veios, fibras), sorteada uma vez com semente fixa: o dado fica sempre igual */
 F.forEach((f,i)=>{const R=semente(i*7919+base.length*131+17),t0=R()*6.28,t1=t0+Math.PI+(R()-.5)*1.2;
  f.hs=R();f.th=R()*3.14;f.off=R()*.4;
  f.pts=Array.from({length:16},()=>({a:(R()*2-1)*1.15,b:(R()*2-1)*1.15,r:.025+R()*.07,t:R()<.62?-1:1}));
  f.veios=[[t0,t1],[t0+1.7,t1+1.1+R()]].map(([p,q])=>({a0:Math.cos(p)*1.4,b0:Math.sin(p)*1.4,a1:(R()-.5)*1.1,b1:(R()-.5)*1.1,a2:Math.cos(q)*1.4,b2:Math.sin(q)*1.4}))});
 /* faces opostas (soma constante) */
 F.forEach((f,i)=>{f.op=-1;F.forEach((g,j)=>{if(j!=i&&dot(f.n,g.n)<-.999)f.op=j})});
 const N=F.length;let L;
 if(base=='d4'){L=V.map((_,i)=>String(i+1))}   /* d4: o número fica nos vértices, lê-se o que aponta para cima */
 else{
  const lista=tipo=='d10t'?['00','10','20','30','40','50','60','70','80','90']:tipo=='d10u'?['0','1','2','3','4','5','6','7','8','9']
   :tipo=='dF'?['+','','−','−','','+']:tipo=='d3'?['1','2','3','1','2','3']:tipo=='d2'?['1','2','1','2','1','2']
   :Array.from({length:N},(_,i)=>String(i+1));
  L=new Array(N).fill(null);let k=0;
  F.forEach((f,i)=>{if(L[i]!=null)return;L[i]=lista[k];if(f.op>=0)L[f.op]=lista[N-1-k];k++})}
 return GEO[tipo]={tipo,V,F,L,base}}
/* escolhe a face (ou, no d4, o vértice) que mostra o rótulo pedido */
function alvo(g,rot){
 const cand=[];g.L.forEach((l,i)=>{if(l===rot)cand.push(i)});if(!cand.length)return null;
 const i=cand[Math.floor(Math.random()*cand.length)];
 return g.base=='d4'?{n:unit(g.V[i]),u:null}:{n:g.F[i].n,u:g.F[i].u}}

/* ---------- ler os dados já sorteados no texto da rolagem ---------- */
const MAXD=24;
function lerDados(partes){
 const out=[];
 (partes||[]).forEach((p,pi)=>{
  const det=String(p&&p.detalhe||'').replace(/[−–—]/g,'-');let achou=false;
  det.replace(/(\d+)(?:\+\d+)?d(%|[fF]|\d+)\[([^\]]*)\]/g,(m,n,L,lst)=>{achou=true;
   lst.split(',').forEach(tok=>{tok=tok.trim();if(!tok)return;const dr=tok[0]=='~';if(dr)tok=tok.slice(1);
    const q=tok.split('→');tok=q[q.length-1].replace('!','');const v=parseInt(tok,10);if(isNaN(v))return;
    out.push({L:String(L).toUpperCase(),v,keep:!dr,pi})});return m});
  if(!achou){   /* testes de d20 da ficha: "d20=17", "d20=17 (vantagem: 12, 17)", "d20=… (3d20, melhor de 3: 4, ~6, 18)" */
   const m=det.match(/(?:^|\s)d20=(-?\d+)(?:\s*\(([^)]*)\))?/);
   if(m){const r=+m[1],inn=m[2]||'',i=inn.lastIndexOf(':');
    if(i<0)out.push({L:'20',v:r,keep:true,pi});
    else{const ds=inn.slice(i+1).split(',').map(s=>s.trim()).filter(Boolean),pool=/\d+d20/.test(inn);let usado=false;
     ds.forEach(s=>{const dr=s[0]=='~',v=parseInt(dr?s.slice(1):s,10);if(isNaN(v))return;
      let keep=!dr;if(!pool){keep=!usado&&v==r;if(keep)usado=true}
      out.push({L:'20',v,keep,pi})})}}}});
 /* d% vira dois d10 (dezenas e unidades) */
 const fin=[];
 for(const d of out){
  if(d.L=='%'||d.L=='100'){const v=d.v==100?0:d.v;if(d.v<0||d.v>100)continue;
   fin.push({tipo:'d10t',rot:(Math.floor(v/10)*10||0)==0?'00':String(Math.floor(v/10)*10),keep:d.keep,pi:d.pi,lados:100,v:d.v});
   fin.push({tipo:'d10u',rot:String(v%10),keep:d.keep,pi:d.pi,lados:100,v:d.v})}
  else if(d.L=='F'){if(d.v<-1||d.v>1)continue;fin.push({tipo:'dF',rot:d.v>0?'+':d.v<0?'−':'',keep:d.keep,pi:d.pi,lados:'F',v:d.v})}
  else{const s=+d.L;if(![2,3,4,6,8,10,12,20].includes(s)||d.v<1||d.v>s)continue;
   fin.push({tipo:'d'+s,rot:String(d.v),keep:d.keep,pi:d.pi,lados:s,v:d.v})}}
 return fin.length>MAXD?[]:fin}

/* ---------- cores ---------- */
let _cx=null;
function cssRgb(c,fb){try{if(!_cx){const k=document.createElement('canvas');k.width=k.height=1;_cx=k.getContext('2d',{willReadFrequently:true})}
 _cx.clearRect(0,0,1,1);_cx.fillStyle='#000';_cx.fillStyle=c;_cx.fillRect(0,0,1,1);const d=_cx.getImageData(0,0,1,1).data;return [d[0],d[1],d[2]]}catch(e){return fb}}
function hsl(r,g,b){r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2;let h=0,s=0;
 if(M!=m){const d=M-m;s=l>.5?d/(2-M-m):d/(M+m);h=M==r?(g-b)/d+(g<b?6:0):M==g?(b-r)/d+2:(r-g)/d+4;h/=6}return [h,s,l]}
function rgbH(h,s,l){const f=(p,q,t)=>{if(t<0)t+=1;if(t>1)t-=1;return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p};
 if(!s)return [l*255,l*255,l*255];const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;return [f(p,q,h+1/3)*255,f(p,q,h)*255,f(p,q,h-1/3)*255]}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const rnd=(a,b)=>a+Math.random()*(b-a);
const lum=c=>.299*c[0]+.587*c[1]+.114*c[2];
const misto=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const rgba=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${clamp(a,0,1)})`;
/* ton(cor, giro de matiz em graus, saturação, luminosidade): null mantém o valor da cor */
function ton(c,dh,s,l){const [h0,s0,l0]=hsl(c[0],c[1],c[2]);return rgbH((h0+(dh||0)/360+2)%1,s==null?s0:clamp(s,0,1),l==null?l0:clamp(l,0,1))}

/* ---------- materiais: cada tema escolhe o seu ----------
   spec/shin: brilho especular (força/foco) · amb/dif: luz ambiente e difusa · alfa: transparência do corpo
   env: reflexo "de metal" em faixas · rim: luz de contorno na cor do tema · gloss: mancha de brilho na face
   bis: bisel (aresta clara) · glow: brilho de neon nas arestas · tex: speck (pontos) | veio (veios) | grao (fibras) | irid (furta-cor)
   num: como o número é feito — pint (pintado), grav (gravado fundo), neon (luminoso) */
const MAT={
 resina:{nome:'Resina polida',spec:.55,shin:26,amb:.40,dif:.80,alfa:1,env:0,rim:.10,gloss:.55,bis:.55,glow:0,tex:'',num:'pint'},
 metal:{nome:'Metal escovado',spec:.7,shin:12,amb:.26,dif:.78,alfa:1,env:1,rim:.05,gloss:.85,bis:.9,glow:0,tex:'grao',grao:{n:9,cor:'255,255,255',a:.10},num:'grav'},
 pedra:{nome:'Pedra rúnica',spec:.12,shin:8,amb:.44,dif:.70,alfa:1,env:0,rim:.05,gloss:.2,bis:.4,glow:0,tex:'speck',num:'pint'},
 marmore:{nome:'Mármore',spec:.55,shin:30,amb:.52,dif:.62,alfa:1,env:0,rim:.04,gloss:.7,bis:.6,glow:0,tex:'veio',num:'grav'},
 cristal:{nome:'Cristal / vidro',spec:1,shin:34,amb:.46,dif:.7,alfa:.56,env:.25,rim:.5,gloss:1,bis:1,glow:0,tex:'',num:'pint'},
 neon:{nome:'Neon',spec:.4,shin:30,amb:.55,dif:.5,alfa:1,env:0,rim:.12,gloss:.35,bis:0,glow:1,tex:'',num:'neon'},
 madeira:{nome:'Madeira entalhada',spec:.10,shin:8,amb:.42,dif:.75,alfa:1,env:0,rim:.04,gloss:.18,bis:.35,glow:0,tex:'grao',grao:{n:6,cor:'0,0,0',a:.20},num:'pint'},
 osso:{nome:'Osso / marfim',spec:.22,shin:14,amb:.50,dif:.66,alfa:1,env:0,rim:.05,gloss:.3,bis:.5,glow:0,tex:'speck',num:'grav'},
 papel:{nome:'Papel / tinta',spec:.04,shin:6,amb:.58,dif:.5,alfa:1,env:0,rim:0,gloss:0,bis:.3,glow:0,tex:'speck',num:'pint'},
 holo:{nome:'Holográfico',spec:.9,shin:20,amb:.46,dif:.7,alfa:1,env:.35,rim:.3,gloss:.9,bis:.8,glow:.35,tex:'irid',num:'pint'}};
/* qual material cada tema usa (o resto cai em "resina polida"); entradas "id:brilho" acrescentam um brilho interno suave */
const POR={
 metal:'deus-gloria steampunk ferro cruzado realeza deco egito nordico jade deus-arsenal deus-thwor deus-azgher deus-khalmyr deus-linwu',
 pedra:'castelo sumeria maia marte grafite deserto deus-aharadak',
 marmore:'roma olimpo deus-marah deus-lena',
 cristal:'gelo vitral aero atlantida mare persia deus-oceano deus-kallyadranoch',
 neon:'neon cyberpunk synthwave terminal arcade portatil singularidade deus-tenebra deus-sszzaas deus-hyninn',
 madeira:'taverna grimorio faroeste floresta pantano jurassico corsario deus-allihanna solarpunk',
 osso:'caverna deus-megalokk dragao',
 papel:'pergaminho medieval sepia jornal leitura deus-tannatoh projeto edo hq noir minimal',
 holo:'vaporwave holo disco deus-wynna deus-nimb'};
const MAP={};Object.keys(POR).forEach(k=>POR[k].split(' ').forEach(s=>MAP[s]=k));
const BRILHO={brasa:.3,'deus-thyatis':.3,'deus-valkaria':.2,atomico:.12,circo:.12};   /* resinas com brasa por dentro */
const matDoTema=sk=>MAP[sk]||'resina';
const matEscolha=()=>{const v=LS.get('arton_d3d_m','');return MAT[v]?v:''};
const matAtual=()=>matEscolha()||matDoTema(document.documentElement.dataset.skin||'');

/* lê as cores do tema ativo (--ac, --ac2, --card, --ink…) e monta os 6 "jogos de cor" usados pelos dados da rolagem */
function paleta(){
 const rt=document.documentElement,cs=getComputedStyle(rt),claro=rt.dataset.theme=='light',sk=rt.dataset.skin||'';
 const dd=window.DADOS_DEUSES&&DADOS_DEUSES.paleta(MAT,claro);if(dd)return dd;
 const pega=(n,fb)=>cssRgb(cs.getPropertyValue(n).trim()||'#888',fb),
  ac=pega('--ac',[0,200,220]),ac2=pega('--ac2',[255,60,200]),card=pega('--card',claro?[245,245,245]:[30,30,40]),ink=pega('--ink',claro?[20,20,30]:[235,235,245]);
 const mid=misto(ac,ac2,.5),Lm=(d,l)=>claro?l:d,id=matAtual(),m=Object.assign({},MAT[id]);
 if(id=='resina'&&BRILHO[sk])m.glow=BRILHO[sk];
 if(claro){m.rim*=.5;m.glow*=.7}
 const lim=c=>c.map(v=>clamp(v,0,255)),esc=(c,k)=>c.map(v=>v*k);
 let it=[];
 if(id=='metal'){
  const base=[[ac,0],[ac2,0],[ac,28],[ac2,-28],[ac,0,'prata'],[mid,0]];
  it=base.map(([c,dh,p])=>{const body=p?ton(ac,0,.07,Lm(.66,.60)):ton(c,dh,clamp(hsl(...c)[1]*.9,.25,.7),Lm(.46,.42));return {c:body,n:ton(body,0,.5,.1),e:esc(body,.25)}})}
 else if(id=='pedra'){
  const fonte=[ac,ac2,ink,mid,ac,ac2],mx=[.2,.2,.14,.2,.1,.1];
  it=fonte.map((c,i)=>{const body=ton(misto(card,c,mx[i]),0,.16+(i%2)*.06,Lm(.31+(i%3)*.03,.55-(i%3)*.03));return {c:body,n:ton(ac,i%2?-20:0,.75,Lm(.72,.26)),e:esc(body,.3)}})}
 else if(id=='marmore'){
  it=[{c:ton(ac,0,.14,Lm(.90,.86)),n:ton(ac,0,.6,.32),v:ton(ac,0,.35,.45)},
   {c:ton(ac2,0,.16,Lm(.87,.82)),n:ton(ac2,0,.6,.32),v:ton(ac2,0,.35,.45)},
   {c:ton(ac,0,.16,.11),n:ton(ac,0,.85,.68),v:ton(ac,0,.7,.7)},
   {c:ton(mid,0,.14,Lm(.88,.84)),n:ton(ac,0,.6,.3),v:ton(ac2,0,.3,.45)},
   {c:ton(ac2,0,.18,.12),n:ton(ac2,0,.8,.7),v:ton(ac2,0,.6,.72)},
   {c:ton(ac,40,.1,Lm(.86,.80)),n:ton(ac2,0,.6,.3),v:ton(ac,0,.3,.45)}].map(o=>(o.e=esc(o.c,.32),o))}
 else if(id=='cristal'){
  it=[[ac,0],[ac2,0],[mid,0],[ac,40],[ac2,-40],[ac,180]].map(([c,dh])=>{const body=ton(c,dh,.78,Lm(.52,.48));return {c:body,n:[255,255,255],e:ton(body,0,.9,.82)}})}
 else if(id=='neon'){
  const par=[[ac,ac2],[ac2,ac],[ac,ac],[ac2,ac2],[mid,ac],[ac,mid]];
  it=par.map(([e,n])=>{const E=ton(e,0,1,Lm(.62,.38)),N=ton(n,0,1,Lm(.68,.36));
   return {c:claro?ton(e,0,.35,.94):ton(e,0,.55,.07),n:N,e:E}})}
 else if(id=='madeira'){
  const w=[[26,.5,.28],[20,.55,.20],[32,.42,.34],[14,.5,.26],[38,.4,.30],[24,.3,.18]];
  it=w.map(([h,s,l])=>{const body=rgbH(h/360,s,l+(claro?.1:0));return {c:body,n:ton(ac,0,.6,.82),e:esc(body,.3)}})}
 else if(id=='osso'){
  const w=[[40,.38,.76],[36,.34,.68],[44,.30,.82],[30,.34,.62],[42,.42,.72],[34,.24,.78]];
  it=w.map(([h,s,l],i)=>{const body=rgbH(h/360,s,l);return {c:body,n:ton(i%2?ac:ac2,0,.55,.28),e:esc(body,.35)}})}
 else if(id=='papel'){
  const w=[[40,.50,.78],[36,.46,.72],[44,.42,.82],[32,.50,.68],[38,.52,.75],[42,.36,.70]];
  it=w.map(([h,s,l],i)=>{const body=rgbH(h/360,s,l);return {c:body,n:ton(i%2?ac2:ac,0,.6,.30),e:esc(body,.38)}})}
 else if(id=='holo'){
  it=[0,60,120,180,240,300].map(dh=>{const body=ton(ac,dh,.85,.58);return {c:body,n:[255,255,255],e:esc(body,.3)}})}
 else{   /* resina: a cor do tema, um pouco "lavada" para não gritar */
  const f=[[ac,0],[ac2,0],[mid,0],[ac,38],[ac2,-38],[ac,0,'neutro']];
  it=f.map(([c,dh,p])=>{const body=p?ton(ac,0,.12,Lm(.28,.52)):(()=>{const [h,s]=hsl(...ton(c,dh));return rgbH(h,clamp(s,.45,.85),Lm(.42,.46))})();
   return {c:body,n:null,e:esc(body,.26)}})}
 const rim=ton(ac,0,.9,.62);
 it.forEach(o=>{
  if(!o.n)o.n=lum(o.c)<150?[255,255,255]:[26,26,26];
  else if(m.num!='neon'&&Math.abs(lum(o.n)-lum(o.c))<80)o.n=lum(o.c)<150?[255,255,255]:[26,26,26];   /* número sempre legível */
  o.r=rim;o.v=o.v||esc(o.c,.55);o.h0=hsl(...o.c)[0]});
 return {id,m,it,claro}}

/* ---------- canvas ---------- */
let cv=null,cx=null,rodando=null,escala=Math.min(window.devicePixelRatio||1,2),lento=0;
function cria(){
 if(cv)return;
 cv=document.createElement('canvas');cv.id='d3d';cv.setAttribute('aria-hidden','true');
 if('popover' in HTMLElement.prototype)cv.setAttribute('popover','manual');   /* camada superior: aparece por cima de janelas (dialog) abertas */
 cv.style.cssText='position:fixed;inset:0;width:100vw;height:100dvh;margin:0;padding:0;border:0;background:transparent;pointer-events:none;overflow:visible;z-index:2147483000;display:none';
 document.body.appendChild(cv);cx=cv.getContext('2d')}
function mostra(on){
 if(on){cv.style.display='block';if(cv.showPopover){try{cv.showPopover()}catch(e){}}}
 else{if(cv.hidePopover){try{cv.hidePopover()}catch(e){}}cv.style.display='none'}}

/* ---------- animação ---------- */
const L_=unit([-.35,-.55,.76]),H_=unit([L_[0],L_[1],L_[2]+1]),LS2=unit([L_[0],L_[1],0]);
const ease=p=>1-Math.pow(1-p,2.3);
const ARCOS=[[0,.36,1],[.36,.62,.42],[.62,.80,.18],[.80,.92,.06]];   /* [início, fim, altura relativa] de cada quique */
function altura(p){for(const a of ARCOS){if(p>=a[0]&&p<a[1]){const u=(p-a[0])/(a[1]-a[0]);return 4*u*(1-u)*a[2]}}return 0}

/* posições espalhadas (nada de grade): sorteia dentro de uma elipse no meio da tela e afasta quem ficou colado */
function espalha(N,S,W,cx0,cy0){
 const k=Math.sqrt(N),rx=Math.min(W*.4,S*(1.5+1.5*k)),ry=Math.min(S*(1.2+.95*k),S*5),dmin=S*1.9,P=[];
 for(let i=0;i<N;i++){let melhor=null,md=-1;
  for(let t=0;t<40;t++){const a=Math.random()*6.283,r=Math.sqrt(Math.random()),q=[cx0+Math.cos(a)*r*rx,cy0+Math.sin(a)*r*ry];
   let d=1e9;P.forEach(o=>{d=Math.min(d,Math.hypot(o[0]-q[0],(o[1]-q[1])*1.15))});
   if(d>md){md=d;melhor=q}if(d>=dmin)break}
  P.push(melhor)}
 return P}
function monta(dados,W,H){
 const N=dados.length,P=paleta();
 let S=clamp(Math.min(W,H)*.1,30,58)*(N>6?Math.max(.62,Math.sqrt(6/N)):1);
 const lado=Math.random()<.5?-1:1;   /* arremesso vem da esquerda ou da direita */
 const cxm=W/2,cym=H*.43,pos=espalha(N,S,W,cxm,cym);
 const D=dados.map((d,i)=>{
  const g=geo(d.tipo),tg=alvo(g,d.rot);if(!tg)return null;
  const X=pos[i][0],Y=pos[i][1];
  const x0=lado<0?-S*3:W+S*3,y0=H*rnd(.55,1.0);
  const dx=X-x0,dy=Y-y0,dist=Math.hypot(dx,dy),dn=[dx/dist,dy/dist,0];
  /* orientação final: face escolhida de frente; texto de pé (±), exceto d4 */
  const A=alinha(tg.n);let psi;
  if(tg.u){const u2=apl(A,tg.u);psi=-Math.PI/2-Math.atan2(u2[1],u2[0])+rnd(-.5,.5)}else psi=rnd(0,Math.PI*2);
  const RT=mul(eixo([0,0,1],psi),A);
  /* rolar sem escorregar: ângulo = distância ÷ raio; o eixo é perpendicular ao sentido do arremesso */
  const ax=unit([-dn[1]+rnd(-.25,.25),dn[0]+rnd(-.25,.25),rnd(-.35,.35)]),ax2=unit([rnd(-1,1),rnd(-1,1),rnd(-.4,.4)]);
  const j=P.it[d.pi%P.it.length],crit=d.keep&&d.lados==20?(d.v==20?1:d.v==1?-1:0):0;
  return {g,d,S:S*(d.tipo=='d4'?1.08:d.tipo=='d20'?1.02:1),X,Y,x0,y0,RT,ax,ax2,th:dist/(S*.95),ph:rnd(.6,1.1),fase:rnd(0,6.28),
   t0:i*rnd(18,40)+rnd(0,70),T:rnd(1150,1400)*(N>12?.85:1),j,m:P.m,claro:P.claro,Hq:S*rnd(3.0,3.8),crit,
   sp:crit?Array.from({length:16},()=>({a:rnd(0,6.28),v:rnd(.9,2.4),z:rnd(.5,1)})):null}}).filter(Boolean);
 return D}

function estado(o,t){
 const p=clamp((t-o.t0)/o.T,0,1),f=ease(p),h=altura(p)*o.Hq;
 const R=mul(mul(eixo(o.ax,-o.th*(1-f)),eixo(o.ax2,o.ph*Math.pow(1-p,2)*Math.sin(o.fase+p*15))),o.RT);
 return {p,h,R,x:o.x0+(o.X-o.x0)*f,y:o.y0+(o.Y-o.y0)*f}}

function trilha(pts){cx.beginPath();pts.forEach((q,j)=>j?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath()}

/* textura "colada" na face: pontos, veios ou fibras, todos projetados com a mesma matriz do dado */
function textura(f,o,proj,pts,cen,a,faceCor){
 const m=o.m,r=f.r,P=(x,y)=>proj([f.c[0]+f.X[0]*x*r+f.Y[0]*y*r,f.c[1]+f.X[1]*x*r+f.Y[1]*y*r,f.c[2]+f.X[2]*x*r+f.Y[2]*y*r]);
 const p0=P(0,0),p1=P(1,0),un=Math.hypot(p1[0]-p0[0],p1[1]-p0[1])||1;
 cx.save();trilha(pts);cx.clip();
 if(m.tex=='speck'){
  const fraco=m.nome=='Papel / tinta'?.5:1;
  f.pts.forEach(d=>{const q=P(d.a,d.b);cx.fillStyle=d.t<0?`rgba(0,0,0,${.15*a*fraco})`:`rgba(255,255,255,${.13*a*fraco})`;cx.beginPath();cx.arc(q[0],q[1],Math.max(.6,d.r*un),0,6.3);cx.fill()})}
 else if(m.tex=='veio'){
  cx.lineCap='round';
  f.veios.forEach((v,k)=>{const A=P(v.a0,v.b0),B=P(v.a1,v.b1),C=P(v.a2,v.b2);
   cx.strokeStyle=rgba(o.j.v,.34*a);cx.lineWidth=Math.max(.8,un*(k?.035:.06));cx.beginPath();cx.moveTo(A[0],A[1]);cx.quadraticCurveTo(B[0],B[1],C[0],C[1]);cx.stroke();
   cx.strokeStyle=rgba(o.j.v,.16*a);cx.lineWidth=Math.max(.6,un*.12);cx.stroke()})}
 else if(m.tex=='grao'){
  const G=m.grao,c=Math.cos(f.th),s=Math.sin(f.th);cx.lineCap='round';
  for(let k=0;k<G.n;k++){const d=((k+f.off)/G.n*2-1)*1.3,w=Math.sin(k*2.1+f.hs*9)*.12;
   const A=P(c*-1.5-s*d,s*-1.5+c*d),B=P(c*0-s*(d+w),s*0+c*(d+w)),C=P(c*1.5-s*d,s*1.5+c*d);
   cx.strokeStyle=`rgba(${G.cor},${G.a*a*(.6+.4*Math.sin(k*3.3))})`;cx.lineWidth=Math.max(.6,un*(m.nome=='Metal escovado'?.025:.05));
   cx.beginPath();cx.moveTo(A[0],A[1]);cx.quadraticCurveTo(B[0],B[1],C[0],C[1]);cx.stroke()}}
 cx.restore()}

function desenhaDado(o,e,t,esc,alfa){
 const g=o.g,S=o.S,Dd=1500,{R,h}=e,m=o.m,j=o.j;
 const px=e.x,py=e.y-h*.55;
 const proj=p=>{const w=apl(R,p),k=Dd/(Dd-(h+w[2]*S));return [px+w[0]*S*k,py+w[1]*S*k]};
 const pousou=e.p>=.92,tL=o.t0+o.T*.92,q=(t-tL)/1000,sem=!o.d.keep&&pousou?clamp((t-tL)/300,0,1):0;   /* dado descartado vira cinza ao parar */
 let cor=j.c,edge=j.e,numc=j.n;
 if(sem){const mm=(cor[0]+cor[1]+cor[2])/3,de=c=>c.map(v=>v+(mm*.9-v)*sem);cor=de(cor);edge=de(edge);numc=de(numc)}
 /* brilho de crítico (d20 = 20) ou falha crítica (d20 = 1) depois de parar */
 if(o.crit&&pousou){const c=o.crit>0?[255,205,70]:[255,70,80];
  if(q>=0&&q<1.8){const a=Math.max(0,1-q/1.8)*(.55+.2*Math.sin(q*9)),gr=cx.createRadialGradient(px,py,S*.6,px,py,S*2.3);
   gr.addColorStop(0,rgba(c,a*alfa));gr.addColorStop(1,rgba(c,0));cx.fillStyle=gr;cx.beginPath();cx.arc(px,py,S*2.3,0,6.3);cx.fill()}
  if(q>=0&&q<1.3){o.sp.forEach(s=>{const u=q/1.3,d=s.v*S*1.6*(1-Math.pow(1-u,2)),sx=px+Math.cos(s.a)*d,sy=py+Math.sin(s.a)*d*.8+u*u*S*.9,rr=S*.09*s.z*(1-u*.7);
   cx.fillStyle=rgba(u<.5?[255,245,200]:c,(1-u)*alfa);cx.beginPath();cx.moveTo(sx,sy-rr*2.2);cx.lineTo(sx+rr*.6,sy-rr*.6);cx.lineTo(sx+rr*2.2,sy);cx.lineTo(sx+rr*.6,sy+rr*.6);cx.lineTo(sx,sy+rr*2.2);cx.lineTo(sx-rr*.6,sy+rr*.6);cx.lineTo(sx-rr*2.2,sy);cx.lineTo(sx-rr*.6,sy-rr*.6);cx.closePath();cx.fill()})}}
 /* onda de impacto ao pousar, na cor do dado */
 if(pousou&&q>=0&&q<.5){const u=q/.5;cx.strokeStyle=rgba(m.glow?edge:cor,(1-u)*.32*alfa);cx.lineWidth=Math.max(1,S*.06*(1-u));cx.beginPath();cx.ellipse(e.x,e.y+S*.6,S*(.9+u*1.1),S*(.3+u*.4),0,0,6.3);cx.stroke()}
 cx.lineJoin='round';
 const rn=g.F.map(f=>apl(R,f.n)),ord=[];
 g.F.forEach((f,i)=>{if(rn[i][2]>.01)ord.push(i)});
 const trans=m.alfa<1,costas=[];
 if(trans)g.F.forEach((f,i)=>{if(rn[i][2]<=.01)costas.push(i)});
 const neonP=m.glow&&m.num=='neon'?[]:null;
 const rimK=m.rim;
 const face=(i,tras)=>{
  const f=g.F[i],n=rn[i],nz=tras?-n[2]:n[2],dif=Math.max(0,dot(tras?[-n[0],-n[1],-n[2]]:n,L_)),hh=Math.max(0,dot(n,H_));
  const sp=tras?0:Math.pow(hh,m.shin)*m.spec,pts=f.idx.map(k=>proj(g.V[k]));
  let k=m.amb+m.dif*dif,c0=cor;
  if(m.tex=='irid'){c0=rgbH((j.h0+.2*dot(n,[.4,.6,.7])+f.hs*.12+1)%1,.85,.6)}
  if(m.env){const ev=.5+.5*Math.sin(5.2*n[0]-3.1*n[1]+2.2*n[2]+f.hs*6);k*=1-m.env*.3+m.env*ev*.5}
  const rim=Math.pow(1-clamp(nz,0,1),2)*rimK;
  let c=c0.map((v,x)=>clamp(v*k+j.r[x]*rim+255*sp*(m.env>.8?.75:1),0,255));
  const a=(tras?.4:1)*m.alfa*alfa;
  let cen=[0,0];pts.forEach(q=>{cen[0]+=q[0];cen[1]+=q[1]});cen[0]/=pts.length;cen[1]/=pts.length;
  let rad=0;pts.forEach(q=>{rad=Math.max(rad,Math.hypot(q[0]-cen[0],q[1]-cen[1]))});
  /* gradiente suave dentro da face (mais claro do lado da luz) */
  const gr=cx.createLinearGradient(cen[0]+LS2[0]*rad,cen[1]+LS2[1]*rad,cen[0]-LS2[0]*rad,cen[1]-LS2[1]*rad);
  gr.addColorStop(0,rgba(c.map(v=>v*1.12+4),a));gr.addColorStop(1,rgba(c.map(v=>v*.86),a));
  trilha(pts);cx.fillStyle=gr;cx.fill();
  if(tras)return;
  if(m.tex&&m.tex!='irid'&&nz>.1)textura(f,o,proj,pts,cen,nz*alfa,c);
  /* mancha de brilho */
  if(m.gloss&&sp>.04){cx.save();trilha(pts);cx.clip();
   const gg=cx.createRadialGradient(cen[0]-LS2[0]*rad*.3,cen[1]-LS2[1]*rad*.3,0,cen[0]-LS2[0]*rad*.3,cen[1]-LS2[1]*rad*.3,rad*1.05);
   gg.addColorStop(0,`rgba(255,255,255,${Math.min(.8,sp*m.gloss*1.25)*alfa})`);gg.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=gg;cx.fillRect(cen[0]-rad*1.3,cen[1]-rad*1.3,rad*2.6,rad*2.6);cx.restore()}
  /* contorno + bisel (borda interna clara do lado da luz) */
  if(neonP){neonP.push(pts)}
  else{cx.strokeStyle=rgba(m.alfa<1?edge:edge,(m.alfa<1?.85:1)*alfa);cx.lineWidth=Math.max(1,S*.05);trilha(pts);cx.stroke()}
  if(m.bis>0){const ip=pts.map(q=>[cen[0]+(q[0]-cen[0])*.86,cen[1]+(q[1]-cen[1])*.86]);
   cx.strokeStyle=`rgba(255,255,255,${(.07+.26*dif)*m.bis*alfa*(m.alfa<1?1.4:1)})`;cx.lineWidth=Math.max(.8,S*.035);trilha(ip);cx.stroke()}
  /* rótulos */
  if(g.base=='d4'){
   f.idx.forEach(mm=>{const v=g.V[mm],cc=[f.c[0]+(v[0]-f.c[0])*.58,f.c[1]+(v[1]-f.c[1])*.58,f.c[2]+(v[2]-f.c[2])*.58];
    rotulo(g.L[mm],cc,f.n,unit(sub(v,f.c)),f.r*1.3,proj,o,numc,nz*alfa,esc)})}
  else{const s=g.L[i];if(s)rotulo(s,f.c,f.n,f.u,f.r*(s.length>1?.82:1.05),proj,o,numc,nz*alfa,esc,g.tipo=='dF')}};
 if(m.deus)DADOS_DEUSES.luz(cx,o,px,py,alfa);
 costas.forEach(i=>face(i,true));
 if(m.deus)DADOS_DEUSES.miolo(cx,o,proj,R,t,alfa);
 ord.forEach(i=>face(i,false));
 if(m.deus)DADOS_DEUSES.arestas(cx,o,ord,proj,alfa,t);
 /* neon: as arestas brilham (um único traço com sombra colorida por dado) */
 if(neonP){cx.save();cx.lineCap='round';cx.lineJoin='round';
  cx.shadowColor=rgba(edge,.95*alfa);cx.shadowBlur=Math.max(3,S*.34*esc);cx.strokeStyle=rgba(edge,alfa);cx.lineWidth=Math.max(1.4,S*.07);
  cx.beginPath();neonP.forEach(pts=>{pts.forEach((q,x)=>x?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath()});cx.stroke();
  cx.shadowBlur=0;cx.strokeStyle=rgba(misto(edge,[255,255,255],.55),.9*alfa);cx.lineWidth=Math.max(.8,S*.022);cx.stroke();cx.restore()}
 }

/* escreve o rótulo "colado" na face: a matriz leva o texto (100 px = tam em unidades do modelo) para o plano da face projetada */
function rotulo(str,c3,n,u,tam,proj,o,numc,vis,esc,fate){
 if(!str)return;
 const tx=cross(n,u),ty=[-u[0],-u[1],-u[2]],k=tam/100,p0=proj(c3),a=proj([c3[0]+tx[0]*k,c3[1]+tx[1]*k,c3[2]+tx[2]*k]),b=proj([c3[0]+ty[0]*k,c3[1]+ty[1]*k,c3[2]+ty[2]*k]);
 const est=o.m.num,claroN=lum(numc)>140;
 cx.save();cx.setTransform(esc*(a[0]-p0[0]),esc*(a[1]-p0[1]),esc*(b[0]-p0[0]),esc*(b[1]-p0[1]),esc*p0[0],esc*p0[1]);
 cx.globalAlpha=clamp(vis*3,0,1);cx.textAlign='center';cx.textBaseline='middle';
 cx.font=`800 ${fate?120:100}px ${o.m.deus?'Georgia,"Times New Roman",serif':'system-ui,Segoe UI,Arial,sans-serif'}`;cx.lineJoin='round';
 const sub6=str=='6'||str=='9'||str=='60'||str=='90';
 if(est=='neon'){
  cx.shadowColor=rgba(numc,.95);cx.shadowBlur=Math.max(3,o.S*.22*esc);cx.fillStyle=rgba(numc,1);cx.fillText(str,0,4);
  cx.shadowBlur=0;cx.fillStyle=rgba(misto(numc,[255,255,255],.6),.95);cx.fillText(str,0,4);
  if(sub6){cx.fillStyle=rgba(numc,1);cx.fillRect(-20,50,40,9)}}
 else if(est=='grav'){   /* gravado fundo: reflexo claro embaixo, número escuro por cima */
  cx.fillStyle='rgba(255,255,255,.38)';cx.fillText(str,2,8);
  cx.fillStyle=rgba(numc,1);cx.fillText(str,0,4);
  cx.strokeStyle='rgba(0,0,0,.28)';cx.lineWidth=3;cx.strokeText(str,0,3);
  if(sub6){cx.fillStyle=rgba(numc,1);cx.fillRect(-20,50,40,9)}}
 else{   /* pintado, com contorno que garante a leitura */
  cx.lineWidth=9;cx.strokeStyle=claroN?'rgba(0,0,0,.45)':'rgba(255,255,255,.5)';cx.strokeText(str,0,4);cx.fillStyle=rgba(numc,1);cx.fillText(str,0,4);
  if(sub6)cx.fillRect(-20,50,40,9)}
 cx.restore()}

function frame(R,t){
 const W=R.W,H=R.H,esc=R.esc;
 cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);
 let alfa=1;if(t>R.fimHold)alfa=clamp(1-(t-R.fimHold)/R.fade,0,1);
 const L=R.dados.map(o=>({o,e:estado(o,t)})).filter(q=>t>=q.o.t0);
 /* sombras primeiro: macias, e coloridas por baixo nos materiais que brilham */
 cx.setTransform(esc,0,0,esc,0,0);
 L.forEach(({o,e})=>{const k=clamp(1-e.h/(o.Hq*1.6),.15,1),s=o.S,dens=o.claro?.72:1;
  cx.save();cx.translate(e.x+e.h*.18,e.y+s*.64);cx.scale(1,.38*(.9-.2*(1-k)));
  const r=s*(1.1-.25*(1-k)),gr=cx.createRadialGradient(0,0,0,0,0,r);
  gr.addColorStop(0,`rgba(0,0,0,${.5*k*alfa*dens})`);gr.addColorStop(.55,`rgba(0,0,0,${.24*k*alfa*dens})`);gr.addColorStop(1,'rgba(0,0,0,0)');
  cx.fillStyle=gr;cx.beginPath();cx.arc(0,0,r,0,6.3);cx.fill();
  if(o.m.glow){const g2=cx.createRadialGradient(0,0,0,0,0,r*1.5);g2.addColorStop(0,rgba(o.j.e,.36*o.m.glow*k*alfa));g2.addColorStop(1,rgba(o.j.e,0));cx.fillStyle=g2;cx.beginPath();cx.arc(0,0,r*1.5,0,6.3);cx.fill()}
  cx.restore()});
 L.sort((a,b)=>a.e.y-b.e.y).forEach(({o,e})=>{cx.setTransform(esc,0,0,esc,0,0);desenhaDado(o,e,t,esc,alfa)});
 cx.setTransform(1,0,0,1,0,0)}

function termina(R){
 if(rodando!==R)return;rodando=null;cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);mostra(false);cv.width=cv.height=0;R.ok()}

function play(partes,op){
 return new Promise(res=>{
  try{
   if(document.hidden||!ligado())return res();
   const dados=lerDados(partes);if(!dados.length)return res();
   cria();
   if(rodando){const A=rodando;rodando=null;A.ok()}   /* uma nova rolagem encerra a anterior na hora */
   const W=window.innerWidth,H=window.innerHeight;
   cv.width=Math.round(W*escala);cv.height=Math.round(H*escala);
   if(window.DADOS_DEUSES)DADOS_DEUSES.de(partes[0]&&partes[0].deus);
   const D=monta(dados,W,H);if(window.DADOS_DEUSES)DADOS_DEUSES.de();
   D.forEach(o=>{if(o.m.deus)o.S*=1.2});if(!D.length)return res();
   const pouso=Math.max(...D.map(o=>o.t0+o.T*.93));
   const R={dados:D,W,H,esc:escala,ok:res,t0:performance.now(),pouso,fimHold:pouso+1500,fade:450,ult:0,lentos:0};
   rodando=R;mostra(true);
   setTimeout(()=>{if(R.ok){R.ok();R.ok=()=>{}}},pouso+120);   /* o chat espera os dados pararem (mesmo com a aba em segundo plano) */
   const ciclo=agora=>{
    if(rodando!==R)return;
    const t=agora-R.t0;
    if(R.ult&&agora-R.ult>34&&++R.lentos>=8&&escala>1){escala=1;R.esc=1;cv.width=Math.round(W);cv.height=Math.round(H);lento=1}   /* aparelho engasgando: baixa a resolução */
    R.ult=agora;
    try{frame(R,t)}catch(e){console.warn('[dados3d]',e);termina(R);return}
    if(t>=R.fimHold+R.fade){termina(R);return}
    requestAnimationFrame(ciclo)};
   requestAnimationFrame(ciclo);
  }catch(e){console.warn('[dados3d]',e);res()}})}

/* ---------- ligação com o chat: a mensagem só aparece quando os dados param ---------- */
const pend=new Set();
function chat(m,add){
 try{
  if(!m||m.html||m.erro||!m.partes||!m.partes.length||m.partes[0].txt||!ligado())return add(m);
  if(m.id&&pend.has(m.id))return true;
  const meu=m.local||(typeof NV!='undefined'&&NV.user&&m.user_id==NV.user.id);
  if(!meu){if(!outros())return add(m);const idade=Date.now()-Date.parse(m.created_at);if(!(idade>=-5000&&idade<20000))return add(m)}
  if(!lerDados(m.partes).length)return add(m);
  if(m.id)pend.add(m.id);
  play(m.partes).then(()=>{if(m.id)pend.delete(m.id);add(m)});
  return true;
 }catch(e){return add(m)}}

/* desenha UM quadro parado no instante t (ms) — só para testes visuais */
function quadro(partes,t){cria();const W=window.innerWidth,H=window.innerHeight;cv.width=Math.round(W*escala);cv.height=Math.round(H*escala);
 const D=monta(lerDados(partes),W,H),pouso=Math.max(...D.map(o=>o.t0+o.T*.93));mostra(true);frame({dados:D,W,H,esc:escala,fimHold:1e9,fade:1},t<0?pouso+50:t)}
function alterna(){const v=ligado()?'off':'on';LS.set('arton_d3d',v);return v=='on'}
/* rolagem de demonstração (🎨 Temas → 🎲 Testar): um dado de cada tipo, em três jogos de cor, mesmo com os dados desligados */
function testar(){
 const sorteia=s=>1+Math.floor(Math.random()*s),L=s=>`1d${s}[${sorteia(s)}]`,tem=LS.get('arton_d3d','');
 LS.set('arton_d3d','on');
 const r=play([{detalhe:[L(4),L(6),L(8)].join(' ')},{detalhe:[L(10),L(12),'1d20[20]'].join(' ')},{detalhe:'1d%['+sorteia(100)+'] 1d20['+sorteia(20)+']'}]);
 r.then(()=>LS.set('arton_d3d',tem));return r}
window.D3D={play,chat,lerDados,ligado,outros,geo,quadro,alterna,testar,matAtual,
 materiais:()=>Object.keys(MAT).map(k=>[k,MAT[k].nome]),matEscolha,matDoTema,
 set(k,v){LS.set(k=='o'?'arton_d3d_o':k=='m'?'arton_d3d_m':'arton_d3d',v)}};
})();
