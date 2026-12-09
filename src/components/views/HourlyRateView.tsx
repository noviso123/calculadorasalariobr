import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR, MINIMUM_WAGE } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { getSavedSalary, saveSalaryLocally } from '../../utils/localSalary';
import { InputGroup, PresetChips, ResultCard, ShareResultActions } from '../Shared';
import { buildHourlyRateSummaryText } from '../../utils/sharePhase4C';
import { getSalaryShareUrl } from '../../utils/siteUrl';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Coins } from 'lucide-react';

const HourlyRateView: React.FC = () => {
  const [monthlySalary, setMonthlySalary] = useState<number>(() => getSavedSalary() || MINIMUM_WAGE);
  const [monthlyHours, setMonthlyHours] = useState<number>(220);

  const sim = useMemo(() => {
    const hourly = monthlyHours > 0 ? monthlySalary / monthlyHours : 0;
    return {
      hourly,
      daily: monthlySalary / 30,
      extra50: hourly * 1.5,
      extra100: hourly * 2,
    };
  }, [monthlySalary, monthlyHours]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Valor da Hora Trabalhada ${ACTIVE_YEAR}`,
      rows: [
        ['Salário mensal', `${formatCurrency(monthlySalary)} (${monthlyHours}h)`],
        ['Hora normal', formatCurrency(sim.hourly)],
        ['Diária', formatCurrency(sim.daily)],
        ['Hora extra 50%', formatCurrency(sim.extra50)],
        ['Hora extra 100%', formatCurrency(sim.extra100)],
      ],
    });
    return () => clearSimulation();
  }, [sim, monthlySalary, monthlyHours, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora de Valor da Hora Trabalhada ${ACTIVE_YEAR} | CLT`;
  const pageDesc = `Descubra quanto vale sua hora trabalhada em ${ACTIVE_YEAR}: calcule a diária e o valor da hora extra 50% e 100% a partir do salário bruto.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/salario-por-hora" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/salario-por-hora',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Coins size={14} /> CLT {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Valor da Hora Trabalhada &amp; Diária ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Converta seu salário mensal em valor por hora normal, diária e horas extras (50% e 100%).
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup
            label="Salário Mensal Bruto (R$)"
            value={monthlySalary}
            onChange={(v) => {
              const next = Math.max(0, Number(v));
              setMonthlySalary(next);
              saveSalaryLocally(next);
            }}
            isCurrency
          />
          <div className="space-y-2">
            <span className="block text-xs font-black uppercase tracking-wider text-slate-500">Carga Horária Mensal</span>
            <PresetChips
              items={[150, 180, 200, 220].map((h) => ({
                label: `${h}h/mês`,
                active: monthlyHours === h,
                onClick: () => setMonthlyHours(h),
              }))}
            />
          </div>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ResultCard label="Valor da Hora Normal" value={sim.hourly} isMain />
            <ResultCard label="Valor da Diária (1/30)" value={sim.daily} />
            <ResultCard label="Hora Extra 50%" value={sim.extra50} />
            <ResultCard label="Hora Extra 100% (Domingo/Feriado)" value={sim.extra100} />
          </div>

          <ShareResultActions
            summaryText={buildHourlyRateSummaryText({
              monthlySalary,
              monthlyHours,
              hourly: sim.hourly,
              daily: sim.daily,
              extra50: sim.extra50,
              extra100: sim.extra100,
            })}
            shareUrl={getSalaryShareUrl('/salario-por-hora', monthlySalary)}
          />
        </section>
      </div>
    </div>
  );
};

export default HourlyRateView;
