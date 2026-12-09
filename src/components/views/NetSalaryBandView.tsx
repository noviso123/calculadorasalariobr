import React, { useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator } from 'lucide-react';
import { ACTIVE_YEAR, INSS_CEILING } from '../../config/taxConstants';
import { calculateSalary } from '../../services/taxService';
import { formatCurrency, formatPercent } from '../../utils/formatters';
import { ResultCard, Row, ShareResultActions } from '../Shared';
import { buildNetSalaryBandSummaryText } from '../../utils/sharePhase1Misc';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';

const EMPTY_EXTRAS = {
  workload: 220,
  hours50: 0,
  hours100: 0,
  hoursNight: 0,
  hoursStandby: 0,
  hoursInterjornada: 0,
  includeDsr: false,
  applyNightHourReduction: true,
};

const EMPTY_CONSIGNED = {
  monthlyInstallment: 0,
  outstandingBalance: 0,
  hasFgtsWarranty: false,
  fgtsBalance: 0,
};

export const NET_SALARY_BANDS = [2000, 3000, 5000, 10000];

interface Props {
  gross: number;
}

const NetSalaryBandView: React.FC<Props> = ({ gross }) => {
  const sim = useMemo(
    () =>
      calculateSalary({
        grossSalary: gross,
        includeDependents: false,
        dependents: 0,
        otherDiscounts: 0,
        healthInsurance: 0,
        transportVoucherPercent: 6,
        includeTransportVoucher: false,
        includeExtras: false,
        extras: EMPTY_EXTRAS,
        includeConsigned: false,
        consigned: EMPTY_CONSIGNED,
      }),
    [gross]
  );

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Salário Líquido ${ACTIVE_YEAR}`,
      gross: sim.grossSalary,
      inss: sim.inss,
      irrf: sim.irpf,
      net: sim.finalNetSalary,
      rows: [
        ['FGTS mensal', formatCurrency(sim.fgtsMonthly)],
      ],
    });
    return () => clearSimulation();
  }, [sim, gross, registerSimulation, clearSimulation]);

  const pageTitle = `Salário Líquido de ${formatCurrency(gross)} em ${ACTIVE_YEAR} — Quanto Sobra?`;
  const pageDesc = `Salário bruto de ${formatCurrency(gross)}: INSS ${formatCurrency(sim.inss)}, IRRF ${formatCurrency(sim.irpf)} e líquido de ${formatCurrency(sim.finalNetSalary)} em ${ACTIVE_YEAR}. Simulação sem dependentes e sem descontos opcionais.`;
  const canonicalUrl = `${CANONICAL_ORIGIN}/salario-liquido/${gross}`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDesc} />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDesc} />
        <meta property="og:url" content={canonicalUrl} />
        <link rel="canonical" href={canonicalUrl} />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: canonicalUrl,
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Calculator size={14} /> Salário por Faixa {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Salário líquido de {formatCurrency(gross)}: quanto sobra em {ACTIVE_YEAR}?
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed">
          Com salário bruto de {formatCurrency(gross)}, o desconto de INSS é de {formatCurrency(sim.inss)} e o de
          IRRF é de {formatCurrency(sim.irpf)}, restando {formatCurrency(sim.finalNetSalary)} líquidos. Valores para
          um trabalhador sem dependentes, sem horas extras e sem descontos opcionais.
        </p>
      </header>

      <section className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <ResultCard label="Salário Líquido" value={sim.finalNetSalary} isMain />
          <ResultCard label="INSS" value={sim.inss} />
          <ResultCard label="FGTS Mensal (empresa)" value={sim.fgtsMonthly} />
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-1">
          <h2 className="text-base font-black text-slate-900 pb-3">
            Detalhamento do salário bruto de {formatCurrency(gross)}
          </h2>
          <Row label="Salário bruto" value={gross} highlight />
          <Row label="INSS" value={-sim.inss} isNegative />
          <Row label="IRRF" value={-sim.irpf} isNegative />
          <Row label="Salário líquido" value={sim.finalNetSalary} isPositive highlight />
          <Row label="FGTS (8%, pago pela empresa)" value={sim.fgtsMonthly} informational />
          <div className="flex justify-between items-center py-2 gap-3 text-slate-600 text-xs">
            <span>Carga total (INSS + IRRF)</span>
            <span className="font-black whitespace-nowrap tabular-nums">
              {formatPercent(sim.effectiveRate)} do bruto
            </span>
          </div>
          <div className="flex justify-between items-center py-2 gap-3 text-slate-600 text-xs">
            <span>Valor de 1 hora de trabalho (÷ 220)</span>
            <span className="font-black whitespace-nowrap tabular-nums">{formatCurrency(gross / 220)}</span>
          </div>
        </div>

        <ShareResultActions
          summaryText={buildNetSalaryBandSummaryText(gross, sim.inss, sim.irpf, sim.finalNetSalary)}
          shareUrl={canonicalUrl}
        />
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">Outras faixas salariais</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          O INSS é progressivo e o IRRF só aparece a partir de R$ 5.000,01 de rendimento (Lei nº 15.270/2025).{' '}
          {gross >= INSS_CEILING
            ? `Acima do teto de ${formatCurrency(INSS_CEILING)}, o INSS trava: nesta faixa o desconto é de ${formatCurrency(sim.inss)}, o máximo permitido em ${ACTIVE_YEAR}.`
            : `O INSS desta faixa ainda está abaixo do teto de ${formatCurrency(INSS_CEILING)}: o desconto é de ${formatCurrency(sim.inss)}.`}
        </p>
        <div className="flex flex-wrap gap-2">
          {NET_SALARY_BANDS.filter((b) => b !== gross).map((b) => (
            <Link
              key={b}
              to={`/salario-liquido/${b}`}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-800 text-xs font-black transition-colors inline-flex items-center gap-1.5"
            >
              Líquido de {formatCurrency(b)} <ArrowRight size={14} />
            </Link>
          ))}
          <Link
            to="/"
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black transition-colors inline-flex items-center gap-1.5"
          >
            Simular outro valor <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default NetSalaryBandView;
