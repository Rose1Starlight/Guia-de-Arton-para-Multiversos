/* PALADINO e Santo: o que faltava (auras sustentadas, efeitos em Defesa/RD, julgamentos, Orar).
   Golpe Divino: tabela-poderes.js · curas e danos: poder-dano.js · demais julgamentos: poderes-extra.js. */
const PAL=(()=>{
const tem=(f,n)=>(f.pod||[]).some(p=>p.n==n&&p.on!==false);
const qt=(f,n)=>(f.pod||[]).filter(p=>p.n==n&&p.on!==false).length;
const nv=f=>(f.classes||[]).filter(c=>/^(Paladino|Santo)/i.test(c.n||'')).reduce((a,c)=>a+(+c.niv||0),0)||(f.classes||[]).reduce((a,c)=>a+(+c.niv||0),0)||1;
const car=f=>Math.max(0,derive(f).atr.car);
const pat=n=>n>=17?4:n>=11?3:n>=5?2:1;
const K=f=>(f.tabp=f.tabp||{});
const aura=f=>!!(f.tabp&&f.tabp['cena|palAura']);
const paga=(f,n,pm)=>!pm||mcCusto(f,{n,cpm:pm})!==false;
const log=(a,b,c,d)=>logRoll(a,b,c,d==null?'usado':d);
const efeito=(f,n,alvo,v,rod)=>{f.ef=(f.ef||[]).filter(e=>!(e.n==n&&e.alvo==alvo));f.ef.push({n,alvo,v,on:true,cena:true,pex:'pal',...(rod?{rod}:{})})};
const tira=(f,n)=>{f.ef=(f.ef||[]).filter(e=>!(e.pex=='pal'&&e.n==n))};
const aliado=(f,pm)=>tem(f,'Virtude Paladinesca: Caridade')?Math.max(1,pm-1):pm;
/* julgamento: Sentença Dobrada soma 1 PM ao segundo julgamento */
function julga(f,n,pm){const dobra=f.sentDobra&&tem(f,'Sentença Dobrada');if(!paga(f,n,pm+(dobra?1:0)))return false;if(dobra)delete f.sentDobra;return true}

/* Ladainha de Combate: o mesmo degrau vale para a tabela de rolagem (ataque e dano) e para a Defesa */
const degraus=f=>Math.floor((nv(f)-1)/4);
function ladainha(f,k,dobro){
 if(K(f)['cena|Ladainha de Combate']!=null){toast('Ladainha já ativa: encerre antes');return false}
 k=Math.max(0,Math.min(degraus(f),+k||0));dobro=!!dobro&&tem(f,'Vingador Santificado')&&nv(f)>=20;
 const pm=2+2*k+(dobro?5:0),v=(1+k)*(dobro?2:1);if(!paga(f,'Ladainha de Combate',pm))return false;
 K(f)['cena|Ladainha de Combate']=k+(dobro?degraus(f)+1:0);K(f)['cena|palAura']=true;
 efeito(f,'Ladainha de Combate','def',v);if(dobro)efeito(f,'Ladainha de Combate','rd',5+car(f));
 log('Ladainha de Combate',pm+' PM',`+${v} em ataque, dano e Defesa (você e aliados)`+(dobro?` · RD ${5+car(f)} e imunidade a críticos`:''))}
function encerrar(f){for(const k of ['cena|palAura','cena|Ladainha de Combate'])delete K(f)[k];tira(f,'Ladainha de Combate')}

/* [poder, rótulo, ação] ; false = nada mudou */
const ACOES=[
 ['Aura Sagrada','Aura Sagrada (1 PM)',f=>{if(aura(f)){toast('Aura já ativa');return false}if(!paga(f,'Aura Sagrada',1))return false;K(f)['cena|palAura']=true;log('Aura Sagrada','1 PM · sustentada',`+${car(f)} nas resistências · raio ${tem(f,'Aura Poderosa')?30:9}m`)}],
 ['Bênção da Justiça: Égide Sagrada','Égide Sagrada (2 PM)',f=>{if(!paga(f,'Égide Sagrada',2))return false;efeito(f,'Égide Sagrada','def',car(f));log('Égide Sagrada','2 PM',`+${car(f)} na Defesa (aliados ${tem(f,'Escudo Fraterno')?'até 9m':'adjacentes'})`)}],
 ['Bloqueio Divino','Bloqueio Divino (2 PM)',f=>{if(!paga(f,'Bloqueio Divino',2))return false;efeito(f,'Bloqueio Divino','def',5,1);log('Bloqueio Divino','2 PM','+5 na Defesa contra este ataque')}],
 ['Vingador Sagrado','Vingador Sagrado (10 PM)',f=>{if(!paga(f,'Vingador Sagrado',10))return false;efeito(f,'Vingador Sagrado','rd',20);log('Vingador Sagrado','10 PM','voo 18m e RD 20 até o fim da cena')}],
 ['Virtude Paladinesca: Paciência','Meditei (+2)',f=>{efeito(f,'Paciência','def',2);log('Virtude: Paciência','1 rodada sem ações','+2 na Defesa e perícias até o fim da cena')}],
 ['Julgamento Divino: Salvação','Acertei o julgado (+5 PV)',f=>{f.pv.v=Math.min(derive(f).pvMax,num(f.pv.v)+5);log('Julgamento: Salvação','ataque acertado','recupera PV',5)}],
 ['Julgamento Divino: Iluminação','Iluminação: acertei (+2 PM temp.)',f=>{f.pm.t=num(f.pm.t)+2;log('Julgamento: Iluminação','ataque acertado','PM temporários',2)}],
 ['Julgamento Divino: Coragem','Julgamento: Coragem',f=>{const pm=aliado(f,2);if(!julga(f,'Julgamento Divino: Coragem',pm))return false;K(f)['cena|Julgamento Divino: Coragem']=true;log('Julgamento: Coragem',pm+' PM','imune a medo; +2 no ataque contra o maior ND')}],
 ['Julgamento Divino: Redenção','Julgamento: Redenção',()=>{toast('Lance Escudo da Fé pela lista de magias');return false}],
 ['Mártir','Mártir (aliado resiste)',f=>{const pm=aliado(f,1);if(!paga(f,'Mártir',pm))return false;log('Mártir',pm+' PM',`aliado recebe +${car(f)} na resistência`,car(f))}],
 ['Sacrifício','Sacrificar PV',f=>{const c=5*pat(nv(f));if(num(f.pv.v)+num(f.pv.t)<c){toast('PV insuficientes');return false}tiraRec(f.pv,c);log('Sacrifício',`−${c} PV`,`+${pat(nv(f))}d10 no dano (marque na rolagem)`)}]];

/* Orar: uma magia divina de 1º círculo por vez que o poder foi escolhido */
const permitidas=()=>(CATALOGO.mag||[]).filter(m=>m.t!='arc'&&m.ci==1);
const vagas=f=>qt(f,'Orar')-(f.mag||[]).filter(m=>m.pex=='pal:Orar').length;
function aprender(f,nome){const s=permitidas().find(m=>norm(m.n)==norm(nome||''));
 if(!s||vagas(f)<1||f.mag.some(m=>m.n==s.n)){toast('Magia fora das regras, já conhecida ou sem vaga');return false}
 f.mag.push({...JSON.parse(JSON.stringify(s)),id:uid(),pex:'pal:Orar'})}

function html(f){
 const b=(k,v,t)=>`<button type="button" class="mini" data-${k}="${esc(String(v))}">${esc(t)}</button>`;let h='';
 if(tem(f,'Ladainha de Combate'))h+=`<p class="dica">Ladainha: <select id="pal-k" aria-label="PM da ladainha">${Array.from({length:degraus(f)+1},(_,k)=>`<option value="${k}">${2+2*k} PM: +${1+k}</option>`).join('')}</select> ${tem(f,'Vingador Santificado')&&nv(f)>=20?'<label><input type="checkbox" id="pal-dobro"> Santificado (+5 PM)</label> ':''}${b('pall',1,'Entoar')}</p>`;
 const A=ACOES.map((a,i)=>[a,i]).filter(([a])=>tem(f,a[0]));
 if(A.length)h+=`<p class="dica">${A.map(([a,i])=>b('pal',i,a[1])).join(' ')}</p>`;
 if(aura(f))h+=`<p class="dica">✓ Aura ativa. ${b('palm',1,'Manter (1 PM)')} ${b('palf',1,'Encerrar')}</p>`;
 if(qt(f,'Orar')&&vagas(f)>0)h+=`<p class="dica">Orar (${vagas(f)}): <input id="pal-m" list="pal-lm" placeholder="magia" aria-label="magia de Orar"><datalist id="pal-lm">${permitidas().map(m=>`<option value="${esc(m.n)}">`).join('')}</datalist> ${b('palo',1,'Aprender')}</p>`;
 return h}
if(typeof PEXT=='object'){const h0=PEXT.html;PEXT.html=f=>h0(f)+html(f)}
document.addEventListener('click',e=>{const x=e.target.closest('#v-fichas [data-pal],#v-fichas [data-pall],#v-fichas [data-palm],#v-fichas [data-palf],#v-fichas [data-palo]'),f=x&&cur();if(!f)return;const k=x.dataset,el=id=>document.getElementById(id);let r;
 if(k.pal)r=ACOES[+k.pal][2](f);
 else if(k.pall)r=ladainha(f,el('pal-k').value,el('pal-dobro')&&el('pal-dobro').checked);
 else if(k.palm)r=paga(f,'Manter aura',1);
 else if(k.palf)encerrar(f);
 else r=aprender(f,el('pal-m').value);
 if(r===false)return;save();renderFichas()});
const usar=(f,n)=>{const a=ACOES.find(x=>x[0]==n);return !!a&&tem(f,n)&&a[2](f)!==false};
return {nv,aura,ladainha,encerrar,usar,aprender};
})();
