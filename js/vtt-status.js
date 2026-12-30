/* 🙋 Avisos do jogador ao mestre (já volto, pausa…) — broadcast 'sta' no canal da mesa (sem mudança no banco).
   O jogador escolhe no botão do canto; o mestre vê um quadro fixo até o aviso mudar ou ser dispensado (✓).
   Quando o mestre (re)entra, ele pergunta e cada jogador com aviso ativo reenvia o seu. */
(function(){
 const OP={volto:['⏳','Já volto'],voltei:['✅','Voltei'],pausa:['⏸️','Pausa'],fala:['✋','Quero falar'],net:['🔌','Problema técnico']};
 const L=new Map();let meu=null,cid=null,aberto=false,box=null;
 const chave=()=>'arton_vtt_status_'+VT.cid;
 const manda=p=>{if(!VT.canal)return false;try{VT.canal.send({type:'broadcast',event:'sta',payload:p});return true}catch(e){return false}};
 const meuMsg=()=>({k:'st',u:vtMe(),n:NV.nome||'Jogador',s:meu.s,t:meu.t});
 function guarda(){try{meu&&meu.s!='voltei'?sessionStorage.setItem(chave(),JSON.stringify(meu)):sessionStorage.removeItem(chave())}catch(e){}}
 function ha(t){const m=Math.floor((Date.now()-t)/60000);return m<1?'agora':m<60?'há '+m+' min':'há '+Math.floor(m/60)+' h'}
 function desenha(){
  const d=$('vtt');if(!d)return;if(!box){box=document.createElement('div');box.id='vtst';d.appendChild(box);
   box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.st)envia(b.dataset.st);else if(b.dataset.ok){L.delete(b.dataset.ok);manda({k:'visto',u:b.dataset.ok});desenha()}else{aberto=!aberto;desenha()}});
   box.addEventListener('pointerdown',e=>e.stopPropagation())}
  const jog=!!VT.cid&&!VT.gm&&!VT.esp;
  box.hidden=!(jog||(VT.cid&&VT.gm&&L.size));box.className=VT.gm?'gm':'';
  if(box.hidden)return;
  box.innerHTML=VT.gm?'<b class="vtsth">🔔 Avisos dos jogadores</b>'+[...L].map(([u,a])=>`<div class="vtsta ${a.s}"><span>${OP[a.s][0]}</span><span><b>${esc(a.n)}</b><small>${OP[a.s][1]} · ${ha(a.t)}</small></span><button type="button" data-ok="${esc(u)}" title="Dispensar aviso" aria-label="Dispensar aviso de ${esc(a.n)}">✓</button></div>`).join('')
   :(aberto?'<div class="vtstm">'+Object.entries(OP).map(([k,[i,n]])=>`<button type="button" data-st="${k}">${i} ${n}</button>`).join('')+'</div>':'')
    +`<button type="button" class="vtstb${meu?' on':''}" aria-expanded="${aberto}" title="Avisar o mestre">${meu?OP[meu.s][0]+' '+OP[meu.s][1]:'🙋 Avisar mestre'}</button>`}
 function envia(s){
  aberto=false;meu={s,t:Date.now()};
  if(!manda(meuMsg())){meu=null;toast('Sem conexão com a mesa. Tente de novo.')}
  else{toast('Aviso enviado: '+OP[s][1]);guarda();if(s=='voltei')meu=null}
  desenha()}
 window.vtStRecebe=m=>{if(!m||VT.esp)return;
  if(VT.gm){if(m.k!='st'||!OP[m.s]||!m.u)return;
   const ant=L.get(m.u);L.set(m.u,{n:String(m.n||'Jogador').slice(0,40),s:m.s,t:+m.t||Date.now()});
   if(!ant||ant.s!=m.s)toast(`${OP[m.s][0]} ${String(m.n||'Jogador').slice(0,40)}: ${OP[m.s][1]}`);
   if(m.s=='voltei')setTimeout(()=>{if(L.get(m.u)?.s=='voltei'){L.delete(m.u);desenha()}},20000)}
  else if(m.k=='ask'){if(meu)manda(meuMsg())}
  else if(m.k=='visto'&&m.u==vtMe()&&meu){meu=null;guarda();toast('👀 O mestre viu o seu aviso')}
  desenha()};
 /* chamado quando o canal da mesa conecta */
 window.vtStConectou=()=>{
  if(cid!=VT.cid){cid=VT.cid;L.clear();meu=null;aberto=false;try{meu=JSON.parse(sessionStorage.getItem(chave()))}catch(e){}if(meu&&!OP[meu.s])meu=null}
  if(VT.gm)manda({k:'ask'});else if(meu&&!VT.esp)manda(meuMsg());
  desenha()};
 setInterval(()=>{if(VT.open&&VT.gm&&L.size)desenha()},30000);
})();
