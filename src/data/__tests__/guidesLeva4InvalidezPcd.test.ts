// Leva 4 — W5: guias aposentadoria por invalidez e aposentadoria PCD.
// Trava os dados dos dois artigos importados diretamente dos módulos
// (o registro em guideArticles.ts é do coordenador): título/descrição,
// slugs/H1 únicos, 5 FAQs cada, seções e fontes, valores-chave oficiais
// (EC nº 103/2019, Lei nº 8.213/1991, LC nº 142/2013, STF Tema 1300)
// e a aritmética dos exemplos resolvidos.
import { describe, it, expect } from 'vitest';
import { ARTICLE as INVALIDEZ } from '../guidesLeva4/aposentadoriaInvalidez';
import { ARTICLE as PCD } from '../guidesLeva4/aposentadoriaPcd';

const ARTICLES = [INVALIDEZ, PCD] as const;

const wc = (s: string) => s.split(/\s+/).filter(Boolean).length;
const articleText = (a: (typeof ARTICLES)[number]) =>
  [
    a.summary,
    ...a.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
    ...(a.faqs ?? []).flatMap((f) => [f.q, f.a]),
  ].join(' ');

describe('Guias Leva 4 (W5) — invalidez e PCD: dados dos artigos', () => {
  it.each(ARTICLES)('%s: slug esperado, título ≤ 60 e descrição 100–160', (a) => {
    expect(['aposentadoria-invalidez', 'aposentadoria-pcd']).toContain(a.slug);
    expect(a.title.length).toBeLessThanOrEqual(60);
    expect(a.description.length).toBeGreaterThanOrEqual(100);
    expect(a.description.length).toBeLessThanOrEqual(160);
  });

  it('slugs e H1 são únicos entre os dois guias', () => {
    expect(new Set(ARTICLES.map((a) => a.slug)).size).toBe(ARTICLES.length);
    expect(new Set(ARTICLES.map((a) => a.title)).size).toBe(ARTICLES.length);
    expect(new Set(ARTICLES.map((a) => a.description)).size).toBe(ARTICLES.length);
    expect(new Set(ARTICLES.map((a) => a.h1)).size).toBe(ARTICLES.length);
    expect(INVALIDEZ.slug).toBe('aposentadoria-invalidez');
    expect(PCD.slug).toBe('aposentadoria-pcd');
  });

  it.each(ARTICLES)('%s: 5 FAQs, 8+ seções, 2.000+ palavras, fontes https e data 08/12/2026', (a) => {
    const faqs = a.faqs ?? [];
    expect(faqs.length).toBe(5);
    for (const faq of faqs) {
      expect(faq.q.trim().length).toBeGreaterThan(10);
      expect(faq.a.trim().length).toBeGreaterThan(40);
    }
    expect(a.sections.length).toBeGreaterThanOrEqual(8);
    for (const s of a.sections) {
      expect(s.paragraphs.length).toBeGreaterThanOrEqual(1);
      for (const p of s.paragraphs) expect(p.trim().length).toBeGreaterThan(40);
    }
    const sectionsWords = wc(a.sections.flatMap((s) => s.paragraphs).join(' '));
    expect(sectionsWords, `${a.slug}: palavras nas seções`).toBeGreaterThanOrEqual(2000);
    expect(wc(articleText(a)), `${a.slug}: palavras totais`).toBeGreaterThanOrEqual(2000);
    expect(a.sources.length).toBeGreaterThanOrEqual(3);
    for (const src of a.sources) {
      expect(src.label.trim().length).toBeGreaterThan(5);
      expect(src.url.startsWith('https://')).toBe(true);
    }
    expect(a.updatedAt).toBe('08/12/2026');
    expect(a.updatedIso).toBe('2026-12-08');
    expect(a.summary.trim().length).toBeGreaterThan(200);
  });

  it('ambos apontam para o simulador de aposentadoria e têm os relatedLinks especificados', () => {
    for (const a of ARTICLES) {
      expect(a.calculatorTo).toBe('/simulador-aposentadoria');
      expect(a.calculatorLabel).toContain('Simulador de Aposentadoria');
    }
    expect(INVALIDEZ.relatedLinks?.map((l) => l.to)).toEqual([
      '/guia/tipos-aposentadoria',
      '/guia/aposentadoria-2026',
      '/aposentadoria',
      '/guia/aposentadoria-pcd',
    ]);
    expect(PCD.relatedLinks?.map((l) => l.to)).toEqual([
      '/guia/tipos-aposentadoria',
      '/guia/aposentadoria-2026',
      '/aposentadoria',
      '/guia/aposentadoria-invalidez',
      // W7 F5-2 (revisão 09/12/2026): /guia/loas-bpc e /loas-bpc tinham 1 só
      // fonte de link de conteúdo; o BPC é tema natural do guia PCD.
      '/guia/loas-bpc',
      '/loas-bpc',
    ]);
    // Os links cruzados entre os dois guias existem nos dois sentidos.
    expect(INVALIDEZ.relatedLinks?.some((l) => l.to === '/guia/aposentadoria-pcd')).toBe(true);
    expect(PCD.relatedLinks?.some((l) => l.to === '/guia/aposentadoria-invalidez')).toBe(true);
  });

  it('2027 aparece só como projeção rotulada, nunca como valor oficial', () => {
    for (const a of ARTICLES) {
      const text = articleText(a);
      expect(text).toMatch(/projeção/i);
      expect(text).toContain('Nada nesta seção é valor oficial');
      expect(text).not.toMatch(/2027[^.]{0,80}oficial/i);
      // A seção de 2027 traz piso e teto projetados.
      expect(text).toContain('R$ 1.741,00');
      expect(text).toContain('R$ 8.933,23');
    }
  });
});

describe('Guia aposentadoria por invalidez — valores-chave travados', () => {
  it('cálculo geral: 60% da média + 2% por ano acima de 20 (homem) / 15 (mulher)', () => {
    const text = articleText(INVALIDEZ);
    expect(text).toContain('60% da média');
    expect(text).toContain('2% por ano');
    expect(text).toContain('20 anos');
    expect(text).toContain('15 anos');
    // Exemplos resolvidos: a aritmética está travada, não só o texto.
    expect(0.6 + 0.02 * (25 - 20)).toBeCloseTo(0.7, 10);
    expect(4000 * 0.7).toBe(2800);
    expect(text).toContain('R$ 2.800,00');
    expect(0.6 + 0.02 * (18 - 15)).toBeCloseTo(0.66, 10);
    expect(3000 * 0.66).toBeCloseTo(1980, 10);
    expect(text).toContain('R$ 1.980,00');
    expect(0.6 + 0.02 * (40 - 20)).toBeCloseTo(1, 10);
    expect(text).toContain('R$ 1.621,00');
    expect(text).toContain('R$ 8.475,55');
  });

  it('100% da média só em acidente de trabalho, doença profissional ou doença do trabalho (EC 103, art. 26, § 3º, II)', () => {
    const text = articleText(INVALIDEZ);
    expect(text).toContain('100% da média');
    expect(text).toContain('acidente de trabalho');
    expect(text).toContain('doença profissional');
    expect(text).toContain('doença do trabalho');
    expect(text).toContain('R$ 4.000,00');
  });

  it('correção STF Tema 1300: doença grave dispensa a carência, mas NÃO dá 100%', () => {
    const text = articleText(INVALIDEZ);
    expect(text).toContain('Tema 1300');
    expect(text).toContain('doença grave');
    // A negação explícita é o coração da correção vs. o briefing.
    expect(text).toMatch(/doença grave[^.]{0,120}NÃO dá 100%|NÃO dá 100%/i);
    expect(text).toContain('60% da média mais 2% por ano');
  });

  it('carência de 12 meses, isenções e lista do art. 151; acréscimo de 25%', () => {
    const text = articleText(INVALIDEZ);
    expect(text).toContain('12 meses');
    expect(text).toContain('12 contribuições');
    expect(text).toContain('acidente de qualquer natureza');
    expect(text).toContain('art. 151');
    expect(text).toContain('neoplasia maligna');
    expect(text).toContain('cardiopatia grave');
    expect(text).toContain('esclerose múltipla');
    // W4 (revisão Leva 4, 08/12/2026): a lista vigente NÃO é a do art. 151
    // em sua redação de 2015 (15 doenças): é a das Portarias MTP/MS
    // nº 22/2022 e MPS/MS nº 15/2026, com 18 condições — a de 2022
    // acrescentou esclerose múltipla, AVE agudo e abdome agudo cirúrgico
    // (só dispensam com quadro agudo + gravidade) e a de 2026 acrescentou
    // a gestação de alto risco. A antiga Portaria MPAS/MS nº 2.998/2001
    // foi revogada e não pode ser citada como a lista vigente.
    expect(text).toContain('Portarias Interministeriais MTP/MS nº 22/2022');
    expect(text).toContain('MPS/MS nº 15/2026');
    expect(text).toContain('gestação de alto risco');
    expect(text).toContain('acidente vascular encefálico');
    expect(text).toContain('abdome agudo cirúrgico');
    expect(text).toContain('transtorno mental grave');
    expect(text).toContain('evolução aguda');
    // A antiga Portaria 2.998/2001 só pode aparecer como norma revogada,
    // nunca como a lista vigente: o texto precisa dizer que foi revogada.
    expect(text).toContain('revogou a antiga Portaria');
    expect(text).not.toContain('tem 15 doenças');
    expect(text).toContain('25%');
    expect(2800 * 1.25).toBe(3500);
    expect(text).toContain('R$ 3.500,00');
    expect(text).toContain('R$ 700,00');
    expect(text).toContain('B32');
    expect(text).toContain('B92');
    expect(text).toContain('perícia');
    expect(text).toContain('Meu INSS');
  });
});

describe('Guia aposentadoria PCD — valores-chave travados (LC 142/2013)', () => {
  it('tempo de contribuição por grau: grave 25/20, moderada 29/24, leve 33/28', () => {
    const text = articleText(PCD);
    expect(text).toContain('25 anos');
    expect(text).toContain('20 anos');
    expect(text).toContain('29 anos');
    expect(text).toContain('24 anos');
    expect(text).toContain('33 anos');
    expect(text).toContain('28 anos');
    expect(text).toContain('LC 142/2013');
    expect(text).toContain('180 contribuições');
  });

  it('por idade: 60 (homem) / 55 (mulher) + 15 anos de contribuição, qualquer grau', () => {
    const text = articleText(PCD);
    expect(text).toContain('60 anos');
    expect(text).toContain('55 anos');
    expect(text).toContain('15 anos de contribuição');
  });

  it('valor: por tempo 100% da média; por idade 70% + 1% por grupo de 12 contribuições, até 100%', () => {
    const text = articleText(PCD);
    expect(text).toContain('100% da média');
    expect(text).toContain('100% do salário de benefício');
    expect(text).toContain('70%');
    expect(text).toContain('1% por grupo de 12 contribuições');
    // Exemplos resolvidos: aritmética travada.
    expect(4000 * 1).toBe(4000);
    expect(text).toContain('R$ 4.000,00');
    expect(0.7 + 0.01 * (180 / 12)).toBeCloseTo(0.85, 10);
    expect(3000 * 0.85).toBe(2550);
    expect(text).toContain('R$ 2.550,00');
    expect(0.7 + 0.01 * (240 / 12)).toBeCloseTo(0.9, 10);
    expect(5000 * 0.9).toBe(4500);
    expect(text).toContain('R$ 4.500,00');
    expect(0.7 + 0.01 * (360 / 12)).toBeCloseTo(1, 10);
    expect(text).toContain('R$ 3.500,00');
    expect(text).toContain('R$ 1.621,00');
    expect(text).toContain('R$ 8.475,55');
  });

  it('avaliação biopsicossocial, IFBrA e EC 103 art. 22 mantendo a LC 142', () => {
    const text = articleText(PCD);
    expect(text).toContain('biopsicossocial');
    expect(text).toContain('IFBrA');
    expect(text).toContain('5.739');
    expect(text).toContain('6.354');
    expect(text).toContain('7.584');
    expect(text).toContain('41 atividades');
    expect(text).toContain('art. 22');
    expect(text).toContain('fator previdenciário');
    expect(text).toContain('Meu INSS');
  });
});
