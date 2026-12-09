import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { clampNumber, MAX_LOOP_MONTHS } from '../../utils/inputLimits';
import { InputGroup, PresetChips, ResultCard, ShareResultActions } from '../Shared';
import { buildSimpleInterestSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Coins } from 'lucide-react';

const SimpleInterestView: React.FC = () => {
  const [principal, setPrincipal] = useState<number>(5000);
  const [monthlyRate, setMonthlyRate] = useState<number>(1.5);
  const [months, setMonths] = useState<number>(12);

  const sim = useMemo(() => {
    const interest = principal * (monthlyRate / 100) * months;
    return {
      interest,
      total: principal + interest,
    };
  }, [principal, monthlyRate, months]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Juros Simples ${ACTIVE_YEAR}`,
      rows: [
        ['Capital', formatCurrency(principal)],
        ['Juros', `${formatCurrency(sim.interest)} (${monthlyRate}% a.m. em ${months} meses)`],
        ['Total', formatCurrency(sim.total)],
      ],
    });
    return () => clearSimulation();
  }, [sim, principal, monthlyRate, months, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora de Juros Simples ${ACTIVE_YEAR} | Simulador Online`;
  const pageDesc = `Calcule juros simples (J = C × i × t) e o montante final em ${ACTIVE_YEAR}: simule capital, taxa e prazo e veja o resultado na hora, grátis.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/juros-simples" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/juros-simples',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider">
          <Coins size={14} /> Finanças {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de Juros Simples ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Calcule rapidamente juros simples e valor total acumulado por mês.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup label="Capital Inicial (R$)" value={principal} onChange={(v) => setPrincipal(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Taxa Mensal (%)" value={monthlyRate} onChange={(v) => setMonthlyRate(clampNumber(v, 0, 100, 1.5))} warning={monthlyRate > 10 ? 'Taxa acima de 10% a.m. está fora do usual — confira o valor digitado.' : undefined} />
          <InputGroup label="Prazo (Meses)" value={months} onChange={(v) => setMonths(clampNumber(v, 1, MAX_LOOP_MONTHS, 12))} />
          <PresetChips
            items={[6, 12, 24, 36].map((m) => ({
              label: `${m} meses`,
              active: months === m,
              onClick: () => setMonths(m),
            }))}
          />
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Capital Inicial" value={principal} />
            <ResultCard label="Juros Simples" value={sim.interest} />
            <ResultCard label="Montante Final" value={sim.total} isMain />
          </div>

          <ShareResultActions
            summaryText={buildSimpleInterestSummaryText({
              principal,
              monthlyRate,
              months,
              interest: sim.interest,
              total: sim.total,
            })}
            shareUrl="https://calculadorasalariobr.vercel.app/juros-simples"
          />
        </section>
      </div>
    </div>
  );
};

export default SimpleInterestView;
