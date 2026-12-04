import '../shared/story-header';

import '@leavittsoftware/web/leavitt/app/app-main-content-container';
import '@leavittsoftware/web/leavitt/app/app-navigation-header';
import '@leavittsoftware/web/leavitt/app/app-width-limiter';
import '@api-viewer/docs';
import '@material/web/button/filled-tonal-button';
import '@leavittsoftware/web/leavitt/company-select/company-select';

import { css, html, LitElement, nothing } from 'lit';
import { customElement, query, state } from 'lit/decorators.js';
import { LeavittCompanySelect } from '@leavittsoftware/web/leavitt/company-select/company-select';
import { DOMEvent } from '@leavittsoftware/web/titanium/types/dom-event';
import { Company } from '@leavittsoftware/lg-core-typescript';
import { getCompanyMarkUrl } from '@leavittsoftware/web/titanium/helpers/get-company-mark-url';
import { ThemePreference } from '@leavittsoftware/web/leavitt/theme/theme-preference';

import api4UserService from '../services/api4-user-service';
import StoryStyles from '../styles/story-styles';
import { AuthIdentityController } from '../services/auth-identity-controller';

@customElement('leavitt-company-select-demo')
export class LeavittCompanySelectDemo extends ThemePreference(LitElement) {
  @state() private accessor disableMenuOpenOnFocus: boolean = false;
  @query('leavitt-company-select[methods-demo]') protected accessor methodsSelect!: LeavittCompanySelect;

  #auth = new AuthIdentityController(this);

  static styles = [
    StoryStyles,
    css`
      /* Equal columns, so a field with a picture or suffix text is as wide as the rest. */
      leavitt-app-width-limiter div:not([slot]) item-row {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(272px, 1fr));
        align-items: start;
      }
    `,
  ];

  render() {
    return html`
      <leavitt-app-main-content-container .pendingStateElement=${this}>
        <main>
          <leavitt-app-navigation-header level1Text="Leavitt company select" level1Href="/leavitt-company-select" sticky-top> </leavitt-app-navigation-header>

          <leavitt-app-width-limiter max-width="1000px">
            <story-header name="Leavitt Company Select" className="LeavittCompanySelect" requires-auth></story-header>

            ${
              this.#auth.identity
                ? html`
            <div>
              <h1>Filled</h1>
              <leavitt-company-select
                style="width: 400px;"
                required
                ?disable-menu-open-on-focus=${this.disableMenuOpenOnFocus}
                apiControllerName="Companies/GetTestingCompanies()" .apiService=${api4UserService}
              ></leavitt-company-select>
            </div>
            <div>
              <h1>Filled, shaped, large,</h1>

              <leavitt-company-select
                style=" margin-top: 16px; max-width: 680px;"
                shaped
                match-input-width
                label=""
                large
                required
                ?disable-menu-open-on-focus=${this.disableMenuOpenOnFocus}
                apiControllerName="Companies/GetTestingCompanies()" .apiService=${api4UserService}
              ></leavitt-company-select>
            </div>

            <div>
              <h1>Methods</h1>
              <leavitt-company-select
                @selected=${(e: DOMEvent<LeavittCompanySelect>) => console.log('selected change 1', e.target.selected)}
                style="width: 400px;"
                methods-demo
                required
                ?disable-menu-open-on-focus=${this.disableMenuOpenOnFocus}
                apiControllerName="Companies/GetTestingCompanies()" .apiService=${api4UserService}
              ></leavitt-company-select>
              <section buttons>
                <md-filled-tonal-button @click=${() => this.methodsSelect.reset()}>reset()</md-filled-tonal-button>
                <md-filled-tonal-button @click=${() => this.methodsSelect.focus()}>focus()</md-filled-tonal-button>
                <md-filled-tonal-button @click=${() => this.methodsSelect.reportValidity()}>reportValidity()</md-filled-tonal-button>
                <md-filled-tonal-button @click=${() => (this.methodsSelect.required = !this.methodsSelect.required)}>Toggle required</md-filled-tonal-button>
                <md-filled-tonal-button @click=${() => (this.disableMenuOpenOnFocus = !this.disableMenuOpenOnFocus)}
                  >Toggle auto open (${this.disableMenuOpenOnFocus ? 'on' : 'off'})
                </md-filled-tonal-button>
                <md-filled-tonal-button @click=${() => this.methodsSelect.reloadCompanies()}>reloadCompanies()</md-filled-tonal-button>
              </section>
            </div>

            <div>
              <h1>Default</h1>
              <item-row>
                <leavitt-company-select disableAutoLoad label="default" apiControllerName="Companies/GetTestingCompanies()" .apiService=${api4UserService}></leavitt-company-select>
                <leavitt-company-select disableAutoLoad label="shaped" shaped apiControllerName="Companies/GetTestingCompanies()" .apiService=${api4UserService}></leavitt-company-select>
                <leavitt-company-select
                  disableAutoLoad
                  label="pre-selected"
                  .selected=${{ Id: 57, Name: 'Leavitt Group Enterprises' } as never}
                  apiControllerName="Companies/GetTestingCompanies()" .apiService=${api4UserService}
                ></leavitt-company-select>
                <leavitt-company-select
                  disableAutoLoad
                  label="disabled pre-selected"
                  .selected=${
                    {
                      Id: 57,
                      Name: 'Leavitt Group Enterprises',
                    } as never
                  }
                  disabled
                  apiControllerName="Companies/GetTestingCompanies()" .apiService=${api4UserService}
                ></leavitt-company-select>
                <leavitt-company-select
                  disableAutoLoad
                  label="placeholder"
                  placeholder="placeholder text"
                  apiControllerName="Companies/GetTestingCompanies()" .apiService=${api4UserService}
                ></leavitt-company-select>
                <leavitt-company-select
                  disableAutoLoad
                  label="required"
                  required
                  validationMessage="required"
                  apiControllerName="Companies/GetTestingCompanies()" .apiService=${api4UserService}
                ></leavitt-company-select>
              </item-row>
            </div>

            <div>
              <h1>Custom menu item template</h1>
              <leavitt-company-select
                .renderMenuItemContentTemplate=${(company: Partial<Company>) =>
                  html`<md-menu-item .item=${company}>
                    <slot name="trailing-icon" slot="trailing-icon"></slot>
                    <span slot="headline">${company.Name}</span>
                    <span slot="supporting-text">${company.ShortName || '-'}</span>
                    <img
                      loading="lazy"
                      style="max-width: 100px;width:100%;border-radius:8px"
                      slot="start"
                      src=${getCompanyMarkUrl(company, this.themePreference)}
                    />
                  </md-menu-item>`}
                apiControllerName="Companies/GetTestingCompanies()" .apiService=${api4UserService}
              ></leavitt-company-select>
            </div>

            </div>
              `
                : nothing
            }

            <api-docs src="./custom-elements.json" selected="leavitt-company-select"></api-docs>
          </leavitt-app-width-limiter>
        </main>
      </leavitt-app-main-content-container>
    `;
  }
}
