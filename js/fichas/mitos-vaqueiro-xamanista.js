/* Automação do Vaqueiro e do Xamanista (Mitos de Arton). Usa o motor de mitos-racas.js. */
(function(){
'use strict';
if(!window.MITOSR)return;
const {ACOES,achar,passivo}=MITOSR,V='Vaqueiro',X='Xamanista';
const nv=f=>paNivel(f,'vaqueiro'),nx=f=>paNivel(f,'xamanista'),at=(f,k)=>num(derive(f).atr[k]);
const tv=(f,n)=>!!achar(f,V,n),tx=(f,n)=>!!achar(f,X,n);
const uso=(s,n,pm,txt,o)=>ACOES.push([s,n,{pm,txt:typeof txt=='function'?txt:()=>txt,...o}]);
const lig=(s,n,rot,ef,txt,o)=>uso(s,n,0,txt,{rot,ef,...o});
const lem=(s,n,txt)=>uso(s,n,0,txt,{rot:'lembrete'});
const cd=(f,D,k)=>10+D.meio+D.atr[k]+(PEXT.cdExtra?PEXT.cdExtra(f,D):0);
const C=(f,k,ini)=>{f.mqC=f.mqC||{};return f.mqC[k]===undefined?ini:Math.max(0,num(f.mqC[k]))};
const setc=(f,k,v)=>{(f.mqC=f.mqC||{})[k]=Math.max(0,v)};

/* =============================== VAQUEIRO =============================== */
const esc4=f=>1+Math.floor((nv(f)-1)/4);
passivo(V,'Boiadeiro',f=>({'sk:ades':esc4(f),'sk:cava':esc4(f)}));
passivo(V,'Dentes de Ouro',f=>({'sk:dipl':esc4(f)}));
passivo(V,'Gatilho Rápido',(f,atr)=>({'sk:inic':atr.car}));
passivo(V,'Sertanejo',()=>({'rd:fogo':10}));
const chap=f=>1+Math.max(0,Math.floor((nv(f)-3)/6))+(tv(f,'Coronel')?2:0);
lig(V,'Chapéu de Vaqueiro','de chapéu',f=>[['atk',chap(f)],['dano',chap(f)]],f=>`+${chap(f)} no ataque e no dano (armas de fogo e chicotes)`);
lig(V,'Gibão de Vaqueiro','de couro',f=>[['def',Math.max(0,Math.min(at(f,'car'),nv(f)))]],'Carisma na Defesa (couro ou colete de fora da lei)');
lig(V,'Bicho Manso','com sela',()=>[['sk:cava',2]],'+2 em Cavalgar; sem sobrecarga montado');
const alma=f=>nv(f)>=14?2:1;
lig(V,'Alma Justiceira','contra corrupto',f=>[['atk',alma(f)],['crit',alma(f)]],f=>`+${alma(f)} no ataque e na margem de ameaça`);
const pel=f=>Math.max(0,Math.min(at(f,'sab'),nv(f)));
lig(V,'Pelejar com o Cramunhão','contra abissal',f=>[['atk',pel(f)],['dano',pel(f)]],f=>`+${pel(f)} no ataque e no dano`);
lig(V,'Andarilho do Sertão','após viagem',()=>[['def',2],['sk:perc',2],['sk:refl',2]],'Defesa, Percepção e Reflexos +2 até o fim do dia');
lig(V,'Odeio Gente Barulhenta','alvo barulhento',()=>[['sk:perc',5],['dano',5]],'+5 em Percepção e no dano contra ele');
lig(V,'Encostar o Cano','alvo adjacente',()=>[['passo',1]],'arma de fogo sem −5 e dano um passo maior');
/* valentia */
const vMax=f=>Math.min(nv(f),Math.max(1,nv(f)>=20?at(f,'car'):Math.floor(at(f,'car')/2))),val=f=>C(f,'val',vMax(f));
const chance=f=>20+10*Math.max(0,Math.floor((nv(f)-11)/3));
uso(V,'Bicho Valente',3,f=>{const r=dR(100);return `d100 ${r} (até ${chance(f)}): ${r<=chance(f)?'dano EVITADO':'não evitou'} · valentia ${val(f)}/${vMax(f)}${val(f)?'':' · a montaria morre'}`},{rot:'evitar dano (3 PM)',req:f=>val(f)<1&&'Sem cargas de valentia',ganho:f=>{setc(f,'val',val(f)-1);return ''}});
const recVal=(n,rot,q)=>uso(V,n,0,f=>`valentia ${val(f)}/${vMax(f)}`,{rot,ganho:f=>{const g=q(f);setc(f,'val',Math.min(vMax(f),val(f)+g));return ` · +${g}`}});
recVal('Bicho Valente','descansar',f=>nv(f)>=17?4:nv(f)>=11?3:nv(f)>=5?2:1);
recVal('Cavaleiro Fantasma','dia no mundo divino',()=>dR(4));
uso(V,'Rir do Perigo',0,'dano reduzido',{rot:'gastar PM',ganho:f=>{const n=Math.max(0,Math.min(Math.floor(num(prompt(`PM a gastar (máx. ${at(f,'car')}):`))),at(f,'car')));
 if(!n||mcCusto(f,{n:'Rir do Perigo',cpm:n})===false)return ' · nada gasto';return ` · −${10*n} de dano (${n} PM)`}});
/* usos com PM */
uso(V,'Bicho Arretado',1,'1/rodada (2 no Cabra da Peste): ataque extra com a arma natural da montaria');
uso(V,'Laçar',1,'ataque com chicote: agarrar como ação livre');
uso(V,'Bala e Facão',2,'1/rodada: ataque extra com a peixeira após atirar em alvo adjacente');
uso(V,'Estragar o Velório',2,'1/rodada, ao derrubar: ataque adicional com a arma de fogo');
uso(V,'Gatilho Rápido',2,'1º saque do combate: ataque à distância; alvo desprevenido');
uso(V,'Mestre do Laço',2,'1/rodada, ao agarrar com chicote: disparo extra');
uso(V,'Olho da Morte',6,'um disparo em cada criatura no alcance; recarregue na rodada seguinte');
uso(V,'Pega de Boi',1,'derrubou criatura maior: agarrar com o mesmo resultado');
uso(V,'Puxar pelo Laço',2,'ao desarmar com chicote: puxa o item');
uso(V,'Tiro Carregado',2,(f,D)=>`próximo acerto: metade do dano nas adjacentes (Reflexos CD ${cd(f,D,'int')})`);
uso(V,'Tiro de Aviso',0,(f,D)=>`1 bala: criaturas em alcance curto caem (Vontade CD ${cd(f,D,'int')})`);
uso(V,'Tiro de Incapacitação',2,'1/rodada, 1 bala: teste de ataque para evitar o ataque do oponente');
uso(V,'Tomou no Chapéu',5,'1/cena: evita o ataque que levaria a 0 PV; o chapéu é destruído');
uso(V,'Cobrir de Pólvora',1,(f,D)=>`1 bala: cego 1 rodada (Reflexos CD ${cd(f,D,'car')}); próximo ataque contra ele +1d6 fogo, em chamas`);
uso(V,'Pólvora Cangaceira',3,'bomba: +3d6 de fogo e em chamas (passar em Reflexos evita a condição)');
lem(V,'Bala Benta','+2d10 de luz contra abissais e mortos-vivos (some no “Bônus no dano”)');
lem(V,'Punição Draconiana','arrastando: 1d6 de impacto por 3m, limitado ao nível');
lem(V,'Lampião','três jagunços (seis no 11º): Defesa 20, dano 2d8 de perfuração');
const nat0=PEXT.naturais;
PEXT.naturais=f=>{const L=[...nat0(f)];if(tv(f,'Bicho Arretado'))L.push({id:'pexvib-vaq',n:'Montaria (Bicho Arretado)',dano:nv(f)>=20?'1d10':'1d8',tdano:'',critA:20,critM:2,atq:'luta',datr:'',alc:'—',nat:true,
 bd:(tv(f,'Dentes de Ouro')?2:0)+(tv(f,'Vínculo da Besta')?at(f,'car'):0)});return L};

/* =============================== XAMANISTA =============================== */
const tier=f=>Math.max(0,Math.floor((nx(f)-2)/4));
passivo(X,'Pilares da Criação',(f,atr)=>({pm:atr.sab}));
const chave=n=>'mr|'+X+'|Pilares da Criação|'+n;
const ativos=f=>new Set((f.ef||[]).filter(e=>String(e.pex).startsWith('mr|'+X+'|Pilares da Criação|')).map(e=>e.pex)).size;
const pilar=(nome,req,alvos,txt,extra)=>{const q=f=>1+tier(f);
 uso(X,'Pilares da Criação',3,f=>txt(q(f)),{rot:nome,
  ef:f=>alvos.length?alvos.map(a=>[a,q(f)]):[['per',0]],   /* marca o pilar como sustentado */
  req:f=>(req&&!tx(f,req)?'Requer '+req:'')||(ativos(f)>tier(f)?`Limite de ${tier(f)+1} pilar(es) sustentado(s)`:''),...extra})};
pilar('Terra',null,['rd','def'],q=>`RD ${q} e +${q} na Defesa na aura`);
pilar('Corpo',null,['dano'],q=>`+${q} no dano na aura`);
pilar('Raízes',null,[],q=>`cura ${q}d6 por rodada na aura`,{ganho:f=>{const v=nx(f)+at(f,'sab');f.pv.t=Math.max(num(f.pv.t),v);return ` · ${v} PV temporários`}});
const A='Adepto dos Pilares',M='Mestre dos Pilares';
pilar('Galhos',A,[],()=>'copia os efeitos do pilar cuja área o contém');
pilar('Chamas',A,[],q=>`+${q}d6 de fogo no dano (some no “Bônus no dano”); inimigos na aura sofrem ${q}d6 (Fortitude CD Sab)`);
pilar('Águas',A,['res'],q=>`+${q} nas resistências; terreno difícil para inimigos`);
pilar('Folhas',M,[],()=>'cobertura e camuflagem leves; inimigos ofuscados');
pilar('Ventos',M,['atk'],q=>`+${q} no ataque e armas velozes na aura`);
lem(X,'Pilares da Criação','Céu Acima (Mestre): sobre outro pilar, área +3m e dados um passo maiores');
const dados=f=>C(f,'vate',at(f,'sab'));
uso(X,'Vate',0,f=>`d10 = ${dR(10)} para somar ao teste · restam ${dados(f)}`,{rot:'gastar dado',req:f=>dados(f)<1&&'Sem dados de auxílio',ganho:f=>{setc(f,'vate',dados(f)-1);return ''}});
uso(X,'Vate',0,f=>`novo dia: ${dados(f)} dado(s)`,{rot:'novo dia',ganho:f=>{setc(f,'vate',at(f,'sab'));return ''}});
uso(X,'Caminho da Voz',0,'1 hora de meditação (máx. 8 por dia)',{rot:'meditar 1h',ganho:f=>{f.pm.t=num(f.pm.t)+2;setc(f,'vate',dados(f)+1);return ' · +2 PM temp., +1 dado'}});
uso(X,'Artes Curativas',1,f=>{const t=dR(20)+num(derive(f).sk.cura.tot);return `Cura ${t}: +${2*Math.floor(Math.max(0,t)/5)} PV na cura (1/rodada)`});
const arq=f=>Math.max(0,Math.min(at(f,'sab'),nx(f)));
lig(X,'Arqueiro','arma à distância',f=>[['dano',arq(f)]],f=>`+${arq(f)} no dano`);
for(const [n,pm,t] of [['Filosofia Oral',2,'some Sabedoria neste teste de perícia de Int ou Car'],['Conexão Vital',2,'1/rodada: transfere o dano para um pilar'],
 ['Transposição do Espírito',2,'troca de lugar com um pilar (+1 PM como reação)'],['Socorrista',1,'1/rodada: preparado ou poção de cura como ação livre'],
 ['Lendas e Histórias',1,'role novamente o teste de informação ou identificação'],['Flecha Elemental',1,'dano vira o tipo do Pilar das Chamas, sem gastar munição'],
 ['Invocação Acelerada',2,'some à invocação: movimento (livre no Pilar Favorito)'],['Kia\'tiki',2,'segundo pilar no mesmo espaço (pague também o pilar)'],
 ['Pilar Compacto',1,'o pilar vira item vestido e a aura anda com você'],['Vínculo do Xamã',2,'alcance maior e dano do Pilar das Chamas vira essência']])uso(X,n,pm,t);

/* dano e cura pela janela 💥 Usar */
const pdc=pdConf;
pdConf=function(p){const f=cur();if(p&&!p.dn&&f){
 if(p.s==X&&p.n=='Ervas Curativas')return {d:tx(f,'Curandeiro dos Ermos')?'2d8':'2d6',pm:1,tp:'',esc:'',ed:'',rs:'',metade:false,cura:true,pre:'mx-ervas'};
 if(p.s==X&&p.n=='Linhas de Ley')return {d:'2d6',pm:0,tp:'essencia',esc:'',ed:'',rs:'Reflexos (CD Sab) reduz à metade; 2d6 por pilar vinculado',metade:true,pre:'mx-ley'};
 if(p.s==V&&p.n=='Cangaceiro')return {d:Math.max(1,Math.floor(nv(f)/2))+'d6',pm:3,tp:'',esc:'',ed:'',rs:'',metade:false,pre:'mv-cang'}}
 return pdc.apply(this,arguments)};
const ops=pdOps;
pdOps=function(f,p,dn){const L=ops.apply(this,arguments);if(p.s==X&&p.n=='Ervas Curativas'&&!p.dn)for(let k=1;k<at(f,'sab');k++)L.push({k:'er:'+k,n:`+${k} PM`,pm:k,add:2*k+(tx(f,'Curandeiro dos Ermos')?'d8':'d6'),grp:'er'});return L};
})();
