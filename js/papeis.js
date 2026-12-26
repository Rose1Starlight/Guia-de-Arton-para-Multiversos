/* Papéis da mesa (mestre, assistente, jogador). Quem protege de verdade é o supabase/papeis.sql. */
(function(){
const LISTA=[['mapa','Mapa: cenas, todos os tokens e painéis de mestre'],['ver_fichas','Ver todas as fichas',1],['editar_fichas','Criar e editar todas as fichas',1],
 ['missoes','Criar e editar missões'],['vinculos','Controlar vínculos'],['ver_ocultas','Ver rolagens ocultas'],
 ['chat','Usar o chat e rolar na mesa'],['criar_ficha','Criar a própria ficha'],['token','Colocar e mover o próprio token']];
const padrao=(papel,k)=>papel=='assistente'||['chat','criar_ficha','token'].includes(k);
const valor=(c,papel,k)=>{const v=((c.permissoes||{})[papel]||{})[k];return v==null?padrao(papel,k):!!v};
const meu=cid=>{try{const c=NV.camps.find(x=>x.id==cid);if(!c||!NV.user)return null;return{c,papel:c.gm_id==NV.user.id?'mestre':(NV.papeis||{})[cid]||'jogador'}}catch(e){return null}};
window.papPode=(cid,k)=>{const m=meu(cid);return !!m&&(m.papel=='mestre'||valor(m.c,m.papel,k))};

/* meu papel em cada campanha */
const c0=window.nvCarregarCamps;
window.nvCarregarCamps=async function(){await c0.apply(this,arguments);
 const r=await NV.sb.from('members').select('*').eq('user_id',NV.user.id);
 NV.papeis=Object.fromEntries((r.data||[]).map(m=>[m.campaign_id,m.papel||'jogador']))};

/* cartão dentro da campanha */
const h0=window.nvHCamp;
window.nvHCamp=function(){
 const c=NV.camp,gm=nvEhMestre(),html=h0.apply(this,arguments);
 const eu=NV.membros.find(m=>m.user_id==NV.user.id);if(eu)(NV.papeis=NV.papeis||{})[c.id]=eu.papel||'jogador';
 if(!gm)return (eu&&eu.papel=='assistente'?'<p class="mut">🛡️ Você é <b>assistente do mestre</b> nesta campanha.</p>':'')+html;
 const tab=LISTA.map(([k,l,soAss])=>`<tr><td>${l}</td>${['assistente','jogador'].map(p=>`<td style="text-align:center">${soAss&&p=='jogador'?'—':`<input type="checkbox" data-pap="${p}" data-k="${k}" ${valor(c,p,k)?'checked':''} aria-label="${l} (${p})">`}</td>`).join('')}</tr>`).join('');
 return html+`<div class="card"><h3>🛡️ Papéis e permissões</h3>
 ${NV.membros.map(m=>`<div class="nvmem"><span>${esc(nvNome(m.user_id))}</span><select data-papel="${m.user_id}" aria-label="Papel">${['jogador','assistente'].map(p=>`<option ${m.papel==p?'selected':''}>${p}</option>`).join('')}</select><button class="mini" data-transf="${m.user_id}">👑 Passar a mesa</button></div>`).join('')||'<p class="mut">Ninguém entrou ainda.</p>'}
 <div style="overflow-x:auto"><table style="width:100%"><tr><th style="text-align:left">Permissão</th><th>Assistente</th><th>Jogador</th></tr>${tab}</table></div>
 <p class="mut">Ver e editar fichas dos jogadores continua nas permissões gerais da campanha e no 🔑 de cada ficha. Quem estiver com o mapa aberto precisa reabri-lo para as mudanças valerem.</p></div>`};

document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-transf]');if(!b||!nvEhMestre())return;
 const c=NV.camp,u=b.dataset.transf;
 if(!confirm(`Passar o cargo de mestre para ${nvNome(u)}? Você vira assistente e só o novo mestre poderá devolver.`))return;
 const r=await NV.sb.rpc('transferir_mestre',{p_camp:c.id,p_novo:u});
 if(r.error)return toast('Não transferiu. Rode o supabase/papeis.sql no Supabase. ('+r.error.message+')');
 (NV.papeis=NV.papeis||{})[c.id]='assistente';toast('Mesa transferida.');await nvRecarga()});
document.addEventListener('change',async e=>{const t=e.target,d=t&&t.dataset;if(!d||!(d.papel||d.pap)||!nvEhMestre())return;
 const c=NV.camp;let r;
 if(d.papel)r=await NV.sb.from('members').update({papel:t.value}).eq('campaign_id',c.id).eq('user_id',d.papel);
 else{const P=JSON.parse(JSON.stringify(c.permissoes||{}));(P[d.pap]=P[d.pap]||{})[d.k]=t.checked;
  r=await NV.sb.from('campaigns').update({permissoes:P}).eq('id',c.id);if(!r.error)c.permissoes=P}
 if(r.error)toast('Não salvou. Rode o supabase/papeis.sql no Supabase. ('+r.error.message+')');
 else{toast('Permissões salvas.');await nvRecarga()}});
})();
if(typeof NV!='undefined'&&NV.sb&&NV.user)nvCarregarCamps().catch(()=>{});
