import React, { useSyncExternalStore } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import App, { preloadViewForPath } from './App';
import { isAnalyticsAllowed, subscribeCookieConsent } from './utils/cookieConsent';
import GoogleAnalytics from './components/GoogleAnalytics';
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

// Prefetch da rota ao sinalizar intenção de navegar: passar o mouse, focar
// (teclado) ou tocar num link interno baixa o chunk lazy da rota de destino
// antes do clique, de modo que a navegação client-side não precise esperar
// o download (o Suspense exibiria o esqueleto nesse intervalo). Best-effort:
// sem efeito em rotas estáticas (ex.: home) ou sem loader registrado, não
// dispara em modo economia de dados e nunca bloqueia a navegação.
function installRoutePrefetch(): void {
  const prefetched = new Set<string>();
  const prefetchForHref = (href: string | null): void => {
    if (!href || !href.startsWith('/') || href.startsWith('//')) return;
    const path = href.split(/[?#]/)[0] || '/';
    if (prefetched.has(path)) return;
    prefetched.add(path);
    try {
      const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      if (connection?.saveData) return;
      void preloadViewForPath(path);
    } catch {
      // prefetch é best-effort; a navegação segue normalmente sem ele
    }
  };
  const fromEvent = (event: Event): void => {
    const target = event.target as HTMLElement | null;
    const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (anchor) prefetchForHref(anchor.getAttribute('href'));
  };
  document.addEventListener('mouseover', fromEvent, { passive: true });
  document.addEventListener('focusin', fromEvent, { passive: true });
  document.addEventListener('touchstart', fromEvent, { passive: true });
}

const hasStaticContent = container.hasChildNodes();

const appTree = (
  <React.StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <App />
        <ConsentAwareTelemetry />
        <GoogleAnalytics />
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
installRoutePrefetch();
