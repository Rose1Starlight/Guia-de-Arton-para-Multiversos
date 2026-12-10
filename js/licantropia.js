/* Licantropia (DB 232): transformação, teste de Vontade e formas */
(function(){
const K='arton_licantropia',ler=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}};
const b=document.createElement('button');b.textContent='🐺 Licantropia';document.querySelector('.hbtn').prepend(b);
const dg=document.createElement('dialog');dg.style.cssText='max-width:560px;width:92vw';document.body.appendChild(dg);
const d20=()=>1+Math.floor(Math.random()*20);
function ver(msg=''){const s=ler(),cd=25+5*(s.n||0),nomes=[...new Set(Object.values(CATALOGO.pod).filter(p=>p.s==='Licantropia'&&p.n.startsWith('Forma ')).map(p=>p.n.split(': ')[1]).filter(Boolean))];
 const tipo=s.tipo||nomes[0],txt=CATALOGO.pod.filter(p=>p.s==='Licantropia'&&p.n.endsWith(': '+tipo));
 const regra=n=>CATALOGO.pod.filter(p=>p.s==='Licantropia'&&p.n.startsWith(n)).map(p=>`<details><summary>${esc(p.n)}</summary><p style="white-space:pre-line">${esc(p.d)}</p></details>`).join('');
 dg.innerHTML=`<div class="topo"><h2>🐺 Licantropia</h2><button data-x>✕</button></div>
 <p><label>Bônus de Vontade <input id="lv" type="number" value="${s.v||0}" style="width:5em"></label></p>
 <p><label><input id="lp" type="checkbox"> Participou do ato de violência (−5)</label><br><label><input id="lc" type="checkbox" ${s.c?'checked':''}> Tem Controlar Licantropia (2d20, usa o melhor)</label></p>
 <p><button class="pri" id="lr">Testar Vontade (CD ${cd})</button> <button id="lz">Zerar CD</button></p><p role="status"><b>${msg}</b></p>
 <p><label>Tipo <select id="lt">${nomes.map(n=>`<option ${n===tipo?'selected':''}>${n}</option>`).join('')}</select></label></p>
 ${txt.map(p=>`<details open><summary>${esc(p.n)}</summary><p>${esc(p.d.slice(p.d.lastIndexOf(tipo+': ')))}</p></details>`).join('')}${regra('Licantropia')}${regra('Forma híbrida de')}${regra('Forma de fera de')}
 <p class="dica">Para usar na ficha, adicione o poder “Forma …” pelo Compêndio e as armas naturais pelo Mercado; remova ao voltar à forma normal.</p>`;
 const g=id=>dg.querySelector('#'+id),sv=x=>{try{localStorage.setItem(K,JSON.stringify({...ler(),v:+g('lv').value,c:g('lc').checked,tipo:g('lt').value,...x}))}catch(e){}};
 dg.querySelector('[data-x]').onclick=()=>dg.close();g('lt').onchange=()=>{sv();ver()};g('lz').onclick=()=>{sv({n:0});ver('CD voltou a 25.')};
 g('lr').onclick=()=>{const r=g('lc').checked?Math.max(d20(),d20()):d20(),tot=r+ +g('lv').value-(g('lp').checked?5:0),ok=tot>=cd;sv({n:ok?(s.n||0)+1:0});ver(`d20 ${r} → ${tot} contra CD ${cd}: ${ok?'resistiu esta noite.':'transforma-se na forma híbrida até o amanhecer.'}`)};}
b.onclick=()=>{ver();dg.showModal()};
})();
