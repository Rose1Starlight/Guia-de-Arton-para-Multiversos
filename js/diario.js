/* =====================================================================
   📔 DIÁRIO DA SESSÃO (js/diario.js, css/diario.css)
   Registra sozinho, por sessão: rolagens do chat da mesa (inclui dano, cura e condições do VTT), derrotados,
   XP, tesouro, descansos e as notas que você escrever. No fim: resumo automático, copiar, exportar Markdown/TXT.
   • Botão 📔 Diário no topo. “Nova sessão” fecha a atual e abre outra.
   • Fica no navegador (localStorage arton_diario); em campanha online cada aparelho guarda o que viu.
   • Eventos vêm de ArtonEv (js/automacao-mesa.js) e do chat (chAdd0).
   ===================================================================== */
(function(){
 'use strict';
 const KEY='arton_diario',MAX=2500;
 let D={atual:null,sessoes:[]};
 try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&Array.isArray(s.sessoes))D=s}catch(e){}
 const salva=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){if(typeof toast=='function')toast('Sem espaço para guardar o diário neste navegador. Exporte e apague sessões antigas.')}};
 const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const $d=id=>document.getElementById(id);
 const agora=()=>new Date();
 const dataBR=d=>new Date(d).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});
 const horaBR=d=>new Date(d).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
 function nova(nome){const s={id:'s'+Date.now().toString(36),nome:nome||'Sessão de '+dataBR(agora()),ini:agora().toISOString(),ev:[]};D.sessoes.push(s);D.atual=s.id;salva();return s}
 const atual=()=>D.sessoes.find(s=>s.id==D.atual)||nova();
 const ST={ver:null,fil:{roll:true,ev:true,nota:true},aberto:false};
 const ICO={roll:'🎲',pv0:'💀',pvup:'💚',descanso:'🏕️',xp:'⭐',tesouro:'💎',nota:'📝'};
 function reg(tipo,txt,extra){
  if(!txt)return;const s=atual();
  s.ev.push(Object.assign({t:agora().toISOString(),k:tipo,x:String(txt).slice(0,400)},extra||{}));
  if(s.ev.length>MAX)s.ev.splice(0,s.ev.length-MAX);
  salva();if(ST.aberto&&(!ST.ver||ST.ver==s.id))desenha(true)}

 /* ---------- fontes de eventos ---------- */
 {const o=window.chAdd0;
  if(typeof o=='function')window.chAdd0=function(m){const r=o.apply(this,arguments);
   try{if(r!==false&&m&&m.kind=='roll'&&Array.isArray(m.partes)&&m.partes.length){
    const quem=(m.personagem||m.autor||'').trim(),p=m.partes.map(x=>[x.titulo,x.total!==''&&x.total!=null?'= '+x.total:''].filter(Boolean).join(' ')).join(' · ');
    const crit=m.partes.some(x=>/cr[ií]tico|20 natural/i.test(String(x.titulo)+String(x.detalhe||'')));
    reg('roll',(quem?quem+': ':'')+p,crit?{c:1}:null)}}catch(e){}
   return r}}
 const on=(n,f)=>document.addEventListener('arton:'+n,e=>{try{f(e.detail||{})}catch(x){}});
 on('pv0',d=>reg('pv0',`${d.nome} caiu a 0 PV${d.am?' (derrotado)':''}`));
 on('pvup',d=>reg('pvup',`${d.nome} voltou a ter PV`));
 on('descanso',d=>reg('descanso',`${d.ficha||'Personagem'} descansou${d.mult>=999||d.mult==1e9?' (total)':d.mult?' ('+d.mult+'×)':''}${d.extra?' — '+d.extra:''}`));
 on('xp',d=>reg('xp',`${Number(d.cada).toLocaleString('pt-BR')} XP para ${(d.fichas||[]).join(', ')}`+((d.avisos||[]).length?' — '+d.avisos.join('; '):'')));
 on('tesouro',d=>reg('tesouro',`Tesouro: ${d.dinheiro} (${d.porCabeca} para ${(d.fichas||[]).join(', ')})`+((d.itens||[]).length?`; itens com ${d.com}: ${d.itens.join(' | ')}`:'')));
 on('nota',d=>reg('nota',d.txt));

 /* ---------- resumo e exportação ---------- */
 function resumo(s){
  const c=k=>s.ev.filter(e=>e.k==k).length,rolls=c('roll'),crits=s.ev.filter(e=>e.c).length;
  const xp=s.ev.filter(e=>e.k=='xp').map(e=>e.x),der=s.ev.filter(e=>e.k=='pv0'&&/derrotado/.test(e.x)).length,quedas=c('pv0')-der;
  const ini=new Date(s.ini),fim=s.ev.length?new Date(s.ev[s.ev.length-1].t):ini,min=Math.max(1,Math.round((fim-ini)/60000));
  return {linhas:[`${rolls} rolagem(ns)${crits?` (${crits} crítico(s))`:''}`,`${der} ameaça(s) derrotada(s)${quedas?` · ${quedas} personagem(ns) caiu a 0 PV`:''}`,`${c('xp')} distribuição(ões) de XP · ${c('tesouro')} tesouro(s) · ${c('descanso')} descanso(s)`,`duração registrada: ${min>=60?Math.floor(min/60)+' h ':''}${min%60} min`],xp}}
 function md(s){
  const r=resumo(s);let o=`# ${s.nome}\n\n*${dataBR(s.ini)}, ${horaBR(s.ini)}*\n\n## Resumo\n\n${r.linhas.map(l=>'- '+l).join('\n')}\n\n`;
  const nt=s.ev.filter(e=>e.k=='nota');if(nt.length)o+=`## Notas\n\n${nt.map(e=>`- **${horaBR(e.t)}** ${e.x}`).join('\n')}\n\n`;
  const ev=s.ev.filter(e=>e.k!='roll'&&e.k!='nota');if(ev.length)o+=`## Acontecimentos\n\n${ev.map(e=>`- ${ICO[e.k]||'•'} **${horaBR(e.t)}** ${e.x}`).join('\n')}\n\n`;
  const rl=s.ev.filter(e=>e.k=='roll');if(rl.length)o+=`## Rolagens\n\n${rl.map(e=>`- ${horaBR(e.t)} ${e.x}${e.c?' ⭐':''}`).join('\n')}\n`;
  return o}
 function baixa(nome,txt,tipo){const b=new Blob([txt],{type:tipo+';charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nome;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
 const slug=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9 _.-]/g,'').trim().replace(/\s+/g,'-')||'sessao';

 /* ---------- painel ---------- */
 function desenha(soLista){
  const p=$d('diap');if(!p)return;const s=D.sessoes.find(x=>x.id==(ST.ver||D.atual))||atual(),b=p.querySelector('.dia-b');
  const evs=s.ev.filter(e=>(e.k=='roll'&&ST.fil.roll)||(e.k=='nota'&&ST.fil.nota)||(e.k!='roll'&&e.k!='nota'&&ST.fil.ev));
  const lista=evs.slice(-300).reverse().map(e=>`<div class="dia-e${e.c?' c':''}"><span class="dia-t">${horaBR(e.t)}</span><span>${ICO[e.k]||'•'} ${esc(e.x)}</span></div>`).join('')||'<p class="mut">Nada registrado ainda.</p>';
  const l=b.querySelector('.dia-l');if(soLista&&l){l.innerHTML=lista;return}
  const r=resumo(s);
  b.innerHTML=`<div class="dia-f"><select id="dia-ses" aria-label="Sessão">${D.sessoes.slice().reverse().map(x=>`<option value="${x.id}"${x.id==s.id?' selected':''}>${esc(x.nome)}${x.id==D.atual?' (atual)':''}</option>`).join('')}</select><button type="button" data-dia="nova">＋ Nova sessão</button></div>
   <div class="dia-f"><input id="dia-nome" value="${esc(s.nome)}" aria-label="Nome da sessão"></div>
   <div class="dia-r">${r.linhas.map(esc).join('<br>')}</div>
   <div class="dia-f"><input id="dia-nota" placeholder="📝 Escrever uma nota (Enter)" aria-label="Nova nota"></div>
   <div class="dia-f dia-fil"><label><input type="checkbox" data-df="roll"${ST.fil.roll?' checked':''}> 🎲 rolagens</label><label><input type="checkbox" data-df="ev"${ST.fil.ev?' checked':''}> ⭐ eventos</label><label><input type="checkbox" data-df="nota"${ST.fil.nota?' checked':''}> 📝 notas</label></div>
   <div class="dia-l">${lista}</div>
   <div class="dia-f"><button type="button" data-dia="copia">📋 Copiar resumo</button><button type="button" data-dia="md">⬇ Markdown</button><button type="button" data-dia="txt">⬇ Texto</button><button type="button" data-dia="apaga">🗑 Apagar</button></div>`}
 function monta(){
  if($d('diap'))return;const p=document.createElement('div');p.id='diap';p.hidden=true;
  p.innerHTML='<div class="dia-h"><b>📔 Diário da sessão</b><span class="grow"></span><button type="button" data-dia="fecha" title="Fechar">✕</button></div><div class="dia-b"></div>';
  document.body.appendChild(p);
  p.addEventListener('click',e=>{const b=e.target.closest('[data-dia]');if(!b)return;const a=b.dataset.dia,s=D.sessoes.find(x=>x.id==(ST.ver||D.atual))||atual();
   if(a=='fecha')return fecha();
   if(a=='nova'){const n=nova();ST.ver=n.id;return desenha()}
   if(a=='copia'){const t=md(s).split('## Rolagens')[0];(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast&&toast('Resumo copiado.')).catch(()=>toast&&toast('Não consegui copiar: use ⬇ Markdown.'));return}
   if(a=='md')return baixa(slug(s.nome)+'.md',md(s),'text/markdown');
   if(a=='txt')return baixa(slug(s.nome)+'.txt',md(s).replace(/^#+ /gm,'').replace(/\*\*|\*/g,''),'text/plain');
   if(a=='apaga'){if(!confirm('Apagar a sessão “'+s.nome+'” do diário? Isso não tem volta (exporte antes, se quiser).'))return;D.sessoes=D.sessoes.filter(x=>x!==s);if(D.atual==s.id)D.atual=null;ST.ver=null;salva();return desenha()}});
  p.addEventListener('change',e=>{const t=e.target;
   if(t.id=='dia-ses'){ST.ver=t.value;return desenha()}
   if(t.dataset.df){ST.fil[t.dataset.df]=t.checked;return desenha()}
   if(t.id=='dia-nome'){const s=D.sessoes.find(x=>x.id==(ST.ver||D.atual));if(s){s.nome=t.value.trim().slice(0,80)||s.nome;salva()}}});
  p.addEventListener('keydown',e=>{e.stopPropagation();if(e.key=='Enter'&&e.target.id=='dia-nota'){const v=e.target.value.trim();if(v){reg('nota',v);e.target.value='';const q=$d('dia-nota');if(q)q.focus()}}});
  p.addEventListener('keyup',e=>e.stopPropagation())}
 function abre(){monta();$d('diap').hidden=false;ST.aberto=true;ST.ver=null;desenha()}
 function fecha(){const p=$d('diap');if(p)p.hidden=true;ST.aberto=false}
 window.diarioAbre=abre;window.diarioReg=reg;

 let agenda=0;
 function botao(){const h=document.querySelector('.hbtn');if(h&&!$d('diab')){const b=document.createElement('button');b.id='diab';b.type='button';b.title='Diário da sessão (registra rolagens, derrotados, XP e tesouro)';b.textContent='📔 Diário';b.addEventListener('click',()=>ST.aberto?fecha():abre());const j=$d('jkb');if(j)j.after(b);else h.appendChild(b)}}
 botao();new MutationObserver(()=>{if(agenda)return;agenda=setTimeout(()=>{agenda=0;botao()},400)}).observe(document.body,{childList:true,subtree:true});
})();
