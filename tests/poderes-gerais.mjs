export default async function(page){
 const r=await page.evaluate(()=>{const f={pod:[{n:'Asas Insetoides'},{n:'Sangue Ácido'}]};return [PGER.torm(f),PGER.html(f)]});
 if(r[0]!==2||!r[1].includes('10,5 m'))throw new Error('poderes-gerais: '+r);
 const n=await page.evaluate(()=>{const N=new Set([...PGER.USOS.map(u=>u[0]),...Object.keys(PGER.AVISOS)]);const f={pod:CATALOGO.pod.filter(p=>p.t=='geral'&&N.has(p.n)),pm:{t:0},inv:[]};Object.assign(f,{...structuredClone(FX.fichas[0]),pod:f.pod,pm:{t:0},natural:[],tabp:{}});PGER.html(f);PGER.armas(f,'Membros Extras');PGER.fome(f);return [f.natural.length,f.pm.t]});
 if(n[0]!==2||n[1]!==1)throw new Error('poderes-gerais: '+n);
 const m=await page.evaluate(()=>{const f=FX.fichas[0];const a=derive(f);const c0=a.carga.limit,r0=a.rdt.acido||0;f.pod=[{n:'Costas Largas',id:'x1'},{n:'Pele Corrompida',id:'x2'}];const b=derive(f);return [b.carga.limit-c0,(b.rdt.acido||0)-r0]});
 if(m[0]!==5||m[1]!==2)throw new Error('poderes-gerais passivos: '+m);
 const d=await page.evaluate(()=>{const f=FX.fichas[0];f.pod=[{n:'Estilo Desarmado',id:'x3'},{n:'Sortudo',id:'x4'}];delete f.desarm;return [desarmado(f).dano,PGER.html(f).includes('Sortudo'),PGER.AVISOS['Estilo Desarmado']!=null]});
 if(d[0]!=='1d6'||!d[1]||!d[2])throw new Error('poderes-gerais auditoria: '+d);
 const c=await page.evaluate(()=>Object.keys(PGER.MAGIAS).filter(n=>{const f={mag:[]};return !PGER.aprende(f,n)}));
 if(c.length)throw new Error('magias concedidas não encontradas: '+c);
}
