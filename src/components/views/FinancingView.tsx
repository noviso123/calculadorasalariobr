import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { clampNumber, MAX_LOOP_MONTHS } from '../../utils/inputLimits';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { buildFinancingShare } from '../../utils/sharePhase1Misc';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Landmark } from 'lucide-react';

const FinancingView: React.FC = () => {
  const [amount, setAmount] = useState<number>(80000);
  const [annualRate, setAnnualRate] = useState<number>(11.5);
  const [months, setMonths] = useState<number>(48);

  const sim = useMemo(() => {
    const n = Math.max(1, Math.round(months));
    const i = Math.pow(1 + annualRate / 100, 1 / 12) - 1;

    // Tabela Price (parcelas fixas)
    const priceInstallment =
      i > 0 ? (amount * (i * Math.pow(1 + i, n))) / (Math.pow(1 + i, n) - 1) : amount / n;
    const priceTotal = priceInstallment * n;
    const priceInterest = Math.max(0, priceTotal - amount);

    // Tabela SAC (amortização constante, parcela decrescente)
    const amortization = amount / n;
    const sacFirst = amortization + amount * i;
    const sacLast = amortization + amortization * i;
    const sacTotal = ((sacFirst + sacLast) / 2) * n;
    const sacInterest = Math.max(0, sacTotal - amount);

    return {
      priceInstallment,
      priceTotal,
      priceInterest,
      sacFirst,
      sacLast,
      sacTotal,
      sacInterest,
      savingsSac: priceTotal - sacTotal,
    };
  }, [amount, annualRate, months]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // M2 (Fase 1): juros totais (Price e SAC) e economia escolhendo SAC
  // entram nas rows e no resumo — antes ausentes dos dois textos.
  const financingShare = useMemo(
    () => buildFinancingShare(amount, annualRate, months, sim),
    [amount, annualRate, months, sim]
  );

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Financiamento Price e SAC ${ACTIVE_YEAR}`,
      rows: financingShare.rows,
    });
    return () => clearSimulation();
  }, [financingShare, registerSimulation, clearSimulation]);

  const pageTitle = `Financiamento Price e SAC ${ACTIVE_YEAR} | Compare Parcelas`;
  const pageDesc = `Compare financiamento pela Tabela Price (parcela fixa) e Tabela SAC (parcela decrescente) em ${ACTIVE_YEAR}: veja juros totais e economia.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/financiamento-price-sac" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/financiamento-price-sac',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Landmark size={14} /> Crédito &amp; Financiamento {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Simulador de Financiamento Price e SAC ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Compare a Tabela Price (parcela fixa) com a Tabela SAC (parcelas decrescentes) para veículos ou imóveis.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup label="Valor Financiado (R$)" value={amount} onChange={(v) => setAmount(Math.max(0, Number(v)))} isCurrency />
          <PresetChips
            items={[30000, 80000, 200000, 400000].map((v) => ({
              label: formatCurrency(v),
              active: amount === v,
              onClick: () => setAmount(v),
            }))}
          />
          <InputGroup label="Taxa de Juros Anual (%)" value={annualRate} onChange={(v) => setAnnualRate(clampNumber(v, 0, 100, 11.5))} warning={annualRate > 30 ? 'Taxa acima de 30% a.a. está fora do usual — confira o valor digitado.' : undefined} />
          <InputGroup label="Prazo (Meses)" value={months} onChange={(v) => setMonths(clampNumber(v, 1, MAX_LOOP_MONTHS, 48))} />
          <PresetChips
            items={[24, 36, 48, 60, 120, 360, 420].map((m) => ({
              label: `${m}x`,
              active: months === m,
              onClick: () => setMonths(m),
            }))}
          />
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ResultCard label="Parcela Fixa (Price)" value={sim.priceInstallment} isMain />
            <ResultCard label="1ª Parcela (SAC)" value={sim.sacFirst} />
            <ResultCard label="Total Pago (Price)" value={sim.priceTotal} />
            <ResultCard label="Total Pago (SAC)" value={sim.sacTotal} />
          </div>

          <ShareResultActions
            summaryText={financingShare.summaryText}
            shareUrl="https://calculadorasalariobr.vercel.app/financiamento-price-sac"
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-3">Comparativo Price vs SAC</h2>
            <Row label="Juros Totais (Tabela Price)" value={sim.priceInterest} isNegative />
            <Row label="Juros Totais (Tabela SAC)" value={sim.sacInterest} isNegative />
            <Row label="Última Parcela (SAC)" value={sim.sacLast} />
            <Row label="Economia Escolhendo SAC" value={sim.savingsSac} highlight />
          </div>
        </section>
      </div>
    </div>
  );
};

export default FinancingView;
