// Fase 2 (H3/M5) — primeira suíte das fórmulas de MCMV/financiamento:
// antes não havia nenhum teste cobrindo essa lógica (vivia em useMemo
// da view). Regras: Portaria MCID nº 333/2026.
import { describe, expect, it } from 'vitest';
import {
  MCMV_INSTALLMENT_INCOME_CAP,
  MCMV_SUBSIDY_CAP,
  MCMV_SUBSIDY_CAP_NORTH,
  estimateMcmvSubsidy,
  getMcmvAnnualRate,
  getMcmvFaixa,
  maxFinancedByInstallmentCap,
  mcmvSubsidyBaseCurve,
} from '../mcmvRules';

describe('H3 — faixas de renda (Portaria MCID nº 333/2026)', () => {
  it('renda R$ 3.000 → Faixa 1 (antes: Faixa 2)', () => {
    expect(getMcmvFaixa(3000, 'capital_rm').id).toBe(1);
    expect(getMcmvFaixa(3000, 'capital_rm').label).toBe('Faixa 1 (Até R$ 3.200)');
  });

  it('fronteiras das faixas: 3.200 / 5.000 / 9.600 / 13.000', () => {
    expect(getMcmvFaixa(3200, 'capital_rm').id).toBe(1);
    expect(getMcmvFaixa(3200.01, 'capital_rm').id).toBe(2);
    expect(getMcmvFaixa(5000, 'capital_rm').id).toBe(2);
    expect(getMcmvFaixa(5000.01, 'capital_rm').id).toBe(3);
    expect(getMcmvFaixa(9600, 'capital_rm').id).toBe(3);
    expect(getMcmvFaixa(9600.01, 'capital_rm').id).toBe(4);
    expect(getMcmvFaixa(13000, 'capital_rm').id).toBe(4);
  });

  it('renda R$ 12.500 → Faixa 4 (antes: "fora do MCMV")', () => {
    const faixa = getMcmvFaixa(12500, 'capital_rm');
    expect(faixa.id).toBe(4);
    expect(faixa.label).toContain('Faixa 4');
  });

  it('renda acima de R$ 13.000 → fora do MCMV', () => {
    expect(getMcmvFaixa(13000.01, 'capital_rm').id).toBe(0);
  });
});

describe('H3 — tetos do imóvel', () => {
  it('Faixas 1/2: capital/RM R$ 275 mil (antes: R$ 264 mil)', () => {
    expect(getMcmvFaixa(3000, 'capital_rm').maxPropertyCap).toBe(275000);
    expect(getMcmvFaixa(3000, 'media').maxPropertyCap).toBe(230000);
    expect(getMcmvFaixa(3000, 'pequena').maxPropertyCap).toBe(210000);
  });

  it('Faixa 3: R$ 400 mil; Faixa 4: R$ 600 mil (antes: 350 mil / 500 mil)', () => {
    expect(getMcmvFaixa(7000, 'capital_rm').maxPropertyCap).toBe(400000);
    expect(getMcmvFaixa(11000, 'capital_rm').maxPropertyCap).toBe(600000);
  });

  it('imóvel de R$ 550 mil cabe na Faixa 4', () => {
    expect(550000).toBeLessThanOrEqual(getMcmvFaixa(12500, 'capital_rm').maxPropertyCap);
  });
});

describe('H3 — tabela de taxas por sub-faixa (não taxa única)', () => {
  it('renda R$ 3.000 cotista Sul/Sudeste → 4,75% (antes: 5,00%)', () => {
    expect(getMcmvAnnualRate(3000, 'sul_sudeste_co', true)).toBe(4.75);
  });

  it('renda R$ 3.000 não cotista Sul/Sudeste → 5,25%', () => {
    expect(getMcmvAnnualRate(3000, 'sul_sudeste_co', false)).toBe(5.25);
  });

  it('renda R$ 2.500 não cotista → 5,00% (antes: 4,75%)', () => {
    expect(getMcmvAnnualRate(2500, 'sul_sudeste_co', false)).toBe(5.0);
  });

  it('renda R$ 3.750 não cotista → 6,00% (antes: 7,00% — superestimava 1 p.p.)', () => {
    expect(getMcmvAnnualRate(3750, 'sul_sudeste_co', false)).toBe(6.0);
  });

  it('renda R$ 5.000 não cotista → 7,00% (Faixa 2, antes: Faixa 3 a 8,16%)', () => {
    expect(getMcmvAnnualRate(5000, 'sul_sudeste_co', false)).toBe(7.0);
  });

  it('Faixa 3: cotista 7,66% / não cotista 8,16%; Faixa 4: 10% para todos', () => {
    expect(getMcmvAnnualRate(9000, 'sul_sudeste_co', true)).toBe(7.66);
    expect(getMcmvAnnualRate(9000, 'sul_sudeste_co', false)).toBe(8.16);
    expect(getMcmvAnnualRate(12500, 'sul_sudeste_co', true)).toBe(10.0);
    expect(getMcmvAnnualRate(12500, 'sul_sudeste_co', false)).toBe(10.0);
  });

  it('Norte/Nordeste paga 0,25 p.p. a menos que Sul/Sudeste/C-O nas sub-faixas com split regional', () => {
    expect(getMcmvAnnualRate(2000, 'norte_nordeste', true)).toBe(4.0);
    expect(getMcmvAnnualRate(2000, 'sul_sudeste_co', true)).toBe(4.25);
    expect(getMcmvAnnualRate(2000, 'norte_nordeste', false)).toBe(4.5);
    expect(getMcmvAnnualRate(2000, 'sul_sudeste_co', false)).toBe(4.75);
  });
});

describe('H3 — subsídio (ESTIMATIVA linear rotulada)', () => {
  const base = {
    region: 'sul_sudeste_co' as const,
    cityTier: 'capital_rm' as const,
    propertyCondition: 'novo' as const,
    hasDependentsOrCoBuyer: true,
  };

  it('curva-base: R$ 50.000 até renda 1.750; R$ 1.900 com renda 3.700; zero acima de 4.000', () => {
    expect(mcmvSubsidyBaseCurve(1750)).toBe(50000);
    expect(mcmvSubsidyBaseCurve(1000)).toBe(50000);
    expect(mcmvSubsidyBaseCurve(3700)).toBeCloseTo(1900, 2);
    expect(mcmvSubsidyBaseCurve(4000)).toBe(0);
    expect(mcmvSubsidyBaseCurve(4500)).toBe(0);
  });

  it('renda R$ 3.500 → aproximação linear R$ 6.833 (curva-base R$ 6.833,33, arredondada)', () => {
    expect(estimateMcmvSubsidy({ ...base, familyIncome: 3500 })).toBe(6833);
  });

  it('limitação conhecida: a aproximação linear superestima nas rendas altas — a tabela oficial citada na auditoria dá ~R$ 2.527 para renda R$ 3.500 (imóvel novo em São José dos Campos); o valor exato depende da análise da Caixa', () => {
    const estimated = estimateMcmvSubsidy({ ...base, familyIncome: 3500 });
    expect(estimated).toBeGreaterThan(2527);
  });

  it('renda R$ 2.500 → R$ 31.500 na curva-base', () => {
    expect(estimateMcmvSubsidy({ ...base, familyIncome: 2500 })).toBeCloseTo(31500, 2);
  });

  it('piso de R$ 1.500: abaixo dele o subsídio não é concedido (renda R$ 3.800 → 0)', () => {
    expect(estimateMcmvSubsidy({ ...base, familyIncome: 3800 })).toBe(0);
    expect(estimateMcmvSubsidy({ ...base, familyIncome: 3750 })).toBeGreaterThan(0);
  });

  it('imóvel usado recebe 50% do subsídio', () => {
    const novo = estimateMcmvSubsidy({ ...base, familyIncome: 2000 });
    const usado = estimateMcmvSubsidy({ ...base, familyIncome: 2000, propertyCondition: 'usado' });
    expect(novo).toBe(43833);
    expect(usado).toBe(21917);
  });

  it('comprador individual sem dependentes: fator social 0,7', () => {
    const comDependentes = estimateMcmvSubsidy({ ...base, familyIncome: 2000 });
    const sozinho = estimateMcmvSubsidy({ ...base, familyIncome: 2000, hasDependentsOrCoBuyer: false });
    expect(sozinho).toBeCloseTo(comDependentes * 0.7, 0);
  });

  it('tetos de subsídio: R$ 55.000 (R$ 65.000 no Norte)', () => {
    expect(MCMV_SUBSIDY_CAP).toBe(55000);
    expect(MCMV_SUBSIDY_CAP_NORTH).toBe(65000);
    expect(estimateMcmvSubsidy({ ...base, familyIncome: 1500 })).toBeLessThanOrEqual(55000);
    expect(
      estimateMcmvSubsidy({ ...base, familyIncome: 1500, region: 'norte_nordeste' }),
    ).toBeLessThanOrEqual(65000);
  });

  it('Faixas 3 e 4 (renda > 4.000) não têm subsídio', () => {
    expect(estimateMcmvSubsidy({ ...base, familyIncome: 4500 })).toBe(0);
    expect(estimateMcmvSubsidy({ ...base, familyIncome: 9000 })).toBe(0);
  });
});

describe('M5 — limite de 30% é dos encargos totais; parcela checada contra 25%', () => {
  it('teto da parcela: 25% da renda', () => {
    expect(MCMV_INSTALLMENT_INCOME_CAP).toBe(0.25);
    expect(3000 * MCMV_INSTALLMENT_INCOME_CAP).toBe(750);
  });

  it('maxFinancedByInstallmentCap (Price): a parcela do valor máximo é o teto (ida e volta)', () => {
    // M2 (Fase 4): taxa NOMINAL a.a. (convenção Caixa) — mensal = 5%/12.
    const i = 0.05 / 12;
    const maxF = maxFinancedByInstallmentCap(875, i, 360, 'price');
    expect(maxF).toBeCloseTo(162996.41, 2);
    const factor = Math.pow(1 + i, 360);
    const installment = (maxF * (i * factor)) / (factor - 1);
    expect(installment).toBeCloseTo(875, 2);
  });

  it('maxFinancedByInstallmentCap (SAC): 1ª parcela do valor máximo é o teto (ida e volta)', () => {
    // M2 (Fase 4): taxa NOMINAL a.a. (convenção Caixa) — mensal = 5%/12.
    const i = 0.05 / 12;
    const maxF = maxFinancedByInstallmentCap(875, i, 360, 'sac');
    expect(maxF).toBeCloseTo(875 / (1 / 360 + i), 2);
    expect(maxF / 360 + maxF * i).toBeCloseTo(875, 2);
  });

  it('cenário-padrão (renda 3.500, imóvel 220 mil, entrada 25 mil, 360x Price a 5% nominal): parcela R$ 1.010,12 supera os 25% (R$ 875) — entrada mínima pela renda é R$ 50.170,59, maior que a do LTV (R$ 37.167)', () => {
    // M2 (Fase 4): taxa NOMINAL a.a. (convenção Caixa) — mensal = 5%/12
    // (antes: conversão efetiva (1,05)^(1/12)−1 → parcela R$ 997,39 e
    // entrada mínima R$ 48.089,85).
    const i = 0.05 / 12;
    const subsidy = estimateMcmvSubsidy({
      familyIncome: 3500,
      region: 'sul_sudeste_co',
      cityTier: 'capital_rm',
      propertyCondition: 'novo',
      hasDependentsOrCoBuyer: true,
    });
    expect(subsidy).toBe(6833);
    const financed = 220000 - 25000 - subsidy;
    const factor = Math.pow(1 + i, 360);
    const installment = (financed * (i * factor)) / (factor - 1);
    expect(installment).toBeCloseTo(1010.12, 2);
    expect(installment).toBeGreaterThan(3500 * 0.25);
    const maxF = maxFinancedByInstallmentCap(3500 * 0.25, i, 360, 'price');
    const minDownByIncome = 220000 - maxF - subsidy;
    expect(minDownByIncome).toBeCloseTo(50170.59, 2);
    const minDownByLtv = 220000 - 220000 * 0.8 - subsidy;
    expect(minDownByLtv).toBe(37167);
    expect(minDownByIncome).toBeGreaterThan(minDownByLtv);
  });
});
