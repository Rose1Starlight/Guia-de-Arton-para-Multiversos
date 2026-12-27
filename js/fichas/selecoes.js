/* =====================================================================
   ESCOLHAS VINCULADAS E CONTADORES AUTOMÁTICOS
   • p.sel = {tp:'mag'|'per'|'pod'|'', q:fórmula, pm:bônus, ids:[]}  (sem p.sel: detecta pelo texto do poder)
   • c.f = fórmula do máximo do contador (@int, @nivel, @luta, min(), max()…)
   ===================================================================== */
const SEL_ATR={'inteligência':'@int','sabedoria':'@sab','carisma':'@car','força':'@for','destreza':'@des','constituição':'@con'};
function selVars(f){const D=derive(f),B={nivel:D.nivel,meio:D.meio,treino:D.treino,patamar:efBase(f).patamar};
 for(const k in D.atr)B[k]=num(D.atr[k]);for(const k in D.sk)B[k]=num(D.sk[k].tot);
 return B}
function selConta(f,expr){const B=selVars(f);let s=String(expr??'').toLowerCase().replace(/@([a-z_]+)/g,(m,k)=>'('+(B[k]??0)+')');
 if(!s.trim()||!/^(?:min|max|[\d+\-*\/(),.\s])+$/.test(s))return 0;
 try{const r=Function('min','max','"use strict";return ('+s+')')(Math.min,Math.max);return isFinite(r)?Math.max(0,Math.floor(r)):0}catch(e){return 0}}
const SEL_TREINO={'Treinamento em Perícia':1,'Híbrido':1,'Versátil':2,'Educação Privilegiada':2};
function selDetecta(p){if(SEL_TREINO[p.n])return {tp:'per',q:String(SEL_TREINO[p.n]),pm:0,tr:1,ids:[]};const d=String(p.d||'').toLowerCase();
 const m=d.match(/escolha (?:uma quantidade|um número) de (magias|perícias)[^.]{0,30}?igual (?:ao|à|a) su[ao] (inteligência|sabedoria|carisma|força|destreza|constituição)([^.]*)/);
 if(!m)return null;let q=SEL_ATR[m[2]];
 if(/limitad[ao] pelo seu nível/.test(m[3]))q=`min(${q},@nivel)`;
 if(/mínimo 1/.test(m[3]))q=`max(1,${q})`;
 return {tp:m[1]=='magias'?'mag':'per',q,pm:/\+1 pm para gastar em aprimoramentos/.test(d)?1:0,ids:[]}}
const selDe=p=>p.sel||selDetecta(p);
const selLista=(f,tp)=>tp=='mag'?f.mag.map(x=>[x.id,x.n]):tp=='per'?PER.map(x=>[x[0],x[1]]):tp=='pod'?f.pod.map(x=>[x.id,x.n]):[];
function selHTML(f,p){if(!f)return '';const s=selDe(p)||{tp:'',q:'1',pm:0,ids:[]},L=selLista(f,s.tp),max=s.tp?selConta(f,s.q):0,ids=s.ids.filter(i=>L.some(x=>x[0]==i));
 return `<details class="selv" data-sel="${p.id}"${(UI.selv||{})[p.id]?' open':''}><summary>🎯 Escolhas${s.tp?` (${ids.length}/${max})`:' e contador'}</summary>
 <div class="row"><select data-sk="tp" aria-label="O que escolher">${[['','Sem escolhas'],['mag','Magias'],['per','Perícias'],['pod','Poderes']].map(o=>`<option value="${o[0]}"${o[0]==s.tp?' selected':''}>${o[1]}</option>`).join('')}</select>
 ${s.tp?`<label>Quantidade <input type="text" data-sk="q" value="${esc(s.q)}" size="14"></label>`:''}${s.tp=='mag'?`<label>PM grátis em aprimoramentos <input type="number" min="0" data-sk="pm" value="${s.pm}" style="width:4em"></label>`:''}</div>
 ${s.tp?(L.length?`<div class="row" style="flex-wrap:wrap">${L.map(([i,n])=>`<label><input type="checkbox" data-sk="id" value="${esc(i)}"${ids.includes(i)?' checked':''}${!ids.includes(i)&&ids.length>=max?' disabled':''}> ${esc(n)}</label>`).join('')}</div>`:'<p class="dica">Adicione itens à ficha para escolher.</p>'):''}
 <button type="button" class="mini" data-sk="limpar">Limpar escolhas</button> <button type="button" class="mini" data-sk="cont">＋ Contador deste poder</button></details>`}
/* bônus da magia escolhida: devolve {n:nome do poder, v:PM} ou null (não acumula: vale o maior) */
function selBonus(f,mag){let best=null;if(mag)f.pod.forEach(p=>{const s=selDe(p);if(!s||s.tp!='mag'||!(s.pm>0))return;
 if(s.ids.slice(0,selConta(f,s.q)).some(i=>i==mag.id||f.mag.some(m=>m.id==i&&m.n==mag.n))&&(!best||s.pm>best.v))best={n:p.n,v:s.pm}});return best}
function selMuda(f,el){const box=el.closest('[data-sel]'),p=box&&f.pod.find(x=>x.id==box.dataset.sel);if(!p)return;const k=el.dataset.sk;
 if(k=='cont'){const s=selDe(p);contLista(f).push({id:uid(),n:p.n,v:s&&s.q?selConta(f,s.q):1,max:s&&s.q?selConta(f,s.q):1,f:s&&s.q||'1'});save();renderFichas();toast('Contador criado: '+p.n);return}
 const s=p.sel||(p.sel=selDetecta(p)||{tp:'',q:'1',pm:0,ids:[]});
 if(k=='tp'){s.tp=el.value;s.ids=[]}else if(k=='q')s.q=el.value;else if(k=='pm')s.pm=Math.max(0,num(el.value));
 else if(k=='limpar')s.ids=[];else if(k=='id')s.ids=el.checked?[...s.ids,el.value]:s.ids.filter(i=>i!=el.value);
 (UI.selv||(UI.selv={}))[p.id]=1;save();box.outerHTML=selHTML(f,p);try{refresh()}catch(e){}}
/* máximo dos contadores vinculados; quem estava cheio continua cheio */
function contSync(f){let mud=false;contLista(f).forEach(c=>{if(!c.f)return;const m=selConta(f,c.f);if(m==num(c.max))return;c.v=num(c.v)>=num(c.max)?m:Math.min(num(c.v),m);c.max=m;mud=true});if(mud)save()}
function contFormulaHTML(f,c){const op=[['','Máximo manual'],['@nivel','Nível'],['@meio','Meio nível'],['@patamar','Patamar'],...ATR.map(a=>['@'+a[0],a[1]]),...PER.map(x=>['@'+x[0],x[1]])];
 return `<select data-ctf="${c.id}" aria-label="Vincular máximo a"><option value="${esc(c.f||'')}">${c.f?'Vinculado: '+esc(c.f):'Vincular máximo a…'}</option>${op.map(o=>`<option value="${o[0]}">${esc(o[1])}</option>`).join('')}</select><input type="text" data-ctf="${c.id}" value="${esc(c.f||'')}" placeholder="fórmula: @int+@meio" aria-label="Fórmula do máximo">`}
document.addEventListener('change',e=>{const el=e.target,f=el.closest&&el.closest('#v-fichas')&&cur();if(!f)return;
 if(el.dataset.ctf){const c=contLista(f).find(x=>x.id==el.dataset.ctf);if(c){c.f=el.value.trim();contSync(f);save();renderFichas()}}
 else if(el.dataset.sk)selMuda(f,el)});
document.addEventListener('click',e=>{const el=e.target.closest('button[data-sk]');if(!el||!el.closest('#v-fichas'))return;const f=cur();if(f)selMuda(f,el)});
