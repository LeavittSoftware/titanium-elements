import '../shared/story-header';

import '@leavittsoftware/web/leavitt/app/app-main-content-container';
import '@leavittsoftware/web/leavitt/app/app-navigation-header';
import '@leavittsoftware/web/leavitt/app/app-width-limiter';
import '@api-viewer/docs';
import '@leavittsoftware/web/leavitt/profile-picture/profile-picture-menu';

import { html, LitElement } from 'lit';
import { customElement } from 'lit/decorators.js';

import UserManager from '../services/user-manager-service';
import StoryStyles from '../styles/story-styles';

@customElement('profile-picture-menu-demo')
export class ProfilePictureMenuDemo extends LitElement {
  static styles = [StoryStyles];

  render() {
    return html`
      <leavitt-app-main-content-container .pendingStateElement=${this}>
        <main>
          <leavitt-app-navigation-header level1Text="Profile picture menu" level1Href="/profile-picture-menu" sticky-top> </leavitt-app-navigation-header>

          <leavitt-app-width-limiter max-width="1000px">
            <story-header name="Profile Picture Menu" className="ProfilePictureMenu"></story-header>

            <div>
              <h1>Default</h1>
              <profile-picture-menu
                .userManager=${UserManager}
                name="Testboii Testeri"
                email="testboi-tester@leavitt.com"
                company="Kasey Quality Assurance Inc."
              ></profile-picture-menu>
            </div>

            <div>
              <h1>Theme toggle</h1>
              <p>
                <code>theme-toggle</code> puts a light / dark switch in place of the <strong>Leavitt apps</strong> button, for a site that shows
                <code>leavitt-app-switcher</code> beside the menu instead of its own toolbar theme button.
              </p>
              <profile-picture-menu
                theme-toggle
                .userManager=${UserManager}
                name="Testboii Testeri"
                email="testboi-tester@leavitt.com"
                company="Kasey Quality Assurance Inc."
              ></profile-picture-menu>
            </div>

            <api-docs src="./custom-elements.json" selected="profile-picture-menu"></api-docs>
          </leavitt-app-width-limiter>
        </main>
      </leavitt-app-main-content-container>
    `;
  }
}
