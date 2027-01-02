/* Automação lida do texto do poder (fichas com Ajustes → "Efeitos automáticos nos poderes").
   1) "uma/duas/três vezes por cena/dia" → contador próprio, gasto pelo botão Usar
   2) "gastar N PM" (um único valor) → custo do poder, se estiver vazio
   3) bônus condicional (Defesa, ataque, dano) → efeito na aba Automação, DESLIGADO
   Nunca sobrescreve o que foi configurado à mão. Cada poder é analisado uma vez (p.ap). */
(function(){
 'use strict';
 const Q={uma:1,duas:2,'três':3};
 /* o limite é POR ALVO (ou é de outra criatura): um contador único estaria errado */
 const POR_ALVO=new Set(['Alterar Programação','Cabeçada','Carícias Revigorantes','Curar o Espírito','Dominação Vampírica','Domar Criatura','Fragrância de Rosas','Inspirar Glória','Julgamento Divino: Autoridade','Medicina','Olhar Atordoante','Presença Aristocrática','Roubo de Mana','Salto Trovejante','Selo Impedidor','Senhor do Submundo','Sermão da Celeridade','Super Choque','Trovão Retumbante','Veterinário de Campo']);
 const brbPA=new Set(['Bloqueio Divino','Gingado Elusivo','Sequência Defensiva','Inspiração Resoluta','Ás de Espadas','Ginga Acrobática (Antigo)','Cordão de Ouro','Ginga','Triunfo do Amor','Crescendo Vitorioso','Música: Jogo da Morte (Antigo)','Pele de Ferro','Fúria da Savana','Totem Espiritual','Totemista Tribal','Conexão Espiritual','Resiliência Primal','Rigidez Selvagem','Aversão Mágica','Tatuagens de Sangue','Tesão Furioso']);
 const porAlvo=p=>POR_ALVO.has(p.n)||/(numa? |em um |contra um )mesm[oa] (criatura|alvo)|uma mesma criatura|em cada aliado|contra cada criatura/i.test(String(p.d||''));
 window.apPorAlvo=porAlvo;
 /* apaga o contador criado sozinho (id “ap…”); os feitos à mão ficam */
 function limpa(f,p){
  if(!Array.isArray(f.cont)||!porAlvo(p))return;
  const fora=new Set(f.cont.filter(c=>String(c.id).startsWith('ap')&&(c.n===p.n+' (por cena)'||c.n===p.n+' (por dia)')).map(c=>c.id));
  if(!fora.size)return;
  f.cont=f.cont.filter(c=>!fora.has(c.id));
  for(const x of f.pod)if(x.gc){x.gc=x.gc.filter(g=>!fora.has(g.c));if(!x.gc.length)delete x.gc}
 }
 function analisa(d){
  d=String(d||'').split(/Pré-requisito/)[0];
  const r={},u=d.match(/(uma|duas|três) vez(?:es)? por (cena|dia)/i);
  if(u)r.u={q:Q[u[1].toLowerCase()],por:u[2].toLowerCase()};
  const pm=[...new Set([...d.matchAll(/gastar (\d+) PM/gi)].map(m=>+m[1]))];
  if(pm.length===1&&!/PM (adicion|extra|por )/i.test(d))r.pm=pm[0];
  const au=[];
  for(const s of d.split(/(?<=\.)\s+/)){
   if(!/\b(quando|se|contra|enquanto)\b/i.test(s))continue;
   const m=s.match(/\+(\d+) (na Defesa|em testes de ataque e (?:nas )?rolagens de dano|em testes de ataque|nas rolagens de dano)/i);
   if(!m)continue;
   const t=m[2].toLowerCase(),alvos=t.includes('defesa')?['def']:[...(t.includes('ataque')?['atk']:[]),...(t.includes('dano')?['dano']:[])];
   alvos.forEach(a=>au.push({alvo:a,v:+m[1],org:s.slice(0,120),gen:2}));
  }
  if(au.length)r.au=au;
  return r;
 }
 function sync(f){
  if(!f||!Array.isArray(f.pod)||!(f.aj&&f.aj.efauto===true))return;
  for(const p of f.pod){
   limpa(f,p);
   /* ataque e dano que a tabela de rolagem já oferece não viram efeito na Automação (limpa fichas antigas também) */
   const naTab=typeof TABP!=='undefined'&&TABP.temBonus(p.n),daTab=e=>e.gen===2&&(e.alvo==='atk'||e.alvo==='dano');
   if(naTab&&p.on===false&&p.au&&p.au.some(daTab)){p.au=p.au.filter(e=>!daTab(e));if(!p.au.length){delete p.au;delete p.on}}
   if(brbPA.has(p.n)&&p.au&&p.au.every(e=>e.gen===2)){delete p.au;if(p.on===false)delete p.on}
   /* poderes gerais do Mitos já automatizados: a leitura do texto não cria efeito desligado (que esconderia os botões) */
   const mpg=!!window.MITOSPG&&MITOSPG.trata(p);
   if(mpg&&p.au&&p.au.every(e=>e.gen===2)){delete p.au;if(p.on===false)delete p.on}
   if(p.ap||p.t==='escolha')continue;
   const r=analisa(p.d);if(porAlvo(p))delete r.u;p.ap=1;
   if(r.pm&&!(+p.c)){p.c=r.pm;p.apc=r.pm}
   if(r.u&&!p.gc){
    const L=Array.isArray(f.cont)?f.cont:(f.cont=[]),n=p.n+' (por '+r.u.por+')';
    let c=L.find(x=>x.n===n);
    if(!c){c={id:'ap'+Math.random().toString(36).slice(2,9),n,v:r.u.q,max:r.u.q};L.push(c)}
    p.gc=[{c:c.id,q:1}];
   }
   /* bárbaro: passivos já somados por PA não viram efeito desligado (que travaria o poder) */
   if(brbPA.has(p.n)||mpg)delete r.au;
   if(naTab&&r.au){r.au=r.au.filter(e=>!daTab(e));if(!r.au.length)delete r.au}
   if(r.au&&p.au===undefined&&!p.auOff){p.au=r.au;p.on=false}
  }
 }
 window.apAnalisa=analisa;
 const d0=window.derive;if(typeof d0!=='function')return;
 window.derive=function(f){try{sync(f)}catch(e){console.warn(e)}return d0.apply(this,arguments)};
})();

/* 4) Condições no token: registra no sistema das magias (EMG) os poderes que impõem condição a um alvo.
   Aparecem no bloco de efeitos da mini-ficha do VTT. Só aplica; o teste de resistência é conferido na mesa. */
(function(){
 'use strict';
 const ID={abalad:'abalado',apavorad:'apavorado',agarrad:'agarrado',atordoad:'atordoado','caíd':'caido',ceg:'cego',confus:'confuso',debilitad:'debilitado',desprevenid:'desprevenido',enjoad:'enjoado',enredad:'enredado',esmorecid:'esmorecido',exaust:'exausto',fascinad:'fascinado',fatigad:'fatigado',frac:'fraco',frustrad:'frustrado',ofuscad:'ofuscado',paralisad:'paralisado',pasm:'pasmo',surd:'surdo','vulneráv':'vulneravel',lent:'lento'};
 const RX=new RegExp('(?<![\\p{L}])('+Object.keys(ID).join('|')+')(?:o|a|os|as|el|eis)?(?![\\p{L}])(?: por (1d4|1) rodadas?)?','giu');
 function conds(d){
  const out={};
  
  for(const s of String(d||'').split(/Pré-requisito/)[0].split(/(?<=\.)\s+/)){
   if(!/(alvo|criatura|inimigo|oponente|vítima)/i.test(s)||!/(fica|ficam|deixa)/i.test(s))continue;
   if(/(você (fica|não)|não (o |a |se )?(fica|ficam|deixa)|imune|em vez|já esteja|estiver|estejam)/i.test(s))continue;
   const depois=s.slice(s.search(/(fica|ficam|deixa)/i));
   for(const m of depois.matchAll(RX)){const id=ID[m[1].toLowerCase()];out[id]=id+(m[2]?':'+(m[2]==='1'?'1':'d4'):'')}
  }
  return Object.values(out);
 }
 window.apConds=conds;
 if(typeof CATALOGO==='undefined'||!window.EMG)return;
 /* texto fala de outra coisa (imunidade, reação própria): fora */
 const FORA=['Faro','Sentidos Aguçados','Ataque Reflexo','Alma Inabalável'];
 for(const p of CATALOGO.pod){
  if(FORA.includes(p.n))continue;
  if(Object.keys(EMG.E).some(k=>k===p.n||EMG.E[k].de===p.n))continue;
  const c=conds(p.d);
  c.forEach(x=>{const [id]=x.split(':');EMG.E[p.n+' · '+id]={de:p.n,neg:1,c:[x]}});
 }
})();

/* 5) Itens: "+N em testes de Perícia" vira efeito na aba Automação do item, DESLIGADO (quase sempre é situacional).
   Não toca em itens que já têm efeitos (encantos, melhorias ou configuração manual). */
(function(){
 'use strict';
 const SK={Acrobacia:'acro',Adestramento:'ades',Atletismo:'atle','Atuação':'atua',Cavalgar:'cava',Conhecimento:'conh',Cura:'cura',Diplomacia:'dipl','Enganação':'enga',Fortitude:'fort',Furtividade:'furt',Guerra:'guer',Iniciativa:'inic','Intimidação':'inti','Intuição':'intu','Investigação':'inve',Jogatina:'joga',Ladinagem:'ladi',Misticismo:'mist',Nobreza:'nobr','Percepção':'perc',Pilotagem:'pilo',Reflexos:'refl','Religião':'reli','Sobrevivência':'sobr',Vontade:'vont'};
 function bonus(txt){
  const au=[];
  for(const s of String(txt||'').split(/(?<=\.)\s+/)){
   const m=s.match(/\+(\d+) em (?:testes de )?(\p{Lu}\p{Ll}+)/u);
   if(m&&SK[m[2]]&&!au.some(a=>a.alvo==='sk:'+SK[m[2]]))au.push({alvo:'sk:'+SK[m[2]],v:+m[1],org:s.slice(0,120),gen:2});
  }
  return au;
 }
 window.apItem=bonus;
 const d0=window.derive;if(typeof d0!=='function')return;
 window.derive=function(f){
  try{
   if(f&&f.aj&&f.aj.efauto===true&&typeof ITEMS!=='undefined')for(const it of f.inv||[]){
    if(it.ap)continue;it.ap=1;
    if(it.au!==undefined||it.auOff)continue;
    const base=ITEMS.find(x=>x.n===(it.n||it.nome)),au=base?bonus(base.txt):[];
    if(au.length){it.au=au;it.on=false}
   }
  }catch(e){console.warn(e)}
  return d0.apply(this,arguments)};
})();
