/* =====================================================================
   🍺 HOMEBREW — seção minimizável da aba ⚖️ Regras
   Junta Mitos de Arton, Prazeres de Arton, Prazeres Secretos e O Segredo de Ranthur.
   · Prazeres de Arton: o próprio interruptor pede a senha (js/prazeres.js).
   · Prazeres Secretos: enquanto o cofre está fechado aparece só o interruptor, que pede a senha (js/cofre.js).
   · O Segredo de Ranthur: liga/desliga o botão 🔮 SdR do VTT e as ameaças da aventura (vale neste aparelho).
   ===================================================================== */
const HBK='arton_homebrew_v1',SDR_LV='Jornada Heroica: O Segredo de Ranthur';
const HB=(()=>{try{return Object.assign({aberto:true,sdr:true},JSON.parse(localStorage.getItem(HBK)||'null')||{})}catch(e){return {aberto:true,sdr:true}}})();
const hbSave=()=>{try{localStorage.setItem(HBK,JSON.stringify(HB))}catch(e){}};
const sdrOn=()=>HB.sdr!==false;
const amOculta=a=>!sdrOn()&&a.lv===SDR_LV;

function sdrCardHTML(){
 const on=sdrOn();
 return `<div class="card mtc"><h2>🔮 O Segredo de Ranthur <span class="badge${on?' on':''}">${on?'ligado':'desligado'}</span></h2>
 <p class="dica">Jornada Heroica de Carlos Barbosa: o botão 🔮 SdR do VTT (só o mestre) e as fichas da aventura em 🐉 Ameaças.</p>
 <label class="rxr"><input type="checkbox" data-hb="sdr" ${on?'checked':''}> <b>Usar O Segredo de Ranthur</b></label></div>`}
/* cofre ainda fechado: o cartão completo do Prazeres Secretos só existe depois da senha */
function sxFechadoHTML(){
 return `<div class="card mtc pzc"><h2>🔞 Prazeres Secretos <span class="badge">desligado</span></h2>
 <p class="dica"><b>Conteúdo adulto extremo (18+).</b> Pede senha para ativar.</p>
 <label class="rxr"><input type="checkbox" data-hb="sx"> <b>Usar Prazeres Secretos</b></label></div>`}
function hbHTML(){
 return `<details class="card hbg"${HB.aberto?' open':''}><summary><h2>🍺 Homebrew</h2></summary>
 ${typeof mtCardHTML=='function'?mtCardHTML():''}${typeof pzCardHTML=='function'?pzCardHTML():''}${typeof sxCardHTML=='function'?sxCardHTML():sxFechadoHTML()}${sdrCardHTML()}</details>`}

document.addEventListener('toggle',e=>{const d=e.target;if(d.classList&&d.classList.contains('hbg')){HB.aberto=d.open;hbSave()}},true);
document.addEventListener('change',e=>{const el=e.target,k=el.dataset&&el.dataset.hb;if(!k)return;
 if(k=='sdr'){HB.sdr=el.checked;hbSave();document.dispatchEvent(new Event('sdr-mudou'));rxRenderG()}
 if(k=='sx'){el.checked=false;
  if(window.__cofrePedir)window.__cofrePedir(async()=>{
   if(typeof sxPedirConsentimento!='function'||SX.on)return;
   if(await sxPedirConsentimento())sxLigar();else sxRefresh()})}});
