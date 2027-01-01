/* ⚙️ Editor de automação sem código + escolhas. Botão flutuante: atua na ficha aberta. */
(function(){
 'use strict';
 const PER={acro:'Acrobacia',ades:'Adestramento',atle:'Atletismo',atua:'Atuação',cava:'Cavalgar',conh:'Conhecimento',cura:'Cura',dipl:'Diplomacia',enga:'Enganação',fort:'Fortitude',furt:'Furtividade',guer:'Guerra',inic:'Iniciativa',inti:'Intimidação',intu:'Intuição',inve:'Investigação',joga:'Jogatina',ladi:'Ladinagem',luta:'Luta',mist:'Misticismo',nobr:'Nobreza',perc:'Percepção',pilo:'Pilotagem',pont:'Pontaria',refl:'Reflexos',reli:'Religião',sobr:'Sobrevivência',vont:'Vontade'};
 const ALVOS={'':'(nenhum)',def:'Defesa',atk:'Ataque',dano:'Dano',...Object.fromEntries(Object.entries(PER).map(([k,v])=>['sk:'+k,v]))};
 const CONDS=['','abalado','agarrado','atordoado','caido','cego','debilitado','desprevenido','enjoado','enredado','fatigado','fraco','lento','ofuscado','paralisado','pasmo','surdo','vulneravel'];
 const h=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
 const opts=(o,v)=>Object.entries(o).map(([k,t])=>`<option value="${h(k)}"${k===v?' selected':''}>${h(t)}</option>`).join('');
 const pede=p=>/escolha (um|uma|dois|duas)/i.test(p.d||'');
 function registra(p){
  if(!window.EMG)return;
  if(p.rc&&!EMG.E[p.n+' · '+p.rc])EMG.E[p.n+' · '+p.rc]={de:p.n,neg:1,c:[p.rc]};
 }
 const d0=window.derive;
 if(typeof d0==='function')window.derive=function(f){try{(f&&f.pod||[]).forEach(registra)}catch(e){}return d0.apply(this,arguments)};

 function abre(){
  let f=null;try{f=cur()}catch(e){}
  if(!f||!(f.pod||[]).length)return toast('Abra uma ficha com poderes.');
  const L=f.pod.map((p,i)=>({p,i})).sort((a,b)=>pede(b.p)-pede(a.p)||a.p.n.localeCompare(b.p.n,'pt'));
  const d=document.createElement('dialog');
  d.style.cssText='width:min(440px,92vw);max-height:85vh;overflow:auto;border-radius:12px;padding:16px;background:#1c1232;color:#eee;border:1px solid #f5d';
  const campo=(t,c)=>`<label style="display:block;margin:8px 0">${t}<br>${c}</label>`;
  d.innerHTML=`<b>⚙️ Automação do poder</b>
  ${campo('Poder (✨ = pede uma escolha)',`<select name="p" style="width:100%">${L.map(x=>`<option value="${x.i}">${pede(x.p)?'✨ ':''}${h(x.p.n)}</option>`).join('')}</select>`)}
  <p name="txt" style="font-size:12px;opacity:.8"></p>
  ${campo('Escolha feita (arma, elemento, perícia…)','<input name="esc" style="width:100%">')}
  ${campo('Custo em PM','<input name="pm" type="number" min="0">')}
  ${campo('Usos (0 = sem limite)','<input name="usos" type="number" min="0"> por <select name="por"><option>cena</option><option>dia</option></select>')}
  ${campo('Bônus em',`<select name="alvo">${opts(ALVOS,'')}</select> <input name="v" type="number" style="width:70px">`)}
  ${campo('','<input name="on" type="checkbox"> bônus ligado')}
  ${campo('Condição aplicada no token',`<select name="rc">${CONDS.map(c=>`<option value="${c}">${c||'(nenhuma)'}</option>`).join('')}</select>`)}
  ${campo('Consumíveis','<select name="item"></select> <button type="button" name="usar">Usar</button>')}
  ${campo('Aura: condição em quem estiver no raio',`<input name="raio" type="number" value="9" style="width:60px"> m <select name="ac">${CONDS.slice(1).map(c=>`<option>${c}</option>`).join('')}</select> <button type="button" name="aura">Aplicar</button>`)}
  <p name="pend" style="font-size:12px"></p>
  <button type="button" name="ok">Salvar</button> <button type="button" name="cena">🏁 Fim de cena</button> <button type="button" name="dia">🌙 Novo dia</button> <button type="button" name="area">✴️ Área</button> <button type="button" name="inv">👾 Invocar</button> <button type="button" name="desf">↩️ Desfazer automáticos</button> <button type="button" name="x">Fechar</button>`;
  const q=n=>d.querySelector(`[name="${n}"]`);
  const atual=()=>f.pod[+q('p').value];
  const cont=p=>(f.cont||[]).find(c=>p.gc&&p.gc.some(g=>g.c===c.id)&&/ \(por (cena|dia)\)$/.test(c.n));
  function mostra(){
   const p=atual(),c=cont(p),e=(p.au||[]).find(a=>a.gen===3);
   q('txt').textContent=p.d||'';q('esc').value=p.esc||'';q('pm').value=+p.c||0;
   q('usos').value=c?c.max:0;q('por').value=c&&/dia/.test(c.n)?'dia':'cena';
   q('alvo').value=e?e.alvo:'';q('v').value=e?e.v:'';q('on').checked=p.on!==false;q('rc').value=p.rc||'';
  }
  q('cena').onclick=()=>{recarrega([f],'cena');mostra()};q('dia').onclick=()=>{recarrega([f],'(cena|dia)');mostra()};
  const lista=()=>{q('item').innerHTML=(f.inv||[]).map((it,i)=>/poção|bálsamo|essência de mana|elixir/i.test(it.n)&&it.q>0?`<option value="${i}">${h(it.n)} (×${it.q})</option>`:'').join('')};
  const pend=()=>{const L=f.pod.filter(p=>pede(p)&&!p.esc).map(p=>p.n);const R=requisitos(f);q('pend').textContent=(L.length?'⚠️ Escolhas sem anotação: '+L.join(', ')+'. ':'Sem escolhas pendentes. ')+(R.length?'⛔ Requisitos a conferir: '+R.join('; '):'')};
  q('aura').onclick=()=>aura(f,+q('raio').value,q('ac').value);
  q('usar').onclick=()=>{const v=q('item').value,it=v===''?null:f.inv[+v];if(!it||!(it.q>0))return toast('Nenhum consumível.');
   const txt=it.d||((typeof ITEMS!=='undefined'&&ITEMS.find(x=>x.n===it.n))||{}).txt||'';
   const msg=consome(f,it,txt);save();try{renderFichas()}catch(e){}toast(msg);lista()};
  lista();pend();
  const noVtt=fn=>()=>{if(typeof VT==='undefined'||!window[fn])return toast('Abra o VTT.');d.close();window[fn]()};
  q('area').onclick=noVtt('apArea');q('inv').onclick=noVtt('apInvoca');
  q('desf').onclick=()=>{if(!confirm('Remover o que foi criado automaticamente nesta ficha? O que você salvou no editor fica. Os efeitos automáticos serão desligados.'))return;
   desfaz(f);save();try{renderFichas()}catch(e){}d.close();toast('Automações automáticas removidas.')};
  q('p').onchange=mostra;q('x').onclick=()=>d.close();d.onclose=()=>d.remove();
  q('ok').onclick=()=>{
   const p=atual(),usos=Math.max(0,parseInt(q('usos').value)||0);
   p.ap=1;p.esc=q('esc').value.trim();p.c=Math.max(0,parseInt(q('pm').value)||0);
   let c=cont(p);
   if(usos){
    const nome=p.n+' (por '+q('por').value+')';
    if(!c){c={id:'ap'+Math.random().toString(36).slice(2,9),v:usos};(f.cont=f.cont||[]).push(c);(p.gc=p.gc||[]).push({c:c.id,q:1})}
    c.n=nome;c.max=usos;c.v=Math.min(c.v,usos);
   }else if(c){p.gc=p.gc.filter(g=>g.c!==c.id);f.cont=f.cont.filter(x=>x!==c)}
   const au=(p.au||[]).filter(a=>a.gen!==3),alvo=q('alvo').value,v=parseInt(q('v').value)||0;
   if(alvo&&v)au.push({alvo,v,gen:3,org:p.esc?'Escolha: '+p.esc:'Editor'});
   p.au=au;p.on=q('on').checked;p.rc=q('rc').value;
   registra(p);save();try{renderFichas()}catch(e){}toast('Automação salva.');
  };
  document.body.appendChild(d);mostra();d.showModal();
 }
 function recarrega(fichas,por){
  const rx=new RegExp(' \\(por '+por+'\\)$');
  fichas.forEach(f=>{(f.cont||[]).forEach(c=>{if(rx.test(c.n))c.v=c.max});if(typeof TABP!=='undefined')TABP.fimCena(f,por.includes('dia'))});
  save();try{renderFichas()}catch(e){}toast('Usos recarregados.');
 }
 window.apRecarrega=recarrega;
 /* “Fim de cena” do VTT (mestre): recarrega as fichas guardadas neste navegador */
 if(document.addEventListener)document.addEventListener('arton:cena',()=>{try{recarrega(FX.fichas,'cena')}catch(e){}});
 /* gasta 1 unidade; se o texto disser “NdM(+K) PV/PM”, rola e recupera */
 function consome(f,it,txt){
  it.q-=1;const m=String(txt).match(/(\d+)d(\d+)(?:\s*\+\s*(\d+))?\s*(?:pontos de (?:vida|mana)|PV|PM)/i);
  if(!m)return it.n+' usado. Aplique o efeito à mão.';
  let t=+m[3]||0;for(let i=0;i<+m[1];i++)t+=1+Math.floor(Math.random()*+m[2]);
  const k=/(PM|mana)/i.test(m[0])?'pm':'pv',r=f[k];let max=Infinity;try{max=derive(f)[k+'Max']}catch(e){}
  r.v=Math.min(max??Infinity,(+r.v||0)+t);return `${it.n}: +${t} ${k.toUpperCase()}`;
 }
 window.apConsome=consome;
 /* confere nível de classe, atributo mínimo e nome de poder; o resto fica para a mesa */
 function requisitos(f){
  const n=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const tem=new Set((f.pod||[]).map(p=>n(p.n))),cls=f.classes||[],out=[];
  const todos=new Set(typeof CATALOGO!=='undefined'?CATALOGO.pod.map(p=>n(p.n)):[]);
  let atr={};try{atr=derive(f).atr||{}}catch(e){}
  for(const p of f.pod||[]){
   const m=String(p.d||'').match(/Pré-requisitos?:\s*([^.]+)/i);if(!m)continue;
   const falta=m[1].split(/,| e /).map(x=>x.trim()).filter(x=>{
    let r=x.match(/^(\d+)º nível de (.+)$/i);
    if(r){const c=cls.find(c=>n(c.n)===n(r[2]));return !c||+c.niv<+r[1]}
    r=x.match(/^(For|Des|Con|Int|Sab|Car) (\d+)$/i);
    if(r){const v=atr[n(r[1])];return v!==undefined&&+v<+r[2]}
    return todos.has(n(x))&&!tem.has(n(x));
   });
   if(falta.length)out.push(p.n+' ('+falta.join(', ')+')');
  }
  return out;
 }
 window.apReq=requisitos;
 /* aplica uma vez, a partir do token da ficha; não acompanha quem entra ou sai depois */
 function aura(f,metros,cond){
  if(typeof VT==='undefined'||!VT.tokens)return toast('Abra o VTT.');
  const meu=VT.tokens.find(t=>{try{const x=vtFicha(t);return x&&x.id===f.id}catch(e){return false}});
  if(!meu)return toast('Esta ficha não tem token na cena.');
  const centro=t=>({x:t.x+(t.tam||1)/2,y:t.y+(t.tam||1)/2});
  const alvos=vtToks().filter(t=>t!==meu&&!t.oculto&&vtPode(t)&&vtDist(centro(meu),centro(t),VT.cena.diag)*VT.cena.m<=metros+1e-6);
  if(!alvos.length)return toast('Nenhum token seu ao alcance.');
  const nomes=alvos.map(t=>t.n||t.nome||'token');
  if(!confirm(`Aplicar ${cond} em: ${nomes.join(', ')}?`))return;
  alvos.forEach(t=>{if(!(t.cond||[]).some(c=>c.id===cond)){(t.cond=t.cond||[]).push({id:cond});vtSalvaT(t,true)}});
  try{vtDraw()}catch(e){}toast('Aura aplicada.');
 }
 window.apAura=aura;
 function desfaz(f){
  f.aj=f.aj||{};f.aj.efauto=false;
  for(const p of f.pod||[]){
   const salvo=(p.au||[]).some(a=>a.gen===3);
   if(p.apc&&+p.c===p.apc&&!salvo)p.c=0;
   if(!salvo&&p.gc){const ids=new Set(p.gc.map(g=>g.c).filter(id=>/^ap/.test(id)));p.gc=p.gc.filter(g=>!ids.has(g.c));if(!p.gc.length)delete p.gc;f.cont=(f.cont||[]).filter(c=>!ids.has(c.id))}
   if(p.au){const era=p.au.some(a=>a.gen===2);p.au=p.au.filter(a=>a.gen!==1&&a.gen!==2);if(!p.au.length){delete p.au;if(era)delete p.on}}
   delete p.ap;delete p.apc;
  }
  for(const it of f.inv||[]){if(it.au&&it.au.length&&it.au.every(a=>a.gen===2)){delete it.au;delete it.on}delete it.ap}
 }
 window.apDesfaz=desfaz;
 window.apEditor=abre;
 const b=document.createElement('button');b.type='button';b.id='apbtn';b.textContent='⚙️';b.title='Automação e escolhas dos poderes';b.setAttribute('aria-label',b.title);
 b.style.cssText='position:fixed;left:12px;bottom:12px;z-index:50;width:44px;height:44px;border-radius:50%;background:#1c1232;border:1px solid #f5d;cursor:pointer';
 b.onclick=abre;document.body.appendChild(b);
})();
