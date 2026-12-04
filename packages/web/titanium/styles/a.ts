import { css } from 'lit';

export const a = css`
  [anchor],
  a {
    text-decoration: none;
    font-size: 14px;
    color: var(--leavitt-link-color, var(--md-sys-color-primary));

    font-family: var(--titanium-styles-a-font-family, var(--leavitt-brand-font-family, 'Manrope', sans-serif));
    font-weight: 400;
  }

  [anchor]:hover,
  a:hover {
    text-decoration: underline;
  }
`;
