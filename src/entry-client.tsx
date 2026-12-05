import React, { useSyncExternalStore } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import App, { preloadViewForPath } from './App';
import { isAnalyticsAllowed, subscribeCookieConsent } from './utils/cookieConsent';
import './index.css';

const ConsentAwareTelemetry: React.FC = () => {
  const analyticsAllowed = useSyncExternalStore(
    subscribeCookieConsent,
    isAnalyticsAllowed,
    () => false
  );

  if (!analyticsAllowed) return null;

  return (
    <>
      <Analytics />
      <SpeedInsights />
    </>
  );
};

const container = document.getElementById('root');
if (!container) throw new Error('Root element not found');

const hasStaticContent = container.hasChildNodes();

const appTree = (
  <React.StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <App />
        <ConsentAwareTelemetry />
      </BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>
);

if (hasStaticContent) {
  // Pré-carrega o chunk lazy da view da rota atual antes de hidratar, para a
  // hidratação encontrar o componente já resolvido (sem fallback e sem
  // mismatch com o HTML estático). Se falhar ou demorar, a hidratação segue
  // normalmente e o React resolve o chunk via Suspense.
  try {
    await Promise.race([
      preloadViewForPath(window.location.pathname) ?? Promise.resolve(),
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ]);
  } catch {
    // segue para a hidratação; o Suspense resolve o chunk depois
  }
  ReactDOM.hydrateRoot(container, appTree);
} else {
  ReactDOM.createRoot(container).render(appTree);
}
