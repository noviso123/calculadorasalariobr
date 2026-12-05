import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR, MINIMUM_WAGE } from '../../config/taxConstants';
import { calculateSalary } from '../../services/taxService';
import { formatCurrency } from '../../utils/formatters';
import { getSavedSalary, saveSalaryLocally } from '../../utils/localSalary';
import { getSalaryShareUrl } from '../../utils/siteUrl';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Scale } from 'lucide-react';

const AlimonyView: React.FC = () => {
  const [grossSalary, setGrossSalary] = useState<number>(() => getSavedSalary() || 3500);
  const [alimonyPercent, setAlimonyPercent] = useState<number>(20);

  const sim = useMemo(() => {
    const base = calculateSalary({
      grossSalary,
      dependents: 0,
      includeDependents: false,
      otherDiscounts: 0,
      healthInsurance: 0,
      transportVoucherPercent: 6,
      includeTransportVoucher: false,
      transportDailyCost: 0,
      workDays: 22,
      insalubrityGrade: 'none',
      hasDangerousness: false,
      alimony: 0,
      includeExtras: false,
      extras: {
        workload: 220,
        hours50: 0,
        hours100: 0,
        hoursNight: 0,
        hoursStandby: 0,
        hoursInterjornada: 0,
        includeDsr: true,
        applyNightHourReduction: true,
      },
      includeConsigned: false,
      consigned: {
        monthlyInstallment: 0,
        outstandingBalance: 0,
        hasFgtsWarranty: false,
        fgtsBalance: 0,
      },
    });

    const netBeforeAlimony = base.finalNetSalary;
    const alimonyValue = (netBeforeAlimony * alimonyPercent) / 100;
    const remainingNet = Math.max(0, netBeforeAlimony - alimonyValue);

    return { base, netBeforeAlimony, alimonyValue, remainingNet };
  }, [grossSalary, alimonyPercent]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Pensão Alimentícia ${ACTIVE_YEAR}`,
      gross: grossSalary,
      inss: sim.base.inss,
      irrf: sim.base.irpf,
      net: sim.remainingNet,
      rows: [
        ['Líquido antes da pensão', formatCurrency(sim.netBeforeAlimony)],
        ['Pensão', `${formatCurrency(sim.alimonyValue)} (${alimonyPercent}%)`],
        ['Restante', formatCurrency(sim.remainingNet)],
      ],
    });
    return () => clearSimulation();
  }, [sim, grossSalary, alimonyPercent, registerSimulation, clearSimulation]);

  const pageTitle = `Pensão Alimentícia ${ACTIVE_YEAR} | % sobre Salário Líquido`;
  const pageDesc = `Calcule o valor da pensão alimentícia em ${ACTIVE_YEAR} sobre o salário líquido após INSS e IRRF.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/pensao-alimenticia" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/pensao-alimenticia',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Scale size={14} /> CLT &amp; Família {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de Pensão Alimentícia ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Calcule o desconto mensal da pensão alimentícia sobre o salário líquido estimado após INSS e IRRF {ACTIVE_YEAR}.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup
            label="Salário Bruto Mensal (R$)"
            value={grossSalary}
            onChange={(v) => {
              const next = Math.max(0, Number(v));
              setGrossSalary(next);
              saveSalaryLocally(next);
            }}
            isCurrency
          />
          <PresetChips
            items={[MINIMUM_WAGE, 2500, 3500, 5000, 8000].map((v) => ({
              label: formatCurrency(v),
              active: grossSalary === v,
              onClick: () => {
                setGrossSalary(v);
                saveSalaryLocally(v);
              },
            }))}
          />
          <InputGroup
            label="Percentual da Pensão (%)"
            value={alimonyPercent}
            onChange={(v) => setAlimonyPercent(Math.min(100, Math.max(0, Number(v))))}
          />
          <PresetChips
            items={[15, 20, 25, 30, 33].map((p) => ({
              label: `${p}%`,
              active: alimonyPercent === p,
              onClick: () => setAlimonyPercent(p),
            }))}
          />
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Líquido Base (Após INSS/IR)" value={sim.netBeforeAlimony} />
            <ResultCard label={`Valor da Pensão (${alimonyPercent}%)`} value={sim.alimonyValue} isMain />
            <ResultCard label="Saldo Líquido Restante" value={sim.remainingNet} />
          </div>

          <ShareResultActions
            summaryText={`Pensão Alimentícia ${ACTIVE_YEAR}: Bruto ${formatCurrency(grossSalary)}\nLíquido Base ${formatCurrency(sim.netBeforeAlimony)}\nPensão (${alimonyPercent}%): ${formatCurrency(sim.alimonyValue)}\nRestante: ${formatCurrency(sim.remainingNet)}`}
            shareUrl={getSalaryShareUrl('/pensao-alimenticia', grossSalary)}
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <Row label="INSS Descontado" value={sim.base.inss} isNegative />
            <Row label="IRPF Descontado" value={sim.base.irpf} isNegative />
            <Row label={`Pensão Alimentícia (${alimonyPercent}%)`} value={sim.alimonyValue} isNegative />
            <Row label="Salário Líquido Final" value={sim.remainingNet} highlight />
          </div>
        </section>
      </div>
    </div>
  );
};

export default AlimonyView;
