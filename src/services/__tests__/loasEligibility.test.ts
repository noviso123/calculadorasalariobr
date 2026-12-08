// Leva 4 — W6: testes da checagem de elegibilidade ao BPC/LOAS.
// Valores oficiais travados: salário mínimo 2026 R$ 1.621,00 (Decreto
// nº 12.797/2025); limite de renda per capita 1/4 = R$ 405,25 (LOAS,
// art. 20, § 3º); idade mínima 65 anos; impedimento de longo prazo de
// no mínimo 2 anos (art. 20, § 10).
import { describe, it, expect } from 'vitest';
import {
  checkLoasEligibility,
  LOAS_2027_PROJECTION,
  LOAS_BENEFIT_VALUE_2026,
  LOAS_INCOME_LIMIT_2026,
  LOAS_INCOME_LIMIT_FRACTION,
  LOAS_LONG_TERM_IMPAIRMENT_YEARS,
  LOAS_MINIMUM_AGE,
  LOAS_MINIMUM_WAGE_2026,
  type LoasEligibilityInput,
} from '../loasEligibility';

const base: LoasEligibilityInput = {
  familyIncome: 1200,
  familyMembers: 4,
  age: 70,
  hasLongTermDisability: false,
  cadUnicoUpToDate: true,
};

describe('LOAS/BPC — constantes oficiais de 2026', () => {
  it('salário mínimo 2026 é R$ 1.621,00 e o limite per capita é 1/4 = R$ 405,25', () => {
    expect(LOAS_MINIMUM_WAGE_2026).toBe(1621);
    expect(LOAS_INCOME_LIMIT_FRACTION).toBe(0.25);
    expect(LOAS_INCOME_LIMIT_2026).toBe(405.25);
    expect(LOAS_BENEFIT_VALUE_2026).toBe(1621);
  });

  it('idade mínima é 65 anos e o impedimento de longo prazo é de no mínimo 2 anos', () => {
    expect(LOAS_MINIMUM_AGE).toBe(65);
    expect(LOAS_LONG_TERM_IMPAIRMENT_YEARS).toBe(2);
  });

  it('projeção 2027 é rotulada como projeção: mínimo R$ 1.741,00 e limite R$ 435,25', () => {
    expect(LOAS_2027_PROJECTION.minimumWage).toBe(1741);
    expect(LOAS_2027_PROJECTION.incomeLimit).toBe(435.25);
    expect(LOAS_2027_PROJECTION.benefitValue).toBe(1741);
  });
});

describe('LOAS/BPC — cálculo da renda per capita', () => {
  it('renda R$ 1.200 com 4 membros = R$ 300,00 por pessoa', () => {
    const r = checkLoasEligibility(base);
    expect(r.perCapitaIncome).toBe(300);
    expect(r.incomeLimit).toBe(405.25);
    expect(r.minimumWage).toBe(1621);
    expect(r.benefitValue).toBe(1621);
  });

  it('renda exatamente no limite (R$ 1.621,00 com 4 membros = R$ 405,25) é elegível por renda', () => {
    const r = checkLoasEligibility({ ...base, familyIncome: 1621, familyMembers: 4 });
    expect(r.perCapitaIncome).toBe(405.25);
    expect(r.incomeEligible).toBe(true);
  });

  it('renda um centavo acima do limite por pessoa não passa (R$ 1.621,04 com 4 membros)', () => {
    const r = checkLoasEligibility({ ...base, familyIncome: 1621.04, familyMembers: 4 });
    expect(r.perCapitaIncome).toBe(405.26);
    expect(r.incomeEligible).toBe(false);
    expect(r.status).toBe('not_eligible_income');
  });

  it('família de 1 pessoa: a renda total é a própria renda per capita', () => {
    const r = checkLoasEligibility({ ...base, familyIncome: 400, familyMembers: 1 });
    expect(r.perCapitaIncome).toBe(400);
    expect(r.incomeEligible).toBe(true);
  });

  it('membros zerados ou negativos são tratados como 1 (sem divisão por zero)', () => {
    const r = checkLoasEligibility({ ...base, familyMembers: 0 });
    expect(r.perCapitaIncome).toBe(1200);
    expect(Number.isFinite(r.perCapitaIncome)).toBe(true);
  });

  it('renda negativa é tratada como zero', () => {
    const r = checkLoasEligibility({ ...base, familyIncome: -500 });
    expect(r.perCapitaIncome).toBe(0);
  });
});

describe('LOAS/BPC — fronteira de arredondamento (W3: comparação usa o per capita exato)', () => {
  it('renda R$ 1.621,01 com 4 membros: per capita real R$ 405,2525 NÃO passa, mesmo exibindo R$ 405,25', () => {
    const r = checkLoasEligibility({ ...base, familyIncome: 1621.01, familyMembers: 4 });
    // O valor exibido é arredondado aos centavos, mas a decisão usa o exato.
    expect(r.perCapitaIncome).toBe(405.25);
    expect(r.incomeEligible).toBe(false);
    expect(r.status).toBe('not_eligible_income');
    expect(r.requirements.find((req) => req.key === 'income')?.detail).toContain('sem arredondamento');
  });

  it('renda R$ 1.621,02 com 4 membros (per capita real R$ 405,255) também não passa', () => {
    const r = checkLoasEligibility({ ...base, familyIncome: 1621.02, familyMembers: 4 });
    expect(r.perCapitaIncome).toBe(405.26);
    expect(r.incomeEligible).toBe(false);
    expect(r.status).toBe('not_eligible_income');
  });

  it('renda R$ 1.620,99 com 4 membros (per capita real R$ 405,2475) passa — está abaixo do limite', () => {
    const r = checkLoasEligibility({ ...base, familyIncome: 1620.99, familyMembers: 4 });
    expect(r.perCapitaIncome).toBe(405.25);
    expect(r.incomeEligible).toBe(true);
    expect(r.status).toBe('eligible');
  });
});

describe('LOAS/BPC — exclusão do art. 20, § 14 (Lei nº 13.982/2020)', () => {
  it('família de 4 com renda R$ 2.000,00 incluindo 1 BPC de outro membro: sem a exclusão reprova, com ela aprova', () => {
    const without = checkLoasEligibility({ ...base, familyIncome: 2000, familyMembers: 4 });
    expect(without.perCapitaIncome).toBe(500);
    expect(without.incomeEligible).toBe(false);
    expect(without.status).toBe('not_eligible_income');

    const withExclusion = checkLoasEligibility({
      ...base,
      familyIncome: 2000,
      familyMembers: 4,
      otherBenefitUpToMinimumWage: true,
    });
    expect(withExclusion.excludedIncome).toBe(1621);
    expect(withExclusion.countedIncome).toBe(379);
    // (2000 − 1621) / 4 = R$ 94,75 por pessoa.
    expect(withExclusion.perCapitaIncome).toBe(94.75);
    expect(withExclusion.incomeEligible).toBe(true);
    expect(withExclusion.status).toBe('eligible');
    expect(withExclusion.requirements.find((req) => req.key === 'income')?.detail).toContain('§ 14');
  });

  it('renda menor que 1 salário mínimo com a exclusão marcada: renda contada zera, sem ficar negativa', () => {
    const r = checkLoasEligibility({
      ...base,
      familyIncome: 1000,
      familyMembers: 2,
      otherBenefitUpToMinimumWage: true,
    });
    expect(r.excludedIncome).toBe(1621);
    expect(r.countedIncome).toBe(0);
    expect(r.perCapitaIncome).toBe(0);
    expect(r.incomeEligible).toBe(true);
  });

  it('sem a opção marcada, nada é excluído (compatibilidade com o comportamento anterior)', () => {
    const r = checkLoasEligibility({ ...base, familyIncome: 2000, familyMembers: 4 });
    expect(r.excludedIncome).toBe(0);
    expect(r.countedIncome).toBe(2000);
  });
});

describe('LOAS/BPC — resultado por requisito', () => {
  it('idoso de 70 anos, renda dentro do limite e CadÚnico ok: elegível', () => {
    const r = checkLoasEligibility(base);
    expect(r.status).toBe('eligible');
    expect(r.statusLabel).toContain('Elegível');
    expect(r.subjectEligible).toBe(true);
    expect(r.requirements.every((req) => req.met)).toBe(true);
    expect(r.missing).toEqual([]);
  });

  it('idoso com exatamente 65 anos cumpre o requisito de idade', () => {
    const r = checkLoasEligibility({ ...base, age: 65 });
    expect(r.subjectEligible).toBe(true);
    expect(r.status).toBe('eligible');
  });

  it('idoso com 64 anos, sem deficiência: não elegível por requisito', () => {
    const r = checkLoasEligibility({ ...base, age: 64 });
    expect(r.status).toBe('not_eligible_requirement');
    expect(r.subjectEligible).toBe(false);
    expect(r.missing.length).toBeGreaterThan(0);
  });

  it('pessoa com deficiência de longo prazo, 30 anos: cumpre o requisito pessoal', () => {
    const r = checkLoasEligibility({ ...base, age: 30, hasLongTermDisability: true });
    expect(r.subjectEligible).toBe(true);
    // Mesmo com tudo conferido, a deficiência depende da avaliação
    // médica e social do INSS (LOAS, art. 20, § 6º).
    expect(r.status).toBe('probably_eligible_pending_assessment');
    expect(r.missing).toContain('Avaliação médica e social do INSS (perícia médica e avaliação social)');
  });

  it('pessoa com deficiência de 10 anos: qualquer idade vale, desde que o impedimento seja de longo prazo', () => {
    const r = checkLoasEligibility({ ...base, age: 10, hasLongTermDisability: true });
    expect(r.subjectEligible).toBe(true);
    expect(r.status).toBe('probably_eligible_pending_assessment');
  });

  it('idoso elegível por idade e renda, mas sem CadÚnico atualizado: provavelmente elegível, pendente', () => {
    const r = checkLoasEligibility({ ...base, cadUnicoUpToDate: false });
    expect(r.status).toBe('probably_eligible_pending_assessment');
    expect(r.requirements.find((req) => req.key === 'cadunico')?.met).toBe(false);
    expect(r.missing.some((m) => m.includes('CadÚnico'))).toBe(true);
  });

  it('renda acima do limite derruba mesmo com idade e CadÚnico ok: não elegível por renda', () => {
    const r = checkLoasEligibility({ ...base, familyIncome: 3000, familyMembers: 4 });
    expect(r.perCapitaIncome).toBe(750);
    expect(r.status).toBe('not_eligible_income');
    expect(r.requirements.find((req) => req.key === 'income')?.met).toBe(false);
  });

  it('sem requisito pessoal, a renda não salva: requisito tem prioridade sobre a renda', () => {
    const r = checkLoasEligibility({ ...base, age: 40, familyIncome: 0 });
    expect(r.status).toBe('not_eligible_requirement');
  });

  it('checklist tem os 3 requisitos (pessoal, renda e CadÚnico), cada um com rótulo e detalhe', () => {
    const r = checkLoasEligibility(base);
    expect(r.requirements.map((req) => req.key)).toEqual(['subject', 'income', 'cadunico']);
    for (const req of r.requirements) {
      expect(req.label.length).toBeGreaterThan(10);
      expect(req.detail.length).toBeGreaterThan(10);
    }
  });
});
