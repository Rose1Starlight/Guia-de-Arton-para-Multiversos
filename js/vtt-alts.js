/* ==========================================================================
   VÁRIAS IMAGENS POR TOKEN (até 7 extras, além da imagem padrão do token)
   t.alts = [{n, src, z, x, y}] · t.altI = 0 (imagem padrão) ou 1..n (a extra em uso)
   · src: arte do aparelho (reduzida a 256 px) ou link/caminho da biblioteca
   · z: zoom (1 a 4) · x/y: centro em % (50/50 = centralizado)
   Onde mexer: botão direito no token → 🎨 Aparência (miniaturas, ajustes, arte).
   Troca rápida na sessão: tecla I (avança para a próxima imagem do token selecionado).
   Quem pode editar o token (mestre ou dono) é quem troca e ajusta as imagens.
   ========================================================================== */
(function(){
const MAX_ALTS=7,ZMIN=1,ZMAX=4,PASSO=5,TAM_MAX_TOKEN=360000;
const cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const altsDe=t=>Array.isArray(t&&t.alts)?t.alts:[];
const tokDe=id=>VT.tokens.find(x=>x.id==id)||null;

/* imagem extra em uso (ou null = imagem padrão) */
window.vtAltDe=t=>{if(!t||!t.altI)return null;return altsDe(t)[t.altI-1]||null};

/* posição/tamanho de uma arte dentro do círculo do token.
   Sem extra: cabe inteira e centralizada (como antes). Com extra: cobre o círculo, com zoom e centro ajustados. */
window.vtFitArt=(im,s,x,y,a)=>{
  if(!a){const k=Math.min(s/im.naturalWidth,s/im.naturalHeight),dw=im.naturalWidth*k,dh=im.naturalHeight*k;return{x:x+(s-dw)/2,y:y+(s-dh)/2,w:dw,h:dh}}
  const k=Math.max(s/im.naturalWidth,s/im.naturalHeight)*(a.z||1),dw=im.naturalWidth*k,dh=im.naturalHeight*k;
  const px=a.x==null?50:a.x,py=a.y==null?50:a.y;
  return{x:x+(s-dw)*px/100,y:y+(s-dh)*py/100,w:dw,h:dh}};

/* grava o token; recusa se ficar grande demais para o servidor (limite de 400 KB por token) */
function grava(t){
  if(JSON.stringify(t).length>TAM_MAX_TOKEN){toast('Imagens demais neste token: apague alguma ou use uma imagem menor.');return false}
  vtSalvaT(t,true);return true}

function trocaPara(t,i){
  const n=altsDe(t).length,antI=t.altI||0;t.altI=((i%(n+1))+(n+1))%(n+1);
  if(!grava(t)){t.altI=antI;return false}vtPainel();vtDraw();return true}

function addAlt(t,src,n){
  const antes=altsDe(t).slice(),antI=t.altI||0;
  if(antes.length>=MAX_ALTS){toast('Limite de '+MAX_ALTS+' imagens extras por token.');return}
  t.alts=antes.concat([{n:n||'Imagem '+(antes.length+1),src,z:1,x:50,y:50}]);t.altI=t.alts.length;
  if(!grava(t)){t.alts=antes;t.altI=antI;return}
  vtPainel();vtDraw();toast('🖼 Imagem adicionada ('+t.alts.length+'/'+MAX_ALTS+').')}

function escolheArq(t){
  if(altsDe(t).length>=MAX_ALTS){toast('Limite de '+MAX_ALTS+' imagens extras por token.');return}
  const inp=document.createElement('input');inp.type='file';inp.accept='image/*';
  inp.onchange=()=>{const f=inp.files&&inp.files[0];if(!f)return;
    vtReduBlob(f,256).then(b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)}))
      .then(u=>{if(!/^data:image\//.test(u)){toast('Não consegui ler essa imagem.');return}addAlt(t,u)})
      .catch(()=>toast('Não consegui ler essa imagem.'))};
  inp.click()}

function pedeLink(t){
  const u=prompt('Link (https://…) ou caminho da imagem extra:','');if(u==null)return;const v=u.trim();
  if(!/^(https?:\/\/|img\/)/i.test(v)){toast('Use um link que comece com https:// ou um caminho img/…');return}
  addAlt(t,v,(v.split('/').pop()||'').replace(/\.[a-z0-9]+$/i,'')||null)}

function ajusta(t,fn){const a=vtAltDe(t);if(!a)return;fn(a);if(grava(t))vtDraw()}

/* arte padrão: volta ao círculo padrão (como o botão 🗑 Tirar do painel antigo) */
function tiraArte(t){const antes={imgT:t.imgT,imgTc:t.imgTc,tpg:t.tpg};
  t.imgT='';delete t.imgTc;delete t.tpg;
  if(!grava(t)){Object.assign(t,antes);return}vtPainel();vtDraw()}
function autoArte(t){const antes={imgT:t.imgT,imgTc:t.imgTc,tpg:t.tpg};
  delete t.imgT;delete t.imgTc;delete t.tpg;
  if(!grava(t)){Object.assign(t,antes);return}vtPainel();vtDraw()}

/* submenu 🔍 Ajustar imagem: zoom, posição, centro, nome, apagar. Cada ajuste redesenha o submenu. */
function ajMenu(T,ir,back){
  const a=vtAltDe(T),re=()=>ir(ajMenu(T,ir,back),'🔍 Ajustar imagem',back);
  if(!a)return [{tx:'Nenhuma imagem extra em uso',dis:1}];
  const it=(ic,tx,fn)=>({ic,tx,fn});
  return [
    it('🔍+','Aproximar',()=>{ajusta(T,a=>{a.z=+Math.min(ZMAX,(a.z||1)*1.15).toFixed(2)});re()}),
    it('🔍−','Afastar',()=>{ajusta(T,a=>{a.z=+Math.max(ZMIN,(a.z||1)/1.15).toFixed(2)});re()}),
    {sep:1},
    /* (x alto = a imagem desloca para a esquerda, pois a folga fica à esquerda) */
    it('←','Mover para a esquerda',()=>{ajusta(T,a=>{a.x=cl((a.x==null?50:a.x)+PASSO,0,100)});re()}),
    it('→','Mover para a direita',()=>{ajusta(T,a=>{a.x=cl((a.x==null?50:a.x)-PASSO,0,100)});re()}),
    it('↑','Mover para cima',()=>{ajusta(T,a=>{a.y=cl((a.y==null?50:a.y)+PASSO,0,100)});re()}),
    it('↓','Mover para baixo',()=>{ajusta(T,a=>{a.y=cl((a.y==null?50:a.y)-PASSO,0,100)});re()}),
    {sep:1},
    it('⊙','Centralizar (zoom 1)',()=>{ajusta(T,a=>{a.x=50;a.y=50;a.z=1});re()}),
    it('✎','Renomear',()=>{const nm=prompt('Nome desta imagem:',a.n||'');if(nm!=null){a.n=nm.trim().slice(0,30)||a.n;if(grava(T))vtPainel()}re()}),
    it('🗑','Apagar esta imagem',()=>{if(!confirm('Apagar a imagem "'+(a.n||'Imagem')+'"?'))return;
      const i=T.altI-1,antes=altsDe(T).slice(),antI=T.altI;
      T.alts=antes.filter((_,j)=>j!==i);T.altI=T.alts.length?Math.min(i+1,T.alts.length):0;
      if(!grava(T)){T.alts=antes;T.altI=antI;re();return}vtPainel();vtDraw();back()})
  ]}

/* itens do submenu 🎨 Aparência (miniaturas das imagens do token) */
window.vtAparItens=(T,ir,back)=>{
  const L=altsDe(T),n=L.length,cur=T.altI||0,fim=()=>{if(window.vtMenuFecha)vtMenuFecha()};
  const mini=src=>`<img class="vtm-thumb" src="${esc(src)}" alt="">`;
  const padrao=(typeof vtTArt=='function'?vtTArt(T):'')||T.img||'';
  const its=[{ic:padrao?mini(padrao):'⭕',tx:'Imagem padrão',sub:cur?'':'✓ em uso',fn:()=>{trocaPara(T,0);fim()}}];
  L.forEach((a,i)=>its.push({ic:mini(a.src),tx:esc(a.n||'Imagem '+(i+1)),sub:cur===i+1?'✓ em uso':'',fn:()=>{trocaPara(T,i+1);fim()}}));
  its.push({sep:1});
  if(n<MAX_ALTS){
    its.push({ic:'📁',tx:'Adicionar imagem…',sub:n+'/'+MAX_ALTS,fn:()=>{fim();escolheArq(T)}});
    its.push({ic:'🔗',tx:'Imagem por link…',fn:()=>{fim();pedeLink(T)}});
  }else its.push({ic:'📁',tx:'Limite de '+MAX_ALTS+' imagens',dis:1});
  if(cur)its.push({ic:'🔍',tx:'Ajustar imagem em uso…',nav:1,fn:()=>ir(ajMenu(T,ir,back),'🔍 Ajustar imagem',back)});
  its.push({sep:1});
  its.push({ic:'📚',tx:'Biblioteca de tokens…',fn:()=>{fim();if(window.tkBib)tkBib(T.id)}});
  its.push({ic:'⇋',tx:'Virar imagem',fn:()=>{fim();VT.sel=T.id;if(window.vtAcao)vtAcao('flip')}});
  if(T.imgT)its.push({ic:'🗑',tx:'Tirar arte (círculo padrão)',perigo:1,fn:()=>{fim();tiraArte(T)}});
  if(T.imgT!=null&&T.am!=null)its.push({ic:'↺',tx:'Voltar à arte do pacote',fn:()=>{fim();autoArte(T)}});
  if(VT.cid&&VT.gm&&window.tkPerm){
    const lib=!!(VT.mesa&&VT.mesa.tokPers);
    its.push({sep:1});
    its.push({ic:lib?'🔓':'🔒',tx:'Jogadores podem usar arte própria',sub:lib?'liberado':'bloqueado',fn:()=>{fim();tkPerm()}});
  }
  return its};

/* ---------- tecla I: avança a imagem do token selecionado ---------- */
document.addEventListener('keydown',e=>{
  if(!VT.open||e.target.matches('input,select,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key.toLowerCase()!=='i')return;
  const t=tokDe(VT.sel);if(!t||!vtPode(t)||!altsDe(t).length)return;
  trocaPara(t,(t.altI||0)+1);
});
})();
