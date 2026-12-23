/* =====================================================================
   ESCOLHAS DE PODERES DAS RAÇAS DO LIVRO BASE / AMEAÇAS / HERÓIS
   (carrega depois de escolhas-base.js; usa o mesmo botão “Escolher” das classes)

   Antes, ao definir a Raça, a ficha recebia TODOS os poderes das listas “escolha dois…”.
   Agora só entra sozinho o que é fixo; o que é para escolher vira t:'escolha' (g = id do grupo)
   e aparece no aviso ✨ “Escolher”.

   · Golem — o Mashin deixou de ser uma raça e virou o Chassi Mashin (Ameaças de Arton p. 160);
     entra também o Chassi Dourado dos inevitáveis (Deuses de Arton p. 279, usado como chassi
     de golem desperto, Ameaças de Arton p. 134).
     As 10 maravilhas mecânicas do Mashin viram opções do grupo golem-maravilha (só depois do Chassi Mashin).
   · Kobolds — Talentos do Bando (2)
   · Kallyanach — Bênção de Kallyadranoch (2)
   · Duende — Natureza (1) e Presentes (3). As Limitações seguem obrigatórias (todas entram).
   ===================================================================== */
(function(){
 if(typeof CATALOGO==='undefined')return;
 const C=CATALOGO,rac=n=>(C.rac||[]).find(r=>r.n===n);
 const addGrupo=(r,g)=>{if(!r)return;r.ch=r.ch||[];if(!r.ch.some(x=>x.g===g.g))r.ch.push(g)};
 /* transforma poderes raciais (já existentes) em opções de um grupo de escolha */
 const conv=(raca,filtro,g)=>{const nomes=[];C.pod.forEach(p=>{if(p.s===raca&&p.t==='racial'&&filtro(p)){p.t='escolha';p.g=g;p.o=1;nomes.push(p.n)}});return nomes};

 /* ---------- Golem: Chassi Mashin e Chassi Dourado ---------- */
 const gol=rac('Golem');
 if(gol){
  const novo=(n,d,e,c,f)=>{if(!C.pod.some(p=>p.s==='Golem'&&p.n===n))C.pod.push({n,t:'escolha',s:'Golem',g:'golem-chassi',e,c,d,f,o:1})};
  novo('Chassi Mashin','Mashins são golens especiais criados com técnicas tamuranianas. Eles são um tipo de chassi para personagens golens. +1 em dois atributos a sua escolha. Você se torna treinado em duas perícias a sua escolha e pode substituir uma dessas perícias por uma maravilha mecânica (veja Maravilha Mecânica na escolha da raça). Uma vez por patamar, você pode escolher uma maravilha mecânica no lugar de um poder de classe. Entretanto, você é sempre Médio.','passive',0,'Ameaças de Arton p. 160');
  novo('Chassi Dourado','Carisma +2, Força +1. Você pode gastar 1 PM para marcar uma criatura em alcance curto como culpada. Até o fim da cena, ou até você usar esta habilidade em outra criatura, você sempre sabe onde a criatura culpada está e, uma vez por rodada, um de seus ataques contra essa criatura causa +1d6 pontos de dano de luz. (Habilidade de raça dos inevitáveis; com o suplemento Ameaças de Arton, os inevitáveis podem ser usados como chassi para golens despertos, p. 134.)','',1,'Deuses de Arton p. 279');
  const gc=(gol.ch||[]).find(x=>x.g==='golem-chassi');
  if(gc)['Chassi Mashin','Chassi Dourado'].forEach(n=>{if(!gc.op.includes(n))gc.op.push(n)});

  /* o Mashin deixa de ser raça: as maravilhas viram opções de escolha do Golem */
  const mar=[];
  for(let i=C.pod.length-1;i>=0;i--){const p=C.pod[i];if(p.s!=='Mashin')continue;
   if(p.n==='Mashin (Chassi)'||p.n==='Maravilha Mecânica (Mashin)'){C.pod.splice(i,1);continue}/* substituídos por Chassi Mashin e pelo grupo de escolha */
   p.s='Golem';p.t='escolha';p.g='golem-maravilha';p.o=1;mar.unshift(p.n)}
  const mi=(C.rac||[]).findIndex(r=>r.n==='Mashin');if(mi>=0)C.rac.splice(mi,1);
  if(mar.length)addGrupo(gol,{g:'golem-maravilha',n:'Maravilha Mecânica',a:'Maravilha Mecânica (Chassi Mashin)',q:[[1,1],[5,2],[11,3],[17,4]],rq:['Chassi Mashin'],
   nota:'Só para o Chassi Mashin. Opcional: você pode trocar uma das duas perícias treinadas do chassi por uma maravilha mecânica; depois, uma vez por patamar, pode escolher outra no lugar de um poder de classe. Arma Elemental pede Fonte Elemental, Canhão Energético pede Arma Acoplada e Reservatório Alquímico pede Fonte de Energia Alquímica.',
   ro:{'Arma Elemental (Mashin)':['Fonte Elemental'],'Canhão Energético (Mashin)':['Arma Acoplada (Mashin)'],'Reservatório Alquímico (Mashin)':['Fonte de Energia Alquímica']},op:mar});
  if(!/Mashin/.test(gol.d||''))gol.d=(gol.d?gol.d+' ':'')+'Chassis extras: Mashin (Ameaças de Arton p. 160) e Dourado (Deuses de Arton p. 279).';
 }

 /* ---------- Kobolds: dois talentos do bando ---------- */
 const kob=rac('Kobolds');
 if(kob){
  const op=conv('Kobolds',p=>/\(Kobolds\)$/.test(p.n)&&p.n!=='Sensibilidade a Luz (Kobolds)','kobold-talento');
  if(op.length)addGrupo(kob,{g:'kobold-talento',n:'Talentos do Bando',a:'Talentos do Bando (Kobolds)',q:[[1,2]],
   nota:'Escolham dois talentos. Depois, uma vez por patamar, o bando pode escolher outro no lugar de um poder de classe (adicione pelo 📚 Compêndio). Os do Fundo pede Organizadinhos e Tática de Enxame pede Amontoados: escolha o primeiro, confirme e abra a escolha de novo.',
   ro:{'Os do Fundo (Kobolds)':['Organizadinhos (Kobolds)'],'Tática de Enxame (Kobolds)':['Amontoados (Kobolds)']},op})}

 /* ---------- Kallyanach: duas bênçãos ---------- */
 const kal=rac('Kallyanach');
 if(kal){
  const op=conv('Kallyanach',p=>['Armamento Kallyanach','Asas Dracônicas','Escamas Elementais','Prática Arcana','Sentidos Dracônicos','Sopro de Dragão'].includes(p.n),'kallyanach-bencao');
  if(op.length)addGrupo(kal,{g:'kallyanach-bencao',n:'Bênção de Kallyadranoch',a:'Bênção de Kallyadranoch',q:[[1,2]],
   nota:'Escolha duas bênçãos. Depois, uma vez por patamar, você pode escolher outra no lugar de um poder de classe (adicione pelo 📚 Compêndio).',op})}

 /* ---------- Duende: Natureza (1) e Presentes (3) ---------- */
 const due=rac('Duende');
 if(due){
  const nat=conv('Duende',p=>/^Natureza: /.test(p.n),'duende-natureza');
  const pre=conv('Duende',p=>/^Presente: /.test(p.n),'duende-presente');
  if(nat.length)addGrupo(due,{g:'duende-natureza',n:'Natureza',a:'Natureza (Duende)',q:[[1,1]],nota:'Escolha animal, vegetal ou mineral.',op:nat});
  if(pre.length)addGrupo(due,{g:'duende-presente',n:'Presentes',a:'Presentes (Duende)',q:[[1,3]],nota:'Escolha três presentes de magia e de caos. As Limitações (Aversão a Ferro, Aversão a Sinos e Tabu) são obrigatórias e já vêm com a raça.',op:pre})}
})();
