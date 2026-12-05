import { describe, it, expect } from 'vitest';
import {
  calculateIrpfSimulated,
  calculateSalary,
  calculateUnemploymentBenefit,
} from '../../services/taxService';
import { MINIMUM_WAGE } from '../../config/taxConstants';
import type { ConsignedInput, ExtrasInput, SalaryInput } from '../../types';
import { formatCurrency } from '../formatters';
import {
  buildCarFinancingSummaryText,
  buildFinancingShare,
  buildHomeFinancingShare,
  buildIrpfShare,
  buildMcmvShare,
  buildMinimumWageShare,
  buildPrint3DShare,
  buildUnemploymentShare,
  type McmvShareInput,
  type Print3DShareInput,
} from '../sharePhase1Misc';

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

const rowValue = (rows: [string, string][], label: string): string | undefined =>
  rows.find(([l]) => l === label)?.[1];

describe('H8 — salário mínimo reflete o salário digitado', () => {
  it('usuário digita R$ 3.000: texto e registro trazem o digitado, não o mínimo', () => {
    const result = calculateSalary(makeSalaryInput(3000));
    const { summaryText, simulation } = buildMinimumWageShare(3000, result);

    // Valores da tela para R$ 3.000 (amostra 11 do audit): líquido
    // R$ 2.751,40, INSS R$ 248,60, FGTS R$ 240,00.
    expect(summaryText).toContain(formatCurrency(3000));
    expect(summaryText).toContain(formatCurrency(2751.4));
    expect(summaryText).not.toContain(formatCurrency(1499.42));
    expect(simulation.gross).toBe(3000);
    expect(simulation.inss).toBeCloseTo(248.6, 2);
    expect(simulation.net).toBeCloseTo(2751.4, 2);
    expect(rowValue(simulation.rows, 'FGTS mensal (8%)')).toBe(formatCurrency(240));
  });

  it('salário digitado igual ao mínimo: texto idêntico ao antigo (fixo)', () => {
    const result = calculateSalary(makeSalaryInput(MINIMUM_WAGE));
    const { summaryText, simulation } = buildMinimumWageShare(MINIMUM_WAGE, result);

    expect(summaryText).toContain(formatCurrency(MINIMUM_WAGE));
    expect(summaryText).toContain(formatCurrency(1499.42));
    expect(simulation.gross).toBe(MINIMUM_WAGE);
    expect(simulation.net).toBeCloseTo(1499.42, 2);
  });
});

describe('H9 — seguro-desemprego inelegível não é registrado', () => {
  it('6 meses trabalhados, 1ª solicitação: sem simulação (fallback neutro)', () => {
    const result = calculateUnemploymentBenefit({
      salary1: 3500,
      salary2: 3500,
      salary3: 3500,
      monthsWorked: 6,
      requestNumber: 1,
    });

    expect(result.eligible).toBe(false);
    expect(buildUnemploymentShare(result)).toBeNull();
  });

  it('18 meses trabalhados, 1ª solicitação: registra 4 parcelas de R$ 2.416,66', () => {
    const result = calculateUnemploymentBenefit({
      salary1: 3500,
      salary2: 3500,
      salary3: 3500,
      monthsWorked: 18,
      requestNumber: 1,
    });

    const share = buildUnemploymentShare(result);
    expect(share).not.toBeNull();
    expect(share!.gross).toBeCloseTo(3500, 2);
    expect(share!.net).toBeCloseTo(9666.64, 2);
    expect(rowValue(share!.rows, 'Parcelas')).toContain('4 parcelas de');
    expect(rowValue(share!.rows, 'Parcelas')).toContain(formatCurrency(2416.66));
    expect(rowValue(share!.rows, 'Total do Benefício')).toBe(formatCurrency(9666.64));
  });
});

describe('H10 — IRPF simplificado explícito e sem imposto duplicado', () => {
  it('R$ 5.000, 0 dependentes: simplificado vence — desconto de R$ 607,20 explícito, sem INSS canônico', () => {
    const result = calculateIrpfSimulated({
      grossIncome: 5000,
      dependents: 0,
      alimony: 0,
      otherDeductions: 0,
      officialPension: 0,
    });

    expect(result.isSimplifiedBest).toBe(true);
    expect(result.appliedBase).toBeCloseTo(4392.8, 2);
    expect(result.taxValue).toBe(0);

    const { summaryText, simulation } = buildIrpfShare(result);

    expect(rowValue(simulation.rows, 'Regime aplicado')).toBe('Desconto Simplificado');
    expect(rowValue(simulation.rows, 'Desconto aplicado (simplificado)')).toBe(formatCurrency(607.2));
    expect(rowValue(simulation.rows, 'Base Aplicada')).toBe(formatCurrency(4392.8));
    // O INSS calculado (R$ 501,51) NÃO foi deduzido da base — não pode
    // aparecer como canônico ao lado dela (5.000 − 501,51 ≠ 4.392,80).
    expect(simulation.inss).toBeUndefined();
    expect(rowValue(simulation.rows, 'Dedução INSS')).toBeUndefined();
    // Sem duplicação do imposto: só o canônico IRRF existe.
    expect(rowValue(simulation.rows, 'Imposto de Renda Final')).toBeUndefined();
    expect(simulation.rows.filter(([label]) => /imposto/i.test(label))).toHaveLength(0);
    expect(simulation.irrf).toBe(0);
    expect(summaryText).toContain('Desconto Simplificado');
  });

  it('R$ 8.000, 2 dependentes, pensão R$ 500: legal vence — INSS deduzido e registrado', () => {
    const result = calculateIrpfSimulated({
      grossIncome: 8000,
      dependents: 2,
      alimony: 500,
      otherDeductions: 0,
      officialPension: 0,
    });

    expect(result.isSimplifiedBest).toBe(false);

    const { simulation } = buildIrpfShare(result);

    expect(rowValue(simulation.rows, 'Regime aplicado')).toBe('Deduções Legais');
    expect(rowValue(simulation.rows, 'Dedução INSS')).toBe(formatCurrency(result.inssDeduction));
    expect(simulation.inss).toBeCloseTo(result.inssDeduction, 2);
    expect(rowValue(simulation.rows, 'Imposto de Renda Final')).toBeUndefined();
    expect(simulation.irrf).toBeCloseTo(result.taxValue, 2);
  });

  it('R$ 6.000, 0 dependentes: redutor da Lei 15.270 aparece nas rows', () => {
    const result = calculateIrpfSimulated({
      grossIncome: 6000,
      dependents: 0,
      alimony: 0,
      otherDeductions: 0,
      officialPension: 0,
    });

    expect(result.redutor2026).toBeGreaterThan(0);
    const { simulation } = buildIrpfShare(result);
    expect(rowValue(simulation.rows, 'Redutor (Lei 15.270)')).toBe(
      formatCurrency(result.redutor2026),
    );
  });
});

const mcmvBase: McmvShareInput = {
  faixaLabel: 'Faixa 2 (R$ 2.850,01 a R$ 4.700)',
  n: 360,
  propertyValue: 220000,
  estimatedSubsidy: 28054,
  annualRate: 5,
  amortSystem: 'price',
  selectedFirstInstallment: 884.91,
  exceedsPropertyCap: false,
  maxPropertyCap: 264000,
  exceedsLtv: false,
  maxLtv: 0.8,
  maxFinanceableByLtv: 176000,
  minRequiredDownPayment: 0,
  exceedsIncomeLimit: false,
  incomeCommitmentPct: 25.3,
  maxAllowedInstallment: 1050,
  financed: 166946,
  priceTotal: 318566.14,
  sacTotal: 289714.64,
};

describe('H12 + M2 — MCMV desenquadrado com alertas, juros e economia', () => {
  it('imóvel R$ 300.000 acima do teto: 3 alertas no texto e nas rows', () => {
    const input: McmvShareInput = {
      ...mcmvBase,
      propertyValue: 300000,
      estimatedSubsidy: 0,
      selectedFirstInstallment: 1457.65,
      exceedsPropertyCap: true,
      exceedsLtv: true,
      minRequiredDownPayment: 60000,
      maxFinanceableByLtv: 240000,
      exceedsIncomeLimit: true,
      incomeCommitmentPct: 41.6,
      financed: 275000,
      priceTotal: 1457.65 * 360,
      sacTotal: 490000,
    };

    const { summaryText, rows } = buildMcmvShare(input);

    expect(summaryText).toContain(formatCurrency(0));
    expect(summaryText).toContain('Teto do imóvel ultrapassado');
    expect(summaryText).toContain(formatCurrency(264000));
    expect(summaryText).toContain(formatCurrency(60000));
    // Mesmo formato da tela (toFixed(1), ponto decimal).
    expect(summaryText).toContain('41.6%');
    expect(rowValue(rows, 'Alerta: teto do imóvel ultrapassado')).toContain(
      formatCurrency(264000),
    );
    expect(rowValue(rows, 'Alerta: entrada mínima')).toContain(formatCurrency(60000));
    expect(rowValue(rows, 'Alerta: renda comprometida')).toContain('41.6%');
    expect(rowValue(rows, 'Alerta: renda comprometida')).toContain(formatCurrency(1050));
  });

  it('cenário enquadrado: nenhum alerta, mas juros totais e economia presentes', () => {
    const { summaryText, rows } = buildMcmvShare(mcmvBase);

    expect(rows.filter(([label]) => label.startsWith('Alerta:'))).toHaveLength(0);
    expect(summaryText).not.toContain('ultrapassado');
    expect(rowValue(rows, 'Juros totais (Price)')).toBe(
      formatCurrency(318566.14 - 166946),
    );
    expect(rowValue(rows, 'Juros totais (SAC)')).toBe(
      formatCurrency(289714.64 - 166946),
    );
    expect(rowValue(rows, 'Economia no SAC')).toBe(formatCurrency(28851.5));
    expect(summaryText).toContain(`Economia no SAC: ${formatCurrency(28851.5)}`);
  });
});

const print3DBase: Print3DShareInput = {
  quantity: 1,
  partWeightGrams: 85,
  printHours: 4,
  printMinutes: 30,
  discountPercent: 0,
  totalProductionCost: 37.319,
  suggestedPrice: 82.931,
  originalSuggestedPrice: 82.931,
  netProfitValue: 29.026,
  realNetMarginPct: 35.0,
};

describe('D18 — impressão 3D com lote, quantidade e desconto', () => {
  it('10 unidades: totais ×10 com unitário entre parênteses e quantidade explícita', () => {
    const { summaryText, rows } = buildPrint3DShare({ ...print3DBase, quantity: 10 });

    expect(rowValue(rows, 'Quantidade')).toBe('10 un.');
    expect(rowValue(rows, 'Custo de produção')).toBe(
      `${formatCurrency(373.19)} (${formatCurrency(37.319)}/un.)`,
    );
    expect(rowValue(rows, 'Preço de venda sugerido')).toBe(
      `${formatCurrency(829.31)} (${formatCurrency(82.931)}/un.)`,
    );
    expect(rowValue(rows, 'Lucro real')).toContain(formatCurrency(290.26));
    expect(rowValue(rows, 'Lucro real')).toContain(`${formatCurrency(29.026)}/un.`);
    expect(summaryText).toContain('10 un.');
    expect(summaryText).toContain(formatCurrency(373.19));
    expect(summaryText).toContain(formatCurrency(829.31));
    expect(summaryText).toContain(formatCurrency(290.26));
  });

  it('1 unidade sem desconto: texto idêntico ao antigo (unitários)', () => {
    const { summaryText, rows } = buildPrint3DShare(print3DBase);

    expect(rowValue(rows, 'Quantidade')).toBeUndefined();
    expect(rowValue(rows, 'Custo de produção')).toBe(formatCurrency(37.319));
    expect(rowValue(rows, 'Preço de venda sugerido')).toBe(formatCurrency(82.931));
    expect(summaryText).toContain(`Custo ${formatCurrency(37.319)}`);
    expect(summaryText).not.toContain('un.');
  });

  it('desconto de 10%: desconto e preço sem desconto informados', () => {
    const { summaryText, rows } = buildPrint3DShare({
      ...print3DBase,
      discountPercent: 10,
      suggestedPrice: 74.64,
      netProfitValue: 22.39,
      realNetMarginPct: 30.0,
    });

    expect(rowValue(rows, 'Desconto aplicado')).toContain('10% OFF');
    expect(rowValue(rows, 'Desconto aplicado')).toContain(formatCurrency(82.931));
    expect(summaryText).toContain('Desconto: 10% OFF');
    expect(summaryText).toContain(formatCurrency(82.931));
  });
});

describe('M2 — financiamentos com juros totais e economia', () => {
  it('Price/SAC R$ 80.000, 11,5% a.a., 48x: juros e economia nas rows e no resumo', () => {
    const { summaryText, rows } = buildFinancingShare(
      80000,
      11.5,
      48,
      {
        priceInstallment: 2065.12,
        priceTotal: 99125.57,
        priceInterest: 19125.57,
        sacFirst: 2395.66,
        sacTotal: 97860.44,
        sacInterest: 17860.44,
        savingsSac: 1265.13,
      },
    );

    expect(rowValue(rows, 'Juros totais (Price)')).toBe(formatCurrency(19125.57));
    expect(rowValue(rows, 'Juros totais (SAC)')).toBe(formatCurrency(17860.44));
    expect(rowValue(rows, 'Economia escolhendo SAC')).toBe(formatCurrency(1265.13));
    expect(summaryText).toContain(`Juros Totais Price: ${formatCurrency(19125.57)}`);
    expect(summaryText).toContain(`Juros Totais SAC: ${formatCurrency(17860.44)}`);
    expect(summaryText).toContain(`Economia no SAC: ${formatCurrency(1265.13)}`);
  });

  it('imobiliário R$ 350.000, 360x: juros totais e economia no SAC', () => {
    const { summaryText, rows } = buildHomeFinancingShare(350000, 70000, {
      n: 360,
      financed: 280000,
      sacFirst: 3117.22,
      sacLast: 784.28,
      priceInstallment: 2462.62,
      sacTotal: 702269.57,
      priceTotal: 886543.36,
    });

    expect(rowValue(rows, 'Juros totais (SAC)')).toBe(formatCurrency(422269.57));
    expect(rowValue(rows, 'Juros totais (Price)')).toBe(formatCurrency(606543.36));
    expect(rowValue(rows, 'Economia no SAC')).toBe(formatCurrency(886543.36 - 702269.57));
    expect(summaryText).toContain(`Juros Totais SAC: ${formatCurrency(422269.57)}`);
    expect(summaryText).toContain(`Economia no SAC: ${formatCurrency(886543.36 - 702269.57)}`);
  });

  it('veículo: resumo inline passa a trazer os juros totais', () => {
    const summaryText = buildCarFinancingSummaryText(75000, 20000, 48, 1500, 72000, 17000);

    expect(summaryText).toContain(`Juros Totais: ${formatCurrency(17000)}`);
    expect(summaryText).toContain(formatCurrency(72000));
  });
});
