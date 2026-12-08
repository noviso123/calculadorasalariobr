import { describe, it, expect } from 'vitest';
import {
  SENIOR_EXEMPTION_MONTHLY,
  SENIOR_EXEMPTION_ANNUAL,
  calculateRetireeIncome,
} from '../retireeIncome';

describe('retireeIncome — salário de aposentado (tabelas 2026)', () => {
  it('confirma os valores oficiais da isenção 65+ (Lei 7.713/1988, art. 6º, XV)', () => {
    expect(SENIOR_EXEMPTION_MONTHLY).toBe(1903.98);
    expect(SENIOR_EXEMPTION_ANNUAL).toBe(24751.74);
  });

  it('benefício de R$ 6.000 com 65+: parcela isenta reduz o tributável e zera o IRRF pelo redutor', () => {
    const r = calculateRetireeIncome({ grossBenefit: 6000, is65OrOlder: true, dependents: 0 });
    expect(r.exemptAmount65).toBeCloseTo(1903.98, 2);
    expect(r.taxableGross).toBeCloseTo(4096.02, 2);
    expect(r.dependentsDeduction).toBe(0);
    // Base simplificada (R$ 3.488,82) vence a legal: 15% → R$ 129,16 de imposto preliminar.
    expect(r.usedSimplified).toBe(true);
    expect(r.calculationBase).toBeCloseTo(3488.82, 2);
    expect(r.preliminaryTax).toBeCloseTo(129.16, 2);
    // Redutor zera: tributável (R$ 4.096,02) está abaixo de R$ 5.000,00.
    expect(r.redutor).toBeCloseTo(129.16, 2);
    expect(r.irpf).toBe(0);
    expect(r.netMonthly).toBeCloseTo(6000, 2);
    // Sem a isenção 65+: IRRF de R$ 394,54 (preliminar R$ 574,29 − redutor R$ 179,75).
    expect(r.irpfWithoutExemption).toBeCloseTo(394.54, 2);
    expect(r.netWithoutExemption).toBeCloseTo(5605.46, 2);
    expect(r.exemptionSavings).toBeCloseTo(394.54, 2);
  });

  it('benefício de R$ 3.000 com 65+: sem IRRF com e sem a isenção (nada a economizar)', () => {
    const r = calculateRetireeIncome({ grossBenefit: 3000, is65OrOlder: true, dependents: 0 });
    expect(r.irpf).toBe(0);
    expect(r.netMonthly).toBeCloseTo(3000, 2);
    expect(r.irpfWithoutExemption).toBe(0);
    expect(r.exemptionSavings).toBe(0);
  });

  it('benefício de R$ 10.000 com 65+ e 2 dependentes: dedução de R$ 379,18 e IRRF de R$ 1.150,70', () => {
    const r = calculateRetireeIncome({ grossBenefit: 10000, is65OrOlder: true, dependents: 2 });
    expect(r.exemptAmount65).toBeCloseTo(1903.98, 2);
    expect(r.taxableGross).toBeCloseTo(8096.02, 2);
    expect(r.dependentsDeduction).toBeCloseTo(379.18, 2);
    expect(r.legalBase).toBeCloseTo(7716.84, 2);
    expect(r.usedSimplified).toBe(true);
    expect(r.preliminaryTax).toBeCloseTo(1150.7, 2);
    // Tributável acima de R$ 7.350,00: sem redutor.
    expect(r.redutor).toBe(0);
    expect(r.irpf).toBeCloseTo(1150.7, 2);
    expect(r.netMonthly).toBeCloseTo(8849.3, 2);
    expect(r.irpfWithoutExemption).toBeCloseTo(1674.29, 2);
    expect(r.exemptionSavings).toBeCloseTo(523.59, 2);
  });

  it('benefício de R$ 5.000 sem 65 anos: imposto zerado pelo redutor (isenção de R$ 5.000,00, sem dupla contagem)', () => {
    const r = calculateRetireeIncome({ grossBenefit: 5000, is65OrOlder: false, dependents: 0 });
    expect(r.exemptAmount65).toBe(0);
    expect(r.preliminaryTax).toBeCloseTo(312.89, 2);
    expect(r.redutor).toBeCloseTo(312.89, 2);
    expect(r.irpf).toBe(0);
    expect(r.netMonthly).toBeCloseTo(5000, 2);
    expect(r.exemptionSavings).toBe(0);
  });

  it('parcela isenta é limitada ao benefício (não gera tributável negativo)', () => {
    const r = calculateRetireeIncome({ grossBenefit: 1500, is65OrOlder: true, dependents: 0 });
    expect(r.exemptAmount65).toBeCloseTo(1500, 2);
    expect(r.taxableGross).toBe(0);
    expect(r.irpf).toBe(0);
    expect(r.netMonthly).toBeCloseTo(1500, 2);
  });

  it('sem 65 anos a isenção adicional não existe e o comparativo é idêntico', () => {
    const r = calculateRetireeIncome({ grossBenefit: 8000, is65OrOlder: false, dependents: 1 });
    expect(r.exemptAmount65).toBe(0);
    expect(r.irpfWithoutExemption).toBe(r.irpf);
    expect(r.netWithoutExemption).toBe(r.netMonthly);
    expect(r.exemptionSavings).toBe(0);
  });

  it('benefício zero: tudo zero, sem NaN', () => {
    const r = calculateRetireeIncome({ grossBenefit: 0, is65OrOlder: true, dependents: 2 });
    expect(r.irpf).toBe(0);
    expect(r.netMonthly).toBe(0);
    expect(r.taxableGross).toBe(0);
    expect(Number.isNaN(r.exemptionSavings)).toBe(false);
  });

  it('invariante: líquido = bruto − IRRF em todos os cenários', () => {
    for (const gross of [1621, 2500, 4000, 6903.98, 7350, 12000, 20000]) {
      for (const is65 of [false, true]) {
        const r = calculateRetireeIncome({ grossBenefit: gross, is65OrOlder: is65, dependents: 1 });
        expect(r.netMonthly).toBeCloseTo(gross - r.irpf, 2);
        expect(r.netWithoutExemption).toBeCloseTo(gross - r.irpfWithoutExemption, 2);
        expect(r.exemptionSavings).toBeGreaterThanOrEqual(0);
        expect(r.irpf).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

describe('retireeIncome — fronteiras (revisão W2, valores recalculados de forma independente)', () => {
  it('benefício exatamente igual à isenção 65+ (R$ 1.903,98): tributável zero, IRRF zero', () => {
    const r = calculateRetireeIncome({ grossBenefit: 1903.98, is65OrOlder: true, dependents: 0 });
    expect(r.exemptAmount65).toBeCloseTo(1903.98, 2);
    expect(r.taxableGross).toBe(0);
    expect(r.irpf).toBe(0);
    expect(r.netMonthly).toBeCloseTo(1903.98, 2);
  });

  it('benefício de R$ 6.903,98 com 65+ (R$ 5.000,00 + isenção): tributável exatamente no limite, imposto zerado pelo redutor', () => {
    const r = calculateRetireeIncome({ grossBenefit: 6903.98, is65OrOlder: true, dependents: 0 });
    expect(r.taxableGross).toBeCloseTo(5000, 2);
    expect(r.preliminaryTax).toBeCloseTo(312.89, 2);
    expect(r.redutor).toBeCloseTo(312.89, 2);
    expect(r.irpf).toBe(0);
    expect(r.netMonthly).toBeCloseTo(6903.98, 2);
  });

  it('benefício de R$ 9.253,98 com 65+ (R$ 7.350,00 + isenção): tributável no fim da transição, redutor zero', () => {
    const r = calculateRetireeIncome({ grossBenefit: 9253.98, is65OrOlder: true, dependents: 0 });
    expect(r.taxableGross).toBeCloseTo(7350, 2);
    expect(r.redutor).toBe(0);
    expect(r.preliminaryTax).toBeCloseTo(945.54, 2);
    expect(r.irpf).toBeCloseTo(945.54, 2);
    expect(r.netMonthly).toBeCloseTo(8308.44, 2);
  });

  it('teto do INSS (R$ 8.475,55) com 65+: redutor parcial dentro da transição', () => {
    const r = calculateRetireeIncome({ grossBenefit: 8475.55, is65OrOlder: true, dependents: 0 });
    expect(r.taxableGross).toBeCloseTo(6571.57, 2);
    expect(r.preliminaryTax).toBeCloseTo(731.47, 2);
    expect(r.redutor).toBeCloseTo(103.65, 2);
    expect(r.irpf).toBeCloseTo(627.82, 2);
    expect(r.netMonthly).toBeCloseTo(7847.73, 2);
  });

  it('salário mínimo (R$ 1.621,00): sem IRRF com e sem 65 anos', () => {
    const with65 = calculateRetireeIncome({ grossBenefit: 1621, is65OrOlder: true, dependents: 0 });
    expect(with65.taxableGross).toBe(0);
    expect(with65.irpf).toBe(0);
    expect(with65.netMonthly).toBeCloseTo(1621, 2);
    const without65 = calculateRetireeIncome({ grossBenefit: 1621, is65OrOlder: false, dependents: 0 });
    expect(without65.irpf).toBe(0);
    expect(without65.netMonthly).toBeCloseTo(1621, 2);
  });

  it('benefício de R$ 20.000 com 65+ e 3 dependentes: IRRF de R$ 3.900,70', () => {
    const r = calculateRetireeIncome({ grossBenefit: 20000, is65OrOlder: true, dependents: 3 });
    expect(r.taxableGross).toBeCloseTo(18096.02, 2);
    expect(r.dependentsDeduction).toBeCloseTo(568.77, 2);
    expect(r.redutor).toBe(0);
    expect(r.irpf).toBeCloseTo(3900.7, 2);
    expect(r.netMonthly).toBeCloseTo(16099.3, 2);
  });
});
