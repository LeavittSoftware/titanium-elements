import type { MdDialog } from '@material/web/dialog/dialog';
import { dialogZIndexHack } from './dialog-zindex-hack.js';

function fakeDialog() {
  const inserted: string[] = [];
  const scrim = { style: { display: '' } };
  const nativeDialog = {
    insertAdjacentHTML: (_position: string, html: string) => inserted.push(html),
    querySelector: (selector: string) => (selector === 'style[data-zindex-hack]' && inserted.some((html) => html.includes('data-zindex-hack')) ? {} : null),
  };
  const dialog = {
    shadowRoot: {
      querySelector: (selector: string) => (selector === '.scrim' ? scrim : selector === 'dialog' ? nativeDialog : null),
    },
  };
  return { dialog: dialog as unknown as MdDialog, inserted, scrim };
}

describe('dialogZIndexHack', () => {
  it('hides the in-page scrim and adds the backdrop style', () => {
    const { dialog, inserted, scrim } = fakeDialog();
    dialogZIndexHack(dialog);
    expect(scrim.style.display).toBe('none');
    expect(inserted.length).toBe(1);
    expect(inserted[0]).toContain('::backdrop');
  });

  it('adds the backdrop style only once when called on every open', () => {
    const { dialog, inserted } = fakeDialog();
    dialogZIndexHack(dialog);
    dialogZIndexHack(dialog);
    dialogZIndexHack(dialog);
    expect(inserted.length).toBe(1);
  });

  it('does nothing before the dialog has a shadow root', () => {
    expect(() => dialogZIndexHack({ shadowRoot: null } as unknown as MdDialog)).not.toThrow();
  });
});
