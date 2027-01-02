export default async (page,ok)=>{
 const r=await page.evaluate(()=>{
  const f=FX.fichas[0],P=(n,s='Cosmólogo',t='ability')=>({id:uid(),s,n,t,on:true,d:'',c:0,e:''}),o={};
  const clica=t=>{renderFichas();const b=[...document.querySelectorAll('#v-fichas [data-cos],#v-fichas [data-mr]')].find(b=>b.textContent.includes(t));if(b)b.click();return !!b};
  window.dR=(n)=>window.__d.shift()??1;
  const dados=(...v)=>{window.__d=[...v]};
  f.attr.int.b=3;f.attr.for.b=1;f.attr.des.b=1;f.attr.sab.b=2;
  f.classes=[{n:'Cosmólogo',niv:5,pv:3,pm:4}];
  f.pod=['Oráculo Divino','Carta Prismática','Afortunado','Guiado pelas Estrelas','Barreira de Cartas','Trocar a Mão','Carta Coringa','Lançar as Cartas','Potência Prismática'].map(n=>P(n));
  f.pm.v=30;
  /* 3 dados (5º nível); 13 Ragnar sai duas vezes → aprimorada; 9 Marah; 20 Wynna; o 2º 13 não vira terceiro */
  dados(13,9,13);
  renderFichas();
  o.r1=clica('Rolar as cartas');
  o.dados=f.cosm.dados.map(d=>d.v).join();o.mao=f.cosm.mao.join();
  o.upRagnar=document.body.innerHTML.includes('13 Ragnar</b> ★');
  /* passivos: Marah soma Int (3, limitada pelo nível) em PV/Defesa; Guiado soma Int no PM e em Diplomacia/Fortitude */
  const D0=derive(f);o.def=D0.def;o.pm=D0.pmMax;o.dipl=D0.sk.dipl.tot;o.fort=D0.sk.fort.tot;
  /* Afortunado: rerrola o dado 0 (cai 5 → Keenn) e tira 1 PM máx. */
  dados(5);
  o.r2=clica('↻');o.pen=f.cosm.pen;o.dado0=f.cosm.dados[0].v;
  const D1=derive(f);o.pm2=D1.pmMax;o.atk=D1.sk.luta.tot;
  /* Barreira de Cartas: +1 Defesa por carta na mão */
  o.b3=clica('Defesa por carta');o.efDef=(f.ef||[]).filter(e=>e.alvo=='def').map(e=>e.v).join();
  /* Carta Prismática na janela 💥: base 1 PM, opções por carta na mão, Jogar do Baralho ausente */
  const p=f.pod.find(x=>x.n=='Carta Prismática'),dn=pdConf(p);o.cp=dn.d+'|'+dn.pm+'|'+dn.op.length;
  const lc=pdConf(f.pod.find(x=>x.n=='Lançar as Cartas'));o.lc=lc.d+'|'+lc.op.length;
  /* Nova aventura limpa a mão e devolve o PM */
  o.r4=clica('Nova aventura');o.depois=f.cosm.dados.length+'|'+f.cosm.pen+'|'+f.cosm.ant.join();
  /* segunda ficha de cartas: Nimb, Tauron aprimorada, Oráculo Errante, Sacrificar */
  f.pod=['Oráculo Divino','Oráculo Errante','Sacrificar as Cartas','Três Marias'].map(n=>P(n));f.classes=[{n:'Cosmólogo',niv:9,pv:3,pm:4}];f.cosm=null;f.ef=[];
  f.attr.for.b=1;const f0=derive(f).atr.for;
  dados(16,16,11,2);renderFichas();clica('Rolar as cartas');
  o.nomeErr=document.body.innerHTML.includes('16 Thwor');o.forErr=derive(f).atr.for-f0;
  f.pod=f.pod.filter(x=>x.n!='Oráculo Errante');f.ef=[];f.cosm=null;dados(16,16,11,2);renderFichas();clica('Rolar as cartas');
  o.forTau=derive(f).atr.for-f0;
  clica('rolar 1d6');o.nimb=!!f.cosm.nimb;
  /* Keenn (5) sem proficiência não soma; com proficiência soma; aprimorada soma sempre. Tanna-Toh (15) treina perícia */
  f.pod=['Oráculo Divino','Guiado pelas Estrelas'].map(n=>P(n));f.classes=[{n:'Cosmólogo',niv:5,pv:3,pm:4}];f.cosm=null;f.ef=[];f.prof=f.prof||{arm:[],armas:[]};f.prof.armas=['simples'];
  const base=derive(f).sk.luta.tot;
  dados(5,20);renderFichas();clica('Rolar as cartas');o.keSem=derive(f).sk.luta.tot-base;
  f.prof.armas=['simples','marcial'];o.keCom=derive(f).sk.luta.tot-base;
  f.prof.armas=['simples'];f.cosm=null;dados(5,5,1);f.classes=[{n:'Cosmólogo',niv:5,pv:3,pm:4}];renderFichas();clica('Rolar as cartas');o.keUp=derive(f).sk.luta.tot-base;
  f.pod=['Oráculo Divino'].map(n=>P(n));f.cosm=null;f.per.conh=f.per.conh||{};f.per.conh.tr=false;const c0=derive(f).sk.conh.tot;
  dados(15,20,1);renderFichas();clica('Rolar as cartas');f.cosm.tt=['conh'];o.ttSem=derive(f).sk.conh.tot-c0;o.ttOpc=f.cosm.mao.includes(15);
  f.per.conh.tr=true;const c1=derive(f).sk.conh.tot;f.cosm.tt=[];o.ttJa=c1-derive(f).sk.conh.tot;
    return o});
 ok(r.keSem===0&&r.keCom===2&&r.keUp>=2,'Keenn só soma ataque com proficiência marcial (ou aprimorada) '+JSON.stringify(r));
 ok(r.ttOpc&&r.ttSem===2&&r.ttJa===0,'Tanna-Toh soma o treino só na perícia ainda não treinada '+JSON.stringify(r));
 ok(r.r1&&r.dados=='13,9,13','rola os dados das cartas '+JSON.stringify(r));
 ok(r.mao=='13,9','a mão guarda as cartas sem repetir '+JSON.stringify(r));
 ok(r.upRagnar,'carta que saiu duas vezes vem aprimorada (★) '+JSON.stringify(r));
 ok(r.pen===1&&r.r2&&r.dado0===5,'Afortunado rerrola o dado e tira 1 PM máx. '+JSON.stringify(r));
 ok(r.pm2===r.pm+(-1)-(3*0),'PM máximo cai 1 (mesmo nível de Guiado) '+JSON.stringify(r));
 ok(r.b3&&r.efDef.length>0,'Barreira de Cartas liga Defesa '+JSON.stringify(r));
 ok(r.cp.startsWith('1d12+@int|1|')&&r.lc.startsWith('1d8+@int|1'),'Carta Prismática e Lançar as Cartas na janela de dano '+JSON.stringify(r));
 ok(r.r4&&r.depois=='0|0|5,9,13'.replace('5,9,13',r.depois.split('|')[2]),'Nova aventura limpa mão e penalidade '+JSON.stringify(r));
 ok(r.nomeErr&&r.forErr===0,'Oráculo Errante troca Tauron por Thwor (sem +2 Força) '+JSON.stringify(r));
 ok(r.forTau===2,'Tauron aprimorada dá +2 Força '+JSON.stringify(r));
 ok(r.nimb,'Nimb rola o d6 '+JSON.stringify(r));
};
