import '@material/web/iconbutton/outlined-icon-button';
import '@material/web/icon/icon';
import '@material/web/button/text-button';
import '@material/web/button/filled-tonal-button';
import '@material/web/ripple/ripple';
import '@material/web/focus/md-focus-ring';
import '@material/web/elevation/elevation';
import '../../titanium/search-input/filled-search-input';

import { css, html, LitElement, nothing, PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import type { MyApplicationsDto } from '@leavittsoftware/lg-core-typescript/api4.leavitt.com';

import ApiService from '../api-service/api-service';
import { AuthZeroLgUserManager } from '../user-manager/auth-zero-lg-user-manager';
import { isDevelopment } from '../../titanium/helpers/is-development';
import TitaniumFilledSearchInput from '../../titanium/search-input/filled-search-input';
import {
  appAccent,
  AppSwitcherAccent,
  appInitials,
  AppSwitcherApp,
  filterAppSwitcherApps,
  gridMove,
  placeAppSwitcherPanel,
  toAppSwitcherApps,
} from './app-switcher-apps.js';
import { AppSwitcherData, AppSwitcherLoader, appSwitcherLoader } from './app-switcher-cache.js';
import { AppSwitcherLaunchEvent } from './app-switcher-launch-event.js';
import { ThemePreference } from '../theme/theme-preference';

/** The Leavitt Group mark on the CDN (the same files `leavitt-error-page` shows), for the panel's title. */
const leavittMarkUrl = {
  light: 'https://cdn01.leavitt.com/public/files/4/logos/lg-mark.svg',
  dark: 'https://cdn01.leavitt.com/public/files/4/logos/lg-mark-dark.svg',
} as const;

type Status = 'idle' | 'loading' | 'loaded' | 'error';

/**
 * The initials' colors where the theme doesn't define `--leavitt-accent-color-*` (web 11 sites): the same values as the
 * Leavitt theme, `[color, on-color]` for light and dark.
 */
const accentFallbacks: Record<AppSwitcherAccent, Record<'light' | 'dark', readonly [string, string]>> = {
  teal: { light: ['#107b6c', '#ffffff'], dark: ['#7dd6c5', '#003730'] },
  violet: { light: ['#5a40a0', '#ffffff'], dark: ['#cfbdff', '#38197c'] },
  ochre: { light: ['#9a5b01', '#ffffff'], dark: ['#ffb86e', '#492900'] },
  terracotta: { light: ['#b4462b', '#ffffff'], dark: ['#ffb4a2', '#621100'] },
};

/** Mock and custom loaders each get their own cache, so two switchers with different loaders never share a list. */
const customLoaders = new WeakMap<() => Promise<AppSwitcherData>, AppSwitcherLoader>();

/**
 * The toolbar's apps button: a 40px square that opens a panel of the signed-in user's apps, Leavitt applications and Okta
 * dashboard apps together, with a search field. The list loads from api4's `GetMyApplications()` the first time the
 * panel opens (or the button is hovered or focused), never on page load, and is kept for the rest of the page session.
 *
 * @element leavitt-app-switcher
 *
 * @fires app-switcher-launch - `AppSwitcherLaunchEvent` when the user opens an app, before the browser follows the link
 *
 * @csspart button - The apps button
 * @csspart panel - The popover panel
 * @csspart header - The panel's title row (the Leavitt mark and "Your apps")
 * @csspart search - The search field
 * @csspart grid - The list of tiles
 * @csspart tile - Each app's link
 *
 * @cssprop --leavitt-app-switcher-panel-width - The panel's width (default 480px; the window less 16px on phones)
 * @cssprop --leavitt-app-switcher-panel-max-height - The panel's tallest height (default 560px)
 */
@customElement('leavitt-app-switcher')
export class LeavittAppSwitcher extends ThemePreference(LitElement) {
  /** Supplies the bearer token and the signed-in person. The switcher hides until someone is signed in. */
  @property({ attribute: false }) accessor userManager: AuthZeroLgUserManager | null = null;

  /** api4's address. Defaults to devapi4 on development hosts and api4 elsewhere. */
  @property({ type: String, attribute: 'api-base-url' }) accessor apiBaseUrl: string = isDevelopment
    ? 'https://devapi4.leavitt.com/'
    : 'https://api4.leavitt.com/';

  /** Loads the list instead of calling api4 (demos, tests, a site that proxies api4). Shows the switcher without a user. */
  @property({ attribute: false }) accessor loadApps: (() => Promise<Partial<MyApplicationsDto>>) | null = null;

  /** The panel's footer link to every Leavitt app. Set it to an empty string to hide the link. */
  @property({ type: String, attribute: 'more-apps-href' }) accessor moreAppsHref: string = 'https://accounts.leavitt.com/your-apps';

  /** True while the panel is open. Use `show()`, `close()` or `toggle()` to change it. */
  @property({ type: Boolean, reflect: true }) accessor open: boolean = false;

  @property({ type: Boolean, reflect: true, attribute: 'signed-out' }) private accessor signedOut: boolean = false;

  @state() private accessor status: Status = 'idle';
  @state() private accessor apps: AppSwitcherApp[] = [];
  @state() private accessor oktaUnavailable: boolean = false;
  @state() private accessor searchTerm: string = '';
  @state() private accessor activeIndex: number = 0;
  @state() private accessor brokenLogos: ReadonlySet<string> = new Set();

  @query('#button') private accessor button!: HTMLElement;
  @query('#panel') private accessor panel!: HTMLElement;
  @query('titanium-filled-search-input') private accessor searchInput!: TitaniumFilledSearchInput;
  @query('[part~="grid"]') private accessor grid!: HTMLElement | null;

  #personId = 0;
  #observedUserManager: AuthZeroLgUserManager | null = null;

  /** Whether the panel was open when the pointer went down on the button (its light dismiss closes it before the click). */
  #openAtPointerDown: boolean | null = null;

  #onIdentityUpdated = () => this.#syncIdentity();

  #onResize = () => this.#place();

  willUpdate(changed: PropertyValues<this>) {
    if (changed.has('userManager') || changed.has('loadApps')) {
      if (this.#observedUserManager !== this.userManager) {
        this.#observedUserManager?.removeOnIdentityUpdated(this.#onIdentityUpdated);
        this.userManager?.onIdentityUpdated(this.#onIdentityUpdated);
        this.#observedUserManager = this.userManager;
      }
      this.#syncIdentity();
    }
    // Another source (a different loader or api4 address) means a different list: never show the old one meanwhile.
    if (this.hasUpdated && (changed.has('loadApps') || changed.has('apiBaseUrl'))) {
      this.#resetList();
    }
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.#observedUserManager) {
      this.#observedUserManager.onIdentityUpdated(this.#onIdentityUpdated);
    }
  }

  disconnectedCallback() {
    this.#observedUserManager?.removeOnIdentityUpdated(this.#onIdentityUpdated);
    window.removeEventListener('resize', this.#onResize);
    // Removing a showing popover hides it without a toggle event; reset so the button works after a re-mount.
    this.open = false;
    this.searchTerm = '';
    this.activeIndex = 0;
    this.#openAtPointerDown = null;
    super.disconnectedCallback();
  }

  /** Clears the list, and loads the new one at once if the panel is open. */
  #resetList() {
    this.apps = [];
    this.oktaUnavailable = false;
    this.status = 'idle';
    if (this.open && !this.signedOut) {
      this.#loadApps();
    }
  }

  #syncIdentity() {
    const personId = this.userManager?.identity?.coreid ?? 0;
    const personChanged = personId !== this.#personId;
    this.#personId = personId;
    this.signedOut = !this.loadApps && !personId;
    if (personChanged) {
      // Another person signed in on this page: never show them the last person's apps.
      this.#resetList();
    }
    if (this.signedOut && this.open) {
      this.close();
    }
  }

  /** Opens the panel. */
  show() {
    if (!this.open && !this.signedOut) {
      this.panel?.showPopover();
    }
  }

  /** Closes the panel. */
  close() {
    if (this.panel?.matches(':popover-open')) {
      this.panel.hidePopover();
    }
  }

  /** Opens or closes the panel. */
  toggle() {
    if (this.open) {
      this.close();
    } else {
      this.show();
    }
  }

  /** Fetches the list again, skipping the cache (it replaces the cached list once it arrives). */
  async refresh() {
    await this.#loadApps({ force: true });
  }

  get #loader(): AppSwitcherLoader {
    if (!this.loadApps) {
      return appSwitcherLoader;
    }
    let loader = customLoaders.get(this.loadApps);
    if (!loader) {
      loader = new AppSwitcherLoader();
      customLoaders.set(this.loadApps, loader);
    }
    return loader;
  }

  get #cacheKey() {
    return this.loadApps ? 'custom' : `${this.apiBaseUrl}|${this.#personId}`;
  }

  #fetch = async (): Promise<AppSwitcherData> => {
    if (this.loadApps) {
      return this.loadApps();
    }
    if (!this.userManager) {
      throw new Error('leavitt-app-switcher needs a userManager or loadApps.');
    }
    // Its own service: GetMyApplications lives in api4's General model, whatever app name the site's services send.
    const api = new ApiService(this.userManager);
    api.baseUrl = this.apiBaseUrl;
    const response = await api.getAsync<MyApplicationsDto>('GetMyApplications()');
    return response.entity ?? { Applications: [], OktaApps: [] };
  };

  #setData(data: AppSwitcherData) {
    this.apps = toAppSwitcherApps(data, { currentOrigin: location.origin, isEmployee: this.userManager?.isEmployee });
    this.oktaUnavailable = !!data.OktaAppsUnavailable;
    this.brokenLogos = new Set();
    this.status = 'loaded';
  }

  /** Starts loading on the first hover or focus, so the list is often ready by the click. Errors wait for the open. */
  #prefetch = () => {
    if (this.signedOut || this.#loader.peek(this.#cacheKey) || this.#loader.isLoading(this.#cacheKey)) {
      return;
    }
    this.#loader.load(this.#cacheKey, this.#fetch).catch(() => {});
  };

  async #loadApps(options: { force?: boolean } = {}) {
    const loader = this.#loader;
    const key = this.#cacheKey;
    // A result is shown only if it belongs to the list this switcher shows now (not an old loader, person or address).
    const isCurrent = () => this.#loader === loader && this.#cacheKey === key;
    const cached = options.force ? null : loader.peek(key);
    if (cached) {
      this.#setData(cached);
      if (loader.isStale(key) && !loader.isLoading(key)) {
        // Show what we have now and pick up newly assigned apps quietly. If a tile has focus, the new list waits in the
        // cache for the next open rather than moving the tiles under the user.
        loader
          .load(key, this.#fetch, { force: true })
          .then((data) => {
            if (isCurrent() && !(this.open && this.#tileHasFocus())) {
              this.#setData(data);
            }
          })
          .catch(() => {});
      }
      return;
    }

    if (!this.apps.length || options.force) {
      this.status = 'loading';
    }
    try {
      const data = await loader.load(key, this.#fetch, options);
      if (isCurrent()) {
        this.#setData(data);
        // Try again re-renders away while it loads; put focus back in the panel rather than leaving it on the page.
        if (this.open && !this.shadowRoot?.activeElement) {
          await this.updateComplete;
          this.searchInput?.focus();
        }
      }
    } catch (error) {
      console.warn('leavitt-app-switcher: could not load apps', error);
      if (isCurrent()) {
        this.status = 'error';
        if (this.open) {
          await this.updateComplete;
          this.shadowRoot?.querySelector<HTMLElement>('[retry]')?.focus();
        }
      }
    }
  }

  #tileHasFocus() {
    return !!this.shadowRoot?.activeElement?.matches('[part~="tile"]');
  }

  get #filteredApps() {
    return filterAppSwitcherApps(this.apps, this.searchTerm);
  }

  #panelWidth() {
    const value = parseFloat(getComputedStyle(this).getPropertyValue('--leavitt-app-switcher-panel-width'));
    return Number.isFinite(value) && value > 0 ? value : 480;
  }

  #panelMaxHeight() {
    const value = parseFloat(getComputedStyle(this).getPropertyValue('--leavitt-app-switcher-panel-max-height'));
    return Number.isFinite(value) && value > 0 ? value : 560;
  }

  #place() {
    if (!this.button || !this.panel) {
      return;
    }
    const rect = this.button.getBoundingClientRect();
    const { top, bottom, left, width, maxHeight } = placeAppSwitcherPanel(
      rect,
      { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight },
      { width: this.#panelWidth(), maxHeight: this.#panelMaxHeight() }
    );
    Object.assign(this.panel.style, {
      top: top === null ? 'auto' : `${top}px`,
      bottom: bottom === null ? 'auto' : `${bottom}px`,
      left: `${left}px`,
      width: `${width}px`,
      maxHeight: `${maxHeight}px`,
    });
  }

  #onBeforeToggle = (event: ToggleEvent) => {
    if (event.newState === 'open') {
      this.#place();
    }
  };

  #onToggle = async (event: ToggleEvent) => {
    if (event.newState === 'open') {
      this.open = true;
      window.addEventListener('resize', this.#onResize);
      this.#loadApps();
      await this.updateComplete;
      // On touch screens the keyboard would cover the tiles, so focus the panel rather than the search field.
      if (window.matchMedia('(pointer: coarse)').matches) {
        this.panel.focus();
      } else {
        this.searchInput?.focus();
      }
    } else {
      this.open = false;
      window.removeEventListener('resize', this.#onResize);
      const active = this.shadowRoot?.activeElement;
      const focusWasInside = !!active && active !== this.button && this.panel.contains(active);
      this.searchTerm = '';
      this.activeIndex = 0;
      if (focusWasInside || document.activeElement === document.body) {
        this.button.focus();
      }
    }
  };

  #onFocusOut = (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    // Only when focus moves to something else on the page (Tab past the footer); a click outside is the popover's own light
    // dismiss, and a button that re-renders away (Try again) leaves no related target.
    if (next && next !== this && !this.panel.contains(next) && !this.shadowRoot?.contains(next)) {
      this.close();
    }
  };

  #focusTile(index: number) {
    this.activeIndex = index;
    this.updateComplete.then(() => this.shadowRoot?.querySelectorAll<HTMLElement>('[part~="tile"]')[index]?.focus());
  }

  #columns() {
    const template = this.grid ? getComputedStyle(this.grid).gridTemplateColumns : '';
    return Math.max(1, template.split(' ').filter(Boolean).length);
  }

  #onPanelKeydown = (event: KeyboardEvent) => {
    const path = event.composedPath();
    const fromSearch = !!this.searchInput && path.includes(this.searchInput);
    const tiles = this.#filteredApps;

    if (event.key === 'Escape' && fromSearch && this.searchTerm) {
      // The first Escape clears the search; the next closes the panel.
      event.preventDefault();
      event.stopPropagation();
      this.searchTerm = '';
      this.activeIndex = 0;
      return;
    }

    if (fromSearch) {
      if (event.key === 'ArrowDown' && tiles.length && this.status === 'loaded') {
        event.preventDefault();
        this.#focusTile(0);
      } else if (event.key === 'Enter' && tiles.length && this.status === 'loaded') {
        event.preventDefault();
        this.shadowRoot?.querySelector<HTMLAnchorElement>('[part~="tile"]')?.click();
      }
      return;
    }

    const tile = path.find((o) => o instanceof HTMLElement && o.matches('[part~="tile"]')) as HTMLElement | undefined;
    if (!tile || !['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
      return;
    }
    event.preventDefault();
    const index = Number(tile.dataset.index);
    const next = gridMove(index, event.key, this.#columns(), tiles.length);
    if (next === -1) {
      this.searchInput?.focus();
    } else {
      this.#focusTile(next);
    }
  };

  #onButtonClick = (event: MouseEvent) => {
    // A pointer press on the button already light-dismissed the open panel; don't reopen it. Only a pointer click
    // (detail > 0) follows that press: Enter or Space never does, so a stale flag from a press dragged off can't eat it.
    const wasOpen = event.detail > 0 && this.#openAtPointerDown;
    this.#openAtPointerDown = null;
    if (wasOpen) {
      this.close();
      return;
    }
    this.toggle();
  };

  #onTileClick(app: AppSwitcherApp) {
    this.dispatchEvent(new AppSwitcherLaunchEvent(app));
    this.close();
  }

  #liveMessage() {
    if (!this.open) {
      return '';
    }
    switch (this.status) {
      case 'loading':
        return 'Loading apps';
      case 'error':
        return "We couldn't load your apps";
      case 'loaded': {
        const count = this.#filteredApps.length;
        const term = this.searchTerm.trim();
        if (!this.apps.length) {
          return "You don't have any apps yet";
        }
        if (!term) {
          return `${count} ${count === 1 ? 'app' : 'apps'}`;
        }
        return count ? `${count} ${count === 1 ? 'app matches' : 'apps match'} ${term}` : `No apps match ${term}`;
      }
      default:
        return '';
    }
  }

  static styles = css`
    :host {
      display: block;
      --_panel-width: var(--leavitt-app-switcher-panel-width, 480px);
    }

    :host([signed-out]) {
      display: none;
    }

    [hidden] {
      display: none !important;
    }

    /* The same 40px outlined square as the toolbar's other page actions, mint while the panel is open. */
    #button {
      --md-outlined-icon-button-container-width: 40px;
      --md-outlined-icon-button-container-height: 40px;
      --md-outlined-icon-button-container-shape: var(--leavitt-control-shape, 8px);
      --md-outlined-icon-button-outline-color: var(--md-sys-color-outline-variant);
      --md-outlined-icon-button-icon-color: var(--md-sys-color-on-surface);
      --md-outlined-icon-button-hover-icon-color: var(--md-sys-color-on-surface);
      --md-outlined-icon-button-focus-icon-color: var(--md-sys-color-on-surface);
      --md-outlined-icon-button-pressed-icon-color: var(--md-sys-color-on-surface);
      --md-focus-ring-shape: var(--leavitt-control-shape, 8px);
      border-radius: var(--leavitt-control-shape, 8px);
    }

    :host([open]) #button {
      background-color: var(--md-sys-color-secondary-container);
      --md-outlined-icon-button-outline-color: transparent;
      --md-outlined-icon-button-icon-color: var(--md-sys-color-on-secondary-container);
      --md-outlined-icon-button-hover-icon-color: var(--md-sys-color-on-secondary-container);
      --md-outlined-icon-button-focus-icon-color: var(--md-sys-color-on-secondary-container);
      --md-outlined-icon-button-pressed-icon-color: var(--md-sys-color-on-secondary-container);
    }

    /* The menu surface, like the profile menu: white in light, raised in dark, Material's shadow, 12px corners. */
    #panel {
      position: fixed;
      inset: auto;
      margin: 0;
      padding: 0;
      border: none;
      box-sizing: border-box;
      width: var(--_panel-width);
      overflow: visible;
      border-radius: 12px;
      background: var(--leavitt-menu-container-color, var(--md-sys-color-surface-container));
      color: var(--md-sys-color-on-surface);
      font-family: var(--leavitt-brand-font-family, Roboto, 'Noto', sans-serif);
      --md-elevation-level: 3;
      outline: none;

      &:popover-open {
        display: grid;
        grid-template-rows: auto auto minmax(0, 1fr) auto;
      }
    }

    /* The title row: a small Leavitt mark beside a bold "Your apps", lined up with the search field below. */
    panel-header {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 14px 16px 0;

      img {
        display: block;
        width: 20px;
        height: 20px;
        flex-shrink: 0;
      }

      h2 {
        margin: 0;
        font-family: var(--leavitt-brand-heading-font-family, Metropolis, Roboto, 'Noto', sans-serif);
        font-size: 16px;
        font-weight: 700;
        line-height: 24px;
        color: var(--md-sys-color-on-surface);
      }
    }

    panel-search {
      display: block;
      padding: 10px 12px 8px;
    }

    titanium-filled-search-input {
      max-width: none;
    }

    panel-body {
      display: block;
      min-height: 0;
      overflow-y: auto;
      padding: 4px 12px 12px;
      scrollbar-color: var(--md-sys-color-surface-container-highest) transparent;
      scrollbar-width: thin;
    }

    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
      gap: 8px;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      display: grid;
      min-width: 0;
    }

    /* A compact 2027 app tile: outlined, 12px corners, a 48px icon over a two-line name. */
    a[part~='tile'],
    skeleton-tile {
      position: relative;
      display: grid;
      justify-items: center;
      align-content: start;
      gap: 8px;
      min-width: 0;
      padding: 12px 4px 10px;
      border: 1px solid var(--leavitt-card-outline, var(--md-sys-color-outline-variant));
      border-radius: 12px;
      box-sizing: border-box;
    }

    a[part~='tile'] {
      color: var(--md-sys-color-on-surface);
      text-decoration: none;
      outline: none;
      cursor: pointer;
      --md-focus-ring-shape: 12px;
    }

    tile-icon {
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      border-radius: 10px;
      overflow: hidden;
      background: var(--leavitt-card-color, var(--md-sys-color-surface-container-low));

      img {
        width: 40px;
        height: 40px;
        object-fit: contain;
      }

      &[initials] {
        font-family: var(--leavitt-brand-heading-font-family, Metropolis, Roboto, 'Noto', sans-serif);
        font-weight: 700;
        font-size: 17px;
        line-height: 1;
      }
    }

    /* App logos (Okta's and Leavitt's) are drawn for a light page (navy and black wordmarks), so in dark they sit on a
       white tile. Initials keep their accent colors. */
    :host([theme-preference='dark']) a[part~='tile'] tile-icon:not([initials]) {
      background: #fff;
    }

    tile-name {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      overflow: hidden;
      max-width: 100%;
      font-size: 13px;
      line-height: 18px;
      font-weight: 600;
      text-align: center;
      overflow-wrap: anywhere;
    }

    skeleton-tile {
      tile-icon,
      skeleton-line {
        background: var(--md-sys-color-surface-container-high);
        animation: shimmer 1.2s ease-in-out infinite alternate;
      }

      skeleton-line {
        display: block;
        width: 64px;
        height: 12px;
        margin: 3px 0;
        border-radius: 6px;
      }
    }

    @keyframes shimmer {
      from {
        opacity: 1;
      }
      to {
        opacity: 0.45;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      skeleton-tile :is(tile-icon, skeleton-line) {
        animation: none;
      }
    }

    panel-message {
      display: grid;
      justify-items: center;
      gap: 12px;
      padding: 24px 12px;
      text-align: center;

      md-icon {
        font-size: 32px;
        --md-icon-size: 32px;
        color: var(--md-sys-color-on-surface-variant);
      }

      p {
        margin: 0;
        font-size: 15px;
        line-height: 22px;
      }
    }

    okta-note {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 0 4px;
      margin-bottom: 8px;
      font-size: 13px;
      line-height: 18px;
      color: var(--md-sys-color-on-surface-variant);
      text-align: center;

      md-text-button {
        --md-text-button-container-height: 28px;
        --md-text-button-label-text-size: 13px;
      }
    }

    panel-footer {
      display: grid;
      justify-content: center;
      padding: 6px 12px;
      border-top: 1px solid var(--leavitt-card-outline, var(--md-sys-color-outline-variant));

      md-text-button {
        --md-text-button-container-height: 32px;
        --md-text-button-label-text-size: 13px;
        --md-text-button-label-text-weight: 600;
        --md-text-button-label-text-color: var(--md-sys-color-on-surface-variant);
        --md-text-button-hover-label-text-color: var(--md-sys-color-on-surface);
        --md-text-button-focus-label-text-color: var(--md-sys-color-on-surface);
        --md-text-button-pressed-label-text-color: var(--md-sys-color-on-surface);
        --md-text-button-icon-color: var(--md-sys-color-on-surface-variant);
      }
    }

    [visually-hidden] {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  `;

  #renderTile(app: AppSwitcherApp, index: number) {
    const showLogo = !!app.logoUrl && !this.brokenLogos.has(app.key);
    const accent = appAccent(app.name);
    const [accentColor, onAccentColor] = accentFallbacks[accent][this.themePreference === 'dark' ? 'dark' : 'light'];
    return html`<li>
      <a
        part="tile"
        href=${app.href}
        target=${app.sameOrigin ? nothing : '_blank'}
        rel=${app.sameOrigin ? nothing : 'noopener'}
        tabindex=${index === this.activeIndex ? 0 : -1}
        title=${app.description ? `${app.name}\n${app.description}` : app.name}
        data-index=${index}
        data-source=${app.source}
        @focus=${() => (this.activeIndex = index)}
        @click=${() => this.#onTileClick(app)}
        @auxclick=${(event: MouseEvent) => event.button === 1 && this.dispatchEvent(new AppSwitcherLaunchEvent(app))}
      >
        <md-focus-ring></md-focus-ring>
        <md-ripple></md-ripple>
        ${
          showLogo
            ? html`<tile-icon
                ><img src=${app.logoUrl!} alt="" loading="lazy" @error=${() => (this.brokenLogos = new Set([...this.brokenLogos, app.key]))}
              /></tile-icon>`
            : html`<tile-icon
                initials
                aria-hidden="true"
                style=${styleMap({
                  background: `var(--leavitt-accent-color-${accent}, ${accentColor})`,
                  color: `var(--leavitt-accent-color-on-${accent}, ${onAccentColor})`,
                })}
                >${appInitials(app.name)}</tile-icon
              >`
        }
        <tile-name>${app.name}</tile-name>
      </a>
    </li>`;
  }

  #renderBody() {
    if (this.status === 'error') {
      return html`<panel-message>
        <md-icon>cloud_off</md-icon>
        <p>We couldn't load your apps.</p>
        <md-filled-tonal-button retry @click=${() => this.refresh()}><md-icon slot="icon">refresh</md-icon>Try again</md-filled-tonal-button>
      </panel-message>`;
    }

    if (this.status !== 'loaded') {
      return html`<ul aria-hidden="true">
        ${Array.from(
          { length: 9 },
          () =>
            html`<li>
              <skeleton-tile><tile-icon></tile-icon><skeleton-line></skeleton-line></skeleton-tile>
            </li>`
        )}
      </ul>`;
    }

    const okta = this.oktaUnavailable
      ? html`<okta-note>
          <span>Some apps from Okta couldn't load.</span>
          <md-text-button @click=${() => this.refresh()}>Try again</md-text-button>
        </okta-note>`
      : nothing;

    // The Okta note leads, so it's seen without scrolling past a long grid.
    if (!this.apps.length) {
      return html`${okta}
        <panel-message>
          <md-icon>apps</md-icon>
          <p>You don't have any apps yet.</p>
        </panel-message>`;
    }

    const apps = this.#filteredApps;
    if (!apps.length) {
      return html`${okta}
        <panel-message>
          <md-icon>search_off</md-icon>
          <p>No apps match “${this.searchTerm.trim()}”.</p>
        </panel-message>`;
    }

    return html`${okta}
      <ul part="grid" role="list" aria-label="Apps">
        ${repeat(
          apps,
          (app) => app.key,
          (app, index) => this.#renderTile(app, index)
        )}
      </ul>`;
  }

  render() {
    return html`
      <md-outlined-icon-button
        id="button"
        part="button"
        title="Apps"
        aria-label="Apps"
        aria-haspopup="dialog"
        aria-expanded=${this.open ? 'true' : 'false'}
        @pointerdown=${() => (this.#openAtPointerDown = this.open)}
        @click=${this.#onButtonClick}
        @pointerenter=${this.#prefetch}
        @focus=${this.#prefetch}
      >
        <md-icon>apps</md-icon>
      </md-outlined-icon-button>
      <div
        id="panel"
        part="panel"
        popover="auto"
        role="dialog"
        aria-labelledby="title"
        tabindex="-1"
        @beforetoggle=${this.#onBeforeToggle}
        @toggle=${this.#onToggle}
        @keydown=${this.#onPanelKeydown}
        @focusout=${this.#onFocusOut}
      >
        <md-elevation></md-elevation>
        <panel-header part="header">
          <img src=${leavittMarkUrl[this.themePreference]} alt="" width="20" height="20" />
          <h2 id="title">Your apps</h2>
        </panel-header>
        <panel-search>
          <titanium-filled-search-input
            part="search"
            placeholder="Search apps"
            .value=${this.searchTerm}
            @input=${(e: Event) => {
              this.searchTerm = (e.target as TitaniumFilledSearchInput).value;
              this.activeIndex = 0;
            }}
          ></titanium-filled-search-input>
        </panel-search>
        <panel-body aria-busy=${this.status === 'loading' ? 'true' : 'false'}>${this.open ? this.#renderBody() : nothing}</panel-body>
        ${
          this.moreAppsHref
            ? html`<panel-footer>
                <md-text-button href=${this.moreAppsHref} target="_blank" trailing-icon
                  >All Leavitt apps<md-icon slot="icon">open_in_new</md-icon></md-text-button
                >
              </panel-footer>`
            : nothing
        }
        <div visually-hidden role="status" aria-live="polite">${this.#liveMessage()}</div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'leavitt-app-switcher': LeavittAppSwitcher;
  }
}
