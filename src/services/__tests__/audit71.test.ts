import { describe, it, expect } from 'vitest';
import {
  calculateSalary,
  calculateVacation,
  calculateThirteenth,
  calculateFgts,
  calculateUnemploymentBenefit,
} from '../taxService';
import {
  ACTIVE_YEAR,
  MINIMUM_WAGE,
  INSS_CEILING,
  INSS_MAX_CONTRIBUTION,
  IR_EXEMPTION_LIMIT,
  IR_TRANSITION_CEILING,
} from '../../config/taxConstants';
import { REGISTRY_2027 } from '../../config/taxParametersRegistry';
import { buildParametersFromRegistry } from '../../config/yearTransitionEngine';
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

describe('Auditoria 71 Páginas — Base Oficial Vigente 2026', () => {
  it('mantém ano ativo em 2026 antes de 01/01/2027 às 00h01', () => {
    expect(ACTIVE_YEAR).toBe(2026);
    expect(MINIMUM_WAGE).toBe(1621.00);
    expect(INSS_CEILING).toBe(8475.55);
    expect(INSS_MAX_CONTRIBUTION).toBe(988.09);
  });

  it('salário zerado retorna INSS 0, IRPF 0 e líquido 0', () => {
    const res = calculateSalary(makeSalaryInput(0));
    expect(res.inss).toBe(0);
    expect(res.irpf).toBe(0);
    expect(res.finalNetSalary).toBe(0);
  });

  it('salário mínimo oficial 2026 (R$ 1.621,00) paga apenas 7,5% de INSS (R$ 121,58) e IRPF zero', () => {
    const res = calculateSalary(makeSalaryInput(MINIMUM_WAGE));
    expect(res.inss).toBe(121.58);
    expect(res.irpf).toBe(0);
    expect(res.finalNetSalary).toBe(1499.42);
  });

  it('faixas alinhadas com tabela e FAQ 2026: R$ 2.400, R$ 3.000, R$ 4.000, R$ 5.000', () => {
    const r2400 = calculateSalary(makeSalaryInput(2400));
    expect(r2400.inss).toBe(191.69);
    expect(r2400.irpf).toBe(0);
    expect(r2400.finalNetSalary).toBe(2208.31);

    const r3000 = calculateSalary(makeSalaryInput(3000));
    expect(r3000.inss).toBe(248.60);
    expect(r3000.irpf).toBe(0);
    expect(r3000.finalNetSalary).toBe(2751.40);

    const r4000 = calculateSalary(makeSalaryInput(4000));
    expect(r4000.inss).toBe(368.60);
    expect(r4000.irpf).toBe(0);
    expect(r4000.finalNetSalary).toBe(3631.40);

    const r5000 = calculateSalary(makeSalaryInput(IR_EXEMPTION_LIMIT));
    expect(r5000.inss).toBe(501.51);
    expect(r5000.irpf).toBe(0);
    expect(r5000.finalNetSalary).toBe(4498.49);
  });

  it('salários acima do teto INSS 2026 (R$ 10.000 e R$ 12.000) travam INSS em R$ 988,09', () => {
    const r10k = calculateSalary(makeSalaryInput(10000));
    expect(r10k.inss).toBe(INSS_MAX_CONTRIBUTION);
    expect(r10k.irpf).toBe(1569.55);
    expect(r10k.finalNetSalary).toBe(7442.36);

    const r12k = calculateSalary(makeSalaryInput(12000));
    expect(r12k.inss).toBe(INSS_MAX_CONTRIBUTION);
    expect(r12k.irpf).toBe(2119.55);
    expect(r12k.finalNetSalary).toBe(8892.36);
  });

  it('transição do redutor IRRF e teto previdenciário oficial 2026', () => {
    const r7350 = calculateSalary(makeSalaryInput(IR_TRANSITION_CEILING));
    const rCeiling = calculateSalary(makeSalaryInput(INSS_CEILING));
    expect(r7350.irpf).toBeGreaterThan(0);
    expect(rCeiling.inss).toBe(INSS_MAX_CONTRIBUTION);
  });

  it('férias de 30 dias com salário R$ 3.000 resulta em R$ 4.000 brutos e R$ 3.631,40 líquidos (2026)', () => {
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
    expect(vac.discountInss).toBe(368.60);
    expect(vac.discountIr).toBe(0);
    expect(vac.finalNetVacation).toBe(3631.40);
  });

  it('13º salário de R$ 3.000 (12 meses) paga R$ 1.500 na 1ª parcela e R$ 2.751,40 líquidos (2026)', () => {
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
    expect(t13.parcel2.inss).toBe(248.60);
    expect(t13.totalNet).toBe(2751.40);
  });

  it('FGTS deposita 8% ao mês e Seguro-Desemprego respeita piso oficial 2026', () => {
    const fgts = calculateFgts({
      grossSalary: 3000,
      currentBalance: 0,
      months: 12,
      annualInterestPercent: 3,
    });
    expect(fgts.monthlyDeposit).toBe(240);

    const unemp = calculateUnemploymentBenefit({
      salary1: 1621,
      salary2: 1621,
      salary3: 1621,
      monthsWorked: 12,
      requestNumber: 1,
    });
    expect(unemp.eligible).toBe(true);
    expect(unemp.installmentValue).toBe(MINIMUM_WAGE);
  });

  it('mantém cálculo comparativo de 2027 isolado via paramsOverride sem contaminar 2026', () => {
    const params2027 = buildParametersFromRegistry(REGISTRY_2027);
    const sim2027 = calculateSalary(makeSalaryInput(3000), params2027);
    const sim2026 = calculateSalary(makeSalaryInput(3000));

    expect(sim2027.inss).toBe(243.89);
    expect(sim2026.inss).toBe(248.60);
  });
});
