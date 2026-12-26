/* =====================================================================
   MITOS DE ARTON — pacote opcional, carregado só quando a regra está ligada
   · aba ⚖️ Regras → cartão "Usar Mitos de Arton" (interruptor + endereço do arquivo)
   · o conteúdo vive em mitos/mitos-de-arton.js (ou em outro endereço, ver abaixo)
   · ao ligar: o arquivo é carregado (<script>, funciona também abrindo o index.html direto)
     e as raças/poderes entram em CATALOGO; ao desligar, saem de novo.
   · fichas já salvas não são alteradas (só o texto do campo Raça permanece)
   ===================================================================== */
const MTK='arton_mitos_v1',MT_URL_PADRAO='mitos/mitos-de-arton.js',MT_URL_ANTIGO='mitos/mitos-antigo.js';
let MT=(()=>{try{return Object.assign({on:false,url:MT_URL_PADRAO},JSON.parse(localStorage.getItem(MTK)||'null')||{})}catch(e){return {on:false,url:MT_URL_PADRAO}}})();
const mtSave=()=>{try{localStorage.setItem(MTK,JSON.stringify(MT))}catch(e){}};
/* estado: off | carregando | ok | erro */
const MTS={estado:'off',msg:'',add:[],info:null,undo:[],tem:{atual:false,antigo:false},vez:0};
const MT_CATS=['rac','pod','mag','cls','ori'];

function mtRefresh(){
 try{for(const k in CPI)delete CPI[k];POD_CONTA=null}catch(e){}
 try{
  for(const [id,nome,tem] of [['mit','Mitos de Arton',MTS.tem.atual],['mita','Mitos de Arton (Antigo)',MTS.tem.antigo]]){
   const i=LIVROS.findIndex(l=>l[0]==id);
   if(tem&&i<0){const o=LIVROS.findIndex(l=>l[0]=='out');LIVROS.splice(o<0?LIVROS.length:o,0,[id,nome])}
   if(!tem&&i>=0){LIVROS.splice(i,1);Object.values(CP.f).forEach(f=>{if(f&&f.l==id)delete f.l})}}
 }catch(e){}
 try{
  if(view=='regras')rxRenderG();else if(view=='compendio')renderCompendio();else if(view=='fichas')renderFichas();
 }catch(e){}
}
function mtAplicar(p){
 const chave=(cat,o)=>cat=='pod'?[o.t,o.s,o.n].join('|'):o.n;
 let nr=0,np=0,nc=0,no=0;
 for(const cat of MT_CATS){
  if(!Array.isArray(p[cat]))continue;
  const a=CATALOGO[cat]=CATALOGO[cat]||[],ja=new Set(a.map(o=>chave(cat,o)));
  for(const o of p[cat]){
   if(!o||typeof o.n!='string'||ja.has(chave(cat,o)))continue;
   if(cat=='rac'&&!o.a)o.a={for:0,des:0,con:0,int:0,sab:0,car:0};
   a.push(o);MTS.add.push([cat,o]);ja.add(chave(cat,o));
   if(cat=='rac')nr++;if(cat=='pod')np++;if(cat=='cls')nc++;if(cat=='ori')no++}
  a.sort((x,y)=>AZ(x.n,y.n))}
 return {nr,np,nc,no}}

/* ajustes em itens que já existem no catálogo base (ex.: o Golem passa a escolher chassi e fonte de energia);
   o valor antigo é guardado em MTS.undo e volta quando o Mitos é desligado */
function mtAjustar(p){
 if(!Array.isArray(p.ajustes))return;
 for(const j of p.ajustes){
  const a=CATALOGO[j.cat]||[],o=a.find(x=>j.cat=='pod'?(x.t==j.t&&x.s==j.s&&x.n==j.n):x.n==j.n);
  if(!o)continue;
  /* opMais/grupo: acrescenta opções a uma escolha que já existe (ou um grupo novo) sem trocar as originais */
  if(j.opMais||j.grupo){
   const ch=(o.ch||[]).map(g=>j.opMais&&g.g==j.opMais.g?{...g,op:[...g.op,...j.opMais.ops]}:g);if(j.grupo)ch.push(j.grupo);
   MTS.undo.push([o,'ch',Object.prototype.hasOwnProperty.call(o,'ch'),o.ch]);o.ch=ch}
  if(!j.set)continue;
  for(const k in j.set){MTS.undo.push([o,k,Object.prototype.hasOwnProperty.call(o,k),o[k]]);o[k]=j.set[k]}}}
function mtRemover(){
 for(const [o,k,tinha,v] of MTS.undo.splice(0).reverse()){if(tinha)o[k]=v;else delete o[k]}
 for(const [cat,o] of MTS.add){const a=CATALOGO[cat],i=a.indexOf(o);if(i>=0)a.splice(i,1)}
 MTS.add=[];MTS.info=null;MTS.tem={atual:false,antigo:false}}
function mtBuscar(url){
 return new Promise((ok,erro)=>{
  try{delete window.ARTON_PACOTES}catch(e){window.ARTON_PACOTES=undefined}
  const s=document.createElement('script');
  s.src=url+(url.includes('?')?'&':'?')+'t='+Date.now();
  s.onload=()=>{s.remove();const p=window.ARTON_PACOTES&&window.ARTON_PACOTES.mitos;p?ok(p):erro(new Error('O arquivo carregou, mas não é um pacote do Mitos de Arton.'))};
  s.onerror=()=>{s.remove();erro(new Error('Não encontrei o arquivo em “'+url+'”.'))};
  document.head.append(s)})}
/* recarrega as versões marcadas; as duas podem ficar ligadas ao mesmo tempo */
async function mtLigar(){
 const vez=++MTS.vez;mtSave();MTS.msg='';mtRemover();
 const lista=[];if(MT.on)lista.push(['atual',MT.url||MT_URL_PADRAO]);if(MT.antigo)lista.push(['antigo',MT_URL_ANTIGO]);
 if(!lista.length){MTS.estado='off';mtRefresh();return}
 MTS.estado='carregando';mtRefresh();
 const tot={nr:0,np:0,nc:0,no:0},nomes=[],erros=[];
 for(const [id,url] of lista){
  try{
   const p=await mtBuscar(url);if(vez!=MTS.vez)return;/* outra mudança chegou antes: ela é que vale */
   const r=mtAplicar(p);mtAjustar(p);MTS.tem[id]=true;
   for(const k in tot)tot[k]+=r[k];
   nomes.push((p.nome||'Mitos de Arton')+(p.versao?' (v'+p.versao+')':''))
  }catch(e){if(vez!=MTS.vez)return;erros.push(e.message)}}
 MTS.info={nome:nomes.join(' + '),...tot};MTS.msg=erros.join(' ');MTS.estado=erros.length?'erro':'ok';
 mtRefresh()}

function mtDesligar(){MT.on=MT.antigo=false;mtLigar()}

/* ---------- cartão na aba Regras ---------- */
function mtCardHTML(){
 const st=MTS.estado,badge=st=='ok'?'ligado':st=='carregando'?'carregando…':st=='erro'?'erro':'desligado';
 const msg=st=='ok'?`✓ ${MTS.info.nr} raças, ${MTS.info.nc} classes, ${MTS.info.no} origens e ${MTS.info.np} poderes de <i>${esc(MTS.info.nome)}</i> carregados. Veja em 📚 Compêndio (Raças, Classes e Origens: busque “Mitos de Arton”; Poderes: filtro de livro “Mitos de Arton”) e na lista do campo Raça da ficha.`
  :st=='carregando'?'Carregando o arquivo do Mitos…'
  :st=='erro'?`⚠️ ${esc(MTS.msg)} Confira se a pasta <code>mitos/</code> está ao lado do <code>index.html</code> (ou ajuste o endereço abaixo) e tente de novo.`
  :'Desligado: o conteúdo do Mitos não aparece no site.';
 return `<div class="card mtc"><h2>📜 Mitos de Arton <span class="badge${st=='ok'?' on':''}">${badge}</span></h2>
 <p class="dica">Conteúdo opcional do suplemento <i>Mitos de Arton</i> (novas raças, classes novas e variantes, origens, habilidades e poderes). Fica num arquivo separado e só é carregado quando você liga.</p>
 <label class="rxr"><input type="checkbox" data-mt="tog" ${MT.on?'checked':''}> <b>Usar Mitos de Arton</b></label>
 <label class="rxr"><input type="checkbox" data-mt="antigo" ${MT.antigo?'checked':''}> <b>Usar Mitos Antigo</b> (versão anterior: raças, classes, variantes e poderes de classe, marcados “(Antigo)”)</label>
 <div class="rxo mt-msg ${st}">${msg}</div>
 <details class="mt-det"><summary>Onde está o arquivo?</summary>
  <div class="row"><input type="text" id="mt-url" value="${esc(MT.url)}" spellcheck="false" aria-label="Endereço do arquivo do Mitos"><button class="mini" data-mt="url">Salvar e recarregar</button><button class="mini" data-mt="padrao">Padrão</button></div>
  </details></div>`}

document.addEventListener('change',e=>{const el=e.target;const k=el.dataset&&el.dataset.mt;if(k=='tog'||k=='antigo'){MT[k=='tog'?'on':'antigo']=el.checked;mtLigar()}});
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-mt]');if(!el||el.tagName=='INPUT')return;
 const a=el.dataset.mt;
 if(a=='url'){const v=($('mt-url').value||'').trim();MT.url=v||MT_URL_PADRAO;mtSave();if(MT.on)mtLigar();else{mtRefresh();toast('Endereço salvo')}}
 if(a=='padrao'){MT.url=MT_URL_PADRAO;mtSave();if(MT.on)mtLigar();else mtRefresh()}});

/* ligado na última visita: carrega de novo ao abrir */
if(MT.on||MT.antigo)mtLigar();
