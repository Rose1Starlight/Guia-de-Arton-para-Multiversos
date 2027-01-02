/* Cosmólogo (lote 2): Três Marias removido; Oráculo Errante pelo texto novo (Aharadak, Arsenal, Hyninn, Thwor);
   Ragnar, Glórienn e Hyninn somam no próximo ataque/dano; Allihanna (parceiro), Wynna e Divinauta (magias), Concessão Oracular. */
export default async (page,ok)=>{
 const r=await page.evaluate(()=>{
  const f=FX.fichas[0],P=(n,s='Cosmólogo',t='ability')=>({id:uid(),s,n,t,on:true,d:'',c:0,e:''}),o={};
  const clica=t=>{renderFichas();const b=[...document.querySelectorAll('#v-fichas [data-cos],#v-fichas [data-mr]')].find(b=>b.textContent.includes(t));if(b)b.click();return !!b};
  const muda=(sel,v)=>{renderFichas();const e=document.querySelector(`#v-fichas [data-coss="${sel}"]`);if(!e)return false;e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}));return true};
  window.dR=n=>window.__d.shift()??1;const dados=(...v)=>{window.__d=[...v]};
  const nova=(niv,pods)=>{f.classes=[{n:'Cosmólogo',niv,pv:3,pm:4}];f.pod=pods.map(n=>P(n));f.cosm=null;f.ef=[];f.parc=[];f.mag=[];f.prof={armas:['simples'],arm:['leve']};f.pm.v=60;f.attr.int.b=4;f.attr.for.b=1;f.attr.des.b=1};
  /* 1) nível 13: Megalokk(10), Wynna(20), Ragnar(13), Glórienn(3) na mão */
  nova(13,['Oráculo Divino','Divinauta','Concessão Oracular','Guiado pelas Estrelas']);
  dados(10,20,13,3,1);renderFichas();clica('Rolar as cartas');
  o.mao1=f.cosm.mao.join();
  o.div=f.mag.filter(m=>String(m.pex).startsWith('cos:d|')).map(m=>m.n).sort().join();
  o.wyn=muda('wyn|0','Enxame de Pestes')||false;
  const op=[...document.querySelectorAll('#v-fichas [data-coss="wyn|0"] option')].map(x=>x.value).filter(Boolean);o.wynOp=op.length;
  muda('wyn|0',op[0]);o.wynMag=f.mag.some(m=>m.pex=='cos:w|0'&&m.n==op[0]);
  const conc=[...document.querySelectorAll('#v-fichas [data-coss="conc"] option')].map(x=>x.value).filter(Boolean);o.concOp=conc.length;
  if(conc.length){muda('conc',conc[0]);o.concPod=f.pod.some(p=>p.pex=='cos:conc')}
  /* Ragnar soma +dados de trevas na arma natural de Megalokk só até rolar o dano */
  const wx=()=>derive(f).atq.find(x=>x.id=='pexvib-cos');
  o.ragAntes=(wx().xd||[]).some(x=>x.n=='Ragnar');
  clica('trevas no dano');o.ragLiga=(wx().xd||[]).some(x=>x.n=='Ragnar');
  const D=derive(f);dano(f,D,'pexvib-cos',false);o.ragDepois=(wx().xd||[]).some(x=>x.n=='Ragnar');
  /* Glórienn: +Int no próximo ataque (1 PM) e some depois de atacar */
  const a0=derive(f).atq.find(x=>x.id=='pexvib-cos').bAtq;
  clica('+Int no ataque');o.gloLiga=derive(f).atq.find(x=>x.id=='pexvib-cos').bAtq-a0;
  atacar(f,derive(f),'pexvib-cos');o.gloDepois=derive(f).atq.find(x=>x.id=='pexvib-cos').bAtq-a0;
  /* a carta sai da mão → a Wynna some, a concessão some */
  muda('est|20','d');o.wynSai=!f.mag.some(m=>String(m.pex).startsWith('cos:w|'));
  /* 2) Oráculo Errante: 1 Allihanna, 5 Arsenal, 13 Hyninn (duas vezes = aprimorada), 16 Thwor */
  nova(13,['Oráculo Divino','Oráculo Errante','Guiado pelas Estrelas']);
  const b=derive(f);const base={def:b.def,enga:b.sk.enga.tot,ladi:b.sk.ladi.tot,inti:b.sk.inti.tot,luta:b.sk.luta.tot};
  dados(1,5,13,13,16);renderFichas();clica('Rolar as cartas');
  o.mao2=f.cosm.mao.join();
  const d2=derive(f);
  o.arsDef=d2.def-base.def;o.arsProf=f.prof.armas.includes('marcial')&&f.prof.arm.includes('pes');
  o.hynEnga=d2.sk.enga.tot-base.enga;o.hynLadi=d2.sk.ladi.tot-base.ladi;o.thwInti=d2.sk.inti.tot-base.inti;
  muda('alli|0','guardião');o.alli=(f.parc||[]).filter(p=>p.cosA).map(p=>p.cosA+':'+p.niv).join();
  /* a carta 5 sai → o Arsenal desmarca a proficiência */
  muda('est|5','d');o.arsSai=!f.prof.armas.includes('marcial')&&!f.prof.arm.includes('pes');
  /* 3) Aharadak (carta 3 do Errante): 3 PM somam Int (até o nível) em ataque, Defesa e Reflexos */
  nova(5,['Oráculo Divino','Oráculo Errante']);const c3=derive(f);const ba={def:c3.def,refl:c3.sk.refl.tot};
  dados(3,20,1);renderFichas();clica('Rolar as cartas');
  const pm0=num(f.pm.v);clica('Int em ataque, Defesa e Reflexos');const c4=derive(f);
  o.ahaDef=c4.def-ba.def;o.ahaRefl=c4.sk.refl.tot-ba.refl;o.ahaPM=pm0-num(f.pm.v);
  /* Três Marias não existe mais */
  o.marias=document.body.innerHTML.includes('Três Marias')||!!(f.cosm&&f.cosm.fix&&f.cosm.fix.marias);
  return o});
 const J=JSON.stringify(r);
 ok(!r.marias,'Três Marias foi removido '+J);
 ok(r.mao1=='10,20,13,3'&&r.div=='Teletransporte,Viagem Planar','Divinauta (13º) aprende Teletransporte e Viagem Planar '+J);
 ok(r.wynOp>0&&r.wynMag,'Wynna aprende magia de 1º círculo escolhida no cartão '+J);
 ok(r.wynSai,'a magia de Wynna sai junto com a carta '+J);
 ok(r.concOp>0&&r.concPod,'Concessão Oracular concede o poder do deus da carta na mão '+J);
 ok(!r.ragAntes&&r.ragLiga&&!r.ragDepois,'Ragnar soma dados de trevas só até o próximo dano '+J);
 ok(r.gloLiga===4&&r.gloDepois===0,'Glórienn soma Int no próximo ataque e desliga depois '+J);
 ok(r.arsDef===2&&r.arsProf&&r.arsSai,'Arsenal: +2 Defesa, proficiências marcadas e desmarcadas com a carta '+J);
 ok(r.hynEnga>=4&&r.hynLadi>=4&&r.thwInti>=2,'Hyninn aprimorada soma Int em Enganação e Ladinagem; Thwor soma em Intimidação '+J);
 ok(r.alli=='guardião:2','Allihanna cria o companheiro em Parceiros no nível pela progressão '+J);
 ok(r.ahaDef===4&&r.ahaRefl>=4&&r.ahaPM===3,'Aharadak: 3 PM somam Int em Defesa e Reflexos '+J);

 const r3=await page.evaluate(()=>{
  const f=FX.fichas[0],P=(n,s='Cosmólogo',t='ability')=>({id:uid(),s,n,t,on:true,d:'',c:0,e:''}),o={};
  const clica=t=>{renderFichas();const b=[...document.querySelectorAll('#v-fichas [data-cos]')].find(b=>b.textContent.includes(t));if(b)b.click();return !!b};
  const muda=(sel,v)=>{renderFichas();const e=document.querySelector(`#v-fichas [data-coss="${sel}"]`);if(!e)return false;e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}));return true};
  window.dR=n=>window.__d.shift()??1;const dados=(...v)=>{window.__d=[...v]};
  const nova=(niv,pods)=>{f.classes=[{n:'Cosmólogo',niv,pv:3,pm:4}];f.pod=pods.map(n=>P(n));f.cosm=null;f.ef=[];f.parc=[];f.mag=[];f.pm.v=60;f.attr.int.b=4};
  /* Oceano, Azgher, Tenebra: linhas calculadas */
  nova(13,['Oráculo Divino']);dados(12,2,17,1,5);renderFichas();clica('Rolar as cartas');renderFichas();
  const h=document.querySelector('#v-fichas').innerText;
  o.oceano=h.includes('Oceano: nado')&&h.includes('Azgher: aura')&&h.includes('Tenebra: visão no escuro');
  /* Thwor: CD de medo aparece na janela de magia só para magia de medo */
  nova(13,['Oráculo Divino','Oráculo Errante']);dados(16,1,2,3,4);renderFichas();clica('Rolar as cartas');
  const medo=MJX.lista(f,{n:'Amedrontar',t:'arc',ci:1,d:'O alvo fica apavorado: medo.',rs:'Vontade',dm:[],ap:[]});
  const outra=MJX.lista(f,{n:'Bola de Fogo',t:'arc',ci:3,d:'Explosão de fogo.',rs:'Reflexos',dm:['6d6 fogo'],ap:[]});
  o.thwor=medo.some(m=>m.n=='Thwor: CD de medo'&&m.cd===2)&&!outra.some(m=>m.n=='Thwor: CD de medo');
  /* Tilliann: escolhe o item e abre o diálogo de melhorias (sem pré-requisitos) */
  nova(13,['Oráculo Divino','Oráculo Primordial']);f.inv=[{id:'it1',n:'Espada Longa',tipo:'arma',c:'Armas',q:1}];dados(13,1,2,3,4);renderFichas();clica('Rolar as cartas');
  o.tilSel=muda('til','it1');o.tilBtn=clica('✨ melhoria');o.tilUI=!!(UI.mel&&UI.mel.ign===true&&UI.mel.id=='it1');
  try{closeModal();UI.mel=null}catch(e){}
  /* VTT: o vtSync foi embrulhado para acender Azgher e dar visão no escuro a Tenebra */
  o.vtt=typeof vtSync=='function'&&String(vtSync).includes('luzC');
  return o});
 const J3=JSON.stringify(r3);
 ok(r3.oceano,'Oceano, Azgher e Tenebra mostram nado, aura e visão no escuro '+J3);
 ok(r3.thwor,'Thwor soma CD de medo só em magia de medo '+J3);
 ok(r3.tilSel&&r3.tilBtn&&r3.tilUI,'Tilliann abre as melhorias do item sem pré-requisitos '+J3);
 ok(r3.vtt,'VTT: token ilumina (Azgher) e enxerga no escuro (Tenebra) '+J3);
};
