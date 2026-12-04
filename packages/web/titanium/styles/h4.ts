import { css } from 'lit';

export const h4 = css`
  [heading4],
  h4 {
    font-family: var(--titanium-styles-h4-font-family, var(--leavitt-brand-heading-font-family, 'Manrope', sans-serif));
    -moz-osx-font-smoothing: grayscale;
    -webkit-font-smoothing: antialiased;
    letter-spacing: -0.264px;
    font-weight: 700;
    text-wrap: balance;
    font-size: 14px;
    line-height: 18px;
    margin: 0;
    padding: 0;
  }
`;
