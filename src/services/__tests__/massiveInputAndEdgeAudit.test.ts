import { describe, it, expect } from 'vitest';
import { parsePtBrNumberString, formatNumberInputPtBr } from '../../components/Shared';
import {
  calculateSalary,
  calculateThirteenth,
  calculateVacation,
  calculateTermination,
  calculateOvertime,
  calculateUnemploymentBenefit,
  calculatePisPasep,
} from '../taxService';

const assertAllFinite = (obj: unknown): void => {
  if (typeof obj === 'number') {
    expect(Number.isFinite(obj)).toBe(true);
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach(assertAllFinite);
    return;
  }
  if (obj && typeof obj === 'object') {
    Object.values(obj).forEach(assertAllFinite);
  }
};

describe('Bateria Massiva: Parsing e Formatação pt-BR de Inputs', () => {
  const inputCases: Array<[string, string]> = [
    ['0,8', '0.8'],
    ['0.8', '0.8'],
    ['0,08', '0.08'],
    ['0.08', '0.08'],
    ['0,03', '0.03'],
    ['0.03', '0.03'],
    ['1,09', '1.09'],
    ['1.09', '1.09'],
    ['0,00', '0.00'],
    ['0.00', '0.00'],
    ['0,123', '0.123'],
    ['0.123', '0.123'],
    ['0,123456', '0.123456'],
    ['0.123456', '0.123456'],
    ['300.000', '300000'],
    ['1.000.000', '1000000'],
    ['1.234,56', '1234.56'],
    ['300.000.000,89', '300000000.89'],
    ['-0,8', '-0.8'],
    ['-0.08', '-0.08'],
    ['-15,75', '-15.75'],
    ['-1.500,25', '-1500.25'],
    ['', ''],
    // Fase 1 (H1): '-' sozinho não propaga NaN — o parser devolve ''
    // (antes devolvia '-', e `Number('-')` virava `NaN` no estado).
    ['-', ''],
  ];

  it.each(inputCases)('parsePtBrNumberString("%s") === "%s"', (raw, expected) => {
    expect(parsePtBrNumberString(raw)).toBe(expected);
  });

  it('formatNumberInputPtBr preserva até 6 casas decimais e negativos', () => {
    expect(formatNumberInputPtBr(0.8)).toBe('0,8');
    expect(formatNumberInputPtBr(0.08)).toBe('0,08');
    expect(formatNumberInputPtBr(0.03)).toBe('0,03');
    expect(formatNumberInputPtBr(1.09)).toBe('1,09');
    expect(formatNumberInputPtBr(0.123456)).toBe('0,123456');
    expect(formatNumberInputPtBr(-15.75)).toBe('-15,75');
    expect(formatNumberInputPtBr(300000)).toBe('300.000');
    expect(formatNumberInputPtBr(0)).toBe('');
  });
});

describe('Bateria Massiva: Valores Picados e Extremos nos Motores de Cálculo (20 variações por motor)', () => {
  const edgeSalaries = [
    0, 0.01, 0.08, 0.8, 1.09, 100.55, 810.5, 1412.01, 1621, 1621.01,
    2500.37, 3036.0, 4999.99, 5000.01, 6101.06, 7350.13, 8475.55, 12345.67, 25000.89, 99999.99,
  ];

  it.each(edgeSalaries)('calculateSalary com salário picado R$ %s', (salary) => {
    const res = calculateSalary({
      grossSalary: salary,
      dependents: 1,
      otherDiscounts: 0.08,
      benefits: { vt: false, va: 0, vr: 0, healthPlan: 0 },
      alimony: 0,
      extras: {
        workload: 220,
        hours50: 0.8,
        hours100: 0.08,
        hoursNight: 1.09,
        hoursStandby: 0,
        hoursInterjornada: 0,
        hazardPay: 0,
        insalubrity: 0,
      },
      useSimplifiedDiscount: true,
    });
    assertAllFinite(res);
    expect(res.netSalary).toBeGreaterThanOrEqual(0);
  });

  it.each(edgeSalaries)('calculateThirteenth com salário picado R$ %s', (salary) => {
    const res = calculateThirteenth({
      grossSalary: salary,
      monthsWorked: 7,
      dependents: 0,
      alimony: 0,
      advancePaid: 0.08,
    });
    assertAllFinite(res);
  });

  it.each(edgeSalaries)('calculateVacation com salário picado R$ %s', (salary) => {
    const res = calculateVacation({
      grossSalary: salary,
      days: 20,
      sellTenDays: true,
      dependents: 1,
      advanceThirteenth: false,
      alimony: 0,
    });
    assertAllFinite(res);
  });

  it.each(edgeSalaries)('calculateTermination com salário picado R$ %s', (salary) => {
    const res = calculateTermination({
      grossSalary: salary,
      reason: 'without_cause',
      noticeType: 'indemnified',
      daysWorkedInMonth: 13,
      monthsWorkedInYear: 6,
      yearsWorked: 2,
      fgtsBalance: salary * 1.5,
      dependents: 0,
      hasExpiredVacation: false,
    });
    assertAllFinite(res);
  });

  it.each(edgeSalaries)('calculateOvertime com salário picado R$ %s', (salary) => {
    const res = calculateOvertime({
      grossSalary: salary,
      workload: 220,
      hours50: 1.09,
      hours100: 0.08,
      businessDays: 22,
      sundaysAndHolidays: 4,
    });
    assertAllFinite(res);
  });

  it.each(edgeSalaries)('calculateUnemploymentBenefit com salário picado R$ %s', (salary) => {
    const res = calculateUnemploymentBenefit({
      avgSalaryLast3Months: salary,
      monthsWorkedLast36: 18,
      timesRequested: 0,
    });
    assertAllFinite(res);
  });

  it.each(edgeSalaries)('calculatePisPasep com salário picado R$ %s', (salary) => {
    const res = calculatePisPasep({
      avgMonthlyIncome: salary,
      monthsWorked: 8,
      yearsRegistered: 6,
    });
    assertAllFinite(res);
  });
});
