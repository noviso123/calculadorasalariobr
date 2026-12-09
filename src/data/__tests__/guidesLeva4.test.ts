// Leva 4 — W4: guia novo /guia/tipos-aposentadoria.
// Trava os dados do artigo: título/descrição/H1, unicidade contra os guias
// já registrados, FAQs, seções, fontes e os valores-chave de 2026.
// NOTA (integração Leva 4, 08/12/2026): o artigo JÁ está registrado em
// guideArticles.ts, por isso o teste de unicidade compara contra os demais
// guias registrados (excluindo o próprio artigo) e NÃO verifica rotas em
// routes.txt para as rotas dos outros trabalhadores — a integração registra
// todas juntas no fim.
import { describe, it, expect } from 'vitest';
import { ARTICLE } from '../guidesLeva4/tiposAposentadoria';
import { GUIDE_ARTICLES } from '../guideArticles';

const wc = (s: string) => s.split(/\s+/).filter(Boolean).length;
const articleText = () =>
  [
    ARTICLE.summary,
    ...ARTICLE.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
    ...(ARTICLE.faqs ?? []).flatMap((f) => [f.q, f.a]),
  ].join(' ');

describe('Guia Leva 4 — tipos-aposentadoria: dados do artigo', () => {
  it('slug, título (≤60), descrição (100–160), H1 e datas', () => {
    expect(ARTICLE.slug).toBe('tipos-aposentadoria');
    expect(ARTICLE.title.length).toBeLessThanOrEqual(60);
    expect(ARTICLE.description.length).toBeGreaterThanOrEqual(100);
    expect(ARTICLE.description.length).toBeLessThanOrEqual(160);
    expect(ARTICLE.h1.length).toBeGreaterThan(ARTICLE.title.length);
    expect(ARTICLE.updatedAt).toBe('08/12/2026');
    expect(ARTICLE.updatedIso).toBe('2026-12-08');
  });

  it('título, descrição e H1 são únicos contra os guias já registrados', () => {
    const others = Object.values(GUIDE_ARTICLES).filter((x) => x.slug !== ARTICLE.slug);
    expect(others.map((x) => x.title)).not.toContain(ARTICLE.title);
    expect(others.map((x) => x.description)).not.toContain(ARTICLE.description);
    expect(others.map((x) => x.h1)).not.toContain(ARTICLE.h1);
    expect(others.map((x) => x.slug)).not.toContain(ARTICLE.slug);
  });

  it('é extenso e completo: 2.000+ palavras nas seções, 10+ seções, 3–5 FAQs', () => {
    const sectionsWords = wc(ARTICLE.sections.flatMap((s) => s.paragraphs).join(' '));
    const totalWords = wc(articleText());
    expect(sectionsWords).toBeGreaterThanOrEqual(2000);
    expect(totalWords).toBeGreaterThanOrEqual(2000);
    expect(ARTICLE.sections.length).toBeGreaterThanOrEqual(10);
    for (const s of ARTICLE.sections) {
      expect(s.heading.trim().length).toBeGreaterThan(5);
      expect(s.paragraphs.length).toBeGreaterThanOrEqual(2);
      for (const p of s.paragraphs) expect(p.trim().length).toBeGreaterThan(80);
    }
    const faqs = ARTICLE.faqs ?? [];
    expect(faqs.length).toBeGreaterThanOrEqual(3);
    expect(faqs.length).toBeLessThanOrEqual(5);
    for (const faq of faqs) {
      expect(faq.q.trim().length).toBeGreaterThan(10);
      expect(faq.a.trim().length).toBeGreaterThan(40);
    }
  });

  it('separa RGPS de RPPS logo na abertura e cobre todos os tipos pedidos', () => {
    expect(ARTICLE.sections[0].heading).toMatch(/RGPS e RPPS/);
    expect(
      [ARTICLE.sections[0].heading, ...ARTICLE.sections[0].paragraphs].join(' '),
    ).toMatch(/nunca misture|não se misturam/i);
    for (const heading of [
      'por idade',
      'tempo de contribuição',
      'especial',
      'rural',
      'professor',
      'pessoa com deficiência',
      'incapacidade permanente',
      'Servidor público',
    ]) {
      expect(
        ARTICLE.sections.some((s) => s.heading.toLowerCase().includes(heading.toLowerCase())),
        `falta seção de ${heading}`,
      ).toBe(true);
    }
  });

  it('aponta para o simulador e para os guias próprios de PCD e invalidez', () => {
    expect(ARTICLE.calculatorTo).toBe('/simulador-aposentadoria');
    expect(ARTICLE.calculatorLabel).toBe('Simulador de aposentadoria');
    const tos = (ARTICLE.relatedLinks ?? []).map((l) => l.to);
    for (const to of [
      '/aposentadoria',
      '/guia/aposentadoria-2026',
      '/guia/aposentadoria-invalidez',
      '/guia/aposentadoria-pcd',
      '/pensao-por-morte',
      '/salario-aposentado',
    ]) {
      expect(tos).toContain(to);
    }
    for (const link of ARTICLE.relatedLinks ?? []) {
      expect(link.to.startsWith('/')).toBe(true);
      expect(link.label.trim().length).toBeGreaterThan(5);
    }
    // As seções-resumo apontam para os guias completos (outro trabalhador).
    expect(articleText()).toContain('/guia/aposentadoria-pcd');
    expect(articleText()).toContain('/guia/aposentadoria-invalidez');
  });

  it('fontes presentes, todas https, incluindo EC 103/2019 e LC 142/2013', () => {
    expect(ARTICLE.sources.length).toBeGreaterThanOrEqual(3);
    for (const src of ARTICLE.sources) {
      expect(src.url.startsWith('https://')).toBe(true);
      expect(src.label.trim().length).toBeGreaterThan(5);
    }
    const urls = ARTICLE.sources.map((s) => s.url);
    expect(urls).toContain('https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc103.htm');
    expect(urls).toContain('https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp142.htm');
    expect(urls.some((u) => u.includes('gov.br/inss'))).toBe(true);
  });

  it('sem nome de usuário, CPF ou CNPJ no artigo', () => {
    const text = articleText();
    expect(text).not.toMatch(/jhonatan|satiro/i);
    expect(text).not.toMatch(/\d{3}\.\d{3}\.\d{3}-\d{2}/);
    expect(text).not.toMatch(/\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/);
  });
});

describe('Guia Leva 4 — tipos-aposentadoria: valores-chave travados', () => {
  it('transição 2026: 59 anos e 6 meses / 64 anos e 6 meses e 93 / 103 pontos (não os de 2025)', () => {
    const text = articleText();
    expect(text).toContain('59 anos e 6 meses');
    expect(text).toContain('64 anos e 6 meses');
    expect(text).toContain('93 pontos');
    expect(text).toContain('103 pontos');
    expect(text).toContain('57 anos');
    expect(text).toContain('60 anos');
  });

  it('regra permanente 62/65, benefício 60% + 2%/ano, piso R$ 1.621,00 e teto R$ 8.475,55', () => {
    const text = articleText();
    expect(text).toContain('60% da média');
    expect(text).toContain('2% por ano');
    expect(text).toContain('R$ 1.621,00');
    expect(text).toContain('R$ 8.475,55');
    expect(text).toContain('62 anos');
    expect(text).toContain('65 anos');
  });

  it('PCD (LC 142/2013): grave 25/20, moderada 29/24, leve 33/28; idade 60/55 com 15 anos', () => {
    const text = articleText();
    expect(text).toContain('25 anos (homem) ou 20 anos (mulher) com deficiência grave');
    expect(text).toContain('29 ou 24 anos com deficiência moderada');
    expect(text).toContain('33 ou 28 anos com deficiência leve');
    expect(text).toContain('60 anos (homem) ou 55 anos (mulher)');
    expect(text).toContain('100% do salário de benefício');
  });

  it('incapacidade permanente: carência de 12 meses, 100% da média no acidente de trabalho, adicional de 25%', () => {
    const text = articleText();
    expect(text).toContain('12 contribuições mensais');
    expect(text).toContain('100% da média');
    expect(text).toContain('adicional de 25%');
    expect(text).toContain('Portarias Interministeriais MTP/MS nº 22/2022');
    // W4 (revisão Leva 4, 08/12/2026): a lista de doenças que dispensam
    // a carência tem 18 itens — a Portaria MPS/MS nº 15/2026 acrescentou
    // a gestação de alto risco à lista da Portaria 22/2022; AVE agudo e
    // abdome agudo cirúrgico só dispensam com quadro agudo + gravidade.
    expect(text).toContain('MPS/MS nº 15/2026');
    expect(text).toContain('gestação de alto risco');
    expect(text).toContain('evolução aguda');
  });

  it('professor RGPS: pontos 88/98, idade 54 anos e 6 meses / 59 anos e 6 meses, 25/30 anos de magistério', () => {
    const text = articleText();
    expect(text).toContain('88 pontos');
    expect(text).toContain('98 pontos');
    expect(text).toContain('54 anos e 6 meses');
    expect(text).toContain('59 anos e 6 meses');
    expect(text).toContain('25 anos de magistério');
    expect(text).toContain('30 anos');
  });

  it('rural: 55/60 anos e 15 anos de atividade; especial: 15, 20 ou 25 anos, sem idade mínima (ADI 6.309)', () => {
    const text = articleText();
    expect(text).toContain('60 anos (homem) ou 55 anos (mulher)');
    expect(text).toContain('15 anos de atividade rural');
    expect(text).toContain('15 anos para a exposição mais grave');
    expect(text).toContain('ADI 6.309');
    // W4 (revisão Leva 4, 08/12/2026): a transição por pontos da especial
    // (66/76/86, fixa, sem subir a cada ano) não foi alterada pela ADI
    // 6.309 e precisa estar no guia; e a ressalva da ADI — embargos
    // pendentes, sem trânsito em julgado, INSS ainda exige a idade mínima
    // administrativamente — precisa estar também na FAQ, não só na seção 5.
    expect(text).toContain('66 pontos');
    expect(text).toContain('76 pontos');
    expect(text).toContain('86 pontos');
    expect(text).toContain('embargos pendentes');
    const faqEspecial = (ARTICLE.faqs ?? []).find((f) => f.q.includes('aposentadoria especial'));
    expect(faqEspecial, 'falta a FAQ da aposentadoria especial').toBeDefined();
    expect(faqEspecial!.a).toContain('embargos pendentes');
    expect(faqEspecial!.a).toContain('INSS continua exigindo a idade mínima');
  });

  it('RPPS federal: permanente 62/65 com 25/10/5; transição pontos 57/62 e pedágio 100% 57/60; compulsória 75 anos', () => {
    const text = articleText();
    expect(text).toContain('25 anos de contribuição, 10 anos de efetivo exercício no serviço público e 5 anos no cargo');
    expect(text).toContain('57 anos de idade (mulher) ou 62 anos (homem)');
    expect(text).toContain('57 anos (mulher) ou 60 anos (homem)');
    expect(text).toContain('75 anos');
    expect(text).toContain('integralidade e a paridade');
  });

  it('2027 é sempre projeção rotulada, nunca valor oficial', () => {
    const text = articleText();
    expect(text).toMatch(/projeção/i);
    expect(text).toContain('Nada nesta seção é valor oficial');
    expect(text).toContain('R$ 1.741,00');
    expect(text).toContain('94 pontos');
    expect(text).toContain('104 pontos');
  });

  it('exemplos numéricos conferidos: PCD 85% (R$ 2.550,00), invalidez 70% (R$ 2.800,00), RPPS 80% (R$ 4.800,00)', () => {
    const text = articleText();
    // PCD por idade: 70% + 15% = 85% de R$ 3.000,00.
    expect(text).toContain('85% da média');
    expect(text).toContain('R$ 2.550,00');
    // Invalidez comum: 60% + 2% × 5 = 70% de R$ 4.000,00; acidente de trabalho: 100%.
    expect(text).toContain('R$ 2.800,00');
    expect(text).toContain('R$ 4.000,00');
    // RPPS permanente: 60% + 2% × 10 = 80% de R$ 6.000,00.
    expect(text).toContain('R$ 4.800,00');
    // Professora: 60% + 2% × 17 = 94% de R$ 5.000,00.
    expect(text).toContain('R$ 4.700,00');
    // Idade RGPS (reescrita D-G3, 09/12/2026): mulher 65 anos, 22 anos,
    // média R$ 4.500,00 — 60% + 2% × 7 = 74% → R$ 3.330,00; com 25 anos,
    // 80% → R$ 3.600,00. Homem com os mesmos 22 anos: 64% → R$ 2.880,00.
    expect(text).toContain('R$ 3.330,00');
    expect(text).toContain('R$ 3.600,00');
    expect(text).toContain('R$ 2.880,00');
    // Pedágio 100%: 100% de R$ 5.000,00 vs 94% (R$ 4.700,00).
    expect(text).toContain('R$ 5.000,00');
  });
});
