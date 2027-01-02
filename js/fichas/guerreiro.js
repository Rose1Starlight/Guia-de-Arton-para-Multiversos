/* GUERREIRO: custos em PM, ações, lembretes e passivos. Linhas de rolagem: tabela-poderes.js. */
const GUE=(()=>{
const {tem,cena,poe,log,efeito,teste,paga}=CLX;
const nv=f=>CLX.nivelClasse(f,/^Guerreiro/i)||(f.classes||[]).reduce((a,c)=>a+(+c.niv||0),0)||1;
if(typeof PA!='undefined'){Object.assign(PA,{
 'Defesa Estratégica':(f,atr)=>({def:Math.max(0,Math.min(atr.int,nv(f)))}),
 'Especialização em Armadura (Guerreiro)':f=>paPes(f)?{rd:5}:{},
 'Solidez (Guerreiro)':f=>{const e=(f.inv||[]).find(i=>i.eq&&i.tipo=='escudo');return e&&+e.def?{res:+e.def}:{}}});
 PA_ROT.res='em resistências'}
const M=CLX.monta({id:'gue',nivel:nv,
 usos:{
  'Tornado de Dor':[2,'ação padrão: ataque corpo a corpo contra cada inimigo no alcance; o dano ganha +2 cumulativo por acerto'],
  'Durão':[3,'dano sofrido reduzido à metade'],
  'Golpe de Raspão':[2,'errou o ataque: causa metade do dano (1/rodada)'],
  'Bloqueio Brutal':[2,'atingido: role dano corpo a corpo e subtraia do dano (1/rodada)'],
  'Corte Ágil':[1,'arma ágil ou leve: move até metade do deslocamento antes ou depois do ataque, sem ativar reações (1/rodada)'],
  'Ímpeto (Guerreiro)':[1,'+6 m de deslocamento por uma rodada'],
  'Arremesso de Investida':[1,'ataque à distância extra com arma de arremesso contra o alvo da investida'],
  'Bater e Correr':[2,'investida sobre terreno difícil, sem penalidade de Defesa; continua se movendo após o ataque'],
  'Investida Ricochete':[2,'acertou a investida: ataca outra criatura que alcance na investida (1/rodada)'],
  'Ordens de Engajamento':[2,'acertou alvo do Xadrez de Batalha: um aliado em alcance curto ataca essa criatura (1/rodada)'],
  'Operações Combinadas':[3,'em Ordens de Engajamento: ataca junto do aliado; bônus pagos em PM valem para os dois'],
  'Manobra Dupla':[1,'manobra diferente extra com arma versátil (1/rodada)'],
  'Planejamento Marcial':[3,'1 hora: escolha um poder de guerreiro ou de combate cujos pré-requisitos cumpra, até o próximo dia (1/dia)']},
 lembra:{
  'Destruidor (Guerreiro)':'arma corpo a corpo de duas mãos: role de novo 1 e 2 no dano da arma',
  'Fender Defesas':'acertou com Ataque Especial: o alvo sofre penalidade na Defesa igual aos PM gastos, por 1 rodada',
  'Mente Disciplinada':'bônus numéricos de aliados em perícias, dano ou Defesa valem +1 para você',
  'Golpe Pessoal':'monte o golpe com os efeitos do poder; custo mínimo 1 PM; só com a arma escolhida'},
 acoes:[
  ['Recuperar Fôlego','Recuperar Fôlego (movimento)',f=>{if(cena(f,'gueFolego'))return toast('Já usado nesta cena'),false;
   if(num(f.pm.v)>0)return toast('Só com 0 PM'),false;const r=rolar('1d8',1);poe(f,'gueFolego',1);f.pm.v=Math.min(derive(f).pmMax,num(f.pm.v)+r.tot);
   log('Recuperar Fôlego','ação de movimento; 1/cena',r.det,r.tot)}],
  ['Estrategista Inspirador','Estrategista Inspirador (Guerra)',f=>{if(cena(f,'gueEstr'))return toast('Já usado nesta cena'),false;
   const t=teste(f,'Estrategista Inspirador','guer',0,'1º turno do combate, ação padrão'),g=Math.floor(t/10);poe(f,'gueEstr',1);
   f.pm.t=num(f.pm.t)+g;log('Estrategista Inspirador',`você e aliados em alcance curto: ${g} PM temporários (até o fim da cena)`,'resultado '+t,g)}],
  ['Resiliência Marcial','Sofri dano letal (+1 RD)',f=>{const n=Math.min(nv(f),(cena(f,'gueResil')||0)+1);poe(f,'gueResil',n);efeito(f,'Resiliência Marcial','rd',n,'gue');
   log('Resiliência Marcial','RD cumulativa até o fim da cena ou até recuperar PV','RD '+n,n)}],
  ['Resiliência Marcial','Recuperei PV (zera RD)',f=>{poe(f,'gueResil',0);efeito(f,'Resiliência Marcial','rd',0,'gue')}]]});
return {nv,...M};
})();
