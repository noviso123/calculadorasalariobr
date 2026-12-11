import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { SELIC_REFERENCE } from '../../data/referenceRates';
import { CANONICAL_ORIGIN, getShareUrl } from '../../utils/siteUrl';
import { InputGroup, ResultCard, ShareResultActions } from '../Shared';
import { buildInterestRateConverterSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { ArrowLeftRight, Sparkles } from 'lucide-react';

type BaseRatePeriod = 'monthly' | 'annual';

const RATE_PRESETS: { label: string; period: BaseRatePeriod; rate: number }[] = [
  { label: `Selic / CDI (${SELIC_REFERENCE.annualPct.toLocaleString('pt-BR')}% a.a.)`, period: 'annual', rate: SELIC_REFERENCE.annualPct },
  { label: 'Financ. Imobiliário (10,5% a.a.)', period: 'annual', rate: 10.5 },
  { label: 'Consignado CLT (1,80% a.m.)', period: 'monthly', rate: 1.8 },
  { label: 'Rotativo Cartão (12,0% a.m.)', period: 'monthly', rate: 12.0 },
];

const InterestRateConverterView: React.FC = () => {
  const [basePeriod, setBasePeriod] = useState<BaseRatePeriod>('monthly');
  const [inputRate, setInputRate] = useState<number>(1.0);
  const [capital, setCapital] = useState<number>(10000);

  const sim = useMemo(() => {
    const r = Math.max(0, inputRate) / 100;
    const monthlyCompound = basePeriod === 'monthly' ? r : Math.pow(1 + r, 1 / 12) - 1;
    const annualCompound = basePeriod === 'annual' ? r : Math.pow(1 + r, 12) - 1;
    const dailyCompound = Math.pow(1 + monthlyCompound, 1 / 30) - 1;
    const quarterlyCompound = Math.pow(1 + monthlyCompound, 3) - 1;
    const semiannualCompound = Math.pow(1 + monthlyCompound, 6) - 1;

    const monthlySimple = basePeriod === 'monthly' ? r : r / 12;
    const annualSimple = basePeriod === 'annual' ? r : r * 12;

    const rows = [
      { label: 'Diária (base 30d/mês)', compound: dailyCompound * 100, simple: (monthlySimple / 30) * 100 },
      { label: 'Mensal (a.m.)', compound: monthlyCompound * 100, simple: monthlySimple * 100 },
      { label: 'Trimestral (a.t.)', compound: quarterlyCompound * 100, simple: monthlySimple * 3 * 100 },
      { label: 'Semestral (a.s.)', compound: semiannualCompound * 100, simple: monthlySimple * 6 * 100 },
      { label: 'Anual (a.a.)', compound: annualCompound * 100, simple: annualSimple * 100 },
    ];

    const m12 = capital * Math.pow(1 + monthlyCompound, 12);
    const m24 = capital * Math.pow(1 + monthlyCompound, 24);
    const m36 = capital * Math.pow(1 + monthlyCompound, 36);

    return {
      monthlyCompoundPct: monthlyCompound * 100,
      annualCompoundPct: annualCompound * 100,
      rows,
      m12,
      m24,
      m36,
    };
  }, [basePeriod, inputRate, capital]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Conversor de Taxa de Juros ${ACTIVE_YEAR}`,
      rows: [
        ['Taxa mensal', `${sim.monthlyCompoundPct.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}% a.m.`],
        ['Taxa anual equivalente', `${sim.annualCompoundPct.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}% a.a.`],
        ['Capital em 12 meses', `${formatCurrency(capital)} → ${formatCurrency(sim.m12)}`],
        // Montantes de 24/36 meses e a "Tabela de Equivalência Completa"
        // da tela: antes só o montante de 12 meses ia para o PDF.
        ['Capital em 24 meses', `${formatCurrency(capital)} → ${formatCurrency(sim.m24)}`],
        ['Capital em 36 meses', `${formatCurrency(capital)} → ${formatCurrency(sim.m36)}`],
        ...sim.rows.map(
          (row) =>
            [
              `Taxa equivalente — ${row.label}`,
              `Compostos ${row.compound.toFixed(4)}% · Simples ${row.simple.toFixed(4)}%`,
            ] as [string, string],
        ),
      ],
    });
    return () => clearSimulation();
  }, [sim, capital, registerSimulation, clearSimulation]);

  const pageTitle = `Conversor de Taxa de Juros (Diária, Mensal e Anual) ${ACTIVE_YEAR}`;
  const pageDesc = `Converta taxa de juros mensal para anual e anual para mensal em ${ACTIVE_YEAR}, compare juros compostos vs simples e simule montante em 12, 24 e 36 meses.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={`${CANONICAL_ORIGIN}/conversor-juros`} />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: `${CANONICAL_ORIGIN}/conversor-juros`,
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
          Converta juros mensais, anuais, diários e semestrais pela equivalência composta e veja quanto um capital cresce no tempo.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-500 inline-flex items-center gap-1">
          <Sparkles size={13} className="text-indigo-600" /> Referências {ACTIVE_YEAR}:
        </span>
        {RATE_PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setBasePeriod(p.period);
              setInputRate(p.rate);
            }}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50 text-xs font-bold text-slate-700 cursor-pointer"
          >
            {p.label}
          </button>
        ))}
        <span className="text-[11px] text-slate-500">
          Selic {SELIC_REFERENCE.annualPct.toLocaleString('pt-BR')}% a.a. — ref.: {SELIC_REFERENCE.source}, {SELIC_REFERENCE.reference}.
        </span>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        <div className="inline-flex p-1 rounded-2xl bg-slate-100 border border-slate-200">
          <button
            type="button"
            onClick={() => setBasePeriod('monthly')}
            className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer ${
              basePeriod === 'monthly' ? 'bg-indigo-600 text-white' : 'text-slate-600'
            }`}
          >
            Informar Taxa Mensal (% a.m.)
          </button>
          <button
            type="button"
            onClick={() => setBasePeriod('annual')}
            className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer ${
              basePeriod === 'annual' ? 'bg-indigo-600 text-white' : 'text-slate-600'
            }`}
          >
            Informar Taxa Anual (% a.a.)
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputGroup
            label={basePeriod === 'monthly' ? 'Taxa Mensal de Origem (% a.m.)' : 'Taxa Anual de Origem (% a.a.)'}
            value={inputRate}
            onChange={(v) => setInputRate(Math.max(0, Number(v)))}
          />
          <InputGroup
            label="Capital de Simulação (R$)"
            value={capital}
            onChange={(v) => setCapital(Math.max(0, Number(v)))}
            isCurrency
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-6 rounded-3xl bg-blue-50 border border-blue-200">
          <span className="text-[10px] font-black uppercase text-blue-600 block">Equivalente Mensal (Composto)</span>
          <span className="text-3xl font-black text-blue-950 tabular-nums">{sim.monthlyCompoundPct.toFixed(3)}% a.m.</span>
        </div>
        <div className="p-6 rounded-3xl bg-emerald-50 border border-emerald-200">
          <span className="text-[10px] font-black uppercase text-emerald-700 block">Equivalente Anual (Composto)</span>
          <span className="text-3xl font-black text-emerald-950 tabular-nums">{sim.annualCompoundPct.toFixed(2)}% a.a.</span>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h2 className="text-base font-black text-slate-800">Tabela de Equivalência Completa</h2>
        </div>
        <div className="responsive-table-wrap">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-3.5 font-black">Periodicidade</th>
                <th className="p-3.5 font-black">Juros Compostos (Equivalente)</th>
                <th className="p-3.5 font-black">Juros Simples (Proporcional)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sim.rows.map((row) => (
                <tr key={row.label} className="hover:bg-slate-50/70">
                  <td className="p-3.5 font-bold text-slate-800">{row.label}</td>
                  <td className="p-3.5 font-black text-blue-700 tabular-nums">{row.compound.toFixed(4)}%</td>
                  <td className="p-3.5 text-slate-600 tabular-nums">{row.simple.toFixed(4)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <ResultCard label="Montante em 12 Meses" value={sim.m12} />
        <ResultCard label="Montante em 24 Meses" value={sim.m24} />
        <ResultCard label="Montante em 36 Meses" value={sim.m36} isMain />
      </div>

      <ShareResultActions
        summaryText={buildInterestRateConverterSummaryText({
          monthlyCompoundPct: sim.monthlyCompoundPct,
          annualCompoundPct: sim.annualCompoundPct,
          capital,
          m12: sim.m12,
        })}
        shareUrl={getShareUrl('/conversor-juros')}
      />
    </div>
  );
};

export default InterestRateConverterView;
