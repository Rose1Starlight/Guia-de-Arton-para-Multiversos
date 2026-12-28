/* 🧭 Painel de jogador e mestre: favoritos, subir de nível, histórico, grupo, XP/tesouro, resumo. */
(function(){
 'use strict';
 const h=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
 const ficha=()=>{try{return cur()}catch(e){return null}};
 const HK='arton_hist_',ler=id=>{try{return JSON.parse(localStorage.getItem(HK+id))||[]}catch(e){return []}};
 /* histórico: até 5 versões por ficha, sem imagens, só neste navegador */
 function guarda(f){
  if(!f)return;const s=JSON.stringify(f,(k,v)=>typeof v==='string'&&v.startsWith('data:')?undefined:v),L=ler(f.id);
  if(L[0]&&L[0].s===s)return;
  L.unshift({t:Date.now(),s});try{localStorage.setItem(HK+f.id,JSON.stringify(L.slice(0,5)))}catch(e){}
 }
 function restaura(f,i){
  const v=ler(f.id)[i];if(!v)return false;guarda(f);
  const d=JSON.parse(v.s);for(const k in d)if(k!=='id')f[k]=d[k];save();renderFichas();return true;
 }
 function sobe(f,i){
  const c=f.classes[i],nv=f.classes.reduce((a,x)=>a+(+x.niv||0),0);if(!c||nv>=20)return 'Nível máximo.';
  guarda(f);const a=derive(f),antes=new Set(f.pod.map(p=>p.n));
  c.niv=(+c.niv||0)+1;save();renderFichas();const b=derive(f),novos=f.pod.filter(p=>!antes.has(p.n)).map(p=>p.n);
  return `${c.n} ${c.niv}: PV +${b.pvMax-a.pvMax}, PM +${b.pmMax-a.pmMax}. Recebeu: ${novos.join(', ')||'nada automático'}. Confira em ✨ Escolher o que falta (poder, magia).`;
 }
 /* divide XP e T$ entre as fichas marcadas */
 function divide(L,xp,ts){
  const n=L.length;if(!n)return 'Marque alguém.';
  const x=Math.floor(xp/n),d=Math.floor(ts*10/n);
  L.forEach(f=>{guarda(f);f.xp=(+f.xp||0)+x;if(d)f.din=addC(f.din,d)});save();renderFichas();
  return `Cada um: ${x} XP e T$ ${d/10}.`;
 }
 function resumo(){
  const L=(typeof CH!=='undefined'?CH.msgs:[]).map(m=>{const p=m.dados||m.p||m;return [m.nome||p.nome,p.titulo||p.texto||m.texto].filter(Boolean).join(': ')}).filter(Boolean);
  return L.length?L.join('\n'):'Sem mensagens no chat.';
 }
 function abre(){
  const f=ficha(),todas=(typeof FX!=='undefined'&&FX.fichas)||[];if(f)guarda(f);
  const d=document.createElement('dialog');d.className='apgrupo';
  d.style.cssText='width:min(480px,92vw);max-height:85vh;overflow:auto;border-radius:12px;padding:16px;background:#1c1232;color:#eee;border:1px solid #f5d';
  const sec=(t,c)=>`<details style="margin:8px 0"><summary><b>${t}</b></summary>${c}</details>`;
  const itens=f?[...(f.pod||[]),...(f.mag||[])]:[];f&&(f.favp=f.favp||[]);
  d.innerHTML=(f?`<b>${h(f.nome||'Ficha')}</b>`+
   sec('⭐ Favoritos',`<div name="favs"></div><select name="novo" style="max-width:70%">${itens.map(o=>`<option>${h(o.n)}</option>`).join('')}</select> <button data-a="fav">Favoritar</button>`)+
   sec('⬆️ Subir de nível',`<select name="cls">${(f.classes||[]).map((c,i)=>`<option value="${i}">${h(c.n)} ${h(c.niv)}</option>`).join('')}</select> <button data-a="sobe">+1 nível</button>`)+
   sec('🕘 Histórico',ler(f.id).map((v,i)=>`<div>${new Date(v.t).toLocaleString('pt-BR')} <button data-r="${i}">Restaurar</button></div>`).join('')):'<p>Abra uma ficha.</p>')+
   sec('👥 Painel do grupo',todas.map(x=>{let D={};try{D=derive(x)}catch(e){}const t=((typeof VT!=='undefined'&&VT.tokens)||[]).find(t=>t.char===x.id);return `<label style="display:block"><input type="checkbox" value="${h(x.id)}"> ${h(x.nome||'Sem nome')} · PV ${h(x.pv&&x.pv.v)}/${h(D.pvMax)} · PM ${h(x.pm&&x.pm.v)}/${h(D.pmMax)} ${h(((t&&t.cond)||[]).map(c=>c.id).join(', '))}</label>`}).join('')+
    'XP <input name="xp" type="number" style="width:80px"> T$ <input name="ts" type="number" style="width:80px"> <button data-a="div">Dividir entre marcados</button>')+
   sec('📜 Resumo da sessão (chat)',`<textarea readonly rows="8" style="width:100%">${h(resumo())}</textarea>`)+
   '<p name="msg"></p><button data-a="x">Fechar</button>';
  const q=n=>d.querySelector(`[name="${n}"]`),msg=t=>{q('msg').textContent=t};
  const favs=()=>{if(!f)return;q('favs').innerHTML=f.favp.map((n,i)=>{const o=itens.find(o=>o.n===n);return o?`<details><summary>${h(n)}</summary><small>${h(o.d)}</small></details><button data-u="${i}">Usar</button> <button data-d="${i}">✕</button>`:''}).join('')};
  d.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
   if(a==='x')return d.close();
   if(a==='fav'){const n=q('novo').value;if(n&&!f.favp.includes(n)){f.favp.push(n);save();favs()}}
   else if(b.dataset.d!==undefined){f.favp.splice(+b.dataset.d,1);save();favs()}
   else if(b.dataset.u!==undefined){const o=itens.find(o=>o.n===f.favp[+b.dataset.u]),r=o&&gastarRec(f,o);if(r){recAtualiza(f);msg(o.n+': '+r)}}
   else if(a==='sobe')msg(sobe(f,+q('cls').value));
   else if(b.dataset.r!==undefined){if(confirm('Restaurar esta versão?')&&restaura(f,+b.dataset.r)){d.close();toast('Versão restaurada.')}}
   else if(a==='div')msg(divide(todas.filter(x=>[...d.querySelectorAll('input[type=checkbox]:checked')].some(c=>c.value===x.id)),+q('xp').value||0,+q('ts').value||0));
  };
  d.onclose=()=>d.remove();document.body.appendChild(d);favs();d.showModal();
 }
 window.apGrupo={abre,guarda,restaura,sobe,divide,ler};
 setInterval(()=>guarda(ficha()),300000);
 const b=document.createElement('button');b.type='button';b.id='apgbtn';b.textContent='🧭';b.title='Favoritos, nível, histórico e grupo';b.setAttribute('aria-label',b.title);
 b.style.cssText='position:fixed;left:64px;bottom:12px;z-index:50;width:44px;height:44px;border-radius:50%;background:#1c1232;border:1px solid #f5d;cursor:pointer';
 b.onclick=abre;document.body.appendChild(b);
})();
