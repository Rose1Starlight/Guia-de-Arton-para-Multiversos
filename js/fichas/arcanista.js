/* ARCANISTA: Familiares, poderes de conjuração e lembretes. Magias da janela de lançar: magia-mods.js. */
const ARC=(()=>{
const {tem,cena,poe,log,teste}=CLX;
const nv=f=>CLX.nivelClasse(f,/^Arcanista/i);
/* atributo-chave: Car para feiticeiro, Int para mago e bruxo (igual ao total de PM da ficha) */
const chave=f=>{const n=(f.pod||[]).map(p=>norm(p.n||'')).find(x=>/^(mago|bruxo|feiticeiro)\b/.test(x));return n&&n.startsWith('feiticeiro')?'car':'int'};
const chaveV=(f,atr)=>Math.max(0,+(atr||derive(f).atr)[chave(f)]||0);
if(typeof PA!='undefined'){Object.assign(PA,{
 'Familiar Sapo':(f,atr)=>({pv:chaveV(f,atr)}),
 'Familiar Rato':(f,atr)=>({'sk:fort':Math.max(0,chaveV(f,atr)-(+atr.con||0))})});
 PA_ROT.pv=PA_ROT.pv||'PV';PA_ROT['sk:fort']='em Fortitude'}
const M=CLX.monta({id:'arc',nivel:nv,
 usos:{
  'Familiar Coruja':[1,'magia de alcance toque passa a alcance curto'],
  'Trama Célere':[2,'ação padrão de conjuração: lança também uma magia de 1º círculo como ação livre, pagando o custo dela (1/rodada)']},
 lembra:{
  'Familiar Falcão':'não pode ser surpreendido e nunca fica desprevenido',
  'Familiar Morcego':'percepção às cegas em alcance curto',
  'Contramágica Aprimorada':'uma contramágica por rodada como reação',
  'Contramágica Superior':'ao anular uma magia: PM temporários = círculo da magia anulada (limitado aos PM gastos)',
  'Fluxo de Mana':'dois efeitos sustentados ativos com uma só ação livre; pague o custo de cada um',
  'Sifão de Mana':'inimigo falhou na resistência: recupera PM = círculo da magia (limitado aos PM gastos nela)',
  'Memória Súbita':'ação de movimento: memoriza uma magia até o fim da cena e desmemoriza outra à escolha',
  'Especialista em Invocações':f=>`criaturas conjuradas: +${chaveV(f)} na Defesa; comandar custa um passo de ação a menos`,
  'Transliteração Impossível':'pergaminho de magia que conhece: +2 PM para aprimoramentos e não pode ser anulada',
  'Foco Vital':'com o foco em mãos, dano que o levaria a 0 PV deixa 1 PV; o foco perde PV pelo excedente'},
 acoes:[
  ['Familiar Corvo','Familiar Corvo: Misticismo (1 PM)',f=>corvo(f,'mist','Misticismo')],
  ['Familiar Corvo','Familiar Corvo: Vontade (1 PM)',f=>corvo(f,'vont','Vontade')],
  ['Magia Performática','Magia Performática (Atuação)',f=>{const t=teste(f,'Magia Performática','atua',0,'CD 20 + custo em PM da magia; passou: CD da magia +1 (e +1 a cada 10 acima da CD); falhou: a magia não funciona');return t}]]});
function corvo(f,sk,nome){if(!CLX.paga(f,'Familiar Corvo',1))return false;
 const d=derive(f).sk[sk].tot,a=rolar('1d20+'+d,1),b=rolar('1d20+'+d,1);
 log('Familiar Corvo: '+nome,'1 PM · dois dados, vale o melhor',a.det+' | '+b.det,Math.max(a.tot,b.tot))}
return {nv,chave,chaveV,...M};
})();
