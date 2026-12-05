import { themeFromDataTheme } from './theme-from-data-theme.js';

describe('themeFromDataTheme', () => {
  it('is dark only for data-theme="dark"', () => {
    expect(themeFromDataTheme('dark')).toBe('dark');
  });

  it('is light for light, a missing value or anything else (as theme.css is)', () => {
    expect(themeFromDataTheme('light')).toBe('light');
    expect(themeFromDataTheme(null)).toBe('light');
    expect(themeFromDataTheme(undefined)).toBe('light');
    expect(themeFromDataTheme('')).toBe('light');
    expect(themeFromDataTheme('DARK')).toBe('light');
  });
});
