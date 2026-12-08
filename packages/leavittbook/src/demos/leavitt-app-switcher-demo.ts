import '../shared/story-header';

import '@leavittsoftware/web/leavitt/app/app-main-content-container';
import '@leavittsoftware/web/leavitt/app/app-navigation-header';
import '@leavittsoftware/web/leavitt/app/app-width-limiter';
import '@leavittsoftware/web/leavitt/app-switcher/app-switcher';
import '@api-viewer/docs';

import { css, html, LitElement, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import type { MyApplicationDto, MyApplicationsDto, MyOktaAppDto } from '@leavittsoftware/lg-core-typescript/api4.leavitt.com';
import { AppSwitcherLaunchEvent } from '@leavittsoftware/web/leavitt/app-switcher/app-switcher-launch-event';
import { delay } from '@leavittsoftware/web/titanium/helpers/delay';

import UserManager from '../services/user-manager-service';
import StoryStyles from '../styles/story-styles';

/** A simple two-color glyph as a stand-in logo, so the mocks need no network. */
function mockLogo(background: string, foreground: string, shape: 'circle' | 'square' | 'triangle' | 'diamond' | 'bars') {
  const glyph = {
    circle: `<circle cx="24" cy="24" r="11" fill="${foreground}"/>`,
    square: `<rect x="14" y="14" width="20" height="20" rx="3" fill="${foreground}"/>`,
    triangle: `<path d="M24 12 37 35H11Z" fill="${foreground}"/>`,
    diamond: `<path d="M24 10 38 24 24 38 10 24Z" fill="${foreground}"/>`,
    bars: `<rect x="12" y="14" width="24" height="5" rx="2" fill="${foreground}"/><rect x="12" y="22" width="18" height="5" rx="2" fill="${foreground}"/><rect x="12" y="30" width="22" height="5" rx="2" fill="${foreground}"/>`,
  }[shape];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="10" fill="${background}"/>${glyph}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function oktaApp(id: string, label: string, sortOrder: number, logo: string | null = null): Partial<MyOktaAppDto> {
  return { Id: id, Label: label, AppName: 'bookmark', LinkUrl: `https://leavitt.okta.com/home/bookmark/${id}/2557`, LogoUrl: logo, SortOrder: sortOrder };
}

function leavittApp(id: number, name: string, description: string | null = null): Partial<MyApplicationDto> {
  return { Id: id, Name: name, Description: description, Url: `https://${name.toLowerCase().replace(/[^a-z]/g, '')}.leavitt.com`, Logo: null };
}

/** An Okta user: Okta dashboard apps (one a bookmark of MyHome, a Leavitt app) and Leavitt apps. */
const typical: Partial<MyApplicationsDto> = {
  OktaApps: [
    oktaApp('0oa1', 'Outlook', 1, mockLogo('#0a64ad', '#ffffff', 'square')),
    oktaApp('0oa2', 'Workday', 2, mockLogo('#f5a623', '#ffffff', 'circle')),
    oktaApp('0oa3', 'MyHome', 3, mockLogo('#09429d', '#ffffff', 'diamond')),
    oktaApp('0oa4', 'Zoom', 4, mockLogo('#2d8cff', '#ffffff', 'circle')),
    oktaApp('0oa5', 'Box', 5, mockLogo('#0061d5', '#ffffff', 'square')),
    oktaApp('0oa6', 'Adobe Acrobat', 6, mockLogo('#e8261c', '#ffffff', 'triangle')),
    oktaApp('0oa7', 'Slack', 7, mockLogo('#4a154b', '#ffffff', 'bars')),
    oktaApp('0oa8', 'DocuSign', 8, null),
  ],
  Applications: [
    leavittApp(1, 'Academy', 'Courses and certifications'),
    leavittApp(2, 'My Home', 'News, people and tools'),
    leavittApp(3, 'Company Manager', 'Agencies, locations and partners'),
    leavittApp(4, 'Directory', 'Find anyone at Leavitt'),
    leavittApp(5, 'Expenses'),
    leavittApp(6, 'Cross Sell'),
    leavittApp(7, 'Leavitt Life'),
  ],
  OktaAppsUnavailable: false,
};

const words = [
  'Agency',
  'Benefits',
  'Claims',
  'Client',
  'Commission',
  'Compliance',
  'Data',
  'Document',
  'Forms',
  'Lease',
  'Market',
  'Policy',
  'Quote',
  'Renewal',
  'Report',
  'Risk',
];
const many: Partial<MyApplicationsDto> = {
  OktaApps: typical.OktaApps,
  Applications: Array.from({ length: 72 }, (_, i) =>
    leavittApp(100 + i, `${words[i % words.length]} ${['Portal', 'Manager', 'Tracker', 'Center', 'Hub'][i % 5]}${i >= 40 ? ` ${i}` : ''}`)
  ),
};

const longNames: Partial<MyApplicationsDto> = {
  OktaApps: [oktaApp('0oa9', 'Benefitpoint Commission Statement Reconciliation', 1), oktaApp('0oa10', 'X', 2)],
  Applications: [
    leavittApp(20, 'Carrier Appointments and Licensing Administration'),
    leavittApp(21, 'Supercalifragilisticexpialidocious'),
    leavittApp(22, 'Café Délicieux'),
  ],
};

const mocks = {
  typical: async () => {
    await delay(600);
    return typical;
  },
  many: async () => {
    await delay(600);
    return many;
  },
  slow: async () => {
    await delay(3000);
    return typical;
  },
  error: async (): Promise<Partial<MyApplicationsDto>> => {
    await delay(800);
    throw new Error('Mock: the request failed');
  },
  oktaUnavailable: async () => {
    await delay(600);
    return { Applications: typical.Applications, OktaApps: [], OktaAppsUnavailable: true };
  },
  empty: async () => {
    await delay(600);
    return { Applications: [], OktaApps: [], OktaAppsUnavailable: false };
  },
  longNames: async () => {
    await delay(600);
    return longNames;
  },
};

@customElement('leavitt-app-switcher-demo')
export class LeavittAppSwitcherDemo extends LitElement {
  @state() private accessor lastLaunch: string | null = null;

  static styles = [
    StoryStyles,
    css`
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
    `,
  ];

  #onLaunch = (event: Event) => {
    const app = (event as AppSwitcherLaunchEvent).detail;
    this.lastLaunch = `${app.name} (${app.source}) → ${app.href}`;
  };

  /** The mocks point at made-up addresses, so their tiles report the launch but don't navigate. */
  #keepMockTilesOnPage = (event: Event) => {
    if (event.composedPath().some((o) => o instanceof HTMLAnchorElement && o.matches('[part~="tile"]'))) {
      event.preventDefault();
    }
  };

  render() {
    return html`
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
              ${
                UserManager.identity
                  ? html`<leavitt-app-switcher .userManager=${UserManager} @app-switcher-launch=${this.#onLaunch}></leavitt-app-switcher>`
                  : html`<p>Sign in to see your own apps.</p>`
              }
            </div>

            <div>
              <h1>Mock data</h1>
              <p>
                Each button loads made-up data through <code>loadApps</code>. "Okta and Leavitt" has 8 Okta apps (the first 5 lead, in dashboard order) and 7
                Leavitt apps; Okta's "MyHome" and Leavitt's "My Home" become one tile with the direct link. Mock tiles report what they would open below instead
                of navigating.
              </p>
              <switcher-row @app-switcher-launch=${this.#onLaunch} @click=${this.#keepMockTilesOnPage}>
                <label>Okta and Leavitt<leavitt-app-switcher .loadApps=${mocks.typical}></leavitt-app-switcher></label>
                <label>80 apps<leavitt-app-switcher .loadApps=${mocks.many}></leavitt-app-switcher></label>
                <label>Slow (3 s)<leavitt-app-switcher .loadApps=${mocks.slow}></leavitt-app-switcher></label>
                <label>Error<leavitt-app-switcher .loadApps=${mocks.error}></leavitt-app-switcher></label>
                <label>Okta unavailable<leavitt-app-switcher .loadApps=${mocks.oktaUnavailable}></leavitt-app-switcher></label>
                <label>No apps<leavitt-app-switcher .loadApps=${mocks.empty}></leavitt-app-switcher></label>
                <label>Long names<leavitt-app-switcher .loadApps=${mocks.longNames}></leavitt-app-switcher></label>
              </switcher-row>
              ${this.lastLaunch ? html`<p launch>Last opened: ${this.lastLaunch}</p>` : nothing}
            </div>

            <api-docs src="./custom-elements.json" selected="leavitt-app-switcher"></api-docs>
          </leavitt-app-width-limiter>
        </main>
      </leavitt-app-main-content-container>
    `;
  }
}
