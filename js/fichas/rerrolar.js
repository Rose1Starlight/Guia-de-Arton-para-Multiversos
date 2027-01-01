/* =====================================================================
   🔁 ROLAR DE NOVO — botão nos testes de d20 (histórico da ficha e chat).
   Abre a lista do que vale para aquele teste (poderes de rerrolagem que a ficha tem) e cobra o PM.
   O novo resultado sai como outra rolagem; o anterior continua no histórico.
   Carregar DEPOIS de macros.js e de dados.js (usa dxAval na hora do clique).
   ===================================================================== */
(function(){
 const D20=/(?:^|[^0-9a-z])(?:1?d20(?!\d)|\d*d20(?:k[hl]?|d[hl]?)\d)/i;
 const botao=(t,f,d,onde)=>D20.test(f||'')?` <button type="button" class="mini rrlb" data-rrl="${onde}" data-t="${esc(t||'')}" data-f="${esc(f)}" data-d="${esc(d||'')}" title="Rolar este teste de novo" aria-label="Rolar este teste de novo">🔁</button>`:'';

 /* o que dá para saber pelo título da rolagem */
 function tipo(t){
  const n=norm(t),sk=PER.filter(p=>new RegExp('\\b'+norm(p[1])+'\\b').test(n)).sort((a,b)=>n.indexOf(norm(a[1]))-n.indexOf(norm(b[1])))[0];
  const atq=/^ataque\b|— ataque|→/.test(n)&&!/manobra/.test(n)||(sk&&(sk[0]=='luta'||sk[0]=='pont'));
  const k=sk?sk[0]:'';
  return {k,atq:!!atq,res:['fort','refl','vont'].includes(k),per:!!k&&!atq}}

 function opcoes(f,t){
  const T=tipo(t),tem=n=>!!f&&(f.pod||[]).some(p=>p.n==n&&p.on!==false),L=[{rot:'Rolar de novo (sem poder)',pm:0}];
  const usos=(t.match(/\(Vitória\)/g)||[]).length;
  if(tem('Vitória a qualquer custo')&&(T.atq||T.res||T.k=='guer'))L.push({rot:'Vitória a qualquer custo',pm:2+usos,tag:'Vitória'});
  if(tem('Uma Mão Lava a Outra')&&T.per)L.push({rot:'Uma Mão Lava a Outra',pm:1,obs:'fora de combate'});
  if(tem('Teologia Aplicada')&&T.per&&f){const r=derive(f).sk.reli;if(r)L.push({rot:'Teologia Aplicada (usa Religião)',pm:1,formula:'1d20'+(r.tot?sgn(r.tot):''),obs:'só nas duas perícias escolhidas'})}
  if(tem('Etiqueta')&&(T.k=='dipl'||T.k=='nobr'))L.push({rot:'Etiqueta',pm:1});
  if(tem('Resoluto')&&T.res)L.push({rot:'Resoluto (+5)',pm:1,mais:'+5',obs:'contra uma condição que afeta você'});
  if(tem('Aura Antimagia')&&T.res)L.push({rot:'Aura Antimagia',pm:0,obs:'contra magia, com a aura ativa'});
  if(tem('Bênção da Justiça: Égide Sagrada')&&T.res)L.push({rot:'Égide Sagrada',pm:5,obs:'contra magia lançada em você'});
  if(tem('Liberdade Irrestrita'))L.push({rot:'Liberdade Irrestrita',pm:0,obs:'medo, paralisia ou petrificação'});
  if(tem('Aventureiro Inquieto'))L.push({rot:'Aventureiro Inquieto',pm:0,obs:'1 vez por busca'});
  if(tem('Pesquisa Abençoada')&&T.per){[['',''],['+2',' (+2, biblioteca pequena)'],['+5',' (+5, templo ou universidade)']].forEach(([m,r])=>L.push({rot:'Pesquisa Abençoada'+r,pm:0,mais:m,obs:'perícia de Int ou Sab, após 1 hora'}))}
  return L}

 /* no chat o título é “Nome — Teste — observações”: ao repetir, as observações (poderes marcados) saem */
 const curto=t=>t.split(' — ').slice(0,2).join(' — ').replace(/( \((?:de novo|Vitória)\))+/g,'');
 function rolaDeNovo(b,o){
  const {t,f,d,rrl:onde}=b.dataset,ficha=onde=='chat'?(typeof chFicha=='function'?chFicha():null):cur();
  if(o.pm){if(!ficha)return toast('Sem ficha para gastar PM');if(mcCusto(ficha,{n:o.rot,cpm:o.pm})===false)return;if(typeof save=='function')save()}
  const det=String(d).match(/(vantagem|desvantagem): /),par=String(d).match(/2d20\[(~?)(\d+),(~?)(\d+)\]/);
  const modo=det?(det[1]=='vantagem'?'v':'d'):par&&(par[1]||par[3])?((par[1]?+par[2]<=+par[4]:+par[4]<=+par[2])?'v':'d'):'n';
  const ca=+(String(d).match(/ameaça (\d+)\+/)||[])[1]||20;
  const formula=(o.formula||f)+(o.mais||'');
  const usou=' (Vitória)'.repeat((t.match(/\(Vitória\)/g)||[]).length+(o.tag?1:0)),titulo=`${curto(t)} (de novo)${usou}`,nota=o.pm||o.rot.indexOf('sem poder')<0?o.rot+(o.pm?`, ${o.pm} PM`:''):'';
  if(onde=='chat')return chRodar(`${titulo.replace(/[:;#]/g,' ')}: ${formula.replace(/−/g,'-')}`+(nota?` # ${nota.replace(/[:;#]/g,' ')}`:''),undefined,undefined,{modo,ca});
  const ctx={mult:1,modo};let v;try{v=dxAval(formula,ctx)}catch(e){return toast(e.message)}
  logRoll(titulo,formula,v.s.replace(/-/g,'−')+(nota?' · '+nota:''),v.v,ctx.nat==null?'':ctx.nat>=ca?'crit':ctx.nat==1?'fail':'')}

 function janela(b){
  const f=b.dataset.rrl=='chat'?(typeof chFicha=='function'?chFicha():null):cur(),L=opcoes(f,b.dataset.t);
  let d=document.getElementById('rrldlg');if(!d){d=document.createElement('dialog');d.id='rrldlg';document.body.append(d)}
  d.innerHTML=`<div class="topo"><h2>🔁 Rolar de novo</h2><button data-x aria-label="Fechar">✕</button></div><p><b>${esc(b.dataset.t)}</b></p>
  <div style="display:grid;gap:6px">${L.map((o,i)=>`<button type="button" data-i="${i}">${esc(o.rot)}${o.pm?' · '+o.pm+' PM':''}${o.obs?`<br><small>${esc(o.obs)}</small>`:''}</button>`).join('')}</div>`;
  d.onclick=e=>{const x=e.target.closest('button');if(!x)return;d.close();if(x.dataset.i!==undefined)rolaDeNovo(b,L[+x.dataset.i])};
  d.showModal()}

 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rrl]');if(b){e.preventDefault();e.stopPropagation();janela(b)}},true);
 window.RRL={botao,opcoes}
})();
