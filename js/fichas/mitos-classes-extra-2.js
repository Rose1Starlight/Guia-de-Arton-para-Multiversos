/* Restos de Hemófago, Inquisidor, Penitente, Vaqueiro e Xamanista (Mitos de Arton): poderes que estendem outros
   (Grande Petulância, Grilhões da Alma), rolagens (Deslizar na Pista), PV temporários (Abnegação),
   ligável (Ameaça Veloz) e lembretes com o número já calculado. Usa o motor de mitos-racas.js. */
(function(){
'use strict';
if(!window.MITOSR)return;
const {ACOES,achar}=MITOSR,H='Hemófago',Q='Inquisidor',P='Penitente',V='Vaqueiro',X='Xamanista';
const nv=(f,c)=>paNivel(f,c),D_=f=>derive(f),atr=(f,k)=>num(D_(f).atr[k]);
const uso=(s,n,pm,txt,o)=>ACOES.push([s,n,{pm,txt:typeof txt=='function'?txt:()=>txt,...o}]);
const lem=(s,n,txt)=>uso(s,n,0,txt,{rot:'lembrete'});
const cnt=(f,k)=>Math.max(0,num((f.mqC||{})[k])),setc=(f,k,v)=>{(f.mqC=f.mqC||{})[k]=Math.max(0,v)};

/* ---------- Hemófago ---------- */
lem(H,'Vínculo da Bruxa','1/cena: ao reduzir uma criatura a 0 PV com Hemofagia, você recupera todo o dano causado, em vez de metade');

/* ---------- Inquisidor ---------- */
lem(Q,'Sem Misericórdia',f=>`alvo que falhou contra a Intenção Justiceira: +${nv(f,'inquisidor')>=15?3:2}d6 nos ataques com arma de fogo (some no “Bônus no dano”)`);
uso(Q,'Deslizar na Pista',0,f=>{const t=dR(20)+num(D_(f).sk.acro.tot);return `Acrobacia ${t} (CD 20): ${t>=20?'desliza; criaturas por onde passou sofrem −5 na Defesa no próximo ataque contra elas':'falhou: você fica caído'}`},{rot:'deslizar (Acrobacia)'});
lem(Q,'Injeção Rápida','1/rodada: usar uma seringa com uma ação de movimento');
lem(Q,'Bala Injetora','dispara a seringa com arma de fogo em alvo a alcance curto, com os mesmos efeitos de injetar em um adjacente');

/* ---------- Penitente ---------- */
const precisaFer=(f,n)=>cnt(f,'fer')<n?`Faltam cargas de ferro (${cnt(f,'fer')}/${n})`:'';
uso(P,'Grande Petulância',0,f=>`Provocar os Pecadores: +1 criatura (máx. ${atr(f,'con')} alvos no total); gasta +1 ferro por alvo adicional`,{rot:'+1 alvo (1 ferro)',req:f=>precisaFer(f,1),ganho:f=>{setc(f,'fer',cnt(f,'fer')-1);return ' · −1 ferro'}});
uso(P,'Grilhões da Alma',2,f=>`Grilhões do Pecado: +1 criatura acorrentada (máx. ${atr(f,'con')} vínculos); +2 PM por alvo adicional`,{rot:'+1 alvo (2 PM)'});
uso(P,'Humilhação: Abnegação',0,'abre mão do 1º turno da cena: uma habilidade de cada aliado em alcance curto custa −1 PM; você ganha 5 PV temporários por aliado afetado (até o fim da cena)',{rot:'abrir mão do 1º turno',ganho:f=>{
 const n=Math.max(0,Math.floor(num(prompt('Aliados em alcance curto afetados:'))));if(!n)return ' · nenhum aliado';
 f.pv.t=Math.max(num(f.pv.t),5*n);return ` · ${5*n} PV temporários`}});
lem(P,'Humilhação: Contrição',f=>`pecador que ganha cargas por uma ação sua ou contra ele sofre ${nv(f,'penitente')+atr(f,'for')} de dano de trevas (nível + For)`);

/* ---------- Vaqueiro ---------- */
lem(V,'Samba de Coco',f=>`troque Acrobacia ou Diplomacia por Atuação e some Destreza (+${atr(f,'des')}) no teste`);
lem(V,'Modão de Viola',f=>`1 hora tocando: você e os próximos recuperam +${nv(f,'vaqueiro')} PV no próximo descanso até o fim do dia`);

/* ---------- Xamanista ---------- */
const xn=f=>nv(f,'xamanista'),maxPil=f=>1+Math.max(0,Math.floor((xn(f)-2)/4));
lem(X,'Carranca',f=>`inimigo que entra na área de um pilar seu: −${maxPil(f)} nas rolagens de dano (medo)`);
lem(X,'Pilar Resistente',f=>`cada pilar invocado recebe RD ${5*maxPil(f)} (5 + 5 por pilar além do primeiro que você mantém)`);
lem(X,'Grande Pilar','Céu Acima: o pilar aprimorado vira Médio, com PV dobrados e +10 de RD');
lem(X,'Pilar Supremo','o pilar escolhido tem os bônus numéricos dobrados (limitado por Sabedoria) e não conta no limite de pilares');
lem(X,'Chamas Elementais','Pilar das Chamas: escolha o tipo do dano entre ácido, eletricidade, fogo ou frio (pode mudar a cada invocação)');
lem(X,'Estilhaços','crítico com a Flecha Elemental: alvo fica em chamas (fogo), fraco (eletricidade), frustrado (essência), lento (frio) ou vulnerável (ácido) até o fim da cena');
uso(X,'Ameaça Veloz',0,'Kia\'tiki com Corpo e Ventos no mesmo espaço: você e aliados na área têm +1 na margem de ameaça (desligue ao sair da área)',{rot:'Corpo + Ventos (margem +1)',ef:()=>[['crit',1]]});
lem(X,'Barreira dos Ventos','Kia\'tiki com Terra e Ventos no mesmo espaço: você e aliados na área têm cobertura total contra ataques à distância');
lem(X,'Força da Trindade','Kia\'tiki com Terra e Águas na área das Chamas: você e aliados nas duas auras ficam imunes a um tipo de dano à escolha (ácido, corte, eletricidade, fogo, frio, impacto ou perfuração)');
lem(X,'Filosofia dos Covardes','pode usar Filosofia Oral em testes de ataque com armas à distância');
lem(X,'Alma Gentil','os dados de auxílio do Vate podem ser usados nos efeitos de cura');
lem(X,'Jardineiro Espiritual','20º nível: o Céu Acima aprimora todos os totens ativos e não conta no limite; no Vate, pode gastar dados adicionais no mesmo teste (até o máximo de pilares sustentáveis)');
})();
