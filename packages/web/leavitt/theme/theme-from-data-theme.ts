/**
 * The theme for a `data-theme` value on `<html>`: dark only when it is `dark`. The package theme (`theme.css`) is light
 * unless `[data-theme='dark']` is set, so a missing or unknown value is light here too.
 */
export function themeFromDataTheme(value: string | null | undefined): 'light' | 'dark' {
  return value === 'dark' ? 'dark' : 'light';
}
