/* Armas naturais da ficha (mordida, garra, chifres, cauda…): entram em Ataques junto das outras armas.
   Ficam em f.natural e usam Luta + Força no dano. */
(function(){
const PRONTAS=['Mordida','Garras','Chifres','Cauda','Cascos','Pinça','Ferrão','Tentáculo'];
const h=s=>esc(String(s==null?'':s));
function abrir(id){
 const f=cur();if(!f)return;const a=(f.natural||[]).find(x=>x.id==id)||{n:'Mordida',dano:'1d6',tdano:'Perfuração',critA:20,critM:2};
 const campo=(k,r,v,extra)=>`<label class="fld">${r}<input id="an-${k}" value="${h(v)}" ${extra||''}></label>`;
 modal(`<div class="topo"><h2>🐾 Arma natural</h2><button data-fechar>✕</button></div>
 ${campo('n','Nome',a.n,'list="an-lista"')}<datalist id="an-lista">${PRONTAS.map(p=>`<option value="${p}">`).join('')}</datalist>
 ${campo('dano','Dano (sem a Força)',a.dano)}
 <label class="fld">Tipo de dano<select id="an-tdano">${['Perfuração','Corte','Impacto'].map(t=>`<option${a.tdano==t?' selected':''}>${t}</option>`).join('')}</select></label>
 ${campo('ca','Margem de ameaça',a.critA,'type="number" min="2" max="20"')}${campo('cm','Multiplicador do crítico',a.critM,'type="number" min="2" max="6"')}
 <button type="button" class="pri" data-an="salvar" data-id="${h(id||'')}">Salvar arma natural</button>`)}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-an]');if(!b)return;const f=cur();if(!f)return;const k=b.dataset.an,id=b.dataset.id;
 if(k=='novo')return abrir();
 if(k=='editar')return abrir(id);
 if(k=='apagar'){f.natural=(f.natural||[]).filter(x=>x.id!=id)}
 else{const v=c=>document.getElementById('an-'+c).value.trim(),dano=v('dano').replace(/\s/g,'');
  if(!v('n'))return toast('Dê um nome à arma natural');
  if(!/^\d*d\d+([+-](\d*d)?\d+)*$/i.test(dano))return toast('Dano inválido. Exemplo: 1d6');
  const a={id:id||'nat'+Date.now().toString(36),n:v('n'),dano,tdano:v('tdano'),critA:Math.min(20,Math.max(2,+v('ca')||20)),critM:Math.max(2,+v('cm')||2),atq:'luta',datr:'for',alc:'—',nat:true};
  f.natural=[...(f.natural||[]).filter(x=>x.id!=a.id),a];document.getElementById('modal').close()}
 save();renderFichas()});
})();
