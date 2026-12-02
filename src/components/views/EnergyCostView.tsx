import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, ShareResultActions } from '../Shared';
import Schema from '../Schema';
import { Zap } from 'lucide-react';

const EnergyCostView: React.FC = () => {
  const [watts, setWatts] = useState<number>(1500);
  const [hoursPerDay, setHoursPerDay] = useState<number>(8);
  const [daysPerMonth, setDaysPerMonth] = useState<number>(30);
  const [kwhPrice, setKwhPrice] = useState<number>(0.85);

  const sim = useMemo(() => {
    const monthlyKwh = (watts * hoursPerDay * daysPerMonth) / 1000;
    const monthlyCost = monthlyKwh * kwhPrice;
    return {
      monthlyKwh,
      monthlyCost,
      annualCost: monthlyCost * 12,
    };
  }, [watts, hoursPerDay, daysPerMonth, kwhPrice]);

  const pageTitle = `Simulador de Consumo de Energia (kWh) ${ACTIVE_YEAR} | Conta de Luz`;
  const pageDesc = `Calcule quanto um aparelho gasta na conta de luz por mês e por ano em ${ACTIVE_YEAR} pela potência em Watts e tarifa em R$/kWh.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/consumo-energia" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/consumo-energia',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-black uppercase tracking-wider">
          <Zap size={14} /> Energia &amp; Casa {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Simulador de Consumo de Energia ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Descubra quanto um ar-condicionado, chuveiro ou geladeira custa por mês na conta de luz.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup label="Potência do Aparelho (Watts)" value={watts} onChange={(v) => setWatts(Math.max(0, Number(v)))} />
          <PresetChips
            items={[150, 900, 1500, 5500].map((w) => ({
              label: `${w}W`,
              active: watts === w,
              onClick: () => setWatts(w),
            }))}
          />
          <InputGroup label="Horas de Uso por Dia" value={hoursPerDay} onChange={(v) => setHoursPerDay(Math.max(0, Number(v)))} />
          <InputGroup label="Dias no Mês" value={daysPerMonth} onChange={(v) => setDaysPerMonth(Math.max(1, Number(v)))} />
          <InputGroup label="Tarifa de Energia (R$/kWh)" value={kwhPrice} onChange={(v) => setKwhPrice(Math.max(0, Number(v)))} isCurrency />
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Custo Mensal na Conta" value={sim.monthlyCost} isMain />
            <ResultCard label="Custo Anual (12 meses)" value={sim.annualCost} />
            <div className="p-5 sm:p-6 rounded-[1.75rem] border bg-white/80 border-slate-200/80 shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-black uppercase tracking-[0.16em] mb-2.5 text-slate-400">Consumo Mensal</span>
              <span className="text-lg sm:text-xl xl:text-2xl font-black text-slate-900 tabular-nums">{sim.monthlyKwh.toFixed(1)} kWh</span>
            </div>
          </div>

          <ShareResultActions
            summaryText={`Consumo de Energia (${watts}W, ${hoursPerDay}h/dia): ${sim.monthlyKwh.toFixed(1)} kWh/mês | Custo Mensal: ${formatCurrency(sim.monthlyCost)} | Anual: ${formatCurrency(sim.annualCost)}`}
            shareUrl="https://calculadorasalariobr.com.br/consumo-energia"
          />
        </section>
      </div>
    </div>
  );
};

export default EnergyCostView;
