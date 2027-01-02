export default async (page,ok)=>{
 const r=await page.evaluate(()=>{
  const f=FX.fichas[0],P=(s,n)=>({id:uid(),s,n,t:'classe',on:true,d:'',c:0,e:''}),o={};
  const clica=t=>{renderFichas();const b=[...document.querySelectorAll('#v-fichas [data-mr]')].find(b=>b.textContent.includes(t));if(b)b.click();return !!b};
  window.prompt=()=>'2';
  f.attr.con.b=3;f.pv.t=0;
  f.classes=[{n:'Penitente',niv:9,pv:5,pm:5}];f.pod=['Grande Petulância','Grilhões da Alma','Humilhação: Abnegação'].map(n=>P('Penitente',n));f.pm.v=20;f.mqC={fer:2,aco:0};
  o.b1=clica('+1 alvo (1 ferro)');o.fer=f.mqC.fer;
  o.b2=clica('+1 alvo (2 PM)');o.pm=f.pm.v;
  o.b3=clica('abrir mão');o.pvt=f.pv.t;
  f.mqC.fer=0;clica('+1 alvo (1 ferro)');o.ferSem=f.mqC.fer;
  f.classes=[{n:'Xamanista',niv:10,pv:4,pm:5}];f.pod=[P('Xamanista','Ameaça Veloz')];f.ef=[];
  o.b4=clica('margem +1');o.efs=f.ef.map(e=>e.alvo+e.v).join();
  f.classes=[{n:'Inquisidor',niv:9,pv:4,pm:4}];f.pod=[P('Inquisidor','Deslizar na Pista'),P('Inquisidor','Sem Misericórdia')];
  o.b5=clica('deslizar');o.b6=clica('Sem Misericórdia');
  return o});
 ok(r.b1&&r.fer===1&&r.ferSem===0,'Grande Petulância gasta 1 ferro e para sem carga '+JSON.stringify(r));
 ok(r.b2&&r.pm===18,'Grilhões da Alma cobra 2 PM '+JSON.stringify(r));
 ok(r.b3&&r.pvt===10,'Abnegação dá 5 PV temporários por aliado '+JSON.stringify(r));
 ok(r.b4&&r.efs==='crit1','Ameaça Veloz liga +1 na margem de ameaça '+JSON.stringify(r));
 ok(r.b5&&r.b6,'Deslizar na Pista e Sem Misericórdia respondem '+JSON.stringify(r));
};
