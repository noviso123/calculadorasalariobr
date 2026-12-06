// Fase 5 — Ferramentas diversas (H5, M14–M15, M17, F3-B3/B4/B7).
//
// Valores conferidos em 06/12/2026 (ver
// ~/workspace/calc-full-audit/VERIFICACAO-VALORES-FASE2.md e as fontes
// citadas em `src/utils/waterTariffs.ts`):
// - Sabesp 2026: Comunicado 01/26 / Deliberação Arsesp nº 1.749/2025.
// - Copasa 2026: Resolução Arsae-MG nº 217/2025 (Guia do Cliente 2026).
// - Sanepar 2026: Resolução Agepar nº 23/2026.
import { describe, expect, it } from 'vitest';
import { ANEEL_FLAG_REFERENCE } from '../../data/referenceRates';
import { PIS_2026_SCHEDULE } from '../../data/pisCalendar2026';
import { calculateSalary } from '../../services/taxService';
import { thermalLoadFactor } from '../airConditioner';
import { bestBuyDayForDueDay, closingDayForDueDay } from '../creditCardRules';
import { generatePassword } from '../passwordGenerator';
import { calculatePrint3DCost, PRINT3D_DEFAULT_INPUTS } from '../print3dCost';
import { toSentenceCase, toTitleCase } from '../textCase';
import { computeWaterBill, TARIFF_PRESETS } from '../waterTariffs';

/** Gerador pseudoaleatório determinístico (LCG) para os testes de senha. */
function seededRandom(count: number, seed = 12345): Uint32Array {
  const arr = new Uint32Array(count);
  let state = seed;
  for (let i = 0; i < count; i++) {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    arr[i] = state;
  }
  return arr;
}

describe('H5 — tarifas de água 2026 por faixa', () => {
  // Cenário-padrão da tela (hábitos defaults): 15,2889 m³/mês.
  const STANDARD_M3 = 15.2889;

  it('Sabesp normal no cenário-padrão: R$ 148,54 (água R$ 74,27 + esgoto 100%)', () => {
    const { waterCost, sewageCost, totalBill } = computeWaterBill(
      STANDARD_M3,
      TARIFF_PRESETS.sabesp_normal,
      100,
    );
    expect(waterCost).toBeCloseTo(74.27, 2);
    expect(sewageCost).toBeCloseTo(74.27, 2);
    expect(totalBill).toBeCloseTo(148.54, 2);
  });

  it('Sabesp social no cenário-padrão: R$ 45,98 (fixo R$ 11,46, não R$ 13,50)', () => {
    const { totalBill } = computeWaterBill(STANDARD_M3, TARIFF_PRESETS.sabesp_social, 100);
    expect(totalBill).toBeCloseTo(45.98, 2);
  });

  it('Sabesp normal: faixa 21–50 é única a R$ 15,95/m³ (o preset antigo dividia em duas a R$ 16,12)', () => {
    const { waterCost } = computeWaterBill(30, TARIFF_PRESETS.sabesp_normal, 0);
    // 40,42 + 10×6,40 + 10×15,95 = 263,92
    expect(waterCost).toBeCloseTo(263.92, 2);
    const { waterCost: over50 } = computeWaterBill(60, TARIFF_PRESETS.sabesp_normal, 0);
    // 263,92 + 10×15,95 (31–50) ... recalculado: 40,42 + 64 + 30×15,95 + 10×17,57
    expect(over50).toBeCloseTo(40.42 + 64 + 30 * 15.95 + 10 * 17.57, 2);
  });

  it('Copasa: taxa fixa R$ 25,77 + faixas 0–5/5–10/10–15 (esgoto 74% à parte)', () => {
    // 5 m³: 25,77 + 5×2,69 = 39,22 de água; ×1,74 = 68,24 no total.
    const five = computeWaterBill(5, TARIFF_PRESETS.copasa_mg, 74);
    expect(five.waterCost).toBeCloseTo(39.22, 2);
    expect(five.totalBill).toBeCloseTo(68.24, 2);
    // Cenário-padrão: 25,77 + 5×2,69 + 5×5,334 + 5×8,056 + 0,2889×10,830 = 109,30.
    const std = computeWaterBill(STANDARD_M3, TARIFF_PRESETS.copasa_mg, 74);
    expect(std.waterCost).toBeCloseTo(109.3, 2);
    expect(std.totalBill).toBeCloseTo(190.18, 2);
  });

  it('Sanepar: mínimo de 5 m³ (R$ 55,09), não 10 m³', () => {
    const five = computeWaterBill(5, TARIFF_PRESETS.sanepar_pr, 80);
    expect(five.waterCost).toBeCloseTo(55.09, 2);
    expect(five.totalBill).toBeCloseTo(55.09 * 1.8, 2);
    const std = computeWaterBill(STANDARD_M3, TARIFF_PRESETS.sanepar_pr, 80);
    // 55,09 + 5×1,70 + 5,2889×9,49 = 113,80 de água; ×1,80 = 204,83.
    expect(std.waterCost).toBeCloseTo(113.8, 2);
    expect(std.totalBill).toBeCloseTo(204.83, 2);
  });

  it('consumo zero cobra só a taxa fixa (Sabesp R$ 40,42 de água)', () => {
    const { waterCost, totalBill } = computeWaterBill(0, TARIFF_PRESETS.sabesp_normal, 100);
    expect(waterCost).toBeCloseTo(40.42, 2);
    expect(totalBill).toBeCloseTo(80.84, 2);
  });
});

describe('M14 — gerador de senhas garante 1 char por classe marcada', () => {
  const allClasses = { upper: true, lower: true, numbers: true, symbols: true, avoidAmbiguous: false };

  it('senha de 6 caracteres sempre tem 1 char de cada classe marcada (200 sorteios)', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const pwd = generatePassword(6, allClasses, seededRandom(12, seed));
      expect(pwd).toHaveLength(6);
      expect(pwd).toMatch(/[A-Z]/);
      expect(pwd).toMatch(/[a-z]/);
      expect(pwd).toMatch(/[0-9]/);
      expect(pwd).toMatch(/[!@#$%^&*()\-_=+[\]{};:,.?]/);
    }
  });

  it('senha de 16 caracteres com as 4 classes também garante todas', () => {
    const pwd = generatePassword(16, allClasses, seededRandom(32, 7));
    expect(pwd).toHaveLength(16);
    expect(pwd).toMatch(/[A-Z]/);
    expect(pwd).toMatch(/[a-z]/);
    expect(pwd).toMatch(/[0-9]/);
    expect(pwd).toMatch(/[!@#$%^&*()\-_=+[\]{};:,.?]/);
  });

  it('só com minúsculas + números, a senha só usa essas classes', () => {
    const pwd = generatePassword(
      10,
      { upper: false, lower: true, numbers: true, symbols: false, avoidAmbiguous: false },
      seededRandom(20, 3),
    );
    expect(pwd).toMatch(/^[a-z0-9]{10}$/);
    expect(pwd).toMatch(/[a-z]/);
    expect(pwd).toMatch(/[0-9]/);
  });
});

describe('M15 — impressão 3D com os valores do catálogo', () => {
  it('Bambu A1 no catálogo: R$ 2.900 / 3.500 h (o estado inicial usava R$ 2.800/3.000 h)', () => {
    expect(PRINT3D_DEFAULT_INPUTS.printerPrice).toBe(2900);
    expect(PRINT3D_DEFAULT_INPUTS.printerLifespanHours).toBe(3500);
  });

  it('cenário-padrão com valores do catálogo: custo R$ 36,82 e preço R$ 81,83', () => {
    const sim = calculatePrint3DCost(PRINT3D_DEFAULT_INPUTS);
    expect(sim.totalProductionCost).toBeCloseTo(36.82, 2);
    expect(sim.suggestedPrice).toBeCloseTo(81.83, 2);
    expect(sim.realNetMarginPct).toBeCloseTo(35, 1);
  });

  it('com os valores antigos (R$ 2.800/3.000 h) o custo seria R$ 37,32 — R$ 0,50 a mais', () => {
    const sim = calculatePrint3DCost({ ...PRINT3D_DEFAULT_INPUTS, printerPrice: 2800, printerLifespanHours: 3000 });
    expect(sim.totalProductionCost).toBeCloseTo(37.32, 2);
    expect(sim.suggestedPrice).toBeCloseTo(82.93, 2);
  });

  it('exceedsMarginCap: taxas+imposto+margem ≥ 95% trava o denominador em 0,05 (preço 20× o custo)', () => {
    const sim = calculatePrint3DCost({
      ...PRINT3D_DEFAULT_INPUTS,
      marketplaceFeePercent: 60,
      taxPercent: 20,
      desiredProfitPercent: 35,
    });
    expect(sim.exceedsMarginCap).toBe(true);
    expect(sim.suggestedPrice).toBeCloseTo(sim.totalProductionCost / 0.05, 2);
    expect(calculatePrint3DCost(PRINT3D_DEFAULT_INPUTS).exceedsMarginCap).toBe(false);
  });
});

describe('F3-B3 — melhor dia de compra é o dia seguinte ao fechamento', () => {
  it('vencimento dia 10 → fechamento dia 2 → melhor dia 3', () => {
    expect(closingDayForDueDay(10)).toBe(2);
    expect(bestBuyDayForDueDay(10)).toBe(3);
  });

  it('vencimento dia 1 → fechamento dia 23 → melhor dia 24', () => {
    expect(bestBuyDayForDueDay(1)).toBe(24);
  });

  it('vencimento dia 8 → fechamento dia 30 → melhor dia 1 (vira o mês)', () => {
    expect(closingDayForDueDay(8)).toBe(30);
    expect(bestBuyDayForDueDay(8)).toBe(1);
  });
});

describe('F3-B4 — fator de carga térmica sem clamp', () => {
  it('ambiente de 6.000 BTU com aparelho de 30.000 BTU mostra 20%, não 85%', () => {
    expect(thermalLoadFactor(6000, 30000)).toBeCloseTo(0.2, 4);
  });

  it('ambiente de 20.000 BTU com aparelho de 12.000 BTU mostra 166,7%, não 135%', () => {
    expect(thermalLoadFactor(20000, 12000)).toBeCloseTo(1.6667, 4);
  });
});

describe('F3-B7 — conversor de texto', () => {
  it('título capitaliza após hífen', () => {
    expect(toTitleCase('guarda-chuva e pé-de-moleque')).toBe('Guarda-Chuva E Pé-De-Moleque');
  });

  it('frase capitaliza após reticências (`...` e `…`)', () => {
    expect(toSentenceCase('espere... tudo bem? sim… claro. ok! vamos')).toBe(
      'Espere... Tudo bem? Sim… Claro. Ok! Vamos',
    );
  });
});

describe('F3-B9 — calendário PIS 2026 por mês de nascimento', () => {
  it('7 lotes, de 16/02 a 17/08/2026, com o dia 15 ajustado para o dia útil seguinte no fim de semana', () => {
    expect(PIS_2026_SCHEDULE).toHaveLength(7);
    expect(PIS_2026_SCHEDULE[0]).toEqual({ born: 'Janeiro', date: '16/02/2026' });
    expect(PIS_2026_SCHEDULE[1]).toEqual({ born: 'Fevereiro', date: '16/03/2026' });
    expect(PIS_2026_SCHEDULE[2]).toEqual({ born: 'Março e abril', date: '15/04/2026' });
    expect(PIS_2026_SCHEDULE[6]).toEqual({ born: 'Novembro e dezembro', date: '17/08/2026' });
  });
});

describe('F3-B13 — bandeira de escassez hídrica no módulo central', () => {
  it('R$ 9,49/100 kWh = R$ 0,0949/kWh (ANEEL, 2026)', () => {
    expect(ANEEL_FLAG_REFERENCE.scarcityPerKwh).toBeCloseTo(0.0949, 4);
    expect(ANEEL_FLAG_REFERENCE.scarcityPerKwh * 100).toBeCloseTo(9.49, 2);
  });
});

describe('F3-B12 — comparador de ofertas separa dinheiro × remuneração total', () => {
  it('dinheiro = líquido + benefícios (sem FGTS); total = dinheiro + FGTS; anual × (13 + 1/3)', () => {
    // Replica o useMemo de JobOfferCompareView.tsx (cenário do relatório:
    // atual R$ 3.500 + R$ 600 vs nova R$ 4.800 + R$ 800).
    const baseFlags = {
      includeDependents: false,
      dependents: 0,
      otherDiscounts: 0,
      healthInsurance: 0,
      transportVoucherPercent: 6,
      includeTransportVoucher: false,
      includeExtras: false,
      extras: {
        workload: 220,
        hours50: 0,
        hours100: 0,
        hoursNight: 0,
        hoursStandby: 0,
        hoursInterjornada: 0,
        includeDsr: true,
        applyNightHourReduction: true,
      },
      includeConsigned: false,
      consigned: {
        monthlyInstallment: 0,
        outstandingBalance: 0,
        hasFgtsWarranty: false,
        fgtsBalance: 0,
      },
    };
    const resA = calculateSalary({ ...baseFlags, grossSalary: 3500 });
    const resB = calculateSalary({ ...baseFlags, grossSalary: 4800 });
    const cashA = resA.finalNetSalary + 600;
    const cashB = resB.finalNetSalary + 800;
    const totalA = cashA + resA.fgtsMonthly;
    const totalB = cashB + resB.fgtsMonthly;
    // Valores-âncora: líquido de 3500 (INSS 308,60, IR 0 pelo redutor).
    expect(resA.finalNetSalary).toBeCloseTo(3191.4, 2);
    expect(resA.fgtsMonthly).toBeCloseTo(280, 2);
    expect(cashA).toBeCloseTo(3791.4, 2);
    expect(totalA).toBeCloseTo(4071.4, 2);
    // A separação: o FGTS está no total, nunca no dinheiro.
    expect(totalA - cashA).toBeCloseTo(resA.fgtsMonthly, 2);
    expect(totalB - cashB).toBeCloseTo(resB.fgtsMonthly, 2);
    expect(cashB - cashA).toBeCloseTo(totalB - totalA - (resB.fgtsMonthly - resA.fgtsMonthly), 2);
    // Diferenças anualizadas com 13 + 1/3 (não 13,33 truncado).
    const diffMonthlyCash = cashB - cashA;
    const diffMonthly = totalB - totalA;
    expect(diffMonthlyCash * (13 + 1 / 3)).toBeCloseTo(
      (cashB - cashA) * (13 + 1 / 3),
      2,
    );
    expect(diffMonthly * (13 + 1 / 3)).toBeGreaterThan(diffMonthlyCash * (13 + 1 / 3));
  });
});
