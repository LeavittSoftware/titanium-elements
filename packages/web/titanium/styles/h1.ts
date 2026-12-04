import { css } from 'lit';

export const h1 = css`
  [heading1],
  h1 {
    font-family: var(--titanium-styles-h1-font-family, var(--leavitt-brand-heading-font-family, 'Manrope', sans-serif));
    -webkit-font-smoothing: antialiased;
    letter-spacing: -0.264px;
    font-weight: 700;
    font-size: 22px;
    line-height: 28px;
    text-wrap: balance;

    margin: 0;
    padding: 0;
  }
`;
