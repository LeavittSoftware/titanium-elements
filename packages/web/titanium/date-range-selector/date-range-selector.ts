import '@material/web/icon/icon';
import '@material/web/field/filled-field';
import '@material/web/menu/menu';
import '@material/web/button/text-button';
import '@material/web/button/filled-tonal-button';

import '@material/web/list/list';
import '@material/web/list/list-item';

import '../date-input/date-input';

import { css, LitElement, nothing } from 'lit';
import { html } from 'lit';
import { property, customElement, query, state } from 'lit/decorators.js';
import dayjs from 'dayjs/esm';
import { DateRangeOption } from './types/date-range-option';
import { DateRangeKey } from './types/date-range-key';
import { DateRanges } from './types/date-ranges';
import { TitaniumDateInput } from '../date-input/date-input';
import { DOMEvent } from '../types/dom-event';
import { Menu } from '@material/web/menu/internal/menu';
import { List } from '@material/web/list/internal/list';
import { humanizeRange } from './types/range-label';
import { redispatchEvent } from '@material/web/internal/events/redispatch-event';

/**
 *  Date range selector that allows selection from a list of pre-defined ranges or a custom range
 *
 *  @element titanium-date-range-selector
 *
 *  @fires date-range-changed - Fired when a range selection is made or cleared or the start or end date are changed to a valid combination
 *
 */
@customElement('titanium-date-range-selector')
export class TitaniumDateRangeSelector extends LitElement {
  /**
   *  The selected selected range.
   */
  @property({ type: String }) accessor range: string = 'custom';

  /**
  //  *  The selected start date.
  //  */
  @property({ type: String }) accessor startDate: string = '';

  // /**
  //  *  The selected end date.
  //  */
  @property({ type: String }) accessor endDate: string = '';

  /**
   *  Sets floating label value.
   */
  @property({ type: String }) accessor label: string = '';

  /**
   *  Type of date inputs
   */
  @property({ type: String }) accessor type: 'date' | 'datetime-local' = 'date';

  /**
   *  Whether or not the input should be disabled
   */
  @property({ type: Boolean, reflect: true }) accessor disabled: boolean = false;

  /**
   *  Override default ranges with custom options. Needs to contain, at least, 'allTime'.
   */
  @property({ type: Object }) accessor customDateRanges: Map<string, DateRangeOption> | null = null;

  /**
   * Conveys additional information below the text field, such as how it should
   * be used.
   */
  @property({ attribute: 'supporting-text' }) accessor supportingText = '';

  @property() accessor positioning: 'absolute' | 'fixed' | 'document' | 'popover' = 'popover';

  @query('md-menu') private accessor menu!: Menu | null;
  @query('md-list') private accessor list!: List | null;

  @state() private accessor proposedRange: string = 'custom';
  @state() private accessor proposedStartDate: string = '';
  @state() private accessor proposedEndDate: string = '';
  @state() protected accessor open: boolean = false;
  @state() private accessor focused = false;
  /** Height the menu may use on the side of the field it opens to, measured when it opens. */
  @state() private accessor menuRoom: number | null = null;

  async updated(changedProps) {
    if (changedProps.has('range') || changedProps.has('open')) {
      //Recompute the start and end date when the range changes or the menu is opened
      const range = this.#getRange(this.range);
      if (range) {
        this.startDate = range.startDate();
        this.endDate = range.endDate();
      }
    }

    if (changedProps.has('endDate') || changedProps.has('startDate')) {
      this.range =
        Array.from(this.customDateRanges ? this.customDateRanges : DateRanges).find(
          (o) => o[1].startDate() === this.startDate && o[1].endDate() === this.endDate
        )?.[0] || 'custom';
    }

    // Firefox does not support popover. Fall-back to using fixed.
    if (changedProps.has('positioning') && this.positioning === 'popover' && !this.showPopover) {
      this.positioning = 'fixed';
    }
  }

  /**
   * resets the validity of the start and end date inputs
   */
  async reset() {
    this.range = 'allTime';
  }

  #validateDates(startDate: string, endDate: string) {
    return !(!!startDate && !!endDate && dayjs(startDate).isAfter(dayjs(endDate)));
  }

  static styles = css`
    :host {
      display: flex;
      position: relative;
    }

    :host {
      /* The menu is a white card (a raised surface in dark) with the card outline and 8px corners. */
      --md-menu-container-color: var(--leavitt-menu-container-color, var(--leavitt-content-background-color, var(--md-sys-color-surface-container)));
      --md-menu-container-shape: var(--leavitt-control-shape, 8px);

      --md-filled-field-container-shape: var(--leavitt-control-shape, 8px);
      --md-filled-field-active-indicator-height: 0;
      --md-filled-field-error-active-indicator-height: 0;
      --md-filled-field-hover-active-indicator-height: 0;
      --md-filled-field-focus-active-indicator-height: 0;
      --md-filled-field-disabled-active-indicator-height: 0;
    }

    /* The outline sits on the elevation layer, above the action row. */
    md-menu::part(elevation) {
      z-index: 3;
      box-shadow: inset 0 0 0 1px var(--leavitt-card-outline, var(--md-sys-color-outline-variant));
    }

    /* The menu fits the room beside the field: the presets and dates scroll, the action row stays put. */
    main {
      display: flex;
      flex-direction: column;
      max-height: var(--titanium-date-range-menu-room, none);
    }

    section {
      display: grid;
      grid: 'list inputs'/ 200px minmax(260px, 1fr);
      gap: 0 24px;
      margin: 0;
      flex: 1 1 auto;
      min-height: 0;

      overflow-y: auto;
    }

    menu-actions {
      display: flex;
      flex: none;
      background-color: var(--md-menu-container-color);
      border-top: 1px solid var(--leavitt-card-outline, var(--md-sys-color-outline-variant));

      flex-direction: row;
      justify-content: flex-end;

      gap: 12px;
      padding: 12px;
      border-radius: 0 0 var(--leavitt-control-shape, 8px) var(--leavitt-control-shape, 8px);
    }

    input-container {
      grid-area: inputs;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 24px;

      margin-right: 16px;
    }

    md-filled-field {
      width: 100%;
    }

    /* Icon and text positions match md-filled-select: 16px from the start icon to the text, the arrow 12px from the edge. */
    md-filled-field md-icon[slot='start'] {
      margin-inline: 12px 16px;
    }

    md-filled-field md-icon[slot='end'] {
      margin-inline: 16px 0;
    }

    md-list {
      grid-area: list;
      --md-list-container-color: transparent;

      /* One scroller at a time: the list shrinks with the menu instead of scrolling inside a scrolling section. */
      max-height: min(260px, calc(var(--titanium-date-range-menu-room, 100vh) - 65px));
      overflow-y: auto;
      border-right: 1px solid var(--leavitt-card-outline, var(--md-sys-color-outline-variant));
    }

    /* The selected preset is mint with navy text in both themes. */
    md-list-item[selected] {
      background-color: var(--md-sys-color-secondary-container);
      --md-list-item-label-text-color: var(--md-sys-color-on-secondary-container);
      --md-list-item-leading-icon-color: var(--md-sys-color-on-secondary-container);
    }

    span[error] {
      font-size: 12px;
      margin-top: -18px;
      color: var(--md-sys-color-error, #b3261e);
    }

    [invisible] {
      visibility: hidden;
    }

    @media (max-width: 450px) {
      section {
        grid:
          'inputs'
          'list'
          'buttons' / 1fr;
        min-width: 280px;
      }

      input-container {
        margin: 24px 24px 0 24px;
      }

      md-list {
        max-height: unset;
        border-top: 1px solid var(--leavitt-card-outline, var(--md-sys-color-outline-variant));
      }
    }
  `;

  /** Opens the menu capped to the room below the field, or above it when there is more room there (md-menu flips up). */
  #openMenu() {
    const rect = this.shadowRoot?.querySelector('md-filled-field')?.getBoundingClientRect();
    if (rect) {
      const viewportMargin = 8;
      const below = window.innerHeight - rect.bottom - viewportMargin;
      const above = rect.top - viewportMargin;
      this.menuRoom = Math.floor(below >= 360 || below >= above ? below : above);
    }
    this.open = true;
  }

  #getRange(key: DateRangeKey | string) {
    if (this.customDateRanges) {
      return this.customDateRanges.get(key);
    }
    return DateRanges.get(key as DateRangeKey);
  }

  #scrollSelectedListItemIntoView(focusItemToo: boolean = false) {
    if (!this.list) {
      return;
    }

    const items = this.list.items;
    const selectedItem = items.find((o) => o.hasAttribute('selected')) || items[0];
    if (selectedItem) {
      this.list.scrollTop = selectedItem.offsetTop - 10;
      selectedItem.tabIndex = 0;
      if (focusItemToo) {
        selectedItem.focus();
      }
    }
  }

  render() {
    return html`
      <md-filled-field
        part="field"
        aria-haspopup="listbox"
        role="combobox"
        id="field"
        tabindex=${this.disabled ? '-1' : '0'}
        aria-describedby="description"
        aria-controls="listbox"
        label=${this.label}
        .focused=${this.focused || this.open}
        populated
        .disabled=${this.disabled}
        has-end
        supporting-text=${this.supportingText}
        @keydown=${(event: KeyboardEvent) => {
          if (this.open || this.disabled || !this.menu) {
            return;
          }

          const isOpenKey = event.code === 'Space' || event.code === 'ArrowDown' || event.code === 'Enter';
          if (isOpenKey) {
            event.preventDefault();
            this.#openMenu();
            return;
          }
        }}
        @click=${() => this.#openMenu()}
        @focus=${() => (this.focused = true)}
        @blur=${() => (this.focused = false)}
      >
        <!--  need to render &nbsp; so that line-height can apply and give it a
      non-zero height -->
        <!-- prettier-ignore -->
        <div>${humanizeRange(this.range, this.startDate, this.endDate, this.customDateRanges ? this.customDateRanges : DateRanges) || html`&nbsp;`}</div>

        <md-icon slot="start">${this.#getRange(this.range)?.icon || 'date_range'}</md-icon>
        <md-icon slot="end">${this.open ? 'arrow_drop_up' : 'arrow_drop_down'}</md-icon>
      </md-filled-field>

      <!-- stay-open-on-focusout -->
      <md-menu
        default-focus="none"
        .positioning=${this.positioning}
        id="menu"
        anchor="field"
        .open=${this.open}
        @closing=${(e) => {
          this.open = false;
          redispatchEvent(this, e);
        }}
        @opening=${async (e) => {
          this.proposedEndDate = this.endDate;
          this.proposedStartDate = this.startDate;
          this.proposedRange = this.range;
          redispatchEvent(this, e);
          await this.updateComplete;
          this.#scrollSelectedListItemIntoView();
        }}
      >
        <main style=${this.menuRoom ? `--titanium-date-range-menu-room: ${this.menuRoom}px` : ''}>
          <section>
            <md-list>
              <!-- Recompute ranges on menu open -->
              ${
                this.open
                  ? Array.from(this.customDateRanges ? this.customDateRanges : DateRanges).map(
                      (o) =>
                        html`<md-list-item
                          type="button"
                          ?selected=${this.proposedRange === o[0]}
                          @click=${() => {
                            this.proposedRange = o[0];
                            const range = this.#getRange(o[0]);
                            if (range) {
                              this.proposedStartDate = range.startDate() ?? '';
                              this.proposedEndDate = range.endDate() ?? '';
                            }
                          }}
                          value=${o[0]}
                        >
                          <md-icon slot="start">${o[1].icon}</md-icon>
                          <div slot="headline">${o[1].name}</div>
                        </md-list-item>`
                    )
                  : nothing
              }
              <md-list-item type="button" ?selected=${this.proposedRange === 'custom'} @click=${() => (this.proposedRange = 'custom')} value="custom">
                <md-icon slot="start">date_range</md-icon>
                <div slot="headline">Custom range</div>
              </md-list-item>
            </md-list>
            <input-container>
              <titanium-date-input
                start-date
                label="From"
                type=${this.type}
                .value=${this.proposedStartDate ?? ''}
                @change=${async (e: DOMEvent<TitaniumDateInput>) => {
                  this.proposedStartDate = e.target.value ?? '';
                  this.proposedRange =
                    Array.from(this.customDateRanges ? this.customDateRanges : DateRanges).find(
                      (o) => o[1].startDate() === this.proposedStartDate && o[1].endDate() === this.proposedEndDate
                    )?.[0] || 'custom';
                  await this.updateComplete;
                  this.#scrollSelectedListItemIntoView();
                }}
              ></titanium-date-input>

              <titanium-date-input
                end-date
                label="To"
                type=${this.type}
                .value=${this.proposedEndDate ?? ''}
                @change=${async (e: DOMEvent<TitaniumDateInput>) => {
                  this.proposedEndDate = e.target.value ?? '';
                  this.proposedRange =
                    Array.from(this.customDateRanges ? this.customDateRanges : DateRanges).find(
                      (o) => o[1].startDate() === this.proposedStartDate && o[1].endDate() === this.proposedEndDate
                    )?.[0] || 'custom';
                  await this.updateComplete;
                  this.#scrollSelectedListItemIntoView();
                }}
              >
              </titanium-date-input>

              <span error ?invisible=${this.#validateDates(this.proposedStartDate, this.proposedEndDate)}>From date cannot start after To date</span>
            </input-container>
          </section>
          <menu-actions
            ><md-text-button @click=${() => (this.open = false)}>Cancel</md-text-button>
            <md-filled-tonal-button
              ?disabled=${
                (this.startDate === this.proposedStartDate && this.endDate === this.proposedEndDate && this.proposedRange === this.range) ||
                (this.type === 'datetime-local' && this.proposedRange === 'custom' && this.proposedStartDate?.length < 16 && this.proposedEndDate?.length < 16)
              }
              @click=${() => {
                if (!this.#validateDates(this.proposedStartDate, this.proposedEndDate)) {
                  return;
                }
                this.startDate = this.proposedStartDate;
                this.endDate = this.proposedEndDate;
                this.range = this.proposedRange;
                this.dispatchEvent(new Event('change'));
                this.open = false;
              }}
              >Set</md-filled-tonal-button
            >
          </menu-actions>
        </main>
      </md-menu>
    `;
  }
}
