export default async (page)=>{
 const r=await page.evaluate(()=>{
  const f=FX.fichas[0];const out={};
  const P=(n)=>({id:uid(),n,t:'ability',on:true,d:'',c:0,e:''});
  f.classes=[{n:'Guerreiro',niv:12,pv:5,pm:3}];f.atr=f.atr||{};
  f.pod=['Defesa Estratégica','Durão','Recuperar Fôlego','Resiliência Marcial','Estrategista Inspirador'].map(P);
  f.pm.v=0;f.pm.t=0;
  const d0=derive(f).def;out.def=d0;
  GUE.usar(f,'Durão');out.durao=f.pm.v;
  const fold=GUE.ACOES.find(a=>a[0]=='Recuperar Fôlego');fold[2](f);out.folego=f.pm.v>0;
  GUE.ACOES.find(a=>a[0]=='Resiliência Marcial')[2](f);GUE.ACOES.find(a=>a[0]=='Resiliência Marcial')[2](f);
  out.rd=(f.ef||[]).filter(e=>e.n=='Resiliência Marcial').map(e=>e.v).join();
  out.htmlG=/data-clx="gue\|/.test(GUE.html(f));
  /* arcanista */
  f.classes=[{n:'Arcanista',niv:5,pv:3,pm:6}];f.pod=['Familiar Sapo','Familiar Corvo','Arcano de Batalha','Alquimia Arcana'].map(P);
  const pv0=derive(f).pvMax;f.pod=f.pod.filter(p=>p.n!='Familiar Sapo');const pv1=derive(f).pvMax;out.sapo=pv0-pv1==ARC.chaveV(f);
  f.pm.v=5;ARC.ACOES.find(a=>a[1].includes('Misticismo'))[2](f);out.corvoPM=f.pm.v;
  out.htmlA=/Familiar Corvo/.test(ARC.html(f));
  /* inventor + alquímicos */
  f.classes=[{n:'Inventor',niv:5,pv:3,pm:3}];f.pod=['Alquimista Exímio','Granadeiro','Saraivada Alquímica','Explicação Científica'].map(P);
  f.inv=[{id:'a1',n:'Ácido',c:'Alquímicos — preparados',q:2},{id:'a2',n:'Essência de mana',c:'Alquímicos — preparados',q:1},{id:'a3',n:'Óleo de besouro',q:1}];
  f.pm.v=0;CONS.usar(f,'a2');out.mana=f.pm.v>=1&&f.pm.v<=4;out.essGasta=!f.inv.some(i=>i.id=='a2');
  out.alqTem=ALQ.tem(f.inv.find(i=>i.id=='a3'));
  ALQ.abrir(f,'a1');const dlg=document.getElementById('poddano');out.dlg=!!(dlg&&dlg.open);
  out.txt=dlg?dlg.textContent:'';if(dlg&&dlg.open)dlg.close();
  out.htmlI=/Explicação Científica/.test(INV.html(f));
  return out});
 if(r.durao!==0)throw new Error('durao gastou PM sem ter: '+JSON.stringify(r));
 if(!r.folego)throw new Error('recuperar folego: '+JSON.stringify(r));
 if(r.rd!=='2')throw new Error('resiliencia marcial: '+JSON.stringify(r));
 if(!r.htmlG||!r.htmlA||!r.htmlI)throw new Error('botoes: '+JSON.stringify(r));
 if(!r.sapo)throw new Error('familiar sapo: '+JSON.stringify(r));
 if(!r.mana||!r.essGasta)throw new Error('essencia de mana: '+JSON.stringify(r));
 if(!r.alqTem||!r.dlg)throw new Error('alquimico: '+JSON.stringify(r));
 if(!/Alquimista Exímio/.test(r.txt)||!/Saraivada/.test(r.txt))throw new Error('opcoes do inventor: '+r.txt.slice(0,300));
};
