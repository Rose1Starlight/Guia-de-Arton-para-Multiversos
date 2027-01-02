export default async (page,ok)=>{
 const r=await page.evaluate(()=>{
  const f=FX.fichas[0],P=(s,n)=>({id:uid(),s,n,t:'classe',on:true,d:'',c:0,e:''}),o={};
  f.classes=[{n:'Penitente',niv:14,pv:5,pm:5}];f.pod=[P('Penitente','Ordem Bélica (Arsenal)')];f.pm.v=30;f.mqC={aco:1,fer:3};
  pdAbrir(f,f.pod[0]);PD.sel['mq:1'].on=true;pdOk();o.aco=f.mqC.aco;o.fer=f.mqC.fer;
  f.classes=[{n:'Hemófago',niv:9,pv:4,pm:5}];f.pod=['Hemofagia','Aperto Fágico','Orbe de Sangue'].map(n=>P('Hemófago',n));f.mrCont={orbe:3};f.pm.v=20;
  pdAbrir(f,f.pod[0]);PD.sel['hx:ap'].on=true;PD.sel['orb:2'].on=true;pdOk();o.pm=f.pm.v;o.orbe=f.mrCont.orbe;
  renderFichas();return o});
 ok(r.aco===0&&r.fer===1,'Ordem Bélica gasta as cargas '+JSON.stringify(r));
 ok(r.pm===20&&r.orbe===1,'Aperto Fágico e Orbe de Sangue '+JSON.stringify(r));
};
