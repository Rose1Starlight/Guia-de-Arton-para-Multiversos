export default async (page,ok)=>{
 const r=await page.evaluate(()=>{
  const f=FX.fichas[0],o={},P=(s,n)=>({id:uid(),s,n,t:'classe',on:true,d:'',c:0,e:''});
  const clica=t=>{renderFichas();const b=[...document.querySelectorAll('#v-fichas [data-mr]')].find(b=>b.textContent.includes(t));if(b)b.click();return !!b};
  f.classes=[{n:'Vaqueiro',niv:9,pv:4,pm:4}];f.pod=['Chapéu de Vaqueiro','Bicho Arretado','Boiadeiro'].map(n=>P('Vaqueiro',n));f.ef=[];
  const a=derive(f).sk.cava.tot;o.chapeu=clica('de chapéu')&&f.ef.filter(e=>e.n=='Chapéu de Vaqueiro').map(e=>e.v).join();
  o.arma=PEXT.naturais(f).some(x=>x.id=='pexvib-vaq');
  f.classes=[{n:'Xamanista',niv:6,pv:4,pm:5}];f.pod=[P('Xamanista','Pilares da Criação')];f.ef=[];f.pm.v=30;
  clica('Terra');clica('Corpo');clica('Raízes');o.efs=f.ef.map(e=>e.alvo+e.v).join();o.pm=f.pm.v;return o});
 ok(r.chapeu==='2,2'&&r.arma,'Vaqueiro '+JSON.stringify(r));
 ok(r.efs==='rd2,def2,dano2'&&r.pm===24,'Xamanista: pilares e limite '+JSON.stringify(r));
};
