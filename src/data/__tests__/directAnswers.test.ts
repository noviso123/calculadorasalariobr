import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import {
  DIRECT_ANSWERS,
  PILLAR_VIEWS,
  countWords,
  getDirectAnswer,
  DIRECT_ANSWER_WORD_MIN,
  DIRECT_ANSWER_WORD_MAX,
} from '../directAnswers';
import { REGISTRY_2026, REGISTRY_2027 } from '../../config/taxParametersRegistry';
import { formatCurrency } from '../../utils/formatters';

const read = (p: string) => fs.readFileSync(p, 'utf-8');

const EXPECTED_PILLARS = [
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

describe('directAnswers — 14 pilares, 40–60 palavras', () => {
  it('PILLAR_VIEWS são exatamente os 14 pilares', () => {
    expect([...PILLAR_VIEWS].sort()).toEqual([...EXPECTED_PILLARS].sort());
    expect(Object.keys(DIRECT_ANSWERS).sort()).toEqual([...EXPECTED_PILLARS].sort());
  });

  it.each(EXPECTED_PILLARS)('%s tem resposta direta com 40–60 palavras', (pillar) => {
    const text = DIRECT_ANSWERS[pillar];
    expect(text, `resposta ausente: ${pillar}`).toBeDefined();
    const words = countWords(text);
    expect(words, `${pillar}: ${words} palavras`).toBeGreaterThanOrEqual(DIRECT_ANSWER_WORD_MIN);
    expect(words, `${pillar}: ${words} palavras`).toBeLessThanOrEqual(DIRECT_ANSWER_WORD_MAX);
  });

  it('as 14 respostas são diferentes entre si', () => {
    const texts = Object.values(DIRECT_ANSWERS);
    expect(new Set(texts).size).toBe(14);
  });

  it('getDirectAnswer devolve undefined fora dos pilares (nada renderiza)', () => {
    expect(getDirectAnswer('salary')).toBe(DIRECT_ANSWERS.salary);
    expect(getDirectAnswer('porcentagem')).toBeUndefined();
    expect(getDirectAnswer('guias')).toBeUndefined();
    expect(getDirectAnswer('rota-inexistente')).toBeUndefined();
  });
});

describe('directAnswers — só valores do registry (nada inventado)', () => {
  // Todos os valores monetários das respostas têm de existir no registry:
  // qualquer "R$ X" fora desta lista é um número inventado.
  const ALLOWED_AMOUNTS = new Set([
    formatCurrency(REGISTRY_2026.minimumWage.value),
    formatCurrency(REGISTRY_2026.inssTable.value.ceiling),
    formatCurrency(REGISTRY_2026.irRedutor.value.exemptionLimit),
    formatCurrency(REGISTRY_2026.irRedutor.value.transitionCeiling),
    formatCurrency(REGISTRY_2026.irpfTable.value.deductionPerDependent),
    formatCurrency(REGISTRY_2026.irpfTable.value.simplifiedDiscount),
    formatCurrency(REGISTRY_2026.unemploymentTable.value.minValue),
    formatCurrency(REGISTRY_2026.unemploymentTable.value.maxValue),
    formatCurrency(REGISTRY_2027.unemploymentTable.value.maxValue),
    formatCurrency(REGISTRY_2026.pisPasep.value.incomeLimit),
    formatCurrency(REGISTRY_2026.pisPasep.value.maxValue),
    formatCurrency(REGISTRY_2026.meiDas.value.services),
    formatCurrency(
      Math.max(...REGISTRY_2026.fgtsRules.value.birthdayBrackets.map((b) => b.additionalParcel)),
    ),
  ]);

  it('todo valor "R$ X,XX" das respostas existe no registry', () => {
    const all = Object.values(DIRECT_ANSWERS).join(' ');
    // NBSP: formatCurrency usa espaço inseparável ("R$\u00A01.621,00").
    const amounts = all.match(/R\$\s[\d.]+,\d{2}/g) ?? [];
    expect(amounts.length).toBeGreaterThan(0);
    for (const amount of amounts) {
      expect(ALLOWED_AMOUNTS.has(amount), `valor fora do registry: ${amount}`).toBe(true);
    }
  });

  it('os únicos "R$ N mil" são o teto MEI (R$ 81 mil) e o piso alta renda (R$ 600 mil)', () => {
    const all = Object.values(DIRECT_ANSWERS).join(' ');
    const mils = all.match(/R\$\s\d+ mil/g) ?? [];
    expect(mils.sort()).toEqual(['R$ 600 mil', 'R$ 81 mil']);
    expect(REGISTRY_2026.meiDas.value.annualLimit).toBe(81000);
    expect(REGISTRY_2026.irRedutor.value.highIncomeFloorAnnual).toBe(600000);
  });

  it('toda menção a 2027 é rotulada como projeção', () => {
    for (const [pillar, text] of Object.entries(DIRECT_ANSWERS)) {
      if (text.includes('2027')) {
        expect(/proje/.test(text), `${pillar} cita 2027 sem rótulo de projeção`).toBe(true);
      }
    }
    // Os valores 2027 de mínimo e teto INSS não entram nas respostas dos pilares.
    const all = Object.values(DIRECT_ANSWERS).join(' ');
    expect(all).not.toContain('1.741');
    expect(all).not.toContain('8.933,23');
  });

  it('cada pilar cita seus valores-chave do registry', () => {
    const inssCeiling = formatCurrency(REGISTRY_2026.inssTable.value.ceiling);
    const irExemption = formatCurrency(REGISTRY_2026.irRedutor.value.exemptionLimit);
    const dependent = formatCurrency(REGISTRY_2026.irpfTable.value.deductionPerDependent);
    expect(DIRECT_ANSWERS.salary).toContain(inssCeiling);
    expect(DIRECT_ANSWERS.salary).toContain(irExemption);
    expect(DIRECT_ANSWERS.salary).toContain(dependent);
    expect(DIRECT_ANSWERS.unemployment).toContain(
      formatCurrency(REGISTRY_2026.unemploymentTable.value.maxValue),
    );
    expect(DIRECT_ANSWERS.unemployment).toContain(
      formatCurrency(REGISTRY_2027.unemploymentTable.value.maxValue),
    );
    expect(DIRECT_ANSWERS.fgts).toContain(formatCurrency(2900));
    expect(DIRECT_ANSWERS.pis).toContain(
      formatCurrency(REGISTRY_2026.pisPasep.value.incomeLimit),
    );
    expect(DIRECT_ANSWERS.compare).toContain(formatCurrency(REGISTRY_2026.meiDas.value.services));
    expect(DIRECT_ANSWERS.irpf).toContain(
      formatCurrency(REGISTRY_2026.irRedutor.value.transitionCeiling),
    );
    expect(DIRECT_ANSWERS.irpf).toContain(
      formatCurrency(REGISTRY_2026.irpfTable.value.simplifiedDiscount),
    );
    expect(DIRECT_ANSWERS.tables).toContain(inssCeiling);
    expect(DIRECT_ANSWERS.tables).toContain(irExemption);
    expect(DIRECT_ANSWERS.tables).toContain(
      formatCurrency(REGISTRY_2026.unemploymentTable.value.maxValue),
    );
  });
});

describe('directAnswers — fiação de renderização', () => {
  it('DirectAnswer renderiza só pilares e SEOContent o coloca no topo', () => {
    const component = read('src/components/DirectAnswer.tsx');
    expect(component).toContain('getDirectAnswer(view)');
    expect(component).toContain('if (!answer) return null;');
    expect(component).toContain('Resposta direta:');
    const seo = read('src/components/SEOContent.tsx');
    expect(seo).toContain("import DirectAnswer from './DirectAnswer';");
    expect(seo).toContain('<DirectAnswer view={view} />');
  });
});
