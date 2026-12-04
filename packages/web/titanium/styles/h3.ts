import { css } from 'lit';

export const h3 = css`
  [heading3],
  h3 {
    font-family: var(--titanium-styles-h3-font-family, var(--leavitt-brand-heading-font-family, 'Manrope', sans-serif));
    -moz-osx-font-smoothing: grayscale;
    -webkit-font-smoothing: antialiased;
    letter-spacing: -0.264px;
    font-weight: 700;
    font-size: 16px;
    line-height: 20px;
    text-wrap: balance;
    margin: 0;
    padding: 0;
  }
`;
