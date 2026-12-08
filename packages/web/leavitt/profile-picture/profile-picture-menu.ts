import './profile-picture';
import '@material/web/menu/menu';
import '@material/web/button/filled-tonal-button';
import '@material/web/button/text-button';
import '@material/web/icon/icon';
import '@material/web/iconbutton/icon-button';
import '@material/web/button/filled-button';
import '@material/web/focus/md-focus-ring';
import '@material/web/ripple/ripple';

import { css, html, LitElement } from 'lit';
import { property, customElement, query } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { MdMenu } from '@material/web/menu/menu';
import { PropertyValues } from 'lit';
import { AuthZeroLgUserManager } from '../user-manager/auth-zero-lg-user-manager';
import { ellipsis } from '../../titanium/styles/styles';
import { ThemePreference, ThemePreferenceOption } from '../theme/theme-preference';
import themePreferenceEvent from '../theme/theme-preference-event';

/** The `localStorage` key the theme choice is saved under, the one skeleton sites read on load. */
export const themePreferenceStorageKey = 'theme-preference';

/**
 * Profile picture menu for the Leavitt Group
 *
 * @element profile-picture-menu
 *
 * @slot content - Between the identity card and the action row
 * @slot theme-toggle - Replaces the built-in light / dark segmented toggle; slot an empty element to hide it
 */
@customElement('profile-picture-menu')
export class ProfilePictureMenu extends ThemePreference(LitElement) {
  @property({ type: Object }) accessor userManager: AuthZeroLgUserManager | null = null;

  /**
   * Size in pixels of profile picture button
   */
  @property({ type: Number }) accessor size: number = 40;

  @property({ type: String }) accessor profilePictureFileName: string | null = null;

  /**
   * Person id of user
   */
  @property({ type: Number }) accessor personId: number = 0;

  /**
   * Email address of user
   */
  @property({ type: String }) accessor email: string = '';

  /**
   * Company of user
   */
  @property({ type: String }) accessor company: string = '';

  /**
   * Full name of user
   */
  @property({ type: String }) accessor name: string = '';

  @query('md-menu') private accessor menu!: MdMenu;

  @property() positioning: 'absolute' | 'fixed' | 'document' | 'popover' = 'popover';

  firstUpdated() {
    const userManager = this.#getUserManager();

    if (userManager instanceof AuthZeroLgUserManager) {
      userManager.onIdentityUpdated(() => {
        this.personId = userManager.identity?.coreid ?? 0;
        this.profilePictureFileName = userManager.identity?.profilePictureFileName ?? null;
        this.email = userManager.identity?.email ?? '';
        this.company = userManager.identity?.companyName ?? '';
        this.name = userManager.identity?.name ?? '';
      });

      this.personId = userManager.identity?.coreid ?? 0;
      this.profilePictureFileName = userManager.identity?.profilePictureFileName ?? null;
      this.email = userManager.identity?.email ?? '';
      this.company = userManager.identity?.companyName ?? '';
      this.name = userManager.identity?.name ?? '';
    }
  }

  #getUserManager() {
    return this.userManager;
  }

  /**
   * Switches the site's theme the way skeleton sites do: saves it in `localStorage` (`theme-preference`), sets
   * `data-theme` on `<html>` and announces it on `themePreferenceEvent`.
   */
  setThemePreference(theme: ThemePreferenceOption) {
    try {
      localStorage.setItem(themePreferenceStorageKey, theme);
    } catch {
      // Storage can be unavailable (private mode, blocked); the theme still changes for this page.
    }
    document.documentElement.setAttribute('data-theme', theme);
    themePreferenceEvent.dispatch('theme-preference', 'change', theme);
  }

  #onThemeKeydown = (event: KeyboardEvent) => {
    // A radio group: the arrow keys move the choice (and focus) to the other theme.
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    const next: ThemePreferenceOption = this.themePreference === 'light' ? 'dark' : 'light';
    this.setThemePreference(next);
    this.updateComplete.then(() => this.shadowRoot?.querySelector<HTMLElement>(`theme-toggle button[value='${next}']`)?.focus());
  };

  #renderThemeOption(theme: ThemePreferenceOption, label: string, icon: string) {
    const checked = this.themePreference === theme;
    return html`<button
      type="button"
      role="radio"
      value=${theme}
      aria-checked=${checked ? 'true' : 'false'}
      tabindex=${checked ? 0 : -1}
      title="${label} theme"
      @click=${() => this.setThemePreference(theme)}
    >
      <md-focus-ring></md-focus-ring>
      <md-ripple></md-ripple>
      <md-icon aria-hidden="true">${icon}</md-icon><span>${label}</span>
    </button>`;
  }

  updated(changed: PropertyValues<this>) {
    if (changed.has('size') && changed.get('size') !== this.size) {
      this.style.width = this.size + 'px';
      this.style.height = this.size + 'px';
    }

    if (changed.has('positioning') && this.positioning === 'popover' && !this.showPopover) {
      this.positioning = 'fixed';
    }
  }

  static styles = [
    ellipsis,
    css`
      :host {
        display: block;
        position: relative;
      }

      /* The toolbar avatar is a square with the control shape's corners, like the toolbar's other buttons, and so is the
         larger avatar inside the open menu. */
      #icon-button {
        --md-icon-button-state-layer-shape: var(--leavitt-control-shape, 8px);
        --md-focus-ring-shape: var(--leavitt-control-shape, 8px);

        > profile-picture {
          border-radius: var(--leavitt-control-shape, 8px);
          overflow: hidden;
        }
      }

      /* The open menu is the menu surface (a white card in light, a raised surface in dark) with Material's shadow and
         12px corners; no outline. */
      md-menu {
        --md-menu-container-shape: 12px;
        --md-menu-container-color: var(--leavitt-menu-container-color, var(--md-sys-color-surface-container));
        --md-menu-top-space: 0;
        --md-menu-bottom-space: 0;

        scrollbar-color: var(--md-sys-color-surface-container-highest) transparent;
        scrollbar-width: thin;
      }

      md-menu main {
        display: block;
        width: 360px;
        max-width: 100%;
        container: profile-menu / inline-size;
      }

      md-menu menu-content {
        display: grid;
        gap: 8px;
        padding: 8px 12px 12px;
      }

      md-menu header {
        display: grid;
        justify-content: end;
      }

      md-menu section[identity] {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 16px;
        align-items: center;
        padding: 16px;
        border-radius: var(--leavitt-control-shape, 8px);
        background: var(--leavitt-field-container-color, var(--md-sys-color-surface-container-high));
        color: var(--md-sys-color-on-surface);
      }

      md-menu section[identity] div {
        display: grid;
        min-width: 0;
      }

      md-menu h1 {
        font-family: var(--leavitt-brand-heading-font-family, 'Manrope', sans-serif);
        font-size: 18px;
        font-weight: 700;
        line-height: 22px;
        margin: 0;
      }

      md-menu h2 {
        font-family: var(--leavitt-brand-font-family, 'Manrope', sans-serif);
        font-size: 14px;
        font-weight: 400;
        line-height: 20px;
        letter-spacing: 0.25px;
        color: var(--md-sys-color-on-surface-variant);
        margin: 0;
      }

      md-menu h2[company] {
        opacity: 0.8;
        margin-bottom: 2px;
      }

      md-menu slot-container {
        display: contents;
      }

      md-menu nav[actions] {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
        gap: 8px;
      }

      md-menu nav[actions] md-filled-button {
        --md-filled-button-container-height: 48px;
        --md-filled-button-container-color: var(--leavitt-field-container-color, var(--md-sys-color-surface-container-high));
        --md-filled-button-container-elevation: 0;
        --md-filled-button-hover-container-elevation: 0;
        --md-filled-button-focus-container-elevation: 0;
        --md-filled-button-pressed-container-elevation: 0;
        --md-filled-button-label-text-color: var(--md-sys-color-on-surface);
        --md-filled-button-hover-label-text-color: var(--md-sys-color-on-surface);
        --md-filled-button-focus-label-text-color: var(--md-sys-color-on-surface);
        --md-filled-button-pressed-label-text-color: var(--md-sys-color-on-surface);
        --md-filled-button-icon-color: var(--md-sys-color-on-surface-variant);
        --md-filled-button-hover-icon-color: var(--md-sys-color-on-surface-variant);
        --md-filled-button-focus-icon-color: var(--md-sys-color-on-surface-variant);
        --md-filled-button-pressed-icon-color: var(--md-sys-color-on-surface-variant);
        --md-filled-button-hover-state-layer-color: var(--md-sys-color-on-surface);
        --md-filled-button-pressed-state-layer-color: var(--md-sys-color-on-surface);
      }

      /* A segmented light / dark switch, as tall as the action buttons beside it: two segments on the field fill, the
         chosen one mint with navy text, like a selected toggle button. */
      md-menu theme-toggle {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4px;
        height: 48px;
        padding: 4px;
        box-sizing: border-box;
        border-radius: var(--leavitt-control-shape, 8px);
        background: var(--leavitt-field-container-color, var(--md-sys-color-surface-container-high));
      }

      md-menu theme-toggle button {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        min-width: 0;
        padding: 0 6px;
        border: 0;
        border-radius: 6px;
        outline: none;
        background: transparent;
        color: var(--md-sys-color-on-surface-variant);
        font-family: var(--leavitt-brand-font-family, 'Manrope', sans-serif);
        font-size: 14px;
        font-weight: 600;
        line-height: 20px;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        --md-focus-ring-shape: 6px;
        --md-ripple-hover-color: var(--md-sys-color-on-surface);
        --md-ripple-pressed-color: var(--md-sys-color-on-surface);

        md-icon {
          --md-icon-size: 18px;
          flex-shrink: 0;
        }

        span {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }

      md-menu theme-toggle button[aria-checked='true'] {
        background: var(--md-sys-color-secondary-container);
        color: var(--md-sys-color-on-secondary-container);
        cursor: default;
      }

      @container profile-menu (max-width: 320px) {
        /* Icons only when the two halves get narrow; the buttons keep their names. */
        md-menu theme-toggle button span {
          position: absolute;
          width: 1px;
          height: 1px;
          overflow: hidden;
          clip-path: inset(50%);
        }
      }

      @container profile-menu (max-width: 320px) {
        md-menu menu-content {
          padding: 4px 8px 8px;
        }

        md-menu section[identity] {
          gap: 12px;
          padding: 12px;
        }

        md-menu h1 {
          font-size: 16px;
        }
      }

      md-filled-tonal-button {
        --md-filled-tonal-button-container-height: 48px;
      }

      md-menu footer {
        display: grid;
        justify-content: center;
        margin-top: 8px;
      }

      md-menu footer md-text-button {
        --md-text-button-container-height: 32px;
        --md-text-button-label-text-size: 13px;
        --md-text-button-label-text-weight: 500;
        --md-text-button-label-text-color: var(--md-sys-color-on-surface-variant);
        --md-text-button-hover-label-text-color: var(--md-sys-color-on-surface);
        --md-text-button-focus-label-text-color: var(--md-sys-color-on-surface);
        --md-text-button-pressed-label-text-color: var(--md-sys-color-on-surface);
      }
    `,
  ];

  render() {
    return html`
      <md-icon-button
        id="icon-button"
        @click=${() => {
          if (this.personId) {
            this.menu.open = !this.menu.open;
          } else {
            this.userManager?.authenticate();
          }
        }}
        style=${styleMap({
          height: `${this.size}px`,
          width: `${this.size}px`,
        })}
      >
        <profile-picture shape="square" .fileName=${this.profilePictureFileName} .size=${this.size}></profile-picture>
      </md-icon-button>
      <md-menu y-offset="4" anchor="icon-button" menu-corner="start-end" anchor-corner="end-end" .positioning=${this.positioning}>
        <main>
          <menu-content>
            <header>
              <md-icon-button aria-label="Close" @click=${() => (this.menu.open = false)}><md-icon>close</md-icon></md-icon-button>
            </header>
            <section identity>
              <profile-picture .fileName=${this.profilePictureFileName} size="64"></profile-picture>
              <div>
                <h1 ellipsis>${this.name}</h1>
                ${this.company ? html`<h2 ellipsis company>${this.company}</h2>` : ''}
                <h2 ellipsis title=${this.email}>${this.email}</h2>
              </div>
            </section>
            <slot-container>
              <slot name="content"></slot>
            </slot-container>
            <nav actions>
              <slot name="theme-toggle">
                <theme-toggle role="radiogroup" aria-label="Theme" @keydown=${this.#onThemeKeydown}>
                  ${this.#renderThemeOption('light', 'Light', 'light_mode')} ${this.#renderThemeOption('dark', 'Dark', 'dark_mode')}
                </theme-toggle>
              </slot>
              <md-filled-button href="https://accounts.leavitt.com/" target="_blank" title="Account settings"
                ><md-icon slot="icon">manage_accounts</md-icon>Settings</md-filled-button
              >
            </nav>
            <md-filled-tonal-button @click=${() => this.userManager?.logout()}><md-icon slot="icon">logout</md-icon>Sign out</md-filled-tonal-button>
            <footer>
              <md-text-button @click=${() => this.userManager?.refreshPermissions()}>Refresh permissions</md-text-button>
            </footer>
          </menu-content>
        </main>
      </md-menu>
    `;
  }
}
