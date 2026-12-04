import { css } from 'lit';

/** LeavittBook's own shell rules, layered on the package's appShellStyles. */
export const myAppStyles = css`
  /* The home link: the gallery's name in place of a site mark. */
  a[home-link] {
    display: block;
    font-family: var(--leavitt-brand-heading-font-family);
    font-size: 22px;
    font-weight: 700;
    line-height: 28px;
    letter-spacing: -0.04em;
    color: var(--leavitt-brand-logo);
    text-decoration: none;
    white-space: nowrap;
  }
`;
