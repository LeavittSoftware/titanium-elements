import '../shared/story-header';

import '@leavittsoftware/web/leavitt/app/app-main-content-container';
import '@leavittsoftware/web/leavitt/app/app-navigation-header';
import '@leavittsoftware/web/leavitt/app/app-width-limiter';
import '@leavittsoftware/web/leavitt/profile-picture/profile-picture';
import '@material/web/button/filled-tonal-button';
import '@material/web/button/filled-button';
import '@material/web/button/outlined-button';
import '@material/web/button/text-button';
import '@material/web/iconbutton/icon-button';
import '@material/web/iconbutton/outlined-icon-button';
import '@material/web/icon/icon';
import '@material/web/progress/circular-progress';
import '@material/web/ripple/ripple';
import '@material/web/focus/md-focus-ring';
import '@material/web/list/list';
import '@material/web/list/list-item';
import '@material/web/menu/menu';
import '@material/web/menu/menu-item';
import '@material/web/divider/divider';
import '@material/web/dialog/dialog';
import '@api-viewer/docs';

import { css, html, LitElement, nothing } from 'lit';
import { customElement, query, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import { dataRow, a, ellipsis, h2, h3, h4, h5 } from '@leavittsoftware/web/titanium/styles/styles';
import { MdMenu } from '@material/web/menu/menu';
import { MdDialog } from '@material/web/dialog/dialog';
import { dialogStyles } from '@leavittsoftware/web/titanium/styles/dialog';
import { dialogZIndexHack } from '@leavittsoftware/web/titanium/hacks/dialog-zindex-hack';
import { dialogTitleHack } from '@leavittsoftware/web/titanium/hacks/dialog-title-hack';
import { DOMEvent } from '@leavittsoftware/web/titanium/types/dom-event';

import { niceBadgeStyles } from '@leavittsoftware/web/titanium/styles/nice-badge';
import StoryStyles from '../styles/story-styles';

const sampleApps = [
  { name: 'Payroll', initials: 'PA', color: 'leavitt-accent-color-ochre', onColor: 'leavitt-accent-color-on-ochre' },
  { name: 'Sales CRM', initials: 'SC', color: 'leavitt-accent-color-teal', onColor: 'leavitt-accent-color-on-teal' },
  { name: 'Sign-in portal', initials: 'SI', color: 'leavitt-accent-color-terracotta', onColor: 'leavitt-accent-color-on-terracotta' },
  { name: 'Leaderboard', initials: 'LE', color: 'leavitt-accent-color-violet', onColor: 'leavitt-accent-color-on-violet' },
  { name: 'Support ticket', initials: 'ST', color: 'leavitt-accent-color-violet', onColor: 'leavitt-accent-color-on-violet' },
  { name: 'Agency system', initials: 'AS', color: 'leavitt-brand-blue', onColor: 'leavitt-brand-on-blue' },
  { name: 'Company store', initials: 'CS', color: 'leavitt-accent-color-terracotta', onColor: 'leavitt-accent-color-on-terracotta' },
  { name: 'Cross-selling', initials: 'CR', color: 'leavitt-brand-blue', onColor: 'leavitt-brand-on-blue' },
];

const sampleTopics = [
  { group: 'Lines of business', name: 'Commercial lines', description: 'Markets, carriers and coverage for commercial accounts', following: true },
  { group: 'Lines of business', name: 'Personal lines', description: 'Home, auto and umbrella news and talking points', following: false },
  { group: 'Lines of business', name: 'Employee benefits', description: 'Renewals, compliance and benefits strategy', following: false },
  { group: 'Categories', name: 'Company news', description: 'Leadership updates, conferences and announcements', following: true },
  { group: 'Categories', name: 'Wins and recognition', description: 'Success stories, awards, promotions and new affiliates', following: true },
  { group: 'Categories', name: 'Agency culture', description: 'Culture and community stories from around the company', following: true },
];

const sampleListItems = [
  { kind: 'document', name: 'Employee handbook - all states', supportingText: 'Updated Sep 23', type: 'PDF', color: 'leavitt-accent-color-terracotta' },
  { kind: 'person', name: 'Tiffany Nelson', supportingText: 'HR Manager, Cedar City' },
  { kind: 'document', name: 'IT policies', supportingText: 'Updated Feb 5', type: 'PDF', color: 'leavitt-accent-color-terracotta' },
  { kind: 'document', name: 'Benefits enrollment form', supportingText: 'Updated Nov 3', type: 'DOC', color: 'leavitt-brand-blue' },
  { kind: 'person', name: 'Marcus Webb', supportingText: 'IT Director, Salt Lake City' },
  { kind: 'document', name: 'Holiday schedule', supportingText: 'Updated Oct 14', type: 'XLS', color: 'leavitt-accent-color-teal' },
];

/**
 * The shared text styles and badges from `titanium/styles`, and site-level patterns built from the package theme's tokens
 * (callout, app tiles, lists, buttons, overflow menu, dialog, notes and the empty state). The site-level CSS lives here, not in
 * the package: copy it into a site's own styles.
 */
@customElement('titanium-styles-demo')
export class TitaniumStylesDemo extends LitElement {
  @query('md-menu') private accessor sampleMenu!: MdMenu;
  @query('md-dialog[sample]') private accessor sampleDialog!: MdDialog;
  @state() private accessor followedTopics = new Set(sampleTopics.filter((o) => o.following).map((o) => o.name));

  static styles = [
    StoryStyles,
    dataRow,
    a,
    ellipsis,
    h2,
    h3,
    h4,
    h5,
    niceBadgeStyles,
    dialogStyles,
    css`
      /* Dialog sample: rows with a bold title, a gray line and a pill toggle. */
      md-dialog[sample] {
        max-width: min(640px, calc(100% - 48px));
      }

      topic-row {
        display: flex;
        align-items: center;
        gap: 16px;

        > div {
          display: flex;
          flex-direction: column;
          gap: 2px;
          flex: 1;
          min-width: 0;
        }

        strong {
          font-size: 17px;
          line-height: 24px;
          font-weight: 700;
          color: var(--md-sys-color-on-surface);
        }

        span {
          font-size: 15px;
          line-height: 22px;
          color: var(--md-sys-color-on-surface-variant);
        }

        md-filled-tonal-button {
          flex: none;
          --md-filled-tonal-button-container-shape: 999px;
        }

        md-filled-tonal-button[following] {
          --md-filled-tonal-button-container-color: var(--md-sys-color-secondary-container);
          --md-filled-tonal-button-label-text-color: var(--md-sys-color-on-secondary-container);
          --md-filled-tonal-button-hover-label-text-color: var(--md-sys-color-on-secondary-container);
          --md-filled-tonal-button-focus-label-text-color: var(--md-sys-color-on-secondary-container);
          --md-filled-tonal-button-pressed-label-text-color: var(--md-sys-color-on-secondary-container);
          --md-filled-tonal-button-icon-color: var(--md-sys-color-on-secondary-container);
          --md-filled-tonal-button-hover-icon-color: var(--md-sys-color-on-secondary-container);
          --md-filled-tonal-button-focus-icon-color: var(--md-sys-color-on-secondary-container);
          --md-filled-tonal-button-pressed-icon-color: var(--md-sys-color-on-secondary-container);
        }
      }

      badge-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px 24px;

        span {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
        }
      }

      code {
        font-size: 13px;
      }

      /* The shared text styles, each beside the element or attribute it styles. */
      text-sample {
        display: grid;
        grid: 'tag sample' / 88px minmax(0, 1fr);
        align-items: baseline;
        gap: 16px;
        padding: 12px 0;
        border-bottom: 1px solid var(--md-sys-color-outline-variant);

        &:last-child {
          border-bottom: none;
        }

        > code {
          opacity: 0.8;
        }

        h1,
        h2,
        h3,
        h4,
        h5,
        p {
          margin: 0;
        }
      }

      /* The section cards set their own h1 at 20px; show the shared h1 at its real size. */
      leavitt-app-width-limiter div:not([slot]) text-sample h1 {
        font-size: 28px;
        line-height: 36px;
        margin: 0;
      }

      /* Narrow enough that the sample line is cut off. */
      text-sample p[ellipsis] {
        max-width: 360px;
      }

      data-rows {
        display: grid;
        background: var(--leavitt-content-background-color);
        border-radius: 12px;
      }

      /* Callout, for an announcement or a deadline: a pale ochre card with the message and one action. */
      app-callout {
        display: grid;
        grid: 'text action' / minmax(0, 1fr) auto;
        align-items: center;
        gap: 24px;
        padding: 20px 24px;
        border-radius: 12px;
        background: var(--leavitt-callout-container);
        color: var(--md-sys-color-on-surface);

        callout-text {
          grid-area: text;
          display: grid;
          gap: 6px;
        }

        h3 {
          margin: 0;
          font-family: var(--leavitt-brand-heading-font-family);
          font-weight: 700;
          font-size: 22px;
          line-height: 28px;
          letter-spacing: -0.01em;
        }

        p {
          max-width: 70ch;
          margin: 0;
          color: inherit;
          opacity: 0.8;
        }

        md-filled-tonal-button {
          grid-area: action;
        }
      }

      @container (width < 600px) {
        app-callout {
          grid: 'text' 'action' / minmax(0, 1fr);
          gap: 16px;
          padding: 16px;

          h3 {
            font-size: 18px;
            line-height: 24px;
          }

          md-filled-tonal-button {
            justify-self: start;
          }
        }
      }

      /* App tiles: an outlined button with the app's initials on an accent-colored square over its name. */
      tile-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(136px, 1fr));
        gap: 12px;
      }

      button[app-tile] {
        position: relative;
        display: grid;
        justify-items: center;
        align-content: start;
        gap: 14px;
        padding: 16px 8px;
        border: 1px solid var(--leavitt-card-outline);
        border-radius: 12px;
        background: none;
        color: var(--md-sys-color-on-surface);
        font: inherit;
        text-align: center;
        cursor: pointer;
        outline: none;
        --md-focus-ring-shape: 12px;

        tile-badge {
          display: grid;
          place-items: center;
          width: 48px;
          height: 48px;
          border-radius: 10px;
          font-family: var(--leavitt-brand-heading-font-family);
          font-weight: 700;
          font-size: 17px;
          line-height: 1;
        }

        span {
          font-family: var(--leavitt-brand-font-family);
          font-weight: 600;
          font-size: 15px;
          line-height: 20px;
        }
      }

      /* Lists: md-list items with a file-type badge or a square profile picture, a bold title and a muted line. */
      document-list {
        display: block;

        md-list {
          padding: 0;
          --md-list-container-color: transparent;
        }

        md-list-item {
          border-radius: 12px;
          --md-list-item-two-line-container-height: 68px;
          --md-list-item-leading-space: 8px;
          --md-list-item-trailing-space: 8px;
          --md-list-item-label-text-font: var(--leavitt-brand-heading-font-family);
          --md-list-item-label-text-weight: 700;
          --md-list-item-label-text-size: 17px;
          --md-list-item-label-text-line-height: 24px;
          --md-list-item-label-text-color: var(--md-sys-color-on-surface);
          --md-list-item-supporting-text-size: 14px;
          --md-list-item-supporting-text-line-height: 20px;
          --md-list-item-supporting-text-color: color-mix(in srgb, var(--md-sys-color-on-surface) 75%, transparent);
          --md-focus-ring-shape: 12px;
        }

        /* Inset to the items' 8px padding. The lines on either side of a hovered or focused item fade out, so its rounded
           highlight doesn't sit against them. */
        md-divider {
          width: auto;
          margin: 0 8px;
          transition: opacity 150ms linear;

          &:has(+ md-list-item:is(:hover, :focus-within)),
          md-list-item:is(:hover, :focus-within) + & {
            opacity: 0;
          }
        }

        /* A pale tile of the file type's color, with the type in that color along its bottom edge. */
        file-badge {
          display: grid;
          align-content: end;
          justify-items: center;
          width: 40px;
          height: 40px;
          padding-bottom: 6px;
          box-sizing: border-box;
          border-radius: 8px;
          font-family: var(--leavitt-brand-heading-font-family);
          font-weight: 700;
          font-size: 13px;
          line-height: 1;
        }
      }

      /* One row per variation, with a short label over the controls. */
      control-row {
        display: grid;
        gap: 8px;
        padding: 12px 0;
        border-bottom: 1px solid var(--md-sys-color-outline-variant);

        &:last-child {
          border-bottom: none;
        }

        h5 {
          margin: 0;
          opacity: 0.8;
        }

        p {
          margin: 0;
        }
      }

      control-set {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px 12px;
      }

      span[menu-anchor] {
        position: relative;
      }

      /* Destructive buttons: [delete] turns a button red. */
      md-text-button[delete] {
        --md-text-button-label-text-color: var(--md-sys-color-error);
        --md-text-button-hover-label-text-color: var(--md-sys-color-error);
        --md-text-button-focus-label-text-color: var(--md-sys-color-error);
        --md-text-button-pressed-label-text-color: var(--md-sys-color-error);
        --md-text-button-icon-color: var(--md-sys-color-error);
        --md-text-button-hover-icon-color: var(--md-sys-color-error);
        --md-text-button-focus-icon-color: var(--md-sys-color-error);
        --md-text-button-pressed-icon-color: var(--md-sys-color-error);
        --md-text-button-hover-state-layer-color: var(--md-sys-color-error);
        --md-text-button-pressed-state-layer-color: var(--md-sys-color-error);
      }

      md-outlined-button[delete] {
        --md-outlined-button-label-text-color: var(--md-sys-color-error);
        --md-outlined-button-hover-label-text-color: var(--md-sys-color-error);
        --md-outlined-button-focus-label-text-color: var(--md-sys-color-error);
        --md-outlined-button-pressed-label-text-color: var(--md-sys-color-error);
        --md-outlined-button-icon-color: var(--md-sys-color-error);
        --md-outlined-button-hover-icon-color: var(--md-sys-color-error);
        --md-outlined-button-focus-icon-color: var(--md-sys-color-error);
        --md-outlined-button-pressed-icon-color: var(--md-sys-color-error);
        --md-outlined-button-hover-state-layer-color: var(--md-sys-color-error);
        --md-outlined-button-pressed-state-layer-color: var(--md-sys-color-error);
      }

      md-filled-button[delete] {
        --md-filled-button-container-color: var(--md-sys-color-error);
        --md-filled-button-label-text-color: var(--md-sys-color-on-error);
        --md-filled-button-hover-label-text-color: var(--md-sys-color-on-error);
        --md-filled-button-focus-label-text-color: var(--md-sys-color-on-error);
        --md-filled-button-pressed-label-text-color: var(--md-sys-color-on-error);
        --md-filled-button-icon-color: var(--md-sys-color-on-error);
        --md-filled-button-hover-icon-color: var(--md-sys-color-on-error);
        --md-filled-button-focus-icon-color: var(--md-sys-color-on-error);
        --md-filled-button-pressed-icon-color: var(--md-sys-color-on-error);
      }

      /* Notes and warnings: a note is a soft navy-tinted card with a navy icon; a warning is a line of error-colored text. */
      note-set {
        display: grid;
        gap: 16px;
      }

      p[note],
      p[warning] {
        margin: 0;
        display: flex;
        align-items: center;
        gap: 10px;

        md-icon {
          flex-shrink: 0;
          --md-icon-size: 20px;
        }
      }

      p[note] {
        padding: 12px 16px;
        border-radius: 12px;
        background-color: color-mix(in srgb, var(--leavitt-brand-navy) 7%, transparent);
        color: var(--md-sys-color-on-surface);

        md-icon {
          color: var(--leavitt-brand-navy);
        }
      }

      p[warning] {
        color: var(--md-sys-color-error);
      }

      /* Empty state: a centered icon, a short heading and line, and the action that fills the list. */
      empty-state {
        display: grid;
        justify-items: center;
        gap: 8px;
        padding: 32px 16px;
        background: var(--leavitt-content-background-color);
        border-radius: 12px;
        text-align: center;

        > md-icon {
          --md-icon-size: 40px;
          opacity: 0.6;
        }

        h3,
        p {
          margin: 0;
        }

        p {
          max-width: 40ch;
        }

        md-filled-tonal-button {
          margin-top: 8px;
        }
      }
    `,
  ];

  render() {
    return html`
      <leavitt-app-main-content-container .pendingStateElement=${this}>
        <main>
          <leavitt-app-navigation-header level1Text="Titanium styles" level1Href="/titanium-styles" sticky-top> </leavitt-app-navigation-header>

          <leavitt-app-width-limiter max-width="1000px">
            <story-header name="Titanium styles" className="TitaniumStyles"></story-header>

            <div>
              <h1>Text styles</h1>
              <p>Import these from <code>titanium/styles/styles</code> and add them to <code>static styles</code> before setting any font sizes of your own.</p>
              <text-sample>
                <code>h1</code>
                <h1>Open enrollment closes soon</h1>
              </text-sample>
              <text-sample>
                <code>h2</code>
                <h2>Benefits for next year</h2>
              </text-sample>
              <text-sample>
                <code>h3</code>
                <h3>Medical, dental and vision</h3>
              </text-sample>
              <text-sample>
                <code>h4</code>
                <h4>Plan details and coverage</h4>
              </text-sample>
              <text-sample>
                <code>h5</code>
                <h5>Last updated November 24</h5>
              </text-sample>
              <text-sample>
                <code>p</code>
                <p>Review your elections before the deadline. Most changes can't be made again until next year unless you have a qualifying life event.</p>
              </text-sample>
              <text-sample>
                <code>a</code>
                <p><a href="/titanium-styles">Read the full benefits guide</a></p>
              </text-sample>
              <text-sample>
                <code>[ellipsis]</code>
                <p ellipsis>A line too long for its space is cut off with an ellipsis instead of wrapping onto a second line, like this one is.</p>
              </text-sample>
            </div>

            <div>
              <h1>Data rows</h1>
              <p>
                A <code>data-row</code> (<code>dataRow</code>) pairs an <code>h5</code> label with its value, and stacks them when its
                <code>[data-row-container]</code> is narrow.
              </p>
              <data-rows data-row-container>
                <data-row>
                  <h5>Plan</h5>
                  <p>PPO Gold</p>
                </data-row>
                <data-row>
                  <h5>Coverage</h5>
                  <p>Employee and family</p>
                </data-row>
                <data-row>
                  <h5>Effective</h5>
                  <p>January 1</p>
                </data-row>
              </data-rows>
            </div>

            <div>
              <h1>Nice badge</h1>
              <p><code>niceBadgeStyles</code> from <code>titanium/styles/nice-badge</code>; positioning is up to the page.</p>
              <badge-row>
                <span>Unread <nice-badge>3</nice-badge></span>
                <span>Assigned <nice-badge primary>12</nice-badge></span>
                <span>Approved <nice-badge green>28</nice-badge></span>
                <span>Drafts <nice-badge secondary>5</nice-badge></span>
                <span>Compact <nice-badge compact>9</nice-badge></span>
                <span>Dot <nice-badge compact primary></nice-badge></span>
              </badge-row>
            </div>

            <div>
              <h1>Callout</h1>
              <p>
                For an announcement or a deadline: a pale ochre card (<code>--leavitt-callout-container</code>, no outline) with a short heading, one line of
                detail and a single action.
              </p>
              <app-callout>
                <callout-text>
                  <h3>Open enrollment closes November 25</h3>
                  <p>Review your elections before the deadline. Most changes can't be made again until next year unless you have a qualifying life event.</p>
                </callout-text>
                <md-filled-tonal-button>Review elections</md-filled-tonal-button>
              </app-callout>
            </div>

            <div>
              <h1>App tiles</h1>
              <p>
                A button per app: its initials on an accent-colored square (<code>--leavitt-accent-color-*</code> with its <code>on-*</code> pair) over its
                name.
              </p>
              <tile-grid>
                ${repeat(
                  sampleApps,
                  ({ name }) => name,
                  ({ name, initials, color, onColor }) => html`
                    <button app-tile type="button">
                      <md-ripple></md-ripple>
                      <md-focus-ring></md-focus-ring>
                      <tile-badge aria-hidden="true" style=${styleMap({ background: `var(--${color})`, color: `var(--${onColor})` })}>${initials}</tile-badge>
                      <span>${name}</span>
                    </button>
                  `
                )}
              </tile-grid>
            </div>

            <div>
              <h1>Lists</h1>
              <p>
                An <code>md-list</code> of documents and people. A document has a file-type badge in its <code>start</code> slot, a person a square
                <code>profile-picture</code>, and each a line of supporting text.
              </p>
              <document-list>
                <md-list>
                  ${repeat(
                    sampleListItems,
                    ({ name }) => name,
                    ({ kind, name, supportingText, type, color }, index) => html`
                      ${index > 0 ? html`<md-divider></md-divider>` : nothing}
                      <md-list-item type="button">
                        ${
                          kind === 'person'
                            ? html`<profile-picture slot="start" size="40"></profile-picture>`
                            : html`<file-badge
                                slot="start"
                                aria-hidden="true"
                                style=${styleMap({ background: `color-mix(in srgb, var(--${color}) 14%, transparent)`, color: `var(--${color})` })}
                                >${type}</file-badge
                              >`
                        }
                        <div slot="headline">${name}</div>
                        <div slot="supporting-text">${supportingText}</div>
                      </md-list-item>
                    `
                  )}
                </md-list>
              </document-list>
            </div>

            <div>
              <h1>Buttons</h1>
              <p>Navy for the primary action, teal for a secondary one, outlined for an alternative, text for Cancel, and red for a destructive action.</p>

              <control-row>
                <h5>Primary: md-filled-tonal-button</h5>
                <control-set>
                  <md-filled-tonal-button>Save</md-filled-tonal-button>
                  <md-filled-tonal-button><md-icon slot="icon">add</md-icon>Add item</md-filled-tonal-button>
                  <md-filled-tonal-button trailing-icon inert
                    >Saving<md-circular-progress slot="icon" indeterminate></md-circular-progress
                  ></md-filled-tonal-button>
                  <md-filled-tonal-button disabled>Save</md-filled-tonal-button>
                </control-set>
              </control-row>

              <control-row>
                <h5>Secondary: md-filled-button</h5>
                <control-set>
                  <md-filled-button>Review</md-filled-button>
                  <md-filled-button><md-icon slot="icon">download</md-icon>Export</md-filled-button>
                  <md-filled-button disabled>Review</md-filled-button>
                </control-set>
              </control-row>

              <control-row>
                <h5>Alternative: md-outlined-button</h5>
                <control-set>
                  <md-outlined-button>Save as draft</md-outlined-button>
                  <md-outlined-button><md-icon slot="icon">content_copy</md-icon>Duplicate</md-outlined-button>
                  <md-outlined-button disabled>Save as draft</md-outlined-button>
                </control-set>
              </control-row>

              <control-row>
                <h5>Low emphasis: md-text-button</h5>
                <control-set>
                  <md-text-button>Cancel</md-text-button>
                  <md-text-button><md-icon slot="icon">open_in_new</md-icon>Open guide</md-text-button>
                  <md-text-button disabled>Cancel</md-text-button>
                </control-set>
              </control-row>

              <control-row>
                <h5>Destructive: [delete] (site CSS)</h5>
                <control-set>
                  <md-outlined-button delete><md-icon slot="icon">delete</md-icon>Delete</md-outlined-button>
                  <md-filled-button delete><md-icon slot="icon">delete</md-icon>Close company</md-filled-button>
                  <md-text-button delete>Remove</md-text-button>
                </control-set>
              </control-row>

              <control-row>
                <h5>Icon buttons</h5>
                <control-set>
                  <md-outlined-icon-button title="Filter"><md-icon>filter_list</md-icon></md-outlined-icon-button>
                  <md-outlined-icon-button title="Refresh"><md-icon>refresh</md-icon></md-outlined-icon-button>
                  <md-outlined-icon-button title="Edit" disabled><md-icon>edit</md-icon></md-outlined-icon-button>
                  <md-icon-button title="More options"><md-icon>more_vert</md-icon></md-icon-button>
                  <md-icon-button title="Close"><md-icon>close</md-icon></md-icon-button>
                </control-set>
              </control-row>
            </div>

            <div>
              <h1>Overflow menu</h1>
              <p>An <code>md-menu</code> on an icon button, for actions that don't fit in the page header.</p>
              <control-set>
                <span menu-anchor>
                  <md-icon-button id="sample-menu-anchor" title="More options" @click=${() => (this.sampleMenu.open = !this.sampleMenu.open)}
                    ><md-icon>more_vert</md-icon></md-icon-button
                  >
                  <md-menu anchor="sample-menu-anchor" positioning="popover">
                    <md-menu-item
                      ><md-icon slot="start">edit</md-icon>
                      <div slot="headline">Edit</div></md-menu-item
                    >
                    <md-menu-item
                      ><md-icon slot="start">content_copy</md-icon>
                      <div slot="headline">Duplicate</div></md-menu-item
                    >
                    <md-menu-item
                      ><md-icon slot="start">download</md-icon>
                      <div slot="headline">Download</div></md-menu-item
                    >
                  </md-menu>
                </span>
              </control-set>
            </div>

            <div>
              <h1>Dialog</h1>
              <p>
                <code>dialogStyles</code> from <code>titanium/styles/dialog</code> styles every <code>md-dialog</code> in the component: a bold title with a
                gray <code>[subtitle]</code> and an outlined <code>[close]</code> button, dividers under the header and over the footer,
                <code>[section-label]</code> headings, <code>&lt;dialog-rows&gt;</code> divided rows, and a footer whose <code>[start]</code> action sits on the
                left.
              </p>
              <control-set>
                <md-filled-tonal-button @click=${() => this.sampleDialog.show()}>Open dialog</md-filled-tonal-button>
              </control-set>
            </div>

            <div>
              <h1>Notes and warnings</h1>
              <p>Site CSS: <code>p[note]</code> is a soft navy-tinted card with a navy icon, and <code>p[warning]</code> a line of error-colored text.</p>
              <note-set>
                <p note><md-icon>info</md-icon><span>Changes to your elections take effect on January 1.</span></p>
                <p warning><md-icon>warning</md-icon><span>This handbook is out of date. Upload the current version before sharing it.</span></p>
              </note-set>
            </div>

            <div>
              <h1>Empty state</h1>
              <p>A centered icon, a short heading and line, and the action that fills the list.</p>
              <empty-state>
                <md-icon>folder_open</md-icon>
                <h3>No documents yet</h3>
                <p>Upload a handbook or policy and it will show here for everyone in your company.</p>
                <md-filled-tonal-button><md-icon slot="icon">upload</md-icon>Upload a document</md-filled-tonal-button>
              </empty-state>
            </div>

            <api-docs src="./custom-elements.json" selected="titanium-styles"></api-docs>
          </leavitt-app-width-limiter>
        </main>
      </leavitt-app-main-content-container>

      <md-dialog
        sample
        @open=${(e: DOMEvent<MdDialog>) => {
          dialogZIndexHack(e.target);
          dialogTitleHack(e.target);
        }}
      >
        <div slot="headline">
          <div>
            <span>Customize your news</span>
            <span subtitle>Following ${this.followedTopics.size} of ${sampleTopics.length} news topics</span>
          </div>
          <md-outlined-icon-button close aria-label="Close" @click=${() => this.sampleDialog.close('cancel')}><md-icon>close</md-icon></md-outlined-icon-button>
        </div>
        <section slot="content">
          ${[...new Set(sampleTopics.map((o) => o.group))].map(
            (group) => html`
              <h3 section-label>${group}</h3>
              <dialog-rows>
                ${sampleTopics
                  .filter((o) => o.group === group)
                  .map((topic) => {
                    const following = this.followedTopics.has(topic.name);
                    return html`<topic-row>
                      <div>
                        <strong>${topic.name}</strong>
                        <span>${topic.description}</span>
                      </div>
                      <md-filled-tonal-button
                        ?following=${following}
                        @click=${() => {
                          const next = new Set(this.followedTopics);
                          if (following) {
                            next.delete(topic.name);
                          } else {
                            next.add(topic.name);
                          }
                          this.followedTopics = next;
                        }}
                        ><md-icon slot="icon">${following ? 'check' : 'add'}</md-icon>${following ? 'Following' : 'Follow'}</md-filled-tonal-button
                      >
                    </topic-row>`;
                  })}
              </dialog-rows>
            `
          )}
        </section>
        <div slot="actions">
          <md-outlined-button start @click=${() => (this.followedTopics = new Set(sampleTopics.filter((o) => o.following).map((o) => o.name)))}
            >Reset to defaults</md-outlined-button
          >
          <md-filled-tonal-button autofocus @click=${() => this.sampleDialog.close('done')}>Done</md-filled-tonal-button>
        </div>
      </md-dialog>
    `;
  }
}
