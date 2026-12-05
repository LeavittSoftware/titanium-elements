import '@material/web/icon/icon';

import { DOMEvent } from '@leavittsoftware/web/titanium/types/dom-event';
import { isDevelopment } from '../../titanium/helpers/helpers';
import { css, html, LitElement, nothing, PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';

/**
 * Displays a Leavitt Group users profile picture
 *
 * @element profile-picture
 *
 * @cssprop [--profile-picture-shape=var(--leavitt-control-shape, 8px)] Corner radius of a square picture
 * @cssprop [--profile-picture-ring-color] Color of the ring when `show-ring` is set
 */
@customElement('profile-picture')
export class ProfilePicture extends LitElement {
  /**
   * File name of the profile picture on CDN, no extension
   */
  @property({ reflect: true, type: String }) accessor fileName: string | null = null;

  /**
   * Shape of profile picture. `square` has `--profile-picture-shape` corners (default `--leavitt-control-shape`, 8px).
   */
  @property({ reflect: true, type: String }) accessor shape: 'circle' | 'square' = 'square';

  /**
   * Shows a colored ring around the picture
   */
  @property({ reflect: true, type: Boolean, attribute: 'show-ring' }) accessor showRing: boolean = false;

  /**
   * Shows a test user indicator at the bottom of the picture
   */
  @property({ reflect: true, type: Boolean, attribute: 'show-test-user-indicator' }) accessor showTestUserIndicator: boolean = false;

  /**
   * Makes the image a link to the respective profile page
   */
  @property({ reflect: true, type: Number, attribute: 'profile-picture-link-person-id' }) accessor profilePictureLinkPersonId: number | null = null;

  /**
   * Size in pixels of profile picture
   */
  @property({ type: Number }) accessor size: number = 120;

  /**
   *  Setting true will cause the size attribute to only determine what size image to fetch from CDN and not set any CSS size styles on the image. Therefore the image will be displayed at its intrinsic size unless further overridden by the consumer.
   */
  @property({ type: Boolean }) accessor useIntrinsicImageSize: boolean = false;

  #availableSizes = new Set([32, 64, 128, 256, 512, 1024]);
  #fallbackSrc = 'https://cdn01.leavitt.com/public/files/4/icons/icon-user-profile-sq.svg';

  protected updated(changedProps: PropertyValues<this>) {
    if (changedProps.has('size') || changedProps.has('useIntrinsicImageSize')) {
      this.style.width = this.useIntrinsicImageSize || !this.size ? '' : this.size + 'px';
      this.style.height = this.useIntrinsicImageSize || !this.size ? '' : this.size + 'px';
    }
  }

  #determineSize(size: number) {
    const availableSizes = [...this.#availableSizes];
    for (let index = 0; index < availableSizes.length; index++) {
      const availableSize = availableSizes[index];
      if (size <= availableSize) {
        return availableSize;
      }
    }
    return 512;
  }

  #getFilePath(cdnFileName: string | null, size: number) {
    const requestedSize = this.#determineSize(size);

    if (!cdnFileName) {
      return this.#fallbackSrc;
    } else {
      return `https://cdn.leavitt.com/${cdnFileName}-${requestedSize}.webp`;
    }
  }

  static styles = css`
    :host {
      display: inline-block;
      white-space: normal;
      flex-shrink: 0;
      position: relative;
    }

    img {
      display: block;
      width: 100%;
      aspect-ratio: 1;
      image-rendering: -webkit-optimize-contrast;
      background-color: var(--md-sys-color-surface-container-high);
    }

    md-icon {
      position: absolute;
      bottom: -2px;
      right: -2px;
      color: var(--md-sys-color-on-primary);
      background-color: var(--md-sys-color-primary);
      border-radius: 50%;
    }

    :host([shape='circle']) a:after,
    :host([shape='circle']) img {
      border-radius: 50%;
    }

    :host([shape='square']) a:after,
    :host([shape='square']) img {
      border-radius: var(--profile-picture-shape, var(--leavitt-control-shape, 8px));
    }

    :host([show-ring][shape='square']) {
      border-radius: calc(var(--profile-picture-shape, var(--leavitt-control-shape, 8px)) + 6px);
    }

    :host([show-ring]) {
      justify-self: center;
      border: 3px solid var(--profile-picture-ring-color, var(--leavitt-accent-color-blue, #4285f4));
      padding: 3px;
    }

    :host([show-ring][shape='circle']) {
      border-radius: 50%;
    }

    a:after,
    a:before {
      position: absolute;
      opacity: 0;
      transition: all 0.5s;
      -webkit-transition: all 0.5s;
    }

    a:after {
      content: '';
      width: 100%;
      height: 100%;
      top: 0;
      left: 0;
      background: rgba(0, 0, 0, 0.2);
    }

    a:before {
      content: '↗';
      width: 100%;
      color: #fff;
      z-index: 1;
      bottom: 0;
      text-align: center;
      box-sizing: border-box;
      -moz-box-sizing: border-box;
    }

    a:hover:before,
    a:hover:after {
      opacity: 1;
    }
  `;

  renderProfilePicture() {
    return html`
      <img
        loading="lazy"
        draggable="false"
        src=${this.#getFilePath(this.fileName, this.size)}
        @load=${(e: DOMEvent<HTMLImageElement>) => {
          e.target.alt = 'User profile picture';
        }}
        @error=${(e: DOMEvent<HTMLImageElement>) => {
          if (e.target.src !== this.#fallbackSrc) {
            e.target.src = this.#fallbackSrc;
          } else {
            e.target.alt = 'User profile picture';
          }
        }}
      />
      ${
        this.showTestUserIndicator
          ? html`<md-icon part="test-user-indicator" style="--md-icon-size: calc(${this.size}px * 0.35);padding: calc(${this.size}px * 0.05)" title="Test user"
              >bug_report</md-icon
            >`
          : nothing
      }
    `;
  }

  render() {
    if (this.profilePictureLinkPersonId) {
      return html`<a target="_blank" href="https://${isDevelopment ? 'dev' : ''}workforce.leavitt.com/user/${this.profilePictureLinkPersonId}/view"
        >${this.renderProfilePicture()}</a
      > `;
    }
    return this.renderProfilePicture();
  }
}
