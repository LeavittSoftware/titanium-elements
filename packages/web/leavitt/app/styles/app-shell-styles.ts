import { css } from 'lit';

/**
 * App shell styles: the toolbar, the main-menu drawer and its items, and the content area, for a shell element laid out as
 *
 * ```html
 * <titanium-toolbar> hamburger, a[home-link], titanium-filled-search-input, page-actions </titanium-toolbar>
 * <titanium-drawer main-menu> header[slot=header], md-list-item, h4[menu-category], sub-menu-group, menu-divider </titanium-drawer>
 * <main-content> pages </main-content>
 * ```
 *
 * The layout keys off `main-menu-position` (`full` | `slim` | `drawer`) and `menu-animating` on the host, which
 * `MainMenuController` (`leavitt/app/main-menu-controller`) sets. Add the site's own menu content rules after it.
 *
 * Defines `--leavitt-toolbar-height` (64px), `--leavitt-search-max-width` (480px) and `--leavitt-menu-easing` on the host.
 *
 * Mark the theme toggle in the toolbar's page-actions with `themePref`: on phones it hides there (the drawer's header has
 * its own). With `prefers-reduced-motion: reduce` the menu changes without animating.
 */
export const appShellStyles = css`
  :host {
    /* 64px fits the 44px search box with 10px to spare above and below. leavitt-app-main-content-container sizes the
       content card from this. */
    --leavitt-toolbar-height: 64px;
    /* The toolbar search box stops at this width (titanium-filled-search-input defaults to 640px). */
    --leavitt-search-max-width: 480px;

    /* Material's emphasized decelerate curve, shared by everything the menu toggle moves. */
    --leavitt-menu-easing: cubic-bezier(0.2, 0, 0, 1);

    display: grid;
    grid:
      'toolbar toolbar' var(--leavitt-toolbar-height)
      'menu content' auto / 310px 1fr;

    --mdc-icon-font: 'Material Symbols Outlined';
  }

  /*
    Only the full and compact toggle animates the menu; see MainMenuController. The menu column and the
    drawer inside it (--titanium-drawer-width, registered as an animatable length by the package theme) move together on one
    250ms Material decelerate curve, the labels fade, and the logo and search box fade in at their new places.
  */
  :host([menu-animating]) {
    transition: grid-template-columns 250ms var(--leavitt-menu-easing);

    titanium-drawer[main-menu] {
      transition: --titanium-drawer-width 250ms var(--leavitt-menu-easing);
    }

    titanium-toolbar a[home-link],
    titanium-toolbar titanium-filled-search-input {
      animation: app-fade-in 250ms var(--leavitt-menu-easing);
    }
  }

  @keyframes app-fade-in {
    from {
      opacity: 0;
    }
  }

  /* An item's sub pages open (grow from nothing to their height and fade in) when they first show, and collapse the same
     way when the item is left (see sub-menu-group:not([open]); keep rendering the group with its last links and drop open, so the close animates). Animating an auto height needs interpolate-size (Chrome
     129+); other browsers open and close them at once. */
  @supports (interpolate-size: allow-keywords) {
    sub-menu-group {
      interpolate-size: allow-keywords;
      animation: app-sub-menu-open 250ms var(--leavitt-menu-easing);
    }
  }

  /* An open section's header fades from the full mint of a selected item to its faded mint. */
  /* While the menu toggles between full and compact, the open section's parts move with it: the rail shrinks away and the
     compact box's faded mint fill and header fade in, the nested icons grow back, and the parent's icon slides to the
     row's center. */
  :host([menu-animating]) titanium-drawer[main-menu] {
    md-list-item[selected]:has(+ sub-menu-group[open]) {
      transition:
        background-color 250ms var(--leavitt-menu-easing),
        background-size 250ms var(--leavitt-menu-easing),
        border-radius 250ms var(--leavitt-menu-easing);

      > md-icon[slot='start'] {
        transition: translate 250ms var(--leavitt-menu-easing);
      }
    }

    sub-menu-group {
      transition:
        height 250ms var(--leavitt-menu-easing),
        padding 250ms var(--leavitt-menu-easing),
        margin 250ms var(--leavitt-menu-easing),
        opacity 250ms var(--leavitt-menu-easing),
        background-size 250ms var(--leavitt-menu-easing),
        background-color 250ms var(--leavitt-menu-easing),
        border-radius 250ms var(--leavitt-menu-easing),
        visibility 0s;

      md-list-item[sub] md-icon {
        transition:
          width 250ms var(--leavitt-menu-easing),
          opacity 250ms var(--leavitt-menu-easing),
          margin-inline-end 250ms var(--leavitt-menu-easing);
      }
    }
  }

  @keyframes app-header-fade {
    from {
      background-color: var(--md-sys-color-secondary-container);
    }
  }

  @keyframes app-sub-menu-open {
    from {
      height: 0;
      padding-block: 0;
      opacity: 0;
    }
  }

  :host([no-main-menu]) {
    grid-template-columns: 0 1fr !important;

    titanium-toolbar {
      grid-template-columns: auto auto 1fr auto !important;
      padding: 0 24px 0 24px !important;
    }
  }

  :host([no-main-menu]) main-content {
    margin-left: 16px;
  }

  :host([main-menu-position='drawer']) {
    grid:
      'toolbar toolbar' var(--leavitt-toolbar-height)
      'menu content' auto / 0 1fr;

    /* Drawer (phone) mode: no logo in the toolbar unless the page has no search (the drawer's header has it, and the page's breadcrumb leads with the
       site's name), so the search box takes the row between the hamburger and the profile picture. */
    titanium-toolbar {
      grid: 'main-menu-button search-input page-actions' / auto minmax(0, 1fr) auto;
      padding: 0 12px 0 6px;

      a[home-link] {
        display: none;
      }

      titanium-filled-search-input {
        max-width: none;
      }
    }

    titanium-drawer[main-menu] {
      --titanium-drawer-width: 310px;
      width: initial;
      header {
        display: flex;
      }
    }
  }

  :host([no-main-menu][main-menu-position='drawer']) main-content {
    margin-left: 0;
  }

  /* On phones the theme toggle (marked themePref in page-actions) moves into the drawer's header and the profile picture
     and any other page action stay in the toolbar. Set no-access on the host when the drawer can't open, and the toolbar
     keeps the toggle. */
  :host([main-menu-position='drawer']:not([no-access])) titanium-toolbar page-actions [themepref] {
    display: none;
  }

  /* safari does not like nested selectors on host */
  /* The compact menu keeps the full menu's geometry and only narrows it: every row and pill edge stays where it was, and
     icons sit on one column centered at x = 39px. Only the nested items move: in the full menu they're indented under
     their parent's label, and here they slide back onto the icon column. */
  :host([main-menu-position='slim']) titanium-drawer[main-menu] {
    --titanium-drawer-width: 80px;

    /* No room for the tree rail here: the item's sub pages sit in a faintly mint (16%) box under a faded (40%) mint header, joined
       with square corners where they meet, and show their icons. The rail shrinks away and the box's fill fades in
       (see the menu-animating rules below). The pills are centered on the icon column: 8px in on both sides (11px + 8px
       + 12px leading space puts the icon at x = 31px). */
    md-list-item[selected]:has(+ sub-menu-group[open]) {
      background-color: color-mix(in srgb, var(--md-sys-color-secondary-container) 40%, transparent);
      background-size: 1.5px 0;
      /* Brand navy (light navy in the dark theme) stays readable on the faded mint over either theme's surface. */
      --md-list-item-label-text-color: var(--leavitt-brand-navy);
      --md-list-item-leading-icon-color: var(--leavitt-brand-navy);
      --md-list-item-hover-state-layer-color: var(--leavitt-brand-navy);
      --md-list-item-pressed-state-layer-color: var(--leavitt-brand-navy);
      border-radius: var(--leavitt-control-shape) var(--leavitt-control-shape) 0 0;

      /* One line here (the record's name fades with the labels), so the icon centers on the row. */
      &:has(> [slot='supporting-text']) > md-icon[slot='start'] {
        translate: 0 0;
      }
    }

    sub-menu-group {
      margin-right: 13px;
      padding: 4px 0;
      background-size: 1.5px 0;
      border-radius: 0 0 var(--leavitt-control-shape) var(--leavitt-control-shape);
      background-color: color-mix(in srgb, var(--md-sys-color-secondary-container) 16%, transparent);

      md-list-item[sub] {
        margin: 1px 8px;
        width: calc(100% - 16px);
        --md-list-item-leading-space: 12px;

        md-icon {
          width: 16px;
          opacity: 1;
          margin-inline-end: -8px;
        }
      }
    }

    /* 56px once the drawer is 80px wide; as a share of the drawer it narrows with the drawer's width animation. */
    md-list-item,
    md-list-item[sub] {
      width: calc(100% - 24px);
    }

    /* Labels fade out quickly while the menu narrows (they fade back in after a pause on expand). */
    md-list-item > span {
      opacity: 0;
      transition: opacity 100ms linear;
    }

    a[slot='footer'] {
      display: none;
    }

    /* Keeps the heading's height so the rows under it don't move: the text hides and a divider line takes its place. */
    h4[menu-category] {
      color: transparent;
      background-size: 100% 1px;
      /* The heading has 6px above it and none below, so a line at its middle sits low; 7px down from its top puts the line
         halfway between the rows above and below. */
      background-position-y: 7px;
      white-space: nowrap;
      overflow: hidden;
      margin-right: 26px;
      /* Collapsing: the text fades out first, then the line grows. */
      transition:
        color 125ms linear,
        background-size 125ms var(--leavitt-menu-easing) 125ms;
    }
  }

  :host([main-menu-position='slim']) {
    grid:
      'toolbar toolbar' var(--leavitt-toolbar-height)
      'menu content' auto / 85px 1fr;

    /* Compact menu, whether collapsed or for lack of room: no logo, and the search box starts where the content card does
       (the 85px menu column less the toolbar's 12px left padding). */
    titanium-toolbar {
      grid: 'main-menu-button search-input . page-actions' / calc(85px - 12px) minmax(0, var(--leavitt-search-max-width)) minmax(0, 1fr) auto;

      a[home-link] {
        display: none;
      }
    }
  }

  /* Compact menus on a page without search: the home link takes the search box's place. */
  :host([main-menu-position='drawer']) titanium-toolbar:not(:has(> titanium-filled-search-input:not([hidden]))) a[home-link],
  :host([main-menu-position='slim']) titanium-toolbar:not(:has(> titanium-filled-search-input:not([hidden]))) a[home-link] {
    display: grid;
    grid-area: search-input;
    justify-self: start;
  }

  /* The site's mark, linking home, in the toolbar and the drawer's header. A site with a light and a dark version of its
     mark renders both as img[light] and img[dark] and hides the one that isn't for the current theme. */
  a[home-link] {
    display: grid;
    min-width: 0;
    border-radius: 8px;

    &:focus-visible {
      outline: 2px solid var(--md-sys-color-primary);
      outline-offset: 4px;
    }

    img {
      display: block;
      height: 24px;
      width: auto;

      &[hidden] {
        display: none;
      }
    }
  }

  @media (max-width: 920px) {
    a[home-link] img {
      height: 20px;
    }
  }

  /* Paper is white and the theme prints light, so print the light theme's mark (!important beats the [hidden] rule that
     hides it on screen in dark). */
  @media print {
    a[home-link] img[light] {
      display: block !important;
    }

    a[home-link] img[dark] {
      display: none !important;
    }
  }

  main-content {
    display: grid;
    grid-area: content;

    /* The content card and everything on it (data tables, action bars, navigation header and footer) are drawn with
       surface-container-lowest. Remapping it here keeps the whole card on the content surface. */
    --md-sys-color-surface-container-lowest: var(--leavitt-content-background-color);

    container-type: inline-size;
    container-name: main-content;
  }

  titanium-drawer[main-menu] {
    grid-area: menu;

    --titanium-drawer-background-color: var(--leavitt-background-color);
    --titanium-drawer-full-height-padding: var(--leavitt-toolbar-height);

    /* The drawer's content column follows the drawer's width rather than its widest label, so the menu items track the
       collapse animation instead of jumping to the labels' width when it starts to expand. */
    &::part(dialog) {
      grid-template-columns: minmax(0, 1fr);
    }

    header {
      display: none;
      justify-content: space-between;
      align-items: center;
      margin: 8px 8px 8px 12px;
    }

    md-list-item {
      border-radius: var(--leavitt-control-shape);
      --md-list-item-label-text-font: var(--leavitt-brand-font-family);
      --md-list-item-label-text-size: 15px;
      --md-list-item-label-text-weight: 600;
      /* 20px icons, centered on the menu's icon column (x = 39px): 11px margin + 18px leading space + 10px. */
      --md-icon-size: 20px;
      --md-list-item-leading-space: 18px;
      --md-list-item-one-line-container-height: 40px;
      --md-list-item-top-space: 8px;
      --md-list-item-bottom-space: 8px;
      --md-focus-ring-shape: var(--leavitt-control-shape);
      margin: 1px 8px 1px 11px;

      /*use interpolate-size or https://developer.mozilla.org/en-US/docs/Web/CSS/calc-size when available in all browsers*/
      /* Fills the menu less its 19px of margins, so it shrinks when the menu's scrollbar shows instead of scrolling sideways. */
      width: calc(100% - 19px);
      /* Without it a label too long for the item widens the menu's grid column; with it the label ellipsizes. */
      min-width: 0;

      span {
        white-space: nowrap;
        transition: opacity 125ms linear 125ms;
      }

      /* 8px between the icon and the label instead of Material's 16px, which md-item hard-codes as its flex gap: the icon
         gives back 8px of it. Labels start at x = 57px (the icon's right edge at 49px + 8px). */
      > md-icon[slot='start'] {
        margin-inline-end: -8px;
      }
    }

    md-list-item[sub] {
      --md-list-item-leading-space: 12px;
      --md-list-item-label-text-size: 13px;
      --md-list-item-label-text-line-height: 20px;
      --md-list-item-one-line-container-height: 20px;
      --md-list-item-top-space: 3px;
      --md-list-item-bottom-space: 3px;
      --md-icon-size: 16px;

      transition: margin 250ms var(--leavitt-menu-easing);
    }

    /* When an item's sub pages are showing, the item heads a tree: no fill, its label bold in the text color, so the mint
       marks only the current sub page. It fades from the full mint when the section opens. (The compact menu keeps a faded
       mint header joined to a faintly mint box instead; see its rules above.) */
    md-list-item[selected]:has(+ sub-menu-group[open]) {
      background-color: transparent;
      /* The tree rail starts here, 10px under the icon (the icon ends 24px down the 44px row), and carries on down the
         sub-menu-group below. Same x as the group's rail: both start at x = 11px. */
      background-image: linear-gradient(var(--md-sys-color-outline-variant), var(--md-sys-color-outline-variant));
      background-position: 27.25px 100%;
      background-size: 1.5px 10px;
      background-repeat: no-repeat;
      --md-list-item-label-text-weight: 700;
      --md-list-item-label-text-color: var(--md-sys-color-on-surface);
      --md-list-item-leading-icon-color: var(--md-sys-color-on-surface);
      --md-list-item-hover-state-layer-color: var(--md-sys-color-on-surface);
      --md-list-item-pressed-state-layer-color: var(--md-sys-color-on-surface);
      margin-bottom: 0;
      animation: app-header-fade 250ms var(--leavitt-menu-easing);

      /* The open record's name sits on a second line under the item's label, smaller and muted. Each line gets the row's
         full width and ends in an ellipsis on its own, so a long section name never hides the record's name (the row's
         title shows both in full). */
      /* The two lines sit tight together (18px + 16px, no gap) and the row is exactly their height plus 5px above and
         below, so Material doesn't pad it out to its taller two-line minimum. */
      --md-list-item-two-line-container-height: 44px;
      --md-list-item-top-space: 5px;
      --md-list-item-bottom-space: 5px;
      --md-list-item-label-text-line-height: 18px;
      --md-list-item-supporting-text-font: var(--leavitt-brand-font-family);
      --md-list-item-supporting-text-size: 12px;
      --md-list-item-supporting-text-line-height: 16px;
      --md-list-item-supporting-text-weight: 500;
      --md-list-item-supporting-text-color: color-mix(in srgb, var(--md-sys-color-on-surface) 60%, transparent);

      > span {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* The icon stays beside the item's label instead of centering on both lines: moved up from the row's center (12px
         down) to a pixel above the 18px line (4px down). The compact menu centers it again. */
      &:has(> [slot='supporting-text']) > md-icon[slot='start'] {
        translate: 0 -8px;
      }
    }

    md-list-item + sub-menu-group[open] {
      margin-top: 0;
    }

    /* An item's sub pages hang off a tree rail: a thin line down from under the item's icon (x = 39px: the group's 11px +
       28px). The rows have no icons; their labels line up under the item's label (x = 57px: the rows start 8px right of the
       rail, at 47px, plus 10px of leading space). */
    sub-menu-group {
      display: grid;
      margin: 2px 8px 2px 11px;
      padding: 2px 0 4px;
      overflow: hidden;
      /* The rail stops 6px short of the group's bottom, at the last row's lower edge. */
      background: linear-gradient(var(--md-sys-color-outline-variant), var(--md-sys-color-outline-variant)) 27.25px 0 / 1.5px calc(100% - 6px) no-repeat;
      /* Transparent here so the compact menu's panel fill can fade in. */
      background-color: transparent;
      color: var(--md-sys-color-on-surface);
      /* Opening and closing animate the height (see the interpolate-size rule) as well as the spacing and fade. */
      transition:
        height 250ms var(--leavitt-menu-easing),
        padding 250ms var(--leavitt-menu-easing),
        margin 250ms var(--leavitt-menu-easing),
        opacity 250ms var(--leavitt-menu-easing),
        visibility 0s;

      /* After leaving the item, the panel stays (with its last links) but collapses to nothing; the shell also makes it inert.
         It hides only once the collapse finishes. */
      &:not([open]) {
        height: 0;
        padding-block: 0;
        margin-block: 0;
        opacity: 0;
        visibility: hidden;
        transition:
          height 250ms var(--leavitt-menu-easing),
          padding 250ms var(--leavitt-menu-easing),
          margin 250ms var(--leavitt-menu-easing),
          opacity 250ms var(--leavitt-menu-easing),
          visibility 0s 250ms;
      }

      md-list-item[sub] {
        margin: 1px 12px 1px 36px;
        width: calc(100% - 48px);
        --md-list-item-leading-space: 10px;

        /* No icons here: each icon is squeezed to nothing and gives back md-item's whole 16px gap, so the label starts at
           the leading space. The compact menu grows them back. */
        md-icon {
          width: 0;
          opacity: 0;
          overflow: hidden;
          margin-inline-end: -16px;
        }
      }

      /* The selected page is a full mint pill with navy text (the selected-item colors). In the compact menu, where the
         icons show, its icon switches to the filled version. */
      md-list-item[selected] md-icon {
        font-variation-settings: 'FILL' 1;
      }
    }

    /* The selected item is mint with navy text (secondary container). */
    md-list-item[selected] {
      background-color: var(--md-sys-color-secondary-container);
      --md-list-item-label-text-color: var(--md-sys-color-on-secondary-container);
      --md-list-item-leading-icon-color: var(--md-sys-color-on-secondary-container);
      --md-list-item-trailing-icon-color: var(--md-sys-color-on-secondary-container);
      --md-list-item-supporting-text-color: var(--md-sys-color-on-secondary-container);
      --md-list-item-hover-state-layer-color: var(--md-sys-color-on-secondary-container);
      --md-list-item-pressed-state-layer-color: var(--md-sys-color-on-secondary-container);
      --md-list-item-label-text-weight: 700;
    }

    menu-divider {
      display: block;
      border-top: 1px solid var(--md-sys-color-outline-variant);
      -webkit-box-sizing: border-box;
      box-sizing: border-box;
      margin: 12px 8px 0 8px;
      padding-bottom: 12px;
    }

    menu-divider + h4 {
      padding-top: 8px;
    }

    p {
      margin-bottom: 12px;
      margin-left: 24px;
    }

    h4[menu-category] {
      font-family: var(--leavitt-brand-font-family);
      font-size: 13px;
      line-height: 20px;
      font-weight: 500;
      letter-spacing: 0;
      /* Muted brand navy. */
      color: color-mix(in srgb, var(--leavitt-brand-navy) 65%, transparent);
      margin: 6px 16px 0 24px;
      /* titanium-drawer gives slotted headings 16px of padding and a 24px minimum height. */
      padding: 0;
      min-height: 0;
      /* The compact menu turns the heading into a divider line. Expanding, the line shrinks away before the text fades back
         in, so the two never overlap; the compact rule below runs it the other way. */
      background: linear-gradient(var(--md-sys-color-outline-variant), var(--md-sys-color-outline-variant)) center / 0 1px no-repeat;
      transition:
        background-size 125ms var(--leavitt-menu-easing),
        color 125ms linear 125ms;
    }
  }

  titanium-toolbar {
    grid-area: toolbar;
    background-color: var(--leavitt-background-color);
    display: grid;
    /* The logo column is 246px so the search box starts where the content card does (310px menu = 12px padding + 52px
       hamburger column + 246px). */
    grid: 'main-menu-button logo search-input page-actions' / auto minmax(246px, max-content) 1fr auto;
    align-items: center;
    height: var(--leavitt-toolbar-height);
    z-index: 6;
    /* 16px on the right lines the profile picture up with the content card's right edge. */
    padding: 0 16px 0 12px;

    a[home-link] {
      grid-area: logo;
      margin-right: 6px;
    }

    /* The hamburger's state layer and focus ring are 8px squares, like the toolbar's other controls. */
    md-icon-button[hamburger] {
      grid-area: main-menu-button;
      margin: 0 4px 0 8px;
      --md-icon-button-state-layer-shape: var(--leavitt-control-shape, 8px);
      --md-focus-ring-shape: var(--leavitt-control-shape, 8px);
    }

    md-circular-progress[root-loading] {
      grid-area: main-menu-button;
      --md-circular-progress-size: 36px;
      --md-circular-progress-active-indicator-width: 15;
      margin: 0 6px 0 10px;
    }

    titanium-filled-search-input {
      grid-area: search-input;
      max-width: var(--leavitt-search-max-width);
      /* Same surface as the content card (the box is 44px with 8px corners by default). */
      --md-filled-text-field-container-color: var(--leavitt-content-background-color);
    }

    h3[main-title] {
      text-align: center;
    }
  }

  page-actions {
    grid-area: page-actions;
    justify-self: end;
    display: flex;
    gap: 12px;
    align-items: center;
    margin-left: 12px;

    /* The theme toggle: a light-outlined square as tall as the 40px profile picture, with the same 8px corners as buttons. */
    md-outlined-icon-button {
      --md-outlined-icon-button-container-width: 40px;
      --md-outlined-icon-button-container-height: 40px;
      --md-outlined-icon-button-container-shape: var(--leavitt-control-shape);
      --md-outlined-icon-button-outline-color: var(--md-sys-color-outline-variant);
      --md-outlined-icon-button-icon-color: var(--md-sys-color-on-surface);
      --md-outlined-icon-button-hover-icon-color: var(--md-sys-color-on-surface);
      --md-outlined-icon-button-focus-icon-color: var(--md-sys-color-on-surface);
      --md-outlined-icon-button-pressed-icon-color: var(--md-sys-color-on-surface);
    }
  }

  [hidden] {
    display: none !important;
  }

  /* Reduced motion: the menu, drawer, sub-page groups and toolbar change at once instead of animating. */
  @media (prefers-reduced-motion: reduce) {
    :host,
    titanium-toolbar a[home-link],
    titanium-toolbar titanium-filled-search-input,
    titanium-drawer[main-menu],
    titanium-drawer[main-menu] * {
      transition: none !important;
      animation: none !important;
    }
  }
`;
