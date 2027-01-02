/* =====================================================================
   AUMENTO DE ATRIBUTO — motor único para todas as classes (livro base, Mitos, variantes).
   Cada poder "Aumento de Atributo" da ficha recebe duas escolhas: o atributo (+1) e o patamar em que foi pego.
   Regra: +1 em um atributo; pode pegar várias vezes, mas só uma vez por patamar para o mesmo atributo.
   Patamares: Iniciante 1–4, Veterano 5–10, Campeão 11–16, Lenda 17–20.
   Soma direto no atributo dentro de derive() (antes de PV, PM, perícias e poderes automáticos), então vale para
   tudo que usa o atributo. Poder sem atributo escolhido não soma nada (não duplica quem já somou à mão).
   Regra de idade: Velho e Ancião bloqueiam o poder (Rejuvenescer libera).
   ===================================================================== */
const AUA=(()=>{
const NOME='Aumento de Atributo',PAT=[['1','Iniciante (1–4)'],['2','Veterano (5–10)'],['3','Campeão (11–16)'],['4','Lenda (17–20)']];
const nivel=f=>(f.classes||[]).reduce((a,c)=>a+(+c.niv||0),0);
const patDe=n=>n>=17?'4':n>=11?'3':n>=5?'2':'1';
const lista=f=>(f.pod||[]).filter(p=>p&&p.n==NOME&&p.on!==false);
const bloqueado=f=>{try{return typeof rxOn=='function'&&rxOn('idade',f)&&f.rx&&!f.rx.rejuv&&['velho','anciao'].includes(f.rx.idade)}catch(e){return false}};
/* duplicatas: mesmo atributo no mesmo patamar só conta a primeira */
const validos=f=>{const vis=new Set(),L=[];lista(f).forEach(p=>{if(!p.atr||!ATR.some(a=>a[0]==p.atr))return;const k=p.atr+'|'+(p.pat||'1');if(vis.has(k))return;vis.add(k);L.push(p)});return L};
const soma=(f,k)=>bloqueado(f)?0:validos(f).filter(p=>p.atr==k).length;
const dup=(f,p)=>{const k=p.atr+'|'+(p.pat||'1');return !!p.atr&&validos(f).indexOf(p)<0&&lista(f).some(q=>q!==p&&q.atr==p.atr&&(q.pat||'1')==(p.pat||'1'))};
const html=(f,p)=>{if(!f||!p||p.n!=NOME)return '';const pat=p.pat||patDe(nivel(f));
 return `<p class="dica" data-aua="${p.id}">⬆️ <b>Aumento de Atributo</b>: <select data-auaf="atr|${p.id}"><option value="">atributo (+1)…</option>${ATR.map(a=>`<option value="${a[0]}"${p.atr==a[0]?' selected':''}>${esc(a[2])}</option>`).join('')}</select> <select data-auaf="pat|${p.id}" title="Patamar em que você pegou o poder">${PAT.map(x=>`<option value="${x[0]}"${pat==x[0]?' selected':''}>${esc(x[1])}</option>`).join('')}</select>`
  +(bloqueado(f)?'<br><small>⚠️ Bloqueado pela faixa etária (Velho/Ancião): não soma. Use “Rejuvenescer” nas Regras para liberar.</small>':dup(f,p)?'<br><small>⚠️ Você já tem +1 neste atributo neste patamar: este não soma.</small>':p.atr?`<br><small>+1 em ${esc((ATR.find(a=>a[0]==p.atr)||[0,0,p.atr])[2])} já somado na ficha. Se você já colocou esse ponto à mão nos atributos, tire de lá para não contar em dobro.</small>`:'<br><small>Escolha o atributo para somar +1 automaticamente (sem escolha, não soma nada).</small>')+'</p>'};
document.addEventListener('change',e=>{const t=e.target,d=t.dataset&&t.dataset.auaf;if(!d)return;const f=cur();if(!f)return;const [k,id]=d.split('|'),p=(f.pod||[]).find(x=>x.id==id);if(!p)return;
 if(k=='atr'){p.atr=t.value;if(t.value&&!p.pat)p.pat=patDe(nivel(f))}else p.pat=t.value;
 save();renderFichas()});
/* cartão do poder: acrescenta as duas escolhas */
if(typeof paHTML=='function'){const h0=paHTML;paHTML=function(f,p){return h0.apply(this,arguments)+html(f,p)}}
return {soma,lista,validos,bloqueado,patDe,NOME}})();
