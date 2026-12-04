import { css, html, LitElement, PropertyValues, unsafeCSS } from 'lit';
import { property, customElement, query, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';

import '@material/web/progress/circular-progress';
import '@material/web/textfield/filled-text-field';

import '@material/web/iconbutton/icon-button';
import '@material/web/icon/icon';

import '@material/web/menu/menu';
import '@material/web/menu/menu-item';

import { DOMEvent } from '../types/dom-event';
import { CloseMenuEvent, MenuItem } from '@material/web/menu/menu';
import { MdFilledTextField } from '@material/web/textfield/filled-text-field';
import { Menu } from '@material/web/menu/internal/menu';
import { promiseTracking } from '../../titanium/helpers/promise-tracking';
import { Identifier } from '../types/identifier-interface';
import { redispatchEvent } from '@material/web/internal/events/redispatch-event';
import { ThemePreference } from '../../leavitt/theme/theme-preference';
import { showMdMenu } from '../helpers/show-md-menu';
import { getRunningAncestorAnimations, waitForAncestorAnimations } from '../helpers/ancestor-animations';

/**
 *  Free space below the field, in pixels, needed for the menu to open downward. Enough for a few rows; the menu
 *  shrinks to fit the space it gets.
 */
const minSpaceBelow = 240;

/**
 *  Gap, in pixels, kept between the menu and the edge of the viewport.
 */
const viewportMargin = 8;

/**
 *  Tallest the menu gets when there is room.
 */
const menuMaxHeight = 500;

@customElement('titanium-single-select-base')
export class TitaniumSingleSelectBase<T extends Identifier> extends ThemePreference(LitElement) {
  @promiseTracking('trackLoadingPromise')
  @state()
  accessor isLoading = false;
  declare trackLoadingPromise: (promise: Promise<unknown>) => Promise<void>;

  @state() protected accessor searchTerm: string = '';
  @state() protected accessor suggestions: Array<T> = [];

  //Suggestions shown to the user when no search terms are present
  @state() protected accessor defaultSuggestions: Array<T> = [];

  @query('md-menu[suggestions]') protected accessor menu!: Menu;

  /**
   *  Sets floating label value.
   */
  @property({ type: String }) accessor label: string = 'Single select';

  /**
   *  Sets placeholder text value.
   */
  @property({ type: String }) accessor placeholder: string = 'Search for a entity';

  /**
   *  The entity object selected by the user.
   */
  @property({ type: Object }) accessor selected: T | null = null;

  /**
   *  Whether or not the input should be disabled.
   */
  @property({ type: Boolean }) accessor disabled: boolean = false;

  /**
   *  Disables the asterisk on the floating label, when the text field is required.
   */
  @property({ type: Boolean, attribute: 'no-asterisk' }) accessor noAsterisk: boolean = false;

  /**
   * Describes what, if any, type of autocomplete functionality the input
   * should provide.
   *
   * https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete
   */
  @property({ reflect: true, type: String }) accessor autocomplete = '';

  /**
   * Describes what, if any, type of spellcheck functionality the input
   * should provide.
   *
   * https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/spellcheck
   */
  @property({ reflect: true, type: Boolean }) accessor spellcheck = false;

  /**
   * Gets or sets whether or not the text field is in a visually invalid state.
   *
   * This error state overrides the error state controlled by
   * `reportValidity()`.
   */
  @property({ type: Boolean }) accessor error: boolean = false;

  @property({ type: String }) accessor errorText: string = '';

  /**
   *  Displays error state if input is empty and input is blurred.
   */
  @property({ type: Boolean }) accessor required: boolean = false;

  /**
   * An optional prefix to display before the input value.
   */
  @property({ type: String }) accessor prefixText: string = '';

  /**
   * An optional suffix to display after the input value.
   */
  @property({ type: String }) accessor suffixText: string = '';

  /**
   * Whether or not the text field has a leading icon. Used for SSR.
   */
  @property({ type: Boolean }) accessor hasLeadingIcon: boolean = false;

  /**
   * Whether or not the text field has a trailing icon. Used for SSR.
   */
  @property({ type: Boolean }) accessor hasTrailingIcon: boolean = false;

  /**
   * Prevents menu from automatically showing on focus.
   */
  @property({ type: Boolean, attribute: 'disable-menu-open-on-focus' }) accessor disableMenuOpenOnFocus: boolean = false;

  /**
   * Conveys additional information below the text field, such as how it should
   * be used.
   */
  @property({ type: String }) accessor supportingText: string = '';

  /**
   * Override the input text CSS `direction`. Useful for RTL languages that use
   * LTR notation for fractions.
   */
  @property({ type: String }) accessor textDirection: string = '';
  @property({ type: String }) accessor pathToSelectedText: string = 'Name';

  @property() positioning: 'absolute' | 'fixed' | 'document' | 'popover' = 'popover';

  /**
   * When enabled, uses a ResizeObserver to keep the dropdown menu width
   * in sync with the text field width.
   */
  @property({ type: Boolean, attribute: 'match-input-width' }) accessor matchInputWidth: boolean = false;

  @state() private accessor menuWidth: number | undefined;

  /**
   *  Set while the menu opens above the field (there was too little room below).
   */
  @property({ type: Boolean, attribute: 'opens-up', reflect: true }) private accessor opensUp: boolean = false;

  /**
   *  The room on the side the menu opens to, less a margin; the menu never runs past the viewport.
   */
  @state() private accessor menuRoom: number | undefined;

  #resizeObserver: ResizeObserver | null = null;

  @state() protected accessor count: number = 0;

  /**
   *  True from a keystroke until the search results for it arrive in `showSuggestions()`.
   */
  @state() private accessor awaitingResults: boolean = false;

  @property({ type: Boolean, attribute: 'menu-open', reflect: true }) private accessor menuOpen: boolean = false;
  @property({ type: Boolean, reflect: true, attribute: 'large' }) accessor large: boolean = false;
  /**
   *  Opens the standard menu at least as wide as the field. (It used to open an inverse-surface menu joined to the field.)
   */
  @property({ type: Boolean, reflect: true, attribute: 'shaped' }) accessor shaped: boolean = false;

  getTextField() {
    return this.shadowRoot?.querySelector('md-filled-text-field');
  }

  async firstUpdated() {
    const textField = this.getTextField();
    if (textField && this.required) {
      const originalCheckValidity = textField?.checkValidity;
      textField.checkValidity = () => !!this.selected && originalCheckValidity.call(textField);
    }
  }

  #observeInputWidth() {
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        this.menuWidth = entry.contentRect.width;
      }
    });
    this.#resizeObserver.observe(this);
  }

  /**
   *  `match-input-width` holds the menu to the field's width; `shaped` makes it at least the field's width. The height
   *  is capped to the room on the side it opens to.
   */
  #menuStyle() {
    const styles: Array<string> = [];
    if (this.menuWidth && this.matchInputWidth) {
      styles.push(`min-width: ${this.menuWidth}px`, `max-width: ${this.menuWidth}px`);
    } else if (this.menuWidth && this.shaped) {
      styles.push(`min-width: ${this.menuWidth}px`);
    }
    // The room goes in a custom property, not an inline max-height, so a site's ::part(menu) { max-height } still wins.
    if (this.menuRoom !== undefined) {
      styles.push(`--_menu-room: ${this.menuRoom}px`);
    }
    return styles.join('; ');
  }

  /**
   *  Opens downward whenever there is reasonable room below the field, and upward only near the bottom of the
   *  viewport when there is more room above, and caps the menu to that room. md-menu's own flip logic ran the menu to
   *  the window's edge (over the toolbar, or off the bottom). The menu renders with `no-vertical-flip` so the choice
   *  holds while it is open.
   */
  #chooseDirection() {
    const rect = this.getTextField()?.getBoundingClientRect();
    if (!rect) {
      return;
    }
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    this.opensUp = spaceBelow < minSpaceBelow && spaceAbove > spaceBelow;
    this.menuRoom = Math.max(0, Math.floor((this.opensUp ? spaceAbove : spaceBelow) - viewportMargin));
  }

  /**
   *  Opens the suggestions menu: picks the side with room (once a moving dialog has settled) and opens it through
   *  `showMdMenu`. Subclasses that open the menu themselves should call this.
   */
  protected async openMenu() {
    if (!this.menuOpen) {
      await waitForAncestorAnimations(this);
      this.#chooseDirection();
      await this.updateComplete;
    }
    await showMdMenu(this.menu);
  }

  #stopObservingInputWidth() {
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = null;
    this.menuWidth = undefined;
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.matchInputWidth || this.shaped) {
      this.#observeInputWidth();
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#stopObservingInputWidth();
  }

  update(changed: PropertyValues<this>) {
    // Firefox does not support popover. Fall-back to using fixed.
    if (changed.has('positioning') && this.positioning === 'popover' && !this.showPopover) {
      this.positioning = 'fixed';
    }

    if (changed.has('matchInputWidth') || changed.has('shaped')) {
      if (this.matchInputWidth || this.shaped) {
        this.#observeInputWidth();
      } else {
        this.#stopObservingInputWidth();
      }
    }

    super.update(changed);

    // The menu stays open while the user types, and md-menu only measures its surface when it
    // opens. Measure again when the list changes so the surface fits the new results.
    const changedProperties = changed as Map<string, unknown>;
    if (this.menuOpen && (changedProperties.has('suggestions') || changedProperties.has('awaitingResults'))) {
      this.menu?.reposition();
    }
  }

  setCustomValidity(error: string) {
    this.getTextField()?.setCustomValidity(error);
  }

  /**
   *  Resets the selected entity, search term and suggestions.
   */
  async reset() {
    this.softReset();
    this.selected = null;

    const textField = this.getTextField();
    if (textField) {
      textField.error = false;
      textField.errorText = '';
      textField.reset();
    }
  }

  /**
   *  Resets search term and suggestions.
   */
  softReset() {
    this.searchTerm = '';
    this.suggestions = [];
    this.awaitingResults = false;
  }

  /**
   * Selects all the text in the text field.
   *
   * https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/select
   */
  async select() {
    this.getTextField()?.select();
  }

  /**
   *  Sets focus on the input.
   */
  async focus() {
    this.getTextField()?.focus();
  }

  /**
   *  Returns true if the input passes validity checks.
   */
  checkValidity() {
    return this.getTextField()?.checkValidity() && this.customCheckValidity();
  }

  /**
   *  Whether the input is showing an error, either set through `error` or reported by `reportValidity()`.
   */
  get hasError() {
    // md-filled-text-field exposes hasError at runtime; its typings mark it private.
    const textField = this.getTextField() as unknown as { hasError?: boolean } | null;
    return this.error || !!textField?.hasError;
  }

  /**
   *  Runs checkValidity() method, and if it returns false, then it reports to the user that the input is invalid.
   */
  reportValidity() {
    return this.getTextField()?.reportValidity() && this.customReportValidity();
  }

  protected customCheckValidity() {
    this.errorText = 'Please fill out this field';
    if (!this.selected && this.getTextField()?.value) {
      return false;
    }

    if (!this.required && !this.selected) {
      return true;
    }

    return !!this.selected;
  }

  protected customReportValidity() {
    if (!this.customCheckValidity()) {
      this.error = true;
    } else {
      this.error = false;
      this.errorText = '';
    }
    return !this.error;
  }

  protected async setSelected(entity: T | null) {
    const previouslySelected = this.selected;
    this.selected = entity;
    if (this.selected) {
      this.softReset();
      setTimeout(() => {
        this.reportValidity();
      }, 0);
    }

    if (previouslySelected?.Id !== this.selected?.Id) {
      this.dispatchEvent(new Event('selected'));
    }
  }

  protected onInputChanged(searchTerm: string) {
    console.log(searchTerm);
  }

  protected async showSuggestions(suggestions: Array<T>, totalSuggestionCount: number) {
    // The user picked an item while this search was still running. Its results are stale.
    if (this.selected && !this.searchTerm) {
      return;
    }

    this.suggestions = suggestions;
    this.count = totalSuggestionCount;
    this.awaitingResults = false;
    await this.updateComplete;
    await this.openMenu();
  }

  async #onInput(searchTerm: string) {
    // Keep the menu open while typing. The previous results stay in place until the new ones
    // arrive in showSuggestions(). Closing and reopening on every keystroke raced md-menu's close
    // animation and could leave the menu open with its popover hidden.
    if (!searchTerm && !this.defaultSuggestions.length) {
      this.menu.close();
    }

    this.setSelected(null);
    if (!searchTerm) {
      this.suggestions = this.defaultSuggestions;
      this.count = this.defaultSuggestions.length;
    }
    this.awaitingResults = !!searchTerm;
    this.searchTerm = searchTerm;

    // Clear an error that is already showing once the input is valid again, e.g. after clearing
    // the text of an optional select. Only reports when valid so screen readers do not
    // re-announce an unchanged error on every keystroke.
    if (this.hasError) {
      await this.updateComplete;
      if (this.checkValidity()) {
        this.reportValidity();
      }
    }
    await this.updateComplete;

    this.onInputChanged(searchTerm);
  }

  static styles = [
    css`
      :host {
        display: block;
        position: relative;

        --md-filled-text-field-container-shape: var(--leavitt-control-shape, 8px);
        --md-filled-field-container-shape: var(--leavitt-control-shape, 8px);
        /* The menu is a white card (a raised surface in dark) with Material's shadow and 8px corners. */
        --md-menu-container-color: var(--leavitt-menu-container-color, var(--leavitt-content-background-color, var(--md-sys-color-surface-container)));
        --md-menu-container-shape: var(--leavitt-control-shape, 8px);

        --md-filled-text-field-active-indicator-height: 0;
        --md-filled-text-field-error-active-indicator-height: 0;
        --md-filled-text-field-hover-active-indicator-height: 0;
        --md-filled-text-field-focus-active-indicator-height: 0;
        --md-filled-text-field-disabled-active-indicator-height: 0;

        /* Compact: 44px tall (10px above and below a 24px line), 15px text and a 24px leading icon, like the toolbar
           search box. */
        --md-filled-text-field-input-text-size: 15px;
        --md-filled-text-field-input-text-line-height: 24px;
        --md-filled-text-field-label-text-size: 15px;
        --md-filled-text-field-top-space: 10px;
        --md-filled-text-field-bottom-space: 10px;
        --md-filled-text-field-leading-icon-size: 24px;
        --md-icon-size: 20px;

        --md-filled-text-field-with-leading-icon-leading-space: 12px;
        --md-filled-text-field-with-trailing-icon-trailing-space: 12px;

        /* Menu rows 40px, or 56px with a second line (6px above and below the two 44px lines of text; a 40px picture fits
           inside); the selected row is mint with navy text in both themes. */
        --md-menu-item-top-space: 6px;
        --md-menu-item-bottom-space: 6px;
        --md-menu-item-one-line-container-height: 40px;
        --md-menu-item-two-line-container-height: 56px;
        --md-menu-item-selected-container-color: var(--md-sys-color-secondary-container);
        --md-menu-item-selected-label-text-color: var(--md-sys-color-on-secondary-container);
      }

      /* iOS Safari zooms the page when a field under 16px gets focus, so touch screens type at 16px. */
      @media (pointer: coarse) {
        :host {
          --md-filled-text-field-input-text-size: 16px;
        }
      }

      md-filled-text-field {
        width: 100%;
      }

      md-circular-progress {
        --md-circular-progress-size: 40px;
        margin-right: 6px;
      }

      md-menu-item {
        min-width: 300px;
      }

      /* At most 500px, and no taller than the room on the side it opens to (--_menu-room, set when it opens). */
      md-menu[suggestions] {
        max-height: min(${unsafeCSS(menuMaxHeight)}px, var(--_menu-room, ${unsafeCSS(menuMaxHeight)}px));
      }

      :host([large]) {
        --md-filled-text-field-container-shape: 28px;
      }

      md-menu-item[inert] {
        --md-menu-item-bottom-space: 4px;
        --md-menu-item-top-space: 4px;
        --md-menu-item-two-line-container-height: 50px;
        --md-menu-item-supporting-text-size: 12px;
        background-color: var(--md-sys-color-surface-container-high);
        color: var(--md-sys-color-on-surface);
        --md-menu-item-label-text-color: var(--md-sys-color-on-surface);
        --md-menu-item-supporting-text-color: var(--md-sys-color-on-surface);
        --md-menu-item-trailing-supporting-text-color: var(--md-sys-color-on-surface);
      }

      img[leading] {
        width: 24px;
        height: 24px;
      }

      /* A selected person's picture fills most of the 44px field: 32px with 6px corners, inset 6px on every side, 12px
         from the name. */
      md-filled-text-field:has(> profile-picture[slot='leading-icon']) {
        --md-filled-text-field-leading-icon-size: 32px;
        --md-filled-text-field-with-leading-icon-leading-space: 6px;
        --md-filled-text-field-icon-input-space: 12px;
      }

      profile-picture[slot='leading-icon'] {
        --profile-picture-shape: 6px;
      }

      /* In the large select's pill the picture sits 10px in, clear of the curve. */
      :host([large]) md-filled-text-field:has(> profile-picture[slot='leading-icon']) {
        --md-filled-text-field-with-leading-icon-leading-space: 10px;
      }

      img[company-mark] {
        width: 40px;
        height: 40px;
      }

      [summary] {
        padding: 0px 16px 4px 16px;
        font-family: var(--leavitt-brand-font-family, 'Manrope', sans-serif);
        line-height: 18px;
        font-size: 13px;
        color: var(--md-sys-color-on-surface);
      }

      [hidden] {
        display: none !important;
      }
    `,
  ];

  // Override to create custom menu items for type T
  protected renderSuggestion(entity: T) {
    return html`<md-menu-item .item=${entity} ?selected=${this.selected?.Id === entity.Id}>
      <slot name="trailing-icon" slot="trailing-icon"></slot>
      <span slot="headline">${entity.Id}</span>
    </md-menu-item>`;
  }

  protected renderSelectedLeadingInputSlot(_entity: T) {}

  #canOpenWithoutTyping() {
    return !this.selected && !this.disableMenuOpenOnFocus && (!!this.searchTerm || !!this.suggestions.length);
  }

  async #onFocus() {
    if (this.selected) {
      this.select();
      return;
    }

    if (!this.searchTerm && this.defaultSuggestions) {
      this.suggestions = this.defaultSuggestions;
    }

    if (!this.#canOpenWithoutTyping()) {
      return;
    }

    // A dialog or drawer focuses its first field as it opens, then animates into place. That focus
    // is not the user asking for suggestions, and a menu opened now would be positioned against the
    // field mid-animation, so leave it closed. Clicking the field or typing opens it.
    await new Promise((resolve) => setTimeout(resolve));
    if (getRunningAncestorAnimations(this).length || !this.matches(':focus-within')) {
      return;
    }

    this.openMenu();
  }

  #onClick(e: MouseEvent) {
    // The clear button and other trailing content handle their own clicks.
    if (e.composedPath().some((el) => el instanceof HTMLElement && el.slot === 'trailing-icon')) {
      return;
    }

    if (!this.menu?.open && this.#canOpenWithoutTyping()) {
      this.openMenu();
    }
  }

  #renderTrailingInputSlot() {
    return html`<div slot="trailing-icon">
      <md-circular-progress ?indeterminate=${this.isLoading} ?hidden=${!this.isLoading}></md-circular-progress>
      <md-icon-button
        ?hidden=${this.isLoading || !this.selected}
        ?disabled=${this.disabled}
        title="Clear selection"
        @click=${async (e: MouseEvent) => {
          e.preventDefault();
          this.setSelected(null);
          this.focus();
        }}
      >
        <md-icon>close</md-icon>
      </md-icon-button>
      ${this.renderTrailingInputSlot()}
    </div>`;
  }

  protected renderTrailingInputSlot() {
    return html``;
  }

  protected renderLeadingInputSlot() {
    return html`<slot name="leading-icon" slot="leading-icon"><md-icon>search</md-icon></slot>`;
  }

  protected renderTrailingSlot() {
    return html``;
  }

  protected renderTrailingMenuSlot() {
    return html``;
  }

  render() {
    return html`
      <md-filled-text-field
        id="menu-anchor"
        aria-haspopup="true"
        aria-controls="menu"
        .disabled=${this.disabled}
        ?error=${this.error}
        .errorText=${this.errorText}
        .label=${this.label}
        .required=${this.required}
        .prefixText=${this.prefixText}
        .suffixText=${this.suffixText}
        .hasLeadingIcon=${this.hasLeadingIcon}
        .hasTrailingIcon=${this.hasTrailingIcon}
        .supportingText=${this.supportingText}
        .textDirection=${this.textDirection}
        .placeholder=${this.placeholder}
        .autocomplete=${this.autocomplete}
        .spellcheck=${this.spellcheck}
        .noAsterisk=${this.noAsterisk}
        .value=${this.selected?.[this.pathToSelectedText] || this.searchTerm || ''}
        default-focus="0"
        @keydown=${(e: KeyboardEvent) => {
          if (this.suggestions.length > 0 && (e.key == 'Enter' || e.key == 'ArrowDown' || e.key == 'ArrowUp')) {
            if (!this.menu.open) {
              this.openMenu();
            }
            e.stopPropagation();
            this.menu?.activateNextItem();
          }
          if (e.key == 'Tab' || e.key == 'Escape') {
            if (this.menu?.open) {
              this.menu.close();
            }
          }
        }}
        @input=${async (e: DOMEvent<MdFilledTextField>) => this.#onInput(e.target.value)}
        @focus=${() => this.#onFocus()}
        @click=${(e: MouseEvent) => this.#onClick(e)}
      >
        ${this.selected ? this.renderSelectedLeadingInputSlot(this.selected) : this.renderLeadingInputSlot()} ${this.#renderTrailingInputSlot()}
      </md-filled-text-field>
      <md-menu
        part="menu"
        suggestions
        style=${this.#menuStyle()}
        @opening=${(e) => {
          redispatchEvent(this, e);
          this.menuOpen = true;
        }}
        @opened=${(e) => redispatchEvent(this, e)}
        @closing=${(e) => {
          redispatchEvent(this, e);
          this.menuOpen = false;
        }}
        @closed=${(e) => {
          redispatchEvent(this, e);
          // The direction is chosen again on the next open; keep it through the closing animation so the menu doesn't jump.
          this.opensUp = false;
        }}
        .positioning=${this.positioning}
        id="menu"
        anchor="menu-anchor"
        anchor-corner=${this.opensUp ? 'start-start' : 'end-start'}
        menu-corner=${this.opensUp ? 'end-start' : 'start-start'}
        no-vertical-flip
        default-focus="list-root"
        skip-restore-focus
        @close-menu=${(e: CloseMenuEvent) => {
          const selectedMenuItem = (e.detail.itemPath?.[0] ?? null) as MenuItem & { item: T };
          this.setSelected(selectedMenuItem?.item);
        }}
      >
        ${
          !this.searchTerm
            ? ''
            : this.awaitingResults || this.isLoading
              ? html`<div summary>Searching for '${this.searchTerm}'…</div>`
              : html`<div summary>Showing ${this.suggestions.length} of ${this.count} result${this.count === 1 ? '' : 's'} for '${this.searchTerm}'</div>`
        }
        ${repeat(
          this.suggestions,
          (item) => item?.Id,
          (item) => this.renderSuggestion(item)
        )}
        ${this.renderTrailingMenuSlot()}
      </md-menu>
      ${this.renderTrailingSlot()}
    `;
  }
}
