/* =====================================================================
   GERAR POÇÕES E PERGAMINHOS — transforma linhas do tesouro e itens de origem em itens do inventário.
   · GER.pocao(linha)     linha da tabela de tesouro (TT.poc): [d%, nome, preço, livro, página] → item "Poção de …"
                          (com a magia do catálogo e os aprimoramentos já marcados, para o botão 🧪 Beber funcionar).
   · GER.pergaminho(mag)  pergaminho de uma magia do catálogo (preço T$ 30 × PM²).
   · 🛡️ Escudo do Mestre: cada poção e item diverso sorteado no tesouro ganha um botão ➕ que põe o item numa ficha.
   · 🎁 Origem: origens cujos itens iniciais têm poção ou pergaminho ganham o botão “Receber itens”, que deixa
     escolher as magias (“três pergaminhos de magias arcanas de 1º círculo à sua escolha”) e põe tudo no inventário.
   · 🎒 Bandoleira de poções / Organizador de pergaminhos: vestidos, sacar poções e itens alquímicos / pergaminhos
     é ação livre. GER.saque(f,tipo) diz o custo do saque e é citado no registro ao usar o item.
   Carregar DEPOIS de pergpoc.js e consumiveis.js.
   ===================================================================== */
const GER=(()=>{
 const nm=s=>norm(String(s||'')).replace(/\s+/g,' ').trim();
 const mags=()=>{try{return CAT().mag||[]}catch(e){return[]}};
 const achaMag=n=>mags().find(x=>nm(x.n)==nm(n));
 const custo=a=>{const m=String(a).match(/^\s*([+\-–−]?\d+)\s*PM/i);return m?parseInt(m[1].replace(/[–−]/,'-')):0};
 const corpo=a=>String(a).replace(/^[^:]*:\s*/,'');
 const PARADA=new Set('para sobre como mais menos valor bonus aumentar aumenta muda mudar dado dados pontos tipo sendo role atributo afetado'.split(' '));
 const toks=s=>[...new Set(nm(s).replace(/[^a-z0-9+ ]/g,' ').split(/\s+/).filter(w=>(w.length>=4&&!PARADA.has(w))||/^\+?\d/.test(w)))];
 const ordinal=m=>m?(m.ci||m.c):0;

 /* aprimoramentos citados no nome da poção: confere o resultado com o preço da tabela (T$ 30 × PM²) */
 function aprimoramentos(mag,par,preco){
  const out={apl:[],ok:true,aprox:false},ap=mag.ap||[],alvo=preco?Math.round(Math.sqrt(preco/30)):0;
  const cura=par.match(/^(\d+)d\d+\+\d+\s*PV/i);
  if(cura&&ap.length&&/aument[ao]\s+a\s+cura/i.test(ap[0])&&+cura[1]>2)out.apl.push({i:0,n:+cura[1]-2});
  const mp=par.match(/aprimoramentos?\s+para\s+(.*)$/i);
  if(mp){
   const texto=mp[1].split(';')[0];
   for(const pt of texto.split(/,|\se\s/).map(s=>s.trim()).filter(Boolean)){
    const T=toks(pt);if(!T.length)continue;let best=-1,bs=0;
    ap.forEach((a,i)=>{const n=nm(corpo(a)),s=T.filter(t=>n.includes(t)).length;if(s>bs){bs=s;best=i}});
    if(best>=0&&bs>=Math.max(1,Math.ceil(T.length/2))&&!out.apl.some(x=>x.i==best))out.apl.push({i:best,n:1})}
   let soma=out.apl.reduce((a,x)=>a+custo(ap[x.i])*x.n,0);
   if(alvo&&mag.c+soma<alvo){
    const dif=alvo-mag.c-soma,T=toks(texto);
    const cand=ap.map((a,i)=>({i,c:custo(a),s:T.filter(t=>nm(corpo(a)).includes(t)).length,au:/aument/.test(nm(a))}))
     .filter(x=>x.c>0&&dif%x.c==0&&(x.au||x.s>0)).sort((a,b)=>(b.s-a.s)||(b.au-a.au)||(a.i-b.i));
    if(cand.length){const c=cand[0],ex=out.apl.find(x=>x.i==c.i);if(ex)ex.n+=dif/c.c;else out.apl.push({i:c.i,n:dif/c.c})}}
   const fim=mag.c+out.apl.reduce((a,x)=>a+custo(ap[x.i])*x.n,0);
   out.ok=!alvo||fim==alvo;out.aprox=!out.ok;out.texto=texto}
  return out}

 const pmDe=(mag,apl)=>Math.max(1,(+mag.c||1)+(apl||[]).reduce((a,x)=>a+custo(x.t)*x.n,0));
 const livroTxt=l=>l&&l[3]&&l[3]!='T'?` [${l[3]}${l[4]?' p. '+l[4]:''}]`:'';

 /* item de poção ou pergaminho de uma magia do catálogo; apl = [{t:texto do aprimoramento, n:vezes}] */
 function magItem(tipo,mag,o){
  o=o||{};const poc=tipo=='pocao',apl=o.apl||[],pm=pmDe(mag,apl),preco=o.preco!=null?o.preco:30*pm**2;
  const apTxt=apl.map(a=>(a.n>1?'×'+a.n+' ':'')+String(a.t).replace(/\.\s*$/,''));
  return {id:uid(),k:'fab|'+tipo+'|'+mag.n,n:(poc?'Poção de ':'Pergaminho de ')+mag.n+(o.sufixo?' ('+o.sufixo+')':''),c:'Itens mágicos',tipo:'item',q:1,esp:.5,p:preco,eq:false,car:true,
   apl:apl.map(a=>({t:a.t,n:a.n})),
   d:`${poc?'Poção':'Pergaminho'} de ${mag.n} (${mag.ci}º círculo, ${pm} PM). ${poc?'Beber':'Ler'} aplica a magia como se você a lançasse. Uso único.`
    +(apTxt.length?' Aprimoramentos: '+apTxt.join(' | ')+'.':'')+(o.nota?' '+o.nota:'')}}

 /* linha do tesouro → item */
 function pocao(linha){
  const nome=String(linha[1]||''),preco=+linha[2]||0,m=nome.match(/^(.+?)\s*(?:\((.*)\))?$/),base=(m?m[1]:nome).trim(),par=(m&&m[2]||'').trim();
  const mag=achaMag(base),liv=livroTxt(linha),forma=/(^|;\s*)(óleo|granada)/i.exec(par);
  if(!mag){
   return {id:uid(),k:'manual|'+uid(),n:'Poção de '+nome,c:'Itens mágicos',tipo:'item',q:1,esp:.5,p:preco||null,eq:false,car:true,
    d:`Poção de ${nome}${liv}. Beber aplica a magia como se você a lançasse. Uso único. (Magia fora do catálogo: aplique o efeito pela descrição do livro.)`}}
  const r=aprimoramentos(mag,par,preco),apl=r.apl.map(x=>({t:String(mag.ap[x.i]).trim(),n:x.n}));
  const suf=[forma?forma[2].toLowerCase():'',/^\d+d\d+\+\d+/.test(par)?par:'',r.texto||/aprimoramento/i.test(par)?'aprimorada':''].filter(Boolean).join(', ');
  const nota=(r.aprox?`⚠️ Aprimoramentos do livro: ${r.texto} — confira e ajuste ao usar. `:'')+liv.trim();
  return magItem('pocao',mag,{apl,preco:preco||undefined,sufixo:suf,nota:nota.trim()})}
 const pergaminho=(mag,apl)=>magItem('perg',typeof mag=='string'?achaMag(mag):mag,{apl});

 /* ---------- quem pode receber ---------- */
 const editaveis=()=>(typeof FX!='undefined'?FX.fichas:[]).filter(f=>{try{return !(typeof ehNuvem=='function'&&ehNuvem(f)&&typeof NVMETA=='object'&&NVMETA[f.id]&&!NVMETA[f.id].edit)}catch(e){return true}});
 function dar(f,it){guardarItem(f,it);save();try{if(f===cur())renderFichas()}catch(e){}}
 function janela(titulo,corpoHTML,ok){
  let d=document.getElementById('ger-dlg');if(d)d.remove();
  d=document.createElement('dialog');d.id='ger-dlg';d.className='card';d.style.cssText='max-width:min(92vw,520px);padding:14px';
  d.innerHTML=`<h3 style="margin-top:0">${titulo}</h3><div class="ger-c">${corpoHTML}</div><div class="row" style="margin-top:10px">${ok?'<button type="button" class="pri" data-gerok>Adicionar</button>':''}<button type="button" data-gerx>Fechar</button></div>`;
  document.body.appendChild(d);
  d.addEventListener('click',e=>{if(e.target.closest('[data-gerx]')){d.close();return}if(ok&&e.target.closest('[data-gerok]')){if(ok(d)!==false)d.close()}});
  d.addEventListener('close',()=>d.remove());
  try{d.showModal()}catch(e){d.setAttribute('open','')}return d}
 function pedeFicha(rotulo,cb){
  const L=editaveis();if(!L.length){toast('Crie ou abra uma ficha para receber o item.');return}
  if(L.length==1){cb(L[0]);return}
  const atual=typeof cur=='function'?cur():null;
  const d=janela('Para qual ficha? <small class="mut2">'+esc(rotulo)+'</small>',L.map(f=>`<div><button type="button" class="${f===atual?'pri':'btn'}" data-gerf="${esc(String(f.id))}">${esc(f.nome||'(sem nome)')}${f===atual?' · aberta':''}</button></div>`).join(''));
  d.addEventListener('click',e=>{const b=e.target.closest('[data-gerf]');if(!b)return;const f=L.find(x=>String(x.id)==b.dataset.gerf);if(f){d.close();cb(f)}})}

 /* ---------- tesouro: botão ➕ ---------- */
 const botao=(k,dado,rot)=>` <button type="button" class="mini" data-ger="${k}" data-d="${esc(JSON.stringify(dado))}" title="Colocar na ficha como item do inventário">➕ ${esc(rot)}</button>`;
 function daLinha(k,dado){
  if(k=='poc'){const it=pocao(dado);return {it,rot:it.n}}
  const i=(typeof ITEMS!='undefined'?ITEMS:[]).find(x=>nm(x.n)==nm(dado));return i?{i,rot:i.n}:null}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-ger]');if(!b)return;
  let dado;try{dado=JSON.parse(b.dataset.d)}catch(x){return}
  const r=daLinha(b.dataset.ger,dado);if(!r){toast('Item fora do catálogo.');return}
  pedeFicha(r.rot,f=>{if(r.it)dar(f,r.it);else{addInv(f,r.i,1);save();try{if(f===cur())renderFichas()}catch(x){}}
   toast(`${r.rot} → ${f.nome||'ficha'}`);b.textContent='✓ '+b.textContent.replace(/^[➕✓]\s*/,'');b.disabled=true})});

 /* ---------- origens: poção/pergaminho nos itens iniciais ---------- */
 const NUM={um:1,uma:1,dois:2,duas:2,tres:3,três:3,quatro:4,cinco:5};
 const TRAD={arcana:['arc','uni'],arcanas:['arc','uni'],divina:['div','uni'],divinas:['div','uni']};
 function pedacos(s){const L=[];let n=0,a='';for(const c of String(s||'')){if(c=='(')n++;if(c==')')n=Math.max(0,n-1);if((c==','||c==';')&&!n){L.push(a);a=''}else a+=c}L.push(a);return L.map(x=>x.trim().replace(/\.$/,'')).filter(Boolean)}
 /* [{tipo:'pocao'|'perg'|'item'|'nota', q, mag?, trad?, ci?, escolha?, item?, txt}] */
 function plano(o){
  const P=[];
  for(const p of pedacos(o&&o.i)){
   let q=1,t=p;const mx=t.match(/\s+x\s*(\d+)$/i);if(mx){q=+mx[1];t=t.replace(/\s+x\s*\d+$/i,'')}
   const mw=t.match(/^(\S+)\s+(pergaminhos?|poç(?:ão|ões)|pocao|pocoes)\b/i);
   if(mw&&NUM[nm(mw[1])]){q=NUM[nm(mw[1])];t=t.slice(mw[1].length).trim()}
   if(/^pergaminhos?\b/i.test(t)||/^poç(ão|ões)\b|^poc(ao|oes)\b/i.test(t)){
    const tipo=/^perg/i.test(t)?'perg':'pocao',ci=(t.match(/(\d+)\s*[ºo°]?\s*c[ií]rculo/i)||[])[1],tr=(t.match(/\b(arcanas?|divinas?)\b/i)||[])[1];
    const fixa=t.match(/^(?:poç(?:ão|ões)|poc(?:ao|oes)|pergaminhos?)\s+(?:de|do|da)\s+(.+)$/i);
    const mag=fixa&&!/c[ií]rculo/i.test(fixa[1])?achaMag(fixa[1]):null;
    if(mag)P.push({tipo,q,mag,txt:p});
    else if(ci)P.push({tipo,q,ci:+ci,trad:TRAD[nm(tr||'')]||null,escolha:true,txt:p});
    else P.push({tipo:'nota',q,txt:p});
    continue}
   const i=(typeof ITEMS!='undefined'?ITEMS:[]).find(x=>nm(x.n)==nm(t));
   P.push(i?{tipo:'item',q,item:i,txt:p}:{tipo:'nota',q,txt:p})}
  return P}
 const temItens=o=>!!o&&/poç(ão|ões)|pocao|pergaminho/i.test(o.i||'');
 const opcoes=(ci,trad)=>mags().filter(m=>(+m.ci==ci)&&(!trad||trad.includes(m.t))).sort((a,b)=>a.n.localeCompare(b.n,'pt'));
 const rotuloTrad={arc:'arcana',div:'divina',uni:'universal'};
 function abreOrigem(f,o){
  const P=plano(o);if(!P.length)return;
  let h='<p class="dica">Escolha as magias; os itens entram no inventário da ficha <b>'+esc(f.nome||'')+'</b>.</p>';
  P.forEach((x,k)=>{
   if(x.tipo=='nota'){h+=`<p class="mut2">• ${esc(x.txt)} <i>(não automático: anote à mão)</i></p>`;return}
   if(x.tipo=='item'){h+=`<p>• ${x.q>1?x.q+'× ':''}${esc(x.item.n)}</p>`;return}
   const rot=x.tipo=='perg'?'Pergaminho':'Poção';
   if(x.mag){h+=`<p>• ${x.q>1?x.q+'× ':''}${rot} de ${esc(x.mag.n)}</p>`;return}
   const op=opcoes(x.ci,x.trad);
   for(let j=0;j<x.q;j++)h+=`<div class="row"><label class="fld">${rot} ${x.q>1?(j+1)+' de '+x.q:''} — magia de ${x.ci}º círculo${x.trad?' ('+(x.trad[0]=='arc'?'arcana':'divina')+' ou universal)':''}<select data-germ="${k}.${j}">${op.map(m=>`<option value="${esc(m.n)}">${esc(m.n)}${m.t=='uni'?' (universal)':''}</option>`).join('')}</select></label></div>`});
  if(f.oriRec&&f.oriRec[o.n])h+='<p class="dica">⚠️ Esta origem já entregou os itens nesta ficha. Adicionar de novo duplica.</p>';
  janela('🎁 Itens da origem '+esc(o.n),h,d=>{
   const novos=[];
   P.forEach((x,k)=>{
    if(x.tipo=='item'){addInv(f,x.item,x.q);return}
    if(x.tipo=='nota')return;
    const tipo=x.tipo;
    if(x.mag){const it=magItem(tipo,x.mag);it.q=x.q;novos.push(it);return}
    const cont={};for(let j=0;j<x.q;j++){const s=d.querySelector(`[data-germ="${k}.${j}"]`),mg=s&&achaMag(s.value);if(mg)cont[mg.n]=(cont[mg.n]||0)+1}
    Object.keys(cont).forEach(n=>{const it=magItem(tipo,achaMag(n));it.q=cont[n];novos.push(it)})});
   novos.forEach(it=>guardarItem(f,it));
   f.oriRec=f.oriRec||{};f.oriRec[o.n]=1;save();try{renderFichas()}catch(e){}
   toast('Itens da origem adicionados ao inventário.')},true)}
 function btnOri(o){return temItens(o)?` <button type="button" class="mini" data-gerori="${esc(o.n)}" title="Põe no inventário as poções e pergaminhos (e os itens do catálogo) desta origem">🎁 Receber itens</button>`:''}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-gerori]');if(!b)return;e.preventDefault();e.stopPropagation();
  const f=cur(),o=(CAT().ori||[]).find(x=>x.n==b.dataset.gerori);if(f&&o)abreOrigem(f,o)},true);

 /* ---------- Bandoleira de poções / Organizador de pergaminhos ---------- */
 const SAQ={pocao:'Bandoleira de poções',alq:'Bandoleira de poções',perg:'Organizador de pergaminhos'};
 const acha=(f,n)=>(f.inv||[]).find(i=>nm(i.n)==nm(n));
 /* {livre, txt}: o saque é ação livre se a bandoleira (poções e alquímicos) ou o organizador (pergaminhos) estiver vestido */
 function saque(f,tipo){
  const n=SAQ[tipo]||SAQ.pocao,it=f&&acha(f,n),o=tipo=='perg'?'pergaminho':tipo=='alq'?'item alquímico':'poção';
  if(it&&it.veste)return {livre:true,txt:`sacar ${o}: ação livre (${n} vestido)`};
  return {livre:false,txt:`sacar ${o}: ação de movimento`+(it?` (vista ${n==SAQ.perg?'o':'a'} ${n} para sacar de graça)`:'')}}
 function htmlSaque(f){
  const L=[SAQ.pocao,SAQ.perg].map(n=>acha(f,n)).filter(Boolean);if(!L.length)return '';
  return `<p class="dica"><b>Saque rápido</b><br>${L.map(it=>`<button type="button" class="btn" data-gerveste="${esc(String(it.id))}">${it.veste?'✅':'⬜'} ${esc(it.n)}</button>`).join(' ')}<br><small class="mut2">Vestida(o), sacar ${L.some(i=>nm(i.n)==nm(SAQ.pocao))?'poções e itens alquímicos':''}${L.length>1?' / ':''}${L.some(i=>nm(i.n)==nm(SAQ.perg))?'pergaminhos':''} é ação livre (em vez de ação de movimento).</small></p>`}
 if(typeof PEXT=='object'){const h0=PEXT.html;PEXT.html=f=>h0(f)+htmlSaque(f)}
 document.addEventListener('click',e=>{const x=e.target.closest('#v-fichas [data-gerveste]'),f=x&&cur();if(!f)return;
  const it=(f.inv||[]).find(i=>String(i.id)==x.dataset.gerveste);if(!it)return;it.veste=!it.veste;save();renderFichas()});

 return {pocao,pergaminho,magItem,aprimoramentos,plano,temItens,btnOri,botao,saque,dar,pedeFicha,abreOrigem,achaMag,ordinal}
})();
window.GER=GER;   /* render.js e pergpoc.js testam window.GER */
