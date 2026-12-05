import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildFgtsPdf,
  buildGenericSimulationPdf,
  buildOvertimePdf,
  buildPrint3DPdf,
  buildTerminationPdf,
  buildThirteenthPdf,
  buildVacationPdf,
  generateGenericSimulationPdf,
  generatePrint3DPdf,
  type Print3DInputsData,
  type Print3DSimulationData,
} from '../pdfGenerator';
import type {
  FgtsResult,
  OvertimeResult,
  TerminationResult,
  ThirteenthResult,
  VacationResult,
} from '../../types';
import { formatCurrency } from '../formatters';

// Extrai o texto bruto do PDF gerado (jsPDF grava o texto como literais
// WinAnsi no stream de conteúdo; latin1 preserva os bytes acentuados, o
// NBSP do Intl é normalizado para espaço e os parênteses escapados \( \) do
// PDF são desescapados antes das asserções).
function pdfText(doc: { output: (type: 'arraybuffer') => ArrayBuffer }): string {
  const bytes = Buffer.from(doc.output('arraybuffer'));
  return bytes
    .toString('latin1')
    .replace(/\u00A0/g, ' ')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')');
}

// formatCurrency usa NBSP (U+00A0) entre "R$" e o número; o texto extraído
// do PDF é normalizado para espaço comum — normaliza aqui também.
const brl = (v: number): string => formatCurrency(v).replace(/\u00A0/g, ' ');

// jsPDF expõe getNumberOfPages em runtime, mas o tipo não o declara.
const pageCount = (doc: { output: (type: 'arraybuffer') => ArrayBuffer }): number =>
  (doc as unknown as { getNumberOfPages: () => number }).getNumberOfPages();

const simFixture: Print3DSimulationData = {
  totalPrintHours: 4.5,
  effectiveGrams: 93.5,
  materialCost: 10.37,
  kwhUsed: 0.54,
  energyCost: 0.51,
  depreciationCost: 4.2,
  maintenanceCost: 2.93,
  laborCost: 15.0,
  failureReserve: 0.88,
  totalProductionCost: 37.39,
  suggestedPrice: 62.34,
  originalSuggestedPrice: 62.34,
  marketplaceFeeValue: 8.73,
  taxValue: 3.74,
  netProfitValue: 12.48,
  realNetMarginPct: 20.0,
  markupMultiplier: 1.67,
  breakEvenPrice: 46.74,
};

const inputsFixture: Print3DInputsData = {
  printerName: 'Bambu Lab A1 (FDM)',
  itemName: 'Chaveiro Personalizado (12g)',
  quantity: 1,
  filamentPricePerKg: 110,
  partWeightGrams: 85,
  wastePercent: 10,
  printHours: 4,
  printMinutes: 30,
  printerWatts: 120,
  kwhPrice: 0.95,
  printerPrice: 2900,
  printerLifespanHours: 3500,
  maintenancePerHour: 0.65,
  failureRatePercent: 5,
  laborMinutes: 20,
  laborHourlyRate: 45,
  packagingCost: 3.5,
  marketplaceFeePercent: 14,
  taxPercent: 6,
  desiredProfitPercent: 35,
  discountPercent: 0,
};

describe('pdfGenerator — PDF de impressão 3D', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('gera sem erro e contém os valores principais da tela', () => {
    const doc = buildPrint3DPdf(simFixture, inputsFixture);
    const text = pdfText(doc);

    // Valores principais — os mesmos do `sim` da tela, sem recalcular.
    expect(text).toContain(brl(simFixture.totalProductionCost));
    expect(text).toContain(brl(simFixture.suggestedPrice));
    expect(text).toContain(brl(simFixture.netProfitValue));
    expect(text).toContain('20,0%');
    expect(text).toContain(brl(simFixture.breakEvenPrice));
    expect(text).toContain('1,67x');
    // Composição do custo
    expect(text).toContain(brl(simFixture.materialCost));
    expect(text).toContain(brl(simFixture.energyCost));
    expect(text).toContain(brl(simFixture.depreciationCost));
    expect(text).toContain(brl(simFixture.failureReserve));
    // Parâmetros da simulação
    expect(text).toContain('Parâmetros da simulação');
    expect(text).toContain(brl(inputsFixture.filamentPricePerKg));
    expect(text).toContain('Bambu Lab A1 (FDM)');
    expect(text).toContain('Chaveiro Personalizado (12g)');
    expect(text).toContain('Composição do custo por peça');
  });

  it('com quantidade > 1 traz os totais do lote', () => {
    const doc = buildPrint3DPdf(simFixture, { ...inputsFixture, quantity: 3 });
    const text = pdfText(doc);

    expect(text).toContain('Total do lote (3 un.)');
    expect(text).toContain(brl(simFixture.totalProductionCost * 3));
    expect(text).toContain(brl(simFixture.netProfitValue * 3));
    expect(text).toContain(brl(simFixture.suggestedPrice * 3));
    expect(text).toContain('LUCRO LÍQUIDO DO LOTE (3 un.)');
  });

  it('com desconto mostra o preço sem desconto e o preço final', () => {
    const doc = buildPrint3DPdf(
      { ...simFixture, originalSuggestedPrice: 69.27 },
      { ...inputsFixture, discountPercent: 10 }
    );
    const text = pdfText(doc);

    expect(text).toContain('Preço sugerido (sem desconto)');
    expect(text).toContain(brl(69.27));
    expect(text).toContain('com 10% OFF');
    expect(text).toContain(brl(simFixture.suggestedPrice));
  });

  it('não quebra com custos zerados (gráfico sem valores)', () => {
    const zeroSim: Print3DSimulationData = {
      totalPrintHours: 0.01,
      effectiveGrams: 0,
      materialCost: 0,
      kwhUsed: 0,
      energyCost: 0,
      depreciationCost: 0,
      maintenanceCost: 0,
      laborCost: 0,
      failureReserve: 0,
      totalProductionCost: 0,
      suggestedPrice: 0,
      originalSuggestedPrice: 0,
      marketplaceFeeValue: 0,
      taxValue: 0,
      netProfitValue: 0,
      realNetMarginPct: 0,
      markupMultiplier: 0,
      breakEvenPrice: 0,
    };
    const doc = buildPrint3DPdf(zeroSim, inputsFixture);
    expect(pageCount(doc)).toBeGreaterThanOrEqual(1);
    expect(pdfText(doc)).toContain('CUSTO DE IMPRESS');
  });

  it('o cabeçalho traz a logo do site', () => {
    const doc = buildPrint3DPdf(simFixture, inputsFixture);
    const text = pdfText(doc);
    // Imagem embutida no PDF (o ícone 192x192).
    expect(text).toContain('/Subtype /Image');
    expect(text).toContain('/Width 192');
  });

  it('o rodapé traz o número da página', () => {
    const doc = buildPrint3DPdf(simFixture, inputsFixture);
    const pages = pageCount(doc);
    expect(pages).toBeGreaterThanOrEqual(1);
    const text = pdfText(doc);
    expect(text).toContain(`Página 1 de ${pages}`);
  });

  it('o caminho público generatePrint3DPdf funciona de ponta a ponta', () => {
    const anchor = { click: vi.fn(), href: '', download: '' };
    vi.stubGlobal('document', {
      createElement: () => anchor,
      body: { appendChild: vi.fn(), removeChild: vi.fn() },
    });
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:fake');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    expect(() => generatePrint3DPdf(simFixture, inputsFixture)).not.toThrow();
    expect(anchor.click).toHaveBeenCalled();
    expect(anchor.download).toBe('Custo_Impressao_3D_2026.pdf');
  });

  it('"Imprimir / PDF" gera o mesmo documento que o "Baixar PDF"', () => {
    // O botão de impressão da view usa buildPrint3DPdf e o de download usa
    // generatePrint3DPdf (que chama o mesmo build); os dois têm que produzir
    // o mesmo conteúdo. A linha "Gerado em ..." e os metadados /ID e
    // /CreationDate mudam entre construções, por isso são removidos da
    // comparação.
    const normalizePdfBytes = (text: string): string =>
      text
        .replace(/Gerado em [^|]+\|/g, 'Gerado em |')
        .replace(/\/ID \[ <[0-9A-F]+> <[0-9A-F]+> \]/g, '/ID []')
        .replace(/\/CreationDate \(D:[^)]+\)/g, '/CreationDate ()');
    const printed = buildPrint3DPdf(simFixture, inputsFixture);
    const downloaded = buildPrint3DPdf(simFixture, inputsFixture);

    expect(pageCount(downloaded)).toBe(pageCount(printed));
    expect(normalizePdfBytes(pdfText(downloaded))).toBe(normalizePdfBytes(pdfText(printed)));
  });
});

describe('pdfGenerator — pensão alimentícia nos PDFs dedicados (A6)', () => {
  // Fixtures espelham as amostras da auditoria (valores.md): os totais sem
  // pensão são os da tela; com pensão, o PDF tem que mostrar a linha e o
  // total líquido igual ao da tela (líquido − pensão, zerado no mínimo).
  const extrasZero = {
    value50: 0,
    value100: 0,
    valueNight: 0,
    valueStandby: 0,
    valueInterjornada: 0,
    valueDsr: 0,
    total: 0,
  };

  const thirteenthFixture: ThirteenthResult = {
    totalGross: 5409.09,
    totalExtrasAverage: 409.09,
    extrasBreakdown: { ...extrasZero, total: 409.09 },
    totalNet: 4435.56,
    parcel1: { value: 2704.55 },
    parcel2: {
      grossReference: 5409.09,
      inss: 558.79,
      irpf: 114.74,
      discountAdvance: 2704.55,
      value: 2031.01,
      totalConsignableMargin: 0,
      availableConsignableMargin: 0,
      cardMargin: 0,
      consignedDiscount: 300,
      finalValue: 1731.01,
    },
    finalTotalNet: 4435.56,
  };

  const vacationFixture: VacationResult = {
    baseSalary: 3000,
    entitledDays: 30,
    maxDaysSold: 10,
    effectiveDaysTaken: 20,
    effectiveDaysSold: 10,
    vacationGross: 2000,
    vacationThird: 666.67,
    allowanceGross: 1000,
    allowanceThird: 333.33,
    advanceThirteenth: 1500,
    totalGross: 5500,
    extrasBreakdown: extrasZero,
    discountInss: 215.69,
    discountIr: 0,
    totalDiscounts: 215.69,
    totalNet: 4984.31,
    totalConsignableMargin: 0,
    availableConsignableMargin: 0,
    cardMargin: 0,
    consignedDiscount: 300,
    finalNetVacation: 4984.31,
  };

  const terminationFixture: TerminationResult = {
    balanceSalary: 5000,
    noticeWarning: 6500,
    noticeDeduction: 0,
    vacationProportional: 5000,
    vacationMonths: 12,
    vacationPeriodLabel: '12/12',
    vacationExpired: 10000,
    vacationThird: 5000,
    thirteenthProportional: 5000,
    thirteenthMonths: 12,
    thirteenthPeriodLabel: '12/12',
    thirteenthAdvanceDeduction: 2500,
    fgtsFine: 7520,
    fgtsFineRate: 0.4,
    canWithdrawFgts: true,
    fgtsWithdrawRate: 1,
    estimatedFgtsBalance: 18800,
    totalFgts: 26320,
    totalGross: 36500,
    totalExtrasAverage: 0,
    extrasBreakdown: extrasZero,
    discountInss: 1003.02,
    discountIr: 0,
    irBreakdown: { salary: 0, thirteenth: 0, vacation: 0, total: 0 },
    totalDiscounts: 3503.02,
    totalNet: 32996.98,
    totalConsignableMargin: 0,
    availableConsignableMargin: 0,
    cardMargin: 0,
    consignedDiscount: 5000,
    remainingLoanBalance: 0,
    warrantyUsed: 0,
    fineUsed: 0,
    totalFgtsDeduction: 0,
    finalFgtsToWithdraw: 26320,
    finalNetTermination: 27996.98,
  };

  const overtimeFixture: OvertimeResult = {
    hourlyRate: 22.73,
    value50: 340.91,
    value100: 363.64,
    valueNight: 207.77,
    effectiveNightHours: 45.71,
    valueStandby: 75.76,
    valueInterjornada: 170.45,
    subtotalExtras: 1158.53,
    dsrValue: 231.71,
    totalGrossExtras: 1390.24,
    additionalInss: 194.64,
    additionalIrpf: 477.22,
    netExtras: 718.38,
    fgtsReflection: 111.22,
    vacationThirdReflection: 154.47,
    thirteenthReflection: 115.85,
    totalLaborImpact: 0,
  };

  it('13º com pensão traz a linha e o total líquido igual ao da tela', () => {
    const doc = buildThirteenthPdf({ ...thirteenthFixture, alimonyDiscount: 500 });
    const text = pdfText(doc);

    expect(text).toContain('Pensão Alimentícia');
    expect(text).toContain(brl(500));
    // Tela: 4.435,56 − 500 = 3.935,56 (o valor antigo, sem pensão, some).
    expect(text).toContain(brl(3935.56));
    expect(text).not.toContain(brl(4435.56));
  });

  it('13º sem pensão não traz a linha e mantém o total', () => {
    const doc = buildThirteenthPdf(thirteenthFixture);
    const text = pdfText(doc);

    expect(text).not.toContain('Pensão Alimentícia');
    expect(text).toContain(brl(4435.56));
  });

  it('13º com pensão maior que o líquido zera o total (como a tela)', () => {
    const doc = buildThirteenthPdf({ ...thirteenthFixture, alimonyDiscount: 5000 });
    const text = pdfText(doc);

    expect(text).toContain('Pensão Alimentícia');
    expect(text).toContain(brl(0));
    expect(text).not.toContain(brl(4435.56));
  });

  it('férias com pensão traz a linha e o total líquido igual ao da tela', () => {
    const doc = buildVacationPdf({ ...vacationFixture, alimonyDiscount: 400 });
    const text = pdfText(doc);

    expect(text).toContain('Pensão Alimentícia');
    expect(text).toContain(brl(400));
    // Tela: 4.984,31 − 400 = 4.584,31.
    expect(text).toContain(brl(4584.31));
    expect(text).not.toContain(brl(4984.31));
  });

  it('rescisão com pensão traz a linha e o total líquido igual ao da tela', () => {
    const doc = buildTerminationPdf({ ...terminationFixture, alimonyDiscount: 1000 });
    const text = pdfText(doc);

    expect(text).toContain('Pensão Alimentícia');
    expect(text).toContain(brl(1000));
    // Tela: 27.996,98 − 1.000 = 26.996,98.
    expect(text).toContain(brl(26996.98));
    expect(text).not.toContain(brl(27996.98));
  });

  it('horas extras com pensão traz a linha e o líquido igual ao da tela', () => {
    const doc = buildOvertimePdf({ ...overtimeFixture, alimonyDiscount: 200 });
    const text = pdfText(doc);

    expect(text).toContain('Pensão Alimentícia sobre Extras');
    expect(text).toContain(brl(200));
    // Tela: 718,38 − 200 = 518,38.
    expect(text).toContain(brl(518.38));
    expect(text).not.toContain(brl(718.38));
  });
});

describe('pdfGenerator — rescisão: multa do FGTS fora do TRCT (M1)', () => {
  const base: TerminationResult = {
    balanceSalary: 5000,
    noticeWarning: 6500,
    noticeDeduction: 0,
    vacationProportional: 5000,
    vacationMonths: 12,
    vacationPeriodLabel: '12/12',
    vacationExpired: 10000,
    vacationThird: 5000,
    thirteenthProportional: 5000,
    thirteenthMonths: 12,
    thirteenthPeriodLabel: '12/12',
    thirteenthAdvanceDeduction: 2500,
    fgtsFine: 7520,
    fgtsFineRate: 0.4,
    canWithdrawFgts: true,
    fgtsWithdrawRate: 1,
    estimatedFgtsBalance: 18800,
    totalFgts: 26320,
    totalGross: 36500,
    totalExtrasAverage: 0,
    extrasBreakdown: { value50: 0, value100: 0, valueNight: 0, valueStandby: 0, valueInterjornada: 0, valueDsr: 0, total: 0 },
    discountInss: 1003.02,
    discountIr: 0,
    irBreakdown: { salary: 0, thirteenth: 0, vacation: 0, total: 0 },
    totalDiscounts: 3503.02,
    totalNet: 32996.98,
    totalConsignableMargin: 0,
    availableConsignableMargin: 0,
    cardMargin: 0,
    consignedDiscount: 5000,
    remainingLoanBalance: 0,
    warrantyUsed: 0,
    fineUsed: 0,
    totalFgtsDeduction: 0,
    finalFgtsToWithdraw: 26320,
    finalNetTermination: 27996.98,
  };

  it('a tabela do TRCT fecha: créditos − débitos = total declarado', () => {
    // Créditos 36.500,00 (sem a multa) − débitos 8.503,02 = 27.996,98.
    const doc = buildTerminationPdf(base);
    const text = pdfText(doc);

    expect(text).toContain(brl(27996.98));
    // O total errado da soma antiga (com a multa nos créditos) some.
    expect(text).not.toContain(brl(35516.98));
    expect(text).not.toContain('Multa FGTS (40% - informativo)');
  });

  it('a multa aparece no bloco separado "Detalhamento FGTS", como na tela', () => {
    const doc = buildTerminationPdf(base);
    const text = pdfText(doc);

    expect(text).toContain('Detalhamento FGTS');
    expect(text).toContain('Saldo de Depósitos');
    expect(text).toContain(brl(18800));
    expect(text).toContain('Multa FGTS (40%)');
    expect(text).toContain(brl(7520));
    expect(text).toContain('Total em Conta FGTS');
    expect(text).toContain(brl(26320));
    expect(text).toContain('Total FGTS Disponível para Saque (100%)');
  });

  it('sem multa (pedido de demissão) o bloco não traz linha de multa e a tabela fecha', () => {
    const doc = buildTerminationPdf({
      ...base,
      fgtsFine: 0,
      fgtsFineRate: 0,
      canWithdrawFgts: false,
      totalFgts: 18800,
      finalFgtsToWithdraw: 0,
    });
    const text = pdfText(doc);

    expect(text).toContain('Detalhamento FGTS');
    expect(text).not.toContain('Multa FGTS');
    expect(text).not.toContain('Total FGTS Disponível para Saque');
    expect(text).toContain(brl(27996.98));
  });
});

describe('pdfGenerator — FGTS: rótulo do saque-aniversário atual (M2)', () => {
  it('não usa a alíquota do saldo projetado no valor do saldo atual', () => {
    // Saldo atual R$ 5.000 (faixa 30% + R$ 150 → R$ 1.650,00) e saldo
    // projetado R$ 12.302,73 (faixa 15%): o rótulo antigo dizia "(15%)" ao
    // lado de um valor calculado a 30%. A tela mostra o valor sem %.
    const result: FgtsResult = {
      monthlyDeposit: 280,
      projectedBalance: 12302.73,
      totalDeposited: 11720,
      totalInterestEarned: 582.73,
      birthdayBracketLabel: 'De R$ 10.000,01 a R$ 15.000,00',
      birthdayRatePercent: 15,
      birthdayAdditionalParcel: 1150,
      birthdayWithdrawalCurrent: 1650,
      birthdayWithdrawalProjected: 2995.41,
      fine40Current: 2000,
      fine20Current: 1000,
      terminationTotalWithdraw40: 7000,
      terminationTotalWithdraw20: 5000,
    };
    const doc = buildFgtsPdf(result);
    const text = pdfText(doc);

    expect(text).toContain('Saque-Aniversário Atual');
    expect(text).toContain(brl(1650));
    expect(text).toContain(brl(2995.41));
    expect(text).not.toContain('Saque-Aniversário Atual (15%)');
    expect(text).not.toContain('Saque-Aniversário Atual (30%)');
  });
});

describe('pdfGenerator — genérico e cabeçalho/rodapé compartilhados', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('genérico com mais de 30 linhas não é cortado', () => {
    const rows: [string, string][] = Array.from({ length: 40 }, (_, i) => [
      `Item ${String(i + 1).padStart(2, '0')}`,
      `Valor ${i + 1}`,
    ]);
    const doc = buildGenericSimulationPdf('Simulação longa', 'https://calculadorasalariobr.com.br/teste', rows);
    const text = pdfText(doc);

    expect(text).toContain('Item 35');
    expect(text).toContain('Item 40');
    expect(pageCount(doc)).toBeGreaterThan(1);
  });

  it('título longo não é cortado no cabeçalho', () => {
    const longTitle = 'Simulação com um título bem longo para testar o corte do cabeçalho do PDF';
    const doc = buildGenericSimulationPdf(longTitle, 'https://calculadorasalariobr.com.br/teste', [
      ['Campo', 'Valor'],
    ]);
    const text = pdfText(doc);

    // A cauda do título (além do antigo corte de 42 caracteres), em caixa
    // alta como aparece no cabeçalho — a linha "Simulador:" do corpo usa a
    // capitalização original e não contaria aqui.
    expect(text).toContain('CABEÇALHO DO PDF');
  });

  it('rodapé pagina corretamente um PDF de várias páginas', () => {
    const rows: [string, string][] = Array.from({ length: 40 }, (_, i) => [
      `Item ${String(i + 1).padStart(2, '0')}`,
      `Valor ${i + 1}`,
    ]);
    const doc = buildGenericSimulationPdf('Simulação longa', 'https://calculadorasalariobr.com.br/teste', rows);
    const text = pdfText(doc);
    const pages = pageCount(doc);

    expect(pages).toBeGreaterThan(1);
    expect(text).toContain('Página 1 de 2');
    expect(text).toContain(`Página ${pages} de ${pages}`);
  });

  it('genérico de uma página traz "Página 1 de 1"', () => {
    const doc = buildGenericSimulationPdf('Simulação curta', 'https://calculadorasalariobr.com.br/teste', [
      ['Campo', 'Valor'],
    ]);
    expect(pageCount(doc)).toBe(1);
    expect(pdfText(doc)).toContain('Página 1 de 1');
  });

  it('o caminho público generateGenericSimulationPdf funciona de ponta a ponta', () => {
    const anchor = { click: vi.fn(), href: '', download: '' };
    vi.stubGlobal('document', {
      createElement: () => anchor,
      body: { appendChild: vi.fn(), removeChild: vi.fn() },
    });
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:fake');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    expect(() =>
      generateGenericSimulationPdf('Simulação curta', 'https://calculadorasalariobr.com.br/teste', [
        ['Campo', 'Valor'],
      ])
    ).not.toThrow();
    expect(anchor.click).toHaveBeenCalled();
    expect(anchor.download).toBe('Simulacao_simulacao_curta_2026.pdf');
  });
});
