/* NOBRE e Burguês: passivos (PA), botões da ficha, contadores e magias simuladas. Linhas de rolagem: tabela-poderes.js. */
const NOB=(()=>{
const tem=(f,n)=>(f.pod||[]).some(p=>p.n==n&&p.on!==false);
const nv=f=>(f.classes||[]).filter(c=>/^(Nobre|Burgu[eê]s)/i.test(c.n||'')).reduce((a,c)=>a+(+c.niv||0),0)||(f.classes||[]).reduce((a,c)=>a+(+c.niv||0),0)||1;
const car=f=>derive(f).atr.car;
const pat=n=>n>=17?4:n>=11?3:n>=5?2:1;
if(typeof PA!='undefined')Object.assign(PA,{
 /* troca o atributo que já está na Defesa (f.def.atr) por Carisma, se for melhor */
 'Autoconfiança':(f,atr)=>paPes(f)?{}:{def:Math.max(0,atr.car-(f.def&&f.def.atr?atr[f.def.atr]:0))},
 'Armadura Brilhante':(f,atr)=>paPes(f)&&nv(f)>=8?{def:Math.max(0,atr.car)}:{}});

/* custo: Voz Límpida reduz em 1 as habilidades que afetam aliados (mínimo 1) */
const custo=(f,pm,aliado)=>aliado&&tem(f,'Voz Límpida')?Math.max(1,pm-1):pm;
const paga=(f,n,pm)=>!pm||mcCusto(f,{n,cpm:pm})!==false;
const log=(a,b,c,d)=>logRoll(a,b,c,d==null?'usado':d);
const cd=f=>{const D=derive(f);return 10+D.meio+D.atr.car+(typeof PEXT=='object'?PEXT.cdExtra(f,D):0)};
const pmTemp=(f,n)=>{f.pm.t=num(f.pm.t)+n};
const usos=f=>(f.tabp=f.tabp||{});
const teste=(f,n,sk,txt)=>{const r=rolar('1d20+'+derive(f).sk[sk].tot,1);log(n,txt,r.det,r.tot);return r.tot};
const val=(id,d)=>{const e=typeof document!='undefined'&&document.getElementById(id);return e?(e.type=='checkbox'?e.checked:e.value):d};

/* Palavras Afiadas: +2d por PM extra, liberado a cada quatro níveis */
const maxExtra=f=>Math.max(0,Math.floor((nv(f)-2)/4));
function afiadas(f,o){
 const k=Math.min(maxExtra(f),+o.k||0),grito=!!o.grito&&tem(f,'Grito Tirânico')&&nv(f)>=8,faces=grito?8:6;
 if(!paga(f,'Palavras Afiadas',1+k))return false;
 const sk=o.sk=='inti'?'inti':'dipl';
 teste(f,'Palavras Afiadas',sk,'oposto à Vontade'+(grito?' · todos os inimigos em alcance curto':''));
 const ex=(2+2*k)+'d'+faces+(tem(f,'Palavras Ressonantes')?'e'+(faces-1):'')+(tem(f,'Palavras de Efeito')?'+'+car(f):''),r=rolar(ex,1);
 log('Dano: Palavras Afiadas',ex+' psíquico não letal',r.det+` · venceu: ${r.tot} · perdeu: ${Math.floor(r.tot/2)}`,r.tot);return r}

/* [poder, rótulo, PM, afeta aliado, efeito] */
const USOS=[
 ['Inspirar Confiança','Inspirar Confiança',2,1,()=>'aliado em alcance curto rola o teste novamente'],
 ['Inspirar Glória','Inspirar Glória',5,1,()=>'aliado ganha uma ação padrão no próximo turno (1/cena por aliado)'],
 ['Liderar pelo Exemplo','Liderar pelo Exemplo',2,1,()=>'até seu próximo turno, aliados podem usar o resultado dos seus testes'],
 ['Instigar Violência','Instigar Violência',3,1,()=>'o aliado que fez o crítico ataca mais uma vez'],
 ['Jogo da Corte','Jogo da Corte',1,0,()=>'role novamente Diplomacia, Intuição ou Nobreza'],
 ['Presença Aristocrática','Presença Aristocrática',2,0,f=>`Vontade CD ${cd(f)+(tem(f,'Realeza')&&nv(f)>=20?5:0)} ou a criatura perde a ação`],
 ['Língua de Ouro','Língua de Ouro',4,0,f=>`Enfeitiçar com sugerir ação em todos no alcance, CD ${cd(f)}`],
 ['Favor','Pedir Favor',5,0,()=>'uma hora de conversa; persuasão de Diplomacia'],
 ['Autoridade Feudal (Nobre)','Conclamar o povo',2,0,()=>'parceiro iniciante até o fim da aventura']];
function usar(f,n){const u=USOS.find(x=>x[0]==n);if(!u||!tem(f,n))return false;const pm=custo(f,u[2],u[3]);
 if(!paga(f,n,pm))return false;log(n,pm+' PM',u[4](f))}

/* Estrategista e Insuflar Investida: 1 PM por aliado */
function direcionar(f,n,q){const max=n=='Estrategista'?Math.max(1,car(f)):8;q=Math.max(1,Math.min(max,+q||1));
 if(!paga(f,n,custo(f,q,1)))return false;
 let t=n=='Estrategista'?`${q} aliado(s) ganham uma ação de movimento`:`próxima investida de ${q} aliado(s): +2d8 no dano`;
 if(n=='Estrategista'&&tem(f,'General'))t+=' · PM temporários: '+Array.from({length:q},()=>rolar('1d4',1).tot).join(', ');
 log(n,custo(f,q,1)+' PM',t)}

/* Poder Monetário: 1 TO vira 1 PM temporário */
const limiteTO=f=>nv(f)*(nv(f)>=5?2:1);
function monetario(f,q){const ja=usos(f).nobTO||0,max=Math.max(0,Math.min(car(f),limiteTO(f)-ja));q=Math.min(max,+q||0);
 if(q<1){toast('Sem tibares de ouro disponíveis hoje');return false}
 const nd=spendC(f.din,q*100);if(!nd){toast('Saldo insuficiente');return false}
 f.din=nd;usos(f).nobTO=ja+q;pmTemp(f,q);
 if(tem(f,'Magnata'))f.pv.t=num(f.pv.t)+10*q;
 log('Poder Monetário',`${q} TO · ${ja+q}/${limiteTO(f)} hoje`,'PM temporários para pagar a habilidade',q)}

const ACOES=[
 ['Discurso de Batalha','Discurso (Diplomacia)',f=>discurso(f,'dipl')],
 ['Discurso de Batalha','Discurso (Intimidação)',f=>discurso(f,'inti')],
 ['Protocolo Impecável','Protocolo Impecável (2 PM)',f=>{if(!paga(f,'Protocolo Impecável',2))return false;teste(f,'Protocolo Impecável','nobr','CD 20; +10 abre novas interações')}],
 ['Negociante Nato','Fazer contatos (1 dia)',f=>{const t=teste(f,'Negociante Nato','dipl','CD 20'),v=t>=20?Math.min(100,60+10*Math.floor((t-20)/10)):50;toast(`Vende por ${v}% do preço`)}],
 ['Riqueza','Riqueza (1/aventura)',f=>{const r=rolar('1d20+'+(car(f)+nv(f)),1);log('Riqueza','TO recebidos (some na carteira)',r.det,r.tot)}],
 ['Fofocas da Corte','Fofocas: receber dados',f=>{usos(f)['cena|nobDados']=4;log('Fofocas da Corte','4 dados de auxílio (d6)','informação do mestre')}],
 ['Fofocas da Corte','Fofocas: gastar 1 dado',f=>{const n=usos(f)['cena|nobDados']||0;if(!n){toast('Sem dados de auxílio');return false}usos(f)['cena|nobDados']=n-1;const r=rolar('1d6',1);log('Fofocas da Corte',`some ao teste de Carisma · restam ${n-1}`,r.det,r.tot)}],
 ['Líder Impiedoso','Aliado: crítico ou queda (+1 PM)',f=>{f.pm.v=Math.min(derive(f).pmMax,num(f.pm.v)+1)}],
 ...[[100,4],[500,5],[2000,6]].map(([ts,pm])=>['Hedonismo Aristocrático',`Hedonismo T$ ${ts}`,f=>{if(usos(f).nobLuxo){toast('Já usado hoje');return false}
   const nd=spendC(f.din,ts*10);if(!nd){toast('Saldo insuficiente');return false}f.din=nd;usos(f).nobLuxo=1;const g=pm*pat(nv(f));pmTemp(f,g);log('Hedonismo Aristocrático',`T$ ${ts}`,'PM temporários até o fim do dia',g)}])];
function discurso(f,sk){const t=teste(f,'Discurso de Batalha',sk,'2 PM temporários por 10 no resultado'),g=2*Math.floor(t/10);if(g){pmTemp(f,g);toast(`+${g} PM temporários (você e aliados)`)}}

/* magias simuladas do Burguês e do Nobre: entram e saem com o poder */
const MAGIAS={'Desmoralizar':'Perdição','Suborno':'Enfeitiçar'};
function magias(f){
 if(!f||!Array.isArray(f.pod)||!Array.isArray(f.mag)||(f.aj&&f.aj.auto===false))return;
 const feito=f.nobMag||{};
 for(const [p,m] of Object.entries(MAGIAS)){
  if(tem(f,p)&&!feito[p]){const s=(CATALOGO.mag||[]).find(x=>x.n==m);if(!s)continue;(f.nobMag=f.nobMag||{})[p]=1;
   if(!f.mag.some(x=>x.n==m))f.mag.push({...JSON.parse(JSON.stringify(s)),id:uid(),pex:'nob:'+p})}
  else if(!tem(f,p)&&feito[p]){delete feito[p];f.mag=f.mag.filter(x=>x.pex!='nob:'+p)}}}
const d0=window.derive;
if(typeof d0=='function')window.derive=function(f){try{magias(f)}catch(e){console.warn(e)}return d0.apply(this,arguments)};

const AVISOS={'Comitiva':f=>`limite de parceiros +${nv(f)>=11?2:1}`,'Comandante de Campo':f=>`capangas: +2 no dano, +${car(f)} na Defesa e um capanga adicional`,
 'Ordens Agressivas':()=>'Gritar Ordens também soma no primeiro dano dos aliados','Ordens Encorajadoras':()=>'Gritar Ordens também dá 10 PV temporários aos aliados',
 'Voz Poderosa':()=>'habilidades de alcance curto passam a médio','Presença Majestosa':()=>'Presença vale contra qualquer criatura com Int, mais de uma vez por cena',
 'Meios de Produção':f=>`T$ ${[100,300,600,1000][pat(nv(f))-1]} por aventura`,'Desmoralizar':()=>'Perdição só em criaturas inteligentes'};
function html(f){
 const b=(k,v,t)=>`<button type="button" class="mini" data-${k}="${esc(String(v))}">${esc(t)}</button>`;let h='';
 if(tem(f,'Palavras Afiadas'))h+=`<p class="dica">Palavras Afiadas: <select id="nob-sk" aria-label="perícia"><option value="dipl">Diplomacia</option><option value="inti">Intimidação</option></select> <select id="nob-k" aria-label="PM">${Array.from({length:maxExtra(f)+1},(_,k)=>`<option value="${k}">${1+k} PM: ${2+2*k} dados</option>`).join('')}</select> ${tem(f,'Grito Tirânico')&&nv(f)>=8?'<label><input type="checkbox" id="nob-grito"> Grito Tirânico</label> ':''}${b('noba',1,'Atacar')}</p>`;
 const U=USOS.filter(u=>tem(f,u[0])),A=ACOES.map((a,i)=>[a,i]).filter(([a])=>tem(f,a[0]));
 if(U.length||A.length)h+=`<p class="dica">${U.map(u=>b('nobu',u[0],`${u[1]} (${custo(f,u[2],u[3])} PM)`)).join(' ')} ${A.map(([a,i])=>b('nob',i,a[1])).join(' ')}</p>`;
 ['Estrategista','Insuflar Investida'].forEach((n,i)=>{if(tem(f,n))h+=`<p class="dica">${n}: <input id="nob-q${i}" type="number" min="1" value="1" style="width:4em" aria-label="aliados"> aliado(s) ${b('nobd',i,'Usar')}</p>`});
 if(tem(f,'Poder Monetário'))h+=`<p class="dica">Poder Monetário (${usos(f).nobTO||0}/${limiteTO(f)} TO hoje): <input id="nob-to" type="number" min="1" value="1" style="width:4em" aria-label="tibares de ouro"> ${b('nobm',1,'Consumir TO')} ${b('nobz',1,'Novo dia')}</p>`;
 if(usos(f).nobLuxo&&!tem(f,'Poder Monetário'))h+=`<p class="dica">Hedonismo já usado hoje. ${b('nobz',1,'Novo dia')}</p>`;
 if(usos(f)['cena|nobDados'])h+=`<p class="dica">Dados de auxílio: ${usos(f)['cena|nobDados']}</p>`;
 const L=Object.keys(AVISOS).filter(n=>tem(f,n));
 if(L.length)h+=`<p class="dica">${L.map(n=>`<b>${esc(n)}</b>: ${esc(AVISOS[n](f))}`).join('<br>')}</p>`;
 return h}
if(typeof PEXT=='object'){const h0=PEXT.html;PEXT.html=f=>h0(f)+html(f)}
const SEL=['noba','nobu','nob','nobd','nobm','nobz'];
document.addEventListener('click',e=>{const x=e.target.closest(SEL.map(k=>`#v-fichas [data-${k}]`).join()),f=x&&cur();if(!f)return;const k=x.dataset;let r;
 if(k.noba)r=afiadas(f,{sk:val('nob-sk'),k:val('nob-k'),grito:val('nob-grito')});
 else if(k.nobu)r=usar(f,k.nobu);
 else if(k.nob)r=ACOES[+k.nob][2](f);
 else if(k.nobd)r=direcionar(f,['Estrategista','Insuflar Investida'][+k.nobd],val('nob-q'+k.nobd));
 else if(k.nobm)r=monetario(f,val('nob-to'));
 else{delete usos(f).nobTO;delete usos(f).nobLuxo}
 if(r===false)return;save();renderFichas()});
return {nv,afiadas,usar,direcionar,monetario,custo};
})();
