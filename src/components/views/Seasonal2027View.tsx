import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Calculator, Calendar, Scale } from 'lucide-react';
import { useSimulationShare } from '../../context/SimulationShareContext';
import { TABELA_2026 } from '../../config/tabelas/2026';
import { TABELA_2027 } from '../../config/tabelas/2027';
import { buildParametersFromRegistry } from '../../config/yearTransitionEngine';
import { calculateInssOnly, calculateSalary } from '../../services/taxService';
import { formatCurrency } from '../../utils/formatters';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';
import Schema from '../Schema';

export type Seasonal2027Mode = 'salario-minimo-2027' | 'tabela-inss-2027' | 'salario-liquido-2027';

interface Props {
  mode: Seasonal2027Mode;
}

const PARAMS_2026 = buildParametersFromRegistry(TABELA_2026.registry);
const PARAMS_2027 = buildParametersFromRegistry(TABELA_2027.registry);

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

const META_BY_MODE: Record<
  Seasonal2027Mode,
  { title: string; description: string; h1: string; subtitle: string; path: string }
> = {
  'salario-minimo-2027': {
    title: 'Salário Mínimo 2027: Projeção R$ 1.741 vs Oficial 2026',
    description:
      'Veja a projeção do Salário Mínimo 2027 (R$ 1.741 no PLOA) comparada ao valor oficial de 2026 (R$ 1.621), impacto no INSS, MEI e insalubridade.',
    h1: 'Salário Mínimo 2027 (Projeção) × Oficial 2026',
    subtitle:
      'Comparativo atualizado entre o piso nacional oficial vigente em 2026 (R$ 1.621,00) e a proposta prevista no PLOA 2027 (R$ 1.741,00), aguardando Decreto Presidencial.',
    path: '/salario-minimo-2027',
  },
  'tabela-inss-2027': {
    title: 'Tabela INSS 2027 (Projeção) e Teto vs Oficial 2026',
    description:
      'Consulte a projeção da Tabela INSS 2027 (teto estimado de R$ 8.933,23) comparada às faixas oficiais de 2026 e simule seu desconto.',
    h1: 'Tabela INSS 2027 (Projeção) × Oficial 2026',
    subtitle:
      'Faixas progressivas de 7,5% a 14% com projeção de reajuste pelo INPC estimado (5,40%) frente à Portaria MPS/MF nº 13/2026 vigente.',
    path: '/tabela-inss-2027',
  },
  'salario-liquido-2027': {
    title: 'Calculadora de Salário Líquido 2027 (Projeção) vs 2026',
    description:
      'Simule seu Salário Líquido comparando a base oficial de 2026 com a projeção de 2027 (INSS projetado + IRRF Lei 15.270/2025).',
    h1: 'Salário Líquido 2027 (Projeção) × Base Oficial 2026',
    subtitle:
      'Alterne entre o ano-base oficial de 2026 e a projeção de 2027 para visualizar o impacto estimado no INSS, IRRF e valor líquido mensal.',
    path: '/salario-liquido-2027',
  },
};

const Seasonal2027View: React.FC<Props> = ({ mode }) => {
  const meta = META_BY_MODE[mode];
  const [grossSalary, setGrossSalary] = useState<number>(3000);
  const [selectedYear, setSelectedYear] = useState<2026 | 2027>(2027);

  const comparison = useMemo(() => {
    const safeGross = Math.max(0, Number.isFinite(grossSalary) ? grossSalary : 0);
    const baseInput = {
      grossSalary: safeGross,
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
    };
    const sim2026 = calculateSalary(baseInput, PARAMS_2026);
    const sim2027 = calculateSalary(baseInput, PARAMS_2027);
    return {
      sim2026,
      sim2027,
      inss2026: calculateInssOnly(safeGross, PARAMS_2026),
      inss2027: calculateInssOnly(safeGross, PARAMS_2027),
      diffNet: Math.round((sim2027.finalNetSalary - sim2026.finalNetSalary) * 100) / 100,
    };
  }, [grossSalary]);

  const activeSim = selectedYear === 2027 ? comparison.sim2027 : comparison.sim2026;
  const canonicalUrl = `${CANONICAL_ORIGIN}${meta.path}`;

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação do ano-base selecionado para o PDF e o WhatsApp
  // unificados da barra genérica (CalculatorPage).
  useEffect(() => {
    registerSimulation({
      title: `${meta.h1} — Bruto ${formatCurrency(activeSim.grossSalary)}`,
      gross: activeSim.grossSalary,
      inss: activeSim.inss,
      irrf: activeSim.irpf,
      net: activeSim.finalNetSalary,
      rows: [
        ['Ano-base', selectedYear === 2027 ? '2027 (Projeção)' : '2026 (Oficial)'],
        ['Líquido 2026', formatCurrency(comparison.sim2026.finalNetSalary)],
        ['Líquido 2027', formatCurrency(comparison.sim2027.finalNetSalary)],
        ['Dif. 2027 vs 2026', `${comparison.diffNet >= 0 ? '+' : ''}${formatCurrency(comparison.diffNet)}`],
        // O quadro comparativo 2026 × 2027 da tela e o INSS por ano:
        // antes só o líquido comparativo ia para o PDF.
        ['INSS 2026', formatCurrency(comparison.inss2026)],
        ['INSS 2027', formatCurrency(comparison.inss2027)],
        ['Salário mínimo 2026', formatCurrency(PARAMS_2026.minimumWage)],
        ['Salário mínimo 2027 (projeção)', formatCurrency(PARAMS_2027.minimumWage)],
        ['Teto INSS 2026', formatCurrency(PARAMS_2026.inssCeiling)],
        ['Teto INSS 2027 (projeção)', formatCurrency(PARAMS_2027.inssCeiling)],
        ['Desconto máx. INSS 2026', formatCurrency(PARAMS_2026.inssMaxContribution)],
        ['Desconto máx. INSS 2027 (projeção)', formatCurrency(PARAMS_2027.inssMaxContribution)],
        ['Isenção mensal IRRF 2026', formatCurrency(PARAMS_2026.irExemptionLimit)],
        ['Isenção mensal IRRF 2027 (oficial, Lei nº 15.270/2025)', formatCurrency(PARAMS_2027.irExemptionLimit)],
        ['DAS-MEI serviços 2026', formatCurrency(PARAMS_2026.meiDas.services)],
        ['DAS-MEI serviços 2027 (projeção)', formatCurrency(PARAMS_2027.meiDas.services)],
      ],
    });
    return () => clearSimulation();
  }, [activeSim, comparison, selectedYear, meta.h1, registerSimulation, clearSimulation]);

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{meta.title}</title>
        <meta name="description" content={meta.description} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={meta.title} />
        <meta property="og:description" content={meta.description} />
        <meta property="og:url" content={canonicalUrl} />
        <meta name="twitter:title" content={meta.title} />
        <meta name="twitter:description" content={meta.description} />
        <link rel="canonical" href={canonicalUrl} />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: meta.title,
          description: meta.description,
          url: canonicalUrl,
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black uppercase tracking-wider">
            <AlertTriangle size={14} /> PROJEÇÃO 2027 — Aguardando Decreto / Portaria
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
            <Calendar size={13} /> Atualizado em {TABELA_2027.atualizadoEm}
          </span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">{meta.h1}</h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed">{meta.subtitle}</p>
      </header>

      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-950 leading-relaxed">
        <strong>Aviso importante:</strong> os números de <strong>2027</strong> nesta página são{' '}
        <strong>projeções baseadas no PLOA 2027 e INPC estimado de 5,40%</strong> e ainda não substituem as tabelas
        oficiais vigentes de 2026 nas calculadoras principais. Assim que o Decreto Presidencial e a Portaria MPS/MF
        forem publicados no DOU, os valores serão atualizados para <strong>OFICIAL</strong>.
      </div>

      {/* SIMULADOR COMPARATIVO 2026 x 2027 */}
      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Calculator size={20} className="text-blue-600" /> Simulador Comparativo (2026 Oficial × 2027 Projeção)
          </h2>
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setSelectedYear(2026)}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-colors cursor-pointer ${
                selectedYear === 2026 ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
              }`}
            >
              Ano-base 2026 (Oficial)
            </button>
            <button
              type="button"
              onClick={() => setSelectedYear(2027)}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-colors cursor-pointer ${
                selectedYear === 2027 ? 'bg-amber-700 text-white' : 'text-slate-700 hover:bg-slate-200'
              }`}
            >
              Ano-base 2027 (Projeção)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-5 space-y-2">
            <label htmlFor="seasonal-gross" className="block text-xs font-black uppercase tracking-wider text-slate-500">
              Salário Bruto Mensal (R$)
            </label>
            <input
              id="seasonal-gross"
              type="number"
              inputMode="decimal"
              min="0"
              step="100"
              value={grossSalary || ''}
              onChange={(e) => setGrossSalary(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-blue-600 outline-none font-black text-xl text-slate-900 tabular-nums"
            />
            <div className="flex flex-wrap gap-2 pt-1">
              {[1621, 1741, 3000, 5000, 7350, 10000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setGrossSalary(val)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                    grossSalary === val
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {formatCurrency(val)}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3" aria-live="polite">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="block text-[10px] font-black uppercase text-slate-500">INSS ({selectedYear})</span>
              <span className="text-lg font-black text-rose-700 tabular-nums">{formatCurrency(activeSim.inss)}</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="block text-[10px] font-black uppercase text-slate-500">IRRF ({selectedYear})</span>
              <span className="text-lg font-black text-orange-700 tabular-nums">{formatCurrency(activeSim.irpf)}</span>
            </div>
            <div className="p-4 rounded-2xl bg-blue-700 text-white">
              <span className="block text-[10px] font-black uppercase text-blue-100">Líquido ({selectedYear})</span>
              <span className="text-lg font-black tabular-nums">{formatCurrency(activeSim.finalNetSalary)}</span>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
              <span className="block text-[10px] font-black uppercase text-amber-800">Dif. 2027 vs 2026</span>
              <span className="text-lg font-black text-amber-900 tabular-nums">
                {comparison.diffNet >= 0 ? '+' : ''}
                {formatCurrency(comparison.diffNet)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* QUADRO COMPARATIVO DE PARÂMETROS */}
      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
          <Scale size={20} className="text-blue-600" /> Resumo Comparativo: Oficial 2026 × Projeção 2027
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Indicador</th>
                <th className="px-4 py-3 text-right">2026 (Oficial)</th>
                <th className="px-4 py-3 text-right">2027 (Projeção)</th>
                <th className="px-4 py-3">Situação 2027</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="px-4 py-2.5 font-bold">Salário Mínimo Nacional</td>
                <td className="px-4 py-2.5 text-right">{formatCurrency(PARAMS_2026.minimumWage)}</td>
                <td className="px-4 py-2.5 text-right font-bold text-amber-800">{formatCurrency(PARAMS_2027.minimumWage)}</td>
                <td className="px-4 py-2.5">PROPOSTA (PLOA 2027)</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-bold">Teto do INSS</td>
                <td className="px-4 py-2.5 text-right">{formatCurrency(PARAMS_2026.inssCeiling)}</td>
                <td className="px-4 py-2.5 text-right font-bold text-amber-800">{formatCurrency(PARAMS_2027.inssCeiling)}</td>
                <td className="px-4 py-2.5">PROJEÇÃO (INPC 5,40%)</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-bold">Desconto Máximo INSS</td>
                <td className="px-4 py-2.5 text-right">{formatCurrency(PARAMS_2026.inssMaxContribution)}</td>
                <td className="px-4 py-2.5 text-right font-bold text-amber-800">{formatCurrency(PARAMS_2027.inssMaxContribution)}</td>
                <td className="px-4 py-2.5">PROJEÇÃO (Portaria jan/2027)</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-bold">Isenção Mensal IRRF</td>
                <td className="px-4 py-2.5 text-right">{formatCurrency(PARAMS_2026.irExemptionLimit)}</td>
                <td className="px-4 py-2.5 text-right font-bold text-emerald-700">{formatCurrency(PARAMS_2027.irExemptionLimit)}</td>
                <td className="px-4 py-2.5">OFICIAL (Lei nº 15.270/2025)</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-bold">DAS-MEI Serviços</td>
                <td className="px-4 py-2.5 text-right">{formatCurrency(PARAMS_2026.meiDas.services)}</td>
                <td className="px-4 py-2.5 text-right font-bold text-amber-800">{formatCurrency(PARAMS_2027.meiDas.services)}</td>
                <td className="px-4 py-2.5">PROPOSTA (vinculado ao SM)</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="pt-2 flex flex-wrap gap-4 text-xs font-black">
          <Link to="/" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Calculadora Salário Líquido 2026 <ArrowRight size={14} />
          </Link>
          <Link to="/tabela-inss-irrf#comparativo-2026-2027" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Ver Comparativo Completo 2026 × 2027 <ArrowRight size={14} />
          </Link>
          <Link to="/salario-minimo-2027" className="text-slate-700 hover:text-blue-600 inline-flex items-center gap-1">
            Salário Mínimo 2027 <ArrowRight size={14} />
          </Link>
          <Link to="/tabela-inss-2027" className="text-slate-700 hover:text-blue-600 inline-flex items-center gap-1">
            Tabela INSS 2027 <ArrowRight size={14} />
          </Link>
          <Link to="/salario-liquido-2027" className="text-slate-700 hover:text-blue-600 inline-flex items-center gap-1">
            Salário Líquido 2027 <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Seasonal2027View;
