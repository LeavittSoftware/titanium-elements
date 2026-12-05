import type { MdDialog } from '@material/web/dialog/dialog';

type AriaElementReflection = {
  ariaLabelledByElements?: Element[] | null;
  ariaDescribedByElements?: Element[] | null;
};

/**
 * Names a `dialogStyles` dialog by its title alone.
 *
 * md-dialog labels its native `<dialog>` with everything in `[slot=headline]`, so a header that also holds a subtitle and
 * the close button is announced as "Title Subtitle Close". This points the dialog's accessible name at the title and its
 * description at the `[subtitle]`, and leaves the close button a normal, focusable button.
 *
 * The headline is `<div slot="headline"><div><span>Title</span><span subtitle>…</span></div><md-outlined-icon-button close>`:
 * the title is the first child of the title block that isn't `[subtitle]` (or the block itself when it has no children).
 * Call it on the dialog's `open` event, next to `dialogZIndexHack`; it is safe to call on every open.
 *
 * Uses `ariaLabelledByElements` / `ariaDescribedByElements` (the title and subtitle live in a shadow-including ancestor
 * tree of the native dialog, so the references are allowed); browsers without them get a plain `aria-label`.
 */
export function dialogTitleHack(dialog: MdDialog) {
  const nativeDialog = dialog.shadowRoot?.querySelector('dialog') as (HTMLDialogElement & AriaElementReflection) | null | undefined;
  const titleBlock = dialog.querySelector(':scope > [slot="headline"] > :not([close])');
  if (!nativeDialog || !titleBlock) {
    return;
  }
  const subtitle = titleBlock.querySelector(':scope > [subtitle]');
  const title = [...titleBlock.children].find((child) => !child.hasAttribute('subtitle')) ?? titleBlock;

  const supportsElementReferences = 'ariaLabelledByElements' in HTMLElement.prototype;
  if (supportsElementReferences) {
    nativeDialog.ariaLabelledByElements = [title];
    nativeDialog.ariaDescribedByElements = subtitle ? [subtitle] : null;
  } else {
    nativeDialog.removeAttribute('aria-labelledby');
    nativeDialog.setAttribute('aria-label', title.textContent?.trim() ?? '');
  }
}
