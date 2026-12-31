/* Mapa de Arton: abre mapa/index.html em tela cheia, sem sair do guia.
   O mapa só é carregado na primeira abertura e é descarregado ao fechar, para poupar memória. */
(()=>{
 const botao=document.getElementById('mapab');if(!botao)return;
 let dlg;
 botao.onclick=()=>{
  const f=dlg&&dlg.querySelector('iframe').contentWindow;
  if(!dlg){
   dlg=document.createElement('dialog');dlg.id='mapadlg';dlg.setAttribute('aria-label','Mapa de Arton');
   dlg.innerHTML='<div class="mapa-topo"><b>🌍 Mapa de Arton</b><button type="button">✕ Fechar</button></div><iframe src="mapa/index.html" title="Mapa de Arton"></iframe>';
   dlg.querySelector('button').onclick=()=>dlg.close();
   dlg.addEventListener('close',()=>{window.ArtonLocais.observa();const d=dlg;dlg=null;d.remove()});   /* tira o iframe: libera a memória do mapa */
   document.body.append(dlg);
  }
  dlg.showModal();
  if(f&&f.locaisAbriu)f.locaisAbriu();
 };
})();

/* Locais da mesa: ponte entre o mapa (iframe) e a campanha online. Quem pode gravar é decidido no servidor (supabase/mapa-locais.sql). */
(()=>{
 const T='mapa_locais';let canal=null,timer=0;
 const falha=e=>{if(e)throw new Error(/mapa_locais/.test(e.message)?'Falta rodar supabase/mapa-locais.sql no Supabase.':typeof nvMsg=='function'?nvMsg(e):e.message)};
 const avisa=()=>{if(canal)canal.send({type:'broadcast',event:'mudou',payload:{}})};
 window.ArtonLocais={
  info(){
   if(typeof NV=='undefined'||!NV.sb||!NV.user)return{mesas:[],atual:''};
   const mesas=NV.camps.map(c=>({id:c.id,nome:c.name||c.nome||'Campanha',gm:c.gm_id==NV.user.id}));
   const id=(typeof VT!='undefined'&&VT.cid)||(NV.camp&&NV.camp.id)||'';
   return{mesas,atual:mesas.some(m=>m.id==id)?id:''};
  },
  async lista(cid){
   const {data,error}=await NV.sb.from(T).select('id,visivel,d').eq('campaign_id',cid).order('criado');falha(error);
   return data.map(r=>({...r.d,id:r.id,visivel:r.visivel,mesa:true}));
  },
  async salva(cid,item,visivel){
   const {id,mesa,visivel:_,...d}=item;
   const {error}=await NV.sb.from(T).upsert({id,campaign_id:cid,visivel,d});falha(error);avisa();
  },
  async apaga(cid,id){const {error}=await NV.sb.from(T).delete().eq('id',id);falha(error);avisa()},
  /* recarrega quando o mestre muda algo; a consulta a cada minuto cobre quedas do tempo real. Sem argumentos, desliga. */
  observa(cid,cb){
   clearInterval(timer);if(canal){NV.sb.removeChannel(canal);canal=null}
   if(!cid)return;
   canal=NV.sb.channel('mapa-locais-'+cid).on('broadcast',{event:'mudou'},()=>cb()).subscribe();
   timer=setInterval(()=>{if(!document.hidden)cb()},60000);
  }
 };
})();

/* Atlas no VTT: ver o mapa interativo ou colocar um continente como mapa da cena (os blocos viram uma imagem só). */
(()=>{
 /* [pasta, nome, zoom, colunas, linhas] */
 const M=[['arton','Arton',4,12,9],['tamura','Tamu-ra',3,4,5],['lamnor','Lamnor',3,5,5],['doherimm','Doherimm',3,7,5],['moreania','Moreania',3,6,4]];
 const bloco=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
 async function imagem([id,,z,cols,lins]){
  const c=document.createElement('canvas');c.width=cols*256;c.height=lins*256;const g=c.getContext('2d');let falhas=0;
  await Promise.all(Array.from({length:cols*lins},async(_,n)=>{const x=n%cols,y=n/cols|0,i=await bloco(`mapa/map_tiles/${id}/${z}/${x}/${y}.webp`);
   if(i)g.drawImage(i,x*256,y*256);else falhas++}));
  if(falhas)throw new Error('faltam blocos');
  /* corta a sobra transparente das bordas */
  const d=g.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=0,y1=0;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  const r=document.createElement('canvas');r.width=x1-x0+1;r.height=y1-y0+1;r.getContext('2d').drawImage(c,-x0,-y0);
  return new Promise(ok=>r.toBlob(ok,'image/webp',.92));
 }
 let dlg,ocupado=false;
 function escolher(){
  if(!dlg){
   dlg=document.createElement('dialog');dlg.id='atlasdlg';
   dlg.innerHTML='<b>🌍 Qual mapa colocar na cena?</b>'+M.map((m,i)=>`<button type="button" data-i="${i}">${m[1]}</button>`).join('')+'<button type="button">Cancelar</button>';
   dlg.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;dlg.close();if(!b.dataset.i||ocupado)return;
    const m=M[b.dataset.i];ocupado=true;toast('🌍 Montando o mapa de '+m[1]+'…');
    try{const blob=await imagem(m),tipo=blob.type.split('/')[1];VT.arq='bg';await vtArq(new File([blob],m[1]+'.'+tipo,{type:blob.type}))}
    catch(err){console.warn(err);toast('Não consegui montar o mapa. Confira a internet e tente de novo.')}
    ocupado=false});
   document.body.append(dlg);
  }
  dlg.showModal();
 }
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-atlas]');if(!b)return;
  if(b.dataset.atlas=='ver')document.getElementById('mapab').click();else escolher()},true);
})();
