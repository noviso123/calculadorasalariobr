import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { buildPrint3DShare } from '../../utils/sharePhase1Misc';
import { useSimulationShare } from '../../context/SimulationShareContext';
import { calculatePrint3DCost } from '../../utils/print3dCost';
import { usePrintPdf } from '../../hooks/usePrintPdf';
import Schema from '../Schema';
import { PRINT3D_ITEM_PRESETS as ITEM_PRESETS, Print3DItemPreset as ItemPreset } from '../../data/print3dCatalog';
import { Box, Download, Printer } from 'lucide-react';

interface PrinterPreset {
  id: string;
  name: string;
  tech: 'FDM' | 'Resina SLA';
  watts: number;
  price: number;
  lifespanHours: number;
  maintenancePerHour: number;
}

export const PRINTER_CATALOG: PrinterPreset[] = [
  { id: 'bambu-a1-mini', name: 'Bambu Lab A1 Mini (FDM)', tech: 'FDM', watts: 95, price: 2100, lifespanHours: 3500, maintenancePerHour: 0.55 },
  { id: 'bambu-a1', name: 'Bambu Lab A1 (FDM)', tech: 'FDM', watts: 120, price: 2900, lifespanHours: 3500, maintenancePerHour: 0.65 },
  { id: 'bambu-p1s', name: 'Bambu Lab P1S (FDM Fechada)', tech: 'FDM', watts: 135, price: 4900, lifespanHours: 4000, maintenancePerHour: 0.80 },
  { id: 'bambu-x1c', name: 'Bambu Lab X1 Carbon (FDM Fechada)', tech: 'FDM', watts: 150, price: 8900, lifespanHours: 4500, maintenancePerHour: 1.10 },
  { id: 'ender3-v3-se', name: 'Creality Ender-3 V3 SE (FDM)', tech: 'FDM', watts: 145, price: 1450, lifespanHours: 2500, maintenancePerHour: 0.50 },
  { id: 'ender3-v3-ke', name: 'Creality Ender-3 V3 KE (FDM)', tech: 'FDM', watts: 155, price: 1950, lifespanHours: 2800, maintenancePerHour: 0.55 },
  { id: 'creality-k1', name: 'Creality K1 / K1C (FDM Fechada)', tech: 'FDM', watts: 185, price: 3800, lifespanHours: 3500, maintenancePerHour: 0.75 },
  { id: 'creality-k1-max', name: 'Creality K1 Max (FDM Grande)', tech: 'FDM', watts: 230, price: 5900, lifespanHours: 3500, maintenancePerHour: 0.95 },
  { id: 'elegoo-neptune4', name: 'Elegoo Neptune 4 / Pro (FDM)', tech: 'FDM', watts: 150, price: 1900, lifespanHours: 2800, maintenancePerHour: 0.55 },
  { id: 'anycubic-kobra2', name: 'Anycubic Kobra 2 / Neo (FDM)', tech: 'FDM', watts: 150, price: 1650, lifespanHours: 2500, maintenancePerHour: 0.50 },
  { id: 'prusa-mk4s', name: 'Prusa MK4S (FDM)', tech: 'FDM', watts: 115, price: 7500, lifespanHours: 5000, maintenancePerHour: 0.70 },
  { id: 'flashforge-5m', name: 'Flashforge Adventurer 5M (FDM)', tech: 'FDM', watts: 140, price: 2700, lifespanHours: 3200, maintenancePerHour: 0.65 },
  { id: 'sovol-sv06', name: 'Sovol SV06 / SV07 (FDM)', tech: 'FDM', watts: 150, price: 1800, lifespanHours: 2800, maintenancePerHour: 0.55 },
  { id: 'elegoo-mars4', name: 'Elegoo Mars 4 (Resina SLA)', tech: 'Resina SLA', watts: 55, price: 1700, lifespanHours: 2000, maintenancePerHour: 0.90 },
  { id: 'elegoo-saturn3', name: 'Elegoo Saturn 3 Ultra (Resina SLA)', tech: 'Resina SLA', watts: 75, price: 3200, lifespanHours: 2200, maintenancePerHour: 1.15 },
  { id: 'anycubic-m5s', name: 'Anycubic Photon Mono M5s (Resina SLA)', tech: 'Resina SLA', watts: 70, price: 2900, lifespanHours: 2200, maintenancePerHour: 1.10 },
  { id: 'creality-halot', name: 'Creality Halot-Mage (Resina SLA)', tech: 'Resina SLA', watts: 70, price: 2400, lifespanHours: 2000, maintenancePerHour: 1.00 },
];

const MATERIAL_PRESETS = [
  { label: 'PLA (R$ 100/kg)', price: 100 },
  { label: 'PETG (R$ 115/kg)', price: 115 },
  { label: 'ABS/ASA (R$ 130/kg)', price: 130 },
  { label: 'TPU Flex (R$ 160/kg)', price: 160 },
  { label: 'Resina Standard (R$ 140/L)', price: 140 },
  { label: 'Resina ABS-Like (R$ 175/L)', price: 175 },
];

const Print3DCostView: React.FC = () => {
  const [selectedPrinterId, setSelectedPrinterId] = useState<string>('bambu-a1');
  const [quantity, setQuantity] = useState<number>(1);
  // 1. Material (Filamento / Resina)
  const [filamentPricePerKg, setFilamentPricePerKg] = useState<number>(110);
  const [partWeightGrams, setPartWeightGrams] = useState<number>(85);
  const [wastePercent, setWastePercent] = useState<number>(10);

  // 2. Energia Elétrica e Tempo de Impressão
  const [printHours, setPrintHours] = useState<number>(4);
  const [printMinutes, setPrintMinutes] = useState<number>(30);
  const [printerWatts, setPrinterWatts] = useState<number>(120);
  const [kwhPrice, setKwhPrice] = useState<number>(0.95);

  // 3. Desgaste, Manutenção e Taxa de Falha
  // M15: estado inicial a partir do catálogo — a Bambu A1 selecionada
  // custa R$ 2.900 com vida útil de 3.500 h (antes: R$ 2.800/3.000 h).
  const [printerPrice, setPrinterPrice] = useState<number>(2900);
  const [printerLifespanHours, setPrinterLifespanHours] = useState<number>(3500);
  const [maintenancePerHour, setMaintenancePerHour] = useState<number>(0.65);
  const [failureRatePercent, setFailureRatePercent] = useState<number>(5);

  // 4. Mão de Obra, Pós-Processamento e Embalagem
  const [laborMinutes, setLaborMinutes] = useState<number>(20);
  const [laborHourlyRate, setLaborHourlyRate] = useState<number>(45);
  const [packagingCost, setPackagingCost] = useState<number>(3.5);

  // 5. Taxas de Venda, Impostos e Margem Desejada
  const [marketplaceFeePercent, setMarketplaceFeePercent] = useState<number>(14);
  const [taxPercent, setTaxPercent] = useState<number>(6);
  const [desiredProfitPercent, setDesiredProfitPercent] = useState<number>(35);
  const [discountPercent, setDiscountPercent] = useState<number>(0);

  // Tabela de produtos: minimizada por padrão (top 5) com botão para ver todos.
  const [tableExpanded, setTableExpanded] = useState<boolean>(false);
  const TABLE_COLLAPSED_ROWS = 5;
  const visibleTableItems = tableExpanded ? ITEM_PRESETS : ITEM_PRESETS.slice(0, TABLE_COLLAPSED_ROWS);

  const handleSelectPrinter = (printerId: string) => {
    setSelectedPrinterId(printerId);
    const found = PRINTER_CATALOG.find((p) => p.id === printerId);
    if (found) {
      setPrinterWatts(found.watts);
      setPrinterPrice(found.price);
      setPrinterLifespanHours(found.lifespanHours);
      setMaintenancePerHour(found.maintenancePerHour);
    }
  };

  const handleSelectItemPreset = (item: ItemPreset) => {
    setPartWeightGrams(item.weight);
    setWastePercent(item.waste);
    setPrintHours(item.hours);
    setPrintMinutes(item.minutes);
    setLaborMinutes(item.laborMinutes);
    setPackagingCost(item.packaging);
  };

  // Fórmula extraída para `src/utils/print3dCost.ts` (testável) — o
  // cálculo aqui é só a chamada, com os mesmos inputs da tela.
  const sim = useMemo(
    () =>
      calculatePrint3DCost({
        filamentPricePerKg,
        partWeightGrams,
        wastePercent,
        printHours,
        printMinutes,
        printerWatts,
        kwhPrice,
        printerPrice,
        printerLifespanHours,
        maintenancePerHour,
        failureRatePercent,
        laborMinutes,
        laborHourlyRate,
        packagingCost,
        marketplaceFeePercent,
        taxPercent,
        desiredProfitPercent,
        discountPercent,
      }),
    [
    filamentPricePerKg,
    partWeightGrams,
    wastePercent,
    printHours,
    printMinutes,
    printerWatts,
    kwhPrice,
    printerPrice,
    printerLifespanHours,
    maintenancePerHour,
    failureRatePercent,
    laborMinutes,
    laborHourlyRate,
    packagingCost,
    marketplaceFeePercent,
    taxPercent,
    desiredProfitPercent,
    discountPercent,
  ]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  const printerName = useMemo(
    () => PRINTER_CATALOG.find((p) => p.id === selectedPrinterId)?.name || 'Impressora 3D',
    [selectedPrinterId]
  );
  const itemName = useMemo(
    () =>
      ITEM_PRESETS.find((i) => i.weight === partWeightGrams && i.hours === printHours && i.minutes === printMinutes)?.label ||
      `Peca Personalizada (${partWeightGrams}g)`,
    [partWeightGrams, printHours, printMinutes]
  );

  // Nome da peça para o resumo compartilhado (Fase 4, M3): o rótulo do
  // preset escolhido na tela, sem o peso (que já vai nos specs); quando
  // o usuário ajusta peso/tempo fora de um preset, não há nome — o
  // builder usa "Impressão 3D" como rótulo.
  const shareItemName = useMemo(() => {
    const preset = ITEM_PRESETS.find(
      (i) => i.weight === partWeightGrams && i.hours === printHours && i.minutes === printMinutes,
    );
    return preset ? preset.label.replace(/\s*\(\d+g\)\s*$/, '') : undefined;
  }, [partWeightGrams, printHours, printMinutes]);

  // Payload único do PDF dedicado — os mesmos dados do "Baixar PDF" e do
  // "Imprimir / PDF", para os dois nunca divergirem.
  const pdfInputs = useMemo(
    () => ({
      printerName,
      itemName,
      quantity,
      filamentPricePerKg,
      partWeightGrams,
      wastePercent,
      printHours,
      printMinutes,
      printerWatts,
      kwhPrice,
      printerPrice,
      printerLifespanHours,
      maintenancePerHour,
      failureRatePercent,
      laborMinutes,
      laborHourlyRate,
      packagingCost,
      marketplaceFeePercent,
      taxPercent,
      desiredProfitPercent,
      discountPercent,
    }),
    [
      printerName,
      itemName,
      quantity,
      filamentPricePerKg,
      partWeightGrams,
      wastePercent,
      printHours,
      printMinutes,
      printerWatts,
      kwhPrice,
      printerPrice,
      printerLifespanHours,
      maintenancePerHour,
      failureRatePercent,
      laborMinutes,
      laborHourlyRate,
      packagingCost,
      marketplaceFeePercent,
      taxPercent,
      desiredProfitPercent,
      discountPercent,
    ]
  );

  // "Imprimir / PDF" abre o MESMO PDF dedicado numa nova aba, para imprimir
  // de lá; se o navegador bloquear a aba, baixa o arquivo como fallback.
  // O window.print() antigo imprimia a página inteira (calculadora + guia),
  // um documento sem sentido comparado ao PDF dedicado. Endurecido com o
  // `usePrintPdf` (M11): trava de duplo clique, loading e mensagem visível
  // se o import dinâmico falhar — antes o botão simplesmente não fazia nada.
  const { printPdf, isPrinting, printError } = usePrintPdf();
  const handlePrintPdf = useCallback(() => {
    void printPdf(async () => {
      const mod = await import('../../utils/pdfGenerator');
      mod.openPdfInNewTab(mod.buildPrint3DPdf(sim, pdfInputs), () =>
        mod.generatePrint3DPdf(sim, pdfInputs)
      );
    });
  }, [printPdf, sim, pdfInputs]);

  // D18 (Fase 1): as rows trazem quantidade e totais (com o unitário
  // entre parênteses) e o desconto, quando houver — antes só iam os
  // valores unitários, enquanto a tela mostra os totais do lote.
  // Fase 4 (M3): a row traz o nome da peça (ou "Impressão 3D") e os
  // minutos do tempo de impressão.
  useEffect(() => {
    registerSimulation({
      title: `Custo de Impressão 3D ${ACTIVE_YEAR}`,
      rows: buildPrint3DShare({
        quantity,
        partWeightGrams,
        printHours,
        printMinutes,
        discountPercent,
        itemName: shareItemName,
        ...sim,
      }).rows,
      downloadPdf: () => import('../../utils/pdfGenerator').then((mod) => mod.generatePrint3DPdf(sim, pdfInputs)),
    });
    return () => clearSimulation();
  }, [sim, pdfInputs, partWeightGrams, printHours, printMinutes, quantity, discountPercent, shareItemName, registerSimulation, clearSimulation]);

  const handleExportCsv = () => {
    const fmt = (v: number) => v.toFixed(2).replace('.', ',');
    const printerName = PRINTER_CATALOG.find((p) => p.id === selectedPrinterId)?.name || 'Impressora 3D';
    const itemName =
      ITEM_PRESETS.find((i) => i.weight === partWeightGrams && i.hours === printHours && i.minutes === printMinutes)?.label ||
      `Peca Personalizada (${partWeightGrams}g)`;
    const lines = [
      `ORCAMENTO EXPERIMENTAL DE IMPRESSAO 3D (PARA FINS DE ESTUDO) - ${ACTIVE_YEAR}`,
      `Produto;${itemName};Equipamento;${printerName};Quantidade (un.);${quantity}`,
      `Peso Unitario (g);${fmt(partWeightGrams)};Perda/Suportes (%);${fmt(wastePercent)};Peso Efetivo (g);${fmt(sim.effectiveGrams)}`,
      `Tempo Unitario (h);${fmt(sim.totalPrintHours)};Potencia (W);${printerWatts};Consumo (kWh);${fmt(sim.kwhUsed)};Tarifa (R$/kWh);${fmt(kwhPrice)}`,
      `Desconto Aplicado (%);${fmt(discountPercent)};Markup;${sim.markupMultiplier.toFixed(2)}x;Margem Real (%);${sim.realNetMarginPct.toFixed(1)}%`,
      '',
      `Item;Valor Unitario (1 un.) R$;Total do Lote (${quantity} un.) R$`,
      `Material (Filamento/Resina);${fmt(sim.materialCost)};${fmt(sim.materialCost * quantity)}`,
      `Energia Eletrica;${fmt(sim.energyCost)};${fmt(sim.energyCost * quantity)}`,
      `Depreciacao da Impressora;${fmt(sim.depreciationCost)};${fmt(sim.depreciationCost * quantity)}`,
      `Manutencao e Insumos;${fmt(sim.maintenanceCost)};${fmt(sim.maintenanceCost * quantity)}`,
      `Reserva para Falhas (${failureRatePercent}%);${fmt(sim.failureReserve)};${fmt(sim.failureReserve * quantity)}`,
      `Mao de Obra / Pos-Processamento (${laborMinutes} min);${fmt(sim.laborCost)};${fmt(sim.laborCost * quantity)}`,
      `Embalagem / Etiqueta;${fmt(packagingCost)};${fmt(packagingCost * quantity)}`,
      `Custo Total de Producao;${fmt(sim.totalProductionCost)};${fmt(sim.totalProductionCost * quantity)}`,
      `Taxa Marketplace / Cartao (${marketplaceFeePercent}%);${fmt(sim.marketplaceFeeValue)};${fmt(sim.marketplaceFeeValue * quantity)}`,
      `Impostos (${taxPercent}%);${fmt(sim.taxValue)};${fmt(sim.taxValue * quantity)}`,
      `Lucro Liquido Real (${sim.realNetMarginPct.toFixed(1)}%);${fmt(sim.netProfitValue)};${fmt(sim.netProfitValue * quantity)}`,
      `Preco Minimo (Zero Lucro);${fmt(sim.breakEvenPrice)};${fmt(sim.breakEvenPrice * quantity)}`,
      `Preco Final Sugerido${discountPercent > 0 ? ` (c/ ${discountPercent}% OFF)` : ''};${fmt(sim.suggestedPrice)};${fmt(sim.suggestedPrice * quantity)}`,
    ];

    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    // Fase 1 (F6-B2): a quantidade não pode ser `NaN` no nome do arquivo
    // (`orcamento-impressao-3d-Naunun-2026.csv`). O H1 já impede o `NaN`
    // no estado (parser); este guarda é defesa local no nome do arquivo.
    const safeQuantity = Number.isFinite(quantity) ? Math.floor(quantity) : 1;
    a.download = `orcamento-impressao-3d-${safeQuantity}un-${ACTIVE_YEAR}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const pageTitle = `Calculadora de Impressão 3D ${ACTIVE_YEAR} | Custo e Preço de Venda`;
  const pageDesc = `Calcule o custo real de impressão 3D em ${ACTIVE_YEAR}: filamento/resina, energia, depreciação, manutenção, falhas, mão de obra e margem líquida.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/custo-impressao-3d" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/custo-impressao-3d',
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2 print:hidden">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-wider">
          <Box size={14} /> Precificação &amp; Negócios {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de Custo de Impressão 3D ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Mensure todos os custos reais da peça — filamento/resina, energia elétrica, depreciação da máquina, manutenção, falhas, mão de obra e taxas de venda — para descobrir o preço ideal e o lucro líquido real.
        </p>
        {/* Leva 2 W3 (item 13b): enquadramento — vender peças impressas é
            uma forma de renda extra, e o preço certo é o que separa o lucro
            do prejuízo. */}
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Vender peças impressas em 3D é uma forma de{' '}
          <Link to="/como-ganhar-renda-extra" className="text-blue-600 font-semibold hover:underline">
            renda extra
          </Link>
          : o lucro está na precificação. Esta calculadora mostra o custo real de cada peça — do filamento à
          taxa do marketplace — para você definir um preço de venda que cubra todos os custos e ainda deixe
          margem, em vez de vender no achismo e descobrir o prejuízo só no fim do mês.
        </p>
      </header>

      <div className="hidden print:block border-b-2 border-slate-900 pb-4 mb-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-blue-700">
              Orçamento Experimental de Impressão 3D — Para Fins de Estudo
            </p>
            <h2 className="text-2xl font-black text-slate-900 mt-1">
              {ITEM_PRESETS.find((i) => i.weight === partWeightGrams && i.hours === printHours && i.minutes === printMinutes)?.label || `Peça Personalizada (${partWeightGrams}g)`}
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Equipamento: {PRINTER_CATALOG.find((p) => p.id === selectedPrinterId)?.name || 'Impressora 3D'} · Quantidade: {quantity} un. · Tempo est.: {printHours}h{String(printMinutes).padStart(2, '0')}m/un.
            </p>
            <p className="text-[10px] text-slate-500 mt-1 italic">
              Documento experimental/educativo gerado em calculadorasalariobr.vercel.app para estudo de custos, formação de preço e análise de margem — não possui valor fiscal.
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs text-slate-500">Emissão: {new Date().toLocaleDateString('pt-BR')}</p>
            {discountPercent > 0 && (
              <p className="text-xs font-black text-emerald-700 mt-0.5">Desconto: {discountPercent}% OFF</p>
            )}
            <p className="text-xs text-slate-600 mt-0.5">Unitário: {formatCurrency(sim.suggestedPrice)}</p>
            <p className="text-xl font-black text-slate-900 mt-0.5">Total: {formatCurrency(sim.suggestedPrice * quantity)}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5 print:hidden">
          <div className="space-y-1.5">
            <label htmlFor="printer-catalog-select" className="block text-xs font-black uppercase tracking-wider text-blue-700">
              Modelo da Impressora 3D (Preenche Watts, Valor e Manutenção)
            </label>
            <select
              id="printer-catalog-select"
              value={selectedPrinterId}
              onChange={(e) => handleSelectPrinter(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              {PRINTER_CATALOG.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.watts}W · {formatCurrency(p.price)}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2.5">
            <label htmlFor="item-catalog-select" className="block text-xs font-black uppercase tracking-wider text-blue-700">
              Catálogo Completo de Produtos 3D ({ITEM_PRESETS.length} Modelos Prontos)
            </label>
            <select
              id="item-catalog-select"
              value={ITEM_PRESETS.find((i) => i.weight === partWeightGrams && i.hours === printHours && i.minutes === printMinutes)?.id || 'custom'}
              onChange={(e) => {
                if (e.target.value === 'custom') return;
                const found = ITEM_PRESETS.find((i) => i.id === e.target.value);
                if (found) handleSelectItemPreset(found);
              }}
              className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              <option value="custom">Personalizado Livre (Configurar Tudo Item a Item)</option>
              {ITEM_PRESETS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label} — {item.hours}h{String(item.minutes).padStart(2, '0')}m · Acab. {item.laborMinutes}min
                </option>
              ))}
            </select>

            <PresetChips
              title="Preenchimento Rápido"
              items={ITEM_PRESETS.filter((i) => ['chaveiro', 'suporte-celular', 'anime-fdm', 'anime-resina', 'vaso-geom'].includes(i.id)).map((item) => ({
                label: item.label,
                active: partWeightGrams === item.weight && printHours === item.hours && printMinutes === item.minutes,
                onClick: () => handleSelectItemPreset(item),
              }))}
            />
          </div>

          <div className="space-y-4">
            <h2 className="text-xs font-black uppercase tracking-wider text-blue-700">1. Material (Filamento / Resina) &amp; Quantidade</h2>
            <InputGroup label="Quantidade de Peças no Pedido" value={quantity} onChange={(v) => setQuantity(Math.max(1, Math.floor(Number(v))))} isSmall />
            <PresetChips
              items={MATERIAL_PRESETS.map((m) => ({
                label: m.label,
                active: filamentPricePerKg === m.price,
                onClick: () => setFilamentPricePerKg(m.price),
              }))}
            />
            <InputGroup label="Preço do Rolo / Litro (R$/kg)" value={filamentPricePerKg} onChange={(v) => setFilamentPricePerKg(Math.max(0, Number(v)))} isCurrency />
            <div className="grid grid-cols-2 gap-3">
              <InputGroup label="Peso da Peça (gramas)" value={partWeightGrams} onChange={(v) => setPartWeightGrams(Math.max(0, Number(v)))} isSmall />
              <InputGroup label="Perda / Suportes (%)" value={wastePercent} onChange={(v) => setWastePercent(Math.max(0, Number(v)))} isSmall />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200/70 space-y-4">
            <h2 className="text-xs font-black uppercase tracking-wider text-blue-700">2. Energia &amp; Tempo de Impressão</h2>
            <div className="grid grid-cols-2 gap-3">
              <InputGroup label="Tempo (Horas)" value={printHours} onChange={(v) => setPrintHours(Math.max(0, Math.floor(Number(v))))} isSmall />
              <InputGroup label="Tempo (Minutos)" value={printMinutes} onChange={(v) => setPrintMinutes(Math.min(59, Math.max(0, Math.floor(Number(v)))))} isSmall />
            </div>
            <PresetChips
              title="Potência Média da Impressora"
              items={[
                { label: 'Resina SLA (60W)', w: 60 },
                { label: 'Bambu A1/P1S (120W)', w: 120 },
                { label: 'Ender/FDM (150W)', w: 150 },
                { label: 'Fechada/Aquecida (220W)', w: 220 },
              ].map((p) => ({
                label: p.label,
                active: printerWatts === p.w,
                onClick: () => setPrinterWatts(p.w),
              }))}
            />
            <div className="grid grid-cols-2 gap-3">
              <InputGroup label="Potência (Watts)" value={printerWatts} onChange={(v) => setPrinterWatts(Math.max(0, Number(v)))} isSmall />
              <InputGroup label="Tarifa Energia (R$/kWh)" value={kwhPrice} onChange={(v) => setKwhPrice(Math.max(0, Number(v)))} isCurrency isSmall />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200/70 space-y-4">
            <h2 className="text-xs font-black uppercase tracking-wider text-blue-700">3. Máquina, Manutenção &amp; Falhas</h2>
            <div className="grid grid-cols-2 gap-3">
              <InputGroup label="Valor Impressora (R$)" value={printerPrice} onChange={(v) => setPrinterPrice(Math.max(0, Number(v)))} isCurrency isSmall />
              <InputGroup label="Vida Útil (Horas)" value={printerLifespanHours} onChange={(v) => setPrinterLifespanHours(Math.max(100, Number(v)))} isSmall />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <InputGroup label="Manutenção (R$/hora)" value={maintenancePerHour} onChange={(v) => setMaintenancePerHour(Math.max(0, Number(v)))} isCurrency isSmall />
              <InputGroup label="Taxa de Falha (%)" value={failureRatePercent} onChange={(v) => setFailureRatePercent(Math.max(0, Number(v)))} isSmall />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200/70 space-y-4">
            <h2 className="text-xs font-black uppercase tracking-wider text-blue-700">4. Mão de Obra, Embalagem &amp; Margem</h2>
            <div className="grid grid-cols-2 gap-3">
              <InputGroup label="Acabamento (Minutos)" value={laborMinutes} onChange={(v) => setLaborMinutes(Math.max(0, Number(v)))} isSmall />
              <InputGroup label="Sua Hora (R$/h)" value={laborHourlyRate} onChange={(v) => setLaborHourlyRate(Math.max(0, Number(v)))} isCurrency isSmall />
            </div>
            <InputGroup label="Embalagem / Caixa / Etiqueta (R$)" value={packagingCost} onChange={(v) => setPackagingCost(Math.max(0, Number(v)))} isCurrency />
            <div className="grid grid-cols-3 gap-2">
              <InputGroup label="Taxa Venda (%)" value={marketplaceFeePercent} onChange={(v) => setMarketplaceFeePercent(Math.max(0, Number(v)))} isSmall />
              <InputGroup label="Imposto (%)" value={taxPercent} onChange={(v) => setTaxPercent(Math.max(0, Number(v)))} isSmall />
              <InputGroup label="Margem (%)" value={desiredProfitPercent} onChange={(v) => setDesiredProfitPercent(Math.max(0, Number(v)))} isSmall />
            </div>
            <div className="pt-2 space-y-2">
              <InputGroup
                label="Simular Desconto ao Cliente (%)"
                value={discountPercent}
                onChange={(v) => setDiscountPercent(Math.min(90, Math.max(0, Number(v))))}
                isSmall
              />
              <PresetChips
                items={[0, 5, 10, 15, 20].map((d) => ({
                  label: d === 0 ? 'Sem desconto' : `${d}% OFF`,
                  active: discountPercent === d,
                  onClick: () => setDiscountPercent(d),
                }))}
              />
            </div>
          </div>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label={quantity > 1 ? `Custo Total (${quantity} un.)` : 'Custo Total Produção'} value={sim.totalProductionCost * quantity} />
            <ResultCard label={quantity > 1 ? `Lucro Líquido (${quantity} un.)` : 'Lucro Líquido Real'} value={sim.netProfitValue * quantity} />
            <ResultCard label={quantity > 1 ? `Venda Total (${quantity} un.)` : 'Preço de Venda Sugerido'} value={sim.suggestedPrice * quantity} isMain />
          </div>

          {quantity > 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 text-xs">
              <div>
                <span className="block text-[10px] font-black uppercase tracking-wider text-slate-500">Custo Unitário (1 peça)</span>
                <span className="text-base font-black text-slate-800 tabular-nums">{formatCurrency(sim.totalProductionCost)}</span>
              </div>
              <div>
                <span className="block text-[10px] font-black uppercase tracking-wider text-emerald-700">Lucro Unitário (1 peça)</span>
                <span className="text-base font-black text-emerald-700 tabular-nums">{formatCurrency(sim.netProfitValue)}</span>
              </div>
              <div>
                <span className="block text-[10px] font-black uppercase tracking-wider text-blue-700">Venda Unitária (1 peça)</span>
                <span className="text-base font-black text-blue-700 tabular-nums">{formatCurrency(sim.suggestedPrice)}</span>
              </div>
            </div>
          )}

          {sim.exceedsMarginCap && (
            <div role="alert" className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-950 text-xs space-y-1">
              <p className="font-black uppercase tracking-wider">Atenção: taxas + imposto + margem ≥ 95%</p>
              <p>
                Com {marketplaceFeePercent}% de taxa + {taxPercent}% de imposto + {desiredProfitPercent}% de margem,
                quase todo o preço de venda vai para deduções e o preço sugerido explode (até 20× o custo).
                Reduza a margem ou as taxas para um preço realista.
              </p>
            </div>
          )}

          {discountPercent > 0 && (
            <div
              className={`p-4 rounded-2xl border text-xs space-y-2 ${
                sim.discountedNetProfit > 0
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-black uppercase tracking-wider">
                  Simulação com {discountPercent}% de Desconto ({quantity > 1 ? `${quantity} un.` : '1 un.'})
                </span>
                <span className={`font-black ${sim.discountedNetProfit > 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {sim.discountedNetProfit > 0 ? 'Ainda dá lucro!' : 'Atenção: Prejuízo!'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <span className="block text-[10px] font-bold uppercase opacity-75">Preço c/ Desconto</span>
                  <span className="text-base font-black tabular-nums">{formatCurrency(sim.discountedPrice * quantity)}</span>
                  {quantity > 1 && (
                    <span className="block text-[11px] opacity-80">Unit.: {formatCurrency(sim.discountedPrice)}</span>
                  )}
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase opacity-75">Lucro Restante</span>
                  <span className="text-base font-black tabular-nums">{formatCurrency(sim.discountedNetProfit * quantity)}</span>
                  {quantity > 1 && (
                    <span className="block text-[11px] opacity-80">Unit.: {formatCurrency(sim.discountedNetProfit)}</span>
                  )}
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase opacity-75">Margem Real Final</span>
                  <span className="text-base font-black tabular-nums">{sim.discountedMarginPct.toFixed(1)}%</span>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Margem Líquida Real</span>
              <p className="text-xl font-black text-emerald-600 tabular-nums mt-1">{sim.realNetMarginPct.toFixed(1)}%</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Markup Multiplicador</span>
              <p className="text-xl font-black text-blue-700 tabular-nums mt-1">{sim.markupMultiplier.toFixed(2)}x</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm col-span-2 sm:col-span-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Preço Mínimo (Zero Lucro)</span>
              <p className="text-xl font-black text-slate-800 tabular-nums mt-1">{formatCurrency(sim.breakEvenPrice)}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 print:hidden">
            <ShareResultActions
              summaryText={
                buildPrint3DShare({
                  quantity,
                  partWeightGrams,
                  printHours,
                  printMinutes,
                  discountPercent,
                  itemName: shareItemName,
                  ...sim,
                }).summaryText
              }
              shareUrl="https://calculadorasalariobr.vercel.app/custo-impressao-3d"
            />
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black shadow-sm transition-colors cursor-pointer"
            >
              <Download size={14} />
              Exportar Orçamento (Excel/CSV)
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              disabled={isPrinting}
              aria-live="polite"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-black shadow-sm transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
            >
              <Printer size={14} />
              {isPrinting ? 'Gerando PDF...' : 'Imprimir / PDF'}
            </button>
          </div>
          {printError && (
            <p role="alert" className="text-[11px] font-bold text-red-600 print:hidden">
              {printError}
            </p>
          )}

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-3">Detalhamento Completo de Custos e Venda</h2>
            <Row label={`Material (${sim.effectiveGrams.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} g c/ perdas)`} value={sim.materialCost} />
            <Row label={`Energia Elétrica (${sim.kwhUsed.toFixed(2)} kWh)`} value={sim.energyCost} />
            <Row label="Depreciação da Impressora" value={sim.depreciationCost} />
            <Row label="Manutenção / Bico / Mesa" value={sim.maintenanceCost} />
            <Row label={`Reserva de Falhas (${failureRatePercent}%)`} value={sim.failureReserve} />
            <Row label={`Mão de Obra (${laborMinutes} min)`} value={sim.laborCost} />
            <Row label="Embalagem e Etiqueta" value={packagingCost} />
            <Row label="Custo Total de Produção" value={sim.totalProductionCost} highlight />
            <div className="my-2 border-t border-slate-100" />
            <Row label={`Taxa Marketplace / Cartão (${marketplaceFeePercent}%)`} value={-sim.marketplaceFeeValue} isNegative />
            <Row label={`Impostos (${taxPercent}%)`} value={-sim.taxValue} isNegative />
            <Row label={`Lucro Líquido Real (${sim.realNetMarginPct.toFixed(1)}%)`} value={sim.netProfitValue} isPositive />
          </div>
        </section>
      </div>

      {/* Tabela Completa de Precificação para Todos os Produtos */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4 print:hidden">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900">
            Tabela de Preço de Venda e Lucro Real por Produto ({ITEM_PRESETS.length} Itens)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Calculada ao vivo usando seus parâmetros atuais ({formatCurrency(filamentPricePerKg)}/kg, {printerWatts}W, {formatCurrency(kwhPrice)}/kWh, taxa {marketplaceFeePercent}%, imposto {taxPercent}% e margem {desiredProfitPercent}%). Clique em qualquer item para carregar na calculadora.
          </p>
        </div>
        <div className="responsive-table-wrap rounded-2xl border border-slate-200">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Produto 3D</th>
                <th className="px-4 py-3 text-right">Tempo</th>
                <th className="px-4 py-3 text-right">Custo Produção</th>
                <th className="px-4 py-3 text-right">Mínimo (Zero Lucro)</th>
                <th className="px-4 py-3 text-right font-black text-blue-700">Preço Sugerido</th>
                <th className="px-4 py-3 text-right font-black text-emerald-700">Lucro Líquido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {visibleTableItems.map((item) => {
                const h = Math.max(0.01, item.hours + item.minutes / 60);
                const mat = ((item.weight * (1 + item.waste / 100)) / 1000) * filamentPricePerKg;
                const ene = (printerWatts / 1000) * h * kwhPrice;
                const dep = (printerLifespanHours > 0 ? printerPrice / printerLifespanHours : 0) * h;
                const mnt = maintenancePerHour * h;
                const lab = (item.laborMinutes / 60) * laborHourlyRate;
                const fail = (mat + ene + dep + mnt) * (failureRatePercent / 100);
                const cost = mat + ene + dep + mnt + lab + item.packaging + fail;
                const denom = Math.max(0.05, 1 - (marketplaceFeePercent + taxPercent + desiredProfitPercent) / 100);
                const price = cost / denom;
                const be = 1 - (marketplaceFeePercent + taxPercent) / 100 > 0 ? cost / (1 - (marketplaceFeePercent + taxPercent) / 100) : cost;
                const profit = price - cost - price * (marketplaceFeePercent / 100) - price * (taxPercent / 100);
                return (
                  <tr
                    key={item.id}
                    onClick={() => handleSelectItemPreset(item)}
                    className="hover:bg-blue-50/60 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-2.5 font-bold text-slate-800">{item.label}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{item.hours}h{String(item.minutes).padStart(2, '0')}m</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{formatCurrency(cost)}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-slate-500">{formatCurrency(be)}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums font-black text-blue-700">{formatCurrency(price)}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums font-black text-emerald-700">{formatCurrency(profit)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <button
          type="button"
          onClick={() => setTableExpanded((v) => !v)}
          aria-expanded={tableExpanded}
          className="w-full rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-black text-blue-700 transition-colors hover:bg-blue-100"
        >
          {tableExpanded
            ? 'Ver menos — mostrar só os 5 primeiros'
            : `Ver todos os ${ITEM_PRESETS.length} itens`}
        </button>
      </section>
    </div>
  );
};

export default Print3DCostView;
