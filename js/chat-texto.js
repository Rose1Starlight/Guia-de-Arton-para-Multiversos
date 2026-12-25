/* Enviar texto ao chat: poderes, magias, classes, raças, origens, parceiros (compêndio e fichas), itens (ficha e mini-ficha do VTT).
   O texto vai inteiro numa única mensagem da mesa, em letra menor, com rolagem própria. */
(function(){
 const MAX=12000;   /* limite de tamanho de uma mensagem no banco */
 const add=(a,x)=>{if(x!=null&&String(x).trim()!=='')a.push(String(x).trim())};

 /* texto de um item do catálogo (compêndio) ou de um poder/magia da ficha: mesmos campos */
 function txtCat(cat,o){
  const cab=[],corpo=[];
  if(o.c)add(cab,o.c+' PM');
  if(cat=='pod'){add(cab,PTIPO[o.t]);add(cab,o.s);add(cab,EXEC[o.e]);if(typeof chRotulo=='function')add(cab,chRotulo(o))}
  else if(cat=='mag'){add(cab,o.ci!=null?o.ci+'º círculo':'');add(cab,MTIPO[o.t]);add(cab,ESC[o.es]);add(cab,EXEC[o.e]);add(cab,o.al?(ALC[o.al]||o.al):'');add(cab,o.av);add(cab,o.ar&&'Área: '+o.ar);add(cab,o.ef&&'Efeito: '+o.ef);add(cab,o.du?(DUR[o.du]||o.du)+(o.ds?' ('+o.ds+')':''):'');add(cab,o.rs&&'Resistência: '+o.rs);add(cab,o.dm&&o.dm.length?'Dano: '+o.dm.join(' + '):'')}
  else if(cat=='cls'){add(cab,o.v?'Variante de '+o.v:'Classe base');if(o.pv)add(cab,`${o.pv} PV/nível · ${o.pm} PM/nível · ${o.np} perícias à escolha`);add(corpo,o.in&&'Perícias: '+o.in);add(corpo,o.d);if(o.nv&&o.nv.length)add(corpo,'Habilidades por nível:\n'+o.nv.map(r=>`${r[0]}º: ${r[1]}`).join('\n'));(o.x||[]).forEach(x=>add(corpo,`${x[0]}. ${x[1]}`))}
  else if(cat=='rac'){add(cab,o.tam=='gra'?'Tamanho Grande':'');const at=ATR.filter(a=>o.a[a[0]]).map(a=>(o.a[a[0]]>0?'+':'')+o.a[a[0]]+' '+a[2]);if(at.length)add(cab,'Atributos: '+at.join(', '));add(corpo,o.d);(o.x||[]).forEach(x=>add(corpo,`${x[0]}. ${x[1]}`))}
  else if(cat=='ori'){add(cab,o.r&&'Região: '+o.r);add(corpo,o.d);add(corpo,o.b&&'Benefício: '+o.b);add(corpo,o.i&&'Itens: '+o.i);if(o.x)add(corpo,`${o.x[0]}. ${o.x[1]}`)}
  else if(cat=='par'){add(cab,(PTIPOS.find(t=>t[0]==o.t)||[])[1]||o.t);add(cab,o.rot);add(corpo,o.d);PNIVEIS.forEach(([k,l])=>{if(o[k])add(corpo,`${l}: ${o[k]}`)});add(corpo,o.fm&&'Como familiar: '+o.fm);add(corpo,o.nt)}
  if(cat=='pod'||cat=='mag'){add(corpo,o.d);(o.ap||[]).forEach(a=>add(corpo,'• '+a))}
  add(corpo,o.f&&'['+o.f+']');
  return {titulo:o.n||'Texto',corpo:[cab.join(' · '),...corpo].filter(Boolean).join('\n')}
 }

 /* item: usa o mesmo detalhe que aparece ao expandir o item, sem botões */
 function txtItem(i){const tmp=document.createElement('div');
  try{tmp.innerHTML=itemDet(i)}catch(e){}
  tmp.querySelectorAll('button,input,select,textarea,script,style').forEach(x=>x.remove());
  tmp.querySelectorAll('p,li,div,tr,h3,h4,h5,br').forEach(x=>x.after(document.createTextNode('\n')));
  return tmp.textContent.split('\n').map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean).join('\n')}

 /* manda ao chat: na mesa (se houver) ou só para você */
 function enviaMsg(pr){if(!chMesaCid()||CH.vis=='eu')return chLocal(pr,'',{personagem:chPersonagem()});return chEnvia('msg',pr,'',false,chPersonagem())}
 function envia(titulo,corpo){
  let r=String(corpo||'').trim()||String(titulo||'');
  if(r.length>MAX)r=r.slice(0,MAX).replace(/\s+\S*$/,'')+'\n… (texto cortado: passou do limite de uma mensagem)';
  enviaMsg([{txt:true,titulo:titulo||'Texto',corpo:r}]);
  if(typeof chAbrir=='function')chAbrir(true);
  if(typeof toast=='function')toast('💬 Texto enviado ao chat');
 }

 /* mini-ficha do VTT: k = "pod:id", "mag:id" ou "inv:id" */
 window.vtChatMF=function(k){
  const [tp,id]=String(k).split(':');
  const tk=VT.tokens.find(x=>x.id==VT.mf),f=vtFicha(tk);if(!f)return;
  if(tp=='inv'){const i=(f.inv||[]).find(x=>x.id==id);if(i)envia(i.n,txtItem(i));return}
  const o=((tp=='mag')?f.mag:f.pod||[]).find(x=>x.id==id);
  if(o){const t=txtCat(tp,o);envia(t.titulo,t.corpo)}
 };

 /* compêndio e ficha padrão */
 document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-cpchat],[data-fchat]');if(!b)return;
  e.preventDefault();e.stopPropagation();
  try{
   if(b.dataset.cpchat){const cat=b.dataset.cpchat,o=CAT()[cat]&&CAT()[cat][+b.dataset.i];if(!o)return;const t=txtCat(cat,o);return envia(t.titulo,t.corpo)}
   const kind=b.dataset.fchat,f=typeof cur=='function'?cur():null;
   if(!f)return toast('Abra uma ficha primeiro.');
   if(kind=='inv'){const i=(f.inv||[]).find(x=>x.id==b.dataset.id);if(!i)return;return envia(i.n,txtItem(i))}
   const o=((kind=='mag')?f.mag:f.pod||[]).find(x=>x.id==b.dataset.id);
   if(!o)return;const t=txtCat(kind,o);envia(t.titulo,t.corpo);
  }catch(err){console.warn('enviar ao chat:',err);if(typeof toast=='function')toast('Não consegui enviar o texto.')}
 },true);
})();
