/* Layout opcional do VTT no estilo Foundry: abas à direita, ferramentas à esquerda e barra de dados.
   Só muda a apresentação (css/vtt-foundry.css). Carregar DEPOIS dos outros vtt-*.js. */
(function(){
 if(typeof vtLayout!='function')return;
 const K='arton-vtfd',root=document.documentElement;
 let on=false;try{on=localStorage.getItem(K)=='1'}catch(e){}
 let aba='chat';
 const ABAS=[['chat','💬','Chat'],['ini','⚔️','Combate'],['cen','🎬','Cenas','vtcenb','vtcen'],['map','🖼️','Mapas','vtmapbb','vtmapb'],['fic','📜','Fichas','vtbandb','vtband'],['pan','⚙️','Painel','vtpb','vtpan']];
 const DADOS=['d20','d20 vant','d20 desv','d4','d6','d8','d10','d12','2d6','d%'];
 const chat=v=>{if(typeof chAbrir=='function'&&$('chat')&&$('chat').hidden==v)chAbrir(v)};

 function mostra(){const d=$('vtt');if(!d||d.hidden)return;
  d.dataset.aba=root.dataset.vtfdAba=aba;
  d.querySelectorAll('[data-vtfd]').forEach(b=>b.setAttribute('aria-selected',b.dataset.vtfd==aba));
  const a=ABAS.find(x=>x[0]==aba);
  if(a[4]){const el=$(a[4]),b=$(a[3]);if(el&&b&&(el.hidden||el.classList.contains('vtmin'))&&!b.hidden)b.click()}
  chat(aba=='chat')}

 function monta(){const d=$('vtt'),tl=$('vtfl-tl');if(!d||!tl)return;
  if(!$('vtfd-btn')){const b=document.createElement('button');b.id='vtfd-btn';b.type='button';b.title='Alternar o layout da mesa';tl.appendChild(b);
   b.onclick=()=>{on=!on;try{localStorage.setItem(K,on?'1':'0')}catch(e){}if(!on)chat(false);aplica();if(typeof vtUiAplica=='function')vtUiAplica();dispatchEvent(new Event('resize'))}}
  if(!$('vtfd-side')){
   const s=document.createElement('div');s.id='vtfd-side';
   s.innerHTML='<div class="vtfd-comb"><button type="button" data-vtfdc>＋ Criar combate</button><p>Sem combates.</p></div>';
   const n=document.createElement('nav');n.id='vtfd-abas';n.setAttribute('role','tablist');n.setAttribute('aria-label','Abas da mesa');
   n.innerHTML=ABAS.map(a=>`<button type="button" role="tab" data-vtfd="${a[0]}" title="${a[2]}" aria-label="${a[2]}">${a[1]}</button>`).join('')+'<button type="button" data-vtfdx="jukebox" title="Jukebox" aria-label="Jukebox">🎵</button><button type="button" data-vtfdx="scriptorium" title="Scriptorium" aria-label="Scriptorium">📖</button>';
   const h=document.createElement('div');h.id='vtfd-hot';
   h.innerHTML=DADOS.map((v,i)=>`<button type="button" data-vtfdd="${v}" title="Rolar ${v}"><small>${(i+1)%10}</small>${v.replace('d20 ','')}</button>`).join('');
   d.append(s,n,h);
   n.onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();
    if(b.dataset.vtfdx){const o=d.querySelector(`[data-vtb="${b.dataset.vtfdx}"]:not([data-vtfdx])`);if(o)o.click();return}
    aba=b.dataset.vtfd;mostra()};
   h.onclick=e=>{const b=e.target.closest('[data-vtfdd]');if(!b||typeof chComando!='function')return;e.stopPropagation();aba='chat';mostra();chComando(b.dataset.vtfdd)};
   s.onclick=e=>{if(e.target.closest('[data-vtfdc]')){e.stopPropagation();const b=$('vtinib');if(b)b.click()}}}
  aplica()}

 /* junta as duas barras num menu só; no layout padrão elas voltam ao lugar */
 function junta(){const d=$('vtt'),L=$('vtfl-left'),R=$('vtfl-right');if(!d||!L||!R)return;let c=$('vtfd-rail');
  if(on&&innerWidth>760){if(!c){c=document.createElement('div');c.id='vtfd-rail';d.appendChild(c)}if(R.parentNode!=c)c.append(R,L)}
  else if(c){d.append(L,R);c.remove()}}
 function aplica(){root.toggleAttribute('data-vtfd',on);junta();
  const b=$('vtfd-btn');if(b){b.textContent=on?'↩ Layout padrão':'🎲 Layout Foundry';b.setAttribute('aria-pressed',on)}
  /* as abas de mestre somem para os jogadores */
  ABAS.forEach(a=>{const t=document.querySelector(`#vtfd-abas [data-vtfd="${a[0]}"]`),o=a[3]&&$(a[3]);if(t&&(a[0]=='cen'||a[0]=='map'))t.hidden=!!(o&&o.hidden)});
  if(on&&innerWidth>760)setTimeout(mostra,0)}

 addEventListener('resize',junta);
 let ocupado=false;
 const _l=vtLayout;
 vtLayout=function(){if(on&&innerWidth>760&&VT.ui)VT.ui.rl=VT.ui.rr='ico';const r=_l.apply(this,arguments);if(!ocupado){ocupado=true;setTimeout(()=>{try{monta()}catch(e){console.error('vtt-foundry',e)}ocupado=false},0)}return r};
})();
