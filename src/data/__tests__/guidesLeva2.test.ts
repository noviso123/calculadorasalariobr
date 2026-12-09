// Leva 2 — W4 (item 14): os 5 guias novos (seguro-desemprego, IRPF 2026,
// FGTS saque-aniversário, PIS/PASEP 2026 e consignado CLT).
// Trava os dados dos artigos, os exemplos numéricos contra o motor e as
// tabelas oficiais, e o fechamento das rotas nas 6 fontes (App, routes.txt,
// sitemap, prerender, vercel.json, siteMetrics) + FAQPage no dist.
import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { GUIDE_ARTICLES, type GuideArticleSlug } from '../../data/guideArticles';
import {
  calculateSalary,
  calculateUnemploymentBenefit,
  calculatePisPasep,
  getPisProportionalValue,
} from '../../services/taxService';
import { REGISTRY_2026 } from '../../config/taxParametersRegistry';

const ROOT = process.cwd();
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf-8');

const NEW_SLUGS = [
  'seguro-desemprego',
  'irpf-2026',
  'fgts-saque-aniversario',
  'pis-pasep-2026',
  'consignado-clt',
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

describe('Guias Leva 2 — dados dos artigos', () => {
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
    const seguro = articleText('seguro-desemprego');
    expect(seguro).toContain('R$ 1.741,00');
    expect(seguro).toContain('R$ 2.654,66');
    expect(seguro).toMatch(/projeção/i);
    expect(seguro).toContain('janeiro de 2027');
    const pis = articleText('pis-pasep-2026');
    expect(pis).toContain('R$ 1.741,00');
    expect(pis).toContain('R$ 2.873,87');
    expect(pis).toMatch(/projeção/i);
    // Os dois guias com seção 2027 declaram a projeção explicitamente.
    expect(seguro).toContain('Nada nesta seção é valor oficial');
    expect(pis).toContain('Os valores de 2027 ainda são uma projeção');
    // Nos demais guias novos, nenhum valor de 2027 aparece como oficial.
    for (const slug of ['irpf-2026', 'fgts-saque-aniversario', 'consignado-clt'] as const) {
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

describe('Guias Leva 2 — exemplos conferidos com o motor e o registry', () => {
  it('seguro-desemprego: média R$ 3.000,00 → parcela R$ 2.166,66, 5 parcelas, total R$ 10.833,30', () => {
    const res = calculateUnemploymentBenefit({
      salary1: 3000,
      salary2: 3000,
      salary3: 3000,
      monthsWorked: 27,
      requestNumber: 1,
    });
    expect(res.eligible).toBe(true);
    expect(res.averageSalary).toBe(3000);
    expect(res.installmentValue).toBe(2166.66);
    expect(res.parcelsCount).toBe(5);
    expect(res.totalBenefit).toBe(10833.3);
  });

  it('seguro-desemprego: média baixa cai no piso R$ 1.621,00; média alta trava no teto R$ 2.518,65', () => {
    const low = calculateUnemploymentBenefit({
      salary1: 1800,
      salary2: 1800,
      salary3: 1800,
      monthsWorked: 27,
      requestNumber: 1,
    });
    expect(low.installmentValue).toBe(1621);
    expect(low.parcelsCount).toBe(5);
    const mid = calculateUnemploymentBenefit({
      salary1: 2500,
      salary2: 2500,
      salary3: 2500,
      monthsWorked: 15,
      requestNumber: 1,
    });
    expect(mid.installmentValue).toBe(1916.66);
    expect(mid.parcelsCount).toBe(4);
    const high = calculateUnemploymentBenefit({
      salary1: 4000,
      salary2: 4000,
      salary3: 4000,
      monthsWorked: 20,
      requestNumber: 2,
    });
    expect(high.installmentValue).toBe(2518.65);
    expect(high.parcelsCount).toBe(4);
  });

  it('IRPF: R$ 6.000,00 → INSS R$ 641,51, IRRF R$ 385,10, líquido R$ 4.973,39; R$ 5.000,00 → IRRF zero', () => {
    const six = calculateSalary({
      grossSalary: 6000,
      includeDependents: false,
      dependents: 0,
    } as never) as never as { inss: number; irpf: number; netSalary: number };
    expect(six.inss).toBe(641.51);
    expect(six.irpf).toBe(385.1);
    expect(six.netSalary).toBe(4973.39);
    const five = calculateSalary({
      grossSalary: 5000,
      includeDependents: false,
      dependents: 0,
    } as never) as never as { irpf: number; netSalary: number };
    expect(five.irpf).toBe(0);
    expect(five.netSalary).toBe(4498.49);
    const dep = calculateSalary({
      grossSalary: 8000,
      includeDependents: true,
      dependents: 2,
    } as never) as never as { irpf: number; netSalary: number };
    expect(dep.irpf).toBe(933.58);
    expect(dep.netSalary).toBe(6144.91);
  });

  it('FGTS saque-aniversário: as 7 faixas do registry são as da tabela publicada no guia', () => {
    const brackets = REGISTRY_2026.fgtsRules.value.birthdayBrackets;
    expect(brackets).toEqual([
      { min: 0, limit: 500.0, rate: 0.5, additionalParcel: 0.0, label: 'Até R$ 500,00' },
      { min: 500.01, limit: 1000.0, rate: 0.4, additionalParcel: 50.0, label: 'De R$ 500,01 até R$ 1.000,00' },
      { min: 1000.01, limit: 5000.0, rate: 0.3, additionalParcel: 150.0, label: 'De R$ 1.000,01 até R$ 5.000,00' },
      { min: 5000.01, limit: 10000.0, rate: 0.2, additionalParcel: 650.0, label: 'De R$ 5.000,01 até R$ 10.000,00' },
      { min: 10000.01, limit: 15000.0, rate: 0.15, additionalParcel: 1150.0, label: 'De R$ 10.000,01 até R$ 15.000,00' },
      { min: 15000.01, limit: 20000.0, rate: 0.1, additionalParcel: 1900.0, label: 'De R$ 15.000,01 até R$ 20.000,00' },
      { min: 20000.01, limit: Infinity, rate: 0.05, additionalParcel: 2900.0, label: 'Acima de R$ 20.000,00' },
    ]);
    // Os exemplos do guia saem da tabela: 900 → 410; 4000 → 1350; 8000 → 2250; 12000 → 2950; 30000 → 4400.
    const text = articleText('fgts-saque-aniversario');
    for (const v of ['R$ 410,00', 'R$ 1.350,00', 'R$ 2.250,00', 'R$ 2.950,00', 'R$ 4.400,00']) {
      expect(text).toContain(v);
    }
  });

  it('PIS/PASEP: 12 meses → R$ 1.621,00; 6 meses → R$ 811,00; média acima do teto → sem direito', () => {
    expect(getPisProportionalValue(12, 1621)).toBe(1621);
    expect(getPisProportionalValue(6, 1621)).toBe(811);
    expect(getPisProportionalValue(1, 1621)).toBe(136);
    expect(getPisProportionalValue(9, 1621)).toBe(1216);
    const full = calculatePisPasep({
      averageMonthlySalary: 2500,
      monthsWorkedInBaseYear: 12,
      yearsRegistered: 8,
      employerReportedEsocial: true,
      birthMonth: 1,
    });
    expect(full.eligible).toBe(true);
    expect(full.benefitValue).toBe(1621);
    expect(full.paymentMonthLabel).toBe('Fevereiro de 2026');
    const over = calculatePisPasep({
      averageMonthlySalary: 2800,
      monthsWorkedInBaseYear: 12,
      yearsRegistered: 10,
      employerReportedEsocial: true,
      birthMonth: 1,
    });
    expect(over.eligible).toBe(false);
    expect(over.benefitValue).toBe(0);
  });

  it('consignado: margem de 35% + 5% sobre o líquido (R$ 3.000,00 → R$ 962,99 + R$ 137,57)', () => {
    const calc = (gross: number) => {
      const r = calculateSalary({
        grossSalary: gross,
        includeDependents: false,
        dependents: 0,
      } as never) as never as { netSalary: number };
      return {
        net: r.netSalary,
        loan: Math.round(r.netSalary * 0.35 * 100) / 100,
        card: Math.round(r.netSalary * 0.05 * 100) / 100,
      };
    };
    expect(calc(3000)).toEqual({ net: 2751.4, loan: 962.99, card: 137.57 });
    expect(calc(5000)).toEqual({ net: 4498.49, loan: 1574.47, card: 224.92 });
    expect(calc(2000)).toEqual({ net: 1844.31, loan: 645.51, card: 92.22 });
    const text = articleText('consignado-clt');
    expect(text).toContain('R$ 962,99');
    expect(text).toContain('R$ 1.574,47');
  });
});

describe('Guias Leva 2 — rotas, sitemap, prerender e dist', () => {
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

  it.skipIf(!fs.existsSync(path.join(ROOT, 'dist', 'guia', 'seguro-desemprego', 'index.html')))(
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
