import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import Schema from '../Schema';
import { Building2 } from 'lucide-react';

const HomeFinancingView: React.FC = () => {
  const [propertyValue, setPropertyValue] = useState<number>(350000);
  const [downPayment, setDownPayment] = useState<number>(70000);
  const [annualRate, setAnnualRate] = useState<number>(10.5);
  const [years, setYears] = useState<number>(30);

  const sim = useMemo(() => {
    const financed = Math.max(0, propertyValue - downPayment);
    const n = Math.max(12, years * 12);
    const i = Math.pow(1 + annualRate / 100, 1 / 12) - 1;
    const amort = financed / n;
    const sacFirst = amort + financed * i;
    const sacLast = amort + amort * i;
    const priceInstallment =
      i > 0 ? (financed * (i * Math.pow(1 + i, n))) / (Math.pow(1 + i, n) - 1) : financed / n;

    return {
      financed,
      sacFirst,
      sacLast,
      priceInstallment,
      sacTotal: ((sacFirst + sacLast) / 2) * n,
      priceTotal: priceInstallment * n,
    };
  }, [propertyValue, downPayment, annualRate, years]);

  const pageTitle = `Simulador de Financiamento Imobiliário ${ACTIVE_YEAR} | SAC e Price`;
  const pageDesc = `Simule financiamento de imóvel em ${ACTIVE_YEAR} com entrada + FGTS, prazo de até 35 anos e comparação entre Tabela SAC e Price.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/financiamento-imobiliario" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/financiamento-imobiliario',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Building2 size={14} /> Imóveis {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Simulador de Financiamento Imobiliário ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Calcule entrada, saldo financiado e compare as parcelas na Tabela SAC e Tabela Price.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup label="Valor do Imóvel (R$)" value={propertyValue} onChange={(v) => setPropertyValue(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Entrada + FGTS (R$)" value={downPayment} onChange={(v) => setDownPayment(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Taxa de Juros Anual (%)" value={annualRate} onChange={(v) => setAnnualRate(Math.max(0, Number(v)))} />
          <InputGroup label="Prazo (Anos)" value={years} onChange={(v) => setYears(Math.min(35, Math.max(1, Number(v))))} />
          <PresetChips
            items={[15, 20, 30, 35].map((y) => ({
              label: `${y} anos`,
              active: years === y,
              onClick: () => setYears(y),
            }))}
          />
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Valor Financiado" value={sim.financed} />
            <ResultCard label="1ª Parcela (SAC)" value={sim.sacFirst} isMain />
            <ResultCard label="Parcela Fixa (Price)" value={sim.priceInstallment} />
          </div>

          <ShareResultActions
            summaryText={`Financiamento Imobiliário: Imóvel ${formatCurrency(propertyValue)} | Entrada ${formatCurrency(downPayment)} | SAC 1ª: ${formatCurrency(sim.sacFirst)} | Price: ${formatCurrency(sim.priceInstallment)}`}
            shareUrl="https://calculadorasalariobr.com.br/financiamento-imobiliario"
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <Row label="Última Parcela (SAC)" value={sim.sacLast} />
            <Row label="Total Pago (SAC)" value={sim.sacTotal} />
            <Row label="Total Pago (Price)" value={sim.priceTotal} />
            <Row label="Economia no SAC" value={sim.priceTotal - sim.sacTotal} highlight />
          </div>
        </section>
      </div>
    </div>
  );
};

export default HomeFinancingView;
