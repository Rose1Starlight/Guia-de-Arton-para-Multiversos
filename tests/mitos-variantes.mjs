/* Variantes do Mitos de Arton (lotes 1 e 2): passivos, botões, contadores e dano 💥.
   Uso: SMOKE_EXTRA=tests/mitos-variantes.mjs node tests/smoke.mjs */
export default async (page,ok)=>{
 await page.evaluate(()=>{window.confirm=()=>true;window.prompt=()=>'2'});
 const r=await page.evaluate(()=>{
  const f=FX.fichas[0],o={};
  const P=(s,n)=>({id:uid(),s,n,t:'ability',on:true,d:'',c:0,e:''});
  const idx=(s,n,rot)=>MITOSR.ACOES.findIndex(a=>a[0]==s&&a[1]==n&&(a[2].rot||'')==(rot||''));
  const clica=(s,n,rot)=>{renderFichas();const b=document.querySelector(`#v-fichas [data-mr="${idx(s,n,rot)}"]`);if(b)b.click();return !!b};
  const txt=(s,n,rot,...d)=>{window.__d=[...d];const a=MITOSR.ACOES[idx(s,n,rot)][2];return a.txt(f,derive(f))};
  window.dR=n=>window.__d.length?window.__d.shift():1;
  const reset=(cls,niv,pods,at={})=>{f.classes=[{n:cls,niv,pv:3,pm:4}];f.pod=pods.map(([s,n])=>P(s,n));f.ef=[];f.mqC={};f.inv=[];f.pm.v=40;f.pm.t=0;f.pv.v=40;f.pv.t=0;
   for(const k of ['for','des','con','int','sab','car'])f.attr[k].b=0;Object.assign(f.attr,{});for(const [k,v] of Object.entries(at))f.attr[k].b=v};
  /* Defensor */
  reset('Defensor',7,[['Defensor','Forte']],{con:3});
  f.inv=[{id:uid(),n:'Couraça',tipo:'armadura',eq:true,pesada:true,def:5,pen:0},{id:uid(),n:'Escudo',tipo:'escudo',eq:true,def:2,pen:0}];
  const d0=derive(f).def;f.pod[0].on=false;o.forte=d0-derive(f).def;f.pod[0].on=true;
  f.inv=f.inv.slice(0,1);const d1=derive(f).def;f.pod[0].on=false;o.forteSemEscudo=d1-derive(f).def;f.pod[0].on=true;
  /* Ferreiro */
  reset('Ferreiro',5,[['Ferreiro','Martelo e Bigorna'],['Ferreiro','Temperar'],['Ferreiro','Barriga de Chumbo']],{for:3});
  o.mb=clica('Ferreiro','Martelo e Bigorna','arma sua: For (2 PM)');o.mbPm=40-f.pm.v;o.mbEf=f.ef.map(e=>e.alvo+':'+e.v).join();
  f.ef=[];o.temp=clica('Ferreiro','Temperar','arma sua');o.tempEf=f.ef.map(e=>e.alvo+':'+e.v).join();
  /* Glorioso */
  reset('Glorioso',5,[['Glorioso','Abençoado'],['Glorioso','Zelo da Fertilizadora'],['Glorioso','Foice da Ceifadora'],['Glorioso','Virtude Paladinesca: Compaixão']],{car:3,sab:2});
  const pm1=derive(f).pmMax;f.pod[0].on=false;o.glPm=pm1-derive(f).pmMax;f.pod[0].on=true;
  o.zelo=txt('Glorioso','Zelo da Fertilizadora','curar aliados (3 PM)',18,3,4); /* 12+cura+car(3) ≥ 20, + 2d6 */
  const dn=pdConf(f.pod[2]);o.foice=dn.d+'|'+dn.pm;
  /* Vigilante */
  reset('Vigilante',9,[['Vigilante','Marca do Julgamento']],{car:2});
  o.marca=clica('Vigilante','Marca do Julgamento','marcar (2 PM)');o.marcaPm=40-f.pm.v;o.marcaTxt=txt('Vigilante','Marca do Julgamento','marcar (2 PM)').includes('+3d8');
  /* Vingador */
  reset('Vingador',6,[['Vingador','Golpe Profano'],['Vingador','Membrana Profana'],['Vingador','Bênção Profana'],['Vingador','Aura Profana']],{car:3});
  const dv=pdConf(f.pod[0]);o.golpe=dv.d+'|'+dv.pm+'|'+dv.tp+'|'+dv.op.length;
  o.aura=clica('Vingador','Aura Profana','aura (2 PM)');o.auraEf=f.ef.map(e=>e.alvo+':'+e.v).join();
  /* Zelote */
  reset('Zelote',6,[['Zelote','Fé Guardiã'],['Zelote','Fanatismo'],['Zelote','Magias']],{sab:3});
  f.inv=[{id:uid(),n:'Couraça',tipo:'armadura',eq:true,pesada:true,def:5,pen:0}];
  const z0=derive(f).def;f.pod[0].on=false;o.fe=z0-derive(f).def;f.pod[0].on=true;
  f.pod.push(P('Zelote','Campeão Divino'));const z1=derive(f).def;f.pod[0].on=false;o.feCamp=z1-derive(f).def;f.pod[0].on=true;
  o.fan=clica('Zelote','Fanatismo','arma favorita');o.fanEf=f.ef.map(e=>e.alvo+':'+e.v).join();
  /* Dragoeiro */
  reset('Dragoeiro',9,[['Dragoeiro','Investida Dracônica'],['Dragoeiro','Sopro']],{});
  o.inv=txt('Dragoeiro','Investida Dracônica','investir (2 PM)',14);
  const ds=pdConf(f.pod[1]);o.sopro=ds.d+'|'+ds.op.length;
  /* Pirata */
  reset('Pirata',5,[['Pirata','"Barril!"'],['Pirata','Laranja de Sangue'],['Pirata','Amigo dos Mares']],{car:3});
  o.b1=clica('Pirata','"Barril!"','posicionar barril (2 PM)');o.barris=f.mqC.barris;o.bExp=txt('Pirata','"Barril!"','explodir barril',6,5,4).slice(0,24);
  o.lar=clica('Pirata','Laranja de Sangue','comer laranja (3 PM)');
  const pd=pdConf(f.pod[0]);o.barrilDn=pd.d+'|'+pd.tp;
  /* Tutor */
  reset('Tutor',5,[['Tutor','Instruções de Guerra']],{});
  o.tu=txt('Tutor','Instruções de Guerra','dar ordens (2 PM)',20).slice(0,18);
  /* Eminente */
  reset('Eminente',6,[['Eminente','A Lei do Fim'],['Eminente','Coronhada'],['Eminente','Inquisição'],['Eminente','Discernimento']],{sab:3});
  o.nat=PEXT.naturais(f).some(x=>x.n=='Coronhada');
  o.inq=clica('Eminente','Inquisição','marcar (2 PM)');o.inqEf=f.ef.map(e=>e.alvo+':'+e.v).join();
  o.resc0=JSON.stringify(derive(f).resc||{});f.pod.push(P('Eminente','Eu Sou a Verdade'));o.resc=JSON.stringify(derive(f).resc||{});
  /* Tecelão */
  reset('Tecelão',8,[['Tecelão','Manto do Caçador'],['Tecelão','Manto do Errante'],['Tecelão','Agulha Vinculada'],['Tecelão','Flechas de Seda'],['Tecelão','Restauração de Seda']],{sab:3});
  const t0=derive(f).def;f.pod[0].on=false;f.pod[1].on=false;o.manto=t0-derive(f).def;f.pod[0].on=f.pod[1].on=true;
  o.f1=clica('Tecelão','Agulha Vinculada','acertou: +1 carga');o.fiar=f.mqC.fiar;
  window.prompt=()=>'1';o.f2=clica('Tecelão','Flechas de Seda','gastar cargas');o.fiar2=f.mqC.fiar;
  o.fl=pdConf(f.pod[3]).d;const rs=pdConf(f.pod[4]);o.rest=rs.d+'|'+rs.cura;
  /* Polimorfo */
  reset('Polimorfo',8,[['Polimorfo','Predador Primal']],{});o.pp=clica('Polimorfo','Predador Primal','em forma selvagem');o.ppEf=f.ef.map(e=>e.alvo+':'+e.v).join();
  return o});
 console.log(JSON.stringify(r));
 ok(r.forte==3&&r.forteSemEscudo==0,'Defensor: Forte soma Con (limitada pelo nível) só com armadura pesada e escudo');
 ok(r.mb&&r.mbPm==2&&r.mbEf=='atk:3,dano:3','Ferreiro: Martelo e Bigorna cobra 2 PM e soma For no ataque e no dano');
 ok(r.temp&&r.tempEf=='passo:1','Ferreiro: Temperar liga +1 passo');
 ok(r.glPm==3,'Glorioso: Abençoado soma Car nos PM');
 ok(r.zelo.includes('PV'),'Glorioso: Zelo da Fertilizadora calcula a cura ('+r.zelo+')');
 ok(r.foice=='2d8+@sab|3','Glorioso: Foice com 1 virtude = 2d8+Sab, 3 PM ('+r.foice+')');
 ok(r.marca&&r.marcaPm==2&&r.marcaTxt,'Vigilante: Marca cobra 2 PM e mostra +3d8 no 9º nível');
 ok(r.golpe=='1d8|3|trevas|2','Vingador: Golpe Profano 1d8 trevas, 3 PM, 2 opções ('+r.golpe+')');
 ok(r.aura&&r.auraEf=='dano:3','Vingador: Aura Profana soma Car no dano');
 ok(r.fe==2&&r.feCamp==4,'Zelote: Fé Guardiã +2 no 6º nível (+1 no 2º e +1 no 6º), dobra com Campeão Divino');
 ok(r.fan&&r.fanEf=='atk:2,dano:2','Zelote: Fanatismo +2 no 6º nível');
 ok(r.inv.includes('+2d8'),'Dragoeiro: Investida com Atletismo 23 (com +5) rende +2d8 ('+r.inv+')');
 ok(r.sopro=='3d8|3','Dragoeiro: Sopro 3d8 no 9º nível com 3 tipos extras ('+r.sopro+')');
 ok(r.b1&&r.barris==1&&r.bExp.startsWith('explode: 15'),'Pirata: barril conta e explode 3d6 ('+r.bExp+')');
 ok(r.barrilDn=='3d6|impacto','Pirata: 💥 do Barril = 3d6 impacto');
 ok(r.tu.startsWith('Guerra'),'Tutor: Instruções de Guerra rola Guerra');
 ok(r.resc0.includes('-5')&&!r.resc.includes('-5'),'Eminente: A Lei do Fim −5 contra magia e frio, removido por Eu Sou a Verdade ('+r.resc0+' → '+r.resc+')');
 ok(r.nat&&r.inq&&r.inqEf=='atk:3,dano:3','Eminente: Coronhada natural e Inquisição +3 no 6º nível');
 ok(r.manto==7,'Tecelão: manto +4 no 8º nível mais Sab (3) do Errante sem armadura ('+r.manto+')');
 ok(r.fiar==1&&r.fiar2==0,'Tecelão: cargas de fiar sobem e são gastas');
 ok(r.fl=='2d10+@sab'&&r.rest=='2d6+2|true','Tecelão: 💥 de Flechas e cura de Restauração');
 ok(r.pp&&r.ppEf=='passo:1','Polimorfo: Predador Primal liga +1 passo');
};
