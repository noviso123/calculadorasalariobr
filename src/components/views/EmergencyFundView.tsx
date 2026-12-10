import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, ShareResultActions } from '../Shared';
import { buildEmergencyFundSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { ShieldCheck } from 'lucide-react';

const EmergencyFundView: React.FC = () => {
  const [monthlyExpenses, setMonthlyExpenses] = useState<number>(2500);
  const [targetMonths, setTargetMonths] = useState<number>(6);
  const [monthlySavings, setMonthlySavings] = useState<number>(500);

  const sim = useMemo(() => {
    const targetAmount = monthlyExpenses * targetMonths;
    const monthsToGoal = monthlySavings > 0 ? Math.ceil(targetAmount / monthlySavings) : 0;
    return { targetAmount, monthsToGoal };
  }, [monthlyExpenses, targetMonths, monthlySavings]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Reserva de Emergência ${ACTIVE_YEAR}`,
      rows: [
        ['Meta', `${formatCurrency(sim.targetAmount)} (${targetMonths} meses)`],
        ['Guardando por mês', formatCurrency(monthlySavings)],
        ['Tempo até a meta', `${sim.monthsToGoal} meses`],
      ],
    });
    return () => clearSimulation();
  }, [sim, targetMonths, monthlySavings, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora de Reserva de Emergência ${ACTIVE_YEAR} | Quanto Guardar`;
  const pageDesc = `Calcule o valor ideal da sua reserva de emergência em ${ACTIVE_YEAR} e em quantos meses você atinge a meta, com plano mensal de aportes.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/reserva-emergencia" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/reserva-emergencia',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <ShieldCheck size={14} /> Segurança Financeira {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de Reserva de Emergência ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Descubra quanto dinheiro guardar para ter tranquilidade em imprevistos e em quanto tempo você completa sua reserva.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup label="Custo Mensal de Vida (R$)" value={monthlyExpenses} onChange={(v) => setMonthlyExpenses(Math.max(0, Number(v)))} isCurrency />
          <div className="space-y-2">
            <span className="block text-xs font-black uppercase tracking-wider text-slate-500">Meses de Proteção</span>
            <PresetChips
              items={[3, 6, 9, 12].map((m) => ({
                label: `${m} meses`,
                active: targetMonths === m,
                onClick: () => setTargetMonths(m),
              }))}
            />
          </div>
          <InputGroup label="Quanto Consegue Guardar por Mês (R$)" value={monthlySavings} onChange={(v) => setMonthlySavings(Math.max(0, Number(v)))} isCurrency />
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Cálculo conservador: o prazo ignora qualquer rendimento sobre o valor guardado (como se ficasse
            parado). Na prática, aplicado, a reserva cresce com os juros e a meta chega antes.
          </p>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ResultCard label={`Reserva Ideal (${targetMonths} meses)`} value={sim.targetAmount} isMain />
            <div className="p-5 sm:p-6 rounded-[1.75rem] border bg-white/80 border-slate-200/80 shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-black uppercase tracking-[0.16em] mb-2.5 text-slate-500">Tempo para Atingir</span>
              <span className="text-lg sm:text-xl xl:text-2xl font-black text-slate-900 tabular-nums">
                {sim.monthsToGoal > 0 ? `${sim.monthsToGoal} meses` : '—'}
              </span>
            </div>
          </div>

          <ShareResultActions
            summaryText={buildEmergencyFundSummaryText({
          targetMonths,
          targetAmount: sim.targetAmount,
          monthlySavings,
          monthsToGoal: sim.monthsToGoal,
        })}
            shareUrl="https://calculadorasalariobr.vercel.app/reserva-emergencia"
          />
        </section>
      </div>
    </div>
  );
};

export default EmergencyFundView;
