/* Variantes do Mitos de Arton, lotes 3 e 4: Metaleiro, Presa de Sangue, General, Maquinista, Piloto, Ocultista, Punho Divino e Ninja.
   Uso: SMOKE_EXTRA=tests/mitos-variantes-2.mjs node tests/smoke.mjs */
export default async (page,ok)=>{
 await page.evaluate(()=>{window.confirm=()=>true;window.prompt=()=>'1'});
 const r=await page.evaluate(()=>{
  const f=FX.fichas[0],o={};
  const P=(s,n)=>({id:uid(),s,n,t:'ability',on:true,d:'',c:0,e:''});
  const idx=(s,n,rot)=>MITOSR.ACOES.findIndex(a=>a[0]==s&&a[1]==n&&(a[2].rot||'')==(rot||''));
  const clica=(s,n,rot)=>{UI.tab='main';renderFichas();const b=document.querySelector(`#v-fichas [data-mr="${idx(s,n,rot)}"]`);if(b)b.click();return !!b};
  const txt=(s,n,rot)=>MITOSR.ACOES[idx(s,n,rot)][2].txt(f,derive(f));
  const seq=(...d)=>{window.__d=[...d];window.dR=()=>window.__d.length?window.__d.shift():1};seq();
  const reset=(cls,niv,pods,at={})=>{f.classes=[{n:cls,niv,pv:3,pm:4}];f.pod=pods.map(([s,n])=>P(s,n));f.ef=[];f.mqC={};f.inv=[];f.pm.v=60;f.pm.t=0;f.pv.v=60;f.pv.t=0;
   for(const k of ['for','des','con','int','sab','car'])f.attr[k].b=0;for(const [k,v] of Object.entries(at))f.attr[k].b=v};
  const ef=()=>f.ef.map(e=>e.alvo+':'+e.v).join();
  const lig=(p,on)=>{p.on=on};
  /* Metaleiro: Car nos PM (como o Bardo) */
  reset('Bardo',5,[['Bardo','Inspiração']],{car:3});o.bardo=derive(f).pmMax;
  reset('Metaleiro',5,[['Metaleiro','Magias']],{car:3});o.meta=derive(f).pmMax;
  o.sinf=[4,5,8,9].map(n=>{reset('Metaleiro',n,[['Metaleiro','Sinfonia da Destruição']]);return BRD.A['Sinfonia da Destruição'].mais(f)}).join();
  /* Presa de Sangue: totem, Conexão Espiritual, Tatuagens */
  reset('Presa de Sangue',9,[['Presa de Sangue','Totemista Tribal'],['Presa de Sangue','Conexão Espiritual'],['Presa de Sangue','Tatuagens de Sangue']],{sab:3});
  o.presaPm=derive(f).pmMax-36;o.presaCon=BRD?0:0;o.conexao=BRB.conexao(f);
  /* General */
  reset('General',9,[['General','Tutor de Tropas'],['General','Tropas Numerosas'],['General','Tutoria Intensiva'],['General','Estratégias de Comando'],['General','Mestre da Guerra']],{});
  o.tropas=clica('General','Tutor de Tropas','comandar o pelotão (3 PM)');o.tropasPm=60-f.pm.v;
  f.pm.v=60;o.estr=clica('General','Estratégias de Comando','preparar (3 PM)');o.estrPm=60-f.pm.v;
  seq(20);o.mg=txt('General','Mestre da Guerra','Discurso: teste de Guerra');
  o.tutoria=txt('General','Tutoria Intensiva','lembrete');
  /* Maquinista */
  reset('Maquinista',12,[['Maquinista','Maquinários'],['Maquinista','Ás da Robótica'],['Maquinista','Aceleração Mecânica']],{int:3});
  o.maq=txt('Maquinista','Maquinários','lembrete');o.acel=clica('Maquinista','Aceleração Mecânica','dois maquinários (3 PM)');o.acelPm=60-f.pm.v;
  o.asRob=txt('Maquinista','Ás da Robótica','lembrete');
  reset('Maquinista',8,[['Maquinista','Aceleração Mecânica']]);o.acelBloq=clica('Maquinista','Aceleração Mecânica','dois maquinários (3 PM)');o.acelBloqPm=60-f.pm.v;
  /* Piloto */
  reset('Piloto',15,[['Piloto','Robô Superior'],['Piloto','Golem Magibélico']]);
  o.rob=txt('Piloto','Robô Superior','lembrete').slice(0,24);o.golem=txt('Piloto','Golem Magibélico','lembrete').includes('2 encanto');
  /* Ocultista */
  reset('Ocultista',10,[['Ocultista','Magias'],['Ocultista','Talismã Sagrado'],['Ocultista','Livro das Sombras'],['Ocultista','Devoção (Ocultista): Lena']],{sab:3});
  o.ocPm=derive(f).pmMax-40;seq(3);o.tal=txt('Ocultista','Talismã Sagrado','rolar o dado (1/rodada)');
  seq(2);o.livro=txt('Ocultista','Livro das Sombras','dado na magia do livro');
  f.pod.push(P('Ocultista','Acordo Final'));seq(2,4);o.acordo=txt('Ocultista','Talismã Sagrado','rolar o dado (1/rodada)').includes('fica o melhor');
  o.devoto=txt('Ocultista','Devoto Fiel','lembrete').slice(0,18);
  /* Punho Divino */
  reset('Punho Divino',14,[['Punho Divino','Magias'],['Punho Divino','Corpo Refinado'],['Punho Divino','Cultivação'],['Punho Divino','Reino dos Picos Dourados'],['Punho Divino','Destruição de Shiva'],['Punho Divino','Hanuman']],{sab:3});
  const pv1=derive(f).pvMax;f.pod[1].on=false;const pv0=derive(f).pvMax,d0=derive(f).def;f.pod[1].on=true;
  o.pdPv=pv1-pv0;o.pdDef=derive(f).def-d0;
  f.inv=[{id:uid(),n:'Couraça',tipo:'armadura',eq:true,def:3,pen:0}];o.pdDefArm=derive(f).def-(()=>{f.pod[1].on=false;const x=derive(f).def;f.pod[1].on=true;return x})();f.inv=[];
  o.med=clica('Punho Divino','Cultivação','meditar (zera e recarrega o chi)');o.chi=f.mqC.chi;
  o.picos=clica('Punho Divino','Reino dos Picos Dourados','cone de 6m (2 chi)');o.chi2=f.mqC.chi;
  reset('Punho Divino',18,[['Punho Divino','Destruição de Shiva'],['Punho Divino','Hanuman']]);f.mqC.chi=6;
  o.shiva=clica('Punho Divino','Destruição de Shiva','aspecto de destruição (15 PM + 6 chi)');o.shivaPm=60-f.pm.v;o.shivaEf=ef();o.shivaChi=f.mqC.chi;
  seq(7);o.han=clica('Punho Divino','Hanuman','início do combate: +1d10 chi');o.hanChi=f.mqC.chi;
  /* Ninja */
  reset('Ninja',7,[['Ninja','Shunin: Ninjutsu'],['Ninja','Bukijutsu'],['Ninja','Ataque Furtivo']],{int:3});
  const nj=derive(f).pmMax;f.pod[0].on=false;o.ninPm=nj-derive(f).pmMax;f.pod[0].on=true;
  o.buki=clica('Ninja','Bukijutsu','arma leve ou ágil empunhada');o.bukiEf=ef();o.furt=txt('Ninja','Ataque Furtivo','lembrete').slice(0,10);
  reset('Ninja',14,[['Ninja','Substituição']],{});
  seq(10);o.sub1=clica('Ninja','Substituição','trocar de lugar ao sofrer dano (3 PM)');o.sub1Pm=60-f.pm.v;o.subN1=f.mqC.subst;
  seq(10);o.sub2=txt('Ninja','Substituição','trocar de lugar ao sofrer dano (3 PM)');
  clica('Ninja','Substituição','nova cena');o.subReset=f.mqC.subst;
  reset('Ninja',7,[['Ninja','Shunin: Taijutsu']]);o.tai=txt('Ninja','Shunin: Taijutsu','ataque desarmado extra (2 PM)').includes('1d8');
  return o});
 console.log(JSON.stringify(r));
 ok(r.bardo==23&&r.meta==23,'Metaleiro: Magias soma Carisma nos PM como o Bardo ('+r.meta+' contra '+r.bardo+')');
 ok(r.sinf=='0,2,2,4','Metaleiro: PM extra da Sinfonia só a partir do 5º e do 9º nível ('+r.sinf+')');
 ok(r.presaPm==7&&r.conexao==2,'Presa de Sangue: Totemista (Sab 3) e Conexão Espiritual (+4 PM no 9º) = 7 PM; +2 nas rolagens ('+r.presaPm+', '+r.conexao+')');
 ok(r.tropas&&r.tropasPm==3&&r.estr&&r.estrPm==3,'General: Tropas Numerosas e Estratégias de Comando cobram 3 PM');
 ok(r.mg.startsWith('Guerra')&&r.mg.includes('−2'),'General: Mestre da Guerra reduz o custo do Discurso ('+r.mg+')');
 ok(r.tutoria.includes('+36 PV'),'General: Tutoria Intensiva dá +4 PV por nível ('+r.tutoria.slice(0,40)+')');
 ok(r.maq.includes('3º círculo')&&r.maq.includes('T$ 50'),'Maquinista: círculo 3 no 12º nível e fabricação pela metade com Ás da Robótica');
 ok(r.acel&&r.acelPm==3&&r.acelBloqPm==0,'Maquinista: Aceleração Mecânica cobra 3 PM e exige o 10º nível');
 ok(r.asRob.includes('+48 PV')&&r.asRob.includes('RD 10'),'Maquinista: Ás da Robótica no 12º nível (+48 PV, RD 10)');
 ok(r.rob.startsWith('o corin tem 4 melhoria')&&r.golem,'Piloto: melhorias do chassi e encantos do Golem Magibélico');
 ok(r.ocPm==3,'Ocultista: Magias soma Sabedoria nos PM ('+r.ocPm+')');
 ok(r.tal.includes('+1d8')&&r.tal.includes('= +3'),'Ocultista: Talismã Sagrado d8 no 10º nível ('+r.tal+')');
 ok(r.livro.includes('d8'),'Ocultista: dado de auxílio no Livro das Sombras ('+r.livro+')');
 ok(r.acordo,'Ocultista: Acordo Final rola dois dados e fica com o melhor');
 ok(r.devoto.startsWith('devoto de Lena'),'Ocultista: Devoto Fiel lê a devoção escolhida ('+r.devoto+')');
 ok(r.pdPv==17&&r.pdDef==3&&r.pdDefArm==0,'Punho Divino: Corpo Refinado = Sab + nível em PV e Sab na Defesa sem armadura ('+r.pdPv+', '+r.pdDef+', '+r.pdDefArm+')');
 ok(r.med&&r.chi==3&&r.picos&&r.chi2==1,'Punho Divino: meditar dá Sab em chi e os Picos Dourados gastam 2 ('+r.chi+' → '+r.chi2+')');
 ok(r.shiva&&r.shivaPm==15&&r.shivaEf=='crit:2,critm:1'&&r.shivaChi==0,'Punho Divino: Shiva cobra 15 PM e 6 chi, +2 ameaça e +1 multiplicador');
 ok(r.han&&r.hanChi==7,'Punho Divino: Hanuman soma 1d10 cargas de chi');
 ok(r.ninPm==3,'Ninja: Ninjutsu soma Int nos PM');
 ok(r.buki&&r.bukiEf=='passo:1'&&r.furt=='4d4 (1 dad','Ninja: Bukijutsu +1 passo e Ataque Furtivo 4d4 (Ninjutsu) no 7º nível ('+r.bukiEf+', '+r.furt+')');
 ok(r.sub1&&r.sub1Pm==3&&r.subN1==1&&r.subReset==0,'Ninja: Substituição cobra 3 PM e conta os usos da cena');
 ok(r.tai,'Ninja: Taijutsu mostra o desarmado 1d8 no 7º nível');
};
