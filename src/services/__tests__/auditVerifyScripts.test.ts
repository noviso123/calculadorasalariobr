// Fase 7 — importação das verificações INDEPENDENTES da auditoria completa
// (~/workspace/calc-full-audit/scripts/verify-calcs.ts e verify-beneficios.ts)
// como testes vitest. As fórmulas de referência são recalculadas aqui a
// partir dos valores oficiais 2026 hardcoded (NÃO reutilizam as constantes
// nem as fórmulas do serviço), então divergências entre o serviço e a lei
// aparecem como falha — é o "segundo par de olhos" da auditoria.
//
// O que foi importado e o que NÃO foi (com o motivo):
// - verify-calcs §1 (ano-base/constantes): já coberto por
//   massive600Audit 'valida constantes oficiais' + taxService.test.ts.
// - verify-calcs §2–§14, §16, §19: importados abaixo.
// - verify-calcs §15 (PIS): NÃO importado — os valores 810,50 (6 meses) e
//   o limite 2.766,00 estão desatualizados pós-Fase 4 (M1: 811,00;
//   F2-B1: limite 2.765,93); auditFase4.test.ts já cobre os valores novos.
// - verify-calcs §14, check do acordo 484-A (10000): NÃO importado —
//   valor antigo (0,8×saldo + multa); pós-Fase 3 (M6) o correto é
//   80% de (saldo+multa) = 9600, coberto por auditFase3 M6.
// - verify-calcs §17 (anual/compare/aviso): só logs INFO + fórmulas
//   inline que não testam código do repo; aviso coberto por auditFase3 B10.
// - verify-calcs §18 (pensão na base do IRRF): só logs INFO pós-Fase 3
//   (a pensão AGORA entra na base); controle coberto por auditFase3 M9.
// - verify-calcs §20 (pensão % ponto fixo): coberto por auditFase3 M8.
// - verify-beneficios §1 (FGTS saque-aniversário): importado, com o
//   484-A corrigido para 0,96×saldo (pós-M6; o script trazia 1,00×saldo).
// - verify-beneficios §2 (SD): importado o que §10 de verify-calcs não
//   cobre (média de 3 salários distintos, 1 salário só, salário 0).
// - verify-beneficios §3 (PIS): NÃO importado — mesmo motivo de §15.
// - verify-beneficios §4 (salário-família): duplicata de verify-calcs §4.
// - verify-beneficios §5 (INSS isolado): já coberto por taxService.test.ts.
// - verify-beneficios §6 (pensão), §7 (consignado), §8 (financiamento),
//   §10 (portabilidade), §11 (criador W-8BEN): importados.
// - verify-beneficios §9 (MCMV): NÃO importado — replica as regras de
//   2025 (faixas 2850/4700/8600/12000, subsídio 28054); as regras 2026
//   (Portaria MCID 333/2026) estão em mcmvRules.test.ts.
// - verify-beneficios §12 (renda extra): aritmética pura sobre literais,
//   não testa código do repo.
import { describe, expect, it } from 'vitest';
import { REGISTRY_2026 } from '../../config/taxParametersRegistry';
import { buildParametersFromRegistry } from '../../config/yearTransitionEngine';
import {
  calculateEmployerCost,
  calculateEmployerCostDetailed,
  calculateFgts,
  calculateInssOnly,
  calculateIrpfOnly,
  calculateIrRedutor,
  calculateIrpfSimulated,
  calculateOvertime,
  calculatePjTax,
  calculateSalary,
  calculateTermination,
  calculateThirteenth,
  calculateUnemploymentBenefit,
  calculateVacation,
  getVacationEntitledDays,
} from '../taxService';
import {
  nominalMonthlyRate,
  priceInstallment,
  sacFirstInstallment,
  sacLastInstallment,
} from '../financingMath';
import { calcPriceInstallment } from '../consignedPortabilityRules';
import type {
  ConsignedInput,
  ExtrasInput,
  PjInput,
  PjRegime,
  SalaryInput,
  TerminationInput,
} from '../../types';

const P = buildParametersFromRegistry(REGISTRY_2026);

// ---- Fórmulas independentes (tabelas oficiais 2026 hardcoded) ----
const INSS_B: Array<[number, number]> = [
  [1621.0, 0.075],
  [2902.84, 0.09],
  [4354.27, 0.12],
  [8475.55, 0.14],
];
const IRPF_B: Array<[number, number, number]> = [
  [2428.8, 0.0, 0.0],
  [2826.65, 0.075, 182.16],
  [3751.05, 0.15, 394.16],
  [4664.68, 0.225, 675.49],
  [Infinity, 0.275, 908.73],
];
const DEP = 189.59;
const SIMPL = 607.2;
const RED_MAX = 312.89;
const RED_C = 978.62;
const RED_F = 0.133145;

const r2 = (v: number) => Math.round((v + 1e-9) * 100) / 100;
const eq = (a: number, b: number, tol = 0.011) => Math.abs(a - b) <= tol;
const expectClose = (got: number, expected: number, tol = 0.011) => {
  expect(Math.abs(got - expected)).toBeLessThanOrEqual(tol);
};

function inssInd(gross: number): number {
  if (gross <= 0) return 0;
  let acc = 0;
  let prev = 0;
  for (const [lim, rate] of INSS_B) {
    if (gross <= prev) break;
    acc += (Math.min(gross, lim) - prev) * rate;
    prev = lim;
  }
  return r2(acc);
}
function progIr(base: number): number {
  if (base <= 0) return 0;
  for (const [lim, rate, ded] of IRPF_B) {
    if (base <= lim) return Math.max(0, r2(base * rate - ded));
  }
  const [, rate, ded] = IRPF_B[IRPF_B.length - 1];
  return Math.max(0, r2(base * rate - ded));
}
function redutorInd(prelim: number, gross: number): number {
  if (gross <= 0 || prelim <= 0) return 0;
  if (gross <= 5000) return r2(Math.min(prelim, RED_MAX));
  if (gross <= 7350) return r2(Math.min(prelim, Math.max(0, RED_C - RED_F * gross)));
  return 0;
}
function irpfInd(baseLegal: number, grossTributavel: number): number {
  const tLegal = progIr(baseLegal);
  const tSimpl = progIr(Math.max(0, grossTributavel - SIMPL));
  const prelim = Math.min(tLegal, tSimpl);
  return r2(Math.max(0, prelim - redutorInd(prelim, grossTributavel)));
}

const baseExtras: ExtrasInput = {
  workload: 220,
  hours50: 0,
  hours100: 0,
  hoursNight: 0,
  hoursStandby: 0,
  hoursInterjornada: 0,
  includeDsr: true,
  applyNightHourReduction: true,
};
const baseConsigned: ConsignedInput = {
  monthlyInstallment: 0,
  outstandingBalance: 0,
  hasFgtsWarranty: false,
  fgtsBalance: 0,
};
const salInput = (gross: number, extra: Partial<SalaryInput> = {}): SalaryInput => ({
  grossSalary: gross,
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
  ...extra,
});

describe('verify-calcs §1 — INSS progressivo isolado (tabela oficial 2026)', () => {
  it.each([1621, 1800, 2902.84, 2902.85, 3000, 4354.27, 5000, 8475.55, 8475.56, 10000, 50000])(
    'INSS(%s) = fórmula independente',
    (g) => {
      expectClose(calculateInssOnly(g), inssInd(g));
    },
  );
  it('teto máximo = 988,09', () => {
    expectClose(calculateInssOnly(999999), 988.09);
  });
});

describe('verify-calcs §2 — redutor Lei 15.270/2025 isolado', () => {
  it.each([
    [312.89, 5000, 312.89],
    [500, 4000, 312.89],
    [741.27, 6000, 179.75],
    [741.27, 7350, 0],
    [741.27, 7350.01, 0],
    [741.27, 10000, 0],
  ])('redutor(%s, %s) = %s', (prelim, gross, expected) => {
    expectClose(calculateIrRedutor(prelim, gross), expected);
  });
});

describe('verify-calcs §3 — salário líquido (valores de referência à mão)', () => {
  // [bruto, esperadoINSS, esperadoIRPF, esperadoLíquido]
  const salCases: Array<[number, number, number, number]> = [
    [1621, 121.58, 0, 1499.42],
    [1800, 137.69, 0, 1662.31],
    [3000, 248.6, 0, 2751.4],
    [5000, 501.51, 0, 4498.49],
    [6000, 641.51, 385.1, 4973.39],
    [7350, 830.51, 884.13, 5635.36],
    [8475.55, 988.09, 1150.32, 6337.14],
    [10000, 988.09, 1569.55, 7442.36],
    [20000, 988.09, 4319.55, 14692.36],
  ];
  it.each(salCases)('sal %s: INSS %s, IRRF %s, líquido %s', (g, ei, ef, el) => {
    const r = calculateSalary(salInput(g));
    expectClose(r.inss, ei);
    expectClose(r.irpf, ef);
    expectClose(r.finalNetSalary, el);
    expectClose(r.fgtsMonthly, r2(g * 0.08));
    expect(eq(g - r.inss - r.irpf, r.finalNetSalary)).toBe(true);
  });
  it.each([7350, 20000, 5000.01, 7350.01])(
    'sal %s: INSS/IRRF conferidos pela fórmula independente',
    (g) => {
      const r = calculateSalary(salInput(g));
      expectClose(r.inss, inssInd(g));
      expectClose(r.irpf, irpfInd(Math.max(0, g - inssInd(g)), g));
    },
  );
});

describe('verify-calcs §4 — salário-família (separado de dependentes IRPF)', () => {
  it('1800 + 1 filho: benefício 67,54 e líquido 1729,85', () => {
    const a = calculateSalary(
      salInput(1800, { includeFamilySalary: true, familySalaryDependents: 1 }),
    );
    expectClose(a.familySalary, 67.54);
    expectClose(a.finalNetSalary, 1729.85);
    expectClose(a.irpf, 0);
  });
  it('1800 + 2 filhos: benefício 135,08', () => {
    const b = calculateSalary(
      salInput(1800, { includeFamilySalary: true, familySalaryDependents: 2 }),
    );
    expectClose(b.familySalary, 135.08);
  });
  it('teto exato 1980,38 paga; 1980,39 não paga', () => {
    const c = calculateSalary(
      salInput(1980.38, { includeFamilySalary: true, familySalaryDependents: 1 }),
    );
    expectClose(c.familySalary, 67.54);
    const d = calculateSalary(
      salInput(1980.39, { includeFamilySalary: true, familySalaryDependents: 1 }),
    );
    expectClose(d.familySalary, 0);
  });
  it('2 dep IRPF sem opt-in: benefício 0, dedução 379,18', () => {
    const e = calculateSalary(salInput(1800, { includeDependents: true, dependents: 2 }));
    expectClose(e.familySalary, 0);
    expectClose(e.dependentsDeduction, 379.18);
  });
  it('6000 + 1 dep: IRRF 332,97 e líquido 5025,52; sem dep: IRRF 385,10', () => {
    const f = calculateSalary(salInput(6000, { includeDependents: true, dependents: 1 }));
    expectClose(f.irpf, 332.97);
    expectClose(f.finalNetSalary, 5025.52);
    const g = calculateSalary(salInput(6000, { includeDependents: true, dependents: 0 }));
    expectClose(g.irpf, 385.1);
  });
});

describe('verify-calcs §5 — adicionais, extras, VT, pensão e consignado', () => {
  it('insalubridade máxima: adicional 648,40; INSS/IRRF sobre 3648,40', () => {
    const r = calculateSalary(salInput(3000, { insalubrityGrade: 'max' }));
    expectClose(r.insalubrityValue, 648.4);
    expectClose(r.inss, inssInd(3648.4));
    expectClose(r.irpf, irpfInd(Math.max(0, 3648.4 - inssInd(3648.4)), 3648.4));
  });
  it('periculosidade 900 vence insalubridade (Art. 193 §2º)', () => {
    const p = calculateSalary(
      salInput(3000, { insalubrityGrade: 'medium', hasDangerousness: true }),
    );
    expectClose(p.dangerousnessValue, 900);
    expectClose(p.insalubrityValue, 0);
    expect(p.appliedHazardType).toBe('dangerousness');
    const p2 = calculateSalary(
      salInput(3000, { insalubrityGrade: 'max', hasDangerousness: true }),
    );
    expectClose(p2.dangerousnessValue, 900);
  });
  it('pensão 1000 deduz da base do IRRF e do líquido', () => {
    const a = calculateSalary(salInput(6000, { alimony: 1000 }));
    expectClose(
      a.irpf,
      irpfInd(Math.max(0, 6000 - inssInd(6000) - 1000), 6000),
    );
    expectClose(a.finalNetSalary, r2(6000 - a.inss - a.irpf - 1000));
  });
  it('extras 10h50%: valor 204,55, DSR 40,91, total 245,46', () => {
    const ex = calculateSalary(
      salInput(3000, {
        includeExtras: true,
        extras: { ...baseExtras, hours50: 10 },
      }),
    );
    expectClose(r2(ex.extrasBreakdown.value50), 204.55);
    expectClose(r2(ex.extrasBreakdown.valueDsr), 40.91);
    expectClose(r2(ex.totalExtras), 245.46);
    expectClose(ex.inss, inssInd(3245.46));
  });
  it('holerite fecha: bruto total − descontos = líquido; VT 6% < custo', () => {
    const full = calculateSalary(
      salInput(3000, {
        includeExtras: true,
        extras: { ...baseExtras, hours50: 10, hoursNight: 20 },
        includeFamilySalary: false,
        alimony: 200,
        otherDiscounts: 100,
        healthInsurance: 150,
        includeTransportVoucher: true,
        transportDailyCost: 10,
        workDays: 22,
      }),
    );
    const brutoTot =
      full.grossSalary +
      full.insalubrityValue +
      full.dangerousnessValue +
      full.totalExtras +
      full.familySalary;
    expect(eq(r2(brutoTot - full.totalDiscounts), full.netSalary)).toBe(true);
    expect(eq(180, full.transportVoucher)).toBe(true);
  });
  it('consignado: margem 35%, desconto 400, líquido final; trava na margem', () => {
    const cg = calculateSalary(
      salInput(3000, {
        includeConsigned: true,
        consigned: { ...baseConsigned, monthlyInstallment: 400 },
      }),
    );
    const netBaseCg = 3000 - cg.inss - cg.irpf;
    expectClose(cg.totalConsignableMargin, r2(netBaseCg * 0.35));
    expectClose(cg.consignedDiscount, 400);
    expectClose(cg.finalNetSalary, r2(cg.netSalary - 400));
    const cg2 = calculateSalary(
      salInput(3000, {
        includeConsigned: true,
        consigned: { ...baseConsigned, monthlyInstallment: 5000 },
      }),
    );
    expect(eq(cg2.totalConsignableMargin, cg2.consignedDiscount)).toBe(true);
  });
});

describe('verify-calcs §6 — 13º salário', () => {
  const t = (g: number, m: number, dep = 0) => {
    const r = calculateThirteenth({
      grossSalary: g,
      monthsWorked: m,
      includeDependents: dep > 0,
      dependents: dep,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    const full = r2((g / 12) * m);
    const inss = inssInd(full);
    const irpf = irpfInd(Math.max(0, full - inss - dep * DEP), full);
    const p1 = r2(full / 2);
    const p2 = r2(full - inss - irpf - p1);
    expectClose(r.totalGross, full);
    expectClose(r.parcel1.value, p1);
    expectClose(r.parcel2.inss, inss);
    expectClose(r.parcel2.irpf, irpf);
    expectClose(r.parcel2.value, p2);
    expectClose(r.totalNet, r2(p1 + p2));
    expect(eq(r.totalGross - r.parcel2.inss - r.parcel2.irpf, r.totalNet)).toBe(true);
  };
  it.each([
    [3000, 12, 0],
    [6000, 12, 0],
    [3000, 6, 0],
    [5000, 12, 0],
    [10000, 12, 0],
    [1621, 1, 0],
    [6000, 12, 2],
  ])('13º %s/%sm (%s dep)', (g, m, dep) => t(g, m, dep));
  it('13º com extras: base 3245,46', () => {
    const re = calculateThirteenth({
      grossSalary: 3000,
      monthsWorked: 12,
      includeDependents: false,
      dependents: 0,
      includeExtras: true,
      extras: { ...baseExtras, hours50: 10 },
      includeConsigned: false,
      consigned: baseConsigned,
    });
    expectClose(re.totalGross, 3245.46);
    expectClose(re.parcel2.inss, inssInd(3245.46));
  });
  it('13º com consignado: margem 35% do líquido; 2ª parcela final', () => {
    const rc = calculateThirteenth({
      grossSalary: 6000,
      monthsWorked: 12,
      includeDependents: false,
      dependents: 0,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: true,
      consigned: { ...baseConsigned, monthlyInstallment: 300 },
    });
    expect(eq(r2(rc.totalNet * 0.35), rc.parcel2.totalConsignableMargin)).toBe(true);
    expectClose(rc.parcel2.finalValue, r2(rc.parcel2.value - 300));
  });
});

describe('verify-calcs §7 — férias (Art. 130 CLT)', () => {
  const vac = (g: number, taken: number, sold: number, faltas: number, adv13: boolean, dep = 0) => {
    const r = calculateVacation({
      grossSalary: g,
      includeDependents: dep > 0,
      dependents: dep,
      daysTaken: taken,
      sellDays: sold > 0,
      daysSold: sold,
      advanceThirteenth: adv13,
      unjustifiedAbsences: faltas,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    });
    const ent = getVacationEntitledDays(faltas);
    const effSold = sold > 0 ? Math.min(Math.floor(ent / 3), sold) : 0;
    const effTaken = ent === 0 ? 0 : Math.min(ent - effSold, Math.max(1, taken));
    const vg = r2((g / 30) * effTaken);
    const vt = r2(vg / 3);
    const ag = r2((g / 30) * effSold);
    const at = r2(ag / 3);
    const adv = adv13 ? r2(g / 2) : 0;
    const tot = r2(vg + vt + ag + at + adv);
    const taxBase = r2(vg + vt);
    const inss = inssInd(taxBase);
    const irpf = irpfInd(Math.max(0, taxBase - inss - dep * DEP), taxBase);
    expect(r.entitledDays).toBe(ent);
    expectClose(r.vacationGross, vg);
    expectClose(r.vacationThird, vt);
    expectClose(r.allowanceGross, ag);
    expectClose(r.allowanceThird, at);
    expectClose(r.advanceThirteenth, adv);
    expectClose(r.totalGross, tot);
    expectClose(r.discountInss, inss);
    expectClose(r.discountIr, irpf);
    expectClose(r.totalNet, r2(tot - inss - irpf));
  };
  it.each([
    [3000, 30, 0, 0, false, 0],
    [6000, 30, 0, 0, false, 0],
    [3000, 20, 10, 0, false, 0],
    [3000, 15, 0, 0, false, 0],
    [3000, 30, 0, 6, false, 0],
    [3000, 30, 0, 15, false, 0],
    [3000, 30, 0, 24, false, 0],
    [3000, 30, 0, 33, false, 0],
    [3000, 30, 0, 0, true, 0],
    [5000, 30, 0, 0, false, 1],
  ])('férias %s %sd/%sv faltas %s adiant13 %s dep %s', (g, taken, sold, faltas, adv, dep) =>
    vac(g, taken, sold, faltas, adv, dep),
  );
  it('Art. 130: faltas → dias de direito', () => {
    expect(getVacationEntitledDays(5)).toBe(30);
    expect(getVacationEntitledDays(14)).toBe(24);
    expect(getVacationEntitledDays(23)).toBe(18);
    expect(getVacationEntitledDays(32)).toBe(12);
  });
});

describe('verify-calcs §8 — rescisão (cenário 3000, 2025-01-06 → 2026-06-30)', () => {
  const baseTerm: TerminationInput = {
    grossSalary: 3000,
    startDate: '2025-01-06',
    endDate: '2026-06-30',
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
    unemploymentRequestNumber: 1,
  };
  it('sem justa causa: saldo 3000, aviso 33d, 13º/férias 7/12, FGTS 4320/1728/6048', () => {
    const r = calculateTermination(baseTerm);
    expectClose(r.balanceSalary, 3000);
    expectClose(r.noticeWarning, 3300);
    expectClose(r.thirteenthProportional, 1750);
    expect(r.thirteenthMonths).toBe(7);
    expectClose(r.vacationProportional, 1750);
    expect(r.vacationMonths).toBe(7);
    expectClose(r.vacationThird, 583.33);
    expectClose(r.discountInss, r2(248.6 + inssInd(1750)));
    expectClose(r.discountIr, 0);
    expectClose(r.totalGross, r2(3000 + 3300 + 1750 + 583.33 + 1750));
    expectClose(r.totalNet, r2(r.totalGross - r.totalDiscounts));
    expectClose(r.estimatedFgtsBalance, 4320);
    expectClose(r.fgtsFine, 1728);
    expectClose(r.totalFgts, 6048);
    expectClose(r.finalFgtsToWithdraw, 6048);
    expect(r.unemploymentEstimate?.eligible).toBe(true);
    expect(r.unemploymentEstimate?.estimatedParcels).toBe(4);
    expectClose(r.unemploymentEstimate?.estimatedInstallment ?? -1, 2166.66);
    expect(eq(r2(r.totalGross - r.totalDiscounts), r.totalNet)).toBe(true);
  });
  it('acordo 484-A: aviso 50%, multa 20%, saque 80% de (saldo+multa) = 9600', () => {
    const ag = calculateTermination({
      ...baseTerm,
      reason: 'agreement',
      fgtsBalanceOverride: 10000,
    });
    expectClose(ag.noticeWarning, 1650);
    expectClose(ag.estimatedFgtsBalance, 10000);
    expectClose(ag.fgtsFine, 2000);
    expectClose(ag.totalFgts, 12000);
    expectClose(ag.finalFgtsToWithdraw, 9600);
  });
  it('justa causa: sem 13º, sem férias proporcionais, sem multa, sem saque', () => {
    const jc = calculateTermination({
      ...baseTerm,
      reason: 'dismissal_cause',
      noticeStatus: 'worked',
    });
    expectClose(jc.thirteenthProportional, 0);
    expectClose(jc.vacationProportional, 0);
    expectClose(jc.fgtsFine, 0);
    expectClose(jc.finalFgtsToWithdraw, 0);
  });
  it('pedido de demissão com aviso não cumprido: desconto de 1 mês', () => {
    const pd = calculateTermination({
      ...baseTerm,
      reason: 'resignation',
      noticeStatus: 'not_fulfilled',
    });
    expectClose(pd.noticeDeduction, 3000);
    expectClose(pd.noticeWarning, 0);
  });
  it('férias vencidas em dobro (Art. 137): 6000; 1/3 inclui vencidas', () => {
    const fv = calculateTermination({
      ...baseTerm,
      hasExpiredVacation: true,
      expiredVacationCount: 1,
      expiredVacationDouble: true,
    });
    expectClose(fv.vacationExpired, 6000);
    expectClose(fv.vacationThird, r2((1750 + 6000) / 3));
  });
  it('adiantamento do 13º: desconto de metade do 13º proporcional (875)', () => {
    const ad = calculateTermination({ ...baseTerm, thirteenthAdvancePaid: true });
    expectClose(ad.thirteenthAdvanceDeduction, 875);
  });
  it('consigned.fgtsBalance NÃO alimenta saldo/multa (só a garantia); o campo da multa é fgtsBalanceOverride', () => {
    const dead = calculateTermination({
      ...baseTerm,
      consigned: { ...baseConsigned, fgtsBalance: 10000 },
    });
    expectClose(dead.estimatedFgtsBalance, 4320);
    expectClose(dead.fgtsFine, 1728);
  });
});

describe('verify-calcs §9 — horas extras', () => {
  const ot = (g: number, h50: number, h100: number, hn: number, bd = 25, rd = 5) =>
    calculateOvertime({
      grossSalary: g,
      workload: 220,
      hours50: h50,
      hours100: h100,
      hoursNight: hn,
      hoursStandby: 0,
      hoursInterjornada: 0,
      applyNightHourReduction: true,
      businessDays: bd,
      restDays: rd,
      includeDsr: true,
      dependents: 0,
    });
  it('HE 10h50% s/ 3000: hora 13,64, valor 204,55, DSR 40,91, líquido 216,00', () => {
    const r = ot(3000, 10, 0, 0);
    expectClose(r.hourlyRate, 13.64);
    expectClose(r.value50, 204.55);
    expectClose(r.dsrValue, 40.91);
    expectClose(r.totalGrossExtras, 245.46);
    expectClose(r.additionalInss, 29.46);
    expectClose(r.additionalIrpf, 0);
    expectClose(r.netExtras, 216.0);
    expectClose(r.fgtsReflection, 19.64);
    expectClose(r.thirteenthReflection, 20.46);
    expectClose(r.vacationThirdReflection, 27.27);
  });
  it('HE 20h50%+8h100% s/ 5000: v50 681,82, v100 363,64, subtotal 1045,46', () => {
    const r2v = ot(5000, 20, 8, 0);
    const hora = 5000 / 220;
    expectClose(r2v.value50, r2(hora * 1.5 * 20));
    expectClose(r2v.value100, r2(hora * 2 * 8));
    expectClose(r2v.subtotalExtras, r2(r2(hora * 1.5 * 20) + r2(hora * 2 * 8)));
  });
  it('noturno 40h: horas efetivas 45,71, adicional 124,68', () => {
    const rn = ot(3000, 0, 0, 40);
    expectClose(rn.effectiveNightHours, 45.71);
    expectClose(rn.valueNight, r2((3000 / 220) * 0.2 * r2(40 * (60 / 52.5))));
  });
  it('sobreaviso 10h: 45,45; interjornada 4h: 81,82', () => {
    const rs = calculateOvertime({
      grossSalary: 3000,
      workload: 220,
      hours50: 0,
      hours100: 0,
      hoursNight: 0,
      hoursStandby: 10,
      hoursInterjornada: 4,
      applyNightHourReduction: true,
      businessDays: 25,
      restDays: 5,
      includeDsr: false,
      dependents: 0,
    });
    expectClose(rs.valueStandby, r2((3000 / 220) * (1 / 3) * 10));
    expectClose(rs.valueInterjornada, r2((3000 / 220) * 1.5 * 4));
  });
  it('DSR 26/4: (204,55/26)×4 = 31,47 (não 20% fixo)', () => {
    const rd = ot(3000, 10, 0, 0, 26, 4);
    expectClose(rd.dsrValue, 31.47);
  });
});

describe('verify-calcs §10 — seguro-desemprego (tabela MTE 2026)', () => {
  const u = (s: number, m: number, req: 1 | 2 | 3) =>
    calculateUnemploymentBenefit({
      salary1: s,
      salary2: s,
      salary3: s,
      monthsWorked: m,
      requestNumber: req,
    });
  it.each([
    [1500, 1621],
    [2222.17, 1777.74],
    [2500, 1916.65],
    [3703.99, 2518.65],
    [5000, 2518.65],
  ])('média %s → parcela %s', (media, parcela) => {
    expectClose(u(media, 24, 1).installmentValue, parcela);
  });
  it('parcelas por carência: 1ª 12m→4, 24m→5, 11m→inelegível; 2ª 9m→3; 3ª 6m→3', () => {
    expect(u(3000, 12, 1).parcelsCount).toBe(4);
    expect(u(3000, 24, 1).parcelsCount).toBe(5);
    expect(u(3000, 11, 1).parcelsCount).toBe(0);
    expect(u(3000, 11, 1).eligible).toBe(false);
    expect(u(3000, 9, 2).parcelsCount).toBe(3);
    expect(u(3000, 6, 3).parcelsCount).toBe(3);
  });
  it('total: 5 × 2518,65 = 12593,25', () => {
    expectClose(u(5000, 24, 1).totalBenefit, 12593.25);
  });
});

describe('verify-calcs §11 — IRPF simulado (Lei 15.270/2025)', () => {
  const ir = (g: number, dep = 0, alim = 0) =>
    calculateIrpfSimulated({
      grossIncome: g,
      dependents: dep,
      alimony: alim,
      otherDeductions: 0,
      officialPension: 0,
    });
  it('IRPF 5000: INSS 501,51, bases 4498,49/4392,80, preliminar 312,89, imposto 0', () => {
    const c5000 = ir(5000);
    expectClose(c5000.inssDeduction, 501.51);
    expectClose(c5000.legalBase, 4498.49);
    expectClose(c5000.simplifiedBase, 4392.8);
    expect(c5000.isSimplifiedBest).toBe(true);
    expectClose(c5000.preliminaryTax, 312.89);
    expectClose(c5000.redutor2026, 312.89);
    expectClose(c5000.taxValue, 0);
  });
  it('IRPF 6000: preliminar 564,85, redutor 179,75, imposto 385,10', () => {
    const c6000 = ir(6000);
    expectClose(c6000.preliminaryTax, 564.85);
    expectClose(c6000.redutor2026, 179.75);
    expectClose(c6000.taxValue, 385.1);
  });
  it('IRPF 7350: imposto = preliminar, redutor ~0', () => {
    const c7350 = ir(7350);
    expectClose(c7350.taxValue, c7350.preliminaryTax);
    expectClose(c7350.redutor2026, 0);
  });
  it('IRPF 10000/20000: imposto 1569,55 / 4319,55; soma das faixas = preliminar', () => {
    expectClose(ir(10000).taxValue, 1569.55);
    expectClose(ir(20000).taxValue, 4319.55);
    const c10000 = ir(10000);
    const somaFaixas = r2(c10000.brackets.reduce((a, b) => a + b.tax, 0));
    expectClose(somaFaixas, c10000.preliminaryTax);
  });
  it('IRPF 60000: imposto mensal 15319,55; mínimo anual 14400 (2%)', () => {
    const c60000 = ir(60000);
    expectClose(c60000.taxValue, 15319.55);
    expectClose(c60000.highIncomeEffectiveRate ?? -1, 2);
    expectClose(c60000.highIncomeMinimumTaxAnnual ?? -1, 14400);
  });
  it('IRPF 10000 + 2 dep: imposto menor; base legal 10000 − 988,09 − 2×189,59', () => {
    const c10000 = ir(10000);
    expect(ir(10000, 2).taxValue).toBeLessThan(c10000.taxValue);
    expectClose(ir(10000, 2).legalBase, r2(10000 - 988.09 - 2 * 189.59));
  });
});

describe('verify-calcs §12 — PJ / CLT × PJ', () => {
  const pj = (g: number, regime: PjRegime, extra: Partial<PjInput> = {}) =>
    calculatePjTax({
      grossMonthly: g,
      regime,
      accountantCost: 300,
      otherMonthlyExpenses: 0,
      vacationDaysTarget: 30,
      useFactorR: true,
      ...extra,
    });
  it('MEI 5000: DAS 86,05, líquido 4613,95, dentro do teto', () => {
    const m5000 = pj(5000, 'mei');
    expectClose(m5000.taxValue, 86.05);
    expectClose(m5000.netMonthly, 4613.95);
    expect(m5000.meiLimitExceeded).toBe(false);
  });
  it('MEI 7000: teto excedido (84000 > 81000)', () => {
    expect(pj(7000, 'mei').meiLimitExceeded).toBe(true);
  });
  it('Simples III 10000: taxa 6%, pró-labore 2800, INSS 308, IRRF 0, imposto 908, líquido 8792', () => {
    const s3 = pj(10000, 'simples_nacional_3');
    expectClose(s3.taxRate, 6);
    expectClose(s3.proLaboreGross, 2800);
    expectClose(s3.proLaboreInss, 308);
    expectClose(s3.proLaboreIrpf, 0);
    expectClose(s3.taxValue, r2(600 + 308 + 0));
    expectClose(s3.netMonthly, r2(10000 - 908 - 300));
  });
  it('Simples III 20000: taxa efetiva 7,30% (2ª faixa)', () => {
    expectClose(pj(20000, 'simples_nacional_3').taxRate, 7.3);
  });
  it('Simples V 10000: taxa 15,5%, pró-labore 0 (sem Fator R)', () => {
    const s5 = pj(10000, 'simples_nacional_5');
    expectClose(s5.taxRate, 15.5);
    expectClose(s5.proLaboreGross, 0);
  });
  it('Lucro presumido 20000: taxa 14,33%, imposto 2866', () => {
    const lp = pj(20000, 'lucro_presumido');
    expectClose(lp.taxRate, 14.33);
    expectClose(lp.taxValue, 2866);
  });
  it('PJ anual Simples III 10000: 11 meses de receita; mensal médio real', () => {
    const s3 = pj(10000, 'simples_nacional_3');
    expectClose(r2(s3.annualNet + s3.annualTax + s3.annualExpenses), r2(10000 * 11));
    expectClose(s3.monthlyAverageReal, r2(s3.annualNet / 12));
  });
});

describe('verify-calcs §13 — custo do empregador (simples × detalhado)', () => {
  it('custo simples 3000: 4657,33/mês', () => {
    const s = calculateEmployerCost(3000, 'lucro_real_presumido');
    expectClose(s.inssPatronal, 600);
    expectClose(s.fgts, 240);
    expectClose(s.rat, 60);
    expectClose(s.terceiros, 174);
    expectClose(s.provision13th, 250);
    expectClose(s.provisionVacation, 333.33);
    expectClose(s.totalCostMonthly, 4657.33);
  });
  it('custo detalhado 3000: encargos s/ provisões 208,83; reserva multa 114,67; fecha', () => {
    const d = calculateEmployerCostDetailed({
      grossSalary: 3000,
      regime: 'lucro_presumido_real',
      ratPercent: 2,
      transportVoucherCompanyCost: 0,
      mealVoucherMonthly: 0,
      healthPlanMonthly: 0,
      otherBenefitsMonthly: 0,
    });
    expectClose(d.chargesOnProvisions, 208.83);
    expectClose(d.fgtsFineReserve, 114.67);
    const soma = r2(3000 + d.totalChargesAndProvisions + d.benefitsTotal);
    expectClose(d.totalMonthlyCost, soma);
    expectClose(d.costMultiplier, r2(d.totalMonthlyCost / 3000));
  });
  it('custo detalhado Simples: INSS patronal, RAT e terceiros zerados', () => {
    const ds = calculateEmployerCostDetailed({
      grossSalary: 3000,
      regime: 'simples_i_iii_v',
      ratPercent: 2,
      transportVoucherCompanyCost: 0,
      mealVoucherMonthly: 0,
      healthPlanMonthly: 0,
      otherBenefitsMonthly: 0,
    });
    expectClose(ds.inssPatronal, 0);
    expectClose(ds.ratValue, 0);
    expectClose(ds.terceirosValue, 0);
  });
});

describe('verify-calcs §14 — FGTS', () => {
  it('saldo 10000: depósito 240, multa 40% 4000, 20% 2000, saque sem justa causa 14000', () => {
    const f = calculateFgts({
      grossSalary: 3000,
      currentBalance: 10000,
      months: 12,
      annualInterestPercent: 3,
      isApprentice: false,
    });
    expectClose(f.monthlyDeposit, 240);
    expectClose(f.fine40Current, 4000);
    expectClose(f.fine20Current, 2000);
    expectClose(f.terminationTotalWithdraw40, 14000);
    // Acordo 484-A (0,8×saldo + multa = 10000) era o valor ANTIGO do script;
    // pós-Fase 3 (M6) o correto é 80% de (saldo+multa) = 9600 — ver auditFase3 M6.
  });
  it('saque-aniversário: 5000 → 1650 (30%); 500 → 250; 25000 → 4150', () => {
    const f2 = calculateFgts({
      grossSalary: 3000,
      currentBalance: 5000,
      months: 0,
      annualInterestPercent: 0,
      isApprentice: false,
    });
    expectClose(f2.birthdayWithdrawalCurrent, 1650);
    expectClose(f2.birthdayRatePercent, 30);
    const f3 = calculateFgts({
      grossSalary: 3000,
      currentBalance: 500,
      months: 0,
      annualInterestPercent: 0,
      isApprentice: false,
    });
    expectClose(f3.birthdayWithdrawalCurrent, 250);
    const f4 = calculateFgts({
      grossSalary: 3000,
      currentBalance: 25000,
      months: 0,
      annualInterestPercent: 0,
      isApprentice: false,
    });
    expectClose(f4.birthdayWithdrawalCurrent, r2(25000 * 0.05 + 2900));
  });
  it('projeção 12m a 3% a.a.: depósitos de 240/mês com juros compostos mensais', () => {
    const f5 = calculateFgts({
      grossSalary: 3000,
      currentBalance: 0,
      months: 12,
      annualInterestPercent: 3,
      isApprentice: false,
    });
    let proj = 0;
    const mr = Math.pow(1.03, 1 / 12) - 1;
    for (let i = 0; i < 12; i++) proj = proj * (1 + mr) + 240;
    expectClose(f5.projectedBalance, r2(proj));
  });
  it('aprendiz: depósito 2% = 60', () => {
    expectClose(
      calculateFgts({
        grossSalary: 3000,
        currentBalance: 0,
        months: 0,
        annualInterestPercent: 0,
        isApprentice: true,
      }).monthlyDeposit,
      60,
    );
  });
});

describe('verify-calcs §16 — salário reverso (busca binária da view)', () => {
  const findGrossForNet = (targetNet: number) => {
    if (!Number.isFinite(targetNet) || targetNet <= 0) {
      return { gross: 0, result: calculateSalary(salInput(0)) };
    }
    let lo = targetNet;
    let hi = Math.max(targetNet * 2, targetNet + 1000);
    while (calculateSalary(salInput(hi)).finalNetSalary < targetNet && hi < 1_000_000) hi *= 2;
    for (let i = 0; i < 80; i++) {
      const mid = (lo + hi) / 2;
      const net = calculateSalary(salInput(mid)).finalNetSalary;
      if (Math.abs(net - targetNet) <= 0.005) {
        lo = mid;
        break;
      }
      if (net < targetNet) lo = mid;
      else hi = mid;
    }
    const gross = Math.round(lo * 100) / 100;
    return { gross, result: calculateSalary(salInput(gross)) };
  };
  it.each([1500, 2000, 2751.4, 3000, 4498.49, 5000, 7442.36, 10000])(
    'líquido alvo %s: busca converge (erro ≤ 0,05) e holerite fecha',
    (target) => {
      const { gross, result } = findGrossForNet(target);
      expect(Math.abs(r2(result.finalNetSalary - target))).toBeLessThanOrEqual(0.05);
      expect(eq(r2(gross - result.inss - result.irpf), result.finalNetSalary)).toBe(true);
    },
  );
});

describe('verify-calcs §19 — varredura de fechamento (grade de salários)', () => {
  it('holerite fecha ≤ R$ 0,01 em toda a grade (1621 → 20000)', () => {
    let worst = 0;
    for (let g = 1621; g <= 20000; g += 137.53) {
      const r = calculateSalary(salInput(r2(g)));
      const brutoTot =
        r.grossSalary +
        r.insalubrityValue +
        r.dangerousnessValue +
        r.totalExtras +
        r.familySalary;
      const diff = Math.abs(r2(brutoTot - r.totalDiscounts) - r.netSalary);
      if (diff > worst) worst = diff;
    }
    expect(worst).toBeLessThanOrEqual(0.011);
  });
  it('holerite com opcionais fecha ≤ R$ 0,01', () => {
    let worst2 = 0;
    for (let g = 2000; g <= 12000; g += 499.99) {
      const r = calculateSalary(
        salInput(r2(g), {
          includeExtras: true,
          extras: { ...baseExtras, hours50: 7, hoursNight: 12 },
          alimony: 350,
          otherDiscounts: 87.33,
          healthInsurance: 212.9,
          includeTransportVoucher: true,
          transportDailyCost: 9.5,
          workDays: 22,
          includeConsigned: true,
          consigned: { ...baseConsigned, monthlyInstallment: 500 },
        }),
      );
      const brutoTot =
        r.grossSalary +
        r.insalubrityValue +
        r.dangerousnessValue +
        r.totalExtras +
        r.familySalary;
      const diff = Math.abs(
        r2(brutoTot - r.totalDiscounts - r.consignedDiscount) - r.finalNetSalary,
      );
      if (diff > worst2) worst2 = diff;
    }
    expect(worst2).toBeLessThanOrEqual(0.011);
  });
  it('13º e férias fecham ≤ R$ 0,01 na grade (1621 → 15000)', () => {
    let worst3 = 0;
    for (let g = 1621; g <= 15000; g += 1000) {
      const t = calculateThirteenth({
        grossSalary: g,
        monthsWorked: 12,
        includeDependents: false,
        dependents: 0,
        includeExtras: false,
        extras: baseExtras,
        includeConsigned: false,
        consigned: baseConsigned,
      });
      worst3 = Math.max(
        worst3,
        Math.abs(r2(t.totalGross - t.parcel2.inss - t.parcel2.irpf) - t.totalNet),
      );
      const v = calculateVacation({
        grossSalary: g,
        includeDependents: false,
        dependents: 0,
        daysTaken: 30,
        sellDays: false,
        daysSold: 0,
        advanceThirteenth: false,
        unjustifiedAbsences: 0,
        includeExtras: false,
        extras: baseExtras,
        includeConsigned: false,
        consigned: baseConsigned,
      });
      worst3 = Math.max(
        worst3,
        Math.abs(r2(v.totalGross - v.discountInss - v.discountIr) - v.totalNet),
      );
    }
    expect(worst3).toBeLessThanOrEqual(0.011);
  });
});

describe('verify-beneficios §1 — FGTS saque-aniversário (tabela Caixa, Lei 13.932/2019)', () => {
  const birthdayExpected = (s: number) => {
    if (s <= 0) return 0;
    if (s <= 500) return r2(s * 0.5);
    if (s <= 1000) return r2(s * 0.4 + 50);
    if (s <= 5000) return r2(s * 0.3 + 150);
    if (s <= 10000) return r2(s * 0.2 + 650);
    if (s <= 15000) return r2(s * 0.15 + 1150);
    if (s <= 20000) return r2(s * 0.1 + 1900);
    return r2(s * 0.05 + 2900);
  };
  const balances = [
    0, 500, 500.01, 1000, 1000.01, 5000, 5000.01, 10000, 10000.01, 15000, 15000.01,
    20000, 20000.01, 25000, 100000,
  ];
  it.each(balances)('saldo %s: saque-aniversário, multas e saques de rescisão', (s) => {
    const got = calculateFgts(
      { grossSalary: 0, currentBalance: s, months: 0, annualInterestPercent: 0, isApprentice: false },
      P,
    );
    expectClose(got.birthdayWithdrawalCurrent, birthdayExpected(s));
    expectClose(got.fine40Current, r2(s * 0.4));
    // Acordo 484-A pós-Fase 3 (M6): 80% de (saldo + multa 20%) = 0,96×saldo.
    // O script trazia 0,8×saldo + 0,2×saldo = 1,00×saldo (fórmula antiga).
    expectClose(got.terminationTotalWithdraw20, r2(s * 0.96));
    expectClose(got.terminationTotalWithdraw40, r2(s * 1.4));
  });
  it('projeção 24m a 3,5% a.a.: depósito 280/mês, saldo projetado e juros', () => {
    const got = calculateFgts(
      { grossSalary: 3500, currentBalance: 5000, months: 24, annualInterestPercent: 3.5, isApprentice: false },
      P,
    );
    const i = Math.pow(1.035, 1 / 12) - 1;
    let proj = 5000;
    for (let k = 0; k < 24; k++) proj = proj * (1 + i) + 280;
    expectClose(got.monthlyDeposit, 280);
    expectClose(got.projectedBalance, r2(proj));
    expectClose(got.totalDeposited, r2(5000 + 280 * 24));
    expectClose(got.totalInterestEarned, r2(Math.max(0, r2(proj) - (5000 + 280 * 24))));
    expectClose(got.birthdayWithdrawalProjected, birthdayExpected(r2(proj)));
  });
  it('aprendiz: depósito 2% de 3500 = 70; saldo zero → saque 0', () => {
    const appr = calculateFgts(
      { grossSalary: 3500, currentBalance: 0, months: 0, annualInterestPercent: 0, isApprentice: false },
      P,
    );
    expectClose(appr.monthlyDeposit, 280);
    const appr2 = calculateFgts(
      { grossSalary: 3500, currentBalance: 0, months: 0, annualInterestPercent: 0, isApprentice: true },
      P,
    );
    expectClose(appr2.monthlyDeposit, 70);
    const zero = calculateFgts(
      { grossSalary: 0, currentBalance: 0, months: 0, annualInterestPercent: 0, isApprentice: false },
      P,
    );
    expectClose(zero.birthdayWithdrawalCurrent, 0);
  });
});

describe('verify-beneficios §2 — seguro-desemprego: média de salários', () => {
  it('média de 3 salários distintos (2000+2500+3000)/3 = 2500', () => {
    const got = calculateUnemploymentBenefit(
      { salary1: 2000, salary2: 2500, salary3: 3000, monthsWorked: 24, requestNumber: 1 },
      P,
    );
    expectClose(got.averageSalary, 2500);
    expectClose(got.installmentValue, 1916.65);
  });
  it('só 1 salário informado (demais 0): média = 3000', () => {
    const got2 = calculateUnemploymentBenefit(
      { salary1: 3000, salary2: 0, salary3: 0, monthsWorked: 24, requestNumber: 1 },
      P,
    );
    expectClose(got2.averageSalary, 3000);
  });
  it('salário 0: inelegível com motivo', () => {
    const got = calculateUnemploymentBenefit(
      { salary1: 0, salary2: 0, salary3: 0, monthsWorked: 24, requestNumber: 1 },
      P,
    );
    expect(got.eligible).toBe(false);
    expect(got.reasonMessage.length).toBeGreaterThan(0);
  });
});

describe('verify-beneficios §6 — pensão alimentícia (% sobre o líquido)', () => {
  it('bruto 3500: INSS 308,60, IR 0 (redutor), líquido 3191,40, pensão 20% = 638,28', () => {
    const inss3500 = r2(
      1621 * 0.075 + (2902.84 - 1621) * 0.09 + (3500 - 2902.84) * 0.12,
    );
    expectClose(inss3500, 308.6);
    expectClose(calculateIrpfOnly(3500 - inss3500, 3500, P), 0);
    const base = calculateSalary(
      {
        grossSalary: 3500,
        includeDependents: false,
        dependents: 0,
        otherDiscounts: 0,
        healthInsurance: 0,
        transportVoucherPercent: 6,
        includeTransportVoucher: false,
        includeExtras: false,
        extras: { ...baseExtras, includeDsr: true },
        includeConsigned: false,
        consigned: baseConsigned,
        alimony: 0,
      },
      P,
    );
    expectClose(base.finalNetSalary, 3191.4);
    expectClose(r2(base.finalNetSalary * 0.2), 638.28);
    expectClose(r2(base.finalNetSalary - r2(base.finalNetSalary * 0.2)), 2553.12);
  });
  it('INSS bruto 8000 = 921,51 (fórmula independente)', () => {
    const inss8000 = r2(
      1621 * 0.075 +
        (2902.84 - 1621) * 0.09 +
        (4354.27 - 2902.84) * 0.12 +
        (8000 - 4354.27) * 0.14,
    );
    expectClose(inss8000, 921.51);
  });
});

describe('verify-beneficios §7 — consignado: margem 35% + 5% cartão', () => {
  const c = (gross: number, dep: number, inst: number) =>
    calculateSalary(
      {
        grossSalary: gross,
        includeDependents: dep > 0,
        dependents: dep,
        otherDiscounts: 0,
        healthInsurance: 0,
        transportVoucherPercent: 0,
        includeTransportVoucher: false,
        includeExtras: false,
        extras: { ...baseExtras, includeDsr: false },
        includeConsigned: inst > 0,
        consigned: { ...baseConsigned, monthlyInstallment: inst },
      },
      P,
    );
  it('bruto 3500: margem 1116,99, cartão 159,57; parcela 600 → disponível 516,99', () => {
    const r = c(3500, 0, 0);
    expectClose(r.totalConsignableMargin, 1116.99);
    expectClose(r.cardMargin, 159.57);
    expectClose(r.availableConsignableMargin, 1116.99);
    const r2v = c(3500, 0, 600);
    expectClose(r2v.availableConsignableMargin, 516.99);
    expectClose(r2v.consignedDiscount, 600);
  });
  it('parcela 2000 trava na margem 1116,99; disponível zera', () => {
    const r3 = c(3500, 0, 2000);
    expectClose(r3.consignedDiscount, 1116.99);
    expectClose(r3.availableConsignableMargin, 0);
  });
  it('bruto 5000/1 dep: margem 35% de 4498,49', () => {
    expectClose(c(5000, 1, 0).totalConsignableMargin, r2(4498.49 * 0.35));
  });
});

describe('verify-beneficios §8 — financiamento SAC × Price (convenção nominal/12)', () => {
  it('SAC 280k/360m/10,5% nominal: soma iterada = média aritmética; confere com financingMath', () => {
    const financed = 280000;
    const n = 360;
    const i = nominalMonthlyRate(10.5);
    const amort = financed / n;
    const sacFirst = amort + financed * i;
    const sacLast = amort + amort * i;
    const sacTotal = ((sacFirst + sacLast) / 2) * n;
    let sacSum = 0;
    let bal = financed;
    for (let k = 0; k < n; k++) {
      sacSum += amort + bal * i;
      bal -= amort;
    }
    expectClose(r2(sacTotal), r2(sacSum));
    expectClose(sacFirstInstallment(financed, i, n), sacFirst);
    expectClose(sacLastInstallment(financed, i, n), sacLast);
  });
  it('Price 280k/360m/10,5% nominal: saldo final ~0; confere com financingMath (2561,27)', () => {
    const financed = 280000;
    const n = 360;
    const i = nominalMonthlyRate(10.5);
    const inst = priceInstallment(financed, i, n);
    expectClose(inst, 2561.27, 0.05);
    let pBal = financed;
    for (let k = 0; k < n; k++) pBal = pBal * (1 + i) - inst;
    expectClose(r2(pBal), 0, 0.05);
  });
});

describe('verify-beneficios §10 — portabilidade: nova parcela Price 18000 @1,79% 42m', () => {
  it('parcela nova = 613,32 (fórmula independente e calcPriceInstallment)', () => {
    const i = 1.79 / 100;
    const f = Math.pow(1 + i, 42);
    const expected = r2((18000 * (i * f)) / (f - 1));
    expectClose(expected, 613.32, 0.05);
    expectClose(calcPriceInstallment(18000, 1.79, 42), 613.32, 0.05);
    expectClose(calcPriceInstallment(18000, 1.79, 42), expected, 0.05);
  });
});

describe('verify-beneficios §11 — criador: W-8BEN, MEI/Simples/PF', () => {
  it('500 mil views, RPM 1,85, patrocínio 2500, dólar 5,75, retenção 10%×30%', () => {
    const views = 500000;
    const rpm = 1.85;
    const spons = 2500;
    const fx = 5.75;
    const usPct = 10;
    const grossUsd = (views / 1000) * rpm;
    const withUsd = grossUsd * (usPct / 100) * 0.3;
    const netUsd = grossUsd - withUsd;
    const platBrl = netUsd * fx;
    const total = platBrl + spons;
    expectClose(grossUsd, 925);
    expectClose(withUsd, 27.75);
    expectClose(r2(total), 7659.19);
  });
});
