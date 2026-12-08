import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import themePreferenceEvent from './theme-preference-event';
import { themeFromDataTheme } from './theme-from-data-theme';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type Constructor<T = {}> = new (...args: any[]) => T;

export type ThemePreferenceOption = 'light' | 'dark';

export declare class ThemePreferenceInterface {
  themePreference: 'light' | 'dark';
}

/*
   Adds reflected attribute / property (theme-preference) to host that reflects 
   users currently selected theme preference

   ex. css :host([theme-preference='dark'])
*/
export const ThemePreference = <T extends Constructor<LitElement>>(superClass: T) => {
  class ThemePreference extends superClass {
    @property({ attribute: 'theme-preference', reflect: true }) themePreference: ThemePreferenceOption = 'light';

    #onThemePreferenceChange = (themePreference: ThemePreferenceOption) => {
      this.themePreference = themePreference;
    };

    connectedCallback() {
      super.connectedCallback();
      themePreferenceEvent.subscribe('theme-preference', 'change', this.#onThemePreferenceChange);
      // Light unless <html data-theme="dark">, like theme.css.
      this.themePreference = themeFromDataTheme(document.firstElementChild?.getAttribute('data-theme'));
    }

    disconnectedCallback() {
      super.disconnectedCallback();
      // The bus would otherwise keep every removed element alive.
      themePreferenceEvent.unsubscribe('theme-preference', 'change', this.#onThemePreferenceChange as (arg: unknown) => void);
    }
  }
  // Cast return type to your mixin's interface intersected with the superClass type
  return ThemePreference as Constructor<ThemePreferenceInterface> & T;
};
