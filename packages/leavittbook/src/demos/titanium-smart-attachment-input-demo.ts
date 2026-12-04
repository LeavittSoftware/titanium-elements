import '../shared/story-header';

import '@leavittsoftware/web/leavitt/app/app-main-content-container';
import '@leavittsoftware/web/leavitt/app/app-navigation-header';
import '@leavittsoftware/web/leavitt/app/app-width-limiter';
import '@material/web/divider/divider';
import '@leavittsoftware/web/titanium/chip/chip';
import '@material/web/button/filled-tonal-button';
import '@material/web/button/outlined-button';
import '@material/web/iconbutton/outlined-icon-button';
import '@material/web/icon/icon';
import '@material/web/dialog/dialog';
import '@api-viewer/docs';

import '@leavittsoftware/web/titanium/smart-attachment-input/smart-attachment-input';

import { css, html, LitElement } from 'lit';
import { customElement, query, state } from 'lit/decorators.js';
import { TitaniumSmartAttachmentInput } from '@leavittsoftware/web/titanium/smart-attachment-input/smart-attachment-input';
import { MdDialog } from '@material/web/dialog/dialog';
import { DOMEvent } from '@leavittsoftware/web/titanium/types/dom-event';
import { dialogCloseNavigationHack, dialogOpenNavigationHack } from '@leavittsoftware/web/titanium/hacks/dialog-navigation-hack';
import { dialogZIndexHack } from '@leavittsoftware/web/titanium/hacks/dialog-zindex-hack';
import { dialogTitleHack } from '@leavittsoftware/web/titanium/hacks/dialog-title-hack';
import { dialogStyles } from '@leavittsoftware/web/titanium/styles/dialog';
import { SmartAttachment } from '@leavittsoftware/web/titanium/smart-attachment-input/type/smart-attachment';
import { ShowSnackbarEvent } from '@leavittsoftware/web/titanium/snackbar/show-snackbar-event';

import StoryStyles from '../styles/story-styles';
import { CropperOptions } from '@leavittsoftware/web/titanium/smart-attachment-input/crop-and-save-image-dialog';

@customElement('titanium-smart-attachment-input-demo')
export class TitaniumSmartAttachmentInputDemo extends LitElement {
  @state() private accessor files: SmartAttachment[] = [];
  @state() private accessor selectedCroppableFormats: string[] = [
    'tiff',
    'pjp',
    'jfif',
    'bmp',
    'gif',
    'svg',
    'png',
    'xbm',
    'dib',
    'jxl',
    'jpeg',
    'svgz',
    'jpg',
    'webp',
    'ico',
    'tif',
    'pjpeg',
    'avif',
  ];

  @state() private accessor allImageFormats = [
    'avif',
    'bmp',
    'dib',
    'gif',
    'ico',
    'jfif',
    'jxl',
    'jpeg',
    'jpg',
    'pjp',
    'pjpeg',
    'png',
    'svg',
    'svgz',
    'tif',
    'tiff',
    'webp',
    'xbm',
  ];

  @query('titanium-smart-attachment-input[required]') private accessor smartAttachment!: TitaniumSmartAttachmentInput;
  @query('md-dialog') private accessor dialog!: any;

  static styles = [
    StoryStyles,
    dialogStyles,
    css`
      chip-container {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        padding-top: 16px;
      }

      input-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 16px;
        margin: 16px 0;
      }
    `,
  ];

  render() {
    return html`
      <leavitt-app-main-content-container .pendingStateElement=${this}>
        <main>
          <leavitt-app-navigation-header level1Text="Titanium smart attachment input" level1Href="/titanium-smart-attachment-input" sticky-top>
          </leavitt-app-navigation-header>

          <leavitt-app-width-limiter max-width="1000px">
            <story-header name="Titanium smart attachment input" className="TitaniumSmartAttachmentInput"></story-header>

            <div>
              <h1>Default</h1>
              <titanium-smart-attachment-input label="Upload files"></titanium-smart-attachment-input>
            </div>

            <div>
              <h1>With options</h1>
              <titanium-smart-attachment-input
                required
                .croppableImageFormats=${this.selectedCroppableFormats}
                .files=${this.files}
                label="Upload files"
              ></titanium-smart-attachment-input>

              <br />

              <section buttons>
                <md-filled-tonal-button @click=${() => (this.smartAttachment.options = { outputQuality: 1 } as CropperOptions)}
                  >Toggle max quality</md-filled-tonal-button
                >
                <md-filled-tonal-button
                  @click=${() => (this.smartAttachment.supportingText = this.smartAttachment.supportingText ? '' : 'This is a supporting text')}
                  >Toggle supporting text</md-filled-tonal-button
                >
                <md-filled-tonal-button
                  @click=${() => {
                    this.smartAttachment.reset();
                    this.files = [];
                  }}
                  >Reset</md-filled-tonal-button
                >
                <md-filled-tonal-button @click=${() => (this.smartAttachment.disabled = !this.smartAttachment.disabled)}
                  >Toggle disabled</md-filled-tonal-button
                >
                <md-filled-tonal-button @click=${() => (this.smartAttachment.required = !this.smartAttachment.required)}
                  >Toggle required</md-filled-tonal-button
                >
                <md-filled-tonal-button @click=${() => this.smartAttachment.reportValidity()}>Report validity</md-filled-tonal-button>
                <md-filled-tonal-button @click=${() => (this.smartAttachment.multiple = !this.smartAttachment.multiple)}
                  >Toggle multiple</md-filled-tonal-button
                >
                <md-filled-tonal-button @click=${() => (this.smartAttachment.confirmDelete = !this.smartAttachment.confirmDelete)}
                  >Toggle confirm delete</md-filled-tonal-button
                >
                <md-filled-tonal-button @click=${() => this.dialog?.show()}
                  >Configure croppable formats (${this.selectedCroppableFormats.length} selected)</md-filled-tonal-button
                >
                <md-filled-tonal-button
                  @click=${() =>
                    this.dispatchEvent(
                      new ShowSnackbarEvent(
                        this.smartAttachment.getFiles().length ? `${this.smartAttachment.getFiles().length} files selected` : 'No files selected'
                      )
                    )}
                  >Get files</md-filled-tonal-button
                >
                <md-filled-tonal-button
                  @click=${() =>
                    (this.files = [
                      {
                        file: new File([''], 'sample.svg'),
                        previewSrc: 'https://cdn01.leavitt.com/public/files/4/icons/icon-app-broker-key.svg',
                      },
                    ])}
                  >Pre-select file</md-filled-tonal-button
                >
              </section>
            </div>

            <div>
              <h1>Crop and save dialog options</h1>
              <input-grid>
                <titanium-smart-attachment-input
                  label="Circle crop"
                  supporting-text="Forces an aspect ratio of 1:1"
                  .options=${
                    {
                      shape: 'circle',
                    } as CropperOptions
                  }
                ></titanium-smart-attachment-input>
                <titanium-smart-attachment-input
                  label="Custom aspect ratio"
                  .options=${
                    {
                      selectionAspectRatio: 16 / 9,
                    } as CropperOptions
                  }
                ></titanium-smart-attachment-input>
                <titanium-smart-attachment-input
                  label="No aspect ratio, no grid, no background"
                  .options=${
                    {
                      selectionHideGrid: true,
                      canvasHideBackground: true,
                    } as CropperOptions
                  }
                ></titanium-smart-attachment-input>
                <titanium-smart-attachment-input
                  label="Constrain select to canvas"
                  .options=${
                    {
                      constrainSelectionTo: 'canvas',
                    } as CropperOptions
                  }
                ></titanium-smart-attachment-input>
                <titanium-smart-attachment-input
                  label="Constrain select to image"
                  .options=${
                    {
                      constrainSelectionTo: 'image',
                    } as CropperOptions
                  }
                ></titanium-smart-attachment-input>
                <titanium-smart-attachment-input
                  label="Maximize selection"
                  .options=${
                    {
                      maximizeSelection: true,
                    } as CropperOptions
                  }
                ></titanium-smart-attachment-input>
                <titanium-smart-attachment-input
                  label="Maximize selection with aspect"
                  .options=${
                    {
                      maximizeSelection: true,
                      selectionAspectRatio: 16 / 9,
                    } as CropperOptions
                  }
                ></titanium-smart-attachment-input>
                <titanium-smart-attachment-input
                  label="Maximize with wide aspect and image constrain"
                  .options=${
                    {
                      maximizeSelection: true,
                      selectionAspectRatio: 16 / 9,
                      constrainSelectionTo: 'image',
                    } as CropperOptions
                  }
                ></titanium-smart-attachment-input>
                <titanium-smart-attachment-input
                  label="Maximize with tall aspect and image constrain"
                  .options=${
                    {
                      maximizeSelection: true,
                      selectionAspectRatio: 9 / 16,
                      constrainSelectionTo: 'image',
                    } as CropperOptions
                  }
                ></titanium-smart-attachment-input
              ></input-grid>
            </div>

            <api-docs src="./custom-elements.json" selected="titanium-smart-attachment-input"></api-docs>
          </leavitt-app-width-limiter>
        </main>
      </leavitt-app-main-content-container>

      <md-dialog
        @open=${(e: DOMEvent<MdDialog>) => {
          dialogOpenNavigationHack(e.target);
          dialogZIndexHack(e.target);
          dialogTitleHack(e.target);
        }}
        @close=${(e: DOMEvent<MdDialog>) => {
          if (e.target.returnValue === 'cancel' || e.target.returnValue === 'save' || e.target.returnValue === 'navigation-close') {
            dialogCloseNavigationHack(e.target);
          }
        }}
      >
        <div slot="headline">
          <div>
            <span>Croppable image formats</span>
            <span subtitle>Selected formats show crop options when uploading images</span>
          </div>
          <md-outlined-icon-button close aria-label="Close" @click=${() => this.dialog?.close('cancel')}><md-icon>close</md-icon></md-outlined-icon-button>
        </div>
        <form slot="content" id="format-form" method="dialog">
          <h3 section-label>Image formats (${this.selectedCroppableFormats.length} of ${this.allImageFormats.length} selected)</h3>
          <chip-container>
            ${this.allImageFormats.map(
              (format) => html`
                <titanium-chip
                  label=${format.toUpperCase()}
                  ?selected=${this.selectedCroppableFormats.includes(format)}
                  @click=${() => {
                    if (this.selectedCroppableFormats.includes(format)) {
                      this.selectedCroppableFormats = this.selectedCroppableFormats.filter((f) => f !== format);
                    } else {
                      this.selectedCroppableFormats = [...this.selectedCroppableFormats, format];
                    }
                  }}
                >
                </titanium-chip>
              `
            )}
          </chip-container>
        </form>
        <div slot="actions">
          <md-outlined-button @click=${() => (this.selectedCroppableFormats = [...this.allImageFormats])}>Select all</md-outlined-button>
          <md-outlined-button start @click=${() => (this.selectedCroppableFormats = [])}>Clear all</md-outlined-button>
          <md-filled-tonal-button autofocus @click=${() => this.dialog?.close('save')}>Done</md-filled-tonal-button>
        </div>
      </md-dialog>
    `;
  }
}
