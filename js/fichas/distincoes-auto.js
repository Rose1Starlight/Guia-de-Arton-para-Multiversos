/* Automação das distinções. Roda dentro de derive(), uma vez por poder (marca p.dau):
   • custo em PM lido do texto (aparece no poder e nos contadores);
   • bônus permanentes viram efeitos de automação (p.au), que somam na ficha;
   • poderes "ao lançar uma magia, pague +N PM" viram modificador (desmarcado) na calculadora de magia.
   Bônus condicionais ficam na janela de rolagem (tabela-poderes.js). */
const DSTAU=(()=>{
 const sk=(v,...k)=>k.map(x=>({alvo:'sk:'+x,v}));
 return {
  'Terror de Lamnor':sk(2,'furt'),'Nada Além de Fatos':sk(5,'intu','inve'),
  'Rápido ou Morto':[...sk(2,'inic'),{alvo:'desl',v:3}],
  'Esse Maldito Chapéu':[...sk(2,'inti'),...sk(-2,'ades','atua','dipl')],
  'Escudo da Realidade':[{alvo:'res',v:5}],'Caminhar do Dragão':sk(5,'atle'),'Saúde Perfeita':[{alvo:'atr:con',v:1}],
  'Rainha Amazona':[{alvo:'atr:car',v:1}],'Membro do Conclave':sk(2,'acro','pilo'),'Retórica Impecável':sk(2,'nobr'),
  'Preparação Corporal':sk(2,'fort'),'Perfume Intoxicante':sk(2,'ades','dipl'),'Aquele Papinho':sk(1,'dipl','enga','intu'),
  'Um Minotauro de Bem':[{alvo:'satr:car',v:1}]
 }})();
/* bônus que crescem com o número de poderes da distinção: o = outros poderes, n = todos */
const DSTESC=(()=>{
 const sk=(v,...k)=>k.map(x=>({alvo:'sk:'+x,v}));
 return {
  'Rápido ou Morto':(o)=>[...sk(2+Math.floor(o/2),'inic'),{alvo:'desl',v:3+1.5*Math.floor(o/2)}],
  'Perfume Intoxicante':(o)=>sk(2+Math.floor(o/2),'ades','dipl'),
  'Aquele Papinho':(o)=>sk(1+o,'dipl','enga','intu'),
  'Um Minotauro de Bem':(o)=>[{alvo:'satr:car',v:1+o}],
  'Saúde Perfeita':(o,n)=>[{alvo:'atr:con',v:1},{alvo:'pm',v:2*n}]
 }})();
function dstEnriquecer(f){
 const M=f.calc&&f.calc.m,vivos=new Set();
 (f.pod||[]).forEach(p=>{if(p.t!='distincao')return;vivos.add(p.id);if(p.dau)return;p.dau=1;
  const d=String(p.d||'').split('Pré-requisitos:')[0];
  const c=d.match(/(?:gastar|pagar|gasta|paga)\s*\+?(\d+) PM/);if(c&&!p.c)p.c=+c[1];
  if(DSTAU[p.n]&&!p.au)p.au=DSTAU[p.n].map(e=>({...e}));
  const m=d.match(/[Qq]uando (?:você )?lança uma magia[^.]*?pagar \+(\d+) PM/);
  if(m&&M&&M.mods&&!M.mods.some(x=>x.n==p.n))M.mods.push({n:p.n,on:false,v:+m[1],dice:'',cd:0,lim:0,dstp:p.id})});
 (f.pod||[]).forEach(p=>{const esc=p.t=='distincao'&&DSTESC[p.n];if(!esc)return;
  const n=f.pod.filter(x=>x.t=='distincao'&&x.dst==p.dst&&!x.mk).length;p.au=esc(Math.max(0,n-(p.mk?0:1)),n)});
 if(M&&M.mods&&M.mods.some(x=>x.dstp&&!vivos.has(x.dstp)))M.mods=M.mods.filter(x=>!x.dstp||vivos.has(x.dstp))}

/* ---------- 🔮 Teurgista Hermético: classes, limite de PM/círculo, atributo-chave e Conhecimento Adaptável ---------- */
const TEU='teurgista-hermetico';
const teuTem=(f,n)=>(f.pod||[]).some(p=>p.t=='distincao'&&p.dst==TEU&&(!n||p.n==n));
const teuClasse=(f,n)=>(f.classes||[]).find(c=>c.n&&c.n==n);
/* limite de uma magia pela classe escolhida: null = sem classes escolhidas, vale a regra normal da ficha */
function teuLim(f,D,p){
 if(!f.teu||!teuTem(f))return null;
 const extra=teuTem(f,'Teurgia Aplicada')?f.pod.filter(x=>x.t=='distincao'&&x.dst==TEU&&!x.mk).length:0;
 const calc=(k,rot)=>{const c=teuClasse(f,f.teu[k]);if(!c)return null;const nv=Math.min(D.nivel,(+c.niv||0)+extra);
  const niveis=/bardo|druida/i.test(c.n)?[1,6,10,14]:[1,5,9,13,17];
  return {nv,circ:niveis.filter(x=>nv>=x).length,txt:`${rot}: ${c.n} ${+c.niv||0}${extra?' + '+extra+' da distinção':''}`}};
 const como=(f.calc.m&&f.calc.m.como)||(p&&(p.t=='arc'||p.t=='div')?p.t:''),a=calc('arc','arcana'),d=calc('div','divina');
 if(como=='arc')return a;if(como=='div')return d;
 return [a,d].filter(Boolean).sort((x,y)=>y.nv-x.nv)[0]||null}
const teuComoHTML=f=>f.teu&&teuTem(f)?`<label class="fld">Lançar como<select data-teu="como">${[['','Automático (tipo da magia)'],['arc','Arcana'],['div','Divina']].map(([v,t])=>`<option value="${v}"${(f.calc.m.como||'')==v?' selected':''}>${t}</option>`).join('')}</select></label>`:'';
function teuHTML(f){
 if(!teuTem(f))return '';
 const T=f.teu||{},nomes=[...new Set((f.classes||[]).map(c=>c.n).filter(Boolean))];
 const sel=(k,rot,opts,v)=>`<label class="fld">${rot}<select data-teu="${k}"><option value="">—</option>${opts.map(([o,t])=>`<option value="${esc(o)}"${o==v?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
 const cl=nomes.map(n=>[n,n]);
 return `<div class="card"><h3>🔮 Teurgia</h3><div class="row">${sel('arc','Classe das magias arcanas',cl,T.arc)}${sel('div','Classe das magias divinas',cl,T.div)}${teuTem(f,'Conjuração Unificada')?sel('atr','Atributo-chave (CD)',ATR.map(a=>[a[0],a[1]]),(f.aj||{}).cdAtr||'int'):''}</div>
 <p class="dica">Com as classes escolhidas, o limite de PM e o círculo de cada magia seguem a classe${teuTem(f,'Teurgia Aplicada')?' somada aos poderes da distinção (até o nível do personagem)':''}.</p>
 ${teuTem(f,'Conhecimento Adaptável')?`<div class="row"><span>Falhou no teste? Repita por 1 PM:</span><button class="mini" data-teurr="reli">Misticismo → Religião</button><button class="mini" data-teurr="mist">Religião → Misticismo</button></div>`:''}</div>`}
document.addEventListener('change',e=>{const el=e.target.closest&&e.target.closest('[data-teu]');if(!el)return;const f=cur();if(!f)return;const k=el.dataset.teu;
 if(k=='como')f.calc.m.como=el.value;else if(k=='atr'){f.aj=f.aj||{};f.aj.cdAtr=el.value||'int'}else{f.teu=f.teu||{};f.teu[k]=el.value}
 save();renderFichas()});
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-teurr]');if(!el)return;const f=cur();if(!f)return;const k=el.dataset.teurr,r=gastarPM(f,1);if(!r)return;
 logPM(f,'Conhecimento Adaptável',1,r.t);save();renderFichas();rmTeste(k=='reli'?'Religião':'Misticismo',derive(f).sk[k].tot)});
