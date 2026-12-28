/* 📋 QUADRO DE MISSÕES — botão na barra esquerda do VTT. Carregar depois de vtt.js.
   Online: tabela vtt_missoes (supabase/missoes.sql). Mesa local: localStorage. */
(function(){
 if(typeof VT=='undefined')return;
 const NIV={quartzo:'Quartzo',topazio:'Topázio',corindon:'Coríndon'},ST={disponivel:'Disponível',execucao:'Em execução',completa:'Completado'};
 const CAMPOS=[['contratante','Contratante'],['local','Local'],['recompensa','Recompensa'],['prazo','Prazo']];
 const KEY='arton_missoes';
 let L=[],sel=null,filtro='todas',ed=null,dlg=null,canal=null,cid=null;
 const h=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const gm=()=>VT.esp||window.VX&&VX.previa?false:typeof VT=='undefined'||!VT.cid||!!(window.papPode&&papPode(VT.cid,'missoes'));
 const eu=()=>cid&&NV.user?NV.user.id:'local';
 const aviso=e=>toast('Missões: '+(e&&e.message||e)+(/vtt_missoes|missao_assina/.test(e&&e.message)?' — rode supabase/missoes.sql':''));
 const local=()=>{try{localStorage.setItem(KEY,JSON.stringify(L));return true}catch(e){aviso('sem espaço no navegador; use menos imagens');return false}};

 async function carrega(){
  if(!cid){try{L=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){L=[]}}
  else{const {data,error}=VT.esp?await espExtra('missoes',carrega):await NV.sb.from('vtt_missoes').select('id,d').eq('campaign_id',cid).order('criada');
   if(error)return aviso(error);L=data.map(r=>Object.assign({},r.d,{id:r.id}))}
  if(!ed)desenha()}

 async function grava(m){
  if(cid){const d=Object.assign({},m);delete d.id;
   const {error}=await NV.sb.from('vtt_missoes').upsert({id:m.id,campaign_id:cid,d});if(error){aviso(error);return false}return true}
  const i=L.findIndex(x=>x.id==m.id),antes=L.slice();i<0?L.push(m):L[i]=m;if(local())return true;L=antes;return false}

 async function apaga(id){
  if(cid){const {error}=await NV.sb.from('vtt_missoes').delete().eq('id',id);if(error)return aviso(error)}
  L=L.filter(x=>x.id!=id);if(!cid)local();sel=null;carrega()}

 async function assina(m){
  const nome=prompt('Nome do personagem que vai nessa missão (deixe vazio para retirar sua assinatura):',(m.ass||{})[eu()]||'');
  if(nome===null)return;
  if(cid){const {error}=await NV.sb.rpc('missao_assina',{p_id:m.id,p_nome:nome.trim()});if(error)return aviso(error)}
  else{m.ass=m.ass||{};nome.trim()?m.ass[eu()]=nome.trim():delete m.ass[eu()];local()}
  carrega()}

 const selo=m=>m.status=='disponivel'?'':`<span class="ms-selo ${m.status}">${ST[m.status]}</span>`;
 const quem=m=>{const n=Object.values(m.ass||{});return n.length?'Assinaram: '+h(n.join(', ')):'Ninguém assinou ainda'};

 function cartao(m){return `<button type="button" class="ms-card ${m.nivel}${m.id==sel?' on':''}" data-ms-a="ver" data-id="${h(m.id)}">
  <b>${h(m.titulo)}</b><em>${NIV[m.nivel]}</em>${m.imgs&&m.imgs[0]?`<img src="${h(m.imgs[0])}" alt="">`:''}
  <p>${h((m.desc||'').slice(0,90))}${(m.desc||'').length>90?'…':''}</p><small>${quem(m)}</small>${selo(m)}</button>`}

 function detalhe(m){if(!m)return '<p class="ms-vazio">Escolha uma missão no quadro.</p>';
  return `<div class="ms-cab"><h3>${h(m.titulo)}</h3><span>${NIV[m.nivel]} · ${ST[m.status]}</span></div>
  <div class="ms-acoes">${m.status!='completa'?'<button data-ms-a="assinar">✍️ Assinar</button>':''}${gm()?'<button data-ms-a="editar">✏️ Editar</button><button data-ms-a="apagar">🗑️ Apagar</button>':''}</div>
  ${(m.imgs||[]).map(u=>`<img src="${h(u)}" alt="">`).join('')}
  <dl>${CAMPOS.filter(c=>m[c[0]]).map(c=>`<dt>${c[1]}</dt><dd>${h(m[c[0]])}</dd>`).join('')}</dl>
  <p class="ms-desc">${h(m.desc)}</p><small>${quem(m)}</small>`}

 const opts=(o,v)=>Object.keys(o).map(k=>`<option value="${k}"${k==v?' selected':''}>${o[k]}</option>`).join('');
 function form(){return `<h3>${L.some(x=>x.id==ed.id)?'Editar missão':'Nova missão'}</h3>
  <label>Título<input name="titulo" maxlength="80" value="${h(ed.titulo)}"></label>
  <label>Nível<select name="nivel">${opts(NIV,ed.nivel)}</select></label>
  <label>Situação<select name="status">${opts(ST,ed.status)}</select></label>
  ${CAMPOS.map(c=>`<label>${c[1]}<input name="${c[0]}" maxlength="200" value="${h(ed[c[0]])}"></label>`).join('')}
  <label>Descrição e o que mais quiser<textarea name="desc" rows="6" maxlength="6000">${h(ed.desc)}</textarea></label>
  <label>Imagens (até 6)<input type="file" accept="image/*" multiple data-ms-f></label>
  <div class="ms-minis">${ed.imgs.map((u,i)=>`<button type="button" data-ms-a="tira" data-i="${i}" title="Remover imagem"><img src="${h(u)}" alt="">✕</button>`).join('')}</div>
  <div class="ms-acoes"><button data-ms-a="salvar">Salvar missão</button><button data-ms-a="cancelar">Cancelar</button></div>`}

 function le(){dlg.querySelectorAll('.ms-det [name]').forEach(e=>ed[e.name]=e.value)}
 function desenha(){if(!dlg||!dlg.open)return;
  const vis=L.filter(m=>filtro=='todas'||m.status==filtro);
  dlg.innerHTML=`<div class="ms-top"><h2>Quadro de Missões</h2><button data-ms-a="fechar" aria-label="Fechar">✕</button></div>
  <div class="ms-corpo"><section class="ms-quadro"><nav>${gm()?'<button data-ms-a="nova">＋ Nova missão</button>':''}
  <select data-ms-filtro aria-label="Filtrar por situação">${opts(Object.assign({todas:'Todas'},ST),filtro)}</select></nav>
  <div class="ms-grade">${vis.map(cartao).join('')||'<p class="ms-vazio">Nenhuma missão pregada no quadro.</p>'}</div></section>
  <aside class="ms-det">${ed?form():detalhe(L.find(m=>m.id==sel))}</aside></div>`}

 const reduz=f=>new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(f);
  i.onload=()=>{const k=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;
   c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.7))};i.onerror=no;i.src=u});

 function fecha(){ed=null;if(canal){NV.sb.removeChannel(canal);canal=null}if(dlg&&dlg.open)dlg.close()}
 function abre(){
  if(!dlg){dlg=document.createElement('dialog');dlg.id='msq';document.body.appendChild(dlg);
   dlg.addEventListener('close',fecha);['keydown','keyup'].forEach(k=>dlg.addEventListener(k,e=>e.stopPropagation()));
   dlg.addEventListener('change',async e=>{const t=e.target;
    if(t.matches('[data-ms-filtro]')){if(ed)le();filtro=t.value;desenha()}
    else if(t.matches('[data-ms-f]')){const fs=[...t.files];le();const alvo=ed;
     for(const f of fs.slice(0,6-alvo.imgs.length)){try{alvo.imgs.push(await reduz(f))}catch(x){aviso('não consegui ler '+f.name)}}desenha()}});
   dlg.addEventListener('click',async e=>{const b=e.target.closest('[data-ms-a]');if(!b)return;
    const a=b.dataset.msA,m=L.find(x=>x.id==sel);
    if(a=='fechar')return fecha();
    if(ed)le();
    if(a=='ver'){sel=b.dataset.id;ed=null}
    else if(a=='nova'&&gm())ed={id:crypto.randomUUID(),titulo:'',nivel:'quartzo',status:'disponivel',imgs:[],ass:{}};
    else if(a=='editar'&&m&&gm())ed=Object.assign({},m,{imgs:[...(m.imgs||[])]});
    else if(a=='apagar'&&m&&gm()){if(confirm('Apagar a missão “'+m.titulo+'”?'))apaga(m.id);return}
    else if(a=='assinar'&&m)return assina(m);
    else if(a=='tira')ed.imgs.splice(+b.dataset.i,1);
    else if(a=='cancelar')ed=null;
    else if(a=='salvar'){if(!ed.titulo.trim())return toast('Dê um título à missão.');
     const atual=L.find(x=>x.id==ed.id);if(atual)ed.ass=atual.ass;   /* não desfaz assinaturas feitas durante a edição */
     if(!await grava(ed))return;sel=ed.id;ed=null;return carrega()}
    desenha()})}
  cid=VT.cid||null;L=[];sel=null;ed=null;dlg.showModal();desenha();carrega();
  if(cid&&!VT.esp)canal=NV.sb.channel('missoes-'+cid).on('postgres_changes',{event:'*',schema:'public',table:'vtt_missoes'},carrega).subscribe()}

 const lay=vtLayout;
 vtLayout=function(){const r=lay.apply(this,arguments),l=$('vtfl-left');
  if(l&&!$('msqb')){const b=document.createElement('button');b.id='msqb';b.type='button';b.title='Quadro de Missões';b.innerHTML='📋<span class="vtl"> Missões</span>';b.onclick=abre;const p=$('vtpb');l.insertBefore(b,p&&p.parentNode==l?p:null)}
  return r};
 const fe=vtFechar;vtFechar=function(){fecha();return fe.apply(this,arguments)};
})();
