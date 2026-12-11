import{i as t,b as e,A as i,s,c as a,_ as l,n,u as r,t as o,S as h,v as c,w as d,x as m,d as p,r as g,e as u,q as v,p as f,y as b,z as w,B as y,C as x,D as _,F as $,G as T,P as k,g as S,a as D,T as C,H as L}from"./fWUHMMPi.js";import{A as E,S as F}from"./CznQKujT.js";import{f as A}from"./B86_572R.js";import"./eS_vd8tu.js";import{n as N}from"./BwP15Ppv.js";import"./C1Ky6UYp.js";import{D as j,r as I}from"./Cwe7Z2NV.js";import"./CPWfSlfB.js";import"./CnsSkmTV.js";import{g as M}from"./OXmljVLM.js";import{D as R}from"./DTS7lhmZ.js";import{d as O}from"./CuDVc1pF.js";import{a as P}from"./BCrZIOST.js";import"./Dguz6-m-.js";import"./CM5BNm9y.js";import"./C584TPeA.js";import"./C11uzaJl.js";let z=class extends t{#t=!1;get isOverflowed(){return this.#t}set isOverflowed(t){this.#t=t}#e="640px";get maxWidth(){return this.#e}set maxWidth(t){this.#e=t}#i=null;get scrollableParent(){return this.#i}set scrollableParent(t){this.#i=t}#s=!1;get hasLeading(){return this.#s}set hasLeading(t){this.#s=t}#a=!1;get hasTrailing(){return this.#a}set hasTrailing(t){this.#a=t}#l=!1;get hasMain(){return this.#l}set hasMain(t){this.#l=t}#n;get leadingElements(){return this.#n}set leadingElements(t){this.#n=t}#r;get trailingElements(){return this.#r}set trailingElements(t){this.#r=t}#o;get mainElements(){return this.#o}set mainElements(t){this.#o=t}#h=null;#c=null;async connectedCallback(){super.connectedCallback();const t=await A(this);this.#h=this.scrollableParent||t,this.#h&&(this.#c=new ResizeObserver(()=>{this.#d()}),this.#c.observe(this.#h))}disconnectedCallback(){this.#h&&this.#c?.disconnect(),super.disconnectedCallback()}async updated(t){if(t.has("scrollableParent")){this.#c?.disconnect();const t=await A(this);this.#h=this.scrollableParent||t,this.#h&&(this.#c=new ResizeObserver(()=>{this.#d()}),this.#c.observe(this.#h))}}isOverflown(t){return t.scrollHeight>t.clientHeight}#d(){this.#h&&(this.isOverflowed=this.isOverflown(this.#h))}static{this.styles=[e`
      :host {
        display: grid;

        position: sticky;
        bottom: 0;
        min-height: 64px;

        background-color: var(--md-sys-color-surface-container-lowest);
        z-index: 2;
      }

      :host([is-overflowed]) {
        border-top: 1px solid var(--md-sys-color-outline-variant);
      }

      main {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        justify-self: center;
        padding: 12px 16px;
        width: 100%;
        box-sizing: border-box;
      }

      section {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 12px;
      }

      :host([has-leading][has-main]) main,
      :host([has-main][has-trailing]) main,
      :host([has-leading][has-trailing]) main {
        gap: 16px;
      }
    `]}render(){return a`
      <main part="main" style=${this.maxWidth?s({maxWidth:this.maxWidth}):i}>
        <section part="leading"><slot @slotchange=${()=>this.hasLeading=this.leadingElements.length>0} name="leading"></slot></section>
        <section part="main"><slot @slotchange=${()=>this.hasMain=this.mainElements.length>0}></slot></section>
        <section part="trailing"><slot @slotchange=${()=>this.hasTrailing=this.trailingElements.length>0} name="trailing"></slot></section>
      </main>
    `}};l([n({type:Boolean,reflect:!0,attribute:"is-overflowed"})],z.prototype,"isOverflowed",null),l([n({type:String,attribute:"max-width"})],z.prototype,"maxWidth",null),l([n({type:Object,attribute:"scrollable-parent"})],z.prototype,"scrollableParent",null),l([n({type:Boolean,reflect:!0,attribute:"has-leading"})],z.prototype,"hasLeading",null),l([n({type:Boolean,reflect:!0,attribute:"has-trailing"})],z.prototype,"hasTrailing",null),l([n({type:Boolean,reflect:!0,attribute:"has-main"})],z.prototype,"hasMain",null),l([r({slot:"leading"})],z.prototype,"leadingElements",null),l([r({slot:"trailing"})],z.prototype,"trailingElements",null),l([r({slot:"main"})],z.prototype,"mainElements",null),z=l([o("leavitt-app-navigation-footer")],z);let Y=class extends t{#m=!1;get isLoading(){return this.#m}set isLoading(t){this.#m=t}#p=!1;get isActive(){return this.#p}set isActive(t){this.#p=t}#g=null;get apiService(){return this.#g}set apiService(t){this.#g=t}#u=!1;get hideTemplateFilter(){return this.#u}set hideTemplateFilter(t){this.#u=t}#v;get filterController(){return this.#v}set filterController(t){this.#v=t}#f=[];get template(){return this.#f}set template(t){this.#f=t}#b="";get templateId(){return this.#b}set templateId(t){this.#b=t}#w=!0;#y="";get startDate(){return this.#y}set startDate(t){this.#y=t}#x="";get endDate(){return this.#x}set endDate(t){this.#x=t}#_;get dialog(){return this.#_}set dialog(t){this.#_=t}#$;get dateRangeSelect(){return this.#$}set dateRangeSelect(t){this.#$=t}async firstUpdated(){this.filterController.subscribeToFilterChange(async()=>{this.#T(),this.requestUpdate("filterController")})}async updated(t){this.isActive&&t.has("isActive")&&this.#T()}async#T(){this.hideTemplateFilter||this.filterController.getValue("template")&&this.#w&&(this.template=await this.#k())}async#k(){if(!this.apiService)return console.warn("No api service provided"),[];const t=["select=Id,Name,IsExpired","orderby=Name"];try{const e=this.apiService.getAsync(`EmailTemplates?${t.join("&")}`);this.trackLoadingPromise(e);const i=(await e).toList();return this.#w=!1,i}catch(t){this.dispatchEvent(new h(t))}return[]}async open(){!this.hideTemplateFilter&&this.#w&&(this.template=await this.#k()),this.templateId=this.filterController.getValue("template")??"";const t=this.filterController.getValue("dateRange");this.startDate=("custom"===t?this.filterController.getValue("startDate"):j.get(t)?.startDate())||"",this.endDate=("custom"===t?this.filterController.getValue("endDate"):j.get(t)?.endDate())||"",this.dialog.show()}static{this.styles=[e`
      :host {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }

      md-dialog {
        max-width: 550px;
        width: calc(100vw - 24px);

        div[inactive] {
          font-size: 12px;
          line-height: 14px;
          opacity: 0.8;
        }

        md-filled-select {
          width: 100%;
          margin-top: 24px;
          --md-filled-select-text-field-container-shape: 16px;
          --md-filled-select-text-field-active-indicator-height: 0;
          --md-filled-select-text-field-error-active-indicator-height: 0;
          --md-filled-select-text-field-hover-active-indicator-height: 0;
          --md-filled-select-text-field-focus-active-indicator-height: 0;
          --md-filled-select-text-field-disabled-active-indicator-height: 0;
        }
      }

      md-input-chip {
        background: var(--md-sys-color-surface-container);
        --md-sys-color-outline: transparent;
      }

      [hidden] {
        display: none !important;
      }
    `]}render(){return a`
      <md-input-chip
        remove-only
        ?hidden=${this.hideTemplateFilter||!this.filterController.getValue("template")||this.isLoading}
        label="${this.template.find(t=>t.Id===Number(this.filterController.getValue("template")))?.Name??""} template"
        @remove=${t=>{t.preventDefault(),this.filterController.setValue("template",null)}}
      >
        <md-icon slot="icon">content_copy</md-icon>
      </md-input-chip>

      <md-input-chip
        remove-only
        ?hidden=${!this.filterController.getValue("dateRange")||"allTime"===this.filterController.getValue("dateRange")}
        label=${I(this.filterController.getValue("dateRange"),this.filterController.getValue("startDate")??null,this.filterController.getValue("endDate")??null,"Sent")}
        @remove=${t=>{t.preventDefault(),this.filterController.setValue("dateRange",null),this.filterController.setValue("startDate",null),this.filterController.setValue("endDate",null)}}
      >
        <md-icon slot="icon">date_range</md-icon>
      </md-input-chip>

      <md-dialog
        @open=${t=>{c(t.target),d(t.target)}}
        @close=${t=>{m(t.target)}}
      >
        <div slot="headline">Filter logs by</div>
        <form slot="content" method="dialog">
          <titanium-date-range-selector
            label="Sent"
            .startDate=${this.startDate}
            .endDate=${this.endDate}
            @change=${t=>{this.startDate=t.target.startDate||"",this.endDate=t.target.endDate||""}}
          ></titanium-date-range-selector>

          <md-filled-select
            ?hidden=${this.hideTemplateFilter}
            label="Templates"
            .value=${this.templateId??""}
            @change=${t=>this.templateId=t.target.value}
          >
            <md-icon slot="leading-icon">content_copy</md-icon>
            <md-select-option></md-select-option>
            ${this.template.map(t=>a`<md-select-option ?selected=${t.Id===Number(this.templateId)} value=${t.Id??""}>
                  <div slot="headline">${t.Name}</div>
                  ${t.IsExpired?a`<div inactive slot="supporting-text">Inactive</div>`:""}
                  <md-icon slot="start">content_copy</md-icon>
                </md-select-option>`)}
          </md-filled-select>
        </form>
        <div slot="actions">
          <md-text-button @click=${()=>this.dialog.close("cancel")}> Close </md-text-button>
          <md-filled-tonal-button
            @click=${()=>{this.hideTemplateFilter||this.filterController.setValue("template",this.templateId||null),this.filterController.setValue("dateRange","allTime"===this.dateRangeSelect.range?null:this.dateRangeSelect.range),this.filterController.setValue("startDate","custom"===this.dateRangeSelect.range&&this.startDate||null),this.filterController.setValue("endDate","custom"===this.dateRangeSelect.range&&this.endDate||null),this.dialog.close("apply")}}
            >Apply</md-filled-tonal-button
          >
        </div>
      </md-dialog>
    `}};l([p("trackLoadingPromise"),g()],Y.prototype,"isLoading",null),l([n({type:Boolean})],Y.prototype,"isActive",null),l([n({type:Object})],Y.prototype,"apiService",null),l([n({type:Boolean,attribute:"hide-template-filter"})],Y.prototype,"hideTemplateFilter",null),l([g()],Y.prototype,"filterController",null),l([g()],Y.prototype,"template",null),l([g()],Y.prototype,"templateId",null),l([g()],Y.prototype,"startDate",null),l([g()],Y.prototype,"endDate",null),l([u("md-dialog")],Y.prototype,"dialog",null),l([u("titanium-date-range-selector")],Y.prototype,"dateRangeSelect",null),Y=l([o("leavitt-email-history-viewer-filled-filter-dialog")],Y);let B=class extends t{#m=!1;get isLoading(){return this.#m}set isLoading(t){this.#m=t}#g=null;get apiService(){return this.#g}set apiService(t){this.#g=t}#S=null;get emailTemplates(){return this.#S}set emailTemplates(t){this.#S=t}#D;get snackbar(){return this.#D}set snackbar(t){this.#D=t}#_;get dialog(){return this.#_}set dialog(t){this.#_=t}#C;async open(){return this.emailTemplates=[],this.dialog.returnValue="",await this.updateComplete,this.dialog.show(),this.emailTemplates=await this.#L(),await new Promise(t=>{this.#C=t})}async#L(){if(!this.apiService)return console.warn("No api service provided"),[];const t=["select=Id,Name,IsExpired,Description","orderby=Name","filter=not IsExpired"];try{const e=this.apiService.getAsync(`EmailTemplates?${t.join("&")}`);this.trackLoadingPromise(e);const i=await e;return i?.entities}catch(t){this.dispatchEvent(new h(t))}return[]}static{this.styles=[v,f,e`
      md-dialog {
        max-width: 750px;
        width: calc(100vw - 24px);

        height: min-content;
        max-height: calc(100vh - 24px);

        scrollbar-color: var(--md-sys-color-surface-container-highest) transparent;
        scrollbar-width: thin;

        main[email-templates] {
          display: block;
          padding-top: 0;

          h2 {
            margin: 24px 0 8px 0;
            font-size: 16px;
            line-height: 18px;
            margin-left: 3px;
          }

          p {
            padding: 8px;
            background-color: var(--md-sys-color-surface-container-highest);
            border-radius: 10px;
            white-space: pre-wrap;
          }

          interpolate-size: allow-keywords;
          transition: all 0.25s;
          @starting-style {
            height: 0px;
          }
        }
      }

      [hidden] {
        display: none !important;
      }
    `]}render(){return a`
      <md-dialog
        @open=${t=>{d(t.target),c(t.target)}}
        @close=${t=>{if("done"===t.target.returnValue||"navigation-close"===t.target.returnValue)return m(t.target),this.snackbar.dismissAll(),this.#C(t.target.returnValue);t.preventDefault()}}
      >
        <div slot="headline">What emails does this tool send?</div>

        ${this.isLoading?i:this.emailTemplates?.length?a`<main slot="content" email-templates>
                  ${b(this.emailTemplates,t=>t.Id,t=>a`<h2>${t.Name}</h2>
                        <p>${t.Description??"No description available"}</p>`)}
                </main>`:a`<main slot="content">No email templates found for this site</main>`}

        <titanium-snackbar-stack slot="content" .eventListenerTarget=${this}></titanium-snackbar-stack>
        <div slot="actions">
          <md-filled-tonal-button autofocus ?disabled=${this.isLoading} @click=${()=>this.dialog.close("done")}
            >Done ${this.isLoading?a`<md-circular-progress slot="icon" indeterminate></md-circular-progress>`:i}
          </md-filled-tonal-button>
        </div>
      </md-dialog>
    `}};l([p("trackLoadingPromise"),g()],B.prototype,"isLoading",null),l([n({type:Object})],B.prototype,"apiService",null),l([g()],B.prototype,"emailTemplates",null),l([u("titanium-snackbar-stack")],B.prototype,"snackbar",null),l([u("md-dialog")],B.prototype,"dialog",null),B=l([o("leavitt-view-email-template-info-dialog")],B);const W=(t,e)=>{const i=t._$AN;if(void 0===i)return!1;for(const t of i)t._$AO?.(e,!1),W(t,e);return!0},q=t=>{let e,i;do{if(void 0===(e=t._$AM))break;i=e._$AN,i.delete(t),t=e}while(0===i?.size)},U=t=>{for(let e;e=t._$AM;t=e){let i=e._$AN;if(void 0===i)e._$AN=i=new Set;else if(i.has(t))break;i.add(t),G(e)}};function V(t){void 0!==this._$AN?(q(this),this._$AM=t,U(this)):this._$AM=t}function H(t,e=!1,i=0){const s=this._$AH,a=this._$AN;if(void 0!==a&&0!==a.size)if(e)if(Array.isArray(s))for(let t=i;t<s.length;t++)W(s[t],!1),q(s[t]);else null!=s&&(W(s,!1),q(s));else W(this,t)}const G=t=>{t.type==x.CHILD&&(t._$AP??=H,t._$AQ??=V)};class Q extends w{constructor(){super(...arguments),this._$AN=void 0}_$AT(t,e,i){super._$AT(t,e,i),U(this),this.isConnected=t._$AU}_$AO(t,e=!0){t!==this.isConnected&&(this.isConnected=t,t?this.reconnected?.():this.disconnected?.()),e&&(W(this,t),q(this))}setValue(t){if(y(this._$Ct))this._$Ct._$AI(t,this);else{const e=[...this._$Ct._$AH];e[this._$Ci]=t,this._$Ct._$AI(e,this,0)}}disconnected(){}reconnected(){}}const X=new WeakMap,J=_(class extends Q{render(t){return i}update(t,[e]){const s=e!==this.G;return s&&this.rt(void 0),(s||this.lt!==this.ct)&&(this.G=e,this.ht=t.options?.host,this.rt(this.ct=t.element)),i}rt(t){if(void 0!==this.G)if(this.isConnected||(t=void 0),"function"==typeof this.G){const e=this.ht??globalThis;let i=X.get(e);void 0===i&&(i=new WeakMap,X.set(e,i)),void 0!==i.get(this.G)&&this.G.call(this.ht,void 0),i.set(this.G,t),void 0!==t&&this.G.call(this.ht,t)}else this.G.value=t}get lt(){return"function"==typeof this.G?X.get(this.ht??globalThis)?.get(this.G):this.G?.value}disconnected(){this.lt===this.ct&&this.rt(void 0)}reconnected(){this.rt(this.ct)}}),K='<meta charset="utf-8"><meta name="color-scheme" content="light only"><base target="_blank">',Z=/^(?:\s|<\?[^>]*>|<!--[\s\S]*?-->)*<!doctype[^>]*>/i;let tt=class extends t{#m=!1;get isLoading(){return this.#m}set isLoading(t){this.#m=t}#g=null;get apiService(){return this.#g}set apiService(t){this.#g=t}#E=null;get emailTemplateLogId(){return this.#E}set emailTemplateLogId(t){this.#E=t}#F=null;get emailTemplateLog(){return this.#F}set emailTemplateLog(t){this.#F=t}#D;get snackbar(){return this.#D}set snackbar(t){this.#D=t}#_;get dialog(){return this.#_}set dialog(t){this.#_=t}#A;get emailFrame(){return this.#A}set emailFrame(t){this.#A=t}#N=new ResizeObserver(()=>this.#j());#I=0;disconnectedCallback(){super.disconnectedCallback(),this.#N.disconnect(),cancelAnimationFrame(this.#I)}updated(t){(t.has("emailTemplateLog")||t.has("isLoading"))&&this.#M()}#M(){cancelAnimationFrame(this.#I);const t=()=>{const e=this.emailFrame;if(!e)return;const i=e.contentDocument;"about:srcdoc"!==i?.URL||"loading"===i.readyState?this.#I=requestAnimationFrame(t):this.#j()};this.#I=requestAnimationFrame(t)}#j(){const t=this.emailFrame,e=t?.contentDocument;if(!t||!e?.documentElement)return;const i=Math.max(e.documentElement.getBoundingClientRect().height,e.body?.scrollHeight??0),s=Math.max(0,t.clientHeight-e.documentElement.clientHeight);t.style.height=`${Math.ceil(i+s)}px`}#C;async open(t){return this.emailTemplateLogId=t,this.emailTemplateLog=null,this.dialog.returnValue="",await this.updateComplete,this.dialog.show(),this.emailTemplateLog=await this.#R(t),await new Promise(t=>{this.#C=t})}async#R(t){if(!this.apiService)return console.warn("No api service provided"),null;const e=[];try{const i=this.apiService.getAsync(`EmailTemplateLogs(${t})?${e.join("&")}`);this.trackLoadingPromise(i);const s=await i;return s?.entity}catch(t){this.dispatchEvent(new h(t))}return null}static{this.styles=[f,e`
      md-dialog {
        max-width: 750px;
        width: calc(100vw - 24px);

        height: min-content;
        max-height: calc(100vh - 24px);

        scrollbar-color: var(--md-sys-color-surface-container-highest) transparent;
        scrollbar-width: thin;

        main[email-body] {
          margin: 12px 24px;
          border: 1px solid var(--md-sys-color-outline-variant);
          border-radius: 12px;
          overflow: hidden;

          interpolate-size: allow-keywords;
          transition: all 0.25s;
          @starting-style {
            height: 0px;
          }

          iframe {
            display: block;
            width: 100%;
            height: 150px;
            border: none;
            /* Match the email document's light scheme so the frame paints an opaque white canvas in dark mode */
            color-scheme: light;
            background-color: #fff;
          }
        }
      }

      [hidden] {
        display: none !important;
      }
    `]}render(){return a`
      <md-dialog
        @open=${t=>{d(t.target),c(t.target)}}
        @close=${t=>{if("done"===t.target.returnValue||"navigation-close"===t.target.returnValue)return m(t.target),this.snackbar.dismissAll(),this.#C(t.target.returnValue);t.preventDefault()}}
      >
        <div slot="headline">Email log</div>

        ${this.isLoading?a`<main slot="content">Loading...</main>`:this.emailTemplateLog?a`<main slot="content" email-body>
                  <iframe
                    title="Email body"
                    ${J(t=>t?.setAttribute("sandbox","allow-same-origin allow-popups allow-popups-to-escape-sandbox"))}
                    referrerpolicy="no-referrer"
                    .srcdoc=${function(t){const e=t.match(Z)?.[0];return e?e+K+t.slice(e.length):"<!DOCTYPE html>"+K+t}(this.emailTemplateLog?.EmailBody??"")}
                    @load=${t=>{cancelAnimationFrame(this.#I),this.#N.disconnect(),this.#N.observe(t.target),this.#j()}}
                  ></iframe>
                </main>`:a`<main slot="content">No email template log found</main>`}

        <titanium-snackbar-stack slot="content" .eventListenerTarget=${this}></titanium-snackbar-stack>
        <div slot="actions">
          <md-filled-tonal-button autofocus ?disabled=${this.isLoading} @click=${()=>this.dialog.close("done")}
            >Done ${this.isLoading?a`<md-circular-progress slot="icon" indeterminate></md-circular-progress>`:i}
          </md-filled-tonal-button>
        </div>
      </md-dialog>
    `}};l([p("trackLoadingPromise"),g()],tt.prototype,"isLoading",null),l([n({type:Object})],tt.prototype,"apiService",null),l([g()],tt.prototype,"emailTemplateLogId",null),l([g()],tt.prototype,"emailTemplateLog",null),l([u("titanium-snackbar-stack")],tt.prototype,"snackbar",null),l([u("md-dialog")],tt.prototype,"dialog",null),l([u("iframe")],tt.prototype,"emailFrame",null),tt=l([o("leavitt-view-sent-email-dialog")],tt);class et{constructor(t,e,i=null){this.key=t,this.oDataFilter=e,this.value=i}getOdataFilter(){return null===this.value?null:this.oDataFilter(this.value)}}class it{#O=new Map;#P=[];#z;get path(){return this.#z}set path(t){this.#z=t}subscribeToFilterChange(t){this.#P.push(t)}unsubscribeFromFilterChange(t){this.#P=this.#P.filter(e=>e!=t)}#Y(){this.#P.forEach(t=>t())}constructor(t){this.path=t,window.navigation?.addEventListener("currententrychange",()=>{const t=function(t){if(t instanceof RegExp)return{keys:!1,pattern:t};var e,i,s,a,l=[],n="",r=t.split("/");for(r[0]||r.shift();s=r.shift();)"*"===(e=s[0])?(l.push(e),n+="?"===s[1]?"(?:/(.*))?":"/(.*)"):":"===e?(i=s.indexOf("?",1),a=s.indexOf(".",1),l.push(s.substring(1,~i?i:~a?a:s.length)),n+=~i&&!~a?"(?:/([^/]+?))?":"/([^/]+?)",~a&&(n+=(~i?"?":"")+"\\"+s.substring(a))):n+="/"+s;return{keys:l,pattern:new RegExp("^"+n+"/?$","i")}}(this.path);t.pattern.test(window.location.pathname)&&this.loadFromQueryString()})}loadFromQueryString(){const t=new URLSearchParams(location.search);let e=!1;return this.#O.forEach(i=>{let s=null;t.has(i.key)&&(s=t.get(i.key)),i.value!==s&&(i.value=s,e=!0)}),e&&this.#Y(),e}get filters(){return Array.from(this.#O.values())}getActiveFilterOdata(){const t=[];return this.filters.forEach(e=>{const i=e.getOdataFilter();i&&t.push(i)}),t}setValue(t,e){if(this.#O.has(t)){const i=this.#O.get(t);i&&i?.value!==e&&(i.value=e,this.#B())}}getValue(t){if(!this.#O.has(t))return null;const e=this.#O.get(t);return e?.value}setFilter(t,e,i=null){this.#O.set(t,new et(t,e,i))}getFilter(t){return this.#O.get(t)}#W;#B(){clearTimeout(this.#W),this.#q(),this.#W=window.setTimeout(()=>{this.#Y()},50)}#q(){const t=new URLSearchParams(location.search);this.#O.forEach(e=>{void 0!==e.value&&null!==e.value?t.set(e.key,String(e.value)):t.has(e.key)&&t.delete(e.key)});const e=`${location.pathname}?${t}`;window.history.replaceState({path:e},"",e)}}class st{#U;#V;#H;#G;#Q;#X;#J;get disabled(){return this.#J}set disabled(t){this.#J=t,this.#H&&(this.#H.disabled=t)}constructor(t,e,i){if(this.#H=null,this.#Q=!1,this.#X=null,this.#J=!1,this.searchTerm="",this.#K=()=>{this.searchTerm=this.#H.value,this.#U.requestUpdate(),this.#V()},this.#U=t,this.#G=i.placeholder,this.#J=i.disabled??!1,0!==i.debounceDelay){const t=new R(()=>this.#U.isActive?i.onSearch():Promise.resolve(),i.debounceDelay);this.#V=()=>t.debounce()}else this.#V=()=>{this.#U.isActive&&i.onSearch()};new $(t,{context:e,subscribe:!0,callback:t=>this.#Z(t)}),t.addController(this)}#Z(t){this.#H=t,this.#U.isActive&&this.#tt()}#tt(){this.#et(),this.#H&&(this.#X=new AbortController,this.#H.addEventListener("input",this.#K,{signal:this.#X.signal}),this.#H.value=this.searchTerm,this.#H.placeholder=this.#G,this.#H.disabled=this.#J)}#et(){this.#X?.abort(),this.#X=null}#K;clearSearch(){this.searchTerm="",this.#H&&(this.#H.value=""),this.#U.requestUpdate()}hostUpdated(){const t=this.#U.isActive;t&&!this.#Q?this.#tt():!t&&this.#Q&&this.#et(),this.#Q=t}hostDisconnected(){this.#et(),this.#H=null,this.#Q=!1}}let at=class extends t{#m=!1;get isLoading(){return this.#m}set isLoading(t){this.#m=t}#p=!1;get isActive(){return this.#p}set isActive(t){this.#p=t}#g=null;get apiService(){return this.#g}set apiService(t){this.#g=t}#z="";get path(){return this.#z}set path(t){this.#z=t}#it;get siteSearchTextFieldContext(){return this.#it}set siteSearchTextFieldContext(t){this.#it=t}#st="EmailTemplateLogs";get apiControllerName(){return this.#st}set apiControllerName(t){this.#st=t}#u=!1;get hideTemplateFilter(){return this.#u}set hideTemplateFilter(t){this.#u=t}#at=[];get items(){return this.#at}set items(t){this.#at=t}#lt=[];get selected(){return this.#lt}set selected(t){this.#lt=t}#nt={uniqueKey:t=>t.Id?.toString()??"",itemMetaData:[{key:"SentDate",friendlyName:"Sent",render:t=>a`<div>
            ${t.SentDate?a`${O(t.SentDate).format("MMM D, YYYY")}<br /><span time>${O(t.SentDate).format("h:mm A")}</span>`:"-"}
          </div>`,width:"150px",defaultSort:{direction:"desc",position:1}},{key:"Subject",friendlyName:"Subject",render:t=>a`${t.Subject??"-"}`,width:"200px"},{key:"Recipients",friendlyName:"Recipients",render:t=>a`${this.renderRecipients(t.Recipients??null)}`,csvValue:t=>t.Recipients??"",width:"150px"},{key:"EmailTemplate",friendlyName:"Email template",getSortExpression:()=>"EmailTemplate/Name",render:t=>a`<div>${t.EmailTemplate?.Name}</div>
            ${t.EmailTemplate?.IsExpired?a`<div inactive>Inactive</div>`:""}`,csvValue:t=>t.EmailTemplate?.Name??"",width:"150px"},{key:"Bool1",friendlyName:"Preview",disableSort:!0,render:t=>a`<md-filled-tonal-icon-button @click=${()=>this.viewDialog?.open?.(t?.Id??0)}><md-icon>pageview</md-icon></md-filled-tonal-icon-button>`,omitFromCsv:!0,width:"60px"}]};get tableMetaData(){return this.#nt}set tableMetaData(t){this.#nt=t}#rt=0;get resultTotal(){return this.#rt}set resultTotal(t){this.#rt=t}#v;get filterController(){return this.#v}set filterController(t){this.#v=t}#ot;get dataTable(){return this.#ot}set dataTable(t){this.#ot=t}#ht;get filterDialog(){return this.#ht}set filterDialog(t){this.#ht=t}#ct;get pageControl(){return this.#ct}set pageControl(t){this.#ct=t}#dt;get mainContentContainer(){return this.#dt}set mainContentContainer(t){this.#dt=t}#mt;get viewDialog(){return this.#mt}set viewDialog(t){this.#mt=t}#pt;get viewEmailTemplateInfoDialog(){return this.#pt}set viewEmailTemplateInfoDialog(t){this.#pt=t}constructor(){super(),this.filterController=new it(""),this.filterController.setFilter("dateRange",()=>""),this.filterController.setFilter("startDate",()=>""),this.filterController.setFilter("endDate",()=>""),this.filterController.setFilter("template",t=>`EmailTemplateId eq ${t}`),this.filterController.subscribeToFilterChange(async()=>{this.isActive&&(this.pageControl&&(this.pageControl.page=0),this.#gt())}),this.filterController.loadFromQueryString()}willUpdate(t){t.has("hideTemplateFilter")&&this.hideTemplateFilter&&(this.tableMetaData={...this.tableMetaData,itemMetaData:this.tableMetaData.itemMetaData.filter(t=>"EmailTemplate"!==t.key)})}async updated(t){this.isActive&&(t.has("isActive")||t.has("apiControllerName"))&&(await(this.mainContentContainer?.updateComplete),this.#gt()),t.has("path")&&(this.filterController.path=this.path)}firstUpdated(){if(this.searchController=new st(this,this.siteSearchTextFieldContext,{placeholder:"Search by subject or recipient",onSearch:()=>(this.pageControl&&(this.pageControl.page=0),this.#gt())}),T){const t=this.tableMetaData.itemMetaData.length-1;this.tableMetaData.itemMetaData.splice(t,0,{key:"IsTestMessage",friendlyName:"Test",getSortExpression:()=>"IsTestMessage",render:t=>a`<div>${t.IsTestMessage?"Yes":"No"}</div>`,csvValue:t=>t.IsTestMessage?"Yes":"No",width:"50px"})}}async#gt(){const{items:t,odataCount:e}=await this.#ut(this.searchController?.searchTerm??null);this.items=t,this.resultTotal=e}renderRecipients(t,e=1){const i=t?.split(",").filter(t=>!!t).map(t=>t.trim()).reverse()??[];return i?.length>e?a`${b(i.slice(0,e),t=>t,t=>a`${t} <br />`)} <span more> ${i.length-e} more... </span>`:b(i,t=>t,t=>a`${t} <br />`)}async#ut(t){let e=[];const i=M(t||""),s=i.map(t=>`(contains(Subject, '${t}') or contains(Recipients, '${t}'))`).join(" and ");i.length>0&&e.push(`${s}`);const a=this.filterController.getValue("dateRange"),l="custom"===a?this.filterController.getValue("startDate"):j.get(a)?.startDate(),n="custom"===a?this.filterController.getValue("endDate"):j.get(a)?.endDate();l&&e.push(`SentDate ge ${O(l).format("YYYY-MM-DD")}`),n&&e.push(`SentDate le ${O(n).format("YYYY-MM-DD")}`),e=[...e,...this.filterController.getActiveFilterOdata()];const r=["select=Id,Recipients,SentDate,Subject"+(T?",IsTestMessage":""),"expand=EmailTemplate(select=Id,Name,IsExpired)",`top=${this.pageControl?.take}`,"skip="+(this.pageControl?.take??0)*(this.pageControl?.page??0),"count=true"],o=this.dataTable.sort.map(t=>`${this.tableMetaData.itemMetaData.find(e=>e.key===t.key)?.getSortExpression?.()??t.key} ${t.direction}`).join(", ");o&&r.push(`orderby=${o}`),T||e.push("IsTestMessage eq false"),e.length>0&&r.push(`filter=${e.join(" and ")}`);try{if(!this.apiService)throw new Error("No api service provided");const t=this.apiService?.getAsync(`${this.apiControllerName}/?${r.join("&")}`);this.trackLoadingPromise(t),this.dataTable.trackLoadingPromise(t),this.dispatchEvent(new k(t));const e=await t;return{items:e.toList(),odataCount:e.odataCount}}catch(t){this.dispatchEvent(new h(t,{autoHide:7500}))}return{items:[],odataCount:0}}static{this.styles=[N,S,D,e`
      :host {
        display: grid;
      }

      main {
        display: grid;
        grid:
          'header'
          'table' 1fr
          'footer';

        overflow: hidden;
      }

      md-text-button {
        text-wrap: auto;
      }

      titanium-data-table-core {
        grid-area: table;
      }
    `]}render(){return a`
      <leavitt-app-main-content-container .pendingStateElement=${this}>
        <main>
          <leavitt-app-navigation-header level1Text="Email history">
            <md-icon-button slot="trailing" @click=${async()=>this.filterDialog.open()}>
              <md-icon>filter_list</md-icon>
            </md-icon-button>

            <md-icon-button slot="trailing" @click=${async()=>this.#gt()}>
              <md-icon>refresh</md-icon>
            </md-icon-button>

            <titanium-data-table-action-bar slot="footer" .selected=${this.selected}>
              <leavitt-email-history-viewer-filled-filter-dialog
                .apiService=${this.apiService}
                .isActive=${this.isActive}
                ?hide-template-filter=${this.hideTemplateFilter}
                slot="filters"
                .filterController=${this.filterController}
              ></leavitt-email-history-viewer-filled-filter-dialog>
            </titanium-data-table-action-bar>
          </leavitt-app-navigation-header>

          <titanium-data-table-core
            selection-mode="none"
            sticky-header
            .items=${this.items}
            .tableMetaData=${this.tableMetaData}
            .selected=${this.selected}
            @selected-changed=${t=>this.selected=[...t.target.selected]}
            @sort-changed=${()=>{this.pageControl&&(this.pageControl.page=0),this.#gt()}}
            local-storage-key=${this.hideTemplateFilter?"email-history-list-preferences-no-template":"email-history-list-preferences"}
            .supplementalItemStyles=${e`
              [inactive],
              span[time],
              span[more] {
                font-size: 12px;
                line-height: 14px;
                opacity: 0.8;
              }

              md-filled-tonal-icon-button {
                --md-filled-tonal-icon-button-container-height: 32px;
                --md-filled-tonal-icon-button-icon-size: 21px;
              }
            `}
          >
          </titanium-data-table-core>
          <leavitt-app-navigation-footer max-width="initial" .scrollableParent=${this.dataTable}>
            <titanium-page-control
              slot="leading"
              ?disabled=${this.isLoading}
              .count=${this.resultTotal}
              .pageSizes=${[25,50,100,200]}
              local-storage-key="email-history-list-user-take"
              @action=${()=>this.#gt()}
            ></titanium-page-control>

            <md-text-button slot="trailing" @click=${()=>this.viewEmailTemplateInfoDialog?.open()}>
              <md-icon slot="icon">chat_info</md-icon>
              <span>What emails does this tool send?</span>
            </md-text-button>
          </leavitt-app-navigation-footer>
        </main>
      </leavitt-app-main-content-container>
      <leavitt-view-sent-email-filled-dialog .apiService=${this.apiService}></leavitt-view-sent-email-filled-dialog>
      <leavitt-view-sent-email-dialog .apiService=${this.apiService}></leavitt-view-sent-email-dialog>
      <leavitt-view-email-template-info-dialog .apiService=${this.apiService}></leavitt-view-email-template-info-dialog>
    `}};l([p("trackLoadingPromise"),g()],at.prototype,"isLoading",null),l([n({type:Boolean})],at.prototype,"isActive",null),l([n({type:Object})],at.prototype,"apiService",null),l([n({type:String})],at.prototype,"path",null),l([n({type:Object})],at.prototype,"siteSearchTextFieldContext",null),l([n({type:String})],at.prototype,"apiControllerName",null),l([n({type:Boolean,attribute:"hide-template-filter"})],at.prototype,"hideTemplateFilter",null),l([g()],at.prototype,"items",null),l([g()],at.prototype,"selected",null),l([g()],at.prototype,"tableMetaData",null),l([g()],at.prototype,"resultTotal",null),l([g()],at.prototype,"filterController",null),l([u("titanium-data-table-core")],at.prototype,"dataTable",null),l([u("leavitt-email-history-viewer-filled-filter-dialog")],at.prototype,"filterDialog",null),l([u("titanium-page-control")],at.prototype,"pageControl",null),l([u("leavitt-app-main-content-container")],at.prototype,"mainContentContainer",null),l([u("leavitt-view-sent-email-dialog")],at.prototype,"viewDialog",null),l([u("leavitt-view-email-template-info-dialog")],at.prototype,"viewEmailTemplateInfoDialog",null),at=l([o("leavitt-email-history-viewer-filled")],at);let lt=class extends(C(t)){constructor(){super(...arguments),this.isActive=!0,this.#vt=new E(this)}#ft;get viewer(){return this.#ft}set viewer(t){this.#ft=t}#vt;get searchController(){return this.viewer?.searchController??null}connectedCallback(){super.connectedCallback(),P.addHeader("X-LGAppName","LeavittLegendsAdmin")}disconnectedCallback(){super.disconnectedCallback(),"LeavittLegendsAdmin"===P.headers["X-LGAppName"]&&P.addHeader("X-LGAppName","Testing")}static{this.styles=[F,e`
      div[row] {
        display: grid;
        gap: 12px;
      }
    `]}render(){return a`
      <leavitt-app-main-content-container .pendingStateElement=${this}>
        <main>
          <leavitt-app-navigation-header level1Text="Leavitt email history viewer" level1Href="/leavitt-email-history-viewer" sticky-top>
          </leavitt-app-navigation-header>

          <leavitt-app-width-limiter max-width="1000px">
            <story-header name="Leavitt Email History Viewer Filled" className="LeavittEmailHistoryViewerFilled" requires-auth></story-header>

            ${this.#vt.identity?a`
                    <div>
                      <h1>Default</h1>
                      <div row>
                        <leavitt-email-history-viewer-filled
                          isActive
                          .siteSearchTextFieldContext=${L}
                          .apiService=${P}
                          .path=${"/leavitt-email-history-viewer"}
                        ></leavitt-email-history-viewer-filled>
                      </div>

                      <h1>Hide template filter</h1>
                      <p>The template chip, dialog select, and Email template column are hidden. <code>?template=</code> still filters the list.</p>
                      <div row>
                        <leavitt-email-history-viewer-filled
                          isActive
                          hide-template-filter
                          .siteSearchTextFieldContext=${L}
                          .apiService=${P}
                          .path=${"/leavitt-email-history-viewer"}
                        ></leavitt-email-history-viewer-filled>
                      </div>
                    </div>
                  `:i}

            <api-docs src="./custom-elements.json" selected="leavitt-email-history-viewer-filled"></api-docs>
          </leavitt-app-width-limiter>
        </main>
      </leavitt-app-main-content-container>
    `}};l([u("leavitt-email-history-viewer-filled")],lt.prototype,"viewer",null),lt=l([o("leavitt-email-history-viewer-demo")],lt);export{lt as LeavittEmailHistoryViewerDemo};
