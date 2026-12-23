/* Aba Início: números do acervo, fichas recentes e busca */
function inRender(){
 $('cont').textContent='';
 const c=CAT(),n=[['Itens',ITEMS.length],['Poderes',c.pod.length],['Magias',c.mag.length],['Classes',c.cls.length],['Raças',c.rac.length],['Ameaças',(window.AMF_OK?AMF.length:(window.AMF_TOTAL||1296))]];
 $('inum').innerHTML=n.filter(x=>x[1]).map(([r,v])=>`<div><dt>${r}</dt><dd>${v.toLocaleString('pt-BR')}</dd></div>`).join('');
 const fs=FX.fichas.slice(-4).reverse();
 $('icont').hidden=!fs.length;
 $('iher').replaceChildren(...fs.map(f=>{const b=document.createElement('button');b.textContent='📜 '+(f.nome||'Sem nome');b.onclick=()=>{FX.ativa=f.id;save();go('fichas')};return b}));
}
function inBusca(){
 const t=$('iq').value.trim();go('compendio');
 const q=$('cq');if(q&&t){q.value=t;q.dispatchEvent(new Event('input',{bubbles:true}))}
}
$('iqb').onclick=inBusca;
$('iq').addEventListener('keydown',e=>{if(e.key=='Enter')inBusca()});
