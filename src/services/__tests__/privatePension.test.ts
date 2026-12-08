import { describe, it, expect } from 'vitest';
import {
  PGBL_DEDUCTION_LIMIT_RATE,
  REGRESSIVE_PENSION_TAX_TABLE,
  ANNUAL_IRPF_BRACKETS_2026,
  calculatePrivatePension,
  futureValueMonthlyContributions,
  marginalAnnualRate,
  monthlyRateFromAnnual,
  progressiveAnnualIrpfTax,
  regressivePensionTaxRate,
} from '../privatePension';

describe('privatePension — PGBL/VGBL', () => {
  it('tabela regressiva DEFINITIVA da previdência (Lei 11.053/2004, art. 1º): 35/30/25/20/15/10', () => {
    expect(REGRESSIVE_PENSION_TAX_TABLE.map((b) => b.rate)).toEqual([0.35, 0.3, 0.25, 0.2, 0.15, 0.1]);
    expect(regressivePensionTaxRate(1)).toBe(0.35);
    expect(regressivePensionTaxRate(2)).toBe(0.35);
    expect(regressivePensionTaxRate(2.01)).toBe(0.3);
    expect(regressivePensionTaxRate(4)).toBe(0.3);
    expect(regressivePensionTaxRate(4.01)).toBe(0.25);
    expect(regressivePensionTaxRate(6)).toBe(0.25);
    expect(regressivePensionTaxRate(8)).toBe(0.2);
    expect(regressivePensionTaxRate(10)).toBe(0.15);
    expect(regressivePensionTaxRate(10.01)).toBe(0.1);
    expect(regressivePensionTaxRate(30)).toBe(0.1);
  });

  it('tabela anual 2026 é a oficial da Receita (não a mensal × 12: parcelas a deduzir diferem em centavos)', () => {
    expect(ANNUAL_IRPF_BRACKETS_2026[2].deduction).toBe(4729.91);
    expect(ANNUAL_IRPF_BRACKETS_2026[3].deduction).toBe(8105.85);
    expect(ANNUAL_IRPF_BRACKETS_2026[4].deduction).toBe(10904.66);
    expect(progressiveAnnualIrpfTax(29145.6).tax).toBe(0);
    expect(progressiveAnnualIrpfTax(30000).tax).toBeCloseTo(30000 * 0.075 - 2185.92, 2);
    expect(progressiveAnnualIrpfTax(100000).tax).toBeCloseTo(100000 * 0.275 - 10904.66, 2);
  });

  it('taxa mensal equivalente e valor futuro: sem rentabilidade o saldo é o total aportado', () => {
    expect(monthlyRateFromAnnual(0)).toBe(0);
    expect(monthlyRateFromAnnual(8)).toBeCloseTo(Math.pow(1.08, 1 / 12) - 1, 10);
    expect(futureValueMonthlyContributions(500, 120, 0)).toBe(60000);
    expect(futureValueMonthlyContributions(0, 120, 0.01)).toBe(0);
    // Aporte de R$ 500/mês por 10 anos a 8% a.a.: ~R$ 90 mil de saldo, ~R$ 30 mil de rendimento.
    const fv = futureValueMonthlyContributions(500, 120, monthlyRateFromAnnual(8));
    expect(fv).toBeGreaterThan(88000);
    expect(fv).toBeLessThan(92000);
  });

  it('PGBL 10 anos a 8%: regressivo de 15% sobre o TOTAL; progressivo sobre o total pela tabela anual', () => {
    const r = calculatePrivatePension({
      monthlyContribution: 500,
      years: 10,
      annualReturnPct: 8,
      planType: 'pgbl',
      annualTaxableIncome: 120000,
    });
    expect(r.months).toBe(120);
    expect(r.totalContributed).toBe(60000);
    expect(r.grossBalance).toBeGreaterThan(88000);
    expect(r.grossBalance).toBeLessThan(92000);
    expect(r.earnings).toBeCloseTo(r.grossBalance - 60000, 2);
    expect(r.regressiveRate).toBe(0.15);
    expect(r.regressiveTaxBase).toBe(r.grossBalance);
    expect(r.regressiveTax).toBeCloseTo(r.grossBalance * 0.15, 2);
    expect(r.regressiveNet).toBeCloseTo(r.grossBalance - r.regressiveTax, 2);
    // Progressivo: base = total (~R$ 90 mil) → 27,5% − R$ 10.904,66.
    expect(r.compensatoryTaxBase).toBe(r.grossBalance);
    expect(r.compensatoryTax).toBeCloseTo(r.grossBalance * 0.275 - 10904.66, 2);
    expect(r.compensatoryNet).toBeCloseTo(r.grossBalance - r.compensatoryTax, 2);
    // No PGBL o regressivo (15% do total) sai mais barato que o progressivo aqui.
    expect(r.regressiveTax).toBeLessThan(r.compensatoryTax);
  });

  it('VGBL 10 anos a 8%: regressivo e progressivo incidem SÓ sobre o rendimento', () => {
    const r = calculatePrivatePension({
      monthlyContribution: 500,
      years: 10,
      annualReturnPct: 8,
      planType: 'vgbl',
      annualTaxableIncome: 120000,
    });
    expect(r.regressiveTaxBase).toBe(r.earnings);
    expect(r.regressiveTax).toBeCloseTo(r.earnings * 0.15, 2);
    expect(r.compensatoryTaxBase).toBe(r.earnings);
    // Rendimento ~R$ 30 mil → faixa de 7,5%: base × 7,5% − R$ 2.185,92.
    expect(r.compensatoryTax).toBeCloseTo(r.earnings * 0.075 - 2185.92, 2);
    expect(r.regressiveNet).toBeCloseTo(r.grossBalance - r.regressiveTax, 2);
    // VGBL não deduz nada.
    expect(r.deductibleAnnual).toBe(0);
    expect(r.annualTaxSavingEstimate).toBe(0);
    expect(r.totalTaxSavingEstimate).toBe(0);
  });

  it('PGBL: dedução limitada a 12% da renda tributável; economia usa a alíquota marginal', () => {
    expect(PGBL_DEDUCTION_LIMIT_RATE).toBe(0.12);
    // Renda R$ 120.000/ano, aporte R$ 1.000/mês (R$ 12.000/ano): teto R$ 14.400, deduz tudo.
    const r = calculatePrivatePension({
      monthlyContribution: 1000,
      years: 10,
      annualReturnPct: 8,
      planType: 'pgbl',
      annualTaxableIncome: 120000,
    });
    expect(r.deductionLimitAnnual).toBeCloseTo(14400, 2);
    expect(r.deductibleAnnual).toBeCloseTo(12000, 2);
    expect(marginalAnnualRate(120000)).toBe(0.275);
    expect(r.marginalRate).toBe(0.275);
    expect(r.annualTaxSavingEstimate).toBeCloseTo(3300, 2);
    expect(r.totalTaxSavingEstimate).toBeCloseTo(33000, 2);
  });

  it('PGBL: aporte acima do teto de 12% só deduz até o teto', () => {
    const r = calculatePrivatePension({
      monthlyContribution: 2000,
      years: 10,
      annualReturnPct: 8,
      planType: 'pgbl',
      annualTaxableIncome: 120000,
    });
    expect(r.deductibleAnnual).toBeCloseTo(14400, 2);
    expect(r.annualTaxSavingEstimate).toBeCloseTo(14400 * 0.275, 2);
  });

  it('PGBL com renda isenta (abaixo da 1ª faixa anual): economia fiscal zero', () => {
    const r = calculatePrivatePension({
      monthlyContribution: 500,
      years: 10,
      annualReturnPct: 8,
      planType: 'pgbl',
      annualTaxableIncome: 20000,
    });
    expect(r.marginalRate).toBe(0);
    expect(r.annualTaxSavingEstimate).toBe(0);
  });

  it('prazo curto (2 anos): regressivo de 35% — PGBL paga sobre o total, VGBL só sobre o rendimento', () => {
    const pgbl = calculatePrivatePension({
      monthlyContribution: 1000,
      years: 2,
      annualReturnPct: 8,
      planType: 'pgbl',
      annualTaxableIncome: 60000,
    });
    expect(pgbl.regressiveRate).toBe(0.35);
    expect(pgbl.regressiveTax).toBeCloseTo(pgbl.grossBalance * 0.35, 2);
    const vgbl = calculatePrivatePension({
      monthlyContribution: 1000,
      years: 2,
      annualReturnPct: 8,
      planType: 'vgbl',
      annualTaxableIncome: 60000,
    });
    expect(vgbl.regressiveTax).toBeCloseTo(vgbl.earnings * 0.35, 2);
    expect(vgbl.regressiveTax).toBeLessThan(pgbl.regressiveTax);
  });

  it('sem aporte ou sem prazo: saldos zerados, sem NaN', () => {
    const r = calculatePrivatePension({
      monthlyContribution: 0,
      years: 10,
      annualReturnPct: 8,
      planType: 'pgbl',
      annualTaxableIncome: 120000,
    });
    expect(r.grossBalance).toBe(0);
    expect(r.regressiveNet).toBe(0);
    expect(r.compensatoryNet).toBe(0);
    expect(Number.isNaN(r.compensatoryEffectiveRate)).toBe(false);
  });

  it('invariantes: líquido = bruto − IR em ambos os regimes; rendimento nunca negativo', () => {
    for (const planType of ['pgbl', 'vgbl'] as const) {
      for (const years of [1, 5, 15, 30]) {
        const r = calculatePrivatePension({
          monthlyContribution: 800,
          years,
          annualReturnPct: 8,
          planType,
          annualTaxableIncome: 96000,
        });
        expect(r.regressiveNet).toBeCloseTo(r.grossBalance - r.regressiveTax, 2);
        expect(r.compensatoryNet).toBeCloseTo(r.grossBalance - r.compensatoryTax, 2);
        expect(r.earnings).toBeGreaterThanOrEqual(0);
        expect(r.regressiveTax).toBeGreaterThanOrEqual(0);
        expect(r.compensatoryTax).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

describe('privatePension — fronteiras da regressiva (revisão W2, valores recalculados de forma independente)', () => {
  it('4 anos (30%): aporte de R$ 1.000/mês a 8% acumula R$ 56.028,49', () => {
    const pgbl = calculatePrivatePension({
      monthlyContribution: 1000,
      years: 4,
      annualReturnPct: 8,
      planType: 'pgbl',
      annualTaxableIncome: 60000,
    });
    expect(pgbl.months).toBe(48);
    expect(pgbl.totalContributed).toBe(48000);
    expect(pgbl.grossBalance).toBeCloseTo(56028.49, 2);
    expect(pgbl.earnings).toBeCloseTo(8028.49, 2);
    expect(pgbl.regressiveRate).toBe(0.3);
    expect(pgbl.regressiveTax).toBeCloseTo(pgbl.grossBalance * 0.3, 2);
    const vgbl = calculatePrivatePension({
      monthlyContribution: 1000,
      years: 4,
      annualReturnPct: 8,
      planType: 'vgbl',
      annualTaxableIncome: 60000,
    });
    expect(vgbl.regressiveTax).toBeCloseTo(vgbl.earnings * 0.3, 2);
    expect(vgbl.regressiveTax).toBeLessThan(pgbl.regressiveTax);
  });

  it('6 anos (25%): aporte de R$ 1.000/mês a 8% acumula R$ 91.214,11', () => {
    const pgbl = calculatePrivatePension({
      monthlyContribution: 1000,
      years: 6,
      annualReturnPct: 8,
      planType: 'pgbl',
      annualTaxableIncome: 60000,
    });
    expect(pgbl.months).toBe(72);
    expect(pgbl.totalContributed).toBe(72000);
    expect(pgbl.grossBalance).toBeCloseTo(91214.11, 2);
    expect(pgbl.regressiveRate).toBe(0.25);
    expect(pgbl.regressiveTax).toBeCloseTo(pgbl.grossBalance * 0.25, 2);
    const vgbl = calculatePrivatePension({
      monthlyContribution: 1000,
      years: 6,
      annualReturnPct: 8,
      planType: 'vgbl',
      annualTaxableIncome: 60000,
    });
    expect(vgbl.regressiveTax).toBeCloseTo(vgbl.earnings * 0.25, 2);
  });

  it('8 anos (20%): aporte de R$ 1.000/mês a 8% acumula R$ 132.254,62', () => {
    const pgbl = calculatePrivatePension({
      monthlyContribution: 1000,
      years: 8,
      annualReturnPct: 8,
      planType: 'pgbl',
      annualTaxableIncome: 60000,
    });
    expect(pgbl.months).toBe(96);
    expect(pgbl.totalContributed).toBe(96000);
    expect(pgbl.grossBalance).toBeCloseTo(132254.62, 2);
    expect(pgbl.regressiveRate).toBe(0.2);
    expect(pgbl.regressiveTax).toBeCloseTo(pgbl.grossBalance * 0.2, 2);
    const vgbl = calculatePrivatePension({
      monthlyContribution: 1000,
      years: 8,
      annualReturnPct: 8,
      planType: 'vgbl',
      annualTaxableIncome: 60000,
    });
    expect(vgbl.regressiveTax).toBeCloseTo(vgbl.earnings * 0.2, 2);
  });

  it('prazo zero: saldos zerados, sem NaN, e economia fiscal zero', () => {
    const r = calculatePrivatePension({
      monthlyContribution: 500,
      years: 0,
      annualReturnPct: 8,
      planType: 'pgbl',
      annualTaxableIncome: 120000,
    });
    expect(r.months).toBe(0);
    expect(r.totalContributed).toBe(0);
    expect(r.grossBalance).toBe(0);
    expect(r.earnings).toBe(0);
    expect(r.regressiveTax).toBe(0);
    expect(r.compensatoryTax).toBe(0);
    expect(r.totalTaxSavingEstimate).toBe(0);
    expect(Number.isNaN(r.compensatoryEffectiveRate)).toBe(false);
  });
});
