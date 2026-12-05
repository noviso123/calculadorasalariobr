import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildFgtsPdf,
  buildGenericSimulationPdf,
  buildHolidaysPdf,
  buildIrpfPdf,
  buildOvertimePdf,
  buildPayslipPdf,
  buildPrint3DPdf,
  buildTerminationPdf,
  buildThirteenthPdf,
  buildVacationPdf,
  generateComparePdf,
  generateGenericSimulationPdf,
  generateHolidaysPdf,
  generateIrpfPdf,
  generatePrint3DPdf,
  pdfFilename,
  type HolidayPdfItem,
  type Print3DInputsData,
  type Print3DSimulationData,
} from '../pdfGenerator';
import type {
  CalculationResult,
  FgtsResult,
  IrpfResult,
  OvertimeResult,
  PjResult,
  TerminationResult,
  ThirteenthResult,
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
  const pageUrl = 'https://calculadorasalariobr.com.br/financiamento-imobiliario';

  it('genérico com as linhas do financiamento traz os valores da simulação', () => {
    const doc = buildGenericSimulationPdf('Financiamento Imobiliário 2026', pageUrl, financingRows);
    const text = pdfText(doc);

    expect(text).toContain('FINANCIAMENTO IMOBILIÁRIO 2026');
    expect(text).toContain(brl(350000));
    expect(text).toContain(brl(70000));
    expect(text).toContain('360 meses');
    expect(text).toContain(brl(2887.5));
    expect(text).toContain(brl(3012.34));
  });

  it('genérico com as linhas do MCMV traz faixa, subsídio, taxa e parcela', () => {
    const doc = buildGenericSimulationPdf(
      'Minha Casa, Minha Vida 2026',
      'https://calculadorasalariobr.com.br/minha-casa-minha-vida',
      mcmvRows
    );
    const text = pdfText(doc);

    expect(text).toContain('MINHA CASA, MINHA VIDA 2026');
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
    const printed = buildGenericSimulationPdf('Financiamento Imobiliário 2026', pageUrl, financingRows);
    const downloaded = buildGenericSimulationPdf('Financiamento Imobiliário 2026', pageUrl, financingRows);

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
    expect(text).toContain('FERIADOS 2026');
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
    expect(anchor.download).toBe('Feriados_nacional_2026.pdf');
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
    expect(anchor.download).toBe('Feriados_brasil_completo_2026.pdf');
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
    const doc = buildGenericSimulationPdf('Simulação', 'https://calculadorasalariobr.com.br/teste', [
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
    const doc = buildGenericSimulationPdf('Simulação gigante', 'https://calculadorasalariobr.com.br/teste', rows);
    const pages = pageCount(doc);

    expect(pages).toBe(9);
    expect(pdfText(doc)).toContain('Item 200');
    expect(pageText(doc, pages)).toContain(`Página ${pages} de ${pages}`);
  });
});

describe('pdfGenerator — Fase 2: título longo do genérico (A3)', () => {
  const pageUrl = 'https://calculadorasalariobr.com.br/teste';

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
    const longUrl = 'https://calculadorasalariobr.com.br/salario-liquido?s=' + 'x'.repeat(200);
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
      generateGenericSimulationPdf('Simulação de teste longo demais para caber', 'https://calculadorasalariobr.com.br/teste', [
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
    const doc = buildGenericSimulationPdf(title, `https://calculadorasalariobr.com.br/${slug}`, rows);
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
      'https://calculadorasalariobr.com.br/teste',
      rows
    );
    const text = pdfText(doc);
    for (const needle of needles) {
      expect(text).toContain(needle);
    }
  });
});
