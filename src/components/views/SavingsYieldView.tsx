import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { SELIC_REFERENCE, referenceLabel } from '../../data/referenceRates';
import { clampNumber, MAX_LOOP_MONTHS } from '../../utils/inputLimits';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { PiggyBank } from 'lucide-react';

const SavingsYieldView: React.FC = () => {
  const [initialDeposit, setInitialDeposit] = useState<number>(5000);
  const [monthlyDeposit, setMonthlyDeposit] = useState<number>(300);
  const [months, setMonths] = useState<number>(12);
  const [selicRate, setSelicRate] = useState<number>(SELIC_REFERENCE.annualPct);

  const sim = useMemo(() => {
    // Regra oficial da Poupança: Selic > 8,5% -> 0,5% a.m. + TR (~0,1% est.); Selic <= 8,5% -> 70% Selic + TR
    const monthlyRate =
      selicRate > 8.5 ? 0.005 + 0.001 : (Math.pow(1 + (selicRate * 0.7) / 100, 1 / 12) - 1) + 0.001;

    // Fase 1 (H2): prazo travado em 1.200 meses — o `for` mês a mês sem
    // teto congelava a aba ao colar ~400 dígitos (`Infinity`) no prazo.
    const safeMonths = Math.min(MAX_LOOP_MONTHS, Math.max(0, Math.round(months)));

    let balance = initialDeposit;
    for (let i = 0; i < safeMonths; i++) {
      balance = balance * (1 + monthlyRate) + monthlyDeposit;
    }
    const totalInvested = initialDeposit + monthlyDeposit * safeMonths;
    const totalYield = Math.max(0, balance - totalInvested);

    return {
      monthlyRatePct: monthlyRate * 100,
      finalBalance: balance,
      totalInvested,
      totalYield,
    };
  }, [initialDeposit, monthlyDeposit, months, selicRate]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Rendimento da Poupança ${ACTIVE_YEAR}`,
      rows: [
        ['Prazo', `${months} meses`],
        ['Total depositado', formatCurrency(sim.totalInvested)],
        ['Rendimento', formatCurrency(sim.totalYield)],
        ['Saldo final', formatCurrency(sim.finalBalance)],
      ],
    });
    return () => clearSimulation();
  }, [sim, months, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora de Rendimento da Poupança ${ACTIVE_YEAR} | Simulador`;
  const pageDesc = `Calcule quanto rende a poupança hoje em ${ACTIVE_YEAR} por mês e por ano com base na taxa Selic vigente e compare com CDB e Tesouro Selic.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/rendimento-poupanca" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/rendimento-poupanca',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider">
          <PiggyBank size={14} /> Poupança {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Rendimento da Poupança ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Simule quanto rende seu dinheiro na caderneta de poupança com isenção de Imposto de Renda.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup label="Valor Inicial (R$)" value={initialDeposit} onChange={(v) => setInitialDeposit(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Depósito Mensal (R$)" value={monthlyDeposit} onChange={(v) => setMonthlyDeposit(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Prazo (Meses)" value={months} onChange={(v) => setMonths(clampNumber(v, 1, MAX_LOOP_MONTHS, 12))} />
          <PresetChips
            items={[6, 12, 24, 36, 60].map((m) => ({
              label: `${m} meses`,
              active: months === m,
              onClick: () => setMonths(m),
            }))}
          />
          <InputGroup label="Taxa Selic Anual (%)" value={selicRate} onChange={(v) => setSelicRate(clampNumber(v, 0, 100, SELIC_REFERENCE.annualPct))} warning={selicRate > 20 ? 'Selic acima de 20% a.a. está fora do usual — confira o valor digitado.' : undefined} />
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Selic {SELIC_REFERENCE.annualPct.toLocaleString('pt-BR')}% a.a. — {referenceLabel(SELIC_REFERENCE.source, SELIC_REFERENCE.reference)}.
            A TR é estimada em ~0,1% a.m. (valor ilustrativo — a TR real varia mês a mês, conforme o Banco Central).
          </p>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Total Depositado" value={sim.totalInvested} />
            <ResultCard label="Rendimento (Isento IR)" value={sim.totalYield} />
            <ResultCard label="Saldo Final" value={sim.finalBalance} isMain />
          </div>

          <ShareResultActions
            summaryText={`Rendimento da Poupança ${ACTIVE_YEAR} (${months} meses): Depositado ${formatCurrency(sim.totalInvested)}\nRendimento ${formatCurrency(sim.totalYield)}\nSaldo Final: ${formatCurrency(sim.finalBalance)}`}
            shareUrl="https://calculadorasalariobr.vercel.app/rendimento-poupanca"
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <Row label="Total Depositado" value={sim.totalInvested} />
            <Row label="Rendimento Estimado" value={sim.totalYield} isPositive />
            <Row label="Saldo Final" value={sim.finalBalance} highlight />
          </div>
        </section>
      </div>
    </div>
  );
};

export default SavingsYieldView;
