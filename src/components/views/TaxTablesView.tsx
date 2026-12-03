import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Table2, ArrowRight } from 'lucide-react';
import {
  ACTIVE_YEAR,
  COMPARATIVE_2027,
  COMPARATIVE_YEAR,
  FGTS_BIRTHDAY_BRACKETS,
  INSS_BRACKETS,
  INSS_CEILING,
  INSS_MAX_CONTRIBUTION,
  IRPF_BRACKETS,
  MEI_DAS_BOTH,
  MEI_DAS_COMMERCE,
  MEI_DAS_SERVICES,
  MEI_DAS_TRUCKER_INSS,
  MINIMUM_WAGE,
  MINIMUM_WAGE_2026,
  PIS_BASE_YEAR,
  PIS_INCOME_LIMIT,
  PIS_MAX_VALUE,
  REFERENCE_2026,
  SIMPLIFIED_DISCOUNT_VALUE,
  UNEMPLOYMENT_BRACKET_1_LIMIT,
  UNEMPLOYMENT_BRACKET_2_BASE,
  UNEMPLOYMENT_BRACKET_2_LIMIT,
  UNEMPLOYMENT_MAX_VALUE,
  UNEMPLOYMENT_MIN_VALUE,
} from '../../config/taxConstants';
import { calculateSalary } from '../../services/taxService';
import { formatCurrency } from '../../utils/formatters';
import { PresetChips, ShareResultActions } from '../Shared';
import Schema from '../Schema';
import Comparative2026x2027Section from '../Comparative2026x2027Section';

const TaxTablesView: React.FC = () => {
  const [quickGross, setQuickGross] = useState(4500);

  const quickResult = useMemo(
    () =>
      calculateSalary({
        grossSalary: Math.max(0, quickGross),
        includeDependents: false,
        dependents: 0,
        otherDiscounts: 0,
        healthInsurance: 0,
        transportVoucherPercent: 6,
        includeTransportVoucher: false,
        includeExtras: false,
        extras: { workload: 220, hours50: 0, hours100: 0, hoursNight: 0, hoursStandby: 0, hoursInterjornada: 0, includeDsr: false },
        includeConsigned: false,
        consigned: { monthlyInstallment: 0, outstandingBalance: 0, hasFgtsWarranty: false, fgtsBalance: 0 },
      }),
    [quickGross]
  );

  const tablesSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: `Tabelas ${ACTIVE_YEAR} e Comparativo 2026 × 2027: INSS, IRRF, PIS e MEI`,
        description:
          `Consulte os parâmetros oficiais vigentes de ${ACTIVE_YEAR} (INSS, IRRF Lei 15.270/2025, Seguro-Desemprego, PIS/PASEP e DAS-MEI) e o comparativo completo 2026 × 2027.`,
        url: 'https://calculadorasalariobr.com.br/tabela-inss-irrf',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: 'https://calculadorasalariobr.com.br/' },
          { '@type': 'ListItem', position: 2, name: `Tabelas ${ACTIVE_YEAR}`, item: 'https://calculadorasalariobr.com.br/tabela-inss-irrf' },
        ],
      },
    ],
  };

  return (
    <div className="calc-shell w-full pb-12 space-y-8">
      <Helmet>
        <title>{`Tabela INSS e IRRF ${ACTIVE_YEAR} | Comparativo 2026 × 2027`}</title>
        <meta
          name="description"
          content={`Consulte as tabelas oficiais de ${ACTIVE_YEAR} (INSS, IRRF Lei 15.270, PIS/PASEP e MEI) e veja o comparativo completo 2026 × 2027.`}
        />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/tabela-inss-irrf" />
        <meta property="og:title" content={`Tabelas INSS, IRRF, PIS, FGTS e MEI ${ACTIVE_YEAR} | Base 2026 × 2027`} />
        <meta property="og:description" content={`Hub completo de referência tributária e trabalhista de ${ACTIVE_YEAR} com comparativo detalhado 2026 × 2027 e simulador rápido.`} />
        <meta property="og:url" content="https://calculadorasalariobr.com.br/tabela-inss-irrf" />
      </Helmet>

      <Schema data={tablesSchema} />

      <header>
        <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-800 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider mb-3">
          <Table2 size={14} /> Tabelas de {ACTIVE_YEAR} com fontes oficiais e comparativo {COMPARATIVE_YEAR}
        </div>
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Tabelas INSS, IRRF e <span className="text-blue-600">Salário Mínimo {ACTIVE_YEAR}</span>
        </h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-3xl">
          Todas as faixas progressivas, teto previdenciário ({formatCurrency(INSS_CEILING)}), isenção do IR até R$ 5.000 (Lei nº 15.270/2025), PIS/PASEP (EC nº 135/2024) e DAS-MEI vigentes em {ACTIVE_YEAR}, além do comparativo estruturado 2026 × 2027.
        </p>
      </header>

      {/* WIDGET DE CONSULTA RÁPIDA AO VIVO */}
      <section className="glass-card p-6 sm:p-8 rounded-3xl border border-blue-100 shadow-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-2">
            <label htmlFor="quick-table-gross" className="block text-xs font-black uppercase tracking-wider text-slate-500">
              Consulta Rápida na Tabela Vigente {ACTIVE_YEAR} (Salário Bruto R$)
            </label>
            <input
              id="quick-table-gross"
              type="number"
              min="0"
              step="100"
              value={quickGross || ''}
              onChange={(e) => setQuickGross(Math.max(0, Number(e.target.value)))}
              className="w-full px-4 py-3.5 rounded-2xl border-2 border-blue-200 bg-white font-black text-xl text-slate-800 outline-none focus:border-blue-600 tabular-nums"
            />
            <PresetChips
              items={[MINIMUM_WAGE, 3000, 4500, 5000, 7350, INSS_CEILING, 12000].map((val) => ({
                label: formatCurrency(val),
                active: quickGross === val,
                onClick: () => setQuickGross(val),
              }))}
            />
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
            <div className="p-4 bg-white rounded-2xl border border-slate-200 min-w-0 overflow-hidden">
              <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">INSS {ACTIVE_YEAR}</span>
              <span className="text-base sm:text-lg font-black text-rose-600 tabular-nums break-words">{formatCurrency(quickResult.inss)}</span>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-slate-200 min-w-0 overflow-hidden">
              <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">IRRF {ACTIVE_YEAR}</span>
              <span className="text-base sm:text-lg font-black text-orange-600 tabular-nums break-words">{formatCurrency(quickResult.irpf)}</span>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-slate-200 min-w-0 overflow-hidden">
              <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">FGTS (8%)</span>
              <span className="text-base sm:text-lg font-black text-emerald-700 tabular-nums break-words">{formatCurrency(quickResult.fgtsMonthly)}</span>
            </div>
            <div className="p-4 bg-blue-600 text-white rounded-2xl min-w-0 overflow-hidden">
              <span className="text-[10px] font-bold uppercase text-blue-100 block mb-1">Líquido {ACTIVE_YEAR}</span>
              <span className="text-base sm:text-lg font-black tabular-nums break-words">{formatCurrency(quickResult.finalNetSalary)}</span>
            </div>
          </div>
        </div>
        <div className="mt-5 pt-4 border-t border-slate-100 flex justify-end">
          <ShareResultActions
            summaryText={`Tabela INSS e IRRF ${ACTIVE_YEAR} (Bruto ${formatCurrency(quickGross)}): INSS ${formatCurrency(quickResult.inss)} | IRRF ${formatCurrency(quickResult.irpf)} | FGTS ${formatCurrency(quickResult.fgtsMonthly)} | Líquido ${formatCurrency(quickResult.finalNetSalary)}`}
            shareUrl="https://calculadorasalariobr.com.br/tabela-inss-irrf"
          />
        </div>
      </section>

      {/* RESUMO EXECUTIVO 2026 x 2027 */}
      <section className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="text-xl font-black text-slate-800">Resumo Executivo: Oficial 2026 × Referências 2027</h2>
        <div className="responsive-table-wrap">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase text-xs">
              <tr>
                <th className="px-4 py-3">Indicador Trabalhista / Fiscal</th>
                <th className="px-4 py-3 text-right">Oficial 2026 (Vigente)</th>
                <th className="px-4 py-3 text-right">Referência 2027 (Proposta/Projeção)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-4 py-3 font-bold text-slate-700">Salário Mínimo Nacional</td>
                <td className="px-4 py-3 text-right font-black text-emerald-700">{formatCurrency(MINIMUM_WAGE_2026)}</td>
                <td className="px-4 py-3 text-right font-bold text-amber-700">{formatCurrency(COMPARATIVE_2027.minimumWage)} (PLOA)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-bold text-slate-700">Teto do INSS</td>
                <td className="px-4 py-3 text-right font-black text-emerald-700">{formatCurrency(REFERENCE_2026.inssCeiling)}</td>
                <td className="px-4 py-3 text-right font-bold text-indigo-700">{formatCurrency(COMPARATIVE_2027.inssCeiling)} (Projeção INPC)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-bold text-slate-700">Desconto Máximo INSS CLT</td>
                <td className="px-4 py-3 text-right font-black text-emerald-700">{formatCurrency(REFERENCE_2026.inssMaxContribution)}</td>
                <td className="px-4 py-3 text-right font-bold text-indigo-700">{formatCurrency(COMPARATIVE_2027.inssMaxContribution)} (Projeção)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-bold text-slate-700">Isenção Mensal de IRRF (Lei nº 15.270/2025)</td>
                <td className="px-4 py-3 text-right font-black text-emerald-700">Até R$ 5.000,00</td>
                <td className="px-4 py-3 text-right font-black text-emerald-700">Até R$ 5.000,00 (Vigente)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-bold text-slate-700">Teto Seguro-Desemprego</td>
                <td className="px-4 py-3 text-right font-black text-emerald-700">{formatCurrency(REFERENCE_2026.unemploymentMax)}</td>
                <td className="px-4 py-3 text-right font-bold text-indigo-700">{formatCurrency(COMPARATIVE_2027.unemploymentMax)} (Projeção)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-bold text-slate-700">Limite Renda PIS/PASEP (EC nº 135/2024)</td>
                <td className="px-4 py-3 text-right font-black text-emerald-700">{formatCurrency(REFERENCE_2026.pisIncomeLimit)}</td>
                <td className="px-4 py-3 text-right font-bold text-violet-700">{formatCurrency(COMPARATIVE_2027.pisIncomeLimit)} (Estimativa)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-bold text-slate-700">DAS-MEI Serviços</td>
                <td className="px-4 py-3 text-right font-black text-emerald-700">{formatCurrency(REFERENCE_2026.meiDasServices)}</td>
                <td className="px-4 py-3 text-right font-bold text-amber-700">{formatCurrency(COMPARATIVE_2027.meiDasServices)} (Proposta)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* TABELA INSS ATIVA */}
        <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-800">Tabela Progressiva INSS {ACTIVE_YEAR}</h2>
            <Link to="/" className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-1">
              Simular <ArrowRight size={12} />
            </Link>
          </div>
          <div className="responsive-table-wrap">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase">
                <tr>
                  <th className="px-3 py-2">Salário de Contribuição</th>
                  <th className="px-3 py-2 text-right">Alíquota</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {INSS_BRACKETS.map((b, i) => {
                  const prev = i === 0 ? 0 : INSS_BRACKETS[i - 1].limit + 0.01;
                  return (
                    <tr key={b.limit}>
                      <td className="px-3 py-2 font-medium text-slate-700">
                        {i === 0 ? `Até ${formatCurrency(b.limit)}` : `De ${formatCurrency(prev)} até ${formatCurrency(b.limit)}`}
                      </td>
                      <td className="px-3 py-2 text-right font-bold text-slate-800">{(b.rate * 100).toFixed(1).replace(/\.0$/, '').replace('.', ',')}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-slate-500">
            Teto vigente: <strong>{formatCurrency(INSS_CEILING)}</strong> • Contribuição máxima: <strong>{formatCurrency(INSS_MAX_CONTRIBUTION)}</strong>.
          </p>
        </section>

        {/* TABELA IRRF ATIVA */}
        <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-800">Tabela Progressiva IRRF {ACTIVE_YEAR} (Lei 15.270)</h2>
            <Link to="/irpf-simulador" className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-1">
              Simular <ArrowRight size={12} />
            </Link>
          </div>
          <div className="responsive-table-wrap">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase">
                <tr>
                  <th className="px-3 py-2">Base de Cálculo</th>
                  <th className="px-3 py-2 text-right">Alíquota</th>
                  <th className="px-3 py-2 text-right">Dedução</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {IRPF_BRACKETS.map((b, i) => {
                  const prev = i === 0 ? 0 : IRPF_BRACKETS[i - 1].limit + 0.01;
                  return (
                    <tr key={i}>
                      <td className="px-3 py-2 font-medium text-slate-700">
                        {b.limit === Infinity
                          ? `Acima de ${formatCurrency(IRPF_BRACKETS[i - 1].limit)}`
                          : i === 0
                            ? `Até ${formatCurrency(b.limit)}`
                            : `${formatCurrency(prev)} a ${formatCurrency(b.limit)}`}
                      </td>
                      <td className="px-3 py-2 text-right font-bold">{(b.rate * 100).toFixed(1).replace(/\.0$/, '').replace('.', ',')}%</td>
                      <td className="px-3 py-2 text-right">{formatCurrency(b.deduction)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-slate-500">
            Desconto simplificado opcional: <strong>{formatCurrency(SIMPLIFIED_DISCOUNT_VALUE)}</strong>. Redutor adicional zera o IRRF para rendimentos tributáveis até <strong>R$ 5.000,00</strong> e aplica redução linear até <strong>R$ 7.350,00</strong>.
          </p>
        </section>

        {/* TABELA SEGURO-DESEMPREGO + PIS */}
        <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-800">Seguro-Desemprego &amp; PIS/PASEP {ACTIVE_YEAR}</h2>
            <Link to="/seguro-desemprego" className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-1">
              Calcular <ArrowRight size={12} />
            </Link>
          </div>
          <ul className="space-y-2 text-xs text-slate-600">
            <li className="flex justify-between py-1.5 border-b border-slate-100">
              <span>Média até {formatCurrency(UNEMPLOYMENT_BRACKET_1_LIMIT)}</span>
              <strong className="text-slate-800">Multiplica por 0,8 (piso {formatCurrency(UNEMPLOYMENT_MIN_VALUE)})</strong>
            </li>
            <li className="flex justify-between py-1.5 border-b border-slate-100">
              <span>De {formatCurrency(UNEMPLOYMENT_BRACKET_1_LIMIT + 0.01)} até {formatCurrency(UNEMPLOYMENT_BRACKET_2_LIMIT)}</span>
              <strong className="text-slate-800">Excedente × 0,5 + {formatCurrency(UNEMPLOYMENT_BRACKET_2_BASE)}</strong>
            </li>
            <li className="flex justify-between py-1.5 border-b border-slate-100">
              <span>Acima de {formatCurrency(UNEMPLOYMENT_BRACKET_2_LIMIT)}</span>
              <strong className="text-blue-700">Parcela fixa teto: {formatCurrency(UNEMPLOYMENT_MAX_VALUE)}</strong>
            </li>
            <li className="flex justify-between py-1.5">
              <span>Limite Renda PIS/PASEP {ACTIVE_YEAR} (ano-base {PIS_BASE_YEAR})</span>
              <strong className="text-sky-700">Até {formatCurrency(PIS_INCOME_LIMIT)} (Abono até {formatCurrency(PIS_MAX_VALUE)})</strong>
            </li>
          </ul>
        </section>

        {/* TABELA DAS-MEI & FGTS SAQUE-ANIVERSÁRIO */}
        <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-800">DAS-MEI {ACTIVE_YEAR} e FGTS Saque-Aniversário</h2>
            <Link to="/fgts" className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-1">
              Simular FGTS <ArrowRight size={12} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 bg-slate-50 rounded-xl flex justify-between"><span>Comércio/Ind.:</span><strong>{formatCurrency(MEI_DAS_COMMERCE)}</strong></div>
            <div className="p-2.5 bg-slate-50 rounded-xl flex justify-between"><span>Serviços:</span><strong>{formatCurrency(MEI_DAS_SERVICES)}</strong></div>
            <div className="p-2.5 bg-slate-50 rounded-xl flex justify-between"><span>Com. + Serv.:</span><strong>{formatCurrency(MEI_DAS_BOTH)}</strong></div>
            <div className="p-2.5 bg-slate-50 rounded-xl flex justify-between"><span>Caminhoneiro INSS:</span><strong>{formatCurrency(MEI_DAS_TRUCKER_INSS)}</strong></div>
          </div>
          <p className="text-[11px] text-slate-500 pt-1">
            FGTS Saque-Aniversário possui {FGTS_BIRTHDAY_BRACKETS.length} faixas de 50% (saldos até R$ 500) a 5% + R$ 2.900 (saldos acima de R$ 20.000).
          </p>
        </section>
      </div>

      {/* MÓDULO COMPLETO DE COMPARAÇÃO 2026 x 2027 (12 ASSUNTOS + 10 CAMPOS + 7 STATUS) */}
      <Comparative2026x2027Section />
    </div>
  );
};

export default TaxTablesView;
