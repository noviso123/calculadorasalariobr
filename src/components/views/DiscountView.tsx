import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, ShareResultActions } from '../Shared';
import { buildDiscountSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Tag } from 'lucide-react';

const DiscountView: React.FC = () => {
  const [originalPrice, setOriginalPrice] = useState<number>(300);
  const [discountPercent, setDiscountPercent] = useState<number>(20);

  const sim = useMemo(() => {
    const saved = (originalPrice * discountPercent) / 100;
    return {
      saved,
      finalPrice: Math.max(0, originalPrice - saved),
    };
  }, [originalPrice, discountPercent]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Calculadora de Desconto ${ACTIVE_YEAR}`,
      rows: [
        ['Preço original', formatCurrency(originalPrice)],
        ['Desconto', `${discountPercent}%`],
        ['Preço final', formatCurrency(sim.finalPrice)],
        ['Economia', formatCurrency(sim.saved)],
      ],
    });
    return () => clearSimulation();
  }, [sim, originalPrice, discountPercent, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora de Desconto ${ACTIVE_YEAR} | Preço Final e Economia`;
  const pageDesc = `Calcule desconto em % sobre qualquer produto em ${ACTIVE_YEAR} e veja quanto você economiza, o preço final e o valor de cada parcela.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/calculadora-desconto" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/calculadora-desconto',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Tag size={14} /> Compras {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de Desconto ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Calcule o preço final com desconto percentual e o valor economizado na hora.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <InputGroup label="Preço Original (R$)" value={originalPrice} onChange={(v) => setOriginalPrice(Math.max(0, Number(v)))} isCurrency />
        <div className="space-y-3">
          <InputGroup label="Desconto (%)" value={discountPercent} onChange={(v) => setDiscountPercent(Math.min(100, Math.max(0, Number(v))))} />
          <PresetChips
            items={[5, 10, 15, 20, 30, 50].map((d) => ({
              label: `${d}%`,
              active: discountPercent === d,
              onClick: () => setDiscountPercent(d),
            }))}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <ResultCard label="Preço Final com Desconto" value={sim.finalPrice} isMain />
        <ResultCard label="Você Economiza" value={sim.saved} />
      </div>

      <ShareResultActions
        summaryText={buildDiscountSummaryText({
          discountPercent,
          originalPrice,
          finalPrice: sim.finalPrice,
          saved: sim.saved,
        })}
        shareUrl="https://calculadorasalariobr.vercel.app/calculadora-desconto"
      />
    </div>
  );
};

export default DiscountView;
