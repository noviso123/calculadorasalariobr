import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { buildSellingPriceSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Tag } from 'lucide-react';

const SellingPriceView: React.FC = () => {
  const [cost, setCost] = useState<number>(60);
  const [feePercent, setFeePercent] = useState<number>(14);
  const [taxPercent, setTaxPercent] = useState<number>(6);
  const [desiredMarginPercent, setDesiredMarginPercent] = useState<number>(25);

  const sim = useMemo(() => {
    const totalDeductionPct = (feePercent + taxPercent + desiredMarginPercent) / 100;
    const divisor = 1 - totalDeductionPct;
    const sellingPrice = divisor > 0.05 ? cost / divisor : 0;
    const feeValue = sellingPrice * (feePercent / 100);
    const taxValue = sellingPrice * (taxPercent / 100);
    const profitValue = sellingPrice - cost - feeValue - taxValue;

    return { sellingPrice, feeValue, taxValue, profitValue, invalid: divisor <= 0.05 };
  }, [cost, feePercent, taxPercent, desiredMarginPercent]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Preço de Venda ${ACTIVE_YEAR}`,
      rows: [
        ['Custo', formatCurrency(cost)],
        ['Preço de venda ideal', formatCurrency(sim.sellingPrice)],
        ['Lucro líquido', `${formatCurrency(sim.profitValue)} (margem desejada ${desiredMarginPercent}%)`],
      ],
    });
    return () => clearSimulation();
  }, [sim, cost, desiredMarginPercent, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora de Preço de Venda e Margem ${ACTIVE_YEAR} | MEI e Loja`;
  const pageDesc = `Calcule o preço ideal de venda descontando taxas de maquininha/marketplace, impostos e margem de lucro líquida desejada.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/preco-de-venda" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/preco-de-venda',
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Tag size={14} /> Precificação {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de Preço de Venda &amp; Margem ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Calcule por quanto vender seu produto ou serviço garantindo sua margem líquida após taxas e impostos.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-4">
          <InputGroup label="Custo do Produto / Serviço (R$)" value={cost} onChange={(v) => setCost(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Taxas Maquininha / Marketplace (%)" value={feePercent} onChange={(v) => setFeePercent(Math.max(0, Number(v)))} />
          <InputGroup label="Imposto sobre Venda (%)" value={taxPercent} onChange={(v) => setTaxPercent(Math.max(0, Number(v)))} />
          <InputGroup label="Margem de Lucro Líquida Desejada (%)" value={desiredMarginPercent} onChange={(v) => setDesiredMarginPercent(Math.max(0, Number(v)))} />
          <PresetChips
            items={[15, 20, 25, 30, 40].map((m) => ({
              label: `${m}% lucro`,
              active: desiredMarginPercent === m,
              onClick: () => setDesiredMarginPercent(m),
            }))}
          />
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ResultCard label="Preço Ideal de Venda" value={sim.sellingPrice} isMain />
            <ResultCard label="Lucro Líquido por Venda" value={sim.profitValue} />
          </div>

          <ShareResultActions
            summaryText={buildSellingPriceSummaryText({
              cost,
              sellingPrice: sim.sellingPrice,
              profitValue: sim.profitValue,
              desiredMarginPercent,
            })}
            shareUrl="https://calculadorasalariobr.vercel.app/preco-de-venda"
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <Row label="Custo do Produto" value={cost} isNegative />
            <Row label={`Taxas (${feePercent}%)`} value={sim.feeValue} isNegative />
            <Row label={`Imposto (${taxPercent}%)`} value={sim.taxValue} isNegative />
            <Row label="Lucro Líquido Final" value={sim.profitValue} highlight />
          </div>
        </section>
      </div>
    </div>
  );
};

export default SellingPriceView;
