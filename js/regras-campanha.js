/* Regras opcionais da campanha: o mestre liga uma por uma na tela da campanha.
   Ficam em campaigns.regras = {on:{id:true}, attr:'heroica'} (supabase/regras-campanha.sql).
   As fichas da campanha usam só isto (ver rxCfg em regras.js). */
(function(){
 let fila=Promise.resolve(),ultimo='';
 /* jogador: começa aberto e lembra neste aparelho se foi minimizado */
 const RCJ='arton_rc_jog_min';
 const jogAberto=()=>{try{return localStorage.getItem(RCJ)!='1'}catch(e){return true}};
 window.rcCardHTML=function(c,gm){
  const r=rxCampRegras(c.id),on=r.on,n=RULES.filter(x=>rxVis(x)&&on[x[0]]).length+(window.rcPacotesN?rcPacotesN(on):0),pac=window.rcPacotesHTML?rcPacotesHTML(on,gm):'';
  if(!gm)return `<div class="card rc-jog"><details${jogAberto()?' open':''}><summary style="cursor:pointer"><b>⚖️ Regras desta campanha</b> <span class="badge">${n} ligada${n==1?'':'s'}</span></summary>${n?`<ul class="ap">${RULES.filter(x=>rxVis(x)&&on[x[0]]).map(x=>`<li><b>${esc(x[2].replace('↳ ',''))}</b> — ${esc(x[4])}</li>`).join('')}</ul>`:pac?'':'<p class="mut">O mestre não liberou regras opcionais.</p>'}${pac}</details></div>`;
  const linha=x=>{const pai=x[5]&&!on[x[5]];return `<div class="rxi${x[5]?' sub':''}"><label class="rxr"><input type="checkbox" data-rc="tog" data-id="${x[0]}" ${on[x[0]]?'checked':''} ${pai?'disabled':''}> <b>${esc(x[2])}</b></label><p class="dica">${esc(x[4])}</p></div>`};
  return `<div class="card rc-card"><details${window.rcAberto?' open':''}><summary><b>⚖️ Regras da campanha</b> <span class="badge">${n} ligada${n==1?'':'s'}</span></summary>
   <p class="dica">Só o que você marcar aqui vale nas fichas desta campanha, e entra nelas automaticamente. A aba geral ⚖️ Regras não afeta essas fichas.</p>
   <label class="fld">Geração de atributos<select data-rc="attr">${optsOf(ATTRM,r.attr)}</select></label>
   ${Object.entries(RGRP).map(([k,t])=>`<div class="gh">${t}</div>${RULES.filter(x=>x[1]==k&&rxVis(x)).map(linha).join('')}`).join('')}${pac}</details></div>`};

 /* grava uma mudança por vez, sempre sobre o estado mais recente */
 function grava(muda){
  const c=NV.camp;if(!c||!nvEhMestre())return;
  const antes=c.regras||{},novo={on:Object.assign({},antes.on),attr:antes.attr||'heroica'};
  muda(novo);c.regras=novo;nvRender();
  fila=fila.then(async()=>{const {error}=await NV.sb.from('campaigns').update({regras:novo}).eq('id',c.id);
   if(error){if(c.regras===novo){c.regras=antes;rxCampRegras(c.id);nvRender()}
    toast(/regras/.test(error.message||'')?'Falta atualizar o banco: rode supabase/regras-campanha.sql no Supabase.':nvMsg(error))}})
   .catch(e=>toast(nvMsg(e)))}
 window.rcGrava=grava;
 document.addEventListener('change',e=>{const el=e.target,d=el.dataset;if(!d||!d.rc)return;
  if(d.rc=='attr')return grava(r=>r.attr=el.value);
  const id=d.id,liga=el.checked;
  grava(r=>{if(!liga){delete r.on[id];RULES.filter(x=>x[5]==id).forEach(x=>delete r.on[x[0]]);return}
   r.on[id]=true;if(id=='idadeb'){delete r.on.idade;delete r.on.velhice}if(id=='idade')delete r.on.idadeb})});
 document.addEventListener('toggle',e=>{if(e.target.closest&&e.target.closest('.rc-card'))window.rcAberto=e.target.open;
  if(e.target.closest&&e.target.closest('.rc-jog'))try{localStorage.setItem(RCJ,e.target.open?'0':'1')}catch(x){}},true);

 /* o mestre mudou: redesenha a ficha aberta de quem está na campanha */
 if(typeof nvRecarga=='function'){const _r=nvRecarga;
  nvRecarga=async function(){const r=await _r.apply(this,arguments);
   if(NV.camp){const agora=NV.camp.id+JSON.stringify(NV.camp.regras||{});
    if(agora!==ultimo){ultimo=agora;rxCampRegras(NV.camp.id);if(view=='fichas')renderFichas()}}
   return r}}
})();
