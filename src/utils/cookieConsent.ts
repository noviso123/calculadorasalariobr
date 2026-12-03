export const CONSENT_STORAGE_KEY = 'cookie_consent_2026_v4';
export const LEGACY_CONSENT_KEY = 'cookie_consent_2026_v2';
export const CONSENT_POLICY_VERSION = '2026.3';
export const CONSENT_CHANGE_EVENT = 'cookie-consent-change';
export const OPEN_COOKIE_MODAL_EVENT = 'open-cookie-preferences';

export const LOCAL_USER_DATA_KEYS = [
  'calc_salario_br_saved_gross',
  'calc_salario_br_history_v1',
  'custom_holidays_br_v1',
] as const;

export interface CookiePreferencesInput {
  analytics: boolean;
  advertising: boolean;
  personalization: boolean;
}

export interface CookieConsentState {
  version: string;
  updatedAt: string;
  necessary: true;
  analytics: boolean;
  advertising: boolean;
  personalization: boolean;
}

function safeParseConsent(raw: string | null): CookieConsentState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof parsed.analytics === 'boolean' &&
      typeof parsed.advertising === 'boolean' &&
      typeof parsed.personalization === 'boolean'
    ) {
      return {
        version: typeof parsed.version === 'string' ? parsed.version : CONSENT_POLICY_VERSION,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
        necessary: true,
        analytics: parsed.analytics,
        advertising: parsed.advertising,
        personalization: parsed.advertising ? parsed.personalization : false,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function readCookieConsent(): CookieConsentState | null {
  if (typeof window === 'undefined') return null;
  try {
    const current = safeParseConsent(window.localStorage.getItem(CONSENT_STORAGE_KEY));
    if (current) return current;

    const legacy = window.localStorage.getItem(LEGACY_CONSENT_KEY);
    if (legacy === 'granted' || legacy === 'denied') {
      const granted = legacy === 'granted';
      const migrated: CookieConsentState = {
        version: CONSENT_POLICY_VERSION,
        updatedAt: new Date().toISOString(),
        necessary: true,
        analytics: granted,
        advertising: granted,
        personalization: granted,
      };
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(migrated));
      window.localStorage.removeItem(LEGACY_CONSENT_KEY);
      return migrated;
    }

    return null;
  } catch {
    return null;
  }
}

export function readCookieConsentSerialized(): string {
  if (typeof window === 'undefined') return 'ssr';
  const parsed = readCookieConsent();
  if (!parsed) return '';
  return JSON.stringify(parsed);
}

export function saveCookieConsent(prefs: CookiePreferencesInput): CookieConsentState {
  const sanitizedPersonalization = prefs.advertising ? Boolean(prefs.personalization) : false;
  const state: CookieConsentState = {
    version: CONSENT_POLICY_VERSION,
    updatedAt: new Date().toISOString(),
    necessary: true,
    analytics: Boolean(prefs.analytics),
    advertising: Boolean(prefs.advertising),
    personalization: sanitizedPersonalization,
  };

  if (typeof window !== 'undefined') {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('consent', 'update', {
          ad_storage: state.advertising ? 'granted' : 'denied',
          ad_user_data: state.advertising ? 'granted' : 'denied',
          ad_personalization: state.personalization ? 'granted' : 'denied',
          analytics_storage: state.analytics ? 'granted' : 'denied',
          functionality_storage: 'granted',
          security_storage: 'granted',
        });
        window.gtag('set', 'ads_data_redaction', !state.advertising);
      }
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(state));
      window.localStorage.removeItem(LEGACY_CONSENT_KEY);
      window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  return state;
}

export function acceptAllCookies(): CookieConsentState {
  return saveCookieConsent({
    analytics: true,
    advertising: true,
    personalization: true,
  });
}

export function rejectNonEssentialCookies(): CookieConsentState {
  return saveCookieConsent({
    analytics: false,
    advertising: false,
    personalization: false,
  });
}

export function openCookiePreferencesModal(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(OPEN_COOKIE_MODAL_EVENT));
}

export function clearAllLocalUserData(): number {
  if (typeof window === 'undefined') return 0;
  let removed = 0;
  try {
    for (const key of LOCAL_USER_DATA_KEYS) {
      if (window.localStorage.getItem(key) !== null) {
        window.localStorage.removeItem(key);
        removed += 1;
      }
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
  return removed;
}

export function subscribeCookieConsent(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener(CONSENT_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(CONSENT_CHANGE_EVENT, callback);
  };
}

export function isAnalyticsAllowed(): boolean {
  if (typeof window === 'undefined') return false;
  const saved = readCookieConsent();
  if (!saved) return false;
  return saved.analytics;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}
