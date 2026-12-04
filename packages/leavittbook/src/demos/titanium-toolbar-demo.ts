import '../shared/story-header';

import '@leavittsoftware/web/leavitt/app/app-main-content-container';
import '@leavittsoftware/web/leavitt/app/app-navigation-header';
import '@leavittsoftware/web/leavitt/app/app-width-limiter';
import '@leavittsoftware/web/leavitt/profile-picture/profile-picture';
import '@leavittsoftware/web/titanium/search-input/filled-search-input';
import '@leavittsoftware/web/titanium/toolbar/toolbar';
import '@material/web/divider/divider';
import '@material/web/icon/icon';
import '@material/web/iconbutton/icon-button';
import '@material/web/iconbutton/outlined-icon-button';
import '@api-viewer/docs';

import { css, html, LitElement } from 'lit';
import { customElement } from 'lit/decorators.js';
import { ThemePreference } from '@leavittsoftware/web/leavitt/theme/theme-preference';

import StoryStyles from '../styles/story-styles';

const shellExample = `import { appShellStyles } from '@leavittsoftware/web/leavitt/app/styles/app-shell-styles';
import { MainMenuController } from '@leavittsoftware/web/leavitt/app/main-menu-controller';

static styles = [appShellStyles, myAppStyles];

#mainMenu = new MainMenuController(this, { drawer: () => this.drawer, onPositionChange: (p) => (this.mainMenuPosition = p) });

<titanium-toolbar>
  <md-icon-button hamburger @click=\${() => this.#mainMenu.toggle()}><md-icon>menu</md-icon></md-icon-button>
  <a home-link href="/"><!-- the site's own logo image --></a>
  <titanium-filled-search-input></titanium-filled-search-input>
  <page-actions>
    <md-outlined-icon-button><md-icon>dark_mode</md-icon></md-outlined-icon-button>
    <profile-picture-menu size="40"></profile-picture-menu>
  </page-actions>
</titanium-toolbar>`;

@customElement('titanium-toolbar-demo')
export class TitaniumToolbarDemo extends ThemePreference(LitElement) {
  static styles = [
    StoryStyles,
    css`
      /* titanium-toolbar is position: fixed at the top of the page; here it sits in the section, laid out the way
         appShellStyles lays out the shell's toolbar. */
      titanium-toolbar {
        position: relative;
        display: grid;
        grid: 'main-menu-button logo search-input page-actions' / auto auto minmax(0, 480px) 1fr;
        align-items: center;
        gap: 0 12px;
        height: 64px;
        padding: 0 16px 0 4px;
        border-radius: 12px;
        background-color: var(--leavitt-background-color);

        /* Like LeavittBook's own home link (my-app-styles): the logo color, blue in light and white in dark. */
        a[home-link] {
          grid-area: logo;
          margin-right: 24px;
          font-family: var(--leavitt-brand-heading-font-family, 'Manrope', sans-serif);
          font-weight: 700;
          font-size: 22px;
          line-height: 28px;
          letter-spacing: -0.04em;
          color: var(--leavitt-brand-logo);
          text-decoration: none;
          white-space: nowrap;
        }

        titanium-filled-search-input {
          grid-area: search-input;
          --md-filled-text-field-container-color: var(--leavitt-content-background-color);
        }

        page-actions {
          grid-area: page-actions;
          justify-self: end;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        md-outlined-icon-button {
          --md-outlined-icon-button-container-width: 40px;
          --md-outlined-icon-button-container-height: 40px;
          --md-outlined-icon-button-container-shape: var(--leavitt-control-shape);
          --md-outlined-icon-button-outline-color: var(--md-sys-color-outline-variant);
          --md-outlined-icon-button-icon-color: var(--md-sys-color-on-surface);
        }
      }

      pre {
        margin: 0;
        padding: 16px;
        /* Wrap long lines rather than widen the section. */
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        border-radius: 12px;
        background: var(--md-sys-color-surface-container);
        font-family: 'Fira Code', monospace;
        font-size: 13px;
        line-height: 20px;
      }
    `,
  ];

  render() {
    return html`
      <leavitt-app-main-content-container .pendingStateElement=${this}>
        <main>
          <leavitt-app-navigation-header level1Text="Titanium toolbar" level1Href="/titanium-toolbar" sticky-top> </leavitt-app-navigation-header>

          <leavitt-app-width-limiter max-width="1000px">
            <story-header name="Titanium toolbar" className="TitaniumToolbar"></story-header>

            <div>
              <h1>Toolbar</h1>
              <p>
                The hamburger, the site's home link, the search box and the page actions, on the page background. LeavittBook's own toolbar at the top of this
                page is the live example, with the menu animation and phone layout.
              </p>
              <titanium-toolbar>
                <md-icon-button hamburger title="Menu"><md-icon>menu</md-icon></md-icon-button>
                <a home-link href="/titanium-toolbar" title="Back to home">Site name</a>
                <titanium-filled-search-input placeholder="Search"></titanium-filled-search-input>
                <page-actions>
                  <md-outlined-icon-button title="Switch to ${this.themePreference === 'light' ? 'dark' : 'light'} theme">
                    <md-icon>${this.themePreference === 'light' ? 'dark_mode' : 'light_mode'}</md-icon>
                  </md-outlined-icon-button>
                  <profile-picture size="40"></profile-picture>
                </page-actions>
              </titanium-toolbar>
            </div>

            <div>
              <h1>In an app shell</h1>
              <p>
                Use <code>appShellStyles</code> and <code>MainMenuController</code> from <code>leavitt/app</code> rather than styling the toolbar yourself: they
                size and place everything in it and switch the menu between full, slim and the phone drawer.
              </p>
              <pre><code>${shellExample}</code></pre>
            </div>

            <api-docs src="./custom-elements.json" selected="titanium-toolbar"></api-docs>
          </leavitt-app-width-limiter>
        </main>
      </leavitt-app-main-content-container>
    `;
  }
}
