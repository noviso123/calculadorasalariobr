import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, ShareResultActions } from '../Shared';
import { buildIpcaSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { TrendingUp } from 'lucide-react';

const IpcaCorrectionView: React.FC = () => {
  const [amount, setAmount] = useState<number>(2000);
  const [accumulatedIndex, setAccumulatedIndex] = useState<number>(4.8);

  const sim = useMemo(() => {
    const adjustment = (amount * accumulatedIndex) / 100;
    return {
      adjustment,
      corrected: amount + adjustment,
    };
  }, [amount, accumulatedIndex]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Correção IPCA / IGP-M ${ACTIVE_YEAR}`,
      rows: [
        ['Valor original', formatCurrency(amount)],
        ['Índice acumulado (informado)', `${accumulatedIndex.toLocaleString('pt-BR')}%`],
        ['Valor corrigido', formatCurrency(sim.corrected)],
        ['Reajuste', formatCurrency(sim.adjustment)],
      ],
    });
    return () => clearSimulation();
  }, [sim, amount, accumulatedIndex, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora de Correção IPCA e IGP-M ${ACTIVE_YEAR} | Reajuste`;
  const pageDesc = `Atualize valores, aluguéis e contratos pelo IPCA, INPC ou IGP-M acumulado em ${ACTIVE_YEAR}: corrija qualquer valor pela inflação e veja o resultado atualizado.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/correcao-ipca" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/correcao-ipca',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <TrendingUp size={14} /> Inflação &amp; Índices {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Correção pelo IPCA / INPC / IGP-M ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Calcule o valor atualizado de aluguéis, salários ou contratos pelo índice acumulado.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <InputGroup label="Valor Original (R$)" value={amount} onChange={(v) => setAmount(Math.max(0, Number(v)))} isCurrency />
        <div className="space-y-3">
          <InputGroup label="Índice Acumulado (%)" value={accumulatedIndex} onChange={(v) => setAccumulatedIndex(Math.max(0, Number(v)))} />
          <PresetChips
            items={[
              { value: 4.63, label: '4,63% — IPCA 12m até out/2026 (IBGE)' },
              { value: 4.8, label: '4,8% — cenário' },
              { value: 5.4, label: '5,4% — cenário' },
              { value: 6.2, label: '6,2% — cenário' },
            ].map((idx) => ({
              label: idx.label,
              active: accumulatedIndex === idx.value,
              onClick: () => setAccumulatedIndex(idx.value),
            }))}
          />
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Referência: IPCA acumulado em 12 meses até out/2026 = 4,63% (IBGE). Os demais valores são
            cenários para simulação — informe o índice acumulado do seu período (IPCA, INPC ou IGP-M).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <ResultCard label="Diferença / Reajuste" value={sim.adjustment} />
        <ResultCard label="Valor Corrigido" value={sim.corrected} isMain />
      </div>

      <ShareResultActions
        summaryText={buildIpcaSummaryText({
          amount,
          accumulatedIndex,
          corrected: sim.corrected,
          adjustment: sim.adjustment,
        })}
        shareUrl="https://calculadorasalariobr.vercel.app/correcao-ipca"
      />
    </div>
  );
};

export default IpcaCorrectionView;
