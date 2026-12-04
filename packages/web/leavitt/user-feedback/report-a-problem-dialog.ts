import '@material/web/dialog/dialog';
import '@material/web/textfield/filled-text-field';
import '@material/web/button/text-button';
import '@material/web/button/filled-tonal-button';

import '../../titanium/snackbar/snackbar-stack';
import '../../titanium/smart-attachment-input/smart-attachment-input';

import { LitElement, css, html } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { promiseTracking, isDevelopment } from '../../titanium/helpers/helpers';
import { PendingStateEvent } from '../../titanium/types/pending-state-event';
import { h1, p } from '../../titanium/styles/styles';
import { IssueDto } from '@leavittsoftware/lg-core-typescript';
import ApiService from '../api-service/api-service';
import { MdFilledTextField } from '@material/web/textfield/filled-text-field';
import { ShowSnackbarEvent } from '../../titanium/snackbar/show-snackbar-event';
import { MdDialog } from '@material/web/dialog/dialog';
import { dialogCloseNavigationHack, dialogOpenNavigationHack } from '../../titanium/hacks/dialog-navigation-hack';
import { dialogZIndexHack } from '../../titanium/hacks/dialog-zindex-hack';
import { DOMEvent } from '../../titanium/types/dom-event';
import { SnackbarStack } from '../../titanium/snackbar/snackbar-stack';
import { TitaniumSmartAttachmentInput } from '../../titanium/smart-attachment-input/smart-attachment-input';
import { AuthZeroLgUserManager } from '../user-manager/auth-zero-lg-user-manager';
import { HttpError } from '@leavittsoftware/web/leavitt/api-service/HttpError';

@customElement('report-a-problem-dialog')
export class ReportAProblemDialog extends LitElement {
  @promiseTracking('trackLoadingPromise')
  @state()
  accessor isLoading = false;
  declare trackLoadingPromise: (promise: Promise<unknown>) => Promise<void>;

  @property({ type: Object }) accessor userManager!: AuthZeroLgUserManager;
  @query('md-dialog') private accessor dialog!: MdDialog;
  @query('titanium-snackbar-stack') private accessor snackbar!: SnackbarStack;

  @query('md-filled-text-field') private accessor textArea!: MdFilledTextField;
  @query('titanium-smart-attachment-input') private accessor imageInput!: TitaniumSmartAttachmentInput | null;

  show() {
    this.reset();
    this.dialog.show();
  }

  reset() {
    this.dialog.returnValue = '';
    this.imageInput?.reset();
    this.textArea?.reset();
  }

  async #submit() {
    if (!this.textArea.reportValidity() || this.isLoading) {
      return;
    }

    const dto: IssueDto = {
      SiteName: location.hostname,
      PathName: window.location.pathname + window.location.search,
      IssueType: 'Bug',
      Description: this.textArea.value,
      Attachments: (this.imageInput?.getFiles() ?? []).map((o) => o.file),
    };

    try {
      const apiService = new ApiService(this.userManager);
      apiService.baseUrl = isDevelopment ? 'https://devapi3.leavitt.com/' : 'https://api3.leavitt.com/';
      apiService.addHeader('X-LGAppName', 'IssueTracking');
      const post = apiService.postAsync<IssueDto>('Issues/ReportIssue', dto, { sendAsFormData: true });
      this.dispatchEvent(new PendingStateEvent(post));
      this.trackLoadingPromise(post);
      const entity = (await post).entity;

      if (!entity) {
        throw new Error('Error submitting problem. Please try again.');
      } else {
        document.dispatchEvent(
          new ShowSnackbarEvent('', {
            overrideTemplate: html`Thank you for bringing this issue to our attention!<br />
              <br />
              Our engineering teams will promptly investigate and address it.`,
          })
        );
        this.reset();
        this.dialog.close('done');
      }
    } catch (error) {
      this.dispatchEvent(new ShowSnackbarEvent(error as Partial<HttpError>));
    }
  }

  static styles = [
    h1,
    p,
    css`
      :host {
        display: grid;
        gap: 24px;
      }

      form {
        display: flex;
        flex-direction: column;
        gap: 24px;
      }

      /* A filled textarea with 8px corners and no underline, like every other field. */
      md-filled-text-field {
        resize: none;
        --md-filled-text-field-container-shape: var(--leavitt-control-shape, 8px);
        --md-filled-text-field-active-indicator-height: 0;
        --md-filled-text-field-error-active-indicator-height: 0;
        --md-filled-text-field-hover-active-indicator-height: 0;
        --md-filled-text-field-focus-active-indicator-height: 0;
        --md-filled-text-field-disabled-active-indicator-height: 0;
      }

      [hidden] {
        display: none !important;
      }
    `,
  ];

  render() {
    return html`
      <md-dialog
        @open=${(e: DOMEvent<MdDialog>) => {
          dialogOpenNavigationHack(e.target);
          dialogZIndexHack(e.target);
        }}
        @close=${(e: DOMEvent<MdDialog>) => {
          if (e.target.returnValue === 'cancel' || e.target.returnValue === 'done' || e.target.returnValue === 'navigation-close') {
            dialogCloseNavigationHack(e.target);
            this.snackbar.dismissAll();
            return;
          }
          e.preventDefault();
        }}
      >
        <div slot="headline">Report a problem</div>
        <form slot="content" method="dialog">
          <p>
            Please be specific and provide screenshots of the issue if possible in your report. Your report goes directly to our engineering teams so it can be
            addressed as soon as possible.
          </p>
          <md-filled-text-field ?disabled=${this.isLoading} type="textarea" problem label="Describe the issue" rows="5" required></md-filled-text-field>
          <titanium-smart-attachment-input
            ?disabled=${this.isLoading}
            multiple
            label="Supporting files"
            noItemsText="No files"
            addButtonLabel="Add file"
          ></titanium-smart-attachment-input>
        </form>
        <titanium-snackbar-stack slot="content" .eventListenerTarget=${this}></titanium-snackbar-stack>

        <div slot="actions">
          <md-text-button ?disabled=${this.isLoading} @click=${() => this.dialog.close('cancel')}> Cancel </md-text-button>
          <md-filled-tonal-button ?disabled=${this.isLoading} @click=${() => this.#submit()}>Submit</md-filled-tonal-button>
        </div>
      </md-dialog>
    `;
  }
}
