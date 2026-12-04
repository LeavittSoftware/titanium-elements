import { css } from 'lit';

/**
 * Count badges: bold pills. Red by default (needs attention), `primary` brand navy, `secondary` a neutral gray, and `green`;
 * every color follows the light and dark themes. `compact` is smaller, and an empty compact badge is an 8px dot.
 *
 * Position the badge where it's used (e.g. `position: absolute` over an icon button); these styles don't.
 */
export const niceBadgeStyles = css`
  nice-badge {
    box-sizing: border-box;

    background-color: var(--md-sys-color-error);
    color: var(--md-sys-color-on-error);

    display: grid;
    place-content: center;
    border-radius: 999px;
    font-family: var(--leavitt-brand-font-family, 'Manrope', sans-serif);
    font-weight: 700;
    font-size: 12px;
    line-height: 16px;

    padding: 2px 6px;
    min-width: 20px;
    min-height: 20px;

    height: initial;
    width: initial;
  }

  nice-badge[primary] {
    background-color: var(--leavitt-brand-navy, var(--md-sys-color-primary));
    color: var(--leavitt-brand-on-navy, var(--md-sys-color-on-primary));
  }

  nice-badge[secondary] {
    background-color: var(--md-sys-color-surface-container-highest);
    color: var(--md-sys-color-on-surface);
  }

  nice-badge[green] {
    background-color: var(--leavitt-accent-color-green);
    color: var(--leavitt-accent-color-on-green);
  }

  nice-badge[compact] {
    padding: 0 4px;
    min-width: 16px;
    min-height: 16px;
    line-height: 14px;
  }

  nice-badge[compact]:empty {
    padding: 0;
    min-width: 8px;
    min-height: 8px;
  }
`;
