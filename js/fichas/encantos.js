/* =====================================================================
   ENCANTOS (itens mágicos) — aplicar encantos a armas, armaduras e escudos do inventário
   Botão 🔮 em cada arma/armadura/escudo. Lista os encantos que servem ao item (arma ou armadura/escudo),
   respeita pré-requisitos (Magnífica←Formidável, Guardião←Defensor, Lancinante←Dilacerante…), conta
   “Conta como dois encantos” e sem limite de encantos por item, e soma o preço (+T$ 18.000 / 36.000 / 72.000 — Tabela 8-7; depois continua dobrando).
   Ao aplicar, a ficha ganha efeitos de ⚙️ Automação no item (marcados  enc:1 ) e, nos que mudam o item
   (RD, Defesa…), tudo sai junto ao desmarcar. Encantos com dados extras (+1d6 de fogo etc.), condições ou
   custo em PM ficam só como descrição.
   Dados no item:  it.enc = [nome…]  ·  it.pe = custo dos encantos  (preço total: precoRecalc, em melhorias.js)
   Versões “melhoradas” (Magnífica, Guardião) valem o total do encanto, não somam por cima do pré-requisito.
   ===================================================================== */
const ENC_CUSTO=[0,18000,36000,72000],ENC_CD=[0,10,15,20];
/* SEM limite de encantos por item. Até 3 vale a Tabela 8-7; a partir do 4º o preço continua dobrando (T$ 144.000, 288.000…)
   e a CD de Ofício sobe +5 por encanto. Ajuste aqui se a sua mesa usar outra conta. */
const encCusto=n=>n<=3?ENC_CUSTO[Math.max(0,n)]:ENC_CUSTO[3]*2**(n-3);
const encCD=n=>n<=3?ENC_CD[Math.max(0,n)]:ENC_CD[3]+5*(n-3);
const encStem=n=>norm(String(n).replace(/\s*\(.*?\)\s*$/,'')).replace(/[ao]$/,'');
const encSlots=m=>/conta como dois encantos/i.test(m.txt||'')?2:1;
const encReq=m=>{const r=String(m.txt||'').match(/Pr[ée]-requisito:\s*([^.]+)\./i);return r?r[1].split(/,| e | ou /).map(x=>encStem(x.trim())).filter(Boolean):[]};
/* efeitos por encanto: [alvo, valor] · a função recebe o item (pesado/escudo/margem) */
const ENC_REGRAS={
 'Formidável':()=>({au:[['atk',2],['dano',2]]}),
 'Magnífica':()=>({au:[['atk',4],['dano',4]],sub:'Formidável'}),
 'Ameaçadora':it=>({au:[['crit',21-clamp(Math.round(num(it.critA))||20,2,20)]]}),
 'Defensora':()=>({au:[['def',2]]}),
 'Defensor':()=>({au:[['def',2]]}),
 'Guardião':()=>({au:[['def',4]],sub:'Defensor'}),
 'Invulnerável':it=>({au:[['rd',it.tipo=='escudo'?2:5]]}),
 'Protetor':()=>({au:[['res',2]]}),
 'Acrobático':()=>({au:[['sk:acro',5]]}),
 'Sombrio':()=>({au:[['sk:furt',5]]})};
const encLista=it=>ITEMS.filter(m=>/^Encantos mágicos/.test(m.c)&&(it.tipo=='arma'?/arma$/.test(m.c)||/opcional/.test(m.c):(it.tipo=='armadura'||it.tipo=='escudo')&&/armadura/.test(m.c))).sort((a,b)=>AZ(a.n,b.n));
const encNomeDe=(n)=>{const k=encStem(n);return k};

function encAplicar(it,sel){
 it.au=(it.au||[]).filter(e=>!e.enc);
 if(!sel.length){delete it.enc;delete it.pe;precoRecalc(it);if(!it.au.length)delete it.au;return}
 const nomes=new Set(sel.map(encNomeDe));
 sel.forEach(n=>{const f=ENC_REGRAS[n];if(!f)return;const r=f(it);let au=r.au||[];
  /* versão melhorada: desconta o que o pré-requisito já deu (o total é o do próprio encanto) */
  if(r.sub&&nomes.has(encStem(r.sub))){const b=ENC_REGRAS[r.sub]||ENC_REGRAS[r.sub.replace(/[ao]$/,'a')];const bb=b?b(it).au:[];
   au=au.map(([al,v])=>[al,v-((bb.find(x=>x[0]==al)||[,0])[1])]).filter(x=>x[1])}
  /* o pré-requisito, quando só serve de base, não conta duas vezes: se o melhorado está marcado, o básico some do cálculo */
  au.forEach(([alvo,v])=>{const e={alvo,v,q:'e',enc:1};if(it.tipo=='arma'&&['atk','dano','crit','critm','passo'].includes(alvo))e.esc='self';it.au.push(e)})});
 if(!it.au.length)delete it.au;
 it.enc=sel.slice();
 const slots=sel.reduce((a,n)=>a+(encSlots(ITEMS.find(m=>m.n==n&&/^Encantos/.test(m.c))||{})),0);
 it.pe=encCusto(slots);precoRecalc(it)}

/* ---------- janela ---------- */
function encModal(f,it){const S=UI.enc;if(!S||S.id!=it.id)return;
 const sel=S.sel,has=n=>sel.includes(n),L=encLista(it);
 const slotsDe=l=>l.reduce((a,n)=>a+encSlots(ITEMS.find(m=>m.n==n&&/^Encantos/.test(m.c))||{}),0),usados=slotsDe(sel);
 const bloqueio=m=>{if(has(m.n))return '';
  const rq=encReq(m);if(rq.length&&!rq.every(r=>sel.some(x=>encStem(x)==r)))return 'exige '+rq.join(', ');
  return ''};
 const custo=encCusto(usados),base=('pb' in it)?it.pb:it.p;
 modal(`<div class="topo"><h2>🔮 Encantos — ${esc(it.n)}</h2><button data-fechar>✕</button></div>
 <p class="dica">Marque <b>quantos encantos quiser</b> (sem limite por item; alguns contam como dois). Os marcados com ⚙️ ligam os efeitos <b>automaticamente</b> na aba Automação do item. Os demais (dano extra de elemento, custo em PM, condições) ficam só como descrição.</p>
 <div class="mellist">${L.map(m=>{const on=has(m.n),bl=bloqueio(m),au=!!ENC_REGRAS[m.n];
  return `<div class="melr${on?' on':''}${bl?' off':''}"><label><input type="checkbox" data-enc="chk" data-n="${esc(m.n)}" ${on?'checked':''} ${bl?'disabled':''}> <b>${esc(m.n.replace(/\s*\(encanto opcional\)/,' (opcional)'))}</b>${encSlots(m)>1?' <small>(conta como 2)</small>':''}${au?' <span title="Gera efeitos automáticos">⚙️</span>':''}${bl?` <small>— ${esc(bl)}</small>`:''}</label><small class="dica">${esc(melResumo(m.txt)).replace(/\s*Pré-requisito:.*$/,'').slice(0,260)}</small></div>`}).join('')||'<p class="dica">Só armas, armaduras e escudos recebem encantos. Mude o tipo do item em ✎ Editar.</p>'}</div>
 <p class="dica" style="margin-top:8px">Preço base ${base==null?'—':T(base)}${num(it.pm)?' + melhorias '+T(it.pm):''} + encantos ${T(custo)} · ${usados} encanto${usados==1?'':'s'}${usados?' · CD de Ofício +'+encCD(usados):''}</p>
 <div class="acoes"><button class="pri" data-a="iencok" data-id="${it.id}">Aplicar</button>${(it.enc||[]).length?`<button data-a="iencx" data-id="${it.id}">Remover todos</button>`:''}<button data-fechar>Cancelar</button></div>`)}

document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||!el.closest('#v-fichas,#modal'))return;const a=el.dataset.a;if(a!='ienc'&&a!='iencok'&&a!='iencx')return;
 const f=cur();if(!f)return;let it=f.inv.find(i=>i.id==el.dataset.id);if(!it)return;
 if(a=='ienc'){UI.enc={id:it.id,sel:(it.enc||[]).slice()};encModal(f,it);return}
 const sel=a=='iencx'?[]:(UI.enc&&UI.enc.id==it.id?UI.enc.sel:[]);
 if(it.q>1&&sel.length&&!(it.enc||[]).length){const novo=JSON.parse(JSON.stringify(it));novo.id=uid();novo.q=1;novo.eq=false;it.q-=1;f.inv.push(novo);it=novo}
 encAplicar(it,sel);UI.enc=null;closeModal();save();renderFichas();
 toast(sel.length?`Encantos aplicados em ${it.n}: ${sel.join(', ')}`:'Encantos removidos de '+it.n)});
document.addEventListener('change',e=>{const el=e.target,d=el.dataset;if(!d||d.enc!='chk'||!UI.enc)return;const f=cur();if(!f)return;const it=f.inv.find(i=>i.id==UI.enc.id);if(!it)return;const S=UI.enc;
 if(el.checked)S.sel.push(d.n);
 else{S.sel=S.sel.filter(x=>x!=d.n);
  /* tira em cadeia quem dependia do encanto removido */
  let mudou=true;while(mudou){mudou=false;S.sel=S.sel.filter(n=>{const m=ITEMS.find(x=>x.n==n&&/^Encantos/.test(x.c)),rq=m?encReq(m):[],ok=rq.every(r=>S.sel.some(x=>encStem(x)==r));if(!ok)mudou=true;return ok})}}
 mantemScroll(()=>encModal(f,it))});
