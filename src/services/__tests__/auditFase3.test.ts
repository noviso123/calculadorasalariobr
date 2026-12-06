import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import {
  calculateSalary,
  calculateThirteenth,
  calculateTermination,
  calculateVacation,
  calculateOvertime,
  calculateFgts,
  calculateIrpfSimulated,
  calculatePjTax,
  calculateAnnualClt,
  calculateEmployerCostDetailed,
  pickHazardAddition,
} from '../taxService';
import { buildNoticePeriodSummaryText } from '../../utils/sharePhase1Misc';
import { ExtrasInput, ConsignedInput } from '../../types';

const baseExtras: ExtrasInput = {
  workload: 220,
  hours50: 0,
  hours100: 0,
  hoursNight: 0,
  hoursStandby: 0,
  hoursInterjornada: 0,
  includeDsr: true,
  applyNightHourReduction: true,
};

const baseConsigned: ConsignedInput = {
  monthlyInstallment: 0,
  outstandingBalance: 0,
  hasFgtsWarranty: false,
  fgtsBalance: 0,
};

describe('Fase 3 — H6: campo "Saldo Base do FGTS para Multa" da rescisão', () => {
  it('usa o saldo informado para a multa de 40% (R$ 10.000 → R$ 4.000)', () => {
    const res = calculateTermination({
      grossSalary: 3000,
      startDate: '2025-01-06',
      endDate: '2026-06-30',
      reason: 'dismissal_no_cause',
      noticeStatus: 'indemnified',
      hasExpiredVacation: false,
      thirteenthAdvancePaid: false,
      includeDependents: false,
      dependents: 0,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
      fgtsBalanceOverride: 10000,
    });
    expect(res.estimatedFgtsBalance).toBe(10000);
    expect(res.fgtsFine).toBe(4000);
    expect(res.totalFgts).toBe(14000);
  });

  it('estima o saldo pelo tempo de casa quando nada é informado', () => {
    const res = calculateTermination({
      grossSalary: 3000,
      startDate: '2025-01-06',
      endDate: '2026-06-30',
      reason: 'dismissal_no_cause',
      noticeStatus: 'indemnified',
      hasExpiredVacation: false,
      thirteenthAdvancePaid: false,
      includeDependents: false,
      dependents: 0,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    expect(res.estimatedFgtsBalance).toBe(4320);
    expect(res.fgtsFine).toBe(1728);
  });

  it('a view escreve o campo em fgtsBalanceOverride (não no consignado)', () => {
    const source = fs.readFileSync('src/components/views/TerminationView.tsx', 'utf-8');
    expect(source).toContain('fgtsBalanceOverride: Math.max(0, Number(v))');
    expect(source).toContain('(data.fgtsBalanceOverride ?? 0) > 0 ? \'Base: Informado\'');
  });
});

describe('Fase 3 — M6: acordo Art. 484-A, saque de 80% de (saldo + multa)', () => {
  it('FGTS: saldo R$ 10.000 → saque no acordo R$ 9.600 (igual à rescisão)', () => {
    const fg = calculateFgts({
      grossSalary: 3000,
      currentBalance: 10000,
      months: 0,
      annualInterestPercent: 3,
    });
    expect(fg.fine20Current).toBe(2000);
    expect(fg.terminationTotalWithdraw20).toBe(9600);
    expect(fg.terminationTotalWithdraw40).toBe(14000);
  });

  it('rescisão em acordo com saldo informado confirma os mesmos R$ 9.600', () => {
    const res = calculateTermination({
      grossSalary: 3000,
      startDate: '2025-01-06',
      endDate: '2026-06-30',
      reason: 'agreement',
      noticeStatus: 'indemnified',
      hasExpiredVacation: false,
      thirteenthAdvancePaid: false,
      includeDependents: false,
      dependents: 0,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
      fgtsBalanceOverride: 10000,
    });
    expect(res.fgtsFine).toBe(2000);
    expect(res.finalFgtsToWithdraw).toBe(9600);
  });
});

describe('Fase 3 — M7: insalubridade × periculosidade (Art. 193 §2º CLT)', () => {
  it('prevalece o maior: insalubridade R$ 324,20 × periculosidade R$ 900 → R$ 900', () => {
    const picked = pickHazardAddition(324.2, 900);
    expect(picked.dangerousnessValue).toBe(900);
    expect(picked.insalubrityValue).toBe(0);
    expect(picked.appliedHazardType).toBe('dangerousness');
  });

  it('só insalubridade aplica a insalubridade; empate aplica a periculosidade', () => {
    expect(pickHazardAddition(648.4, 0).appliedHazardType).toBe('insalubrity');
    expect(pickHazardAddition(0, 0).appliedHazardType).toBe('none');
    expect(pickHazardAddition(500, 500).appliedHazardType).toBe('dangerousness');
  });

  it('o holerite soma só a periculosidade quando ambos estão marcados', () => {
    const res = calculateSalary({
      grossSalary: 3000,
      includeDependents: false,
      dependents: 0,
      otherDiscounts: 0,
      healthInsurance: 0,
      transportVoucherPercent: 6,
      includeTransportVoucher: false,
      insalubrityGrade: 'medium',
      hasDangerousness: true,
      alimony: 0,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    expect(res.insalubrityValue).toBe(0);
    expect(res.dangerousnessValue).toBe(900);
    expect(res.appliedHazardType).toBe('dangerousness');
  });

  it('a view usa a mesma regra do holerite', () => {
    const source = fs.readFileSync('src/components/views/NightHazardView.tsx', 'utf-8');
    expect(source).toContain('pickHazardAddition');
    expect(source).not.toContain('totalAdditions = nightBonus + insalubrityValue + dangerousnessValue');
  });
});

describe('Fase 3 — M8: pensão % sobre o líquido, ponto fixo com o IRRF', () => {
  // Mesma iteração da AlimonyView: P = % × líquido antes da pensão,
  // com a pensão na base do IRRF.
  const solveFixedPoint = (gross: number, pct: number) => {
    const input = (alimony: number) => ({
      grossSalary: gross,
      includeDependents: false,
      dependents: 0,
      otherDiscounts: 0,
      healthInsurance: 0,
      transportVoucherPercent: 6,
      includeTransportVoucher: false,
      insalubrityGrade: 'none' as const,
      hasDangerousness: false,
      alimony,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    let p = 0;
    let base = calculateSalary(input(0));
    for (let i = 0; i < 10; i++) {
      const netBefore = base.finalNetSalary + base.alimonyDiscount;
      const next = (netBefore * pct) / 100;
      const converged = Math.abs(next - p) < 0.005;
      p = next;
      base = calculateSalary(input(p));
      if (converged) break;
    }
    const netBefore = base.finalNetSalary + base.alimonyDiscount;
    return { p, irrf: base.irpf, netBefore, remaining: netBefore - p };
  };

  it('20% s/ R$ 6.000 → pensão R$ 1.048,81 / restante R$ 4.195,24', () => {
    const t = solveFixedPoint(6000, 20);
    expect(t.p).toBeCloseTo(1048.81, 2);
    expect(t.remaining).toBeCloseTo(4195.24, 2);
    // Invariante do ponto fixo: a pensão é % do líquido antes dela.
    expect(t.p).toBeCloseTo((t.netBefore * 20) / 100, 2);
  });

  it('30% s/ R$ 10.000 → restante R$ 5.678,10', () => {
    const t = solveFixedPoint(10000, 30);
    expect(t.remaining).toBeCloseTo(5678.1, 2);
    expect(t.p).toBeCloseTo((t.netBefore * 30) / 100, 2);
  });

  it('sem IRRF não há circularidade: 20% s/ R$ 3.000 coincide com o cálculo direto', () => {
    const t = solveFixedPoint(3000, 20);
    const direct = calculateSalary({
      grossSalary: 3000,
      includeDependents: false,
      dependents: 0,
      otherDiscounts: 0,
      healthInsurance: 0,
      transportVoucherPercent: 6,
      includeTransportVoucher: false,
      insalubrityGrade: 'none',
      hasDangerousness: false,
      alimony: 0,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    expect(t.p).toBeCloseTo((direct.finalNetSalary * 20) / 100, 2);
    expect(t.remaining).toBeCloseTo(direct.finalNetSalary - t.p, 2);
  });
});

describe('Fase 3 — M9: pensão na base do IRRF (13º, férias, rescisão, HE)', () => {
  it('13º de R$ 10.000 + pensão R$ 1.000 → IRRF R$ 1.294,55', () => {
    const without = calculateThirteenth({
      grossSalary: 10000,
      monthsWorked: 12,
      includeDependents: false,
      dependents: 0,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    expect(without.parcel2.irpf).toBe(1569.55);
    const withAlimony = calculateThirteenth({
      grossSalary: 10000,
      monthsWorked: 12,
      includeDependents: false,
      dependents: 0,
      alimony: 1000,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    expect(withAlimony.parcel2.irpf).toBe(1294.55);
  });

  it('férias de R$ 10.000 + pensão R$ 1.000 → IRRF R$ 2.211,21', () => {
    const input = (alimony?: number) => ({
      grossSalary: 10000,
      includeDependents: false,
      dependents: 0,
      daysTaken: 30,
      sellDays: false,
      daysSold: 0,
      advanceThirteenth: false,
      unjustifiedAbsences: 0,
      alimony,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    expect(calculateVacation(input()).discountIr).toBe(2486.21);
    expect(calculateVacation(input(1000)).discountIr).toBe(2211.21);
  });

  it('rescisão: a pensão reduz o IRRF do saldo de salário, não o do 13º', () => {
    const input = (alimony?: number) => ({
      grossSalary: 10000,
      startDate: '2025-01-06',
      endDate: '2026-06-30',
      reason: 'dismissal_no_cause' as const,
      noticeStatus: 'indemnified' as const,
      hasExpiredVacation: false,
      thirteenthAdvancePaid: false,
      includeDependents: false,
      dependents: 0,
      alimony,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    const without = calculateTermination(input());
    const withAlimony = calculateTermination(input(1000));
    expect(without.irBreakdown.salary).toBe(1569.55);
    expect(withAlimony.irBreakdown.salary).toBe(1294.55);
    expect(withAlimony.irBreakdown.thirteenth).toBe(without.irBreakdown.thirteenth);
  });

  it('horas extras: a pensão reduz o IRRF adicional (R$ 181,46 → R$ 166,14)', () => {
    const input = (alimony?: number) => ({
      grossSalary: 6000,
      workload: 220,
      hours50: 10,
      hours100: 0,
      hoursNight: 0,
      hoursStandby: 0,
      hoursInterjornada: 0,
      applyNightHourReduction: true,
      businessDays: 25,
      restDays: 5,
      includeDsr: true,
      dependents: 0,
      alimony,
    });
    expect(calculateOvertime(input()).additionalIrpf).toBeCloseTo(181.46, 2);
    expect(calculateOvertime(input(1000)).additionalIrpf).toBeCloseTo(166.14, 2);
  });
});

describe('Fase 3 — M10: anualização CLT unificada', () => {
  it('bruto R$ 5.000 → anual líquido R$ 59.282,17 e FGTS R$ 5.333,33', () => {
    const a = calculateAnnualClt(5000);
    expect(a.monthlyNet).toBe(4498.49);
    expect(a.thirteenthNet).toBe(4498.49);
    expect(a.vacationThirdNet).toBeCloseTo(801.8, 2);
    expect(a.annualGross).toBeCloseTo(66666.67, 2);
    expect(a.annualNet).toBeCloseTo(59282.17, 2);
    expect(a.annualFgts).toBeCloseTo(5333.33, 2);
  });

  it('bruto R$ 3.500 → FGTS anual R$ 3.733,33 (13⅓×) e 1/3 marginal tributado', () => {
    const a = calculateAnnualClt(3500);
    expect(a.annualFgts).toBeCloseTo(3733.33, 2);
    expect(a.vacationThirdNet).toBeLessThan(3500 / 3);
    expect(a.vacationThirdNet).toBeGreaterThan(0);
    // Identidade: anual = 12× mensal + 13º + 1/3 marginal.
    expect(a.annualNet).toBeCloseTo(a.monthlyNet * 12 + a.thirteenthNet + a.vacationThirdNet, 2);
  });

  it('o total do comparador (líquido + FGTS) a R$ 5.000 é R$ 64.615,50', () => {
    const a = calculateAnnualClt(5000, 0);
    expect(a.annualNet + a.annualFgts).toBeCloseTo(64615.5, 2);
  });
});

describe('Fase 3 — M11: DSR com regra única proporcional', () => {
  it('holerite com 26 úteis/4 descanso → DSR R$ 31,47 (não R$ 40,91)', () => {
    const res = calculateSalary({
      grossSalary: 3000,
      includeDependents: false,
      dependents: 0,
      otherDiscounts: 0,
      healthInsurance: 0,
      transportVoucherPercent: 6,
      includeTransportVoucher: false,
      insalubrityGrade: 'none',
      hasDangerousness: false,
      alimony: 0,
      includeExtras: true,
      extras: { ...baseExtras, hours50: 10, businessDays: 26, restDays: 4 },
      includeConsigned: false,
      consigned: baseConsigned,
    });
    expect(res.extrasBreakdown.value50).toBeCloseTo(204.55, 2);
    expect(res.extrasBreakdown.valueDsr).toBeCloseTo(31.47, 2);
    expect(res.totalExtras).toBeCloseTo(236.01, 2);
  });

  it('o padrão 25/5 continua equivalendo ao reflexo de 20%', () => {
    const res = calculateSalary({
      grossSalary: 3000,
      includeDependents: false,
      dependents: 0,
      otherDiscounts: 0,
      healthInsurance: 0,
      transportVoucherPercent: 6,
      includeTransportVoucher: false,
      insalubrityGrade: 'none',
      hasDangerousness: false,
      alimony: 0,
      includeExtras: true,
      extras: { ...baseExtras, hours50: 10 },
      includeConsigned: false,
      consigned: baseConsigned,
    });
    expect(res.extrasBreakdown.valueDsr).toBeCloseTo(40.91, 2);
  });
});

describe('Fase 3 — M12: comparador usa o custo detalhado do empregador', () => {
  it('R$ 3.000 → custo mensal R$ 4.980,83 (não R$ 4.657,33)', () => {
    const detailed = calculateEmployerCostDetailed({
      grossSalary: 3000,
      regime: 'lucro_presumido_real',
      ratPercent: 2,
      transportVoucherCompanyCost: 0,
      mealVoucherMonthly: 0,
      healthPlanMonthly: 0,
      otherBenefitsMonthly: 0,
    });
    expect(detailed.totalMonthlyCost).toBe(4980.83);
    expect(detailed.totalAnnualCost).toBe(59769.96);
    expect(detailed.chargesOnProvisions).toBe(208.83);
    expect(detailed.fgtsFineReserve).toBe(114.67);
  });

  it('a view usa calculateEmployerCostDetailed', () => {
    const source = fs.readFileSync('src/components/views/CompareView.tsx', 'utf-8');
    expect(source).toContain('calculateEmployerCostDetailed');
    expect(source).not.toContain('calculateEmployerCost(');
  });
});

describe('Fase 3 — B9: fator anual 13 + 1/3 (não 13,33 truncado)', () => {
  it('as views usam 13 + 1/3 e não o literal 13.33', () => {
    for (const file of [
      'src/components/views/SalaryRaiseView.tsx',
      'src/components/views/JobOfferCompareView.tsx',
    ]) {
      const source = fs.readFileSync(file, 'utf-8');
      expect(source).toContain('13 + 1 / 3');
      expect(source).not.toContain('13.33');
    }
    expect(1000 * (13 + 1 / 3)).toBeCloseTo(13333.33, 2);
  });
});

describe('Fase 3 — B10: aviso prévio distingue pedido de demissão', () => {
  it('o texto de compartilhamento marca o pedido de demissão (30 dias fixos)', () => {
    const dismissal = buildNoticePeriodSummaryText(90, 20, 3000, 9000, 'indenizado', 'dismissal');
    expect(dismissal).toContain('90 dias');
    const resignation = buildNoticePeriodSummaryText(30, 20, 3000, 3000, 'indenizado', 'resignation');
    expect(resignation).toContain('30 dias');
    expect(resignation).toContain('pedido de demissão (30 dias fixos, art. 487 CLT)');
    // Sem o motivo, o comportamento anterior (dispensa) é preservado.
    expect(buildNoticePeriodSummaryText(36, 2, 3000, 3600, 'indenizado')).toContain('36 dias');
  });

  it('a view pergunta o motivo', () => {
    const source = fs.readFileSync('src/components/views/NoticePeriodView.tsx', 'utf-8');
    expect(source).toContain("reason === 'resignation' ? 30 : Math.min(90, 30 + 3 * safeYears)");
    expect(source).toContain('Pedido de demissão');
  });
});

describe('Fase 3 — B11: desconto do aviso não cumprido usa a remuneração base', () => {
  it('bruto R$ 3.000 + extras R$ 245,45 → desconto R$ 3.245,45', () => {
    const res = calculateTermination({
      grossSalary: 3000,
      startDate: '2025-01-06',
      endDate: '2026-06-30',
      reason: 'resignation',
      noticeStatus: 'not_fulfilled',
      hasExpiredVacation: false,
      thirteenthAdvancePaid: false,
      includeDependents: false,
      dependents: 0,
      includeExtras: true,
      extras: { ...baseExtras, hours50: 10 },
      includeConsigned: false,
      consigned: baseConsigned,
    });
    expect(res.totalExtrasAverage).toBeCloseTo(245.45, 2);
    expect(res.noticeDeduction).toBeCloseTo(3245.45, 2);
  });
});

describe('Fase 3 — B12: soma das faixas do IRPF fecha com o preliminar', () => {
  it('a R$ 10.000 a soma é R$ 1.569,55 (não R$ 1.569,56)', () => {
    const res = calculateIrpfSimulated({
      grossIncome: 10000,
      dependents: 0,
      alimony: 0,
      otherDeductions: 0,
      officialPension: 0,
    });
    const sum = res.brackets.reduce((acc, b) => acc + b.tax, 0);
    expect(res.preliminaryTax).toBe(1569.55);
    expect(sum).toBeCloseTo(res.preliminaryTax, 2);
    expect(res.taxValue).toBe(1569.55);
  });

  it('a soma fecha em outros rendimentos', () => {
    for (const gross of [3000, 6000, 20000, 60000, 100000]) {
      const res = calculateIrpfSimulated({
        grossIncome: gross,
        dependents: 0,
        alimony: 0,
        otherDeductions: 0,
        officialPension: 0,
      });
      const sum = res.brackets.reduce((acc, b) => acc + b.tax, 0);
      expect(sum).toBeCloseTo(res.preliminaryTax, 2);
    }
  });
});

describe('Fase 3 — B13: banner do redutor condicionado ao redutor efetivo', () => {
  it('expõe o redutor no resultado do holerite', () => {
    const input = (alimony: number) => ({
      grossSalary: 6000,
      includeDependents: false,
      dependents: 0,
      otherDiscounts: 0,
      healthInsurance: 0,
      transportVoucherPercent: 6,
      includeTransportVoucher: false,
      insalubrityGrade: 'none' as const,
      hasDangerousness: false,
      alimony,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    const normal = calculateSalary(input(0));
    expect(normal.irRedutor).toBe(179.75);
    expect(normal.irpf).toBe(385.1);
    // Pensão alta zera o IRRF sem redutor: o banner não pode afirmar
    // que o redutor foi aplicado.
    const highAlimony = calculateSalary(input(4000));
    expect(highAlimony.irpf).toBe(0);
    expect(highAlimony.irRedutor).toBe(0);
  });

  it('a view condiciona o banner a irRedutor > 0', () => {
    const source = fs.readFileSync('src/components/views/SalaryView.tsx', 'utf-8');
    expect(source).toContain('(result.irRedutor ?? 0) > 0');
  });
});

describe('Fase 3 — B14/B15: rótulos corrigidos', () => {
  it('INSS autônomo não mistura GPS com DAS', () => {
    const source = fs.readFileSync('src/components/views/InssAutonomousView.tsx', 'utf-8');
    expect(source).toContain('5% (MEI — INSS da DAS; DAS total R$ 86,05 com ISS)');
    expect(source).not.toContain('Código GPS/DAS');
  });

  it('o card de férias discrimina abono e adiantamento do 13º quando existem', () => {
    const source = fs.readFileSync('src/components/views/VacationView.tsx', 'utf-8');
    expect(source).toContain("Total Bruto (Férias + 1/3{result.allowanceGross > 0");
    expect(source).toContain("+ Abono");
    expect(source).toContain("+ Adiant. 13º");
  });
});

describe('Fase 3 — B16: lucro presumido com adicional de 10% de IRPJ', () => {
  it('abaixo de ~R$ 62,5 mil/mês a alíquota continua 14,33%', () => {
    const at62 = calculatePjTax({
      grossMonthly: 62500,
      regime: 'lucro_presumido',
      accountantCost: 0,
      otherMonthlyExpenses: 0,
      vacationDaysTarget: 0,
    });
    expect(at62.taxRate).toBe(14.33);
    expect(at62.taxValue).toBe(8956.25);
  });

  it('R$ 70.000/mês → 14,67% (adicional sobre o excedente de R$ 20 mil de base presumida)', () => {
    const res = calculatePjTax({
      grossMonthly: 70000,
      regime: 'lucro_presumido',
      accountantCost: 0,
      otherMonthlyExpenses: 0,
      vacationDaysTarget: 0,
    });
    expect(res.taxRate).toBeCloseTo(14.67, 2);
    expect(res.taxValue).toBeCloseTo(10271, 2);
  });

  it('R$ 100.000/mês → 15,53%', () => {
    const res = calculatePjTax({
      grossMonthly: 100000,
      regime: 'lucro_presumido',
      accountantCost: 0,
      otherMonthlyExpenses: 0,
      vacationDaysTarget: 0,
    });
    expect(res.taxRate).toBeCloseTo(15.53, 2);
    expect(res.taxValue).toBe(15530);
  });
});
