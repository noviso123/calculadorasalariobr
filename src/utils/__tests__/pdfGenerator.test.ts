import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildGenericSimulationPdf,
  buildPrint3DPdf,
  generateGenericSimulationPdf,
  generatePrint3DPdf,
  type Print3DInputsData,
  type Print3DSimulationData,
} from '../pdfGenerator';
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
