import { css, html, LitElement } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';

import '@material/web/dialog/dialog';
import '@material/web/button/text-button';
import '@material/web/textfield/filled-text-field';

import { FileExplorerFolder, FileExplorerFolderDto } from '@leavittsoftware/lg-core-typescript';
import { MdDialog } from '@material/web/dialog/dialog';
import { dialogZIndexHack } from '../../titanium/hacks/dialog-zindex-hack';
import ApiService from '../api-service/api-service';
import { PendingStateEvent } from '../../titanium/types/pending-state-event';
import { DOMEvent } from '../../titanium/types/dom-event';
import { MdOutlinedTextField } from '@material/web/textfield/outlined-text-field';
import { promiseTracking } from '../../titanium/helpers/promise-tracking';
import { ShowSnackbarEvent } from '../../titanium/snackbar/show-snackbar-event';
import { HttpError } from '@leavittsoftware/web/leavitt/api-service/HttpError';

@customElement('leavitt-add-folder-modal')
export class AddFolderModal extends LitElement {
  @promiseTracking('trackLoadingPromise')
  @state()
  accessor isLoading = false;
  declare trackLoadingPromise: (promise: Promise<unknown>) => Promise<void>;

  /**
   *  Required
   */
  @property({ attribute: false }) accessor apiService: ApiService | null = null;
  @property({ type: Number }) accessor fileExplorerId: number = 0;
  @property({ type: Number }) accessor parentFolderId: number = 0;

  @state() private accessor folderName: string = '';
  @query('md-dialog') private accessor dialog!: MdDialog;

  resolve!: (value: FileExplorerFolderDto | null) => void;

  async open() {
    this.folderName = '';
    this.dialog.show();
    return new Promise<FileExplorerFolderDto | null>((res) => {
      this.resolve = res;
    });
  }

  async #createFolder() {
    if (!this.apiService) {
      return;
    }

    const dto: Partial<FileExplorerFolder> = {
      FileExplorerId: this.fileExplorerId,
      Name: this.folderName,
      ParentFolderId: this.parentFolderId || undefined,
    };

    try {
      const post = this.apiService.postAsync<FileExplorerFolder>('FileExplorerFolders?expand=CreatorPerson(select=FullName,ProfilePictureCdnFileName)', dto);
      this.dispatchEvent(new PendingStateEvent(post));
      this.trackLoadingPromise(post);
      const result = (await post)?.entity;

      return {
        ...result,
        CreatorProfilePictureCndFileName: result?.CreatorPerson?.ProfilePictureCdnFileName,
        CreatorFullName: result?.CreatorPerson?.FullName,
      } as FileExplorerFolderDto;
    } catch (error) {
      this.dispatchEvent(new ShowSnackbarEvent(error as Partial<HttpError>));
    }
    return null;
  }

  static styles = css`
    :host {
      display: block;
    }

    md-dialog {
      min-width: 550px;
    }

    md-filled-text-field {
      width: 100%;
    }

    @media (max-width: 620px) {
      md-dialog {
        min-width: initial;
      }
    }
  `;

  render() {
    return html`
      <md-dialog
        @open=${(e: DOMEvent<MdDialog>) => dialogZIndexHack(e.target)}
        @closing=${(e: DOMEvent<MdDialog>) => {
          if (e.target.returnValue !== 'apply') {
            this.resolve(null);
          }
        }}
      >
        <div slot="headline">Add folder</div>
        <main slot="content">
          <md-filled-text-field
            label="Folder name"
            .value=${this.folderName ?? ''}
            @input=${(event: DOMEvent<MdOutlinedTextField>) => (this.folderName = event.target.value)}
          >
          </md-filled-text-field>
        </main>
        <div slot="actions">
          <md-text-button @click=${() => this.dialog.close()}> Cancel </md-text-button>
          <md-text-button
            ?disabled=${!this.folderName || this.isLoading}
            @click=${async () => {
              const folder = await this.#createFolder();
              if (folder) {
                this.dialog.close('apply');
                this.resolve(folder);
              }
            }}
            >Save</md-text-button
          >
        </div>
      </md-dialog>
    `;
  }
}
