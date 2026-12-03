import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import Schema from '../Schema';
import { Home } from 'lucide-react';

const McmvSimulatorView: React.FC = () => {
  const [familyIncome, setFamilyIncome] = useState<number>(3500);
  const [propertyValue, setPropertyValue] = useState<number>(220000);
  const [downPayment, setDownPayment] = useState<number>(25000);
  const [months, setMonths] = useState<number>(360);

  const sim = useMemo(() => {
    let faixa = 'Fora do MCMV (Acima de R$ 12.000 — SBPE)';
    let annualRate = 10.99;
    let estimatedSubsidy = 0;

    if (familyIncome <= 2850) {
      faixa = 'Faixa 1 (Até R$ 2.850)';
      annualRate = 4.25;
      estimatedSubsidy = Math.min(55000, propertyValue * 0.25);
    } else if (familyIncome <= 4700) {
      faixa = 'Faixa 2 (R$ 2.850,01 a R$ 4.700)';
      annualRate = 5.5;
      estimatedSubsidy = Math.min(55000, Math.max(5000, (4700 - familyIncome) * 18));
    } else if (familyIncome <= 8600) {
      faixa = 'Faixa 3 (R$ 4.700,01 a R$ 8.600)';
      annualRate = 7.66;
      estimatedSubsidy = 0;
    } else if (familyIncome <= 12000) {
      faixa = 'Faixa 4 — Classe Média (R$ 8.600,01 a R$ 12.000)';
      annualRate = 10.0;
      estimatedSubsidy = 0;
    }

    const financed = Math.max(0, propertyValue - downPayment - estimatedSubsidy);
    const i = Math.pow(1 + annualRate / 100, 1 / 12) - 1;
    const installment =
      i > 0 ? (financed * (i * Math.pow(1 + i, months))) / (Math.pow(1 + i, months) - 1) : financed / months;

    return {
      faixa,
      annualRate,
      estimatedSubsidy,
      financed,
      installment,
      maxAllowedInstallment: familyIncome * 0.3,
    };
  }, [familyIncome, propertyValue, downPayment, months]);

  const pageTitle = `Simulador Minha Casa, Minha Vida ${ACTIVE_YEAR} | Faixas e Juros`;
  const pageDesc = `Simule seu financiamento pelo Minha Casa, Minha Vida em ${ACTIVE_YEAR}: descubra sua faixa de renda, subsídio estimado, taxa de juros e parcela mensal.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/minha-casa-minha-vida" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/minha-casa-minha-vida',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider">
          <Home size={14} /> Habitação {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Simulador Minha Casa, Minha Vida ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Calcule sua faixa de renda, estimativa de subsídio do governo, valor financiado e parcela mensal.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup label="Renda Familiar Bruta Mensal (R$)" value={familyIncome} onChange={(v) => setFamilyIncome(Math.max(0, Number(v)))} isCurrency />
          <PresetChips
            items={[2500, 4000, 7500, 11000].map((v) => ({
              label: formatCurrency(v),
              active: familyIncome === v,
              onClick: () => setFamilyIncome(v),
            }))}
          />
          <InputGroup label="Valor do Imóvel (R$)" value={propertyValue} onChange={(v) => setPropertyValue(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Entrada + FGTS (R$)" value={downPayment} onChange={(v) => setDownPayment(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Prazo (Meses)" value={months} onChange={(v) => setMonths(Math.min(420, Math.max(12, Number(v))))} />
          <PresetChips
            items={[240, 300, 360, 420].map((m) => ({
              label: `${m}x`,
              active: months === m,
              onClick: () => setMonths(m),
            }))}
          />
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Subsídio Estimado" value={sim.estimatedSubsidy} />
            <ResultCard label="Valor Financiado" value={sim.financed} />
            <ResultCard label="Parcela Mensal Estimada" value={sim.installment} isMain />
          </div>

          <ShareResultActions
            summaryText={`Minha Casa Minha Vida ${ACTIVE_YEAR} (${sim.faixa}): Imóvel ${formatCurrency(propertyValue)} | Subsídio Est.: ${formatCurrency(sim.estimatedSubsidy)} | Parcela: ${formatCurrency(sim.installment)}/mês`}
            shareUrl="https://calculadorasalariobr.com.br/minha-casa-minha-vida"
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-3">{sim.faixa} — Taxa ~{sim.annualRate}% a.a.</h2>
            <Row label="Renda Comprometida Máxima (30%)" value={sim.maxAllowedInstallment} />
            <Row label="Subsídio Estimado" value={sim.estimatedSubsidy} isPositive />
            <Row label="Parcela Estimada" value={sim.installment} highlight />
          </div>
        </section>
      </div>
    </div>
  );
};

export default McmvSimulatorView;
