import { css } from 'lit';

export const p = css`
  [paragraph],
  p {
    font-family: var(--titanium-styles-p-font-family, var(--leavitt-brand-font-family, 'Manrope', sans-serif));
    -moz-osx-font-smoothing: grayscale;
    -webkit-font-smoothing: antialiased;
    font-size: 14px;
    font-weight: 400;
    letter-spacing: 0.2px;
    line-height: 20px;

    margin: 0;
    padding: 0;
  }
`;
