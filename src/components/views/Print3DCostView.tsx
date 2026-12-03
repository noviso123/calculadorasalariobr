import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import Schema from '../Schema';
import { Box, Download, Printer } from 'lucide-react';

const Print3DCostView: React.FC = () => {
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
  const [printerPrice, setPrinterPrice] = useState<number>(2800);
  const [printerLifespanHours, setPrinterLifespanHours] = useState<number>(3000);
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

  const sim = useMemo(() => {
    const totalPrintHours = Math.max(0.01, printHours + printMinutes / 60);

    // Material com perda/suportes
    const effectiveGrams = partWeightGrams * (1 + wastePercent / 100);
    const materialCost = (effectiveGrams / 1000) * filamentPricePerKg;

    // Energia elétrica
    const kwhUsed = (printerWatts / 1000) * totalPrintHours;
    const energyCost = kwhUsed * kwhPrice;

    // Depreciação + Manutenção
    const depreciationPerHour = printerLifespanHours > 0 ? printerPrice / printerLifespanHours : 0;
    const depreciationCost = depreciationPerHour * totalPrintHours;
    const maintenanceCost = maintenancePerHour * totalPrintHours;

    // Mão de obra + embalagem
    const laborCost = (laborMinutes / 60) * laborHourlyRate;

    // Subtotal direto antes de risco de falha
    const baseProductionCost = materialCost + energyCost + depreciationCost + maintenanceCost + laborCost + packagingCost;

    // Reserva para falhas/refugo sobre material + energia + máquina
    const failureReserve = (materialCost + energyCost + depreciationCost + maintenanceCost) * (failureRatePercent / 100);

    const totalProductionCost = baseProductionCost + failureReserve;

    // Preço de venda = Custo / (1 - (%Taxas + %Impostos + %MargemLíquida))
    const totalDeductionPct = marketplaceFeePercent + taxPercent + desiredProfitPercent;
    const denominator = Math.max(0.05, 1 - totalDeductionPct / 100);
    const suggestedPrice = totalProductionCost / denominator;

    const marketplaceFeeValue = suggestedPrice * (marketplaceFeePercent / 100);
    const taxValue = suggestedPrice * (taxPercent / 100);
    const netProfitValue = suggestedPrice - totalProductionCost - marketplaceFeeValue - taxValue;
    const realNetMarginPct = suggestedPrice > 0 ? (netProfitValue / suggestedPrice) * 100 : 0;
    const markupMultiplier = totalProductionCost > 0 ? suggestedPrice / totalProductionCost : 0;
    const breakEvenPrice =
      1 - (marketplaceFeePercent + taxPercent) / 100 > 0
        ? totalProductionCost / (1 - (marketplaceFeePercent + taxPercent) / 100)
        : totalProductionCost;

    return {
      totalPrintHours,
      effectiveGrams,
      materialCost,
      kwhUsed,
      energyCost,
      depreciationCost,
      maintenanceCost,
      laborCost,
      failureReserve,
      totalProductionCost,
      suggestedPrice,
      marketplaceFeeValue,
      taxValue,
      netProfitValue,
      realNetMarginPct,
      markupMultiplier,
      breakEvenPrice,
      exceedsMarginCap: totalDeductionPct >= 95,
    };
  }, [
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
  ]);

  const handleExportCsv = () => {
    const fmt = (v: number) => v.toFixed(2).replace('.', ',');
    const lines = [
      `Orcamento Impressao 3D ${ACTIVE_YEAR} - Calculadora Salario BR`,
      `Peso da Peca (g);${fmt(partWeightGrams)};Perda/Suportes (%);${fmt(wastePercent)};Peso Efetivo (g);${fmt(sim.effectiveGrams)}`,
      `Tempo de Impressao (h);${fmt(sim.totalPrintHours)};Potencia (W);${printerWatts};Consumo (kWh);${fmt(sim.kwhUsed)}`,
      '',
      'Item;Valor (R$)',
      `Material (Filamento/Resina);${fmt(sim.materialCost)}`,
      `Energia Eletrica;${fmt(sim.energyCost)}`,
      `Depreciacao da Impressora;${fmt(sim.depreciationCost)}`,
      `Manutencao e Insumos;${fmt(sim.maintenanceCost)}`,
      `Reserva para Falhas (${failureRatePercent}%);${fmt(sim.failureReserve)}`,
      `Mao de Obra / Pos-Processamento;${fmt(sim.laborCost)}`,
      `Embalagem / Etiqueta;${fmt(packagingCost)}`,
      `Custo Total de Producao;${fmt(sim.totalProductionCost)}`,
      `Taxa Marketplace / Cartao (${marketplaceFeePercent}%);${fmt(sim.marketplaceFeeValue)}`,
      `Impostos (${taxPercent}%);${fmt(sim.taxValue)}`,
      `Lucro Liquido Real (${sim.realNetMarginPct.toFixed(1)}%);${fmt(sim.netProfitValue)}`,
      `Preco de Venda Sugerido;${fmt(sim.suggestedPrice)}`,
      `Preco Minimo (Ponto de Equilibrio);${fmt(sim.breakEvenPrice)}`,
    ];

    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orcamento-impressao-3d-${ACTIVE_YEAR}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const pageTitle = `Calculadora de Custo de Impressão 3D ${ACTIVE_YEAR} | Preço de Venda e Margem`;
  const pageDesc = `Calcule o custo real de impressão 3D em ${ACTIVE_YEAR}: filamento/resina, energia elétrica, depreciação, manutenção, taxa de falha, mão de obra, taxas de marketplace e margem líquida.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/custo-impressao-3d" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/custo-impressao-3d',
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-wider">
          <Box size={14} /> Precificação &amp; Negócios {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de Custo de Impressão 3D ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Mensure todos os custos reais da peça — filamento/resina, energia elétrica, depreciação da máquina, manutenção, falhas, mão de obra e taxas de venda — para descobrir o preço ideal e o lucro líquido real.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <div className="space-y-4">
            <h2 className="text-xs font-black uppercase tracking-wider text-blue-700">1. Material (Filamento / Resina)</h2>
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
          </div>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Custo Total Produção" value={sim.totalProductionCost} />
            <ResultCard label="Lucro Líquido Real" value={sim.netProfitValue} />
            <ResultCard label="Preço de Venda Sugerido" value={sim.suggestedPrice} isMain />
          </div>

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
              summaryText={`Impressão 3D (${partWeightGrams}g | ${printHours}h${printMinutes}m): Custo ${formatCurrency(sim.totalProductionCost)} | Venda Sugerida: ${formatCurrency(sim.suggestedPrice)} | Lucro Real: ${formatCurrency(sim.netProfitValue)} (${sim.realNetMarginPct.toFixed(1)}%)`}
              shareUrl="https://calculadorasalariobr.com.br/custo-impressao-3d"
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
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-black shadow-sm transition-colors cursor-pointer"
            >
              <Printer size={14} />
              Imprimir / PDF
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-3">Detalhamento Completo de Custos e Venda</h2>
            <Row label={`Material (${sim.effectiveGrams.toFixed(1)}g c/ perdas)`} value={sim.materialCost} />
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
    </div>
  );
};

export default Print3DCostView;
