import { describe, it, expect } from 'vitest';
import { buildShareMessage } from '../../components/Shared';
import {
  calculateIrpfSimulated,
  calculateSalary,
} from '../../services/taxService';
import { ACTIVE_YEAR, MINIMUM_WAGE } from '../../config/taxConstants';
import type { ConsignedInput, ExtrasInput, SalaryInput } from '../../types';
import { formatCurrency } from '../formatters';
import {
  buildCarFinancingSummaryText,
  buildFinancingShare,
  buildHomeFinancingShare,
  buildIrpfShare,
  buildMcmvShare,
  buildMinimumWageShare,
  buildNetSalaryBandSummaryText,
  buildNoticePeriodSummaryText,
  buildPrint3DShare,
  buildRetirementSummaryText,
  buildReverseSalarySummaryText,
  buildWorkSchedule6x1SummaryText,
  type McmvShareInput,
  type Print3DShareInput,
} from '../sharePhase1Misc';

/**
 * Fase 4 (M3/M5/M6/I12 + baixos) — texto e testes dos botões
 * "Copiar Resumo" / "Compartilhar no WhatsApp" (Worker 2: IRPF,
 * seguro-desemprego, salário mínimo, aposentadoria, aviso prévio,
 * salário anual, escala 6x1, MCMV, impressão 3D e financiamentos).
 *
 * Regras cobertas aqui: ano-base no resumo (M3/I12), uma informação
 * por linha nas 5 views de bullet único (M3), rótulos que induziam a
 * erro (M5), avisos da tela no resumo (M6) e `->` → `→` (baixo).
 */

const BRL = (v: number): string => formatCurrency(v);
const URL = 'https://calculadorasalariobr.vercel.app/teste';

/** Bullets (`• ...`) da mensagem, na ordem. */
const bullets = (message: string): string[] =>
  message.split('\n').filter((line) => line.startsWith('• '));

const rowValue = (rows: [string, string][], label: string): string | undefined =>
  rows.find(([l]) => l === label)?.[1];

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

describe('M3 — ano-base nos resumos alterados', () => {
  it('salário mínimo: ano na primeira linha', () => {
    const result = calculateSalary(makeSalaryInput(3000));
    const { summaryText } = buildMinimumWageShare(3000, result);
    expect(summaryText.split('\n')[0]).toContain(String(ACTIVE_YEAR));
  });

  it('impressão 3D: ano na primeira linha, com e sem nome da peça', () => {
    const base: Print3DShareInput = {
      quantity: 1,
      partWeightGrams: 85,
      printHours: 4,
      printMinutes: 30,
      discountPercent: 0,
      totalProductionCost: 37.32,
      suggestedPrice: 82.93,
      originalSuggestedPrice: 82.93,
      netProfitValue: 29.03,
      realNetMarginPct: 35,
    };
    expect(buildPrint3DShare(base).summaryText).toContain(String(ACTIVE_YEAR));
    expect(
      buildPrint3DShare({ ...base, itemName: 'Suporte de Celular Articulado' }).summaryText,
    ).toContain(String(ACTIVE_YEAR));
  });

  it('financiamentos: ano na primeira linha (Price/SAC, imobiliário e veículo)', () => {
    const { summaryText } = buildFinancingShare(80000, 11.5, 48, {
      priceInstallment: 2065.12,
      priceTotal: 99125.57,
      priceInterest: 19125.57,
      sacFirst: 2395.66,
      sacTotal: 97860.44,
      sacInterest: 17860.44,
      savingsSac: 1265.13,
    });
    expect(summaryText.split('\n')[0]).toContain(String(ACTIVE_YEAR));

    const home = buildHomeFinancingShare(350000, 70000, {
      n: 360,
      financed: 280000,
      sacFirst: 3117.22,
      sacLast: 784.28,
      priceInstallment: 2462.62,
      sacTotal: 702269.57,
      priceTotal: 886543.36,
    });
    expect(home.summaryText.split('\n')[0]).toContain(String(ACTIVE_YEAR));

    expect(buildCarFinancingSummaryText(75000, 20000, 48, 1500, 72000, 17000)).toContain(
      String(ACTIVE_YEAR),
    );
  });

  it('escala 6x1: ano na primeira linha', () => {
    const summaryText = buildWorkSchedule6x1SummaryText(
      '5x2 — 40h semanais (8h/dia)',
      10,
      3000,
      40,
      2,
      4000,
      3000,
    );
    expect(summaryText.split('\n')[0]).toContain(String(ACTIVE_YEAR));
  });

  it('IRPF: ano continua no resumo (não regrediu)', () => {
    const result = calculateIrpfSimulated({
      grossIncome: 6000,
      dependents: 0,
      alimony: 0,
      otherDeductions: 0,
      officialPension: 0,
    });
    expect(buildIrpfShare(result).summaryText).toContain(String(ACTIVE_YEAR));
  });
});

describe('M3 — 5 views de bullet único: uma informação por linha', () => {
  it('salário mínimo: 3 linhas, cada uma vira um bullet', () => {
    const result = calculateSalary(makeSalaryInput(3000));
    const { summaryText } = buildMinimumWageShare(3000, result);
    const lines = summaryText.split('\n');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toContain(BRL(3000));
    expect(lines[1]).toBe(`INSS: ${BRL(248.6)}`);
    expect(lines[2]).toBe(`Líquido: ${BRL(2751.4)}`);
    expect(bullets(buildShareMessage(summaryText, URL))).toHaveLength(3);
  });

  it('salário mínimo igual ao piso: 3 linhas com os valores do mínimo', () => {
    const result = calculateSalary(makeSalaryInput(MINIMUM_WAGE));
    const { summaryText } = buildMinimumWageShare(MINIMUM_WAGE, result);
    expect(summaryText.split('\n')).toHaveLength(3);
    expect(summaryText).toContain(BRL(MINIMUM_WAGE));
    expect(summaryText).toContain(BRL(1499.42));
  });

  it('faixa salarial: 4 linhas (bruto, INSS, IRRF, líquido)', () => {
    const summaryText = buildNetSalaryBandSummaryText(3000, 248.6, 0, 2751.4);
    const lines = summaryText.split('\n');
    expect(lines).toHaveLength(4);
    expect(lines[0]).toContain(BRL(3000));
    expect(lines[0]).toContain(String(ACTIVE_YEAR));
    expect(lines[1]).toBe(`INSS: ${BRL(248.6)}`);
    expect(lines[2]).toBe(`IRRF: ${BRL(0)}`);
    expect(lines[3]).toBe(`Líquido: ${BRL(2751.4)}`);
    expect(bullets(buildShareMessage(summaryText, URL))).toEqual([
      `• Salário bruto de ${BRL(3000)} em ${ACTIVE_YEAR}`,
      `• INSS: ${BRL(248.6)}`,
      `• IRRF: ${BRL(0)}`,
      `• Líquido: ${BRL(2751.4)}`,
    ]);
  });

  it('aviso prévio: 3 linhas (dias, salário, valor)', () => {
    const summaryText = buildNoticePeriodSummaryText(36, 2, 3000, 3600, 'indenizado');
    const lines = summaryText.split('\n');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toContain('36 dias');
    expect(lines[0]).toContain('2 anos de casa');
    expect(lines[1]).toBe(`Salário: ${BRL(3000)}`);
    expect(lines[2]).toBe(`Valor do aviso: ${BRL(3600)} (indenizado)`);
    expect(bullets(buildShareMessage(summaryText, URL))).toHaveLength(3);
  });

  it('aviso prévio: 1 ano de casa usa o singular e o tipo trabalhado aparece', () => {
    const summaryText = buildNoticePeriodSummaryText(33, 1, 5000, 5500, 'trabalhado');
    expect(summaryText).toContain('1 ano de casa');
    expect(summaryText).not.toContain('1 anos de casa');
    expect(summaryText).toContain('(trabalhado)');
  });

  it('aposentadoria: 3 linhas (mensal, bruto, 12 meses)', () => {
    const summaryText = buildRetirementSummaryText(3000, 248.6);
    const lines = summaryText.split('\n');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe(`Contribuição mensal ao INSS em ${ACTIVE_YEAR}: ${BRL(248.6)}`);
    expect(lines[1]).toBe(`Salário bruto: ${BRL(3000)}`);
    expect(lines[2]).toBe(`Contribuição em 12 meses: ${BRL(2983.2)}`);
    expect(bullets(buildShareMessage(summaryText, URL))).toHaveLength(3);
  });

  it('salário bruto reverso: 4 linhas (bruto, líquido desejado, INSS, IRRF)', () => {
    const summaryText = buildReverseSalarySummaryText(4500, 5000, 501.51, 0);
    const lines = summaryText.split('\n');
    expect(lines).toHaveLength(4);
    expect(lines[0]).toBe(`Salário bruto necessário em ${ACTIVE_YEAR}: ${BRL(5000)}`);
    expect(lines[1]).toBe(`Líquido desejado: ${BRL(4500)}`);
    expect(lines[2]).toBe(`INSS: ${BRL(501.51)}`);
    expect(lines[3]).toBe(`IRRF: ${BRL(0)}`);
    expect(bullets(buildShareMessage(summaryText, URL))).toHaveLength(4);
  });
});

describe('M3 — impressão 3D: nome da peça no lugar de "Peça"', () => {
  const base: Print3DShareInput = {
    quantity: 1,
    partWeightGrams: 48,
    printHours: 2,
    printMinutes: 15,
    discountPercent: 0,
    totalProductionCost: 12.34,
    suggestedPrice: 27.41,
    originalSuggestedPrice: 27.41,
    netProfitValue: 9.59,
    realNetMarginPct: 35,
  };

  it('com nome do preset: resumo e row usam o nome da peça', () => {
    const { summaryText, rows } = buildPrint3DShare({
      ...base,
      itemName: 'Suporte de Celular Articulado',
    });
    expect(summaryText.split('\n')[0]).toContain('Suporte de Celular Articulado');
    expect(summaryText).not.toContain('Peça');
    expect(rowValue(rows, 'Suporte de Celular Articulado')).toBe('48g | 2h15m');
    expect(rowValue(rows, 'Peça')).toBeUndefined();
  });

  it('sem nome: rótulo "Impressão 3D" no resumo e na row', () => {
    const { summaryText, rows } = buildPrint3DShare(base);
    expect(summaryText.split('\n')[0]).toContain('Impressão 3D');
    expect(rowValue(rows, 'Impressão 3D')).toBe('48g | 2h15m');
    expect(rowValue(rows, 'Peça')).toBeUndefined();
  });

  it('nome só com espaços também cai no rótulo "Impressão 3D"', () => {
    const { summaryText } = buildPrint3DShare({ ...base, itemName: '   ' });
    expect(summaryText.split('\n')[0]).toContain('Impressão 3D');
  });

  it('a row traz os minutos (antes "48g | 2h" perdia os 15 min)', () => {
    const { rows } = buildPrint3DShare({ ...base, itemName: 'Suporte de Celular Articulado' });
    expect(rowValue(rows, 'Suporte de Celular Articulado')).toContain('2h15m');
  });

  it('H11 preservado: "(85g | 4h30m)" continua num bullet único', () => {
    const { summaryText } = buildPrint3DShare({
      quantity: 1,
      partWeightGrams: 85,
      printHours: 4,
      printMinutes: 30,
      discountPercent: 0,
      totalProductionCost: 37.32,
      suggestedPrice: 82.93,
      originalSuggestedPrice: 82.93,
      netProfitValue: 29.03,
      realNetMarginPct: 35,
    });
    expect(summaryText.split('\n')).toHaveLength(3);
    expect(bullets(buildShareMessage(summaryText, URL))).toEqual([
      `• Impressão 3D (${ACTIVE_YEAR}, 85g | 4h30m): Custo ${BRL(37.32)}`,
      `• Venda Sugerida: ${BRL(82.93)}`,
      `• Lucro Real: ${BRL(29.03)} (35.0%)`,
    ]);
  });
});

describe('M5 — rótulos que induziam a erro', () => {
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

  it('MCMV: "Subsídio Est." vira "Subsídio Estimado" (igual à tela e às rows)', () => {
    const { summaryText, rows } = buildMcmvShare(mcmvBase);
    expect(summaryText).toContain(`Subsídio Estimado: ${BRL(28054)}`);
    expect(summaryText).not.toContain('Subsídio Est.');
    expect(rowValue(rows, 'Subsídio estimado')).toBe(BRL(28054));
  });

  it('veículo: "Total Financiado" vira "Total das Parcelas" (é o total das parcelas, não o valor financiado)', () => {
    const summaryText = buildCarFinancingSummaryText(75000, 20000, 48, 1500, 72000, 17000);
    expect(summaryText).toContain(`Total das Parcelas: ${BRL(72000)}`);
    expect(summaryText).not.toContain('Total Financiado');
    expect(summaryText).toContain(`Juros Totais: ${BRL(17000)}`);
  });
});

describe('M6 — avisos da tela no resumo', () => {
  it('IRPF R$ 6.000: redutor da Lei 15.270 aparece no resumo inline', () => {
    const result = calculateIrpfSimulated({
      grossIncome: 6000,
      dependents: 0,
      alimony: 0,
      otherDeductions: 0,
      officialPension: 0,
    });
    expect(result.redutor2026).toBeGreaterThan(0);
    const { summaryText, simulation } = buildIrpfShare(result);
    expect(summaryText).toContain(`Redutor (Lei 15.270): ${BRL(result.redutor2026)}`);
    // Continua nas rows (Fase 1) e o resumo vira 4 bullets.
    expect(rowValue(simulation.rows, 'Redutor (Lei 15.270)')).toBe(BRL(result.redutor2026));
    expect(bullets(buildShareMessage(summaryText, URL))).toHaveLength(4);
  });

  it('IRPF R$ 5.000 (isento via redutor): redutor aparece no resumo mesmo com imposto zero', () => {
    const result = calculateIrpfSimulated({
      grossIncome: 5000,
      dependents: 0,
      alimony: 0,
      otherDeductions: 0,
      officialPension: 0,
    });
    // O imposto preliminar é zerado pelo redutor — o redutor existe
    // (R$ 312,89) e a tela mostra o aviso; o resumo também deve citar.
    expect(result.redutor2026).toBeCloseTo(312.89, 2);
    expect(result.taxValue).toBe(0);
    const { summaryText } = buildIrpfShare(result);
    expect(summaryText).toContain(`Redutor (Lei 15.270): ${BRL(result.redutor2026)}`);
    expect(summaryText.split('\n')).toHaveLength(4);
  });

  it('IRPF R$ 10.000 (acima do teto do redutor): sem linha de redutor no resumo', () => {
    const result = calculateIrpfSimulated({
      grossIncome: 10000,
      dependents: 0,
      alimony: 0,
      otherDeductions: 0,
      officialPension: 0,
    });
    expect(result.redutor2026).toBe(0);
    const { summaryText } = buildIrpfShare(result);
    expect(summaryText).not.toContain('Redutor');
    expect(summaryText.split('\n')).toHaveLength(3);
  });

  it('IRPF R$ 60.000 (alta renda): alerta de IRPF mínimo no resumo; R$ 6.000 não tem', () => {
    const highIncome = calculateIrpfSimulated({
      grossIncome: 60000,
      dependents: 0,
      alimony: 0,
      otherDeductions: 0,
      officialPension: 0,
    });
    expect(highIncome.highIncomeMinimumTaxAnnual ?? 0).toBeGreaterThan(0);
    const highSummary = buildIrpfShare(highIncome).summaryText;
    expect(highSummary).toContain('IRPF Mínimo Alta Renda (Lei 15.270)');
    expect(highSummary).toContain(
      `${BRL(highIncome.highIncomeMinimumTaxAnnual ?? 0)}/ano`,
    );

    const mid = calculateIrpfSimulated({
      grossIncome: 6000,
      dependents: 0,
      alimony: 0,
      otherDeductions: 0,
      officialPension: 0,
    });
    expect(buildIrpfShare(mid).summaryText).not.toContain('Alta Renda');
  });

  it('MCMV: alertas continuam no resumo (não duplicados) e some quando enquadrado', () => {
    const desenquadrado: McmvShareInput = {
      faixaLabel: 'Faixa 2 (R$ 2.850,01 a R$ 4.700)',
      n: 360,
      propertyValue: 300000,
      estimatedSubsidy: 0,
      annualRate: 5,
      amortSystem: 'price',
      selectedFirstInstallment: 1457.65,
      exceedsPropertyCap: true,
      maxPropertyCap: 264000,
      exceedsLtv: true,
      maxLtv: 0.8,
      maxFinanceableByLtv: 240000,
      minRequiredDownPayment: 60000,
      exceedsIncomeLimit: true,
      incomeCommitmentPct: 41.6,
      maxAllowedInstallment: 1050,
      financed: 275000,
      priceTotal: 1457.65 * 360,
      sacTotal: 490000,
    };
    const { summaryText } = buildMcmvShare(desenquadrado);
    // Cada alerta aparece exatamente 1 vez no resumo.
    expect(summaryText.match(/Teto do imóvel ultrapassado/g)).toHaveLength(1);
    expect(summaryText.match(/Entrada mínima sugerida/g)).toHaveLength(1);
    expect(summaryText.match(/Comprometimento de renda 41.6%/g)).toHaveLength(1);

    const enquadrado: McmvShareInput = {
      ...desenquadrado,
      propertyValue: 220000,
      estimatedSubsidy: 28054,
      selectedFirstInstallment: 884.91,
      exceedsPropertyCap: false,
      exceedsLtv: false,
      exceedsIncomeLimit: false,
      incomeCommitmentPct: 25.3,
      financed: 166946,
      priceTotal: 318566.14,
      sacTotal: 289714.64,
    };
    const framed = buildMcmvShare(enquadrado).summaryText;
    expect(framed).not.toContain('ultrapassado');
    expect(framed).not.toContain('Entrada mínima sugerida');
    expect(framed).not.toContain('Comprometimento de renda');
  });

  it('escala 6x1: ressalva jurídica (CF/88) vai para o resumo', () => {
    const summaryText = buildWorkSchedule6x1SummaryText(
      '5x2 — 40h semanais (8h/dia)',
      10,
      3000,
      40,
      2,
      4000,
      3000,
    );
    expect(summaryText).toContain('CF/88, art. 7º, VI e XIII');
    expect(summaryText).toContain('convenção/acordo coletivo');
  });

  it('aviso prévio: base legal (Lei 12.506/2011) vai para o resumo', () => {
    const summaryText = buildNoticePeriodSummaryText(36, 2, 3000, 3600, 'indenizado');
    expect(summaryText).toContain('Lei nº 12.506/2011');
  });
});

describe('Baixo — `->` vira `→`', () => {
  it('escala 6x1: seta unicode e nenhum `->` no resumo', () => {
    const summaryText = buildWorkSchedule6x1SummaryText(
      '5x2 — 40h semanais (8h/dia)',
      10,
      3000,
      40,
      2,
      4000,
      3000,
    );
    expect(summaryText).toContain('6x1 → 5x2');
    expect(summaryText).not.toContain('->');
    expect(summaryText.split('\n')).toHaveLength(4);
  });
});
