// Leva 4 — W6: testes do guia LOAS/BPC (/guia/loas-bpc).
// Trava os dados do artigo (título, descrição, slug/H1 únicos, 5 FAQs,
// seções e fontes) e os valores oficiais (Lei nº 8.742/1993, art. 20;
// Decreto nº 6.214/2007; salário mínimo 2026 R$ 1.621,00; limite de
// renda per capita R$ 405,25). O artigo JÁ está registrado em
// src/data/guideArticles.ts (integração Leva 4, 08/12/2026); a unicidade
// é conferida contra os demais artigos registrados (excluindo o próprio).
import { describe, it, expect } from 'vitest';
import { ARTICLE } from '../guidesLeva4/loasBpc';
import { GUIDE_ARTICLES } from '../guideArticles';

const wc = (s: string) => s.split(/\s+/).filter(Boolean).length;
const articleText = [
  ARTICLE.summary,
  ...ARTICLE.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
  ...(ARTICLE.faqs ?? []).flatMap((f) => [f.q, f.a]),
].join(' ');
const sectionsText = ARTICLE.sections.flatMap((s) => s.paragraphs).join(' ');

describe('Guia LOAS/BPC — dados do artigo', () => {
  it('slug é loas-bpc e o título tem até 60 caracteres', () => {
    expect(ARTICLE.slug).toBe('loas-bpc');
    expect(ARTICLE.title.length).toBeLessThanOrEqual(60);
    expect(ARTICLE.title).toContain('LOAS/BPC');
  });

  it('descrição tem entre 100 e 160 caracteres', () => {
    expect(ARTICLE.description.length).toBeGreaterThanOrEqual(100);
    expect(ARTICLE.description.length).toBeLessThanOrEqual(160);
  });

  it('slug, título, descrição e H1 são únicos contra os guias já registrados', () => {
    const registered = Object.values(GUIDE_ARTICLES).filter((a) => a.slug !== ARTICLE.slug);
    expect(registered.map((a) => a.slug)).not.toContain(ARTICLE.slug);
    expect(registered.map((a) => a.title)).not.toContain(ARTICLE.title);
    expect(registered.map((a) => a.description)).not.toContain(ARTICLE.description);
    expect(registered.map((a) => a.h1)).not.toContain(ARTICLE.h1);
  });

  it('tem 5 FAQs, cada uma com pergunta e resposta substanciais', () => {
    const faqs = ARTICLE.faqs ?? [];
    expect(faqs.length).toBe(5);
    for (const faq of faqs) {
      expect(faq.q.trim().length).toBeGreaterThan(10);
      expect(faq.a.trim().length).toBeGreaterThan(40);
    }
  });

  it('tem seções e fontes presentes (12+ seções, 2.000+ palavras nas seções, 4+ fontes https)', () => {
    expect(ARTICLE.sections.length).toBeGreaterThanOrEqual(12);
    for (const s of ARTICLE.sections) {
      expect(s.heading.trim().length).toBeGreaterThan(3);
      expect(s.paragraphs.length).toBeGreaterThanOrEqual(1);
      for (const p of s.paragraphs) expect(p.trim().length).toBeGreaterThan(40);
    }
    expect(wc(sectionsText)).toBeGreaterThanOrEqual(2000);
    expect(ARTICLE.sources.length).toBeGreaterThanOrEqual(4);
    for (const src of ARTICLE.sources) {
      expect(src.label.trim().length).toBeGreaterThan(3);
      expect(src.url.startsWith('https://')).toBe(true);
    }
  });

  it('data de atualização é 08/12/2026 e a calculadora ligada é /loas-bpc', () => {
    expect(ARTICLE.updatedAt).toBe('08/12/2026');
    expect(ARTICLE.updatedIso).toBe('2026-12-08');
    expect(ARTICLE.calculatorTo).toBe('/loas-bpc');
    expect(ARTICLE.calculatorLabel).toBe('Checagem de elegibilidade LOAS/BPC');
  });

  it('relatedLinks são os 4 indicados no briefing', () => {
    const tos = (ARTICLE.relatedLinks ?? []).map((l) => l.to);
    expect(tos).toEqual([
      '/guia/aposentadoria-pcd',
      '/guia/tipos-aposentadoria',
      '/aposentadoria',
      '/guia/aposentadoria-2026',
    ]);
  });
});

describe('Guia LOAS/BPC — valores-chave travados', () => {
  it('limite de renda per capita: 1/4 do mínimo = R$ 405,25 em 2026 (mínimo R$ 1.621,00)', () => {
    expect(articleText).toContain('R$ 405,25');
    expect(articleText).toContain('R$ 1.621,00');
    expect(articleText).toContain('1/4 do salário mínimo');
  });

  it('requisito pessoal: 65 anos ou mais, deficiência de longo prazo de no mínimo 2 anos', () => {
    expect(articleText).toContain('65 anos');
    expect(articleText).toContain('2 anos');
    expect(articleText).toContain('impedimento de longo prazo');
  });

  it('o aviso central aparece: não é aposentadoria, sem 13º, sem pensão por morte, sem contribuição', () => {
    expect(articleText).toContain('não é aposentadoria');
    expect(articleText).toContain('13º');
    expect(articleText).toContain('não gera pensão por morte');
    expect(articleText).toContain('não exige contribuição');
  });

  it('CadÚnico obrigatório e revisão a cada 2 anos estão no texto', () => {
    expect(articleText).toContain('CadÚnico');
    expect(articleText).toContain('revisto a cada 2 anos');
  });

  it('flexibilização da Lei 14.176/2021 é citada com o limite de 1/2 e sem prometer a ampliação', () => {
    expect(articleText).toContain('14.176/2021');
    expect(articleText).toContain('1/2');
    expect(articleText).toContain('não prometem a ampliação');
  });

  it('2027 aparece só como projeção rotulada (mínimo R$ 1.741,00, limite R$ 435,25)', () => {
    expect(articleText).toContain('R$ 1.741,00');
    expect(articleText).toContain('R$ 435,25');
    expect(articleText).toContain('projeção');
    expect(articleText).not.toMatch(/2027[^.]{0,80}oficial[^.]{0,40}R\$ 1\.741/);
  });

  it('há seção própria e explícita de diferenças para a aposentadoria', () => {
    const headings = ARTICLE.sections.map((s) => s.heading);
    expect(headings.some((h) => h.includes('BPC não é aposentadoria'))).toBe(true);
  });

  it('o passo a passo cita Meu INSS, Central 135 e CRAS', () => {
    expect(articleText).toContain('Meu INSS');
    expect(articleText).toContain('135');
    expect(articleText).toContain('CRAS');
    // W4 (revisão Leva 4, 08/12/2026): a fonte oficial do INSS foi
    // atualizada em 08/12/2026 e o tempo médio de novembro de 2026 é de
    // 36 dias, não 37 — a URL mantém o slug antigo (37-dias), mas o texto
    // vigente diz 36.
    expect(articleText).toContain('36 dias');
    expect(articleText).not.toContain('37 dias');
  });
});
