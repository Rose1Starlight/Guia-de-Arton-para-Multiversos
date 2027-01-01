/* Armas da Selvageria (Megalokk): armas naturais são as armas preferidas, então Abençoar Arma vale nelas
   e, sem custo extra, em todas ao mesmo tempo. O +2 de dano e o d12 do Arma Sagrada ficam em tabela-poderes.js.
   O estado fica em f.tabp['cena|Abençoar Arma'], que o “fim de cena” já limpa. */
const SELV=(()=>{
const K='cena|Abençoar Arma';
const pode=f=>podAuto(f,'Armas da Selvageria')&&podAuto(f,'Abençoar Arma');
const ativa=f=>pode(f)&&!!(f.tabp||{})[K];
const natural=w=>TABP.soNatural(w);
/* o que a bênção muda numa arma: 1 passo de dano e Sabedoria no lugar do atributo, se for maior */
function bonus(f,w,atr,atAtq,datr){
 if(!ativa(f)||!natural(w))return null;
 const troca=at=>at&&atr.sab>atr[at]?atr.sab-atr[at]:0;
 return {passo:1,atq:troca(atAtq),dano:troca(datr)}}
function html(f){
 if(!pode(f))return '';
 const on=ativa(f);
 return `<p class="dica"><button type="button" class="mini${on?' on':''}" data-selv>${on?'✓ Armas naturais abençoadas (encerrar)':'🐾 Abençoar armas naturais (3 PM, ação de movimento)'}</button> ${on?'Mágicas, brilhando como tocha, até o fim da cena.':''}</p>`}
function alterna(f){
 if(!pode(f))return;
 const m=f.tabp||(f.tabp={});
 if(m[K])delete m[K];
 else{
  if(mcCusto(f,{n:'Abençoar Arma',cpm:3})===false)return;
  m[K]=true}
 save();renderFichas()}
document.addEventListener('click',e=>{if(!e.target.closest('#v-fichas [data-selv]'))return;const f=cur();if(f)alterna(f)});
return {pode,ativa,bonus,html,alterna};
})();
