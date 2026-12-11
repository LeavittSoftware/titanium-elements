import{i as a,b as t,A as e,U as i,c as s,M as l,_ as p,r as o,t as r}from"./fWUHMMPi.js";import{S as n}from"./CznQKujT.js";import"./B86_572R.js";import"./eS_vd8tu.js";function c(a,t,e){return`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="10" fill="${a}"/>${{circle:`<circle cx="24" cy="24" r="11" fill="${t}"/>`,square:`<rect x="14" y="14" width="20" height="20" rx="3" fill="${t}"/>`,triangle:`<path d="M24 12 37 35H11Z" fill="${t}"/>`,diamond:`<path d="M24 10 38 24 24 38 10 24Z" fill="${t}"/>`,bars:`<rect x="12" y="14" width="24" height="5" rx="2" fill="${t}"/><rect x="12" y="22" width="18" height="5" rx="2" fill="${t}"/><rect x="12" y="30" width="22" height="5" rx="2" fill="${t}"/>`}[e]}</svg>`)}`}function h(a,t,e,i=null){return{Id:a,Label:t,AppName:"bookmark",LinkUrl:`https://leavitt.okta.com/home/bookmark/${a}/2557`,LogoUrl:i,SortOrder:e}}function d(a,t,e=null){return{Id:a,Name:t,Description:e,Url:`https://${t.toLowerCase().replace(/[^a-z]/g,"")}.leavitt.com`,Logo:null}}const f={OktaApps:[h("0oa1","Outlook",1,c("#0a64ad","#ffffff","square")),h("0oa2","Workday",2,c("#f5a623","#ffffff","circle")),h("0oa3","MyHome",3,c("#09429d","#ffffff","diamond")),h("0oa4","Zoom",4,c("#2d8cff","#ffffff","circle")),h("0oa5","Box",5,c("#0061d5","#ffffff","square")),h("0oa6","Adobe Acrobat",6,c("#e8261c","#ffffff","triangle")),h("0oa7","Slack",7,c("#4a154b","#ffffff","bars")),h("0oa8","DocuSign",8,null)],Applications:[d(1,"Academy","Courses and certifications"),d(2,"My Home","News, people and tools"),d(3,"Company Manager","Agencies, locations and partners"),d(4,"Directory","Find anyone at Leavitt"),d(5,"Expenses"),d(6,"Cross Sell"),d(7,"Leavitt Life")],OktaAppsUnavailable:!1},w=["Agency","Benefits","Claims","Client","Commission","Compliance","Data","Document","Forms","Lease","Market","Policy","Quote","Renewal","Report","Risk"],m={OktaApps:f.OktaApps,Applications:Array.from({length:72},(a,t)=>d(100+t,`${w[t%w.length]} ${["Portal","Manager","Tracker","Center","Hub"][t%5]}${t>=40?` ${t}`:""}`))},v={OktaApps:[h("0oa9","Benefitpoint Commission Statement Reconciliation",1),h("0oa10","X",2)],Applications:[d(20,"Carrier Appointments and Licensing Administration"),d(21,"Supercalifragilisticexpialidocious"),d(22,"Café Délicieux")]},u=async()=>(await l(600),f),g=async()=>(await l(600),m),A=async()=>(await l(3e3),f),b=async()=>{throw await l(800),new Error("Mock: the request failed")},k=async()=>(await l(600),{Applications:f.Applications,OktaApps:[],OktaAppsUnavailable:!0}),y=async()=>(await l(600),{Applications:[],OktaApps:[],OktaAppsUnavailable:!1}),$=async()=>(await l(600),v);let x=class extends a{#a=null;get lastLaunch(){return this.#a}set lastLaunch(a){this.#a=a}static{this.styles=[n,t`
      switcher-row {
        display: flex;
        flex-wrap: wrap;
        gap: 16px 24px;
      }

      switcher-row > label {
        display: grid;
        justify-items: start;
        gap: 8px;
        font-size: 13px;
        line-height: 18px;
        color: var(--md-sys-color-on-surface-variant);
      }

      p[launch] {
        margin: 16px 0 0;
      }
    `]}#t=a=>{const t=a.detail;this.lastLaunch=`${t.name} (${t.source}) → ${t.href}`};#e=a=>{a.composedPath().some(a=>a instanceof HTMLAnchorElement&&a.matches('[part~="tile"]'))&&a.preventDefault()};render(){return s`
      <leavitt-app-main-content-container .pendingStateElement=${this}>
        <main>
          <leavitt-app-navigation-header level1Text="App switcher" level1Href="/leavitt-app-switcher" sticky-top></leavitt-app-navigation-header>

          <leavitt-app-width-limiter max-width="1000px">
            <story-header name="App switcher" className="LeavittAppSwitcher" requires-auth></story-header>

            <div>
              <h1>Your apps</h1>
              <p>
                Your own Leavitt and Okta apps from api4's <code>GetMyApplications()</code> (devapi4 here). Nothing loads until you hover, focus or click the
                button. The same switcher sits in this site's toolbar.
              </p>
              ${i.identity?s`<leavitt-app-switcher .userManager=${i} @app-switcher-launch=${this.#t}></leavitt-app-switcher>`:s`<p>Sign in to see your own apps.</p>`}
            </div>

            <div>
              <h1>Mock data</h1>
              <p>
                Each button loads made-up data through <code>loadApps</code>. "Okta and Leavitt" has 8 Okta apps (the first 5 lead, in dashboard order) and 7
                Leavitt apps; Okta's "MyHome" and Leavitt's "My Home" become one tile with the direct link. Mock tiles report what they would open below instead
                of navigating.
              </p>
              <switcher-row @app-switcher-launch=${this.#t} @click=${this.#e}>
                <label>Okta and Leavitt<leavitt-app-switcher .loadApps=${u}></leavitt-app-switcher></label>
                <label>80 apps<leavitt-app-switcher .loadApps=${g}></leavitt-app-switcher></label>
                <label>Slow (3 s)<leavitt-app-switcher .loadApps=${A}></leavitt-app-switcher></label>
                <label>Error<leavitt-app-switcher .loadApps=${b}></leavitt-app-switcher></label>
                <label>Okta unavailable<leavitt-app-switcher .loadApps=${k}></leavitt-app-switcher></label>
                <label>No apps<leavitt-app-switcher .loadApps=${y}></leavitt-app-switcher></label>
                <label>Long names<leavitt-app-switcher .loadApps=${$}></leavitt-app-switcher></label>
              </switcher-row>
              ${this.lastLaunch?s`<p launch>Last opened: ${this.lastLaunch}</p>`:e}
            </div>

            <api-docs src="./custom-elements.json" selected="leavitt-app-switcher"></api-docs>
          </leavitt-app-width-limiter>
        </main>
      </leavitt-app-main-content-container>
    `}};p([o()],x.prototype,"lastLaunch",null),x=p([r("leavitt-app-switcher-demo")],x);export{x as LeavittAppSwitcherDemo};
