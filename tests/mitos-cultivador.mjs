export default async (page,ok)=>{
 const r=await page.evaluate(()=>{
  const f=FX.fichas[0],o={},P=(n,t)=>({id:uid(),s:'Cultivador',n,t:t||'classe',on:true,d:'',c:0,e:''});
  const clica=t=>{renderFichas();const b=[...document.querySelectorAll('#v-fichas [data-mr]')].find(b=>b.textContent.includes(t));if(b)b.click();return !!b};
  f.classes=[{n:'Cultivador',niv:8,pv:4,pm:4}];f.ef=[];f.mqC={};f.attr.sab.b=4;f.inv=f.inv||[];
  f.pod=[P('Magias','ability'),P('Cultivação','ability'),P('Clã da Espada','escolha'),P('Conversão Espiritual','ability'),P('Postura do Tigre'),P('Meditação Curativa'),P('Alinhar os Chacras')];
  const pm0=derive(f).pmMax;f.pod.shift();const pm1=derive(f).pmMax;o.pmSab=pm0-pm1===4;f.pod.unshift(P('Magias','ability'));
  f.inv.push({id:'kat1',n:'Katana',tipo:'arma',dano:'1d10',eq:true,q:1});renderFichas();
  o.auto=(f.ef||[]).filter(e=>e.pex=='cu:auto').map(e=>e.alvo+e.v).join();
  o.med=clica('meditar')&&(f.mqC.chi||0);
  f.pm.v=30;o.tec=clica('Técnica: +dados')&&(f.ef||[]).some(e=>e.pex=='cu:tec');o.xd=XD.txt(XD.lista(f,{id:'kat1'},'luta'));o.chi1=f.mqC.chi;
  o.pos=clica('Postura do Tigre')&&(f.ef||[]).some(e=>e.pex=='cu:tigre')&&f.mqC.chi===o.chi1-2;
  f.pv.v=1;window.prompt=()=>'2';o.cur=clica('chi → PV')&&f.pv.v>5;
  f.pod=[P('Clã da Proteção','escolha')];f.inv=[];const d=derive(f);o.prot=d.def;f.attr.sab.b=0;o.prot0=derive(f).def;
  f.classes=[{n:'Cultivador',niv:14,pv:4,pm:4}];f.attr.sab.b=4;f.mqC={};f.ef=[];f.mag=[];
  f.pod=[P('Magias','ability'),P('Clã do Demônio','escolha'),P('Escola de magia (Cultivador): Evocação','escolha'),P('Escola de magia (Cultivador): Abjuração','escolha'),P('Roda dos Oito Caminhos'),P('Cultivação','ability')];
  f.inv=[{id:'kat2',n:'Katana',tipo:'arma',dano:'1d10',eq:true,q:1}];
  renderFichas();o.tormMed=clica('meditar')&&f.mqC.chi;
  const ops=(CATALOGO.mag||[]).filter(m=>['evo','abj'].includes(m.es)&&m.t=='div'&&m.ci<=4);o.nOps=ops.length>0;
  document.querySelector('#v-fichas [data-cumag="Cultivador m0"]')&&(o.slot=true);
  f.mqC.chi=6;f.pm.v=40;o.roda=clica('invocar')&&f.mqC.roda===8&&f.mqC.chi===0;f.mqC.chi=3;o.uroda=clica('usar roda')&&f.mqC.roda===7;
  /* terceira leva: proficiências, Alquimia Ancestral, Daisho Celestial */
  f.classes=[{n:'Cultivador',niv:8,pv:4,pm:4}];f.ef=[];f.mqC={};f.prof={armas:['simples'],arm:[]};
  f.per=f.per||{};f.per.cAlq={custom:true,n:'Ofício (alquimista)',at0:'int',at:'int',tr:true,o:0};
  f.pod=[P('Clã da Espada','escolha'),P('Clã Menor'),P('Alquimia Ancestral'),P('Proteção Celestial'),P('Daisho Celestial')];f.cuMenor='lam';
  f.inv=[{id:'k3',n:'Katana',tipo:'arma',dano:'1d10',eq:true,q:1},{id:'w3',n:'Wakizashi',tipo:'arma',dano:'1d8',eq:true,q:1}];
  renderFichas();o.prof=f.prof.armas.includes('exotica')&&f.prof.arm.includes('pes');o.alq=f.per.cAlq.at==='sab';
  o.dai=['k3','w3'].every(id=>(f.ef||[]).some(e=>e.pex=='cu:auto'&&e.alvo=='atk'&&e.esc=='i:'+id)&&(f.ef||[]).filter(e=>e.pex=='cu:auto'&&e.alvo=='passo'&&e.esc=='i:'+id).length===2);
  f.pod=f.pod.filter(p=>p.n!='Alquimia Ancestral');renderFichas();o.alq2=f.per.cAlq.at==='int';
  return o});
 ok(r.pmSab&&r.auto==='passo1,atk2,dano2'&&r.med===4&&r.tec&&r.xd==='+2d6 eletricidade'&&r.pos&&r.cur&&r.prot>r.prot0,'Cultivador '+JSON.stringify(r));
 ok(r.prof&&r.alq&&r.dai&&r.alq2,'Cultivador 3: proficiências, Alquimia Ancestral e Daisho '+JSON.stringify(r));
 ok(r.tormMed===7&&r.nOps&&r.slot&&r.roda&&r.uroda,'Cultivador 2: Tormenta do clã, magias e Roda '+JSON.stringify(r));
};
