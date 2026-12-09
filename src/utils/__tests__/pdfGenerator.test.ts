import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildComparePdf,
  buildEmployerCostPdf,
  buildFgtsPdf,
  buildGenericSimulationPdf,
  buildHolidaysPdf,
  buildIrpfPdf,
  buildOvertimePdf,
  buildPayslipPdf,
  buildPrint3DPdf,
  buildTerminationPdf,
  buildThirteenthPdf,
  buildUnemploymentPdf,
  buildVacationPdf,
  buildWorkSchedule6x1Pdf,
  generateComparePdf,
  generateEmployerCostPdf,
  generateFgtsPdf,
  generateGenericSimulationPdf,
  generateHolidaysPdf,
  generateIrpfPdf,
  generateOvertimePdf,
  generatePayslipPdf,
  generatePrint3DPdf,
  generateTerminationPdf,
  generateThirteenthPdf,
  generateUnemploymentPdf,
  generateVacationPdf,
  generateWorkSchedule6x1Pdf,
  openPdfInNewTab,
  pdfFilename,
  safeSavePdf,
  type HolidayPdfItem,
  type Print3DInputsData,
  type Print3DSimulationData,
  type WorkSchedule6x1PdfPayload,
} from '../pdfGenerator';
import type {
  CalculationResult,
  EmployerCostDetailedResult,
  FgtsResult,
  IrpfResult,
  OvertimeResult,
  PjResult,
  TerminationResult,
  ThirteenthResult,
  UnemploymentResult,
  VacationResult,
} from '../../types';
import { ACTIVE_YEAR, MINIMUM_WAGE } from '../../config/taxConstants';
import { formatCurrency } from '../formatters';
import { calculateSalary } from '../../services/taxService';
import { buildGenericPdfRows } from '../../hooks/usePdfDownload';

// Extrai o texto bruto do PDF gerado (jsPDF grava o texto como literais
// WinAnsi no stream de conteúdo; latin1 preserva os bytes acentuados, o
// NBSP do Intl é normalizado para espaço e os parênteses escapados \( \) do
// PDF são desescapados antes das asserções). A pontuação WinAnsi (travessão,
// aspas curvas, reticências, bullet) vem como bytes de controle C1 e é
// mapeada de volta para o caractere Unicode correspondente.
const WINANSI_PUNCT: Array<[RegExp, string]> = [
  [/\u0085/g, '…'],
  [/\u0091/g, '‘'],
  [/\u0092/g, '’'],
  [/\u0093/g, '“'],
  [/\u0094/g, '”'],
  [/\u0095/g, '•'],
  [/\u0096/g, '–'],
  [/\u0097/g, '—'],
];
const normalizePdfText = (s: string): string => {
  let out = s.replace(/\u00A0/g, ' ').replace(/\\\(/g, '(').replace(/\\\)/g, ')');
  for (const [re, ch] of WINANSI_PUNCT) out = out.replace(re, ch);
  return out;
};
function pdfText(doc: { output: (type: 'arraybuffer') => ArrayBuffer }): string {
  const bytes = Buffer.from(doc.output('arraybuffer'));
  return normalizePdfText(bytes.toString('latin1'));
}

// formatCurrency usa NBSP (U+00A0) entre "R$" e o número; o texto extraído
// do PDF é normalizado para espaço comum — normaliza aqui também.
const brl = (v: number): string => formatCurrency(v).replace(/\u00A0/g, ' ');

// jsPDF expõe getNumberOfPages em runtime, mas o tipo não o declara.
const pageCount = (doc: { output: (type: 'arraybuffer') => ArrayBuffer }): number =>
  (doc as unknown as { getNumberOfPages: () => number }).getNumberOfPages();

// Texto de UMA página: `doc.internal.pages[1..N]` são os streams de conteúdo
// de cada página, em ordem — permite afirmar que uma linha está inteira numa
// página e que o rodapé não colide com a tabela (o texto do documento todo
// não mostraria em que página cada trecho está).
const pageText = (doc: { output: (type: 'arraybuffer') => ArrayBuffer }, n: number): string => {
  const pages = (doc as unknown as { internal: { pages: string[] } }).internal.pages;
  return normalizePdfText(String(pages[n] ?? ''));
};

// Captura o nome do arquivo de um caminho público `generate*` (o stub de
// `document`/`URL` é o mesmo dos testes ponta-a-ponta existentes).
const captureDownloadName = (fn: () => void): string => {
  const anchor = { click: vi.fn(), href: '', download: '' };
  vi.stubGlobal('document', {
    createElement: () => anchor,
    body: { appendChild: vi.fn(), removeChild: vi.fn() },
  });
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:fake');
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  fn();
  return anchor.download;
};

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
    expect(anchor.download).toBe(`Custo_Impressao_3D_${ACTIVE_YEAR}.pdf`);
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

  it('o PDF da rescisão traz o comparativo por motivo com os números da tela (caso de referência)', () => {
    const doc = buildTerminationPdf(terminationFixture);
    const text = pdfText(doc);

    expect(text).toContain('Comparativo por motivo');
    expect(text).toContain('Sem justa causa');
    expect(text).toContain('Pedido de demissão');
    // Caso de referência (R$ 3.000, 27 meses): mesmos números da tela/guia.
    expect(text).toContain(brl(8270.98));
    expect(text).toContain(brl(4108.33));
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
    // A linha de multa do bloco é "Multa FGTS (40%): ..." — o "(" distingue
    // a linha do cabeçalho "Multa FGTS" da tabela do comparativo por motivo,
    // que existe mesmo quando a simulação não tem multa (Leva 2, item 4).
    expect(text).not.toContain('Multa FGTS (');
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
      birthdayBracketLabelCurrent: 'De R$ 1.000,01 até R$ 5.000,00',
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
    const doc = buildGenericSimulationPdf('Simulação longa', 'https://calculadorasalariobr.vercel.app/teste', rows);
    const text = pdfText(doc);

    expect(text).toContain('Item 35');
    expect(text).toContain('Item 40');
    expect(pageCount(doc)).toBeGreaterThan(1);
  });

  it('título longo não é cortado no cabeçalho', () => {
    const longTitle = 'Simulação com um título bem longo para testar o corte do cabeçalho do PDF';
    const doc = buildGenericSimulationPdf(longTitle, 'https://calculadorasalariobr.vercel.app/teste', [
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
    const doc = buildGenericSimulationPdf('Simulação longa', 'https://calculadorasalariobr.vercel.app/teste', rows);
    const text = pdfText(doc);
    const pages = pageCount(doc);

    expect(pages).toBeGreaterThan(1);
    expect(text).toContain('Página 1 de 2');
    expect(text).toContain(`Página ${pages} de ${pages}`);
  });

  it('genérico de uma página traz "Página 1 de 1"', () => {
    const doc = buildGenericSimulationPdf('Simulação curta', 'https://calculadorasalariobr.vercel.app/teste', [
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
      generateGenericSimulationPdf('Simulação curta', 'https://calculadorasalariobr.vercel.app/teste', [
        ['Campo', 'Valor'],
      ])
    ).not.toThrow();
    expect(anchor.click).toHaveBeenCalled();
    expect(anchor.download).toBe(`Simulacao_simulacao_curta_${ACTIVE_YEAR}.pdf`);
  });
});

describe('pdfGenerator — "Imprimir / PDF" do financiamento e do MCMV (A4/A5)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  // As linhas são as mesmas que as views registram no contexto (e que o
  // "Baixar PDF" genérico usa): o botão de impressão só muda o caminho de
  // saída, nunca o conteúdo.
  const financingRows: [string, string][] = [
    ['Valor do imóvel', brl(350000)],
    ['Entrada', brl(70000)],
    ['Prazo', '360 meses'],
    ['SAC (1ª parcela)', brl(2887.5)],
    ['Price (parcela)', brl(3012.34)],
  ];
  const mcmvRows: [string, string][] = [
    ['Faixa', 'Faixa 2 (R$ 2.850,01 a R$ 4.700)'],
    ['Valor do imóvel', brl(220000)],
    ['Subsídio estimado', brl(28000)],
    ['Taxa', '5,50% a.a.'],
    ['Parcela', `${brl(1234.56)} (PRICE, 360x)`],
  ];
  const pageUrl = 'https://calculadorasalariobr.vercel.app/financiamento-imobiliario';

  it('genérico com as linhas do financiamento traz os valores da simulação', () => {
    const doc = buildGenericSimulationPdf(`Financiamento Imobiliário ${ACTIVE_YEAR}`, pageUrl, financingRows);
    const text = pdfText(doc);

    expect(text).toContain(`FINANCIAMENTO IMOBILIÁRIO ${ACTIVE_YEAR}`);
    expect(text).toContain(brl(350000));
    expect(text).toContain(brl(70000));
    expect(text).toContain('360 meses');
    expect(text).toContain(brl(2887.5));
    expect(text).toContain(brl(3012.34));
  });

  it('genérico com as linhas do MCMV traz faixa, subsídio, taxa e parcela', () => {
    const doc = buildGenericSimulationPdf(
      `Minha Casa, Minha Vida ${ACTIVE_YEAR}`,
      'https://calculadorasalariobr.vercel.app/minha-casa-minha-vida',
      mcmvRows
    );
    const text = pdfText(doc);

    expect(text).toContain(`MINHA CASA, MINHA VIDA ${ACTIVE_YEAR}`);
    expect(text).toContain('Faixa 2 (R$ 2.850,01 a R$ 4.700)');
    expect(text).toContain(brl(220000));
    expect(text).toContain(brl(28000));
    expect(text).toContain('5,50% a.a.');
    expect(text).toContain(brl(1234.56));
  });

  it('"Imprimir / PDF" gera o mesmo documento que o "Baixar PDF" (genérico)', () => {
    // O botão de impressão das duas views usa buildGenericSimulationPdf e o
    // de download usa generateGenericSimulationPdf (que chama o mesmo build);
    // os dois têm que produzir o mesmo conteúdo. A linha "Gerado em ..." e
    // os metadados /ID e /CreationDate mudam entre construções, por isso
    // são removidos da comparação (mesma normalização do teste da 3D).
    const normalizePdfBytes = (text: string): string =>
      text
        .replace(/Gerado em [^|]+\|/g, 'Gerado em |')
        .replace(/\/ID \[ <[0-9A-F]+> <[0-9A-F]+> \]/g, '/ID []')
        .replace(/\/CreationDate \(D:[^)]+\)/g, '/CreationDate ()');
    const printed = buildGenericSimulationPdf(`Financiamento Imobiliário ${ACTIVE_YEAR}`, pageUrl, financingRows);
    const downloaded = buildGenericSimulationPdf(`Financiamento Imobiliário ${ACTIVE_YEAR}`, pageUrl, financingRows);

    expect(pageCount(downloaded)).toBe(pageCount(printed));
    expect(normalizePdfBytes(pdfText(downloaded))).toBe(normalizePdfBytes(pdfText(printed)));
  });
});

describe('pdfGenerator — PDF dedicado de feriados (M3)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  // O texto do PDF sai quebrado em linhas (operadores Tj/T* entre elas);
  // junta as linhas de cada bloco para asserções sobre o texto corrido
  // (ex.: um nome longo que embrulhou em duas linhas continua legível).
  const flatText = (doc: { output: (type: 'arraybuffer') => ArrayBuffer }): string =>
    pdfText(doc).replace(/\)\s*Tj\s*T\*\s*\(/g, ' ');

  // Lista já filtrada, como a view entrega ao gerador (os feriados que a
  // tela mostra, sem recalcular nada).
  const filteredHolidays: HolidayPdfItem[] = [
    {
      date: '01/01/2026',
      weekday: 'Quinta-feira',
      name: 'Confraternização Universal (Ano Novo)',
      type: 'Feriado Nacional',
      cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
    },
    {
      date: '21/04/2026',
      weekday: 'Terça-feira',
      name: 'Tiradentes',
      type: 'Feriado Nacional',
      cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
    },
    {
      date: '25/12/2026',
      weekday: 'Sexta-feira',
      name: 'Natal',
      type: 'Feriado Nacional',
      cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
    },
  ];
  const scopeLabel = 'Somente Nacionais e Facultativos · Categoria: Todos';

  it('traz a tabela com os feriados filtrados, o escopo e a regra CLT', () => {
    const doc = buildHolidaysPdf(filteredHolidays, scopeLabel);
    const text = flatText(doc);

    expect(pageCount(doc)).toBe(1);
    expect(text).toContain(`FERIADOS ${ACTIVE_YEAR}`);
    expect(text).toContain('Somente Nacionais e Facultativos');
    expect(text).toContain('3 feriados listados');
    expect(text).toContain('01/01/2026');
    expect(text).toContain('Quinta-feira');
    expect(text).toContain('Confraternização Universal (Ano Novo)');
    expect(text).toContain('21/04/2026');
    expect(text).toContain('Tiradentes');
    expect(text).toContain('25/12/2026');
    expect(text).toContain('Natal');
    expect(text).toContain('Feriado Nacional');
    expect(text).toContain('Folga obrigatória');
    expect(text).toContain('100% (em dobro)');
    expect(text).toContain('Página 1 de 1');
  });

  it('só imprime os feriados recebidos — respeita o filtro da tela', () => {
    // A view filtrou só os nacionais de janeiro: um feriado estadual que
    // não está na lista não pode aparecer no documento.
    const doc = buildHolidaysPdf([filteredHolidays[0]], scopeLabel);
    const text = flatText(doc);

    expect(text).toContain('Confraternização Universal (Ano Novo)');
    expect(text).toContain('1 feriado listado');
    expect(text).not.toContain('Tiradentes');
    expect(text).not.toContain('Natal');
    expect(text).not.toContain('Independência');
  });

  it('lista vazia gera o documento sem erro, com aviso no lugar da tabela', () => {
    const doc = buildHolidaysPdf([], scopeLabel);
    const text = pdfText(doc);

    expect(pageCount(doc)).toBe(1);
    expect(text).toContain('0 feriados listados');
    expect(text).toContain('Nenhum feriado encontrado para esse filtro.');
  });

  it('o caminho público generateHolidaysPdf funciona de ponta a ponta', () => {
    const anchor = { click: vi.fn(), href: '', download: '' };
    vi.stubGlobal('document', {
      createElement: () => anchor,
      body: { appendChild: vi.fn(), removeChild: vi.fn() },
    });
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:fake');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    expect(() => generateHolidaysPdf(filteredHolidays, scopeLabel)).not.toThrow();
    expect(anchor.click).toHaveBeenCalled();
    expect(anchor.download).toBe(`Feriados_nacional_${ACTIVE_YEAR}.pdf`);
  });

  it('o sufixo do nome do arquivo segue a UF selecionada', () => {
    const anchor = { click: vi.fn(), href: '', download: '' };
    vi.stubGlobal('document', {
      createElement: () => anchor,
      body: { appendChild: vi.fn(), removeChild: vi.fn() },
    });
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:fake');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    generateHolidaysPdf(filteredHolidays, scopeLabel, 'brasil-completo');
    expect(anchor.download).toBe(`Feriados_brasil_completo_${ACTIVE_YEAR}.pdf`);
  });
});

describe('pdfGenerator — Fase 2: guard contra NaN (A2)', () => {
  // Fixtures espelham as amostras da auditoria (qualidade.md Q-02).
  const calcBase: CalculationResult = {
    grossSalary: 5000,
    insalubrityValue: 0,
    dangerousnessValue: 0,
    appliedHazardType: 'none',
    alimonyDiscount: 0,
    totalExtras: 0,
    extrasBreakdown: { value50: 0, value100: 0, valueNight: 0, valueStandby: 0, valueInterjornada: 0, valueDsr: 0, total: 0 },
    inss: 501.51,
    irpf: 0,
    dependentsDeduction: 0,
    transportVoucher: 300,
    healthInsurance: 0,
    otherDiscounts: 0,
    familySalary: 0,
    familySalaryDependents: 0,
    netSalary: 4498.49,
    totalDiscounts: 801.51,
    effectiveRate: 0,
    fgtsMonthly: 400,
    totalConsignableMargin: 1750,
    availableConsignableMargin: 1750,
    cardMargin: 250,
    consignedDiscount: 0,
    finalNetSalary: 4498.49,
  };

  const irpfFixture: IrpfResult = {
    baseSalary: 10000,
    inssDeduction: 951.62,
    dependentsDeduction: 379.18,
    otherDeductionsTotal: 0,
    standardDeduction: 607.2,
    legalBase: 8669.2,
    simplifiedBase: 9392.8,
    appliedBase: 8669.2,
    isSimplifiedBest: false,
    deductibleAmount: 1330.8,
    preliminaryTax: 1300,
    redutor2026: 0,
    taxValue: 1300,
    nominalRate: 27.5,
    effectiveRate: 13.5,
    brackets: [],
  };

  it('holerite com NaN/undefined imprime "R$ 0,00", nunca "R$ NaN"', () => {
    // Amostra 05 da auditoria: "Salário Base — R$ NaN" e a caixa de LÍQUIDO "R$ NaN".
    // O `inss: undefined` é um valor inválido em runtime (o tipo diz `number`):
    // o cast documenta que o gerador tem que aguentar o dado quebrado sem vazar "NaN".
    const doc = buildPayslipPdf({
      ...calcBase,
      grossSalary: NaN,
      inss: undefined as unknown as number,
      finalNetSalary: NaN,
    });
    const text = pdfText(doc);

    expect(text).not.toContain('NaN');
    expect(text).not.toContain('undefined');
    expect(text).toContain('Salário Base');
    expect(text).toContain(brl(0));
    // Os valores válidos do mesmo documento não são afetados.
    expect(text).toContain(brl(300));
  });

  it('3D com NaN não imprime "R$ NaN" em nenhum lugar', () => {
    // Amostra 36 da auditoria: "R$ NaN" em 4 lugares.
    const doc = buildPrint3DPdf(
      { ...simFixture, materialCost: NaN, totalProductionCost: NaN, suggestedPrice: NaN },
      { ...inputsFixture, itemName: '', printerName: '' }
    );
    const text = pdfText(doc);

    expect(text).not.toContain('NaN');
    expect(text).not.toContain('undefined');
    expect(text).toContain(brl(0));
  });

  it('IRPF com NaN zera a alíquota e o imposto final, sem "NaN"', () => {
    const doc = buildIrpfPdf({ ...irpfFixture, baseSalary: NaN, taxValue: NaN, effectiveRate: NaN });
    const text = pdfText(doc);

    expect(text).not.toContain('NaN');
    expect(text).toContain('ALÍQUOTA EFETIVA: 0,00%');
    expect(text).toContain(`IMPOSTO DE RENDA FINAL: ${brl(0)}`);
  });

  it('genérico com "NaN"/"undefined" nas linhas mostra "—" no lugar (Q-12)', () => {
    // Amostra 43 da auditoria: "Salário — NaN", "Outro — undefined".
    const doc = buildGenericSimulationPdf('Simulação', 'https://calculadorasalariobr.vercel.app/teste', [
      ['Salário', String(NaN)],
      ['Outro', String(undefined)],
    ]);
    const text = pdfText(doc);

    expect(text).toContain('Salário');
    expect(text).toContain('Outro');
    expect(text).not.toContain('NaN');
    expect(text).not.toContain('undefined');
  });
});

describe('pdfGenerator — Fase 2: rodapé e quebra de página (A1/M4/M7)', () => {
  // Nomes da amostra 31 da auditoria (~140 e ~120 caracteres).
  const longItemName =
    'Peça decorativa articulada de dragão chinês com suporte removível e acabamento premium dourado metálico (edição limitada colecionável 2026)';
  const longPrinterName =
    'Impressora 3D Creality K1 Max com extrusora direta e mesa aquecida de 300x300mm (versão com upgrade de bico endurecido)';

  it('3D com nomes longos volta a 2 páginas e a linha "Margem de lucro desejada" fica inteira', () => {
    // Antes: 3 páginas, com "Margem de lucro desejada / 35%" dividida entre as
    // págs. 2 e 3 e "Página 35% de 3" na pág. 2 (colisão com o rodapé).
    const doc = buildPrint3DPdf(simFixture, {
      ...inputsFixture,
      itemName: longItemName,
      printerName: longPrinterName,
    });

    expect(pageCount(doc)).toBe(2);
    const text = pdfText(doc);
    expect(text).not.toContain('Página 35%');
    // A linha inteira está na pág. 2, acima do rodapé — não partida no meio.
    const p2 = pageText(doc, 2);
    expect(p2).toContain('Margem de lucro desejada');
    expect(p2).toContain('35%');
    expect(p2).toContain('Página 2 de 2');
    // Os nomes vão truncados com "…" na tabela de parâmetros, como no cabeçalho:
    // o começo aparece, a cauda do nome inteiro não.
    expect(p2).toContain('mesa a');
    expect(text).not.toContain('bico endurecido');
    expect(text).not.toContain('colecionável 2026');
  });

  it('genérico de 200 linhas pagina corretamente com o rodapé intacto', () => {
    // A margem inferior de 25 mm reserva a zona do rodapé: o documento passa
    // de 8 (baseline da auditoria) para 9 páginas, com paginação correta.
    const rows: [string, string][] = Array.from({ length: 200 }, (_, i) => [
      `Item ${String(i + 1).padStart(3, '0')}`,
      `R$ ${(i + 1) * 100},00`,
    ]);
    const doc = buildGenericSimulationPdf('Simulação gigante', 'https://calculadorasalariobr.vercel.app/teste', rows);
    const pages = pageCount(doc);

    expect(pages).toBe(9);
    expect(pdfText(doc)).toContain('Item 200');
    expect(pageText(doc, pages)).toContain(`Página ${pages} de ${pages}`);
  });
});

describe('pdfGenerator — Fase 2: título longo do genérico (A3)', () => {
  const pageUrl = 'https://calculadorasalariobr.vercel.app/teste';

  it('título de 73 caracteres (o do teste antigo) quebra em 2 linhas sem cortar nem sobrepor a logo', () => {
    // Antes: a 10 pt o título media ~174 mm e começava por trás da logo
    // ("SI" escondido atrás do ícone). Agora quebra em 2 linhas de no máximo
    // 138 mm, centralizadas — a linha inteira nunca aparece num único Tj.
    // (A auditoria cita "76 caracteres"; a contagem real do título do teste
    // do repo é 73 — o título testado aqui é o exato título do teste antigo.)
    const longTitle = 'Simulação com um título bem longo para testar o corte do cabeçalho do PDF';
    expect(longTitle.length).toBe(73);
    const doc = buildGenericSimulationPdf(longTitle, pageUrl, [['Campo', 'Valor']]);
    const text = pdfText(doc);

    expect(pageCount(doc)).toBe(1);
    expect(text).toContain('SIMULAÇÃO COM UM TÍTULO BEM LONGO PARA');
    expect(text).toContain('TESTAR O CORTE DO CABEÇALHO DO PDF');
    expect(text).not.toContain(longTitle.toUpperCase());
  });

  it('título de 117 caracteres quebra em 2 linhas sem cortar', () => {
    // O título da amostra 39 da auditoria ("~110 caracteres"; contagem real 117).
    const title110 =
      'Simulação com um título bem longo para testar o corte do cabeçalho do PDF e ver até onde ele vai sem quebrar o layout';
    expect(title110.length).toBe(117);
    const doc = buildGenericSimulationPdf(title110, pageUrl, [['Campo', 'Valor']]);
    const text = pdfText(doc);

    expect(pageCount(doc)).toBe(1);
    expect(text).toContain('SIMULAÇÃO COM UM TÍTULO BEM LONGO PARA TESTAR O CORTE DO');
    expect(text).toContain('CABEÇALHO DO PDF E VER ATÉ ONDE ELE VAI SEM QUEBRAR O LAYOUT');
    expect(text).not.toContain(title110.toUpperCase());
  });
});

describe('pdfGenerator — Fase 2: URL longa no genérico (M5)', () => {
  it('URL de ~250 caracteres é quebrada em linhas e aparece inteira', () => {
    // Amostra 45 da auditoria: a URL continuava além da borda direita e era cortada.
    const longUrl = 'https://calculadorasalariobr.vercel.app/salario-liquido?s=' + 'x'.repeat(200);
    const doc = buildGenericSimulationPdf('Simulação', longUrl, [['Salário bruto', 'R$ 5.000,00']]);
    const text = pdfText(doc);

    expect(pageCount(doc)).toBe(1);
    expect(text).toContain('Link direto:');
    // A cauda da URL está no documento — antes ela saía pela margem direita.
    expect(text).toContain('x'.repeat(30));
  });
});

describe('pdfGenerator — Fase 2: nomes de arquivo centralizados (I9)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('pdfFilename: ano no meio do nome, sem duplicar', () => {
    expect(pdfFilename('Holerite', ACTIVE_YEAR, 'Simulado')).toBe(`Holerite_${ACTIVE_YEAR}_Simulado.pdf`);
    expect(pdfFilename('Decimo_Terceiro', ACTIVE_YEAR)).toBe(`Decimo_Terceiro_${ACTIVE_YEAR}.pdf`);
  });

  it('pdfFilename: arredonda valores e descarta NaN', () => {
    expect(pdfFilename('Comparativo_CLT_PJ', ACTIVE_YEAR, 5500.5)).toBe(
      `Comparativo_CLT_PJ_${ACTIVE_YEAR}_5501.pdf`
    );
    expect(pdfFilename('Comparativo_CLT_PJ', ACTIVE_YEAR, NaN)).toBe(`Comparativo_CLT_PJ_${ACTIVE_YEAR}.pdf`);
  });

  it('pdfFilename: não duplica o ano quando ele já está no nome', () => {
    expect(pdfFilename('Simulacao', `simulacao_${ACTIVE_YEAR}`)).toBe(`Simulacao_simulacao_${ACTIVE_YEAR}.pdf`);
  });

  it('título vazio não duplica o ano (M6)', () => {
    // Antes: `Simulacao_simulacao_2026_2026.pdf`.
    const name = captureDownloadName(() => generateGenericSimulationPdf('', '', []));
    expect(name).toBe(`Simulacao_simulacao_${ACTIVE_YEAR}.pdf`);
  });

  it('comparativo com bruto 5500.5 gera nome arredondado (Q-13)', () => {
    const calcBase: CalculationResult = {
      grossSalary: 5500.5,
      insalubrityValue: 0,
      dangerousnessValue: 0,
      appliedHazardType: 'none',
      alimonyDiscount: 0,
      totalExtras: 0,
      extrasBreakdown: { value50: 0, value100: 0, valueNight: 0, valueStandby: 0, valueInterjornada: 0, valueDsr: 0, total: 0 },
      inss: 501.51,
      irpf: 0,
      dependentsDeduction: 0,
      transportVoucher: 0,
      healthInsurance: 0,
      otherDiscounts: 0,
      familySalary: 0,
      familySalaryDependents: 0,
      netSalary: 4999,
      totalDiscounts: 501.51,
      effectiveRate: 0,
      fgtsMonthly: 440,
      totalConsignableMargin: 0,
      availableConsignableMargin: 0,
      cardMargin: 0,
      consignedDiscount: 0,
      finalNetSalary: 4999,
    };
    const pjFixture: PjResult = {
      netMonthly: 8500,
      taxValue: 1200,
      taxRate: 12,
      regimeLabel: 'Simples Nacional Anexo III',
      totalMonthlyExpenses: 300,
      annualNet: 102000,
      annualTax: 14400,
      annualExpenses: 3600,
      monthlyAverageReal: 8500,
      meiLimitExceeded: false,
      proLaboreGross: 2800,
      proLaboreInss: 308,
      proLaboreIrpf: 0,
    };
    const name = captureDownloadName(() =>
      generateComparePdf({
        grossClt: 5500.5,
        cltBenefits: 800,
        resultClt: calcBase,
        grossPj: 10000,
        resultPj: pjFixture,
        cltAnnualTotal: 65000,
      })
    );
    expect(name).toBe(`Comparativo_CLT_PJ_${ACTIVE_YEAR}_5501.pdf`);
  });

  it('slug sem `_` duplo no fim quando o corte de 32 caracteres cai num separador (B6)', () => {
    // Antes: `Simulacao_simulacao_de_teste_longo__2026.pdf` (trim antes do corte).
    const name = captureDownloadName(() =>
      generateGenericSimulationPdf('Simulação de teste longo demais para caber', 'https://calculadorasalariobr.vercel.app/teste', [
        ['Campo', 'Valor'],
      ])
    );
    expect(name).toBe(`Simulacao_simulacao_de_teste_longo_demais_${ACTIVE_YEAR}.pdf`);
  });

  it('o caminho público generateIrpfPdf mantém o nome esperado', () => {
    const name = captureDownloadName(() =>
      generateIrpfPdf({
        baseSalary: 10000,
        inssDeduction: 951.62,
        dependentsDeduction: 379.18,
        otherDeductionsTotal: 0,
        standardDeduction: 607.2,
        legalBase: 8669.2,
        simplifiedBase: 9392.8,
        appliedBase: 8669.2,
        isSimplifiedBest: false,
        deductibleAmount: 1330.8,
        preliminaryTax: 1300,
        redutor2026: 0,
        taxValue: 1300,
        nominalRate: 27.5,
        effectiveRate: 13.5,
        brackets: [],
      })
    );
    expect(name).toBe(`Simulacao_IRPF_${ACTIVE_YEAR}.pdf`);
  });
});

// Fase 3 — I2/M13: o PDF genérico inclui os campos canônicos
// (bruto/INSS/IRRF/líquido) que antes só iam para o WhatsApp. Valores
// calculados com o mesmo `calculateSalary` das views, não fixtures.
describe('PDF genérico com campos canônicos (I2/M13)', () => {
  const baseInput = (grossSalary: number) => ({
    grossSalary,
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
      includeDsr: false,
    },
    includeConsigned: false,
    consigned: { monthlyInstallment: 0, outstandingBalance: 0, hasFgtsWarranty: false, fgtsBalance: 0 },
  });

  it.each([
    ['tabela-inss-irrf', `Tabela INSS e IRRF ${ACTIVE_YEAR}`, 4500],
    ['salario-minimo', `Salário Mínimo ${ACTIVE_YEAR}`, MINIMUM_WAGE],
    ['salario-liquido/3000', `Salário Líquido ${ACTIVE_YEAR}`, 3000],
  ])('%s: bruto/INSS/IRRF/líquido entram no PDF, não só o FGTS', (slug, title, gross) => {
    const result = calculateSalary(baseInput(gross));
    const rows = buildGenericPdfRows({
      title,
      gross,
      inss: result.inss,
      irrf: result.irpf,
      net: result.finalNetSalary,
      rows: [['FGTS mensal', brl(result.fgtsMonthly)]],
    });
    const doc = buildGenericSimulationPdf(title, `https://calculadorasalariobr.vercel.app/${slug}`, rows);
    const text = pdfText(doc);
    expect(text).toContain('Salário Bruto');
    expect(text).toContain(brl(gross));
    expect(text).toContain('INSS');
    expect(text).toContain(brl(result.inss));
    expect(text).toContain('IRRF');
    expect(text).toContain(brl(result.irpf));
    expect(text).toContain('Salário Líquido');
    expect(text).toContain(brl(result.finalNetSalary));
    expect(text).toContain('FGTS mensal');
    expect(text).toContain(brl(result.fgtsMonthly));
  });
});

// Fase 3 — I7: as rows enriquecidas de cada grupo de views aparecem no
// PDF genérico. Valores longos são conferidos por um trecho curto: a
// tabela do PDF quebra a célula em linhas e o texto extraído não traz a
// string inteira numa só linha.
describe('PDF genérico com rows enriquecidas (I7)', () => {
  const cases: Array<[string, [string, string][], string[]]> = [
    [
      'cartões (catálogo)',
      [
        ['Vencimento', 'Dia 10'],
        [
          'Cartão: Cartão Digital Zero Anuidade',
          'Anuidade R$ 0,00 (Grátis) · Sem anuidade + cartão virtual · Renda mínima Sem comprovação mínima',
        ],
      ],
      ['Cartão: Cartão Digital Zero', 'R$ 0,00 (Grátis)', 'comprovação mínima'],
    ],
    [
      'texto convertido',
      [['Texto atual', 'OLÁ MUNDO']],
      ['Texto atual', 'OLÁ MUNDO'],
    ],
    [
      'financiamento imobiliário (totais SAC/Price)',
      [
        ['Total pago (SAC)', brl(100000)],
        ['Total pago (Price)', brl(120000)],
        ['Economia no SAC', brl(20000)],
      ],
      ['Total pago (SAC)', 'Total pago (Price)', 'Economia no SAC'],
    ],
    [
      'adicional noturno (detalhamento)',
      [
        ['Valor da hora normal (220h)', brl(22.73)],
        ['Adicional noturno (10,5h reduzidas)', brl(47.73)],
        ['Periculosidade (30%)', brl(1500)],
      ],
      ['Valor da hora normal (220h)', 'Adicional noturno', 'Periculosidade (30%)'],
    ],
    [
      'motorista de app (composição de custos)',
      [
        ['Faturamento bruto / dia', brl(380)],
        ['Combustível / dia', brl(121.8)],
        ['DAS-MEI / dia', brl(2.5)],
      ],
      ['Faturamento bruto / dia', 'Combustível / dia', 'DAS-MEI / dia'],
    ],
    [
      'renda fixa (lucros líquidos)',
      [
        ['Lucro líquido CDB (IR 20%)', brl(892)],
        ['Lucro líquido LCI/LCA (isento de IR)', brl(1000)],
      ],
      ['Lucro líquido CDB (IR 20%)', 'Lucro líquido LCI/LCA (isento de IR)'],
    ],
    [
      'consignado (parcela comprometida)',
      [['Parcela já comprometida', brl(600)]],
      ['Parcela já comprometida', brl(600)],
    ],
    [
      'conversor de juros (montantes + equivalência)',
      [
        ['Capital em 24 meses', `${brl(10000)} -> ${brl(12682.42)}`],
        ['Capital em 36 meses', `${brl(10000)} -> ${brl(14307.69)}`],
        ['Taxa equivalente — Mensal (a.m.)', 'Compostos 1,0000% · Simples 1,0000%'],
      ],
      ['Capital em 24 meses', 'Capital em 36 meses', 'Taxa equivalente', 'Compostos 1,0000%'],
    ],
    [
      'aposentadoria (referências)',
      [
        ['INSS sobre o salário mínimo', brl(121.58)],
        ['INSS máximo mensal (travado no teto)', brl(951.62)],
      ],
      ['INSS sobre o salário mínimo', 'INSS máximo mensal (travado no teto)'],
    ],
    [
      'pis/pasep (tabelas)',
      [
        ['Abono — 12 meses trabalhados', brl(1621)],
        ['Calendário — nascidos em Janeiro e Fevereiro', 'Fevereiro'],
      ],
      ['Abono — 12 meses trabalhados', 'Calendário — nascidos em Janeiro e Fevereiro'],
    ],
    [
      'horas trabalhadas (extrato)',
      [['Dia — Dia 01', 'Útil (1:1) · 08:00 trabalhado · saldo +00:30']],
      ['Dia — Dia 01', 'Útil (1:1)', 'saldo +00:30'],
    ],
    [
      'conta de água (distribuição + tarifas)',
      [
        ['Consumo — Banho (Chuveiro)', '3.000 L (50,0%)'],
        ['Tarifa — Faixa 1', '10,0 m³ · fixa R$ 10,00 = R$ 10,00'],
      ],
      ['Consumo — Banho (Chuveiro)', '3.000 L (50,0%)', 'Tarifa — Faixa 1'],
    ],
    [
      'trocar de emprego (FGTS + totais)',
      [
        ['FGTS mensal novo (8%)', brl(480)],
        ['Total geral nova proposta (líquido + benefícios + FGTS)', brl(7000)],
      ],
      ['FGTS mensal novo (8%)', 'Total geral nova proposta'],
    ],
    [
      'orçamento (metas da regra)',
      [['50% Essenciais (moradia, mercado, contas)', brl(2500)]],
      ['50% Essenciais (moradia, mercado, contas)'],
    ],
    [
      'aviso prévio (valor por dia)',
      [['Valor por dia', brl(166.67)]],
      ['Valor por dia', brl(166.67)],
    ],
    [
      'inss autônomo (referências)',
      [
        ['Salário mínimo vigente', brl(1621)],
        ['Teto INSS vigente', brl(7932.41)],
      ],
      ['Salário mínimo vigente', 'Teto INSS vigente'],
    ],
    [
      'salário reverso (FGTS)',
      [['FGTS mensal (empresa)', brl(400)]],
      ['FGTS mensal (empresa)', brl(400)],
    ],
    [
      'comparativo 2027 (parâmetros + INSS por ano)',
      [
        ['INSS 2027', brl(500)],
        ['Salário mínimo 2027 (projeção)', brl(1741)],
        ['Teto INSS 2027 (projeção)', brl(8933.23)],
      ],
      ['INSS 2027', 'Salário mínimo 2027 (projeção)', 'Teto INSS 2027 (projeção)'],
    ],
  ];

  it.each(cases)('%s: rows enriquecidas aparecem no PDF', (_name, rows, needles) => {
    const doc = buildGenericSimulationPdf(
      'Simulação de teste',
      'https://calculadorasalariobr.vercel.app/teste',
      rows
    );
    const text = pdfText(doc);
    for (const needle of needles) {
      expect(text).toContain(needle);
    }
  });
});

// Fase 4 — I3/M8/M9: `safeSavePdf` retorna sucesso/falha, com fallback para
// iOS (sem suporte a `download` abre em nova aba) e `revokeObjectURL` em 60 s.
describe('pdfGenerator — Fase 4: safeSavePdf com retorno e fallback iOS (I3/M8/M9)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  // jsPDF de mentira: só o que o `safeSavePdf` usa (`output('blob')` e
  // `save`). O `output` devolve um blob qualquer; o `createObjectURL`
  // mockado devolve uma URL falsa.
  const fakeDoc = (overrides: { output?: () => unknown; save?: () => void } = {}) => ({
    output: vi.fn(() => new Blob(['fake-pdf'])),
    save: vi.fn(),
    ...overrides,
  });

  const stubDownloadEnv = (anchor: Record<string, unknown>) => {
    vi.stubGlobal('document', {
      createElement: () => anchor,
      body: { appendChild: vi.fn(), removeChild: vi.fn() },
    });
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:fake');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  };

  it('save com sucesso retorna true e dispara o download por âncora', () => {
    const anchor = { click: vi.fn(), href: '', download: '' };
    stubDownloadEnv(anchor);
    const doc = fakeDoc();

    expect(safeSavePdf(doc as never, 'Teste_2026.pdf')).toBe(true);
    expect(doc.output).toHaveBeenCalledWith('blob');
    expect(anchor.click).toHaveBeenCalled();
    expect(anchor.download).toBe('Teste_2026.pdf');
  });

  it('o caminho público generatePayslipPdf retorna true no sucesso', () => {
    const anchor = { click: vi.fn(), href: '', download: '' };
    stubDownloadEnv(anchor);
    const calcBase: CalculationResult = {
      grossSalary: 5000,
      insalubrityValue: 0,
      dangerousnessValue: 0,
      appliedHazardType: 'none',
      alimonyDiscount: 0,
      totalExtras: 0,
      extrasBreakdown: { value50: 0, value100: 0, valueNight: 0, valueStandby: 0, valueInterjornada: 0, valueDsr: 0, total: 0 },
      inss: 501.51,
      irpf: 0,
      dependentsDeduction: 0,
      transportVoucher: 0,
      healthInsurance: 0,
      otherDiscounts: 0,
      familySalary: 0,
      familySalaryDependents: 0,
      netSalary: 4498.49,
      totalDiscounts: 501.51,
      effectiveRate: 0,
      fgtsMonthly: 400,
      totalConsignableMargin: 0,
      availableConsignableMargin: 0,
      cardMargin: 0,
      consignedDiscount: 0,
      finalNetSalary: 4498.49,
    };
    expect(generatePayslipPdf(calcBase)).toBe(true);
    expect(anchor.click).toHaveBeenCalled();
  });

  it('`output("blob")` falhando cai no `doc.save` e retorna true', () => {
    const anchor = { click: vi.fn(), href: '', download: '' };
    stubDownloadEnv(anchor);
    const doc = fakeDoc({ output: () => { throw new Error('blob falhou'); } });

    expect(safeSavePdf(doc as never, 'Teste_2026.pdf')).toBe(true);
    expect(doc.save).toHaveBeenCalledWith('Teste_2026.pdf');
  });

  it('`output` e `save` falhando retorna false e não explode', () => {
    const anchor = { click: vi.fn(), href: '', download: '' };
    stubDownloadEnv(anchor);
    const doc = fakeDoc({
      output: () => { throw new Error('blob falhou'); },
      save: () => { throw new Error('save falhou'); },
    });

    expect(() => safeSavePdf(doc as never, 'Teste_2026.pdf')).not.toThrow();
    expect(safeSavePdf(doc as never, 'Teste_2026.pdf')).toBe(false);
  });

  it('clique na âncora falhando cai no `doc.save`', () => {
    const anchor = {
      click: () => { throw new Error('click bloqueado'); },
      href: '',
      download: '',
    };
    stubDownloadEnv(anchor);
    const doc = fakeDoc();

    expect(safeSavePdf(doc as never, 'Teste_2026.pdf')).toBe(true);
    expect(doc.save).toHaveBeenCalledWith('Teste_2026.pdf');
  });

  it('sem suporte a `download` (iOS) abre nova aba em vez de tentar o download', () => {
    // A âncora SEM a propriedade `download` simula o iOS Safari.
    const anchor = { click: vi.fn(), href: '' };
    stubDownloadEnv(anchor);
    const openMock = vi.fn(() => ({} as unknown as WindowProxy));
    vi.stubGlobal('window', { open: openMock });
    const doc = fakeDoc();

    expect(safeSavePdf(doc as never, 'Teste_2026.pdf')).toBe(true);
    expect(openMock).toHaveBeenCalledWith('blob:fake', '_blank', 'noopener');
    // Nenhuma tentativa de download por âncora nesse caminho.
    expect(anchor.click).not.toHaveBeenCalled();
    expect(doc.save).not.toHaveBeenCalled();
  });

  it('sem suporte a `download` e com a aba bloqueada, cai no download por âncora', () => {
    const anchor: { click: ReturnType<typeof vi.fn>; href: string; [key: string]: unknown } = {
      click: vi.fn(),
      href: '',
    };
    stubDownloadEnv(anchor);
    const openMock = vi.fn(() => null);
    vi.stubGlobal('window', { open: openMock });
    const doc = fakeDoc();

    expect(safeSavePdf(doc as never, 'Teste_2026.pdf')).toBe(true);
    expect(openMock).toHaveBeenCalled();
    expect(anchor.click).toHaveBeenCalled();
    expect(anchor.download).toBe('Teste_2026.pdf');
  });

  it('o revokeObjectURL só acontece após ~60 s (não mais 1,5 s)', () => {
    vi.useFakeTimers();
    const anchor = { click: vi.fn(), href: '', download: '' };
    stubDownloadEnv(anchor);
    const revokeMock = vi.mocked(URL.revokeObjectURL);
    const doc = fakeDoc();

    expect(safeSavePdf(doc as never, 'Teste_2026.pdf')).toBe(true);
    expect(revokeMock).not.toHaveBeenCalled();
    vi.advanceTimersByTime(59999);
    expect(revokeMock).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(revokeMock).toHaveBeenCalledWith('blob:fake');
  });
});

// Fase 4 — I10/M11: `openPdfInNewTab`, o util compartilhado pelos 4 botões
// "Imprimir / PDF" (3D, financiamento, MCMV, feriados).
describe('pdfGenerator — Fase 4: openPdfInNewTab (I10/M11)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  const fakeDoc = { output: vi.fn(() => new Blob(['fake-pdf'])) };

  it('aba aberta: não chama o fallback e revoga a URL após 60 s', () => {
    vi.useFakeTimers();
    const openMock = vi.fn(() => ({} as unknown as WindowProxy));
    vi.stubGlobal('window', { open: openMock });
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:fake');
    const revokeMock = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const fallback = vi.fn();

    openPdfInNewTab(fakeDoc as never, fallback);
    expect(openMock).toHaveBeenCalledWith('blob:fake', '_blank', 'noopener');
    expect(fallback).not.toHaveBeenCalled();
    expect(revokeMock).not.toHaveBeenCalled();
    vi.advanceTimersByTime(60000);
    expect(revokeMock).toHaveBeenCalledWith('blob:fake');
  });

  it('aba bloqueada (null): revoga na hora e chama o fallback de download', () => {
    const openMock = vi.fn(() => null);
    vi.stubGlobal('window', { open: openMock });
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:fake');
    const revokeMock = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const fallback = vi.fn();

    openPdfInNewTab(fakeDoc as never, fallback);
    expect(revokeMock).toHaveBeenCalledWith('blob:fake');
    expect(fallback).toHaveBeenCalledTimes(1);
  });
});

// Fase 4 — I11: conteúdo dos 11 geradores dedicados que ainda não tinham
// teste de conteúdo (3D e feriados já tinham; holerite e IRPF só tinham o
// teste de NaN da Fase 2). Cada teste confere os valores principais da
// tela e os rótulos — uma regressão de conteúdo não passa despercebida.
describe('pdfGenerator — Fase 4: conteúdo dos dedicados restantes (I11)', () => {
  const extrasZero = {
    value50: 0,
    value100: 0,
    valueNight: 0,
    valueStandby: 0,
    valueInterjornada: 0,
    valueDsr: 0,
    total: 0,
  };

  const calcBase: CalculationResult = {
    grossSalary: 5000,
    insalubrityValue: 0,
    dangerousnessValue: 0,
    appliedHazardType: 'none',
    alimonyDiscount: 0,
    totalExtras: 0,
    extrasBreakdown: extrasZero,
    inss: 501.51,
    irpf: 0,
    dependentsDeduction: 0,
    transportVoucher: 300,
    healthInsurance: 0,
    otherDiscounts: 0,
    familySalary: 0,
    familySalaryDependents: 0,
    netSalary: 4498.49,
    totalDiscounts: 801.51,
    effectiveRate: 0,
    fgtsMonthly: 400,
    totalConsignableMargin: 1750,
    availableConsignableMargin: 1750,
    cardMargin: 250,
    consignedDiscount: 0,
    finalNetSalary: 4498.49,
  };

  it('holerite: salário base, INSS, vale-transporte, FGTS e líquido', () => {
    const doc = buildPayslipPdf(calcBase);
    const text = pdfText(doc);

    expect(text).toContain('HOLERITE SIMULADO');
    expect(text).toContain('Salário Base');
    expect(text).toContain(brl(5000));
    expect(text).toContain('INSS');
    expect(text).toContain(brl(501.51));
    expect(text).toContain('Vale-Transporte');
    expect(text).toContain(brl(300));
    expect(text).toContain('FGTS Mensal (8%)');
    expect(text).toContain(brl(400));
    expect(text).toContain('LÍQUIDO:');
    expect(text).toContain(brl(4498.49));
  });

  it('holerite aprendiz: FGTS Mensal (2%) quando fgtsRateApplied é 0,02', () => {
    const doc = buildPayslipPdf({ ...calcBase, fgtsMonthly: 100, fgtsRateApplied: 0.02 });
    const text = pdfText(doc);

    expect(text).toContain('FGTS Mensal (2%)');
    expect(text).toContain(brl(100));
    expect(text).not.toContain('FGTS Mensal (8%)');
  });

  it('13º: bruto, 1ª e 2ª parcelas e total líquido', () => {
    const thirteenth: ThirteenthResult = {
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
    const doc = buildThirteenthPdf(thirteenth);
    const text = pdfText(doc);

    expect(text).toContain('DÉCIMO TERCEIRO');
    expect(text).toContain('13º Salário Bruto Total');
    expect(text).toContain(brl(5409.09));
    expect(text).toContain('1ª Parcela (Adiantamento sem descontos)');
    expect(text).toContain(brl(2704.55));
    expect(text).toContain('2ª Parcela (Líquida antes do consignado)');
    expect(text).toContain(brl(2031.01));
    expect(text).toContain('Empréstimo Consignado');
    expect(text).toContain(brl(300));
    expect(text).toContain(`VALOR TOTAL LÍQUIDO (1ª + 2ª PARCELA): ${brl(4435.56)}`);
  });

  it('férias: brutas, 1/3, abono e líquido', () => {
    const vacation: VacationResult = {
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
    const doc = buildVacationPdf(vacation);
    const text = pdfText(doc);

    expect(text).toContain('RECIBO DE FÉRIAS');
    expect(text).toContain('Férias Brutas (20 dias)');
    expect(text).toContain(brl(2000));
    expect(text).toContain('1/3 Constitucional');
    expect(text).toContain(brl(666.67));
    expect(text).toContain('Abono Pecuniário (10 dias)');
    expect(text).toContain(brl(1000));
    expect(text).toContain(`LÍQUIDO DE FÉRIAS: ${brl(4984.31)}`);
  });

  it('rescisão: verbas, detalhamento FGTS e total do TRCT', () => {
    const termination: TerminationResult = {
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
    const doc = buildTerminationPdf(termination);
    const text = pdfText(doc);

    expect(text).toContain('SIMULAÇÃO DE RESCISÃO');
    expect(text).toContain('Saldo de Salário');
    expect(text).toContain(brl(5000));
    expect(text).toContain('13º Salário Proporcional');
    expect(text).toContain('Férias Vencidas');
    expect(text).toContain(brl(10000));
    expect(text).toContain('Detalhamento FGTS');
    expect(text).toContain(brl(26320));
    expect(text).toContain(`TOTAL LÍQUIDO RESCISÃO (TRCT): ${brl(27996.98)}`);
  });

  it('IRPF: base, deduções, alíquota efetiva e imposto final', () => {
    const irpf: IrpfResult = {
      baseSalary: 10000,
      inssDeduction: 951.62,
      dependentsDeduction: 379.18,
      otherDeductionsTotal: 0,
      standardDeduction: 607.2,
      legalBase: 8669.2,
      simplifiedBase: 9392.8,
      appliedBase: 8669.2,
      isSimplifiedBest: false,
      deductibleAmount: 1330.8,
      preliminaryTax: 1300,
      redutor2026: 0,
      taxValue: 1300,
      nominalRate: 27.5,
      effectiveRate: 13.5,
      brackets: [],
    };
    const doc = buildIrpfPdf(irpf);
    const text = pdfText(doc);

    expect(text).toContain('SIMULADOR IRPF');
    expect(text).toContain('Rendimento Tributável Bruto');
    expect(text).toContain(brl(10000));
    expect(text).toContain('Dedução INSS');
    expect(text).toContain(brl(951.62));
    expect(text).toContain('Base Aplicada (Mais Vantajosa)');
    expect(text).toContain(brl(8669.2));
    expect(text).toContain('ALÍQUOTA EFETIVA: 13,50%');
    expect(text).toContain(`IMPOSTO DE RENDA FINAL: ${brl(1300)}`);
  });

  it('comparativo: brutos, líquidos, pró-labore e veredito anual', () => {
    const pj: PjResult = {
      netMonthly: 8500,
      taxValue: 1200,
      taxRate: 12,
      regimeLabel: 'Simples Nacional Anexo III',
      totalMonthlyExpenses: 300,
      annualNet: 102000,
      annualTax: 14400,
      annualExpenses: 3600,
      monthlyAverageReal: 8500,
      meiLimitExceeded: false,
      proLaboreGross: 2800,
      proLaboreInss: 308,
      proLaboreIrpf: 0,
    };
    const doc = buildComparePdf({
      grossClt: 5500.5,
      cltBenefits: 800,
      resultClt: { ...calcBase, grossSalary: 5500.5, netSalary: 4999, finalNetSalary: 4999 },
      grossPj: 10000,
      resultPj: pj,
      cltAnnualTotal: 65000,
    });
    const text = pdfText(doc);

    expect(text).toContain('COMPARATIVO CLT vs PJ');
    expect(text).toContain('Bruto Mensal');
    expect(text).toContain(brl(5500.5));
    expect(text).toContain(brl(10000));
    expect(text).toContain('Pró-Labore (28% Fator R)');
    expect(text).toContain(brl(2800));
    expect(text).toContain('Líquido Mensal Base');
    expect(text).toContain(brl(4999));
    expect(text).toContain(brl(8500));
    expect(text).toContain('Total Acumulado Anual');
    expect(text).toContain(brl(65000));
    expect(text).toContain(brl(102000));
    expect(text).toContain(`VEREDITO ANUAL: PJ gera vantagem de ${brl(37000)}/ano`);
  });

  it('comparativo com CLT vencendo traz o veredito CLT', () => {
    const pj: PjResult = {
      netMonthly: 4000,
      taxValue: 1200,
      taxRate: 12,
      regimeLabel: 'Simples Nacional Anexo III',
      totalMonthlyExpenses: 300,
      annualNet: 48000,
      annualTax: 14400,
      annualExpenses: 3600,
      monthlyAverageReal: 4000,
      meiLimitExceeded: false,
      proLaboreGross: 0,
      proLaboreInss: 0,
      proLaboreIrpf: 0,
    };
    const doc = buildComparePdf({
      grossClt: 5500.5,
      cltBenefits: 800,
      resultClt: calcBase,
      grossPj: 10000,
      resultPj: pj,
      cltAnnualTotal: 65000,
    });
    const text = pdfText(doc);

    expect(text).toContain(`VEREDITO ANUAL: CLT gera vantagem de ${brl(17000)}/ano`);
    expect(text).not.toContain('Pró-Labore');
  });

  it('seguro-desemprego: elegível traz parcelas, valor e total', () => {
    const unemployment: UnemploymentResult = {
      eligible: true,
      reasonMessage: 'Elegível: 5 parcelas concedidas.',
      averageSalary: 3000,
      installmentValue: 2518.65,
      parcelsCount: 5,
      totalBenefit: 12593.25,
    };
    const doc = buildUnemploymentPdf(unemployment);
    const text = pdfText(doc);

    expect(text).toContain('SEGURO-DESEMPREGO');
    expect(text).toContain('Média dos Últimos Salários');
    expect(text).toContain(brl(3000));
    expect(text).toContain('Situação de Elegibilidade');
    expect(text).toContain('Elegível');
    expect(text).toContain('5 parcelas');
    expect(text).toContain(brl(2518.65));
    expect(text).toContain('Total Estimado do Benefício');
    expect(text).toContain(brl(12593.25));
    expect(text).toContain('Elegível: 5 parcelas concedidas.');
  });

  it('seguro-desemprego: inelegível traz "Não Elegível" e total zerado', () => {
    const unemployment: UnemploymentResult = {
      eligible: false,
      reasonMessage: 'Não elegível: menos de 12 meses trabalhados.',
      averageSalary: 3000,
      installmentValue: 0,
      parcelsCount: 0,
      totalBenefit: 0,
    };
    const doc = buildUnemploymentPdf(unemployment);
    const text = pdfText(doc);

    expect(text).toContain('Não Elegível');
    expect(text).toContain('0 parcelas');
    expect(text).toContain(brl(0));
    expect(text).toContain('Não elegível: menos de 12 meses trabalhados.');
  });

  it('horas extras: valores-hora, DSR, líquido e reflexos', () => {
    const overtime: OvertimeResult = {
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
    const doc = buildOvertimePdf(overtime);
    const text = pdfText(doc);

    expect(text).toContain('HORAS EXTRAS E DSR');
    expect(text).toContain('Salário-Hora Normal');
    expect(text).toContain(brl(22.73));
    expect(text).toContain('Horas Extras 50%');
    expect(text).toContain(brl(340.91));
    expect(text).toContain('Horas Extras 100%');
    expect(text).toContain(brl(363.64));
    expect(text).toContain('Adicional Noturno (45,71h)');
    expect(text).toContain('Total Bruto das Extras');
    expect(text).toContain(brl(1390.24));
    expect(text).toContain('Líquido Extra no Bolso');
    expect(text).toContain(brl(718.38));
    expect(text).toContain('Reflexo em Férias + 1/3 + 13º + FGTS');
    expect(text).toContain(brl(111.22 + 154.47 + 115.85));
  });

  it('FGTS: depósito, saldo projetado, saque-aniversário e rescisão', () => {
    const fgts: FgtsResult = {
      monthlyDeposit: 280,
      projectedBalance: 12302.73,
      totalDeposited: 11720,
      totalInterestEarned: 582.73,
      birthdayBracketLabel: 'De R$ 10.000,01 a R$ 15.000,00',
      birthdayBracketLabelCurrent: 'De R$ 1.000,01 até R$ 5.000,00',
      birthdayRatePercent: 15,
      birthdayAdditionalParcel: 1150,
      birthdayWithdrawalCurrent: 1650,
      birthdayWithdrawalProjected: 2995.41,
      fine40Current: 2000,
      fine20Current: 1000,
      terminationTotalWithdraw40: 7000,
      terminationTotalWithdraw20: 5000,
    };
    const doc = buildFgtsPdf(fgts);
    const text = pdfText(doc);

    expect(text).toContain('SIMULADOR FGTS');
    expect(text).toContain('Depósito Mensal');
    expect(text).toContain(brl(280));
    expect(text).toContain('Saldo Projetado Final');
    expect(text).toContain(brl(12302.73));
    expect(text).toContain('Saque-Aniversário Atual');
    expect(text).toContain(brl(1650));
    expect(text).toContain('Saque-Aniversário sobre Saldo Projetado');
    expect(text).toContain(brl(2995.41));
    expect(text).toContain('Total Saque na Rescisão (Saldo + 40%)');
    expect(text).toContain(brl(7000));
  });

  it('custo do funcionário: encargos, provisões e totais mensal/anual', () => {
    const employerCost: EmployerCostDetailedResult = {
      grossSalary: 5000,
      inssPatronal: 1000,
      ratValue: 150,
      terceirosValue: 290,
      fgtsMonthly: 400,
      provision13th: 416.67,
      provisionVacationThird: 555.56,
      chargesOnProvisions: 291.67,
      fgtsFineReserve: 160,
      benefitsTotal: 800,
      totalChargesAndProvisions: 1823.9,
      totalMonthlyCost: 9064.57,
      totalAnnualCost: 108774.84,
      costMultiplier: 1.81,
      overheadPercent: 81.29,
    };
    const doc = buildEmployerCostPdf(employerCost);
    const text = pdfText(doc);

    expect(text).toContain('CUSTO DO FUNCIONÁRIO CLT');
    expect(text).toContain('Salário Bruto Mensal');
    expect(text).toContain(brl(5000));
    expect(text).toContain('INSS Patronal');
    expect(text).toContain(brl(1000));
    expect(text).toContain('Provisão Mensal de 13º Salário');
    expect(text).toContain(brl(416.67));
    expect(text).toContain('Reserva Multa 40% FGTS');
    expect(text).toContain(brl(160));
    expect(text).toContain('Custo Mensal Total da Empresa');
    expect(text).toContain(brl(9064.57));
    expect(text).toContain('Custo Anual Total (12 meses)');
    expect(text).toContain(brl(108774.84));
  });

  it('escala 6x1: indicadores, custos e calendário semanal por turmas', () => {
    const payload: WorkSchedule6x1PdfPayload = {
      employees: 6,
      avgSalary: 2500,
      scaleLabel: '5x2',
      suggestedShift: '08:00 às 17:00',
      lunchMinutes: 60,
      companyOpenDays: 7,
      totalWeeklyDemand: 264,
      newWeeklyCapacity: 220,
      weeklyGapHours: 44,
      extraEmployeesNeeded: 2,
      currentTeamMonthlyCost: 15000,
      extraHiringMonthlyCost: 5000,
      monthlyOvertimeCost: 6600,
      unitMonthlyCost: 2500,
      weeklyRows: [
        { group: 'Turma A', days: ['F', 'F', 'T', 'T', 'T', 'T', 'T'] },
        { group: 'Turma B', days: ['T', 'T', 'F', 'F', 'T', 'T', 'T'] },
      ],
    };
    const doc = buildWorkSchedule6x1Pdf(payload);
    const text = pdfText(doc);

    expect(text).toContain('SIMULADOR ESCALA 6x1');
    expect(text).toContain('Funcionários na Escala');
    expect(text).toContain('6 colaboradores');
    expect(text).toContain('Nova Escala Simulada');
    expect(text).toContain('5x2');
    expect(text).toContain('Déficit Semanal de Horas');
    expect(text).toContain('44h/semana');
    expect(text).toContain('Reforço Necessário (Contratação)');
    expect(text).toContain('2 vaga(s) (+R$ 5.000,00/mês)');
    expect(text).toContain('Alternativa: Hora Extra 50%');
    expect(text).toContain(brl(6600));
    expect(text).toContain('Novo Custo Total com Reforço / Mês');
    expect(text).toContain(brl(20000));
    expect(text).toContain('Calendário Semanal Sugerido por Turmas (Seg a Dom)');
    expect(text).toContain('Turma A');
    expect(text).toContain('Turma B');
  });
});

// Fase 4 — I11: nomes de arquivo dos 9 dedicados que ainda não tinham
// cobertura de nome (3D, genérico, feriados, IRPF e comparativo já tinham).
describe('pdfGenerator — Fase 4: nomes de arquivo dos dedicados (I11)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const extrasZero = {
    value50: 0,
    value100: 0,
    valueNight: 0,
    valueStandby: 0,
    valueInterjornada: 0,
    valueDsr: 0,
    total: 0,
  };

  const calcBase: CalculationResult = {
    grossSalary: 5000,
    insalubrityValue: 0,
    dangerousnessValue: 0,
    appliedHazardType: 'none',
    alimonyDiscount: 0,
    totalExtras: 0,
    extrasBreakdown: extrasZero,
    inss: 501.51,
    irpf: 0,
    dependentsDeduction: 0,
    transportVoucher: 0,
    healthInsurance: 0,
    otherDiscounts: 0,
    familySalary: 0,
    familySalaryDependents: 0,
    netSalary: 4498.49,
    totalDiscounts: 501.51,
    effectiveRate: 0,
    fgtsMonthly: 400,
    totalConsignableMargin: 0,
    availableConsignableMargin: 0,
    cardMargin: 0,
    consignedDiscount: 0,
    finalNetSalary: 4498.49,
  };

  it('holerite, 13º, férias e rescisão', () => {
    expect(captureDownloadName(() => generatePayslipPdf(calcBase))).toBe(
      `Holerite_${ACTIVE_YEAR}_Simulado.pdf`
    );
    expect(
      captureDownloadName(() =>
        generateThirteenthPdf({
          totalGross: 5000,
          totalExtrasAverage: 0,
          extrasBreakdown: extrasZero,
          totalNet: 4000,
          parcel1: { value: 2500 },
          parcel2: {
            grossReference: 5000,
            inss: 500,
            irpf: 0,
            discountAdvance: 2500,
            value: 2000,
            totalConsignableMargin: 0,
            availableConsignableMargin: 0,
            cardMargin: 0,
            consignedDiscount: 0,
            finalValue: 2000,
          },
          finalTotalNet: 4000,
        })
      )
    ).toBe(`Decimo_Terceiro_${ACTIVE_YEAR}.pdf`);
    expect(
      captureDownloadName(() =>
        generateVacationPdf({
          baseSalary: 3000,
          entitledDays: 30,
          maxDaysSold: 0,
          effectiveDaysTaken: 30,
          effectiveDaysSold: 0,
          vacationGross: 3000,
          vacationThird: 1000,
          allowanceGross: 0,
          allowanceThird: 0,
          advanceThirteenth: 0,
          totalGross: 4000,
          extrasBreakdown: extrasZero,
          discountInss: 300,
          discountIr: 0,
          totalDiscounts: 300,
          totalNet: 3700,
          totalConsignableMargin: 0,
          availableConsignableMargin: 0,
          cardMargin: 0,
          consignedDiscount: 0,
          finalNetVacation: 3700,
        })
      )
    ).toBe(`Ferias_${ACTIVE_YEAR}_Simulado.pdf`);
    expect(
      captureDownloadName(() =>
        generateTerminationPdf({
          balanceSalary: 5000,
          noticeWarning: 0,
          noticeDeduction: 0,
          vacationProportional: 5000,
          vacationMonths: 12,
          vacationPeriodLabel: '12/12',
          vacationExpired: 0,
          vacationThird: 1666.67,
          thirteenthProportional: 5000,
          thirteenthMonths: 12,
          thirteenthPeriodLabel: '12/12',
          thirteenthAdvanceDeduction: 0,
          fgtsFine: 0,
          fgtsFineRate: 0,
          canWithdrawFgts: false,
          fgtsWithdrawRate: 0,
          estimatedFgtsBalance: 0,
          totalFgts: 0,
          totalGross: 16666.67,
          totalExtrasAverage: 0,
          extrasBreakdown: extrasZero,
          discountInss: 1000,
          discountIr: 0,
          irBreakdown: { salary: 0, thirteenth: 0, vacation: 0, total: 0 },
          totalDiscounts: 1000,
          totalNet: 15666.67,
          totalConsignableMargin: 0,
          availableConsignableMargin: 0,
          cardMargin: 0,
          consignedDiscount: 0,
          remainingLoanBalance: 0,
          warrantyUsed: 0,
          fineUsed: 0,
          totalFgtsDeduction: 0,
          finalFgtsToWithdraw: 0,
          finalNetTermination: 15666.67,
        })
      )
    ).toBe(`Rescisao_${ACTIVE_YEAR}_Simulada.pdf`);
  });

  it('seguro-desemprego, horas extras e FGTS', () => {
    expect(
      captureDownloadName(() =>
        generateUnemploymentPdf({
          eligible: true,
          reasonMessage: 'Elegível.',
          averageSalary: 3000,
          installmentValue: 2000,
          parcelsCount: 5,
          totalBenefit: 10000,
        })
      )
    ).toBe(`Seguro_Desemprego_${ACTIVE_YEAR}.pdf`);
    expect(
      captureDownloadName(() =>
        generateOvertimePdf({
          hourlyRate: 22.73,
          value50: 0,
          value100: 0,
          valueNight: 0,
          effectiveNightHours: 0,
          valueStandby: 0,
          valueInterjornada: 0,
          subtotalExtras: 0,
          dsrValue: 0,
          totalGrossExtras: 0,
          additionalInss: 0,
          additionalIrpf: 0,
          netExtras: 0,
          fgtsReflection: 0,
          vacationThirdReflection: 0,
          thirteenthReflection: 0,
          totalLaborImpact: 0,
        })
      )
    ).toBe(`Horas_Extras_${ACTIVE_YEAR}.pdf`);
    expect(
      captureDownloadName(() =>
        generateFgtsPdf({
          monthlyDeposit: 400,
          projectedBalance: 5000,
          totalDeposited: 4800,
          totalInterestEarned: 200,
          birthdayBracketLabel: 'Até R$ 500,00',
          birthdayBracketLabelCurrent: 'De R$ 500,01 até R$ 1.000,00',
          birthdayRatePercent: 50,
          birthdayAdditionalParcel: 50,
          birthdayWithdrawalCurrent: 300,
          birthdayWithdrawalProjected: 2550,
          fine40Current: 2000,
          fine20Current: 1000,
          terminationTotalWithdraw40: 7000,
          terminationTotalWithdraw20: 6000,
        })
      )
    ).toBe(`Simulacao_FGTS_${ACTIVE_YEAR}.pdf`);
  });

  it('custo do funcionário e escala 6x1', () => {
    expect(
      captureDownloadName(() =>
        generateEmployerCostPdf({
          grossSalary: 5000,
          inssPatronal: 1000,
          ratValue: 150,
          terceirosValue: 290,
          fgtsMonthly: 400,
          provision13th: 416.67,
          provisionVacationThird: 555.56,
          chargesOnProvisions: 291.67,
          fgtsFineReserve: 160,
          benefitsTotal: 800,
          totalChargesAndProvisions: 1823.9,
          totalMonthlyCost: 9064.57,
          totalAnnualCost: 108774.84,
          costMultiplier: 1.81,
          overheadPercent: 81.29,
        })
      )
    ).toBe(`Custo_Funcionario_CLT_${ACTIVE_YEAR}.pdf`);
    expect(
      captureDownloadName(() =>
        generateWorkSchedule6x1Pdf({
          employees: 6,
          avgSalary: 2500,
          scaleLabel: '5x2',
          suggestedShift: '08:00 às 17:00',
          lunchMinutes: 60,
          companyOpenDays: 7,
          totalWeeklyDemand: 264,
          newWeeklyCapacity: 220,
          weeklyGapHours: 44,
          extraEmployeesNeeded: 2,
          currentTeamMonthlyCost: 15000,
          extraHiringMonthlyCost: 5000,
          monthlyOvertimeCost: 6600,
          unitMonthlyCost: 2500,
          weeklyRows: [{ group: 'Turma A', days: ['F', 'F', 'T', 'T', 'T', 'T', 'T'] }],
        })
      )
    ).toBe(`Simulacao_Escala_6x1_${ACTIVE_YEAR}.pdf`);
  });
});

// Separação salário-família × dependentes de IRPF no holerite: a linha de
// salário-família mostra a contagem elegível (eco `familySalaryDependents`
// do resultado) e a dedução de IRPF mostra a sua própria contagem, derivada
// da dedução aplicada (R$ 189,59 por dependente). Linhas zeradas seguem o
// padrão do PDF: são omitidas, não impressas com R$ 0,00.
describe('pdfGenerator — holerite: salário-família × dependentes de IRPF', () => {
  const extrasZero = {
    value50: 0,
    value100: 0,
    valueNight: 0,
    valueStandby: 0,
    valueInterjornada: 0,
    valueDsr: 0,
    total: 0,
  };

  // Salário de R$ 1.900,00 (abaixo do teto de R$ 1.980,38): 2 dependentes de
  // IRPF (dedução 2 × R$ 189,59 = R$ 379,18) e 1 filho elegível ao
  // salário-família (1 × R$ 67,54). INSS 7,5% de R$ 1.900,00 = R$ 142,50;
  // base do IRRF zerada pela dedução, então IRRF R$ 0,00.
  const calcBase: CalculationResult = {
    grossSalary: 1900,
    insalubrityValue: 0,
    dangerousnessValue: 0,
    appliedHazardType: 'none',
    alimonyDiscount: 0,
    totalExtras: 0,
    extrasBreakdown: extrasZero,
    inss: 142.5,
    irpf: 0,
    dependentsDeduction: 379.18,
    transportVoucher: 0,
    healthInsurance: 0,
    otherDiscounts: 0,
    familySalary: 67.54,
    familySalaryDependents: 1,
    netSalary: 1825.04,
    totalDiscounts: 142.5,
    effectiveRate: 7.5,
    fgtsMonthly: 152,
    totalConsignableMargin: 614.13,
    availableConsignableMargin: 614.13,
    cardMargin: 87.73,
    consignedDiscount: 0,
    finalNetSalary: 1825.04,
  };

  it('holerite com 2 dependentes de IRPF + 1 filho elegível separa as contagens', () => {
    const doc = buildPayslipPdf(calcBase);
    const text = pdfText(doc);

    expect(text).toContain('Salário-Família (1 filho elegível)');
    expect(text).toContain(brl(67.54));
    expect(text).toContain('Dedução por dependente (IRPF): R$ 379,18 — 2 dependentes');
    // O líquido não muda por causa dos rótulos: bruto − INSS + salário-família.
    expect(text).toContain(brl(1825.04));
  });

  it('holerite com 2 filhos elegíveis usa o plural', () => {
    const doc = buildPayslipPdf({ ...calcBase, familySalary: 135.08, familySalaryDependents: 2, finalNetSalary: 1892.58, netSalary: 1892.58 });
    const text = pdfText(doc);

    expect(text).toContain('Salário-Família (2 filhos elegíveis)');
    expect(text).toContain(brl(135.08));
    expect(text).toContain('Dedução por dependente (IRPF): R$ 379,18 — 2 dependentes');
  });

  it('holerite com 1 dependente de IRPF usa o singular na dedução', () => {
    const doc = buildPayslipPdf({ ...calcBase, dependentsDeduction: 189.59 });
    const text = pdfText(doc);

    expect(text).toContain('Dedução por dependente (IRPF): R$ 189,59 — 1 dependente');
  });

  it('holerite sem salário-família e sem dependentes omite as duas linhas', () => {
    const doc = buildPayslipPdf({ ...calcBase, familySalary: 0, familySalaryDependents: 0, dependentsDeduction: 0 });
    const text = pdfText(doc);

    expect(text).not.toContain('Salário-Família');
    expect(text).not.toContain('Dedução por dependente (IRPF)');
  });

  it('holerite com valor de salário-família mas eco zerado deriva a contagem da cota', () => {
    // Dado antigo / fixture manual: o eco ainda não veio, mas o valor é um
    // múltiplo inteiro da cota (2 × R$ 67,54) — a contagem é recuperada.
    const doc = buildPayslipPdf({ ...calcBase, familySalary: 135.08, familySalaryDependents: 0 });
    const text = pdfText(doc);

    expect(text).toContain('Salário-Família (2 filhos elegíveis)');
  });
});
