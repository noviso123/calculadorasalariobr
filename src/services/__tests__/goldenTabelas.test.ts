import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { calculateInssOnly, calculateOvertime, calculateSalary, calculateThirteenth, calculateVacation } from '../taxService';
import { TABELA_2027 } from '../../config/tabelas/2027';
import { buildParametersFromRegistry } from '../../config/yearTransitionEngine';
import { ConsignedInput, ExtrasInput, SalaryInput } from '../../types';

interface GoldenFile {
  ano: number;
  casosSalarioLiquido: Array<{ bruto: number; inss: number; irrf: number; liquido: number }>;
  outros2026: { valorHoraSalarioMinimo220: number; horaExtra50SalarioMinimo220: number };
  projecao2027: { inss3000: number; inss4000: number; inssMaximo: number };
}

const goldenData = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'tests/golden-tabelas.json'), 'utf-8')
) as GoldenFile;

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

const makeInput = (grossSalary: number): SalaryInput => ({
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

/**
 * Implementação independente de referência (sem importar funções de cálculo do app)
 * para validação cruzada em >= 200 casos aleatórios.
 */
function independentSalary2026(bruto: number) {
  const roundHalfUp = (v: number) => Math.round((v + 1e-9) * 100) / 100;
  const inssFaixas = [
    { limite: 1621.0, aliq: 0.075 },
    { limite: 2902.84, aliq: 0.09 },
    { limite: 4354.27, aliq: 0.12 },
    { limite: 8475.55, aliq: 0.14 },
  ];
  let inssTotal = 0;
  let anterior = 0;
  for (const f of inssFaixas) {
    if (bruto <= anterior) break;
    inssTotal += (Math.min(bruto, f.limite) - anterior) * f.aliq;
    anterior = f.limite;
  }
  const inss = roundHalfUp(Math.min(inssTotal, 988.09));

  const baseIr = Math.max(0, bruto - Math.max(inss, 607.2));
  let irTabela = 0;
  if (baseIr > 4664.68) irTabela = baseIr * 0.275 - 908.73;
  else if (baseIr > 3751.05) irTabela = baseIr * 0.225 - 675.49;
  else if (baseIr > 2826.65) irTabela = baseIr * 0.15 - 394.16;
  else if (baseIr > 2428.8) irTabela = baseIr * 0.075 - 182.16;
  irTabela = roundHalfUp(Math.max(0, irTabela));

  let irrf = irTabela;
  if (bruto <= 5000.0) {
    irrf = 0;
  } else if (bruto <= 7350.0) {
    const redutor = roundHalfUp(Math.max(0, Math.min(312.89, 978.62 - 0.133145 * bruto)));
    irrf = roundHalfUp(Math.max(0, irTabela - redutor));
  }

  return { inss, irrf, liquido: roundHalfUp(bruto - inss - irrf) };
}

describe('Golden Tests — Anexo A (Tolerância R$ 0,00)', () => {
  it('valida todos os 32 casos oficiais de 2026 com tolerância exata de R$ 0,00', () => {
    expect(goldenData.casosSalarioLiquido).toHaveLength(32);

    for (const c of goldenData.casosSalarioLiquido) {
      const res = calculateSalary(makeInput(c.bruto));
      expect(res.inss, `INSS divergente para bruto R$ ${c.bruto}`).toBe(c.inss);
      expect(res.irpf, `IRRF divergente para bruto R$ ${c.bruto}`).toBe(c.irrf);
      expect(res.finalNetSalary, `Líquido divergente para bruto R$ ${c.bruto}`).toBe(c.liquido);
    }
  });

  it('valida valor-hora, hora extra 50% (2026) e referências projetadas de 2027', () => {
    const ot = calculateOvertime({
      grossSalary: 1621.0,
      workload: 220,
      hours50: 1,
      hours100: 0,
      hoursNight: 0,
      hoursStandby: 0,
      hoursInterjornada: 0,
      applyNightHourReduction: true,
      businessDays: 25,
      restDays: 5,
      includeDsr: false,
      dependents: 0,
    });
    expect(ot.hourlyRate).toBe(goldenData.outros2026.valorHoraSalarioMinimo220);
    expect(ot.value50).toBe(goldenData.outros2026.horaExtra50SalarioMinimo220);

    const params2027 = buildParametersFromRegistry(TABELA_2027.registry);
    expect(calculateInssOnly(3000, params2027)).toBe(goldenData.projecao2027.inss3000);
    expect(calculateInssOnly(4000, params2027)).toBe(goldenData.projecao2027.inss4000);
    expect(calculateInssOnly(15000, params2027)).toBe(goldenData.projecao2027.inssMaximo);
  });

  it('T-108: valida golden extra (férias R$ 3.000, 13º R$ 5.000 e hora/extra R$ 3.000)', () => {
    const ferias = calculateVacation({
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
    expect(ferias.finalNetVacation).toBe(3631.4);

    const decimo = calculateThirteenth({
      grossSalary: 5000,
      monthsWorked: 12,
      includeDependents: false,
      dependents: 0,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    expect(decimo.parcel2.value).toBe(1998.49);

    const ot3k = calculateOvertime({
      grossSalary: 3000,
      workload: 220,
      hours50: 1,
      hours100: 1,
      hoursNight: 0,
      hoursStandby: 0,
      hoursInterjornada: 0,
      applyNightHourReduction: true,
      businessDays: 25,
      restDays: 5,
      includeDsr: false,
      dependents: 0,
    });
    expect(ot3k.hourlyRate).toBe(13.64);
    expect(ot3k.value50).toBe(20.45);
    expect(ot3k.value100).toBe(27.27);
  });

  it('valida >= 200 casos aleatórios contra implementação independente (tolerância R$ 0,01)', () => {
    // Gerador determinístico (LCG) para reprodutibilidade
    let seed = 20261203;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < 250; i++) {
      const bruto = Math.round((1621 + nextRand() * 25000) * 100) / 100;
      const app = calculateSalary(makeInput(bruto));
      const ref = independentSalary2026(bruto);
      expect(Math.abs(app.inss - ref.inss), `INSS diff em R$ ${bruto}`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(app.irpf - ref.irrf), `IRRF diff em R$ ${bruto}`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(app.finalNetSalary - ref.liquido), `Líquido diff em R$ ${bruto}`).toBeLessThanOrEqual(0.01);
    }
  });
});
