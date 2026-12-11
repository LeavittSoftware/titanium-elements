import type { AppSwitcherApp } from './app-switcher-apps.js';

/** Fired by `leavitt-app-switcher` when the user opens an app from it, before the browser follows the link. */
export class AppSwitcherLaunchEvent extends CustomEvent<AppSwitcherApp> {
  static eventName = 'app-switcher-launch';

  constructor(app: AppSwitcherApp) {
    super(AppSwitcherLaunchEvent.eventName, { bubbles: true, composed: true, detail: app });
  }
}
