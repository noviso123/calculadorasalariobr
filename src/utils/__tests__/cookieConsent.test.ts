import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  acceptAllCookies,
  clearAllLocalUserData,
  CONSENT_POLICY_VERSION,
  CONSENT_STORAGE_KEY,
  isAnalyticsAllowed,
  LEGACY_CONSENT_KEY,
  LOCAL_USER_DATA_KEYS,
  readCookieConsent,
  rejectNonEssentialCookies,
  saveCookieConsent,
} from '../cookieConsent';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
}

describe('cookieConsent utility (LGPD + Google Consent Mode v2)', () => {
  const originalWindow = globalThis.window;

  beforeEach(() => {
    const localStorage = createMemoryStorage();
    const listeners = new Map<string, Set<EventListener>>();
    const mockWindow = {
      localStorage,
      gtag: vi.fn(),
      addEventListener: (type: string, cb: EventListener) => {
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type)!.add(cb);
      },
      removeEventListener: (type: string, cb: EventListener) => {
        listeners.get(type)?.delete(cb);
      },
      dispatchEvent: (event: Event) => {
        listeners.get(event.type)?.forEach((cb) => cb(event));
        return true;
      },
    };
    Object.defineProperty(globalThis, 'window', {
      value: mockWindow,
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(globalThis, 'window', {
      value: originalWindow,
      configurable: true,
      writable: true,
    });
  });

  it('returns null when no consent was recorded yet and blocks analytics until explicitly granted', () => {
    expect(readCookieConsent()).toBeNull();
    expect(isAnalyticsAllowed()).toBe(false);
  });

  it('treats consent saved under an older policy version as no consent (re-prompt on policy update)', () => {
    const stale = {
      version: '2026.3',
      updatedAt: new Date().toISOString(),
      necessary: true,
      analytics: true,
      advertising: true,
      personalization: true,
    };
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(stale));

    expect(readCookieConsent()).toBeNull();
    expect(isAnalyticsAllowed()).toBe(false);
    // O registro desatualizado é apagado para que os leitores diretos de
    // localStorage (Consent Mode e AdSense em index.html) também o ignorem.
    expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).toBeNull();
  });

  it('keeps consent saved under the current policy version', () => {
    const current = {
      version: CONSENT_POLICY_VERSION,
      updatedAt: new Date().toISOString(),
      necessary: true,
      analytics: true,
      advertising: true,
      personalization: true,
    };
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(current));

    const saved = readCookieConsent();
    expect(saved).not.toBeNull();
    expect(saved?.version).toBe(CONSENT_POLICY_VERSION);
    expect(isAnalyticsAllowed()).toBe(true);
    expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).not.toBeNull();
  });

  it('migrates legacy v2 consent keys to structured v3 state', () => {
    window.localStorage.setItem(LEGACY_CONSENT_KEY, 'denied');
    const migrated = readCookieConsent();
    expect(migrated).not.toBeNull();
    expect(migrated?.version).toBe(CONSENT_POLICY_VERSION);
    expect(migrated?.necessary).toBe(true);
    expect(migrated?.analytics).toBe(false);
    expect(migrated?.advertising).toBe(false);
    expect(migrated?.personalization).toBe(false);
    expect(window.localStorage.getItem(LEGACY_CONSENT_KEY)).toBeNull();
    expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).not.toBeNull();
  });

  it('saves granular consent, enforces personalization=false when advertising=false, and updates gtag', () => {
    const state = saveCookieConsent({
      analytics: true,
      advertising: false,
      personalization: true,
    });

    expect(state.necessary).toBe(true);
    expect(state.analytics).toBe(true);
    expect(state.advertising).toBe(false);
    expect(state.personalization).toBe(false);
    expect(isAnalyticsAllowed()).toBe(true);

    expect(window.gtag).toHaveBeenCalledWith('consent', 'update', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'granted',
      functionality_storage: 'granted',
      security_storage: 'granted',
    });
    expect(window.gtag).toHaveBeenCalledWith('set', 'ads_data_redaction', true);
  });

  it('supports acceptAllCookies and rejectNonEssentialCookies helpers', () => {
    const accepted = acceptAllCookies();
    expect(accepted.analytics).toBe(true);
    expect(accepted.advertising).toBe(true);
    expect(accepted.personalization).toBe(true);
    expect(isAnalyticsAllowed()).toBe(true);
    expect(window.gtag).toHaveBeenCalledWith('set', 'ads_data_redaction', false);

    const rejected = rejectNonEssentialCookies();
    expect(rejected.analytics).toBe(false);
    expect(rejected.advertising).toBe(false);
    expect(rejected.personalization).toBe(false);
    expect(isAnalyticsAllowed()).toBe(false);
  });

  it('clears all local user data keys while preserving cookie consent record', () => {
    acceptAllCookies();
    LOCAL_USER_DATA_KEYS.forEach((key) => window.localStorage.setItem(key, 'sample'));

    const removed = clearAllLocalUserData();
    expect(removed).toBe(LOCAL_USER_DATA_KEYS.length);
    LOCAL_USER_DATA_KEYS.forEach((key) => {
      expect(window.localStorage.getItem(key)).toBeNull();
    });
    expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).not.toBeNull();
  });
});
