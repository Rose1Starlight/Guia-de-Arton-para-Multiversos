import{a as m,c as _,d as $,e as g,f as y,i as l}from"./chunk-NXG3B123.js";import{ba as f}from"./chunk-7IIBLKSJ.js";var n=s=>_(`SCRIPTORIUM.Share.${s}`),v=[{mode:"none",icon:"fa-ban",key:"ModeNone"},{mode:"read",icon:"fa-book-open",key:"ModeRead"},{mode:"edit",icon:"fa-feather-pointed",key:"ModeEdit"}];async function L(s){let h=l.get(s);if(!h)return;let r=l.players();if(!r.length){g(n("NoPlayers"));return}let k=r.map(e=>{let a=l.accessOf(s,e),t=v.map(o=>`
      <label class="hl-share__seg hl-share__seg--${o.mode}" data-tooltip="${n(o.key)}">
        <input type="radio" name="mode-${e.id}" value="${o.mode}" ${a===o.mode?"checked":""}>
        <i class="fa-solid ${o.icon}"></i>
      </label>`).join("");return`
    <div class="hl-share__user">
      <span class="hl-share__dot" style="--c:${e.color}"></span>
      <span class="hl-share__name">${f(e.name)}</span>
      <span class="hl-share__segs">${t}</span>
    </div>`}).join(""),b=v.map(e=>`
    <button type="button" class="hl-share__all" data-all="${e.mode}">
      <i class="fa-solid ${e.icon}"></i> ${n(`All${e.mode[0].toUpperCase()}${e.mode.slice(1)}`)}
    </button>`).join(""),w=`
    <div class="hl-share">
      <p class="hl-share__lead">${n("Lead")} <strong>${f(h.book.name)}</strong></p>
      <div class="hl-share__users">${k}</div>
      <div class="hl-share__quick">${b}</div>
      <label class="hl-check">
        <input type="checkbox" name="openNow">
        <span>${n("OpenNow")}</span>
      </label>
    </div>`,i=await y.prompt({window:{title:n("Title"),icon:"fa-solid fa-hand-holding"},content:w,render:(e,a)=>{let t=a instanceof HTMLElement?a:a.element;t.querySelectorAll("[data-all]").forEach(o=>{o.addEventListener("click",()=>{let p=o.dataset.all;t.querySelectorAll(`.hl-share__seg input[value="${p}"]`).forEach(d=>{d.checked=!0})})})},ok:{label:n("Confirm"),icon:"fa-solid fa-hand-holding",callback:(e,a)=>{let t=a.form,o={};for(let d of r)o[d.id]=t.querySelector(`[name="mode-${d.id}"]:checked`)?.value??"none";let p=t.querySelector('[name="openNow"]')?.checked??!1;return{levels:o,openNow:p}}}}).catch(()=>null);if(!i)return;let E=Object.fromEntries(r.map(e=>[e.id,l.accessOf(s,e)]));await l.setAccess(s,i.levels);let c=Object.entries(i.levels).filter(([,e])=>e!=="none").map(([e])=>e),u=c.filter(e=>E[e]==="none");u.length&&m.h.give?.(s,h.book.name,u),i.openNow&&c.length&&m.h.open?.(s,c),$(c.length?`${n("Done")} ${c.length}`:n("DoneNone"))}export{L as shareDialog};
