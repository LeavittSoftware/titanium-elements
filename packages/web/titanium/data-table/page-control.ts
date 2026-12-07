import { css, html, LitElement } from 'lit';
import { property, customElement, queryAsync } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { MdFilledSelect } from '@material/web/select/filled-select.js';

import '@material/web/icon/icon';
import '@material/web/iconbutton/outlined-icon-button';
import '@material/web/select/filled-select.js';
import '@material/web/select/select-option.js';

/**
 * Material design page control with page size selector!
 *
 * @element titanium-page-control
 *
 * @fires action - Fired when take or page is changed by click or keyboard action. Replaces `take-changed` and `page-changed`.
 *
 * @cssprop [--titanium-page-control-font-family=var(--leavitt-brand-font-family)] - page control font family
 */
@customElement('titanium-page-control')
export class TitaniumPageControl extends LitElement {
  /**
   * Available page sizes
   */
  @property({ type: Array }) accessor pageSizes: Array<number> = [10, 15, 20, 50];

  /**
   * The default page size before the user changes it
   */
  @property({ type: Number, attribute: 'default-page-size' }) accessor defaultPageSize: number = 10;

  /**
   * Current page of data the table is on
   */
  @property({ type: Number }) accessor page: number = 0;

  /**
   * Total number of items in all pages.
   */
  @property({ type: Number }) accessor count: number = 0;

  /**
   * Local storage key to save the current page size.
   */
  @property({ type: String, attribute: 'local-storage-key' }) accessor localStorageKey: string = '';

  /**
   * Label for the page control. If not provided, defaults to 'Items per page'.
   */
  @property({ type: String }) accessor label: string = 'Items per page';

  /**
   * Disables the page control select and page navigation buttons when true
   */
  @property({ type: Boolean }) accessor disabled: boolean = false;

  @queryAsync('md-select') protected accessor select!: MdFilledSelect;

  /**
   * Gets or sets take value and assigns it to local storage.
   */
  get take() {
    const take = Number(window.localStorage.getItem(this.localStorageKey)) || 0;
    if (take > 0) {
      return take;
    }

    const defaultTake = this.pageSizes.includes(this.defaultPageSize) ? this.defaultPageSize : (this.pageSizes?.[0] ?? 1);
    return defaultTake;
  }
  @property({ type: Number })
  set take(val: number) {
    this.page = 0;
    if (!this.pageSizes.includes(val)) {
      this.pageSizes = [...this.pageSizes, val].sort((a, b) => a - b);
    }
    localStorage.setItem(this.localStorageKey, String(val));
  }

  #getPageStats(page: number, count: number) {
    if (!count) {
      return '0-0 of 0';
    }
    const startOfPage = count === 0 ? count : page * this.take + 1;
    const endOfPage = (page + 1) * this.take > count ? count : (page + 1) * this.take;
    return `${startOfPage}-${endOfPage} of ${count}`;
  }

  #handleNextPageClick() {
    const nextPage = this.page + 1;
    if (nextPage * this.take >= this.count) {
      return;
    }
    this.#setPage(this.page + 1);
    this.dispatchEvent(new CustomEvent('action', { composed: true }));
  }

  #handleLastPageClick() {
    if (this.page === 0) {
      return;
    }
    this.#setPage(this.page - 1);
    this.dispatchEvent(new CustomEvent('action', { composed: true }));
  }

  #setPage(value: number) {
    this.page = value;
  }

  static styles = css`
    :host {
      display: inline-block;
      font-family: var(--titanium-page-control-font-family, var(--leavitt-brand-font-family, 'Manrope', sans-serif));
      -webkit-font-smoothing: antialiased;
    }

    table-controls {
      display: flex;
      flex-direction: row;
      flex-wrap: wrap;
      justify-content: start;
      align-items: center;
      max-width: 450px;
      min-width: 0;

      font-size: 14px;
      font-weight: 400;
      letter-spacing: 0.011em;
      line-height: 20px;
      gap: 12px;
      user-select: none;
    }

    table-paging {
      display: flex;
      gap: 8px;
    }

    md-filled-select {
      min-width: 84px;
      overflow: hidden;
      border-radius: 8px;
      --md-filled-select-text-field-container-color: var(--leavitt-field-container-color, var(--md-sys-color-surface-container-high));
      --md-filled-select-text-field-container-shape: var(--leavitt-control-shape, 8px);
      --md-filled-field-container-shape: var(--leavitt-control-shape, 8px);
      --md-menu-container-shape: var(--leavitt-control-shape, 8px);

      --md-filled-select-text-field-active-indicator-height: 0;
      --md-filled-select-text-field-error-active-indicator-height: 0;
      --md-filled-select-text-field-hover-active-indicator-height: 0;
      --md-filled-select-text-field-disabled-active-indicator-height: 0;

      /* 32px tall, like the header tool buttons: 4px above and below the 24px line. */
      --md-filled-field-top-space: 4px;
      --md-filled-field-bottom-space: 4px;
      --md-filled-select-text-field-input-text-size: 14px;
      --md-filled-select-text-field-trailing-icon-size: 20px;
      --md-filled-field-trailing-space: 8px;
      --md-filled-field-leading-space: 12px;
    }

    /* The range (1-10 of 52): small, bold and muted. */
    span[page-stats] {
      font-size: 13px;
      font-weight: 700;
      color: var(--md-sys-color-on-surface-variant);
      white-space: nowrap;
    }

    /* Previous and next: 32px outlined squares, as tall as the select and the header tool buttons, with 8px corners. */
    md-outlined-icon-button {
      --md-outlined-icon-button-container-width: 32px;
      --md-outlined-icon-button-container-height: 32px;
      --md-outlined-icon-button-icon-size: 20px;
      width: 32px;
      height: 32px;
      --md-outlined-icon-button-container-shape: var(--leavitt-control-shape, 8px);
      --md-focus-ring-shape: var(--leavitt-control-shape, 8px);
      margin: 0;
    }

    [hidden] {
      display: none;
    }
  `;

  render() {
    return html`
      <table-controls>
        <div ellipsis>${this.label}</div>
        <md-filled-select
          ?disabled=${this.disabled}
          @request-selection=${(e) => {
            e.stopPropagation();
            this.take = Number(e.target.value);
            this.dispatchEvent(new CustomEvent('action', { composed: true }));
          }}
        >
          ${repeat(
            this.pageSizes,
            (o) => o,
            (o) =>
              html` <md-select-option ?selected=${this.take === o} value=${o}>
                <div slot="headline">${o}</div>
              </md-select-option>`
          )}
        </md-filled-select>
        <span page-stats>${this.#getPageStats(this.page, this.count)}</span>
        <table-paging>
          <md-outlined-icon-button
            aria-label="Previous page"
            title="Previous page"
            @click=${this.#handleLastPageClick}
            ?disabled=${this.page === 0 || !this.count || this.disabled}
          >
            <md-icon>keyboard_arrow_left</md-icon>
          </md-outlined-icon-button>
          <md-outlined-icon-button
            aria-label="Next page"
            title="Next page"
            @click=${this.#handleNextPageClick}
            ?disabled=${!this.count || (this.page + 1) * this.take >= this.count || this.disabled}
          >
            <md-icon>keyboard_arrow_right</md-icon>
          </md-outlined-icon-button>
        </table-paging>
      </table-controls>
    `;
  }
}
