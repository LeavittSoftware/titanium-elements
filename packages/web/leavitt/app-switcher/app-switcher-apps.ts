import type { MyApplicationDto, MyApplicationsDto, MyOktaAppDto } from '@leavittsoftware/lg-core-typescript/api4.leavitt.com';
import type { CdnAttachment } from '../../titanium/helpers/cdn-attachment.js';
import { getCdnInlineUrl } from '../../titanium/helpers/get-cdn-Inline-url.js';

/** One tile in `leavitt-app-switcher`: a Leavitt application or an Okta dashboard app, in one shape. */
export type AppSwitcherApp = {
  /** `leavitt:{Id}` or `okta:{app instance id}`. */
  key: string;
  name: string;
  description: string | null;
  /** The Leavitt app's own address, or Okta's launch URL (which signs the user in). */
  href: string;
  logoUrl: string | null;
  /** Where the tile came from. For analytics only; the switcher never shows it. */
  source: 'leavitt' | 'okta';
  /** The tile opens this site, so it opens in the same tab. */
  sameOrigin: boolean;
};

export type ToAppSwitcherAppsOptions = {
  /** `location.origin` of the page showing the switcher. */
  currentOrigin?: string;
  /** How many of the user's Okta dashboard apps lead the list, in their dashboard order. Default 5. */
  topOktaCount?: number;
  /**
   * The user signed in as a Leavitt employee (`AuthZeroLgUserManager.isEmployee`). Every Leavitt app link then gets
   * `?lge=true`. Without it, a user with Okta apps (or `OktaAppsUnavailable`) counts as an employee.
   */
  isEmployee?: boolean;
};

/** The user's first five Okta dashboard apps lead the list; the rest follow A–Z. */
export const appSwitcherTopOktaCount = 5;

/** The size requested from the CDN for a Leavitt app's logo (shown at 48px). */
export const appSwitcherLogoSize = 64;

const nameCollator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });

/** Lower case, accents removed: the form search and duplicate checks compare. */
export function foldText(text: string) {
  return text.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** Two apps with the same name once case, accents, spaces and punctuation are ignored ("MyHome" and "My Home") are one. */
export function appNameKey(name: string) {
  return foldText(name).replace(/[^\p{L}\p{N}]/gu, '');
}

/**
 * Okta's generic placeholder logo, shown for apps nobody gave a logo. The switcher draws initials instead, like a Leavitt
 * app without a logo.
 */
export function isOktaDefaultLogo(url: string) {
  return /\/assets\/img\/logos\/default[.-]/i.test(url);
}

/**
 * Adds `?lge=true` to a Leavitt app's address, so its login redirect goes straight to Okta (see `AuthZeroLgUserManager`).
 * Keeps the rest of the query and the hash. An address that doesn't parse is returned as it is.
 */
export function withEmployeeLoginHint(url: string) {
  try {
    const parsed = new URL(url);
    parsed.searchParams.set('lge', 'true');
    return parsed.toString();
  } catch {
    return url;
  }
}

function originOf(url: string) {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

function leavittApp(application: Partial<MyApplicationDto>, isEmployee: boolean, currentOrigin: string | undefined): AppSwitcherApp | null {
  const name = application.Name?.trim();
  const url = application.Url?.trim();
  if (!name || !url) {
    return null;
  }
  const sameOrigin = !!currentOrigin && originOf(url) === currentOrigin;
  return {
    key: `leavitt:${application.Id}`,
    name,
    description: application.Description?.trim() || null,
    // For an employee the hint saves the Auth0 prompt on the next site. This site is already signed in, so its own link
    // stays clean.
    href: isEmployee && !sameOrigin ? withEmployeeLoginHint(url) : url,
    logoUrl: getCdnInlineUrl(application.Logo as CdnAttachment | null | undefined, appSwitcherLogoSize) ?? null,
    source: 'leavitt',
    sameOrigin,
  };
}

function oktaApp(app: Partial<MyOktaAppDto>): AppSwitcherApp | null {
  const name = app.Label?.trim();
  if (!name || !app.LinkUrl) {
    return null;
  }
  return {
    key: `okta:${app.Id}`,
    name,
    description: null,
    href: app.LinkUrl,
    logoUrl: app.LogoUrl && !isOktaDefaultLogo(app.LogoUrl) ? app.LogoUrl : null,
    source: 'okta',
    sameOrigin: false,
  };
}

/**
 * Merges `GetMyApplications()`'s two lists into the switcher's one list:
 *
 * 1. Leavitt applications without an address are left out.
 * 2. Duplicates are removed by name (`appNameKey`). An Okta app with a Leavitt app's name (usually an Okta bookmark of a
 *    Leavitt site) becomes one tile: the Leavitt app's direct link and logo (Okta's logo when it has none), in the Okta
 *    app's dashboard place.
 * 3. The user's first `topOktaCount` Okta apps (after step 2), in their dashboard order, lead; everything else follows A–Z.
 */
export function toAppSwitcherApps(dto: Partial<MyApplicationsDto> | null | undefined, options: ToAppSwitcherAppsOptions = {}): AppSwitcherApp[] {
  const topOktaCount = options.topOktaCount ?? appSwitcherTopOktaCount;
  const oktaDtos = dto?.OktaApps ?? [];
  const isEmployee = !!options.isEmployee || oktaDtos.length > 0 || !!dto?.OktaAppsUnavailable;

  const leavittApps = (dto?.Applications ?? []).map((o) => leavittApp(o, isEmployee, options.currentOrigin)).filter((o): o is AppSwitcherApp => !!o);
  const leavittByName = new Map<string, AppSwitcherApp>();
  for (const app of leavittApps) {
    if (!leavittByName.has(appNameKey(app.name))) {
      leavittByName.set(appNameKey(app.name), app);
    }
  }

  // The Okta apps in dashboard order, each replaced by its Leavitt twin when it has one.
  const placed = new Set<string>();
  const oktaOrdered: AppSwitcherApp[] = [];
  const sortedOktaDtos = [...oktaDtos].sort((a, b) => (a.SortOrder ?? 0) - (b.SortOrder ?? 0) || nameCollator.compare(a.Label ?? '', b.Label ?? ''));
  for (const dtoApp of sortedOktaDtos) {
    const app = oktaApp(dtoApp);
    if (!app) {
      continue;
    }
    const nameKey = appNameKey(app.name);
    if (placed.has(nameKey)) {
      continue;
    }
    placed.add(nameKey);
    const twin = leavittByName.get(nameKey);
    oktaOrdered.push(twin ? { ...twin, logoUrl: twin.logoUrl ?? app.logoUrl } : app);
  }

  const top = oktaOrdered.slice(0, topOktaCount);
  const rest = [
    ...oktaOrdered.slice(topOktaCount),
    ...leavittApps.filter((o) => !placed.has(appNameKey(o.name)) && leavittByName.get(appNameKey(o.name)) === o),
  ];
  rest.sort((a, b) => nameCollator.compare(a.name, b.name) || a.key.localeCompare(b.key));
  return [...top, ...rest];
}

/**
 * The apps that match a search, best first. Every word of the term must appear in the name or description (case and
 * accents ignored). A name that starts with the whole term ranks first, then names where every word starts a word of the
 * name, then the rest; ties keep the list's order, so the top Okta apps stay ahead.
 */
export function filterAppSwitcherApps(apps: AppSwitcherApp[], term: string): AppSwitcherApp[] {
  const folded = foldText(term).trim();
  const words = folded.split(/\s+/).filter(Boolean);
  if (!words.length) {
    return apps;
  }

  const ranked: { app: AppSwitcherApp; rank: number; index: number }[] = [];
  apps.forEach((app, index) => {
    const name = foldText(app.name);
    const haystack = `${name} ${foldText(app.description ?? '')}`;
    if (!words.every((word) => haystack.includes(word))) {
      return;
    }
    const nameWords = name.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    const rank = name.startsWith(folded) ? 0 : words.every((word) => nameWords.some((nameWord) => nameWord.startsWith(word))) ? 1 : 2;
    ranked.push({ app, rank, index });
  });
  return ranked.sort((a, b) => a.rank - b.rank || a.index - b.index).map((o) => o.app);
}

/**
 * One or two letters for an app without a logo: the first letters of its first two words ("Company Manager" → "CM"), the
 * two capitals of a single camel-case word ("MyHome" → "MH"), or its first letter ("Box" → "B").
 */
export function appInitials(name: string) {
  const words = name.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  if (!words.length) {
    return '?';
  }
  if (words.length > 1) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  const word = words[0];
  const capitals = word.match(/\p{Lu}/gu) ?? [];
  if (capitals.length >= 2 && /\p{Ll}/u.test(word)) {
    return capitals[0] + capitals[1];
  }
  return word[0].toUpperCase();
}

const accentColors = ['teal', 'violet', 'ochre', 'terracotta'] as const;
export type AppSwitcherAccent = (typeof accentColors)[number];

/** The accent behind an app's initials: always the same one for the same name. */
export function appAccent(name: string): AppSwitcherAccent {
  let hash = 0;
  for (const char of appNameKey(name)) {
    hash = (hash * 31 + char.codePointAt(0)!) | 0;
  }
  return accentColors[Math.abs(hash) % accentColors.length];
}

/**
 * Where an arrow key, Home or End moves focus in a grid of `count` tiles laid out in `columns` columns. Returns -1 for
 * the search field (up from the top row). Movement stops at the edges rather than wrapping; down from a row with nothing
 * directly below it goes to the last tile when there is a further row.
 */
export function gridMove(index: number, key: string, columns: number, count: number): number {
  if (count <= 0) {
    return -1;
  }
  const cols = Math.max(1, columns);
  switch (key) {
    case 'ArrowRight':
      return Math.min(index + 1, count - 1);
    case 'ArrowLeft':
      return Math.max(index - 1, 0);
    case 'ArrowDown': {
      if (index + cols < count) {
        return index + cols;
      }
      const lastRow = Math.floor((count - 1) / cols);
      return Math.floor(index / cols) < lastRow ? count - 1 : index;
    }
    case 'ArrowUp':
      return index - cols >= 0 ? index - cols : -1;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return index;
  }
}

/** `top` is set when the panel opens below the button, `bottom` (from the viewport's bottom edge) when it opens above. */
export type AppSwitcherPanelPlacement = { top: number | null; bottom: number | null; left: number; width: number; maxHeight: number };

/**
 * Where the panel opens: 4px under the button with its right edge on the button's, kept 8px inside the viewport. Below
 * 600px wide it spans the viewport less 8px on each side. Like the selects, it opens above the button instead when there
 * is less than 240px below and more room above, and its height is capped to the room on that side.
 */
export function placeAppSwitcherPanel(
  button: { top: number; bottom: number; right: number },
  viewport: { width: number; height: number },
  options: { width: number; maxHeight: number }
): AppSwitcherPanelPlacement {
  const gutter = 8;
  const gap = 4;
  const roomBelow = viewport.height - button.bottom - gap - gutter;
  const roomAbove = button.top - gap - gutter;
  const opensUp = roomBelow < 240 && roomAbove > roomBelow;
  const maxHeight = Math.max(160, Math.min(options.maxHeight, opensUp ? roomAbove : roomBelow));
  const top = opensUp ? null : Math.round(button.bottom + gap);
  const bottom = opensUp ? Math.round(viewport.height - button.top + gap) : null;
  if (viewport.width < 600) {
    return { top, bottom, left: gutter, width: Math.max(0, viewport.width - gutter * 2), maxHeight };
  }
  const width = Math.min(options.width, viewport.width - gutter * 2);
  const left = Math.min(Math.max(button.right - width, gutter), viewport.width - gutter - width);
  return { top, bottom, left: Math.round(left), width, maxHeight };
}
