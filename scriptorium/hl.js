import{a as M,b as E}from"./chunks/chunk-KUGU2REW.js";import{a as C}from"./chunks/chunk-2Q3INLWB.js";import"./chunks/chunk-BZYYMRQ7.js";import{a as q}from"./chunks/chunk-RH7CSL46.js";import"./chunks/chunk-OCRWEUUT.js";import{f as S,g as W}from"./chunks/chunk-6FZKERBX.js";import{a as V,b as v}from"./chunks/chunk-64O3I123.js";import{a as B}from"./chunks/chunk-DGVV6YVC.js";import"./chunks/chunk-72HQM7RM.js";import{a as _,c as b,f as N,h as D,i as a}from"./chunks/chunk-NXG3B123.js";import{a as y,b as R,ba as p,c as x}from"./chunks/chunk-7IIBLKSJ.js";var s=o=>b(`SCRIPTORIUM.Library.${o}`),A,Y,d=class d extends v{constructor(){super(...arguments);R(this,A)}static async reload(){await a.refresh(),d.instance?.rendered&&await d.instance.render()}static async show(){return await a.refresh(),(!d.instance||!d.instance.rendered)&&(d.instance=new d),await d.instance.render(!0),d.instance}_html(){let e=a.all(),i=[],t=9;for(let c=0;c<Math.max(1,Math.ceil((e.length+1)/t));c++){let $=e.slice(c*t,(c+1)*t).map(m=>{let H=a.get(m.id)?.book,r=a.sharedWith(m.id),l=r.length,F=l?`${s("SharedWith")} ${r.map(U=>p(U.name)).join(", ")}`:"",K={notebook:{cls:"hl-shelf__book--notebook",w:18,h:146},scroll:{cls:"hl-shelf__book--scroll",w:30,h:168}}[H?.kind]||{cls:"",w:26,h:190};return`
        <div class="hl-shelf__book ${K.cls}" data-book="${m.id}" data-tooltip="${p(H?.name||m.name)}">
          <canvas class="hl-shelf__spine" width="${K.w}" height="${K.h}" data-spine="${m.id}"></canvas>
          ${l?`<span class="hl-shelf__shared" data-tooltip="${F}"><i class="fa-solid fa-users"></i></span>`:""}
        </div>`}).join(""),g=c===Math.max(0,Math.ceil((e.length+1)/t)-1);i.push(`
        <div class="hl-shelf">
          <div class="hl-shelf__row">
            ${$}
            ${g?`
            <button type="button" class="hl-shelf__new" data-action="newBook" data-tooltip="${s("NewBook")}">
              <i class="fa-solid fa-plus"></i>
            </button>`:""}
          </div>
          <div class="hl-shelf__plank"></div>
        </div>`)}let n=e.length?"":`
      <div class="hl-library__welcome">
        <i class="fa-solid fa-feather-pointed"></i>
        <p>${s("EmptyWelcome")}</p>
        <p class="hl-library__welcome-hint">${s("EmptyHint")}</p>
      </div>`;return`
    <div class="hl-library__inner">
      <div class="hl-library__brand">
        <span class="hl-library__wordmark">SCRIPTORIUM</span>
        <span class="hl-library__tagline">${s("Tagline")}</span>
        <span class="hl-mesa">${_.h.mesaHTML?.()||""}</span>
        <span class="hl-library__io">
          <button type="button" class="hl-btn hl-btn--small" data-action="importBooks" title="${s("ImportHint")}"><i class="fa-solid fa-upload"></i> ${s("Import")}</button>
          ${e.length?`<button type="button" class="hl-btn hl-btn--small" data-action="exportAll" title="${s("ExportAllHint")}"><i class="fa-solid fa-download"></i> ${s("ExportAll")}</button>`:""}
        </span>
      </div>
      ${n}
      ${i.join("")}
      <div class="hl-library__detail hidden"></div>
    </div>`}_wire(e){this.root=e,_.h.mesaWire?.(e,()=>d.reload()),this._detailKeyHandler&&(window.removeEventListener("keydown",this._detailKeyHandler,!0),this._detailKeyHandler=null),e.querySelectorAll("canvas[data-spine]").forEach(i=>{let t=i.dataset.spine,n=a.get(t);if(!n)return;let c=W({cover:n.book.cover,w:96,h:760,seed:n.book.paper?.seed??1,kind:n.book.kind,paper:n.book.paper});i.getContext("2d").drawImage(c,0,0,i.width,i.height)}),e.querySelectorAll("[data-book]").forEach(i=>{i.addEventListener("click",()=>x(this,A,Y).call(this,i.dataset.book))}),e.querySelector('[data-action="importBooks"]')?.addEventListener("click",async()=>{let{escolherEImportar:z}=await import("./chunks/io-SCRPT123.js"),r=await z();r&&r.ok&&(await a.refresh(),this.render())}),e.querySelector('[data-action="exportAll"]')?.addEventListener("click",async()=>{let{exportar:z}=await import("./chunks/io-SCRPT123.js");await z(a.all().map(r=>r.id))}),e.querySelector('[data-action="newBook"]')?.addEventListener("click",async()=>{let i=await N.wait({window:{title:s("NewBook"),icon:"fa-solid fa-plus"},content:`<p class="hl-newkind__ask">${s("NewKindAsk")}</p>`,buttons:[{action:"book",label:s("NewKindBook"),icon:"fa-solid fa-book",default:!0},{action:"notebook",label:s("NewKindNotebook"),icon:"fa-solid fa-book-bookmark"},{action:"scroll",label:s("NewKindScroll"),icon:"fa-solid fa-scroll"}],rejectClose:!1});if(!i)return;let t={notebook:"NewNotebookName",scroll:"NewScrollName"}[i]||"NewBookName",n=await a.create({kind:i,name:b(`SCRIPTORIUM.Library.${t}`)});this.render();let{HLBindery:c}=await import("./chunks/bindery-NPLBF3K5.js");c.openFor(n.id)})}async close(e={}){return this._detailKeyHandler&&(window.removeEventListener("keydown",this._detailKeyHandler,!0),this._detailKeyHandler=null),super.close(e)}};A=new WeakSet,Y=async function(e){let i=a.get(e);if(!i)return;let{book:t}=i,n=this.root.querySelector(".hl-library__detail"),c=await S({cover:t.cover,w:512,h:704,seed:t.paper?.seed??1,kind:t.kind,paper:t.paper}),f=a.sharedWith(e),$=f.map(r=>{let l=a.accessOf(e,r)==="edit";return`<span class="hl-detail__reader ${l?"hl-detail__reader--edit":""}"
        data-tooltip="${s(l?"ReaderEdit":"ReaderRead")}">
        <span class="hl-share__dot" style="--c:${r.color}"></span>
        ${p(r.name)} <i class="fa-solid ${l?"fa-feather-pointed":"fa-eye"}"></i>
      </span>`}).join("");n.classList.remove("hidden"),n.innerHTML=`
      <div class="hl-detail__backdrop" data-action="closeDetail"></div>
      <div class="hl-detail__card">
        <canvas class="hl-detail__cover ${t.kind==="scroll"?"hl-detail__cover--scroll":""}" width="256" height="352"></canvas>
        <div class="hl-detail__info">
          <h2>${p(t.name)}</h2>
          <p class="hl-detail__meta">
            ${t.kind==="scroll"?p(b(`SCRIPTORIUM.ScrollLength.${t.paper?.length||"letter"}`)):`${t.pages.length} ${s("Pages")}`} \xB7
            ${p(b(`SCRIPTORIUM.Condition.${t.paper?.condition||"aged"}`))}
          </p>
          ${f.length?`<div class="hl-detail__readers"><i class="fa-solid fa-users"></i>${$}</div>`:""}
          <div class="hl-detail__actions">
            <button type="button" class="hl-btn hl-btn--primary" data-action="read"><i class="fa-solid fa-book-open"></i> ${s("Read")}</button>
            <button type="button" class="hl-btn" data-action="write"><i class="fa-solid fa-feather-pointed"></i> ${s("Write")}</button>
            <button type="button" class="hl-btn" data-action="bind"><i class="fa-solid fa-scissors"></i> ${s("Bind")}</button>
            ${a.ctx.mode==="camp"?`<button type="button" class="hl-btn" data-action="share"><i class="fa-solid fa-hand-holding"></i> ${s("Share")}</button>`:""}
            <button type="button" class="hl-btn" data-action="duplicate"><i class="fa-solid fa-copy"></i> ${s("Duplicate")}</button>
            <button type="button" class="hl-btn" data-action="export"><i class="fa-solid fa-download"></i> ${s("Export")}</button>
            <button type="button" class="hl-btn hl-btn--danger" data-action="delete"><i class="fa-solid fa-trash"></i> ${s("Delete")}</button>
          </div>
        </div>
      </div>`;let g=n.querySelector(".hl-detail__cover");g.getContext("2d").drawImage(c.color,0,0,g.width,g.height),this._detailKeyHandler&&window.removeEventListener("keydown",this._detailKeyHandler,!0);let m=()=>{n.classList.add("hidden"),this._detailKeyHandler&&(window.removeEventListener("keydown",this._detailKeyHandler,!0),this._detailKeyHandler=null)};this._detailKeyHandler=r=>{r.key==="Escape"&&(r.preventDefault(),r.stopImmediatePropagation(),m())},window.addEventListener("keydown",this._detailKeyHandler,!0);let H=async r=>{switch(m(),r){case"read":{let{HLReader:l}=await import("./chunks/reader-WOAVV4TN.js");l.open(e);break}case"write":{let{HLDesk:l}=await import("./chunks/desk-YCR3PFJT.js");l.openFor(e);break}case"bind":{let{HLBindery:l}=await import("./chunks/bindery-NPLBF3K5.js");l.openFor(e);break}case"share":{let{shareDialog:l}=await import("./chunks/share-WDXEZH5Y.js");l(e);break}case"duplicate":{await a.duplicate(e),this.render();break}case"export":{let{exportar:l}=await import("./chunks/io-SCRPT123.js");await l([e]);break}case"delete":{await N.confirm({window:{title:s("Delete")},content:`<p>${s("DeleteConfirm")} <strong>${p(t.name)}</strong>?</p>`})&&(await a.delete(e),this.render());break}}};n.querySelectorAll("[data-action]").forEach(r=>{r.addEventListener("click",()=>H(r.dataset.action))})},y(d,"DEFAULT_OPTIONS",{...v.DEFAULT_OPTIONS,id:"hl-library",classes:["scriptorium","hl-app","hl-library"],position:{width:860,height:640},window:{resizable:!0,title:"SCRIPTORIUM.Library.Title",icon:"fa-solid fa-book"}}),y(d,"instance",null);var u=d;var O=o=>b(`SCRIPTORIUM.Satchel.${o}`),h=class h extends v{static async show(){return await a.refresh(),(!h.instance||!h.instance.rendered)&&(h.instance=new h),await h.instance.render(!0),h.instance}static async reload(){await a.refresh(),h.instance?.rendered&&await h.instance.render()}_html(){let w=a.readable(),eds=w.filter(t=>t.mine==="edit"),e=`<div class="hl-satchel__bar">${eds.length?`<button type="button" class="hl-btn hl-btn--small" data-action="exportMine" title="${O("ExportHint")}"><i class="fa-solid fa-download"></i> ${O("Export")}</button>`:""}<span class="hl-mesa">${_.h.mesaHTML?.()||""}</span></div>`;if(!w.length)return`${e}<div class="hl-satchel__empty">
        <i class="fa-solid fa-book-bookmark"></i>
        <p>${O("Empty")}</p>
      </div>`;let i=w.map(t=>{let n=a.get(t.id)?.book,c=a.canEdit(t.id),f={notebook:{cls:"hl-satchel__card--notebook",w:118,h:163},scroll:{cls:"hl-satchel__card--scroll",w:140,h:193}}[n?.kind]||{cls:"",w:140,h:193},$=c?`<span class="hl-satchel__badge hl-satchel__badge--edit" data-tooltip="${O("Editable")}"><i class="fa-solid fa-feather-pointed"></i></span>`:`<span class="hl-satchel__badge hl-satchel__badge--read" data-tooltip="${O("ReadOnly")}"><i class="fa-solid fa-eye"></i></span>`;return`
      <div class="hl-satchel__card ${f.cls}" data-book="${t.id}">
        <canvas width="${f.w}" height="${f.h}" data-cover="${t.id}"></canvas>
        <div class="hl-satchel__name">${p(n?.name||t.name)}</div>
        ${$}
      </div>`}).join("");return`${e}<div class="hl-satchel__grid">${i}</div>`}_wire(w){_.h.mesaWire?.(w,()=>h.reload()),w.querySelector('[data-action="exportMine"]')?.addEventListener("click",async()=>{let{exportar:z}=await import("./chunks/io-SCRPT123.js");await z(a.readable().filter(r=>r.mine==="edit").map(r=>r.id),{nomeArquivo:"scriptorium-meus-livros-"+new Date().toISOString().slice(0,10)})}),w.querySelectorAll("canvas[data-cover]").forEach(e=>{let i=a.get(e.dataset.cover);i&&S({cover:i.book.cover,w:512,h:704,seed:i.book.paper?.seed??1,kind:i.book.kind,paper:i.book.paper}).then(t=>{e.isConnected&&e.getContext("2d").drawImage(t.color,0,0,e.width,e.height)})}),w.querySelectorAll("[data-book]").forEach(e=>{e.addEventListener("click",async()=>{let{HLReader:i}=await import("./chunks/reader-WOAVV4TN.js");i.open(e.dataset.book)})})}};y(h,"DEFAULT_OPTIONS",{...v.DEFAULT_OPTIONS,id:"hl-satchel",classes:["scriptorium","hl-app","hl-satchel"],position:{width:620,height:520},window:{resizable:!0,title:"SCRIPTORIUM.Satchel.Title",icon:"fa-solid fa-book-bookmark"}}),y(h,"instance",null);var k=h;var L=null;function T(){return L||(L=(async()=>{D(),await B()})()),L}var P={version:"1.0.0",BookStore:a,setVolume:M,async abrir(){await T(),await a.refresh();let o=a.ctx;return o.mode==="camp"&&!o.gm?k.show():u.show()},async estante(){return await T(),u.show()},async mochila(){return await T(),k.show()},async ler(o){return await T(),await a.refresh(),E.open(o)},async mudou(){if(!L)return;await a.refresh(),u.instance?.rendered&&u.instance.render(),k.instance?.rendered&&k.instance.render();let o=E.current;if(o){if(!a.canRead(o.bookId)){o.close();return}await a.full(o.bookId),o.refresh()}},async reiniciar(){if(L){E.current&&E.current.close({instant:!0});for(let o of[...V()])(o instanceof C||o instanceof q)&&o.close({force:!0});await this.mudou()}}};window.HL=P;
