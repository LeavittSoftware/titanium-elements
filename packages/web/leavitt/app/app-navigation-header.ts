import { LitElement, PropertyValues, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

import { ellipsis } from '../../titanium/styles/ellipsis';
import { consume } from '@lit/context';
import { siteNameContext } from './contexts/site-name-context';
import { findScrollableParent } from '../../titanium/helpers/find-scrollable-parent';

@customElement('leavitt-app-navigation-header')
export class LeavittAppNavigationHeader extends LitElement {
  @property({ type: Boolean, reflect: true, attribute: 'sticky-top' }) accessor stickyTop: boolean = false;
  @property({ type: Object, attribute: 'scrollable-parent' }) accessor scrollableParent: Element | null = null;

  /**
   * The site's name, shown as the first crumb on every page. Set it only to override the name the app shell provides
   * through `siteNameContext`.
   */
  @property({ type: String, attribute: 'site-name' }) accessor siteName: string | null = null;

  /** The site's name from `siteNameContext`; `siteName` wins when it's set. */
  @consume({ context: siteNameContext, subscribe: true })
  @state()
  private contextSiteName: string | null = null;

  @property({ type: String }) accessor level1Text: string | null = null;
  @property({ type: String }) accessor level1Href: string | null = null;

  @property({ type: String }) accessor level2Text: string | null = null;
  @property({ type: String }) accessor level2Href: string | null = null;

  @property({ type: String }) accessor level3Text: string | null = null;
  @property({ type: String }) accessor level3Href: string | null = null;

  @property({ type: String }) accessor level4Text: string | null = null;
  @property({ type: String }) accessor level4Href: string | null = null;

  @property({ type: String }) accessor level5Text: string | null = null;
  @property({ type: String }) accessor level5Href: string | null = null;

  @property({ type: Boolean, reflect: true, attribute: 'is-scrolled' }) private accessor isScrolled: boolean = false;
  #scrollableParent: Element | null = null;

  static styles = [
    ellipsis,
    css`
      :host {
        display: grid;
        grid:
          'main gap trailing'
          'footer footer footer'
          / minmax(0, 1fr) 0 auto;
        align-items: start;

        background-color: var(--md-sys-color-surface-container-lowest);
        box-sizing: border-box;
        z-index: 2;

        position: relative;
      }

      :host([is-scrolled][sticky-top]) {
        border-bottom: 1px solid var(--md-sys-color-outline-variant);
      }

      :host([sticky-top]) {
        position: sticky;
        top: 0;
      }

      :host(:not([sticky-top])) {
        border-bottom: 1px solid var(--md-sys-color-outline-variant);
      }

      /* The trailing buttons sit in the card's top right corner. */
      aside {
        grid-area: trailing;
        display: flex;
        flex-direction: row;
        gap: 8px;
        align-items: center;
        padding: 12px 12px 12px 0;
      }

      footer {
        display: grid;
        grid-area: footer;
      }

      main {
        grid-area: main;
        display: grid;
        min-width: 0;
        overflow: hidden;
        padding: 12px 8px 12px 16px;

        --leavitt-breadcrumb-muted: color-mix(in srgb, var(--md-sys-color-on-surface) 60%, transparent);
      }

      /* Lets a long crumb truncate rather than widen the header past its buttons. */
      nav {
        min-width: 0;
      }

      ol {
        display: flex;
        align-items: center;
        min-width: 0;
        margin: 0;
        padding: 0;
        list-style: none;

        font-family: var(--leavitt-brand-font-family, 'Manrope', sans-serif);
        font-size: 16px;
        line-height: 24px;
        -webkit-font-smoothing: antialiased;

        /*
         * Earlier crumbs start at zero width and grow, up to their full text, to share the free space, so short crumbs
         * stay whole and only the longest ones are cut. Each keeps at least a letter and an ellipsis. The current page
         * keeps its full width and only shrinks when it alone is wider than the row.
         */
        li:not([separator]) {
          flex: 1 1 0;
          min-width: 2.5em;
          max-width: max-content;
          font-weight: 500;
          color: var(--leavitt-breadcrumb-muted);

          &[current] {
            flex: 0 1 auto;
            min-width: 0;
            font-weight: 700;
            color: var(--md-sys-color-on-surface);
          }

          /* The current page is the page's heading; it looks like the rest of the trail. */
          h1 {
            display: inline;
            margin: 0;
            font: inherit;
            letter-spacing: inherit;
            color: inherit;
          }

          a {
            color: inherit;
            text-decoration: none;

            &:hover {
              text-decoration: underline;
            }
          }
        }

        /* The site's name, in the logo color and a tighter bold. */
        li[site] {
          font-weight: 700;
          letter-spacing: -0.04em;
          color: var(--leavitt-brand-logo, var(--md-sys-color-primary));
        }

        li[separator] {
          flex: none;
          padding: 0 6px;
          color: var(--leavitt-breadcrumb-muted);
        }
      }

      @container (width < 920px) {
        main {
          padding: 8px 8px 8px 16px;
        }

        aside {
          padding: 8px 8px 8px 0;
        }
      }

      /* Phones: the site's name takes its own line, and the rest of the trail wraps instead of truncating. Each "/" is
         drawn at the end of the crumb before it, so it stays at the end of a line and a line never starts with one. A
         crumb moves to the next line whole when it doesn't fit; one longer than the line wraps inside itself. */
      @container (width < 600px) {
        ol {
          flex-wrap: wrap;
          row-gap: 2px;
          column-gap: 6px;

          li:not([separator]) {
            flex: 0 1 auto;
            min-width: 0;
            max-width: 100%;
            white-space: normal;
            overflow-wrap: anywhere;
          }

          li[site] {
            flex-basis: 100%;
          }

          li[separator] {
            display: none;
          }

          /* Every crumb but the site's name and the current page ends with its "/". */
          span[crumb]::after {
            content: '/' / '';
            padding-left: 6px;
            font-weight: 400;
            color: var(--leavitt-breadcrumb-muted);
          }
        }
      }
    `,
  ];

  async connectedCallback() {
    super.connectedCallback();

    const fallbackScrollableParent = await findScrollableParent(this);
    this.#scrollableParent = this.scrollableParent || fallbackScrollableParent;
    if (this.#scrollableParent) {
      this.#scrollableParent.addEventListener('scroll', this.#onScroll, false);
    }
  }

  async disconnectedCallback() {
    if (this.#scrollableParent) {
      this.#scrollableParent.removeEventListener('scroll', this.#onScroll, false);
    }
    super.disconnectedCallback();
  }

  async updated(changedProps: PropertyValues<this>) {
    if (changedProps.has('scrollableParent')) {
      this.#scrollableParent?.removeEventListener('scroll', this.#onScroll, false);

      const fallbackScrollableParent = await findScrollableParent(this);
      this.#scrollableParent = this.scrollableParent || fallbackScrollableParent;
      if (this.#scrollableParent) {
        this.#scrollableParent.addEventListener('scroll', this.#onScroll, false);
      }
    }
  }

  #getCrumbs() {
    return [
      { text: this.#siteName, href: null, site: true },
      { text: this.level1Text, href: this.level1Href, site: false },
      { text: this.level2Text, href: this.level2Href, site: false },
      { text: this.level3Text, href: this.level3Href, site: false },
      { text: this.level4Text, href: this.level4Href, site: false },
      { text: this.level5Text, href: this.level5Href, site: false },
    ].filter((crumb): crumb is { text: string; href: string | null; site: boolean } => !!crumb.text);
  }

  get #siteName() {
    return this.siteName ?? this.contextSiteName;
  }

  #onScroll = () => {
    this.isScrolled = (this.#scrollableParent?.scrollTop || 0) > 0;
  };

  render() {
    const crumbs = this.#getCrumbs();
    return html`
      <main part="main">
        <nav aria-label="Breadcrumb">
          <ol ?has-site=${!!this.#siteName}>
            ${crumbs.map((crumb, index) => {
              const isCurrent = index === crumbs.length - 1;
              const label = crumb.href ? html`<a href=${crumb.href}>${crumb.text}</a>` : crumb.text;
              // On phones a crumb's "/" is drawn after its text in span[crumb], with no white space between them, so
              // the "/" can't wrap away from the crumb.
              const content = isCurrent ? html`<h1>${label}</h1>` : crumb.site ? label : html`<span crumb>${label}</span>`;
              return html`${index > 0 ? html`<li separator aria-hidden="true">/</li>` : nothing}
                <li ellipsis title=${crumb.text} ?site=${crumb.site} ?current=${isCurrent} aria-current=${isCurrent ? 'page' : 'false'}>${content}</li>`;
            })}
          </ol>
        </nav>
      </main>
      <aside part="trailing"><slot name="trailing"></slot></aside>
      <footer part="footer"><slot name="footer"></slot></footer>
    `;
  }
}
