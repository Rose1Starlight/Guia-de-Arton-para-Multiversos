/* Topo organizado. Os botões originais continuam no DOM (outros scripts dependem deles), só ficam escondidos;
   os novos lugares apenas "clicam" neles.
   · Compêndio: Biblioteca / Ameaças / Deuses Menores   · Ferramentas ▾: VTT, Jukebox, Encontro, Diário, Calendário
   · 🎨 (canto do título): Temas, com Modo claro/escuro, Econômico e Compacto   · Licantropia: ficha → Regras
   · Início: primeiro botão da barra */
(()=>{
 const q=s=>document.querySelector(s),hl=q('header.wrap .hl'),nav=q('#nav'),hbtn=q('header.wrap .hbtn');
 if(!hl||!nav||!hbtn)return;
 const el=(tag,cls,html)=>{const e=document.createElement(tag);e.className=cls||'';if(tag=='button')e.type='button';if(html)e.innerHTML=html;return e};
 const rot=(ic,tx)=>`<span class="tp-ic">${ic}</span><span class="tp-tx">${tx}</span>`;
 const lic=()=>[...hbtn.children].find(b=>b.textContent.includes('Licantropia'));
 const orig={mapa:()=>q('#mapab'),vtt:()=>q('#vttb'),jk:()=>q('#jkb'),enc:()=>q('#encb'),dia:()=>q('#diab'),cal:()=>nav.querySelector('[data-nav="calendario"]'),
  modo:()=>q('#tema'),eco:()=>q('#eco'),vista:()=>q('#vista')};
 const proxy=(k,ic,tx,cls)=>{const b=el('button',cls,rot(ic,tx));b.onclick=()=>{fecha();orig[k]()&&orig[k]().click()};return b};

 /* seções */
 nav.querySelectorAll('[data-nav]').forEach(b=>{const v=b.dataset.nav;
  if(['ameacas','deuses','calendario'].includes(v))b.classList.add('tp-fora');
  const m=b.textContent.trim().match(/^(\S+)\s+(.+)$/);if(m)b.innerHTML=rot(m[1],m[2])});
 ['fichas','compendio','mercado','regras','campanhas'].forEach(v=>{const b=nav.querySelector(`[data-nav="${v}"]`);if(b)nav.append(b)});

 /* menu Mesa */
 const mesaB=el('button','tp-mesa',rot('🧰',matchMedia('(max-width:640px)').matches?'Mais ▾':'Ferramentas ▾')),menu=el('div','tp-menu');menu.hidden=true;mesaB.setAttribute('aria-expanded','false');
 menu.append(proxy('mapa','🌍','Mapa'),proxy('vtt','🗺️','VTT'),proxy('jk','🎵','Jukebox'),proxy('enc','⚔️','Encontro'),proxy('dia','📔','Diário'),proxy('cal','🗓️','Calendário'));
 function fecha(){menu.hidden=true;mesaB.setAttribute('aria-expanded','false')}
 mesaB.onclick=e=>{e.stopPropagation();menu.hidden=!menu.hidden;mesaB.setAttribute('aria-expanded',String(!menu.hidden))};
 document.addEventListener('click',e=>{if(!menu.contains(e.target))fecha()});
 document.addEventListener('keydown',e=>{if(e.key=='Escape')fecha()});
 const caixa=el('div','tp-caixa');caixa.append(mesaB,menu);nav.append(caixa);

 /* temas no canto do título; o resto dos botões antigos some */
 [...hbtn.children].forEach(b=>{if(b.id!='temas')b.classList.add('tp-fora')});

 /* sub-abas do Compêndio */
 const sub=el('div','tp-sub wrap');
 [['compendio','📚 Biblioteca'],['ameacas','🐉 Ameaças'],['deuses','🌟 Deuses Menores']].forEach(([v,t])=>{const b=el('button','',t);b.dataset.sub=v;b.onclick=()=>nav.querySelector(`[data-nav="${v}"]`).click();sub.append(b)});
 q('header.wrap').after(sub);
 const marca=()=>{const v=document.body.dataset.view,dentro=['compendio','ameacas','deuses'].includes(v);
  sub.hidden=!dentro;sub.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sub==v)));
  if(dentro)nav.querySelector('[data-nav="compendio"]').setAttribute('aria-pressed','true')};
 new MutationObserver(marca).observe(document.body,{attributes:true,attributeFilter:['data-view']});
 nav.addEventListener('click',()=>setTimeout(marca));marca();

 /* aparência dentro da janela de Temas */
 const dlg=q('#modal');
 if(dlg)new MutationObserver(()=>{if(!dlg.classList.contains('dlg-temas')||dlg.querySelector('.tp-apar'))return;
  const d=el('div','tp-apar');d.append(proxy('modo','◐','Claro / escuro'),proxy('eco','🍃','Modo econômico'),proxy('vista','☰','Lista compacta'));
  const topo=dlg.querySelector('.topo');topo?topo.after(d):dlg.prepend(d)}).observe(dlg,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});

 /* ficha: abas em 5 grupos (os botões originais continuam, então clicar e arrastar seguem iguais) e Licantropia em Ajustes → Regras */
 const vf=q('#v-fichas'),GR=[['⚔️','Jogar',['main','mac','ef']],['💠','Poderes',['pod','dst','dmn','mag']],['🎒','Itens',['inv','fab','parc']],['📖','Perfil',['bio','plano']],['⚙️','Ajustes',['rx','aut','calc','cfg']]];
 const ultima={},grupoDe=k=>GR.findIndex(g=>g[2].includes(k));
 const arrumaFicha=()=>{if(typeof UI=='undefined')return;const t=vf.querySelector('.ftabs');if(!t)return;
  let at=grupoDe(UI.tab);if(at<0)at=GR.length-1;ultima[at]=UI.tab;
  t.querySelectorAll('[data-a="tab"]').forEach(b=>{let i=grupoDe(b.dataset.id);if(i<0)i=GR.length-1;b.classList.toggle('tp-fora',i!=at)});
  if(!vf.querySelector('.tp-grupos')){const g=el('div','tp-grupos');
   GR.forEach(([ic,nome,abas],i)=>{const b=el('button','',rot(ic,nome));b.setAttribute('aria-pressed',String(i==at));
    b.onclick=()=>{const tabs=[...vf.querySelectorAll('.ftabs [data-a="tab"]')],alvo=tabs.find(x=>x.dataset.id==ultima[i])||abas.map(k=>tabs.find(x=>x.dataset.id==k)).find(Boolean);if(alvo)alvo.click()};g.append(b)});
   t.before(g)}
  vf.querySelectorAll('.chb').forEach(c=>c.classList.toggle('tp-fora',at>1));
  if(UI.tab=='rx'&&!vf.querySelector('.tp-lic')&&lic()){const d=el('div','card tp-lic'),b=el('button','','🐺 Licantropia');b.onclick=()=>lic().click();d.append(b);t.after(d)}};
 if(vf){new MutationObserver(arrumaFicha).observe(vf,{childList:true,subtree:true});arrumaFicha()}
})();
