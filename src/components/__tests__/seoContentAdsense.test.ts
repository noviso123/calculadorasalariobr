import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { ACTIVE_YEAR, COMPARATIVE_YEAR, PIS_BASE_YEAR, UNEMPLOYMENT_MIN_VALUE, UNEMPLOYMENT_MAX_VALUE } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { calculateSalary } from '../../services/taxService';
import { ROUTE_FOUNDATIONS } from '../../data/routeFoundations';
import { GUIDE_ARTICLES } from '../../data/guideArticles';

const read = (p: string) => fs.readFileSync(p, 'utf-8');

// B2 (AdSense): trava o teto de FAQs genéricas, os parágrafos editoriais dos
// 14 pilares, a renderização das foundations e a unicidade de title/description
// nas 111 rotas. Segue o padrão dos testes existentes do repo (leitura de fonte
// + dados reais importados), sem alterar títulos/descrições existentes.

describe('B2 — teto de FAQ genérica (SEOContent)', () => {
  const src = read('src/components/SEOContent.tsx');

  it('o preenchimento genérico tem teto de 3 por página (antes completava até 10)', () => {
    expect(src).toContain('MAX_GENERIC_FAQS = 3');
    expect(src).toContain('genericFaqCount >= MAX_GENERIC_FAQS');
    expect(src).toContain('MAX_TOTAL_FAQS = 10');
    expect(src).not.toContain('faqs.length >= 10');
  });

  it('o pool genérico continua existindo e as FAQs próprias da rota não são cortadas', () => {
    expect(src).toContain('EXTRA_FAQS_POOL');
    // As FAQs próprias entram inteiras em `faqs` antes do preenchimento.
    expect(src).toContain('const faqs = [...rawFaqs];');
    expect(src).toContain('const rawFaqs = faqMap[view as ViewType] ?? ROUTE_GUIDES[view]?.faqs ?? [];');
  });
});

describe('B2 — parágrafos editoriais dos 14 pilares', () => {
  const PILLARS = [
    'salary',
    'vacation',
    'thirteenth',
    'termination',
    'overtime',
    'unemployment',
    'fgts',
    'pis',
    'consigned',
    'consigned_portability',
    'compare',
    'irpf',
    'employer_cost',
    'tables',
  ] as const;

  const paragraphs = new Map<string, string>();

  it.each(PILLARS)('%s tem 1 parágrafo editorial próprio com 80–150 palavras', (pillar) => {
    const src = read('src/components/SEOContent.tsx');
    const m = src.match(
      new RegExp(`\\{\\/\\* B2-EDITORIAL: ${pillar} —[^*]*\\*\\/\\}\\s*<p[^>]*>([\\s\\S]*?)<\\/p>`),
    );
    expect(m, `parágrafo B2-EDITORIAL ausente para o pilar ${pillar}`).not.toBeNull();
    const text = (m?.[1] ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const words = text.split(' ').filter(Boolean).length;
    expect(words).toBeGreaterThanOrEqual(80);
    expect(words).toBeLessThanOrEqual(150);
    paragraphs.set(pillar, text);
  });

  it('os 14 parágrafos são diferentes entre si (texto próprio por pilar)', () => {
    // Garante que nenhum parágrafo foi copiado de outro pilar.
    expect(paragraphs.size).toBe(14);
    expect(new Set(paragraphs.values()).size).toBe(14);
  });
});

describe('B2 — ROUTE_FOUNDATIONS renderiza na seção SEO', () => {
  it('SEOContent importa e renderiza a fundação da rota', () => {
    const src = read('src/components/SEOContent.tsx');
    expect(src).toContain("import { ROUTE_FOUNDATIONS } from '../data/routeFoundations';");
    expect(src).toContain('ROUTE_FOUNDATIONS[view]');
    expect(src).toContain('foundation.whatIsTitle');
    expect(src).toContain('foundation.whatIsBody');
    expect(src).toContain('foundation.whoHasRightOrUses');
  });

  it('as 67 foundations têm título, corpo e público não vazios e títulos únicos', () => {
    const entries = Object.entries(ROUTE_FOUNDATIONS);
    expect(entries.length).toBe(67);
    const titles = new Set<string>();
    for (const [key, f] of entries) {
      expect(f.whatIsTitle.trim().length, key).toBeGreaterThan(10);
      expect(f.whatIsBody.trim().length, key).toBeGreaterThan(30);
      expect(f.whoHasRightOrUses.trim().length, key).toBeGreaterThan(10);
      titles.add(f.whatIsTitle);
    }
    expect(titles.size).toBe(67);
  });

  it('toda chave de foundation corresponde a um `view` real de rota (App.tsx)', () => {
    const app = read('src/App.tsx');
    const views = new Set([...app.matchAll(/view="([^"]+)"/g)].map((m) => m[1]));
    for (const key of Object.keys(ROUTE_FOUNDATIONS)) {
      expect(views.has(key), `foundation sem rota: ${key}`).toBe(true);
    }
  });
});

describe('B2 — unicidade de <title> e <meta description> nas 111 rotas', () => {
  interface RouteMeta {
    route: string;
    component: string;
    gross?: number;
    mode?: string;
    slug?: string;
  }

  function parseRoutes(): RouteMeta[] {
    const app = read('src/App.tsx');
    const routes: RouteMeta[] = [];
    for (const line of app.split('\n')) {
      if (!line.includes('<Route ')) continue;
      // A rota-pai "/" monta o Layout e não é uma página (não tem View).
      if (line.includes('element={<Layout')) continue;
      const pathMatch = line.match(/path="([^"]+)"/);
      const isIndex = /\bindex\b/.test(line);
      if (!pathMatch && !isIndex) continue;
      const route = isIndex ? '/' : `/${pathMatch?.[1] ?? ''}`;
      if (route === '/*') continue;
      const viewMatch = line.match(/<(\w+View)\b([^>]*?)\/>/);
      expect(viewMatch, `rota ${route} sem componente View`).not.toBeNull();
      const component = viewMatch?.[1] ?? '';
      const attrs = viewMatch?.[2] ?? '';
      const gross = attrs.match(/gross=\{(\d+)\}/)?.[1];
      const mode = attrs.match(/mode="([^"]+)"/)?.[1];
      const slug = attrs.match(/slug="([^"]+)"/)?.[1];
      routes.push({
        route,
        component,
        gross: gross ? Number(gross) : undefined,
        mode,
        slug,
      });
    }
    return routes;
  }

  function evalTemplate(tpl: string, scope: Record<string, unknown>): string {
    const keys = Object.keys(scope);
    const values = keys.map((k) => scope[k]);
    // O template vem do próprio código-fonte da view; avalia apenas as
    // interpolações ${...} com as constantes reais do projeto.
    const fn = new Function(...keys, `return \`${tpl}\`;`) as (...args: unknown[]) => string;
    return fn(...values);
  }

  function evalLiteral(raw: string, scope: Record<string, unknown>): string {
    const tpl = raw.trim();
    if (tpl.startsWith('`') && tpl.endsWith('`')) return evalTemplate(tpl.slice(1, -1), scope);
    if ((tpl.startsWith("'") && tpl.endsWith("'")) || (tpl.startsWith('"') && tpl.endsWith('"'))) {
      return tpl.slice(1, -1);
    }
    return evalTemplate(tpl, scope);
  }

  function constAssignment(src: string, name: string): string | null {
    // As atribuições de pageTitle/pageDesc são de uma única linha em todas as views.
    const prefix = `const ${name} = `;
    const start = src.indexOf(prefix);
    if (start < 0) return null;
    const rest = src.slice(start + prefix.length);
    const end = rest.indexOf(';\n');
    if (end < 0) return null;
    return rest.slice(0, end);
  }

  function resolveField(
    inner: string,
    kind: 'title' | 'description',
    viewSrc: string,
    route: RouteMeta,
    scope: Record<string, unknown>,
  ): string {
    const trimmed = inner.trim();
    // Template literal inline: {`... ${...} ...`}
    if (trimmed.startsWith('`')) {
      return evalTemplate(trimmed.slice(1, trimmed.lastIndexOf('`')), scope);
    }
    // Identificador: {pageTitle} / {pageDesc} / {meta.title} / {article.title}
    const ident = trimmed.match(/^([A-Za-z_$][\w$.]*)$/)?.[1];
    if (ident) {
      if (ident === 'meta.title' || ident === 'meta.description') {
        expect(route.mode, `${route.component}: rota sem mode`).toBeDefined();
        const field = kind === 'title' ? 'title' : 'description';
        const m = viewSrc.match(
          new RegExp(`'${route.mode}':\\s*\\{[\\s\\S]*?${field}:\\s*'([^']*)'`),
        );
        expect(m, `${route.component}: META_BY_MODE sem ${field} para ${route.mode}`).not.toBeNull();
        return m?.[1] ?? '';
      }
      if (ident === 'article.title' || ident === 'article.description') {
        expect(route.slug, `${route.component}: rota sem slug`).toBeDefined();
        const article = GUIDE_ARTICLES[route.slug as keyof typeof GUIDE_ARTICLES];
        expect(article, `guia desconhecido: ${route.slug}`).toBeDefined();
        return kind === 'title' ? article.title : article.description;
      }
      // Qualquer outro identificador: constante de uma linha na view
      // (pageTitle/pageDesc ou consts exportadas com nome próprio, como
      // RETIREE_CONSIGNED_PAGE_TITLE). Leva 4: sem isso o teste media o
      // nome do identificador como título/descrição (ex.: 34 caracteres).
      const raw = constAssignment(viewSrc, ident);
      expect(raw, `${route.component}: const ${ident} não encontrada`).not.toBeNull();
      return evalLiteral(raw ?? '', scope);
    }
    // Texto puro dentro de <title>.
    return trimmed;
  }

  function resolveRouteMeta(route: RouteMeta): { title: string; description: string } {
    const viewSrc = read(`src/components/views/${route.component}.tsx`);
    const contactEmail = read('src/components/views/ContactView.tsx').match(/const CONTACT_EMAIL = '([^']+)'/)?.[1];
    expect(contactEmail, 'CONTACT_EMAIL não encontrada em ContactView').toBeDefined();

    let sim: ReturnType<typeof calculateSalary> | undefined;
    if (route.gross !== undefined) {
      sim = calculateSalary({
        grossSalary: route.gross,
        includeDependents: false,
        dependents: 0,
        otherDiscounts: 0,
        healthInsurance: 0,
        transportVoucherPercent: 6,
        includeTransportVoucher: false,
        includeExtras: false,
        extras: {
          workload: 220,
          hours50: 0,
          hours100: 0,
          hoursNight: 0,
          hoursStandby: 0,
          hoursInterjornada: 0,
          includeDsr: false,
          applyNightHourReduction: true,
        },
        includeConsigned: false,
        consigned: { monthlyInstallment: 0, outstandingBalance: 0, hasFgtsWarranty: false, fgtsBalance: 0 },
      });
    }

    const scope: Record<string, unknown> = {
      ACTIVE_YEAR,
      COMPARATIVE_YEAR,
      PIS_BASE_YEAR,
      UNEMPLOYMENT_MIN_VALUE,
      UNEMPLOYMENT_MAX_VALUE,
      CONTACT_EMAIL: contactEmail,
      formatCurrency,
      gross: route.gross ?? 0,
      sim,
    };

    const titleInner = viewSrc.match(/<title>([\s\S]*?)<\/title>/)?.[1];
    expect(titleInner, `${route.route} (${route.component}): <title> ausente`).toBeDefined();
    const title = resolveField(titleInner?.replace(/^\{|\}$/g, '') ?? '', 'title', viewSrc, route, scope);

    const descMatch = viewSrc.match(/<meta\s+name="description"\s+content=(?:"([^"]*)"|\{`([\s\S]*?)`\}|\{([A-Za-z_$][\w$.]*)\})\s*\/>/);
    expect(descMatch, `${route.route} (${route.component}): <meta name="description"> ausente`).not.toBeNull();
    let description = '';
    if (descMatch?.[1] !== undefined) description = descMatch[1];
    else if (descMatch?.[2] !== undefined) description = evalTemplate(descMatch[2], scope);
    else if (descMatch?.[3] !== undefined) description = resolveField(descMatch[3], 'description', viewSrc, route, scope);

    return { title: title.trim(), description: description.trim() };
  }

  it('resolve título e descrição de todas as 101 rotas', () => {
    const routes = parseRoutes();
    expect(routes.length).toBe(111);
    for (const route of routes) {
      const { title, description } = resolveRouteMeta(route);
      expect(title.length, `${route.route}: título vazio`).toBeGreaterThan(0);
      expect(description.length, `${route.route}: descrição vazia`).toBeGreaterThan(0);
    }
  });

  it('nenhuma rota repete o título de outra', () => {
    const seen = new Map<string, string>();
    for (const route of parseRoutes()) {
      const { title } = resolveRouteMeta(route);
      expect(seen.has(title), `título duplicado "${title}": ${seen.get(title)} e ${route.route}`).toBe(false);
      seen.set(title, route.route);
    }
  });

  it('nenhuma rota repete a descrição de outra', () => {
    const seen = new Map<string, string>();
    for (const route of parseRoutes()) {
      const { description } = resolveRouteMeta(route);
      expect(seen.has(description), `descrição duplicada "${description}": ${seen.get(description)} e ${route.route}`).toBe(false);
      seen.set(description, route.route);
    }
  });

  it('títulos ≤ 60 caracteres e descrições entre 100 e 160 caracteres (revisão final 07/12)', () => {
    for (const route of parseRoutes()) {
      const { title, description } = resolveRouteMeta(route);
      expect(title.length, `${route.route}: título com ${title.length} caracteres (máx. 60)`).toBeLessThanOrEqual(60);
      expect(description.length, `${route.route}: descrição com ${description.length} caracteres (mín. 100)`).toBeGreaterThanOrEqual(100);
      expect(description.length, `${route.route}: descrição com ${description.length} caracteres (máx. 160)`).toBeLessThanOrEqual(160);
    }
  });
});

describe('Auditoria massiva 08/12 — rotação do pool de FAQ genérica (P1-2)', () => {
  it('o pool genérico é rotacionado por rota em vez de fixo nas 3 primeiras', () => {
    const src = read('src/components/SEOContent.tsx');
    expect(src).toContain('EXTRA_FAQS_POOL_BASE');
    expect(src).toContain('hashRoute(view)');
    expect(src).toContain('MAX_GENERIC_FAQS = 3');
  });
});
