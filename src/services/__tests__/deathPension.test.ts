// Pensão por morte do INSS — EC 103/2019, art. 23 (valor) e Lei 13.135/2015
// + Portaria ME 424/2020 (duração, óbitos a partir de 01/01/2021).
// Piso = salário mínimo (R$ 1.621,00); teto = teto do INSS (R$ 8.475,55) — 2026.
import { describe, it, expect } from 'vitest';
import {
  FAMILY_QUOTA_RATE,
  MAX_QUOTA_RATE,
  PER_DEPENDENT_QUOTA_RATE,
  calculateDeathPension,
  pensionDurationYears,
} from '../deathPension';

const base = {
  deceasedBenefit: 3000,
  dependents: 1,
  spouseAge: 50,
  meetsMinimumRequirements: true,
};

describe('cota familiar (EC 103/2019, art. 23)', () => {
  it('50% cota familiar + 10% por dependente, teto 100%', () => {
    expect(FAMILY_QUOTA_RATE).toBe(0.5);
    expect(PER_DEPENDENT_QUOTA_RATE).toBe(0.1);
    expect(MAX_QUOTA_RATE).toBe(1);
  });

  it('1 dependente → 60% (R$ 3.000 → R$ 1.800)', () => {
    const r = calculateDeathPension(base);
    expect(r.quotaRate).toBe(0.6);
    expect(r.monthlyValue).toBe(1800);
    expect(r.familyQuota).toBe(1500);
    expect(r.dependentsQuota).toBe(300);
    expect(r.perDependentValue).toBe(1800);
  });

  it('2 dependentes → 70%; 3 → 80%; 4 → 90%; 5 ou mais → 100%', () => {
    expect(calculateDeathPension({ ...base, dependents: 2 }).monthlyValue).toBe(2100);
    expect(calculateDeathPension({ ...base, dependents: 3 }).monthlyValue).toBe(2400);
    expect(calculateDeathPension({ ...base, dependents: 4 }).monthlyValue).toBe(2700);
    expect(calculateDeathPension({ ...base, dependents: 5 }).monthlyValue).toBe(3000);
    expect(calculateDeathPension({ ...base, dependents: 9 }).monthlyValue).toBe(3000);
    expect(calculateDeathPension({ ...base, dependents: 9 }).quotaRate).toBe(1);
  });

  it('morte por acidente/doença do trabalho → 100% com qualquer nº de dependentes', () => {
    const r = calculateDeathPension({ ...base, dependents: 1, deathByAccident: true });
    expect(r.quotaRate).toBe(1);
    expect(r.monthlyValue).toBe(3000);
  });

  it('dependente inválido/deficiente → 100% (EC 103/2019, art. 23, § 2º)', () => {
    // Caso do W5 (Frente 3): base R$ 4.000, 1 dependente inválido → R$ 4.000
    // (antes o motor devolvia R$ 2.400, 60%, e a view só avisava em rodapé).
    const r = calculateDeathPension({
      deceasedBenefit: 4000,
      dependents: 1,
      spouseAge: 50,
      meetsMinimumRequirements: true,
      hasDisabledDependent: true,
    });
    expect(r.quotaRate).toBe(1);
    expect(r.monthlyValue).toBe(4000);
    expect(r.perDependentValue).toBe(4000);
    // Sem o flag, o mesmo caso dá 60% (controle).
    const control = calculateDeathPension({
      deceasedBenefit: 4000,
      dependents: 1,
      spouseAge: 50,
      meetsMinimumRequirements: true,
    });
    expect(control.monthlyValue).toBe(2400);
  });

  it('com dependente inválido, a "cota por dependente" é o complemento até 100% (50% da base), não N × 10%', () => {
    const r = calculateDeathPension({ ...base, dependents: 1, hasDisabledDependent: true });
    expect(r.familyQuota).toBe(1500);
    expect(r.dependentsQuota).toBe(1500);
    expect(r.familyQuota + r.dependentsQuota).toBe(r.monthlyValue);
    const r3 = calculateDeathPension({ ...base, dependents: 3, hasDisabledDependent: true });
    expect(r3.dependentsQuota).toBe(1500);
    expect(r3.monthlyValue).toBe(3000);
  });

  it('no acidente, a "cota por dependente" é o complemento até 100% (50% da base), não N × 10%', () => {
    // W3: a view rotulava essa linha como "1 × 10%" (R$ 300) quando o valor
    // exibido era R$ 1.500 — o rótulo foi corrigido na view; o motor trava
    // a semântica aqui.
    const r = calculateDeathPension({ ...base, dependents: 1, deathByAccident: true });
    expect(r.familyQuota).toBe(1500);
    expect(r.dependentsQuota).toBe(1500);
    expect(r.familyQuota + r.dependentsQuota).toBe(r.monthlyValue);
    const r3 = calculateDeathPension({ ...base, dependents: 3, deathByAccident: true });
    expect(r3.dependentsQuota).toBe(1500);
    expect(r3.monthlyValue).toBe(3000);
  });
});

describe('piso e teto (2026)', () => {
  it('valor abaixo do salário mínimo é elevado ao piso de R$ 1.621,00', () => {
    // Benefício de R$ 1.621 com 1 dependente daria R$ 972,60 → piso.
    const r = calculateDeathPension({ ...base, deceasedBenefit: 1621 });
    expect(r.monthlyValue).toBe(1621);
    expect(r.floorApplied).toBe(true);
  });

  it('benefício acima do teto do INSS é travado em R$ 8.475,55', () => {
    const r = calculateDeathPension({ ...base, deceasedBenefit: 20000, dependents: 5 });
    expect(r.baseBenefit).toBe(8475.55);
    expect(r.baseCappedAtCeiling).toBe(true);
    expect(r.monthlyValue).toBe(8475.55);
  });

  it('0 dependentes informados vira 1 (o cônjuge é dependente)', () => {
    const r = calculateDeathPension({ ...base, dependents: 0 });
    expect(r.dependents).toBe(1);
    expect(r.quotaRate).toBe(0.6);
  });
});

describe('duração para o cônjuge — tabela vigente (Portaria ME 424/2020)', () => {
  it.each([
    [18, 3],
    [21, 3],
    [22, 6],
    [27, 6],
    [28, 10],
    [30, 10],
    [31, 15],
    [41, 15],
    [42, 20],
    [44, 20],
    [45, null],
    [70, null],
  ])('idade %i → %s', (age, years) => {
    expect(pensionDurationYears(age)).toBe(years);
  });

  it('a tabela do briefing (21/26/29/40/43/44) NÃO é a vigente — 21 anos dá 3 anos, não 6', () => {
    expect(pensionDurationYears(21)).toBe(3);
    expect(pensionDurationYears(44)).toBe(20);
  });

  it('45 anos ou mais → vitalícia', () => {
    const r = calculateDeathPension({ ...base, spouseAge: 45 });
    expect(r.durationYears).toBeNull();
    expect(r.durationMonths).toBeNull();
    expect(r.durationLabel).toBe('Vitalícia');
  });

  it('30 anos → 10 anos de pensão (120 meses); 31 anos → 15 anos', () => {
    const r = calculateDeathPension({ ...base, spouseAge: 30 });
    expect(r.durationYears).toBe(10);
    expect(r.durationMonths).toBe(120);
    expect(r.durationLabel).toBe('10 anos');
    expect(calculateDeathPension({ ...base, spouseAge: 31 }).durationYears).toBe(15);
  });
});

describe('regra dos 4 meses (Lei 13.135/2015)', () => {
  it('menos de 18 contribuições ou menos de 2 anos de união → 4 meses', () => {
    const r = calculateDeathPension({ ...base, spouseAge: 60, meetsMinimumRequirements: false });
    expect(r.shortDurationApplied).toBe(true);
    expect(r.durationMonths).toBe(4);
    expect(r.durationLabel).toBe('4 meses');
    // O valor não muda — só a duração.
    expect(r.monthlyValue).toBe(1800);
  });

  it('morte por acidente escapa da regra dos 4 meses e segue a tabela por idade', () => {
    const r = calculateDeathPension({
      ...base,
      spouseAge: 60,
      meetsMinimumRequirements: false,
      deathByAccident: true,
    });
    expect(r.shortDurationApplied).toBe(false);
    expect(r.durationYears).toBeNull();
    expect(r.durationLabel).toBe('Vitalícia');
  });
});

describe('robustez', () => {
  it('entradas inválidas nunca produzem NaN/Infinity', () => {
    const r = calculateDeathPension({
      deceasedBenefit: NaN,
      dependents: NaN,
      spouseAge: NaN,
      meetsMinimumRequirements: true,
    });
    expect(Number.isFinite(r.monthlyValue)).toBe(true);
    expect(Number.isFinite(r.perDependentValue)).toBe(true);
    // Benefício inválido vira 0 → piso do salário mínimo.
    expect(r.monthlyValue).toBe(1621);
  });
});
