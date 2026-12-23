/* ============================================================
   🛡️ TOKENS DE ARTE COMPLETA — pacote "T20 – Tokens" ligado às ameaças + token personalizado
   • Cada ameaça de js/data/tokens-ameacas.js (TKA.am) tem sua arte em img/tokens/*.webp. O token de ameaça no VTT já nasce
     com ela (ver vtTArt em js/vtt.js): a arte é desenhada inteira, sem o círculo padrão. Ameaças com mais de uma arte
     (Orc 1/2, Elfo-do-mar…) alternam pelo número do nome (Orc 1, Orc 2…) ou, sem número, de forma estável pelo id do token.
   • 📚 Biblioteca: as 378 artes do pacote para qualquer token (as sugeridas para a ameaça aparecem primeiro).
   • 📁 Imagem / 🔗 Link: arte própria (PNG com transparência fica como está; imagem sem transparência é recortada em círculo).
   • PERMISSÃO DO MESTRE: o jogador só usa token personalizado se o mestre liberar (🧰 Mesa → 🛡️ ou a caixa no painel do token;
     fica em mesa.tokPers). Sem liberação o token do jogador usa só a imagem do personagem. Nada muda no Supabase:
     imgT/imgTc/tpg viajam nos dados do token e tokPers nos dados da mesa. O bloqueio é visual (como "ocultar PV/PM").
   Carrega DEPOIS de vtt.js e vtt-ameaca.js.
   ============================================================ */
(function(){
 if(typeof VT=='undefined'||typeof TKA=='undefined')return;
 const BYF={};TKA.lib.forEach(x=>BYF[x.f]=x);
 const url=f=>TKA.dir+f+'.webp';
 const hash=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
 const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const gm=()=>!VT.cid||VT.gm;
 const tk=id=>VT.tokens.find(x=>x.id==id);

 /* arte do pacote para um token de ameaça (usada por vtTArt) */
 window.tkPack=t=>{const L=t&&t.am!=null?TKA.am[t.am]:null;if(!L||!L.length)return '';
  const n=+((String(t.nome||'').match(/(\d+)\s*$/)||[])[1])||0,i=L.length>1?(n?n-1:hash(t.id))%L.length:0;return url(L[i])};

 /* ---------- bloco do painel do token / aba Token da mini-ficha ---------- */
 window.tkUI=t=>{
  if(!t||!vtPode(t))return '';
  const adm=gm(),perm=vtTPers(),pode=adm||perm,tem=!!vtTArt(t),pacote=t.am!=null&&!!TKA.am[t.am];
  const est=!tem?(t.imgT===''&&pacote?'sem arte (círculo padrão)':'círculo padrão'):t.imgT?(/^img\/tokens\//.test(t.imgT)?'arte do pacote T20':'arte própria'):'arte do pacote T20 (automática)';
  const b=(k,tx,tt)=>`<button type="button" data-vtk="${k}" data-id="${esc(t.id)}"${tt?` title="${esc(tt)}"`:''}>${tx}</button>`;
  return `<div class="tkui"><small class="tkh">🛡️ Token personalizado — ${esc(est)}</small>
   ${pode?`<div class="vtbt">${b('bib','📚 Biblioteca','Artes de token do pacote T20')}${b('arq','📁 Imagem','Arte própria do aparelho (PNG com transparência fica como está)')}${b('link','🔗 Link')}${tem||t.imgT?b('tira','🗑 Tirar','Volta ao círculo padrão com a imagem'+(t.char?' da ficha':'')):''}${pacote&&t.imgT!=null?b('auto','↺ Arte do pacote'):''}</div>
    ${tem&&(t.img||t.char)?'<small class="mut">Enquanto houver arte de token, ela aparece no lugar da imagem do círculo.</small>':''}`
   :`<small class="mut">🔒 O mestre não liberou token personalizado — este token usa só a imagem do personagem.</small>`}
   ${adm&&VT.cid?`<label class="chk" title="Vale para toda a mesa. Desligado, os tokens dos jogadores voltam a mostrar só a imagem do personagem."><input type="checkbox" data-vtk="perm"${perm?' checked':''}> ✅ Jogadores podem usar token personalizado</label>`:''}</div>`};

 /* ---------- aplicar / tirar ---------- */
 function aplica(t,u,clip){
  t.imgT=u;if(clip)t.imgTc=1;else delete t.imgTc;
  if(VT.cid&&VT.gm)t.tpg=1;else delete t.tpg;   /* colocada pelo mestre: aparece mesmo com o token personalizado bloqueado */
  vtSalvaT(t,true);vtPainel();vtDraw()}
 function tira(t){t.imgT='';delete t.imgTc;delete t.tpg;vtSalvaT(t,true);vtPainel();vtDraw()}
 const barra=t=>{if(!t||!vtPode(t))return false;if(!(gm()||vtTPers())){toast('🔒 O mestre não liberou token personalizado.');return false}return true};

 /* mesa: o mestre libera/bloqueia (tokPers) */
 window.tkPerm=()=>{if(!VT.cid||!VT.gm){toast(VT.cid?'Só o mestre libera isto.':'Em mesa pessoal você já pode usar token personalizado.');return}
  const M=VT.mesa;M.tokPers=!M.tokPers;vtSalvaC();vtPainel();vtDraw();
  toast(M.tokPers?'🛡️ Token personalizado liberado para os jogadores.':'🔒 Token personalizado bloqueado: os jogadores usam só a imagem do personagem.')};

 /* ---------- imagem própria: lê, reduz e detecta transparência ---------- */
 function le(file){return new Promise(ok=>{const u=URL.createObjectURL(file),i=new Image();
  i.onload=()=>{URL.revokeObjectURL(u);const W=i.naturalWidth,H=i.naturalHeight;if(!W||!H){ok(null);return}
   const t0=document.createElement('canvas');t0.width=t0.height=16;const g0=t0.getContext('2d',{willReadFrequently:true});g0.drawImage(i,0,0,16,16);
   let d;try{d=g0.getImageData(0,0,16,16).data}catch(e){d=null}
   const cantos=d?[[0,0],[15,0],[0,15],[15,15]].map(([x,y])=>d[(y*16+x)*4+3]):[255],opaca=cantos.every(a=>a>200);
   let n=256;
   const mk=n=>{const c=document.createElement('canvas'),g=c.getContext('2d');g.imageSmoothingQuality='high';
    if(opaca){c.width=c.height=n;const k=Math.max(n/W,n/H);g.drawImage(i,(n-W*k)/2,(n-H*k)/2,W*k,H*k)}   /* sem transparência: quadrado cortado do centro, depois recortado em círculo */
    else{const k=Math.min(n/W,n/H);c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));g.drawImage(i,0,0,c.width,c.height)}
    let o=c.toDataURL('image/webp',.8);if(!o.startsWith('data:image/webp'))o=c.toDataURL(opaca?'image/jpeg':'image/png',.8);return o};
   let o=mk(n);if(o.length>60000)o=mk(192);if(o.length>60000)o=mk(128);
   ok({u:o,clip:opaca})};
  i.onerror=()=>{URL.revokeObjectURL(u);ok(null)};i.src=u})}

 /* ---------- biblioteca de tokens ---------- */
 const BIB={id:null,q:'',tam:'',lim:48};
 const win=()=>$('tkbib');
 function monta(){if(win())return;const v=$('vtt');if(!v)return;
  const w=document.createElement('div');w.id='tkbib';w.hidden=true;
  w.innerHTML=`<div class="tkbc" role="dialog" aria-label="Biblioteca de tokens"><div class="tkbh"><b>📚 Biblioteca de tokens</b><span class="grow"></span><button type="button" data-vtk="bfecha" title="Fechar (Esc)">✕</button></div><div id="tkbb"></div></div>`;
  v.appendChild(w);
  ['keydown','keyup'].forEach(k=>w.addEventListener(k,e=>{if(k=='keydown'&&e.key=='Escape'){fecha();e.stopPropagation();return}e.stopPropagation()}));
  w.addEventListener('pointerdown',e=>{if(e.target===w)fecha()});
  w.addEventListener('input',e=>{if(e.target.id=='tkq'){BIB.q=e.target.value;BIB.lim=48;desenha(true)}});
  w.addEventListener('change',e=>{if(e.target.id=='tkt'){BIB.tam=e.target.value;BIB.lim=48;desenha()}})}
 function fecha(){const w=win();if(w)w.hidden=true;BIB.id=null}
 function abre(id){const t=tk(id||VT.sel);if(!t){toast('Selecione um token primeiro.');return}if(!barra(t))return;
  monta();BIB.id=t.id;BIB.q='';BIB.tam='';BIB.lim=48;const w=win();if(!w)return;w.hidden=false;desenha();setTimeout(()=>{const q=$('tkq');if(q)q.focus()},30)}
 window.tkBib=abre;
 function desenha(foco){
  const b=$('tkbb'),t=tk(BIB.id);if(!b||!t)return;
  const q=norm(BIB.q),sug=(t.am!=null&&TKA.am[t.am]||[]).map(f=>BYF[f]).filter(Boolean),atual=t.imgT||'';
  let L=TKA.lib.filter(x=>(!BIB.tam||(BIB.tam=='Comum'?!x.t:x.t==BIB.tam))&&(!q||(x.k||(x.k=norm(x.n+' '+x.t))).includes(q)));
  const sh=L.slice(0,BIB.lim);
  const card=x=>`<button type="button" class="tkbi${atual==url(x.f)?' on':''}" data-vtk="bpick" data-f="${esc(x.f)}" title="${esc(x.n)}${x.t?' ('+x.t+')':''}"><img loading="lazy" decoding="async" src="${esc(TKA.dir+'mini/'+x.f+'.webp')}" onerror="this.onerror=null;this.src='${esc(url(x.f))}'" alt="" width="64" height="64"><span>${esc(x.n)}</span></button>`;
  b.innerHTML=`<div class="tkbf"><input id="tkq" type="search" placeholder="🔎 Buscar token…" value="${esc(BIB.q)}" aria-label="Buscar token"><select id="tkt" aria-label="Tamanho"><option value="">Todos os tamanhos</option>${['Comum','Grande','Enorme','Colossal'].map(v=>`<option${v==BIB.tam?' selected':''}>${v}</option>`).join('')}</select></div>
   <p class="mut tkbn">Para <b>${esc(vtNm(t)||'o token')}</b> · ${L.length} token(s)${L.length>sh.length?` — mostrando ${sh.length}`:''}. Clique para aplicar.</p>
   ${sug.length&&!q&&!BIB.tam?`<div class="tkbs"><b>⭐ Sugeridos para esta ameaça</b><div class="tkbg">${sug.map(card).join('')}</div></div>`:''}
   <div class="tkbg">${sh.map(card).join('')||'<p class="mut">Nenhum token encontrado.</p>'}</div>
   ${L.length>sh.length?'<button type="button" data-vtk="bmais">Mostrar mais</button>':''}`;
  if(foco){const i=$('tkq');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}}

 /* ---------- cliques ---------- */
 let alvoArq=null;
 function arqInput(){let f=$('tkfile');if(f)return f;const v=$('vtt');if(!v)return null;f=document.createElement('input');f.type='file';f.id='tkfile';f.accept='image/*';f.hidden=true;v.appendChild(f);
  f.addEventListener('change',async()=>{const fl=f.files[0];f.value='';const t=tk(alvoArq);alvoArq=null;if(!fl||!t||!barra(t))return;
   const r=await le(fl);if(r)aplica(t,r.u,r.clip);else toast('Não consegui ler essa imagem.')});return f}
 document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-vtk]');if(!el)return;
  const k=el.dataset.vtk,id=el.dataset.id||(win()&&!win().hidden?BIB.id:VT.sel),t=tk(id);
  if(k=='perm'){e.stopPropagation();window.tkPerm();return}
  if(k=='bfecha'){fecha();return}
  if(k=='bmais'){BIB.lim+=80;desenha();return}
  if(k=='bpick'){const t2=tk(BIB.id);if(!t2||!barra(t2))return;aplica(t2,url(el.dataset.f),false);fecha();toast('🛡️ Token aplicado.');return}
  if(!t||!barra(t))return;
  if(k=='bib'){abre(t.id);return}
  if(k=='arq'){alvoArq=t.id;const f=arqInput();if(f)f.click();return}
  if(k=='link'){const u=prompt('Link (https://…) da arte do token — de preferência PNG com fundo transparente:',/^https?:/.test(t.imgT||'')?t.imgT:'');if(u==null)return;const v=u.trim();
   if(!v){return}if(!/^https?:\/\//i.test(v)){toast('Use um link que comece com http:// ou https://');return}
   aplica(t,v,false);return}
  if(k=='tira'){tira(t);return}
  if(k=='auto'){delete t.imgT;delete t.imgTc;delete t.tpg;vtSalvaT(t,true);vtPainel();vtDraw();return}
 },true);
})();
