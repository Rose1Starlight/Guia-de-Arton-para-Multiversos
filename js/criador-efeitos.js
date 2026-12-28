/* ===== Efeitos vivos dos temas criados: cursor, rastro, clique, passantes e camadas ===== */
(()=>{
let T=null,segue=null,timer=0,quadro=0,mx=innerWidth/2,my=innerHeight/2,px=mx,py=my,ultimo=0,audio=null;
const calmo=matchMedia('(prefers-reduced-motion: reduce)');
const estilo=document.createElement('style'),palco=document.createElement('div'),veu=document.createElement('div');
palco.id='tm-palco';veu.id='tm-veu';palco.setAttribute('aria-hidden','true');veu.setAttribute('aria-hidden','true');
document.head.append(estilo);document.body.append(veu,palco);
const letras=v=>[...new Intl.Segmenter().segment(String(v).replace(/\s/g,''))].map(x=>x.segment);
function peca(txt,img,tam,i=0){const l=letras(txt),e=document.createElement(img?'img':'span');
 if(img){e.src=img;e.alt='';e.style.width=tam+'px'}else{e.textContent=l.length?l[i%l.length]:'✨';e.style.fontSize=tam+'px'}
 e.className='tm-peca';return e}
/* anima e some; o limite evita travar o celular */
function solta(e,x,y,quadros,dur){if(palco.childElementCount>150)return;e.style.left=x+'px';e.style.top=y+'px';palco.append(e);
 e.animate(quadros,{duration:dur,easing:'ease-out',fill:'forwards'}).onfinish=()=>e.remove()}
const M='translate(-50%,-50%) ';

document.addEventListener('tema-pinta',ev=>{
 T=ev.detail;clearInterval(timer);cancelAnimationFrame(quadro);palco.textContent='';veu.className='';veu.style.opacity='';estilo.textContent='';segue=null;
 if(!T)return;
 const R=`html:root[data-skin="${T.id}"]`;let c='';
 if(T.curs=='crosshair')c+=`${R},${R} body{cursor:crosshair}`;
 if(T.curs=='emoji'){const k=document.createElement('canvas');k.width=k.height=T.ctam;const g=k.getContext('2d');g.font=T.ctam*.85+'px serif';g.textBaseline='top';g.fillText(letras(T.cemoji)[0]||'🗡️',0,T.ctam*.05);c+=`${R},${R} body{cursor:url(${k.toDataURL()}) 2 2,auto}`}
 if(T.cursor2)c+=`${R} :is(button,a,select,summary,label){cursor:url("${T.cursor2}"),pointer}`;
 const H={levantar:'translate:0 -5px',crescer:'scale:1.02',brilhar:`filter:brightness(1.2);box-shadow:0 0 22px ${T.ac}`,inclinar:'rotate:-.6deg'}[T.hover];
 if(H)c+=`${R} .card{transition:.2s}@media(hover:hover){${R} .card:hover{${H}}}`;
 estilo.textContent=c;
 if(T.camada!='nada'){veu.className='c-'+T.camada;veu.style.opacity=T.cforca/100}
 if(calmo.matches)return;
 if(T.seg=='seguidor'||T.seg=='anel'){segue=T.seg=='anel'?document.createElement('i'):peca(T.segtxt,T.segimg,T.segtam);
  segue.classList.add(T.seg=='anel'?'tm-anel':'tm-peca');if(T.seg=='anel')segue.style.width=segue.style.height=T.segtam*2+'px';palco.append(segue)}
 if(segue||T.seg=='lanterna'){if(T.seg=='lanterna'){veu.className='c-lanterna';veu.style.opacity=1}
  const passo=()=>{const k=T.seg=='seguidor'?.08:.3;px+=(mx-px)*k;py+=(my-py)*k;
   if(segue){segue.style.transform=`translate(${px}px,${py}px) translate(${T.seg=='anel'?'-50%,-50%':'12px,12px'})`}
   else{veu.style.setProperty('--mx',px+'px');veu.style.setProperty('--my',py+'px')}
   quadro=requestAnimationFrame(passo)};passo()}
 let n=0;
 const passa=()=>{if(document.hidden||!(T.patxt||T.paimg))return;
  const d=T.padir=='sorte'?['dir','esq','baixo','cima','diag'][Math.random()*5|0]:T.padir,W=innerWidth,H=innerHeight,m=T.patam,
  [x0,y0,x1,y1]={dir:[-m,0,W+m,0],esq:[W+m,0,-m,0],baixo:[0,-m,0,H+m],cima:[0,H+m,0,-m],diag:[-m,-m,W+m,H+m]}[d];
  const ox=(d=='baixo'||d=='cima')?W*(.1+Math.random()*.8):0,oy=(d=='dir'||d=='esq')?H*(.15+Math.random()*.6):0;
  const q=Array.from({length:21},(_,i)=>{const f=i/20,o=T.pamov=='onda'?Math.sin(f*12)*40:T.pamov=='pulo'?-Math.abs(Math.sin(f*16))*60:0,v=d=='baixo'||d=='cima';
   return {transform:`${M}translate(${ox+x0+(x1-x0)*f+(v?o:0)}px,${oy+y0+(y1-y0)*f+(v?0:o)}px) rotate(${T.pamov=='giro'?f*1080:0}deg)`}});
  const e=peca(T.patxt,T.paimg,m,n++);e.style.left=e.style.top='0';palco.append(e);e.animate(q,{duration:T.padur*1000}).onfinish=()=>e.remove()};
 passa();timer=setInterval(passa,T.pacada*1000);
});

function som(k){try{audio=audio||new AudioContext();const a=audio.currentTime;
 const notas={clique:[[700,0,.05]],moeda:[[988,0,.08],[1319,.07,.25]],magia:[[523,0,.15],[784,.08,.15],[1047,.16,.3]],tambor:[[90,0,.22]]}[k];
 for(const [f,i,d] of notas){const o=audio.createOscillator(),g=audio.createGain();o.type=k=='tambor'?'triangle':'sine';o.frequency.value=f;
  g.gain.setValueAtTime(k=='tambor'?.25:.08,a+i);g.gain.exponentialRampToValueAtTime(.001,a+i+d);o.connect(g).connect(audio.destination);o.start(a+i);o.stop(a+i+d)}}catch(e){}}

addEventListener('pointerdown',e=>{if(!T)return;mx=e.clientX;my=e.clientY;
 if(T.som!='nada'&&e.target.closest&&e.target.closest('button,a,summary,.card'))som(T.som);
 if(calmo.matches||T.cli=='nada')return;
 if(T.cli=='tremer'){document.querySelector('main,.wrap:not(header)')?.animate([0,-7,6,-4,3,0].map(v=>({translate:v+'px'})),300);return}
 if(T.cli=='onda'){for(let i=0;i<3;i++){const o=document.createElement('i');o.className='tm-anel';o.style.width=o.style.height=T.clitam*4+'px';
   solta(o,mx,my,[{transform:M+'scale(0)',opacity:1},{transform:M+`scale(${1+i*.5})`,opacity:0}],500+i*200)}return}
 if(T.cli=='carimbo'){solta(peca(T.clitxt,T.cliimg,T.clitam*2.5),mx,my,[{transform:M+'scale(2.4) rotate(-30deg)',opacity:0},{transform:M+'scale(1) rotate(-12deg)',opacity:1,offset:.25},{transform:M+'scale(1) rotate(-12deg)',opacity:0}],900);return}
 for(let i=0;i<T.cliqtd;i++){const a=Math.random()*6.283,r=40+Math.random()*90;
  let x=Math.cos(a)*r,y=Math.sin(a)*r;if(T.cli=='subir'){x*=.4;y=-60-r}if(T.cli=='queda'){y=80+r}
  solta(peca(T.clitxt,T.cliimg,T.clitam,i),mx,my,[{transform:M,opacity:1},{transform:`${M}translate(${x}px,${y}px) rotate(${x*3}deg)`,opacity:0}],600+Math.random()*500)}
},{passive:true});
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;
 if(!T||T.seg!='rastro'||calmo.matches||e.timeStamp-ultimo<45)return;ultimo=e.timeStamp;
 solta(peca(T.segtxt,T.segimg,T.segtam,palco.childElementCount),mx,my,[{transform:M,opacity:.9},{transform:M+'translateY(24px) scale(.2)',opacity:0}],700)},{passive:true});
})();
