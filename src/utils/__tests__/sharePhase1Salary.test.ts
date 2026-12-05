import { describe, it, expect } from 'vitest';
import { calculateSalary } from '../../services/taxService';
import type { ConsignedInput, ExtrasInput, SalaryInput } from '../../types';
import { formatCurrency } from '../formatters';
import {
  buildSalaryShareGross,
  buildSalaryShareRows,
  buildSalarySummaryText,
  familySalaryShareLabel,
} from '../salaryShareRows';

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

const rowValue = (rows: [string, string][], label: string): string | undefined =>
  rows.find(([l]) => l === label)?.[1];

const hasRow = (rows: [string, string][], labelStart: string): boolean =>
  rows.some(([l]) => l.startsWith(labelStart));

describe('Fase 1 — H5: salário-família no resumo compartilhado do holerite', () => {
  it('(a) bruto R$ 1.800 + 1 filho elegível → gross R$ 1.867,54, linha de R$ 67,54 e líquido R$ 1.729,85 fechando', () => {
    const result = calculateSalary(
      makeSalaryInput({ grossSalary: 1800, includeFamilySalary: true, familySalaryDependents: 1 }),
    );
    expect(result.familySalary).toBe(67.54);
    expect(result.familySalaryDependents).toBe(1);
    expect(result.inss).toBe(137.69);
    expect(result.finalNetSalary).toBe(1729.85);

    expect(buildSalaryShareGross(result)).toBe(1867.54);

    const rows = buildSalaryShareRows(result, result.familySalaryDependents ?? 0);
    expect(rowValue(rows, 'Salário Bruto')).toBe(formatCurrency(1867.54));
    expect(rowValue(rows, 'Salário-Família (1 filho)')).toBe(formatCurrency(67.54));
    expect(rowValue(rows, 'Salário Líquido')).toBe(formatCurrency(1729.85));

    // A conta fecha: bruto (com o benefício) − INSS − IRPF = líquido.
    expect(buildSalaryShareGross(result) - result.inss - result.irpf).toBeCloseTo(
      result.finalNetSalary,
      2,
    );

    const summary = buildSalarySummaryText(result, result.familySalaryDependents ?? 0);
    expect(summary).toContain(`Salário Bruto: ${formatCurrency(1867.54)}`);
    expect(summary).toContain(`Salário-Família (1 filho): ${formatCurrency(67.54)}`);
    expect(summary).toContain(`Salário Líquido (2026): ${formatCurrency(1729.85)}`);
  });

  it('(b) sem salário-família → nenhuma linha de salário-família e gross inalterado', () => {
    const result = calculateSalary(makeSalaryInput({ grossSalary: 5000 }));
    expect(result.familySalary).toBe(0);
    expect(buildSalaryShareGross(result)).toBe(5000);

    const rows = buildSalaryShareRows(result, 0);
    expect(hasRow(rows, 'Salário-Família')).toBe(false);
    expect(rowValue(rows, 'Salário Bruto')).toBe(formatCurrency(5000));

    const summary = buildSalarySummaryText(result, 0);
    expect(summary).not.toContain('Salário-Família');
    expect(summary).toContain(`Salário Bruto: ${formatCurrency(5000)}`);
  });

  it('bruto inclui insalubridade + extras junto com o salário-família (mesmo total do holerite)', () => {
    const withExtras = calculateSalary(
      makeSalaryInput({
        grossSalary: 6000,
        insalubrityGrade: 'medium',
        includeExtras: true,
        extras: { ...baseExtras, hours50: 10, includeDsr: true },
      }),
    );
    expect(withExtras.insalubrityValue).toBe(324.2);
    expect(withExtras.totalExtras).toBeGreaterThan(0);
    expect(buildSalaryShareGross(withExtras)).toBe(
      6000 + withExtras.insalubrityValue + withExtras.totalExtras,
    );
    expect(hasRow(buildSalaryShareRows(withExtras, 0), 'Salário-Família')).toBe(false);
  });

  it('rótulo do salário-família usa o plural com 2 filhos', () => {
    expect(familySalaryShareLabel(1)).toBe('Salário-Família (1 filho)');
    expect(familySalaryShareLabel(2)).toBe('Salário-Família (2 filhos)');
  });
});

describe('Fase 1 — M2: pensão e consignado no resumo do holerite', () => {
  it('(c) pensão e consignado aparecem nas rows e no summaryText quando presentes', () => {
    const result = calculateSalary(
      makeSalaryInput({
        grossSalary: 5000,
        alimony: 500,
        includeConsigned: true,
        consigned: { ...baseConsigned, monthlyInstallment: 400, outstandingBalance: 5000 },
      }),
    );
    expect(result.alimonyDiscount).toBe(500);
    expect(result.consignedDiscount).toBe(400);

    const rows = buildSalaryShareRows(result, 0);
    expect(rowValue(rows, 'Pensão Alimentícia')).toBe(formatCurrency(500));
    expect(rowValue(rows, 'Empréstimo Consignado')).toBe(formatCurrency(400));

    const summary = buildSalarySummaryText(result, 0);
    expect(summary).toContain(`Pensão Alimentícia: ${formatCurrency(500)}`);
    expect(summary).toContain(`Empréstimo Consignado: ${formatCurrency(400)}`);

    // A conta fecha mesmo com os dois descontos.
    expect(
      buildSalaryShareGross(result) -
        result.inss -
        result.irpf -
        result.alimonyDiscount -
        result.consignedDiscount,
    ).toBeCloseTo(result.finalNetSalary, 2);
  });

  it('(c) pensão e consignado somem dos textos quando ausentes', () => {
    const result = calculateSalary(makeSalaryInput({ grossSalary: 5000 }));
    expect(result.alimonyDiscount).toBe(0);
    expect(result.consignedDiscount).toBe(0);

    const rows = buildSalaryShareRows(result, 0);
    expect(hasRow(rows, 'Pensão Alimentícia')).toBe(false);
    expect(hasRow(rows, 'Empréstimo Consignado')).toBe(false);

    const summary = buildSalarySummaryText(result, 0);
    expect(summary).not.toContain('Pensão Alimentícia');
    expect(summary).not.toContain('Empréstimo Consignado');
  });
});
