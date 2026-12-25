/* Barra numerada do layout Foundry: 5 fileiras de 10, salvas por mesa (e na conta, via camp_pastas 'hot:<campanha>').
   Arraste um macro ou magia da mini-ficha para um espaço, ou clique num vazio para criar. */
(function(){
 const DADOS=['d20','d20 vant','d20 desv','d4','d6','d8','d10','d12','2d6','d%'];
 const novo=()=>[DADOS.map(v=>({n:v.replace('d20 ',''),cmd:v})),...[1,2,3,4].map(()=>Array(10).fill(null))];
 let chave=null,H={pags:novo(),dirty:false},pag=0,arr=null,engole=false;
 const bar=()=>$('vtfd-hot'),nuvem=()=>chave!='local'&&typeof NV!='undefined'&&NV.sb&&NV.user;
 const guarda=()=>{try{localStorage.setItem('arton_hot:'+chave,JSON.stringify(H))}catch(e){}};
 async function envia(){if(!nuvem())return;const c=chave,d=H;
  try{const r=await NV.sb.from('camp_pastas').upsert({owner:NV.user.id,campaign_id:'hot:'+c,data:{pags:d.pags}},{onConflict:'owner,campaign_id'});
   if(r.error)throw r.error;if(chave==c&&H===d){H.dirty=false;guarda()}}catch(e){console.warn('barra na nuvem:',e)}}
 const salva=()=>{H={pags:H.pags,dirty:true};guarda();desenha();envia()};
 let baixado='';
 async function troca(){if(typeof VT=='undefined'||!VT.open)return;const c=VT.cid||'local';
  if(c!=chave){chave=c;pag=0;H={pags:novo(),dirty:false};try{const j=JSON.parse(localStorage.getItem('arton_hot:'+c));if(j&&j.pags)H=j}catch(e){}desenha()}
  else if(bar()&&!bar().firstChild)desenha();
  if(!nuvem()||baixado==c)return;baixado=c;
  if(H.dirty)return envia();
  const r=await NV.sb.from('camp_pastas').select('data').eq('owner',NV.user.id).eq('campaign_id','hot:'+c).maybeSingle();
  if(!r.error&&r.data&&chave==c&&!H.dirty){H={pags:r.data.data.pags,dirty:false};guarda();desenha()}}
 function desenha(){const h=bar();if(!h)return;
  h.innerHTML=H.pags[pag].map((s,i)=>`<button type="button" data-hb="${i}" title="${s?esc(s.n)+' (botão direito: editar)':'Vazio: clique para criar ou arraste um macro ou magia'}"><small>${(i+1)%10}</small><span>${s?((s.t=='atq'||s.ad)?'⚔ ':'')+esc(s.n):''}</span></button>`).join('')+
   `<div class="hbp"><button type="button" data-hbp="-1" aria-label="Fileira anterior"${pag?'':' disabled'}>▲</button><b>${pag+1}</b><button type="button" data-hbp="1" aria-label="Próxima fileira"${pag<4?'':' disabled'}>▼</button></div>`}
 function usa(i){const s=H.pags[pag][i];if(!s)return edita(i);
  const t=document.querySelector('#vtfd-abas [data-vtfd="chat"]');if(t)t.click();
  if(s.cmd){if(typeof chComando=='function')chComando(s.cmd);return}
  if((s.t=='atq'||s.ad)){const f=FX.fichas.find(x=>x.id==s.f);if(!f){toast('Ficha não carregada.');return}
   let d=null;try{d=derive(f)}catch(e){}const k=d?(d.atq||[]).findIndex(a=>a.id==s.m):-1;
   if(k<0){toast('Esse ataque não existe mais na ficha.');return}
   const tk=VT.tokens.find(x=>x.char==f.id)||{nome:f.nome,char:f.id};
   try{vtRola(tk,f,'atq',k,s.ad||(s.d===false?'atq':'ambos'))}catch(e){toast('Não consegui rolar este ataque.')}
   return}
  const f=FX.fichas.find(x=>x.id==s.f);
  if(s.t=='mag'){const g=f&&(f.mag||[]).find(x=>x.id==s.m);
   if(!g){toast('Essa magia não está disponível (ficha não carregada ou magia removida).');return}
   if(!vtFichaEd(f)){toast('Somente leitura: você não pode editar esta ficha.');return}
   mjLancar(f,g,()=>{vtSync();VT.mfH='';vtMF()});return}
  const m=f&&(f.macros||[]).find(x=>x.id==s.m);
  if(!m){toast('Esse macro não está disponível (ficha não carregada ou macro apagado).');return}
  if(mcTemCusto(m)&&!vtFichaEd(f)){toast('Somente leitura: este macro gasta recursos da ficha.');return}
  try{mcRodar(f,derive(f),m)}catch(e){toast('Não consegui rolar esta macro.')}
  if(mcTemCusto(m))vtSync()}
 function edita(i){const p=pag,s=H.pags[p][i],daFicha=s&&!s.cmd,atq=daFicha&&(s.t=='atq'||s.ad);
  modal(`<div class="topo"><h2>Espaço ${(i+1)%10}, fileira ${p+1}</h2><button data-fechar aria-label="Fechar">✕</button></div>
  <label class="fld">Nome<input id="hb-n" maxlength="30" value="${esc(s?s.n:'')}"></label>
  ${atq?`<label class="fld">Ao usar<select id="hb-ad">${[['ambos','Ataque + dano'],['atq','Só ataque'],['dano','Só dano']].map(([k,l])=>`<option value="${k}"${(s.ad||(s.d===false?'atq':'ambos'))==k?' selected':''}>${l}</option>`).join('')}</select></label>`:daFicha?'<p class="mut">Atalho da ficha. Para mudar o que ele faz, edite na ficha.</p>':`<label class="fld">Rolagem<input id="hb-c" maxlength="200" placeholder="1d20+5 ; dano: 1d8+3" value="${esc(s?s.cmd:'')}"></label>`}
  <div class="acoes"><button class="pri" id="hb-ok">Salvar</button>${s?'<button id="hb-del">Remover da barra</button>':''}<button data-fechar>Cancelar</button></div>`);
  $('hb-ok').onclick=()=>{if(atq){H.pags[p][i]={n:$('hb-n').value.trim()||s.n,f:s.f,m:s.m,t:'atq',ad:$('hb-ad').value};salva();$('modal').close();return}
   const cmd=daFicha?'':$('hb-c').value.trim(),n=$('hb-n').value.trim()||cmd;
   if(!daFicha&&!cmd){$('hb-c').focus();return}
   H.pags[p][i]=daFicha?{n:n||s.n,f:s.f,m:s.m,t:s.t||'mac'}:{n,cmd};salva();$('modal').close()};
  if(s)$('hb-del').onclick=()=>{H.pags[p][i]=null;salva();$('modal').close()}}
 /* ataque solto na barra: escolhe se rola só o ataque ou ataque + dano */
 function atqPergunta(slot,p,i){modal(`<div class="topo"><h2>⚔ ${esc(slot.n)}</h2><button data-fechar aria-label="Fechar">✕</button></div>
  <p class="mut">O que este espaço faz quando você usa?</p>
  <div class="acoes"><button class="pri" id="hb-a1">🎲 Ataque + dano</button><button id="hb-a2">🎯 Só ataque</button><button id="hb-a3">💥 Só dano</button><button data-fechar>Cancelar</button></div>`);
  const fim=ad=>{H.pags[p][i]={...slot,ad};salva();$('modal').close()};
  $('hb-a1').onclick=()=>fim('ambos');$('hb-a2').onclick=()=>fim('atq');$('hb-a3').onclick=()=>fim('dano')}
 document.addEventListener('click',e=>{if(engole){engole=false;e.stopPropagation();e.preventDefault();return}
  const b=e.target.closest&&e.target.closest('#vtfd-hot button');if(!b)return;e.stopPropagation();
  if(b.dataset.hbp){pag=Math.min(4,Math.max(0,pag+ +b.dataset.hbp));desenha()}else usa(+b.dataset.hb)},true);
 document.addEventListener('contextmenu',e=>{const b=e.target.closest&&e.target.closest('#vtfd-hot [data-hb]');if(b){e.preventDefault();e.stopPropagation();edita(+b.dataset.hb)}},true);
 /* arrastar um macro da mini-ficha até a barra */
 const alvo=e=>{const el=document.elementFromPoint(e.clientX,e.clientY);return el&&el.closest('#vtfd-hot [data-hb]')};
 document.addEventListener('pointerdown',e=>{engole=false;
  /* ataque da aba Resumo (⚔) da mini-ficha */
  const at=e.target.closest&&e.target.closest('#vtmf .vtat>div');
  if(at&&e.button==0&&!e.target.closest('button')){const bt=at.querySelector('button[data-k]'),tk=VT.tokens.find(x=>x.id==VT.mf),f=vtFicha(tk);
   let d=null;try{d=f&&derive(f)}catch(x){}const w=d&&bt?(d.atq||[])[+bt.dataset.k]:null;
   if(w){arr={x:e.clientX,y:e.clientY,f:f.id,m:w.id,t:'atq',n:w.n||'Ataque',g:null};e.preventDefault()}return}const b=e.target.closest&&e.target.closest('#vtmf details.vtit[data-vtk^="mac:"]>summary,#vtmf details.vtit[data-vtk^="mag:"]>summary');if(!b||e.button>0)return;
  const t=b.parentNode.dataset.vtk.slice(0,3),id=b.parentNode.dataset.vtk.slice(4),f=vtFicha(VT.tokens.find(x=>x.id==VT.mf)),m=f&&((t=='mag'?f.mag:f.macros)||[]).find(x=>x.id==id);
  if(m)arr={x:e.clientX,y:e.clientY,f:f.id,m:m.id,t,n:m.n||'Macro',g:null}},true);
 document.addEventListener('dragstart',e=>{if(arr)e.preventDefault()},true);
 document.addEventListener('pointermove',e=>{if(!arr)return;if(!arr.g){if(Math.hypot(e.clientX-arr.x,e.clientY-arr.y)<8)return;arr.g=document.createElement('div');arr.g.className='hbghost';arr.g.textContent=arr.n;document.body.appendChild(arr.g)}
  arr.g.style.left=e.clientX+10+'px';arr.g.style.top=e.clientY+10+'px'});
 const solta=e=>{if(!arr)return;const a=arr;arr=null;if(!a.g)return;a.g.remove();engole=true;setTimeout(()=>engole=false,60);
  const s=e.type=='pointerup'&&alvo(e);if(s){if(a.t=='atq')return atqPergunta({n:a.n,f:a.f,m:a.m,t:'atq'},pag,+s.dataset.hb);H.pags[pag][+s.dataset.hb]={n:a.n,f:a.f,m:a.m,t:a.t};salva()}};
 document.addEventListener('pointerup',solta,true);document.addEventListener('pointercancel',solta,true);
 /* teclas 1–0 */
 document.addEventListener('keydown',e=>{if(typeof VT=='undefined'||!VT.open||!/^[0-9]$/.test(e.key)||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  if(e.target.matches('input,select,textarea')||document.querySelector('dialog[open]')||!bar()||!bar().offsetParent&&!bar().getClientRects().length)return;
  e.preventDefault();usa((+e.key+9)%10)});
 setInterval(()=>troca().catch(e=>console.warn(e)),800);
})();
