// Google Analytics 4 + Google Tag Manager — carregamento SOMENTE após
// consentimento de "Desempenho e Análise" (categoria `analytics`).
//
// REGRA DURA: sem consentimento, NENHUM script do Google Analytics/GTM
// pode ser carregado. O carregador verifica `isAnalyticsAllowed()` (que
// lê o consentimento vigente em `cookie_consent_2026_v4` e exige a versão
// atual da política) ANTES de injetar qualquer <script>; sem aceite,
// nada é injetado e nenhuma requisição ao Google Analytics/GTM é feita.
// É o mesmo padrão do carregador do AdSense em index.html (que usa a
// categoria `advertising`) e do ConsentAwareTelemetry (Vercel Analytics).
//
// PONTO ÚNICO DE CONFIGURAÇÃO: os IDs abaixo (reais, desde 09/12/2026).
// GA4 — propriedade "Calculadora Salário BR" (Property ID 568650290,
// fuso America/Sao_Paulo, moeda BRL, stream
// https://calculadorasalariobr.vercel.app/).
// GTM — contêiner "Calculadora Salário BR", plataforma Web.
// ATENÇÃO: o ID GTM-TDFRKGBH que apareceu no diálogo do Google Tag do
// Analytics NÃO é o contêiner — nunca usá-lo como Container ID.
// O contêiner GTM-57T5PGBQ está VAZIO (sem tags): o GA4 roda via gtag.js
// direto. NÃO criar uma tag GA4 dentro do GTM sem antes remover o gtag.js
// direto — as duas vias juntas contariam cada pageview 2 vezes.
// Os placeholders continuam definidos abaixo só para o teste que trava a
// rejeição de IDs inválidos; o carregador só aceita IDs no formato real.
//
// OBSERVAÇÃO HONESTA SOBRE VERIFICAÇÃO NO SEARCH CONSOLE: os métodos de
// verificação por GA/GTM do Search Console procuram os snippets na página
// servida; como aqui os scripts só existem após o consentimento do
// visitante, o rastreador do Google (que não consente) pode não detectá-los
// e os métodos podem não passar. O método confiável de verificação da
// propriedade nova continua sendo a tag HTML (index.html) + o arquivo
// googleece890db623bd239.html. O carregamento por consentimento não é
// negociável (LGPD + ordem do dono); a verificação por GA/GTM é secundária.
import { isAnalyticsAllowed } from './cookieConsent';

/** Measurement ID da propriedade GA4 "Calculadora Salário BR". */
export const GA_MEASUREMENT_ID = 'G-9DQVPZC211';
/** Container ID do Google Tag Manager "Calculadora Salário BR" (Web). */
export const GTM_CONTAINER_ID = 'GTM-57T5PGBQ';

export const GA_MEASUREMENT_ID_PLACEHOLDER = 'G-XXXXXXXXXX';
export const GTM_CONTAINER_ID_PLACEHOLDER = 'GTM-XXXXXXX';

export const GA_SCRIPT_ID = 'ga4-script';
export const GTM_SCRIPT_ID = 'gtm-script';

/** true quando o ID do GA4 é real (não placeholder e no formato G-...). */
export function isGaConfigured(gaId: string = GA_MEASUREMENT_ID): boolean {
  return gaId !== GA_MEASUREMENT_ID_PLACEHOLDER && /^G-[A-Z0-9]{6,}$/.test(gaId);
}

/** true quando o ID do GTM é real (não placeholder e no formato GTM-...). */
export function isGtmConfigured(gtmId: string = GTM_CONTAINER_ID): boolean {
  return gtmId !== GTM_CONTAINER_ID_PLACEHOLDER && /^GTM-[A-Z0-9]{6,}$/.test(gtmId);
}

export function gaScriptUrl(gaId: string): string {
  return `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
}

export function gtmScriptUrl(gtmId: string): string {
  return `https://www.googletagmanager.com/gtm.js?id=${gtmId}`;
}

export interface GoogleAnalyticsIds {
  gaId?: string;
  gtmId?: string;
}

export interface GoogleAnalyticsLoadResult {
  gaLoaded: boolean;
  gtmLoaded: boolean;
}

function getDocument(): Document | null {
  const doc = (globalThis as unknown as { document?: Document }).document;
  return doc ?? null;
}

function getWindow(): (Window & { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] }) | null {
  const win = (globalThis as unknown as { window?: Window }).window;
  return (win as (Window & { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] }) | undefined) ?? null;
}

function injectScript(doc: Document, id: string, src: string): boolean {
  if (doc.getElementById(id)) return false;
  const script = doc.createElement('script');
  script.id = id;
  script.async = true;
  script.src = src;
  doc.head.appendChild(script);
  return true;
}

/**
 * Injeta gtag.js (GA4) e/ou gtm.js (GTM) SOMENTE se houver consentimento
 * de analytics vigente E os IDs forem reais. Sem consentimento, retorna
 * { gaLoaded: false, gtmLoaded: false } sem tocar no DOM. Idempotente:
 * chamar de novo não duplica as tags.
 */
export function loadGoogleAnalytics(ids: GoogleAnalyticsIds = {}): GoogleAnalyticsLoadResult {
  const result: GoogleAnalyticsLoadResult = { gaLoaded: false, gtmLoaded: false };
  if (typeof window === 'undefined') return result;
  if (!isAnalyticsAllowed()) return result;
  const doc = getDocument();
  if (!doc || !doc.head) return result;
  const win = getWindow();

  const gaId = ids.gaId ?? GA_MEASUREMENT_ID;
  const gtmId = ids.gtmId ?? GTM_CONTAINER_ID;

  if (isGaConfigured(gaId)) {
    result.gaLoaded = injectScript(doc, GA_SCRIPT_ID, gaScriptUrl(gaId));
    if (result.gaLoaded && win && typeof win.gtag === 'function') {
      win.gtag('js', new Date());
      win.gtag('config', gaId);
    }
  }

  if (isGtmConfigured(gtmId)) {
    result.gtmLoaded = injectScript(doc, GTM_SCRIPT_ID, gtmScriptUrl(gtmId));
    if (result.gtmLoaded && win && Array.isArray(win.dataLayer)) {
      win.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    }
  }

  return result;
}
