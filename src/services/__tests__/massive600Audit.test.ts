import { describe, expect, it } from 'vitest';
import {
  ACTIVE_YEAR,
  INSS_CEILING,
  INSS_MAX_CONTRIBUTION,
  IR_EXEMPTION_LIMIT,
  IR_TRANSITION_CEILING,
  MINIMUM_WAGE,
} from '../../config/taxConstants';
import {
  calculateSalary,
  calculateThirteenth,
  calculateTermination,
  calculateUnemploymentBenefit,
  calculateVacation,
  calculatePisPasep,
} from '../taxService';
import { PRINT3D_ITEM_PRESETS } from '../../data/print3dCatalog';
import { CALCULATOR_ROUTE_SLUGS, TOTAL_CALCULADORAS } from '../../config/siteMetrics';

const EMPTY_EXTRAS = {
  workload: 220,
  hours50: 0,
  hours100: 0,
  hoursNight: 0,
  hoursStandby: 0,
  hoursInterjornada: 0,
  insalubrityLevel: 'none' as const,
  dangerousness: false,
  nightReduction: true,
  includeDsr: true,
  dsrOnOvertime: true,
  businessDays: 22,
  sundaysHolidays: 4,
};

const EMPTY_CONSIGNED = {
  monthlyInstallment: 0,
  outstandingBalance: 0,
  hasFgtsWarranty: false,
  fgtsBalance: 0,
};

describe('Auditoria Massiva 600+ Cenários — Base Oficial Dezembro 2026', () => {
  it('valida constantes oficiais de dezembro de 2026', () => {
    expect(ACTIVE_YEAR).toBe(2026);
    expect(MINIMUM_WAGE).toBe(1621);
    expect(INSS_CEILING).toBe(8475.55);
    expect(INSS_MAX_CONTRIBUTION).toBeCloseTo(988.09, 2);
    expect(IR_EXEMPTION_LIMIT).toBe(5000);
    expect(IR_TRANSITION_CEILING).toBe(7350);
    expect(TOTAL_CALCULADORAS).toBe(76);
    expect(CALCULATOR_ROUTE_SLUGS).toHaveLength(76);
    expect(PRINT3D_ITEM_PRESETS).toHaveLength(200);
  });

  // 200 cenários de Salário Líquido (de R$ 1.621 até R$ 25.000, com e sem dependentes)
  const salaryCases = Array.from({ length: 200 }, (_, idx) => ({
    gross: 1621 + idx * 117,
    deps: idx % 4,
  }));

  it.each(salaryCases)('Salário Líquido 2026: bruto R$ $gross com $deps dep.', ({ gross, deps }) => {
    const res = calculateSalary({
      grossSalary: gross,
      includeDependents: deps > 0,
      dependents: deps,
      otherDiscounts: 0,
      healthInsurance: 0,
      transportVoucherPercent: 6,
      includeTransportVoucher: false,
      includeExtras: false,
      extras: EMPTY_EXTRAS,
      includeConsigned: false,
      consigned: EMPTY_CONSIGNED,
    });

    expect(res.inss).toBeGreaterThanOrEqual(0);
    expect(res.inss).toBeLessThanOrEqual(INSS_MAX_CONTRIBUTION + 0.01);
    if (gross <= 5000) {
      expect(res.irpf).toBe(0);
    }
    expect(res.finalNetSalary).toBeGreaterThan(0);
    expect(res.finalNetSalary).toBeLessThanOrEqual(gross + res.familySalary + 0.01);
    expect(res.fgtsMonthly).toBeCloseTo(gross * 0.08, 2);
  });

  // 100 cenários de Férias CLT 2026
  const vacationCases = Array.from({ length: 100 }, (_, idx) => ({
    gross: 1621 + idx * 150,
    daysTaken: idx % 2 === 0 ? 30 : 20,
    sellDays: idx % 2 === 1,
    daysSold: idx % 2 === 1 ? 10 : 0,
  }));

  it.each(vacationCases)('Férias CLT 2026: bruto R$ $gross ($daysTaken d + $daysSold d abono)', ({ gross, daysTaken, sellDays, daysSold }) => {
    const res = calculateVacation({
      grossSalary: gross,
      daysTaken,
      sellDays,
      daysSold,
      advanceThirteenth: false,
      includeDependents: false,
      dependents: 0,
      includeExtras: false,
      extras: EMPTY_EXTRAS,
      includeConsigned: false,
      consigned: EMPTY_CONSIGNED,
    });
    expect(res.totalGross).toBeGreaterThan(0);
    expect(res.finalNetVacation).toBeGreaterThan(0);
    expect(res.finalNetVacation).toBeLessThanOrEqual(res.totalGross);
  });

  // 100 cenários de 13º Salário 2026
  const thirteenthCases = Array.from({ length: 100 }, (_, idx) => ({
    gross: 1621 + idx * 140,
    monthsWorked: (idx % 12) + 1,
  }));

  it.each(thirteenthCases)('13º Salário 2026: bruto R$ $gross ($monthsWorked/12)', ({ gross, monthsWorked }) => {
    const res = calculateThirteenth({
      grossSalary: gross,
      monthsWorked,
      includeDependents: false,
      dependents: 0,
      includeExtras: false,
      extras: EMPTY_EXTRAS,
      includeConsigned: false,
      consigned: EMPTY_CONSIGNED,
    });
    expect(res.parcel1.value).toBeGreaterThan(0);
    expect(res.totalNet).toBeGreaterThan(0);
    expect(res.totalNet).toBeLessThanOrEqual(gross);
  });

  // 100 cenários de Rescisão CLT 2026
  const terminationCases = Array.from({ length: 100 }, (_, idx) => ({
    gross: 1621 + idx * 120,
    reason: (['dismissal_no_cause', 'resignation', 'agreement', 'dismissal_cause'] as const)[idx % 4],
  }));

  it.each(terminationCases)('Rescisão CLT 2026: bruto R$ $gross ($reason)', ({ gross, reason }) => {
    const res = calculateTermination({
      grossSalary: gross,
      startDate: '2024-01-10',
      endDate: '2026-12-03',
      reason,
      noticeStatus: reason === 'resignation' ? 'worked' : 'indemnified',
      hasExpiredVacation: false,
      expiredVacationCount: 0,
      expiredVacationDouble: false,
      thirteenthAdvancePaid: false,
      includeDependents: false,
      dependents: 0,
      includeExtras: false,
      extras: EMPTY_EXTRAS,
      includeConsigned: false,
      consigned: EMPTY_CONSIGNED,
    });
    expect(res.finalNetTermination).toBeGreaterThanOrEqual(0);
    expect(Number.isFinite(res.finalNetTermination)).toBe(true);
  });

  // 100 cenários de Seguro-Desemprego + PIS/PASEP 2026
  const benefitCases = Array.from({ length: 100 }, (_, idx) => ({
    avgSalary: 1621 + idx * 60,
    monthsWorked: 6 + (idx % 24),
    birthMonth: (idx % 12) + 1,
  }));

  it.each(benefitCases)('Seguro-Desemprego & PIS 2026: média R$ $avgSalary ($monthsWorked m)', ({ avgSalary, monthsWorked, birthMonth }) => {
    const seg = calculateUnemploymentBenefit({
      salary1: avgSalary,
      salary2: avgSalary,
      salary3: avgSalary,
      monthsWorked,
      requestNumber: 1,
    });
    expect(seg.installmentValue).toBeGreaterThanOrEqual(0);
    if (seg.eligible) {
      expect(seg.installmentValue).toBeGreaterThanOrEqual(MINIMUM_WAGE);
      expect(seg.installmentValue).toBeLessThanOrEqual(2518.65);
    }

    const pis = calculatePisPasep({
      averageMonthlySalary: avgSalary,
      monthsWorkedInBaseYear: (monthsWorked % 12) + 1,
      yearsRegistered: 5,
      employerReportedEsocial: true,
      birthMonth,
    });
    expect(typeof pis.eligible).toBe('boolean');
  });
});
