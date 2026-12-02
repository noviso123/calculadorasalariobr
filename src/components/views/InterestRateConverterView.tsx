import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { InputGroup, ShareResultActions } from '../Shared';
import Schema from '../Schema';
import { ArrowLeftRight } from 'lucide-react';

const InterestRateConverterView: React.FC = () => {
  const [monthlyRate, setMonthlyRate] = useState<number>(1.0);
  const [annualRate, setAnnualRate] = useState<number>(12.68);

  const annualFromMonthly = useMemo(
    () => (Math.pow(1 + monthlyRate / 100, 12) - 1) * 100,
    [monthlyRate]
  );

  const monthlyFromAnnual = useMemo(
    () => (Math.pow(1 + annualRate / 100, 1 / 12) - 1) * 100,
    [annualRate]
  );

  const pageTitle = `Conversor de Taxa de Juros (Mensal e Anual) ${ACTIVE_YEAR}`;
  const pageDesc = `Converta taxa de juros mensal para anual e anual para mensal (juros equivalentes compostos) em ${ACTIVE_YEAR}.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/conversor-juros" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/conversor-juros',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-wider">
          <ArrowLeftRight size={14} /> Taxas Equivalentes
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Conversor de Taxa de Juros ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Converta juros mensais em anuais e juros anuais em mensais pela fórmula de juros compostos equivalentes.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <InputGroup label="Taxa Mensal (% a.m.)" value={monthlyRate} onChange={(v) => setMonthlyRate(Math.max(0, Number(v)))} />
          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200">
            <span className="text-[10px] font-black uppercase text-blue-600 block">Equivalente Anual</span>
            <span className="text-2xl font-black text-blue-950 tabular-nums">{annualFromMonthly.toFixed(2)}% a.a.</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <InputGroup label="Taxa Anual (% a.a.)" value={annualRate} onChange={(v) => setAnnualRate(Math.max(0, Number(v)))} />
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
            <span className="text-[10px] font-black uppercase text-emerald-600 block">Equivalente Mensal</span>
            <span className="text-2xl font-black text-emerald-950 tabular-nums">{monthlyFromAnnual.toFixed(2)}% a.m.</span>
          </div>
        </div>
      </div>

      <ShareResultActions
        summaryText={`Conversor de Juros: ${monthlyRate}% a.m. = ${annualFromMonthly.toFixed(2)}% a.a. | ${annualRate}% a.a. = ${monthlyFromAnnual.toFixed(2)}% a.m.`}
        shareUrl="https://calculadorasalariobr.com.br/conversor-juros"
      />
    </div>
  );
};

export default InterestRateConverterView;
