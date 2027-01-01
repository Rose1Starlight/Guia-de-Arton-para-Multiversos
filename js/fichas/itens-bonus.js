/* Bônus de itens vestidos/empunhados. Botão Equipar (it.veste). Bônus de itens no mesmo alvo NÃO acumulam
   (vale o maior), salvo os marcados como cumulativos. Itens com bônus só situacional viram lembrete. */
const ITB=(()=>{
/* nome: [bônus, cumulativo] */
const B={'Bandana':[{'sk:inti':1}],'Camisa bufante':[{'sk:atua':1}],'Capa pesada':[{'sk:fort':1}],'Farrapos de ermitão':[{'sk:ades':2}],
 'Gorro de ervas':[{'sk:vont':1}],'Luva de pelica':[{'sk:ladi':1}],'Manto eclesiástico':[{'sk:reli':1}],'Robe místico':[{'sk:mist':1}],
 'Tabardo':[{'sk:dipl':1}],'Veste de seda':[{'sk:refl':1}],'Apito de caça':[{'sk:ades':1}],'Óculos de aeronauta':[{'sk:pilo':1},true],
 'Rondel':[{def:1},true],'Favor da pessoa amada':[{pm:2},true],'Bracelete do coração vivaz':[{pv:10}],'Cinto da leveza graciosa':[{'sk:acro':5}],
 'Colar da perseverança':[{'sk:vont':5}],'Ocarina da melodia distante':[{'sk:atua':2}],'Anel da beleza ilusória':[{'satr:car':5,'sk:inti':-5}]};
const CATS=/^(Vestuário|Acessórios mágicos|Equipamento de aventura|Ferramentas|Itens litúrgicos)/;
const igual=(a,b)=>norm(a||'')==norm(b||'');
const info=it=>ITEMS.find(i=>igual(i.n,it.n)&&CATS.test(i.c));
const chave=it=>Object.keys(B).find(n=>igual(n,it.n));
const frase=i=>String(i.txt||'').split(/(?<=\.) /).find(s=>/\+\d|resistência .*\d|redução de dano/i.test(s));
const serve=it=>{const i=info(it);return !!i&&(!!chave(it)||!!frase(i))};
function soma(f,E){const maior={};
 for(const it of f.inv||[]){const n=it.veste&&chave(it);if(!n)continue;const [bon,cumul]=B[n];
  for(const [k,v] of Object.entries(bon)){if(cumul||v<0)E[k]=(E[k]||0)+v;else maior[k]=Math.max(maior[k]||0,v)}}
 for(const k in maior)E[k]=(E[k]||0)+maior[k];return E}
if(typeof efSoma=='function'){const s0=efSoma;efSoma=function(f){return soma(f,s0(f))}}
function html(f){
 const L=(f.inv||[]).filter(serve);if(!L.length)return '';
 const vest=L.filter(i=>i.veste&&/^(Vestuário|Acessórios)/.test(info(i).c)).length;
 const b=L.map(it=>`<button type="button" class="btn" data-itb="${esc(String(it.id))}">${it.veste?'✅':'⬜'} ${esc(it.n)}</button>`).join(' ');
 const lem=L.filter(i=>i.veste&&!chave(i)).map(i=>`<b>${esc(i.n)}</b>: ${esc(frase(info(i)))}`).join('<br>');
 return `<p class="dica"><b>Itens equipados</b> (bônus)<br>${b}${vest>4?'<br>⚠️ Mais de 4 itens vestidos: confira o limite.':''}${lem?'<br>'+lem:''}</p>`}
if(typeof PEXT=='object'){const h0=PEXT.html;PEXT.html=f=>h0(f)+html(f)}
document.addEventListener('click',e=>{const x=e.target.closest('#v-fichas [data-itb]'),f=x&&cur();if(!f)return;
 const it=(f.inv||[]).find(i=>String(i.id)==x.dataset.itb);if(!it)return;it.veste=!it.veste;save();renderFichas()});
return {B,soma,html};
})();
