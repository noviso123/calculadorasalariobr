import React, { useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';

const CONSENT_KEY = 'cookie_consent_2026_v2';
const CONSENT_EVENT = 'cookie-consent-change';

const subscribeConsent = (callback: () => void) => {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener(CONSENT_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(CONSENT_EVENT, callback);
  };
};

const getClientSnapshot = (): boolean => {
  try {
    return Boolean(localStorage.getItem(CONSENT_KEY));
  } catch {
    return true;
  }
};

const getServerSnapshot = (): boolean => true;

const updateGoogleConsent = (choice: 'granted' | 'denied') => {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        ad_storage: choice,
        ad_user_data: choice,
        ad_personalization: choice,
        analytics_storage: choice,
      });
    }
    localStorage.setItem(CONSENT_KEY, choice);
    window.dispatchEvent(new Event(CONSENT_EVENT));
  } catch {
    // Ignore storage errors in restricted environments
  }
};

const CookieConsent: React.FC = () => {
  const hasConsented = useSyncExternalStore(subscribeConsent, getClientSnapshot, getServerSnapshot);

  if (hasConsented) return null;

  return (
    <aside
      aria-label="Preferências de cookies e privacidade"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-md z-40 animate-fade-in-up"
    >
      <div className="bg-slate-900/95 backdrop-blur-xl text-white rounded-2xl border border-slate-700/80 shadow-2xl p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="bg-slate-800 p-2 rounded-xl text-amber-400 shrink-0 border border-slate-700 mt-0.5">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a10 10 0 1 0 10 10 4.3 4.3 0 0 1-5-5 4.3 4.3 0 0 1-5-5 10 10 0 0 0-4 4 4.3 4.3 0 0 1-5-5" />
              <path d="M8.5 7A1.5 1.5 0 0 1 7 5.5" />
              <path d="M11 12.5a1.5 1.5 0 0 1-3 0" />
              <path d="M16 16.5a1.5 1.5 0 0 1-3 0" />
            </svg>
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-sm text-white">Privacidade e Cookies (LGPD)</h4>
            <p className="text-xs text-slate-300 leading-relaxed mt-1">
              Usamos cookies para anúncios e métricas de desempenho. Leia nossa{' '}
              <Link to="/politica-privacidade" className="text-blue-400 hover:text-blue-300 underline font-semibold">
                Política de Privacidade
              </Link>.
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              <button
                type="button"
                onClick={() => updateGoogleConsent('granted')}
                className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all active:scale-95"
              >
                Aceitar Cookies
              </button>
              <button
                type="button"
                onClick={() => updateGoogleConsent('denied')}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-2 px-4 rounded-xl text-xs border border-slate-700 transition-all active:scale-95"
              >
                Apenas Essenciais
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export default CookieConsent;
