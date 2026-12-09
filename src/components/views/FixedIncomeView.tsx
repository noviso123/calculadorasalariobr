import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { regressiveIncomeTaxRateByMonths } from '../../services/financingMath';
import { CDI_REFERENCE, referenceLabel } from '../../data/referenceRates';
import { clampNumber, MAX_LOOP_MONTHS } from '../../utils/inputLimits';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { buildFixedIncomeSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { TrendingUp } from 'lucide-react';

const FixedIncomeView: React.FC = () => {
  const [amount, setAmount] = useState<number>(10000);
  const [months, setMonths] = useState<number>(12);
  const [cdiAnnual, setCdiAnnual] = useState<number>(CDI_REFERENCE.annualPct);
  const [cdbPctCdi, setCdbPctCdi] = useState<number>(100);
  const [lciPctCdi, setLciPctCdi] = useState<number>(90);

  const sim = useMemo(() => {
    const years = months / 12;
    const cdbGrossRate = (cdiAnnual * (cdbPctCdi / 100)) / 100;
    const cdbGrossFinal = amount * Math.pow(1 + cdbGrossRate, years);
    const cdbGrossProfit = cdbGrossFinal - amount;
    // M16 (Fase 4): IR regressivo por faixas de MESES (até 6m 22,5%;
    // até 12m 20%; até 24m 17,5%; acima 15%) — 12 meses = 20%.
    // Antes: dias = meses × 30, que tratava 12 meses como 360 dias
    // exatos (12 meses corridos têm ~365 dias).
    const irRate = regressiveIncomeTaxRateByMonths(months);
    const cdbNetFinal = amount + cdbGrossProfit * (1 - irRate);

    const lciRate = (cdiAnnual * (lciPctCdi / 100)) / 100;
    const lciNetFinal = amount * Math.pow(1 + lciRate, years);

    return {
      cdbNetFinal,
      cdbNetProfit: cdbNetFinal - amount,
      irRatePct: irRate * 100,
      lciNetFinal,
      lciNetProfit: lciNetFinal - amount,
    };
  }, [amount, months, cdiAnnual, cdbPctCdi, lciPctCdi]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `CDB vs LCI ${ACTIVE_YEAR}`,
      rows: [
        ['Valor aplicado', `${formatCurrency(amount)} em ${months} meses`],
        ['CDB', `${cdbPctCdi}% CDI = ${formatCurrency(sim.cdbNetFinal)}`],
        ['LCI', `${lciPctCdi}% CDI = ${formatCurrency(sim.lciNetFinal)}`],
        // Lucros líquidos exibidos na tela: antes só os montantes finais
        // iam para o PDF e a alíquota de IR do CDB se perdia.
        [`Lucro líquido CDB (IR ${sim.irRatePct}%)`, formatCurrency(sim.cdbNetProfit)],
        ['Lucro líquido LCI/LCA (isento de IR)', formatCurrency(sim.lciNetProfit)],
      ],
    });
    return () => clearSimulation();
  }, [sim, amount, months, cdbPctCdi, lciPctCdi, registerSimulation, clearSimulation]);

  const pageTitle = `Simulador CDB, LCI e LCA ${ACTIVE_YEAR} | Renda Fixa Líquida`;
  const pageDesc = `Compare CDB com IR regressivo e LCI/LCA isentos de IR em ${ACTIVE_YEAR}: simule pelo % do CDI e prazo e veja qual rende mais líquido.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/simulador-cdb-lci" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/simulador-cdb-lci',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider">
          <TrendingUp size={14} /> Investimentos {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Simulador CDB vs LCI/LCA ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Compare o rendimento líquido de CDB (descontando IR) e LCI/LCA (isento de IR).
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup label="Valor Aplicado (R$)" value={amount} onChange={(v) => setAmount(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Prazo (Meses)" value={months} onChange={(v) => setMonths(clampNumber(v, 1, MAX_LOOP_MONTHS, 12))} />
          <PresetChips
            items={[6, 12, 24, 36].map((m) => ({
              label: `${m} meses`,
              active: months === m,
              onClick: () => setMonths(m),
            }))}
          />
          <InputGroup label="CDI Anual (%)" value={cdiAnnual} onChange={(v) => setCdiAnnual(clampNumber(v, 0, 100, CDI_REFERENCE.annualPct))} warning={cdiAnnual > 30 ? 'CDI acima de 30% a.a. está fora do usual — confira o valor digitado.' : undefined} />
          <p className="text-[11px] text-slate-500 leading-relaxed">
            CDI {CDI_REFERENCE.annualPct.toLocaleString('pt-BR')}% a.a. — {referenceLabel(CDI_REFERENCE.source, CDI_REFERENCE.reference)}.
          </p>
          <InputGroup label="CDB (% do CDI)" value={cdbPctCdi} onChange={(v) => setCdbPctCdi(clampNumber(v, 0, 1000, 100))} warning={cdbPctCdi > 150 ? 'CDB acima de 150% do CDI está fora do usual — confira o valor digitado.' : undefined} />
          <InputGroup label="LCI/LCA (% do CDI)" value={lciPctCdi} onChange={(v) => setLciPctCdi(clampNumber(v, 0, 1000, 90))} warning={lciPctCdi > 150 ? 'LCI/LCA acima de 150% do CDI está fora do usual — confira o valor digitado.' : undefined} />
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ResultCard label={`CDB Líquido (${cdbPctCdi}% CDI)`} value={sim.cdbNetFinal} isMain={sim.cdbNetFinal >= sim.lciNetFinal} />
            <ResultCard label={`LCI/LCA Líquido (${lciPctCdi}% CDI)`} value={sim.lciNetFinal} isMain={sim.lciNetFinal > sim.cdbNetFinal} />
          </div>

          <ShareResultActions
            summaryText={buildFixedIncomeSummaryText({
              amount,
              months,
              cdbPctCdi,
              cdbNetFinal: sim.cdbNetFinal,
              lciPctCdi,
              lciNetFinal: sim.lciNetFinal,
            })}
            shareUrl="https://calculadorasalariobr.vercel.app/simulador-cdb-lci"
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <Row label={`Lucro Líquido CDB (IR ${sim.irRatePct}%)`} value={sim.cdbNetProfit} isPositive />
            <Row label="Lucro Líquido LCI/LCA (Isento IR)" value={sim.lciNetProfit} isPositive />
            <p className="text-[11px] text-slate-500 leading-relaxed pt-1">
              IR regressivo do CDB por prazo em meses: até 6 meses 22,5%; até 12 meses 20%; até 24 meses 17,5%;
              acima de 24 meses 15%.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default FixedIncomeView;
