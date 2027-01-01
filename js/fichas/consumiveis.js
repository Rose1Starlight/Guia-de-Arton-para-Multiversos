/* Consumíveis: comidas, bebidas e venenos do inventário. Gasta 1 unidade e aplica ou lembra o efeito.
   Os efeitos do dia ficam em f.consumo e somem no botão "Novo dia". */
const CONS=(()=>{
/* nome: {pm, pv: temporários; ef: bônus somados na ficha; t: texto do efeito; d: dado rolado no uso} */
const L={
 'Batata valkariana':{t:'+1d6 em um teste à escolha até o fim do dia'},
 'Gorad quente':{pm:2},'Vinho Pruss':{pm:3},'Macarrão de Yuvalin':{pv:5},
 'Sashimi de kraken':{pm:5,ef:{'sk:dipl':2}},
 'Cozido de pimenta':{ef:{'sk:fort':1}},'Cerveja deheoni':{ef:{res:1}},'Vinho élfico':{ef:{cd:1}},'Algravia':{ef:{'satr:car':1}},
 'Prato do aventureiro':{t:'próximo sono: +1 PV por nível na recuperação'},
 'Sopa de peixe':{t:'próximo sono: +1 PM por nível na recuperação'},
 'Gorlogg ensopado':{t:'próximo sono: +1 PV e +1 PM por nível na recuperação'},
 'Baba de troll':{t:'+1d4 em um teste à escolha até o fim do dia'},
 'Hidromel uivante':{t:'+2 no dano corpo a corpo'},'Dilínio':{t:'limite de PM +1'},
 'Omelete monstruosa':{ef:{'satr:sab':-2},t:'+2 em rolagens de dano (some na rolagem)'},
 'Assado de entranhas':{t:'+1 no dano com armas corpo a corpo (veja a descrição)'},
 'Baga celeste cozida':{t:'dano de queda –1d6'},'Caldo de Lena':{t:'cura mágica de luz: +2 PV'},
 'Banquete de canceronte':{t:'dados de auxílio recebidos',d:'1d4+1'},
 'Cicuta':{d:'1d12',t:'ingestão: perda por rodada, 3 rodadas'},
 'Névoa tóxica':{d:'1d12',t:'inalação: perda por rodada, 3 rodadas'},
 'Peçonha comum':{d:'1d12',t:'contato: perda de PV'},
 'Peçonha concentrada':{d:'1d12',t:'contato: perda por rodada, 3 rodadas'},
 'Peçonha potente':{d:'2d12',t:'contato: perda por rodada, 3 rodadas'},
 'Peçonha anciã':{d:'3d12',t:'contato: por rodada, 3 rodadas, ignora imunidade'},
 'Peçonha irritante':{d:'1d6',t:'contato: perda de PV'},
 'Pó de lich':{d:'4d12',t:'ingestão: perda por rodada, 5 rodadas'},
 'Seiva necrótica':{d:'2d6',t:'contato: perda por rodada, 3 rodadas'},
 'Veneno batráquio':{d:'1d12',t:'contato: perda de PV e enjoado 1 rodada'},
 'Bolor hemorrágico':{t:'contato: vítima sangrando (CD para remover +5)'}};
const achar=it=>Object.keys(L).find(n=>norm(n)==norm(it.n||''));
function usar(f,id){
 const it=(f.inv||[]).find(x=>x.id==id),n=it&&achar(it);if(!n)return false;
 const c=L[n],r=c.d?rolar(c.d,1):null;
 if(c.pm)f.pm.t=Math.max(+f.pm.t||0,c.pm);
 if(c.pv)f.pv.t=Math.max(+f.pv.t||0,c.pv);
 const txt=[c.pm&&c.pm+' PM temporários',c.pv&&c.pv+' PV temporários',c.t,c.ef&&'bônus somado na ficha'].filter(Boolean).join(' · ');
 /* o mesmo item não acumula consigo mesmo */
 if(!c.d&&(c.t||c.ef))f.consumo=[...(f.consumo||[]).filter(x=>x!=n),n];
 if(+it.q>1)it.q=+it.q-1;else f.inv=f.inv.filter(x=>x!==it);
 logRoll(n,txt,r?r.det:'',r?r.tot:'usado');return true}
if(typeof efSoma=='function'){const s0=efSoma;efSoma=function(f){const E=s0(f);for(const n of f.consumo||[])for(const [k,v] of Object.entries((L[n]||{}).ef||{}))E[k]=(E[k]||0)+v;return E}}
function html(f){
 const b=(f.inv||[]).filter(achar).map(it=>`<button type="button" class="btn" data-cons="${esc(String(it.id))}">🍽️ ${esc(it.n)} (${+it.q||1})</button>`).join(' ');
 const a=(f.consumo||[]).map(n=>esc(n+(L[n]&&L[n].t?': '+L[n].t:''))).join('<br>');
 return (b?`<p class="dica">${b}</p>`:'')+(a?`<p class="dica"><b>Efeitos do dia</b><br>${a}<br><button type="button" class="btn" data-consdia="1">Novo dia</button></p>`:'')}
if(typeof PEXT=='object'){const h0=PEXT.html;PEXT.html=f=>h0(f)+html(f)}
document.addEventListener('click',e=>{const x=e.target.closest('#v-fichas [data-cons],#v-fichas [data-consdia]'),f=x&&cur();if(!f)return;
 if(x.dataset.consdia)delete f.consumo;else if(!usar(f,x.dataset.cons))return;
 save();renderFichas()});
return {L,usar,html};
})();
