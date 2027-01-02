/* INVENTOR: poderes com PM, Defesa por Inteligência e lembretes. Modificadores de alquímicos: alquimia.js. */
const INV=(()=>{
const {tem,log}=CLX;
const nv=f=>CLX.nivelClasse(f,/^Inventor/i);
if(typeof PA!='undefined'){Object.assign(PA,{
 /* Couraceiro: Int no lugar de Des na Defesa (sem armadura pesada); Blindagem: Int na Defesa com armadura pesada */
 'Couraceiro':(f,atr)=>!paPes(f)&&f.def&&f.def.atr=='des'?{def:Math.max(0,(+atr.int||0)-(+atr.des||0))}:{},
 'Blindagem':(f,atr)=>paPes(f)?{def:Math.max(0,+atr.int||0)}:{}})}
const M=CLX.monta({id:'inv',nivel:nv,
 usos:{
  'Invenção Potente':[1,'item ou engenhoca feita por você: CD para resistir +2'],
  'Mistura Fervilhante':[2,'item alquímico ou poção: área de efeito dobrada'],
  'Infusão Distante':[1,'item alquímico ou poção de alvo adjacente: afeta alvo em alcance curto (médio com Granadeiro)'],
  'Saraivada Alquímica':[2,'preparado ou poção de dano + uma dose extra do mesmo item: dano +50%'],
  'Ativação Rápida':[2,'engenhoca ativada com ação de movimento em vez de padrão'],
  'Armadura Avançada':[4,'ativa uma engenhoca acoplada como ação livre'],
  'Autômato Alquímico':[1,'usa um item alquímico ou poção guardado no autômato como ação livre (1/rodada)'],
  'Catalizador Instável':[3,'ação completa: fabrica na hora um preparado ou poção que conheça, por metade do custo, sem teste de Ofício'],
  'Maestria em Pericia':[1,'em uma das perícias escolhidas: escolha 10 em qualquer situação (não vale em ataque)'],
  'Explicação Científica':[0,f=>`ação de movimento: gaste até ${Math.max(0,+derive(f).atr.int||0)} PM (limite = Int) e receba resistência a magia igual, até o fim da cena`]},
 lembra:{
  'Alquimista Exímio':'preparados e poções: CD +2 e +1 por dado de dano ou de PV/PM recuperados (entra sozinho na janela do 🧪)',
  'Granadeiro':'itens alquímicos e poções em alcance médio; CD com Inteligência no lugar de Destreza',
  'Explorar Fraqueza':'Encontrar Fraqueza: também ignora 5 de RD do inimigo até o fim da cena',
  'Forçar a Calibragem':'ativar engenhoca: –5 no teste para aumentar a CD da engenhoca em +2',
  'Aparato Personalizado':'o primeiro aparato de cada engenhoca não aumenta a CD de ativação',
  'Catalisador Experimental':'ao ativar uma engenhoca, use um catalisador e aplique o efeito a ela',
  'Síntese Rápida':'fabrica o dobro de doses de alquímico ou poção no mesmo tempo (paga a matéria-prima de cada)',
  'Gênio Inovador':'Int como atributo de até duas perícias; uma melhoria grátis; dois materiais especiais por item',
  'Manutenção Eficiente':'+3 engenhocas mantidas; cada uma ocupa meio espaço'}});
return {nv,...M};
})();
