/* =====================================================================
   PRAZERES DE ARTON — pacote opcional, carregado só quando a regra está ligada
   · aba ⚖️ Regras → cartão "Usar Prazeres de Arton" (interruptor + endereço do arquivo)
   · o conteúdo vive em prazeres/prazeres-de-arton.js (ou em outro endereço, ver abaixo)
   · ao ligar: o arquivo é carregado (<script>, funciona também abrindo o index.html direto)
     e as raças/poderes entram em CATALOGO; ao desligar, saem de novo.
   · fichas já salvas não são alteradas (só o texto do campo Raça permanece)
   ===================================================================== */
const PZK='arton_prazeres_v1',PZ_URL_PADRAO='prazeres/prazeres-de-arton.js';
let PZ=(()=>{try{return Object.assign({on:false,url:PZ_URL_PADRAO},JSON.parse(localStorage.getItem(PZK)||'null')||{})}catch(e){return {on:false,url:PZ_URL_PADRAO}}})();
const pzSave=()=>{try{localStorage.setItem(PZK,JSON.stringify(PZ))}catch(e){}};
/* senha para ativar (ignora maiúsculas e espaços sobrando). Guardada só como código (FNV-1a) para não ficar escrita no arquivo */
const PZ_SENHA_H=2581338216;
const pzHash=t=>{let h=0x811c9dc5;for(const c of String(t).trim().replace(/\s+/g,' ').toLowerCase())h=Math.imul(h^c.codePointAt(0),0x01000193)>>>0;return h};
function pzSenha(){
 const v=prompt('Digite a senha para ativar o Prazeres de Arton:');
 if(v===null)return false;
 if(pzHash(v)!=PZ_SENHA_H){toast('🔒 Senha incorreta');return false}
 PZ.okSenha=true;pzSave();return true}
/* estado: off | carregando | ok | erro */
const PZS={estado:'off',msg:'',add:[],info:null,undo:[]};
const PZ_CATS=['rac','pod','mag','cls','ori'];

function pzRefresh(){
 try{for(const k in CPI)delete CPI[k];POD_CONTA=null}catch(e){}
 try{
  const i=LIVROS.findIndex(l=>l[0]=='paz');
  if(PZS.estado=='ok'&&i<0){const o=LIVROS.findIndex(l=>l[0]=='out');LIVROS.splice(o<0?LIVROS.length:o,0,['paz','Prazeres de Arton'])}
  if(PZS.estado!='ok'&&i>=0){LIVROS.splice(i,1);Object.values(CP.f).forEach(f=>{if(f&&f.l=='paz')delete f.l})}
 }catch(e){}
 try{
  if(view=='regras')rxRenderG();else if(view=='compendio')renderCompendio();else if(view=='fichas')renderFichas();
 }catch(e){}
}
function pzAplicar(p){
 const chave=(cat,o)=>cat=='pod'?[o.t,o.s,o.n].join('|'):o.n;
 let nr=0,np=0,nc=0,no=0;
 for(const cat of PZ_CATS){
  if(!Array.isArray(p[cat]))continue;
  const a=CATALOGO[cat]=CATALOGO[cat]||[],ja=new Set(a.map(o=>chave(cat,o)));
  for(const o of p[cat]){
   if(!o||typeof o.n!='string'||ja.has(chave(cat,o)))continue;
   if(cat=='rac'&&!o.a)o.a={for:0,des:0,con:0,int:0,sab:0,car:0};
   a.push(o);PZS.add.push([cat,o]);ja.add(chave(cat,o));
   if(cat=='rac')nr++;if(cat=='pod')np++;if(cat=='cls')nc++;if(cat=='ori')no++}
  a.sort((x,y)=>AZ(x.n,y.n))}
 return {nr,np,nc,no}}

/* ajustes em itens que já existem no catálogo base (ex.: o Golem passa a escolher chassi e fonte de energia);
   o valor antigo é guardado em PZS.undo e volta quando o Prazeres de Arton é desligado */
function pzAjustar(p){
 if(!Array.isArray(p.ajustes))return;
 for(const j of p.ajustes){
  const a=CATALOGO[j.cat]||[],o=a.find(x=>j.cat=='pod'?(x.t==j.t&&x.s==j.s&&x.n==j.n):x.n==j.n);
  if(!o||!j.set)continue;
  for(const k in j.set){PZS.undo.push([o,k,Object.prototype.hasOwnProperty.call(o,k),o[k]]);o[k]=j.set[k]}}}
/* Complicações do Prazeres de Arton entram na lista de Complicação da aba Regras (só enquanto o pacote está ligado).
   O texto vem do próprio poder (s:"Complicações"); efeitos numéricos que a ficha sabe somar ficam em PZ_COMP_FX. */
const PZ_COMP_FX={Cadelinha:{...S(-5,'fort'),def:-2}};
let PZ_COMP_ADD=[];
function pzComplicacoes(){
 try{pzTiraComplicacoes();
  for(const o of (CATALOGO.pod||[]).filter(p=>p.s=='Complicações'&&p.f&&/^Prazeres/.test(p.f))){
   if(COMPG.some(x=>x[0]==o.n))continue;
   const e=[o.n,0,o.d+' ('+o.f+')',PZ_COMP_FX[o.n]||{}];COMPG.push(e);PZ_COMP_ADD.push(e)}
  COMPG.sort((x,y)=>AZ(x[0],y[0]))}catch(e){}}
function pzTiraComplicacoes(){try{for(const e of PZ_COMP_ADD){const i=COMPG.indexOf(e);if(i>=0)COMPG.splice(i,1)}}catch(e){}PZ_COMP_ADD=[]}
function pzRemover(){
 for(const [o,k,tinha,v] of PZS.undo.splice(0).reverse()){if(tinha)o[k]=v;else delete o[k]}
 for(const [cat,o] of PZS.add){const a=CATALOGO[cat],i=a.indexOf(o);if(i>=0)a.splice(i,1)}
 PZS.add=[];PZS.info=null;pzTiraComplicacoes()}
function pzBuscar(url){
 return new Promise((ok,erro)=>{
  try{delete window.ARTON_PRAZERES}catch(e){window.ARTON_PRAZERES=undefined}
  const s=document.createElement('script');
  s.src=url+(url.includes('?')?'&':'?')+'t='+Date.now();
  s.onload=()=>{s.remove();const p=window.ARTON_PRAZERES;p?ok(p):erro(new Error('O arquivo carregou, mas não é um pacote do Prazeres de Arton.'))};
  s.onerror=()=>{s.remove();erro(new Error('Não encontrei o arquivo em “'+url+'”.'))};
  document.head.append(s)})}
async function pzLigar(){
 PZ.on=true;pzSave();PZS.estado='carregando';PZS.msg='';pzRemover();pzRefresh();
 try{
  const p=await pzBuscar(PZ.url||PZ_URL_PADRAO),r=pzAplicar(p);pzAjustar(p);pzComplicacoes();
  PZS.info={nome:p.nome||'Prazeres de Arton',versao:p.versao||'',reg:Array.isArray(p.reg)?p.reg:[],tab:p.tab||null,...r};PZS.estado='ok'
 }catch(e){PZS.estado='erro';PZS.msg=e.message}
 pzRefresh()}
function pzDesligar(){PZ.on=false;pzSave();pzRemover();PZS.estado='off';PZS.msg='';pzRefresh()}

/* ---------- cartão na aba Regras ---------- */
function pzRegHTML(){
 const r=((PZS.info&&PZS.info.reg)||[]).filter(s=>!(PZS.info.tab&&/^Tabela I–[13]/.test(s[0])));if(!r.length)return '';
 return `<details class="pz-det"><summary>📖 Regras de Prazeres de Arton (referência, ${r.length} seções)</summary>${r.map(([t,x])=>`<details class="pz-sec"><summary><b>${esc(t)}</b></summary>${String(x).split('\n').map(p=>`<p class="dica">${esc(p)}</p>`).join('')}</details>`).join('')}</details>`}
function pzCardHTML(){
 const st=PZS.estado,badge=st=='ok'?'ligado':st=='carregando'?'carregando…':st=='erro'?'erro':'desligado';
 const msg=st=='ok'?`✓ ${PZS.info.nr} raças, ${PZS.info.nc} classes, ${PZS.info.no} origens e ${PZS.info.np} poderes de <i>${esc(PZS.info.nome)}</i> ${PZS.info.versao?'(v'+esc(PZS.info.versao)+') ':''}carregados. Veja em 📚 Compêndio (filtro de livro “Prazeres de Arton”; em Raças, Classes e Origens busque “Prazeres de Arton”) e na lista do campo Raça da ficha.`
  :st=='carregando'?'Carregando o arquivo do Prazeres de Arton…'
  :st=='erro'?`⚠️ ${esc(PZS.msg)} Confira se a pasta <code>prazeres/</code> está ao lado do <code>index.html</code> (ou ajuste o endereço abaixo) e tente de novo.`
  :'Desligado: o conteúdo de Prazeres de Arton não aparece no site.';
 return `<div class="card mtc pzc"><h2>🔞 Prazeres de Arton <span class="badge${st=='ok'?' on':''}">${badge}</span></h2>
 <p class="dica"><b>Conteúdo adulto (18+).</b> Suplemento de regras eróticas: cenas de estímulo, biologia, raças, classes, poderes, matrimônio e gestação. Use só se todos da mesa concordarem; nada é obrigatório. Fica num arquivo separado e só é carregado quando você liga.</p>
 <label class="rxr"><input type="checkbox" data-pz="tog" ${PZ.on?'checked':''}> <b>Usar Prazeres de Arton</b></label>
 <div class="rxo mt-msg ${st}">${msg}</div>
 ${st=='ok'?(typeof pzTabelasHTML=='function'?pzTabelasHTML():'')+pzRegHTML():''}
 <details class="mt-det"><summary>Onde está o arquivo?</summary>
  <div class="row"><input type="text" id="pz-url" value="${esc(PZ.url)}" spellcheck="false" aria-label="Endereço do arquivo de Prazeres de Arton"><button class="mini" data-pz="url">Salvar e recarregar</button><button class="mini" data-pz="padrao">Padrão</button></div>
  </details></div>`}

document.addEventListener('change',e=>{const el=e.target;if(el.dataset&&el.dataset.pz=='tog'){if(el.checked){if(!pzSenha()){el.checked=false;return}if(!PZ.ok18&&!confirm('Prazeres de Arton é conteúdo adulto (proibido para menores de 18 anos). Confirma que você tem 18 anos ou mais e que sua mesa concorda em usar este conteúdo?')){el.checked=false;return}PZ.ok18=true;pzSave();pzLigar()}else pzDesligar()}});
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-pz]');if(!el||el.tagName=='INPUT')return;
 const a=el.dataset.pz;
 if(a=='url'){const v=($('pz-url').value||'').trim();PZ.url=v||PZ_URL_PADRAO;pzSave();if(PZ.on)pzLigar();else{pzRefresh();toast('Endereço salvo')}}
 if(a=='padrao'){PZ.url=PZ_URL_PADRAO;pzSave();if(PZ.on)pzLigar();else pzRefresh()}});

/* ligado na última visita: carrega de novo ao abrir. Quem já usava antes de existir a senha não precisa digitar */
if(!PZ.okSenha&&(PZ.on||PZ.ok18)){PZ.okSenha=true;pzSave()}
if(PZ.on)pzLigar();
