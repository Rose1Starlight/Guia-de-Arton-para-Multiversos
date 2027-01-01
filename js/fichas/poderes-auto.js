/* =====================================================================
   PODERES AUTOMÁTICOS POR NOME — Defesa, RD, PM, deslocamento e carga.
   Não aplica se o poder estiver desligado (p.on=false / p.paOff) ou já tiver automação própria (p.au).
   ===================================================================== */
const paNivel=(f,cl)=>{const t=f.classes.reduce((a,c)=>a+(+c.niv||0),0),n=f.classes.filter(c=>norm(c.n||'').trim()==cl).reduce((a,c)=>a+(+c.niv||0),0);return n||t};
const paArm=f=>f.inv.find(i=>i.eq&&i.tipo=='armadura');
const paPes=f=>!!(paArm(f)&&paArm(f).pesada);
const PA={
 'Casca Grossa':(f,atr)=>{const n=typeof LUT=='object'?LUT.nv(f):paNivel(f,'lutador');return n>=3&&!paPes(f)?{def:Math.max(0,Math.min(atr.con,n))+(n>=7?1+Math.floor((n-7)/4):0)}:{}},
 'Tanga de Peles':(f,atr)=>{const n=f.classes.reduce((a,c)=>a+(+c.niv||0),0);return paArm(f)?{}:{def:atr.con+(n>=3?1+Math.floor((n-3)/4):0)}},
 'Encouraçado':f=>paPes(f)?{def:2+2*f.pod.filter(p=>/pré-requisito:[^\n]*encouraçado/i.test(p.d||'')).length}:{},
 'Redução de Dano':f=>{const n=paNivel(f,'barbaro');return n>=5?{rd:Math.min(10,2+2*Math.floor((n-5)/3))}:{}},
 'Caminho do Cavaleiro: Bastião':f=>paPes(f)?{rd:5}:{},
 'Especialização em Armadura (Cavaleiro)':f=>paPes(f)?{rd:5}:{},
 'Poder Mágico':f=>({pm:f.classes.filter(c=>norm(c.n||'').trim()=='arcanista').reduce((a,c)=>a+(+c.niv||0),0)}),
 'Abraço da Fênix':()=>({'rd:fogo':999}),
 'Bênção do Frio':()=>({'rd:frio':5}),
 'Fulgor Solar':()=>({'rd:frio':5,'rd:trevas':5}),
 'Habitante do Deserto':()=>({'rd:fogo':10}),
 'Soldado de Infantaria':()=>({desl:3,carga:6})};
const PA_ROT={def:'Defesa',rd:'RD',pm:'PM',desl:'m de deslocamento',carga:'espaços de carga','rd:frio':'RD frio','rd:trevas':'RD trevas','rd:fogo':'RD fogo'};
const paAtivo=p=>PA[p.n]&&p.on!==false&&!p.paOff&&!(p.au&&p.au.length);
/* soma em E e devolve as perícias treinadas por escolhas de poderes */
function paAplica(f,E,atr){const tr=new Set();(f.pod||[]).forEach(p=>{
 if(paAtivo(p))for(const [k,v] of Object.entries(PA[p.n](f,atr,p)))if(v)E[k]=(E[k]||0)+v;
 const s=p.on!==false&&selDe(p);if(s&&s.tp=='per'&&s.tr)s.ids.slice(0,+s.q||0).forEach(k=>tr.add(k))});return tr}
/* linha no cartão do poder: o que está sendo somado, com opção de desligar */
function paHTML(f,p){if(!f||!PA[p.n]||(p.n=='Resiliência Primal'&&p.t!='ability'))return '';if(p.au&&p.au.length)return '<p class="dica">⚙️ Este poder usa a automação que você configurou.</p>';
 const atr={};ATR.forEach(([k])=>atr[k]=num(derive(f).atr[k]));
 const t=Object.entries(PA[p.n](f,atr,p)).filter(x=>x[1]).map(([k,v])=>`+${v} ${PA_ROT[k]}`).join(', ');
 return `<p class="dica"><label><input type="checkbox" data-paoff="${p.id}"${p.paOff?'':' checked'}> ⚙️ Somar automaticamente: ${t||'nada no momento (nível ou equipamento)'}</label></p>`}
document.addEventListener('change',e=>{const id=e.target.dataset&&e.target.dataset.paoff;if(!id)return;const f=cur(),p=f&&f.pod.find(x=>x.id==id);if(p){p.paOff=!e.target.checked;save();refresh()}});
