import axios from 'axios';

// ─── Config ────────────────────────────────────────────────────────────────────
const CLIENT_ID    = import.meta.env.VITE_CLIENT_ID || 'f8VJ2UAbdFFEKRW1pkO1rFiA';
const PASS_KEY     = import.meta.env.VITE_PASS_KEY  || 'QC62FQKXT2DQTO43LMWH5A44UKVPQ7LK5Y6HVHRQ3XTIKLDTB6HA';

// Redirect URI — must exactly match what's registered in Authentik
const REDIRECT_URI = 'http://localhost:5173/redirected';

// All auth calls go through /proxy-auth (Vite proxy → idbi-auth-stage.isupay.in)
// This avoids browser CORS on the token endpoint
const AUTH_PROXY   = '/proxy-auth';
const API_PROXY    = '/proxy-api';
const REPORT_PROXY = '/proxy-report';

const OIDC_BASE    = `${AUTH_PROXY}/application/o/merchant-application`;
const TOKEN_URL    = `${OIDC_BASE}/token/`;
const AUTH_URL     = 'https://idbi-auth-stage.isupay.in/application/o/authorize/'; // browser redirect — no proxy needed

// ─── Token Storage ─────────────────────────────────────────────────────────────
export const tokenStore = {
  get:          () => { try { return JSON.parse(localStorage.getItem('idbi_tokens') || 'null');  } catch { return null; } },
  set:          (t) => localStorage.setItem('idbi_tokens',  JSON.stringify(t)),
  clear:        ()  => localStorage.removeItem('idbi_tokens'),
  getPayload:   () => { try { return JSON.parse(localStorage.getItem('idbi_payload') || 'null'); } catch { return null; } },
  setPayload:   (p) => localStorage.setItem('idbi_payload', JSON.stringify(p)),
  clearPayload: ()  => localStorage.removeItem('idbi_payload'),
};

// ─── JWT Decode ────────────────────────────────────────────────────────────────
export const decodeJWT = (token) => {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json   = decodeURIComponent(
      atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')
    );
    return JSON.parse(json);
  } catch { return {}; }
};

// ─── PKCE Helpers ──────────────────────────────────────────────────────────────
const randomStr = (bytes = 32) => {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
};

const sha256Base64Url = async (str) => {
  const encoded = new TextEncoder().encode(str);
  const hash    = await crypto.subtle.digest('SHA-256', encoded);
  return btoa(String.fromCharCode(...new Uint8Array(hash)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

// ─── Auth API ──────────────────────────────────────────────────────────────────
export const authApi = {

  /**
   * Step 1 — Build the Authentik authorization URL and redirect the browser.
   * Stores PKCE verifier + state in sessionStorage for the callback to use.
   */
  startLoginRedirect: async () => {
    const verifier   = randomStr(32);
    const challenge  = await sha256Base64Url(verifier);
    const state      = randomStr(16);

    sessionStorage.setItem('pkce_verifier', verifier);
    sessionStorage.setItem('pkce_state',    state);

    const url = new URL(AUTH_URL);
    url.searchParams.set('response_type',          'code');
    url.searchParams.set('client_id',              CLIENT_ID);
    url.searchParams.set('redirect_uri',           REDIRECT_URI);
    url.searchParams.set('scope',                  'openid profile email offline_access');
    url.searchParams.set('state',                  state);
    url.searchParams.set('code_challenge',         challenge);
    url.searchParams.set('code_challenge_method',  'S256');

    // Redirect browser to Authentik login page
    window.location.href = url.toString();
  },

  /**
   * Step 2 — Called on the /redirected page after Authentik sends back ?code=...
   * Exchanges the code for tokens via the Vite-proxied token endpoint.
   */
  handleCallback: async () => {
    const params   = new URLSearchParams(window.location.search);
    const code     = params.get('code');
    const state    = params.get('state');
    const error    = params.get('error');
    const errorDesc = params.get('error_description');

    if (error) throw new Error(errorDesc || error);
    if (!code)  throw new Error('No authorization code returned from Authentik.');

    const savedState = sessionStorage.getItem('pkce_state');
    if (state && savedState && state !== savedState) throw new Error('State mismatch — possible CSRF. Please try logging in again.');

    const verifier = sessionStorage.getItem('pkce_verifier');
    if (!verifier)  throw new Error('PKCE verifier missing. Please try logging in again.');

    // Exchange code → tokens (goes through Vite proxy, no CORS)
    const body = new URLSearchParams({
      grant_type:    'authorization_code',
      client_id:     CLIENT_ID,
      redirect_uri:  REDIRECT_URI,
      code,
      code_verifier: verifier,
    });

    const resp = await axios.post(TOKEN_URL, body, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    // Clean up PKCE session storage
    sessionStorage.removeItem('pkce_verifier');
    sessionStorage.removeItem('pkce_state');

    const tokens = {
      accessToken:               resp.data.access_token,
      refreshToken:              resp.data.refresh_token || null,
      idToken:                   resp.data.id_token      || null,
      accessTokenExpirationDate: new Date(Date.now() + (resp.data.expires_in || 3600) * 1000).toISOString(),
    };
    const payload = decodeJWT(tokens.accessToken);
    tokenStore.set(tokens);
    tokenStore.setPayload(payload);
    return { tokens, payload };
  },

  // ── Token Refresh ────────────────────────────────────────────────────────────
  refreshToken: async () => {
    const tokens = tokenStore.get();
    if (!tokens?.refreshToken) throw new Error('No refresh token available.');
    const body = new URLSearchParams({
      grant_type:    'refresh_token',
      client_id:     CLIENT_ID,
      refresh_token: tokens.refreshToken,
    });
    const resp = await axios.post(TOKEN_URL, body, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    const newTokens = {
      accessToken:               resp.data.access_token,
      refreshToken:              resp.data.refresh_token || tokens.refreshToken,
      idToken:                   resp.data.id_token,
      accessTokenExpirationDate: new Date(Date.now() + resp.data.expires_in * 1000).toISOString(),
    };
    tokenStore.set(newTokens);
    tokenStore.setPayload(decodeJWT(newTokens.accessToken));
    return newTokens.accessToken;
  },

  logout: () => {
    tokenStore.clear();
    tokenStore.clearPayload();
  },

  // ════════════════════════════════════════════════════════════════════════════
  // HARDCODED LOGIN — uncomment & use when you need to bypass Authentik
  // (e.g. Authentik is down, testing without internet, etc.)
  // To activate: replace the login button's onClick with authApi.hardcodedLogin()
  // ════════════════════════════════════════════════════════════════════════════
  /*
  hardcodedLogin: (username, password) => {
    const VALID_USER = '7008533247';
    const VALID_PASS = 'Idbi@2026';
    if (username !== VALID_USER || password !== VALID_PASS) {
      throw new Error('Invalid username or password.');
    }
    const fakeTokens = {
      accessToken:               'hardcoded_access_token',
      refreshToken:              'hardcoded_refresh_token',
      idToken:                   null,
      accessTokenExpirationDate: new Date(Date.now() + 86400 * 1000).toISOString(),
    };
    const payload = {
      user_name:  '7008533247',
      adminName:  'Stebin Ben',
      name:       'Stebin Ben',
      email:      'merchant@idbi.co.in',
      vpa_id:     'pabitra.hota@cbin',
      bankCode:   'IDBI',
    };
    tokenStore.set(fakeTokens);
    tokenStore.setPayload(payload);
    return { tokens: fakeTokens, payload };
  },
  */
};

// ─── Authenticated Axios Instance ─────────────────────────────────────────────
const apiClient = axios.create();

apiClient.interceptors.request.use(async (config) => {
  let tokens = tokenStore.get();
  if (!tokens?.accessToken) return config;
  // Proactive refresh 60 s before expiry
  if (Date.now() > new Date(tokens.accessTokenExpirationDate).getTime() - 60_000) {
    try {
      const fresh = await authApi.refreshToken();
      tokens = { ...tokens, accessToken: fresh };
    } catch {
      authApi.logout();
      window.location.href = '/login';
      return config;
    }
  }
  config.headers['Authorization'] = `Bearer ${tokens.accessToken}`;
  config.headers['pass_key']       = PASS_KEY;
  if (!config.headers['Content-Type']) config.headers['Content-Type'] = 'application/json';
  return config;
});

apiClient.interceptors.response.use(
  res => res,
  err => {
    if (err?.response?.status === 401) {
      authApi.logout();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ─── Merchant / Data APIs ─────────────────────────────────────────────────────
export const merchantApi = {
  fetchById:          (body)      => apiClient.post(`${API_PROXY}/idbi/fetch/fetchById`, body),
  convertQRToBase64:  (qrString)  => apiClient.post(`${API_PROXY}/idbi/merchant/qr_convert_to_base64`, { qrString }),
  fetchAllLanguages:  ()          => apiClient.get(`${API_PROXY}/idbi/isu_soundbox/lang/fetch_language`),
  getCurrentLanguage: (tid)       => apiClient.get(`${API_PROXY}/idbi/isu_soundbox/user_api/current_language/${tid}`),
  updateLanguage:     (tid, lang) => apiClient.post(`${API_PROXY}/idbi/isu_soundbox/lang/update_language`, { tid, update_language: lang }),
  submitReport:       (body)      => apiClient.post(`${REPORT_PROXY}/idbi/sb/reports/querysubmit_user`, body),
  getReportStatus:    (queryId)   => apiClient.get(`${REPORT_PROXY}/idbi/sb/reports/get_report_status/${queryId}`),
};
