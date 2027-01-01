/* CLÉRIGO, Usurpador e Frade: ações com rolagem própria (cura/dano), missas e efeitos. Linhas de teste/ataque: tabela-poderes.js. */
const CLG=(()=>{
const tem=(f,n)=>(f.pod||[]).some(p=>p.n==n&&p.on!==false);
const ehCl=c=>/^(Cl[eé]rigo|Usurpador|Frade)/.test(c.n||'');
const nv=f=>(f.classes||[]).filter(ehCl).reduce((a,c)=>a+(+c.niv||0),0);
const circ=f=>Math.min(5,1+Math.floor((nv(f)-1)/4));
const dados=(n,faces,mais=0)=>{const r=Array.from({length:n},()=>1+Math.floor(Math.random()*faces));return {t:r.reduce((a,b)=>a+b,0)+mais*n,s:`${n}d${faces}${mais?'+'+mais*n:''} [${r}]`}};
const op={pm:1,at:'sab',neg:false,conc:false,aben:false,circ:1};
const val=f=>+((derive(f).atr||{})[(f.classes||[]).some(c=>/^Usurpador/.test(c.n))?'car':'sab'])||0;
const paga=(f,n,pm)=>!pm||mcCusto(f,{n,cpm:pm})!==false;
const diz=(n,d,t)=>logRoll(n,d,t==null?'usado':t,'');
const ef=(f,n,alvo,v)=>{f.ef=(f.ef||[]).filter(e=>!(e.n==n&&e.alvo==alvo));f.ef.push({n,alvo,v,on:true,cena:true,pex:'clg',rod:1})};
/* nome: [poder exigido, PM (número ou função), executar] */
const A={
 'Canalizar Energia':['Canalizar Energia Positiva/Negativa',f=>Math.min(op.pm,nv(f))+(tem(f,'Canalizar Amplo')&&op.amplo?2:0)+(op.aben&&tem(f,op.neg?'Canalizar Profanado':'Canalizar Abençoado')?1:0),f=>{
  const conc=op.conc&&tem(f,'Canalizar Concentrado'),r=dados(Math.min(op.pm,nv(f)),tem(f,'Canalizar Poderoso')?10:6,conc?1:0),cd=10+Math.floor(nv(f)/2)+val(f)+(conc?2:0);
  diz('Canalizar '+(op.neg?'(trevas)':'(luz)'),`${r.s} · Vontade CD ${cd} reduz à metade${op.aben&&!op.neg&&tem(f,'Canalizar Abençoado')?' · +10 PV temporários':''}${op.aben&&op.neg&&tem(f,'Canalizar Profanado')?' · falha: sem recuperar PV 1 rodada':''}`,r.t)}],
 'Expulsar/Comandar':['Expulsar/Comandar Mortos-Vivos',()=>3,f=>{const r=dados(1,6);diz('Expulsar/Comandar',`CD ${10+Math.floor(nv(f)/2)+val(f)} · apavorados por ${r.t} rodadas / comandados até ND ${nv(f)+3}`)}],
 'Missa: Bênção da Vida':['Missa: Bênção da Vida',()=>0,f=>{const v=(nv(f)+val(f))*(tem(f,'Mestre Celebrante')?2:1);diz('Missa: Bênção da Vida','PV temporários para cada participante',v)}],
 'Missa: Elevação do Espírito':['Missa: Elevação do Espírito',()=>0,f=>diz('Missa: Elevação do Espírito','PM temporários por participante',val(f)*(tem(f,'Mestre Celebrante')?2:1))],
 'Missa: Imposição da Vontade':['Missa: Imposição da Vontade',()=>0,()=>diz('Missa: Imposição da Vontade','CD das habilidades dos participantes +1')],
 'Comunhão Vital':['Comunhão Vital',()=>2,()=>diz('Comunhão Vital','outro alvo recupera metade dos PV da cura')],
 'Égide da Fé':['Égide da Fé',()=>0,()=>diz('Égide da Fé','5 PV temporários para cada +1 de Defesa do Escudo da Fé')],
 'Solo Sagrado':['Solo Sagrado',()=>0,()=>diz('Solo Sagrado','RD contra o próximo dano',2*op.circ)],
 'Magia Sagrada/Profana':['Magia Sagrada/Profana',()=>1,()=>diz('Magia Sagrada/Profana','dano da magia vira '+(op.neg?'trevas':'luz'))],
 'Usurpar':['Usurpar',()=>0,f=>{const cus=[1,3,6,10,15][op.circ-1];diz('Usurpar',`faça Enganação contra CD ${15+cus} (magia de ${op.circ}º, ${cus} PM)`)}],
 'Sacrário da Misericórdia':['Sacrário da Misericórdia',()=>3,f=>diz('Sacrário da Misericórdia','PV por turno a cada escolhido',5+val(f))],
 'Sacrário do Ocaso':['Sacrário do Ocaso',()=>3+Math.max(0,op.pm-1),f=>{const pts=60+20*Math.max(0,op.pm-1),r=dados(circ(f),10);diz('Sacrário do Ocaso',`${pts} pontos de ocaso · 1º turno ${r.s}`,r.t)}],
 'Sacrário da Solenidade':['Sacrário da Solenidade',()=>3,()=>diz('Sacrário da Solenidade','–2 Defesa e condição terrível para magias na área')],
 'Sermão da Égide':['Sermão da Égide',()=>3,()=>diz('Sermão da Égide','proteção até seu próximo turno (ver texto do poder)')]};
/* ---- v117: o que faltava ---- */
const D6=()=>1+Math.floor(Math.random()*6);
const d20=(f,nome,sk,cdt)=>{const r=rolar('1d20+'+derive(f).sk[sk].tot,1),ok=cdt==null||r.tot>=cdt;diz(nome,(cdt?`CD ${cdt} · ${ok?'passou':'falhou'} · `:'')+r.det,r.tot);return {ok,t:r.tot}};
const lembra=(poder,pm,texto)=>[poder,()=>pm,()=>diz(poder,texto)];
const sac=(poder,texto)=>[poder,f=>3+(tem(f,'Acelerar Sacrário')&&op.acel?2:0),f=>diz(poder,`${texto} · esfera de ${tem(f,'Ampliar Sacrário')?'6 m em alcance médio':'3 m em alcance curto'}${op.acel&&tem(f,'Acelerar Sacrário')?' · ação de movimento':''}`)];
Object.assign(A,{
 'Proteção Sagrada':['Proteção Sagrada',f=>Math.min(op.pm,2*circ(f)),f=>{const x=Math.min(op.pm,2*circ(f));diz('Proteção Sagrada',`aura de ${tem(f,'Solo Santificado')?30:9} m: redução de dano para os escolhidos${tem(f,'Solo Santificado')?' (e +bônus na CD deles)':''}`,Math.floor(x/2))}],
 'Fé e Razão':['Fé e Razão',f=>Math.min(op.pm,Math.max(0,+derive(f).atr.int||0)),f=>diz('Fé e Razão','bônus na CD da habilidade de frade',Math.min(op.pm,Math.max(0,+derive(f).atr.int||0)))],
 'Canto Monástico':['Canto Monástico',()=>1,f=>{const r=d20(f,'Canto Monástico','atua');diz('Canto Monástico',r.t>=10?'bônus de ajuda num teste ou CD':'falhou em ajudar',r.t>=10?1+Math.floor((r.t-10)/10):0)}],
 'Mão da Divindade':['Mão da Divindade',()=>15,()=>diz('Mão da Divindade','três magias divinas sem PM; depois atordoado (rodadas)',1+Math.floor(Math.random()*4))],
 'Usurpar':['Usurpar',()=>0,f=>{const c=[1,3,6,10,15][op.circ-1],r=d20(f,`Usurpar ${op.circ}º (${c} PM)`,'enga',15+c);
   if(r.ok&&tem(f,'Roubo Divino'))diz('Roubo Divino',`PM −${Math.floor(r.t/10)} e CD +${Math.floor(r.t/10)}`,Math.max(0,c-Math.floor(r.t/10)))}],
 'Poder Capturado':['Poder Capturado',()=>0,f=>{const k=f.clgCap||0,r=d20(f,'Poder Capturado','enga',20+5*k);f.clgCap=k+1;if(!r.ok)f.pm.v=Math.max(0,num(f.pm.v)-3)}],
 'Prece de Combate':lembra('Prece de Combate',2,'magia de ação padrão em si como movimento'),
 'Punição Divina':lembra('Punição Divina',2,'ataque como ação livre'),
 'Representante Divino':lembra('Representante Divino',0,'magia escolhida como ação de movimento, sem gestos'),
 'Missa: Compartilhar Milagre':lembra('Missa: Compartilhar Milagre',0,'cada participante usa o poder concedido escolhido por 1 rodada'),
 'Bênção Fortalecedora':['Bênção Fortalecedora',()=>0,f=>diz('Bênção Fortalecedora','PV temporários por aliado (bônus de ataque de Bênção × 5)',5*op.pm)],
 'Solo Profanado':lembra('Solo Profanado',0,'falhou na magia de trevas em Profanar: sem curar PV por rodadas = círculo'),
 'Memorizar Liturgia':lembra('Memorizar Liturgia',0,'1 hora: magias de pergaminhos (total até Int) até o fim do dia'),
 'Transferir Sacrário':lembra('Transferir Sacrário',1,'move um sacrário (ação de movimento)'),
 'Sacrário da Erudição':sac('Sacrário da Erudição','+1 PM em aprimoramentos de pergaminhos'),
 'Sacrário das Sombras':sac('Sacrário das Sombras','camuflagem leve; mortos-vivos +2 Defesa e perícias'),
 'Sacrário da Verdade':sac('Sacrário da Verdade','gatilho causa dano psíquico'),
 'Dano do Sacrário da Verdade':['Sacrário da Verdade',()=>0,f=>{const n=2*circ(f),r=Array.from({length:n},D6);diz('Sacrário da Verdade',`${n}d6 [${r}] psíquico`,r.reduce((a,b)=>a+b,0))}],
 'Sacrário do Compartilhamento':sac('Sacrário do Compartilhamento','sustentado; 2 PM repassam magia de 1º ou 2º a um aliado'),
 'Repassar magia':lembra('Sacrário do Compartilhamento',2,'aliado recebe o efeito básico da magia'),
 'Teologia Aplicada':['Teologia Aplicada',()=>1,f=>{d20(f,'Teologia Aplicada (Religião)','reli')}],
 'Encerrar o dia':['Estudante Diligente',()=>0,f=>{delete f.clgEst;delete f.clgCap;f.ef=(f.ef||[]).filter(e=>e.pex!='clgdia')}]});
if(typeof PA!='undefined')PA['Estudante Diligente']=f=>f.clgEst?{pm:-2}:{};
function estudo(f,sk){f.ef=(f.ef||[]).filter(e=>e.pex!='clgdia');delete f.clgEst;const s=derive(f).sk;
 if(s[sk]){const n=derive(f).nivel;f.clgEst=sk;f.ef.push({n:'Estudante Diligente',alvo:'sk:'+sk,v:n>=15?6:n>=7?4:2,on:true,cena:false,pex:'clgdia'})}}
function estudoHTML(f){if(!tem(f,'Estudante Diligente'))return '';const s=derive(f).sk;
 return `<p class="dica">Estudante Diligente (−2 PM): <select data-clge aria-label="perícia estudada"><option value="">nenhuma</option>${Object.keys(s).filter(k=>f.clgEst==k||!s[k].tr&&!s[k].treinado).map(k=>`<option value="${k}"${f.clgEst==k?' selected':''}>${esc(s[k].n||k)}</option>`).join('')}</select></p>`}
const tenho=(f,n)=>n=='Usurpar'?(f.classes||[]).some(c=>/^Usurpador/.test(c.n)):(f.pod||[]).some(p=>p.n==A[n][0]);
function html(f){const L=Object.keys(A).filter(n=>tenho(f,n));if(!L.length)return '';
 const s=(k,o)=>`<select data-clgs="${k}" aria-label="${k}">${o.map(([v,t])=>`<option value="${v}"${String(op[k])==String(v)?' selected':''}>${t}</option>`).join('')}</select>`;
 const c=(k,t)=>`<label><input type="checkbox" data-clgs="${k}"${op[k]?' checked':''}> ${t}</label>`;
 return `<p class="dica">Clérigo: PM ${s('pm',Array.from({length:Math.max(1,nv(f))},(_,i)=>[i+1,i+1]))} círculo ${s('circ',[1,2,3,4,5].slice(0,circ(f)).map(i=>[i,i+'º']))} ${c('neg','trevas')} ${c('conc','concentrado')} ${c('amplo','amplo')} ${c('aben','abençoado/profanado')}</p><p class="dica">${L.map(n=>`<button type="button" class="mini" data-clg="${n}">${n}</button>`).join(' ')}</p>`}
if(typeof PEXT=='object'){const h0=PEXT.html;PEXT.html=f=>h0(f)+(nv(f)?html(f)+(tem(f,'Acelerar Sacrário')?`<p class="dica"><label><input type="checkbox" data-clgs="acel"${op.acel?' checked':''}> acelerar sacrário</label></p>`:'')+estudoHTML(f):'')}
document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('#v-fichas [data-clgs]');if(!s)return;const k=s.dataset.clgs;op[k]=s.type=='checkbox'?s.checked:+s.value});
document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('#v-fichas [data-clge]'),f=s&&cur();if(!f)return;estudo(f,s.value);save();renderFichas()});
document.addEventListener('click',e=>{const b=e.target.closest('#v-fichas [data-clg]'),f=b&&cur();if(!f)return;const n=b.dataset.clg,a=A[n];if(paga(f,n,a[1](f))){a[2](f);save();renderFichas()}});
return {nv,circ,A,html};
})();
