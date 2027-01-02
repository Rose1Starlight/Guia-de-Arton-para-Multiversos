/* =====================================================================
   POÇÕES E PERGAMINHOS — botão 🧪 Beber / 📜 Ler no inventário (ficha e mini-ficha do VTT).
   Reconhece:
   · itens feitos na aba 🔨 Fabricação (f.inv[].k = 'fab|pocao|Magia' ou 'fab|perg|Magia', com os aprimoramentos em .apl);
   · itens com nome "Poção de <magia>" / "Pergaminho de <magia>" cuja magia exista no catálogo.
   Ao usar, abre a janela de lançar magia (magia-janela.js) em modo "item": não gasta PM nem contadores,
   os aprimoramentos vêm fixos do item (já pagos na fabricação), a CD é a de quem usa (com o campo "Bônus na CD")
   e, ao confirmar, gasta 1 unidade do item. Cancelar a janela não gasta nada.
   Usar também registra o custo do saque (gerar-itens.js: Bandoleira/Organizador vestidos = ação livre).
   Carregar DEPOIS de magia-janela.js.
   ===================================================================== */
const PP=(()=>{
 const RX=/^(poc[aã]o|pergaminho)\s+(?:de|do|da|dos|das)\s+(.+?)\s*(?:\(.*\))?$/i;
 const nm=s=>norm(String(s||'')).replace(/\s+/g,' ').trim();
 /* {tipo:'pocao'|'perg', mag, ap:{indice:vezes}} ou null */
 function acha(it){
  if(!it)return null;
  let tipo,nome;
  const k=String(it.k||'').match(/^fab\|(pocao|perg)\|(.+)$/);
  if(k){tipo=k[1];nome=k[2]}
  else{const m=String(it.n||'').match(RX);if(!m)return null;tipo=/^perg/i.test(m[1])?'perg':'pocao';nome=m[2]}
  let mag;try{mag=(CAT().mag||[]).find(x=>nm(x.n)==nm(nome))}catch(e){mag=null}
  if(!mag)return null;
  const ap={};
  (it.apl||[]).forEach(a=>{const i=(mag.ap||[]).findIndex(x=>String(x).trim()==String(a.t).trim());if(i>=0)ap[i]=(ap[i]||0)+Math.max(1,Math.round(+a.n)||1)});
  return {tipo,mag,ap}}
 const tem=it=>!!acha(it);
 const ico=it=>{const a=acha(it);return a&&a.tipo=='perg'?'📜':'🧪'};
 const verbo=it=>{const a=acha(it);return a&&a.tipo=='perg'?'Ler':'Beber'};
 function consome(f,it){
  if(+it.q>1)it.q=+it.q-1;else f.inv=(f.inv||[]).filter(x=>x!==it);
  save()}
 /* depois: função opcional chamada depois de usar (ex.: redesenhar a mini-ficha do VTT) */
 function usar(f,it,depois){
  const a=acha(it);if(!a){toast('Não achei a magia desse item no catálogo.');return}
  const p={...a.mag,id:'c:'+a.mag.n,gc:[]};
  /* Bandoleira de poções / Organizador de pergaminhos vestidos: sacar é ação livre */
  let sq=null;try{sq=window.GER?GER.saque(f,a.tipo):null}catch(e){}
  if(sq)toast(sq.txt.charAt(0).toUpperCase()+sq.txt.slice(1));
  mjLancar(f,p,()=>{if(sq&&typeof logRoll=='function')logRoll(it.n,sq.txt,'','usado');consome(f,it);try{if(f===cur())renderFichas()}catch(e){}if(depois)depois()},{livre:true,ap:a.ap})}
 document.addEventListener('click',e=>{const b=e.target.closest('#v-fichas [data-pp]');if(!b)return;
  const f=cur(),it=f&&(f.inv||[]).find(x=>String(x.id)==b.dataset.pp);if(it)usar(f,it)});
 return {acha,tem,ico,verbo,usar}
})();
/* const não vira propriedade de window: vtt.js e render.js testam window.PP */
window.PP=PP;
