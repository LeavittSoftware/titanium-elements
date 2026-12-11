import type { MyApplicationsDto } from '@leavittsoftware/lg-core-typescript/api4.leavitt.com';

export type AppSwitcherData = Partial<MyApplicationsDto>;

type CacheEntry = { data: AppSwitcherData; fetchedAt: number; expiresAt: number };

export type AppSwitcherLoaderOptions = {
  /** Clock, for tests. */
  now?: () => number;
  /** A cached list older than this is shown at once and refetched in the background. Default 15 minutes. */
  staleAfterMs?: number;
};

const minute = 60_000;

/**
 * When the earliest logo token in the response stops working (`@lg.fileTokenExpiresOn` on each Leavitt app's logo), or
 * null when no logo carries one.
 */
export function earliestLogoTokenExpiry(data: AppSwitcherData): number | null {
  let earliest: number | null = null;
  for (const application of data.Applications ?? []) {
    const expiresOn = (application.Logo as Record<string, unknown> | null | undefined)?.['@lg.fileTokenExpiresOn'];
    const time = typeof expiresOn === 'string' ? Date.parse(expiresOn) : NaN;
    if (!Number.isNaN(time) && (earliest === null || time < earliest)) {
      earliest = time;
    }
  }
  return earliest;
}

/**
 * Loads `GetMyApplications()` once per person and keeps it for the rest of the page session.
 *
 * - One request at a time per key: a second open (or another switcher for the same person) while one is running waits for it.
 * - A failed request isn't cached, so the next open tries again.
 * - An entry expires 5 minutes before its earliest logo token does (never sooner than a minute after it was fetched), so
 *   logos don't break in a tab left open; with no tokens it lasts until the page reloads.
 * - `isStale()` says when a still-valid entry is old enough to refresh quietly in the background.
 */
export class AppSwitcherLoader {
  readonly #now: () => number;
  readonly #staleAfterMs: number;
  readonly #entries = new Map<string, CacheEntry>();
  readonly #inFlight = new Map<string, Promise<AppSwitcherData>>();

  constructor(options: AppSwitcherLoaderOptions = {}) {
    this.#now = options.now ?? (() => Date.now());
    this.#staleAfterMs = options.staleAfterMs ?? 15 * minute;
  }

  /** The cached list for `key`, unless it has expired. */
  peek(key: string): AppSwitcherData | null {
    const entry = this.#entries.get(key);
    if (!entry) {
      return null;
    }
    if (this.#now() >= entry.expiresAt) {
      this.#entries.delete(key);
      return null;
    }
    return entry.data;
  }

  /** The cached list is older than `staleAfterMs`. */
  isStale(key: string) {
    const entry = this.#entries.get(key);
    return !!entry && this.#now() - entry.fetchedAt >= this.#staleAfterMs;
  }

  /** A request for `key` is running. */
  isLoading(key: string) {
    return this.#inFlight.has(key);
  }

  /**
   * The cached list, or the result of `fetcher`. With `force`, skips the cache (but still joins a request already
   * running for the key).
   */
  load(key: string, fetcher: () => Promise<AppSwitcherData>, options: { force?: boolean } = {}): Promise<AppSwitcherData> {
    const running = this.#inFlight.get(key);
    if (running) {
      return running;
    }
    if (!options.force) {
      const cached = this.peek(key);
      if (cached) {
        return Promise.resolve(cached);
      }
    }

    const request = (async () => {
      try {
        const data = await fetcher();
        const fetchedAt = this.#now();
        const tokenExpiry = earliestLogoTokenExpiry(data);
        const expiresAt = tokenExpiry === null ? Number.POSITIVE_INFINITY : Math.max(tokenExpiry - 5 * minute, fetchedAt + minute);
        this.#entries.set(key, { data, fetchedAt, expiresAt });
        return data;
      } finally {
        this.#inFlight.delete(key);
      }
    })();
    this.#inFlight.set(key, request);
    return request;
  }

  /** Forgets `key`, or every key. */
  invalidate(key?: string) {
    if (key === undefined) {
      this.#entries.clear();
    } else {
      this.#entries.delete(key);
    }
  }
}

/** Shared by every `leavitt-app-switcher` on the page that loads from api4. */
export const appSwitcherLoader = new AppSwitcherLoader();
