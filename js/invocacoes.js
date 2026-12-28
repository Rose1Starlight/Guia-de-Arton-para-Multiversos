/* 🐾 Invocações e companheiros guardados na ficha (f.invoc): Conjurar Monstro, Corin, melhor amigo e outros. */
(function(){
'use strict';
const h=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TAM={1:'Pequeno/Médio',2:'Grande',3:'Enorme'};
function coloca(f,t,c){
 vtNovo({nome:c.n,pv:c.pv,pvm:c.pv,def:c.def||0,desl:c.desl||9,tam:c.tam||1,x:t.x+(t.tam||1),y:t.y,owner:t.owner});
 if(c.nota&&window.VX&&VX.chat)VX.chat('🐾 '+c.n,c.nota)}
function guarda(f,c){f.invoc=(f.invoc||[]).filter(x=>x.n!=c.n);f.invoc.push(c);save()}
const achaMonstro=f=>Object.values(f).filter(Array.isArray).flat().find(x=>x&&x.n=='Conjurar Monstro'&&Array.isArray(x.ap));
/* abre a janela da magia (desconta os PM de quem conjurou) e depois cria o monstro */
function conjura(f,t,p){
 if(typeof MJ!='undefined')MJ.M=null;
 mjLancar(f,p,()=>{
  const usados=p.ap.map((a,i)=>({a,q:Math.round(+((typeof MJ!='undefined'&&MJ.M&&MJ.M.ap||{})[i])||0)})).filter(x=>x.q>0);
  const c={n:'Monstro Conjurado',pv:20,desl:9,tam:1,atq:'2d4+2'};let D;try{D=derive(f)}catch(e){}
  c.def=+(D&&(D.def&&D.def.tot!=null?D.def.tot:D.def))||0;
  usados.forEach(({a})=>{const m=a.match(/tamanho do monstro para (\S+?)\./i);if(!m)return;
   const pv=a.match(/(\d+) PV/),d=a.match(/deslocamento (\d+)m/),atq=a.match(/(\d+d\d+\+\d+)/);
   const tam=/Enorme/.test(m[1])?3:/Grande/.test(m[1])?2:1;
   if(pv&&+pv[1]>c.pv){c.pv=+pv[1];c.tam=tam;if(d)c.desl=+d[1];if(atq)c.atq=atq[1]}});
  usados.forEach(({a,q})=>{if(/aumenta o deslocamento do monstro em \+3m/i.test(a))c.desl+=3*q;
   if(/aumenta os PV do monstro em \+10/i.test(a))c.pv+=10*(c.tam+(c.atq=='2d4+2'?0:1))*q});
  c.nota=`PV ${c.pv} · Def ${c.def} · ${c.desl}m · ataque ${c.atq}`+usados.map(x=>` | ${x.q>1?x.q+'× ':''}${x.a}`).join('');
  guarda(f,c);coloca(f,t,c);VX.fecha('vxw-inv')})}
function abre(){
 const t=VT.tokens.find(x=>x.id==VT.sel),f=t&&vtFicha(t);
 if(!f||!vtFichaEd(f)){toast('Selecione um token ligado a uma ficha sua (o do invocador).');return}
 const w=VX.janela('vxw-inv','🐾 Invocações — '+h(f.nome||t.nome),'',360),mag=achaMonstro(f);
 const desenha=()=>{w.querySelector('.vxb').innerHTML=
  (mag?'<div class="vxrow"><button type="button" class="pri" data-iv="conj">✨ Conjurar Monstro (escolher aprimoramentos e gastar PM)</button></div>':'<small class="mut">A magia Conjurar Monstro não está nesta ficha.</small>')+
  ((f.invoc||[]).map((c,i)=>`<div class="vxrow"><span title="${h(c.nota)}">${h(c.n)} <small>PV ${c.pv} · Def ${c.def||0} · ${TAM[c.tam||1]}</small></span><button type="button" data-iv="pôr" data-i="${i}">➕ Mesa</button><button type="button" data-iv="del" data-i="${i}">✕</button></div>`).join('')||'<small class="mut">Nada guardado ainda.</small>')+
  `<details class="vxdet"><summary>🤖 Corin (Piloto)</summary><div class="vxrow"><label>Nível <input id="ivn" type="number" min="1" max="20" value="1" style="width:54px"></label><label>Int <input id="ivi" type="number" value="3" style="width:54px"></label><label>Des <input id="ivd" type="number" value="1" style="width:54px"></label><select id="ivt"><option value="2">Grande</option><option value="3">Enorme</option></select><button type="button" data-iv="corin">Guardar</button></div></details>
  <details class="vxdet"><summary>🐕 Melhor amigo / outra criatura</summary><div class="vxrow"><input id="ivx" placeholder="Nome" style="flex:1"><label>PV <input id="ivp" type="number" style="width:60px"></label><label>Def <input id="ivf" type="number" style="width:54px"></label></div><div class="vxrow"><input id="ivo" placeholder="Ataques, truques, anotações" style="flex:1"><button type="button" data-iv="outro">Guardar</button></div></details>`};
 desenha();
 w.onclick=e=>{const b=e.target.closest('[data-iv]');if(!b)return;const a=b.dataset.iv,i=+b.dataset.i,v=id=>w.querySelector(id).value,n=id=>Math.round(+v(id)||0);
  if(a=='conj')return conjura(f,t,mag);
  if(a=='pôr')return coloca(f,t,f.invoc[i]);
  if(a=='del'){f.invoc.splice(i,1);save()}
  if(a=='corin'){const nv=Math.min(20,Math.max(1,n('#ivn'))),int=n('#ivi'),rd=5+(nv>=17?15:nv>=11?10:nv>=5?5:0),def=5+n('#ivd')+int,pv=20+int+(nv-1)*(5+int);
   guarda(f,{n:'Corin',pv,def,desl:6,tam:n('#ivt'),nota:`Corin nível ${nv}: PV ${pv} · Def ${def} · RD ${rd} · 6m · cobertura total ao piloto`})}
  if(a=='outro'){const nm=v('#ivx').trim();if(!nm)return toast('Dê um nome.');guarda(f,{n:nm,pv:n('#ivp'),def:n('#ivf'),nota:v('#ivo')})}
  desenha()}}
window.invAbrir=abre;
})();
