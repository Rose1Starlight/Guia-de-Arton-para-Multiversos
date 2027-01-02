/* Pendências de Hemófago, Inquisidor e Penitente (Mitos de Arton): cura e opções da Hemofagia,
   cargas gastas na janela 💥 Usar, ligáveis e lembretes. Usa o motor de mitos-racas.js. */
(function(){
'use strict';
if(!window.MITOSR)return;
const {ACOES,achar,passivo}=MITOSR,H='Hemófago',Q='Inquisidor',P='Penitente';
const nv=(f,c)=>paNivel(f,c),tem=(f,s,n)=>!!achar(f,s,n),val=(f,k)=>Math.max(0,num((f.mqC||{})[k]));
const uso=(s,n,pm,txt,o)=>ACOES.push([s,n,{pm,txt:typeof txt=='function'?txt:()=>txt,...o}]);

/* ---------- Hemófago ---------- */
uso(H,'Hemofagia',0,'metade do dano causado vira PV',{rot:'curar (metade do dano)',ganho:f=>{
 const d=Math.max(0,Math.floor(num(prompt('Dano que o alvo sofreu com a Hemofagia:'))/2));
 const q=Math.max(0,Math.min(d,derive(f).pvMax-num(f.pv.v)));f.pv.v=num(f.pv.v)+q;return ` · +${q} PV`}});
uso(H,'Banho de Sangue',0,'imune a dano de trevas; ressuscita em 3d6 dias a partir de uma gota de sangue',{rot:'lembrete'});
uso(H,'Arma Vampírica',0,'1/rodada: Hemofagia como parte do ataque com a Arma de Sangue; o alvo não faz teste de resistência (role pelo 💥 Usar)',{rot:'lembrete'});
uso(H,'Romper Vasos Sanguíneos',0,'crítico com a Arma de Sangue ou falha por 10+: alvo sangrando (se já estava, perde d8)',{rot:'lembrete'});
uso(H,'Sedento por Sangue',0,'alvo sangrando: +5 na margem de ameaça, ignora camuflagem e cobertura leves',{rot:'alvo sangrando',ef:()=>[['crit',5]]});

const circ=f=>Math.min(5,1+Math.floor((nv(f,'hemofago')-1)/4));
const ops0=pdOps;
pdOps=function(f,p,dn){const L=ops0.apply(this,arguments);if(p.dn)return L;
 if(p.s==H){
  if(tem(f,H,'Orbe de Sangue'))for(let k=1;k<=Math.min(circ(f),num((f.mrCont||{}).orbe));k++)L.push({k:'orb:'+k,n:`Orbe: gastar ${k} carga(s)`,cd:k,grp:'orb'});
  if(p.n=='Hemofagia'){
   if(tem(f,H,'Aperto Fágico'))L.push({k:'hx:ap',n:'Aperto Fágico',nota:'alvo agarrado: custo 0 PM'});
   if(tem(f,H,'Maldição da Escuridão'))L.push({k:'hx:md',n:'Maldição da Escuridão',nota:'dobro do custo em PM; se o alvo falhar, parasita'})}
  if(p.n=='Explosão de Cadáver'&&tem(f,H,'Explosão em Cadeia'))for(let k=1;k<=6;k++)L.push({k:'ec:'+k,n:`+${k} cadáver(es), ação completa`,pm:k,grp:'ec'})}
 return L};
const mod0=pdModelo;
pdModelo=function(){const m=mod0.apply(this,arguments);if(PD.p.s!=H)return m;
 const on=k=>PD.sel[k]&&PD.sel[k].on,fin=on('hx:ap')?0:on('hx:md')?m.fin*2:m.fin;
 if(fin!=m.fin){m.rows.push({l:on('hx:ap')?'Aperto Fágico':'Maldição (dobro)',v:fin-m.fin});m.tot+=fin-m.fin;m.fin=fin}
 return m};

/* cargas do orbe e do Penitente saem ao confirmar a janela */
const ORD={'Ordem Bélica (Arsenal)':'aco','Ordem Dracônica (Kallyadranoch)':'fer','Ordem Sombria (Tenebra)':'fer'};
const ok0=pdOk;
pdOk=function(){const f=PD.f,p=PD.p;if(!f||!p)return;
 const sel=Object.keys(PD.sel).filter(k=>PD.sel[k].on),custo={aco:0,fer:0};let orbe=0;
 if(p.s==H)for(const k of sel)if(k.startsWith('orb:'))orbe=+k.slice(4);
 if(p.s==P&&!p.dn&&ORD[p.n]){custo.fer=2;for(const k of sel){const m=k.match(/^mq:(\d+)$/);if(m)custo[ORD[p.n]]+=+m[1];else if(k=='mq:sup')custo.fer++}}
 if(val(f,'aco')<custo.aco||val(f,'fer')<custo.fer)return toast(`Faltam cargas: precisa de ${custo.aco} aço e ${custo.fer} ferro`);
 const r=ok0.apply(this,arguments),d=document.getElementById('poddano');
 if(d&&d.open)return r;                       /* não gastou (PM insuficiente ou erro) */
 if(orbe){f.mrCont.orbe=Math.max(0,num(f.mrCont.orbe)-orbe)}
 if(custo.aco||custo.fer){f.mqC=f.mqC||{};f.mqC.aco=val(f,'aco')-custo.aco;f.mqC.fer=val(f,'fer')-custo.fer}
 if(orbe||custo.aco||custo.fer){save();renderFichas()}
 return r};

/* ---------- Inquisidor ---------- */
const cm=f=>1+Math.max(0,Math.floor((nv(f,'inquisidor')-2)/4));
uso(Q,'Caçador de Magos',0,f=>`+${cm(f)} nas resistências (só contra magia)`,{rot:'resistir a magia',ef:f=>[['res',cm(f)]]});
uso(Q,'Encostar o Cano',0,'arma de fogo em alvo adjacente: sem −5 no ataque e dano um passo maior (desligue nas outras armas)',{rot:'alvo adjacente',ef:()=>[['passo',1]]});
uso(Q,'Xerife Real',0,'+5 em Intimidação contra desonestos; hospedagem onde sua autoridade vale',{rot:'contra desonesto',ef:()=>[['sk:inti',5]]});
uso(Q,'Ataque na Garganta',0,'corte ou perfuração em alvo desprevenido: fica sangrando',{rot:'lembrete'});
uso(Q,'Abrir a Ferida',0,'crítico em alvo sangrando: +1 dado cumulativo no sangramento',{rot:'lembrete'});
uso(Q,'Mutilador Noturno',0,'ignora imunidade a sangramento, CD para estabilizar +5, +2 dados de dano em alvo sangrando (some no “Bônus no dano”)',{rot:'lembrete'});
uso(Q,'Olho na Luneta',0,'sem precisar mirar contra alvo em combate corpo a corpo; se já ignora, mirar é ação livre',{rot:'lembrete'});

/* ---------- Penitente ---------- */
passivo(P,'Solidez',f=>{const e=(f.inv||[]).find(i=>i.eq&&i.tipo=='escudo');return e&&+e.def?{res:+e.def}:{}});
const vc=f=>{const n=nv(f,'penitente');return 2+(n>=7)+(n>=14)+(n>=20)};
uso(P,'Vínculo do Ceifador',0,f=>`arma presenteada: +${vc(f)} no ataque e no dano (devoto do deus que o libertou)`,{rot:'usando a arma',ef:f=>[['atk',vc(f)],['dano',vc(f)]]});
uso(P,'Ordem Bélica (Arsenal)',0,f=>`com PV temporários do Coração de Aço: +${val(f,'fer')} no ataque e +${val(f,'aco')} no dano (religue se as cargas mudarem)`,{rot:'supremo',
 req:f=>nv(f,'penitente')<20&&'Requer 20º nível',ef:f=>[['atk',val(f,'fer')],['dano',val(f,'aco')]]});
uso(P,'Ordem Sombria (Tenebra)',0,'na escuridão: dano corpo a corpo um passo maior e linha +3m',{rot:'superior (escuridão)',req:f=>nv(f,'penitente')<14&&'Requer 14º nível',ef:()=>[['passo',1]]});
uso(P,'Ordem Dracônica (Kallyadranoch)',0,'avançado como ação livre, imune a medo e metabolismo, resistência a magia +5',{rot:'supremo (lembrete)'});
uso(P,'Hoplita',2,'arma alongada + avançado da ordem: um ataque contra todos no alcance natural');
uso(P,'Mirmidão',0,'manobra com escudo: some a Defesa do escudo no teste',{rot:'1 ferro',req:f=>val(f,'fer')<1&&'Sem cargas de ferro',ganho:f=>{f.mqC.fer--;return ' · −1 ferro'}});
uso(P,'Comensal da Morte',0,'imune a venenos; alvo falhou contra seu veneno de ingestão/inalação',{rot:'+1 ferro',ganho:f=>{const max=num(derive(f).atr.con);(f.mqC=f.mqC||{}).fer=Math.max(val(f,'fer'),Math.min(max,val(f,'fer')+1));return ` · ferro ${f.mqC.fer}`}});
uso(P,'Dádiva da Meia-Noite',0,f=>`corcel das trevas ${nv(f,'penitente')>=15?'mestre':nv(f,'penitente')>=7?'veterano':'iniciante'} (Bestiário p. 50)`,{rot:'lembrete'});
uso(P,'Destruidor',0,'arma corpo a corpo de duas mãos: role de novo os 1 e 2 do dano da arma',{rot:'lembrete'});
uso(P,'Sonho de Liberdade',0,'Busca pela libertação; falhar viola as O&R do deus',{rot:'lembrete'});
})();
