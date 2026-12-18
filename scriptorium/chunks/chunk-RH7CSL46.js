import{c as me}from"./chunk-OCRWEUUT.js";import{b as pe,e as Z,f as ue,g as be}from"./chunk-6FZKERBX.js";import{b as Q}from"./chunk-64O3I2QS.js";import{c as he}from"./chunk-DGVV6YVC.js";import{a as A}from"./chunk-72HQM7RM.js";import{c as u,d as ce,f as re,g as de,i as T}from"./chunk-NXG3B5OJ.js";import{A as P,B as W,D as z,E as se,F as D,G as K,H as U,I as G,J as X,K as oe,L as J,M as R,R as ie,a as C,aa as ne,b as te,ba as s,c as m,k as le,p as q,q as F,r as E,s as I,t as N,u as H,v as f,w as V,x as Y,y as x,z as B,da as DZ_}from"./chunk-7IIBLKSJ.js";var t=Se=>u(`SCRIPTORIUM.Bindery.${Se}`),d,M,$e,ge,ye,_,ee,ae,we,O,g=class g extends Q{constructor(a,e={}){super(e);te(this,d);this.bookId=a;let h=T.get(a);this.book=h?h.book:null,this.book&&(this.book.cover=ie(this.book.cover,this.book.kind)),this._dirty=!1;let n=ne(()=>m(this,d,ae).call(this),90);this._renderPreview=()=>{this._dirty=!0,n()}}static async openFor(a){let e=await T.full(a);if(!e)return null;let h=e.book.kind,n=h==="notebook"?g.NOTEBOOK_FONTS:h==="scroll"?g.SCROLL_FONTS:g.BOOK_FONTS;await he(h,n);let p=new g(a);return await p.render(!0),p}get isNotebook(){return this.book?.kind==="notebook"}get isScroll(){return this.book?.kind==="scroll"}get title(){return`${u("SCRIPTORIUM.Bindery.Title")} \u2014 ${this.book?.name??""}`}_html(){let a=this.book;if(!a)return`<p>${t("Missing")}</p>`;if(this.isNotebook)return m(this,d,$e).call(this);if(this.isScroll)return m(this,d,ge).call(this);let e=a.cover,h=q.map(i=>`
      <button type="button" class="hl-chip ${e.material===i?"hl-chip--on":""}" data-set="material" data-value="${i}">
        ${s(u(`SCRIPTORIUM.Material.${i}`))}
      </button>`).join(""),n=F.map(i=>`
      <button type="button" class="hl-swatch ${e.baseColor===i?"hl-swatch--on":""}"
              style="--sw:${i}" data-set="baseColor" data-value="${i}"></button>`).join(""),p=g.BOOK_FONTS.map(i=>`
      <option value="${i}" ${e.titleFont===i?"selected":""}>${s(A[i]?.label||i)}</option>`).join(""),b=I.map(i=>`
      <button type="button" class="hl-chip ${e.titleFinish===i?"hl-chip--on":""}" data-set="titleFinish" data-value="${i}">
        ${s(u(`SCRIPTORIUM.Finish.${i}`))}
      </button>`).join(""),$=f.filter(i=>i!=="custom").map(i=>`
      <button type="button" class="hl-emblem ${e.emblem===i?"hl-emblem--on":""}" data-set="emblem" data-value="${i}"
              data-tooltip="${s(u(`SCRIPTORIUM.Emblem.${i}`))}">
        <canvas data-emblem="${i}" width="64" height="64"></canvas>
      </button>`).join(""),y=`
      <button type="button" class="hl-emblem hl-emblem--custom ${e.emblem==="custom"?"hl-emblem--on":""}" data-action="customEmblem"
              data-tooltip="${s(u("SCRIPTORIUM.Emblem.custom"))}">
        ${e.emblem==="custom"&&e.emblemImage?`<img src="${s(e.emblemImage)}" alt="">`:'<i class="fa-solid fa-image"></i>'}
      </button>`,c=`
      <label class="hl-check hl-check--small ${e.emblem==="custom"?"":"hidden"}" data-role="tintToggle"
             data-tooltip="${s(t("SigilTintHint"))}">
        <input type="checkbox" name="emblemTint" ${e.emblemTint!==!1?"checked":""}>
        <span>${s(t("SigilTint"))}</span>
      </label>`,r=N.map(i=>`
      <button type="button" class="hl-chip ${(e.cornerStyle||"none")===i?"hl-chip--on":""}"
              data-set="cornerStyle" data-value="${i}">
        ${s(u(`SCRIPTORIUM.CornerStyle.${i}`))}
      </button>`).join(""),v=Object.keys(E).map(i=>`
      <button type="button" class="hl-chip hl-chip--metal ${(e.cornerMetal||"brass")===i?"hl-chip--on":""}"
              data-set="cornerMetal" data-value="${i}">
        ${s(u(`SCRIPTORIUM.Metal.${i}`))}
      </button>`).join(""),L=["plain","gilded","rough"].map(i=>`
      <button type="button" class="hl-chip ${(e.paperEdge||"plain")===i?"hl-chip--on":""}" data-set="paperEdge" data-value="${i}">
        ${s(u(`SCRIPTORIUM.Edge.${i}`))}
      </button>`).join(""),k=H.map(i=>`
      <button type="button" class="hl-chip ${(e.endpaper||"marbled")===i?"hl-chip--on":""}" data-set="endpaper" data-value="${i}">
        ${s(u(`SCRIPTORIUM.Endpaper.${i}`))}
      </button>`).join(""),S=e.wear==null?-1:Math.round(e.wear*100);return`
    <div class="hl-bindery__layout">
      <div class="hl-bindery__preview">
        <canvas class="hl-bindery__cover" width="512" height="704"></canvas>
        <canvas class="hl-bindery__spine" width="48" height="704"></canvas>
      </div>
      <div class="hl-bindery__controls">
        <label class="hl-field">
          <span>${t("CoverTitle")}</span>
          <input type="text" name="title" value="${s(e.title||"")}" placeholder="${s(this.book.name)}" maxlength="60">
        </label>

        <div class="hl-group"><span class="hl-group__label">${t("Material")}</span><div class="hl-chips">${h}</div></div>

        <div class="hl-group">
          <span class="hl-group__label">${t("Dye")}</span>
          <div class="hl-swatches">${n}
            <label class="hl-swatch hl-swatch--custom" data-tooltip="${t("CustomColor")}">
              <input type="color" name="customColor" value="${s(e.baseColor||"#5a3120")}">
            </label>
          </div>
        </div>

        <div class="hl-row">
          <label class="hl-field hl-field--grow">
            <span>${t("TitleFont")}</span>
            <select name="titleFont">${p}</select>
          </label>
        </div>
        <div class="hl-group"><span class="hl-group__label">${t("TitleFinish")}</span><div class="hl-chips">${b}</div></div>

        <div class="hl-group">
          <span class="hl-group__label">${t("Sigil")}</span>
          <div class="hl-emblems">${$}${y}</div>
          ${c}
        </div>

        <div class="hl-group"><span class="hl-group__label">${t("Corners")}</span><div class="hl-chips">${r}</div></div>
        <div class="hl-group hl-group--sub ${(e.cornerStyle||"none")==="none"?"hidden":""}" data-role="cornerMetalRow">
          <span class="hl-group__label">${t("CornerMetal")}</span><div class="hl-chips">${v}</div>
        </div>
        <div class="hl-group"><span class="hl-group__label">${t("PageEdge")}</span><div class="hl-chips">${L}</div></div>

        <div class="hl-group">
          <span class="hl-group__label">${t("Endpapers")}</span>
          <div class="hl-chips">${k}</div>
          <canvas class="hl-bindery__endpaper" width="256" height="132" data-tooltip="${s(t("EndpapersHint"))}"></canvas>
        </div>

        <div class="hl-row">
          <label class="hl-field hl-field--grow">
            <span>${t("Wear")} <em class="hl-wear-note">${S<0?t("WearAuto"):S+"%"}</em></span>
            <input type="range" name="wear" min="-1" max="100" step="1" value="${S}">
          </label>
          <label class="hl-check">
            <input type="checkbox" name="spineBands" ${e.spineBands!==!1?"checked":""}>
            <span>${t("SpineBands")}</span>
          </label>
          <label class="hl-check">
            <input type="checkbox" name="clasp" ${e.clasp&&e.clasp!=="none"?"checked":""}>
            <span>${t("Clasp")}</span>
          </label>
        </div>

        ${m(this,d,M).call(this,"fa-book",t("Save"))}
      </div>
    </div>`}_wire(a){if(!this.book)return;let e=this.book.cover;SCDEUS(this,a);a.querySelectorAll("[data-set]").forEach(c=>{c.addEventListener("click",()=>{let r=c.dataset.set,v=c.dataset.value;e[r]=v,r==="cornerStyle"&&a.querySelector('[data-role="cornerMetalRow"]')?.classList.toggle("hidden",v==="none"),r==="emblem"&&a.querySelector('[data-role="tintToggle"]')?.classList.add("hidden"),r==="binding"&&a.querySelector('[data-role="coilMetalRow"]')?.classList.toggle("hidden",v!=="spiral"),r==="closure"&&a.querySelector('[data-role="closureColorRow"]')?.classList.toggle("hidden",v==="none"),r==="rods"&&a.querySelector('[data-role="rodRows"]')?.classList.toggle("hidden",v==="none"),r==="finial"&&a.querySelector('[data-role="finialMetalRow"]')?.classList.toggle("hidden",v==="none"),r==="band"&&a.querySelector('[data-role="bandColorRow"]')?.classList.toggle("hidden",v==="none"),r==="seal"&&a.querySelector('[data-role="sealRows"]')?.classList.toggle("hidden",v==="none"),(r==="sealWax"||r==="stampInk")&&m(this,d,ee).call(this,a),m(this,d,_).call(this,a),this._renderPreview()})}),a.querySelectorAll("[data-paper]").forEach(c=>{c.addEventListener("click",()=>{this.book.paper=this.book.paper||{},this.book.paper[c.dataset.paper]=c.dataset.value,m(this,d,_).call(this,a),this._renderPreview()})});let h=a.querySelector('[name="closureCustomColor"]');h?.addEventListener("input",()=>{e.closureColor=h.value,m(this,d,_).call(this,a),this._renderPreview()});let n=a.querySelector('[name="bandCustomColor"]');n?.addEventListener("input",()=>{e.bandColor=n.value,m(this,d,_).call(this,a),this._renderPreview()}),a.querySelector('[name="sealed"]')?.addEventListener("change",c=>{e.sealed=c.currentTarget.checked,this._renderPreview()}),a.querySelector('[data-action="customEmblem"]')?.addEventListener("click",()=>{let c=this.isScroll;de({maxPx:420}).then(r=>{r&&(c?(e.sealEmblem="custom",e.sealImage=r):(e.emblem="custom",e.emblemImage=r),this.render())})}),a.querySelector('[name="emblemTint"]')?.addEventListener("change",c=>{e.emblemTint=c.currentTarget.checked,this._renderPreview()});let p=a.querySelector('[name="title"]');p?.addEventListener("input",()=>{e.title=p.value,this._renderPreview()});let b=a.querySelector('[name="customColor"]');b?.addEventListener("input",()=>{e.baseColor=b.value,m(this,d,_).call(this,a),this._renderPreview()});let $=a.querySelector('[name="titleFont"]');$?.addEventListener("change",()=>{e.titleFont=$.value,this._renderPreview()});let y=a.querySelector('[name="wear"]');y?.addEventListener("input",()=>{let c=Number(y.value);e.wear=c<0?null:c/100;let r=a.querySelector(".hl-wear-note");r&&(r.textContent=c<0?t("WearAuto"):`${c}%`),this._renderPreview()}),a.querySelector('[name="spineBands"]')?.addEventListener("change",c=>{e.spineBands=c.currentTarget.checked,this._renderPreview()}),a.querySelector('[name="clasp"]')?.addEventListener("change",c=>{e.clasp=c.currentTarget.checked?"strap":"none",this._renderPreview()}),a.querySelector('[data-action="save"]').addEventListener("click",async()=>{await m(this,d,O).call(this),this.close({force:!0})}),a.querySelector('[data-action="cancel"]').addEventListener("click",()=>this.close()),a.querySelector('[data-action="randomize"]')?.addEventListener("click",()=>m(this,d,ye).call(this)),a.querySelector('[data-action="write"]')?.addEventListener("click",async()=>{await m(this,d,O).call(this,{quiet:!0});let{HLDesk:c}=await import("./desk-YCR3PFJT.js");await this.close({force:!0}),c.openFor(this.bookId)}),a.querySelector('[data-action="read"]')?.addEventListener("click",async()=>{await m(this,d,O).call(this,{quiet:!0});let{HLReader:c}=await import("./reader-WOAVV4TN.js");await this.close({force:!0}),c.open(this.bookId)}),m(this,d,ee).call(this,a),m(this,d,ae).call(this)}async close(a={}){return this._dirty&&!a.force&&this.book&&(await re.confirm({window:{title:t("UnsavedTitle")},content:`<p>${t("UnsavedPrompt")}</p>`,yes:{label:t("SaveAndClose")},no:{label:t("DiscardAndClose")}})&&await m(this,d,O).call(this,{quiet:!0}),this._dirty=!1),super.close(a)}};d=new WeakSet,M=function(a,e){return`
        <div class="hl-actions">
          <button type="button" class="hl-btn hl-btn--primary" data-action="save">
            <i class="fa-solid ${a}"></i> ${e}
          </button>
          <button type="button" class="hl-btn" data-action="cancel">${t("Cancel")}</button>
          <span class="hl-actions__spacer"></span>
          <button type="button" class="hl-icon-btn" data-action="randomize" data-tooltip="${s(t("Randomize"))}"><i class="fa-solid fa-dice"></i></button>
          <button type="button" class="hl-icon-btn" data-action="write" data-tooltip="${s(t("GoWrite"))}"><i class="fa-solid fa-feather-pointed"></i></button>
          <button type="button" class="hl-icon-btn" data-action="read" data-tooltip="${s(t("GoRead"))}"><i class="fa-solid fa-book-open"></i></button>
        </div>`},$e=function(){let e=this.book.cover,h=V.map(o=>`
      <button type="button" class="hl-chip ${e.material===o?"hl-chip--on":""}" data-set="material" data-value="${o}">
        ${s(u(`SCRIPTORIUM.NotebookMaterial.${o}`))}
      </button>`).join(""),n=W.map(o=>`
      <button type="button" class="hl-swatch ${e.baseColor===o?"hl-swatch--on":""}"
              style="--sw:${o}" data-set="baseColor" data-value="${o}"></button>`).join(""),p=Y.map(o=>`
      <button type="button" class="hl-chip ${e.binding===o?"hl-chip--on":""}" data-set="binding" data-value="${o}">
        ${s(u(`SCRIPTORIUM.Binding.${o}`))}
      </button>`).join(""),b=Object.keys(E).map(o=>`
      <button type="button" class="hl-chip hl-chip--metal ${(e.coilMetal||"brass")===o?"hl-chip--on":""}"
              data-set="coilMetal" data-value="${o}">
        ${s(u(`SCRIPTORIUM.Metal.${o}`))}
      </button>`).join(""),$=x.map(o=>`
      <button type="button" class="hl-chip ${e.closure===o?"hl-chip--on":""}" data-set="closure" data-value="${o}">
        ${s(u(`SCRIPTORIUM.Closure.${o}`))}
      </button>`).join(""),y=z.map(o=>`
      <button type="button" class="hl-swatch ${e.closureColor===o?"hl-swatch--on":""}"
              style="--sw:${o}" data-set="closureColor" data-value="${o}"></button>`).join(""),c=B.map(o=>`
      <button type="button" class="hl-chip ${e.label===o?"hl-chip--on":""}" data-set="label" data-value="${o}">
        ${s(u(`SCRIPTORIUM.Label.${o}`))}
      </button>`).join(""),r=Object.keys(P).map(o=>`
      <button type="button" class="hl-chip ${(e.stampInk||"black")===o?"hl-chip--on":""}" data-set="stampInk" data-value="${o}">
        ${s(u(`SCRIPTORIUM.StampInk.${o}`))}
      </button>`).join(""),v=g.NOTEBOOK_FONTS.map(o=>`
      <option value="${o}" ${e.titleFont===o?"selected":""}>${s(A[o]?.label||o)}</option>`).join(""),w=f.filter(o=>o!=="custom").map(o=>`
      <button type="button" class="hl-emblem ${e.emblem===o?"hl-emblem--on":""}" data-set="emblem" data-value="${o}"
              data-tooltip="${s(u(`SCRIPTORIUM.Emblem.${o}`))}">
        <canvas data-emblem="${o}" width="64" height="64"></canvas>
      </button>`).join(""),L=`
      <button type="button" class="hl-emblem hl-emblem--custom ${e.emblem==="custom"?"hl-emblem--on":""}" data-action="customEmblem"
              data-tooltip="${s(t("Sticker"))}">
        ${e.emblem==="custom"&&e.emblemImage?`<img src="${s(e.emblemImage)}" alt="">`:'<i class="fa-solid fa-note-sticky"></i>'}
      </button>`,S=["plain","gilded","rough"].map(o=>`
      <button type="button" class="hl-chip ${(e.paperEdge||"plain")===o?"hl-chip--on":""}" data-set="paperEdge" data-value="${o}">
        ${s(u(`SCRIPTORIUM.Edge.${o}`))}
      </button>`).join(""),i=e.wear==null?-1:Math.round(e.wear*100);return`
    <div class="hl-bindery__layout">
      <div class="hl-bindery__preview">
        <canvas class="hl-bindery__cover" width="512" height="704"></canvas>
        <canvas class="hl-bindery__spine" width="48" height="704"></canvas>
      </div>
      <div class="hl-bindery__controls">
        <label class="hl-field">
          <span>${t("CoverTitle")}</span>
          <input type="text" name="title" value="${s(e.title||"")}" placeholder="${s(this.book.name)}" maxlength="60">
        </label>

        <div class="hl-group"><span class="hl-group__label">${t("Material")}</span><div class="hl-chips">${h}</div></div>

        <div class="hl-group">
          <span class="hl-group__label">${t("Dye")}</span>
          <div class="hl-swatches">${n}
            <label class="hl-swatch hl-swatch--custom" data-tooltip="${t("CustomColor")}">
              <input type="color" name="customColor" value="${s(e.baseColor||"#8a6a45")}">
            </label>
          </div>
        </div>

        <div class="hl-group"><span class="hl-group__label">${t("Binding")}</span><div class="hl-chips">${p}</div></div>
        <div class="hl-group hl-group--sub ${e.binding==="spiral"?"":"hidden"}" data-role="coilMetalRow">
          <span class="hl-group__label">${t("CoilMetal")}</span><div class="hl-chips">${b}</div>
        </div>

        <div class="hl-group"><span class="hl-group__label">${t("Closure")}</span><div class="hl-chips">${$}</div></div>
        <div class="hl-group hl-group--sub ${e.closure==="none"?"hidden":""}" data-role="closureColorRow">
          <span class="hl-group__label">${t("ClosureColor")}</span>
          <div class="hl-swatches">${y}
            <label class="hl-swatch hl-swatch--custom" data-tooltip="${t("CustomColor")}">
              <input type="color" name="closureCustomColor" value="${s(e.closureColor||"#262420")}">
            </label>
          </div>
        </div>

        <div class="hl-group"><span class="hl-group__label">${t("LabelStyle")}</span><div class="hl-chips">${c}</div></div>
        <div class="hl-row">
          <label class="hl-field hl-field--grow">
            <span>${t("TitleFont")}</span>
            <select name="titleFont">${v}</select>
          </label>
        </div>

        <div class="hl-group">
          <span class="hl-group__label">${t("Stamp")}</span>
          <div class="hl-emblems">${w}${L}</div>
          <div class="hl-group hl-group--sub" data-role="stampInkRow">
            <span class="hl-group__label">${t("StampInkLabel")}</span><div class="hl-chips">${r}</div>
          </div>
        </div>

        <div class="hl-group"><span class="hl-group__label">${t("PageEdge")}</span><div class="hl-chips">${S}</div></div>

        <div class="hl-row">
          <label class="hl-field hl-field--grow">
            <span>${t("Wear")} <em class="hl-wear-note">${i<0?t("WearAuto"):i+"%"}</em></span>
            <input type="range" name="wear" min="-1" max="100" step="1" value="${i}">
          </label>
        </div>

        ${m(this,d,M).call(this,"fa-book",t("SaveNotebook"))}
      </div>
    </div>`},ge=function(){let a=this.book,e=a.cover,h=a.paper||{},n=le.map(l=>`
      <button type="button" class="hl-chip ${(h.variant||"parchment")===l?"hl-chip--on":""}" data-paper="variant" data-value="${l}">
        ${s(u(`SCRIPTORIUM.Paper.${l}`))}
      </button>`).join(""),p=Object.keys(se).map(l=>`
      <button type="button" class="hl-chip ${(h.length||"letter")===l?"hl-chip--on":""}" data-paper="length" data-value="${l}">
        ${s(u(`SCRIPTORIUM.ScrollLength.${l}`))}
      </button>`).join(""),b=D.map(l=>`
      <button type="button" class="hl-chip ${e.rods===l?"hl-chip--on":""}" data-set="rods" data-value="${l}">
        ${s(u(`SCRIPTORIUM.Rods.${l}`))}
      </button>`).join(""),$=Object.keys(K).map(l=>`
      <button type="button" class="hl-chip ${(e.rodWood||"walnut")===l?"hl-chip--on":""}" data-set="rodWood" data-value="${l}">
        ${s(u(`SCRIPTORIUM.RodWood.${l}`))}
      </button>`).join(""),y=U.map(l=>`
      <button type="button" class="hl-chip ${(e.finial||"ball")===l?"hl-chip--on":""}" data-set="finial" data-value="${l}">
        ${s(u(`SCRIPTORIUM.Finial.${l}`))}
      </button>`).join(""),c=Object.keys(E).map(l=>`
      <button type="button" class="hl-chip hl-chip--metal ${(e.finialMetal||"brass")===l?"hl-chip--on":""}"
              data-set="finialMetal" data-value="${l}">
        ${s(u(`SCRIPTORIUM.Metal.${l}`))}
      </button>`).join(""),r=G.map(l=>`
      <button type="button" class="hl-chip ${e.band===l?"hl-chip--on":""}" data-set="band" data-value="${l}">
        ${s(u(`SCRIPTORIUM.Band.${l}`))}
      </button>`).join(""),v=J.map(l=>`
      <button type="button" class="hl-swatch ${e.bandColor===l?"hl-swatch--on":""}"
              style="--sw:${l}" data-set="bandColor" data-value="${l}"></button>`).join(""),w=X.map(l=>`
      <button type="button" class="hl-chip ${e.seal===l?"hl-chip--on":""}" data-set="seal" data-value="${l}">
        ${s(u(`SCRIPTORIUM.Seal.${l}`))}
      </button>`).join(""),L=Object.keys(R).map(l=>`
      <button type="button" class="hl-swatch ${(e.sealWax||"crimson")===l?"hl-swatch--on":""}"
              style="--sw:${R[l].mid}" data-set="sealWax" data-value="${l}"
              data-tooltip="${s(u(`SCRIPTORIUM.SealWax.${l}`))}"></button>`).join(""),k=f.filter(l=>l!=="custom").map(l=>`
      <button type="button" class="hl-emblem ${e.sealEmblem===l?"hl-emblem--on":""}" data-set="sealEmblem" data-value="${l}"
              data-tooltip="${s(u(`SCRIPTORIUM.Emblem.${l}`))}">
        <canvas data-emblem="${l}" width="64" height="64"></canvas>
      </button>`).join(""),S=`
      <button type="button" class="hl-emblem hl-emblem--custom ${e.sealEmblem==="custom"?"hl-emblem--on":""}" data-action="customEmblem"
              data-tooltip="${s(t("SealMatrixHint"))}">
        ${e.sealEmblem==="custom"&&e.sealImage?`<img src="${s(e.sealImage)}" alt="">`:'<i class="fa-solid fa-stamp"></i>'}
      </button>`,i=oe.map(l=>`
      <button type="button" class="hl-chip ${e.label===l?"hl-chip--on":""}" data-set="label" data-value="${l}">
        ${s(u(`SCRIPTORIUM.ScrollLabel.${l}`))}
      </button>`).join(""),o=g.SCROLL_FONTS.map(l=>`
      <option value="${l}" ${e.titleFont===l?"selected":""}>${s(A[l]?.label||l)}</option>`).join(""),j=e.wear==null?-1:Math.round(e.wear*100);return`
    <div class="hl-bindery__layout hl-bindery--scroll">
      <div class="hl-bindery__preview">
        <canvas class="hl-bindery__cover" width="512" height="704"></canvas>
      </div>
      <div class="hl-bindery__controls">
        <label class="hl-field">
          <span>${t("CoverTitle")}</span>
          <input type="text" name="title" value="${s(e.title||"")}" placeholder="${s(this.book.name)}" maxlength="60">
        </label>
        <div class="hl-group hl-group--sub"><span class="hl-group__label">${t("ScrollLabelStyle")}</span><div class="hl-chips">${i}</div></div>
        <div class="hl-row">
          <label class="hl-field hl-field--grow">
            <span>${t("TitleFont")}</span>
            <select name="titleFont">${o}</select>
          </label>
        </div>

        <div class="hl-group"><span class="hl-group__label">${t("ScrollStock")}</span><div class="hl-chips">${n}</div></div>
        <div class="hl-group"><span class="hl-group__label">${t("ScrollLengthLabel")}</span><div class="hl-chips">${p}</div></div>

        <div class="hl-group"><span class="hl-group__label">${t("Rods")}</span><div class="hl-chips">${b}</div></div>
        <div class="hl-group hl-group--sub ${e.rods==="none"?"hidden":""}" data-role="rodRows">
          <span class="hl-group__label">${t("RodWoodLabel")}</span><div class="hl-chips">${$}</div>
          <span class="hl-group__label">${t("FinialLabel")}</span><div class="hl-chips">${y}</div>
          <div class="${(e.finial||"ball")==="none"?"hidden":""}" data-role="finialMetalRow">
            <span class="hl-group__label">${t("FinialMetalLabel")}</span><div class="hl-chips">${c}</div>
          </div>
        </div>

        <div class="hl-group"><span class="hl-group__label">${t("BandLabel")}</span><div class="hl-chips">${r}</div></div>
        <div class="hl-group hl-group--sub ${e.band==="none"?"hidden":""}" data-role="bandColorRow">
          <span class="hl-group__label">${t("BandColorLabel")}</span>
          <div class="hl-swatches">${v}
            <label class="hl-swatch hl-swatch--custom" data-tooltip="${t("CustomColor")}">
              <input type="color" name="bandCustomColor" value="${s(e.bandColor||"#7a1f24")}">
            </label>
          </div>
        </div>

        <div class="hl-group"><span class="hl-group__label">${t("SealLabel")}</span><div class="hl-chips">${w}</div></div>
        <div class="hl-group hl-group--sub ${e.seal==="none"?"hidden":""}" data-role="sealRows">
          <span class="hl-group__label">${t("SealWaxLabel")}</span>
          <div class="hl-swatches">${L}</div>
          <span class="hl-group__label">${t("SealMatrix")}</span>
          <div class="hl-emblems">${k}${S}</div>
          <label class="hl-check" data-tooltip="${s(t("SealedHint"))}">
            <input type="checkbox" name="sealed" ${e.sealed!==!1?"checked":""}>
            <span>${t("Sealed")}</span>
          </label>
        </div>

        <div class="hl-row">
          <label class="hl-field hl-field--grow">
            <span>${t("Wear")} <em class="hl-wear-note">${j<0?t("WearAuto"):j+"%"}</em></span>
            <input type="range" name="wear" min="-1" max="100" step="1" value="${j}">
          </label>
        </div>

        ${m(this,d,M).call(this,"fa-scroll",t("SaveScroll"))}
      </div>
    </div>`},ye=function(){let a=this.book.cover,e=p=>p[Math.floor(Math.random()*p.length)],h=p=>Math.random()<p,n=f.filter(p=>p!=="custom");this.isScroll?(a.rods=e(D),a.rodWood=e(Object.keys(K)),a.finial=e(U),a.finialMetal=e(Object.keys(E)),a.band=e(G),a.bandColor=e(J),a.seal=e(X),a.sealWax=e(Object.keys(R)),a.sealEmblem=e(n),a.titleFont=e(g.SCROLL_FONTS)):this.isNotebook?(a.material=e(V),a.baseColor=e(W),a.binding=e(Y),a.coilMetal=e(Object.keys(E)),a.closure=e(x),a.closureColor=e(z),a.label=e(B),a.stampInk=e(Object.keys(P)),a.emblem=e(n),a.titleFont=e(g.NOTEBOOK_FONTS),a.paperEdge=e(["plain","gilded","rough"])):(a.material=e(q),a.baseColor=e(F),a.titleFont=e(g.BOOK_FONTS),a.titleFinish=e(I),a.emblem=e(n),a.cornerStyle=e(N),a.cornerMetal=e(Object.keys(E)),a.paperEdge=e(["plain","gilded","rough"]),a.endpaper=e(H),a.spineBands=h(.7),a.clasp=h(.3)?"strap":"none"),this._dirty=!0,this.render()},_=function(a){let e=this.book.cover,h=this.book.paper||{};a.querySelectorAll("[data-set]").forEach(n=>{let p=n.dataset.set,b=n.dataset.value,$=String(e[p]??"")===b;n.classList.toggle("hl-chip--on",$&&n.classList.contains("hl-chip")),n.classList.toggle("hl-emblem--on",$&&n.classList.contains("hl-emblem")),n.classList.toggle("hl-swatch--on",$&&n.classList.contains("hl-swatch"))}),a.querySelectorAll("[data-paper]").forEach(n=>{let p=String(h[n.dataset.paper]??"")===n.dataset.value;n.classList.toggle("hl-chip--on",p)}),a.querySelector('[data-action="customEmblem"]')?.classList.toggle("hl-emblem--on",this.isScroll?e.sealEmblem==="custom":e.emblem==="custom"),a.querySelector('[data-role="tintToggle"]')?.classList.toggle("hidden",e.emblem!=="custom"),a.querySelector('[data-role="cornerMetalRow"]')?.classList.toggle("hidden",(e.cornerStyle||"none")==="none"),a.querySelector('[data-role="coilMetalRow"]')?.classList.toggle("hidden",e.binding!=="spiral"),a.querySelector('[data-role="closureColorRow"]')?.classList.toggle("hidden",e.closure==="none"),a.querySelector('[data-role="rodRows"]')?.classList.toggle("hidden",e.rods==="none"),a.querySelector('[data-role="finialMetalRow"]')?.classList.toggle("hidden",(e.finial||"ball")==="none"),a.querySelector('[data-role="bandColorRow"]')?.classList.toggle("hidden",e.band==="none"),a.querySelector('[data-role="sealRows"]')?.classList.toggle("hidden",e.seal==="none")},ee=function(a){let e=this.isNotebook,h=this.isScroll;a.querySelectorAll("canvas[data-emblem]").forEach(n=>{let p=n.dataset.emblem,b=n.getContext("2d");if(b.clearRect(0,0,64,64),p==="none"){b.strokeStyle="rgba(184, 152, 88, 0.5)",b.lineWidth=2,b.beginPath(),b.moveTo(18,18),b.lineTo(46,46),b.moveTo(46,18),b.lineTo(18,46),b.stroke();return}if(h){let y=pe({size:64,wax:this.book.cover.sealWax||"crimson",emblem:p,seed:4,shadow:!1});b.drawImage(y,0,0);return}if(e){let y=Z({kind:"notebook",dressing:"shell",cover:{material:"kraft",baseColor:"#8a6a45",binding:"sewn",closure:"none",label:"none",title:"",emblem:p,stampInk:this.book.cover.stampInk||"black",wear:0},w:256,h:256,seed:4,face:"front"});b.drawImage(y.color,146,162,72,72,0,0,64,64);return}let $=Z({cover:{material:"leather",baseColor:"#241509",title:"",emblem:p,titleFinish:"gold",corners:"none",wear:0},w:256,h:256,seed:4,face:"front"});b.drawImage($.color,24,24,208,208,0,0,64,64)})},ae=async function(){if(!this.book||!this.element)return;let a=this.element,e=a.querySelector(".hl-bindery__cover"),h=a.querySelector(".hl-bindery__spine");if(!e)return;let n=this.book.paper?.seed??1,p=this.book.cover.wear??null,b={...this.book.cover,wear:p??m(this,d,we).call(this)},$=this.book.kind,y=await ue({cover:b,w:1024,h:1408,seed:n,face:"front",kind:$,paper:this.book.paper}),c=e.getContext("2d");if(c.clearRect(0,0,e.width,e.height),c.drawImage(y.color,0,0,e.width,e.height),h){let v=be({cover:b,w:192,h:1408,seed:n,kind:$}),w=h.getContext("2d");w.clearRect(0,0,h.width,h.height),w.drawImage(v,0,0,h.width,h.height)}let r=a.querySelector(".hl-bindery__endpaper");if(r){let v=me({...this.book,cover:b},r.width,r.height),w=r.getContext("2d");w.clearRect(0,0,r.width,r.height),w.drawImage(v,0,0)}},we=function(){return{pristine:.06,aged:.32,weathered:.62,ruined:.9}[this.book.paper?.condition]??.32},O=async function({quiet:a=!1}={}){await T.update(this.bookId,this.book),this._dirty=!1,a||ce(t("Saved"))},C(g,"DEFAULT_OPTIONS",{...Q.DEFAULT_OPTIONS,id:"hl-bindery-{id}",classes:["scriptorium","hl-app","hl-bindery"],position:{width:980,height:720},window:{resizable:!0,title:"SCRIPTORIUM.Bindery.Title",icon:"fa-solid fa-scissors"}}),C(g,"BOOK_FONTS",["cinzel","im-fell","grenze-gotisch","medievalsharp","uncial-antiqua","pirata-one","metamorphous","almendra","jim-nightshade","eagle-lake","eb-garamond","caveat"]),C(g,"NOTEBOOK_FONTS",["caveat","shadows-into-light","homemade-apple","patrick-hand","special-elite","zeyada","la-belle-aurore","pirata-one","im-fell","eb-garamond"]),C(g,"SCROLL_FONTS",["im-fell","cinzel","cinzel-decorative","uncial-antiqua","eb-garamond","grenze-gotisch","medievalsharp","almendra","rye","pirata-one","tangerine","mrs-saint-delafield"]);var ve=g;export{ve as a};

function SCDEUS(self,a){let c=a.querySelector(".hl-bindery__controls");if(!c||c.querySelector("[data-deus-sel]"))return;
let w=document.createElement("label");w.className="hl-field";
w.innerHTML='<span>Consagrar a um deus</span><select data-deus-sel><option value="">\u2014 escolher \u2014</option>'+DZ_.map(x=>`<option value="${x.id}">${x.nome} \u2014 ${x.dom}</option>`).join("")+"</select>";
let f=c.querySelector(".hl-field");f?f.after(w):c.prepend(w);
w.querySelector("select").addEventListener("change",ev=>{let d=DZ_.find(x=>x.id===ev.target.value);if(!d)return;let b=self.book,k=b.cover,kind=b.kind;
if(kind==="scroll"){k.sealEmblem=d.emb;k.seal="wax";k.sealImage="";k.sealWax=d.cera;k.bandColor=d.cor;if(!k.band||k.band==="none")k.band="ribbon";k.rodWood=d.madeira;k.finialMetal=d.met}
else if(kind==="notebook"){k.baseColor=d.cor;k.emblem=d.emb;k.emblemImage="";k.stampInk=d.carimbo;k.closureColor=d.cor;k.coilMetal=d.met}
else{k.baseColor=d.cor;k.emblem=d.emb;k.emblemImage="";k.emblemTint=!0;k.titleFinish=d.fin;k.cornerMetal=d.met;if(!k.cornerStyle||k.cornerStyle==="none")k.cornerStyle="classic"}
b.paper={...b.paper,variant:d.papel,ink:d.tinta};b.typography=d.tipo;self._dirty=!0;self.render()})}
