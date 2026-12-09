import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR, MINIMUM_WAGE } from '../../config/taxConstants';
import { calculateSalary } from '../../services/taxService';
import { formatCurrency } from '../../utils/formatters';
import { getSavedSalary, saveSalaryLocally } from '../../utils/localSalary';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import { getSalaryShareUrl } from '../../utils/siteUrl';
import Schema from '../Schema';
import { TrendingUp } from 'lucide-react';

const SalaryRaiseView: React.FC = () => {
  const [currentSalary, setCurrentSalary] = useState<number>(() => getSavedSalary() || 3500);
  const [mode, setMode] = useState<'percent' | 'fixed'>('percent');
  const [raiseValue, setRaiseValue] = useState<number>(8);

  const comparison = useMemo(() => {
    const newGross =
      mode === 'percent'
        ? currentSalary * (1 + raiseValue / 100)
        : currentSalary + raiseValue;

    const baseInput = {
      dependents: 0,
      includeDependents: false,
      otherDiscounts: 0,
      healthInsurance: 0,
      transportVoucherPercent: 6,
      includeTransportVoucher: false,
      transportDailyCost: 0,
      workDays: 22,
      insalubrityGrade: 'none' as const,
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
      consigned: { activeLoansCount: 0, monthlyInstallment: 0, marginPercent: 35, outstandingBalance: 0, hasFgtsWarranty: false, fgtsBalance: 0 },
    };

    const before = calculateSalary({ ...baseInput, grossSalary: currentSalary });
    const after = calculateSalary({ ...baseInput, grossSalary: newGross });

    return {
      newGross,
      grossDiff: newGross - currentSalary,
      netDiff: after.finalNetSalary - before.finalNetSalary,
      effectivePercent: currentSalary > 0 ? ((newGross - currentSalary) / currentSalary) * 100 : 0,
      before,
      after,
    };
  }, [currentSalary, mode, raiseValue]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Reajuste Salarial ${ACTIVE_YEAR}`,
      gross: comparison.newGross,
      inss: comparison.after.inss,
      irrf: comparison.after.irpf,
      net: comparison.after.finalNetSalary,
      rows: [
        ['Salário atual', formatCurrency(currentSalary)],
        ['Novo salário bruto', formatCurrency(comparison.newGross)],
        ['Reajuste', `+${comparison.effectivePercent.toFixed(1)}%`],
        ['Novo líquido', formatCurrency(comparison.after.finalNetSalary)],
        ['Ganho líquido mensal', formatCurrency(comparison.netDiff)],
      ],
    });
    return () => clearSimulation();
  }, [comparison, currentSalary, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora de Reajuste Salarial ${ACTIVE_YEAR} | Dissídio Líquido`;
  const pageDesc = `Simule seu aumento salarial ou dissídio em ${ACTIVE_YEAR} em % ou R$ e descubra quanto realmente sobra no salário líquido após INSS e IRRF.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/reajuste-salarial" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/reajuste-salarial',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <TrendingUp size={14} /> Reajuste &amp; Dissídio {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de Aumento Salarial {ACTIVE_YEAR}
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Calcule o impacto real de um reajuste salarial ou dissídio coletivo no seu bolso após os novos descontos de INSS e IRRF {ACTIVE_YEAR}.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup
            label="Salário Bruto Atual (R$)"
            value={currentSalary}
            onChange={(v) => {
              const next = Math.max(0, Number(v));
              setCurrentSalary(next);
              saveSalaryLocally(next);
            }}
            isCurrency
          />
          <PresetChips
            items={[MINIMUM_WAGE, 2500, 3500, 5000, 8000].map((val) => ({
              label: formatCurrency(val),
              active: currentSalary === val,
              onClick: () => setCurrentSalary(val),
            }))}
          />

          <div className="space-y-2">
            <span className="block text-xs font-black uppercase tracking-wider text-slate-500">
              Tipo de Reajuste
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode('percent');
                  setRaiseValue(8);
                }}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                  mode === 'percent'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                Percentual (%)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('fixed');
                  setRaiseValue(500);
                }}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                  mode === 'fixed'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                Valor Fixo (R$)
              </button>
            </div>
          </div>

          <InputGroup
            label={mode === 'percent' ? 'Percentual de Aumento (%)' : 'Valor do Aumento (R$)'}
            value={raiseValue}
            onChange={(v) => setRaiseValue(Math.max(0, Number(v)))}
            isCurrency={mode === 'fixed'}
          />
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ResultCard label="Novo Salário Bruto" value={comparison.newGross} />
            <ResultCard label="Novo Salário Líquido" value={comparison.after.finalNetSalary} isMain />
            <ResultCard label="Ganho Líquido Mensal" value={comparison.netDiff} />
            <ResultCard label="Ganho Líquido Anual (13⅓×)" value={comparison.netDiff * (13 + 1 / 3)} />
          </div>

          <ShareResultActions
            summaryText={`Reajuste Salarial ${ACTIVE_YEAR}: de ${formatCurrency(currentSalary)} para ${formatCurrency(comparison.newGross)} (+${comparison.effectivePercent.toFixed(1)}%)\nNovo Líquido: ${formatCurrency(comparison.after.finalNetSalary)} (+${formatCurrency(comparison.netDiff)}/mês)`}
            shareUrl={getSalaryShareUrl('/reajuste-salarial', currentSalary)}
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-3">Comparativo Antes vs Depois</h2>
            <Row label="Líquido Atual" value={comparison.before.finalNetSalary} />
            <Row label="Novo Líquido" value={comparison.after.finalNetSalary} isPositive />
            <Row label="Diferença de INSS" value={comparison.after.inss - comparison.before.inss} isNegative />
            <Row label="Diferença de IRPF" value={comparison.after.irpf - comparison.before.irpf} isNegative />
            <Row label="FGTS Mensal (8%)" value={comparison.after.fgtsMonthly} highlight />
          </div>
        </section>
      </div>
    </div>
  );
};

export default SalaryRaiseView;
