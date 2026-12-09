import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR, MINIMUM_WAGE } from '../../config/taxConstants';
import { calculateAnnualClt } from '../../services/taxService';
import { formatCurrency } from '../../utils/formatters';
import { getSavedSalary, saveSalaryLocally } from '../../utils/localSalary';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import { getSalaryShareUrl } from '../../utils/siteUrl';
import Schema from '../Schema';
import { Coins } from 'lucide-react';

const AnnualSalaryView: React.FC = () => {
  const [monthlyGross, setMonthlyGross] = useState<number>(() => getSavedSalary() || 3500);

  const sim = useMemo(() => {
    // Anualização CLT (Fase 3 — M10): mesma função do comparador —
    // 12× líquido mensal + líquido do 13º + líquido marginal do 1/3
    // de férias + FGTS × (13 + 1/3).
    const annual = calculateAnnualClt(monthlyGross);
    return {
      monthlyNet: annual.monthlyNet,
      thirteenthNet: annual.thirteenthNet,
      vacationThirdNet: annual.vacationThirdNet,
      annualGross: annual.annualGross,
      annualNet: annual.annualNet,
      annualFgts: annual.annualFgts,
    };
  }, [monthlyGross]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Salário Anual ${ACTIVE_YEAR}`,
      gross: sim.annualGross,
      grossLabel: 'Bruto Anual',
      net: sim.annualNet,
      netLabel: 'Líquido Anual',
      rows: [
        ['Salário mensal', formatCurrency(monthlyGross)],
        ['Bruto anual', formatCurrency(sim.annualGross)],
        ['Líquido anual', formatCurrency(sim.annualNet)],
        ['FGTS anual', formatCurrency(sim.annualFgts)],
      ],
    });
    return () => clearSimulation();
  }, [sim, monthlyGross, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora de Salário Anual ${ACTIVE_YEAR} | Bruto, 13º e Férias`;
  const pageDesc = `Calcule seu salário anual total em ${ACTIVE_YEAR}: 12 meses + 13º salário + 1/3 de férias + FGTS anual, com o valor líquido mês a mês.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/salario-anual" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/salario-anual',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Coins size={14} /> Visão Anual {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de Salário Anual ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Descubra quanto você ganha por ano no regime CLT somando 12 salários, 13º salário, 1/3 de férias e FGTS.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup
            label="Salário Bruto Mensal (R$)"
            value={monthlyGross}
            onChange={(v) => {
              const next = Math.max(0, Number(v));
              setMonthlyGross(next);
              saveSalaryLocally(next);
            }}
            isCurrency
          />
          <PresetChips
            items={[MINIMUM_WAGE, 2500, 3500, 5000, 8000].map((val) => ({
              label: formatCurrency(val),
              active: monthlyGross === val,
              onClick: () => {
                setMonthlyGross(val);
                saveSalaryLocally(val);
              },
            }))}
          />
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Bruto Anual (13⅓×)" value={sim.annualGross} />
            <ResultCard label="Líquido Anual Estimado" value={sim.annualNet} isMain />
            <ResultCard label="FGTS Acumulado no Ano" value={sim.annualFgts} />
          </div>

          <ShareResultActions
            summaryText={`Salário Anual ${ACTIVE_YEAR}: Mensal ${formatCurrency(monthlyGross)}
Bruto Anual: ${formatCurrency(sim.annualGross)}
Líquido Anual: ${formatCurrency(sim.annualNet)}
FGTS Anual: ${formatCurrency(sim.annualFgts)}`}
            shareUrl={getSalaryShareUrl('/salario-anual', monthlyGross)}
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <Row label="Salário Líquido Mensal" value={sim.monthlyNet} />
            <Row label="13º Salário Líquido" value={sim.thirteenthNet} />
            <Row label="1/3 de Férias (líquido marginal)" value={sim.vacationThirdNet} />
            <Row label="Bruto Anual (12 + 13º + 1/3 Férias)" value={sim.annualGross} />
            <Row label="FGTS Anual Depositado" value={sim.annualFgts} isPositive />
            <Row label="Líquido Anual Total" value={sim.annualNet} highlight />
          </div>
        </section>
      </div>
    </div>
  );
};

export default AnnualSalaryView;
