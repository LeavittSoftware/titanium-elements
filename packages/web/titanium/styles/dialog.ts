import { css } from 'lit';

/**
 * The Leavitt dialog look for `md-dialog`: a header with a bold title, an optional gray subtitle and a 44px outlined
 * close button; dividers under the header and above the footer; a body that scrolls between them; and a footer whose
 * actions sit together on the right (Cancel as an `md-text-button`, then the navy primary). An extra secondary action,
 * such as Reset to defaults, can be marked `start` to sit on the left as an `md-outlined-button`; Cancel never goes there.
 *
 * Add `dialogStyles` to the `static styles` of the component that renders the `md-dialog` (the rules style the dialog's
 * slotted children, so they must live in the same shadow root). Every `md-dialog` in that component opts in.
 *
 * On `open`, call `dialogTitleHack` (`titanium/hacks/dialog-title-hack`) so the dialog's accessible name is the title alone
 * (md-dialog would name it "Title Subtitle Close"; the subtitle becomes its description), and `dialogZIndexHack`. Put
 * `autofocus` on the control the dialog should start on (its first field, or Cancel / Done when it has none): a native
 * modal dialog otherwise focuses its first focusable element, which is the header's close button.
 *
 * ```html
 * <md-dialog @open=${(e) => { dialogZIndexHack(e.target); dialogTitleHack(e.target); }}>
 *   <div slot="headline">
 *     <div>
 *       <span>Customize your news</span>
 *       <span subtitle>Following 5 of 10 news topics</span>
 *     </div>
 *     <md-outlined-icon-button close aria-label="Close" @click=${() => dialog.close('cancel')}>
 *       <md-icon>close</md-icon>
 *     </md-outlined-icon-button>
 *   </div>
 *   <section slot="content">
 *     <md-filled-text-field autofocus label="Search topics"></md-filled-text-field>
 *     <h3 section-label>Lines of business</h3>
 *     <dialog-rows>
 *       <div>…</div>
 *       <div>…</div>
 *     </dialog-rows>
 *   </section>
 *   <div slot="actions">
 *     <md-outlined-button start>Reset to defaults</md-outlined-button>
 *     <md-text-button>Cancel</md-text-button>
 *     <md-filled-tonal-button>Done</md-filled-tonal-button>
 *   </div>
 * </md-dialog>
 * ```
 *
 * Without a size the dialog fits its content (md-dialog's default, up to 560px wide). Add `size="medium"` for filter,
 * sort and other form dialogs: 560px wide (the window less 12px a side on phones) and at least `min(480px, 80dvh)` tall,
 * with the footer at the bottom.
 *
 * Colors, corners and the title font come from the theme (`--leavitt-dialog-background-color`, `--md-dialog-*`,
 * `--leavitt-card-outline`), so the dialog follows the light and dark themes.
 */
export const dialogStyles = css`
  md-dialog {
    --md-divider-color: var(--leavitt-card-outline, var(--md-sys-color-outline-variant));
    --md-dialog-supporting-text-color: var(--md-sys-color-on-surface);
    --md-dialog-supporting-text-size: 15px;
    --md-dialog-supporting-text-line-height: 22px;
  }

  /* size="medium": a roomier box for filter, sort and other form dialogs: 560px wide (the window less 12px a side on
     phones) and at least 480px tall (80% of a short window), with the footer at the bottom. */
  md-dialog[size='medium'] {
    width: min(560px, calc(100vw - 24px));
    max-width: calc(100vw - 24px);
    min-height: min(480px, 80dvh);
  }

  /* Header: the title block grows, the close button keeps its size. */
  md-dialog > [slot='headline'] {
    display: flex;
    align-items: flex-start;
    gap: 16px;
    padding: 24px 28px 20px;
    border-bottom: 1px solid var(--leavitt-card-outline, var(--md-sys-color-outline-variant));
  }

  md-dialog > [slot='headline'] > :not([close]) {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
    gap: 2px;
    padding-top: 4px;
  }

  md-dialog > [slot='headline'] [subtitle] {
    font-family: var(--leavitt-brand-font-family, 'Manrope', sans-serif);
    font-size: 16px;
    line-height: 24px;
    font-weight: 400;
    color: var(--md-sys-color-on-surface-variant);
  }

  md-dialog > [slot='headline'] [close] {
    flex: none;
    --md-outlined-icon-button-container-width: 44px;
    --md-outlined-icon-button-container-height: 44px;
    --md-outlined-icon-button-container-shape: var(--leavitt-control-shape, 8px);
    --md-outlined-icon-button-outline-color: var(--leavitt-card-outline, var(--md-sys-color-outline-variant));
    --md-outlined-icon-button-icon-color: var(--md-sys-color-on-surface);
    --md-outlined-icon-button-hover-icon-color: var(--md-sys-color-on-surface);
    --md-outlined-icon-button-focus-icon-color: var(--md-sys-color-on-surface);
    --md-outlined-icon-button-pressed-icon-color: var(--md-sys-color-on-surface);
  }

  /* Body: scrolls between the dividers (md-dialog's scroller). */
  md-dialog > [slot='content'] {
    padding: 20px 28px;
  }

  /* A small bold gray label over a group of rows, with a divider under it. */
  md-dialog [section-label] {
    margin: 0;
    padding: 0 0 12px;
    border-bottom: 1px solid var(--leavitt-card-outline, var(--md-sys-color-outline-variant));
    font-family: var(--leavitt-brand-font-family, 'Manrope', sans-serif);
    font-size: 14px;
    line-height: 20px;
    font-weight: 700;
    color: var(--md-sys-color-on-surface-variant);
  }

  md-dialog [section-label]:not(:first-child) {
    margin-top: 24px;
  }

  /* Rows divided by the card outline. */
  md-dialog dialog-rows {
    display: flex;
    flex-direction: column;
  }

  md-dialog dialog-rows > * {
    padding: 16px 0;
  }

  md-dialog dialog-rows > * + * {
    border-top: 1px solid var(--leavitt-card-outline, var(--md-sys-color-outline-variant));
  }

  /* Footer: Cancel and the primary action together on the right; an extra secondary action marked start on the left. */
  md-dialog > [slot='actions'] {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 8px;
    padding: 16px 28px;
    border-top: 1px solid var(--leavitt-card-outline, var(--md-sys-color-outline-variant));
  }

  md-dialog > [slot='actions'] > [start] {
    margin-inline-end: auto;
  }
`;
