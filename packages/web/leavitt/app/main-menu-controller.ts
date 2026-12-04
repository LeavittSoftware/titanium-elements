import { ReactiveController, ReactiveControllerHost } from 'lit';
import type { TitaniumDrawer } from '../../titanium/drawer/drawer';

export type MainMenuPosition = 'slim' | 'full' | 'drawer';

export interface MainMenuControllerOptions {
  /** Returns the shell's main-menu `titanium-drawer` (usually a `@query`). */
  drawer: () => TitaniumDrawer | null | undefined;
  /** Called whenever the position changes; use it to update a `@provide({ context: mainMenuPositionContext })` property. */
  onPositionChange?: (position: MainMenuPosition) => void;
  /** Below this host width the menu is a flyover drawer. Default 600. */
  drawerBelow?: number;
  /** Below this host width (and at or above `drawerBelow`) the menu is slim. Default 920. */
  slimBelow?: number;
  /** localStorage key that remembers the user's slim/full choice. Default `prefers-collapsed-menu`. */
  storageKey?: string;
}

/**
 * Sizes an app shell's main menu and animates it.
 *
 * - Watches the host's width: under 600px the menu is a flyover drawer, under 920px it is slim, and wider it is full or slim
 *   as the user last chose (saved in localStorage).
 * - Reflects `main-menu-position` (`full` | `slim` | `drawer`) on the host.
 * - Reflects `menu-animating` on the host only while the menu changes between full and slim (the hamburger, or a resize
 *   across 920px), and removes it when the host's `grid-template-columns` transition ends, or after 400ms if no transition
 *   runs (a hidden shell, `no-main-menu`). Switching to or from the phone drawer happens in one frame: animating it slid
 *   the content while the toolbar and drawer had already switched. With `prefers-reduced-motion: reduce` it never sets it.
 * - Between 600px and 920px the menu is slim because of the width; the hamburger opens it full for the moment without
 *   saving that, and the next resize puts it back.
 *
 * Pair with `appShellStyles` (`leavitt/app/styles/app-shell-styles`), which keys its layout off both attributes.
 *
 * @example
 * ```ts
 * @provide({ context: mainMenuPositionContext }) @state() mainMenuPosition: MainMenuPosition = 'full';
 * @query('titanium-drawer[main-menu]') private accessor drawer!: TitaniumDrawer;
 * #mainMenu = new MainMenuController(this, { drawer: () => this.drawer, onPositionChange: (p) => (this.mainMenuPosition = p) });
 * // hamburger: @click=${() => this.#mainMenu.toggle()}
 * ```
 */
export class MainMenuController implements ReactiveController {
  #host: ReactiveControllerHost & HTMLElement;
  #options: MainMenuControllerOptions;
  #resizeObserver: ResizeObserver | null = null;
  #sized = false;
  #position: MainMenuPosition = 'full';
  #animating = false;
  #width = 0;
  #animationTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(host: ReactiveControllerHost & HTMLElement, options: MainMenuControllerOptions) {
    this.#host = host;
    this.#options = options;
    host.addController(this);
  }

  /** The menu's current position. */
  get position(): MainMenuPosition {
    return this.#position;
  }

  /** True while the menu animates between full and slim. */
  get animating() {
    return this.#animating;
  }

  /** The user's saved choice of the slim menu on wide screens. False when nothing (or something unreadable) is saved. */
  get prefersCollapsed(): boolean {
    try {
      return localStorage.getItem(this.#storageKey) === 'true';
    } catch {
      // Storage can be unavailable (blocked cookies, a sandboxed frame).
      return false;
    }
  }

  set prefersCollapsed(value: boolean) {
    try {
      localStorage.setItem(this.#storageKey, String(value));
    } catch {
      // Storage unavailable: the choice lasts until the page reloads.
    }
  }

  /**
   * The hamburger: opens the flyover drawer on phones, otherwise switches between full and slim. On wide screens the choice
   * is saved; below `slimBelow` the menu is slim because of the width, so opening it full lasts until the next resize.
   */
  toggle() {
    if (this.#position === 'drawer') {
      this.#options.drawer()?.open();
      return;
    }
    const next = this.#position === 'slim' ? 'full' : 'slim';
    this.#startAnimating();
    this.#setPosition(next);
    const width = this.#sized ? this.#width : this.#host.getBoundingClientRect().width;
    if (width >= this.#slimBelow) {
      this.prefersCollapsed = next === 'slim';
    }
  }

  get #storageKey() {
    return this.#options.storageKey ?? 'prefers-collapsed-menu';
  }

  get #slimBelow() {
    return this.#options.slimBelow ?? 920;
  }

  hostConnected() {
    this.#host.addEventListener('transitionend', this.#onTransitionDone);
    this.#resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        this.#onResize(entry.contentRect.width);
      }
    });
    // The drawer is in the host's shadow root, which exists only after the first update.
    this.#host.updateComplete.then(() => this.#resizeObserver?.observe(this.#host));
  }

  hostDisconnected() {
    this.#host.removeEventListener('transitionend', this.#onTransitionDone);
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = null;
    this.#setAnimating(false);
  }

  #onResize(width: number) {
    this.#width = width;
    const drawer = this.#options.drawer();
    const previous = this.#position;
    let position: MainMenuPosition;
    if (width < (this.#options.drawerBelow ?? 600)) {
      if (drawer) drawer.mode = 'flyover';
      position = 'drawer';
    } else {
      if (drawer) {
        drawer.mode = 'inline';
        drawer.open();
      }
      position = width < this.#slimBelow || this.prefersCollapsed ? 'slim' : 'full';
    }
    // The first size, on page load, is set without animating.
    if (this.#sized && position !== previous && position !== 'drawer' && previous !== 'drawer') {
      this.#startAnimating();
    }
    this.#sized = true;
    this.#setPosition(position);
  }

  // A transition a second click replaces fires transitioncancel, not transitionend; the new one's transitionend (or the
  // fallback timer) ends the animation, so transitioncancel is ignored.
  #onTransitionDone = (event: Event) => {
    if (event.target === this.#host && (event as TransitionEvent).propertyName === 'grid-template-columns') {
      this.#setAnimating(false);
    }
  };

  /** Sets menu-animating for one full/slim change, unless nothing will animate. */
  #startAnimating() {
    const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || this.#host.hasAttribute('no-main-menu')) {
      return;
    }
    this.#setAnimating(true);
    // The transition is 250ms; clear the attribute even if no transitionend arrives (a hidden shell, no column change).
    this.#animationTimer = setTimeout(() => this.#setAnimating(false), 400);
  }

  #setAnimating(value: boolean) {
    clearTimeout(this.#animationTimer);
    this.#animationTimer = undefined;
    this.#animating = value;
    this.#host.toggleAttribute('menu-animating', value);
  }

  #setPosition(position: MainMenuPosition) {
    const changed = position !== this.#position || !this.#host.hasAttribute('main-menu-position');
    this.#position = position;
    this.#host.setAttribute('main-menu-position', position);
    if (changed) {
      this.#options.onPositionChange?.(position);
      this.#host.requestUpdate();
    }
  }
}
