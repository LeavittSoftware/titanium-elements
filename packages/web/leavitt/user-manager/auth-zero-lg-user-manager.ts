import { jwtDecode } from 'jwt-decode';
import { AuthZeroLgAccessToken } from './auth-zero-lg-access-token';
import { AuthZeroLgIdentityToken } from './auth-zero-lg-identity-token';
import { AuthZeroLgIdenitity } from './auth-zero-lg-identity';
import { BearerTokenProvider } from '../api-service/bearer-token-provider';
import { isDevelopment } from '@leavittsoftware/web/titanium/helpers/is-development';

export class AuthZeroLgUserManager implements BearerTokenProvider {
  public postLogoutRedirectUri: string = 'https://leavitt.com';

  authZeroDomainBaseURL: string = 'https://auth.leavitt.com';
  #clientId: string = 'VNreSE4Z8HsMaUfc1yRGgZQv9EN2quOS';
  #tokenUri: string = 'https://auth.leavitt.com/oauth/token';
  #issuerIdentifier: string = 'https://auth.leavitt.com/';
  #apiVersion: 'api3' | 'api4' = 'api3';
  #scopes: string[] = ['openid', 'profile', 'email', 'offline_access'];
  #connectionCookieName: string = 'lg-auth0-connection';
  #connectionCookieMaxAgeSeconds: number = 60 * 60 * 24 * 30;
  #employeeConnection: string = 'Prod-Auth0-Connector';
  #employeeLinkParam: string = 'lge';
  #dropRolesParam: string = 'lg_drop_roles';

  /**
   * When true, the enterprise connection (e.g. Okta) a user last signed in with is remembered in a cookie
   * shared across *.leavitt.com, and the next login redirect skips the Auth0 login page by sending
   * `connection=<name>` to /authorize.
   */
  public useDirectLoginHint: boolean = true;

  /**
   * Declares that only Leavitt employees signing in through Okta use this site. Every login redirect sends
   * `connection=Prod-Auth0-Connector` to /authorize, so the Auth0 login page is never shown, and each sign-in
   * writes the connection cookie even when `useDirectLoginHint` is false. Client and social logins can't sign in.
   */
  public employeesOnly: boolean = false;

  get #audience() {
    return `https://${isDevelopment ? 'dev' : ''}${this.#apiVersion}.leavitt.com`;
  }

  /**
   * True when the signed-in user came through the Leavitt employee Okta connection (`Prod-Auth0-Connector`, read from
   * the token's `sub`, `strategy|connection|id`). Links to other Leavitt sites can then carry `?lge=true` so their login
   * goes straight to Okta.
   */
  public get isEmployee(): boolean {
    const [, connection, id] = this.identity?.uniqueIdentifier?.split('|') ?? [];
    return connection === this.#employeeConnection && !!id;
  }

  public get apiVersion() {
    return this.#apiVersion;
  }
  public set apiVersion(val: 'api3' | 'api4') {
    this.#apiVersion = val;
  }

  #isInitialized: boolean = false;
  #unrecoverableError: boolean = false;
  #unrecoverableErrorDescription!: string;

  public get identity() {
    return this.#decodeIdentity(this.#idToken);
  }

  public get refreshToken() {
    return this.#refreshToken;
  }

  public get accessToken() {
    return this.#accessToken;
  }

  public get idToken() {
    return this.#idToken;
  }

  get #refreshToken() {
    return localStorage.getItem('lg-auth0-rt') || null;
  }
  set #refreshToken(val: string | null) {
    localStorage.setItem('lg-auth0-rt', val || '');
  }

  get #accessToken() {
    return localStorage.getItem('lg-auth0-at') || null;
  }
  set #accessToken(val: string | null) {
    localStorage.setItem('lg-auth0-at', val || '');
  }

  get #idToken() {
    return localStorage.getItem('lg-auth0-id-token') || null;
  }
  set #idToken(val: string | null) {
    localStorage.setItem('lg-auth0-id-token', val || '');
    const identity = this.identity;
    this.#rememberConnection(identity);
    this.#notifyIdentityUpdated(identity);
  }

  get #codeVerifier() {
    return localStorage.getItem('lg-auth0-code-verifier') || null;
  }
  set #codeVerifier(val: string | null) {
    localStorage.setItem('lg-auth0-code-verifier', val || '');
  }

  get #connectionCookieAttributes() {
    const hostname = window.location.hostname;
    const attributes = ['path=/', 'samesite=lax'];
    if (hostname === 'leavitt.com' || hostname.endsWith('.leavitt.com')) {
      attributes.push('domain=.leavitt.com');
    }
    if (window.location.protocol === 'https:') {
      attributes.push('secure');
    }
    return attributes.join('; ');
  }

  #getRememberedConnection() {
    const prefix = `${this.#connectionCookieName}=`;
    const cookie = document.cookie.split('; ').find((c) => c.startsWith(prefix));
    return cookie ? decodeURIComponent(cookie.substring(prefix.length)) || null : null;
  }

  #setRememberedConnection(connection: string) {
    document.cookie = `${this.#connectionCookieName}=${encodeURIComponent(connection)}; max-age=${this.#connectionCookieMaxAgeSeconds}; ${this.#connectionCookieAttributes}`;
  }

  #clearRememberedConnection() {
    document.cookie = `${this.#connectionCookieName}=; max-age=0; ${this.#connectionCookieAttributes}`;
  }

  //Enterprise identities (Okta, SAML, OIDC) have a sub of strategy|connection|id; database and social logins have only strategy|id
  #rememberConnection(identity: AuthZeroLgIdenitity | null) {
    if (!(this.useDirectLoginHint || this.employeesOnly) || !identity?.uniqueIdentifier) {
      return;
    }

    const [, connection, id] = identity.uniqueIdentifier.split('|');
    if (connection && id) {
      this.#setRememberedConnection(connection);
    } else {
      this.#clearRememberedConnection();
    }
  }

  #authenticateResolvers: Array<{ resolver: (accessToken: string | null) => void; reject: (error: string) => void }> = [];

  #resolveAllAuthenticatePromises(accessToken: string | null) {
    this.#authenticateResolvers.forEach(({ resolver }) => resolver(accessToken));
    this.#authenticateResolvers = [];
  }

  #rejectAllAuthenticatePromises(error: string) {
    this.#authenticateResolvers.forEach(({ reject }) => reject(error));
    this.#authenticateResolvers = [];
  }

  public async _getBearerTokenAsync() {
    return await this.authenticate();
  }

  async initialize() {
    if (this.#isInitialized) {
      return Promise.resolve();
    }
    this.#isInitialized = true;
    const urlParams = new URLSearchParams(window.location.search);

    const code = urlParams.get('code');
    const state = urlParams.get('state');

    //?lg_drop_roles in the address bar always means a fresh sign-in with those roles left out (see dropRoles)
    if (!code && urlParams.has(this.#dropRolesParam)) {
      localStorage.removeItem('lg-auth0-at');
      localStorage.removeItem('lg-auth0-rt');
      localStorage.removeItem('lg-auth0-id-token');
    }
    if (code) {
      // If code is present in the url, exchange it for a token have all
      //   subsequent calls to authenticate wait for the code to be exchanged
      // exchanged eslint-disable-next-line no-async-promise-executor
      // eslint-disable-next-line no-async-promise-executor
      return new Promise<string | null>(async (resolve, reject) => {
        this.#authenticateResolvers.push({ resolver: resolve, reject: reject });

        if (state) {
          //Restore the state of the page after the code is exchanged and redirect is completed
          window.history.replaceState({}, '', state);
        }

        try {
          await this.#exchangeCodeForToken(code);
        } catch (error) {
          return this.#rejectAllAuthenticatePromises(error instanceof Error ? error.message : String(error));
        }

        if (this.#validateToken(this.#accessToken)) {
          return this.#resolveAllAuthenticatePromises(this.#accessToken);
        }

        return this.#rejectAllAuthenticatePromises('Login failed, please try again.');
      });
    }

    const error = urlParams.get('error');
    const errorDescription = urlParams.get('error_description');

    if (error) {
      //the remembered connection may be why login failed; fall back to the Auth0 login page next time
      this.#clearRememberedConnection();

      //remove the error and error_description from the url
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('error');
      newUrl.searchParams.delete('error_description');
      newUrl.searchParams.delete('state');
      window.history.replaceState({}, '', newUrl.toString());

      return new Promise<string | null>((resolve, reject) => {
        this.#authenticateResolvers.push({ resolver: resolve, reject: reject });
        this.#unrecoverableError = true;
        this.#unrecoverableErrorDescription = errorDescription || 'Login failed, please try again.';
        return this.#rejectAllAuthenticatePromises(errorDescription || 'Login failed, please try again.');
      });
    }
    return Promise.resolve();
  }

  public async authenticate() {
    if (this.#unrecoverableError) {
      throw new Error(this.#unrecoverableErrorDescription);
    }

    if (!this.#isInitialized) {
      await this.initialize();
    }

    if (!this.#authenticateResolvers.length) {
      // eslint-disable-next-line no-async-promise-executor
      return new Promise<string | null>(async (resolve, reject) => {
        this.#authenticateResolvers.push({ resolver: resolve, reject: reject });

        if (this.#validateToken(this.#accessToken)) {
          //token valid, resolve the promise
          return this.#resolveAllAuthenticatePromises(this.#accessToken);
        }

        try {
          //try to get a new token
          await this.#refreshAccessToken(this.#refreshToken);
        } catch (error) {
          return this.#rejectAllAuthenticatePromises(error instanceof Error ? error.message : String(error));
        }

        if (this.#validateToken(this.#accessToken)) {
          //token valid, resolve the promise
          return this.#resolveAllAuthenticatePromises(this.#accessToken);
        }

        //refresh token not valid, redirect to login
        this.#redirectToLogin();

        //do not resolve or reject the promises, just wait for the redirect to happen
        return;
      });
    } else {
      return new Promise<string | null>((resolve, reject) => {
        this.#authenticateResolvers.push({ resolver: resolve, reject: reject });
      });
    }
  }

  public logout() {
    this.#accessToken = null;
    this.#refreshToken = null;
    this.#idToken = null;
    this.#codeVerifier = null;
    this.#clearRememberedConnection();
    const redirectUrl = `${this.authZeroDomainBaseURL}/oidc/logout?federated&client_id=${this.#clientId}&post_logout_redirect_uri=${encodeURIComponent(this.postLogoutRedirectUri)}`;
    console.log('redirecting to logout page...');
    document.location.href = redirectUrl;
  }

  /**
   * Clears the cached access and ID tokens and reloads the page so the refresh token
   * issues new tokens carrying the user's current roles.
   */
  public refreshPermissions() {
    localStorage.removeItem('lg-auth0-at');
    localStorage.removeItem('lg-auth0-id-token');
    window.location.reload();
  }

  /**
   * Signs in again with the given roles left out of the new tokens, to test a page as a user who has fewer roles.
   * The page reloads with `?lg_drop_roles=<roles>`; `initialize()` then clears every cached token and the login
   * redirect forwards the list to /authorize, where the post-login Action removes those roles from the ID and access
   * token claims (it never adds any) and remembers the choice for the user, so later token refreshes keep them out too.
   * Opening a page with that parameter in the address bar does the same without any code.
   * `identity.droppedRoles` lists what the Action removed. Call `restoreRoles()` to get every role back.
   */
  public dropRoles(roles: string[]) {
    const url = new URL(window.location.href);
    url.searchParams.set(this.#dropRolesParam, roles.join(','));
    window.history.replaceState(window.history.state, '', url.toString());
    window.location.reload();
  }

  /**
   * Undoes `dropRoles()`: signs in again with every role the user holds and clears the remembered choice.
   */
  public restoreRoles() {
    this.dropRoles([]);
  }

  #identityUpdatedCallbacks: Array<(identity: AuthZeroLgIdenitity | null) => void> = [];
  //add public callback to nitify clients when identity is updated
  public onIdentityUpdated(callback: (identity: AuthZeroLgIdenitity | null) => void) {
    this.#identityUpdatedCallbacks.push(callback);
  }
  public removeOnIdentityUpdated(callback: (identity: AuthZeroLgIdenitity | null) => void) {
    this.#identityUpdatedCallbacks = this.#identityUpdatedCallbacks.filter((c) => c !== callback);
  }

  #notifyIdentityUpdated(identity: AuthZeroLgIdenitity | null) {
    this.#identityUpdatedCallbacks.forEach((callback) => callback(identity));
  }

  //It is crutial this is only called once as it generates a new code verifier and code challenge
  //If it is called multiple times, the code verifier and code challenge will be different
  //This will cause the authentication to fail
  async #redirectToLogin() {
    const currentUrl = new URL(document.location.href);

    //?lge=true marks a link only employees follow (e.g. an Okta tile); drop it so it isn't restored after login
    const isEmployeeLink = currentUrl.searchParams.has(this.#employeeLinkParam);
    if (isEmployeeLink) {
      //only mutate when present: any searchParams change re-serializes the whole query and would alter state
      currentUrl.searchParams.delete(this.#employeeLinkParam);
    }

    //?lg_drop_roles=A,B asks the post-login Action to leave those roles out of the tokens (see dropRoles); drop it so it isn't restored after login
    const dropRoles = currentUrl.searchParams.get(this.#dropRolesParam);
    if (dropRoles !== null) {
      currentUrl.searchParams.delete(this.#dropRolesParam);
    }

    const codeVerifier = this.#generateRandomString(128);
    const codeChallenge = await this.#generateCodeChallenge(codeVerifier);

    // Save verifier for the final step
    this.#codeVerifier = codeVerifier;

    const urlParts: Record<string, string> = {
      response_type: 'code',
      client_id: this.#clientId,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
      redirect_uri: currentUrl.origin,
      audience: this.#audience,
      scope: this.#scopes.join(' '),
      state: currentUrl.pathname + currentUrl.search + currentUrl.hash,
    };

    const connection = this.employeesOnly || isEmployeeLink ? this.#employeeConnection : this.useDirectLoginHint ? this.#getRememberedConnection() : null;
    if (connection) {
      urlParts.connection = connection;
    }

    if (dropRoles !== null) {
      urlParts[this.#dropRolesParam] = dropRoles;
    }

    const searchParams = Object.entries(urlParts)
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join('&');

    const redirectUrl = `${this.authZeroDomainBaseURL}/authorize?${searchParams}`;
    console.log('redirecting to sign in page...');
    document.location.href = redirectUrl;
  }

  #decodeAccessToken(accessToken: string): AuthZeroLgAccessToken | null {
    if (!accessToken) {
      return null;
    }

    let token: AuthZeroLgAccessToken;
    try {
      token = jwtDecode<AuthZeroLgAccessToken>(accessToken);
    } catch (error) {
      console.error('Error decoding access token', error);
      return null;
    }

    if (token) {
      token.exp = new Date(0).setUTCSeconds(token.exp as number);
      token.iat = new Date(0).setUTCSeconds(token.iat as number);
    }
    return token;
  }

  #decodeIdentity(identityToken: string | null): AuthZeroLgIdenitity | null {
    if (!identityToken) {
      return null;
    }

    let token: AuthZeroLgIdentityToken;
    try {
      token = jwtDecode<AuthZeroLgIdentityToken>(identityToken);
    } catch (error) {
      console.error('Error decoding identity token', error);
      return null;
    }

    const exp = new Date(0);
    exp.setUTCSeconds(token.exp);

    const iat = new Date(0);
    iat.setUTCSeconds(token.iat);

    const identity: AuthZeroLgIdenitity = {
      coreid: token['https://leavitt.com/coreid'] ?? 0,
      roles: token['https://leavitt.com/roles'] || [],
      droppedRoles: token['https://leavitt.com/droppedRoles'] || [],
      activeEmployee: !!token['https://leavitt.com/activeEmployee'],
      pendingEmployee: !!token['https://leavitt.com/pendingEmployee'],
      activeClient: !!token['https://leavitt.com/activeClient'],
      companyName: token['https://leavitt.com/company'],
      profilePictureFileName: token['https://leavitt.com/picCdnFileName'],
      lastname: token['https://leavitt.com/lastname'],
      firstname: token['https://leavitt.com/firstname'],
      companyId: token['https://leavitt.com/companyId'] ?? 0,
      nickname: token.nickname,
      name: token.name,
      picture: token.picture,
      updatedAt: token.updated_at ? new Date(token.updated_at) : null,
      email: token.email,
      issuer: token.iss,
      audience: token.aud,
      uniqueIdentifier: token.sub,
      issuedDate: iat,
      expirationDate: exp,
      sid: token.sid,
    };
    return identity;
  }

  #validateToken(accessToken: string | null): boolean {
    if (!accessToken) {
      return false;
    }

    const decodedToken = this.#decodeAccessToken(accessToken);

    if (!decodedToken) {
      return false;
    }

    const currentDate = new Date();
    currentDate.setSeconds(currentDate.getSeconds() + 30);

    if (!decodedToken.iss || decodedToken.iss !== this.#issuerIdentifier) {
      return false;
    }

    if (!decodedToken.exp || decodedToken.exp <= currentDate) {
      return false;
    }

    return true;
  }

  async #refreshAccessToken(refreshToken: string | null) {
    if (!refreshToken) {
      return;
    }

    try {
      const response = await fetch(this.#tokenUri, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          grant_type: 'refresh_token',
          refresh_token: refreshToken,
          audience: this.#audience,
          client_id: this.#clientId,
          scope: this.#scopes.join(' '),
        }),
      });

      if (!response.ok) {
        console.error('Error refreshing access token', response.statusText);
        return null;
      }

      const data = await response.json();
      this.#accessToken = data.access_token;
      this.#refreshToken = data.refresh_token;
      this.#idToken = data.id_token;
      return data.access_token;
    } catch (error) {
      if (!navigator.onLine) {
        throw new Error('No internet connection. Please check your network.', { cause: error });
      }
      console.error('Error refreshing access token', error);
    }

    return null;
  }

  async #exchangeCodeForToken(code: string) {
    if (!code || !this.#codeVerifier) {
      return null;
    }

    try {
      const response = await fetch(this.#tokenUri, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          grant_type: 'authorization_code',
          client_id: this.#clientId,
          code: code,
          redirect_uri: new URL(window.location.href).origin,
          code_verifier: this.#codeVerifier,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Error: ${response.status} - ${errorBody}`);
      }

      const data = await response.json();
      this.#accessToken = data.access_token;
      this.#refreshToken = data.refresh_token;
      this.#idToken = data.id_token;

      // Clean up
      this.#codeVerifier = null;

      return data.access_token;
    } catch (error) {
      if (!navigator.onLine) {
        throw new Error('No internet connection. Please check your network.', { cause: error });
      }
      console.error('Token exchange failed', error);
      throw new Error('Token exchange failed', { cause: error });
    }
  }

  #generateRandomString(length: number) {
    const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
    let result = '';
    const randomValues = new Uint32Array(length);
    window.crypto.getRandomValues(randomValues);
    for (let i = 0; i < length; i++) {
      result += charset[randomValues[i] % charset.length];
    }
    return result;
  }

  // Hash the verifier to create the Challenge (SHA-256)
  async #generateCodeChallenge(verifier: string) {
    const encoder = new TextEncoder();
    const data = encoder.encode(verifier);
    const digest = await window.crypto.subtle.digest('SHA-256', data);

    // Convert digest to Base64URL format
    return btoa(String.fromCharCode(...new Uint8Array(digest)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }
}
