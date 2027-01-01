/* =====================================================================
   MOTOR DE DADOS DO CHAT — sintaxe parecida com Rollem (bot do Discord) e Dice Maiden.
   Sem dependência de tela: recebe texto, devolve rolagens. Usado por js/chat.js.

   Dados ........ 2d6+3 · d20 · d% · dF (fudge) · 4d6k3 (mantém os 3 maiores) · 4d6kl1 (menor)
                  4d6d1 / 4d6dl1 (descarta o menor) · 4d6dh1 (descarta o maior)
                  “Melhor de vários”: 3d20kh1 (3 d20, fica o maior) · 2d20kl1 (fica o menor) · 4d6kh3 — vale também nas macros
                  3d6! (explode no máximo) · 3d6!5 ou 3d6e5 (explode em 5+) · 4d6r1 (rerrola 1s, uma vez)
                  10d10>=8 ou 10d10t8 (conta sucessos) · 10d10<=2 / f1 (falhas descontam)
   Contas ....... + − * / ( ) floor() ceil() round() min() max() abs()
   Várias ....... separe por ; ou por linha. "Ataque: 1d20+5 ; Dano: 1d8+3" (ou "1d20+5 ; Ataque")
   Comentário ... # texto  (ou  ! texto, com espaço antes)
   Repetir ...... 3x 1d20+5
   d20 .......... vant / adv (2d20, fica o maior) · desv / dis (fica o menor)
   Crítico ...... ca19 (margem de ameaça) · x3 ou cm3 (multiplicador). O d20 natural ≥ margem
                  destaca CRÍTICO e as rolagens seguintes de dano (sem d20, rótulo vazio ou com "dano")
                  multiplicam a QUANTIDADE de dados. Natural 1 = falha.
   Crítico por rolagem: "3d6 x3" (xN no fim de rolagem SEM d20) multiplica só ela; ex.: d20+11 ; 3d6 x3 ; 1d6
   Variáveis .... @for @luta @nivel… (do 🧙 personagem escolhido no chat; por padrão, a ficha aberta)
   ===================================================================== */
const DXN=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const dxRand=n=>dR(n);

function dxDados(n,lados,m,ctx){
 const fudge=lados=='f',L=fudge?3:lados==='%'?100:+lados;
 if(!fudge&&(L<1||L>1000))throw new Error('Dado inválido: d'+lados);
 n=Math.max(1,Math.min(Math.round(n*(ctx.mult||1)),200));
 const g=()=>fudge?dxRand(3)-2:dxRand(L);
 /* vantagem/desvantagem automática no primeiro "1d20" sem modificadores */
 if(L==20&&!fudge&&n==1&&!m.mod&&ctx.modo&&ctx.modo!='n'&&!ctx.vd){ctx.vd=true;n=2;m={...m,[ctx.modo=='v'?'kh':'kl']:1}}
 const ds=[];let extra=0;
 for(let i=0;i<n;i++){let v=g(),o={v};
  if(m.rr!=null&&v<=m.rr){const nv=g();o.rr=v;v=nv;o.v=v}
  ds.push(o);
  if(m.af&&o.v>=L-1){ds.push({v:g(),ex:true});extra++}
  if(m.ex!=null&&!fudge&&L>1){const th=m.ex||L;let u=v,k=0;while(u>=th&&k<50&&extra<100){u=g();extra++;k++;ds.push({v:u,ex:true})}}}
 const idx=ds.map((_,i)=>i).sort((a,b)=>ds[a].v-ds[b].v||a-b);
 const drop=new Set(),dropN=(arr,c)=>arr.slice(0,Math.max(0,c)).forEach(i=>drop.add(i));
 if(m.kh!=null)dropN(idx,ds.length-m.kh);
 if(m.kl!=null)dropN([...idx].reverse(),ds.length-m.kl);
 if(m.dl!=null)dropN(idx,m.dl);
 if(m.dh!=null)dropN([...idx].reverse(),m.dh);
 const kept=ds.filter((_,i)=>!drop.has(i));
 let tot,suc=null;
 if(m.suc||m.fal){let s=0;kept.forEach(d=>{if(m.suc&&dxCmp(d.v,m.suc))s++;if(m.fal&&d.v<=m.fal)s--});tot=s;suc=true}
 else tot=kept.reduce((a,d)=>a+d.v,0);
 const txt=(n+(extra?'+'+extra:''))+'d'+(fudge?'F':lados==='%'?'%':lados)+'['+ds.map((d,i)=>(drop.has(i)?'~':'')+(d.rr!=null?d.rr+'→':'')+d.v+(d.ex?'!':'')).join(',')+']'+(suc?' sucessos':'');
 if(L==20&&!fudge&&ctx.nat==null){ctx.nat=kept.length?(m.kl!=null?Math.min(...kept.map(d=>d.v)):Math.max(...kept.map(d=>d.v))):null;if(n==1||ctx.vd)ctx.nat=kept[0]?kept[0].v:null}
 return {v:tot,s:txt}}
const dxCmp=(v,s)=>s.op=='>='?v>=s.n:s.op=='>'?v>s.n:s.op=='<='?v<=s.n:s.op=='<'?v<s.n:v==s.n;

/* avalia uma expressão sem @variáveis; ctx={mult,modo,nat,vd} */
function dxAval(src,ctx){
 const t=String(src).toLowerCase().replace(/[−–—]/g,'-').replace(/×/g,'*').replace(/÷/g,'/').replace(/\s+/g,'');
 let i=0;const err=()=>{throw new Error('Não entendi "'+t.slice(i,i+14)+'" na expressão')};
 const peek=()=>t[i];
 function expr(){let a=term();while(peek()=='+'||peek()=='-'){const o=t[i++],b=term();a={v:o=='+'?a.v+b.v:a.v-b.v,s:a.s+o+b.s}}return a}
 function term(){let a=un();while(peek()=='*'||peek()=='/'){const o=t[i++],b=un();if(o=='/'&&b.v==0)throw new Error('Divisão por zero');a={v:o=='*'?a.v*b.v:a.v/b.v,s:a.s+o+b.s}}return a}
 function un(){if(peek()=='-'){i++;const a=un();return {v:-a.v,s:'-'+a.s}}if(peek()=='+'){i++;return un()}return pri()}
 function pri(){const r=t.slice(i);let m;
  if(r[0]=='('){i++;const a=expr();if(peek()!=')')err();i++;return {v:a.v,s:'('+a.s+')'}}
  if((m=r.match(/^(floor|ceil|round|min|max|abs)\(/))){i+=m[0].length;const args=[];const ss=[];
   do{const a=expr();args.push(a.v);ss.push(a.s);if(peek()==','){i++;continue}break}while(true);
   if(peek()!=')')err();i++;const F={floor:Math.floor,ceil:Math.ceil,round:Math.round,abs:Math.abs,min:Math.min,max:Math.max}[m[1]];
   return {v:F(...args),s:m[1]+'('+ss.join(',')+')'}}
  if((m=r.match(/^(\d*)d(%|f|\d+)/))){i+=m[0].length;
   const mod={};let ok=true;
   while(ok){const q=t.slice(i);let k;ok=false;
    if((k=q.match(/^(kh|kl|k)(\d+)/))){mod[k[1]=='kl'?'kl':'kh']=+k[2];mod.mod=1;i+=k[0].length;ok=true}
    else if(q.startsWith('af')){mod.af=1;mod.mod=1;i+=2;ok=true}
    else if((k=q.match(/^(dh|dl|d)(\d+)/))){mod[k[1]=='dh'?'dh':'dl']=+k[2];mod.mod=1;i+=k[0].length;ok=true}
    else if((k=q.match(/^(?:!|e)(\d*)/))&&!/^e(?![\d]|$|[+\-*\/)])/.test(q)){mod.ex=k[1]?+k[1]:0;mod.mod=1;i+=k[0].length;ok=true}
    else if((k=q.match(/^ro?(\d+)/))){mod.rr=+k[1];mod.mod=1;i+=k[0].length;ok=true}
    else if((k=q.match(/^(>=|<=|>|<|t)(\d+)/))){mod.suc={op:k[1]=='t'?'>=':k[1],n:+k[2]};mod.mod=1;i+=k[0].length;ok=true}
    else if((k=q.match(/^f(\d+)/))){mod.fal=+k[1];mod.mod=1;i+=k[0].length;ok=true}}
   return dxDados(m[1]===''?1:+m[1],m[2],mod,ctx)}
  if((m=r.match(/^\d+(?:\.\d+)?/))){i+=m[0].length;return {v:parseFloat(m[0]),s:m[0]}}
  err()}
 const x=expr();if(i<t.length)err();
 return {v:Math.floor(x.v+1e-9),s:x.s}}

/* ---- linha completa: várias rolagens, rótulos, crítico automático ---- */
const DX_LABEL=/^([^:\d@+\-(][^:]{0,40}?)\s*:\s*(.+)$/;
/* “é um d20 de teste”: 1d20, d20 ou um grupo com manter/descartar (2d20kh1, 3d20k1…) */
const DX_D20=/(?:^|[^0-9a-z])(?:1?d20(?!\d)|\d*d20(?:k[hl]?|d[hl]?)\d)/i;
const DX_TEM_DADO=/\d*d(?:%|f|\d+)|@/i;
function dxLinha(texto,o){o=o||{};
 let txt=String(texto||'').replace(/^\s*(?:[\/!]\s*)?(?:rolar|roll|r)(?=\s)\s*/i,'');
 let modo=o.modo||'n',ca=o.ca||20,cm=o.cm||2,rep=1,m;
 if((m=txt.match(/^\s*(\d{1,2})\s*x\s+/i))){rep=Math.min(+m[1],20);txt=txt.slice(m[0].length)}
 /* "3d6 x3" numa rolagem SEM d20: multiplicador de crítico só dela (vira o marcador {xN}); no ataque, xN continua sendo o padrão da linha */
 txt=txt.split(/(;|\n)/).map(q=>(q==';'||q=='\n'||DX_D20.test(q))?q:q.replace(/(\S)\s*[x×]\s*(\d)\b(?!\s*d)/i,(a,b,c)=>b+' {x'+c+'}')).join('');
 txt=txt.replace(/(^|\s)ca\s*(\d{1,2})\b/gi,(a,b,c)=>{ca=Math.max(2,Math.min(20,+c));return b})
        .replace(/(^|\s)(?:cm|x)\s*(\d)\b/gi,(a,b,c)=>{cm=Math.max(2,+c);return b})
        .replace(/(^|\s)(?:vant(?:agem)?|adv(?:antage)?)\b/gi,(a,b)=>{modo='v';return b})
        .replace(/(^|\s)(?:desv(?:antagem)?|dis(?:advantage)?)\b/gi,(a,b)=>{modo='d';return b});
 const brutas=txt.split(/;|\n/).map(s=>s.trim()).filter(Boolean),ps=[];let pend='';
 brutas.forEach(b=>{let com='';
  b=b.replace(/(?:^|\s)#\s*(.*)$/,(a,c)=>{com=c.trim();return ''}).replace(/(?:^|\s)!\s+(.*)$/,(a,c)=>{com=c.trim();return ''}).trim();
  if(!b&&com){if(ps.length)ps[ps.length-1].com=ps[ps.length-1].com||com;else pend=com;return}
  if(!b)return;
  if(!DX_TEM_DADO.test(b)&&!/\d/.test(b)){if(ps.length)ps[ps.length-1].lab=ps[ps.length-1].lab||b;else pend=b;return}
  let lab='';const l=b.match(DX_LABEL);if(l){lab=l[1].trim();b=l[2].trim()}
  let mx=0;b=b.replace(/\s*\{x(\d)\}/i,(a,c)=>{mx=Math.max(2,+c);return ''}).trim();
  ps.push({e:b,lab:lab||pend,com,mx});pend=''});
 if(!ps.length)throw new Error('Nada para rolar. Exemplo: 2d6+3');
 const out=[],temX=ps.some(p=>p.mx);
 for(let r=0;r<rep;r++){let crit=false;
  ps.forEach(p=>{
   let e=p.e;
   if(/@/.test(e)){if(!o.subst)throw new Error('Escolha um personagem no chat (🧙) ou abra uma ficha para usar @variáveis (ex.: @luta).');const s=o.subst(e);if(s.bad&&s.bad.length)throw new Error('Variável desconhecida: @'+s.bad.join(', @'));e=s.txt}
   const atq=DX_D20.test(e);
   const dano=!atq&&(!p.lab||/dan|dmg|crit/i.test(DXN(p.lab)));
   const mx=p.mx||cm,ctx={mult:crit&&!atq?(p.mx?p.mx:dano&&!temX?cm:1):1,modo};
   const v=dxAval(e,ctx);
   let cls='',nota='';
   if(atq&&ctx.nat!=null){if(ctx.nat>=ca){crit=true;cls='crit';nota=` · ${ctx.nat==20?'20 natural':'ameaça '+ca+'+'} → CRÍTICO${temX?'':` (dano ×${cm})`}`}else if(ctx.nat==1){cls='fail';nota=' · falha crítica (1 natural)'}}
   if(crit&&ctx.mult>1){cls='crit';nota=` · crítico: dados ×${ctx.mult}`}
   const tit=[p.lab,p.com].filter(Boolean).join(' — ')||'Rolagem'+(rep>1?'':'');
   out.push({titulo:(rep>1?`#${r+1} `:'')+tit+(crit&&ctx.mult>1?' (crítico)':''),formula:e.replace(/\s+/g,'').replace(/-/g,'−'),detalhe:v.s.replace(/-/g,'−')+nota,total:String(v.v),cls})})}
 return out}
