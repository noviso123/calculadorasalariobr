import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, ShareResultActions } from '../Shared';
import { buildCashbackSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Coins } from 'lucide-react';

const CashbackView: React.FC = () => {
  const [purchaseValue, setPurchaseValue] = useState<number>(500);
  const [cashbackPercent, setCashbackPercent] = useState<number>(5);

  const sim = useMemo(() => {
    const cashbackAmount = (purchaseValue * cashbackPercent) / 100;
    return {
      cashbackAmount,
      effectiveCost: purchaseValue - cashbackAmount,
    };
  }, [purchaseValue, cashbackPercent]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Cashback ${ACTIVE_YEAR}`,
      rows: [
        ['Compra', formatCurrency(purchaseValue)],
        ['Cashback', `${formatCurrency(sim.cashbackAmount)} (${cashbackPercent}%)`],
        ['Custo final', formatCurrency(sim.effectiveCost)],
      ],
    });
    return () => clearSimulation();
  }, [sim, purchaseValue, cashbackPercent, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora de Cashback ${ACTIVE_YEAR} | Quanto Volta em Dinheiro`;
  const pageDesc = `Calcule quanto você recebe de volta em dinheiro (cashback) e qual o preço final real da sua compra em ${ACTIVE_YEAR}.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/cashback" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/cashback',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider">
          <Coins size={14} /> Economia {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de Cashback ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Descubra quanto volta para sua conta e o valor líquido real da compra com cashback.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <InputGroup label="Valor da Compra (R$)" value={purchaseValue} onChange={(v) => setPurchaseValue(Math.max(0, Number(v)))} isCurrency />
        <div className="space-y-3">
          <InputGroup label="Percentual de Cashback (%)" value={cashbackPercent} onChange={(v) => setCashbackPercent(Math.max(0, Number(v)))} />
          <PresetChips
            items={[1, 2, 5, 10, 15].map((p) => ({
              label: `${p}%`,
              active: cashbackPercent === p,
              onClick: () => setCashbackPercent(p),
            }))}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <ResultCard label="Dinheiro de Volta (Cashback)" value={sim.cashbackAmount} isMain />
        <ResultCard label="Custo Efetivo Final" value={sim.effectiveCost} />
      </div>

      <ShareResultActions
        summaryText={buildCashbackSummaryText({
          cashbackPercent,
          purchaseValue,
          cashbackAmount: sim.cashbackAmount,
          effectiveCost: sim.effectiveCost,
        })}
        shareUrl="https://calculadorasalariobr.vercel.app/cashback"
      />
    </div>
  );
};

export default CashbackView;
