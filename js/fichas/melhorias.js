/* =====================================================================
   MELHORIAS (itens superiores) — aplicar melhorias a um item do inventário
   Botão ✨ em cada item abre a lista de melhorias que servem àquele item (arma, armadura, escudo,
   esotérico, vestuário…), respeita pré-requisitos, exclusões (reforçada × delicada, maciça × precisa),
   sem limite de melhorias por item, e soma o preço (Tabela 3-7; da 5ª em diante +T$ 9.000 cada). Material Especial aceita vários materiais.
   Ao aplicar, a ficha ganha sozinha:
     · efeitos de ⚙️ Automação no item (marcados  mel:1 , saem junto se a melhoria for removida)
     · ajustes diretos de Defesa/penalidade/espaços (guardados em  it.mb  para poderem ser desfeitos)
     · preço = preço base (it.pb) + custo das melhorias + material
   Dados no item:  it.mel = [{n, sk?, mat?}]  ·  it.pb = preço base  ·  it.mb = {def,pen,esp} aplicados
   A tabela MEL_REGRAS abaixo diz o que cada melhoria automatiza; o resto fica só como descrição.
   ===================================================================== */
const MEL_CAT='Melhorias (itens superiores)',MAT_CAT='Materiais especiais (acréscimo)';
const MEL_CUSTO=[0,300,3000,9000,18000];
/* SEM limite de melhorias por item. Até a 4ª vale a Tabela 3-7; da 5ª em diante cada melhoria soma +T$ 9.000 (a mesma
   diferença da 3ª para a 4ª) e +5 na CD de fabricação. Ajuste aqui se a sua mesa usar outra conta. */
const melCusto=n=>n<=4?MEL_CUSTO[Math.max(0,n)]:MEL_CUSTO[4]+(n-4)*9000;
/* “Material Especial” é UMA melhoria que aceita VÁRIOS materiais: s.mats = [nomes]; (s.mat = formato antigo, de um só) */
const melMats=s=>Array.isArray(s.mats)?s.mats:(s.mat?[s.mat]:[]);
/* mantém a posição da rolagem das listas (e da janela) ao redesenhar, para marcar várias de uma vez sem voltar ao topo */
function mantemScroll(fn){const L=[...document.querySelectorAll('.mellist')].map(e=>e.scrollTop),M=$('modal'),m=M?M.scrollTop:0;fn();
 [...document.querySelectorAll('.mellist')].forEach((e,i)=>{if(L[i])e.scrollTop=L[i]});if(M)M.scrollTop=m}
const MEL_REQ={'Atroz':['Cruel'],'Pungente':['Certeira'],'Penetrante (melhoria)':['Cruel'],'Sob Medida':['Ajustada']};
const MEL_EXCL=[['Reforçada','Delicada'],['Maciça','Precisa']];
/* efeitos: [alvo, valor]  ·  def/pen/esp: ajuste direto no item (pen: + reduz a penalidade) */
const MEL_REGRAS={
 'Certeira':{au:[['atk',1]]},'Pungente':{au:[['atk',2]],sub:'Certeira'},
 'Cruel':{au:[['dano',1]]},'Atroz':{au:[['dano',2]],sub:'Cruel'},
 'Precisa':{au:[['crit',1]]},'Maciça':{au:[['critm',1]]},
 'Reforçada':{def:1,pen:-1},'Ajustada':{pen:1},'Sob Medida':{pen:2,sub:'Ajustada'},
 'Selada':{au:[['res',1]]},'Vigilante':{au:[['def',2]]},'Poderoso':{au:[['cd',1]]},
 'Banhado a Ouro':{au:[['sk:dipl',2]]},'Cravejado de Gemas':{au:[['sk:enga',2]]},
 'Macabro':{au:[['sk:inti',2],['sk:dipl',-2]]},
 'Discreto':{esp:-1},
 'Aprimorado':{skill:true}};
/* materiais (nome sem o tipo): efeito por tipo de item */
const MAT_REGRAS={
 'Adamante':it=>it.tipo=='arma'?{au:[['passo',1]]}:{au:[['rd',it.pesada&&it.tipo=='armadura'?5:2]]},
 'Mitral':it=>it.tipo=='arma'?{au:[['crit',1]],esp:-1}:it.tipo=='armadura'||it.tipo=='escudo'?{pen:2,esp:-1}:{esp:-1},
 'Gelo eterno':it=>it.tipo=='arma'?{au:[['dano',2]]}:{}};
const melNome=s=>String(s).replace(/\s*\(.*?\)\s*$/,'');
const melTemAuto=(n)=>!!(MEL_REGRAS[n]&&(MEL_REGRAS[n].au||MEL_REGRAS[n].skill||MEL_REGRAS[n].def||MEL_REGRAS[n].pen||MEL_REGRAS[n].esp));

/* o item aceita esta melhoria? (lê “Aplica-se a”) */
function melAplica(m,it){const a=norm(String((m.s&&(m.s['Aplica-se a']||m.s.Aplica))||'qualquer')),c=norm(it.c||'');
 if(/qualquer/.test(a))return true;
 const arma=it.tipo=='arma',arm=it.tipo=='armadura',esc=it.tipo=='escudo';
 if(/disparo/.test(a))return arma&&it.atq=='pont'&&!/funda/i.test(it.n);
 if(/\barmas?\b/.test(a)&&arma)return true;
 if(/armaduras?/.test(a)&&arm)return /pesada/.test(a)?!!it.pesada:true;
 if(/escudos?/.test(a)&&esc)return true;
 if(/esot/.test(a)&&/esot/.test(c))return true;
 if(/ferrament|vestu/.test(a)&&/ferrament|vestu/.test(c))return true;
 return false}
const melLista=it=>ITEMS.filter(m=>m.c==MEL_CAT&&melAplica(m,it)).sort((a,b)=>AZ(a.n,b.n));
/* materiais que servem a este item */
function melMateriais(it){const suf=it.tipo=='arma'?'arma':it.tipo=='armadura'?(it.pesada?'armadura pesada':'armadura leve'):it.tipo=='escudo'?'escudo':/esot/i.test(it.c||'')?'esotérico':'';
 return suf?ITEMS.filter(m=>m.c==MAT_CAT&&m.n.split(' — ')[1]==suf):[]}
const matBase=m=>m.n.split(' — ')[0];
const melResumo=s=>String(s||'').replace(/\s*Preço:.*$/,'').trim();

/* preço do item = preço base (pb) + melhorias (pm) + encantos (pe); sem nenhum dos dois, volta ao preço base */
function precoRecalc(it){const tem=(it.mel&&it.mel.length)||(it.enc&&it.enc.length);
 if(!tem){if('pb' in it){it.p=it.pb;delete it.pb}delete it.pm;delete it.pe;return}
 if(!('pb' in it))it.pb=it.p;const ex=num(it.pm)+num(it.pe);it.p=it.pb==null&&!ex?null:num(it.pb)+ex}
/* aplica a lista sel ao item (desfaz o que a lista anterior fez) */
function melAplicar(it,sel){
 const mb=it.mb||{};
 if(mb.def)it.def=num(it.def)-mb.def; if(mb.pen)it.pen=num(it.pen)-mb.pen; if(mb.esp)it.esp=Math.round((num(it.esp)-mb.esp)*100)/100;
 it.au=(it.au||[]).filter(e=>!e.mel);
 if(!sel.length){delete it.mel;delete it.mb;delete it.pm;precoRecalc(it);if(!it.au.length)delete it.au;return}
 if(!('pb' in it))it.pb=it.p;
 const nb={def:0,pen:0,esp:0};let extra=0;
 const regra=(r)=>{if(!r)return;
  (r.au||[]).forEach(([alvo,v])=>{const e={alvo,v,q:'e',mel:1};if(it.tipo=='arma'&&['atk','dano','crit','critm','passo'].includes(alvo))e.esc='self';(it.au=it.au||[]).push(e)});
  if(r.def){it.def=num(it.def)+r.def;nb.def+=r.def}
  if(r.pen){const d=r.pen>0?Math.min(r.pen,-num(it.pen)):r.pen;if(d){it.pen=num(it.pen)+d;nb.pen+=d}}
  if(r.esp){const e0=num(it.esp),d=r.esp<0?-Math.min(-r.esp,Math.max(0,e0-1)):r.esp;if(d){it.esp=Math.round((e0+d)*100)/100;nb.esp+=d}}};
 sel.forEach(s=>{
  if(s.n=='Aprimorado'&&s.sk){(it.au=it.au||[]).push({alvo:'sk:'+s.sk,v:1,q:'e',mel:1});return}
  if(s.n=='Material Especial'){melMats(s).forEach(nm=>{const m=ITEMS.find(x=>x.n==nm);if(m){extra+=num(m.p);const f=MAT_REGRAS[matBase(m)];regra(f&&f(it))}});return}
  /* versão melhorada (Pungente, Atroz, Sob Medida): vale o total da tabela, então desconta o que o pré-requisito já deu */
  let r=MEL_REGRAS[s.n];
  if(r&&r.sub&&sel.some(x=>x.n==r.sub)){const b=MEL_REGRAS[r.sub]||{};
   r={...r,au:(r.au||[]).map(([a,v])=>[a,v-((b.au||[]).find(x=>x[0]==a)||[,0])[1]]).filter(x=>x[1]),pen:r.pen?r.pen-(b.pen||0):0}}
  regra(r)});
 it.mel=sel.map(s=>({...s}));it.mb=nb;
 it.pm=melCusto(sel.length)+extra;precoRecalc(it);
 if(!it.au.length)delete it.au}

const melTxt=it=>(it.mel||[]).map(m=>m.n=='Material Especial'&&melMats(m).length?melMats(m).map(x=>x.split(' — ')[0]).join(' + '):m.n=='Aprimorado'&&m.sk?'Aprimorado ('+(PER.find(p=>p[0]==m.sk)||[,m.sk])[1]+')':melNome(m.n)).join(', ');

/* ---------- janela ---------- */
function melModal(f,it){const S=UI.mel;if(!S||S.id!=it.id)return;
 const sel=S.sel,has=n=>sel.some(x=>x.n==n),lista=melLista(it),ign=!!S.ign,L=ign?ITEMS.filter(m=>m.c==MEL_CAT).sort((a,b)=>AZ(a.n,b.n)):lista;
 const bloqueio=m=>{if(has(m.n))return '';
  const pr=MEL_REQ[m.n];if(pr&&!pr.every(p=>has(p)))return 'exige '+pr.map(melNome).join(', ');
  if(m.n=='Harmonizada (arma)'&&!sel.length)return 'exige outra melhoria';
  const ex=MEL_EXCL.find(p=>p.includes(m.n)&&has(p.find(x=>x!=m.n)));if(ex)return 'não combina com '+ex.find(x=>x!=m.n);
  return ''};
 const mats=melMateriais(it),custo=melCusto(sel.length),mat=sel.find(x=>x.n=='Material Especial'),matP=mat?melMats(mat).reduce((a,n)=>a+num((ITEMS.find(x=>x.n==n)||{}).p),0):0,base=('pb' in it)?it.pb:it.p;
 modal(`<div class="topo"><h2>✨ Melhorias — ${esc(it.n)}</h2><button data-fechar>✕</button></div>
 <p class="dica">Marque <b>quantas melhorias quiser</b>, todas de uma vez (sem limite por item); o <b>Material Especial</b> também aceita vários materiais. Os efeitos marcados com ⚙️ são ligados <b>automaticamente</b> na aba Automação do item (e saem junto se você desmarcar). Preço e CD de fabricação seguem a Tabela 3-7.</p>
 <div class="mellist">${L.map(m=>{const on=has(m.n),bl=bloqueio(m),au=melTemAuto(m.n)||(m.n=='Material Especial'&&mats.length);
  const s=sel.find(x=>x.n==m.n);
  const extra=on&&m.n=='Aprimorado'?`<select data-mel="sk" aria-label="Perícia"><option value="">Escolha a perícia…</option>${PER.slice().sort((a,b)=>AZ(a[1],b[1])).map(p=>`<option value="${p[0]}"${s.sk==p[0]?' selected':''}>${p[1]}</option>`).join('')}</select>`
   :on&&m.n=='Material Especial'?(mats.length?`<div class="tg" style="margin:4px 0">${mats.map(x=>`<label><input type="checkbox" data-mel="matchk" data-v="${esc(x.n)}"${melMats(s).includes(x.n)?' checked':''}> ${esc(matBase(x))} (+${T(x.p)})</label>`).join('')}</div>`:'<small class="dica">Sem material para este item</small>'):'';
  return `<div class="melr${on?' on':''}${bl?' off':''}"><label><input type="checkbox" data-mel="chk" data-n="${esc(m.n)}" ${on?'checked':''} ${bl?'disabled':''}> <b>${esc(m.n)}</b>${au?' <span title="Gera efeitos automáticos">⚙️</span>':''}${bl?` <small>— ${esc(bl)}</small>`:''}</label>${extra}<small class="dica">${esc(melResumo(m.txt)).slice(0,260)}</small></div>`}).join('')||'<p class="dica">Nenhuma melhoria serve a este tipo de item.</p>'}</div>
 <label class="chk" style="margin-top:8px"><input type="checkbox" data-mel="ign" ${ign?'checked':''}>mostrar também as que não se aplicam a este tipo de item</label>
 <p class="dica" style="margin-top:8px">Preço base ${base==null?'—':T(base)} + melhorias ${T(custo)}${matP?' + material '+T(matP):''} = <b>${base==null&&!custo&&!matP?'—':T(num(base)+custo+matP)}</b> · ${sel.length} melhoria${sel.length==1?'':'s'}${sel.length?' · CD de fabricação +'+5*sel.length:''}</p>
 <div class="acoes"><button class="pri" data-a="imelok" data-id="${it.id}">Aplicar</button>${(it.mel||[]).length?`<button data-a="imelx" data-id="${it.id}">Remover todas</button>`:''}<button data-fechar>Cancelar</button></div>`)}

document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||!el.closest('#v-fichas,#modal'))return;const a=el.dataset.a;if(a!='imel'&&a!='imelok'&&a!='imelx')return;
 const f=cur();if(!f)return;let it=f.inv.find(i=>i.id==el.dataset.id);if(!it)return;
 if(a=='imel'){UI.mel={id:it.id,sel:(it.mel||[]).map(x=>({...x})),ign:false};melModal(f,it);return}
 if(a=='imelx'||a=='imelok'){const sel=a=='imelx'?[]:(UI.mel&&UI.mel.id==it.id?UI.mel.sel:[]);
  if(a=='imelok'){const falta=sel.find(s=>(s.n=='Aprimorado'&&!s.sk)||(s.n=='Material Especial'&&!melMats(s).length&&melMateriais(it).length));if(falta)return toast('Escolha '+(falta.n=='Aprimorado'?'a perícia do Aprimorado':'pelo menos um material'))}
  /* com várias unidades, a melhoria vai para uma só: as outras continuam como estavam */
  if(it.q>1&&sel.length&&!(it.mel||[]).length){const novo=JSON.parse(JSON.stringify(it));novo.id=uid();novo.q=1;novo.eq=false;it.q-=1;f.inv.push(novo);it=novo}
  melAplicar(it,sel);UI.mel=null;closeModal();save();renderFichas();
  toast(sel.length?`Melhorias aplicadas em ${it.n}: ${melTxt(it)}`:'Melhorias removidas de '+it.n)}});
document.addEventListener('change',e=>{const el=e.target,d=el.dataset;if(!d||!d.mel||!UI.mel)return;const f=cur();if(!f)return;const it=f.inv.find(i=>i.id==UI.mel.id);if(!it)return;const S=UI.mel;
 if(d.mel=='ign')S.ign=el.checked;
 else if(d.mel=='chk'){if(el.checked){const x={n:d.n};S.sel.push(x);if(d.n=='Material Especial'){const m=melMateriais(it);x.mats=m.length==1?[m[0].n]:[]}}
  else{S.sel=S.sel.filter(x=>x.n!=d.n);
   /* tira em cadeia quem dependia da melhoria removida */
   let mudou=true;while(mudou){mudou=false;S.sel=S.sel.filter(x=>{const pr=MEL_REQ[x.n],ok=(!pr||pr.every(p=>S.sel.some(y=>y.n==p)))&&!(x.n=='Harmonizada (arma)'&&S.sel.length<2);if(!ok)mudou=true;return ok})}}}
 else if(d.mel=='sk'){const x=S.sel.find(y=>y.n=='Aprimorado');if(x)x.sk=el.value}
 else if(d.mel=='matchk'){const x=S.sel.find(y=>y.n=='Material Especial');if(x){const l=melMats(x).filter(n=>n!=d.v);if(el.checked)l.push(d.v);x.mats=l;delete x.mat}}
 mantemScroll(()=>melModal(f,it))});
