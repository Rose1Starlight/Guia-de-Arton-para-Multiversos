/* =====================================================================
   🛠️ CRIADOR DE CONTEÚDO — classes, raças e origens personalizadas
   · aba ⚖️ Regras → cartão “Criador de conteúdo”
   · tudo fica neste navegador (localStorage 'arton_custom_v1'); dá para exportar/importar em arquivo .json
   · as criações entram no catálogo (Compêndio, ficha: raça, origem, classe, poderes) com o livro “Personalizado”
   Cada item: {id, k:'cls'|'rac'|'ori', n, …campos, pods:[{n,d,t,c}]}
   ===================================================================== */
const CUK='arton_custom_v1';
let CU={items:[],d:null,msg:'',add:[]};
try{const j=JSON.parse(localStorage.getItem(CUK)||'null');if(j&&Array.isArray(j.items))CU.items=j.items.filter(x=>x&&x.n&&['cls','rac','ori'].includes(x.k))}catch(e){}
const cuSave=()=>{try{localStorage.setItem(CUK,JSON.stringify({items:CU.items}))}catch(e){toast('Não consegui salvar (armazenamento cheio ou bloqueado).')}};
const CU_ATR=[['for','For'],['des','Des'],['con','Con'],['int','Int'],['sab','Sab'],['car','Car']];
const CU_NOMES={cls:'Classe',rac:'Raça',ori:'Origem'};
const CU_TP={cls:[['ability','Habilidade de classe'],['classe','Poder de classe']],rac:[['racial','Habilidade racial']],ori:[['origem','Poder de origem']]};
const cuChave=(cat,o)=>cat=='pod'?[o.t,o.s,o.n].join('|'):o.n;

/* ---------- catálogo ---------- */
function cuLinhasNv(txt){
 const out=[];let seq=0;
 String(txt||'').split('\n').map(l=>l.trim()).filter(Boolean).forEach(l=>{
  const m=l.match(/^(\d{1,2})\s*[ºo°.]?\s*[:\-–)]\s*(.*)$/),n=m?+m[1]:++seq;if(m)seq=n;
  const t=(m?m[2]:l).trim();if(t&&n>=1&&n<=20)out.push([n,t])});
 return out.sort((a,b)=>a[0]-b[0])}
function cuEntradas(it){
 const f='Personalizado',pods=(it.pods||[]).filter(p=>p&&p.n&&String(p.n).trim()).map(p=>({n:String(p.n).trim(),t:p.t||CU_TP[it.k][0][0],s:it.n,e:'',c:Math.max(0,+p.c||0),d:String(p.d||'').trim(),f,cu:1}));
 let o;
 if(it.k=='cls'){o={n:it.n,pv:Math.max(0,+it.pv||0),pm:Math.max(0,+it.pm||0),np:Math.max(0,+it.np||0),in:it['in']||'',f,d:it.d||'',cu:1};
  if(it.v)o.v=it.v;const nv=cuLinhasNv(it.nv);if(nv.length)o.nv=nv}
 else if(it.k=='rac'){o={n:it.n,a:Object.fromEntries(CU_ATR.map(([k])=>[k,+(it.a&&it.a[k])||0])),f,d:it.d||'',cu:1}}
 else o={n:it.n,b:it.b||'',i:it.i||'',f,cu:1,...(it.r?{r:it.r}:{})};
 return [[it.k,o],...pods.map(p=>['pod',p])]}
function cuRemover(){
 for(const [cat,o] of CU.add){const a=CATALOGO[cat],i=a?a.indexOf(o):-1;if(i>=0)a.splice(i,1)}
 CU.add=[]}
function cuAplicar(){
 cuRemover();
 for(const it of CU.items){
  for(const [cat,o] of cuEntradas(it)){
   const a=CATALOGO[cat]=CATALOGO[cat]||[];
   if(a.some(x=>cuChave(cat,x)==cuChave(cat,o)))continue;
   a.push(o);CU.add.push([cat,o])}}
 for(const c of ['cls','rac','ori','pod'])if(CATALOGO[c])CATALOGO[c].sort((x,y)=>AZ(x.n,y.n));
 try{for(const k in CPI)delete CPI[k];POD_CONTA=null}catch(e){}}
function cuRefresh(){cuAplicar();try{if(view=='regras')rxRenderG();else if(view=='compendio')renderCompendio();else if(view=='fichas')renderFichas()}catch(e){}}
const cuExiste=(it)=>{const outros=new Set(CU.items.filter(x=>x.id!==it.id&&x.k==it.k).map(x=>x.n.toLowerCase()));
 const base=(CATALOGO[it.k]||[]).filter(o=>!o.cu).some(o=>norm(o.n)==norm(it.n));return base||outros.has(it.n.toLowerCase())};

/* ---------- cartão (aba Regras) ---------- */
function cuCardHTML(){
 const e=esc,lista=CU.items.map(it=>`<li><b>${e(it.n)}</b> <small class="mut2">${CU_NOMES[it.k]}${it.k=='cls'&&it.v?' · variante de '+e(it.v):''} · ${(it.pods||[]).filter(p=>p.n).length} habilidade(s)</small>
  <button class="mini" data-cu="edit" data-id="${e(it.id)}">✎ Editar</button><button class="mini" data-cu="del" data-id="${e(it.id)}">🗑 Excluir</button></li>`).join('');
 return `<div class="card mtc cuc"><h2>🛠️ Criador de conteúdo</h2>
 <p class="dica">Crie <b>classes</b>, <b>raças</b> e <b>origens</b> próprias, com suas habilidades. Elas aparecem no 📚 Compêndio (livro “Personalizado”) e nas listas de raça, origem e classe da ficha. Ficam salvas neste navegador; use Exportar/Importar para levar para outro aparelho ou compartilhar.</p>
 <div class="row"><button class="pri" data-cu="novo" data-k="cls">＋ Classe</button><button class="pri" data-cu="novo" data-k="rac">＋ Raça</button><button class="pri" data-cu="novo" data-k="ori">＋ Origem</button><button data-cu="exp">📤 Exportar</button><button data-cu="imp">📥 Importar</button><input type="file" id="cu-file" accept=".json,application/json" hidden></div>
 ${CU.msg?`<div class="rxo">${e(CU.msg)}</div>`:''}
 ${lista?`<ul class="ap cu-lista">${lista}</ul>`:'<p class="dica">Nada criado ainda.</p>'}
 ${cuFormHTML()}</div>`}
function cuFormHTML(){const d=CU.d;if(!d)return '';const e=esc,k=d.k;
 const campo=(l,ph,f,v,extra)=>`<label class="fld">${l}<input data-cuf="${f}" value="${e(v||'')}" placeholder="${e(ph||'')}" ${extra||''}></label>`;
 const area=(l,ph,f,v,r)=>`<label class="fld">${l}<textarea data-cuf="${f}" rows="${r||3}" placeholder="${e(ph||'')}">${e(v||'')}</textarea></label>`;
 let h=`<div class="cfg cu-form" style="margin-top:12px"><b>${d.salvo?'Editar':'Nova'} ${CU_NOMES[k].toLowerCase()}</b>`+campo('Nome','',"n",d.n,'maxlength="60"');
 if(k=='cls'){
  const bases=[...new Set((CATALOGO.cls||[]).filter(c=>!c.cu&&!c.v).map(c=>c.n))].sort((a,b)=>a.localeCompare(b,'pt'));
  h+=`<label class="fld">Variante de<select data-cuf="v"><option value="">— classe própria (não é variante) —</option>${bases.map(b=>`<option${b==d.v?' selected':''}>${e(b)}</option>`).join('')}</select></label>
  <div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr))">${campo('PV por nível','4','pv',d.pv,'type="number" min="0"')}${campo('PM por nível','4','pm',d.pm,'type="number" min="0"')}${campo('Perícias à escolha','2','np',d.np,'type="number" min="0"')}</div>
  <p class="dica">PV e PM por nível seguem o catálogo do livro (ex.: Guerreiro 5 PV e 3 PM; Arcanista 2 PV e 6 PM). No 1º nível a ficha dá 4× o PV por nível, mais a Constituição.</p>
  ${area('Perícias e proficiências','Luta (For) e Fortitude (Con), mais 2 a sua escolha entre … Proficiências: armas marciais e escudos.','in',d['in'],3)}
  ${area('Descrição','Conceito da classe…','d',d.d,3)}
  ${area('Tabela de níveis (uma linha por nível)','1: Habilidade A, Habilidade B\n2: Poder de classe\n3: Habilidade C','nv',d.nv,6)}`}
 else if(k=='rac'){
  h+=`<div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(70px,1fr))">${CU_ATR.map(([a,l])=>`<label class="fld">${l}<input type="number" step="1" data-cua="${a}" value="${+(d.a&&d.a[a])||0}"></label>`).join('')}</div>
  <p class="dica">Modificadores de atributo (use negativos para penalidades). Para “+1 em três atributos à escolha” e similares, descreva no texto.</p>
  ${area('Descrição','Aparência, cultura, traços…','d',d.d,3)}`}
 else{
  h+=area('Benefícios','Você é treinado em … e recebe o poder …','b',d.b,3)+campo('Itens iniciais','Um mapa, uma lanterna…','i',d.i)+campo('Região (opcional)','ex.: Deheon','r',d.r)}
 h+=`<div class="gh">Habilidades ${k=='ori'?'da origem':k=='rac'?'raciais':'e poderes'}</div>`+
  (d.pods||[]).map((p,i)=>`<div class="cu-pod"><div class="fgrid" style="grid-template-columns:2fr 1.3fr 70px"><input data-cup="${i}:n" value="${e(p.n||'')}" placeholder="Nome da habilidade" maxlength="60" aria-label="Nome da habilidade"><select data-cup="${i}:t" aria-label="Tipo">${CU_TP[k].map(([v,l])=>`<option value="${v}"${(p.t||CU_TP[k][0][0])==v?' selected':''}>${l}</option>`).join('')}</select><input type="number" min="0" data-cup="${i}:c" value="${+p.c||0}" title="Custo em PM" aria-label="Custo em PM" placeholder="PM"></div>
   <textarea data-cup="${i}:d" rows="2" placeholder="Texto da habilidade" aria-label="Texto da habilidade">${e(p.d||'')}</textarea><button type="button" class="mini" data-cu="rmpod" data-i="${i}">✕ Remover</button></div>`).join('')+
  `<div class="row"><button type="button" data-cu="addpod">＋ Habilidade</button></div>
  <div class="row"><button type="button" class="pri" data-cu="salvar">Salvar</button><button type="button" data-cu="cancel">Cancelar</button></div></div>`;
 return h}

/* ---------- eventos ---------- */
document.addEventListener('input',e=>{const el=e.target,D=CU.d;if(!D||!el.dataset)return;
 if(el.dataset.cuf!==undefined){D[el.dataset.cuf]=el.value}
 else if(el.dataset.cua!==undefined){D.a=D.a||{};D.a[el.dataset.cua]=+el.value||0}
 else if(el.dataset.cup!==undefined){const [i,f]=el.dataset.cup.split(':');const p=D.pods[+i];if(p)p[f]=el.value}});
document.addEventListener('change',e=>{const el=e.target;if(CU.d&&el.dataset&&el.dataset.cuf=='v')CU.d.v=el.value});
const cuNovo=k=>({id:uid(),k,n:'',v:'',pv:4,pm:3,np:2,'in':'',d:'',nv:'',a:{},b:'',i:'',r:'',pods:[],salvo:false});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cu]');if(!b)return;const a=b.dataset.cu,D=CU.d;CU.msg='';
 if(a=='novo'){CU.d=cuNovo(b.dataset.k)}
 else if(a=='edit'){const it=CU.items.find(x=>x.id==b.dataset.id);if(!it)return;CU.d=JSON.parse(JSON.stringify({...cuNovo(it.k),...it,salvo:true,pods:(it.pods||[]).map(p=>({...p}))}))}
 else if(a=='del'){const it=CU.items.find(x=>x.id==b.dataset.id);if(!it||!confirm('Excluir “'+it.n+'” e suas habilidades? Fichas que usam esse nome continuam com o texto, mas deixam de achar os dados no catálogo.'))return;CU.items=CU.items.filter(x=>x!==it);cuSave();if(CU.d&&CU.d.id==it.id)CU.d=null;cuRefresh();return}
 else if(a=='cancel'){CU.d=null}
 else if(a=='addpod'&&D){D.pods.push({n:'',t:CU_TP[D.k][0][0],c:0,d:''})}
 else if(a=='rmpod'&&D){D.pods.splice(+b.dataset.i,1)}
 else if(a=='salvar'&&D){
  D.n=String(D.n||'').trim();if(!D.n){toast('Dê um nome.');return}
  if(D.k=='cls'&&D.v&&norm(D.v)==norm(D.n)){toast('O nome precisa ser diferente da classe base.');return}
  if(cuExiste(D)){toast('Já existe '+CU_NOMES[D.k].toLowerCase()+' com esse nome no catálogo.');return}
  const nomes=D.pods.map(p=>String(p.n||'').trim().toLowerCase()).filter(Boolean);if(new Set(nomes).size<nomes.length){toast('Há habilidades com o mesmo nome.');return}
  const {salvo,...it}=D;it.pods=it.pods.filter(p=>String(p.n||'').trim());
  const i=CU.items.findIndex(x=>x.id==it.id);if(i>=0)CU.items[i]=it;else CU.items.push(it);
  CU.items.sort((x,y)=>AZ(x.n,y.n));cuSave();CU.d=null;CU.msg='“'+it.n+'” salvo(a). Procure no Compêndio, livro “Personalizado”.';cuRefresh();return}
 else if(a=='exp'){const blob=new Blob([JSON.stringify({arton_custom:1,items:CU.items},null,1)],{type:'application/json'}),u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download='conteudo-personalizado.json';document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);return}
 else if(a=='imp'){const fi=$('cu-file');if(fi){fi.value='';fi.click()}return}
 else return;
 try{rxRenderG()}catch(x){}});
document.addEventListener('change',e=>{const fi=e.target;if(!fi||fi.id!='cu-file'||!fi.files||!fi.files[0])return;
 fi.files[0].text().then(t=>{const j=JSON.parse(t);if(!j||!Array.isArray(j.items))throw 0;
  let n=0;for(const it of j.items){if(!it||!it.n||!['cls','rac','ori'].includes(it.k))continue;
   const x={...it,id:uid(),pods:Array.isArray(it.pods)?it.pods:[]};if(cuExiste(x)||CU.items.some(y=>y.k==x.k&&y.n.toLowerCase()==x.n.toLowerCase()))continue;CU.items.push(x);n++}
  CU.items.sort((x,y)=>AZ(x.n,y.n));cuSave();CU.msg=n?n+' item(ns) importado(s).':'Nada novo para importar (nomes repetidos?).';cuRefresh()}).catch(()=>{CU.msg='Arquivo inválido.';try{rxRenderG()}catch(x){}})});

cuAplicar();
