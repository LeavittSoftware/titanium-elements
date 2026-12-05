import '@material/web/dialog/dialog';
import '@material/web/button/text-button';
import '@material/web/button/filled-tonal-button';
import '@material/web/icon/icon';
import '@material/web/iconbutton/outlined-icon-button';

import { css, html, LitElement, nothing } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { MdDialog } from '@material/web/dialog/dialog';
import { DOMEvent } from '../types/dom-event';
import { p } from '../styles/p';
import { dialogStyles } from '../styles/dialog';
import { dialogZIndexHack } from '../hacks/dialog-zindex-hack';
import { dialogTitleHack } from '../hacks/dialog-title-hack';
import { focusFirstControl } from '../helpers/focus-first-control';
import { dialogCloseNavigationHack, dialogOpenNavigationHack } from '../hacks/dialog-navigation-hack';

@customElement('titanium-confirmation-dialog')
export default class TitaniumConfirmationDialog extends LitElement {
  @property({ type: String }) accessor text: string = '';
  @property({ type: String }) accessor headline: string = '';
  @property({ type: String, attribute: 'confirm-action-text' }) accessor confirmActionText: string = 'Confirm';
  @property({ type: String, attribute: 'cancel-action-text' }) accessor cancelActionText: string = 'Cancel';
  @property({ type: Boolean, attribute: 'disable-confirmation-action' }) accessor disableConfirmationAction: boolean = false;
  @property({ type: Boolean, attribute: 'disable-cancel-action' }) accessor disableCancelAction: boolean = false;

  @query('md-dialog') protected accessor dialog!: MdDialog;
  @query('main slot') private accessor contentSlot!: HTMLSlotElement;

  #resolve!: (value: 'confirmed' | 'cancel') => void;

  open = async (headline: string, text: string) => {
    this.headline = headline;
    this.text = text;
    this.dialog.returnValue = '';
    this.dialog.show();

    return await new Promise<'confirmed' | 'cancel'>((resolve) => {
      this.#resolve = resolve;
    });
  };

  static styles = [
    p,
    dialogStyles,
    css`
      main {
        display: grid;
        gap: 12px;
      }

      main p {
        margin: 0;
        font-size: 15px;
        line-height: 22px;
      }

      /* As wide as a size="medium" dialog (the window less 12px a side on phones), but as tall as its content: a short
         message shouldn't leave an empty body. */
      md-dialog {
        width: min(560px, calc(100vw - 24px));
        max-width: calc(100vw - 24px);
        max-height: calc(100vh - 24px);
      }

      b,
      strong {
        font-weight: 500;
      }
    `,
  ];

  render() {
    return html`
      <md-dialog
        @open=${(e: DOMEvent<MdDialog>) => {
          dialogZIndexHack(e.target);
          dialogTitleHack(e.target);
          dialogOpenNavigationHack(e.target);
          // Start on the first control a page slotted in (a text field, a select); md-dialog has already focused the
          // [autofocus] action by the time this runs.
          queueMicrotask(() => focusFirstControl(this.contentSlot?.assignedElements({ flatten: true }) ?? []));
        }}
        @close=${(e: DOMEvent<MdDialog>) => {
          dialogCloseNavigationHack(e.target);
          if (e.target.returnValue === 'confirmed') {
            return this.#resolve('confirmed');
          }
          return this.#resolve('cancel');
        }}
      >
        <div slot="headline">
          <div>${this.headline}</div>
          <md-outlined-icon-button close aria-label="Close" ?disabled=${this.disableCancelAction} @click=${() => this.dialog.close('cancel')}>
            <md-icon>close</md-icon>
          </md-outlined-icon-button>
        </div>
        <main slot="content" part="content-container">
          ${this.text ? html`<p>${this.text}</p>` : nothing}
          <slot></slot>
        </main>
        <div slot="actions">
          <md-text-button ?autofocus=${!this.disableCancelAction} ?disabled=${this.disableCancelAction} @click=${() => this.dialog.close('cancel')}
            >${this.cancelActionText}</md-text-button
          >
          <md-filled-tonal-button
            ?autofocus=${this.disableCancelAction}
            ?disabled=${this.disableConfirmationAction}
            @click=${() => this.dialog.close('confirmed')}
            >${this.confirmActionText}</md-filled-tonal-button
          >
        </div>
      </md-dialog>
    `;
  }
}
