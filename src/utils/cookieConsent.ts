export const CONSENT_STORAGE_KEY = 'cookie_consent_2026_v4';
export const LEGACY_CONSENT_KEY = 'cookie_consent_2026_v2';
// Versão vigente da política de cookies. REGRA: toda alteração material
// da política (nova categoria, novo fornecedor, mudança de finalidade ou
// retenção) EXIGE aumentar esta versão. Consentimentos salvos com versão
// diferente são tratados como inexistentes (readCookieConsent retorna
// null e o registro é apagado): o banner reaparece e nada não-essencial
// é ativado até o visitante consentir novamente — inclusive quem já
// tinha aceitado. O Consent Mode e o carregador do AdSense em index.html
// espelham esta versão e devem ser atualizados juntos. O carregador de
// GA4/GTM (googleAnalytics.ts) lê a versão via readCookieConsent().
// Histórico: 2026.5 (09/12/2026) — entrada do Google Analytics 4 e do
// Google Tag Manager na categoria "Desempenho e Análise".
export const CONSENT_POLICY_VERSION = '2026.5';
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
    if (current) {
      // Consentimento dado sob uma versão antiga da política não vale
      // mais: o visitante precisa consentir novamente na versão vigente.
      // O registro é apagado para que os leitores diretos de localStorage
      // (Consent Mode e AdSense em index.html) também o tratem como ausente.
      if (current.version !== CONSENT_POLICY_VERSION) {
        window.localStorage.removeItem(CONSENT_STORAGE_KEY);
        return null;
      }
      return current;
    }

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
