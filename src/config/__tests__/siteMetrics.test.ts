import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import {
  ALL_ROUTE_SLUGS,
  CALCULATOR_ROUTE_SLUGS,
  CONTACT_ROUTE_SLUGS,
  GUIDES_INDEX_ROUTE_SLUGS,
  GUIDE_ROUTE_SLUGS,
  INSTITUTIONAL_ROUTE_SLUGS,
  SEASONAL_ROUTE_SLUGS,
  TOTAL_CALCULADORAS,
  TOTAL_CONTATO,
  TOTAL_GUIAS,
  TOTAL_GUIAS_INDICE,
  TOTAL_PAGINAS_INSTITUCIONAIS,
  TOTAL_PAGINAS_SAZONAIS,
  TOTAL_ROTAS,
  TOTAL_ROTAS_BASE,
} from '../siteMetrics';

/**
 * Trava o inventário de rotas: se qualquer fonte divergir (App.tsx,
 * scripts/prerender-ssr.js ou siteMetrics.ts), este teste falha.
 * Fórmula (merge P1/P2, 05/12/2026): 82 + 4 + 3 + 20 + 1 + 1 = 111 (6 calculadoras + 4 guias Leva 4, 08/12/2026).
 */
describe('siteMetrics — inventário único de rotas (111)', () => {
  it('mantém a fórmula explícita 82 + 4 + 3 + 20 + 1 + 1 = 111', () => {
    expect(CALCULATOR_ROUTE_SLUGS).toHaveLength(82);
    expect(INSTITUTIONAL_ROUTE_SLUGS).toHaveLength(4);
    expect(SEASONAL_ROUTE_SLUGS).toHaveLength(3);
    expect(GUIDE_ROUTE_SLUGS).toHaveLength(20);
    expect(CONTACT_ROUTE_SLUGS).toHaveLength(1);
    expect(GUIDES_INDEX_ROUTE_SLUGS).toHaveLength(1);
    expect(TOTAL_CALCULADORAS).toBe(82);
    expect(TOTAL_PAGINAS_INSTITUCIONAIS).toBe(4);
    expect(TOTAL_PAGINAS_SAZONAIS).toBe(3);
    expect(TOTAL_GUIAS).toBe(20);
    expect(TOTAL_CONTATO).toBe(1);
    expect(TOTAL_GUIAS_INDICE).toBe(1);
    expect(TOTAL_ROTAS_BASE).toBe(86); // 82 calculadoras + 4 institucionais (Leva 4)
    expect(TOTAL_ROTAS).toBe(
      TOTAL_CALCULADORAS +
        TOTAL_PAGINAS_INSTITUCIONAIS +
        TOTAL_PAGINAS_SAZONAIS +
        TOTAL_GUIAS +
        TOTAL_CONTATO +
        TOTAL_GUIAS_INDICE
    );
    expect(TOTAL_ROTAS).toBe(111);
    expect(ALL_ROUTE_SLUGS).toHaveLength(111);
  });

  it('não contém slugs duplicados nem fora do padrão', () => {
    const set = new Set<string>(ALL_ROUTE_SLUGS);
    expect(set.size).toBe(ALL_ROUTE_SLUGS.length);
    for (const slug of ALL_ROUTE_SLUGS) {
      expect(slug.startsWith('/')).toBe(true);
      if (slug !== '/') expect(slug.endsWith('/')).toBe(false);
    }
    expect(CALCULATOR_ROUTE_SLUGS).toContain('/');
  });

  it('todas as rotas do inventário existem em src/App.tsx', () => {
    const appSource = fs.readFileSync('src/App.tsx', 'utf-8');
    for (const slug of ALL_ROUTE_SLUGS) {
      if (slug === '/') {
        expect(appSource).toContain('path="/"');
      } else {
        expect(appSource).toContain(`path="${slug.slice(1)}"`);
      }
    }
  });

  it('todas as rotas do inventário estão na lista de pré-renderização', () => {
    const prerenderSource = fs.readFileSync('scripts/prerender-ssr.js', 'utf-8');
    for (const slug of ALL_ROUTE_SLUGS) {
      expect(prerenderSource).toContain(`'${slug}'`);
    }
  });

  it('nenhuma rota de App.tsx/prerender ficou fora do inventário', () => {
    const appSource = fs.readFileSync('src/App.tsx', 'utf-8');
    const appRoutes = [...appSource.matchAll(/path="([^"]+)"/g)]
      .map((m) => m[1])
      .filter((p) => p !== '*')
      .map((p) => (p === '/' ? '/' : `/${p}`));
    for (const route of appRoutes) {
      expect(
        ALL_ROUTE_SLUGS,
        `rota ${route} existe em App.tsx mas não está em siteMetrics.ts`
      ).toContain(route);
    }
  });
});
