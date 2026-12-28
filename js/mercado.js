/* =====================================================================
   GUIA DE ARTON PARA MULTIVERSOS — loja + carrinho com ajustes + compra para a ficha
   (ITEMS, BOOKS, $, pdf, pdfFiles vêm do bloco de dados acima)
   ===================================================================== */
const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const T=v=>v==null?'sem preço':'T$ '+v.toLocaleString('pt-BR',{maximumFractionDigits:2});
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const M=n=>Math.round(n*10)/10;                 // arredonda a 0,1 T$ (1 TC)
const key=i=>i.b+'|'+i.c+'|'+i.n, byKey=Object.fromEntries(ITEMS.map(i=>[key(i),i]));
const UNITS=[['-%','Desconto %'],['-$','Desconto T$'],['+%','Acréscimo %'],['+$','Acréscimo T$']];
const uopts=sel=>UNITS.map(([v,l])=>`<option value="${v}"${v==sel?' selected':''}>${l}</option>`).join('');

/* ---------- estado do carrinho (com migração do formato antigo) ---------- */
let cart={}, gadj={d:{u:'%',v:''},a:{u:'%',v:''}}, buyerId='', autoEquip=true;
try{
  const s=JSON.parse(localStorage.getItem('arton')||'null');
  if(s){
    for(let [k,e] of Object.entries(s.cart||{})){if(k.startsWith('B|'))k='J|'+k.slice(2);cart[k]=typeof e=='number'?{q:e,a:{u:'-%',v:''}}:{q:e.q||1,a:e.a||{u:'-%',v:''}};}
    if(s.gadj) gadj=s.gadj;
    else if(s.disc) gadj.d={u:s.disc.tipo=='val'?'$':'%',v:s.disc.v||''};   // desconto antigo
    buyerId=s.buyer||''; autoEquip=s.autoEquip!==false;
  }
}catch(e){}
function saveCart(){try{localStorage.setItem('arton',JSON.stringify({cart,gadj,buyer:buyerId,autoEquip}))}catch(e){}}

/* ---------- filtros e lista ---------- */
const GRUPOS=[['⚔️','Armas',c=>/^(Armas|Munições)/.test(c)&&!/mágicas/.test(c)],['🛡️','Proteção',c=>/^(Armaduras|Escudos)/.test(c)&&!/mágicos/.test(c)],['✨','Mágicos',c=>/mágic|Artefatos/.test(c)],['⚗️','Alquímicos',c=>/^Alquímicos/.test(c)],['🍖','Alimentação',c=>/^Alimentação/.test(c)],['🐎','Animais e veículos',c=>/^(Animais|Veículos)/.test(c)],['🏰','Bases e serviços',c=>/^(Bases|Mobílias|Serviços)/.test(c)],['🎒','Equipamentos',c=>true]];
const grupo=c=>GRUPOS.find(g=>g[2](c));let gAtual='';
/* filtros dependentes: livro, categoria e grupo só listam o que ainda tem itens com os outros filtros */
function mfFacetas(){
 const b=$('fb').value,c=$('fc').value,g=gAtual;
 const livros=new Set(ITEMS.filter(i=>(!c||i.c==c)&&(!g||grupo(i.c)[1]==g)).map(i=>i.b));
 $('fb').innerHTML='<option value="">Todos os livros</option>'+Object.entries(BOOKS).filter(([k])=>livros.has(k)||k==b).map(([k,x])=>`<option value="${k}"${k==b?' selected':''}>${x.nome}</option>`).join('');
 const cats=[...new Set(ITEMS.filter(i=>(!b||i.b==b)&&(!g||grupo(i.c)[1]==g)).map(i=>i.c))];if(c&&!cats.includes(c))cats.push(c);
 $('fc').innerHTML='<option value="">Todas as categorias'+(g?' de '+g.toLowerCase():'')+'</option>'+cats.sort((x,y)=>x.localeCompare(y,'pt',AZO)).map(x=>`<option${x==c?' selected':''}>${x}</option>`).join('')}
function chips(){const b=$('fb').value,tem=new Set(ITEMS.filter(i=>!b||i.b==b).map(i=>grupo(i.c)[1]));$('chips').innerHTML=[['🌎',''],...GRUPOS].filter(g=>!g[1]||tem.has(g[1])||g[1]==gAtual).map(g=>`<button data-g="${g[1]}" aria-pressed="${gAtual==g[1]}">${g[0]} ${g[1]||'Tudo'}</button>`).join('')}
const tags=i=>Object.entries(i.s).map(([a,v])=>`<span><b>${a}</b> ${v=='*'?'0 acoplado / 1 solto':v.replace('.',',')}</span>`).join('');
const cab=i=>`<div class="cab"><div class="ico" aria-hidden="true">${grupo(i.c)[0]}</div><div><div class="nome">${esc(i.n)}</div><div class="mut">${i.c}</div></div></div>`;
const onde=i=>/^(DB|V$)/.test(i.b)?`${BOOKS[i.b].nome} · p. ${i.t}`:`${BOOKS[i.b].nome} · tabela p. ${i.t}${i.d?' · descrição p. '+i.d:''}`;
const gIdx=i=>{const k=GRUPOS.indexOf(grupo(i.c));return k<0?99:k};
let res=[],lim=60;
function list(){const q=norm($('q').value.trim()),b=$('fb').value,c=$('fc').value,o=$('ord').value;
 res=ITEMS.filter(i=>norm(i.n).includes(q)&&(!b||i.b==b)&&(!c||i.c==c)&&(!gAtual||grupo(i.c)[1]==gAtual)).sort((x,y)=>o=='c'?(gIdx(x)-gIdx(y))||AZ(x.c,y.c)||AZ(x.n,y.n):o=='n'?AZ(x.n,y.n):o=='a'?(x.p??Infinity)-(y.p??Infinity):(y.p??-1)-(x.p??-1));lim=60;draw()}
function draw(){$('cont').textContent=res.length+' de '+ITEMS.length+' itens';
 const LV={H:'Heróis',D:'Deuses',A:'Ameaças',J:'Jogo do Ano',V:'Vectora'};
 const porCat=$('ord').value=='c';let ult=null,cnt={};if(porCat)res.forEach(i=>cnt[i.c]=(cnt[i.c]||0)+1);
 $('lista').innerHTML=res.slice(0,lim).map((i,n)=>(porCat&&i.c!==ult?(ult=i.c,`<h3 class="cabg">${grupo(i.c)?grupo(i.c)[0]+' ':''}${esc(i.c)} <small>${cnt[i.c]}</small></h3>`):'')+`<article class="item" data-g="${grupo(i.c)[1]}" style="--d:${(n%12)*35}ms"><span class="livro">${LV[i.b]||(/^DB/.test(i.b)?'DB '+i.b.slice(2):BOOKS[i.b].nome)}</span>${cab(i)}<div class="preco">${T(i.p)}</div><div class="tags">${tags(i)}</div>${i.txt?`<p class="resumo">${esc(i.txt.replace(/\n/g,' '))}</p>`:''}<div class="mut">${onde(i)}</div>
 <div class="rod"><button class="pri" data-add="${esc(key(i))}">+ Carrinho</button><button data-addf="${esc(key(i))}" title="Adicionar o item direto na ficha, sem cobrar">+ Ficha</button><button data-ler="${esc(key(i))}">${i.txt?'📖 Ficha':'Ficha'}</button></div></article>`).join('')||'<p class="mut" style="grid-column:1/-1;text-align:center;padding:60px 0;font-size:16px">🕯️ Nenhum item encontrado nas prateleiras.</p>'}
addEventListener('scroll',()=>{if(view=='mercado'&&lim<res.length&&innerHeight+scrollY>document.body.offsetHeight-600){lim+=60;draw()}});
function fichaItem(k){const i=byKey[k];$('ficha').style.setProperty('--gc',getComputedStyle(document.querySelector(`.item[data-g="${grupo(i.c)[1]}"]`)||document.body).getPropertyValue('--gc')||'');const p=(i.d||i.t)-BOOKS[i.b].off,u=!i.lp&&pdf[i.b]&&pdf[i.b]+'#page='+p;
 $('ficha').innerHTML=`<div class="topo">${cab(i)}<button data-fechar>✕</button></div><div class="topo"><span class="preco">${T(i.p)}</span><button class="pri" data-add="${esc(k)}">+ Carrinho</button><button data-addf="${esc(k)}" title="Adicionar o item direto na ficha, sem cobrar">+ Ficha</button></div><div class="tags">${tags(i)}</div><p class="mut">${onde(i)}</p>`+
 (i.txt?`<div class="texto-desc">${esc(i.txt)}</div>`:'')+
 (u?`<a href="${u}" target="_blank" style="color:var(--ac)">Abrir página no PDF</a><iframe src="${u}" title="Página do livro"></iframe>`:(!i.txt?`<p>Para ver a descrição original, selecione seu PDF de <b>${BOOKS[i.b].nome}</b>:</p><input type="file" accept="application/pdf" data-pdf="${i.b}" data-item="${esc(k)}">`:''));
 if(!$('ficha').open)$('ficha').showModal()}
let tt,toastEl;function toast(m,undo){const t=toastEl=toastEl||$('toast');   /* guarda a referência: a janela onde o aviso está pode ser removida */
 const host=document.querySelector('dialog[open]:last-of-type')||document.body;host.append(t);t.textContent=m;
 if(undo){const b=document.createElement('button');b.className='undo';b.textContent='Desfazer';b.onclick=()=>{undo();t.classList.remove('on')};t.append(b)}
 t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),undo?5000:1800)}

/* ---------- cálculo do carrinho ---------- */
const adjAmt=(base,u,v)=>{v=Math.max(0,parseFloat(v)||0);return (u[0]=='-'?-1:1)*(u[1]=='%'?base*v/100:v)};
function calc(){
 const L=[];let bruto=0,aj=0,sub=0;
 for(const [k,e] of Object.entries(cart)){const i=byKey[k];if(!i)continue;
  const base=M((i.p||0)*e.q);let dl=M(adjAmt(base,e.a.u,e.a.v));if(dl<0)dl=Math.max(dl,-base);
  const tot=M(base+dl);L.push({k,i,q:e.q,base,delta:dl,tot});bruto+=base;aj+=dl;sub+=tot}
 sub=M(sub);
 const dv=Math.max(0,parseFloat(gadj.d.v)||0),av=Math.max(0,parseFloat(gadj.a.v)||0);
 const d=Math.min(sub,M(gadj.d.u=='%'?sub*Math.min(dv,100)/100:dv));
 const a=M(gadj.a.u=='%'?sub*av/100:av);
 return {L,bruto:M(bruto),aj:M(aj),sub,d,a,tot:M(Math.max(0,sub-d+a))};
}
const sg=(n,pre='T$ ')=>(n<0?'− ':'+ ')+pre+Math.abs(n).toLocaleString('pt-BR',{maximumFractionDigits:2});
function drawCart(){
 const c=calc();
 $('cart').innerHTML=c.L.map(l=>{const e=cart[l.k],i=l.i;return `<div class="linha"><div class="top"><span>${esc(i.n)}</span><span class="preco">${l.delta?`<span class="velho">${T(l.base)}</span>`:''}${i.p==null&&!l.delta?'sem preço':T(l.tot)}</span></div>
 <div class="qt"><button data-q="${esc(l.k)}" data-v="-1" aria-label="Diminuir">−</button><input type="number" min="1" value="${l.q}" data-qtd="${esc(l.k)}" aria-label="Quantidade"><button data-q="${esc(l.k)}" data-v="1" aria-label="Aumentar">+</button><small>× ${T(i.p)}</small><button data-rm="${esc(l.k)}" aria-label="Remover" style="margin-left:auto">🗑</button></div>
 <div class="ajl"><select data-lu="${esc(l.k)}" aria-label="Tipo de ajuste do item">${uopts(e.a.u)}</select><input type="number" min="0" step="any" placeholder="0" value="${esc(e.a.v)}" data-lv="${esc(l.k)}" aria-label="Valor do ajuste do item">${l.delta?`<small class="${l.delta>0?'pos':'neg'}">${sg(l.delta)}</small>`:''}</div></div>`}).join('')||'<p class="mut">Vazio.</p>';
 totals();
}
function totals(){
 const a=$('abrir');a.classList.remove('bump');void a.offsetWidth;a.classList.add('bump');const c=calc();
 $('sub0').textContent=T(c.bruto);$('ajit').textContent=c.aj?sg(c.aj):'—';$('sub').textContent=T(c.sub);
 $('des').textContent=c.d?'− '+T(c.d):'—';$('acr').textContent=c.a?'+ '+T(c.a):'—';$('total').textContent=T(c.tot);
 $('abrir').textContent='🛒 '+c.L.reduce((n,l)=>n+l.q,0)+' · '+T(c.tot);
 $('gdu').innerHTML=`<option value="%"${gadj.d.u=='%'?' selected':''}>%</option><option value="$"${gadj.d.u=='$'?' selected':''}>T$</option>`;
 $('gau').innerHTML=`<option value="%"${gadj.a.u=='%'?' selected':''}>%</option><option value="$"${gadj.a.u=='$'?' selected':''}>T$</option>`;
 compraUI(c);saveCart();
}
function compraUI(c){
 const fs=FX.fichas.filter(f=>!ehNuvem(f)||NVMETA[f.id].edit);
 $('comprador').innerHTML=(fs.length?'':'<option value="">— nenhuma ficha criada —</option>')+fs.map(f=>`<option value="${f.id}"${f.id==buyerId?' selected':''}>${esc((f.pasta?caminhoPasta(f.pasta)+' › ':'')+(f.nome||'Sem nome'))}</option>`).join('')+'<option value="__nova">＋ Criar nova ficha…</option>';
 if(!fs.find(f=>f.id==buyerId)&&fs.length){buyerId=FX.ativa&&fs.find(f=>f.id==FX.ativa)?FX.ativa:fs[0].id;$('comprador').value=buyerId}
 const f=fs.find(f=>f.id==buyerId),cost=Math.round(c.tot*10);let msg='',ok=false;
 if(!f){$('saldo').textContent='Nenhuma ficha selecionada';msg='Crie ou escolha uma ficha para comprar.'}
 else{const w=walletC(f.din);$('saldo').innerHTML=`<span>Saldo <b>${T(w/10)}</b></span><span>Após a compra <b>${T((w-cost)/10)}</b></span>`;
  if(!c.L.length)msg='Carrinho vazio.';else if(cost>w)msg=`Saldo insuficiente — faltam ${T((cost-w)/10)}.`;else ok=true}
 $('saldo').className='saldo';$('aviso').textContent=msg;$('comprar').disabled=!ok;$('autoeq').checked=autoEquip;
}

/* adiciona o item direto no inventário (sem cobrar, sem passar pelo carrinho); com mais de uma ficha, pergunta qual */
const fichasEditaveis=()=>FX.fichas.filter(f=>!ehNuvem(f)||NVMETA[f.id].edit);
function adicionarNaFicha(k){
 const i=byKey[k];if(!i)return;
 const fs=fichasEditaveis();
 if(!fs.length)return toast('Crie uma ficha para receber o item');
 if(fs.length==1)return enviarParaFicha(k,fs[0].id);
 let dl=$('escficha');
 if(!dl){dl=document.createElement('dialog');dl.id='escficha';dl.style.cssText='width:min(420px,calc(100% - 24px));max-height:85vh;overflow:auto;border-radius:16px';document.body.append(dl)}
 const atual=(fs.find(f=>f.id==buyerId)||fs.find(f=>f.id==FX.ativa)||fs[0]).id;
 dl.innerHTML=`<div class="topo"><h3>Enviar ${esc(i.n)} para…</h3><button data-fechar>✕</button></div><div style="display:grid;gap:8px;margin-top:10px">${fs.map(f=>`<button${f.id==atual?' class="pri" autofocus':''} data-para="${esc(String(f.id))}" data-item="${esc(k)}">${esc(f.nome||'Ficha sem nome')}</button>`).join('')}</div>`;
 dl.showModal()}
function enviarParaFicha(k,id){
 const i=byKey[k],f=fichasEditaveis().find(f=>f.id==id);
 if(!i||!f)return toast('Essa ficha não está mais disponível');
 const novos=addInv(f,i,1);if(autoEquip)autoEquipar(f,novos);
 save();if(view=='fichas')renderFichas();
 toast(`${i.n} adicionado a ${f.nome||'a ficha'}`)}

/* ---------- eventos do mercado ---------- */
document.addEventListener('click',e=>{const el=e.target.closest('button')||e.target,d=el.dataset;
 if(d.add){const k=d.add;cart[k]??={q:0,a:{u:'-%',v:''}};cart[k].q++;drawCart();toast(byKey[k].n+' no carrinho')}
 if(d.addf)adicionarNaFicha(d.addf);
 if(d.para){el.closest('dialog').close();enviarParaFicha(d.item,d.para)}
 if(d.rm){delete cart[d.rm];drawCart()}
 if(d.q){cart[d.q].q=Math.max(1,cart[d.q].q+ +d.v);drawCart()}
 if(d.ler)fichaItem(d.ler);
 if(d.g!==undefined&&el.closest('#chips')){gAtual=d.g;$('fc').value='';mfFacetas();chips();list()}
 if(d.nav)go(d.nav);
 if('fechar' in d||el.tagName=='DIALOG'&&(e.offsetX<0||e.offsetX>el.offsetWidth||e.offsetY<0||e.offsetY>el.offsetHeight))el.closest('dialog').close()});
document.addEventListener('change',e=>{const d=e.target.dataset;if(d.pdf&&e.target.files[0]){pdf[d.pdf]=URL.createObjectURL(e.target.files[0]);pdfFiles[d.pdf]=e.target.files[0];fichaItem(d.item)}});
$('abrir').onclick=()=>{drawCart();$('gaveta').showModal()};
$('tema').onclick=()=>{const r=document.documentElement,esc_=r.dataset.theme?r.dataset.theme=='dark':matchMedia('(prefers-color-scheme: dark)').matches;r.dataset.theme=esc_?'light':'dark'};
$('cart').addEventListener('change',e=>{const d=e.target.dataset;
 if(d.qtd){cart[d.qtd].q=Math.max(1,parseInt(e.target.value)||1);drawCart()}
 if(d.lu){cart[d.lu].a.u=e.target.value;drawCart()}
 if(d.lv){cart[d.lv].a.v=e.target.value;drawCart()}});
$('cart').addEventListener('input',e=>{if(e.target.dataset.lv){cart[e.target.dataset.lv].a.v=e.target.value;totals()}});   // totais ao vivo sem perder o foco
$('gdv').value=gadj.d.v;$('gav').value=gadj.a.v;
$('gdv').oninput=()=>{gadj.d.v=$('gdv').value;totals()};$('gav').oninput=()=>{gadj.a.v=$('gav').value;totals()};
$('gdu').onchange=()=>{gadj.d.u=$('gdu').value;totals()};$('gau').onchange=()=>{gadj.a.u=$('gau').value;totals()};
$('limpar').onclick=()=>{cart={};gadj={d:{u:'%',v:''},a:{u:'%',v:''}};$('gdv').value=$('gav').value='';drawCart()};
$('autoeq').onchange=()=>{autoEquip=$('autoeq').checked;saveCart()};
$('comprador').onchange=()=>{const v=$('comprador').value;if(v=='__nova'){const f=novaFicha();buyerId=f.id}else buyerId=v;compraUI(calc());saveCart()};
$('copiar').onclick=()=>{const c=calc(),t=c.L.map(l=>`${l.q}x ${l.i.n} — ${T(l.i.p==null&&!l.delta?null:l.tot)}${l.delta?` (ajuste ${sg(l.delta)})`:''}`).join('\n')+`\nSubtotal: ${T(c.sub)}\nDesconto: ${T(c.d)}\nAcréscimo: ${T(c.a)}\nTotal: ${T(c.tot)}`;
 navigator.clipboard.writeText(t).then(()=>{$('copiar').textContent='Copiado!';setTimeout(()=>$('copiar').textContent='Copiar lista',1500)},()=>prompt('Copie:',t))};
$('comprar').onclick=()=>comprar();
$('vista').onclick=()=>{const c=$('lista').classList.toggle('compacta');$('vista').textContent=c?'▦ Cards':'☰ Compacto'};
document.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.item');if(c){const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')}});
document.addEventListener('keydown',e=>{if(e.key=='/'&&(view=='mercado'||view=='compendio')&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();(view=='mercado'?$('q'):$('cq')).focus()}});
['q','fb','fc','ord'].forEach(id=>$(id).oninput=()=>{
 if(id=='fc'){if($('fc').value)gAtual='';mfFacetas();chips()}
 else if(id=='fb'){const b=$('fb').value;if(gAtual&&b&&!ITEMS.some(i=>i.b==b&&grupo(i.c)[1]==gAtual))gAtual='';if($('fc').value&&b&&!ITEMS.some(i=>i.b==b&&i.c==$('fc').value))$('fc').value='';mfFacetas();chips()}
 list()});

/* ---------- navegação Mercado / Fichas ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-ir],[data-clica]');if(!b)return;if(b.dataset.ir)go(b.dataset.ir);else $(b.dataset.clica).click()});
let view='mercado';
function go(v){view=v;document.body.dataset.view=v;$('v-inicio').hidden=v!='inicio';$('v-mercado').hidden=v!='mercado';$('v-compendio').hidden=v!='compendio';$('v-fichas').hidden=v!='fichas';$('v-regras').hidden=v!='regras';$('v-ameacas').hidden=v!='ameacas';if($('v-deuses'))$('v-deuses').hidden=v!='deuses';$('v-campanhas').hidden=v!='campanhas';$('v-calendario').hidden=v!='calendario';
 document.querySelectorAll('#nav button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.nav==v));
 if(v=='fichas'){renderFichas()}else if(v=='campanhas'){if(typeof nvRender=='function')nvRender()}else if(v=='compendio')renderCompendio();else if(v=='regras')rxRenderG();else if(v=='ameacas')amxRender();else if(v=='deuses'&&typeof dmRender=='function')dmRender();else if(v=='mercado')draw();else if(v=='inicio'&&typeof inRender=='function')inRender();else if(v=='calendario'&&typeof calRender=='function')calRender();
 try{history.replaceState(null,'','#'+v)}catch(e){}scrollTo(0,0)}
