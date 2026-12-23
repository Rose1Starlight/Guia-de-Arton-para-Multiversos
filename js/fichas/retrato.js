/* =====================================================================
   RETRATO (aparência) 1:1 — imagem por link ou do computador (arrastar, colar ou escolher)
   Imagens locais são reduzidas (máx. 720 px) para caber no armazenamento do navegador.
   ===================================================================== */
function imgReduzir(file){return new Promise((ok,err)=>{
 if(!file||!/^image\//.test(file.type))return err('Escolha um arquivo de imagem');
 const rd=new FileReader();rd.onerror=()=>err('Não consegui ler o arquivo');
 rd.onload=()=>{const im=new Image();im.onerror=()=>err('Imagem inválida');
  im.onload=()=>{const M=720,k=Math.min(1,M/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.max(1,Math.round(im.naturalWidth*k)),h=Math.max(1,Math.round(im.naturalHeight*k));
   const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
   g.drawImage(im,0,0,w,h);let out=c.toDataURL('image/webp',.88);   // webp preserva transparência
   if(!out.startsWith('data:image/webp')){g.globalCompositeOperation='destination-over';g.fillStyle='#0d0d1c';g.fillRect(0,0,w,h);out=c.toDataURL('image/jpeg',.88)}
   ok(out)};im.src=rd.result};rd.readAsDataURL(file)})}
/* ---- zoom e enquadramento ----
   f.imgPos = ponto da imagem (em %) que fica ancorado no quadro · f.imgZ = zoom sobre o enquadramento “preenche o quadro” (1 = 100%).
   A mesma conta vale para o retrato, a Biografia e o token do VTT: a imagem tem k = cobrir × zoom e
   o deslocamento é (quadro − imagem) × posição%. */
const IMG_ZMIN=.5,IMG_ZMAX=4;
const imgZ=f=>{const z=+(f&&f.imgZ);return z>=IMG_ZMIN&&z<=IMG_ZMAX?z:1};
const imgP=p=>({x:Number.isFinite(+(p&&p.x))?+p.x:50,y:Number.isFinite(+(p&&p.y))?+p.y:50});
/* retângulo da imagem dentro de um quadro de proporção a (largura/altura), em % do quadro */
function imgGeo(w,h,pos,z,a){a=a||1;pos=imgP(pos);z=z||1;const k=Math.max(a/w,1/h)*z,W=w*k/a,H=h*k;return {W:W*100,H:H*100,L:(1-W)*pos.x,T:(1-H)*pos.y}}
function imgAplica(im){if(!im||!im.naturalWidth)return;const box=im.parentElement,a=+(box&&box.dataset.ra)||1,g=imgGeo(im.naturalWidth,im.naturalHeight,{x:im.dataset.px,y:im.dataset.py},+im.dataset.z||1,a);
 im.classList.add('rt-ok');im.style.cssText=`width:${g.W}%;height:${g.H}%;left:${g.L}%;top:${g.T}%`}
function imgSweep(){document.querySelectorAll('img[data-rz]').forEach(im=>{if(im.complete)imgAplica(im)})}
document.addEventListener('load',e=>{const im=e.target;if(im&&im.tagName=='IMG'&&im.dataset&&im.dataset.rz)imgAplica(im)},true);
/* grava zoom/posição na ficha e atualiza tudo o que está na tela (retrato, Biografia, ampliação, controles) */
function imgView(f,z,pos,salvar){if(z!=null)f.imgZ=Math.min(IMG_ZMAX,Math.max(IMG_ZMIN,Math.round(z*100)/100));if(pos)f.imgPos={x:Math.min(100,Math.max(0,Math.round(pos.x*10)/10)),y:Math.min(100,Math.max(0,Math.round(pos.y*10)/10))};
 const P=imgP(f.imgPos),Z=imgZ(f);
 document.querySelectorAll('img[data-rz]').forEach(im=>{im.dataset.z=Z;im.dataset.px=P.x;im.dataset.py=P.y;imgAplica(im)});
 document.querySelectorAll('input[data-rt=z]').forEach(i=>i.value=Z);document.querySelectorAll('input[data-rt=x]').forEach(i=>i.value=P.x);document.querySelectorAll('input[data-rt=y]').forEach(i=>i.value=P.y);
 document.querySelectorAll('.rt-zv').forEach(o=>o.textContent=Math.round(Z*100)+'%');
 if(salvar){save();if(typeof VT!='undefined'&&VT.open&&typeof vtDraw=='function'){try{vtDraw()}catch(err){}}}}
function imgSet(v){const f=cur();if(!f)return;f.img=v;f.imgv=Date.now();f.imgPos={x:50,y:50};f.imgZ=1;save();renderFichas();
 if(FXERR)toast('⚠️ Sem espaço para salvar a imagem — use um link ou uma imagem menor');}
async function imgArquivo(file){try{imgSet(await imgReduzir(file))}catch(e){toast(typeof e=='string'?e:'Não foi possível usar a imagem')}}
const imgUrlOk=u=>/^https?:\/\/\S+$/i.test(u)||/^data:image\/[a-z+.-]+;base64,/i.test(u);

document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||!el.closest('#v-fichas,#modal'))return;const a=el.dataset.a,f=cur();if(!f)return;
 switch(a){
 case 'imgfile':$('rt-file')?.click();break;
 case 'imglink':{const b=$('rt-link');if(b){b.hidden=false;const i=$('rt-url');i.value=/^https?:/.test(f.img)?f.img:'';i.focus()}break}
 case 'imglinkx':$('rt-link').hidden=true;break;
 case 'imglinkok':{const u=($v('rt-url')||'').trim();if(!imgUrlOk(u))return toast('Cole o endereço completo da imagem (começa com https://)');imgSet(u);break}
 case 'imgdel':f.img='';f.imgv=Date.now();save();renderFichas();break;
 case 'imgzoom':modal(`<div class="topo"><h2>${esc(f.nome)}</h2><button data-fechar>✕</button></div><img class="rt-big" src="${esc(f.img)}" alt="Aparência de ${esc(f.nome)}" referrerpolicy="no-referrer">`);break;
 case 'imgzp':imgView(f,imgZ(f)*1.2,null,true);break;
 case 'imgzm':imgView(f,imgZ(f)/1.2,null,true);break;
 case 'imgz1':imgView(f,1,{x:50,y:50},true);break;
 }});
document.addEventListener('change',e=>{if(e.target.id=='rt-file'){const fl=e.target.files[0];e.target.value='';if(fl)imgArquivo(fl)}});
document.addEventListener('keydown',e=>{if(e.target.id=='rt-url'&&e.key=='Enter'){e.preventDefault();document.querySelector('[data-a=imglinkok]')?.click()}
 if(e.target.id=='rt-drop'&&(e.key=='Enter'||e.key==' ')){e.preventDefault();$('rt-file')?.click()}});
document.addEventListener('input',e=>{const el=e.target;if(!el.dataset.rt)return;const f=cur();if(!f)return;const k=el.dataset.rt;
 if(k=='z'){imgView(f,+el.value,null,true);return}
 if(k=='x'||k=='y'){const P=imgP(f.imgPos);P[k]=+el.value;imgView(f,null,P,true)}});
/* tamanho e formato da imagem grande (só Biografia) */
document.addEventListener('change',e=>{const el=e.target,k=el.dataset&&el.dataset.rt;if(k!='tam'&&k!='fmt')return;const f=cur();if(!f)return;f.bioImg=Object.assign({t:'g',r:'1/1'},f.bioImg);
 if(k=='tam')f.bioImg.t=el.value;else f.bioImg.r=el.value;save();renderFichas()});
/* arrastar a imagem para movê-la e roda do mouse para o zoom */
let rtDrag=null;
document.addEventListener('pointerdown',e=>{const im=e.target.closest&&e.target.closest('.rt-box img[data-rz]');if(!im||e.button>0)return;const f=cur();if(!f)return;
 const r=im.parentElement.getBoundingClientRect();rtDrag={f,im,x:e.clientX,y:e.clientY,r,p:imgP(f.imgPos),id:e.pointerId};try{im.setPointerCapture(e.pointerId)}catch(err){}im.classList.add('arrasta');e.preventDefault()});
document.addEventListener('pointermove',e=>{const d=rtDrag;if(!d||e.pointerId!=d.id)return;
 /* a imagem anda (dx / largura do quadro) × 100 pontos percentuais; como deslocamento = (1 − tamanho) × posição, divide-se por (1 − tamanho) */
 const g=imgGeo(d.im.naturalWidth,d.im.naturalHeight,d.p,imgZ(d.f),d.r.width/d.r.height),fx=1-g.W/100,fy=1-g.H/100,P={x:d.p.x,y:d.p.y};
 if(Math.abs(fx)>.01)P.x=d.p.x+(e.clientX-d.x)/d.r.width*100/fx;
 if(Math.abs(fy)>.01)P.y=d.p.y+(e.clientY-d.y)/d.r.height*100/fy;
 imgView(d.f,null,P,false)});
const rtFim=e=>{const d=rtDrag;if(!d||(e.pointerId!=null&&e.pointerId!=d.id))return;rtDrag=null;d.im.classList.remove('arrasta');imgView(d.f,null,null,true)};
document.addEventListener('pointerup',rtFim);document.addEventListener('pointercancel',rtFim);
document.addEventListener('wheel',e=>{const im=e.target.closest&&e.target.closest('.rt-box img[data-rz]');if(!im)return;const f=cur();if(!f)return;e.preventDefault();imgView(f,imgZ(f)*(e.deltaY<0?1.1:1/1.1),null,true)},{passive:false});
/* arrastar e soltar */
document.addEventListener('dragover',e=>{if(e.target.closest&&e.target.closest('#rt-drop')){e.preventDefault();$('rt-drop').classList.add('over')}});
document.addEventListener('dragleave',e=>{if(e.target.closest&&e.target.closest('#rt-drop'))$('rt-drop').classList.remove('over')});
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('#rt-drop');if(!d)return;e.preventDefault();d.classList.remove('over');
 const fl=[...e.dataTransfer.files].find(x=>/^image\//.test(x.type));if(fl)return imgArquivo(fl);
 const u=(e.dataTransfer.getData('text/uri-list')||e.dataTransfer.getData('text/plain')||'').trim().split('\n')[0];if(imgUrlOk(u))imgSet(u);else toast('Solte um arquivo de imagem ou um link de imagem')});
/* colar (Ctrl+V) na aba Principal */
document.addEventListener('paste',e=>{if(view!='fichas'||(UI.tab!='main'&&UI.tab!='bio')||!cur())return;const t=e.target;
 if(t.matches&&t.matches('input:not(#rt-url),textarea,select')&&!t.closest('#rt-drop'))return;
 const it=[...(e.clipboardData?.items||[])].find(x=>x.kind=='file'&&/^image\//.test(x.type));
 if(it){e.preventDefault();imgArquivo(it.getAsFile());return}
 if(t.id=='rt-url')return;
 const txt=(e.clipboardData?.getData('text')||'').trim();if(t.closest&&t.closest('#rt-drop')&&imgUrlOk(txt)){e.preventDefault();imgSet(txt)}});
/* imagem que não carrega (link bloqueado/quebrado) */
document.addEventListener('error',e=>{const im=e.target;if(im&&im.id=='rt-img'){im.hidden=true;const m=im.parentElement.querySelector('.rt-err');if(m)m.hidden=false}},true);
