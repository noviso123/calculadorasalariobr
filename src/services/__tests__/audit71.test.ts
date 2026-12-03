import { describe, it, expect } from 'vitest';
import {
  calculateSalary,
  calculateVacation,
  calculateThirteenth,
  calculateFgts,
  calculateUnemploymentBenefit,
} from '../taxService';
import {
  MINIMUM_WAGE_2027,
  INSS_CEILING,
  INSS_MAX_CONTRIBUTION,
  IR_EXEMPTION_LIMIT,
  IR_TRANSITION_CEILING,
} from '../../config/taxConstants';
import { ConsignedInput, ExtrasInput, SalaryInput } from '../../types';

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

const makeSalaryInput = (grossSalary: number): SalaryInput => ({
  grossSalary,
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
});

describe('Auditoria 71 Páginas — Referência Matemática 2027', () => {
  it('salário zerado retorna INSS 0, IRPF 0 e líquido 0', () => {
    const res = calculateSalary(makeSalaryInput(0));
    expect(res.inss).toBe(0);
    expect(res.irpf).toBe(0);
    expect(res.finalNetSalary).toBe(0);
  });

  it('salário mínimo projetado 2027 (R$ 1.741,00) paga apenas 7,5% de INSS (R$ 130,58) e IRPF zero', () => {
    const res = calculateSalary(makeSalaryInput(MINIMUM_WAGE_2027));
    expect(res.inss).toBe(130.58);
    expect(res.irpf).toBe(0);
    expect(res.finalNetSalary).toBe(1610.42);
  });

  it('faixas alinhadas com tabela e FAQ: R$ 2.400, R$ 3.000, R$ 4.000, R$ 5.000', () => {
    const r2400 = calculateSalary(makeSalaryInput(2400));
    expect(r2400.inss).toBe(189.89);
    expect(r2400.irpf).toBe(0);
    expect(r2400.finalNetSalary).toBe(2210.11);

    const r3000 = calculateSalary(makeSalaryInput(3000));
    expect(r3000.inss).toBe(243.89);
    expect(r3000.irpf).toBe(0);
    expect(r3000.finalNetSalary).toBe(2756.11);

    const r4000 = calculateSalary(makeSalaryInput(4000));
    expect(r4000.inss).toBe(362.10);
    expect(r4000.irpf).toBe(0);
    expect(r4000.finalNetSalary).toBe(3637.90);

    const r5000 = calculateSalary(makeSalaryInput(IR_EXEMPTION_LIMIT));
    expect(r5000.inss).toBe(490.31);
    expect(r5000.irpf).toBe(0);
    expect(r5000.finalNetSalary).toBe(4509.69);
  });

  it('salários acima do teto INSS (R$ 10.000 e R$ 12.000) travam INSS em R$ 1.040,96', () => {
    const r10k = calculateSalary(makeSalaryInput(10000));
    expect(r10k.inss).toBe(INSS_MAX_CONTRIBUTION);
    expect(r10k.irpf).toBe(1555.01);
    expect(r10k.finalNetSalary).toBe(7404.03);

    const r12k = calculateSalary(makeSalaryInput(12000));
    expect(r12k.inss).toBe(INSS_MAX_CONTRIBUTION);
    expect(r12k.irpf).toBe(2105.01);
    expect(r12k.finalNetSalary).toBe(8854.03);
  });

  it('transição do redutor IRRF e teto previdenciário 2027', () => {
    const r7350 = calculateSalary(makeSalaryInput(IR_TRANSITION_CEILING));
    const rCeiling = calculateSalary(makeSalaryInput(INSS_CEILING));
    expect(r7350.irpf).toBeGreaterThan(0);
    expect(rCeiling.inss).toBe(INSS_MAX_CONTRIBUTION);
  });

  it('férias de 30 dias com salário R$ 3.000 resulta em R$ 4.000 brutos e R$ 3.637,90 líquidos', () => {
    const vac = calculateVacation({
      grossSalary: 3000,
      daysTaken: 30,
      unjustifiedAbsences: 0,
      sellDays: false,
      daysSold: 0,
      advanceThirteenth: false,
      includeDependents: false,
      dependents: 0,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    expect(vac.vacationGross + vac.vacationThird).toBe(4000);
    expect(vac.discountInss).toBe(362.10);
    expect(vac.discountIr).toBe(0);
    expect(vac.finalNetVacation).toBe(3637.90);
  });

  it('13º salário de R$ 3.000 (12 meses) paga R$ 1.500 na 1ª parcela', () => {
    const t13 = calculateThirteenth({
      grossSalary: 3000,
      monthsWorked: 12,
      includeDependents: false,
      dependents: 0,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    expect(t13.parcel1.value).toBe(1500);
    expect(t13.parcel2.inss).toBe(243.89);
    expect(t13.totalNet).toBe(2756.11);
  });

  it('FGTS deposita 8% ao mês e Seguro-Desemprego respeita piso 2027', () => {
    const fgts = calculateFgts({
      grossSalary: 3000,
      currentBalance: 0,
      months: 12,
      annualInterestPercent: 3,
    });
    expect(fgts.monthlyDeposit).toBe(240);

    const unemp = calculateUnemploymentBenefit({
      salary1: 1741,
      salary2: 1741,
      salary3: 1741,
      monthsWorked: 12,
      requestNumber: 1,
    });
    expect(unemp.eligible).toBe(true);
    expect(unemp.installmentValue).toBe(MINIMUM_WAGE_2027);
  });
});
