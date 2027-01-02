/* Automação do Inquisidor e do Penitente (Mitos de Arton). Usa os botões e o motor de js/fichas/mitos-racas.js.
   Botões → cartão Ataques · dano → janela 💥 Usar · passivos → PA. Cargas, seringas e marcas ficam em f.mqC. */
(function(){
'use strict';
if(!window.MITOSR)return;
const {ACOES,achar,passivo}=MITOSR,Q='Inquisidor',P='Penitente';
const nq=f=>paNivel(f,'inquisidor'),np=f=>paNivel(f,'penitente');
const con=f=>num(derive(f).atr.con),int_=f=>num(derive(f).atr.int);
const temQ=(f,n)=>!!achar(f,Q,n),temP=(f,n)=>!!achar(f,P,n);
const cnt=(f,k)=>Math.max(0,num((f.mqC||{})[k])),setc=(f,k,v)=>{(f.mqC=f.mqC||{})[k]=Math.max(0,v)};
const uso=(s,n,pm,txt,o)=>ACOES.push([s,n,{pm,txt:typeof txt=='function'?txt:()=>txt,...o}]);
const liga=(s,n,pm,fn,txt,o)=>uso(s,n,pm,txt,{ef:fn,...o});
const key=(s,n)=>'mr|'+s+'|'+n;
const semLP=()=>PER.map(p=>p[0]).filter(k=>k!='luta'&&k!='pont');
const cdQ=(f,D)=>10+D.meio+D.atr.int+(temQ(f,'Inquisidor de Elite')?2:0)+(PEXT.cdExtra?PEXT.cdExtra(f,D):0);
const cdP=(f,D)=>10+D.meio+D.atr.con+(PEXT.cdExtra?PEXT.cdExtra(f,D):0);
/* contador que vira efeito (mesmo molde do Hemófago) */
const ajusta=(f,k,alvos,d,max,n)=>{const q=Math.max(0,Math.min(max,num((f.mrCont||{})[k])+d));(f.mrCont=f.mrCont||{})[k]=q;
 f.ef=(f.ef||[]).filter(e=>e.pex!='mrc|'+k);if(q)for(const [alvo,v] of alvos)f.ef.push({n,alvo,v:v*q,on:true,cena:true,pex:'mrc|'+k});return q};

/* =============================== INQUISIDOR =============================== */
passivo(Q,'Costas Quentes',()=>({'sk:nobr':5}));
const inqx=f=>Math.min(num(f.mqInq),Math.floor((nq(f)-1)/5)),inqB=f=>2+inqx(f);
liga(Q,'Inquisição',f=>2+inqx(f),f=>[['atk',inqB(f)],['dano',inqB(f)]],f=>`marca em alcance curto: +${inqB(f)} no ataque e no dano (só armas de fogo: desconte nas outras)${nq(f)>=6?`; ignora ${nq(f)>=11?'5 de RD (10 com +1 PM)':'5 de RD'}`:''}. Uma marca por vez; clique de novo para encerrar`);
uso(Q,'Grande Inquisição',1,'alvo marcado a 0 PV: transfira a marca para um novo alvo em alcance curto');
const fmB=f=>2+Math.max(0,Math.floor((nq(f)-3)/6));
const fmLivre=f=>nq(f)>=20&&temQ(f,'Eu Sou a Lei');
liga(Q,'Face Mortal',f=>fmLivre(f)?0:3,f=>[['dano',fmB(f)],...semLP().map(k=>['sk:'+k,fmB(f)])],f=>`+${fmB(f)} nas perícias (exceto Luta e Pontaria) e no dano (sustentado). Ao encerrar use “encerrar”${fmLivre(f)?' (sem penalidade no 20º nível)':' (−2 na Defesa e nos testes até o fim do dia)'}`);
uso(Q,'Face Mortal',0,f=>fmLivre(f)?'Face Mortal encerrada sem penalidade (Eu Sou a Lei)':'Face Mortal encerrada: −2 na Defesa e em todos os testes até o fim do dia',{rot:'encerrar',ganho:f=>{
 f.ef=(f.ef||[]).filter(e=>e.pex!=key(Q,'Face Mortal')&&e.pex!='mq|fm');
 if(!fmLivre(f))for(const alvo of ['def','per'])f.ef.push({n:'Face Mortal (penalidade)',alvo,v:-2,on:true,cena:false,pex:'mq|fm'});return ''}});
uso(Q,'Intenção Assassina',0,(f,D)=>`ao usar Face Mortal (1/cena): Vontade CD ${cdQ(f,D)} ou abalado. Cada falha dá +1 PM temporário (agora ${cnt(f,'ia')}/${nq(f)})`,{rot:'+1 PM temp. (alvo falhou)',req:f=>cnt(f,'ia')>=nq(f)&&'Limite de PM temporários atingido',ganho:f=>{setc(f,'ia',cnt(f,'ia')+1);f.pm.t=num(f.pm.t)+1;return ' · +1 PM temp.'}});
uso(Q,'Intenção Justiceira',0,(f,D)=>`sob Face Mortal: desonestos/hostis em alcance curto sofrem −2 nos testes e na Defesa (Vontade CD ${cdQ(f,D)} evita; 1x/dia por criatura)`);
liga(Q,'Caçador de Magos',3,f=>[['res',1+Math.max(0,Math.floor((nq(f)-2)/4))]],'contra conjurador: dobra o bônus (ligue junto com “resistir a magia”)',{rot:'dobrar (3 PM)'});
uso(Q,'Bala de Sal',0,(f,D)=>`acerto em conjurador: condição terrível p/ lançar magias (Fortitude CD ${cdQ(f,D)})`);
uso(Q,'Tiro Carregado',2,(f,D)=>`ação de movimento; próximo acerto causa metade do dano às adjacentes (Reflexos CD ${cdQ(f,D)})`);
uso(Q,'Tiro de Aviso',1,'1/cena: ataque com a arma oposto à Vontade das criaturas em alcance curto; quem perder fica caído (medo)');
uso(Q,'Tiro de Execução',2,'acerto crítico em alvo marcado: multiplicador de crítico +1');
uso(Q,'Tiro de Incapacitação',2,'1/rodada, gasta uma bala: teste de ataque; se maior que o do oponente, evita o ataque');
uso(Q,'Entre Facas e Balas',1,'1/rodada: ataque adicional corpo a corpo após o disparo');
uso(Q,'Estragar o Velório',2,'1/rodada, ao derrubar alguém: ataque adicional com a arma de fogo; o alvo não ganha bônus por estar caído');
uso(Q,'Jackpot',3,'1/rodada: dispara todas as balas do tambor; +10 de dano por bala (role à parte)');
uso(Q,'Passando Fogo',2,'contra enxame ou bando: o ataque atravessa, +50% de dano');
uso(Q,'Sigilo Mortal',0,'alvo sigilado: ao sofrer dano dele e acertar crítico na mesma rodada, recupere metade do dano causado (1/rodada)');
uso(Q,'Identificar Presas',0,'identificar como ação de movimento; +1 no dano por informação obtida até o fim da cena');
uso(Q,'Especialista em Análise',0,'passou na identificação: +2 na Defesa e nas resistências contra a espécie até o fim da cena');
uso(Q,'Vacinação',0,'Seringa Curativa reforçada: resistência a metabolismo e veneno +5 e a cura se repete por 1d3+1 rodadas');
const abA=(f,d)=>ajusta(f,'ab',[['dano',2]],d,30,'Alma Bravia');
uso(Q,'Alma Bravia',0,f=>`próximo ataque no turno: +2 de dano cumulativo (agora +${2*num((f.mrCont||{}).ab)})`,{rot:'acertou (+2 dano)',ganho:f=>{abA(f,1);return ''}});
uso(Q,'Alma Bravia',0,'zerado no fim do turno',{rot:'zerar',ganho:f=>{abA(f,-99);return ''}});
/* seringas */
const serMax=f=>Math.floor(int_(f)/2)+(temQ(f,'Cinturão de Seringas')?5:0),ser=f=>f.mqC&&f.mqC.ser!==undefined?cnt(f,'ser'):serMax(f);
const seringa=(n,txt)=>uso(Q,n,0,(f,D)=>txt(f,D)+` · restam ${ser(f)}`,{req:f=>ser(f)<1&&'Sem seringas',ganho:f=>{setc(f,'ser',ser(f)-1);return ''}});
seringa('Seringa Curativa',f=>`alvo recupera ${int_(f)+nq(f)} PV`);
seringa('Seringa Revigorante',f=>`alvo recupera ${Math.floor(int_(f)/2)} PM`);
seringa('Seringa Monstruosa',(f,D)=>`fúria: +2 em ataque e dano corpo a corpo, sem calma/concentração (Vontade CD ${cdQ(f,D)} evita)`);
seringa('Seringa Endurecedora',f=>`alvo recebe RD ${int_(f)} até o fim da cena`);
seringa('Seringa Purificadora',()=>'remove uma condição (exceto inconsciente) e recupera PV perdidos por veneno');
uso(Q,'Vínculo do Arquiteto',0,f=>`seringa fabricada: agora ${ser(f)}/${serMax(f)}`,{rot:'fabricar seringa',req:f=>ser(f)>=serMax(f)&&'Limite de seringas atingido',ganho:f=>{setc(f,'ser',ser(f)+1);return ''}});
const n0q=PEXT.naturais;
PEXT.naturais=f=>{const L=[...n0q(f)];if(temQ(f,'Coronhada'))L.push({id:'pexvib-mqc',n:'Coronhada',dano:'1d6',tdano:'Impacto',critA:20,critM:2,atq:'luta',datr:'for',alc:'—',nat:true});return L};

/* =============================== PENITENTE =============================== */
const tormenta=f=>(f.pod||[]).filter(p=>p.s=='Tormenta'&&p.on!==false).length;
const maxC=f=>Math.max(0,con(f)+(temP(f,'Ordem Aberrante (Aharadak)')?Math.floor(tormenta(f)/2):0));
const aco=f=>cnt(f,'aco'),fer=f=>cnt(f,'fer');
const ganhaC=(f,k,q)=>{const n=Math.min(q,maxC(f)-cnt(f,k));setc(f,k,cnt(f,k)+Math.max(0,n));return Math.max(0,n)};
const precisa=(f,a,b)=>aco(f)<a?`Faltam cargas de aço (${aco(f)}/${a})`:fer(f)<b?`Faltam cargas de ferro (${fer(f)}/${b})`:'';
const gasta=(f,a,b)=>{setc(f,'aco',aco(f)-a);setc(f,'fer',fer(f)-b)};
const ordem=f=>[['Ordem Aberrante (Aharadak)','aberrante'],['Ordem Bélica (Arsenal)','belica'],['Ordem Dracônica (Kallyadranoch)','draconica'],['Ordem Oculta (Sszzaas)','oculta'],['Ordem Sombria (Tenebra)','sombria']].find(o=>temP(f,o[0]));
const tipoD=f=>{for(const [k,t] of [['Ácido','acido'],['Eletricidade','eletricidade'],['Fogo','fogo'],['Frio','frio']])if(temP(f,'Ordem Dracônica: '+k))return t;return ''};
passivo(P,'Malha de Metal',(f,atr)=>({def:paArm(f)&&!paPes(f)?Math.max(0,atr.con-(f.def.atr?atr[f.def.atr]:0)):0}));
passivo(P,'Metal Pesado',(f,atr)=>({def:paPes(f)?Math.max(0,atr.con):0}));
passivo(P,'Especialização em Armadura',f=>paPes(f)?{rd:5}:{});
passivo(P,'Verdugo',f=>np(f)>=20?{def:aco(f),res:fer(f)}:{});
/* cargas */
uso(P,'Cadência Blindada',0,f=>`carga de aço: ${aco(f)}/${maxC(f)}`,{rot:'+1 aço (causou dano)',ganho:f=>{ganhaC(f,'aco',1);return ''}});
uso(P,'Cadência Blindada',0,f=>`carga de ferro: ${fer(f)}/${maxC(f)}`,{rot:'+1 ferro (evitou/resistiu)',ganho:f=>{ganhaC(f,'fer',1);return ''}});
uso(P,'Cadência Blindada',0,'cargas zeradas (fim da cena)',{rot:'zerar cargas',ganho:f=>{setc(f,'aco',0);setc(f,'fer',0);return ''}});
uso(P,'Verdugo',0,f=>`cena iniciada: aço ${aco(f)}, ferro ${fer(f)}`,{rot:'iniciar cena (+1 aço, +1 ferro)',ganho:f=>{ganhaC(f,'aco',1);ganhaC(f,'fer',1);return ''}});
uso(P,'Sangria',0,'perde 3 PV (não temporários) e recebe 1 carga de aço',{rot:'−3 PV → +1 aço',req:f=>num(f.pv.v)<=3&&'PV insuficientes',ganho:f=>{f.pv.v=num(f.pv.v)-3;ganhaC(f,'aco',1);return ' · −3 PV'}});
uso(P,'Sangria',0,'perde 3 PV (não temporários) e recebe 1 carga de ferro',{rot:'−3 PV → +1 ferro',req:f=>num(f.pv.v)<=3&&'PV insuficientes',ganho:f=>{f.pv.v=num(f.pv.v)-3;ganhaC(f,'fer',1);return ' · −3 PV'}});
/* Coração de Aço (+ Indestrutível, Superior da Aberrante) */
const nC=f=>Math.max(1,Math.min(num(f.mqN)||1,np(f),maxC(f)||1));
const curaAb=f=>temP(f,'Ordem Aberrante (Aharadak)')&&np(f)>=14;
const cora=(rot,extra)=>uso(P,'Coração de Aço',2+extra,f=>`${nC(f)} carga(s) de aço → ${5*nC(f)} ${curaAb(f)?'PV recuperados':'PV temporários'}${extra?` e RD ${2*nC(f)} até o fim da cena`:' até o fim da cena'}`,{rot,
 req:f=>(extra&&!temP(f,'Indestrutível')?'Requer o poder Indestrutível':'')||precisa(f,nC(f),0),
 ganho:f=>{const n=nC(f),q=5*n;gasta(f,n,0);
  if(curaAb(f))f.pv.v=Math.min(derive(f).pvMax,num(f.pv.v)+q);else f.pv.t=Math.max(num(f.pv.t),q);
  if(extra)f.ef=(f.ef||[]).filter(e=>e.pex!='mq|ind').concat([{n:'Indestrutível',alvo:'rd',v:2*n,on:true,cena:true,pex:'mq|ind'}]);return ''}});
cora('usar',0);cora('com Indestrutível (+3 PM)',3);
uso(P,'Alma Perseverante',5,f=>`0 PV ou menos (1/cena): ${aco(f)+fer(f)} carga(s) gasta(s), +${aco(f)+fer(f)}d10 PV (role à parte)`,{rot:'usar (todas as cargas)',req:f=>aco(f)+fer(f)<1&&'Sem cargas',ganho:f=>{const n=aco(f)+fer(f);let t=0;for(let i=0;i<n;i++)t+=dR(10);setc(f,'aco',0);setc(f,'fer',0);f.pv.v=Math.min(derive(f).pvMax,Math.max(0,num(f.pv.v))+t);return ` · +${t} PV`}});
/* poderes com cargas */
const pc=(n,pm,a,b,txt,o)=>uso(P,n,pm,txt,{req:f=>precisa(f,a,b),ganho:f=>{gasta(f,a,b);return a||b?` · −${[a&&a+' aço',b&&b+' ferro'].filter(Boolean).join(' e ')}`:''},...o});
pc('Grilhões do Pecado',2,0,3,(f,D)=>`vínculo até o fim da cena em alcance curto (Vontade CD ${cdP(f,D)}); não se afasta além de 9m`);
pc('Provocar os Pecadores',3,0,2,(f,D)=>`Intimidação ${dR(20)+num(D.sk.inti.tot)} (Con como atributo-chave) contra a Vontade; se falhar, ataca você no próximo turno`);
pc('Devorar Essência',6,3,0,'criatura solo de ND ≥ seu nível a 0 PV: absorva o corpo (ação completa) e escolha um bônus até o fim do dia');
pc('Humilhação: Desgaste',0,0,1,'novo teste de resistência contra o efeito no início do seu turno (mesma CD)');
pc('Humilhação: Remorso',0,2,0,'1/rodada: role o teste novamente (exceto ataque)');
pc('Custódio do Ferro e Aço',1,1,0,f=>`aliado em alcance curto: RD ${con(f)} contra o dano sofrido`,{rot:'aço (RD)'});
pc('Custódio do Ferro e Aço',1,0,1,f=>`origem do efeito sofre ${num(derive(f).atr.for)+np(f)} de dano de trevas`,{rot:'ferro (trevas)'});
uso(P,'Garra da Morte',2,'teste de manobra em alcance curto; se vencer, alvo desprevenido 1 rodada e adjacente');
uso(P,'Inércia do Aço',3,'acerto com arma de duas mãos: metade do dano a cada inimigo adjacente ao alvo');
uso(P,'Reino da Morte',6,(f,D)=>`esfera de Breu de 9m (sustentada): alquebrado e esmorecido; confuso após o 2º turno (Vontade CD ${cdP(f,D)})`);
uso(P,'Olhar do Penitente',15,(f,D)=>`agarrando: Vontade CD ${cdP(f,D)} ou 0 PV (passou: imune até o fim do dia)`);
uso(P,'Presa de Dragão',5,f=>`arma mágica, +2d6 de ${tipoD(f)||'dano do tipo escolhido'} até o fim da cena; crítico causa a condição do tipo`);
uso(P,'Barganha dos Deuses',0,f=>{const t=dR(20)+num(derive(f).sk.reli.tot);return `Religião ${t} (CD 20): ${t>=20?'recebe um poder concedido do deus até o fim da cena; depois perde 2d6 PV e 1d8 PM':'falhou'}`});
liga(P,'Mea Culpa',0,()=>[['passo',1]],'espinhos no cabo: dano sobe um passo, mas perde 1d4 PV (não temporários) a cada ataque; clique de novo para remover');
/* Ordens: básico, avançado (reminder com custo em cargas) */
pc('Ordem Bélica (Arsenal)',0,0,1,'1/rodada, ataque corpo a corpo: rola dois dados e fica com o melhor',{rot:'básico (1 ferro)'});
pc('Ordem Bélica (Arsenal)',0,0,0,'ataque adicional ao usar a habilidade básica ou avançada (nível 14): 2 PM e 1 ferro',{rot:'superior'});
pc('Ordem Aberrante (Aharadak)',0,0,1,f=>`ao sofrer dano: o inimigo sofre ${con(f)+tormenta(f)} de trevas (Con + poderes da Tormenta)`,{rot:'avançado (1 ferro)',req:f=>np(f)<7&&'Requer 7º nível de penitente'||precisa(f,0,1)});
uso(P,'Ordem Oculta (Sszzaas)',0,'CD dos venenos +5; dados de perda de vida +1 contra desprevenido/flanqueado',{rot:'avançado (lembrete)'});
uso(P,'Ordem Sombria (Tenebra)',0,'PV temporários de Coração de Aço chegam a 0: gaste ferro (até Con) e quem atacou sofre 1d6 de frio por carga',{rot:'básico (lembrete)'});
uso(P,'Ordem Dracônica (Kallyadranoch)',0,'use cargas de ferro (até Con) ao usar Coração de Aço: RD 5 por carga contra o tipo escolhido',{rot:'básico (lembrete)'});

/* dano: avançados das ordens (janela 💥 Usar) */
const base={Bélica:['Ordem Bélica (Arsenal)','trevas','sem teste: +3d6 de trevas no ataque de duas mãos; gaste 2 cargas de ferro',false,'mq-belica'],
 Dracônica:['Ordem Dracônica (Kallyadranoch)','','Fortitude (CD Con) reduz à metade; aura de 3m (2 ferro, 1 ferro/rodada para sustentar)',true,'mq-draco'],
 Sombria:['Ordem Sombria (Tenebra)','frio','linha de 6m: um único ataque contra a Defesa de cada um; gaste 2 cargas de ferro',false,'mq-sombria']};
const pdc=pdConf;
pdConf=function(p){if(p&&p.s==P&&!p.dn){const f=cur();
 for(const k in base){const [n,tp,rs,metade,pre]=base[k];if(p.n==n&&f&&np(f)>=7)return {d:'3d6',pm:5,tp:k=='Dracônica'?tipoD(f):tp,esc:'',ed:'',rs,metade,pre}}}
 return pdc.apply(this,arguments)};
const ops0=pdOps;
pdOps=function(f,p,dn){const L=ops0.apply(this,arguments);if(p.s!=P||p.dn||!Object.values(base).some(b=>b[0]==p.n))return L;
 for(let k=1;k<=(np(f)>=20?2:np(f)>=14?1:0);k++)L.push({k:'mq:'+k,n:`+${k} PM e +${k} carga(s) de ${p.n=='Ordem Bélica (Arsenal)'?'aço':'ferro'}: +${k}d6`,pm:k,add:k+'d6',grp:'mq'});
 if(p.n=='Ordem Dracônica (Kallyadranoch)'&&np(f)>=14)L.push({k:'mq:sup',n:'Superior: +1 ferro, +2 por dado',nota:'gaste +1 carga de ferro: +2 de dano por dado'});
 return L};
const mod0=pdModelo;
pdModelo=function(){const m=mod0.apply(this,arguments),p=PD.p,f=PD.f;
 if(p.s!=P||!Object.values(base).some(b=>b[0]==p.n))return m;
 const D=derive(f);m.cd+=num(D.atr.con)-num(D.atr[(f.aj&&f.aj.cdAtr)||'int']);return m};

/* seletores e reset */
const x0=PEXT.html;
PEXT.html=f=>{let h=x0(f);
 if(temQ(f,'Inquisição')&&Math.floor((nq(f)-1)/5)>0)h+=`<p class="dica"><label>PM extra na Inquisição <select data-mqinq>${Array.from({length:Math.floor((nq(f)-1)/5)+1},(_,i)=>`<option value="${i}"${inqx(f)==i?' selected':''}>+${i}</option>`).join('')}</select></label></p>`;
 if(temP(f,'Coração de Aço')){const m=Math.max(1,Math.min(np(f),maxC(f)));h+=`<p class="dica">Cargas: aço ${aco(f)}/${maxC(f)} · ferro ${fer(f)}/${maxC(f)} <label>Gastar no Coração de Aço <select data-mqn>${Array.from({length:m},(_,i)=>`<option value="${i+1}"${nC(f)==i+1?' selected':''}>${i+1}</option>`).join('')}</select></label></p>`}
 if(f.mqC&&Object.keys(f.mqC).length||(f.mrCont&&f.mrCont.ab))h+=' <button type="button" class="mini" data-mqz>↺ Nova cena</button>';
 return h};
document.addEventListener('change',e=>{const t=e.target;if(!t.matches)return;const f=cur();if(!f)return;
 if(t.matches('[data-mqinq]')){f.mqInq=+t.value;const k=key(Q,'Inquisição');f.ef=(f.ef||[]).filter(x=>x.pex!=k);save();renderFichas()}
 else if(t.matches('[data-mqn]')){f.mqN=+t.value;save();renderFichas()}});
document.addEventListener('click',e=>{const b=e.target.closest('#v-fichas [data-mqz]'),f=b&&cur();if(!f)return;
 const ser0=f.mqC&&f.mqC.ser;f.mqC=ser0!==undefined?{ser:ser0}:{};f.mrCont=f.mrCont||{};f.mrCont.ab=0;
 f.ef=(f.ef||[]).filter(x=>x.pex!='mrc|ab'&&x.pex!='mq|ind');save();renderFichas()});
})();
