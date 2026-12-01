import { describe, it, expect } from 'vitest';
import {
  calculateInssOnly,
  calculateIrpfOnly,
  calculateIrRedutor,
  calculateSalary,
  calculateVacation,
  calculateThirteenth,
  calculateTermination,
  calculateIrpfSimulated,
  calculatePjTax,
  calculateEmployerCost,
} from '../taxService';
import { ExtrasInput, ConsignedInput, SalaryInput } from '../../types';

const baseExtras: ExtrasInput = {
  workload: 220,
  hours50: 0,
  hours100: 0,
  hoursNight: 0,
  hoursStandby: 0,
  hoursInterjornada: 0,
  includeDsr: false,
};

const baseConsigned: ConsignedInput = {
  monthlyInstallment: 0,
  outstandingBalance: 0,
  hasFgtsWarranty: false,
  fgtsBalance: 0,
};

const makeSalaryInput = (overrides: Partial<SalaryInput> = {}): SalaryInput => ({
  grossSalary: 3000,
  includeDependents: false,
  dependents: 0,
  otherDiscounts: 0,
  healthInsurance: 0,
  transportVoucherPercent: 6,
  includeTransportVoucher: false,
  includeExtras: false,
  extras: baseExtras,
  includeConsigned: false,
  consigned: baseConsigned,
  ...overrides,
});

describe('INSS 2026 (Portaria MPS/MF nº 13/2026)', () => {
  it('calculates exact progressive INSS for each official bracket', () => {
    expect(calculateInssOnly(1621.00)).toBe(121.58);
    expect(calculateInssOnly(2902.84)).toBe(236.94);
    expect(calculateInssOnly(4354.27)).toBe(411.11);
    expect(calculateInssOnly(8475.55)).toBe(988.09);
  });

  it('caps INSS at the 2026 ceiling (R$ 988,09) for salaries above R$ 8.475,55', () => {
    expect(calculateInssOnly(15000.00)).toBe(988.09);
    expect(calculateInssOnly(50000.00)).toBe(988.09);
  });
});

describe('IRRF 2026 (Lei nº 15.270/2025)', () => {
  it('exempts gross taxable income up to R$ 5.000,00 completely', () => {
    const res4k = calculateSalary(makeSalaryInput({ grossSalary: 4000 }));
    expect(res4k.irpf).toBe(0);

    const res5k = calculateSalary(makeSalaryInput({ grossSalary: 5000 }));
    expect(res5k.inss).toBe(501.51);
    expect(res5k.irpf).toBe(0);
  });

  it('applies progressive table + linear redutor between R$ 5.000,01 and R$ 7.350,00', () => {
    const res6k = calculateSalary(makeSalaryInput({ grossSalary: 6000 }));
    expect(res6k.inss).toBe(641.51);
    // Base legal = 6000 - 641.51 = 5358.49; Prelim = 5358.49 * 0.275 - 908.73 = 564.85475
    // Redutor = 978.62 - 0.133145 * 6000 = 179.75
    // Final = 564.85475 - 179.75 = 385.10
    expect(res6k.irpf).toBe(385.10);

    const res6kWithDep = calculateSalary(
      makeSalaryInput({ grossSalary: 6000, includeDependents: true, dependents: 2 })
    );
    expect(res6kWithDep.irpf).toBeLessThan(res6k.irpf);
  });

  it('transitions smoothly to standard progressive table at R$ 7.350,00 and above', () => {
    const res7350 = calculateSalary(makeSalaryInput({ grossSalary: 7350 }));
    expect(res7350.inss).toBe(830.51);
    expect(res7350.irpf).toBe(884.13);

    const res10k = calculateSalary(makeSalaryInput({ grossSalary: 10000 }));
    expect(res10k.inss).toBe(988.09);
    // Base = 10000 - 988.09 = 9011.91; IR = 9011.91 * 0.275 - 908.73 = 1569.55
    expect(res10k.irpf).toBe(1569.55);
  });

  it('handles standalone calculateIrRedutor and calculateIrpfOnly', () => {
    expect(calculateIrRedutor(200, 4500)).toBe(200);
    expect(calculateIrRedutor(400, 5000)).toBe(312.89);
    expect(calculateIrRedutor(564.85, 6000)).toBe(179.75);
    expect(calculateIrRedutor(900, 8000)).toBe(0);
    expect(calculateIrpfOnly(0, 0)).toBe(0);
  });
});

describe('Salário-Família & Benefícios 2026', () => {
  it('pays R$ 67,54 per dependent up to R$ 1.980,38', () => {
    const eligible = calculateSalary(
      makeSalaryInput({ grossSalary: 1621, includeDependents: true, dependents: 2 })
    );
    expect(eligible.familySalary).toBe(135.08);

    const ineligible = calculateSalary(
      makeSalaryInput({ grossSalary: 2000, includeDependents: true, dependents: 2 })
    );
    expect(ineligible.familySalary).toBe(0);
  });

  it('sanitizes negative inputs safely', () => {
    const res = calculateSalary(makeSalaryInput({ grossSalary: -5000, otherDiscounts: -100 }));
    expect(res.grossSalary).toBe(0);
    expect(res.netSalary).toBe(0);
    expect(res.inss).toBe(0);
  });
});

describe('Férias 2026', () => {
  it('calculates 30 days vacation with 1/3 and official INSS', () => {
    const res = calculateVacation({
      grossSalary: 3000,
      includeDependents: false,
      dependents: 0,
      daysTaken: 30,
      sellDays: false,
      daysSold: 0,
      advanceThirteenth: false,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    expect(res.vacationGross).toBe(3000);
    expect(res.vacationThird).toBe(1000);
    expect(res.discountInss).toBe(368.60);
    expect(res.discountIr).toBe(0); // 4000 <= 5000 (Lei 15.270)
  });

  it('keeps abono pecuniário tax-free and clamps total days to 30', () => {
    const res = calculateVacation({
      grossSalary: 3000,
      includeDependents: false,
      dependents: 0,
      daysTaken: 30,
      sellDays: true,
      daysSold: 10,
      advanceThirteenth: false,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    // Clamped to 20 days taken + 10 sold
    expect(res.vacationGross).toBe(2000);
    expect(res.allowanceGross).toBe(1000);
    expect(res.allowanceThird).toBe(333.33);
  });
});

describe('13º Salário 2026', () => {
  it('pays 50% tax-free in 1st parcel and taxes exclusively in 2nd parcel', () => {
    const res = calculateThirteenth({
      grossSalary: 6000,
      monthsWorked: 12,
      includeDependents: false,
      dependents: 0,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    expect(res.parcel1.value).toBe(3000);
    expect(res.parcel2.inss).toBe(641.51);
    expect(res.parcel2.irpf).toBe(385.10);
    expect(res.finalTotalNet).toBe(4973.39);
  });
});

describe('Rescisão CLT 2026', () => {
  it('handles dismissal_no_cause with 40% FGTS fine and 100% withdrawal', () => {
    const res = calculateTermination({
      grossSalary: 3000,
      startDate: '2021-01-01',
      endDate: '2026-01-01',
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
    expect(res.fgtsFineRate).toBe(0.4);
    expect(res.canWithdrawFgts).toBe(true);
    expect(res.fgtsWithdrawRate).toBe(1);
    expect(res.finalFgtsToWithdraw).toBe(res.totalFgts);
  });

  it('handles dismissal_cause (Súmula 171 TST: zero proportional vacation/13th/FGTS withdrawal)', () => {
    const res = calculateTermination({
      grossSalary: 3000,
      startDate: '2024-01-01',
      endDate: '2026-06-15',
      reason: 'dismissal_cause',
      noticeStatus: 'worked',
      hasExpiredVacation: false,
      thirteenthAdvancePaid: false,
      includeDependents: false,
      dependents: 0,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    expect(res.vacationProportional).toBe(0);
    expect(res.vacationMonths).toBe(0);
    expect(res.thirteenthProportional).toBe(0);
    expect(res.fgtsFine).toBe(0);
    expect(res.canWithdrawFgts).toBe(false);
    expect(res.finalFgtsToWithdraw).toBe(0);
  });

  it('handles agreement (Art. 484-A CLT: 50% notice, 20% FGTS fine, 80% withdrawal)', () => {
    const res = calculateTermination({
      grossSalary: 3000,
      startDate: '2024-01-01',
      endDate: '2026-06-15',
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
    });
    expect(res.fgtsFineRate).toBe(0.2);
    expect(res.canWithdrawFgts).toBe(true);
    expect(res.fgtsWithdrawRate).toBe(0.8);
    expect(res.noticeWarning).toBe(1800); // 36 days * 50% * (3000/30)
    expect(res.finalFgtsToWithdraw).toBeCloseTo(res.totalFgts * 0.8, 2);
  });

  it('handles same-month admission and termination correctly', () => {
    const res = calculateTermination({
      grossSalary: 3000,
      startDate: '2026-05-15',
      endDate: '2026-05-20',
      reason: 'resignation',
      noticeStatus: 'waived',
      hasExpiredVacation: false,
      thirteenthAdvancePaid: false,
      includeDependents: false,
      dependents: 0,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    expect(res.balanceSalary).toBe(600); // 6 days of 30
    expect(res.canWithdrawFgts).toBe(false);
    expect(res.finalFgtsToWithdraw).toBe(0);
  });
});

describe('Simulador IRPF, PJ & Custo Patronal 2026', () => {
  it('populates all 5 IRPF brackets and exposes 2026 redutor', () => {
    const res = calculateIrpfSimulated({
      grossIncome: 6000,
      dependents: 0,
      alimony: 0,
      otherDeductions: 0,
      officialPension: 0,
    });
    expect(res.brackets).toHaveLength(5);
    expect(res.redutor2026).toBe(179.75);
    expect(res.taxValue).toBe(385.10);
  });

  it('uses MEI DAS R$ 86,05 and flags revenue above R$ 81.000/year', () => {
    const okMei = calculatePjTax({
      grossMonthly: 6000,
      regime: 'mei',
      accountantCost: 0,
      otherMonthlyExpenses: 0,
      vacationDaysTarget: 0,
    });
    expect(okMei.taxValue).toBe(86.05);
    expect(okMei.meiLimitExceeded).toBe(false);

    const overMei = calculatePjTax({
      grossMonthly: 8000,
      regime: 'mei',
      accountantCost: 0,
      otherMonthlyExpenses: 0,
      vacationDaysTarget: 0,
    });
    expect(overMei.meiLimitExceeded).toBe(true);
  });

  it('calculates progressive Simples Nacional effective rate with deduction', () => {
    // R$ 20.000/mês -> RBT12 = 240.000 -> Anexo III faixa 2: (240k * 0.112 - 9360)/240k = 7.3%
    const simples3 = calculatePjTax({
      grossMonthly: 20000,
      regime: 'simples_nacional_3',
      accountantCost: 300,
      otherMonthlyExpenses: 0,
      vacationDaysTarget: 30,
    });
    expect(simples3.taxRate).toBe(7.3);
  });

  it('computes employer cost correctly', () => {
    const cost = calculateEmployerCost(5000);
    expect(cost.fgts).toBe(400);
    expect(cost.inssPatronal).toBe(1000);
    expect(cost.totalCostMonthly).toBeGreaterThan(5000);
  });
});
