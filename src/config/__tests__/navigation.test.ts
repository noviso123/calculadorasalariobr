// Fase 7 — Teste automatizado de navegação (RELATORIO-FINAL.md §7, I8).
// Trava o fechamento em 111 entre todas as fontes de rotas:
//   src/config/siteMetrics.ts (inventário único) × src/App.tsx (roteador)
//   × routes.txt × public/sitemap.xml × vercel.json (rewrites SPA)
//   × src/components/Layout.tsx (menu NAV_ENTRIES + rodapé).
// A Frente 4 da auditoria verificou isso manualmente (90/90, 0 links
// quebrados); este teste impede regressão silenciosa ao adicionar rota.
import { describe, expect, it } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  ALL_ROUTE_SLUGS,
  CALCULATOR_ROUTE_SLUGS,
  CONTACT_ROUTE_SLUGS,
  GUIDE_ROUTE_SLUGS,
  GUIDES_INDEX_ROUTE_SLUGS,
  INSTITUTIONAL_ROUTE_SLUGS,
  SEASONAL_ROUTE_SLUGS,
  TOTAL_ROTAS,
} from '../siteMetrics';

const ROOT = process.cwd();
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf-8');
const sorted = (xs: readonly string[]) => [...xs].sort();
const diff = (a: readonly string[], b: readonly string[]) =>
  a.filter((x) => !b.includes(x));

describe('navegação — as 6 fontes de rotas fecham em 111', () => {
  it('siteMetrics é o inventário único: 111 rotas, sem duplicatas', () => {
    expect(TOTAL_ROTAS).toBe(111);
    expect(ALL_ROUTE_SLUGS).toHaveLength(111);
    expect(new Set(ALL_ROUTE_SLUGS).size).toBe(111);
  });

  it('routes.txt lista exatamente as 111 rotas do inventário', () => {
    const lines = read('routes.txt')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    expect(lines).toHaveLength(111);
    expect(sorted(lines)).toEqual(sorted(ALL_ROUTE_SLUGS));
  });

  it('public/sitemap.xml lista exatamente as 111 rotas (origem canônica)', () => {
    const xml = read('public/sitemap.xml');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toHaveLength(111);
    for (const loc of locs) {
      expect(loc.startsWith('https://calculadorasalariobr.vercel.app')).toBe(true);
    }
    const paths = locs.map((loc) => new URL(loc).pathname);
    expect(sorted(paths)).toEqual(sorted(ALL_ROUTE_SLUGS));
  });

  it('App.tsx tem <Route> para cada uma das 111 rotas (+ catch-all 404)', () => {
    const app = read('src/App.tsx');
    // <Route index .../> é a home; <Route path="*" .../> é o 404.
    expect(app).toContain('<Route index');
    expect(app).toContain('<Route path="*"');
    const raw = [...app.matchAll(/<Route path="([^"]+)"[^>]*>/g)].map((m) => m[1]);
    const routes = raw
      .filter((p) => p !== '*')
      .map((p) => (p === '/' ? '/' : `/${p}`));
    expect(new Set(routes).size).toBe(routes.length);
    expect(sorted(routes)).toEqual(sorted(ALL_ROUTE_SLUGS));
    expect(diff(ALL_ROUTE_SLUGS, routes)).toEqual([]);
  });

  it('vercel.json: rewrites SPA cobrem exatamente as 111 rotas → /index.html', () => {
    const vercel = JSON.parse(read('vercel.json')) as {
      rewrites: Array<{ source: string; destination: string }>;
    };
    const covered = new Set<string>();
    for (const rule of vercel.rewrites) {
      // FIX 2: o arquivo de verificação do Search Console tem rewrite próprio
      // (serve 200 direto, fora do 301) — não é rota SPA e não vai para /index.html.
      if (rule.source === '/googleece890db623bd239.html') {
        expect(rule.destination).toBe('/googleece890db623bd239');
        continue;
      }
      expect(rule.destination).toBe('/index.html');
      const m = rule.source.match(/^\/?\((.+)\)$/);
      if (m) {
        for (const alt of m[1].split('|')) covered.add(`/${alt}`);
      } else {
        covered.add(rule.source);
      }
    }
    expect(covered.size).toBe(111);
    expect(sorted([...covered])).toEqual(sorted(ALL_ROUTE_SLUGS));
  });

  it('menu (Layout NAV_ENTRIES): 106 entradas, todas rotas válidas', () => {
    const layout = read('src/components/Layout.tsx');
    const entries = [...layout.matchAll(/\{ to: '([^']+)'/g)].map((m) => m[1]);
    expect(entries).toHaveLength(106);
    expect(new Set(entries).size).toBe(106);
    expect(diff(entries, ALL_ROUTE_SLUGS)).toEqual([]);
    // O menu cobre calculadoras + guias + sazonais + índice de guias.
    expect(sorted(entries)).toEqual(
      sorted([
        ...CALCULATOR_ROUTE_SLUGS,
        ...GUIDE_ROUTE_SLUGS,
        ...SEASONAL_ROUTE_SLUGS,
        ...GUIDES_INDEX_ROUTE_SLUGS,
      ]),
    );
  });

  it('as 5 rotas fora do menu são exatamente as institucionais/contato (rodapé)', () => {
    const layout = read('src/components/Layout.tsx');
    const entries = new Set(
      [...layout.matchAll(/\{ to: '([^']+)'/g)].map((m) => m[1]),
    );
    const outsideMenu = diff(ALL_ROUTE_SLUGS, [...entries]);
    expect(sorted(outsideMenu)).toEqual(
      sorted([...INSTITUTIONAL_ROUTE_SLUGS, ...CONTACT_ROUTE_SLUGS]),
    );
    expect(outsideMenu).toHaveLength(5);
    // ...e cada uma delas está linkada no rodapé.
    for (const slug of outsideMenu) {
      expect(layout).toContain(`to="${slug}"`);
    }
  });
});
