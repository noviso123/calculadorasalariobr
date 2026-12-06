import { describe, it, expect } from 'vitest';
import {
  calculateInssOnly,
  calculateIrpfOnly,
  calculateIrRedutor,
  calculateSalary,
  calculateVacation,
  getVacationEntitledDays,
  calculateThirteenth,
  calculateTermination,
  calculateIrpfSimulated,
  calculatePjTax,
  calculateEmployerCost,
  calculateEmployerCostDetailed,
  calculateUnemploymentBenefit,
  calculateOvertime,
  calculateFgts,
  calculatePisPasep,
} from '../taxService';
import { REGISTRY_2027 } from '../../config/taxParametersRegistry';
import { buildParametersFromRegistry } from '../../config/yearTransitionEngine';
import { ExtrasInput, ConsignedInput, SalaryInput } from '../../types';

const baseExtras: ExtrasInput = {
  workload: 220,
  hours50: 0,
  hours100: 0,
  hoursNight: 0,
  hoursStandby: 0,
  hoursInterjornada: 0,
  includeDsr: false,
  applyNightHourReduction: true,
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

describe('INSS Oficial 2026 (Portaria MPS/MF nº 13/2026)', () => {
  it('calculates exact progressive INSS for each official 2026 bracket', () => {
    expect(calculateInssOnly(1621.00)).toBe(121.58);
    expect(calculateInssOnly(2902.84)).toBe(236.94);
    expect(calculateInssOnly(4354.27)).toBe(411.11);
    expect(calculateInssOnly(8475.55)).toBe(988.09);
  });

  it('caps INSS at the official 2026 ceiling (R$ 988,09) for salaries above R$ 8.475,55', () => {
    expect(calculateInssOnly(15000.00)).toBe(988.09);
    expect(calculateInssOnly(50000.00)).toBe(988.09);
  });

  it('supports isolated 2027 comparative INSS simulation via paramsOverride without altering 2026', () => {
    const params2027 = buildParametersFromRegistry(REGISTRY_2027);
    expect(calculateInssOnly(8933.23, params2027)).toBe(1040.96);
    expect(calculateInssOnly(8475.55)).toBe(988.09);
  });
});

describe('IRRF Oficial 2026 (Lei nº 15.270/2025)', () => {
  it('exempts gross taxable income up to R$ 5.000,00 completely', () => {
    const res4k = calculateSalary(makeSalaryInput({ grossSalary: 4000 }));
    expect(res4k.irpf).toBe(0);

    const res5k = calculateSalary(makeSalaryInput({ grossSalary: 5000 }));
    expect(res5k.inss).toBe(501.51);
    expect(res5k.irpf).toBe(0);
  });

  it('applies progressive table + linear redutor between R$ 5.000,01 and R$ 7.350,00 using 2026 INSS', () => {
    const res6k = calculateSalary(makeSalaryInput({ grossSalary: 6000 }));
    expect(res6k.inss).toBe(641.51);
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
    expect(res10k.irpf).toBe(1569.55);
  });

  it('handles standalone calculateIrRedutor and calculateIrpfOnly', () => {
    expect(calculateIrRedutor(200, 4500)).toBe(200);
    expect(calculateIrRedutor(400, 5000)).toBe(312.89);
    expect(calculateIrRedutor(567.93, 6000)).toBe(179.75);
    expect(calculateIrRedutor(900, 8000)).toBe(0);
    expect(calculateIrpfOnly(0, 0)).toBe(0);
  });
});

describe('Salário-Família, Adicionais CLT & Pensão Alimentícia Oficial 2026', () => {
  it('pays official 2026 R$ 67,54 per ELIGIBLE family-salary dependent up to R$ 1.980,38', () => {
    const eligible = calculateSalary(
      makeSalaryInput({ grossSalary: 1621, includeFamilySalary: true, familySalaryDependents: 2 })
    );
    expect(eligible.familySalary).toBe(135.08);
    expect(eligible.familySalaryDependents).toBe(2);

    const ineligible = calculateSalary(
      makeSalaryInput({ grossSalary: 2100, includeFamilySalary: true, familySalaryDependents: 2 })
    );
    expect(ineligible.familySalary).toBe(0);
    expect(ineligible.familySalaryDependents).toBe(0);
  });

  it('calculates insalubrity over official 2026 minimum wage (R$ 1.621,00), dangerousness, and enforces Art. 193 §2º non-accumulation', () => {
    const insalMax = calculateSalary(makeSalaryInput({ grossSalary: 2000, insalubrityGrade: 'max' }));
    // 40% de 1621 = 648.40
    expect(insalMax.insalubrityValue).toBe(648.40);
    expect(insalMax.appliedHazardType).toBe('insalubrity');

    const perig = calculateSalary(makeSalaryInput({ grossSalary: 3000, hasDangerousness: true }));
    expect(perig.dangerousnessValue).toBe(900.00);
    expect(perig.appliedHazardType).toBe('dangerousness');

    const both = calculateSalary(
      makeSalaryInput({ grossSalary: 3000, insalubrityGrade: 'max', hasDangerousness: true })
    );
    expect(both.dangerousnessValue).toBe(900.00);
    expect(both.insalubrityValue).toBe(0);
    expect(both.appliedHazardType).toBe('dangerousness');
  });

  it('deducts alimony from both IRRF legal base and net salary', () => {
    const noAlimony = calculateSalary(makeSalaryInput({ grossSalary: 10000 }));
    const withAlimony = calculateSalary(makeSalaryInput({ grossSalary: 10000, alimony: 2000 }));
    expect(withAlimony.alimonyDiscount).toBe(2000);
    expect(withAlimony.irpf).toBeLessThan(noAlimony.irpf);
    expect(withAlimony.finalNetSalary).toBeLessThan(noAlimony.finalNetSalary);
  });

  it('applies Art. 73 §1º CLT night hour reduction (52m30s) when enabled', () => {
    const reduced = calculateSalary(
      makeSalaryInput({
        grossSalary: 2200,
        includeExtras: true,
        extras: { ...baseExtras, hoursNight: 7, applyNightHourReduction: true },
      })
    );
    const unreduced = calculateSalary(
      makeSalaryInput({
        grossSalary: 2200,
        includeExtras: true,
        extras: { ...baseExtras, hoursNight: 7, applyNightHourReduction: false },
      })
    );
    expect(reduced.totalExtras).toBe(16.00);
    expect(unreduced.totalExtras).toBe(14.00);
  });

  it('sanitizes negative inputs safely', () => {
    const res = calculateSalary(makeSalaryInput({ grossSalary: -5000, otherDiscounts: -100 }));
    expect(res.grossSalary).toBe(0);
    expect(res.netSalary).toBe(0);
    expect(res.inss).toBe(0);
  });
});

describe('Separação Salário-Família × Dependentes de IRPF', () => {
  // (a) Dependentes de IRPF sozinhos NÃO geram salário-família (opt-in desligado por padrão)
  it('(a) dependents=2 de IRPF sem opt-in de salário-família → familySalary 0 e dedução 2×189,59', () => {
    const res = calculateSalary(
      makeSalaryInput({ grossSalary: 1621, includeDependents: true, dependents: 2 })
    );
    expect(res.familySalary).toBe(0);
    expect(res.familySalaryDependents).toBe(0);
    expect(res.dependentsDeduction).toBe(379.18);

    // Nem com os campos omitidos (padrão false/0) há pagamento
    const resDefault = calculateSalary(
      makeSalaryInput({ grossSalary: 1621, includeDependents: true, dependents: 2, includeFamilySalary: false })
    );
    expect(resDefault.familySalary).toBe(0);
    expect(resDefault.familySalaryDependents).toBe(0);
    expect(resDefault.dependentsDeduction).toBe(379.18);
  });

  // (b) Contagens independentes: 2 de IRPF, 1 elegível ao salário-família
  it('(b) dependents=2 + familySalaryDependents=1 → familySalary 1×67,54 e dedução segue 2×189,59', () => {
    const res = calculateSalary(
      makeSalaryInput({
        grossSalary: 1621,
        includeDependents: true,
        dependents: 2,
        includeFamilySalary: true,
        familySalaryDependents: 1,
      })
    );
    expect(res.familySalary).toBe(67.54);
    expect(res.familySalaryDependents).toBe(1);
    expect(res.dependentsDeduction).toBe(379.18);
  });

  // (c) Portão do teto salarial permanece
  it('(c) opt-in ligado mas salário acima do teto (R$ 1.980,38) → 0 e eco 0', () => {
    const res = calculateSalary(
      makeSalaryInput({
        grossSalary: 2100,
        includeDependents: true,
        dependents: 2,
        includeFamilySalary: true,
        familySalaryDependents: 2,
      })
    );
    expect(res.familySalary).toBe(0);
    expect(res.familySalaryDependents).toBe(0);
    // A dedução de IRPF não depende do teto do salário-família
    expect(res.dependentsDeduction).toBe(379.18);
  });

  // (d) Zero elegíveis → zero
  it('(d) familySalaryDependents=0 → 0 mesmo com opt-in e dependentes de IRPF', () => {
    const res = calculateSalary(
      makeSalaryInput({
        grossSalary: 1621,
        includeDependents: true,
        dependents: 3,
        includeFamilySalary: true,
        familySalaryDependents: 0,
      })
    );
    expect(res.familySalary).toBe(0);
    expect(res.familySalaryDependents).toBe(0);
    expect(res.dependentsDeduction).toBe(568.77); // 3×189,59
  });

  // (e) Mudar só a contagem do salário-família não altera IRPF nem a dedução
  it('(e) variar só familySalaryDependents não altera irpf nem dependentsDeduction', () => {
    const base = {
      grossSalary: 1621,
      includeDependents: true,
      dependents: 2,
      includeFamilySalary: true,
    } as const;
    const one = calculateSalary(makeSalaryInput({ ...base, familySalaryDependents: 1 }));
    const two = calculateSalary(makeSalaryInput({ ...base, familySalaryDependents: 2 }));
    expect(one.familySalary).toBe(67.54);
    expect(two.familySalary).toBe(135.08);
    expect(two.irpf).toBe(one.irpf);
    expect(two.dependentsDeduction).toBe(one.dependentsDeduction);
    expect(two.dependentsDeduction).toBe(379.18);
  });

  // (f) Salário-família soma ao líquido e NÃO entra na base do IRRF
  it('(f) salário-família soma ao líquido e não altera o IRRF', () => {
    const without = calculateSalary(
      makeSalaryInput({ grossSalary: 1621, includeDependents: true, dependents: 2 })
    );
    const withFs = calculateSalary(
      makeSalaryInput({
        grossSalary: 1621,
        includeDependents: true,
        dependents: 2,
        includeFamilySalary: true,
        familySalaryDependents: 1,
      })
    );
    expect(withFs.irpf).toBe(without.irpf);
    expect(withFs.netSalary).toBe(without.netSalary + 67.54);
    expect(withFs.finalNetSalary).toBe(without.finalNetSalary + 67.54);
    // Checagem numérica direta: 1621 − INSS 121,58 + 67,54 = 1566,96
    expect(withFs.netSalary).toBe(1566.96);
  });

  // Agnóstico a ano: o cálculo lê teto/cota de params (getActiveTaxParameters)
  it('usa teto e cota dos parâmetros ativos (2027: teto R$ 2.087,32, cota R$ 71,19)', () => {
    const params2027 = buildParametersFromRegistry(REGISTRY_2027);
    const res = calculateSalary(
      makeSalaryInput({
        grossSalary: 2000,
        includeFamilySalary: true,
        familySalaryDependents: 2,
      }),
      params2027
    );
    expect(res.familySalary).toBe(142.38); // 2×71,19
    expect(res.familySalaryDependents).toBe(2);

    // 2000 estaria abaixo do teto 2027 mas acima do teto 2026: com params 2026 → 0
    const res2026 = calculateSalary(
      makeSalaryInput({
        grossSalary: 2000,
        includeFamilySalary: true,
        familySalaryDependents: 2,
      })
    );
    expect(res2026.familySalary).toBe(0);
    expect(res2026.familySalaryDependents).toBe(0);
  });
});

describe('Férias 2026 & Art. 130 CLT (Faltas)', () => {
  it('computes Art. 130 CLT entitled vacation days based on absences', () => {
    expect(getVacationEntitledDays(0)).toBe(30);
    expect(getVacationEntitledDays(5)).toBe(30);
    expect(getVacationEntitledDays(10)).toBe(24);
    expect(getVacationEntitledDays(20)).toBe(18);
    expect(getVacationEntitledDays(30)).toBe(12);
    expect(getVacationEntitledDays(33)).toBe(0);
  });

  it('calculates 30 days vacation with 1/3 and official 2026 INSS', () => {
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
    expect(res.discountIr).toBe(0);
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
    expect(res.vacationGross).toBe(2000);
    expect(res.allowanceGross).toBe(1000);
    expect(res.allowanceThird).toBe(333.33);
  });

  it('returns 0 when unjustified absences exceed 32 days', () => {
    const res = calculateVacation({
      grossSalary: 3000,
      includeDependents: false,
      dependents: 0,
      daysTaken: 30,
      sellDays: false,
      daysSold: 0,
      advanceThirteenth: false,
      unjustifiedAbsences: 35,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    expect(res.entitledDays).toBe(0);
    expect(res.finalNetVacation).toBe(0);
  });
});

describe('Seguro-Desemprego Oficial 2026 (MTE)', () => {
  it('calculates all 3 brackets with official 2026 floor (R$ 1.621,00) and ceiling (R$ 2.518,65)', () => {
    const floorCase = calculateUnemploymentBenefit({
      salary1: 1800,
      salary2: 1800,
      salary3: 1800,
      monthsWorked: 24,
      requestNumber: 1,
    });
    expect(floorCase.eligible).toBe(true);
    expect(floorCase.installmentValue).toBe(1621.00);
    expect(floorCase.parcelsCount).toBe(5);

    const midCase = calculateUnemploymentBenefit({
      salary1: 3000,
      salary2: 3000,
      salary3: 3000,
      monthsWorked: 15,
      requestNumber: 1,
    });
    expect(midCase.eligible).toBe(true);
    expect(midCase.installmentValue).toBe(2166.66);
    expect(midCase.parcelsCount).toBe(4);

    const ceilCase = calculateUnemploymentBenefit({
      salary1: 5000,
      salary2: 5000,
      salary3: 5000,
      monthsWorked: 6,
      requestNumber: 3,
    });
    expect(ceilCase.eligible).toBe(true);
    expect(ceilCase.installmentValue).toBe(2518.65);
    expect(ceilCase.parcelsCount).toBe(3);
  });

  it('marks insufficient months as ineligible per request history', () => {
    const req1 = calculateUnemploymentBenefit({
      salary1: 3000,
      salary2: 3000,
      salary3: 3000,
      monthsWorked: 11,
      requestNumber: 1,
    });
    expect(req1.eligible).toBe(false);
    expect(req1.parcelsCount).toBe(0);

    const req2 = calculateUnemploymentBenefit({
      salary1: 3000,
      salary2: 3000,
      salary3: 3000,
      monthsWorked: 9,
      requestNumber: 2,
    });
    expect(req2.eligible).toBe(true);
    expect(req2.parcelsCount).toBe(3);
  });
});

describe('13º Salário & Rescisão CLT 2026', () => {
  it('pays 50% tax-free in 1st parcel and taxes exclusively in 2nd parcel under 2026 rules', () => {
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

  it('handles dismissal_no_cause with 40% FGTS fine, Art. 137 double expired vacation, and 2026 unemployment estimate', () => {
    const res = calculateTermination({
      grossSalary: 3000,
      startDate: '2022-01-01',
      endDate: '2026-12-15',
      reason: 'dismissal_no_cause',
      noticeStatus: 'indemnified',
      hasExpiredVacation: true,
      expiredVacationCount: 1,
      expiredVacationDouble: true,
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
    expect(res.vacationExpired).toBe(6000);
    expect(res.unemploymentEstimate?.eligible).toBe(true);
    expect(res.unemploymentEstimate?.estimatedParcels).toBe(5);
    expect(res.unemploymentEstimate?.estimatedInstallment).toBe(2166.66);
  });

  it('honors unemploymentRequestNumber (1st, 2nd, 3rd+) for 3, 4, or 5 MTE parcels inside termination', () => {
    const baseTerm = {
      grossSalary: 3000,
      startDate: '2026-03-01',
      endDate: '2026-12-01', // 9 months
      reason: 'dismissal_no_cause' as const,
      noticeStatus: 'worked' as const,
      hasExpiredVacation: false,
      thirteenthAdvancePaid: false,
      includeDependents: false,
      dependents: 0,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    };

    const req1 = calculateTermination({ ...baseTerm, unemploymentRequestNumber: 1 });
    expect(req1.unemploymentEstimate?.eligible).toBe(false);
    expect(req1.unemploymentEstimate?.estimatedParcels).toBe(0);

    const req2 = calculateTermination({ ...baseTerm, unemploymentRequestNumber: 2 });
    expect(req2.unemploymentEstimate?.eligible).toBe(true);
    expect(req2.unemploymentEstimate?.estimatedParcels).toBe(3);

    const req3Short = calculateTermination({
      ...baseTerm,
      startDate: '2026-06-01',
      endDate: '2026-12-01', // 6 months
      unemploymentRequestNumber: 3,
    });
    expect(req3Short.unemploymentEstimate?.eligible).toBe(true);
    expect(req3Short.unemploymentEstimate?.estimatedParcels).toBe(3);
  });

  it('handles dismissal_cause (Súmula 171 TST)', () => {
    const res = calculateTermination({
      grossSalary: 3000,
      startDate: '2025-01-01',
      endDate: '2026-12-15',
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
    expect(res.thirteenthProportional).toBe(0);
    expect(res.canWithdrawFgts).toBe(false);
    expect(res.finalFgtsToWithdraw).toBe(0);
  });

  it('handles agreement (Art. 484-A CLT: 50% notice, 20% FGTS fine, 80% withdrawal)', () => {
    const res = calculateTermination({
      grossSalary: 3000,
      startDate: '2025-01-01',
      endDate: '2026-12-15',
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
    expect(res.fgtsWithdrawRate).toBe(0.8);
    expect(res.noticeWarning).toBe(1650);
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
    expect(res.balanceSalary).toBe(600);
    expect(res.canWithdrawFgts).toBe(false);
    expect(res.finalFgtsToWithdraw).toBe(0);
  });
});

describe('Simuladores 2026 (Horas Extras, FGTS, PIS/PASEP, Custo Patronal, IRPF Alta Renda & PJ)', () => {
  it('calculates overtime 50%, 100%, Art. 73 night reduction, custom DSR and reflections', () => {
    const res = calculateOvertime({
      grossSalary: 2200,
      workload: 220,
      hours50: 10,
      hours100: 5,
      hoursNight: 7,
      hoursStandby: 0,
      hoursInterjornada: 0,
      applyNightHourReduction: true,
      businessDays: 25,
      restDays: 5,
      includeDsr: true,
      dependents: 0,
    });
    expect(res.hourlyRate).toBe(10);
    expect(res.value50).toBe(150);
    expect(res.value100).toBe(100);
    expect(res.effectiveNightHours).toBe(8);
    expect(res.valueNight).toBe(16);
    expect(res.subtotalExtras).toBe(266);
    expect(res.dsrValue).toBe(53.2);
    expect(res.totalGrossExtras).toBe(319.2);
    expect(res.fgtsReflection).toBe(25.54);
  });

  it('calculates FGTS projection and official 7-bracket Saque-Aniversário with 2026 minimum wage', () => {
    const lowBalance = calculateFgts({
      grossSalary: 1621,
      currentBalance: 400,
      months: 0,
      annualInterestPercent: 3,
    });
    expect(lowBalance.monthlyDeposit).toBe(129.68);
    expect(lowBalance.birthdayWithdrawalCurrent).toBe(200); // 50% de 400

    const highBalance = calculateFgts({
      grossSalary: 5000,
      currentBalance: 30000,
      months: 12,
      annualInterestPercent: 3,
    });
    expect(highBalance.birthdayWithdrawalCurrent).toBe(4400); // 5% de 30000 + 2900
    expect(highBalance.fine40Current).toBe(12000);
    expect(highBalance.projectedBalance).toBeGreaterThan(34800);

    const apprentice = calculateFgts({
      grossSalary: 1621,
      currentBalance: 0,
      months: 1,
      annualInterestPercent: 0,
      isApprentice: true,
    });
    expect(apprentice.monthlyDeposit).toBe(32.42); // 2%
  });

  it('evaluates official PIS/PASEP 2026 (ano-base 2024: R$ 2.765,93 income limit)', () => {
    const eligibleFull = calculatePisPasep({
      averageMonthlySalary: 2500,
      monthsWorkedInBaseYear: 12,
      yearsRegistered: 7,
      employerReportedEsocial: true,
      birthMonth: 3,
    });
    expect(eligibleFull.eligible).toBe(true);
    expect(eligibleFull.benefitValue).toBe(1621.00);
    expect(eligibleFull.paymentMonthLabel).toBe('Abril de 2026');

    const eligibleHalf = calculatePisPasep({
      averageMonthlySalary: 2765.93,
      monthsWorkedInBaseYear: 6,
      yearsRegistered: 5,
      employerReportedEsocial: true,
      birthMonth: 11,
    });
    expect(eligibleHalf.eligible).toBe(true);
    expect(eligibleHalf.benefitValue).toBe(811.00);

    const ineligibleIncome = calculatePisPasep({
      averageMonthlySalary: 2900,
      monthsWorkedInBaseYear: 12,
      yearsRegistered: 10,
      employerReportedEsocial: true,
      birthMonth: 1,
    });
    expect(ineligibleIncome.eligible).toBe(false);
    expect(ineligibleIncome.benefitValue).toBe(0);
    expect(ineligibleIncome.failingReasons.length).toBeGreaterThan(0);
  });

  it('calculates employer cost accurately across Simples I/III/V, Anexo IV, and Lucro Presumido/Real', () => {
    const simples = calculateEmployerCostDetailed({
      grossSalary: 4000,
      regime: 'simples_i_iii_v',
      ratPercent: 2,
      transportVoucherCompanyCost: 0,
      mealVoucherMonthly: 0,
      healthPlanMonthly: 0,
      otherBenefitsMonthly: 0,
    });
    expect(simples.inssPatronal).toBe(0);
    expect(simples.fgtsMonthly).toBe(320);

    const lucroReal = calculateEmployerCostDetailed({
      grossSalary: 4000,
      regime: 'lucro_presumido_real',
      ratPercent: 2,
      transportVoucherCompanyCost: 0,
      mealVoucherMonthly: 600,
      healthPlanMonthly: 0,
      otherBenefitsMonthly: 0,
    });
    expect(lucroReal.inssPatronal).toBe(800);
    expect(lucroReal.terceirosValue).toBe(232);
    expect(lucroReal.totalMonthlyCost).toBeGreaterThan(simples.totalMonthlyCost);
  });

  it('populates IRPF 2026 brackets, redutor, and Lei nº 15.270 high-income minimum tax above R$ 600k/year', () => {
    const res = calculateIrpfSimulated({
      grossIncome: 6000,
      dependents: 0,
      alimony: 0,
      otherDeductions: 0,
      officialPension: 0,
    });
    expect(res.brackets).toHaveLength(5);
    expect(res.redutor2026).toBe(179.75);
    expect(res.taxValue).toBe(385.1);
    expect(res.highIncomeMinimumTaxAnnual).toBe(0);

    const high = calculateIrpfSimulated({
      grossIncome: 100000,
      dependents: 0,
      alimony: 0,
      otherDeductions: 0,
      officialPension: 0,
    });
    expect(high.highIncomeEffectiveRate).toBe(10);
    expect(high.highIncomeMinimumTaxAnnual).toBe(120000);
  });

  it('uses official 2026 MEI DAS R$ 86,05 and Fator R pró-labore calculation', () => {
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

    const simples3 = calculatePjTax({
      grossMonthly: 20000,
      regime: 'simples_nacional_3',
      accountantCost: 300,
      otherMonthlyExpenses: 0,
      vacationDaysTarget: 30,
      useFactorR: true,
    });
    expect(simples3.taxRate).toBe(7.3);
    expect(simples3.proLaboreGross).toBe(5600);
    expect(simples3.proLaboreInss).toBe(616);
    expect(simples3.taxValue).toBe(1460 + 616 + simples3.proLaboreIrpf);

    const legacyCost = calculateEmployerCost(5000);
    expect(legacyCost.fgts).toBe(400);
    expect(legacyCost.inssPatronal).toBe(1000);
  });
});
