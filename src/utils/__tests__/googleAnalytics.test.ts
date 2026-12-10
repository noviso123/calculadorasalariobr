// Google Analytics 4 + Google Tag Manager — carregamento condicionado ao
// consentimento de "Desempenho e Análise" (adendo 09/12/2026).
// Regras travadas aqui:
//  1. Sem consentimento de analytics (ou com consentimento de versão antiga
//     da política), NENHUM script GA/GTM é carregado.
//  2. Com consentimento vigente + IDs reais, gtag.js e gtm.js são injetados
//     com os IDs configurados (G-9DQVPZC211 e GTM-57T5PGBQ; o teste usa
//     também IDs de teste para isolar a lógica do carregador).
//  3. IDs placeholders/inválidos são rejeitados: nada é carregado mesmo
//     com consentimento (nunca publicar IDs inventados).
//  4. Versão da política 2026.5 coerente nos 3 lugares (util + 2 literais
//     em index.html) e textos legais informando a coleta GA/GTM.
// Sem jsdom no repo: window/document são mocks, no padrão de
// cookieConsent.test.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  CONSENT_POLICY_VERSION,
  CONSENT_STORAGE_KEY,
  saveCookieConsent,
} from '../cookieConsent';
import {
  GA_MEASUREMENT_ID,
  GA_MEASUREMENT_ID_PLACEHOLDER,
  GA_SCRIPT_ID,
  GTM_CONTAINER_ID,
  GTM_CONTAINER_ID_PLACEHOLDER,
  GTM_SCRIPT_ID,
  gaScriptUrl,
  gtmScriptUrl,
  isGaConfigured,
  isGtmConfigured,
  loadGoogleAnalytics,
} from '../googleAnalytics';

const ROOT = path.resolve(__dirname, '../../..');
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const TEST_GA_ID = 'G-TEST1234';
const TEST_GTM_ID = 'GTM-TEST12';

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

describe('GA4/GTM — configuração (IDs reais)', () => {
  it('os IDs reais estão configurados no ponto único', () => {
    expect(GA_MEASUREMENT_ID).toBe('G-9DQVPZC211');
    expect(GTM_CONTAINER_ID).toBe('GTM-57T5PGBQ');
    expect(isGaConfigured()).toBe(true);
    expect(isGtmConfigured()).toBe(true);
  });

  it('o ID GTM-TDFRKGBH (diálogo do Google Tag) NÃO é o contêiner e nunca é usado', () => {
    expect(GTM_CONTAINER_ID).not.toBe('GTM-TDFRKGBH');
    expect(gtmScriptUrl(GTM_CONTAINER_ID)).not.toContain('TDFRKGBH');
    expect(gaScriptUrl(GA_MEASUREMENT_ID)).not.toContain('TDFRKGBH');
  });

  it('placeholders e formatos inválidos continuam rejeitados', () => {
    expect(isGaConfigured(GA_MEASUREMENT_ID_PLACEHOLDER)).toBe(false);
    expect(isGtmConfigured(GTM_CONTAINER_ID_PLACEHOLDER)).toBe(false);
    expect(isGaConfigured('G-123')).toBe(false);
    expect(isGtmConfigured('GTM-1')).toBe(false);
  });

  it('os builders montam as URLs oficiais do Google com o ID', () => {
    expect(gaScriptUrl(TEST_GA_ID)).toBe(
      'https://www.googletagmanager.com/gtag/js?id=G-TEST1234',
    );
    expect(gtmScriptUrl(TEST_GTM_ID)).toBe(
      'https://www.googletagmanager.com/gtm.js?id=GTM-TEST12',
    );
    expect(isGaConfigured(TEST_GA_ID)).toBe(true);
    expect(isGtmConfigured(TEST_GTM_ID)).toBe(true);
    expect(isGaConfigured('G-123')).toBe(false);
    expect(isGtmConfigured('GTM-1')).toBe(false);
  });
});

describe('GA4/GTM — carregamento condicionado ao consentimento', () => {
  const originalWindow = globalThis.window;
  const originalDocument = (globalThis as unknown as { document?: unknown }).document;
  // Mock tipado (sem jsdom): os 5 `any` aqui geravam warnings de lint.
  type MockScriptEl = {
    id?: string;
    src?: string;
    async?: boolean;
    setAttribute: (_k: string, _v: string) => void;
  };
  let mockWindow: {
    localStorage: ReturnType<typeof createMemoryStorage>;
    gtag: ReturnType<typeof vi.fn>;
    dataLayer: unknown[];
    addEventListener: (type: string, cb: EventListener) => void;
    removeEventListener: (type: string, cb: EventListener) => void;
    dispatchEvent: (event: Event) => boolean;
  };
  let mockDocument: {
    getElementById: (id: string) => MockScriptEl | null;
    createElement: (_tag: string) => MockScriptEl;
    head: { appendChild: (el: MockScriptEl) => void };
  };
  let appended: MockScriptEl[];

  beforeEach(() => {
    appended = [];
    const elements = new Map<string, MockScriptEl>();
    mockDocument = {
      getElementById: (id: string) => elements.get(id) ?? null,
      createElement: (_tag: string) => ({
        setAttribute: (_k: string, _v: string) => {},
      }),
      head: {
        appendChild: (el: MockScriptEl) => {
          appended.push(el);
          if (el.id) elements.set(el.id, el);
        },
      },
    };
    const listeners = new Map<string, Set<EventListener>>();
    mockWindow = {
      localStorage: createMemoryStorage(),
      gtag: vi.fn(),
      dataLayer: [] as unknown[],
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
    Object.defineProperty(globalThis, 'window', { value: mockWindow, configurable: true, writable: true });
    Object.defineProperty(globalThis, 'document', { value: mockDocument, configurable: true, writable: true });
  });

  afterEach(() => {
    Object.defineProperty(globalThis, 'window', { value: originalWindow, configurable: true, writable: true });
    if (originalDocument === undefined) {
      delete (globalThis as unknown as { document?: unknown }).document;
    } else {
      Object.defineProperty(globalThis, 'document', { value: originalDocument, configurable: true, writable: true });
    }
  });

  const grantAnalytics = () =>
    saveCookieConsent({ analytics: true, advertising: false, personalization: false });

  it('sem consentimento: nenhum script GA/GTM é carregado', () => {
    const r = loadGoogleAnalytics({ gaId: TEST_GA_ID, gtmId: TEST_GTM_ID });
    expect(r).toEqual({ gaLoaded: false, gtmLoaded: false });
    expect(appended).toHaveLength(0);
    expect(mockWindow.gtag).not.toHaveBeenCalled();
    expect(mockWindow.dataLayer).toHaveLength(0);
  });

  it('com analytics recusado: nenhum script é carregado', () => {
    saveCookieConsent({ analytics: false, advertising: false, personalization: false });
    const r = loadGoogleAnalytics({ gaId: TEST_GA_ID, gtmId: TEST_GTM_ID });
    expect(r).toEqual({ gaLoaded: false, gtmLoaded: false });
    expect(appended).toHaveLength(0);
  });

  it('com consentimento de versão antiga (2026.4): nada é carregado (versão invalidada)', () => {
    mockWindow.localStorage.setItem(
      CONSENT_STORAGE_KEY,
      JSON.stringify({
        version: '2026.4',
        updatedAt: new Date().toISOString(),
        necessary: true,
        analytics: true,
        advertising: false,
        personalization: false,
      }),
    );
    const r = loadGoogleAnalytics({ gaId: TEST_GA_ID, gtmId: TEST_GTM_ID });
    expect(r).toEqual({ gaLoaded: false, gtmLoaded: false });
    expect(appended).toHaveLength(0);
  });

  it('com consentimento vigente + IDs reais: injeta gtag.js e gtm.js com os IDs', () => {
    grantAnalytics();
    const r = loadGoogleAnalytics({ gaId: TEST_GA_ID, gtmId: TEST_GTM_ID });
    expect(r).toEqual({ gaLoaded: true, gtmLoaded: true });
    expect(appended).toHaveLength(2);
    const ga = appended.find((el) => el.id === GA_SCRIPT_ID)!;
    const gtm = appended.find((el) => el.id === GTM_SCRIPT_ID)!;
    expect(ga.src).toBe(gaScriptUrl(TEST_GA_ID));
    expect(ga.async).toBe(true);
    expect(gtm.src).toBe(gtmScriptUrl(TEST_GTM_ID));
    expect(gtm.async).toBe(true);
    expect(mockWindow.gtag).toHaveBeenCalledWith('js', expect.any(Date));
    expect(mockWindow.gtag).toHaveBeenCalledWith('config', TEST_GA_ID);
    expect(mockWindow.dataLayer).toHaveLength(1);
    expect(mockWindow.dataLayer[0]).toMatchObject({ event: 'gtm.js' });
  });

  it('com consentimento mas IDs placeholders: nada é carregado', () => {
    grantAnalytics();
    const r = loadGoogleAnalytics({
      gaId: GA_MEASUREMENT_ID_PLACEHOLDER,
      gtmId: GTM_CONTAINER_ID_PLACEHOLDER,
    });
    expect(r).toEqual({ gaLoaded: false, gtmLoaded: false });
    expect(appended).toHaveLength(0);
  });

  it('com consentimento e IDs reais (padrão): injeta gtag.js e gtm.js', () => {
    grantAnalytics();
    const r = loadGoogleAnalytics();
    expect(r).toEqual({ gaLoaded: true, gtmLoaded: true });
    expect(appended.map((el) => el.src)).toEqual([
      gaScriptUrl('G-9DQVPZC211'),
      gtmScriptUrl('GTM-57T5PGBQ'),
    ]);
    expect(mockWindow.gtag).toHaveBeenCalledWith('config', 'G-9DQVPZC211');
  });

  it('segunda chamada não duplica as tags nem reconfigura', () => {
    grantAnalytics();
    loadGoogleAnalytics({ gaId: TEST_GA_ID, gtmId: TEST_GTM_ID });
    const callsBefore = mockWindow.gtag.mock.calls.length;
    const r = loadGoogleAnalytics({ gaId: TEST_GA_ID, gtmId: TEST_GTM_ID });
    expect(r).toEqual({ gaLoaded: false, gtmLoaded: false });
    expect(appended).toHaveLength(2);
    expect(mockWindow.gtag.mock.calls.length).toBe(callsBefore);
  });
});

describe('GA4/GTM — versão da política e textos legais', () => {
  it('CONSENT_POLICY_VERSION é 2026.5', () => {
    expect(CONSENT_POLICY_VERSION).toBe('2026.5');
  });

  it('index.html espelha 2026.5 nos 2 literais (Consent Mode e AdSense) e não tem 2026.4', () => {
    const html = read('index.html');
    expect(html.match(/parsed\.version === '2026\.5'/g)?.length).toBe(2);
    expect(html).not.toContain("'2026.4'");
  });

  it('o modal de consentimento informa GA4/GTM na categoria de analytics', () => {
    const modal = read('src/components/CookieConsent.tsx');
    expect(modal).toContain('Google Analytics 4');
    expect(modal).toContain('Google Tag Manager');
  });

  it('a Política de Cookies inventaria GA4 e GTM e cita a versão vigente', () => {
    const policy = read('src/components/views/CookiesPolicyView.tsx');
    expect(policy).toContain('Google Analytics 4 (Google LLC)');
    expect(policy).toContain('Google Tag Manager');
    expect(policy).toContain('Versão vigente desta política: 2026.5');
    expect(policy).toContain('consentimentos dados em versões anteriores deixam de valer');
  });

  it('a Política de Privacidade informa a coleta pelo GA4/GTM', () => {
    const privacy = read('src/components/views/PrivacyView.tsx');
    expect(privacy).toContain('Google Analytics 4');
    expect(privacy).toContain('Google Tag Manager');
    expect(privacy).toContain('só são carregados após o aceite de "Desempenho e Análise"');
  });

  it('a Política de Privacidade fixa em 5 anos a retenção de e-mails LGPD (GAP-06, decisão do dono 10/12/2026)', () => {
    const privacy = read('src/components/views/PrivacyView.tsx');
    expect(privacy).toContain(
      'serão mantidos por até 5 (cinco) anos para atender à solicitação e comprovar o atendimento, e depois eliminados',
    );
    expect(privacy).not.toContain('apenas pelo tempo necessário para atender à solicitação');
    expect(privacy).not.toContain('por até 1 (um) ano');
  });

  it('o componente é montado no entry-client e condiciona ao consentimento', () => {
    const entry = read('src/entry-client.tsx');
    expect(entry).toContain('<GoogleAnalytics />');
    const component = read('src/components/GoogleAnalytics.tsx');
    expect(component).toContain('isAnalyticsAllowed');
    expect(component).toContain('loadGoogleAnalytics');
  });
});
