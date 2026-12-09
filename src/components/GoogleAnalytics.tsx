// Google Analytics 4 + Google Tag Manager, carregados SOMENTE após
// consentimento de "Desempenho e Análise" — mesmo padrão do
// ConsentAwareTelemetry (Vercel Analytics): o componente só age quando
// `isAnalyticsAllowed()` é verdadeiro e reage a mudanças de consentimento
// (o `useSyncExternalStore` assina `cookie-consent-change` / `storage`).
// Sem consentimento, `loadGoogleAnalytics()` não injeta nada.
import React, { useEffect, useSyncExternalStore } from 'react';
import { isAnalyticsAllowed, subscribeCookieConsent } from '../utils/cookieConsent';
import { loadGoogleAnalytics } from '../utils/googleAnalytics';

const GoogleAnalytics: React.FC = () => {
  const analyticsAllowed = useSyncExternalStore(
    subscribeCookieConsent,
    isAnalyticsAllowed,
    () => false,
  );

  useEffect(() => {
    if (analyticsAllowed) loadGoogleAnalytics();
  }, [analyticsAllowed]);

  return null;
};

export default GoogleAnalytics;
