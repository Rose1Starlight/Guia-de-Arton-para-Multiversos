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
function imgSet(v){const f=cur();if(!f)return;f.img=v;f.imgv=Date.now();f.imgPos={x:50,y:50};save();renderFichas();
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
 }});
document.addEventListener('change',e=>{if(e.target.id=='rt-file'){const fl=e.target.files[0];e.target.value='';if(fl)imgArquivo(fl)}});
document.addEventListener('keydown',e=>{if(e.target.id=='rt-url'&&e.key=='Enter'){e.preventDefault();document.querySelector('[data-a=imglinkok]')?.click()}
 if(e.target.id=='rt-drop'&&(e.key=='Enter'||e.key==' ')){e.preventDefault();$('rt-file')?.click()}});
document.addEventListener('input',e=>{const el=e.target;if(!el.dataset.rt)return;const f=cur();if(!f)return;f.imgPos=f.imgPos||{x:50,y:50};f.imgPos[el.dataset.rt]=+el.value;save();
 const im=$('rt-img');if(im)im.style.objectPosition=f.imgPos.x+'% '+f.imgPos.y+'%'});
/* arrastar e soltar */
document.addEventListener('dragover',e=>{if(e.target.closest&&e.target.closest('#rt-drop')){e.preventDefault();$('rt-drop').classList.add('over')}});
document.addEventListener('dragleave',e=>{if(e.target.closest&&e.target.closest('#rt-drop'))$('rt-drop').classList.remove('over')});
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('#rt-drop');if(!d)return;e.preventDefault();d.classList.remove('over');
 const fl=[...e.dataTransfer.files].find(x=>/^image\//.test(x.type));if(fl)return imgArquivo(fl);
 const u=(e.dataTransfer.getData('text/uri-list')||e.dataTransfer.getData('text/plain')||'').trim().split('\n')[0];if(imgUrlOk(u))imgSet(u);else toast('Solte um arquivo de imagem ou um link de imagem')});
/* colar (Ctrl+V) na aba Principal */
document.addEventListener('paste',e=>{if(view!='fichas'||UI.tab!='main'||!cur())return;const t=e.target;
 if(t.matches&&t.matches('input:not(#rt-url),textarea,select')&&!t.closest('#rt-drop'))return;
 const it=[...(e.clipboardData?.items||[])].find(x=>x.kind=='file'&&/^image\//.test(x.type));
 if(it){e.preventDefault();imgArquivo(it.getAsFile());return}
 if(t.id=='rt-url')return;
 const txt=(e.clipboardData?.getData('text')||'').trim();if(t.closest&&t.closest('#rt-drop')&&imgUrlOk(txt)){e.preventDefault();imgSet(txt)}});
/* imagem que não carrega (link bloqueado/quebrado) */
document.addEventListener('error',e=>{const im=e.target;if(im&&im.id=='rt-img'){im.hidden=true;const m=im.parentElement.querySelector('.rt-err');if(m)m.hidden=false}},true);
