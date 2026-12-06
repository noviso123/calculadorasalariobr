// Fase 4 — Benefícios e finanças (M1–M4, F2-B1–B8, M16).
// Auditoria completa 2026-12-06 (~/workspace/calc-full-audit/).
// Um teste por achado, com os cenários do relatório.
import { describe, expect, it } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  PIS_PROPORTIONAL_TABLE_2026,
  calculateFgts,
  calculatePisPasep,
  calculateSimplesMonthlyDas,
  calculateUnemploymentBenefit,
  getPisProportionalValue,
} from '../taxService';
import {
  nominalMonthlyRate,
  priceInstallment,
  regressiveIncomeTaxRateByMonths,
  sacFirstInstallment,
  sacLastInstallment,
} from '../financingMath';
import {
  CONSIGNED_PORTABILITY_MODALITIES,
  analyzeConsignedPortability,
  calcPriceInstallment,
  impliedBalanceByPriceInstallment,
} from '../consignedPortabilityRules';

const ROOT_DIR = path.resolve(process.cwd());
const readView = (file: string) => fs.readFileSync(path.join(ROOT_DIR, 'src/components/views', file), 'utf-8');

describe('M1 — PIS/PASEP: tabela proporcional oficial em reais inteiros (Res. CODEFAT/MTE nº 1.032/2025)', () => {
  it('tabela oficial: 136/271/406/541/675/811/946/1081/1216/1351/1486/1621', () => {
    expect(PIS_PROPORTIONAL_TABLE_2026).toEqual([
      136, 271, 406, 541, 675, 811, 946, 1081, 1216, 1351, 1486, 1621,
    ]);
  });

  it('6 meses → R$ 811,00 (antes: R$ 810,50 da fração (1621/12)×m)', () => {
    expect(getPisProportionalValue(6, 1621)).toBe(811);
    const result = calculatePisPasep({
      averageMonthlySalary: 2200,
      monthsWorkedInBaseYear: 6,
      yearsRegistered: 6,
      employerReportedEsocial: true,
      birthMonth: 5,
    });
    expect(result.eligible).toBe(true);
    expect(result.benefitValue).toBe(811);
  });

  it('a tabela inteira passa pelo motor (1 a 12 meses)', () => {
    for (let m = 1; m <= 12; m++) {
      const result = calculatePisPasep({
        averageMonthlySalary: 2200,
        monthsWorkedInBaseYear: m,
        yearsRegistered: 6,
        employerReportedEsocial: true,
        birthMonth: 5,
      });
      expect(result.benefitValue).toBe(PIS_PROPORTIONAL_TABLE_2026[m - 1]);
    }
  });

  it('5 meses → R$ 675,00 (o site superestimava em R$ 0,42: 675,42)', () => {
    expect(getPisProportionalValue(5, 1621)).toBe(675);
  });
});

describe('F2-B1 — PIS: limite de renda R$ 2.765,93 (Res. CODEFAT 1.032/2025)', () => {
  const base = {
    monthsWorkedInBaseYear: 12,
    yearsRegistered: 6,
    employerReportedEsocial: true,
    birthMonth: 6,
  };

  it('renda exatamente no limite (R$ 2.765,93) é elegível', () => {
    const result = calculatePisPasep({ ...base, averageMonthlySalary: 2765.93 });
    expect(result.eligible).toBe(true);
    expect(result.benefitValue).toBe(1621);
  });

  it('R$ 2.765,94 (um centavo acima) é inelegível', () => {
    const result = calculatePisPasep({ ...base, averageMonthlySalary: 2765.94 });
    expect(result.eligible).toBe(false);
    expect(result.benefitValue).toBe(0);
  });

  it('o limite antigo (R$ 2.766,00) já é inelegível', () => {
    const result = calculatePisPasep({ ...base, averageMonthlySalary: 2766.0 });
    expect(result.eligible).toBe(false);
  });
});

describe('M2 — Financiamento e MCMV: taxa mensal nominal/12 (convenção Caixa)', () => {
  it('taxa mensal nominal: 10,5% a.a. → 0,875% a.m. (não 0,839% da conversão efetiva)', () => {
    expect(nominalMonthlyRate(10.5)).toBeCloseTo(0.00875, 10);
    expect(nominalMonthlyRate(5)).toBeCloseTo(0.05 / 12, 10);
  });

  it('Price 280k / 360m / 10,5% → R$ 2.561,27 (antes: R$ 2.462,62)', () => {
    const installment = priceInstallment(280000, nominalMonthlyRate(10.5), 360);
    expect(installment).toBeCloseTo(2561.27, 2);
    expect(installment * 360).toBeCloseTo(922057.2, 1);
  });

  it('SAC 280k / 360m / 10,5% nominal: 1ª R$ 3.227,78, última R$ 784,58', () => {
    const i = nominalMonthlyRate(10.5);
    expect(sacFirstInstallment(280000, i, 360)).toBeCloseTo(3227.78, 2);
    expect(sacLastInstallment(280000, i, 360)).toBeCloseTo(784.58, 2);
  });

  it('MCMV cenário-padrão (renda 3.500, imóvel 220 mil, entrada 25 mil, subsídio 6.833, 360x Price a 5% nominal): parcela R$ 1.010,12', () => {
    const financed = 220000 - 25000 - 6833;
    const installment = priceInstallment(financed, nominalMonthlyRate(5), 360);
    expect(installment).toBeCloseTo(1010.12, 2);
    expect(installment).toBeGreaterThan(3500 * 0.25);
  });
});

describe('M3 — Seguro-desemprego: a carência conta só o período recente', () => {
  it('1ª solicitação: 12 meses nos 36m mas só 6 nos últimos 18m → inelegível', () => {
    const result = calculateUnemploymentBenefit({
      salary1: 3000,
      salary2: 3000,
      salary3: 3000,
      monthsWorked: 12,
      monthsWorkedRecent: 6,
      requestNumber: 1,
    });
    expect(result.eligible).toBe(false);
    expect(result.parcelsCount).toBe(0);
    expect(result.reasonMessage).toContain('últimos 18 meses');
  });

  it('1ª solicitação: 24 meses nos 36m e 12 nos últimos 18m → elegível com 5 parcelas', () => {
    const result = calculateUnemploymentBenefit({
      salary1: 3000,
      salary2: 3000,
      salary3: 3000,
      monthsWorked: 24,
      monthsWorkedRecent: 12,
      requestNumber: 1,
    });
    expect(result.eligible).toBe(true);
    expect(result.parcelsCount).toBe(5);
  });

  it('2ª solicitação: 12 meses nos 36m mas 8 nos últimos 12m → inelegível', () => {
    const result = calculateUnemploymentBenefit({
      salary1: 3000,
      salary2: 3000,
      salary3: 3000,
      monthsWorked: 12,
      monthsWorkedRecent: 8,
      requestNumber: 2,
    });
    expect(result.eligible).toBe(false);
  });

  it('3ª+ solicitação: 12 meses nos 36m e 6 imediatamente anteriores → elegível com 4 parcelas', () => {
    const result = calculateUnemploymentBenefit({
      salary1: 3000,
      salary2: 3000,
      salary3: 3000,
      monthsWorked: 12,
      monthsWorkedRecent: 6,
      requestNumber: 3,
    });
    expect(result.eligible).toBe(true);
    expect(result.parcelsCount).toBe(4);
  });

  it('sem monthsWorkedRecent, a carência usa monthsWorked (compat. com o comportamento anterior)', () => {
    const result = calculateUnemploymentBenefit({
      salary1: 3000,
      salary2: 3000,
      salary3: 3000,
      monthsWorked: 12,
      requestNumber: 1,
    });
    expect(result.eligible).toBe(true);
    expect(result.parcelsCount).toBe(4);
  });
});

describe('M4 — Criador: DAS do Simples Nacional, Anexo III progressivo (LC 123/2006)', () => {
  it('R$ 40.000/mês → DAS R$ 3.930,00 (antes: R$ 2.400,00 do fixo 6%)', () => {
    const { das, effectiveRatePct } = calculateSimplesMonthlyDas(40000);
    expect(effectiveRatePct).toBeCloseTo(9.825, 3);
    expect(das).toBe(3930);
  });

  it('R$ 30.000/mês → DAS R$ 2.580,00; R$ 20.000/mês → DAS R$ 1.460,00', () => {
    expect(calculateSimplesMonthlyDas(30000).das).toBe(2580);
    expect(calculateSimplesMonthlyDas(20000).das).toBe(1460);
  });

  it('cenário-padrão (R$ 7.659,19/mês, R$ 91,9 mil/ano): 6% continua certo → DAS R$ 459,55', () => {
    const { das, effectiveRatePct } = calculateSimplesMonthlyDas(7659.19);
    expect(effectiveRatePct).toBe(6);
    expect(das).toBe(459.55);
  });

  it('fronteira dos R$ 180 mil/ano: R$ 15.000/mês paga 6%; R$ 16.000/mês já entra na 2ª faixa (efetiva 6,325%)', () => {
    expect(calculateSimplesMonthlyDas(15000).das).toBe(900);
    expect(calculateSimplesMonthlyDas(15000).effectiveRatePct).toBe(6);
    const second = calculateSimplesMonthlyDas(16000);
    expect(second.effectiveRatePct).toBeCloseTo(6.325, 3);
    expect(second.das).toBe(1012);
  });
});

describe('F2-B2 — Portabilidade: IOF/custos não são juros', () => {
  it('custos extras de R$ 500,00 não entram em "juros depois" (antes: +R$ 500,00)', () => {
    const analysis = analyzeConsignedPortability({
      modality: 'clt',
      outstandingBalance: 18000,
      currentInstallment: 690,
      remainingMonths: 42,
      currentRate: 2.65,
      newRate: 1.79,
      newMonths: 42,
      extraCosts: 500,
      netSalary: 3500,
    });
    expect(analysis).not.toBeNull();
    // Financiado = 18.000 + 500 = 18.500; Price @1,79% a.m. 42m = 630,36.
    expect(analysis!.financedPrincipal).toBe(18500);
    expect(analysis!.newInstallment).toBeCloseTo(630.36, 2);
    expect(analysis!.newTotalPayable).toBeCloseTo(26475.0, 1);
    // Juros depois = total − financiado (18.500), não − saldo (18.000).
    expect(analysis!.newInterestTotal).toBeCloseTo(7975.0, 1);
    expect(analysis!.extraCosts).toBe(500);
  });

  it('sem custos extras, "juros depois" é total − saldo devedor', () => {
    const analysis = analyzeConsignedPortability({
      modality: 'clt',
      outstandingBalance: 18000,
      currentInstallment: 690,
      remainingMonths: 42,
      currentRate: 2.65,
      newRate: 1.79,
      newMonths: 42,
      extraCosts: 0,
      netSalary: 3500,
    });
    expect(analysis!.newInterestTotal).toBeCloseTo(analysis!.newTotalPayable - 18000, 2);
  });
});

describe('F2-B3 — Portabilidade: taxa atual estima o saldo devedor (Price inversa)', () => {
  it('parcela R$ 690 @2,65% a.m. em 42m corresponde a saldo ~R$ 17.357,59', () => {
    expect(impliedBalanceByPriceInstallment(690, 2.65, 42)).toBeCloseTo(17357.59, 2);
  });

  it('ida e volta: o saldo implícito reproduz a parcela informada', () => {
    const balance = impliedBalanceByPriceInstallment(690, 2.65, 42);
    expect(calcPriceInstallment(balance, 2.65, 42)).toBeCloseTo(690, 2);
  });

  it('a análise expõe o saldo implícito quando a taxa atual é informada, e 0 quando não é', () => {
    const withRate = analyzeConsignedPortability({
      modality: 'inss',
      outstandingBalance: 18000,
      currentInstallment: 690,
      remainingMonths: 42,
      currentRate: 2.65,
      newRate: 1.79,
      newMonths: 42,
      extraCosts: 0,
      netSalary: 3500,
    });
    expect(withRate!.impliedBalanceByRate).toBeCloseTo(17357.59, 2);
    const withoutRate = analyzeConsignedPortability({
      modality: 'inss',
      outstandingBalance: 18000,
      currentInstallment: 690,
      remainingMonths: 42,
      currentRate: 0,
      newRate: 1.79,
      newMonths: 42,
      extraCosts: 0,
      netSalary: 3500,
    });
    expect(withoutRate!.impliedBalanceByRate).toBe(0);
  });
});

describe('F2-B4 — Portabilidade: margem total por modalidade', () => {
  it('INSS: 45% total (35% empréstimo + 5% cartão + 5% cartão benefício)', () => {
    expect(CONSIGNED_PORTABILITY_MODALITIES.inss.totalMarginPercent).toBe(45);
    expect(CONSIGNED_PORTABILITY_MODALITIES.inss.loanMarginPercent).toBe(35);
  });

  it('CLT: 40% total (35% empréstimo + 5% cartão)', () => {
    expect(CONSIGNED_PORTABILITY_MODALITIES.clt.totalMarginPercent).toBe(40);
    expect(CONSIGNED_PORTABILITY_MODALITIES.clt.loanMarginPercent).toBe(35);
  });

  it('Servidor federal: 45% total (35% + 5% + 5%, Lei 14.509/2022)', () => {
    expect(CONSIGNED_PORTABILITY_MODALITIES.servidor.totalMarginPercent).toBe(45);
    expect(CONSIGNED_PORTABILITY_MODALITIES.servidor.loanMarginPercent).toBe(35);
  });
});

describe('F2-B7 — Portabilidade: taxa de referência do INSS (Res. CNPS/MPS nº 1.368/2025)', () => {
  it('INSS: taxa de referência 1,85% a.m. (teto do CNPS; o 1,66% era da Res. 1.365/2024, revogada)', () => {
    expect(CONSIGNED_PORTABILITY_MODALITIES.inss.typicalRate).toBe(1.85);
  });
});

describe('F2-B5 — FGTS: destaque da tabela é a faixa do saldo atual', () => {
  it('saldo atual R$ 5.000 (faixa até R$ 5.000) com saldo projetado R$ 25.203,57 (faixa acima de R$ 20.000)', () => {
    const result = calculateFgts({
      grossSalary: 10000,
      currentBalance: 5000,
      months: 24,
      annualInterestPercent: 3.5,
    });
    expect(result.projectedBalance).toBeCloseTo(25203.57, 2);
    expect(result.birthdayBracketLabelCurrent).toBe('De R$ 1.000,01 até R$ 5.000,00');
    expect(result.birthdayBracketLabel).toBe('Acima de R$ 20.000,00');
    expect(result.birthdayBracketLabelCurrent).not.toBe(result.birthdayBracketLabel);
  });

  it('quando atual e projetado estão na mesma faixa, os dois rótulos coincidem', () => {
    const result = calculateFgts({
      grossSalary: 1621,
      currentBalance: 400,
      months: 0,
      annualInterestPercent: 3,
    });
    expect(result.birthdayBracketLabelCurrent).toBe('Até R$ 500,00');
    expect(result.birthdayBracketLabel).toBe('Até R$ 500,00');
  });
});

describe('F2-B8 — Aposentadoria: referência EC 103/2019 na tela', () => {
  it('RetirementView cita idades mínimas 62/65, pontos 93/103 e pedágios 50%/100%', () => {
    const source = readView('RetirementView.tsx');
    expect(source).toContain('EC nº 103/2019');
    expect(source).toContain('62 anos');
    expect(source).toContain('65 anos');
    expect(source).toContain('93 pontos');
    expect(source).toContain('103 pontos');
    expect(source).toContain('Pedágio 50%');
    expect(source).toContain('Pedágio 100%');
    expect(source).toContain('20 anos de contribuição');
  });
});

describe('M16 — Renda fixa: IR regressivo por faixas de meses', () => {
  it('faixas por meses: ≤6m 22,5%; ≤12m 20%; ≤24m 17,5%; acima 15%', () => {
    expect(regressiveIncomeTaxRateByMonths(6)).toBe(0.225);
    expect(regressiveIncomeTaxRateByMonths(12)).toBe(0.2);
    expect(regressiveIncomeTaxRateByMonths(24)).toBe(0.175);
    expect(regressiveIncomeTaxRateByMonths(25)).toBe(0.15);
    expect(regressiveIncomeTaxRateByMonths(36)).toBe(0.15);
  });

  it('12 meses → 20% (não 17,5%): R$ 10.000 a CDI 11,15% → líquido R$ 10.892,00', () => {
    const irRate = regressiveIncomeTaxRateByMonths(12);
    expect(irRate).toBe(0.2);
    const grossProfit = 10000 * 0.1115;
    const netFinal = 10000 + grossProfit * (1 - irRate);
    expect(netFinal).toBeCloseTo(10892.0, 2);
  });

  it('6 meses → 22,5% (borda inferior preservada)', () => {
    expect(regressiveIncomeTaxRateByMonths(1)).toBe(0.225);
    expect(regressiveIncomeTaxRateByMonths(6)).toBe(0.225);
    expect(regressiveIncomeTaxRateByMonths(7)).toBe(0.2);
  });
});

describe('M2 — declaração da convenção nominal nas telas', () => {
  it('HomeFinancingView e McmvSimulatorView declaram "taxa nominal" (convenção Caixa)', () => {
    expect(readView('HomeFinancingView.tsx')).toContain('nominal');
    expect(readView('HomeFinancingView.tsx')).toContain('convenção Caixa');
    expect(readView('McmvSimulatorView.tsx')).toContain('Taxa Nominal');
    expect(readView('McmvSimulatorView.tsx')).toContain('convenção Caixa');
  });
});
