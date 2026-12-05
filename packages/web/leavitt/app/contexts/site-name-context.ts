import { createContext } from '@lit/context';

/** The site's display name. `leavitt-app-navigation-header` shows it as the first breadcrumb on every page. Provide it once
 * in the app shell. */
export const siteNameContext = createContext<string>('siteNameContext');
