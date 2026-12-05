const focusableSelector = 'input:not([type="hidden"]), select, textarea, button, a[href], [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

/** Elements under `root` in tree order, descending into open shadow roots (a host's shadow tree before its light children). */
function* walk(root: Element): Generator<Element> {
  yield root;
  if (root.shadowRoot) {
    for (const child of root.shadowRoot.children) {
      yield* walk(child);
    }
  }
  for (const child of root.children) {
    yield* walk(child);
  }
}

function deepActiveElement(): Element | null {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active;
}

/**
 * Focuses the first enabled control in `roots` (and inside the shadow roots of any custom elements there), such as the
 * text field or select a page slotted into a dialog. Returns `true` if focus moved to one.
 *
 * A dialog uses it on `open` to start on its first control instead of the header's close button, which a native modal
 * dialog focuses first because it comes first. md-dialog's own `[autofocus]` lookup can't see through a component's
 * `<slot>`. Queue it after md-dialog has done its own focusing: `queueMicrotask(() => focusFirstControl(...))` in the
 * `open` handler.
 */
export function focusFirstControl(roots: Iterable<Element>): boolean {
  for (const root of roots) {
    for (const element of walk(root)) {
      if (!element.matches(focusableSelector) || element.matches(':disabled, [inert] *, [inert]')) {
        continue;
      }
      if (typeof (element as HTMLElement).checkVisibility === 'function' && !(element as HTMLElement).checkVisibility()) {
        continue;
      }
      (element as HTMLElement).focus();
      if (deepActiveElement() === element) {
        return true;
      }
    }
  }
  return false;
}
