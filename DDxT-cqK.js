import{i as e,U as t,c as i,_ as a,t as r}from"./fWUHMMPi.js";import{S as o}from"./CznQKujT.js";import"./B86_572R.js";import"./eS_vd8tu.js";let s=class extends e{static{this.styles=[o]}render(){return i`
      <leavitt-app-main-content-container .pendingStateElement=${this}>
        <main>
          <leavitt-app-navigation-header level1Text="Profile picture menu" level1Href="/profile-picture-menu" sticky-top> </leavitt-app-navigation-header>

          <leavitt-app-width-limiter max-width="1000px">
            <story-header name="Profile Picture Menu" className="ProfilePictureMenu"></story-header>

            <div>
              <h1>Default</h1>
              <profile-picture-menu
                .userManager=${t}
                name="Testboii Testeri"
                email="testboi-tester@leavitt.com"
                company="Kasey Quality Assurance Inc."
              ></profile-picture-menu>
            </div>

            <div>
              <h1>Theme toggle</h1>
              <p>
                <code>theme-toggle</code> puts a light / dark switch in place of the <strong>Leavitt apps</strong> button, for a site that shows
                <code>leavitt-app-switcher</code> beside the menu instead of its own toolbar theme button.
              </p>
              <profile-picture-menu
                theme-toggle
                .userManager=${t}
                name="Testboii Testeri"
                email="testboi-tester@leavitt.com"
                company="Kasey Quality Assurance Inc."
              ></profile-picture-menu>
            </div>

            <api-docs src="./custom-elements.json" selected="profile-picture-menu"></api-docs>
          </leavitt-app-width-limiter>
        </main>
      </leavitt-app-main-content-container>
    `}};s=a([r("profile-picture-menu-demo")],s);export{s as ProfilePictureMenuDemo};
