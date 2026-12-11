import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR, INSS_CEILING, MINIMUM_WAGE } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import { getSalaryShareUrl } from '../../utils/siteUrl';
import Schema from '../Schema';
import { ShieldCheck } from 'lucide-react';

const InssAutonomousView: React.FC = () => {
  const [income, setIncome] = useState<number>(() =>
    typeof window !== 'undefined'
      ? Math.max(0, Number(new URLSearchParams(window.location.search).get('salario')) || MINIMUM_WAGE)
      : MINIMUM_WAGE
  );
  const [plan, setPlan] = useState<'mei' | 'simplified' | 'normal'>('simplified');

  const result = useMemo(() => {
    const baseClamped = Math.min(Math.max(income, MINIMUM_WAGE), INSS_CEILING);
    if (plan === 'mei') {
      const inss = MINIMUM_WAGE * 0.05;
      return {
        base: MINIMUM_WAGE,
        rateLabel: '5% (MEI — INSS da DAS; DAS total R$ 86,05 com ISS)',
        inss,
        annual: inss * 12,
        benefitNote: 'Dá direito a aposentadoria por idade (1 salário mínimo) e auxílios do INSS.',
      };
    }
    if (plan === 'simplified') {
      const inss = MINIMUM_WAGE * 0.11;
      return {
        base: MINIMUM_WAGE,
        rateLabel: '11% (Simplificado — Código 1163 / 1473)',
        inss,
        annual: inss * 12,
        benefitNote: 'Contribuição fixa sobre o mínimo para aposentadoria por idade.',
      };
    }
    const inss = baseClamped * 0.2;
    return {
      base: baseClamped,
      rateLabel: '20% (Plano Normal — Código 1007 / 1406)',
      inss,
      annual: inss * 12,
      benefitNote: 'Permite contribuir até o teto e contar tempo de contribuição.',
    };
  }, [income, plan]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `INSS Autônomo e MEI ${ACTIVE_YEAR}`,
      inss: result.inss,
      rows: [
        ['Plano', result.rateLabel],
        ['Base de contribuição', formatCurrency(result.base)],
        ['INSS', formatCurrency(result.inss)],
        ['Contribuição anual', formatCurrency(result.annual)],
        // Linhas de referência exibidas na tela: antes só o resultado da
        // guia ia para o PDF.
        ['Salário mínimo vigente', formatCurrency(MINIMUM_WAGE)],
        ['Teto INSS vigente', formatCurrency(INSS_CEILING)],
      ],
    });
    return () => clearSimulation();
  }, [result, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora INSS Autônomo e MEI ${ACTIVE_YEAR} | 5%, 11% e 20%`;
  const pageDesc = `Calcule a guia GPS do INSS para autônomo, contribuinte individual, facultativo e MEI em ${ACTIVE_YEAR} com alíquotas de 5%, 11% e 20%.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/inss-autonomo-mei" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/inss-autonomo-mei',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider">
          <ShieldCheck size={14} /> Previdência {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          INSS Autônomo e MEI {ACTIVE_YEAR}
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Simule o valor mensal da contribuição ao INSS como autônomo, facultativo ou MEI usando o salário mínimo ({formatCurrency(MINIMUM_WAGE)}) e teto ({formatCurrency(INSS_CEILING)}) de {ACTIVE_YEAR}.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <div className="space-y-2">
            <span className="block text-xs font-black uppercase tracking-wider text-slate-500">
              Modalidade de Contribuição
            </span>
            <div className="grid grid-cols-1 gap-2">
              {[
                { id: 'mei', label: 'MEI — 5% sobre o Salário Mínimo' },
                { id: 'simplified', label: 'Plano Simplificado — 11% sobre o Mínimo' },
                { id: 'normal', label: 'Plano Normal — 20% (do Mínimo ao Teto)' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPlan(opt.id as 'mei' | 'simplified' | 'normal')}
                  className={`py-2.5 px-3.5 rounded-xl text-xs font-bold border text-left transition-all ${
                    plan === opt.id
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {plan === 'normal' && (
            <>
              <InputGroup
                label="Salário de Contribuição Desejado (R$)"
                value={income}
                onChange={(v) => setIncome(Math.max(0, Number(v)))}
                isCurrency
              />
              <PresetChips
                items={[MINIMUM_WAGE, 3000, 5000, INSS_CEILING].map((val) => ({
                  label: formatCurrency(val),
                  active: income === val,
                  onClick: () => setIncome(val),
                }))}
              />
            </>
          )}
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ResultCard label="Base de Cálculo" value={result.base} />
            <ResultCard label="INSS Mensal a Pagar" value={result.inss} isMain />
            <ResultCard label="Total Anual (12 guias)" value={result.annual} />
          </div>

          <ShareResultActions
            summaryText={`INSS ${ACTIVE_YEAR} (${result.rateLabel}): Base ${formatCurrency(result.base)}\nGuia Mensal: ${formatCurrency(result.inss)}`}
            shareUrl={getSalaryShareUrl('/inss-autonomo-mei', income)}
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-2">{result.rateLabel}</h2>
            <p className="text-sm text-slate-600">{result.benefitNote}</p>
            <Row label="Salário Mínimo Vigente" value={MINIMUM_WAGE} />
            <Row label="Teto INSS Vigente" value={INSS_CEILING} />
            <Row label="Guia Mensal" value={result.inss} highlight />
          </div>
        </section>
      </div>
    </div>
  );
};

export default InssAutonomousView;
