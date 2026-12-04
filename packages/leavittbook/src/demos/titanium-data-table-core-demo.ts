import '../shared/story-header';

import '@leavittsoftware/web/leavitt/app/app-main-content-container';
import '@leavittsoftware/web/leavitt/app/app-navigation-header';
import '@leavittsoftware/web/leavitt/app/app-width-limiter';
import '@material/web/divider/divider';
import '@api-viewer/docs';
import '@leavittsoftware/web/titanium/data-table/data-table-core';
import '@leavittsoftware/web/titanium/data-table/data-table-action-bar';
import '@material/web/button/filled-tonal-button';
import '@material/web/button/filled-button';
import '@material/web/icon/icon';
import '@material/web/iconbutton/icon-button';
import '@material/web/iconbutton/outlined-icon-button';
import '@material/web/button/text-button';
import '@material/web/chips/input-chip';
import '@material/web/dialog/dialog';
import '@material/web/select/filled-select';
import '@material/web/select/select-option';
import '@leavittsoftware/web/leavitt/app/app-navigation-footer';
import '@leavittsoftware/web/titanium/data-table/page-control';

import { css, html, LitElement, nothing, PropertyValues } from 'lit';
import { customElement, query, state } from 'lit/decorators.js';
import { DOMEvent } from '@leavittsoftware/web/titanium/types/dom-event';
import { TitaniumDataTableCore, TitaniumDataTableCoreMetaData, TitaniumDataTableCoreSortItem } from '@leavittsoftware/web/titanium/data-table/data-table-core';
import { niceBadgeStyles } from '@leavittsoftware/web/titanium/styles/nice-badge';
import { delay } from '@leavittsoftware/web/titanium/helpers/delay';
import { dialogStyles } from '@leavittsoftware/web/titanium/styles/dialog';
import { dialogZIndexHack } from '@leavittsoftware/web/titanium/hacks/dialog-zindex-hack';
import { dialogTitleHack } from '@leavittsoftware/web/titanium/hacks/dialog-title-hack';
import { ShowSnackbarEvent } from '@leavittsoftware/web/titanium/snackbar/show-snackbar-event';
import { TitaniumPageControl } from '@leavittsoftware/web/titanium/data-table/page-control';
import { MdDialog } from '@material/web/dialog/dialog';
import { MdFilledSelect } from '@material/web/select/filled-select';

import StoryStyles from '../styles/story-styles';

type Car = {
  Id: number;
  Name: string;
  Appearance: 'Plaid' | 'Ugly' | 'Slick';
  DragCoefficient: number;
  Year: number;
  Color: string;
  MaxSpeed: number;
  IsElectric: boolean;
  Owner: { Id: number; FullName: string };
  Sequence: number;
  Trim: string;
};
type ItemType = Partial<Car>;

const allTeslas: Array<Car> = [
  {
    Id: 1,
    Name: 'Model 3',
    Appearance: 'Slick',
    DragCoefficient: 0.23,
    Year: 2017,
    Color: 'Red',
    MaxSpeed: 150,
    IsElectric: true,
    Owner: { Id: 1, FullName: 'John Doe' },
    Trim: 'RWD',
    Sequence: 1,
  },
  {
    Id: 2,
    Name: 'Model X',
    Appearance: 'Slick',
    DragCoefficient: 0.1,
    Year: 2018,
    Color: 'Blue',
    MaxSpeed: 120,
    IsElectric: true,
    Owner: { Id: 1, FullName: 'Jane Doe' },
    Sequence: 2,
    Trim: 'Long Range',
  },
  {
    Id: 3,
    Name: 'Model Y',
    Appearance: 'Slick',
    DragCoefficient: 0.4,
    Year: 2020,
    Color: 'Blue',
    MaxSpeed: 110,
    IsElectric: true,
    Owner: { Id: 2, FullName: 'Jim Doe' },
    Sequence: 3,
    Trim: 'Long Range',
  },
  {
    Id: 4,
    Name: 'Model S',
    Appearance: 'Slick',
    DragCoefficient: 0.2,
    Year: 2009,
    Color: 'Green',
    MaxSpeed: 150,
    IsElectric: true,
    Owner: { Id: 3, FullName: 'Joe Doe' },
    Sequence: 4,
    Trim: 'AWD',
  },
  {
    Id: 5,
    Name: 'Cybertruck',
    Appearance: 'Ugly',
    DragCoefficient: 0.3,
    Year: 2024,
    Color: 'Yellow',
    MaxSpeed: 100,
    IsElectric: true,
    Owner: { Id: 4, FullName: 'Jill Doe' },
    Sequence: 5,
    Trim: 'Cyberbeast',
  },
  {
    Id: 6,
    Name: 'Tesla Semi',
    Appearance: 'Ugly',
    DragCoefficient: 0.3,
    Year: 2022,
    Color: 'Green',
    MaxSpeed: 100,
    IsElectric: true,
    Owner: { Id: 5, FullName: 'Jill Doe' },
    Sequence: 6,
    Trim: 'AWD',
  },
  {
    Id: 7,
    Name: 'Model X',
    Appearance: 'Plaid',
    DragCoefficient: 0.1,
    Year: 2024,
    Color: 'Red',
    MaxSpeed: 180,
    IsElectric: true,
    Owner: { Id: 6, FullName: 'Jack Doe' },
    Sequence: 7,
    Trim: 'AWD',
  },
  {
    Id: 8,
    Name: 'Model S',
    Appearance: 'Plaid',
    DragCoefficient: 0.1,
    Year: 2020,
    Color: 'Yellow',
    MaxSpeed: 130,
    IsElectric: true,
    Owner: { Id: 7, FullName: 'Jill Doe' },
    Sequence: 8,
    Trim: 'Plaid',
  },
  {
    Id: 9,
    Name: 'Model S',
    Appearance: 'Plaid',
    DragCoefficient: 0.1,
    Year: 2022,
    Color: 'Red',
    MaxSpeed: 130,
    IsElectric: true,
    Owner: { Id: 8, FullName: 'Jill Doe' },
    Sequence: 9,
    Trim: 'Plaid+',
  },
  {
    Id: 10,
    Name: 'Gen. 2 Roadster',
    Appearance: 'Slick',
    DragCoefficient: 0.23,
    Year: 2025,
    Color: 'Red',
    MaxSpeed: 150,
    IsElectric: true,
    Owner: { Id: 9, FullName: 'Jill Doe' },
    Sequence: 10,
    Trim: 'RWN',
  },
];

@customElement('titanium-data-table-core-demo')
export class TitaniumDataTableCoreDemo extends LitElement {
  @state() private accessor sort: TitaniumDataTableCoreSortItem[] = [];
  @state() private accessor items: Array<ItemType> = this.sortItems(allTeslas, this.sort);
  @state() private accessor selected: Array<ItemType> = [];
  /** The list page's filter, set from its filter dialog and cleared from its chip. */
  @state() private accessor appearanceFilter: Car['Appearance'] | null = null;
  @state() private accessor page = 0;
  @state() private accessor take = 5;
  @query('titanium-data-table-core') private accessor tableCore!: TitaniumDataTableCore<ItemType>;
  @query('md-dialog[filter-dialog]') private accessor filterDialog!: MdDialog;
  @query('md-filled-select[appearance]') private accessor appearanceSelect!: MdFilledSelect;
  @query('titanium-page-control') private accessor pageControl!: TitaniumPageControl;

  firstUpdated() {
    // The page control restores the user's rows-per-page from local storage.
    this.take = this.pageControl.take;
  }

  /** The filtered rows, and the page of them the table shows; rebuilt only when their inputs change, since a new items
   *  array is a reload to the table and clears its selection. */
  @state() private accessor filteredItems: Array<ItemType> = [];
  @state() private accessor pageItems: Array<ItemType> = [];

  willUpdate(changed: PropertyValues) {
    if (changed.has('items') || changed.has('appearanceFilter')) {
      this.filteredItems = this.appearanceFilter ? this.items.filter((o) => o.Appearance === this.appearanceFilter) : this.items;
    }
    if (changed.has('items') || changed.has('appearanceFilter') || changed.has('page') || changed.has('take')) {
      this.pageItems = this.filteredItems.slice(this.page * this.take, (this.page + 1) * this.take);
    }
  }

  async #reload() {
    const _delay = delay(400);
    this.tableCore.trackLoadingPromise(_delay);
    await _delay;
    this.requestUpdate();
  }

  /** The demo never changes data: page actions explain what they would do. */
  #notify(message: string) {
    this.dispatchEvent(new ShowSnackbarEvent(message));
  }
  /**
   * Sorts items based on multiple sort criteria
   * @param items Array of items to sort
   * @param sortCriteria Array of sort criteria
   * @returns Sorted array of items
   */
  private sortItems(items: Array<ItemType>, sortCriteria: TitaniumDataTableCoreSortItem[]): Array<ItemType> {
    return [...items].sort((a, b) => {
      // Iterate through all sort criteria
      for (const sortItem of sortCriteria || []) {
        const aValue = a[sortItem.key];
        const bValue = b[sortItem.key];

        // Skip if either value is null/undefined
        if (aValue == null && bValue == null) continue;
        if (aValue == null) return sortItem.direction === 'asc' ? 1 : -1;
        if (bValue == null) return sortItem.direction === 'asc' ? -1 : 1;

        let comparison: number;

        // Handle string comparison
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          comparison = aValue.localeCompare(bValue);
        } else {
          // Handle numeric comparison
          comparison = aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
        }

        // Apply sort direction
        if (sortItem.direction === 'desc') {
          comparison = -comparison;
        }

        // If values are different, return the comparison result
        // If they're equal, continue to the next sort criteria
        if (comparison !== 0) {
          return comparison;
        }
      }

      // If all sort criteria are equal, maintain original order
      return 0;
    });
  }

  @state() private accessor tableMetaData: TitaniumDataTableCoreMetaData<ItemType> = {
    uniqueKey: (item) => item.Id?.toString() ?? '',
    itemLinkUrl: (item) => (item.Appearance !== 'Ugly' ? `/titanium-data-table-core#edit-${item.Id}` : ''),
    // itemClickHandler: (item) => alert(`item click ${item.Name}`),
    itemMetaData: [
      {
        key: 'Name',
        friendlyName: 'Name',
        render: (item) =>
          html`<image-row>
            <img src="https://picsum.photos/24" />
            <div>${item.Name}</div>
            <div supporting-text>${item.Trim}</div>
          </image-row>`,
        width: '450px',
        defaultSort: {
          direction: 'asc',
          position: 2,
        },
      },
      {
        key: 'Appearance',
        friendlyName: 'Appearance',
        getSortExpression: () => 'Appearance',
        render: (item) =>
          item.Appearance ? html`<div indicator ?green=${item.Appearance === 'Plaid'} ?red=${item.Appearance === 'Ugly'}>${item.Appearance}</div>` : html`-`,
        csvValue: (item) => item.Appearance ?? '',
        width: '250px',
        defaultSort: {
          direction: 'desc',
          position: 1,
        },
      },

      {
        key: 'Owner',
        friendlyName: 'Owner',
        render: (item) =>
          html`<two-line
            ><div>${item.Owner?.FullName}</div>
            <div supporting-text>(${item.Owner?.Id})</div></two-line
          >`,
        csvValue: (item) => item.Owner?.FullName ?? '',
        width: '250px',
      },
      {
        key: 'DragCoefficient',
        friendlyName: 'Drag Coefficient',
        getSortExpression: () => 'DragCoefficient',
        render: (item) => html`${item.DragCoefficient}%`,
        width: '250px',
      },
      {
        key: 'Year',
        friendlyName: 'Year',
        getSortExpression: () => 'Year',
        render: (item) => html`${item.Year}`,
        width: '250px',
        hideByDefault: true,
        disableSort: true,
      },
      {
        key: 'Color',
        friendlyName: 'Color',
        render: (item) => html`${item.Color}`,
        width: '250px',
        hideByDefault: true,
      },
      {
        key: 'MaxSpeed',
        render: (item) => html`${item.MaxSpeed} mph`,
        width: '250px',
        friendlyName: 'Max Speed',
      },
      {
        key: 'IsElectric',
        friendlyName: 'Is Electric',
        render: (item) => html`${item.IsElectric ? 'Yes' : 'No'}`,
        width: '250px',
        hideByDefault: true,
      },
      {
        key: 'Actions',
        friendlyName: 'Actions',
        disableSort: true,
        omitFromCsv: true,
        render: (item) => html`<md-icon-button @click=${() => alert(`View ${item.Name}`)}><md-icon>visibility</md-icon></md-icon-button>`,
        width: '80px',
      },
    ],
    maxCustomSortColumns: 6,
    reorderConfig: {
      sortPropertyKey: 'Sequence',
      reorderItemDisplayKey: 'Name',
    },
  };

  static styles = [
    StoryStyles,
    niceBadgeStyles,
    dialogStyles,
    css`
      /* A list page as a site renders it inside leavitt-app-main-content-container: the header with its title, page
         actions and action bar, the table filling the middle, and the page control in the footer. It's the white content
         card (--leavitt-content-background-color) on the demo card's gray, the way a site's page sits on its shell. */
      list-page {
        display: grid;
        grid:
          'header'
          'table' minmax(0, 1fr)
          'footer';
        height: 620px;
        overflow: hidden;
        /* Its header's z-index stays inside the card, under the page's sticky header. */
        isolation: isolate;
        background-color: var(--leavitt-content-background-color);
        border-radius: var(--leavitt-control-shape);

        titanium-data-table-core {
          grid-area: table;
        }
      }

      form[filter-form] {
        display: grid;
        gap: 20px;
        min-width: min(360px, 70vw);
      }

      [data-row] {
        display: grid;
        grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
        gap: 16px;
        padding: 12px 24px;
        border-bottom: 1px solid var(--md-sys-color-outline-variant);
        align-items: center;
      }

      [data-row]:hover {
        background-color: var(--md-sys-color-surface-variant);
      }

      [data-row][selected] {
        background-color: var(--md-sys-color-secondary-container);
      }

      nice-badge {
        font-size: 12px;
        padding: 4px 8px;
      }

      .actions {
        display: flex;
        gap: 8px;
        justify-content: flex-end;
      }
    `,
  ];

  render() {
    return html`
      <leavitt-app-main-content-container .pendingStateElement=${this}>
        <main>
          <leavitt-app-navigation-header level1Text="Titanium data table core" level1Href="/titanium-data-table-core" sticky-top>
          </leavitt-app-navigation-header>

          <leavitt-app-width-limiter max-width="1000px">
            <story-header name="Titanium data table core" className="TitaniumDataTableCore"></story-header>

            <div>
              <h1>List page</h1>
              <p>A site's list page: the header with Filter and Refresh, the action bar, the table and the page control.</p>
              <list-page>
                <leavitt-app-navigation-header level1Text="Teslas">
                  <md-outlined-icon-button
                    slot="trailing"
                    title="Filter"
                    aria-label="Filter teslas"
                    ?disabled=${!!this.selected.length}
                    @click=${() => {
                      this.appearanceSelect.value = this.appearanceFilter ?? '';
                      this.filterDialog.show();
                    }}
                  >
                    <md-icon>filter_list</md-icon>
                  </md-outlined-icon-button>
                  <md-outlined-icon-button slot="trailing" title="Refresh" aria-label="Refresh teslas" @click=${() => this.#reload()}>
                    <md-icon>refresh</md-icon>
                  </md-outlined-icon-button>

                  <titanium-data-table-action-bar slot="footer" .selected=${this.selected}>
                    <md-filled-tonal-button slot="add-button" @click=${() => this.#notify('Add tesla would open the add page')}>
                      <md-icon slot="icon">add</md-icon>
                      <span>Add tesla</span>
                    </md-filled-tonal-button>

                    <md-filled-button
                      slot="selected-actions"
                      @click=${() => this.#notify(`Delete would remove ${this.selected.length} tesla${this.selected.length === 1 ? '' : 's'}; this demo changes nothing`)}
                    >
                      <md-icon slot="icon">delete</md-icon>
                      <span>Delete (${this.selected.length})</span>
                    </md-filled-button>

                    ${
                      this.appearanceFilter
                        ? html`<md-input-chip
                            slot="filters"
                            remove-only
                            label="${this.appearanceFilter ?? ''} appearance"
                            @remove=${(e: Event) => {
                              e.preventDefault();
                              this.appearanceFilter = null;
                              this.page = 0;
                            }}
                          >
                            <md-icon slot="icon">style</md-icon>
                          </md-input-chip>`
                        : nothing
                    }
                  </titanium-data-table-action-bar>
                </leavitt-app-navigation-header>
                <titanium-data-table-core
                  selection-mode="multi"
                  local-storage-key="test-dtc-pref-tesla-demo"
                  sticky-header
                  .supplementalItemStyles=${css`
                    img {
                      border-radius: var(--leavitt-control-shape);
                    }
                  `}
                  @selected-changed=${(e: DOMEvent<TitaniumDataTableCore<ItemType>>) => (this.selected = [...e.target.selected])}
                  @sort-changed=${async (e: DOMEvent<TitaniumDataTableCore<ItemType>>) => {
                    this.sort = e.target.sort;
                    const _delay = delay(300);
                    this.tableCore.trackLoadingPromise(_delay);
                    await _delay;
                    this.items = this.sortItems(this.items, this.sort);

                    this.requestUpdate('items');
                  }}
                  @reorder-save-request=${async (e: CustomEvent<{ resolve: () => void; reject: (reason: any) => void; items: Array<ItemType> }>) => {
                    console.log('reorder-save-request..simulating API delay', e.detail.items);
                    await delay(1300);
                    e.detail.resolve();
                  }}
                  .items=${this.pageItems}
                  .tableMetaData=${this.tableMetaData as never}
                  .selected=${this.selected}
                >
                </titanium-data-table-core>
                <leavitt-app-navigation-footer max-width="initial" .scrollableParent=${this.tableCore}>
                  <titanium-page-control
                    slot="leading"
                    .count=${this.filteredItems.length}
                    .page=${this.page}
                    .pageSizes=${[5, 10, 20]}
                    default-page-size="5"
                    local-storage-key="test-dtc-take-tesla-demo"
                    @action=${(e: DOMEvent<TitaniumPageControl>) => {
                      this.page = e.target.page;
                      this.take = e.target.take;
                      this.#reload();
                    }}
                  ></titanium-page-control>
                </leavitt-app-navigation-footer>
              </list-page>
            </div>

            <api-docs src="./custom-elements.json" selected="titanium-data-table-core"></api-docs>
          </leavitt-app-width-limiter>
        </main>
      </leavitt-app-main-content-container>

      <md-dialog
        filter-dialog
        @open=${(e: DOMEvent<MdDialog>) => {
          dialogZIndexHack(e.target);
          dialogTitleHack(e.target);
        }}
      >
        <div slot="headline">
          <div>
            <span>Filter</span>
            <span subtitle>Show teslas with one appearance</span>
          </div>
          <md-outlined-icon-button close aria-label="Close" @click=${() => this.filterDialog.close('cancel')}><md-icon>close</md-icon></md-outlined-icon-button>
        </div>
        <form slot="content" method="dialog" filter-form>
          <md-filled-select autofocus appearance label="Appearance">
            <md-select-option value=""><div slot="headline">Any</div></md-select-option>
            ${(['Plaid', 'Slick', 'Ugly'] as const).map((o) => html`<md-select-option value=${o}><div slot="headline">${o}</div></md-select-option>`)}
          </md-filled-select>
        </form>
        <div slot="actions">
          <md-text-button @click=${() => this.filterDialog.close('cancel')}>Cancel</md-text-button>
          <md-filled-tonal-button
            @click=${() => {
              this.appearanceFilter = (this.appearanceSelect.value as Car['Appearance']) || null;
              this.page = 0;
              this.filterDialog.close('apply');
            }}
            >Apply</md-filled-tonal-button
          >
        </div>
      </md-dialog>
    `;
  }
}
