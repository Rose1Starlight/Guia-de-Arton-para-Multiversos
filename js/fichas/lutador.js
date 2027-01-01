/* LUTADOR e Atleta: Briga, passivos (PA), botões da ficha e contadores de cena. Linhas de rolagem: tabela-poderes.js. */
const LUT=(()=>{
const tem=(f,n)=>(f.pod||[]).some(p=>p.n==n&&p.on!==false);
const nv=f=>(f.classes||[]).filter(c=>/^(Lutador|Atleta)/i.test(c.n||'')).reduce((a,c)=>a+(+c.niv||0),0)||(f.classes||[]).reduce((a,c)=>a+(+c.niv||0),0)||1;
/* dano desarmado por nível, ajustado pelo tamanho */
function briga(f){
 if(!tem(f,'Briga'))return '';
 const n=nv(f),d=n>=20||tem(f,'Corpo Ideal')?'2d10':n>=17?'2d8':n>=13?'2d6':n>=9?'1d10':n>=5?'1d8':'1d6';
 return passoDano(d,{min:-1,gra:1,eno:1,col:2}[typeof rxTam=='function'?rxTam(f):f.tam]||0)}
/* Arremesso Atlético (Atleta, 2º): usa o dado da Briga se for melhor e aumenta o alcance; no 10º conta como desarmado */
const ARR=/azagaia|adaga|machadinha|arpão|lança(?! montada| de justa)|tridente|dardo|rede|boleadeira|shuriken|chakram/i;
const media=d=>{const m=String(d||'').match(/(\d+)d(\d+)/);return m?m[1]*(+m[2]+1)/2:0};
function arremesso(f,w){
 if(!tem(f,'Arremesso Atlético')||nv(f)<2||!ARR.test(w.n||''))return null;
 const b=briga(f),a=String(w.alc||'');
 return {dano:media(b)>media(w.dano)?b:w.dano,alc:/curto/i.test(a)?'Médio':/m[ée]dio/i.test(a)?'Longo':w.alc,arrDes:nv(f)>=10}}
/* Poderio Muscular: Primor Atlético entra nas magias da ficha (e sai junto com o poder) */
function magia(f){
 if(!f||!Array.isArray(f.pod)||!Array.isArray(f.mag)||(f.aj&&f.aj.auto===false))return;
 const t=tem(f,'Poderio Muscular');
 if(t&&!f.lutMag){const s=(CATALOGO.mag||[]).find(m=>m.n=='Primor Atlético');if(!s)return;f.lutMag=1;
  if(!f.mag.some(m=>m.n==s.n))f.mag.push({...JSON.parse(JSON.stringify(s)),id:uid(),pex:'lut:Poderio Muscular (só em si mesmo)'})}
 else if(!t&&f.lutMag){delete f.lutMag;f.mag=f.mag.filter(m=>!String(m.pex||'').startsWith('lut:'))}}
const d0=window.derive;
if(typeof d0=='function')window.derive=function(f){try{magia(f)}catch(e){console.warn(e)}return d0.apply(this,arguments)};
const cena=(f,k)=>(f.tabp||{})['cena|'+k];
const poe=(f,k,v)=>{(f.tabp=f.tabp||{})['cena|'+k]=v};
const combo=f=>(cena(f,'lutCombo')||[]).length*(tem(f,'Mestre das Combinações')?2:1);
if(typeof PA!='undefined'){Object.assign(PA,{
 'Braços Calejados':(f,atr)=>paArm(f)?{}:{def:Math.max(0,Math.min(atr.for,nv(f)))},
 'Sarado':(f,atr)=>({pv:atr.for}),
 'Corpo Ideal':()=>({rd:10}),
 'Mais Alto e Mais Rápido':()=>({desl:3})});PA_ROT.pv='PV'}

const paga=(f,n,pm)=>!pm||mcCusto(f,{n,cpm:pm})!==false;
const log=(a,b,c,d)=>logRoll(a,b,c,d==null?'usado':d);
const efeito=(f,n,alvo,v,rod)=>{f.ef=(f.ef||[]).filter(e=>!(e.n==n&&e.alvo==alvo));f.ef.push({n,alvo,v,on:true,cena:true,pex:'lut',...(rod?{rod}:{})})};
const pvTemp=(f,n)=>{f.pv.t=Math.max(num(f.pv.t),n)};
const COMBOS=['Boca do Estômago','Chute Circular','Chute no Joelho','Esquiva Técnica','Quebra-guarda','Um-Dois','Técnica de Sacrifício'];
const teste=(f,n,sk,extra,txt)=>{const r=rolar('1d20+'+(derive(f).sk[sk].tot+extra),1);log(n,txt,r.det,r.tot);return r.tot};

/* [poder, rótulo, ação] ; retornar false = nada mudou */
const ACOES=[
 ['Aquecimento','Aquecer (ação completa)',f=>{const D=derive(f),n=D.atr.con+nv(f);poe(f,'lutAquec',true);pvTemp(f,n);log('Aquecimento','PV temporários; +Con no ataque desarmado','até o fim da cena',n)}],
 ['Nome na Arena','Nome na Arena (teste de Luta)',f=>{if(cena(f,'lutArena')!=null)return toast('Já usado nesta cena'),false;
   const t=teste(f,'Nome na Arena','luta',0,'CD 10'),b=t>=10?2*(1+Math.floor((t-10)/10)):0;poe(f,'lutArena',b);toast(b?`+${b} em perícias de Carisma`:'Não passou')}],
 ['Dança Marcial','Dança Marcial',f=>{const extra=[6,11,16].filter(x=>nv(f)>=x).length,pm=2+extra;
   if(cena(f,'Dança Marcial')!=null)return toast('Dança já ativa'),false;if(!paga(f,'Dança Marcial',pm))return false;
   poe(f,'Dança Marcial',extra);efeito(f,'Dança Marcial','def',pm);log('Dança Marcial',pm+' PM',`+${pm} em Defesa, Acrobacia e fintar`)}],
 ['Golpe Imprudente','Golpe Imprudente (–5 Defesa)',f=>efeito(f,'Golpe Imprudente','def',-5,1)],
 ['Sequência Defensiva','Acertei: +2 Defesa contra o alvo',f=>{const v=(f.ef||[]).filter(e=>e.on&&e.n=='Sequência Defensiva').reduce((a,e)=>a+e.v,0);efeito(f,'Sequência Defensiva','def',v+2,1)}],
 ['Confiança dos Ringues','Inimigo errou (+2 PM temp.)',f=>{const ja=cena(f,'lutConf')||0,g=Math.min(2,nv(f)-ja);if(g<1)return toast('Limite da cena atingido'),false;
   poe(f,'lutConf',ja+g);f.pm.t=num(f.pm.t)+g;log('Confiança dos Ringues',`${ja+g}/${nv(f)} na cena`,'PM temporários',g)}],
 ['Ruas Furiosas','Quebrei uma arma (PV temp.)',f=>{const c=Math.max(0,derive(f).atr.con),r=rolar('1d6',1);pvTemp(f,r.tot*c);log('Ruas Furiosas','1d6 × Con',r.det+' × '+c,r.tot*c)}],
 ['Rilhar os Dentes','Rilhar os Dentes (1 PM)',f=>{const v=5+derive(f).atr.con;if(!paga(f,'Rilhar os Dentes',1))return false;log('Rilhar os Dentes','1 PM',`RD ${v} contra este dano`,v)}],
 ['Gingado Elusivo','Gingado Elusivo (2 PM)',f=>{if(cena(f,'Dança Marcial')==null)return toast('Precisa da Dança Marcial ativa'),false;if(!paga(f,'Gingado Elusivo',2))return false;log('Gingado Elusivo','2 PM','+5 Defesa e Reflexos contra o efeito; depois salte para um espaço adjacente')}],
 ['Combinação: Esquiva Técnica','Esquiva Técnica (2 PM)',f=>{if(!paga(f,'Esquiva Técnica',2))return false;teste(f,'Esquiva Técnica','refl',combo(f),'contra a Percepção do atacante')}],
 ['Rolamento Escapatório','Rolamento Escapatório (2 PM)',f=>{if(!paga(f,'Rolamento Escapatório',2))return false;teste(f,'Rolamento Escapatório','acro',0,'refaz o teste de condição de movimento')}],
 ['Disciplina Atlética','Disciplina Atlética (2 PM)',f=>{if(!paga(f,'Disciplina Atlética',2))return false;teste(f,'Disciplina Atlética','atle',0,'refaz a resistência com Atletismo')}],
 ['Invencível','Caí a 0 PV (5 PM)',f=>{const v=Math.floor(derive(f).pvMax/2);if(!paga(f,'Invencível',5))return false;log('Invencível','5 PM','recupere estes PV (ajuste na ficha)',v)}],
 ['Imobilização','Imobilizar (ação completa)',f=>{teste(f,'Imobilização','luta',tem(f,'Lutador de Chão')?2:0,'manobra: se vencer, o alvo fica indefeso')}]];

function html(f){
 const b=(k,v,t)=>`<button type="button" class="mini" data-${k}="${esc(String(v))}">${esc(t)}</button>`;let h='';
 const A=ACOES.map((a,i)=>[a,i]).filter(([a])=>tem(f,a[0]));
 if(A.length)h+=`<p class="dica">${A.map(([a,i])=>b('lut',i,a[1])).join(' ')}</p>`;
 const C=COMBOS.filter(n=>tem(f,'Combinação: '+n));
 if(C.length){const feitos=cena(f,'lutCombo')||[];
  h+=`<p class="dica">Contagem de combinações: <b>${combo(f)}</b> · acertei: ${C.map(n=>b('lutc',n,(feitos.includes(n)?'✓ ':'')+n)).join(' ')} ${b('lutz','1','Zerar')}</p>`}
 if(tem(f,'Mais Alto e Mais Rápido'))h+=`<p class="dica">Escalada e natação: metade do deslocamento (se já tinha, +3 m). Prende a respiração por +${nv(f)} rodadas.</p>`;
 if(tem(f,'Corpo Ideal'))h+=`<p class="dica">Corpo Ideal: imune a cansaço, condições de metabolismo e veneno.</p>`;
 return h}
if(typeof PEXT=='object'){const h0=PEXT.html;PEXT.html=f=>h0(f)+html(f)}
function usar(f,n){const a=ACOES.find(x=>x[0]==n);if(!a||!tem(f,n))return false;return a[2](f)!==false}
function acertou(f,n){const L=cena(f,'lutCombo')||[];if(!L.includes(n))poe(f,'lutCombo',[...L,n])}
document.addEventListener('click',e=>{const x=e.target.closest('#v-fichas [data-lut],#v-fichas [data-lutc],#v-fichas [data-lutz]'),f=x&&cur();if(!f)return;const k=x.dataset;
 if(k.lut){if(ACOES[+k.lut][2](f)===false)return}
 else if(k.lutc)acertou(f,k.lutc);
 else delete (f.tabp||{})['cena|lutCombo'];
 save();renderFichas()});
return {nv,briga,arremesso,ARR,combo,cena,usar,acertou};
})();
