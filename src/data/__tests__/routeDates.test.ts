import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import {
  ROUTE_DATES,
  ROUTES_WITH_LAYOUT_FOOTER_DATE,
  ROUTES_WITH_OWN_WEBPAGE,
  LEVA2_REVIEW_DATE,
  DOCS_REVIEW_DATE,
  formatDateBR,
  getRouteDate,
  getRouteDateForView,
  getRoutePathForView,
  buildRouteWebPageSchema,
} from '../routeDates';
import { GUIDE_ARTICLES } from '../guideArticles';
import { REGISTRY_2026, REGISTRY_2027 } from '../../config/taxParametersRegistry';

const read = (p: string) => fs.readFileSync(p, 'utf-8');

// Leva 2, item 1: data de revisão visível + dateModified nas 91 páginas
// sem data própria (111 rotas − 20 guias, que já têm data no Article JSON-LD).
// Leva 1 tinha 91 rotas e 6 guias; a Leva 2 (item 14) acrescentou 5 guias; a Leva 3 acrescentou mais 5 guias.
const ROUTES_TXT = read('routes.txt').split('\n').map((s) => s.trim()).filter(Boolean);
const GUIDE_ROUTES = new Set(Object.keys(GUIDE_ARTICLES).map((slug) => `/guia/${slug}`));
const EXPECTED_DATED = ROUTES_TXT.filter((r) => !GUIDE_ROUTES.has(r));

describe('routeDates — cobertura das 91 rotas', () => {
  it('routes.txt tem 111 rotas e 20 são guias (já com data própria)', () => {
    expect(ROUTES_TXT.length).toBe(111);
    expect(GUIDE_ROUTES.size).toBe(20);
    expect(EXPECTED_DATED.length).toBe(91);
  });

  it('ROUTE_DATES cobre exatamente as 91 rotas sem data (nem mais, nem menos)', () => {
    const keys = Object.keys(ROUTE_DATES);
    expect(keys.length).toBe(91);
    for (const route of EXPECTED_DATED) {
      expect(ROUTE_DATES[route], `rota sem data: ${route}`).toBeDefined();
    }
    for (const route of keys) {
      expect(EXPECTED_DATED, `rota extra no mapa: ${route}`).toContain(route);
    }
  });

  it('nenhuma rota de guia está no mapa (não duplicar a data dos guias)', () => {
    for (const route of GUIDE_ROUTES) {
      expect(ROUTE_DATES[route]).toBeUndefined();
    }
  });

  it('toda data é ISO válida, entre 2026-12-03 (checkedAt) e 2026-12-09 (documentos 09/12)', () => {
    const dates = Object.values(ROUTE_DATES).map((d) => d.updatedAt);
    expect(new Set(dates).size).toBe(3);
    for (const iso of dates) {
      expect(iso).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const t = Date.parse(`${iso}T00:00:00-03:00`);
      expect(Number.isNaN(t), `data inválida: ${iso}`).toBe(false);
      expect(iso >= '2026-12-03' && iso <= DOCS_REVIEW_DATE, `data fora do intervalo: ${iso}`).toBe(
        true,
      );
    }
    expect(dates.filter((d) => d === '2026-12-03').length).toBe(36);
    expect(dates.filter((d) => d === LEVA2_REVIEW_DATE).length).toBe(52);
    // W2 (revisão 09/12/2026): os 3 documentos revisados em 09/12 — GA/GTM em
    // Privacidade/Cookies e canônico da migração no §8 dos Termos.
    expect(dates.filter((d) => d === DOCS_REVIEW_DATE).length).toBe(3);
  });

  it('toda rota tem fonte não vazia', () => {
    for (const [route, entry] of Object.entries(ROUTE_DATES)) {
      expect(entry.source.trim().length, `fonte vazia: ${route}`).toBeGreaterThan(0);
    }
  });

  it('as datas tributárias são o checkedAt do registry (não um literal solto)', () => {
    expect(ROUTE_DATES['/'].updatedAt).toBe(REGISTRY_2026.inssTable.checkedAt);
    expect(ROUTE_DATES['/seguro-desemprego'].updatedAt).toBe(
      REGISTRY_2026.unemploymentTable.checkedAt,
    );
    expect(ROUTE_DATES['/fgts'].updatedAt).toBe(REGISTRY_2026.fgtsRules.checkedAt);
    expect(ROUTE_DATES['/pis-pasep'].updatedAt).toBe(REGISTRY_2026.pisPasep.checkedAt);
    expect(ROUTE_DATES['/irpf-simulador'].updatedAt).toBe(REGISTRY_2026.irRedutor.checkedAt);
    expect(ROUTE_DATES['/salario-minimo'].updatedAt).toBe(REGISTRY_2026.minimumWage.checkedAt);
    expect(ROUTE_DATES['/salario-minimo-2027'].updatedAt).toBe(
      REGISTRY_2027.minimumWage.checkedAt,
    );
    expect(ROUTE_DATES['/tabela-inss-2027'].updatedAt).toBe(REGISTRY_2027.inssTable.checkedAt);
    expect(ROUTE_DATES['/salario-liquido-2027'].updatedAt).toBe(
      REGISTRY_2027.inssTable.checkedAt,
    );
  });

  it('formatDateBR converte ISO para DD/MM/AAAA', () => {
    expect(formatDateBR('2026-12-03')).toBe('03/12/2026');
    expect(formatDateBR('2026-12-08')).toBe('08/12/2026');
    expect(formatDateBR('não-iso')).toBe('não-iso');
  });
});

describe('routeDates — view → rota (SEOContent)', () => {
  it('as 85 views de CalculatorPage têm data de revisão', () => {
    const app = read('src/App.tsx');
    const views = [...app.matchAll(/<CalculatorPage view="([^"]+)"/g)].map((m) => m[1]);
    expect(views.length).toBe(85);
    expect(new Set(views).size).toBe(85);
    for (const view of views) {
      const path = getRoutePathForView(view);
      expect(ROUTE_DATES[path], `view sem data: ${view} → ${path}`).toBeDefined();
      expect(getRouteDateForView(view)).toBe(ROUTE_DATES[path]);
    }
  });

  it('getRoutePathForView resolve pilares e bandas salariais', () => {
    expect(getRoutePathForView('salary')).toBe('/');
    expect(getRoutePathForView('consigned_portability')).toBe('/portabilidade-consignado');
    expect(getRoutePathForView('employer_cost')).toBe('/custo-funcionario');
    expect(getRoutePathForView('tables')).toBe('/tabela-inss-irrf');
    expect(getRoutePathForView('salario-liquido-5000')).toBe('/salario-liquido/5000');
    // 'salario-liquido-2027' é a página de projeção (rota com hífen), não banda.
    expect(getRoutePathForView('salario-liquido-2027')).toBe('/salario-liquido-2027');
    expect(getRoutePathForView('tabela-inss-2027')).toBe('/tabela-inss-2027');
    expect(getRoutePathForView('porcentagem')).toBe('/porcentagem');
  });

  it('getRouteDate devolve undefined fora do mapa (guias, 404)', () => {
    expect(getRouteDate('/guia/jovem-aprendiz')).toBeUndefined();
    expect(getRouteDate('/rota-inexistente')).toBeUndefined();
  });
});

describe('routeDates — WebPage JSON-LD com dateModified (Layout)', () => {
  it('toda rota datada gera WebPage com dateModified igual à data de revisão (exceto as 3 com bloco próprio)', () => {
    for (const route of EXPECTED_DATED) {
      if (ROUTES_WITH_OWN_WEBPAGE.has(route)) continue;
      const schema = buildRouteWebPageSchema(route);
      expect(schema, `sem schema: ${route}`).not.toBeNull();
      expect(schema?.['@type']).toBe('WebPage');
      expect(schema?.dateModified).toBe(ROUTE_DATES[route].updatedAt);
      expect(schema?.url).toBe(
        route === '/' ? 'https://calculadorasalariobr.vercel.app/' : `https://calculadorasalariobr.vercel.app${route}`,
      );
    }
  });

  it('as 3 rotas com WebPage próprio não geram segundo bloco no Layout, mas têm dateModified na view', () => {
    expect([...ROUTES_WITH_OWN_WEBPAGE].sort()).toEqual([
      '/calendario-trabalhista',
      '/feriados-nacionais',
      '/tabela-inss-irrf',
    ]);
    for (const route of ROUTES_WITH_OWN_WEBPAGE) {
      expect(buildRouteWebPageSchema(route)).toBeNull();
    }
    const ownBlocks: [string, string][] = [
      ['src/components/views/TaxTablesView.tsx', '/tabela-inss-irrf'],
      ['src/components/views/NationalHolidaysView.tsx', '/feriados-nacionais'],
      ['src/components/views/Calendar2027View.tsx', '/calendario-trabalhista'],
    ];
    for (const [file, route] of ownBlocks) {
      const src = read(file);
      expect(src).toContain("getRouteDate('");
      expect(src).toContain(route);
      expect(src).toContain('dateModified');
    }
  });

  it('guias e 404 não geram WebPage aqui (guias já têm Article dateModified)', () => {
    for (const route of GUIDE_ROUTES) {
      expect(buildRouteWebPageSchema(route)).toBeNull();
    }
    expect(buildRouteWebPageSchema('/rota-inexistente')).toBeNull();
  });

  it('o Layout emite o bloco WebPage e a data visível nas rotas sem SEOContent', () => {
    const layout = read('src/components/Layout.tsx');
    expect(layout).toContain('buildRouteWebPageSchema(location.pathname)');
    expect(layout).toContain('{JSON.stringify(routeWebPageSchema)}</script>');
    expect(layout).toContain('ROUTES_WITH_LAYOUT_FOOTER_DATE.has(location.pathname)');
    expect(layout).toContain('Página atualizada em {formatDateBR(routeDate.updatedAt)}');
  });

  it('ROUTES_WITH_LAYOUT_FOOTER_DATE são exatamente as 6 rotas sem SEOContent', () => {
    const expected = new Set([
      '/guias',
      '/sobre',
      '/termos',
      '/contato',
      '/politica-privacidade',
      '/politica-de-cookies',
    ]);
    expect(ROUTES_WITH_LAYOUT_FOOTER_DATE).toEqual(expected);
    for (const route of ROUTES_WITH_LAYOUT_FOOTER_DATE) {
      expect(ROUTE_DATES[route], `rota do rodapé sem data: ${route}`).toBeDefined();
    }
  });
});

describe('routeDates — fiação visível no SEOContent', () => {
  it('SEOContent exibe "Atualizado em DD/MM/AAAA" no rodapé de metodologia', () => {
    const src = read('src/components/SEOContent.tsx');
    expect(src).toContain("import { formatDateBR, getRouteDateForView, RouteDate } from '../data/routeDates';");
    expect(src).toContain('const routeDate = getRouteDateForView(view);');
    expect(src).toContain('Atualizado em {formatDateBR(routeDate.updatedAt)} · Fonte: {routeDate.source}');
    expect(src).toContain('routeDate={routeDate}');
  });
});
