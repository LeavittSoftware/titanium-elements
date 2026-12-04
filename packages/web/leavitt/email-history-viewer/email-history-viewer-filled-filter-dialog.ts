import '../../titanium/date-range-selector/date-range-selector';

import '@material/web/dialog/dialog';
import '@material/web/button/text-button';
import '@material/web/button/filled-tonal-button';
import '@material/web/icon/icon';
import '@material/web/iconbutton/outlined-icon-button';
import '@material/web/select/select-option';
import '@material/web/chips/input-chip';
import '@material/web/select/filled-select';

import { dialogZIndexHack } from '../../titanium/hacks/dialog-zindex-hack';
import { dialogTitleHack } from '../../titanium/hacks/dialog-title-hack';
import { focusFirstControl } from '../../titanium/helpers/focus-first-control';
import { dialogStyles } from '../../titanium/styles/dialog';
import { LitElement, PropertyValues, css, html } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { MdDialog } from '@material/web/dialog/dialog';
import { promiseTracking } from '../../titanium/helpers/promise-tracking';
import { FilterController } from '../../titanium/data-table/filter-controller';
import { rangeLabel } from '../../titanium/date-range-selector/types/range-label';
import { TitaniumDateRangeSelector } from '../../titanium/date-range-selector/date-range-selector';
import { DateRangeKey } from '../../titanium/date-range-selector/types/date-range-key';
import { DateRanges } from '../../titanium/date-range-selector/types/date-ranges';
import { DOMEvent } from '../../titanium/types/dom-event';
import { dialogCloseNavigationHack, dialogOpenNavigationHack } from '../../titanium/hacks/dialog-navigation-hack';
import ApiService from '../api-service/api-service';
import { EmailTemplate } from '@leavittsoftware/lg-core-typescript';
import { ShowSnackbarEvent } from '../../titanium/snackbar/show-snackbar-event';
import { MdOutlinedSelect } from '@material/web/select/outlined-select';
import { HttpError } from '@leavittsoftware/web/leavitt/api-service/HttpError';

export type FilterKeys = 'template' | 'startDate' | 'endDate' | 'dateRange';

@customElement('leavitt-email-history-viewer-filled-filter-dialog')
export class LeavittEmailHistoryViewerFilledFilterDialog extends LitElement {
  @promiseTracking('trackLoadingPromise')
  @state()
  accessor isLoading = false;
  declare trackLoadingPromise: (promise: Promise<unknown>) => Promise<void>;

  @property({ type: Boolean }) accessor isActive: boolean = false;
  @property({ type: Object }) accessor apiService: ApiService | null = null;
  @property({ type: Boolean, attribute: 'hide-template-filter' }) accessor hideTemplateFilter: boolean = false;

  @state() private accessor filterController!: FilterController<FilterKeys>;
  @state() private accessor template: Partial<EmailTemplate>[] = [];
  @state() private accessor templateId: string = '';

  #templatesAreDirty = true;

  //Date range props
  @state() private accessor startDate: string = '';
  @state() private accessor endDate: string = '';

  @query('md-dialog') private accessor dialog!: MdDialog;
  @query('titanium-date-range-selector') private accessor dateRangeSelect!: TitaniumDateRangeSelector;

  async firstUpdated() {
    this.filterController.subscribeToFilterChange(async () => {
      this.#preloadChipData();
      this.requestUpdate('filterController');
    });
  }

  async updated(changedProps: PropertyValues<this>) {
    if (this.isActive && changedProps.has('isActive')) {
      this.#preloadChipData();
    }
  }

  async #preloadChipData() {
    if (this.hideTemplateFilter) {
      return;
    }

    //Preload for chips
    if (this.filterController.getValue('template') && this.#templatesAreDirty) {
      this.template = await this.#getTemplatesAsync();
    }
  }

  async #getTemplatesAsync() {
    if (!this.apiService) {
      console.warn('No api service provided');
      return [];
    }

    const odataParts = ['select=Id,Name,IsExpired', 'orderby=Name'];

    try {
      const get = this.apiService.getAsync<EmailTemplate>(`EmailTemplates?${odataParts.join('&')}`);
      this.trackLoadingPromise(get);
      const entities = (await get).toList();
      this.#templatesAreDirty = false;
      return entities;
    } catch (error) {
      this.dispatchEvent(new ShowSnackbarEvent(error as Partial<HttpError>));
    }
    return [];
  }

  public async open() {
    if (!this.hideTemplateFilter && this.#templatesAreDirty) {
      this.template = await this.#getTemplatesAsync();
    }

    this.templateId = this.filterController.getValue('template') ?? '';

    //populate date range
    const dateRange = this.filterController.getValue('dateRange') as DateRangeKey;
    this.startDate = (dateRange === 'custom' ? this.filterController.getValue('startDate') : DateRanges.get(dateRange)?.startDate()) || '';
    this.endDate = (dateRange === 'custom' ? this.filterController.getValue('endDate') : DateRanges.get(dateRange)?.endDate()) || '';

    this.dialog.show();
  }

  static styles = [
    dialogStyles,
    css`
      :host {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }

      md-dialog {
        max-width: 550px;
        width: calc(100vw - 24px);

        div[inactive] {
          font-size: 12px;
          line-height: 14px;
          opacity: 0.8;
        }

        form {
          display: grid;
          gap: 20px;
        }

        md-filled-select {
          width: 100%;
          --md-filled-select-text-field-container-shape: var(--leavitt-control-shape, 8px);
        }
      }

      md-input-chip {
        background: var(--md-sys-color-surface-container);
        --md-sys-color-outline: transparent;
      }

      [hidden] {
        display: none !important;
      }
    `,
  ];

  render() {
    return html`
      <md-input-chip
        remove-only
        ?hidden=${this.hideTemplateFilter || !this.filterController.getValue('template') || this.isLoading}
        label="${this.template.find((o) => o.Id === Number(this.filterController.getValue('template')))?.Name ?? ''} template"
        @remove=${(e: Event) => {
          e.preventDefault();
          this.filterController.setValue('template', null);
        }}
      >
        <md-icon slot="icon">content_copy</md-icon>
      </md-input-chip>

      <md-input-chip
        remove-only
        ?hidden=${!(this.filterController.getValue('dateRange') as DateRangeKey) || (this.filterController.getValue('dateRange') as DateRangeKey) === 'allTime'}
        label=${rangeLabel(
          this.filterController.getValue('dateRange') as DateRangeKey,
          this.filterController.getValue('startDate') ?? null,
          this.filterController.getValue('endDate') ?? null,
          'Sent'
        )}
        @remove=${(e: Event) => {
          e.preventDefault();
          this.filterController.setValue('dateRange', null);
          this.filterController.setValue('startDate', null);
          this.filterController.setValue('endDate', null);
        }}
      >
        <md-icon slot="icon">date_range</md-icon>
      </md-input-chip>

      <md-dialog
        @open=${(e: DOMEvent<MdDialog>) => {
          dialogZIndexHack(e.target);
          dialogTitleHack(e.target);
          dialogOpenNavigationHack(e.target);
          // Start on the Sent date range (the first control), or on Cancel ([autofocus]).
          const content = e.target.querySelector('[slot="content"]');
          queueMicrotask(() => focusFirstControl(content ? [content] : []));
        }}
        @close=${(e: DOMEvent<MdDialog>) => {
          dialogCloseNavigationHack(e.target);
        }}
      >
        <div slot="headline">
          <div>
            <span>Filter</span>
            <span subtitle>Show emails sent in a date range${this.hideTemplateFilter ? '' : ' or from one template'}</span>
          </div>
          <md-outlined-icon-button close aria-label="Close" @click=${() => this.dialog.close('cancel')}><md-icon>close</md-icon></md-outlined-icon-button>
        </div>
        <form slot="content" method="dialog">
          <titanium-date-range-selector
            label="Sent"
            .startDate=${this.startDate}
            .endDate=${this.endDate}
            @change=${(event: DOMEvent<TitaniumDateRangeSelector>) => {
              this.startDate = event.target.startDate || '';
              this.endDate = event.target.endDate || '';
            }}
          ></titanium-date-range-selector>

          <md-filled-select
            ?hidden=${this.hideTemplateFilter}
            label="Templates"
            .value=${this.templateId ?? ''}
            @change=${(e: DOMEvent<MdOutlinedSelect>) => (this.templateId = e.target.value)}
          >
            <md-icon slot="leading-icon">content_copy</md-icon>
            <md-select-option></md-select-option>
            ${this.template.map(
              (o) =>
                html`<md-select-option ?selected=${o.Id === Number(this.templateId)} value=${String(o.Id ?? '')}>
                  <div slot="headline">${o.Name}</div>
                  ${o.IsExpired ? html`<div inactive slot="supporting-text">Inactive</div>` : ''}
                  <md-icon slot="start">content_copy</md-icon>
                </md-select-option>`
            )}
          </md-filled-select>
        </form>
        <div slot="actions">
          <md-text-button autofocus @click=${() => this.dialog.close('cancel')}>Cancel</md-text-button>
          <md-filled-tonal-button
            @click=${() => {
              if (!this.hideTemplateFilter) {
                this.filterController.setValue('template', this.templateId || null);
              }

              //set date range
              this.filterController.setValue('dateRange', this.dateRangeSelect.range === 'allTime' ? null : this.dateRangeSelect.range);
              this.filterController.setValue('startDate', this.dateRangeSelect.range === 'custom' ? this.startDate || null : null);
              this.filterController.setValue('endDate', this.dateRangeSelect.range === 'custom' ? this.endDate || null : null);

              this.dialog.close('apply');
            }}
            >Apply</md-filled-tonal-button
          >
        </div>
      </md-dialog>
    `;
  }
}
