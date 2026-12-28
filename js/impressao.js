/* =====================================================================
   🖨️ FICHA PARA IMPRIMIR / PDF (js/impressao.js)
   Botão “🖨️ Imprimir / PDF” no cabeçalho da ficha. Monta uma folha limpa (A4, preto no branco, sem tema)
   com os números JÁ calculados pelo site (derive): atributos, PV/PM/Defesa, perícias, ataques, poderes, magias,
   inventário e dinheiro — e abre o diálogo de impressão do navegador (escolha “Salvar como PDF”).
   Fichas de campanha também funcionam. Não grava nada.
   ===================================================================== */
(function(){
 'use strict';
 const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const sg=n=>(n>=0?'+':'')+n;
 const cut=(s,n)=>{s=String(s||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s};
 const CSS=`@page{size:A4;margin:12mm}*{box-sizing:border-box}body{font:11px/1.35 Georgia,'Times New Roman',serif;color:#000;margin:0}
 h1{font-size:22px;margin:0}h2{font-size:12px;letter-spacing:.08em;text-transform:uppercase;border-bottom:1.5px solid #000;margin:12px 0 5px;padding-bottom:2px}
 .sub{color:#333;margin:2px 0 8px}.g{display:grid;gap:6px}.c6{grid-template-columns:repeat(6,1fr)}.c4{grid-template-columns:repeat(4,1fr)}.c2{grid-template-columns:1fr 1fr;gap:4px 16px}
 .b{border:1.2px solid #000;border-radius:5px;padding:4px 6px;text-align:center}.b small{display:block;font-size:9px;text-transform:uppercase;letter-spacing:.06em;color:#333}.b b{font-size:17px}
 table{border-collapse:collapse;width:100%}td,th{border-bottom:.6px solid #999;padding:2px 4px;text-align:left;vertical-align:top}th{font-size:9px;text-transform:uppercase}
 .n{text-align:right;white-space:nowrap}.t{font-weight:bold}.pb{break-inside:avoid}.m{color:#444;font-size:10px}ul{margin:0;padding-left:16px}li{margin:1px 0}
 .pd{break-inside:avoid;margin:0 0 3px}.pd b{font-size:11px}@media print{.sem{display:none}}`;
 function html(f,D){
  const cls=(f.classes||[]).filter(c=>c.n).map(c=>c.n+' '+c.niv).join(' / ')||'Sem classe';
  const atr=ATR.map(([k,l,a])=>`<div class="b"><small>${a}</small><b>${sg(D.atr[k])}</b></div>`).join('');
  const sk=skillList(f).map(s=>({l:s.l,at:(D.sk[s.k]||{}).at,t:(D.sk[s.k]||{}).tot,tr:(D.sk[s.k]||{}).tr})).filter(s=>s.t!=null);
  const meta=Math.ceil(sk.length/2),col=L=>`<table>${L.map(s=>`<tr><td class="${s.tr?'t':''}">${s.tr?'● ':'○ '}${esc(s.l)} <span class="m">(${esc(String(s.at||'').toUpperCase())})</span></td><td class="n">${sg(s.t)}</td></tr>`).join('')}</table>`;
  const atq=D.atq.map(a=>`<tr><td><b>${esc(a.n)}</b></td><td class="n">${sg(a.bAtq)}</td><td>${esc(a.danoF||a.dano||'—')} ${esc(a.tdano||'')}</td><td>${a.critA<20?a.critA+'–20':'20'}/x${a.critM}</td><td>${esc(a.alc||'—')}</td></tr>`).join('');
  const pods=(f.pod||[]).filter(p=>p.on!==false).map(p=>`<div class="pd"><b>${esc(p.n)}</b>${p.c?` <span class="m">(${esc(typeof p.c=='number'?p.c+' PM':p.c)})</span>`:''} <span class="m">${esc(cut(p.d||p.desc||'',230))}</span></div>`).join('');
  const mags=(f.mag||[]).map(m=>`<div class="pd"><b>${esc(m.n)}</b> <span class="m">${[m.ci?m.ci+'º círculo':'',m.c?m.c+' PM':'',m.al||'',m.du||'',(m.dm&&m.dm.length)?'dano '+m.dm.join(' + '):''].filter(Boolean).map(esc).join(' · ')}</span></div>`).join('');
  const inv=(f.inv||[]).map(i=>`<tr><td>${i.eq?'▣':'☐'} ${esc(i.n)}${i.q>1?' ×'+i.q:''}</td><td class="n">${i.car===false?'—':(+i.esp||0)*(+i.q||1)} esp.</td></tr>`).join('');
  const din=f.din||{};
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(f.nome||'Ficha')}</title><style>${CSS}</style></head><body>
  <h1>${esc(f.nome||'Sem nome')}</h1><div class="sub">${esc([f.raca,...origensDe(f),cls,'nível '+D.nivel,f.div?'devoto de '+f.div:'',f.jog?'jogador: '+f.jog:''].filter(Boolean).join(' · '))}</div>
  <div class="g c6">${atr}</div>
  <div class="g c4" style="margin-top:6px"><div class="b"><small>PV</small><b>${f.pv&&f.pv.v!=null?f.pv.v:D.pvMax} / ${D.pvMax}</b></div><div class="b"><small>PM</small><b>${f.pm&&f.pm.v!=null?f.pm.v:D.pmMax} / ${D.pmMax}</b></div><div class="b"><small>Defesa</small><b>${D.def}</b></div><div class="b"><small>CD</small><b>${D.cd}</b></div></div>
  <div class="m" style="margin-top:4px">Deslocamento ${esc(f.desl||9)} m · RD ${D.rd||0} · Carga ${D.carga.v}/${D.carga.limit} espaços · XP ${f.xp||0}</div>
  <h2>Ataques</h2><table><tr><th>Arma</th><th class="n">Ataque</th><th>Dano</th><th>Crítico</th><th>Alcance</th></tr>${atq}</table>
  <h2>Perícias <span class="m" style="text-transform:none;letter-spacing:0">(● treinada)</span></h2><div class="g c2"><div>${col(sk.slice(0,meta))}</div><div>${col(sk.slice(meta))}</div></div>
  ${pods?`<h2>Poderes e habilidades</h2>${pods}`:''}${mags?`<h2>Magias</h2>${mags}`:''}
  <h2>Inventário</h2><div class="pb"><table>${inv||'<tr><td class="m">vazio</td></tr>'}</table><div class="m" style="margin-top:4px">T$ ${(typeof walletC=='function'?walletC(din)/10:0).toLocaleString('pt-BR')}</div></div>
  ${(()=>{const b=f.bio||{},l=BIO_GRUPOS.flatMap(g=>g[2]).map(c=>[c[1],b[c[0]]]).concat((b.extra||[]).map(x=>[x.t||'Campo',x.v])).filter(x=>String(x[1]||'').trim());return l.length?`<h2>Biografia</h2>${l.map(([t,v])=>`<div class="m"><b>${esc(t)}:</b> ${esc(cut(v,600))}</div>`).join('')}`:''})()}
  </body></html>`}
 function imprime(){
  const f=typeof cur=='function'?cur():null;if(!f){if(typeof toast=='function')toast('Abra uma ficha primeiro.');return}
  let h;try{h=html(f,derive(f))}catch(e){console.warn('[impressao]',e);if(typeof toast=='function')toast('Não consegui montar a folha desta ficha.');return}
  const fr=document.createElement('iframe');fr.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';fr.setAttribute('aria-hidden','true');
  fr.onload=()=>{try{fr.contentWindow.focus();fr.contentWindow.print()}catch(e){if(typeof toast=='function')toast('O navegador bloqueou a impressão.')}setTimeout(()=>fr.remove(),60000)};
  fr.srcdoc=h;document.body.appendChild(fr)}
 window.imprimeFicha=imprime;window.htmlFichaImpressao=html;
 let agenda=0;
 function botao(){const r=document.getElementById('fx');if(!r)return;const hd=r.querySelector('.fhead');if(!hd||hd.querySelector('#impb'))return;
  const b=document.createElement('button');b.id='impb';b.type='button';b.className='mini';b.title='Folha limpa para imprimir ou salvar em PDF';b.textContent='🖨️ Imprimir / PDF';b.addEventListener('click',imprime);
  const topo=hd.querySelector('.ftopo');if(topo){topo.appendChild(b);return}
  const alvo=hd.querySelector('.fgrid');(alvo||hd).insertAdjacentElement(alvo?'afterend':'beforeend',b)}
 botao();new MutationObserver(()=>{if(agenda)return;agenda=setTimeout(()=>{agenda=0;botao()},300)}).observe(document.body,{childList:true,subtree:true});
})();
