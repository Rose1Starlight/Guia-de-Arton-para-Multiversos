/* Pacotes opcionais nas regras da campanha: Mitos, Mitos Antigo, Prazeres e Prazeres Secretos.
   Ficam em campaigns.regras.on (px_*). Nas fichas de campanha vale o que o mestre marcou;
   fora de campanha vale a aba ⚖️ Regras. Adultos:
   · Prazeres: mestre liga + jogador confirma 18+.
   · Secretos: mestre E jogador precisam ter ativado (cada um no próprio aparelho).
   · Ficha de personagem menor de idade nunca carrega conteúdo adulto. */
(function(){
 const temSX=()=>!!window.__SXPKG&&typeof SXS!='undefined';
 const ficha=()=>view=='fichas'?cur():null;
 function campanha(){
  const vtt=$('vtt'),f=ficha();
  if(f)return rxCampDe(f);
  return (view=='campanhas'||(vtt&&!vtt.hidden))&&typeof NV!='undefined'&&NV.camp?NV.camp.id:''}

 /* o que foi pedido por último ao Mitos (o carregamento dele é assíncrono) */
 let mtPedido=[!!MT.on,!!MT.antigo];
 const _mt=mtLigar;
 mtLigar=function(){mtPedido=[!!MT.on,!!MT.antigo];return _mt()};

 /* carrega ou descarrega sem alterar a escolha pessoal salva */
 function sync(){
  const id=campanha(),on=id?rxCampRegras(id).on:null,f=ficha(),menor=!!f&&pzMenor(f);
  const m=on?[!!on.px_mitos,!!on.px_mitosa]:[!!MT.on,!!MT.antigo];
  if(m[0]!=mtPedido[0]||m[1]!=mtPedido[1]){
   const a=MT.on,b=MT.antigo;MT.on=m[0];MT.antigo=m[1];mtLigar();MT.on=a;MT.antigo=b;mtSave()}
  const pz=!menor&&(on?!!(on.px_prazeres&&PZ.ok18&&PZ.okSenha):!!PZ.on);
  if(pz!=(PZS.estado!='off')){const a=PZ.on;pz?pzLigar():pzDesligar();PZ.on=a;pzSave()}
  if(temSX()){
   const sx=!menor&&!!SX.on&&(!on||!!on.px_secretos);
   if(sx!=(SXS.estado!='off')){const a=SX.on;sx?sxLigar():sxDesligar();SX.on=a;sxSave()}}}

 const LISTA=[
  ['px_mitos','Mitos de Arton','Raças, classes, origens e poderes do suplemento.'],
  ['px_mitosa','Mitos de Arton (Antigo)','Versão anterior, marcada “(Antigo)”.'],
  ['px_prazeres','🔞 Prazeres de Arton','Conteúdo adulto (18+). Cada jogador confirma a idade no próprio aparelho.'],
  ['px_secretos','🔞 Prazeres Secretos','Conteúdo extremo (18+). Só vale para o jogador que também ativar no aparelho dele.']];
 const visivel=x=>x[0]!='px_secretos'||temSX();

 window.rcPacotesN=on=>LISTA.filter(x=>visivel(x)&&on[x[0]]).length;
 window.rcPacotesHTML=function(on,gm){
  if(gm)return `<div class="gh">Pacotes opcionais</div>${LISTA.filter(visivel).map(([id,n,d])=>`<div class="rxi"><label class="rxr"><input type="checkbox" data-rcp="${id}" ${on[id]?'checked':''}> <b>${n}</b></label><p class="dica">${d}</p></div>`).join('')}`;
  const l=LISTA.filter(x=>visivel(x)&&on[x[0]]);
  if(!l.length)return '';
  return `<ul class="ap">${l.map(x=>`<li><b>${x[1]}</b> — ${x[2]}</li>`).join('')}</ul>${on.px_prazeres&&!(PZ.ok18&&PZ.okSenha)?'<button class="mini" data-rcp18>Tenho 18+ e aceito usar Prazeres de Arton</button>':''}${on.px_secretos&&temSX()&&!SX.on?'<p class="dica">Para usar o Prazeres Secretos, ative-o também na aba ⚖️ Regras.</p>':''}`};

 const conf18=()=>(PZ.okSenha||pzSenha())&&(PZ.ok18||confirm('Conteúdo adulto (proibido para menores de 18 anos). Confirma que você tem 18 anos ou mais e que a mesa concorda?')&&(PZ.ok18=true,pzSave(),true));
 document.addEventListener('change',async e=>{const el=e.target,id=el.dataset&&el.dataset.rcp;if(!id)return;
  let liga=el.checked;
  if(liga&&id=='px_prazeres')liga=!!conf18();
  if(liga&&id=='px_secretos'){
   liga=SX.on||await sxPedirConsentimento();
   if(liga){SX.on=true;sxSave()}}
  rcGrava(r=>{if(liga)r.on[id]=true;else delete r.on[id]});nvRender()});
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-rcp18]')&&conf18()){nvRender();sync()}});

 setInterval(()=>{try{sync()}catch(e){console.warn('pacotes da campanha',e)}},600);
})();
