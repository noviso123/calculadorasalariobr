import React, { useSyncExternalStore } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import App from './App';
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
  ReactDOM.hydrateRoot(container, appTree);
} else {
  ReactDOM.createRoot(container).render(appTree);
}
