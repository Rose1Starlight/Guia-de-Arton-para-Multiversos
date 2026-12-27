/* 🎯 Pedir teste — o mestre pede uma perícia no chat da mesa e cada jogador rola com um toque.
   Usa a tabela “rolagens” (sem SQL novo). CD oculta NÃO é enviada: fica só no navegador do mestre. */
(()=>{
if(typeof chMsgHTML!='function')return;
const K='arton_pedidos_cd';
const cds=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')}catch(e){return {}}};
const guarda=(id,cd)=>{try{const o=cds();o[id]=cd;localStorage.setItem(K,JSON.stringify(Object.fromEntries(Object.entries(o).slice(-50))))}catch(e){}};
const souGm=()=>!!(CH.cid&&NV.user&&chGmId(CH.cid)==NV.user.id);
const per=k=>PER.find(p=>p[0]==k);
const doMestre=m=>!!(m.user_id&&CH.cid&&chGmId(CH.cid)==m.user_id);
const pedidoDe=m=>{const p=m.partes&&m.partes[0]&&m.partes[0].pedido;return p&&per(p.k)&&doMestre(m)?p:null};
const respDe=m=>m.partes&&m.partes[0]&&m.partes[0].resp;
const respostas=id=>CH.msgs.filter(m=>respDe(m)&&respDe(m).id==id);
const minhas=()=>FX.fichas.filter(f=>ehNuvem(f)&&NVMETA[f.id].camp==CH.cid&&NVMETA[f.id].edit);
const cdDe=p=>p.cd!=null?Number(p.cd):souGm()?cds()[p.id]:null;
const marca=(tot,cd)=>cd==null?'':tot>=cd?' ✅':' ❌';

const base=chMsgHTML;
chMsgHTML=function(m){
 const p=pedidoDe(m);
 if(p){let x='';
  if(souGm()){const r=respostas(p.id);x=r.length?r.map(y=>{const v=respDe(y);return `<div>${esc(y.personagem||y.autor||'?')}: <b>${Number(v.tot)}</b>${marca(v.tot,cdDe(p))}</div>`}).join(''):'<small>Aguardando os jogadores…</small>'}
  else{const l=minhas(),ja=new Set(respostas(p.id).map(y=>respDe(y).f));
   x=l.length?l.map(f=>`<button type="button" class="mini" data-pt="${esc(p.id)}" data-ptf="${esc(f.id)}"${ja.has(f.id)?' disabled':''}>${ja.has(f.id)?'✓ Rolado':'🎲 Rolar'} · ${esc(f.nome||'?')}</button>`).join(' '):'<small>Abra sua ficha desta campanha para rolar.</small>'}
  const cd=cdDe(p);
  return `<div class="cm"><div class="chm"><b>${esc(m.autor||'Mestre')}</b> 👑</div><div class="ctx">🎯 Teste de <b>${esc(per(p.k)[1])}</b>${cd!=null?` · CD ${cd}${p.cd==null?' (oculta)':''}`:''}</div><div class="cpt">${x}</div></div>`}
 const v=respDe(m);
 if(v){const ped=CH.msgs.map(pedidoDe).find(q=>q&&q.id==v.id),cd=ped?cdDe(ped):null;
  if(cd!=null)return base({...m,partes:[{...m.partes[0],total:m.partes[0].total+marca(v.tot,cd)}]})}
 return base(m)};

function rolaPedido(p,f){
 const d=derive(f),s=d.sk[p.k];if(!s)return toast('Essa perícia não está na ficha.');
 let mod=s.tot;const notas=[];
 try{const t=typeof VT!='undefined'&&VT.open&&vtToks().find(t=>t.char==f.id);
  if(t&&window.VX)[VX.condMod&&VX.condMod(t,'per',p.k,d),VX.efxMod&&VX.efxMod(t,f,'per',p.k,d)].forEach(r=>{if(r){mod+=r.v;notas.push(...r.n)}})}catch(e){}
 const nat=1+Math.floor(Math.random()*20),tot=nat+mod;
 chEnvia('roll',[{titulo:per(p.k)[1],formula:`1d20${mod<0?'':'+'}${mod}`,detalhe:`d20: ${nat}${notas.length?' · '+notas.join(', '):''}`,total:String(tot),cls:nat==20?'crit':nat==1?'fail':'',resp:{id:p.id,f:f.id,tot}}],'',CH.vis!='todos',f.nome||'')}

document.addEventListener('click',e=>{const b=e.target.closest('[data-pt]');if(!b||b.disabled)return;
 const p=CH.msgs.map(pedidoDe).find(q=>q&&q.id==b.dataset.pt),f=minhas().find(x=>String(x.id)==b.dataset.ptf);
 if(p&&f){b.disabled=true;rolaPedido(p,f)}});

/* barra do mestre, acima do campo do chat */
function barra(){
 const form=$('chform');if(!form)return;let el=$('chpede');
 if(!el){el=document.createElement('div');el.id='chpede';el.style.cssText='display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:4px 8px';
  el.innerHTML=`<select id="ptk" aria-label="Perícia" style="flex:1;min-width:110px">${PER.map(p=>`<option value="${p[0]}"${p[1]=='Percepção'?' selected':''}>${esc(p[1])}</option>`).join('')}</select><input id="ptcd" type="number" placeholder="CD" aria-label="CD" style="width:64px"><label><input type="checkbox" id="pto"> CD oculta</label><button type="button" class="mini" id="ptb">🎯 Pedir teste</button>`;
  form.before(el);
  $('ptb').onclick=()=>{if(!souGm())return;const v=$('ptcd').value,cd=v===''?null:Number(v),oc=$('pto').checked,id='p'+Date.now().toString(36),k=$('ptk').value;
   if(cd!=null&&oc)guarda(id,cd);
   chEnvia('roll',[{titulo:'Pedido de teste',formula:'',detalhe:'',total:per(k)[1],pedido:{id,k,cd:oc?null:cd}}],'',false,'')};}
 el.style.display=souGm()?'flex':'none'}
const cab=chCab;chCab=function(){cab.apply(this,arguments);barra()};
/* pedido novo abre o chat do jogador */
const add=chAdd;chAdd=function(m){const r=add.apply(this,arguments);try{if(pedidoDe(m)&&!souGm()&&!CH.open)chAbrir(true)}catch(e){}return r};
/* o mestre pode estar em “só eu”: o pedido precisa sair mesmo assim */
const env=chEnvia;chEnvia=async function(kind,partes){const v=CH.vis;if(partes&&partes[0]&&partes[0].pedido&&v=='eu')CH.vis='todos';const r=env.apply(this,arguments);CH.vis=v;return r};
barra();
})();
