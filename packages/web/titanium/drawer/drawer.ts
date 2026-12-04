import { LitElement, PropertyValues, css, html } from 'lit';
import { customElement, property, query, queryAssignedElements } from 'lit/decorators.js';
import { redispatchEvent } from '@material/web/internal/events/redispatch-event';

/**
 * Titanium drawer - a minimalist fly-out style drawer based on a native dialog
 *
 * @element titanium-drawer
 * @slot - Main drawer content slot
 * @slot header - Content pinned above the scrolling content
 * @slot footer - Content pinned below the scrolling content
 * @csspart dialog - internal native dialog element
 * @csspart header - wrapper around the header slot
 * @csspart main - wrapper around the default slot
 * @csspart footer - wrapper around the footer slot
 * @cssprop [--titanium-drawer-width=300px] Width of the drawer
 * @cssprop [--leavitt-menu-easing=cubic-bezier(0.2, 0, 0, 1)] Easing of the open and close animations
 * @cssprop [--leavitt-toolbar-height=64px] With `card`, the inline drawer is the viewport height less this and 12px
 * @cssprop [--leavitt-control-shape=8px] With `card`, the inline drawer's corner radius
 * @cssprop {Color} [--md-sys-color-outline-variant] Color of left border when open
 * @cssprop {Color} [--md-sys-color-on-background] Color of slotted h3 and h4
 */
@customElement('titanium-drawer')
export class TitaniumDrawer extends LitElement {
  @query('dialog') private accessor dialog!: HTMLDialogElement | null;

  /**
   * Set the position of content fixed when menu is closed. Only takes effect in inline mode.
   */
  @property({ type: Boolean, reflect: true }) accessor fixed: boolean = false;

  /**
   * Reverse the direction of the drawer opening and closing animations
   */
  @property({ type: String, reflect: true }) accessor direction: 'ltr' | 'rtl' = 'ltr';

  @property({ type: Boolean, reflect: true, attribute: 'has-header' }) private accessor hasHeader = false;
  @property({ type: Boolean, reflect: true, attribute: 'has-footer' }) private accessor hasFooter = false;
  @property({ type: Boolean, reflect: true, attribute: 'keep-open-when-going-to-flyover' }) private accessor keepOpenWhenGoingToFlyover = false;

  /**
   * Draw the inline drawer as a card beside the page's content card: control-shape corners, no edge border, and the
   * content card's height (the viewport less `--leavitt-toolbar-height` and a 12px gap). No effect in flyover mode.
   */
  @property({ type: Boolean, reflect: true }) accessor card: boolean = false;

  @property({ type: String, reflect: true, attribute: 'mode' }) accessor mode: 'inline' | 'flyover' | null = null;
  @property({ type: Boolean, reflect: true, attribute: 'open' }) accessor isOpen: boolean = false; //read only

  /**
   * Read only. Set while an inline drawer slides out after `close()`; `open` is already false, so a page column that
   * follows `open` closes alongside the slide.
   */
  @property({ type: Boolean, reflect: true }) accessor closing: boolean = false;

  #closingTimer: ReturnType<typeof setTimeout> | null = null;

  @queryAssignedElements({ slot: 'header' }) private readonly headerElements!: Element[];
  @queryAssignedElements({ slot: 'footer' }) private readonly footerElements!: Element[];

  async updated(changedProps: PropertyValues<this>) {
    if (changedProps.has('mode')) {
      if (this.mode === 'inline') {
        //close the flyover drawer, we are inline
        this.dialog?.close();
      }

      if (this.mode === 'flyover') {
        if (this.isOpen) {
          if (this.keepOpenWhenGoingToFlyover) {
            //we are now in flyover mode, so we need to open the drawer if it was open
            this.dialog?.showModal();
            this.dialog?.removeAttribute('hide');
            this.setBodyOverflow('hidden');
          } else {
            this.#setOpen(false);
          }
        }
      }
    }
  }

  #setOpen(isOpen: boolean) {
    this.#endClosing();
    this.isOpen = isOpen;
    this.dispatchEvent(new Event('open-change'));
  }

  #endClosing() {
    if (this.#closingTimer) {
      clearTimeout(this.#closingTimer);
      this.#closingTimer = null;
    }
    this.closing = false;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#endClosing();
  }

  async firstUpdated() {
    let touchstartX = 0;
    let touchendX = 0;

    this.addEventListener('touchstart', (e) => {
      touchstartX = e.changedTouches[0].screenX;
    });

    this.addEventListener('touchend', (e) => {
      touchendX = e.changedTouches[0].screenX;
      if (touchstartX - touchendX > 50) {
        this.close();
      }
    });

    let mousedownTarget: EventTarget | null = null;
    this.dialog?.addEventListener('mousedown', (e) => {
      mousedownTarget = e.target;
    });

    this.dialog?.addEventListener('click', (e) => {
      const clickedBackdrop = e.target instanceof Element && e.target.nodeName === 'DIALOG';
      const mousedownOnBackdrop = mousedownTarget instanceof Element && mousedownTarget.nodeName === 'DIALOG';
      if (clickedBackdrop && mousedownOnBackdrop) {
        this.close();
      }
    });

    this.dialog?.addEventListener('cancel', (event) => {
      event.preventDefault();
      this.close();
    });

    window.addEventListener('popstate', () => this.dialog?.close(), false);

    // prevent page load @keyframes playing

    await TitaniumDrawer.animationsComplete(this.dialog!);

    await TitaniumDrawer.animationsComplete(this.dialog!);
    this.dialog?.removeAttribute('loading');
  }

  static async animationsComplete(element: HTMLElement) {
    if (!element) return;
    return await Promise.allSettled(element.getAnimations().map((animation) => animation.finished));
  }

  /**
   *  Opens drawer
   */
  open() {
    if (this.mode === 'inline') {
      this.#setOpen(true);
    } else {
      this.dialog?.showModal();
      this.dialog?.removeAttribute('hide');
      this.setBodyOverflow('hidden');
    }
  }

  /**
   *  Opens drawer without animations
   */
  openQuick() {
    this.dialog?.setAttribute('no-animate', '');
    if (this.mode === 'inline') {
      this.#setOpen(true);
    } else {
      this.dialog?.showModal();
      this.dialog?.removeAttribute('hide');
      this.setBodyOverflow('hidden');
    }
    requestAnimationFrame(() => this.dialog?.removeAttribute('no-animate'));
  }

  /**
   *  Closes drawer
   */
  async close() {
    if (this.mode === 'inline') {
      // Already closed or sliding out: a second close() would cut the slide-out short and fire open-change again.
      if (!this.isOpen) {
        return;
      }
      this.#setOpen(false);
      // A closed inline dialog has display: none, so its own animations can't run; the closing state keeps it showing
      // for the 250ms slide-out (not with reduced motion, where nothing slides).
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.closing = true;
        this.#closingTimer = setTimeout(() => this.#endClosing(), 250);
      }
    } else {
      this.dialog?.setAttribute('hide', '');
      await TitaniumDrawer.animationsComplete(this.dialog!);
      this.dialog?.close();
      this.dialog?.removeAttribute('hide');
    }
  }

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  /**
   *  Closes drawer without animations
   */
  closeQuick() {
    if (this.mode === 'inline') {
      this.#setOpen(false);
    } else {
      this.dialog?.close();
    }
  }

  protected setBodyOverflow(value: string) {
    const htmlNode = document.querySelector('html');
    if (htmlNode) {
      htmlNode.style.overflow = value;
    }
  }

  static styles = css`
    :host {
      display: block;
    }

    dialog {
      background-color: var(--titanium-drawer-background-color, var(--md-sys-color-background));
      color: var(--titanium-drawer-color, var(--md-sys-color-on-background));
      box-sizing: border-box;

      grid:
        'content' 1fr
        'footer' auto;
      /* The content column follows the drawer's width rather than its widest child, so an animated width (and a long
         label) never widens the drawer. */
      grid-template-columns: minmax(0, 1fr);
    }

    :host([has-footer]) dialog {
      grid:
        'content' 1fr
        'footer' auto;
    }

    :host([has-header]) dialog {
      grid:
        'header' auto
        'content' 1fr;
    }

    :host([has-footer][has-header]) dialog {
      grid:
        'header' auto
        'content' 1fr
        'footer' auto;
    }

    dialog[loading] {
      visibility: hidden;
    }

    dialog[open] {
      display: grid;

      inset-inline-end: inherit;
      border: 0;
      padding: 0;
      margin: 0;

      flex-direction: column;
      width: var(--titanium-drawer-width, 300px);

      min-height: 100dvh;
      max-height: -webkit-fill-available;

      border-right: 1px solid var(--md-sys-color-outline-variant);
      padding-right: 8px;
      animation: show 250ms var(--leavitt-menu-easing, cubic-bezier(0.2, 0, 0, 1)) normal;
    }

    :host([direction='rtl']) dialog[open] {
      animation: show-reverse 250ms var(--leavitt-menu-easing, cubic-bezier(0.2, 0, 0, 1)) normal;
    }

    main {
      grid-area: content;
      display: grid;
      /* Same as the dialog: wrapper elements (e.g. a section per menu category) can't widen the drawer either. */
      grid-template-columns: minmax(0, 1fr);
      align-content: start;
      scrollbar-color: var(--md-sys-color-surface-container-highest) transparent;
      scrollbar-width: thin;
      overflow-y: auto;
    }

    header,
    footer {
      display: none;

      background-color: var(--titanium-drawer-background-color, var(--md-sys-color-background));
      color: var(--titanium-drawer-color, var(--md-sys-color-on-background));
    }

    :host([has-header]) header {
      display: grid;
      grid-area: header;
    }

    :host([has-footer]) footer {
      grid-area: footer;

      display: flex;
      flex-direction: row;
      padding: 8px 24px;
      gap: 20px;
    }

    footer ::slotted(a) {
      text-decoration: none;
      color: var(--md-sys-color-on-surface-variant);
      font-family: var(--titanium-styles-a-font-family, var(--leavitt-brand-font-family, 'Manrope', sans-serif));
      font-weight: 400;
      font-size: 12px;
      opacity: 0.8;
    }

    :host([mode='inline'][open]) dialog:not([open]) {
      position: sticky;
      top: var(--titanium-drawer-full-height-padding, 48px);

      display: grid;
      inset-inline-start: initial;
      inset-inline-end: inherit;
      border: 0;
      min-width: var(--titanium-drawer-width, 300px);
      padding: 0;
      margin: 0;
      width: var(--titanium-drawer-width, 300px);

      height: calc(100dvh - var(--titanium-drawer-full-height-padding, 48px));

      animation: show 250ms var(--leavitt-menu-easing, cubic-bezier(0.2, 0, 0, 1)) normal;
    }

    :host([mode='inline'][open][direction='rtl']) dialog:not([open]) {
      animation: show-reverse 250ms var(--leavitt-menu-easing, cubic-bezier(0.2, 0, 0, 1)) normal;
    }

    dialog[no-animate][open],
    :host([mode='inline'][open]) dialog[no-animate]:not([open]) {
      animation: none !important;
    }

    /* Reduced motion: the drawer opens and closes without sliding. */
    @media (prefers-reduced-motion: reduce) {
      dialog,
      dialog::backdrop {
        animation: none !important;
        transition: none !important;
      }
    }

    ::slotted(h3) {
      font-family: var(--leavitt-brand-font-family, 'Manrope', sans-serif);
      color: var(--md-sys-color-on-background);
      margin: 0px;
      font-weight: 700;
      padding: 12px 0px 4px 16px;
    }

    ::slotted(h4) {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      color: var(--md-sys-color-on-background);
      font-weight: 700;
      margin: 0px;
      padding: 16px 16px 8px 16px;
      min-height: 24px;
    }

    ::slotted(h4[sub]) {
      font-weight: 600;
      font-size: 14px;
      padding: 4px 12px 2px 66px;
      cursor: inherit;
    }

    dialog[hide] {
      animation: close 250ms var(--leavitt-menu-easing, cubic-bezier(0.2, 0, 0, 1)) normal;
    }

    :host([direction='rtl']) dialog[hide] {
      animation: close-reverse 250ms var(--leavitt-menu-easing, cubic-bezier(0.2, 0, 0, 1)) normal;
    }

    /* Closing inline: the dialog is already closed (open is false), so this keeps it in place while it slides out. */
    :host([mode='inline'][closing]) dialog:not([open]) {
      position: sticky;
      top: var(--titanium-drawer-full-height-padding, 48px);
      display: grid;
      inset-inline-start: initial;
      inset-inline-end: inherit;
      border: 0;
      padding: 0;
      margin: 0;
      width: var(--titanium-drawer-width, 300px);
      min-width: var(--titanium-drawer-width, 300px);
      height: calc(100dvh - var(--titanium-drawer-full-height-padding, 48px));
      animation: close 250ms var(--leavitt-menu-easing, cubic-bezier(0.2, 0, 0, 1)) forwards;
    }

    :host([mode='inline'][closing][direction='rtl']) dialog:not([open]) {
      animation-name: close-reverse;
    }

    /* Card: beside the content card, with its corners and height (vh, not dvh: Safari doesn't update dvh while a drawer is
       open). */
    :host([card][mode='inline'][open]) dialog:not([open]),
    :host([card][mode='inline'][closing]) dialog:not([open]) {
      top: 0;
      height: calc(100vh - var(--leavitt-toolbar-height, 64px) - 12px);
      border-radius: var(--leavitt-control-shape, 8px);
      overflow: hidden;
    }

    :host([card][mode='inline']) header {
      border-radius: var(--leavitt-control-shape, 8px) var(--leavitt-control-shape, 8px) 0 0;
      padding-top: 16px;
    }

    @keyframes show {
      from {
        transform: translateX(-110%);
      }
      to {
        transform: translateX(0%);
      }
    }

    @keyframes close {
      to {
        transform: translateX(-110%);
      }
    }

    @keyframes show-reverse {
      from {
        transform: translateX(110%);
      }
      to {
        transform: translateX(0%);
      }
    }

    @keyframes close-reverse {
      to {
        transform: translateX(110%);
      }
    }

    dialog::backdrop {
      background-color: rgba(0, 0, 0, 0.5);
    }

    @supports ((backdrop-filter: blur(10px)) or (-webkit-backdrop-filter: blur(10px))) {
      dialog::backdrop {
        backdrop-filter: blur(3px);
        /* Not supported yet */
        transition: backdrop-filter 0.5s ease;
      }
    }
  `;

  render() {
    return html`<dialog
      loading
      @close=${(e) => {
        this.setBodyOverflow('');
        redispatchEvent(this, e);
      }}
      @toggle=${(e) => {
        //isOpen state is fully managed by the drawer when not in flyover mode
        if (this.mode === 'flyover') {
          const isOpen = e.target?.hasAttribute('open');
          this.#setOpen(isOpen);
        }

        redispatchEvent(this, e);
      }}
      part="dialog"
    >
      <header part="header"><slot name="header" @slotchange=${() => (this.hasHeader = this.headerElements.length > 0)}></slot></header>
      <main part="main"><slot></slot></main>
      <footer part="footer"><slot name="footer" @slotchange=${() => (this.hasFooter = this.footerElements.length > 0)}></slot></footer>
    </dialog>`;
  }
}
