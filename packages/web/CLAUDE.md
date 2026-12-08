# @leavittsoftware/web

Component and utility reference for agents consuming this package. Read this before diving into source.

## Package overview

`@leavittsoftware/web` is a collection of Lit 3 web components built on [Material Web](https://github.com/material-components/material-web).

- **`titanium-*`** — general-purpose UI (drawers, tables, inputs, snackbars, loading indicators)
- **`leavitt-*`** — Leavitt Group domain components (selects, file explorer, app shell, email viewer); many require `ApiService` and authentication

**Browser support:** Chrome, Safari, Firefox, Edge

**Install:**

```bash
npm i @leavittsoftware/web
```

## Upgrade changelog (for agents)

When bumping `@leavittsoftware/web` in a downstream project, read every entry **after** the version currently installed. Each entry lists grep targets, removals, and replacements — not full release history (that lives in-repo at `CHANGELOG.md`).

### Unreleased (12.0.0)

**Upgrade if coming from:** `< 12.0.0`. Prereleases publish as `12.0.0-beta.N` under the `beta` dist-tag (`npm i @leavittsoftware/web@beta`); `latest` stays on 11.x until 12.0.0 ships. 12.0.0 makes the new Leavitt theme the default: the package ships the theme every site links, and components read `--leavitt-*` tokens instead of `--app-*`. Later betas add to this entry.

**Search downstream for:**

- `theme.css` and `theme-custom.css`: the `<link>` tags in `index.html`, and their entries in the build's static-asset copy list (rollup / vite config)
- `--app-` anywhere in CSS, `css` template literals, and `index.html`
- `Metropolis`, `zurchlc` and `Roboto`: `@font-face` rules and font `<link>` tags in `index.html`, and `font-family` values in site CSS
- Local `titanium-data-table-core` subclasses that only set header `font-weight` (e.g. `lg-data-table-core`), and `supplementalItemStyles` that only round `[indicator]` corners (e.g. `indicatorStyles`, `[indicator][indicator] { border-radius: … }`)
- `'Manrope Heading'` and other `@font-face` aliases that point an old family name at Manrope
- `--titanium-styles-h1-font-family` … `-h5-`, `-p-`, `-a-font-family`, `--titanium-data-table-font-family`, `--titanium-page-control-font-family`, `--leavitt-file-explorer-font-family` set to Manrope
- `'app-` and `"app-`: custom property names built as strings in TypeScript (e.g. `style.setProperty('--' + 'app-…')`, `getPropertyValue("--app-…")`), which a `--app-` search misses
- `lg-app-navigation-header`, `lg-profile-picture-menu`: local subclasses of the header and profile menu; use `leavitt-app-navigation-header` / `profile-picture-menu`
- `src/site-name.ts` or a hard-coded site name passed to a header subclass; provide `siteNameContext` instead
- `mainContentContainerStyles` and other rules that set `leavitt-app-main-content-container` height, corners or `::part(scroll-container)` corners
- `leavitt-app-logo`, `lg-app-logo` and `leavitt/app/app-logo` imports
- `heading=` on `leavitt-app-navigation-header` (an attribute only skeleton's subclass read; harmless, but remove it)
- `ResizeObserver`, `prefersCollapsedMenu`, `menuAnimating` / `menu-animating` and `#onMenuTransitionDone` in the shell's `my-app.ts`: the menu-position and animation logic, now `MainMenuController`
- Shell rules for `titanium-toolbar`, `titanium-drawer[main-menu]`, `md-list-item` in the drawer, `sub-menu-group`, `h4[menu-category]`, `menu-divider`, `page-actions` and `a[home-link]` in `my-app-styles.ts`: now `appShellStyles`
- `closing` state, `app-drawer-slide-in` / `app-drawer-slide-out` keyframes and `::part(dialog)` corner/height rules around an inline `titanium-drawer`: now the drawer's `card` attribute and built-in close animation
- `<profile-picture` with no `shape`: now square with 8px corners; add `shape="circle"` where a round picture is wanted. `shape="square"` is now the default and can go
- `nice-badge-styles.ts` and other local copies of the badge styles: use `niceBadgeStyles` from `titanium/styles/nice-badge`. Its badge is no longer `position: absolute` (top/right −1px); position it where it's used
- Site rules that set `--md-filled-text-field-container-shape`, `--md-filled-field-container-shape` or `--md-filled-select-text-field-container-shape`, including an `:is(titanium-date-input, …, leavitt-person-group-select)` rule: the theme and the components now set 8px corners
- Rules on any single select (`leavitt-person-group-select`, `leavitt-person-select`, …) that set `--md-filled-text-field-top-space` / `-input-text-size` / `-leading-icon-size` to make it compact: now the default for all of them
- `profile-picture` inside `titanium-chip` with `margin-left: -8px` / `border-radius: 8px 0 0 8px`: the chip now does this
- `leavitt-person-group-select`, `leavitt-person-select`, `leavitt-company-select`, `leavitt-person-company-select`, `titanium-icon-picker`, `titanium-address-input`: page layouts that line them up with 56px fields (e.g. a grid row of a select next to an `md-filled-text-field`). Every single select is now 44px without a label (56px with one, 15px text); set the old tokens on the host to keep 18px text
- `titanium-filled-search-input` rules that set `--md-filled-text-field-container-shape` / `-top-space` / `-bottom-space` to get the 8px, 44px box: now its default. Rules that set `--md-filled-text-field-container-color` to `--leavitt-content-background-color` outside the toolbar make it white on a white card
- Snackbar overrides: `md-text-button` / `--md-sys-color-inverse-*` rules aimed at `titanium-snackbar-stack`; set `--leavitt-snackbar-container-color`, `--leavitt-snackbar-text-color` and `--leavitt-snackbar-action-color` instead
- Code that queries `md-outlined-text-field` inside `provide-feedback-dialog` or `report-a-problem-dialog` (tests, page objects): it is now `md-filled-text-field`; `titanium-smart-attachment-input`'s add button is now `md-outlined-button` (was `md-filled-tonal-button`)
- `shaped` on any single select (`leavitt-*-select`, `titanium-icon-picker`, `titanium-address-input`, `google-address-input`), and site rules that style its open state (`[shaped][menu-open]`, `--md-sys-color-inverse-*` overrides aimed at the menu): the shaped menu is no longer dark and joined to the field, so those rules no longer match what they styled. Drop them, or drop `shaped` if the dark menu was the reason for it
- Rules that size or round `profile-picture[slot='leading-icon']` in a single select, or that expect 72px two-line rows in its menu (e.g. a fixed menu height counted in rows): the selected picture is now 32px and two-line rows 56px
- `leavitt-error-page` rules or code that set the inner content container's background (the page set it inline to gray `surface-container-highest` in light mode): it is now the content surface in both themes
- Site rules that set `--md-*-active-indicator-height: 0` on filled fields, or `--md-menu-container-*` / `--md-menu-item-*` tokens to get white 8px menus with 40px rows: now the theme's defaults
- Overrides of the shared `a` color, and site link-color rules that worked around the navy links: links now read `--leavitt-link-color`
- Code that reads the text of `titanium-confirmation-dialog`'s `[slot=headline]` (tests, page objects): Cancel is still an `md-text-button` beside the confirm button, but the headline also holds the close button, whose icon text is `close`. The same goes for the data table's sort and choose-columns dialogs and the email history filter dialog
- `border: 1px solid var(--leavitt-card-outline)` (or `outline-variant`) and `box-shadow: inset 0 0 0 1px …` on site cards, panels and menus (`md-menu::part(elevation)`): give the container a surface (`--leavitt-card-color`, or the content color inside one) instead; outlines stay only on buttons and app tiles
- Site dialogs that hand-build a header with a close button, header and footer dividers, or left-aligned secondary actions: use `dialogStyles`
- Filter, sort and other form dialogs that set their own `md-dialog` `width` / `max-width` / `min-height` (e.g. skeleton's `fruits-list-filter-dialog`): use `dialogStyles` and `size="medium"` instead
- Subclasses of `titanium-single-select-base` that open the menu with `showMdMenu(this.menu)`: call the new protected `openMenu()` so the menu picks its direction and height
- Tests and page objects that read `leavitt-app-navigation-header`'s shadow `h1` (it held the whole trail) or its chevron `md-icon`s: the trail is now `nav > ol > li` with `/` separators, and the `h1` holds only the current page's text
- Tests and page objects that select a crumb's link as a direct child (`li > a`) in `leavitt-app-navigation-header`: every crumb except the site's name and the current page now wraps its text or link in `span[crumb]` (`li a` still matches)
- Tests that expect focus on a dialog's first button when it opens, or that press Enter right after opening `titanium-confirmation-dialog`: dialogs now start on their first control, else Cancel / Done (see Behavior)
- Tests and page objects for the email history filter dialog that look for "Filter logs by" or a **Close** text button: the title is now "Filter" (with a subtitle) and the button is **Cancel**
- `titanium-confirmation-dialog::part(content-container)` rules that compensate for the old `6px 24px 0` padding or the paragraph's margin: the body is now `20px 28px` and `text` is a 15px / 22px paragraph with no margin
- Site dialogs that use `dialogStyles`: add `dialogTitleHack(e.target)` to the `open` handler and `autofocus` on the control to start on (see **Dialog styles**)
- A light / dark toggle in the toolbar's `page-actions` or the drawer header (an `md-outlined-icon-button` marked `themePref` in skeleton sites): `profile-picture-menu` now has one built in, so drop the site's (keep the site's code that applies the saved theme on load). A site whose own theme logic differs from skeleton's (another storage key, a third "system" choice) slots its own control into the menu's `theme-toggle` slot
- Tests and page objects that click the profile menu's **Leavitt apps** button: it's gone (the apps live in `leavitt-app-switcher`)
- A theme toggle in the toolbar's `page-actions` without the `themePref` attribute: add it, or the toggle now stays in the toolbar on phones (any `md-outlined-icon-button` there used to hide). Other outlined icon buttons there no longer hide on phones
- Tests and page objects that query `md-icon-button` inside `titanium-page-control`, and site rules aimed at its arrows: they are now `md-outlined-icon-button[aria-label='Previous page' | 'Next page']`
- Site rules that size or line things up around `titanium-page-control`'s height (e.g. a 40px row or neighbors sized to the 40px arrows): the select and the previous / next buttons are now 32px tall (no API change; 12.0.0-beta.1 had them at 40px)
- `@click` / `@pointer…` listeners on `titanium-chip` that check `disabled` themselves, or code that relies on hovering a disabled chip (e.g. a `title` tooltip): a disabled chip's host now ignores the pointer

**Adopt when upgrading to this version:**

- **Link the package theme.** Copy `node_modules/@leavittsoftware/web/leavitt/theme/theme.css` into the build output as `leavitt-theme.css` and link it in `index.html` before the site's own stylesheet, with Manrope:

  ```html
  <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@200..800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="./leavitt-theme.css" />
  ```

  Delete the site's `theme.css` (the Material color scheme now comes from the package) and every token in `theme-custom.css` that the package theme defines. Keep a site stylesheet, linked after the theme, only for tokens the site sets differently. See **Theme** below.

- **Drop the old fonts.** Every package component now uses Manrope through `--leavitt-brand-font-family` (body) and `--leavitt-brand-heading-font-family` (headings), each falling back to `'Manrope', sans-serif`. Remove the Metropolis, zurchlc and Roboto `@font-face` rules and links, any `@font-face` alias that maps those names (or `'Manrope Heading'`) to Manrope, and the `--titanium-styles-*-font-family` / data-table / page-control / file-explorer font tokens that only set Manrope. Those tokens still work as overrides.
- **Provide the site's name.** `leavitt-app-navigation-header` shows the site's name as the first breadcrumb. In the app shell: `@provide({ context: siteNameContext }) siteName = 'My site';` with `siteNameContext` from `leavitt/app/contexts/site-name-context`. Without it the trail starts at `level1Text`.

- **Set the toolbar height.** `leavitt-app-main-content-container` sizes itself from `--leavitt-toolbar-height` (default `64px`) instead of a fixed 64px (54px in drawer mode). Set it on the app shell to the toolbar's real height.

- **Render the home mark yourself.** `leavitt-app-logo` is removed. Put a link to `/` in the toolbar and drawer header with the site's own logo image (brand artwork lives in each site, never in this package), switched by `ThemePreference` for dark mode if needed.
- **Use the shared shell.** Add `appShellStyles` (`leavitt/app/styles/app-shell-styles`) to the shell's `static styles` before the site's own rules, and replace the shell's menu logic with `#mainMenu = new MainMenuController(this, { drawer: () => this.drawer, onPositionChange: (p) => (this.mainMenuPosition = p) })` (`leavitt/app/main-menu-controller`); the hamburger calls `this.#mainMenu.toggle()`. The controller reflects `main-menu-position` and `menu-animating` on the shell, so drop `reflect` from the shell's own `mainMenuPosition` (keep it as the `@provide` source). Keep only site content rules (menu items, home-link image size) in the site's styles.

- **Card drawers.** Replace a hand-built inline drawer card with `<titanium-drawer card mode="inline" direction="rtl">` and delete the site's closing timer and slide keyframes.

- **Apps button (optional; added after 12.0.0-beta.3).** `leavitt-app-switcher` (`leavitt/app-switcher/app-switcher`) is a 40px apps button for the toolbar's `page-actions`, before `profile-picture-menu`: `<leavitt-app-switcher .userManager=${UserManager}></leavitt-app-switcher>`. It shows the signed-in user's Leavitt and Okta apps from api4 `GetMyApplications()`, loaded on first use. The package now depends on `@leavittsoftware/lg-core-typescript` `>=6.119.0` (for `MyApplicationsDto`, was `*`); a site whose own dependency or lock pins an older version should update it (`npm i @leavittsoftware/lg-core-typescript@latest`) so there is one copy. See **`leavitt-app-switcher`**.

**Renamed / API changes:**

| Before                                                | After                                                                                                              |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `--app-<name>`                                        | `--leavitt-<name>` (e.g. `--app-background-color` → `--leavitt-background-color`)                                  |
| `--app-accent-color-orange` / `-on-orange`            | `--leavitt-accent-color-ochre` / `-on-ochre`                                                                       |
| `--app-accent-color-indigo` / `-on-indigo`            | `--leavitt-accent-color-violet` / `-on-violet`                                                                     |
| `--app-accent-color-green-light` / `-on-green-light`  | `--leavitt-accent-color-green` / `-on-green` (an alias of teal that follows the theme; the `-light` pair is fixed) |
| `--app-accent-color-blue` (profile-picture ring)      | `--leavitt-accent-color-blue`; not defined by the theme, so the ring keeps `#4285f4` unless a site sets it         |
| `--app-accent-color-green`, `--app-accent-color-teal` | `--leavitt-accent-color-green`, `--leavitt-accent-color-teal` (new teal values)                                    |
| `--app-toolbar-height`                                | `--leavitt-toolbar-height`, now read by `leavitt-app-main-content-container`                                       |
| `leavitt-app-logo` (`leavitt/app/app-logo`)           | Removed; a site link to `/` with its own logo image                                                                |
| `profile-picture` `shape` default `'circle'`          | `'square'`, with `--profile-picture-shape` corners (default `--leavitt-control-shape`, 8px)                        |

Components that read the renamed tokens: `titanium-data-table-core` (`[indicator][green]` pills), `niceBadgeStyles` (green badge), `profile-picture` (ring), `leavitt-service-worker-notifier` (background).

**Behavior / styling:**

- `h1`–`h5` (`titanium/styles`) are bold (weight 700; they were 300 for `h1` and 400 for the rest). Page headers in `leavitt-app-navigation-header` and every component that uses these styles change with them. A site that wants a lighter heading sets `font-weight` after the shared style.
- No package component names Metropolis, zurchlc or Roboto any more, including the toolbar, drawer, snackbars, single and multi selects, data table, page control, profile menu, error page, service worker notifier, file explorer and nice badge.
- `titanium-data-table-core`: column headers are bold (700, was 500), and the column the table is sorted by is extra bold (800). `[indicator]` status pills have 6px corners instead of a full pill. Replace a header-weight subclass with `titanium-data-table-core` and drop corner-only `supplementalItemStyles`.
- `leavitt-error-page`: the heading had an invalid `font-family` (`var(Metropolis, …)`), so it fell back to the inherited font. It now uses the heading family.
- `leavitt-app-navigation-header`: the breadcrumb trail is the page title, led by the site's name from `siteNameContext`, with `/` separators instead of chevron icons, 16px Manrope instead of the 22px `h1` style, and a bold current page. Padding is 12px (8px under 920px), trailing buttons are 8px apart, there is no 64px minimum height, and on phones the site's name gets its own line. On phones each `/` ends the crumb before it, so a wrapped trail keeps the `/` at the end of a line instead of starting the next one; a crumb moves to the next line whole when it doesn't fit, and one longer than the line (an article title) wraps inside itself instead of being cut with an ellipsis.
- `leavitt-app-main-content-container`: 8px corners (`--leavitt-control-shape`, was 28px), height `100dvh - --leavitt-toolbar-height - 12px`, and flush (`100dvh - --leavitt-toolbar-height`, square corners) in drawer mode.
- `profile-picture-menu`: the toolbar avatar is a square with control-shape corners, and so are its state layer and focus ring. The 64px avatar inside the open menu is square too (8px corners; it was round).
- `titanium-drawer`: open and close animations run 250ms on `--leavitt-menu-easing` (Material's emphasized decelerate, was `0.25s ease`). The dialog's content column and its scrolling `main` are `minmax(0, 1fr)`, so a long label, or a wrapper element around menu items, ellipsizes instead of widening the drawer. An inline `close()` now slides out: the new read-only `closing` attribute is set for 250ms while `open` is already false. New `card` attribute (inline only): control-shape corners, `100vh - --leavitt-toolbar-height - 12px` tall, `top: 0`, a rounded header with 16px top padding. The `rtl` close animation in flyover mode now plays (its selector never matched).
- Field corners: `titanium-date-input`, `titanium-date-range-selector`, `titanium-chip-multi-select`, `titanium-multi-select-base`, `titanium-single-select-base` and everything built on it (`titanium-icon-picker`, `titanium-address-input`, `google-address-input`, `leavitt-company-select`, `leavitt-person-select`, `leavitt-person-company-select`, `leavitt-person-group-select`), `titanium-filled-duration-input`, `titanium-filled-youtube-input`, and the fields in the manual address and email-history filter dialogs use `--leavitt-control-shape` (8px, was 16px). The single select, multi select and date range menus are 8px too (see below), and the theme gives every other `md-menu` the same 8px corners (see **Menus** below). The theme sets the same 8px on every `md-filled-text-field`, `md-filled-select` and filled field (all four corners).
- `niceBadgeStyles`: a Manrope 700 pill (12px/16px, 20px minimum, `2px 6px` padding). `primary` is brand navy (was the primary color), `secondary` a neutral gray (`surface-container-highest`), red and `green` unchanged. `compact` is 16px; an empty `compact` badge is an 8px dot. Not positioned any more; `titanium-data-table-core` positions its own.
- `titanium-chip`: a slotted `profile-picture` in the `icon` slot runs edge to edge down the chip's left side (32px, square where it meets the label, the chip's 8px corners on the left).
- `profile-picture` defaults to `shape="square"` (8px corners via `--profile-picture-shape`). The 64px picture in the open profile menu and the selects' pictures are square too (see below). `titanium-profile-picture-stack` shows square pictures with 10px outer corners and a matching `+n` tile.
- `titanium-snackbar-stack`: snackbars are brand navy with white text and a bold mint (`secondary-container`) action in light mode, and light gray (`#e3e3e3`) with near-black text and a logo-blue action in dark, so they stand out from the page in both themes (Material's is an inverse surface with a lilac `inverse-primary` action). 8px corners and 500-weight text. HTTP-error snackbars get a 4px red left edge, and their detail line is monospace. New theme tokens: `--leavitt-snackbar-container-color`, `--leavitt-snackbar-text-color` and `--leavitt-snackbar-action-color`, each with `-light` / `-dark`.
- `titanium-single-select-base` and every select built on it are compact by default (the 44px look `leavitt-person-group-select` had): 10px above and below a 24px line, 15px text and label, a 24px leading icon (20px `md-icon`), 12px side spacing. With a floating label the field is 56px. Menu rows are 40px (56px with a second line, was 72px), the selected row is mint (`secondary-container`) with navy text, and the menu is a white card (`--leavitt-menu-container-color`; a raised surface in dark) with Material's shadow and 8px corners (was 16px, gray). `large` is unchanged; `shaped` now opens this same menu (see the next item).
- `shaped` on `titanium-single-select-base` and every select built on it (company, person, person/company, person/group, icon picker, address inputs): the open menu is the standard white card in light mode and the normal dark surface in dark, with the compact rows, instead of an inverse-surface (always-dark in light mode) menu joined to the field. The field no longer changes when the menu opens: it keeps its own corners (8px, or 28px with `large`) instead of squaring its bottom corners and turning inverse-surface. The menu is at least as wide as the field and opens below it unless there is less than 240px below and more room above. `leavitt-company-select` marks in a shaped menu now follow the page theme (they were drawn for the opposite theme to suit the dark menu).
- `titanium-multi-select-base` and `titanium-date-range-selector` popovers: the same menu surface with Material's shadow and 8px corners, and card-outline dividers inside. The date range's selected preset is mint with navy text (was a primary tint), and **Set** is a navy `md-filled-tonal-button`.
- `provide-feedback-dialog` and `report-a-problem-dialog`: the textarea is a filled field with 8px corners and no underline (was a 4px outlined field), and **Submit** is a navy `md-filled-tonal-button`.
- `titanium-filled-search-input`: 44px tall with 8px corners and the normal field fill (`--leavitt-field-container-color`) by default (was 48px, a 24px-corner pill on `surface-container-high`). `appShellStyles` only sets the toolbar box's fill to the content surface.
- `titanium-smart-attachment-input`: the drop zone is the filled field's surface with 8px corners and no outline, turns dashed teal with a faint teal wash while files are dragged over it, and the add button is a 32px outlined button.
- `titanium-page-control`: compact, like the 32px header tool buttons (Refresh, Filter) sites put in `leavitt-app-navigation-header`. The rows-per-page select is 32px with the theme's field fill, 8px corners, 14px text, a 20px arrow and 12px / 8px side spacing (84px minimum width, was 100px), the range text (`1-10 of 52`) is 13px bold and muted, and previous / next are 32px square `md-outlined-icon-button`s with 20px icons and 8px corners, as tall as the select and 8px apart (were 40px round `md-icon-button`s; 12.0.0-beta.1 had made the select and arrows 40px). They have `aria-label`s and titles ("Previous page", "Next page"; they had none), and a disabled arrow is grayed out with its outline kept.
- `leavitt-error-page`: the panel is the content card's surface (white in light, `surface-container-lowest` in dark) instead of a gray `surface-container-highest` box in light mode; the page no longer sets an inline background. The stars' color now follows a theme change right away (it read the previous theme).
- `leavitt-person-select`, `leavitt-person-company-select`, `leavitt-person-group-select`: people's pictures are square, in the menu (40px, 8px corners) and in the field (32px with 6px corners, inset 6px in the 44px field and 12px from the name; also 32px, inset 10px, when `large`, which had a 48px picture that spilled out of the field), like chips and lists. The selected picture was 24px.
- `leavitt-file-explorer`: grid tiles (files and folders) have 12px corners (was 16px) with 11px image tops inside the 1px border, and the name fields in the file and folder dialogs have 8px top corners (was 16px).
- `profile-picture-menu`: the open menu is the menu surface (`--leavitt-menu-container-color`: white in light, `surface-container-high` in dark) with Material's shadow and 12px corners (was a 28px gray `surface-container` panel); the identity block and the Settings button (and the Leavitt apps button it had then) use the field fill (`--leavitt-field-container-color`) with 8px corners (the identity block was 24px), and the name is bold.
- `profile-picture-menu`: the **Leavitt apps** button is gone; the apps button (`leavitt-app-switcher`) replaces it in the toolbar. In its place is a segmented **Light / Dark** toggle beside **Settings**. It switches the theme the way skeleton sites do (`localStorage` `theme-preference`, `data-theme` on `<html>`, `themePreferenceEvent`), so a site's own toolbar toggle is no longer needed. Override it with the new `theme-toggle` slot.
- `leavitt-person-company-select`: company searches now call `companyApiControllerName` (default `Companies`, so nothing changes unless it's set); the property was ignored and every company search went to `Companies`. Sites that set it, e.g. to a DTO function like `Companies/GetTestingCompanies()`, now get that endpoint.
- **Surfaces, not outlines.** Containers are set apart by a surface instead of a 1px card-outline border: the single select, multi select, date range and profile menus (the white card keeps Material's shadow), `leavitt-file-explorer`'s panel (now `--leavitt-card-color`), `titanium-smart-attachment-input`'s drop zone (the field fill), and the compact main menu's sub-page box (a faint mint). New theme tokens `--leavitt-card-color` (`-light` / `-dark`) for a card or panel on the content card, and `--leavitt-card-field-container-color` for fields on such a card. The profile menu moves to `--leavitt-menu-container-color` (`surface-container-high` in dark, was the content color), so it stands apart without its outline. See **Theme → Surfaces, not outlines**.
- **Menus.** The theme styles every `md-menu`, including `md-filled-select`'s options and overflow menus: a white card (`surface-container-lowest`) in light and a raised `surface-container-high` in dark, 8px corners (Material's 4px), 40px one-line rows (56px with a second line, Material's 56px / 72px), 15px labels, and a mint (`secondary-container`) selected row with navy text. New token `--leavitt-menu-container-color` (`-light` / `-dark`); the single select, multi select and date range menus read it too. `titanium-data-table-core`'s settings menu drops its own 36px / 14px items for these.
- **Filled fields have no underline.** The theme sets every active-indicator height to 0 on `md-filled-text-field`, `md-filled-select` and `md-filled-field` (base, hover, focus, disabled), like the titanium inputs.
- **Native controls follow the theme.** `theme.css` sets `color-scheme: light` on `:root` and `dark` under `[data-theme='dark']`, so scrollbars, native form controls and the canvas are dark in dark mode (they were bright white tracks).
- **Links.** The shared `a` style (`titanium/styles`) is the logo blue (`#09429d`) in light and a light blue (`rgb(173 200 240)`) in dark through the new `--leavitt-link-color` (`-light` / `-dark`), instead of the near-black navy primary.
- **Selected toggle icon buttons** (`md-outlined-icon-button` with `toggle` and `selected`) are mint with a navy icon, from the theme, instead of Material's charcoal `inverse-surface` block.
- `titanium-data-table-core`: a selected row's text and checkbox are navy (`on-secondary-container`) on the mint row; in dark the text stayed light and the checkbox lavender, which was unreadable.
- `titanium-single-select-base` and every select built on it: the menu opens below the field unless there is less than 240px there and more room above, and is capped to the room on that side (8px from the window edge, 500px at most). It no longer runs off the bottom, covers the toolbar, or adds a page scrollbar in a dialog. The host reflects `opens-up` while the menu is open upward (cleared when it closes). The cap is the `--_menu-room` custom property on the menu, so a site's `::part(menu) { max-height }` still applies. `large` selects with a picture or mark keep it at 32px (`leavitt-company-select`'s large mark was 40px).
- `titanium-multi-select-base` and `titanium-chip-multi-select`: chips inside the field use the content surface (white in light), so they stand out from the field fill instead of matching it.
- `titanium-chip`: `disabled` chips are 38% opaque and ignore the pointer (they looked enabled).
- `titanium-date-range-selector`: the field's icon, text and arrow line up with `md-filled-select` (text 16px after the icon, the arrow 12px from the edge). The popover is capped to the room beside the field; its preset list is the only scroller (no second scrollbar on the whole menu in a short window), and the Cancel / Set row stays put below it. The preset column is 200px and the dates column at least 260px (were 220px / 300px), so the popover fits inside a 560px dialog.
- `titanium-drawer`: slotted `h3` and `h4` are bold (700, were 400), and `h4[sub]` is 600 (was 300).
- `titanium-profile-picture-stack`: the `+n` tile sits above the picture it overlaps, so the count isn't covered.
- `leavitt-file-explorer`: the panel is the card surface (`--leavitt-card-color`) with control-shape corners and no outline (was Material's warm `surface` with an `outline-variant` border), and the header title is bold.
- `leavitt-email-history-viewer-filled`: **Filter** and **Refresh** are 40px square `md-outlined-icon-button`s (were round `md-icon-button`s), like other page actions.
- `appShellStyles`: the hamburger's state layer and focus ring are 8px squares, like the other toolbar controls.
- `leavitt-error-page`: the mark switches to the dark-theme mark in dark (the light mark was nearly invisible), and the message is weight 500 (was 300).
- **Dialogs.** New `dialogStyles` (`titanium/styles/dialog`, see **Dialog styles**): a bold title with a gray subtitle and a 44px outlined close button, dividers under the header and over the footer, `[section-label]` headings and `<dialog-rows>`, and a footer with Cancel (`md-text-button`) and the navy primary together on the right (an extra secondary action such as Reset to defaults can be `[start]`, an `md-outlined-button` on the left). `titanium-confirmation-dialog`, the data table's **Choose columns** and **Advanced sort** dialogs and the email history **Filter** dialog use it: each header has an X button, **Cancel** stays an `md-text-button` beside the primary action on the right, and each dialog has a subtitle (except the confirmation dialog, which shows `text` in the body).
- `titanium-smart-attachment-input`'s delete confirmation and `leavitt-file-explorer`'s file and folder dialogs call `dialogZIndexHack`, so their backdrop dims the toolbar and a sticky `leavitt-app-navigation-header` (md-dialog's own scrim sits under anything with a higher z-index). `dialogZIndexHack` now adds its backdrop style once per dialog, so calling it on every open no longer piles up `<style>` elements.
- **Roomier filter dialogs.** New `size="medium"` on a `dialogStyles` dialog: 560px wide (the window less 12px a side on phones) and at least `min(480px, 80dvh)` tall, with the footer at the bottom. The data table's **Advanced sort** and **Choose columns** dialogs (were up to 450px wide) and the email history **Filter** dialog (up to 550px) use it, so they are now 560px wide and at least 480px tall. Dialogs without `size` still fit their content. `titanium-confirmation-dialog` is the same 560px wide (it was as narrow as its text, up to 550px) but keeps its content's height.
- **Dialog focus and name.** Dialogs no longer open with focus on the header's X (a native modal dialog focuses its first focusable element). `titanium-confirmation-dialog` starts on the first control in its slotted content, else Cancel (Confirm when Cancel is disabled); the data table's **Advanced sort** dialog on the first column's direction (else Cancel); **Choose columns** on the first column's switch (else Done); the email history **Filter** dialog on the Sent date range (else Cancel). Their accessible name is the title alone (md-dialog named them "Title Subtitle Close"), and the subtitle is the description. New `dialogTitleHack` (`titanium/hacks/dialog-title-hack`) and `focusFirstControl` (`titanium/helpers/focus-first-control`) do this for any `dialogStyles` dialog.
- `leavitt-app-navigation-header`: the current page's text is an `h1` again (the trail moved to `nav > ol > li`, which left pages without a heading). `site-name` / `siteName` now overrides `siteNameContext` when set (the context used to overwrite it). The scroll listener is removed on disconnect (it never was).
- `titanium-chip`: a disabled chip ignores the pointer on its host, so a `@click` on a disabled chip no longer fires.
- `titanium-single-select-base` and `titanium-multi-select-base`: on touch screens (`pointer: coarse`) the field's text and the popover's search box are 16px, so iOS Safari doesn't zoom the page when they get focus (15px and 14px with a mouse). The single select's menu cap is the `--_menu-room` custom property, so `::part(menu) { max-height }` works again, and `opens-up` clears when the menu closes.
- `appShellStyles`: no longer resets `--leavitt-toolbar-height` to 64px in drawer mode, so a site's own value holds on phones. On phones only the toggle marked `themePref` hides from the toolbar (it was every `md-outlined-icon-button` in `page-actions`). Printing in dark shows the light mark (the `[hidden]` rule hid it). With `prefers-reduced-motion: reduce` the menu, drawer and toolbar change without animating.
- `MainMenuController`: `menu-animating` is set only when something will animate (not with reduced motion or `no-main-menu`) and always clears (after 400ms if no `transitionend` comes; a second click no longer drops it early). Between 600px and 920px the hamburger opens the menu full for the moment without saving it, instead of saving a choice the next resize undid. `prefersCollapsed` reads `'true'` only, and survives unavailable storage.
- `titanium-drawer`: a second inline `close()` while it slides out does nothing (it cut the slide-out short and fired `open-change` twice). With reduced motion it opens and closes without sliding.
- `ThemePreference` (and `leavitt-error-page`, `leavitt-service-worker-notifier`, `titanium-single-select-base`): no `data-theme` on `<html>` now means light, as in `theme.css`; it meant dark, so the error page drew its white mark on a white page.
- `manual-address-dialog`: the state select's menu uses the theme's 8px corners (it kept 16px).
- `titanium-filled-search-input`: the clear button is named "Clear search" (it had no accessible name), and the new `focus()` focuses the field (the host itself isn't focusable).

### Unreleased

- **`titanium-snackbar-stack` fix (11.9.3 was broken).** In the 11.9.3 build every `ShowSnackbarEvent` threw `Cannot read properties of undefined (reading 'unshift')`, error snackbars showed an empty box with only Dismiss buttons, and `dismissAll()` threw `reading 'forEach'`. The cause: the TypeScript 7 compiler renamed the instance field `SnackbarStack` (same name as the class) to `SnackbarStack_1` in the initializer only. The field is now the private `#snackbars`. No required code changes; apps on 11.9.3 should upgrade. The old public `SnackbarStack` array field is gone (nothing downstream read it).
- Opt-in `AuthZeroLgUserManager.employeesOnly` and the `?lge=true` link parameter: set the property on employee-only sites, or add the parameter to links only employees follow (Okta tiles), to send users straight to Okta. No required code changes.
- `AuthZeroLgUserManager.dropRoles(roles)` / `restoreRoles()` and `identity.droppedRoles`: sign in again with some roles left out of the tokens, for testing a page with fewer roles. Needs the matching post-login Action on the Auth0 tenant. No required code changes.
- **Selects and validation fixes (#745–#749).** No required code changes; behavior changes to know about:
  - `titanium-single-select-base` (and every `leavitt-*-select`, `titanium-icon-picker`, `google-address-input`): the suggestions menu stays open while the user types and shows "Searching for '…'…" until results arrive, instead of closing on each keystroke. Fixes menus that reported `open` with the popover hidden, mostly inside `md-dialog`.
  - `titanium-multi-select-base`: the popover opens downward whenever at least 240px is free below the field and upward only near the bottom of the viewport, with the search row moved to the bottom. A `required` field no longer errors when the popover closes; it errors on `reportValidity()`. An outside click leaves focus on the clicked control. `open()` now returns a `Promise`.
  - Selects in an `md-dialog` (or anything else that animates in): `titanium-single-select-base` no longer opens its suggestions when the dialog focuses it on open; clicking the field or typing opens them. Both selects wait for the dialog's open animation to finish before placing the popover, so it lines up with the field. Clicking an already-focused single-select field now opens its suggestions. Apps that put `tabindex="-1"` on a dialog headline only to stop this auto-open no longer need it.
  - `titanium-date-input`, `titanium-single-select-base`: an error from `reportValidity()` clears as soon as the value is valid. New `hasError` getter on both and on `titanium-multi-select-base`.
  - New opt-in `LiveValidationController` (`titanium/helpers/live-validation-controller`) does the same for plain `md-filled-text-field` / `md-filled-select` inside a page or dialog. **Search downstream for** hand-rolled `@input` handlers that call `reportValidity()` or `reportValidityIfError()` to clear errors; they can be replaced by the controller.
  - `leavitt-app-navigation-header`: the longest earlier crumb truncates first and the current page stays whole.
  - `leavitt-person-select`: same-name people show "Company · Job title" when the query selects `JobTitle`. **Opt in** by adding `JobTitle` to `select=` in `odataParts`, only for endpoints that have it; the default query leaves it out. `renderMenuItemContentTemplate` receives an optional second `{ hasDuplicateName }` argument; `getPersonSupportingText()` builds the line.
    - 11.9.1 alone selected `JobTitle` by default, and an endpoint without it (a DTO or OData function returning a person summary) refused that with 400, leaving the picker without suggestions. Later versions make it opt-in, so upgrade past 11.9.1 rather than overriding `odataParts` to work around it.
- `leavitt-view-sent-email-dialog` (opened from `leavitt-email-history-viewer-filled`): the email preview renders in a sandboxed `<iframe srcdoc>` instead of in the dialog's shadow root, so the site's light/dark theme, fonts, and colors no longer bleed into the email and the email's own `<style>` no longer leaks into the dialog. The preview always uses a light color scheme on a white canvas, like most email clients; scripts in the email never run; links open in a new tab. No code changes.
- `leavitt-email-history-viewer-filled`: the Sent column shows a four-digit year without a padded day ("Nov 6, 2026", was "Nov 06, 26"). No code changes.
- `leavitt-person-group-select`: new `groupODataParts` and `groupFilterParts` properties choose the group query, so a site can point the picker at an endpoint that returns a DTO instead of `PeopleGroup` entities with `$expand`. No required code changes: the default request is the same as before. Group results are normalized into the new exported `PersonGroupSelectGroup` interface (`Id`, `Name`, `Description`, `Discriminator`, `EffectiveMembersCount`), and the templates read only those fields.
  - The normalized item keeps every field the endpoint returned, adds `Discriminator` (from `@odata.type` when missing) and `EffectiveMembersCount` (from `EffectiveMembers@odata.count` when missing), and keeps `type: 'PeopleGroup'`. Code that reads `@odata.type` or `EffectiveMembers@odata.count` from `selected` keeps working on entity endpoints, but **prefer** `Discriminator` / `EffectiveMembersCount`, which also work on DTO endpoints.
  - **Search downstream for** `leavitt-person-group-select` bound to a `groupApiControllerName` whose function could return a DTO (one with `EffectiveMembersCount` projected in). Pass `.groupODataParts=${['top=100', 'count=true', 'select=Id,Name,Description,Discriminator,EffectiveMembersCount']}`, and `.groupFilterParts=${[]}` if the DTO has no `IsExpired`.
  - New exports from `leavitt/person-group-select/person-group-select`: `PersonGroupSelectGroup`, `toPersonGroupSelectGroup()`, `defaultPersonGroupSelectGroupODataParts`. `PeopleGroup` now also includes `PersonGroupSelectGroup`.

### 11.5.0 – 11.7.1

**Upgrade if coming from:** `>= 11.0.0` and `< 11.7.1`. No required code changes: every release in this range is additive or internal.

- **11.5.0** — `profile-picture-menu` Material You redesign (internal markup and styles only) and `AuthZeroLgUserManager.refreshPermissions()`.
- **11.6.0** — returning Okta users skip the Auth0 login page (internal to `AuthZeroLgUserManager`).
- **11.7.0** — `getCdnInlineUrl` / `getCdnDownloadUrl` build `cdn01.leavitt.com` URLs for Azure-stored attachments (`CdnFileName` contains `/`). Legacy `cdn.leavitt.com` rows produce the same URLs as before. New exports from `titanium/helpers/cdn-attachment`: `getCdnFileUrl`, `isAzureStored`, `CdnAttachment`.
- **11.7.1** — the package's static assets (app logo, service worker notifier, error page, profile-picture fallback, company logo/mark fallbacks) load from `cdn01.leavitt.com/public/files/4/`.

**Search downstream for:** hardcoded `https://cdn.leavitt.com/` static assets (fonts, `icons/`, `lg-logo` / `lg-mark` / `company-57` / `company-mark-57` SVGs). Point them at `https://cdn01.leavitt.com/public/files/4/` + `fonts/`, `icons/`, or `logos/`. Leave profile pictures (`${ProfilePictureCdnFileName}-*.webp`, `user-0-*.jpeg`) and legacy `CdnFileName` attachment URLs alone; they move separately.

### 11.0.0 – 11.4.0

**Upgrade if coming from:** `< 11.0.0`. 11.0.0 is the breaking release (middleware-aware routers). The multi select (11.1.0), single-select menu tokens (11.0.1), and `getInterceptableUrl` / `resolveRoute` (11.4.0) followed.

**Search downstream for:**

- Hand-rolled multi selects built from `titanium-chip-multi-select` + a `leavitt-*-select` / `titanium-single-select-base` subclass
- `AppRoute` / `PageRoute` / `RedirectRoute` imports from `titanium/helpers/route`
- App-shell `#routes` tables and `before` handlers on page routes
- `'page' in route` / `'redirect' in route` discriminators used to collect or execute matches
- **`window.navigation.navigate(`** anywhere inside `#route`, a route `before` handler, or a home-routing helper — this is the renderer-crash pattern below
- **`event.canIntercept`** / `event.navigationType === 'reload'` guard bodies hand-rolled in `#onNavigate` — a guard that intercepts reloads also breaks `profile-picture-menu`'s **Refresh permissions** (`location.reload()` never reloads)
- `md-menu-item[inert]` style overrides / `--md-menu-item-leading-icon-color` on single-select subclasses

**Adopt when upgrading to this version:**

- **`titanium-multi-select-base`** — new generic multi select combobox: selected items render as chips inside the field and the search input lives in the popover above the selectable items. Replaces the `titanium-chip-multi-select` + separate single-select + add-button pattern for "pick several from a list" inputs. Use it directly with `.items` (local fuse.js search) and optional `.sections` grouping, or extend it and override `onInputChanged` / `showSuggestions` for remote search — same hook names as `titanium-single-select-base`. Fires `selected-changed`; read the new value from `event.target.selected`.
- **Middleware + halt pipeline** — `AppRoute` now includes `MiddlewareRoute` (`pattern` + required `before`, no `page`/`redirect`). Matching destinations run **all** matching middleware (and page `before` handlers) in declaration order; handlers continue by default and may return `ROUTE_HALT` / `'halt'` (`RouteHandlerResult`) to stop the pipeline without rendering. Rework app routers from “first match wins immediately” to the two-pass collect-then-execute pattern (see skeleton.leavitt.com `develop` / leavittbook `my-app.ts`). Prefer importing `ROUTE_HALT` from `titanium/helpers/route` instead of the string literal.
- **`titanium-single-select-base` shaped menu tokens** — shaped open menus now set `--md-menu-item-leading-icon-color` / `--md-menu-item-trailing-icon-color` to `inverse-on-surface` (alongside the existing label/supporting-text tokens). Inert section-header `md-menu-item` styling (spacing + shaped inverse colors) lives on the base — remove duplicate `md-menu-item[inert]` / leading-icon color overrides from subclasses once on this build.
- **`getInterceptableUrl` + `resolveRoute` — required for any app with `redirect` routes.** Resolving a redirect with `window.navigation.navigate()` **crashes the renderer process**. A navigation started during boot, or from inside an intercept handler, produces a `NavigateEvent` whose handler settles once it is no longer the ongoing event, tripping `CHECK_EQ(this, window->navigation()->ongoing_navigate_event_)` in Blink's `NavigateEvent::ReactDone` (`navigate_event.cc`). The tab dies with `STATUS_BREAKPOINT`; it is not catchable from JS. Confirmed on Chrome 151 and the two prior stable builds.

  `resolveRoute(routes, url)` follows redirects by rewriting the address bar with `history.replaceState` instead, and returns `{ url, matches }` where `matches` contains only middleware and page routes for the final URL. `getInterceptableUrl(event)` returns the destination URL to intercept or `null`, and encapsulates the intercept guards. The two coordinate through module-private state so the router does not intercept its own rewrite — `replaceState` dispatches a `navigate` event, and intercepting it starts a second, racing routing pass that reaches the same CHECK. **Use both together; do not hand-roll either half.**

  ```ts
  #onNavigate = (event: NavigateEvent) => {
    const url = getInterceptableUrl(event);
    if (!url) return;
    event.intercept({ handler: () => this.#route(url) });
  };

  async #route(requestedUrl: URL) {
    const { url, matches } = resolveRoute(this.#routes, requestedUrl);
    if (!matches.some(({ route }) => 'page' in route)) return this.#showErrorPage();
    for (const { route, params } of matches) {
      if ((await route.before?.(params, url)) === ROUTE_HALT) return;
      if ('page' in route) return this.#changePage(route.page, route.import);
    }
  }
  ```

  **Behaviour note:** a redirect means the intermediate URL is not real, so middleware matching it no longer runs — only the final URL's routes execute. An unresolvable redirect cycle (10 hops) returns no matches, which callers should treat as a 404.

**Renamed / API changes:**

- New element: `titanium-multi-select-base` (`titanium/multi-select-base/multi-select-base`); new exported type `TitaniumMultiSelectSection<T>`
- `AppRoute` = `MiddlewareRoute | PageRoute | RedirectRoute`
- `PageRoute.before` return type is now `RouteHandlerResult | Promise<RouteHandlerResult>` (may return `ROUTE_HALT` / `'halt'`)
- New exports: `MiddlewareRoute`, `RouteHandlerResult`, `ROUTE_HALT`
- New exports from `titanium/helpers/route`: `getInterceptableUrl`, `resolveRoute`, and types `RouteMatch<T>`, `ResolvedRoute`

### 10.0.0

**Upgrade if coming from:** `< 10.0.0`

**Search downstream for:**

- `LoadWhile` — mixin import or `extend LoadWhile(` on **page** components only (not `dataTable.loadWhile`)
- `titanium-data-table` tag or import (legacy stack — not `data-table-core`)
- `titanium-confirm-dialog` (not `confirmation-dialog`)
- `titanium-error-page`, `titanium-access-denied-page`, `titanium-full-page-loading-indicator`
- `titanium-card`, `titanium-header`
- `leavitt-user-feedback` (shell component)
- `leavitt/email-history-viewer/email-history-viewer` (unfilled legacy viewer)
- `outlined-duration-input`, `outlined-input-validator`, unqualified `search-input` / `youtube-input` / `duration-input` import paths
- `filled` attribute on date-input, date-range-selector, chip, chip-multi-select, page-control, show-hide, smart-attachment-input, single-select-base subclasses, manual-address-dialog
- `always-show-content` on `titanium-drawer`
- `toolbarSearchTerm`, `toolbar-search-term` on `leavitt-email-history-viewer-filled`
- `change-route` — composed event from `titanium-data-table-core` row clicks (not `@change-route` on other elements)
- `ChangePathEvent`, `@${ChangePathEvent.eventName}` — app-shell listeners wired only for table row navigation
- `page` / `from 'page'` — Page.js router in app shell (`my-app.ts`)

**Adopt when upgrading to this version:**

- **Migrate away from Page.js** — `FilterController` and `titanium-data-table-core` row navigation now depend on the [Navigation API](https://developer.mozilla.org/en-US/docs/Web/API/Navigation_API) (`window.navigation`). Page.js apps may lose automatic URL→filter sync on browsers without Navigation API support, and table row links no longer dispatch `change-route` for Page.js to handle. Replace Page.js with a Navigation API router using `AppRoute` types from `titanium/helpers/route` (see skeleton.leavitt.com `develop`). Until migrated, call `filterController.loadFromQueryString()` when list pages become active (`isActive`).

**Removed** — delete imports/usages:

| Removed                                                                                                   | Replacement                                                                                                     |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `@leavittsoftware/web/titanium/helpers/load-while`                                                        | `@promiseTracking` on page components — see Loading — `promiseTracking`                                         |
| `titanium-confirm-dialog`                                                                                 | `titanium-confirmation-dialog`                                                                                  |
| `titanium-error-page`                                                                                     | `leavitt-error-page`                                                                                            |
| Legacy `titanium-data-table`, `-item`, `-header`                                                          | `titanium-data-table-core` + action bar + page control                                                          |
| `leavitt-user-feedback`                                                                                   | `provide-feedback-dialog` / `report-a-problem-dialog` directly                                                  |
| `leavitt/email-history-viewer/email-history-viewer`                                                       | `leavitt-email-history-viewer-filled` only                                                                      |
| `titanium-card`, `titanium-header`, `titanium-access-denied-page`, `titanium-full-page-loading-indicator` | App-specific UI (no direct replacement)                                                                         |
| Outlined / unqualified input variants                                                                     | Filled paths only (e.g. `filled-search-input`, `filled-duration-input`)                                         |
| `always-show-content` on `titanium-drawer`                                                                | Set `mode="inline"` / `mode="flyover"` and call `open()` for inline sidebars                                    |
| `toolbarSearchTerm` / `toolbar-search-term` on `leavitt-email-history-viewer-filled`                      | `.siteSearchTextFieldContext` + `TitaniumSiteSearchTextFieldController` — see Site search                       |
| `change-route` event from `titanium-data-table-core` (`itemLinkUrl` row clicks)                           | Navigation API: row clicks call `window.navigation.navigate(...)`; use `itemClickHandler` for custom navigation |
| App-shell `change-route` / `ChangePathEvent` listeners for table links only                               | Remove listener; adopt a Navigation API router (see `AppRoute` in `titanium/helpers/route`)                     |

**Renamed / API changes:**

- Page-level `LoadWhile` mixin / `this.loadWhile()` on the page host → `@promiseTracking` + `trackLoadingPromise` (see Loading — `promiseTracking`)
- `dataTable.loadWhile(promise)` — **still supported** via deprecated alias on `titanium-data-table-core`; prefer `trackLoadingPromise` in new code
- `itemMetaData[].sortExpression` → `getSortExpression: () => string` (since 9.0; still required if not yet migrated)
- `FilterController` constructor `path` — still a `regexparam` pattern string (e.g. `/people/:id?`); assign `.path` when the active route is known (same as before)

**Behavior / styling:**

- `titanium-data-table-core` row clicks with `itemLinkUrl` navigate via `window.navigation.navigate(...)` — no composed `change-route` event
- `FilterController` syncs filter values from the query string on Navigation API `currententrychange` (when pathname matches `path`); no longer monkey-patches `history.pushState` / `history.replaceState`. Requires `window.navigation` (Chrome, Edge, Safari 17.4+, Firefox 147+). Filter writes still use `history.replaceState`.
- `filled` attribute removed from dual-style components — filled Material styling is always on
- `google-address-input` uses `@googlemaps/js-api-loader` v2 internally; consumers still only pass `googleMapsApiKey` — no bundler `process` shim required. Enable **Places API (New)** (`places.googleapis.com`) plus **Maps JavaScript API** on the key's GCP project (legacy Places API is not enough).
- `leavitt-error-page` no longer uses tsParticles; no consumer particle config to migrate

### 9.4.0

**Upgrade if coming from:** `< 9.4.0`

**Adopt before 10.x:**

- `@promiseTracking` decorator added — preferred for page-level loading flags
- If page components still `extend LoadWhile(LitElement)`, migrate to `@promiseTracking` + `trackLoadingPromise` before upgrading past 9.9.x
- `dataTable.loadWhile(promise)` call sites do **not** need changing (compat alias on `titanium-data-table-core`)

### 9.0.0

**Upgrade if coming from:** `< 9.0.0`

**Search downstream for:**

- `UserManager`, `GetUserManagerInstance`, `AuthenticatedTokenProvider`, `UserManagerUpdatedEvent`
- `sortExpression:` in `TitaniumDataTableCoreMetaData` column defs

**Renamed / API changes:**

- Auth helpers above → `AuthZeroLgUserManager` (see Services — `AuthZeroLgUserManager`)
- `itemMetaData[].sortExpression: 'Name'` → `getSortExpression: () => 'Name'`

## Theme

**File:** `leavitt/theme/theme.css` (plain CSS, shipped in the package). Sites copy it into their build as `leavitt-theme.css` and link it before their own stylesheet (see the `Unreleased (12.0.0)` upgrade entry). It defines:

- The Material color scheme (`--md-sys-color-*`), light on `:root` and dark under `[data-theme='dark']` (set on `<html>` by `ThemePreference`), on screen only so printouts stay light
- Material component tokens for buttons, fields, switches, dialogs and the progress spinner, with a shared control shape (`--leavitt-control-shape`) and button size (`--leavitt-button-height`, `--leavitt-button-label-size`, `--leavitt-button-label-weight`)
- Typeface: `--leavitt-brand-font-family` (Manrope) and `--leavitt-brand-heading-font-family`; `--md-ref-typeface-brand` / `-plain` point at it
- Accent colors with readable `on-` pairs that switch with the theme: `--leavitt-accent-color-{ochre,teal,terracotta,violet}`, plus `green` as an alias of teal
- Surfaces: `--leavitt-background-color`, `--leavitt-content-background-color`, `--leavitt-card-color`, `--leavitt-card-field-container-color`, `--leavitt-card-outline`, `--leavitt-dialog-background-color`, `--leavitt-field-container-color`, `--leavitt-menu-container-color`, `--leavitt-callout-container` / `-outline`
- Menus: every `md-menu` (and `md-filled-select`'s options) is the menu surface with 8px corners, 40px rows (56px two-line), 15px labels and a mint selected row
- Filled fields with no underline (all `md-filled-text-field` / `md-filled-select` / `md-filled-field` active-indicator heights are 0)
- `--leavitt-link-color` (the shared `a` style), the snackbar colors (`--leavitt-snackbar-container-color`, `-text-color`, `-action-color`) and the selected toggle icon button (mint)
- `color-scheme: light` / `dark`, so native scrollbars and controls follow the theme
- The brand palette `--leavitt-brand-<name>` / `--leavitt-brand-on-<name>` (navy, blue, orange, midnight, charcoal, …), each with `-light` / `-dark` values
- `@property --titanium-drawer-width`, registered so the drawer width can animate

Each themed token has `-light` and `-dark` variants and an unsuffixed token that follows the theme; read the unsuffixed one.

**Surfaces, not outlines.** Set a container apart with a surface fill, never a 1px outline border:

| Container                                           | Surface                                                                                              |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| App shell (toolbar, main menu)                      | `--leavitt-background-color` (`surface-container-low`: cool gray in light, `rgb(28 27 27)` in dark)  |
| Content card (`leavitt-app-main-content-container`) | `--leavitt-content-background-color` (`surface-container-lowest`: white / near-black)                |
| A card, panel or demo section on the content card   | `--leavitt-card-color` (`surface-container-low` in light, `surface-container` in dark)               |
| Fields on such a card                               | `--leavitt-card-field-container-color` (`surface-container-highest`); see below                      |
| A white block inside such a card                    | `--leavitt-content-background-color`                                                                 |
| Menus and popovers                                  | `--leavitt-menu-container-color` (white / `surface-container-high`) with Material's elevation shadow |
| Dialogs                                             | `--leavitt-dialog-background-color` over the scrim                                                   |
| Fields and drop zones                               | `--leavitt-field-container-color`                                                                    |

The normal field fill (`surface-container` in light) is too close to a card's gray, so a card that holds fields sets the field tokens to the card field fill. They resolve on `:root`, so set all four on the card:

```css
my-card {
  background: var(--leavitt-card-color);
  --leavitt-field-container-color: var(--leavitt-card-field-container-color);
  --md-filled-text-field-container-color: var(--leavitt-card-field-container-color);
  --md-filled-select-text-field-container-color: var(--leavitt-card-field-container-color);
  --md-filled-field-container-color: var(--leavitt-card-field-container-color);
}
```

Outlines are only for outlined buttons (`md-outlined-button`, `md-outlined-icon-button`) and app tiles. Row dividers inside a container (table rows, list dividers, dialog header and footer dividers) use `--leavitt-card-outline` and are dividers, not container outlines. Keep an outline on a container only where two matching surfaces meet and nothing else separates them (for example a white email or PDF page on a white dialog). A site overrides a token by setting it in its own stylesheet after the theme (for a themed token, set the `-light` / `-dark` variant).

## Import and registration

There is no barrel `index.ts` and no `exports` map. Always use deep file paths:

```ts
// Register element (side-effect — required before using the tag in HTML)
import '@leavittsoftware/web/titanium/drawer/drawer.js';

// Import class, types, or styles
import { TitaniumDrawer } from '@leavittsoftware/web/titanium/drawer/drawer.js';
import { h2, p } from '@leavittsoftware/web/titanium/styles/styles.js';
```

- Published builds use `.js` extensions in import paths
- Material Web elements (`md-filled-button`, `md-dialog`, etc.) must be imported separately by the consumer
- Paths mirror source: `titanium/<feature>/<file>` or `leavitt/<feature>/<file>`

## Material Web foundation

Most `titanium-*` and `leavitt-*` elements are **built on** [Material Web](https://github.com/material-components/material-web) (`@material/web/*`) — either by **extending** an `Md*` class or by **composing** `md-*` tags inside a `LitElement` wrapper. When debugging API, validation, slots, or styling, check the matching Material Web component docs in addition to this file.

### Extend vs compose

| Pattern      | What it means                                                                                                            | Where to look for extra API                                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| **Extends**  | `class TitaniumFoo extends MdFilledTextField` (or `MdFilledField`, etc.)                                                 | Material Web docs for that base class — properties, attributes, methods, slots, and CSS parts apply on the **titanium tag** |
| **Composes** | `class TitaniumFoo extends LitElement` and renders `<md-filled-text-field>` (or `md-dialog`, `md-menu`, …) in `render()` | This file + Material Web docs for the **inner** `md-*` tag; the titanium tag exposes its own curated API                    |

Titanium **mixins and decorators** (`ThemePreference`, `promiseTracking`, …) apply to the **host class** they decorate. They do not replace Material Web behavior — an input that extends `MdFilledTextField` still has all text-field properties; one that composes `md-filled-text-field` exposes titanium properties on the host and Material Web behavior on the child.

### Published components by pattern

| Tag / family                                                                                             | Pattern  | Material Web base or key children                                                                                         |
| -------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------- |
| `titanium-filled-duration-input`                                                                         | extends  | `MdFilledTextField`                                                                                                       |
| `titanium-filled-youtube-input`                                                                          | extends  | `MdFilledTextField`                                                                                                       |
| `titanium-filled-input-validator`                                                                        | extends  | `MdFilledField`                                                                                                           |
| `titanium-filled-search-input`                                                                           | composes | `md-filled-text-field`                                                                                                    |
| `titanium-date-input`                                                                                    | composes | `md-filled-field`                                                                                                         |
| `titanium-date-range-selector`                                                                           | composes | `md-filled-field`, `md-menu`, `md-list`                                                                                   |
| `titanium-single-select-base` and all `leavitt-*-select`, `titanium-icon-picker`, `google-address-input` | composes | `md-filled-text-field`, `md-menu`, `md-menu-item`                                                                         |
| `titanium-multi-select-base`                                                                             | composes | `titanium-filled-input-validator` (extends `MdFilledField`), `md-menu`, `md-menu-item`, `titanium-chip`                   |
| `titanium-chip-multi-select`                                                                             | composes | `titanium-filled-input-validator` (extends `MdFilledField`); slots intended for `md-filled-tonal-button`, `md-input-chip` |
| `titanium-confirmation-dialog` and most modal/dialog components                                          | composes | `md-dialog` (+ `md-text-button` Cancel / `md-filled-tonal-button` actions, styled with `dialogStyles`)                    |
| `titanium-data-table-core`                                                                               | composes | `md-checkbox`, `md-icon-button`, `md-menu`                                                                                |
| `titanium-page-control`                                                                                  | composes | `md-filled-select`, `md-outlined-icon-button`                                                                             |
| `titanium-chip`                                                                                          | composes | `md-ripple`, `md-focus-ring` (custom chip — not `md-chip`)                                                                |
| Snackbars, toolbars, many app-shell pieces                                                               | composes | assorted `md-icon`, `md-icon-button`, `md-filled-button`, etc.                                                            |

When a component **extends** `MdFilledTextField` or `MdFilledField`, consumers can use standard Material field properties on the titanium tag: `label`, `error`, `error-text`, `supporting-text`, `required`, `disabled`, `prefix-text`, `suffix-text`, `checkValidity()`, `reportValidity()`, `setCustomValidity()`, leading/trailing icon slots, and documented CSS parts.

### Styling

Material Web theming uses **CSS custom properties** on `:host` or on a child `md-*` selector:

```css
:host {
  --md-filled-text-field-container-shape: 24px;
  --md-filled-text-field-container-color: var(--md-sys-color-surface-container-high);
  --md-sys-color-primary: /* app theme */;
}
```

- `--md-sys-color-*` — Material 3 color roles (surface, on-surface, primary, outline-variant, …)
- `--md-filled-text-field-*`, `--md-filled-field-*`, `--md-dialog-*`, `--md-icon-button-*`, … — per-component tokens

Set tokens on the titanium host when the inner `md-*` element inherits from `:host`, or target the child directly (e.g. `md-filled-text-field { … }` in the component's `static styles`). See `titanium-filled-search-input` and `titanium-drawer` for examples.

### Internal utilities from Material Web

Some titanium components import Material Web **internals** (not part of the public consumer API):

- `redispatchEvent` from `@material/web/internal/events/redispatch-event` — re-bubbles native/MW events from composed children
- `stringConverter` and field internals — used by `titanium-date-input` for form-associated behavior

Do not import `@material/web/internal/*` from consuming applications unless Material Web documents those paths as stable.

## Tag naming caveats

Several elements omit the `titanium-` / `leavitt-` prefix:

`profile-picture`, `profile-picture-menu`, `report-a-problem-dialog`, `provide-feedback-dialog`, `google-address-input`, `manual-address-dialog`, `crop-and-save-image-dialog`, `image-preview-dialog`, `file-list-item`, `folder-list-item`, `data-table-core-settings-sort-item`

## Cross-cutting patterns

### Loading — `promiseTracking`

```ts
import { promiseTracking } from '@leavittsoftware/web/titanium/helpers/promise-tracking';

@promiseTracking('trackSavingPromise')
@state() accessor isSaving = false;
declare trackSavingPromise: (promise: Promise<unknown>) => Promise<void>;

async #save() {
  const post = api.postAsync('...', dto);
  this.trackSavingPromise(post);
  await post;
}
```

Supports multiple independent flags per component (`isSaving` vs `isDeleting`). Re-entrant: flag stays true until all concurrent promises settle.

### Ancestor loading — `PendingStateEvent`

```ts
import { PendingStateEvent } from '@leavittsoftware/web/titanium/types/pending-state-event';

const promise = api.getAsync('...');
this.dispatchEvent(new PendingStateEvent(promise));
await promise;
```

Bubbles and is composed. Wire `.pendingStateElement=${this}` on `leavitt-app-main-content-container` or `titanium-circle-loading-indicator`. The circle indicator calls `stopPropagation()` so drawer events don't light sibling containers.

Use **either** a local spinner **or** `PendingStateEvent` for the same promise — not both unless intentional (e.g. `isLoading` gates empty state while circle shows overlay).

### Toasts — `ShowSnackbarEvent`

```ts
import { ShowSnackbarEvent } from '@leavittsoftware/web/titanium/snackbar/show-snackbar-event';

this.dispatchEvent(new ShowSnackbarEvent('Saved successfully'));
this.dispatchEvent(new ShowSnackbarEvent(httpError)); // HttpError object
```

Place `<titanium-snackbar-stack>` in the app shell; it listens for `show-snackbar` on `document` or a custom `.eventListenerTarget`.

### URL filters — `FilterController`

```ts
import { FilterController } from '@leavittsoftware/web/titanium/data-table/filter-controller';

filterController = new FilterController('/my-page/:id?');
// Register Filter instances; syncs with query string; getActiveFilterOdata() for OData $filter
```

The constructor `path` is a `regexparam` pattern matching the page route (same pattern as app route tables). Assign `.path` when the active route is known. Requires the [Navigation API](https://developer.mozilla.org/en-US/docs/Web/API/Navigation_API) (`window.navigation`) so filter values reload on `currententrychange`; filter writes still update the URL via `history.replaceState`.

### Site search — `TitaniumSiteSearchTextFieldController`

```ts
import { TitaniumSiteSearchTextFieldController } from '@leavittsoftware/web/titanium/site-search-text-field-controller/site-search-text-field-controller';

searchController = new TitaniumSiteSearchTextFieldController(this, siteSearchTextFieldContext, {
  placeholder: 'Search...',
  onSearch: () => this.#reload(),
});
```

Page host must expose `isActive: boolean`. Read `this.searchController.searchTerm` when fetching. Toggle `this.searchController.disabled` when search requires a prerequisite (e.g. company selected).

### OData HTTP — `ApiService`

Required by `leavitt-*-select`, `leavitt-file-explorer`, email viewers. Pass a configured singleton:

```ts
import ApiService from '@leavittsoftware/web/leavitt/api-service/api-service';

const result = await apiService.getAsync<Partial<Person>>('People/?$top=25&$count=true');
const items = result.toList();
const total = result.odataCount;
```

### Typography styles

Always import shared text styles before custom font sizing:

```ts
import { h2, h5, p } from '@leavittsoftware/web/titanium/styles/styles.js';

static styles = [h2, h5, p, css`...`];
```

Exports: `h1`–`h5` (aliases `heading1`–`heading5`), `p`/`paragraph`, `a`/`link`, `dataRow`, `ellipsis`, `niceBadgeStyles` (from `titanium/styles/nice-badge`: `<nice-badge>` count pills, red by default, `primary` navy, `secondary` gray, `green`, `compact`; not positioned).

Headings use `--titanium-styles-h<n>-font-family`, falling back to `--leavitt-brand-heading-font-family` (Manrope), at weight 700. `p` and `a` use `--titanium-styles-p-` / `-a-font-family`, falling back to `--leavitt-brand-font-family`. `a` is `--leavitt-link-color` (logo blue in light, light blue in dark).

### Dialog styles — `dialogStyles`

`import { dialogStyles } from '@leavittsoftware/web/titanium/styles/dialog.js';` and add it to the `static styles` of the component that renders the `md-dialog` (the rules style the dialog's slotted children, so they must be in the same shadow root). Every `md-dialog` in that component opts in; the theme still supplies the surface, 16px corners and title font.

<!-- prettier-ignore -->
```html
<md-dialog @open=${(e: DOMEvent<MdDialog>) => { dialogZIndexHack(e.target); dialogTitleHack(e.target); }}>
  <div slot="headline">
    <div>
      <span>Customize your news</span>
      <span subtitle>Following 5 of 10 news topics</span>
    </div>
    <md-outlined-icon-button close aria-label="Close" @click=${() => this.dialog.close('cancel')}><md-icon>close</md-icon></md-outlined-icon-button>
  </div>
  <section slot="content">
    <md-filled-text-field autofocus label="Search topics"></md-filled-text-field>
    <h3 section-label>Lines of business</h3>
    <dialog-rows>
      <div>…</div>
      <div>…</div>
    </dialog-rows>
  </section>
  <div slot="actions">
    <md-outlined-button start>Reset to defaults</md-outlined-button>
    <md-text-button>Cancel</md-text-button>
    <md-filled-tonal-button>Done</md-filled-tonal-button>
  </div>
</md-dialog>
```

| Markup                            | Look                                                                                                            |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `md-dialog[size=medium]`          | 560px wide (window less 12px a side on phones), at least `min(480px, 80dvh)` tall; for filter and form dialogs  |
| `[slot=headline]`                 | Flex row, `24px 28px 20px` padding, card-outline divider under it                                               |
| `[slot=headline] > :not([close])` | The title block (grows); put the title and an optional `[subtitle]` (16px, gray, weight 400) inside it          |
| `[slot=headline] [close]`         | A 44px `md-outlined-icon-button` with 8px corners and the card outline; you wire up the click                   |
| `[slot=content]`                  | `20px 28px` padding; md-dialog scrolls it between the dividers                                                  |
| `[section-label]`                 | 14px bold gray label with a divider under it; 24px above when it isn't first                                    |
| `<dialog-rows>`                   | A column of rows, 16px above and below each, divided by the card outline                                        |
| `[slot=actions]`                  | Flex row, 8px gap, `16px 28px` padding, card-outline divider over it; actions sit on the right                  |
| `[slot=actions] > [start]`        | Pushes itself and everything before it to the left: an extra secondary action (Reset to defaults), never Cancel |

**Size.** Without `size` the dialog fits its content (md-dialog's default, up to 560px wide), which suits confirmations and short prompts. Give filter, sort and other form dialogs `size="medium"` so the fields and any popovers (a date range, a select's menu) have room and the dialog doesn't jump in size as its content changes. Don't set `width` / `min-height` on the dialog yourself.

Put **Cancel** (an `md-text-button`) and the primary action (`md-filled-tonal-button`, navy) together on the right. Only an extra secondary action that isn't Cancel, such as Reset to defaults, goes on the left as an `md-outlined-button start`. On `open`, call:

- `dialogTitleHack(dialog)` (`titanium/hacks/dialog-title-hack`): md-dialog names the dialog from everything in `[slot=headline]`, so screen readers would announce "Customize your news Following 5 of 10 news topics Close". The hack names it by the title alone and makes the `[subtitle]` its description; the close button stays a normal button. Safe on every open
- `dialogZIndexHack(dialog)`, so the backdrop dims the toolbar and sticky headers

**Initial focus.** A native modal dialog focuses its first focusable element, which is the header's close button. Put `autofocus` on the control the dialog should start on: its first field, or Cancel / Done when it has no fields (md-dialog focuses `[autofocus]` right after opening). md-dialog can't see an `[autofocus]` inside another component's `<slot>`; for content a page slots in, call `queueMicrotask(() => focusFirstControl(slot.assignedElements({ flatten: true })))` (`titanium/helpers/focus-first-control`) in the `open` handler, as `titanium-confirmation-dialog` does.

The LeavittBook **Titanium styles** page shows a full example.

### Status pills in data tables

`titanium-data-table-core` injects `data-table-content-styles`. In column `render` functions:

```html
<span indicator>Neutral</span>
<span indicator green>Active</span>
<span indicator red>Inactive</span>
```

Only green / red / neutral-gray — no orange/warning tier. Pills have 6px corners; green reads `--leavitt-accent-color-green` / `-on-green`.

### Form validation — clearing errors once fixed

Material Web fields show an error when `reportValidity()` finds them invalid and keep it until the next `reportValidity()` or `reset()`, even after the user fixes the value. `titanium-date-input`, `titanium-single-select-base` and `titanium-multi-select-base` clear their own errors as soon as the value is valid. For plain `md-filled-text-field` / `md-filled-select` (and any field with `hasError`, `checkValidity()`, `reportValidity()`), attach `LiveValidationController` to the page or dialog that validates on save:

```ts
import { LiveValidationController } from '@leavittsoftware/web/titanium/helpers/live-validation-controller.js';

class MyDialog extends LitElement {
  // Public field: the controller registers itself and is never read (a #private field trips noUnusedLocals).
  liveValidation = new LiveValidationController(this);

  #save() {
    const valid = [...this.shadowRoot!.querySelectorAll('[validate]')].map((f) => (f as any).reportValidity()).every(Boolean);
  }
}
```

- Listens (capture phase) for `input`, `change`, `selected` and `selected-changed` inside the host's render root; pass `{ events }` to change the list
- Only re-checks fields that already show an error, and only re-reports once the field is valid: it never shows an error early, never moves focus (`reportValidity()` on an invalid Material field focuses it), and does not make screen readers re-announce an unchanged error
- Checks the outermost field in the event path, so a titanium select is checked as a whole rather than through its inner text field
- Prefer it over `reportValidityIfError` in `@input` handlers, which re-reports invalid fields too (moving focus to them)

### Multi-word HTML attributes

Use kebab-case for reflected attributes: `local-storage-key="my-key"`, not `localStorageKey="my-key"`. Use `.localStorageKey=${value}` only for dynamic property binding.

---

## Data tables

Use `titanium-data-table-core` + `titanium-data-table-action-bar` + `titanium-page-control` together for list pages.

Define columns via `TitaniumDataTableCoreMetaData<T>`:

```ts
tableMetaData: TitaniumDataTableCoreMetaData<MyItem> = {
  uniqueKey: (item) => String(item.Id),
  itemLinkUrl: (item) => `/items/${item.Id}`,
  itemMetaData: [{ key: 'name', friendlyName: 'Name', render: (item) => html`${item.Name}`, getSortExpression: () => 'Name' }],
  reorderConfig: { sortPropertyKey: 'SortOrder', reorderItemDisplayKey: 'Name' },
};
```

- Sort/column prefs persist in `localStorage` under `local-storage-key`
- `friendlyName` values: sentence case
- `csvValue` — custom scalar for CSV when `render` is display-only (nested objects, formatted dates)
- `omitFromCsv` — exclude action/button columns from CSV export entirely (column stays visible in the table)
- Reorder: listen `@reorder-save-request`, call `e.detail.resolve()` on success or `e.detail.reject(error)` on failure — the reorder dialog shows errors via its own snackbar; don't snackbar in the save handler
- On refetch: don't clear rows (layout jank); use `trackLoadingPromise` / `disabled` on the table
- Navigates via `window.navigation.navigate(itemLinkUrl(item))` when a row has `itemLinkUrl`; dispatches `items-reordered` when reorder dialog applies

## Inheritance bases

Titanium class inheritance (in addition to Material Web extend/compose — see **Material Web foundation**):

| Base                       | Path                                             | Used by                                                                                                                                |
| -------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `MdFilledTextField`        | `@material/web/textfield/filled-text-field`      | `titanium-filled-duration-input`, `titanium-filled-youtube-input`                                                                      |
| `MdFilledField`            | `@material/web/field/filled-field`               | `titanium-filled-input-validator`                                                                                                      |
| `TitaniumSingleSelectBase` | `titanium/single-select-base/single-select-base` | All `leavitt-*-select`, `titanium-icon-picker`, `google-address-input`                                                                 |
| `TitaniumMultiSelectBase`  | `titanium/multi-select-base/multi-select-base`   | Usable directly; extend for remote-search multi selects                                                                                |
| `google-address-input`     | `titanium/address-input/google-address-input`    | `titanium-address-input`                                                                                                               |
| `ThemePreference` mixin    | `leavitt/theme/theme-preference`                 | `leavitt-error-page`, `leavitt-service-worker-notifier`, `titanium-single-select-base`, `profile-picture-menu`, `leavitt-app-switcher` |

---

# Components

## App shell

### `leavitt-app-main-content-container`

**Purpose:** Main scrollable content area with loading overlay; adapts layout when main menu is in drawer mode.

**Import:** `import '@leavittsoftware/web/leavitt/app/app-main-content-container.js'`

**Source:** `leavitt/app/app-main-content-container.ts`

| Kind      | Name                   | Type / values     | Notes                                                                   |
| --------- | ---------------------- | ----------------- | ----------------------------------------------------------------------- |
| Attribute | `main-menu-position`   | `string`          | From `mainMenuPositionContext`; `'drawer'` changes height/border-radius |
| Property  | `.pendingStateElement` | `Element \| null` | Host that dispatches `PendingStateEvent` for the circle loader          |

**Methods:** —

**Events:** Listens for `pending-state` on `pendingStateElement`

**Slots:** default

**CSS parts:** `loading-indicator`, `scroll-container`

**Usage notes / gotchas:**

- Height is `calc(100dvh - var(--leavitt-toolbar-height, 64px) - 12px)`; set `--leavitt-toolbar-height` on the app shell to the toolbar's real height. Corners use `--leavitt-control-shape` (8px). Drawer mode is flush with the bottom, square, and has no right margin
- When kicking off async work in `updated()`, `await this.appMainContentContainer?.updateComplete` first so the loader can appear

**Pairs with:** `titanium-circle-loading-indicator`, `mainMenuPositionContext`

---

### `leavitt-app-navigation-header`

**Purpose:** The page header at the top of the content card: a breadcrumb trail, led by the site's name, that also serves as the page's title, with trailing buttons and a footer slot.

**Import:** `import '@leavittsoftware/web/leavitt/app/app-navigation-header.js'`

**Source:** `leavitt/app/app-navigation-header.ts`

| Kind      | Name                        | Type / values     | Notes                                             |
| --------- | --------------------------- | ----------------- | ------------------------------------------------- |
| Attribute | `sticky-top`                | `boolean`         | Reflected                                         |
| Property  | `scrollable-parent`         | `Element \| null` | Auto-detected if unset                            |
| Property  | `siteName` / `site-name`    | `string \| null`  | First crumb. Overrides `siteNameContext` when set |
| Property  | `level1Text` … `level5Text` | `string \| null`  | Breadcrumb labels                                 |
| Property  | `level1Href` … `level5Href` | `string \| null`  | Breadcrumb links                                  |

**Methods:** —

**Events:** —

**Slots:** `trailing`, `footer`

**CSS parts:** `main`, `trailing`, `footer`

**Usage notes / gotchas:**

- Provide the site's name once in the app shell: `@provide({ context: siteNameContext }) siteName = 'My site';` (`leavitt/app/contexts/site-name-context`). It renders in bold in `--leavitt-brand-logo`, ahead of the level crumbs
- 16px Manrope trail with `/` separators: earlier crumbs are muted (weight 500), the current page is bold in the text color and has `aria-current="page"`
- The trail is a `nav` ("Breadcrumb") with an `ol`; the current page's text is in an `h1` (styled like the trail), so it is the page's heading
- Top-level nav labels should match the drawer labels (level1 = top nav, level3 = sub-nav)
- Truncation: the trail takes only the room beside the trailing buttons. When the crumbs don't fit, the longest earlier crumb is cut first (each keeps at least a letter and an ellipsis); the current page keeps its full width unless it alone is wider than the row. Every crumb has a `title` with its full text
- Phones (container under 600px): the site's name takes its own line and the rest of the trail wraps instead of truncating. Each `/` is drawn at the end of the crumb before it (`span[crumb]::after`), so it stays at the end of a line and a line never starts with one. A crumb moves to the next line whole when it doesn't fit; one longer than the line wraps inside itself
- Border appears when scrolled + `sticky-top`; no reserved height, so a page without trailing buttons starts right under the trail
- Empty levels are skipped

---

### `leavitt-app-navigation-footer`

**Purpose:** Sticky bottom bar with leading/default/trailing action areas.

**Import:** `import '@leavittsoftware/web/leavitt/app/app-navigation-footer.js'`

**Source:** `leavitt/app/app-navigation-footer.ts`

| Kind      | Name                | Type / values     | Notes             |
| --------- | ------------------- | ----------------- | ----------------- |
| Attribute | `max-width`         | `string`          | Default `'640px'` |
| Property  | `scrollable-parent` | `Element \| null` |                   |

**Methods:** `isOverflown(element: Element): boolean`

**Events:** —

**Slots:** `leading`, default, `trailing`

**CSS parts:** `main`, `leading`, `trailing`

**Usage notes / gotchas:** Shows top border when scroll parent overflows

---

### `leavitt-app-width-limiter`

**Purpose:** Centers content with configurable max width.

**Import:** `import '@leavittsoftware/web/leavitt/app/app-width-limiter.js'`

**Source:** `leavitt/app/app-width-limiter.ts`

| Kind      | Name        | Type / values | Notes             |
| --------- | ----------- | ------------- | ----------------- |
| Attribute | `max-width` | `string`      | Default `'640px'` |

**Slots:** default

**Usage notes / gotchas:** Parent must be `display: grid` or `display: flex` for `justify-self: center` to work (Firefox)

---

### `leavitt-app-switcher`

**Purpose:** The toolbar's apps button, like Google's app launcher: a 40px square that opens a panel of the signed-in user's apps (their Leavitt applications and Okta dashboard apps as one set) with a search field.

**Import:** `import '@leavittsoftware/web/leavitt/app-switcher/app-switcher.js'`

**Source:** `leavitt/app-switcher/app-switcher.ts` (element), `app-switcher-apps.ts` (merge, order, search, grid keys, placement), `app-switcher-cache.ts` (loader), `app-switcher-launch-event.ts`

| Kind      | Name             | Type / values                                       | Notes                                                                                                           |
| --------- | ---------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Property  | `.userManager`   | `AuthZeroLgUserManager \| null`                     | Bearer token and person. The element is hidden (`signed-out`) until someone is signed in                        |
| Attribute | `api-base-url`   | `string`                                            | Default `https://devapi4.leavitt.com/` on development hosts (`isDevelopment`), else `https://api4.leavitt.com/` |
| Property  | `.loadApps`      | `() => Promise<Partial<MyApplicationsDto>> \| null` | Replaces the api4 call (demos, tests, a proxy); shows the element without a user. Pass a stable function        |
| Attribute | `more-apps-href` | `string`                                            | Footer link, default `https://accounts.leavitt.com/your-apps`; empty hides it                                   |
| Attribute | `open`           | `boolean`                                           | Reflected while the panel is open; change it with the methods                                                   |

**Methods:** `show()`, `close()`, `toggle()`, `refresh()` (fetches the list again, skipping the cache; the new list replaces the cached one when it arrives)

**Events:** `app-switcher-launch` — `AppSwitcherLaunchEvent` (`leavitt/app-switcher/app-switcher-launch-event`), `detail: AppSwitcherApp` (`key`, `name`, `description`, `href`, `logoUrl`, `source: 'leavitt' | 'okta'`, `sameOrigin`); bubbles, composed; fired when a tile is activated, before the browser follows the link (for analytics)

**CSS parts:** `button`, `panel`, `header`, `search`, `grid`, `tile`

**CSS custom properties:** `--leavitt-app-switcher-panel-width` (480px), `--leavitt-app-switcher-panel-max-height` (560px); plain `px` values only (they're read as numbers, so `30rem` or `min(…)` don't work)

**Data:** `GET {api-base-url}GetMyApplications()` with its own `ApiService` (`X-LGAppName: General`, whatever app name the site's services send). Returns `{ Applications, OktaApps, OktaAppsUnavailable }` (types in `@leavittsoftware/lg-core-typescript/api4.leavitt.com`, 6.119.0+).

**Usage notes / gotchas:**

- **Lazy.** Nothing loads on page load. The first hover, focus or click of the button starts the request; the panel shows skeleton tiles until it lands. The list is cached per person (and per `api-base-url`) for the rest of the page session, shared by every instance; it expires 5 minutes before the earliest logo token (`@lg.fileTokenExpiresOn`), and a list older than 15 minutes is shown at once and refreshed in the background. Failures aren't cached; the panel shows **Try again**. A custom `loadApps` gets its own cache
- **Order:** the user's first 5 Okta dashboard apps in their dashboard order, then everything else A–Z. Duplicates are removed first, by name ignoring case, accents, spaces and punctuation: an Okta app named like a Leavitt app (an Okta bookmark of a Leavitt site) becomes one tile with the Leavitt app's direct link and logo (the Okta logo when it has none), in the Okta app's place. Leavitt apps without a `Url` are left out
- **Links:** every tile is a real `<a>`. Other apps open in a new tab (Okta tiles use Okta's launch URL, which signs the user in); the tile for the current site (same origin) opens in the same tab. For an employee, every Leavitt link (except the current site's) gets `?lge=true` so the next site's login goes straight to Okta. Employee means `userManager.isEmployee` (signed in through the employee Okta connection); with a custom `loadApps`, or as a fallback, a user with Okta apps or `OktaAppsUnavailable` counts too
- **Logos:** a Leavitt logo is `getCdnInlineUrl(Logo, 64)` (signed with its file token); Okta's own placeholder logo and any logo that fails to load become the app's initials on an accent color (`--leavitt-accent-color-{teal,violet,ochre,terracotta}`, fixed per name). In dark, every logo (Okta and Leavitt) sits on a white tile, since most are drawn for a light page
- **States:** skeleton tiles while loading; "We couldn't load your apps" with **Try again**; "You don't have any apps yet"; "No apps match …"; with `OktaAppsUnavailable`, a "Some apps from Okta couldn't load" note with **Try again** above the Leavitt tiles. A polite live region announces loading, counts and matches
- **Keyboard:** the button is `aria-haspopup="dialog"` with `aria-expanded`; the panel is a native `popover="auto"` `role="dialog"` named by its title, "Your apps" (Esc and outside clicks close it). Search gets focus on open (the panel itself on `pointer: coarse`, so the phone keyboard doesn't cover the tiles). ↓ moves from search to the first tile, Enter in search opens the first result, arrows move through the grid (↑ from the top row returns to search), Home / End jump to the ends; the grid is one Tab stop (roving `tabindex`). Esc clears a search first, then closes; closing returns focus to the button. Tabbing out of the panel closes it
- **Look:** the button matches the toolbar's 40px outlined page actions and turns mint while open. The panel is the menu surface (`--leavitt-menu-container-color`, Material's shadow, 12px corners), headed by a 20px Leavitt mark and a bold 16px "Your apps" (the CDN's `lg-mark.svg`, `lg-mark-dark.svg` in dark, the same files `leavitt-error-page` shows; the host reflects `theme-preference` from the `ThemePreference` mixin), 480px wide under the button's right edge, and the window less 8px a side below 600px. It opens above the button instead when there is less than 240px below and more room above (like the selects), capped to the room on that side. Tiles are compact 2027 app tiles: outlined (`--leavitt-card-outline`), 12px corners, a 48px icon over a two-line 13px name, 4 columns at 480px (`repeat(auto-fill, minmax(96px, 1fr))`)
- The package's `appShellStyles` rule for `page-actions md-outlined-icon-button` doesn't reach the button inside the element's shadow root; the element styles it itself

**Pairs with:** `profile-picture-menu` (put the switcher just before it in `page-actions`), `appShellStyles`

---

### `appShellStyles` and `MainMenuController`

**Purpose:** The app shell's toolbar, main menu and content layout (`appShellStyles`), and the logic that sizes and animates the main menu (`MainMenuController`), so sites don't copy them from skeleton.

**Import:**

```ts
import { appShellStyles } from '@leavittsoftware/web/leavitt/app/styles/app-shell-styles.js';
import { MainMenuController, type MainMenuPosition } from '@leavittsoftware/web/leavitt/app/main-menu-controller.js';
```

**Source:** `leavitt/app/styles/app-shell-styles.ts`, `leavitt/app/main-menu-controller.ts`

**Shell markup the styles expect:** `titanium-toolbar` (with `md-icon-button[hamburger]`, `md-circular-progress[root-loading]`, `a[home-link]`, `titanium-filled-search-input`, `page-actions`), `titanium-drawer[main-menu]` (with `header[slot=header]` holding `a[home-link]` and `page-actions`, `md-list-item`, `h4[menu-category]`, `menu-divider`, `sub-menu-group` of `md-list-item[sub]`), and `main-content`.

**`MainMenuController(host, options)`:**

| Option             | Type                                   | Notes                                                   |
| ------------------ | -------------------------------------- | ------------------------------------------------------- |
| `drawer`           | `() => TitaniumDrawer \| null`         | The shell's main-menu drawer (usually a `@query`)       |
| `onPositionChange` | `(position: MainMenuPosition) => void` | Update the `@provide(mainMenuPositionContext)` property |
| `drawerBelow`      | `number`                               | Default 600: narrower host → flyover drawer             |
| `slimBelow`        | `number`                               | Default 920: narrower host → slim menu                  |
| `storageKey`       | `string`                               | Default `prefers-collapsed-menu` (localStorage)         |

Members: `position`, `animating`, `prefersCollapsed` (get/set), `toggle()` (the hamburger).

**Usage notes / gotchas:**

- The controller reflects `main-menu-position` (`full` | `slim` | `drawer`) and `menu-animating` on the host; `appShellStyles` keys off both. Don't also reflect a `main-menu-position` property from the shell
- Only full ↔ slim animates (the hamburger, or a resize across `slimBelow`); switching to or from the phone drawer is instant. `menu-animating` clears on the host's `grid-template-columns` `transitionend`, or after 400ms when no transition runs. With `prefers-reduced-motion: reduce` nothing animates (no `menu-animating`, no transitions in `appShellStyles` or the drawer)
- Between `drawerBelow` and `slimBelow` the menu is slim because of the width: the hamburger opens it full for the moment without saving it, and the next resize puts it back to slim. Only a toggle at `slimBelow` or wider saves `prefersCollapsed`. Unreadable or unavailable storage counts as not collapsed
- The styles define `--leavitt-toolbar-height` (64px), `--leavitt-search-max-width` (480px) and `--leavitt-menu-easing` on the host; override them after `appShellStyles`
- `sub-menu-group[open]` opens and closes with a height animation (Chrome 129+ `interpolate-size`). Keep rendering the group with its last links after leaving the item and drop `open` (and set `inert`) so the close animates
- In drawer mode the theme toggle moves to the drawer header: mark the toolbar's toggle with `themePref` (as skeleton does) and it hides there; other page actions stay. Set `no-access` on the host when the drawer can't open so the toolbar keeps it
- `a[home-link] img[light]` / `img[dark]`: the site's own mark (24px tall, 20px under 920px). The package ships no artwork

**Pairs with:** `titanium-drawer`, `titanium-toolbar`, `titanium-filled-search-input`, `mainMenuPositionContext`, `leavitt-app-main-content-container`

---

## Layout and navigation

### `titanium-drawer`

**Purpose:** Fly-out / inline drawer based on native `<dialog>`.

**Import:** `import '@leavittsoftware/web/titanium/drawer/drawer.js'`

**Source:** `titanium/drawer/drawer.ts`

| Kind      | Name                              | Type / values         | Notes                                                      |
| --------- | --------------------------------- | --------------------- | ---------------------------------------------------------- |
| Attribute | `mode`                            | `inline` \| `flyover` |                                                            |
| Attribute | `open`                            | `boolean`             | Read-only; reflected from `isOpen`                         |
| Attribute | `direction`                       | `ltr` \| `rtl`        | Animation direction                                        |
| Attribute | `fixed`                           | `boolean`             | Content position when closed (inline mode only)            |
| Attribute | `keep-open-when-going-to-flyover` | `boolean`             | Preserve open state on mode switch                         |
| Attribute | `card`                            | `boolean`             | Inline only: draw as a card beside the content card        |
| Attribute | `closing`                         | `boolean`             | Read-only; set for 250ms while an inline drawer slides out |

**Methods:** `open()`, `openQuick()`, `close()`, `toggle()`, `closeQuick()`

**Events:** `open-change`; redispatches native `close`, `toggle` from dialog

**Slots:** default, `header`, `footer`

**CSS parts:** `dialog`, `header`, `main`, `footer`

**CSS custom properties:** `--titanium-drawer-width` (300px), `--titanium-drawer-background-color`, `--titanium-drawer-full-height-padding` (inline sticky top, 48px), `--leavitt-menu-easing`, `--leavitt-toolbar-height` and `--leavitt-control-shape` (with `card`), `--md-sys-color-outline-variant`, `--md-sys-color-on-background`

**Usage notes / gotchas:**

- Animations run 250ms on `--leavitt-menu-easing` (default `cubic-bezier(0.2, 0, 0, 1)`). The content column is `minmax(0, 1fr)`: children never widen the drawer
- Inline `close()` slides the drawer out: `open` turns false at once (so a page column bound to `open` closes alongside) and `closing` stays set for the 250ms. `closeQuick()` skips it, and so does reduced motion. Calling `close()` again while it slides out (or when it's closed) does nothing
- `prefers-reduced-motion: reduce`: opens and closes without sliding
- `card` (inline): control-shape corners, height `calc(100vh - var(--leavitt-toolbar-height, 64px) - 12px)`, `top: 0`, rounded header with 16px top padding. Override the height with `::part(dialog)` for a shorter card
- Swipe-left closes; backdrop click closes; `popstate` closes dialog
- Flyover sets `html { overflow: hidden }`
- Inline sidebar: set `mode="inline"` and call `open()`; do not use removed `always-show-content`
- Switching `mode` from inline→flyover: use `keep-open-when-going-to-flyover` to stay open
- Restoring an already-open drawer on mount (e.g. persisted sidebar state): call `openQuick()` instead of `open()` so slide-in animation does not replay; use `open()` for user-initiated toggles

---

### `titanium-toolbar`

**Purpose:** Fixed top Material toolbar with scroll-based elevation.

**Import:** `import '@leavittsoftware/web/titanium/toolbar/toolbar.js'`

**Source:** `titanium/toolbar/toolbar.ts`

| Kind      | Name     | Type / values | Notes                       |
| --------- | -------- | ------------- | --------------------------- |
| Attribute | `shadow` | `boolean`     | Auto-set on document scroll |

**Slots:** default (style slotted `[main-title]`)

**Usage notes / gotchas:** Listens on `document` scroll, not a local container. Its own styles are a plain 48px bar on `--md-sys-color-background`; an app shell lays it out with `appShellStyles` (64px, `--leavitt-background-color`, hamburger / `a[home-link]` / search / `page-actions` grid) instead of styling it directly

---

### `titanium-show-hide`

**Purpose:** Collapsible overflow content with optional fade and custom toggle button.

**Import:** `import '@leavittsoftware/web/titanium/show-hide/show-hide.js'`

**Source:** `titanium/show-hide/show-hide.ts`

| Kind      | Name              | Type / values | Notes                            |
| --------- | ----------------- | ------------- | -------------------------------- |
| Attribute | `collapse-height` | `number`      | Default `120`                    |
| Attribute | `collapsed`       | `boolean`     |                                  |
| Attribute | `disable-fade`    | `boolean`     |                                  |
| Property  | `hiddenItemCount` | `number`      | Read-only count of clipped items |

**Events:** `collapsed-changed`, `hidden-item-count-changed`

**Slots:** default (direct children), `button`

**CSS parts:** `items-container`, `button`

**Usage notes / gotchas:** ResizeObserver counts clipped children; default button hidden when nothing is hidden

---

### `titanium-collapsible-container`

**Purpose:** Expand/collapse panel with header slot.

**Import:** `import '@leavittsoftware/web/titanium/collapsible-container/collapsible-container.js'`

**Source:** `titanium/collapsible-container/collapsible-container.ts`

| Kind      | Name                 | Type / values | Notes     |
| --------- | -------------------- | ------------- | --------- |
| Attribute | `opened`, `disabled` | `boolean`     | Reflected |

**Slots:** `header`, `content`

**CSS parts:** `button`, `main`

**Usage notes / gotchas:** Toggles `opened` on header button click

---

## Data tables

### `titanium-data-table-core`

**Purpose:** Metadata-driven table with sort, column picker, CSV export, selection, and optional reorder.

**Import:** `import '@leavittsoftware/web/titanium/data-table/data-table-core.js'`

**Source:** `titanium/data-table/data-table-core.ts`

| Kind      | Name                        | Type / values                              | Notes                                          |
| --------- | --------------------------- | ------------------------------------------ | ---------------------------------------------- |
| Property  | `items`                     | `T[]`                                      | Current rows                                   |
| Property  | `tableMetaData`             | `TitaniumDataTableCoreMetaData<T> \| null` | Column config                                  |
| Property  | `selected`                  | `T[]`                                      | Selected rows                                  |
| Attribute | `selection-mode`            | `single` \| `multi` \| `none`              | Default `none`                                 |
| Attribute | `local-storage-key`         | `string`                                   | Default `'dtc-pref'`; **kebab-case attribute** |
| Attribute | `sticky-header`, `disabled` | `boolean`                                  |                                                |
| Property  | `sort`                      | getter/setter                              | Persists to `{key}-user-sort` in localStorage  |
| Property  | `userSettings`              | getter/setter                              | Column visibility prefs                        |
| Property  | `supplementalItemStyles`    | `CSSResult \| CSSResultGroup \| null`      | Per-row styles                                 |
| State     | `isLoading`                 | `boolean`                                  | Via `promiseTracking`                          |

**Methods:** `selectAll()`, `deselectAll()`, `resetSort()`, `trackLoadingPromise(promise)`, `loadWhile(promise)` (deprecated alias for `trackLoadingPromise`)

**Events:**

- `selected-changed` (composed)
- `sort-changed`
- `items-reordered` — `CustomEvent<T[]>`
- `reorder-save-request` — delegate with `resolve()` / `reject(error)`

Row clicks with `itemLinkUrl` navigate directly via `window.navigation.navigate(...)` (no `change-route` event).

**Slots:** `settings-menu-items`

**CSS parts:** `table`

**Exported types:** `TitaniumDataTableCoreMetaData`, `TitaniumDataTableCoreItemMetaData`, `TitaniumDataTableCoreSortItem`, `generateDefaultSortFromMetaData()`

**Usage notes / gotchas:**

- Clears selection when `items` reference changes
- Don't clear rows on refetch (scrollbar jank); disable controls via `disabled` / `isLoading`
- Status columns: use `<span indicator green>` / `red` (see cross-cutting patterns)
- `friendlyName` on column metadata: sentence case
- `csvValue` / `omitFromCsv` on column metadata — see **Data tables** cross-cutting patterns

---

### `titanium-data-table-action-bar`

**Purpose:** Filter/add button bar that swaps to bulk selection actions when rows are selected.

**Import:** `import '@leavittsoftware/web/titanium/data-table/data-table-action-bar.js'`

**Source:** `titanium/data-table/data-table-action-bar.ts`

| Kind     | Name       | Type / values  | Notes |
| -------- | ---------- | -------------- | ----- |
| Property | `selected` | `Partial<T>[]` |       |

**Slots:** `add-button`, `filters`, `selected-actions`

**CSS parts:** `main`, `add-button-container`, `filters-container`, `selected-action-veil`, `selected-action-title`, `action-container`

**Pairs with:** `titanium-data-table-core`

---

### `titanium-page-control`

**Purpose:** Page size selector + prev/next paging control.

**Import:** `import '@leavittsoftware/web/titanium/data-table/page-control.js'`

**Source:** `titanium/data-table/page-control.ts`

| Kind      | Name                | Type / values | Notes                                        |
| --------- | ------------------- | ------------- | -------------------------------------------- |
| Property  | `pageSizes`         | `number[]`    | Default `[10,15,20,50]`                      |
| Attribute | `default-page-size` | `number`      | Default `10`                                 |
| Property  | `page`              | `number`      | Zero-based                                   |
| Property  | `count`             | `number`      | Total items                                  |
| Attribute | `local-storage-key` | `string`      | **Required** for `take` persistence          |
| Property  | `label`             | `string`      | Default `'Items per page'`                   |
| Property  | `disabled`          | `boolean`     |                                              |
| Property  | `take`              | getter/setter | Persists to localStorage; resets `page` to 0 |

**Events:** `action` (composed) — fired on page or take change

**Usage notes / gotchas:**

- Unknown `take` values are added to `pageSizes`
- Next disabled when `(page+1)*take >= count`
- Use `local-storage-key` attribute (kebab-case), not `localStorageKey`
- Styling: compact, since it's a secondary control: 32px tall, the same as the header tool buttons (Refresh, Filter) in `leavitt-app-navigation-header`. A 32px rows-per-page select (8px corners, 14px text, 20px arrow, 84px minimum width), the range text in `span[page-stats]` (13px, bold, muted), and previous / next as 32px square `md-outlined-icon-button`s (20px icons, 8px corners, `aria-label` "Previous page" / "Next page"), disabled on the first and last page

---

## Form inputs

### `titanium-date-input`

**Purpose:** Cross-browser date / datetime-local input (form-associated).

**Material Web:** Composes `md-filled-field`; uses MW field tokens and `redispatchEvent` for form events.

**Import:** `import '@leavittsoftware/web/titanium/date-input/date-input.js'`

| Kind      | Name                                                   | Type / values              | Notes |
| --------- | ------------------------------------------------------ | -------------------------- | ----- |
| Property  | `value`, `label`, `placeholder`, `supporting-text`     | `string`                   |       |
| Attribute | `type`                                                 | `date` \| `datetime-local` |       |
| Attribute | `min`, `max`, `maxLength`                              | `string`                   |       |
| Property  | `required`, `disabled`, `error`                        | `boolean`                  |       |
| Property  | `prefix-text`, `suffix-text`                           | `string`                   |       |
| Attribute | `has-leading-icon`, `has-trailing-icon`, `no-asterisk` | `boolean`                  |       |

**Methods:** `checkValidity()`, `reportValidity()`, `select()`, `setCustomValidity()`, `reset()`

**Getters:** `hasError` — `error` or an error reported by `reportValidity()`

**Events:** Redispatches `change`, `blur`, `select`, `invalid`

**Slots:** `leading-icon`, `trailing-icon` (default trailing: calendar picker)

**Usage notes / gotchas:** `formAssociated`; after user input, attribute `value` no longer syncs until `reset()`; Safari/iOS/Firefox-specific styling. An error from `reportValidity()` clears as soon as the user enters a valid value (it never appears before `reportValidity()`).

---

### `titanium-date-range-selector`

**Purpose:** Preset + custom date range picker with popover UI.

**Material Web:** Composes `md-filled-field`, `md-menu`, `md-list`, `md-text-button` (Cancel) and `md-filled-tonal-button` (Set).

**Styling:** The menu is the menu surface (`--leavitt-menu-container-color`, Material's shadow, 8px corners); the selected preset is mint (`secondary-container`) with navy text. The field's icon, text and arrow line up with `md-filled-select`. The popover is capped to the room beside the field (opening above when there's more room there); the preset list scrolls and the Cancel / Set row stays below it. It is at least 484px wide (200px presets, 260px dates).

**Import:** `import '@leavittsoftware/web/titanium/date-range-selector/date-range-selector.js'`

| Kind     | Name                               | Type / values                          | Notes                                                         |
| -------- | ---------------------------------- | -------------------------------------- | ------------------------------------------------------------- |
| Property | `range`                            | `string`                               | Default `'custom'`; presets like `allTime`, `last7Days`, etc. |
| Property | `startDate`, `endDate`             | `string`                               | ISO date strings                                              |
| Property | `label`, `supporting-text`, `type` | `string`                               | `type`: `date` \| `datetime-local`                            |
| Property | `customDateRanges`                 | `Map<string, DateRangeOption> \| null` | Override presets                                              |
| Property | `disabled`, `positioning`          |                                        | `positioning`: `popover` \| `fixed`                           |

**Methods:** `reset()` — sets `range` to `'allTime'`

**Events:** `change` on Set (note: `DateRangeChangedEvent` class exists but component fires `change`)

**CSS parts:** `field`

**Usage notes / gotchas:** Firefox lacks `popover` → falls back to `fixed`; datetime custom requires 16-char values to enable Set

---

### `titanium-filled-duration-input`

**Purpose:** Natural-language duration input (parses strings like "3 hours and 30 minutes").

**Material Web:** Extends `MdFilledTextField` — inherits label, validation, and field styling API.

**Import:** `import '@leavittsoftware/web/titanium/duration-input/filled-duration-input.js'`

**Source:** `titanium/duration-input/filled-duration-input.ts`

| Kind     | Name                   | Type / values            | Notes           |
| -------- | ---------------------- | ------------------------ | --------------- |
| Property | `duration`             | `dayjs.Duration \| null` | Canonical value |
| Property | `label`, `placeholder` | `string`                 |                 |

**Events:** `duration-change` — read `event.target.duration`

**Usage notes / gotchas:** `value` is human-readable string; use `duration` property for logic

---

### `titanium-filled-search-input`

**Purpose:** Full-width filled search field with clear button.

**Material Web:** Composes `md-filled-text-field`; style via `--md-filled-text-field-*` on `:host`.

**Styling:** 44px tall (10px above and below a 24px line), 8px corners, `--leavitt-field-container-color` fill, `max-width: 640px`. `appShellStyles` gives the toolbar's box the content surface and `--leavitt-search-max-width`.

**Import:** `import '@leavittsoftware/web/titanium/search-input/filled-search-input.js'`

**Source:** `titanium/search-input/filled-search-input.ts`

| Kind     | Name                                     | Type / values | Notes |
| -------- | ---------------------------------------- | ------------- | ----- |
| Property | `value`, `placeholder`                   | `string`      |       |
| Property | `disabled`, `autocomplete`, `spellcheck` |               |       |

**Methods:** `focus()` — focuses the inner text field

**Events:** `input` (composed); redispatches `blur`, `focus`, `change`, `invalid`

**Usage notes / gotchas:** The clear button (shown while there is a value) is named "Clear search".

---

### `titanium-filled-youtube-input`

**Purpose:** YouTube video key input; strips full URLs to 11-char key; shows thumbnail preview.

**Material Web:** Extends `MdFilledTextField` — inherits label, validation, and trailing-icon slot.

**Import:** `import '@leavittsoftware/web/titanium/youtube-input/filled-youtube-input.js'`

**Source:** `titanium/youtube-input/filled-youtube-input.ts`

| Kind     | Name             | Type / values | Notes               |
| -------- | ---------------- | ------------- | ------------------- |
| Property | `value`, `label` | `string`      |                     |
| Property | `pattern`        | `string`      | Default `'^.{11}$'` |

**Methods:** `reset()`

**Usage notes / gotchas:** Shows thumbnail in trailing slot when key length is 11

---

### `titanium-address-input`

**Purpose:** Google Places search with manual address entry fallback.

**Import:** `import '@leavittsoftware/web/titanium/address-input/address-input.js'`

| Kind      | Name                                 | Type / values | Notes                    |
| --------- | ------------------------------------ | ------------- | ------------------------ |
| Property  | `googleMapsApiKey`                   | `string`      | **Required** (inherited) |
| Attribute | `show-street2`, `show-county`        | `boolean`     |                          |
| Property  | `allow-international`                | `boolean`     |                          |
| +         | All `TitaniumSingleSelectBase` props |               |                          |

**Events:** `selected` (JSDoc says `location-changed` but base fires `selected`)

**Usage notes / gotchas:** Requires Google Maps API key; opens `manual-address-dialog` for manual entry; US street validation when not international

---

### `google-address-input`

**Purpose:** Google Places autocomplete base (extended by `titanium-address-input`).

**Import:** `import '@leavittsoftware/web/titanium/address-input/google-address-input.js'`

| Kind     | Name                  | Type / values | Notes                          |
| -------- | --------------------- | ------------- | ------------------------------ |
| Property | `googleMapsApiKey`    | `string`      | **Required**                   |
| Property | `pathToSelectedText`  | `string`      | Default `'primaryDisplayText'` |
| Property | `allow-international` | `boolean`     |                                |

**Events:** `selected`; dispatches `ShowSnackbarEvent` on API errors

**Usage notes / gotchas:** Loads Google Maps via `@googlemaps/js-api-loader` v2, which reads `process.env.NODE_ENV` at module scope. The component ships a guarded global `process` shim (`google-maps-process-shim.ts`, imported first) so it works in browser environments that don't define `process`; consumers need no bundler define. **GCP:** the API key's project must have **Maps JavaScript API** and **Places API (New)** (`places.googleapis.com`) enabled — the legacy Places API alone is not sufficient after the `AutocompleteSuggestion` / `Place` migration. A `SERVICE_DISABLED` error means Places API (New) is missing on that project.

---

### `titanium-chip`

**Purpose:** Custom chip (link, filter, or input-chip with remove).

**Import:** `import '@leavittsoftware/web/titanium/chip/chip.js'`

| Kind      | Name                                      | Type / values | Notes                                                                           |
| --------- | ----------------------------------------- | ------------- | ------------------------------------------------------------------------------- |
| Property  | `label`                                   | `string`      |                                                                                 |
| Property  | `selected`, `disabled`, `non-interactive` | `boolean`     | `disabled`: 38% opacity; the host ignores the pointer, so `@click` doesn't fire |
| Property  | `href`, `download`, `target`              | `string`      | Link chip                                                                       |
| Attribute | `input-chip`                              | `boolean`     | Enables remove button                                                           |

**Events:** `remove` (when `input-chip`)

**Slots:** `icon`, `label`, `trailing`

**CSS parts:** `button`, `ripple`, `focus-ring`

**Usage notes / gotchas:**

- Use `filled` attribute in consuming apps for design consistency
- A `profile-picture` in the `icon` slot runs edge to edge down the chip's left side: it's sized to the 32px chip (overriding its `size` styles; pass `size="32"` so the right image loads) with square right corners. A selected chip shows its check instead of the icon slot

---

### `titanium-chip-multi-select`

**Purpose:** Filled validator wrapper for slotted chips + add button.

**Import:** `import '@leavittsoftware/web/titanium/chip-multi-select/chip-multi-select.js'`

| Kind     | Name                                                     | Type / values | Notes |
| -------- | -------------------------------------------------------- | ------------- | ----- |
| Property | `label`, `noItemsText`, `supportingText`, `errorText`    | `string`      |       |
| Property | `required`, `hasItems`, `error`, `resizable`, `disabled` | `boolean`     |       |

**Methods:** `checkValidity()`, `reportValidity()`, `reset()`

**Slots:** default — intended: `md-filled-tonal-button` + `md-input-chip` / chips

**Usage notes / gotchas:** `disabled` on host does not auto-disable slotted chips/buttons

---

### `titanium-single-select-base`

**Purpose:** Generic autocomplete single-select base (extended by domain selects).

**Material Web:** Composes `md-filled-text-field` + `md-menu`; `required` patches inner `md-filled-text-field.checkValidity`.

**Styling:** Compact field: 44px without a label (56px with one), 15px text, a 24px leading icon (`md-icon` 20px), 12px side spacing; set the `--md-filled-text-field-*` tokens on the host for a larger one. The menu is a white card (`--leavitt-menu-container-color`, Material's shadow, 8px corners) with 40px rows (56px two-line rows) and a mint selected row; `shaped` opens the same menu, at least the field's width. A selected person's picture in the field is 32px with 6px corners.

**Import:** `import '@leavittsoftware/web/titanium/single-select-base/single-select-base.js'`

| Kind      | Name                                                   | Type / values        | Notes                                          |
| --------- | ------------------------------------------------------ | -------------------- | ---------------------------------------------- |
| Property  | `label`, `placeholder`, `selected`                     |                      | `selected`: `T \| null`                        |
| Property  | `required`, `disabled`, `error`, `errorText`           | `boolean` / `string` |                                                |
| Property  | `prefixText`, `suffixText`, `supportingText`           | `string`             |                                                |
| Attribute | `no-asterisk`, `has-leading-icon`, `has-trailing-icon` | `boolean`            |                                                |
| Property  | `pathToSelectedText`                                   | `string`             | Key on selected object for display             |
| Property  | `positioning`, `match-input-width`, `large`, `shaped`  |                      | Menu positioning                               |
| Attribute | `disable-menu-open-on-focus`                           | `boolean`            |                                                |
| Attribute | `menu-open`                                            | `boolean`            | Reflected                                      |
| Attribute | `opens-up`                                             | `boolean`            | Reflected while the menu opens above the field |
| State     | `isLoading`                                            | `boolean`            |                                                |

**Methods:** `reset()`, `softReset()`, `select()`, `focus()`, `checkValidity()`, `reportValidity()`, `setCustomValidity()`, `trackLoadingPromise()`; protected `openMenu()` (subclasses open the menu with it so it picks its direction and height)

**Getters:** `hasError` — `error` or an error reported by the inner text field

**Events:** `selected`; redispatches menu `opening`/`opened`/`closing`/`closed`

**Slots:** `leading-icon`, `trailing-icon`

**CSS parts:** `menu`

**Usage notes / gotchas:**

- `required` patches `md-filled-text-field.checkValidity`
- Custom validity when typed but not selected
- The menu stays open while the user types. Previous results stay in place, with a "Searching for '…'…" summary, until the subclass calls `showSuggestions()`; results that arrive after the user picked an item are ignored
- The menu opens through `showMdMenu` (`titanium/helpers/show-md-menu`), which works around an `md-menu` bug: `show()` during the close animation leaves the menu `open` with its popover hidden. Subclasses that open the menu themselves should call the protected `openMenu()`, which picks the direction and height and opens through `showMdMenu`
- Focus opens the menu with the default suggestions (unless `disable-menu-open-on-focus`), except when the field or an ancestor is animating, such as an `md-dialog` that focuses its first field as it slides in. Clicking the field opens the menu too, so the user can still get it after that. Clicks in the `trailing-icon` slot (the clear button) do not open it
- The popover waits for ancestor animations to finish before positioning, so a menu opened during a dialog's slide-in lines up with the field once the dialog settles
- While an error is showing, typing re-checks validity and clears the error once the input is valid (picking an item always re-reports)
- `positioning='popover'` falls back to `'fixed'` in Firefox
- The menu opens below the field unless there is less than 240px there and more room above (then `opens-up`), and its height is capped to the room on that side, 8px from the window edge (500px at most)
- `shaped` opens the standard menu, at least as wide as the field (`match-input-width` holds it to exactly the field's width). Before 12.0.0 it opened an inverse-surface menu joined to the field. Inert section-header rows (`md-menu-item[inert]`) are styled by the base.

---

### `titanium-multi-select-base`

**Purpose:** Generic multi select combobox. Selected items render as removable chips inside the field; the search input lives in the popover directly above the selectable items.

**Material Web:** Composes `titanium-filled-input-validator` (extends `MdFilledField`) as the field, plus `md-menu` + `md-menu-item` for the popover and `titanium-chip` for the chips.

**Import:** `import '@leavittsoftware/web/titanium/multi-select-base/multi-select-base.js'`

**Source:** `titanium/multi-select-base/multi-select-base.ts`

| Kind      | Name                                                   | Type / values                                    | Notes                                                       |
| --------- | ------------------------------------------------------ | ------------------------------------------------ | ----------------------------------------------------------- |
| Property  | `selected`                                             | `T[]`                                            | Selected items                                              |
| Property  | `items`                                                | `T[]`                                            | Full catalog; searched locally with fuse.js                 |
| Property  | `sections`                                             | `TitaniumMultiSelectSection<T>[]`                | Optional grouping shown when no search term is entered      |
| Property  | `label`, `placeholder`                                 | `string`                                         | `placeholder` shows in the field when nothing is selected   |
| Attribute | `search-placeholder`                                   | `string`                                         | Placeholder of the popover search input                     |
| Property  | `pathToSelectedText`                                   | `string`                                         | Default `'Name'`; key holding the display text              |
| Property  | `pathToIcon`                                           | `string`                                         | Optional key holding a Material Symbols icon name           |
| Property  | `searchKeys`                                           | `string[]`                                       | fuse.js keys; defaults to `[pathToSelectedText]`            |
| Attribute | `max-selected`                                         | `number`                                         | `0` (default) allows an unlimited number                    |
| Property  | `required`, `disabled`, `error`                        | `boolean`                                        | `required` = at least one selection                         |
| Property  | `errorText`, `supportingText`                          | `string`                                         |                                                             |
| Attribute | `no-items-text`, `no-results-text`                     | `string`                                         | Empty-state text for an empty catalog / an unmatched search |
| Attribute | `has-leading-icon`, `no-asterisk`, `disable-clear-all` | `boolean`                                        |                                                             |
| Attribute | `match-input-width`                                    | `boolean`                                        | ResizeObserver keeps the popover the width of the field     |
| Attribute | `menu-open`                                            | `boolean`                                        | Reflected; read via the `isOpen` getter                     |
| Attribute | `opens-up`                                             | `boolean`                                        | Reflected; set while the popover opens above the field      |
| Property  | `positioning`                                          | `absolute` \| `fixed` \| `document` \| `popover` | Default `popover`                                           |
| Getter    | `isOpen`, `isAtMaxSelected`, `hasError`                | `boolean`                                        | `hasError`: `error` or an error from `reportValidity()`     |
| State     | `isLoading`                                            | `boolean`                                        | Via `promiseTracking` / `trackLoadingPromise`               |

**Methods:** `open()` (returns a `Promise`), `close()`, `toggleMenu()`, `focus()`, `selectItem(item)`, `deselectItem(item)`, `toggleItem(item)`, `isSelected(item)`, `clear()`, `reset()`, `softReset()`, `checkValidity()`, `reportValidity()`, `trackLoadingPromise(promise)`

**Events:** `selected-changed` (composed) — read `event.target.selected`; redispatches menu `opening`/`opened`/`closing`/`closed`

**Slots:** `leading-icon` (requires `has-leading-icon`)

**CSS parts:** `menu`

**CSS custom properties:** `--titanium-multi-select-menu-max-height` (default `460px`), `--titanium-multi-select-search-height` (default `52px`)

**Exported types:** `TitaniumMultiSelectSection<T>` — `{ key, headline, supportingText?, icon?, items }`

**Usage notes / gotchas:**

- Items may appear in more than one section (e.g. "Frequently used" + "All"); identity comes from `Id`, falling back to the display text, so duplicates stay in sync
- Searching always renders a flat list across the whole catalog, never the sections
- Menu items are rendered with `keep-open`, so the popover stays open while toggling; the base handles click / Enter / Space selection so `renderSuggestion` overrides only need markup
- Direction: the popover opens downward whenever at least 240px is free below the field, and upward only when there is less room below and more above. The direction is chosen on open and locked (`no-vertical-flip`) until the popover closes; its height is capped to the room on that side, less a 16px margin. `md-menu`'s own flip logic is not used, because it flipped upward whenever the full-height popover fit marginally better above
- When the popover opens upward (`opens-up`), the search row renders at the bottom of the popover, next to the field; section headers stick to the top instead
- Keyboard: `ArrowDown` from the search input moves into the list, `ArrowUp` on the first item returns to the search input, `Backspace` on an empty search removes the last chip, `Escape` closes. When opening upward the arrows mirror: `ArrowUp` from the search input moves to the bottom item, `ArrowDown` on the bottom item returns to the search input
- Validity: a `required` field first errors when the app calls `reportValidity()`. While an error shows, selecting or removing an item and closing the popover re-check it, so it clears as soon as something is selected
- `open()` waits for ancestor animations (an `md-dialog` sliding in) to finish before choosing the direction and positioning the popover
- An outside click closes the popover and leaves focus on what was clicked (`skip-restore-focus`); one click on a dialog's action button both closes the popover and presses the button. `Escape` returns focus to the field
- `positioning='popover'` falls back to `'fixed'` in Firefox

**Subclassing (remote search):** override `onInputChanged(searchTerm)` and call `showSuggestions(results, totalCount)` — same hooks as `titanium-single-select-base`. Override `renderSuggestion`, `renderChip`, `renderSectionHeader`, `renderTrailingMenuSlot`, `getItemText`, `getItemIcon`, or `getItemKey` to customize rendering and identity.

**Pairs with:** `titanium-chip`, `titanium-filled-input-validator`

---

### `titanium-icon-picker`

**Purpose:** Material Symbols icon search and select.

**Import:** `import '@leavittsoftware/web/titanium/icon-picker/icon-picker.js'`

| Kind     | Name                             | Type / values | Notes                      |
| -------- | -------------------------------- | ------------- | -------------------------- |
| Property | `favorites`                      | `string[]`    |                            |
| Property | `whitelist`                      | `string`      | Comma-separated icon names |
| Property | `pathToSelectedText`             | `string`      | Default `'icon'`           |
| +        | `TitaniumSingleSelectBase` props |               |                            |

**Events:** `selected`

---

### `titanium-smart-attachment-input`

**Purpose:** File upload with chips, image crop, preview, optional delete confirmation.

**Import:** `import '@leavittsoftware/web/titanium/smart-attachment-input/smart-attachment-input.js'`

| Kind      | Name                                                        | Type / values    | Notes             |
| --------- | ----------------------------------------------------------- | ---------------- | ----------------- |
| Property  | `accept`, `multiple`, `required`, `disabled`                |                  |                   |
| Property  | `confirmDelete`, `confirmDeleteHeader`, `confirmDeleteText` |                  |                   |
| Property  | `addButtonLabel`, `label`, `supportingText`, `noItemsText`  | `string`         |                   |
| Property  | `options`                                                   | `CropperOptions` | Cropper.js config |
| Attribute | `force-png`                                                 | `boolean`        |                   |

**Methods:** `getFiles()`, `setFiles(...)`, `setFilesFromDatabaseAttachments(...)`, `checkValidity()`, `reportValidity()`, `hasChanges()`, `reset()`, `handleNewFile(files)`

**Events:** `change`

**Usage notes / gotchas:** Uses internal `titanium-chip-multi-select`; revokes blob URLs on `reset()`. The drop zone is the filled field's surface (`--leavitt-field-container-color`) with 8px corners and no outline (dashed teal while files are dragged over it); the add button is a 32px `md-outlined-button`.

---

### `titanium-filled-input-validator`

**Purpose:** Filled MdField wrapper with custom `evaluator` validation function.

**Material Web:** Extends `MdFilledField` — slotted content sits inside the MW field container.

**Import:** `import '@leavittsoftware/web/titanium/input-validator/filled-input-validator.js'`

**Source:** `titanium/input-validator/filled-input-validator.ts`

| Kind     | Name          | Type / values                                                 | Notes                 |
| -------- | ------------- | ------------------------------------------------------------- | --------------------- |
| Property | `evaluator`   | `() => boolean`                                               | Custom validity check |
| Property | `populated`   | `boolean`                                                     |                       |
| +        | MdField props | `label`, `error`, `error-text`, `supporting-text`, `required` |                       |

**Methods:** `checkValidity()`, `reportValidity()`, `reset()`

**Slots:** default (wraps slotted input)

---

## Dialogs and confirmations

### `titanium-confirmation-dialog`

**Purpose:** Imperative promise-based confirm/cancel dialog.

**Material Web:** Composes `md-dialog` (styled with `dialogStyles`) with an `md-outlined-icon-button` close button in the header and `md-text-button` (Cancel) / `md-filled-tonal-button` (Confirm) actions together on the right.

**Import:** `import '@leavittsoftware/web/titanium/confirmation-dialog/confirmation-dialog.js'`

| Kind     | Name                                               | Type / values | Notes |
| -------- | -------------------------------------------------- | ------------- | ----- |
| Property | `headline`, `text`                                 | `string`      |       |
| Property | `confirmActionText`, `cancelActionText`            | `string`      |       |
| Property | `disableConfirmationAction`, `disableCancelAction` | `boolean`     |       |

**Methods:** `open(headline, text)` → `Promise<'cancel' | 'confirmed'>`

**Slots:** default (content area)

**CSS parts:** `content-container`

**Usage notes / gotchas:** 560px wide (the window less 12px a side on phones) and as tall as its content. The header's X closes the dialog as `'cancel'` and is disabled with `disableCancelAction`. `text` renders as a 15px paragraph in the body, between the header and footer dividers. On open, focus goes to the first control in the slotted content (a text field, a select), else to Cancel (to Confirm when Cancel is disabled). The dialog's accessible name is `headline` alone.

---

### `provide-feedback-dialog`

**Purpose:** Modal to submit user feedback to Issue Tracking API.

**Import:** `import '@leavittsoftware/web/leavitt/user-feedback/provide-feedback-dialog.js'`

| Kind     | Name           | Type / values           | Notes        |
| -------- | -------------- | ----------------------- | ------------ |
| Property | `.userManager` | `AuthZeroLgUserManager` | **Required** |

**Methods:** `show()`, `reset()`

**Events:** `PendingStateEvent`, `ShowSnackbarEvent`

---

### `report-a-problem-dialog`

**Purpose:** Bug report modal with file attachments.

**Import:** `import '@leavittsoftware/web/leavitt/user-feedback/report-a-problem-dialog.js'`

| Kind     | Name           | Type / values           | Notes        |
| -------- | -------------- | ----------------------- | ------------ |
| Property | `.userManager` | `AuthZeroLgUserManager` | **Required** |

**Methods:** `show()`, `reset()`

**Uses:** `titanium-smart-attachment-input`, `titanium-snackbar-stack`

**Styling (both feedback dialogs):** the textarea is an `md-filled-text-field` (8px corners, no underline) and Submit an `md-filled-tonal-button` (navy).

---

## Feedback, loading, and error pages

### `titanium-snackbar-stack`

**Purpose:** Stackable snackbar host; listens for `ShowSnackbarEvent`.

**Import:** `import '@leavittsoftware/web/titanium/snackbar/snackbar-stack.js'`

| Kind     | Name                   | Type / values             | Notes              |
| -------- | ---------------------- | ------------------------- | ------------------ |
| Property | `.eventListenerTarget` | `HTMLElement \| Document` | Default `document` |

**Methods:** `open(message, options?)`, `dismissAll()`

**Events listened:** `show-snackbar`

**Usage notes / gotchas:** `display: contents`; place in app shell or dialog (dialogs doing I/O need their own stack)

**Styling:** Theme tokens `--leavitt-snackbar-container-color` (navy in light, light gray `#e3e3e3` in dark), `--leavitt-snackbar-text-color` (white / near-black) and `--leavitt-snackbar-action-color` (mint / logo blue); 8px corners. HTTP-error snackbars add a 4px `--md-sys-color-error` left edge.

---

### `titanium-circle-loading-indicator`

**Purpose:** Scoped circular loading overlay on a pending-state element.

**Import:** `import '@leavittsoftware/web/titanium/circle-loading-indicator/circle-loading-indicator.js'`

| Kind     | Name                   | Type / values     | Notes |
| -------- | ---------------------- | ----------------- | ----- |
| Property | `.pendingStateElement` | `Element \| null` |       |

**Events listened:** `pending-state`

**Usage notes / gotchas:**

- Sets parent `inert` while open; 75ms open delay, 400ms min visible
- **Must** dispatch `PendingStateEvent` for work — `isLoading` alone does not drive the overlay
- Calls `stopPropagation()` on the event

---

### `leavitt-error-page`

**Purpose:** Branded error page with an animated star background; theme-aware.

**Import:** `import '@leavittsoftware/web/leavitt/error-page/error-page.js'`

| Kind     | Name      | Type / values              | Notes              |
| -------- | --------- | -------------------------- | ------------------ |
| Property | `heading` | `string \| TemplateResult` | Default `'Hmm...'` |
| Property | `message` | `string \| TemplateResult` |                    |

**Usage notes / gotchas:** Extends `ThemePreference`; renders a self-contained `<canvas>` starfield (no external particle dependency) that drifts and twinkles, honors `prefers-reduced-motion`, and recolors on theme change. The panel is its `leavitt-app-main-content-container` on the content surface (8px corners) in both themes. The default mark (the `icon` slot) switches to the dark-theme mark in dark.

---

## Domain selects

All extend `TitaniumSingleSelectBase` and fire `selected`. All require `.apiService` (`ApiService` instance).

### `leavitt-company-select`

**Import:** `import '@leavittsoftware/web/leavitt/company-select/company-select.js'`

| Kind     | Name                | Type / values        | Notes                             |
| -------- | ------------------- | -------------------- | --------------------------------- |
| Property | `.apiService`       | `ApiService`         | **Required**                      |
| Property | `apiControllerName` | `string`             | Default `'Companies'`             |
| Property | `companies`         | `Partial<Company>[]` | Preloaded list                    |
| Property | `odataParts`        | `string[]`           | Default `orderby=Name,select=...` |
| Property | `disableAutoLoad`   | `boolean`            | Skip auto-fetch on `firstUpdated` |

**Methods:** `reloadCompanies()`, `reset()` (inherited)

**Usage notes / gotchas:** Local Fuse.js search over preloaded companies; company mark icons in menu items

---

### `leavitt-person-select`

**Import:** `import '@leavittsoftware/web/leavitt/person-select/person-select.js'`

| Kind     | Name                            | Type / values                                                   | Notes                                      |
| -------- | ------------------------------- | --------------------------------------------------------------- | ------------------------------------------ |
| Property | `.apiService`                   | `ApiService`                                                    | **Required**                               |
| Property | `apiControllerName`             | `string`                                                        |                                            |
| Property | `odataParts`                    | `string[]`                                                      |                                            |
| Property | `searchType`                    | `local` \| `remote`                                             | Remote uses OData `contains` on `FullName` |
| Property | `enablePeoplePreloading`        | `boolean`                                                       |                                            |
| Property | `people`                        | `Partial<Person>[]`                                             |                                            |
| Property | `renderMenuItemContentTemplate` | `(person, context?: PersonSuggestionContext) => TemplateResult` | Override to customize suggestion rows      |

**Exports:** `PersonSuggestionContext` (`{ hasDuplicateName: boolean }`), `getPersonSupportingText(person, context)`

**Usage notes / gotchas:**

- Each suggestion's second line is the company name. When another visible suggestion has the same full name (case-insensitive), the second line is "Company · Job title" so the two can be told apart
- Default `odataParts` select `FullName,CompanyName,Id,ProfilePictureCdnFileName`. To show "Company · Job title" for same-name people, override `odataParts` and add `JobTitle` to `select=` (only when the endpoint has it); without it, same-name people show just their company
- Work email is not used: `Person.PrimaryWorkEmailAddress` is computed from `EmailAddresses` on the server and most People endpoints disallow `$expand`, so selecting it returns nothing

---

### `leavitt-person-company-select`

**Import:** `import '@leavittsoftware/web/leavitt/person-company-select/person-company-select.js'`

| Kind     | Name                       | Type / values | Notes                                              |
| -------- | -------------------------- | ------------- | -------------------------------------------------- |
| Property | `.apiService`              | `ApiService`  | **Required**                                       |
| Property | `peopleApiControllerName`  | `string`      |                                                    |
| Property | `companyApiControllerName` | `string`      | Default `Companies`; the company search's endpoint |

**Usage notes / gotchas:** Combined people + companies in one autocomplete

---

### `leavitt-person-group-select`

**Import:** `import '@leavittsoftware/web/leavitt/person-group-select/person-group-select.js'`

| Kind     | Name                      | Type / values | Notes                                                                                                                                     |
| -------- | ------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Property | `.apiService`             | `ApiService`  | **Required**                                                                                                                              |
| Property | `peopleApiControllerName` | `string`      |                                                                                                                                           |
| Property | `groupApiControllerName`  | `string`      | Default `PeopleGroups`                                                                                                                    |
| Property | `.groupODataParts`        | `string[]`    | Group query without `filter=`. Default `top=100`, `count=true`, `select=Name,Id,Description`, `expand=EffectiveMembers(top=0;count=true)` |
| Property | `.groupFilterParts`       | `string[]`    | Filter clauses joined with `and` ahead of the name search. Default `['not IsExpired']`                                                    |

**Usage notes / gotchas:** Searches people and people groups.

- Every group result is normalized into the exported `PersonGroupSelectGroup` interface (`Id`, `Name`, `Description?`, `Discriminator?`, `EffectiveMembersCount?`) with `type: 'PeopleGroup'`; the templates read only those fields. `Discriminator` falls back to the type name at the end of `@odata.type`, and `EffectiveMembersCount` to `EffectiveMembers@odata.count`, so entity endpoints work unchanged. Other returned fields stay on the item. `toPersonGroupSelectGroup()` does the same for a group the site sets as `selected`.
- The icon comes from `Discriminator` (e.g. `JobRolePeopleGroup` → `light_mode`); `PeopleGroup` or no discriminator shows `task_alt`. The `n users` overline shows only when `EffectiveMembersCount` is present.
- **DTO endpoints:** an endpoint that projects the count into a DTO can't take `$expand`. Pass `.groupODataParts=${['top=100', 'count=true', 'select=Id,Name,Description,Discriminator,EffectiveMembersCount']}`, and `.groupFilterParts=${[]}` when the DTO has no `IsExpired` (filter expired groups on the server). Pass the arrays as stable references (a `static readonly` or module constant) so each render doesn't create a new one.

---

## File explorer

### `leavitt-file-explorer`

**Purpose:** Full file/folder browser with grid/list views, upload, and admin actions.

**Import:** `import '@leavittsoftware/web/leavitt/file-explorer/file-explorer.js'`

| Kind      | Name                        | Type / values                                       | Notes                         |
| --------- | --------------------------- | --------------------------------------------------- | ----------------------------- |
| Property  | `.apiService`               | `ApiService`                                        | **Required**                  |
| Attribute | `file-explorer-id`          | `number`                                            |                               |
| Attribute | `folder-id`                 | `number \| null`                                    |                               |
| Attribute | `local-storage-display-key` | `string`                                            | Persists grid/list preference |
| Attribute | `prevent-navigation-up`     | `boolean`                                           |                               |
| Property  | `display`                   | `grid` \| `list`                                    | Persisted                     |
| Property  | `state`                     | `no-permission` \| `files` \| `no-files` \| `error` |                               |

**Methods:** `reload()`

**Events:** `folder-added`, `folder-deleted`, `file-added`, `file-deleted`, `PendingStateEvent`, `ShowSnackbarEvent`

**Usage notes / gotchas:**

- Subscribes to `fileExplorerEvents` bus for live modal sync
- Grid tiles are cards with 12px corners and a 1px `outline-variant` border (tiles keep their outline, like app tiles); the selected tile is mint (`secondary-container`)
- Uses `titanium-confirmation-dialog` for deletes
- Internal modals: `leavitt-file-modal`, `leavitt-folder-modal`, `leavitt-add-folder-modal`

---

## Email history

### `leavitt-email-history-viewer-filled`

**Purpose:** App-shell integrated email log viewer using `titanium-data-table-core`.

**Import:** `import '@leavittsoftware/web/leavitt/email-history-viewer/email-history-viewer-filled.js'`

| Kind      | Name                          | Type / values | Notes                                                                                                             |
| --------- | ----------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------- |
| Property  | `isActive`                    | `boolean`     |                                                                                                                   |
| Property  | `.apiService`                 | `ApiService`  | **Required**                                                                                                      |
| Property  | `path`, `apiControllerName`   | `string`      |                                                                                                                   |
| Property  | `.siteSearchTextFieldContext` | Lit context   | Shared search field                                                                                               |
| Attribute | `hide-template-filter`        | `boolean`     | Hides the template chip, dialog select, and Email template column; `template` still applies from the query string |

**Uses:** `titanium-page-control`, filter dialogs, `leavitt-view-sent-email-dialog`

**Page actions:** **Filter** and **Refresh** are 40px `md-outlined-icon-button`s with `title`s. The Filter dialog uses `dialogStyles` (title, subtitle, X; Cancel and Apply on the right).

**Usage notes / gotchas:**

- The Sent email dialog (`leavitt-view-sent-email-dialog`) renders `EmailBody` in a sandboxed iframe (`allow-same-origin allow-popups allow-popups-to-escape-sandbox`, no `allow-scripts`) sized to its content, so site styles and dark mode don't affect the preview. Site CSS can't style the email.
- `hide-template-filter` hides the template filter UI and the Email template table column. The `template` FilterController entry stays registered (`EmailTemplateId eq {id}`), so a host can pin a template with `?template=<id>` without exposing a removable chip, dialog control, or redundant column. Date-range Apply does not clear a pinned template when the UI is hidden.

---

## Profile and user feedback

### `profile-picture`

**Purpose:** CDN-hosted profile image with optional link and test-user indicator.

**Import:** `import '@leavittsoftware/web/leavitt/profile-picture/profile-picture.js'`

| Kind     | Name                                                             | Type / values        | Notes            |
| -------- | ---------------------------------------------------------------- | -------------------- | ---------------- |
| Property | `fileName`                                                       | `string`             | CDN filename     |
| Property | `shape`                                                          | `circle` \| `square` | Default `square` |
| Property | `size`                                                           | `number`             | Pixels           |
| Property | `show-ring`, `show-test-user-indicator`, `useIntrinsicImageSize` | `boolean`            |                  |
| Property | `profile-picture-link-person-id`                                 | `number`             | Directory link   |

**CSS parts:** `test-user-indicator`

**CSS custom properties:** `--profile-picture-shape` (square corners, default `--leavitt-control-shape` 8px), `--profile-picture-ring-color`

**Usage notes / gotchas:** Square by default; set `shape="circle"` for a round picture

---

### `profile-picture-menu`

**Purpose:** User avatar + account menu popover.

**Import:** `import '@leavittsoftware/web/leavitt/profile-picture/profile-picture-menu.js'`

| Kind      | Name                                                                     | Type / values           | Notes                                                           |
| --------- | ------------------------------------------------------------------------ | ----------------------- | --------------------------------------------------------------- |
| Property  | `.userManager`                                                           | `AuthZeroLgUserManager` |                                                                 |
| Property  | `size`, `profilePictureFileName`, `personId`, `email`, `company`, `name` |                         |                                                                 |
| Property  | `positioning`                                                            | `popover` \| `fixed`    |                                                                 |
| Attribute | `theme-preference`                                                       | `light` \| `dark`       | Reflected (from the `ThemePreference` mixin); the current theme |

**Methods:** `setThemePreference(theme: 'light' | 'dark')` — what the built-in toggle calls

**Exports:** `themePreferenceStorageKey` (`'theme-preference'`)

**Slots:** `content` — rendered between the identity card and the action row; slotted children share the menu's 8px vertical gap. `theme-toggle` — replaces the built-in light / dark toggle in the action row; slot an empty element to hide it

**Usage notes / gotchas:**

- The toolbar avatar is a square with `--leavitt-control-shape` corners (state layer and focus ring too), and so is the 64px avatar in the open menu
- Auto-syncs from `userManager.onIdentityUpdated`; opens auth if no `personId`
- Layout: close button, identity card (avatar, name, company, email), an action row on the field fill (`--leavitt-field-container-color`) — the **Light / Dark** toggle and the **Settings** `md-filled-button` (side by side when there is room, stacked otherwise) — a full-width **Sign out** `md-filled-tonal-button`, then a small centered **Refresh permissions** `md-text-button` footer link
- **Theme toggle:** a 48px segmented `radiogroup` ("Theme") of two radio buttons, Light (`light_mode`) and Dark (`dark_mode`); the chosen one is mint (`secondary-container`) with navy text. Picking one calls `setThemePreference()`, which saves it in `localStorage` under `theme-preference`, sets `data-theme` on `<html>` and dispatches `themePreferenceEvent`, the same steps as skeleton's toggle, so the site's load-time code (reading `theme-preference`) keeps working. The menu stays open. The arrow keys switch between the two. It follows changes made elsewhere through `themePreferenceEvent` and `data-theme`. At 320px or narrower the labels hide and the icons stay (the buttons keep their names). The menu opens only for a signed-in user, so a public page that signed-out visitors use needs its own toggle too (LeavittBook has none: signed-out visitors get the system theme)
- **Refresh permissions** calls `userManager.refreshPermissions()` — use it after a user's roles change so the app picks them up without signing out. It depends on the app router not intercepting reloads (see `AuthZeroLgUserManager`)
- Menu is 360px wide: the menu surface (`--leavitt-menu-container-color`, white in light, `surface-container-high` in dark) with Material's shadow and 12px corners; the identity card and action buttons use `--leavitt-field-container-color` with 8px corners
- Small viewports: content shrinks to whatever width `md-menu` gives its surface (popover positioning resizes the surface to stay on screen), so it never scrolls horizontally. Responsive rules use a `profile-menu` container query (no viewport units or media queries): at 320px or narrower the padding tightens and the identity card compacts. The action row is a `repeat(auto-fit, minmax(140px, 1fr))` grid, so the buttons stack when two don't fit. Long names and emails truncate with an ellipsis

---

### `titanium-profile-picture-stack`

**Purpose:** Overlapping profile picture stack with overflow count.

**Import:** `import '@leavittsoftware/web/titanium/profile-picture-stack/profile-picture-stack.js'`

| Kind     | Name                                                     | Type / values       | Notes       |
| -------- | -------------------------------------------------------- | ------------------- | ----------- |
| Property | `people`                                                 | `Partial<Person>[]` |             |
| Property | `max`                                                    | `number`            | Max visible |
| Property | `size`, `overlap`                                        | `number`            |             |
| Property | `enable-directory-href`, `show-full-name`, `auto-resize` | `boolean`           |             |

**CSS parts:** `additional-users`, `additional-users-paragraph`, `name`, `profile-picture`

**Uses:** `profile-picture` internally (square, control-shape corners inside a 2px border)

---

## Service worker notifier

### `leavitt-service-worker-notifier`

**Purpose:** Themed full-screen popover prompting reload after SW update.

**Import:** `import '@leavittsoftware/web/leavitt/service-worker-notifier/service-worker-notifier.js'`

**Usage notes / gotchas:** Extends `ThemePreference`; auto-registers SW update listeners; click anywhere reloads

---

# Shared utilities

## Events

| Symbol                         | Import path                                            | Event name                          | Payload / usage                                                           |
| ------------------------------ | ------------------------------------------------------ | ----------------------------------- | ------------------------------------------------------------------------- |
| `ShowSnackbarEvent`            | `titanium/snackbar/show-snackbar-event`                | `show-snackbar`                     | `message: string \| Partial<HttpError>`, optional `SnackbarOptions`       |
| `PendingStateEvent`            | `titanium/types/pending-state-event`                   | `pending-state`                     | `{ promise: Promise<unknown> }`; bubbles, composed                        |
| `DateRangeChangedEvent`        | `titanium/date-range-selector/date-range-change-event` | `date-range-changed`                | Class exists; `titanium-date-range-selector` fires `change` instead       |
| `ThemePreferenceEvent`         | `leavitt/theme/theme-preference-event`                 | theme preference changes            | Subscribe for dark/light switches                                         |
| `DataTableItemsReorderedEvent` | `titanium/data-table/data-table-core`                  | `titanium-data-table-items-reorder` | Exported from data-table-core; core dispatches `items-reordered` on apply |
| `AppSwitcherLaunchEvent`       | `leavitt/app-switcher/app-switcher-launch-event`       | `app-switcher-launch`               | `detail: AppSwitcherApp`; bubbles, composed                               |

## Services

### `ApiService`

**Import:** `leavitt/api-service/api-service`

| Method                                            | Notes                      |
| ------------------------------------------------- | -------------------------- |
| `getAsync<T>(urlPath)`                            | Returns `ODataResponse<T>` |
| `postAsync<T>(urlPath, body?)`                    | JSON POST                  |
| `putAsync`, `patchAsync`, `deleteAsync`           | Standard verbs             |
| `uploadFile(urlPath, file, onprogress, options?)` | XHR upload with progress   |
| `aggregateResponses(promises)`                    | Batch multiple async ops   |
| `addHeader(key, value)`                           | e.g. `X-LGAppName`         |

**Response helpers:** `ODataResponse.toList()`, `.odataCount`

**Related:** `HttpError`, `BearerTokenProvider`, `objectToFormData`, `BlobResponse`

### `AuthZeroLgUserManager`

**Import:** `leavitt/user-manager/auth-zero-lg-user-manager`

Auth0 integration for `profile-picture-menu`, feedback dialogs. Provides `identity`, `authenticate()`, `onIdentityUpdated`, `logout()`, `refreshPermissions()`, and the `useDirectLoginHint` / `employeesOnly` login-redirect settings.

`refreshPermissions()` removes the cached access token (`lg-auth0-at`) and ID token (`lg-auth0-id-token`), keeps the refresh token (`lg-auth0-rt`), and reloads the page. On the next `authenticate()` the refresh token issues new tokens, so `identity.roles` reflects the user's current roles without an Auth0 login redirect. Clearing only the refresh token does not work: `authenticate()` keeps using a still-valid cached access token.

**Direct login for enterprise connections (Okta):** when a user signs in through an enterprise connection (identity token `sub` of the form `strategy|connection|id`), the connection name is saved in the `lg-auth0-connection` cookie for 30 days. Each token refresh extends it. The next login redirect adds `connection=<name>` to `/authorize`, so Auth0 skips its email prompt and sends the user straight to Okta, where an existing Okta session completes sign-in without any prompt. Database (`leavitt-clients`) and social logins have a two-part `sub` and clear the cookie.

- Cookie scope is `domain=.leavitt.com` on `*.leavitt.com` hosts, so all Leavitt apps share the hint. On other hosts (`localhost`, `cedarcityhousing.com`, `manage.leavittlink.com`) it's a host-only cookie.
- The cookie is cleared on `logout()` and whenever `initialize()` sees an `?error=` login response, so the next login falls back to the Auth0 login page.
- Set `useDirectLoginHint = false` to stop reading and writing the cookie in an app.
- Set `employeesOnly = true` on a site that only Leavitt employees use. Every login redirect then sends `connection=Prod-Auth0-Connector`, whether or not the cookie exists, so a first visit, an expired cookie, or a return after logout or an `?error=` response still goes straight to Okta. Each sign-in and token refresh writes the cookie even when `useDirectLoginHint` is `false`, so other Leavitt apps skip the Auth0 login page too. The cookie is not written before sign-in, so someone who opens the site but never signs in isn't sent to Okta elsewhere. Client (`leavitt-clients` database) and social logins can't sign in to such a site. `logout()` and `?error=` still clear the cookie; the site itself doesn't read it.
- `isEmployee` (read-only) is true when the signed-in user came through the employee Okta connection (`Prod-Auth0-Connector`, from the token's `sub`, `strategy|connection|id`). Use it to decide whether a link to another Leavitt site should carry `?lge=true` (`leavitt-app-switcher` does)
- Add `?lge=true` to a link that only employees follow (an Okta dashboard tile, a link from an employee-only site) to make that page load's login redirect send `connection=Prod-Auth0-Connector`, whatever the site's `employeesOnly` / `useDirectLoginHint` settings. The parameter's presence is enough (`?lge` and `?lge=1` work too). It's dropped from the `state` URL, so it doesn't come back after login; if the user is already signed in no redirect happens and it stays in the address bar, which is harmless. Nothing is persisted; the cookie is written after sign-in as usual.

**Testing with fewer roles:** `dropRoles(['SomeRole', 'OtherRole'])` clears all three cached tokens and reloads the page with `?lg_drop_roles=SomeRole,OtherRole`. The login redirect forwards that value to `/authorize` as a custom parameter (and drops it from the `state` URL, like `?lge`). The tenant's post-login Action reads it from `event.request.query.lg_drop_roles`, removes those roles from the `https://leavitt.com/roles` claim on both tokens, lists what it removed in `https://leavitt.com/droppedRoles` (read it as `identity.droppedRoles`), and stores the list in the user's Auth0 app metadata with an expiry. Token refreshes can't carry custom parameters, so the Action applies the stored list on every later login and refresh until it expires; this affects every Leavitt app the user opens in that time. The Action only ever removes roles, so the hint can't grant access. `restoreRoles()` sends an empty list, which clears the stored choice and signs in with every role. With an Okta session the extra sign-in is prompt-free.

`refreshPermissions()` requires the app's Navigation API router to leave `navigationType === 'reload'` alone. `getInterceptableUrl` (from `titanium/helpers/route`) already skips reloads; a hand-rolled `#onNavigate` that intercepts every same-origin navigation turns `location.reload()` into an in-app route change and the page never reloads.

## Controllers and buses

| Symbol                                  | Import path                                                                    | Purpose                                                                       |
| --------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| `FilterController`                      | `titanium/data-table/filter-controller`                                        | URL query-string filter state; listens on Navigation API `currententrychange` |
| `TitaniumSiteSearchTextFieldController` | `titanium/site-search-text-field-controller/site-search-text-field-controller` | App-level shared search field via Lit context                                 |
| `EventBus`                              | `titanium/event-bus/event-bus`                                                 | Typed pub/sub (`subscribe`, `dispatch`, `unsubscribe`)                        |
| `LiveValidationController`              | `titanium/helpers/live-validation-controller`                                  | Clears field errors as soon as they are corrected (see below)                 |
| `fileExplorerEvents`                    | `leavitt/file-explorer/events/file-explorer-events`                            | File explorer modal sync bus                                                  |
| `MainMenuController`                    | `leavitt/app/main-menu-controller`                                             | App shell main-menu position (`full` / `slim` / `drawer`) and animation       |

## Contexts

| Context                          | Import path                                                                    |
| -------------------------------- | ------------------------------------------------------------------------------ |
| `mainMenuPositionContext`        | `leavitt/app/contexts/main-menu-position-context`                              |
| `siteNameContext`                | `leavitt/app/contexts/site-name-context`                                       |
| `TitaniumTextFieldSearchContext` | `titanium/site-search-text-field-controller/site-search-text-field-controller` |

## Mixins and decorators

| Symbol                | Import path                              | Purpose                                                      |
| --------------------- | ---------------------------------------- | ------------------------------------------------------------ |
| `promiseTracking`     | `titanium/helpers/promise-tracking`      | `@promiseTracking('methodName')` decorator for loading flags |
| `PendingStateCatcher` | `titanium/helpers/pending-state-catcher` | Mixin to catch pending-state on host                         |
| `ThemePreference`     | `leavitt/theme/theme-preference`         | Dark/light theme mixin                                       |

These apply to the **host class** (`LitElement` or `Md*` subclass). They stack with Material Web properties on the same element when the component extends an `Md*` class, or apply to the wrapper when the component composes inner `md-*` children (see **Material Web foundation**).

## Helpers (selected)

| Symbol                                                                                          | Import path                                                     | Purpose                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Debouncer`                                                                                     | `titanium/helpers/debouncer`                                    | Debounced async calls                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `delay`                                                                                         | `titanium/helpers/delay`                                        | Promise delay                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `getCdnDownloadUrl`, `getCdnInlineUrl`                                                          | `titanium/helpers/get-cdn-download-url`, `get-cdn-Inline-url`   | CDN attachment URLs for both legacy `cdn.leavitt.com` rows and Azure-stored rows (`CdnFileName` contains `/`, served from `cdn01.leavitt.com`). Protected Azure files append the `@lg.fileToken` annotation, so load the entity from an api4 `[IncludeFileTokens]` action and keep `CdnFileName` in `$select`. Download URLs add `?d={name}` for legacy rows only — Azure blobs carry their own `Content-Disposition` filename.                                      |
| `getCdnFileUrl`, `isAzureStored`, `CdnAttachment`                                               | `titanium/helpers/cdn-attachment`                               | Low-level URL builder (original when `size` is omitted, preview otherwise) with no preview-size validation; prefer the two helpers above                                                                                                                                                                                                                                                                                                                             |
| `getCompanyMarkUrl`, `getCompanyLogoUrl`                                                        | `titanium/helpers/get-company-mark-url`, `get-company-logo-url` | Company branding URLs                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `formatAddress`, address utils                                                                  | `titanium/helpers/address/*`                                    | Address formatting                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Phone formatters                                                                                | `titanium/helpers/phone-numbers/*`                              | Phone number display                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `convertArrayToCsv`, `startCsvDownload`                                                         | `titanium/helpers/csv/*`                                        | CSV export                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `downloadAuthenticatedFile`                                                                     | `titanium/helpers/download-authenticated-file`                  | Authenticated `fetch` + browser download. Pass `Authorization` / `X-LGAppName` in `headers`. Do not use for large files — the response is fully buffered as a `Blob`.                                                                                                                                                                                                                                                                                                |
| `getSearchTokens`                                                                               | `titanium/helpers/get-search-token`                             | OData search token parsing                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `escapeTerm`                                                                                    | `titanium/helpers/escape-term`                                  | OData string escaping                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `groupBy`, `join`, `middleEllipsis`                                                             | `titanium/helpers/*`                                            | General utilities                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `notNull`, `notUndefined`, `notNullOrUndefined`                                                 | `titanium/helpers/*`                                            | Type guards                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `installMediaQueryWatcher`                                                                      | `titanium/helpers/install-media-query-watcher`                  | Responsive layout callback                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `findScrollableParent`                                                                          | `titanium/helpers/find-scrollable-parent`                       | Scroll container detection                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `showMdMenu`                                                                                    | `titanium/helpers/show-md-menu`                                 | Opens an `md-menu` safely: waits for a close animation in progress and recovers a menu stuck `open` with its popover hidden (the result of calling `show()` during the close animation). Use instead of `menu.show()` when a menu can be reopened quickly. Also waits for ancestor animations, such as a dialog sliding in, so the popover lines up with its anchor; concurrent calls share one wait.                                                                |
| `focusFirstControl`                                                                             | `titanium/helpers/focus-first-control`                          | Focuses the first enabled control under some elements, through shadow roots (e.g. a component's slotted dialog content); returns whether it did. Queue it in a dialog's `open` handler so it runs after md-dialog's own `[autofocus]`                                                                                                                                                                                                                                |
| `getRunningAncestorAnimations`, `waitForAncestorAnimations`                                     | `titanium/helpers/ancestor-animations`                          | Finds, or waits for, finite animations running on an element or its flat-tree ancestors (across slots and shadow roots). Use before measuring an element that may be moving, such as a field in a dialog that is still opening.                                                                                                                                                                                                                                      |
| `LiveValidationController`                                                                      | `titanium/helpers/live-validation-controller`                   | Clears field errors as soon as they are corrected — see **Form validation** above                                                                                                                                                                                                                                                                                                                                                                                    |
| `isDevelopment`                                                                                 | `titanium/helpers/is-development`                               | Dev environment detection                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `AppRoute`, `PageRoute`, `RedirectRoute`, `MiddlewareRoute`, `RouteHandlerResult`, `ROUTE_HALT` | `titanium/helpers/route`                                        | Route table types for Navigation API SPA routers (`URLPattern` + lazy `import`). `MiddlewareRoute` (`pattern` + `before`, no `page`/`redirect`) runs for every matching destination in declaration order before the first matching page/redirect; handlers continue by default and may return `ROUTE_HALT` / `'halt'` (`RouteHandlerResult`) to stop the pipeline (e.g. after a guard redirect). `PageRoute.before` may also return `ROUTE_HALT` to skip its render. |

## Hacks

| Module                      | Import path                               | When to use                                                                                                                                                                  |
| --------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dialogCloseNavigationHack` | `titanium/hacks/dialog-navigation-hack`   | Close dialog on SPA navigation without breaking history                                                                                                                      |
| `dialogZIndexHack`          | `titanium/hacks/dialog-zindex-hack`       | Swaps md-dialog's in-page scrim for the native `::backdrop`, so the toolbar and sticky headers (z-index above 1) dim too; call it on `open` (adds its style once per dialog) |
| `dialogTitleHack`           | `titanium/hacks/dialog-title-hack`        | Names a `dialogStyles` dialog by its title alone and describes it by its `[subtitle]` (md-dialog would include the close button); call it on `open`                          |
| `dialogOverflowHacks`       | `titanium/hacks/dialog-overflow-hacks`    | Body scroll lock with dialogs                                                                                                                                                |
| `reportValidityIfError`     | `titanium/hacks/report-validity-if-error` | Form validation helper; prefer `LiveValidationController` to clear errors on input                                                                                           |
