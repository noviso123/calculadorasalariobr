import { describe, it, expect } from 'vitest';
import { calculateSalary, calculateAnnualClt } from '../taxService';
import { buildSalaryShareRows } from '../../utils/salaryShareRows';
import { formatCurrency } from '../../utils/formatters';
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

describe('Jovem Aprendiz — FGTS 2% na calculadora de salário líquido', () => {
  it('aprendiz com bruto R$ 1.800: FGTS do mês R$ 36,00 (2%) e taxa aplicada 0,02', () => {
    const r = calculateSalary(makeSalaryInput({ grossSalary: 1800, isApprentice: true }));
    expect(r.fgtsRateApplied).toBe(0.02);
    expect(r.fgtsMonthly).toBe(36);
  });

  it('líquido, INSS e IRRF do aprendiz são idênticos aos de não-aprendiz com o mesmo bruto', () => {
    const apprentice = calculateSalary(makeSalaryInput({ grossSalary: 1800, isApprentice: true }));
    const regular = calculateSalary(makeSalaryInput({ grossSalary: 1800 }));
    expect(apprentice.finalNetSalary).toBe(regular.finalNetSalary);
    expect(apprentice.inss).toBe(regular.inss);
    expect(apprentice.irpf).toBe(regular.irpf);
    expect(apprentice.grossSalary).toBe(regular.grossSalary);
    expect(apprentice.fgtsMonthly).toBe(36);
    expect(regular.fgtsMonthly).toBe(144);
  });

  it('aprendiz com bruto R$ 3.000: FGTS R$ 60,00 e líquido R$ 2.751,40 (igual ao sem aprendiz)', () => {
    const r = calculateSalary(makeSalaryInput({ grossSalary: 3000, isApprentice: true }));
    expect(r.fgtsMonthly).toBe(60);
    expect(r.finalNetSalary).toBe(2751.4);
  });

  it('sem aprendiz o padrão continua 8% (taxa 0,08)', () => {
    const r = calculateSalary(makeSalaryInput({ grossSalary: 1800 }));
    expect(r.fgtsRateApplied).toBe(0.08);
    expect(r.fgtsMonthly).toBe(144);
  });

  it('FGTS anual acompanha: aprendiz R$ 480,00 vs R$ 1.920,00 no padrão (bruto R$ 1.800)', () => {
    const apprentice = calculateAnnualClt(1800, 0, undefined, true);
    const regular = calculateAnnualClt(1800);
    expect(apprentice.annualFgts).toBe(480);
    expect(regular.annualFgts).toBe(1920);
  });

  it('rows do WhatsApp/PDF trazem "FGTS Mensal (2%)" para aprendiz e "(8%)" sem aprendiz', () => {
    const apprentice = calculateSalary(makeSalaryInput({ grossSalary: 1800, isApprentice: true }));
    const regular = calculateSalary(makeSalaryInput({ grossSalary: 1800 }));
    expect(buildSalaryShareRows(apprentice, 0)).toContainEqual(['FGTS Mensal (2%)', formatCurrency(36)]);
    expect(buildSalaryShareRows(regular, 0)).toContainEqual(['FGTS Mensal (8%)', formatCurrency(144)]);
  });
});
