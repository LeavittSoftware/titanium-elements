import { AppSwitcherData, AppSwitcherLoader, earliestLogoTokenExpiry } from './app-switcher-cache.js';

const minute = 60_000;

function data(name: string, tokenExpiries: string[] = []): AppSwitcherData {
  return {
    Applications: tokenExpiries.length
      ? tokenExpiries.map((expiresOn, i) => ({ Id: i, Name: `${name} ${i}`, Logo: { CdnFileName: 'x/y', '@lg.fileTokenExpiresOn': expiresOn } as never }))
      : [{ Id: 1, Name: name }],
    OktaApps: [],
  };
}

describe('AppSwitcherLoader', () => {
  let now: number;
  let loader: AppSwitcherLoader;

  beforeEach(() => {
    now = Date.parse('2026-12-08T12:00:00Z');
    loader = new AppSwitcherLoader({ now: () => now });
  });

  it('fetches once and then serves the cache', async () => {
    const fetcher = jasmine.createSpy('fetcher').and.callFake(async () => data('A'));
    const first = await loader.load('1', fetcher);
    const second = await loader.load('1', fetcher);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(second).toBe(first);
    expect(loader.peek('1')).toBe(first);
  });

  it('shares one request between callers', async () => {
    let resolve!: (value: AppSwitcherData) => void;
    const fetcher = jasmine.createSpy('fetcher').and.returnValue(new Promise<AppSwitcherData>((r) => (resolve = r)));
    const a = loader.load('1', fetcher);
    const b = loader.load('1', fetcher, { force: true });
    expect(loader.isLoading('1')).toBeTrue();
    resolve(data('A'));
    expect(await a).toBe(await b);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(loader.isLoading('1')).toBeFalse();
  });

  it('keeps people apart', async () => {
    await loader.load('1', async () => data('A'));
    expect(loader.peek('2')).toBeNull();
  });

  it('does not cache a failure', async () => {
    await expectAsync(loader.load('1', () => Promise.reject(new Error('offline')))).toBeRejectedWithError('offline');
    expect(loader.peek('1')).toBeNull();
    expect(loader.isLoading('1')).toBeFalse();
    expect(await loader.load('1', async () => data('B'))).toEqual(data('B'));
  });

  it('refetches with force', async () => {
    await loader.load('1', async () => data('A'));
    const fresh = await loader.load('1', async () => data('B'), { force: true });
    expect(loader.peek('1')).toBe(fresh);
  });

  it('keeps a list without logo tokens for the page session', async () => {
    await loader.load('1', async () => data('A'));
    now += 24 * 60 * minute;
    expect(loader.peek('1')).not.toBeNull();
  });

  it('expires 5 minutes before the earliest logo token', async () => {
    await loader.load('1', async () => data('A', ['2026-12-08T14:00:00Z', '2026-12-08T13:00:00Z']));
    now = Date.parse('2026-12-08T12:54:00Z');
    expect(loader.peek('1')).not.toBeNull();
    now = Date.parse('2026-12-08T12:55:00Z');
    expect(loader.peek('1')).toBeNull();
  });

  it('keeps a list at least a minute even when its tokens are about to expire', async () => {
    await loader.load('1', async () => data('A', ['2026-12-08T12:01:00Z']));
    now += 59_000;
    expect(loader.peek('1')).not.toBeNull();
    now += 1_000;
    expect(loader.peek('1')).toBeNull();
  });

  it('says when a list is old enough to refresh in the background', async () => {
    await loader.load('1', async () => data('A'));
    expect(loader.isStale('1')).toBeFalse();
    now += 15 * minute;
    expect(loader.isStale('1')).toBeTrue();
    expect(loader.isStale('2')).toBeFalse();
  });

  it('forgets a key or everything', async () => {
    await loader.load('1', async () => data('A'));
    await loader.load('2', async () => data('B'));
    loader.invalidate('1');
    expect(loader.peek('1')).toBeNull();
    expect(loader.peek('2')).not.toBeNull();
    loader.invalidate();
    expect(loader.peek('2')).toBeNull();
  });
});

describe('earliestLogoTokenExpiry', () => {
  it('finds the earliest token and ignores logos without one', () => {
    expect(earliestLogoTokenExpiry(data('A'))).toBeNull();
    expect(earliestLogoTokenExpiry(data('A', ['2026-12-08T14:00:00Z', 'nonsense', '2026-12-08T13:00:00Z']))).toBe(Date.parse('2026-12-08T13:00:00Z'));
  });
});
