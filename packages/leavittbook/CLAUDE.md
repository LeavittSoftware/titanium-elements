# Leavittbook

Local component gallery for `@leavittsoftware/web`. Not published to npm.

## Purpose

- Live demos of `titanium-*` and `leavitt-*` elements
- CEM-generated API docs via `api-viewer-element` and [`custom-elements.json`](../custom-elements.json)
- [`story-header`](src/shared/story-header.ts) for class/tag metadata

Component APIs live in [`packages/web/CLAUDE.md`](../web/CLAUDE.md).

## Adding a demo

1. Copy an existing demo (e.g. [`src/demos/leavitt-error-page-demo.ts`](src/demos/leavitt-error-page-demo.ts)) → `src/demos/<name>-demo.ts`
2. Register in [`src/my-app.ts`](src/my-app.ts):
   - Add an `AppRoute` entry to `#routes` (see [`titanium/helpers/route`](../web/titanium/helpers/route.ts)):
     ```ts
     { pattern: new URLPattern({ pathname: '/my-route' }), page: 'my-route', import: () => import('./demos/my-demo.js') },
     ```
   - `<md-list-item href="…">` in the drawer (`level1Text` must match the nav label)
   - `${this.page === 'route-key' ? html`<…-demo></…-demo>` : nothing}` in `<main-content>`
3. Run `npm start` (CEM watch keeps `custom-elements.json` current)

## Page layout

```
leavitt-app-main-content-container (.pendingStateElement=${this})
  main
    leavitt-app-navigation-header (level1Text matches drawer label, level1Href="/route")
    leavitt-app-width-limiter
      story-header
      …variants…
      api-docs (src="./custom-elements.json" selected="element-tag")
```

- Add `leavitt-app-navigation-footer` **only** when it contains real actions (Save/Cancel, bulk actions, pagination). Do not add empty footers.
- Import shared typography from `@leavittsoftware/web/titanium/styles/styles` before local font rules.

## Routing (intentional divergence from skeleton)

Routing uses the [Navigation API](https://developer.mozilla.org/en-US/docs/Web/API/Navigation_API) with an inline `#routes: AppRoute[]` table in [`src/my-app.ts`](src/my-app.ts) — same router pattern as skeleton `develop`. Requires Navigation API support (Chrome, Edge, Safari 17.4+, Firefox 147+); unsupported browsers see an error page.

- `#onNavigate` calls `getInterceptableUrl(event)` and `#route` calls `resolveRoute(this.#routes, url)` (both from `titanium/helpers/route`). Never follow a redirect with `window.navigation.navigate(...)` — it crashes the renderer; `resolveRoute` rewrites the address bar instead. `getInterceptableUrl` also leaves reloads alone, which `refreshPermissions()` in `profile-picture-menu` depends on.
- `#showErrorPage(message?: string | Error, heading?)` and the `#route` / `#changePage` catch blocks match skeleton (including `HttpError` messages).

Leavittbook **removes** inactive demo pages from the DOM on navigation (`${this.page === 'x' ? html`…` : nothing}`). Production apps scaffolded from skeleton keep pages mounted with `?hidden` + `.isActive`. The gallery resets demo state on each visit.

Use `connectedCallback` / `disconnectedCallback` for per-visit setup and teardown.

**Intentional differences from skeleton `my-app.ts`** (do not re-flag in drift checks):

| Leavittbook                                                                                         | Why                                                                                 |
| --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `#getActivePageElement` (`${page}-demo` lookup) + `await this.updateComplete` in `#changePage`      | Demos mount only after render, so the element exists only once the update completes |
| `UserManager.initialize()` in `connectedCallback`, no auth gate before `#route`                     | The gallery is public; demos gate themselves (see Auth)                             |
| No `#clearRouteScopedState()`                                                                       | No route-scoped `@state` ids (no middleware or param routes)                        |
| `'navigation' in window` guard in `disconnectedCallback`                                            | Avoids a throw on unsupported browsers                                              |
| `drawer` field name (skeleton: `mainMenuDrawer`)                                                    | Cosmetic                                                                            |
| `appShellStyles` + `MainMenuController` from the package instead of copied shell CSS and menu logic | The package owns the shell; `my-app-styles.ts` keeps only the text home link        |

## Auth

The gallery is public. Demos that call **api3** require Leavitt login:

| Demo                  | Route                            |
| --------------------- | -------------------------------- |
| Company select        | `/leavitt-company-select`        |
| Person select         | `/leavitt-person-select`         |
| Person company select | `/leavitt-person-company-select` |
| Person group select   | `/leavitt-person-group-select`   |
| File explorer         | `/leavitt-file-explorer`         |
| Email history viewer  | `/leavitt-email-history-viewer`  |

Drawer links for these demos show a trailing `passkey` icon.

Pattern:

- Gate demo content with `UserManager.identity` inline in `render()` — `${UserManager.identity ? html\`…\` : nothing}` (do not cache in demo state)
- `requires-auth` on `<story-header>` — shows an **Authentication is required for this demo** filled tonal button when not authenticated; calls `UserManager.authenticate()` (redirect handles login)

No Auth0 redirect until the user clicks that button. Shell uses `UserManager.initialize()` only (profile menu, feedback dialogs). No whole-app Auth0 gate.

## Toolbar search

After each route change, `my-app` sets `showSearch` from the active page’s `searchController` (see skeleton pattern). Demos that need the shared toolbar search expose `searchController` (usually via `TitaniumSiteSearchTextFieldController`).

## Demo styling conventions

- Pair `background` / accent tokens with matching `on-*` foreground tokens
- Use `labelStyles` for checkbox/radio/switch labels when present
- Minimum 13px font-size in component-local CSS
- Each top-level `<div>` in a demo's `leavitt-app-width-limiter` is a section: a card filled with `--leavitt-card-color` (no outline, `story-styles.ts`) with an `h1` title (20px there) and a muted `p`. Fields in a section use `--leavitt-card-field-container-color` (set on the section). A block inside a section that needs to stand apart, such as a list page or the file explorer's page, is white (`--leavitt-content-background-color`), never outlined. Outlines are only for outlined buttons and app tiles
- `@property()` / `@state()` use `accessor` (Lit 3)
- `promiseTracking` + `PendingStateEvent` for async work; `ShowSnackbarEvent` for errors

## Theme

LeavittBook uses the package theme, `packages/web/leavitt/theme/theme.css`, linked as `./leavitt-theme.css` (the name sites copy it to). `web-dev-server.config.mjs` serves that path from the source file and the rollup build copies it into `dist`. It has no theme file of its own; put a LeavittBook-only token in the `<style>` block of `index.html`.

## Scaffolding sync (manual)

When drift-checking against [skeleton.leavitt.com](https://github.com/LeavittSoftware/skeleton.leavitt.com) `develop`:

| Skeleton                                                                                                                                                                           | Leavittbook                                                 |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `src/styles/my-app-styles.ts`, `form-styles.ts`, `hero-styles.ts`, `input-styles.ts`, `label-styles.ts` (skeleton’s `nice-badge-styles.ts` is the package’s `niceBadgeStyles` now) | `packages/leavittbook/src/styles/` (keep `story-styles.ts`) |
| `.editorconfig`, `.vscode/settings.json`                                                                                                                                           | monorepo root                                               |

Do **not** copy skeleton’s `my-app.ts` routing model wholesale — see routing section above.
