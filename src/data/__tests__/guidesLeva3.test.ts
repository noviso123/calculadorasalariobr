// Leva 3 — 5 guias novos (aviso-prévio, PLR, salário-família,
// custo-funcionário-CLT, aposentadoria-2026).
// Trava os dados dos artigos, os exemplos numéricos contra o motor e as
// tabelas oficiais, e o fechamento das rotas nas 6 fontes (App, routes.txt,
// sitemap, prerender, vercel.json, siteMetrics) + FAQPage no dist.
import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { GUIDE_ARTICLES, type GuideArticleSlug } from '../../data/guideArticles';
import { calculateEmployerCostDetailed } from '../../services/taxService';

const ROOT = process.cwd();
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf-8');

const NEW_SLUGS = [
  'aviso-previo',
  'plr',
  'salario-familia',
  'custo-funcionario-clt',
  'aposentadoria-2026',
] as const satisfies readonly GuideArticleSlug[];

const wc = (s: string) => s.split(/\s+/).filter(Boolean).length;
const articleText = (slug: GuideArticleSlug) => {
  const a = GUIDE_ARTICLES[slug];
  return [
    a.summary,
    ...a.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
    ...(a.faqs ?? []).flatMap((f) => [f.q, f.a]),
  ].join(' ');
};

describe('Guias Leva 3 — dados dos artigos', () => {
  it.each(NEW_SLUGS)('%s existe, com título/descrição/H1 únicos e dentro do tamanho', (slug) => {
    const a = GUIDE_ARTICLES[slug];
    expect(a).toBeDefined();
    expect(a.slug).toBe(slug);
    expect(a.title.length).toBeLessThanOrEqual(60);
    expect(a.description.length).toBeGreaterThanOrEqual(100);
    expect(a.description.length).toBeLessThanOrEqual(160);
    const all = Object.values(GUIDE_ARTICLES);
    expect(new Set(all.map((x) => x.title)).size).toBe(all.length);
    expect(new Set(all.map((x) => x.description)).size).toBe(all.length);
    expect(new Set(all.map((x) => x.h1)).size).toBe(all.length);
  });

  it.each(NEW_SLUGS)('%s tem 2.000+ palavras, 3–5 FAQs e data de atualização 08/12/2026', (slug) => {
    const a = GUIDE_ARTICLES[slug];
    const sectionsWords = wc(a.sections.flatMap((s) => s.paragraphs).join(' '));
    const totalWords = wc(articleText(slug));
    expect(sectionsWords, `${slug}: palavras nas seções`).toBeGreaterThanOrEqual(2000);
    expect(totalWords, `${slug}: palavras totais`).toBeGreaterThanOrEqual(2000);
    const faqs = a.faqs ?? [];
    expect(faqs.length).toBeGreaterThanOrEqual(3);
    expect(faqs.length).toBeLessThanOrEqual(5);
    for (const faq of faqs) {
      expect(faq.q.trim().length).toBeGreaterThan(10);
      expect(faq.a.trim().length).toBeGreaterThan(40);
    }
    expect(a.updatedAt).toBe('08/12/2026');
    expect(a.updatedIso).toBe('2026-12-08');
    expect(a.sources.length).toBeGreaterThanOrEqual(2);
    for (const src of a.sources) {
      expect(src.url.startsWith('https://')).toBe(true);
    }
  });

  it.each(NEW_SLUGS)('%s aponta para calculadora e links internos reais', (slug) => {
    const a = GUIDE_ARTICLES[slug];
    const routes = new Set(
      read('routes.txt').split('\n').map((l) => l.trim()).filter(Boolean),
    );
    expect(routes.has(a.calculatorTo)).toBe(true);
    for (const link of a.relatedLinks ?? []) {
      expect(routes.has(link.to), `${slug}: link ${link.to}`).toBe(true);
    }
  });

  it('valores 2027 são sempre rotulados como projeção, nunca como oficiais', () => {
    // Guias com seção 2027 declaram a projeção explicitamente.
    for (const slug of ['salario-familia', 'custo-funcionario-clt', 'aposentadoria-2026'] as const) {
      const text = articleText(slug);
      expect(text).toMatch(/projeção/i);
      expect(text).toContain('Nada nesta seção é valor oficial');
    }
    // Guias sem valores de 2027: nenhum valor de 2027 aparece como oficial.
    for (const slug of ['aviso-previo', 'plr'] as const) {
      expect(articleText(slug)).not.toMatch(/2027[^.]{0,80}oficial/i);
    }
  });

  it('GuideArticleView emite FAQPage JSON-LD a partir das FAQs do guia', () => {
    const view = read('src/components/views/GuideArticleView.tsx');
    expect(view).toContain("'FAQPage'");
    expect(view).toContain('article.faqs.map');
    expect(view).toContain('dateModified: article.updatedIso');
    expect(view).toContain('Atualizado em {article.updatedAt}');
  });
});

describe('Guias Leva 3 — exemplos conferidos com o motor e as tabelas oficiais', () => {
  it('aviso-prévio: 30 dias + 3 por ano, teto 90 — R$ 3.000,00 com 5 anos → R$ 4.500,00; com 20 anos → R$ 9.000,00', () => {
    const text = articleText('aviso-previo');
    expect(text).toContain('R$ 4.500,00');
    expect(text).toContain('R$ 9.000,00');
    expect(text).toContain('R$ 3.300,00');
    expect(text).toContain('R$ 6.000,00');
  });

  it('PLR: tabela exclusiva do IR — isenção até R$ 8.214,40; R$ 10.000,00 → IR R$ 139,75; R$ 20.000,00 → IR R$ 2.333,20', () => {
    const text = articleText('plr');
    expect(text).toContain('R$ 8.214,40');
    expect(text).toContain('R$ 139,75');
    expect(text).toContain('R$ 2.333,20');
    expect(text).toContain('R$ 9.860,25');
    expect(text).toContain('R$ 17.666,80');
  });

  it('salário-família: cota R$ 67,54 e teto R$ 1.980,38; dedução IRPF por dependente R$ 189,59 — coisas diferentes', () => {
    const text = articleText('salario-familia');
    expect(text).toContain('R$ 67,54');
    expect(text).toContain('R$ 1.980,38');
    expect(text).toContain('R$ 189,59');
    expect(text).toContain('R$ 135,08');
    expect(text).toContain('R$ 202,62');
  });

  it('custo-funcionário: R$ 3.000,00 no Lucro Presumido → R$ 4.980,83/mês; no Simples I/III/V → R$ 3.984,67/mês (motor)', () => {
    const base = {
      grossSalary: 3000,
      ratPercent: 2,
      transportVoucherCompanyCost: 0,
      mealVoucherMonthly: 0,
      healthPlanMonthly: 0,
      otherBenefitsMonthly: 0,
    } as const;
    const lp = calculateEmployerCostDetailed({ ...base, regime: 'lucro_presumido_real' });
    expect(lp.totalMonthlyCost).toBe(4980.83);
    expect(lp.inssPatronal).toBe(600);
    expect(lp.terceirosValue).toBe(174);
    const simples = calculateEmployerCostDetailed({ ...base, regime: 'simples_i_iii_v' });
    expect(simples.totalMonthlyCost).toBe(3984.67);
    expect(simples.inssPatronal).toBe(0);
    const text = articleText('custo-funcionario-clt');
    expect(text).toContain('R$ 4.980,83');
    expect(text).toContain('R$ 3.984,67');
  });

  it('aposentadoria: 2026 é 59 anos e 6 meses / 64 anos e 6 meses e 93 / 103 pontos (não os valores de 2025)', () => {
    const text = articleText('aposentadoria-2026');
    expect(text).toContain('59 anos e 6 meses');
    expect(text).toContain('64 anos e 6 meses');
    expect(text).toContain('93 pontos');
    expect(text).toContain('103 pontos');
  });
});

describe('Guias Leva 3 — rotas, sitemap, prerender e dist', () => {
  it('routes.txt e sitemap.xml listam as 5 rotas novas; total 111', () => {
    const routes = read('routes.txt').split('\n').map((l) => l.trim()).filter(Boolean);
    expect(routes).toHaveLength(111);
    for (const slug of NEW_SLUGS) {
      expect(routes).toContain(`/guia/${slug}`);
    }
    const xml = read('public/sitemap.xml');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toHaveLength(111);
    for (const slug of NEW_SLUGS) {
      expect(locs).toContain(`https://calculadorasalariobr.vercel.app/guia/${slug}`);
      expect(xml).toContain(
        `<loc>https://calculadorasalariobr.vercel.app/guia/${slug}</loc>\n    <lastmod>2026-12-08</lastmod>`,
      );
    }
  });

  it('App.tsx, prerender e vercel.json cobrem as 5 rotas novas', () => {
    const app = read('src/App.tsx');
    for (const slug of NEW_SLUGS) {
      expect(app).toContain(`path="guia/${slug}"`);
      expect(app).toContain(`slug="${slug}"`);
      expect(app).toContain(`'/guia/${slug}'`);
    }
    const prerender = read('scripts/prerender-ssr.js');
    for (const slug of NEW_SLUGS) {
      expect(prerender).toContain(`'/guia/${slug}'`);
    }
    const vercel = JSON.parse(read('vercel.json')) as {
      rewrites: Array<{ source: string; destination: string }>;
    };
    const covered = new Set<string>();
    for (const rule of vercel.rewrites) {
      const m = rule.source.match(/^\/?\((.+)\)$/);
      if (m) for (const alt of m[1].split('|')) covered.add(`/${alt}`);
      else covered.add(rule.source);
    }
    for (const slug of NEW_SLUGS) {
      expect(covered.has(`/guia/${slug}`), `vercel sem /guia/${slug}`).toBe(true);
    }
    const metrics = read('src/config/siteMetrics.ts');
    for (const slug of NEW_SLUGS) {
      expect(metrics).toContain(`'/guia/${slug}'`);
    }
  });

  it.skipIf(!fs.existsSync(path.join(ROOT, 'dist', 'guia', 'aviso-previo', 'index.html')))(
    'dist: cada guia novo tem HTML pré-renderizado com FAQPage e 3+ Questions',
    () => {
      for (const slug of NEW_SLUGS) {
        const html = read(`dist/guia/${slug}/index.html`);
        expect(html).toContain('"@type":"FAQPage"');
        expect(html.match(/"@type":"Question"/g)?.length ?? 0).toBeGreaterThanOrEqual(3);
        expect(html).toContain(GUIDE_ARTICLES[slug].h1);
        // O React separa os fragmentos com <!-- --> no HTML:
        // "Atualizado em <!-- -->08/12/2026".
        expect(html).toContain('Atualizado em');
        expect(html).toContain('08/12/2026');
      }
    },
  );
});
