import { css } from 'lit';
import { h1, p } from '@leavittsoftware/web/titanium/styles/styles';
import { heroStyles } from './hero-styles';

const StoryStyles = [
  heroStyles,
  h1,
  p,
  css`
    leavitt-app-width-limiter > md-divider {
      margin-bottom: 48px;
    }

    h1 {
      margin-bottom: 0;
    }

    h1:not(:has(+ p)) {
      margin-bottom: 12px;
    }

    p {
      margin-bottom: 24px;
      font-size: 14px;
      line-height: 20px;
      color: color-mix(in srgb, var(--md-sys-color-on-surface) 80%, transparent);
    }

    h1 + p {
      margin-bottom: 12px;
    }

    api-docs {
      max-width: inherit;
      margin-bottom: 48px;
      margin-top: 48px;
      background-color: var(--leavitt-content-background-color);
      border: 1px solid var(--leavitt-card-outline);
      border-radius: 12px;
      overflow: hidden;
      --ave-primary-color: var(--md-sys-color-primary);
      --ave-accent-color: var(--md-sys-color-primary);
      --ave-secondary-color: var(--md-sys-color-primary);
      --ave-item-color: var(--md-sys-color-on-surface);
      --ave-monospace-font: 'Fira Code', monospace;
      --ave-tab-color: var(--md-sys-color-on-surface);
      --ave-tab-selected-color: var(--md-sys-color-primary);
      --ave-header-color: var(--md-sys-color-on-surface);
      --ave-header-background: var(--md-sys-color-surface-container);
      --ave-border-color: var(--leavitt-card-outline);
      --ave-tab-indicator-size: 6px;
      font-family: var(--leavitt-brand-font-family, 'Manrope', sans-serif);
      color: inherit;
    }

    api-docs::part(select-label) {
      display: none;
    }

    api-docs::part(docs-value) {
      font-family: var(--leavitt-brand-font-family, 'Manrope', sans-serif);
      -moz-osx-font-smoothing: grayscale;
      -webkit-font-smoothing: antialiased;
      font-size: 14px;
      font-weight: 400;
      letter-spacing: 0.2px;
      line-height: 20px;
      color: var(--md-sys-color-on-surface);
      background: var(--md-sys-color-surface-container);
      border: none;
      border-radius: var(--leavitt-control-shape);
      padding: 4px 12px;
      margin: 8px 0;
      min-height: 24px;
    }

    api-docs::part(docs-item) {
      padding: 24px 12px;
    }

    api-docs::part(docs-label) {
      font-family: var(--leavitt-brand-heading-font-family, 'Manrope', sans-serif);
      -webkit-font-smoothing: antialiased;
      font-size: 13px;
      line-height: 17px;
      font-weight: 700;
      letter-spacing: 0.6px;
      text-transform: uppercase;

      hyphens: auto;
      word-break: break-word;
      word-wrap: break-word;
      color: var(--md-sys-color-on-background);
      margin: 0;
      padding: 0;
    }

    api-docs::part(docs-description) {
      padding: 12px;
    }

    api-docs::part(md-p) {
      font-family: var(--leavitt-brand-font-family, 'Manrope', sans-serif);
      -moz-osx-font-smoothing: grayscale;
      -webkit-font-smoothing: antialiased;
      font-size: 14px;
      font-weight: 400;
      letter-spacing: 0.2px;
      line-height: 20px;
    }

    api-docs::part(header-title) {
      font-size: 15px;
    }

    deprecation-notice {
      background: var(--md-sys-color-surface-container);
      padding: 12px;
      border-radius: var(--leavitt-control-shape);
      margin-bottom: 24px;
      display: flex;
      place-items: center;

      p {
        opacity: 0.8;
        font-size: 13px;
        margin: 0;
      }

      md-icon {
        --md-icon-size: 16px;
        margin-right: 6px;
        color: var(--leavitt-accent-color-ochre);
      }

      kbd {
        background: var(--md-sys-color-surface-container-highest);
        padding: 2px 6px;
        border-radius: 6px;
        font-size: 11px;
        font-weight: 600;
        color: var(--md-sys-color-on-surface);
      }
    }

    /* Common demo styles */
    :host {
      display: grid;
    }

    main {
      display: grid;
      align-content: start;
    }

    /* Each demo section is an outlined card on the content surface, like skeleton's cards and tiles: the filled (gray)
       fields read clearly on it. A div inside a section, or one in a slot (dialog headlines and actions), stays plain. */
    leavitt-app-width-limiter {
      div:not([slot]) {
        background: var(--leavitt-content-background-color);
        border: 1px solid var(--leavitt-card-outline);
        border-radius: 12px;
        padding: 24px;

        h1 {
          font-size: 20px;
          line-height: 28px;
          letter-spacing: -0.01em;
          margin-bottom: 4px;
        }

        h1 + p {
          margin-bottom: 16px;
        }

        div:not([slot]) {
          background: none;
          border: 0;
          border-radius: 0;
          padding: 0;
          margin-top: 0;
        }

        section[buttons] {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 12px;
        }

        item-row {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
        }

        &:not(:first-of-type) {
          margin-top: 24px;
        }
      }
    }
  `,
];
export default StoryStyles;
