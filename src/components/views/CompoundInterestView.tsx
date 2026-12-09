import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { clampNumber, MAX_LOOP_MONTHS, MAX_LOOP_YEARS } from '../../utils/inputLimits';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { TrendingUp } from 'lucide-react';

const CompoundInterestView: React.FC = () => {
  const [initialAmount, setInitialAmount] = useState<number>(1000);
  const [monthlyContribution, setMonthlyContribution] = useState<number>(500);
  const [annualRate, setAnnualRate] = useState<number>(12);
  const [years, setYears] = useState<number>(5);

  const sim = useMemo(() => {
    // Fase 1 (H2): prazo travado em 100 anos (1.200 meses) — o `for`
    // mês a mês sem teto congelava a aba ao colar ~400 dígitos
    // (`Infinity`) ou um número gigante no período.
    const months = Math.min(MAX_LOOP_MONTHS, Math.max(0, Math.round(years * 12)));
    const monthlyRate = Math.pow(1 + Math.max(0, annualRate) / 100, 1 / 12) - 1;
    let balance = Math.max(0, initialAmount);
    for (let i = 0; i < months; i++) {
      balance = balance * (1 + monthlyRate) + Math.max(0, monthlyContribution);
    }
    const totalInvested = Math.max(0, initialAmount) + Math.max(0, monthlyContribution) * months;
    const totalInterest = Math.max(0, balance - totalInvested);

    return {
      months,
      monthlyRatePct: monthlyRate * 100,
      finalBalance: balance,
      totalInvested,
      totalInterest,
    };
  }, [initialAmount, monthlyContribution, annualRate, years]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Juros Compostos ${ACTIVE_YEAR}`,
      rows: [
        ['Total investido', formatCurrency(sim.totalInvested)],
        ['Juros', formatCurrency(sim.totalInterest)],
        ['Saldo final', `${formatCurrency(sim.finalBalance)} em ${years} anos (${annualRate}% a.a.)`],
      ],
    });
    return () => clearSimulation();
  }, [sim, years, annualRate, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora de Juros Compostos ${ACTIVE_YEAR} | Simulador Online`;
  const pageDesc = `Simule juros compostos em ${ACTIVE_YEAR} com valor inicial, aporte mensal, taxa anual e prazo em anos. Veja quanto rende seu dinheiro.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/juros-compostos" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/juros-compostos',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider">
          <TrendingUp size={14} /> Finanças {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de Juros Compostos ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Calcule o crescimento do seu patrimônio ao longo do tempo com aportes mensais e juros sobre juros.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup label="Valor Inicial (R$)" value={initialAmount} onChange={(v) => setInitialAmount(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Aporte Mensal (R$)" value={monthlyContribution} onChange={(v) => setMonthlyContribution(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Taxa de Juros Anual (%)" value={annualRate} onChange={(v) => setAnnualRate(clampNumber(v, 0, 100, 12))} warning={annualRate > 30 ? 'Taxa acima de 30% a.a. está fora do usual — confira o valor digitado.' : undefined} />
          <PresetChips
            items={[6, 10, 12, 15].map((r) => ({
              label: `${r}% a.a.`,
              active: annualRate === r,
              onClick: () => setAnnualRate(r),
            }))}
          />
          <InputGroup label="Período (Anos)" value={years} onChange={(v) => setYears(clampNumber(v, 1, MAX_LOOP_YEARS, 5))} />
          <PresetChips
            items={[1, 3, 5, 10, 20].map((y) => ({
              label: `${y} ano${y > 1 ? 's' : ''}`,
              active: years === y,
              onClick: () => setYears(y),
            }))}
          />
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Total Investido" value={sim.totalInvested} />
            <ResultCard label="Total em Juros" value={sim.totalInterest} />
            <ResultCard label="Valor Final Acumulado" value={sim.finalBalance} isMain />
          </div>

          <ShareResultActions
            summaryText={`Juros Compostos ${ACTIVE_YEAR}: Investido ${formatCurrency(sim.totalInvested)}\nJuros ${formatCurrency(sim.totalInterest)}\nFinal em ${years} anos (${annualRate}% a.a.): ${formatCurrency(sim.finalBalance)}`}
            shareUrl="https://calculadorasalariobr.vercel.app/juros-compostos"
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-3">Resumo da Simulação</h2>
            <Row label={`Prazo Total (${sim.months} meses)`} value={sim.totalInvested} />
            <Row label="Rendimento em Juros" value={sim.totalInterest} isPositive />
            <Row label="Montante Final" value={sim.finalBalance} highlight />
          </div>
        </section>
      </div>
    </div>
  );
};

export default CompoundInterestView;
