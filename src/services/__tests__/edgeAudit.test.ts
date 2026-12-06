// Auditoria Frente 6 — Entradas e Robustez, importada para o repo na
// Fase 1 (H1): as asserções de comportamento defeituoso foram adaptadas
// para o comportamento CORRIGIDO — a bateria do `taxService` (175
// cenários) é idêntica à da auditoria; os 9 cenários do IRPF com o
// `limit: Infinity` da última faixa são o falso alarme F1 (sentinela de
// configuração, tratada na view) e são tolerados explicitamente.
// Roda com: npx vitest run src/services/__tests__/edgeAudit.test.ts
import { describe, it, expect } from 'vitest';
import {
  calculateSalary,
  calculateThirteenth,
  calculateVacation,
  calculateTermination,
  calculateOvertime,
  calculateUnemploymentBenefit,
  calculateFgts,
  calculateIrpfSimulated,
  calculatePjTax,
  calculateEmployerCost,
  calculateEmployerCostDetailed,
  calculatePisPasep,
} from '../taxService';
import { formatCurrency, formatDecimal, formatPercent } from '../../utils/formatters';
import { parsePtBrNumberString, formatNumberInputPtBr } from '../../components/Shared';
import type { ExtrasInput, ConsignedInput } from '../../types';

const BAD = [NaN, Infinity, -Infinity, -1000, -0.01, 0, 1e12, 999999999.99, 1e21];

const EXTRAS: ExtrasInput = {
  workload: 220, hours50: 0, hours100: 0, hoursNight: 0, hoursStandby: 0,
  hoursInterjornada: 0, includeDsr: false, applyNightHourReduction: true,
};
const CONSIGNED: ConsignedInput = { monthlyInstallment: 0, outstandingBalance: 0, hasFgtsWarranty: false, fgtsBalance: 0 };

function assertAllFiniteAndNonNegative(
  obj: unknown,
  path = '',
  // Falso alarme F1 da auditoria: o teto da última faixa do IRPF é
  // `Infinity` por desenho na configuração (`taxParametersRegistry.ts`)
  // e a view trata explicitamente (`IrpfView.tsx:286`). Só os campos
  // monetários precisam ser finitos.
  isAllowedNonFinite: (p: string, v: number) => boolean = () => false,
): string[] {
  const problems: string[] = [];
  const walk = (v: unknown, p: string): void => {
    if (typeof v === 'number') {
      if (!Number.isFinite(v) && !isAllowedNonFinite(p, v)) problems.push(`${p} = ${v} (não-finito)`);
      else if (v < 0) problems.push(`${p} = ${v} (negativo)`);
      return;
    }
    if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${p}[${i}]`));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => walk(x, p ? `${p}.${k}` : k));
  };
  walk(obj, path);
  return problems;
}

describe('formatCurrency COM guarda (Fase 1 — H1)', () => {
  it('NaN -> "R$ 0,00" (nunca "R$ NaN")', () => {
    expect(formatCurrency(NaN)).toBe('R$ 0,00');
  });
  it('Infinity -> "R$ 0,00" (nunca "R$ ∞")', () => {
    expect(formatCurrency(Infinity)).toBe('R$ 0,00');
  });
  it('formatDecimal(NaN) / formatPercent(NaN)', () => {
    expect(formatDecimal(NaN)).toBe('0,00');
    expect(formatPercent(NaN)).toBe('0,00%');
  });
  it('negativos continuam formatados (não são erro)', () => {
    expect(formatCurrency(-1234.56)).toBe('-R$ 1.234,56');
  });
});

describe('cadeia onChange: "-" digitado NÃO vira NaN no estado (Fase 1 — H1)', () => {
  it('parsePtBrNumberString("-") === "" e Number("") === 0', () => {
    expect(parsePtBrNumberString('-')).toBe('');
    expect(Number(parsePtBrNumberString('-'))).toBe(0);
  });
  it('Math.max(0, Number("-")) === 0 (o clamp agora recebe 0, não NaN)', () => {
    expect(Math.max(0, Number(parsePtBrNumberString('-')))).toBe(0);
    expect(Math.max(1, Number(parsePtBrNumberString('-')))).toBe(1);
  });
  it('formatNumberInputPtBr(0) === "" (campo vazio = estado 0, consistente)', () => {
    expect(formatNumberInputPtBr(0)).toBe('');
  });
  it('strings comuns', () => {
    expect(Number(parsePtBrNumberString(''))).toBe(0);
    expect(Number(parsePtBrNumberString('1.000.000,50'))).toBe(1000000.5);
    expect(Number(parsePtBrNumberString('-.'))).toBe(0);
    expect(Number(parsePtBrNumberString('1.000.000.000.000'))).toBe(1e12);
  });
  it('colar 400 dígitos não vira Infinity (teto de 15 dígitos)', () => {
    const parsed = parsePtBrNumberString('9'.repeat(400));
    expect(Number(parsed)).toBe(999999999999999);
    expect(Number.isFinite(Number(parsed))).toBe(true);
  });
});

describe('taxService com entradas inválidas', () => {
  it.each(BAD)('calculateSalary(gross=%s) — todos os campos finitos e >= 0', (g) => {
    const r = calculateSalary({
      grossSalary: g as number, includeDependents: true, dependents: 1,
      otherDiscounts: 0, healthInsurance: 0, transportVoucherPercent: 6,
      includeTransportVoucher: false, workDays: 22, alimony: 0,
      includeExtras: false, extras: EXTRAS, includeConsigned: false, consigned: CONSIGNED,
    });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it.each(BAD)('calculateSalary com dependents/alimony/outros/workload = %s', (g) => {
    const r = calculateSalary({
      grossSalary: 5000, includeDependents: true, dependents: g as number,
      otherDiscounts: g as number, healthInsurance: g as number, transportVoucherPercent: 6,
      includeTransportVoucher: true, transportDailyCost: g as number, workDays: g as number,
      alimony: g as number, includeExtras: true,
      extras: { ...EXTRAS, workload: g as number, hours50: g as number },
      includeConsigned: false, consigned: CONSIGNED,
    });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it.each(BAD)('calculateThirteenth(gross=%s)', (g) => {
    const r = calculateThirteenth({
      grossSalary: g as number, monthsWorked: 7, includeDependents: false, dependents: 0,
      includeExtras: false, extras: EXTRAS, includeConsigned: false, consigned: CONSIGNED,
    });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it.each([-5, 0, 13, 100, NaN, Infinity])('calculateThirteenth(monthsWorked=%s)', (m) => {
    const r = calculateThirteenth({
      grossSalary: 5000, monthsWorked: m as number, includeDependents: false, dependents: 0,
      includeExtras: false, extras: EXTRAS, includeConsigned: false, consigned: CONSIGNED,
    });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it.each(BAD)('calculateVacation(gross=%s)', (g) => {
    const r = calculateVacation({
      grossSalary: g as number, includeDependents: false, dependents: 0, daysTaken: 20,
      sellDays: true, daysSold: 10, advanceThirteenth: false,
      includeExtras: false, extras: EXTRAS, includeConsigned: false, consigned: CONSIGNED,
    });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it.each([-10, 0, 5, 20, 33, 100, NaN, Infinity])('calculateVacation(unjustifiedAbsences=%s)', (a) => {
    const r = calculateVacation({
      grossSalary: 5000, includeDependents: false, dependents: 0, daysTaken: 20,
      sellDays: false, daysSold: 0, advanceThirteenth: false, unjustifiedAbsences: a as number,
      includeExtras: false, extras: EXTRAS, includeConsigned: false, consigned: CONSIGNED,
    });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it.each([-5, 0, 1, 30, 31, 100, NaN, Infinity])('calculateVacation(daysTaken=%s, daysSold=%s)', (d) => {
    const r = calculateVacation({
      grossSalary: 5000, includeDependents: false, dependents: 0, daysTaken: d as number,
      sellDays: true, daysSold: d as number, advanceThirteenth: false,
      includeExtras: false, extras: EXTRAS, includeConsigned: false, consigned: CONSIGNED,
    });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it.each(BAD)('calculateOvertime(gross=%s)', (g) => {
    const r = calculateOvertime({
      grossSalary: g as number, workload: 220, hours50: 10, hours100: 5, hoursNight: 0,
      hoursStandby: 0, hoursInterjornada: 0, applyNightHourReduction: true,
      businessDays: 22, restDays: 4, includeDsr: true, dependents: 0,
    });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it.each([0, -5, NaN, Infinity, 1])('calculateOvertime(workload=%s)', (w) => {
    const r = calculateOvertime({
      grossSalary: 5000, workload: w as number, hours50: 10, hours100: 5, hoursNight: 0,
      hoursStandby: 0, hoursInterjornada: 0, applyNightHourReduction: true,
      businessDays: 22, restDays: 4, includeDsr: true, dependents: 0,
    });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it.each([0, -5, NaN, Infinity, 1])('calculateOvertime(businessDays=%s)', (d) => {
    const r = calculateOvertime({
      grossSalary: 5000, workload: 220, hours50: 10, hours100: 5, hoursNight: 0,
      hoursStandby: 0, hoursInterjornada: 0, applyNightHourReduction: true,
      businessDays: d as number, restDays: 4, includeDsr: true, dependents: 0,
    });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it.each(BAD)('calculateUnemploymentBenefit(avg=%s)', (g) => {
    const r = calculateUnemploymentBenefit({
      salary1: g as number, salary2: g as number, salary3: g as number,
      monthsWorked: 18, requestNumber: 1,
    });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it.each([-5, 0, 5, 8, 11, 12, 23, 24, 100, NaN, Infinity])('calculateUnemploymentBenefit(monthsWorked=%s)', (m) => {
    const r = calculateUnemploymentBenefit({
      salary1: 3000, salary2: 3000, salary3: 3000, monthsWorked: m as number, requestNumber: 1,
    });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it.each(BAD)('calculateFgts(gross=%s)', (g) => {
    const r = calculateFgts({ grossSalary: g as number, currentBalance: 5000, months: 12, annualInterestPercent: 3 });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it.each([-5, 0, 31, 100, 480, 481, 10000, NaN, Infinity])('calculateFgts(months=%s)', (m) => {
    const r = calculateFgts({ grossSalary: 5000, currentBalance: 5000, months: m as number, annualInterestPercent: 3 });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it.each([-5, 0, 31, 100, NaN, Infinity])('calculateFgts(annualInterestPercent=%s)', (a) => {
    const r = calculateFgts({ grossSalary: 5000, currentBalance: 5000, months: 12, annualInterestPercent: a as number });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it.each(BAD)('calculateIrpfSimulated(gross=%s)', (g) => {
    const r = calculateIrpfSimulated({ grossIncome: g as number, dependents: 1, alimony: 0, otherDeductions: 0, officialPension: 0 });
    // Falso alarme F1: só o `limit` da última faixa é `Infinity`
    // (sentinela de configuração); todos os valores monetários são finitos.
    const problems = assertAllFiniteAndNonNegative(r, '', (p, v) => v === Infinity && /\.limit$/.test(p));
    expect(problems, JSON.stringify(r)).toEqual([]);
  });

  it.each(BAD)('calculatePjTax(gross=%s)', (g) => {
    const r = calculatePjTax({ grossMonthly: g as number, regime: 'simples_nacional_3', useFactorR: true, accountantCost: 200, otherMonthlyExpenses: 0, vacationDaysTarget: 30 });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it.each([-5, 0, 90, 91, 360, 361, NaN, Infinity])('calculatePjTax(vacationDaysTarget=%s)', (v) => {
    const r = calculatePjTax({ grossMonthly: 8000, regime: 'simples_nacional_3', useFactorR: false, accountantCost: 200, otherMonthlyExpenses: 0, vacationDaysTarget: v as number });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it('calculateEmployerCost com NaN/Infinity/negativo', () => {
    for (const g of BAD) {
      const r = calculateEmployerCost(g as number);
      expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
    }
  });

  it('calculateEmployerCostDetailed com rat absurdo/negativo', () => {
    for (const rat of [-5, 0, 100, 1000, NaN, Infinity]) {
      const r = calculateEmployerCostDetailed({ grossSalary: 5000, regime: 'lucro_presumido_real', ratPercent: rat as number, transportVoucherCompanyCost: 0, mealVoucherMonthly: 0, healthPlanMonthly: 0, otherBenefitsMonthly: 0 });
      expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
    }
  });

  it.each(BAD)('calculatePisPasep(avg=%s)', (g) => {
    const r = calculatePisPasep({ averageMonthlySalary: g as number, monthsWorkedInBaseYear: 8, yearsRegistered: 6, birthMonth: 3, employerReportedEsocial: true });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it.each([-5, 0, 1, 12, 13, 100, NaN, Infinity])('calculatePisPasep(birthMonth=%s)', (b) => {
    const r = calculatePisPasep({ averageMonthlySalary: 2000, monthsWorkedInBaseYear: 8, yearsRegistered: 6, birthMonth: b as number, employerReportedEsocial: true });
    expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
  });

  it('calculateTermination com datas inválidas/invertidas', () => {
    const base = {
      grossSalary: 5000,
      reason: 'dismissal_no_cause' as const,
      noticeStatus: 'indemnified' as const,
      hasExpiredVacation: false,
      thirteenthAdvancePaid: false,
      includeDependents: false, dependents: 0,
      includeExtras: false, extras: EXTRAS,
      includeConsigned: false, consigned: CONSIGNED,
    };
    const r1 = calculateTermination({ ...base, startDate: 'invalida', endDate: '2026-06-01' });
    expect(assertAllFiniteAndNonNegative(r1), JSON.stringify(r1)).toEqual([]);
    const r2 = calculateTermination({ ...base, startDate: '2026-06-01', endDate: '2025-01-01' });
    expect(assertAllFiniteAndNonNegative(r2), JSON.stringify(r2)).toEqual([]);
    const r3 = calculateTermination({ ...base, startDate: '', endDate: '' });
    expect(assertAllFiniteAndNonNegative(r3), JSON.stringify(r3)).toEqual([]);
    const r4 = calculateTermination({ ...base, startDate: '2020-01-01', endDate: '2026-06-01' });
    expect(assertAllFiniteAndNonNegative(r4), JSON.stringify(r4)).toEqual([]);
  });

  it('calculateTermination com gross NaN/Infinity/negativo', () => {
    for (const g of BAD) {
      const r = calculateTermination({
        grossSalary: g as number,
        reason: 'dismissal_no_cause',
        noticeStatus: 'indemnified',
        hasExpiredVacation: false,
        thirteenthAdvancePaid: false,
        includeDependents: false, dependents: 0,
        includeExtras: false, extras: EXTRAS,
        includeConsigned: false, consigned: CONSIGNED,
        startDate: '2024-01-01', endDate: '2026-06-01',
      });
      expect(assertAllFiniteAndNonNegative(r), JSON.stringify(r)).toEqual([]);
    }
  });
});
