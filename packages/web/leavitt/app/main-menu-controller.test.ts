import type { ReactiveControllerHost } from 'lit';
import { MainMenuController } from './main-menu-controller.js';

/** Just enough of a LitElement host for the controller. */
class FakeHost {
  attributes = new Map<string, string>();
  listeners = new Map<string, EventListener>();
  width = 1200;
  updateComplete = Promise.resolve(true);
  addController() {}
  removeController() {}
  requestUpdate() {}
  setAttribute(name: string, value: string) {
    this.attributes.set(name, value);
  }
  hasAttribute(name: string) {
    return this.attributes.has(name);
  }
  toggleAttribute(name: string, force: boolean) {
    if (force) {
      this.attributes.set(name, '');
    } else {
      this.attributes.delete(name);
    }
    return force;
  }
  addEventListener(type: string, listener: EventListener) {
    this.listeners.set(type, listener);
  }
  removeEventListener(type: string) {
    this.listeners.delete(type);
  }
  getBoundingClientRect() {
    return { width: this.width };
  }
  /** A transitionend from the host's grid-template-columns transition. */
  endTransition() {
    this.listeners.get('transitionend')?.({ target: this, propertyName: 'grid-template-columns' } as unknown as Event);
  }
}

let resize: (width: number) => void = () => {};
let storage: Map<string, string>;
let storageThrows = false;
let reducedMotion = false;

function setGlobal(name: string, value: unknown) {
  Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
}

async function connect(width: number) {
  const host = new FakeHost();
  const controller = new MainMenuController(host as unknown as ReactiveControllerHost & HTMLElement, { drawer: () => null });
  controller.hostConnected();
  await host.updateComplete;
  host.width = width;
  resize(width);
  return { host, controller };
}

describe('MainMenuController', () => {
  beforeEach(() => {
    storage = new Map();
    storageThrows = false;
    reducedMotion = false;
    setGlobal('localStorage', {
      getItem: (key: string) => {
        if (storageThrows) throw new Error('SecurityError');
        return storage.get(key) ?? null;
      },
      setItem: (key: string, value: string) => {
        if (storageThrows) throw new Error('SecurityError');
        storage.set(key, value);
      },
    });
    setGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduced-motion') && reducedMotion }));
    setGlobal(
      'ResizeObserver',
      class {
        constructor(callback: (entries: Array<{ contentRect: { width: number } }>) => void) {
          resize = (width) => callback([{ contentRect: { width } }]);
        }
        observe() {}
        disconnect() {}
      }
    );
    jasmine.clock().install();
  });

  afterEach(() => jasmine.clock().uninstall());

  it('sizes the menu from the width without animating the first time', async () => {
    const { host, controller } = await connect(1200);
    expect(controller.position).toBe('full');
    expect(host.hasAttribute('menu-animating')).toBeFalse();
    resize(700);
    expect(controller.position).toBe('slim');
    resize(500);
    expect(controller.position).toBe('drawer');
  });

  it('animates a toggle until the column transition ends, and saves the choice on wide screens', async () => {
    const { host, controller } = await connect(1200);
    controller.toggle();
    expect(controller.position).toBe('slim');
    expect(host.hasAttribute('menu-animating')).toBeTrue();
    expect(storage.get('prefers-collapsed-menu')).toBe('true');
    host.endTransition();
    expect(host.hasAttribute('menu-animating')).toBeFalse();
  });

  it('clears menu-animating after 400ms when no transition ends', async () => {
    const { host, controller } = await connect(1200);
    controller.toggle();
    jasmine.clock().tick(399);
    expect(host.hasAttribute('menu-animating')).toBeTrue();
    jasmine.clock().tick(1);
    expect(host.hasAttribute('menu-animating')).toBeFalse();
  });

  it('keeps menu-animating through a second click until the new transition ends', async () => {
    const { host, controller } = await connect(1200);
    controller.toggle();
    jasmine.clock().tick(200);
    controller.toggle();
    jasmine.clock().tick(300);
    expect(host.hasAttribute('menu-animating')).toBeTrue();
    host.endTransition();
    expect(host.hasAttribute('menu-animating')).toBeFalse();
  });

  it('never sets menu-animating with reduced motion or no-main-menu', async () => {
    reducedMotion = true;
    const first = await connect(1200);
    first.controller.toggle();
    expect(first.host.hasAttribute('menu-animating')).toBeFalse();

    reducedMotion = false;
    const second = await connect(1200);
    second.host.setAttribute('no-main-menu', '');
    second.controller.toggle();
    expect(second.host.hasAttribute('menu-animating')).toBeFalse();
  });

  it('opens the menu full below slimBelow without saving it, and the next resize makes it slim again', async () => {
    const { controller } = await connect(700);
    expect(controller.position).toBe('slim');
    controller.toggle();
    expect(controller.position).toBe('full');
    expect(storage.has('prefers-collapsed-menu')).toBeFalse();
    resize(710);
    expect(controller.position).toBe('slim');
  });

  it('reads prefersCollapsed as true only for "true", and survives unavailable storage', async () => {
    const { controller } = await connect(1200);
    storage.set('prefers-collapsed-menu', 'not json');
    expect(controller.prefersCollapsed).toBeFalse();
    storage.set('prefers-collapsed-menu', 'true');
    expect(controller.prefersCollapsed).toBeTrue();

    storageThrows = true;
    expect(controller.prefersCollapsed).toBeFalse();
    expect(() => (controller.prefersCollapsed = true)).not.toThrow();
    expect(() => controller.toggle()).not.toThrow();
  });
});
