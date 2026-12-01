import '@material/web/dialog/dialog';
import '@material/web/icon/icon';
import '@material/web/button/filled-tonal-button';
import '@material/web/progress/circular-progress';

import '../../titanium/snackbar/snackbar-stack';

import { css, html, LitElement, nothing, PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { ref } from 'lit/directives/ref.js';
import { EmailTemplateLog } from '@leavittsoftware/lg-core-typescript';
import { promiseTracking } from '../../titanium/helpers/promise-tracking';
import { MdDialog } from '@material/web/dialog/dialog';
import { DOMEvent } from '../../titanium/types/dom-event';
import { ShowSnackbarEvent } from '../../titanium/snackbar/show-snackbar-event';
import { dialogZIndexHack } from '../../titanium/hacks/dialog-zindex-hack';
import { dialogCloseNavigationHack, dialogOpenNavigationHack } from '../../titanium/hacks/dialog-navigation-hack';
import ApiService from '../api-service/api-service';
import { SnackbarStack } from '../../titanium/snackbar/snackbar-stack';
import { p } from '../../titanium/styles/p';
import { HttpError } from '@leavittsoftware/web/leavitt/api-service/HttpError';

export type CloseReason = 'done';

/**
 * Added to the start of the sent email's head inside the preview iframe. The HTML parser moves these into the
 * email's own <head> even when the email is a full document, and the email's styles still win over them.
 * - light color scheme, as most email clients render messages
 * - links open in a new tab instead of inside the preview
 */
const emailHeadPrefix = '<meta charset="utf-8"><meta name="color-scheme" content="light only"><base target="_blank">';

/** The email's own doctype, after any leading whitespace, XML prolog, or comments. */
const leadingDoctype = /^(?:\s|<\?[^>]*>|<!--[\s\S]*?-->)*<!doctype[^>]*>/i;

/**
 * Builds the preview document. Keeps the email's own doctype so it renders in the mode it was written for
 * (our XHTML 1.0 Transitional templates use almost-standards mode); emails without one get the HTML5 doctype.
 */
function emailDocument(emailBody: string) {
  const doctype = emailBody.match(leadingDoctype)?.[0];
  return doctype ? doctype + emailHeadPrefix + emailBody.slice(doctype.length) : '<!DOCTYPE html>' + emailHeadPrefix + emailBody;
}

/**
 * Lets the email's links open new tabs; no allow-scripts, so scripts in the email never run. allow-same-origin
 * lets this element read the frame's height. Set from a ref callback because lit-analyzer rejects more than one
 * token in a sandbox attribute; Lit runs the callback before the new iframe is inserted, so it loads sandboxed.
 */
const emailFrameSandbox = 'allow-same-origin allow-popups allow-popups-to-escape-sandbox';

@customElement('leavitt-view-sent-email-dialog')
export class LeavittViewSentEmailDialog extends LitElement {
  @promiseTracking('trackLoadingPromise')
  @state()
  accessor isLoading = false;
  declare trackLoadingPromise: (promise: Promise<unknown>) => Promise<void>;

  @property({ type: Object }) accessor apiService: ApiService | null = null;

  @state() private accessor emailTemplateLogId: number | null = null;
  @state() private accessor emailTemplateLog: Partial<EmailTemplateLog> | null = null;
  @query('titanium-snackbar-stack') private accessor snackbar!: SnackbarStack;

  @query('md-dialog') private accessor dialog!: MdDialog;
  @query('iframe') private accessor emailFrame!: HTMLIFrameElement | null;

  #frameResizeObserver = new ResizeObserver(() => this.#sizeEmailFrame());

  #parsedCheck = 0;

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#frameResizeObserver.disconnect();
    cancelAnimationFrame(this.#parsedCheck);
  }

  updated(changedProperties: PropertyValues) {
    if (changedProperties.has('emailTemplateLog') || changedProperties.has('isLoading')) {
      this.#sizeEmailFrameWhenParsed();
    }
  }

  /**
   * The frame's load event waits for every image, so the email is first sized once its document has been
   * parsed. The srcdoc document doesn't exist until the frame navigates, so there is nothing to attach a
   * DOMContentLoaded listener to ahead of time; check each animation frame until it is ready. The load handler sizes it again once images arrive.
   */
  #sizeEmailFrameWhenParsed() {
    cancelAnimationFrame(this.#parsedCheck);
    const check = () => {
      const frame = this.emailFrame;
      if (!frame) {
        return;
      }
      const doc = frame.contentDocument;
      if (doc?.URL === 'about:srcdoc' && doc.readyState !== 'loading') {
        this.#sizeEmailFrame();
        return;
      }
      this.#parsedCheck = requestAnimationFrame(check);
    };
    this.#parsedCheck = requestAnimationFrame(check);
  }

  /** Grows the iframe to its document's height so the dialog, not the iframe, scrolls vertically. */
  #sizeEmailFrame() {
    const frame = this.emailFrame;
    const doc = frame?.contentDocument;
    if (!frame || !doc?.documentElement) {
      return;
    }
    const contentHeight = Math.max(doc.documentElement.getBoundingClientRect().height, doc.body?.scrollHeight ?? 0);
    // A horizontal scrollbar (emails wider than the dialog) takes room from the frame's viewport
    const horizontalScrollbarHeight = Math.max(0, frame.clientHeight - doc.documentElement.clientHeight);
    frame.style.height = `${Math.ceil(contentHeight + horizontalScrollbarHeight)}px`;
  }

  #resolve!: (value: CloseReason) => void;
  async open(emailTemplateLogId: number) {
    this.emailTemplateLogId = emailTemplateLogId;
    this.emailTemplateLog = null;
    this.dialog.returnValue = '';

    await this.updateComplete;

    this.dialog.show();

    this.emailTemplateLog = await this.#getEmailTemplateLog(emailTemplateLogId);

    return await new Promise<CloseReason>((resolve) => {
      this.#resolve = resolve;
    });
  }

  async #getEmailTemplateLog(emailTemplateLogId: number) {
    if (!this.apiService) {
      console.warn('No api service provided');
      return null;
    }

    const odataParts = [];

    try {
      const get = this.apiService.getAsync<Partial<EmailTemplateLog>>(`EmailTemplateLogs(${emailTemplateLogId})?${odataParts.join('&')}`);
      this.trackLoadingPromise(get);
      const result = await get;
      return result?.entity;
    } catch (error) {
      this.dispatchEvent(new ShowSnackbarEvent(error as Partial<HttpError>));
    }
    return null;
  }

  static styles = [
    p,
    css`
      md-dialog {
        max-width: 750px;
        width: calc(100vw - 24px);

        height: min-content;
        max-height: calc(100vh - 24px);

        scrollbar-color: var(--md-sys-color-surface-container-highest) transparent;
        scrollbar-width: thin;

        main[email-body] {
          margin: 12px 24px;
          border: 1px solid var(--md-sys-color-outline-variant);
          border-radius: 12px;
          overflow: hidden;

          interpolate-size: allow-keywords;
          transition: all 0.25s;
          @starting-style {
            height: 0px;
          }

          iframe {
            display: block;
            width: 100%;
            height: 150px;
            border: none;
            /* Match the email document's light scheme so the frame paints an opaque white canvas in dark mode */
            color-scheme: light;
            background-color: #fff;
          }
        }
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
          if (e.target.returnValue === 'done' || e.target.returnValue === 'navigation-close') {
            dialogCloseNavigationHack(e.target);
            this.snackbar.dismissAll();
            return this.#resolve(e.target.returnValue as CloseReason);
          }
          e.preventDefault();
        }}
      >
        <div slot="headline">Email log</div>

        ${
          this.isLoading
            ? html`<main slot="content">Loading...</main>`
            : !this.emailTemplateLog
              ? html`<main slot="content">No email template log found</main>`
              : html`<main slot="content" email-body>
                  <iframe
                    title="Email body"
                    ${ref((frame) => frame?.setAttribute('sandbox', emailFrameSandbox))}
                    referrerpolicy="no-referrer"
                    .srcdoc=${emailDocument(this.emailTemplateLog?.EmailBody ?? '')}
                    @load=${(e: DOMEvent<HTMLIFrameElement>) => {
                      cancelAnimationFrame(this.#parsedCheck);
                      this.#frameResizeObserver.disconnect();
                      this.#frameResizeObserver.observe(e.target);
                      this.#sizeEmailFrame();
                    }}
                  ></iframe>
                </main>`
        }

        <titanium-snackbar-stack slot="content" .eventListenerTarget=${this}></titanium-snackbar-stack>
        <div slot="actions">
          <md-filled-tonal-button autofocus ?disabled=${this.isLoading} @click=${() => this.dialog.close('done')}
            >Done ${this.isLoading ? html`<md-circular-progress slot="icon" indeterminate></md-circular-progress>` : nothing}
          </md-filled-tonal-button>
        </div>
      </md-dialog>
    `;
  }
}
