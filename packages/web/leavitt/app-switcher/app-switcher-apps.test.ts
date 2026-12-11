import type { MyApplicationDto, MyOktaAppDto } from '@leavittsoftware/lg-core-typescript/api4.leavitt.com';
import {
  appAccent,
  appInitials,
  appNameKey,
  AppSwitcherApp,
  filterAppSwitcherApps,
  gridMove,
  isOktaDefaultLogo,
  placeAppSwitcherPanel,
  toAppSwitcherApps,
  withEmployeeLoginHint,
} from './app-switcher-apps.js';

function leavitt(
  id: number,
  name: string,
  url: string | null = `https://${name.toLowerCase().replace(/\s/g, '')}.leavitt.com`,
  extra: Partial<MyApplicationDto> = {}
) {
  return { Id: id, Name: name, Url: url, ...extra } as Partial<MyApplicationDto>;
}

function okta(id: string, label: string, sortOrder: number, extra: Partial<MyOktaAppDto> = {}) {
  return { Id: id, Label: label, AppName: 'app', LinkUrl: `https://leavitt.okta.com/home/app/${id}`, SortOrder: sortOrder, ...extra } as Partial<MyOktaAppDto>;
}

const names = (apps: AppSwitcherApp[]) => apps.map((o) => o.name);

describe('toAppSwitcherApps', () => {
  it('returns nothing for no data', () => {
    expect(toAppSwitcherApps(null)).toEqual([]);
    expect(toAppSwitcherApps({ Applications: [], OktaApps: [] })).toEqual([]);
  });

  it('puts the first five Okta apps first in dashboard order, then the rest A–Z', () => {
    const apps = toAppSwitcherApps({
      Applications: [leavitt(1, 'Directory'), leavitt(2, 'academy')],
      OktaApps: [
        okta('o7', 'Box', 7),
        okta('o1', 'Zoom', 1),
        okta('o2', 'Workday', 2),
        okta('o3', 'Slack', 3),
        okta('o4', 'Outlook', 4),
        okta('o5', 'Teams', 5),
        okta('o6', 'Adobe', 6),
      ],
    });
    expect(names(apps)).toEqual(['Zoom', 'Workday', 'Slack', 'Outlook', 'Teams', 'academy', 'Adobe', 'Box', 'Directory']);
  });

  it('sorts everything A–Z for someone without Okta apps', () => {
    const apps = toAppSwitcherApps({ Applications: [leavitt(1, 'Zeta'), leavitt(2, 'alpha'), leavitt(3, 'App 10'), leavitt(4, 'App 9')], OktaApps: [] });
    expect(names(apps)).toEqual(['alpha', 'App 9', 'App 10', 'Zeta']);
  });

  it('makes an Okta app with a Leavitt app’s name one tile, in the Okta place, with the direct link', () => {
    const apps = toAppSwitcherApps({
      Applications: [leavitt(10, 'My Home', 'https://home.leavitt.com', { Logo: null }), leavitt(11, 'Academy')],
      OktaApps: [okta('o1', 'Zoom', 1), okta('o2', 'MyHome', 2, { LogoUrl: 'https://ok12static.oktacdn.com/fs/home.png' })],
    });
    expect(names(apps)).toEqual(['Zoom', 'My Home', 'Academy']);
    const home = apps[1];
    expect(home.key).toBe('leavitt:10');
    expect(home.source).toBe('leavitt');
    expect(home.href).toBe('https://home.leavitt.com/?lge=true');
    // The Leavitt app has no logo, so the Okta one fills in.
    expect(home.logoUrl).toBe('https://ok12static.oktacdn.com/fs/home.png');
  });

  it('picks the top five after removing duplicates', () => {
    const apps = toAppSwitcherApps({
      Applications: [leavitt(1, 'Zoom')],
      OktaApps: [okta('a', 'Zoom', 1), okta('b', 'zoom', 2), okta('c', 'C', 3), okta('d', 'D', 4), okta('e', 'E', 5), okta('f', 'F', 6), okta('g', 'A', 7)],
    });
    expect(names(apps)).toEqual(['Zoom', 'C', 'D', 'E', 'F', 'A']);
  });

  it('leaves out Leavitt apps without an address and Okta apps without a label or link', () => {
    const apps = toAppSwitcherApps({
      Applications: [leavitt(1, 'No url', null), leavitt(2, '  '), leavitt(3, 'Kept')],
      OktaApps: [okta('a', '', 1), okta('b', 'No link', 2, { LinkUrl: '' })],
    });
    expect(names(apps)).toEqual(['Kept']);
  });

  it('adds lge=true to Leavitt links only for Okta users, keeping the query and hash', () => {
    const app = leavitt(1, 'Expenses', 'https://expenses.leavitt.com/reports?year=2026#top');
    expect(toAppSwitcherApps({ Applications: [app], OktaApps: [okta('a', 'Zoom', 1)] }).find((o) => o.source === 'leavitt')!.href).toBe(
      'https://expenses.leavitt.com/reports?year=2026&lge=true#top'
    );
    expect(toAppSwitcherApps({ Applications: [app], OktaApps: [], OktaAppsUnavailable: true })[0].href).toContain('lge=true');
    expect(toAppSwitcherApps({ Applications: [app], OktaApps: [] })[0].href).toBe('https://expenses.leavitt.com/reports?year=2026#top');
  });

  it('adds lge=true to every Leavitt link for an employee, even one without Okta apps', () => {
    const apps = toAppSwitcherApps(
      { Applications: [leavitt(1, 'Expenses'), leavitt(2, 'Directory'), leavitt(3, 'Skeleton', 'https://skeleton.leavitt.com/')] },
      { isEmployee: true, currentOrigin: 'https://skeleton.leavitt.com' }
    );
    expect(apps.map((o) => o.href)).toEqual([
      'https://directory.leavitt.com/?lge=true',
      'https://expenses.leavitt.com/?lge=true',
      'https://skeleton.leavitt.com/',
    ]);
    expect(toAppSwitcherApps({ Applications: [leavitt(1, 'Expenses')] }, { isEmployee: false })[0].href).toBe('https://expenses.leavitt.com');
  });

  it('marks this site’s own tile same-origin and leaves its link alone', () => {
    const apps = toAppSwitcherApps(
      { Applications: [leavitt(1, 'Skeleton', 'https://skeleton.leavitt.com/'), leavitt(2, 'Other')], OktaApps: [okta('a', 'Zoom', 1)] },
      { currentOrigin: 'https://skeleton.leavitt.com' }
    );
    const skeleton = apps.find((o) => o.name === 'Skeleton')!;
    expect(skeleton.sameOrigin).toBeTrue();
    expect(skeleton.href).toBe('https://skeleton.leavitt.com/');
    expect(apps.find((o) => o.name === 'Other')!.sameOrigin).toBeFalse();
    expect(apps.find((o) => o.name === 'Zoom')!.sameOrigin).toBeFalse();
  });

  it('drops Okta’s generic logo and builds a CDN URL for a Leavitt logo', () => {
    const apps = toAppSwitcherApps({
      Applications: [
        leavitt(1, 'Academy', 'https://academy.leavitt.com', {
          Logo: { CdnFileName: 'protected/logos/1', Extension: 'png', PreviewExtension: 'webp', PreviewSizes: '32,64,128', '@lg.fileToken': '?sv=1' } as never,
        }),
      ],
      OktaApps: [okta('a', 'Generic', 1, { LogoUrl: 'https://ok12static.oktacdn.com/assets/img/logos/default.6770228fb0dab49a1695ef440a5279bb.png' })],
    });
    expect(apps.find((o) => o.name === 'Generic')!.logoUrl).toBeNull();
    expect(apps.find((o) => o.name === 'Academy')!.logoUrl).toBe('https://cdn01.leavitt.com/protected/logos/1/preview-64.webp?sv=1');
  });
});

describe('filterAppSwitcherApps', () => {
  const apps = toAppSwitcherApps({
    Applications: [
      leavitt(1, 'Company Manager', undefined, { Description: 'Edit agencies' }),
      leavitt(2, 'Café Directory'),
      leavitt(3, 'Box Office'),
      leavitt(4, 'Inbox'),
    ],
    OktaApps: [okta('a', 'Box', 1)],
  });

  it('returns everything for an empty term', () => {
    expect(filterAppSwitcherApps(apps, '  ')).toBe(apps);
  });

  it('ignores case and accents and searches descriptions', () => {
    expect(names(filterAppSwitcherApps(apps, 'CAFE'))).toEqual(['Café Directory']);
    expect(names(filterAppSwitcherApps(apps, 'agencies'))).toEqual(['Company Manager']);
  });

  it('requires every word', () => {
    expect(names(filterAppSwitcherApps(apps, 'comp man'))).toEqual(['Company Manager']);
    expect(names(filterAppSwitcherApps(apps, 'comp box'))).toEqual([]);
  });

  it('ranks a name that starts with the term, then word starts, then the rest', () => {
    expect(names(filterAppSwitcherApps(apps, 'box'))).toEqual(['Box', 'Box Office', 'Inbox']);
    expect(names(filterAppSwitcherApps(apps, 'office'))).toEqual(['Box Office']);
  });
});

describe('appInitials', () => {
  it('uses the first letters of the first two words', () => {
    expect(appInitials('Company Manager')).toBe('CM');
    expect(appInitials('cross-sell tracker')).toBe('CS');
  });

  it('uses the two capitals of a camel-case word, else its first letter', () => {
    expect(appInitials('MyHome')).toBe('MH');
    expect(appInitials('Box')).toBe('B');
    expect(appInitials('ZOOM')).toBe('Z');
    expect(appInitials('workday')).toBe('W');
  });

  it('copes with no letters', () => {
    expect(appInitials('---')).toBe('?');
  });
});

describe('appAccent', () => {
  it('gives the same name the same accent, ignoring case and spaces', () => {
    expect(appAccent('My Home')).toBe(appAccent('myhome'));
    expect(['teal', 'violet', 'ochre', 'terracotta']).toContain(appAccent('Anything'));
  });
});

describe('appNameKey and helpers', () => {
  it('ignores case, accents, spaces and punctuation', () => {
    expect(appNameKey('My Home')).toBe(appNameKey('myhome'));
    expect(appNameKey('Café')).toBe('cafe');
  });

  it('recognizes Okta’s default logo', () => {
    expect(isOktaDefaultLogo('https://ok12static.oktacdn.com/assets/img/logos/default.6770228f.png')).toBeTrue();
    expect(isOktaDefaultLogo('https://ok12static.oktacdn.com/fs/bco/1/fs0abc')).toBeFalse();
  });

  it('leaves an address that doesn’t parse alone', () => {
    expect(withEmployeeLoginHint('not a url')).toBe('not a url');
  });
});

describe('gridMove', () => {
  // 8 tiles in 3 columns:  0 1 2 / 3 4 5 / 6 7
  it('moves left and right, stopping at the ends', () => {
    expect(gridMove(0, 'ArrowLeft', 3, 8)).toBe(0);
    expect(gridMove(2, 'ArrowRight', 3, 8)).toBe(3);
    expect(gridMove(7, 'ArrowRight', 3, 8)).toBe(7);
  });

  it('moves up a row, or to the search field from the top row', () => {
    expect(gridMove(4, 'ArrowUp', 3, 8)).toBe(1);
    expect(gridMove(2, 'ArrowUp', 3, 8)).toBe(-1);
  });

  it('moves down a row, to the last tile when nothing is directly below, and stays on the last row', () => {
    expect(gridMove(1, 'ArrowDown', 3, 8)).toBe(4);
    expect(gridMove(5, 'ArrowDown', 3, 8)).toBe(7);
    expect(gridMove(6, 'ArrowDown', 3, 8)).toBe(6);
  });

  it('goes to the ends with Home and End, and ignores other keys', () => {
    expect(gridMove(4, 'Home', 3, 8)).toBe(0);
    expect(gridMove(4, 'End', 3, 8)).toBe(7);
    expect(gridMove(4, 'a', 3, 8)).toBe(4);
  });

  it('works with 4 columns and with no tiles', () => {
    expect(gridMove(1, 'ArrowDown', 4, 8)).toBe(5);
    expect(gridMove(0, 'ArrowDown', 3, 0)).toBe(-1);
  });
});

describe('placeAppSwitcherPanel', () => {
  it('lines the panel’s right edge up with the button, under it', () => {
    expect(placeAppSwitcherPanel({ top: 12, bottom: 52, right: 1200 }, { width: 1280, height: 900 }, { width: 360, maxHeight: 560 })).toEqual({
      top: 56,
      bottom: null,
      left: 840,
      width: 360,
      maxHeight: 560,
    });
  });

  it('keeps the panel 8px inside the window', () => {
    expect(placeAppSwitcherPanel({ top: 12, bottom: 52, right: 300 }, { width: 800, height: 900 }, { width: 360, maxHeight: 560 }).left).toBe(8);
  });

  it('fills the width on phones and fits the height to the window', () => {
    expect(placeAppSwitcherPanel({ top: 12, bottom: 52, right: 320 }, { width: 375, height: 500 }, { width: 360, maxHeight: 560 })).toEqual({
      top: 56,
      bottom: null,
      left: 8,
      width: 359,
      maxHeight: 436,
    });
  });

  it('opens above the button when there is little room below and more above', () => {
    expect(placeAppSwitcherPanel({ top: 500, bottom: 540, right: 320 }, { width: 375, height: 620 }, { width: 360, maxHeight: 560 })).toEqual({
      top: null,
      bottom: 124,
      left: 8,
      width: 359,
      maxHeight: 488,
    });
  });

  it('stays below when the room above is smaller', () => {
    const placement = placeAppSwitcherPanel({ top: 100, bottom: 140, right: 320 }, { width: 375, height: 360 }, { width: 360, maxHeight: 560 });
    expect(placement.top).toBe(144);
    expect(placement.bottom).toBeNull();
    expect(placement.maxHeight).toBe(208);
  });
});
