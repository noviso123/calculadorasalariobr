import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { clampNumber } from '../../utils/inputLimits';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Car } from 'lucide-react';

const IpvaView: React.FC = () => {
  const [fipeValue, setFipeValue] = useState<number>(75000);
  const [ratePercent, setRatePercent] = useState<number>(4);
  const [cashDiscountPercent, setCashDiscountPercent] = useState<number>(3);

  const sim = useMemo(() => {
    const fullIpva = fipeValue * (ratePercent / 100);
    const cashValue = fullIpva * (1 - cashDiscountPercent / 100);
    const installment3x = fullIpva / 3;
    const installment5x = fullIpva / 5;
    return {
      fullIpva,
      cashValue,
      cashSavings: fullIpva - cashValue,
      installment3x,
      installment5x,
    };
  }, [fipeValue, ratePercent, cashDiscountPercent]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Simulador de IPVA ${ACTIVE_YEAR}`,
      rows: [
        ['Valor do veículo', formatCurrency(fipeValue)],
        ['Alíquota', `${ratePercent}%`],
        ['IPVA total', formatCurrency(sim.fullIpva)],
        ['À vista', formatCurrency(sim.cashValue)],
        ['Parcela 3x', formatCurrency(sim.installment3x)],
      ],
    });
    return () => clearSimulation();
  }, [sim, fipeValue, ratePercent, registerSimulation, clearSimulation]);

  const pageTitle = `Simulador de IPVA ${ACTIVE_YEAR} | Cálculo por Tabela FIPE e Alíquota`;
  const pageDesc = `Calcule o IPVA ${ACTIVE_YEAR} do seu carro ou moto pelo valor da Tabela FIPE, alíquota do estado (1% a 4%) e desconto à vista.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/simulador-ipva" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/simulador-ipva',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Car size={14} /> Veículos {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Simulador de IPVA ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Estime o valor do IPVA {ACTIVE_YEAR} pela Tabela FIPE, alíquota estadual e desconto para pagamento em cota única.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup label="Valor do Veículo na FIPE (R$)" value={fipeValue} onChange={(v) => setFipeValue(Math.max(0, Number(v)))} isCurrency />
          <PresetChips
            items={[35000, 60000, 90000, 140000].map((v) => ({
              label: formatCurrency(v),
              active: fipeValue === v,
              onClick: () => setFipeValue(v),
            }))}
          />
          <InputGroup label="Alíquota do Estado (%)" value={ratePercent} onChange={(v) => setRatePercent(clampNumber(v, 0, 10, 4))} warning={ratePercent > 4 ? 'Alíquota acima do usual (1% a 4% na maioria dos estados) — confira o valor digitado.' : undefined} />
          <PresetChips
            items={[2, 2.5, 3, 3.5, 4].map((r) => ({
              label: `${r}%`,
              active: ratePercent === r,
              onClick: () => setRatePercent(r),
            }))}
          />
          <InputGroup label="Desconto Cota Única (%)" value={cashDiscountPercent} onChange={(v) => setCashDiscountPercent(clampNumber(v, 0, 100, 3))} warning={cashDiscountPercent > 15 ? 'Desconto acima do usual (a maioria dos estados oferece até 10%) — confira o valor digitado.' : undefined} />
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="IPVA Total (Parcelado)" value={sim.fullIpva} />
            <ResultCard label="À Vista (Com Desconto)" value={sim.cashValue} isMain />
            <ResultCard label="Economia à Vista" value={sim.cashSavings} />
          </div>

          <ShareResultActions
            summaryText={`Simulador IPVA ${ACTIVE_YEAR}: Veículo ${formatCurrency(fipeValue)} (${ratePercent}%)\nTotal: ${formatCurrency(sim.fullIpva)}\nÀ Vista: ${formatCurrency(sim.cashValue)}`}
            shareUrl="https://calculadorasalariobr.vercel.app/simulador-ipva"
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <Row label="IPVA Integral" value={sim.fullIpva} />
            <Row label="Parcelamento em 3x" value={sim.installment3x} />
            <Row label="Parcelamento em 5x" value={sim.installment5x} />
            <Row label="Cota Única com Desconto" value={sim.cashValue} highlight />
          </div>
        </section>
      </div>
    </div>
  );
};

export default IpvaView;
