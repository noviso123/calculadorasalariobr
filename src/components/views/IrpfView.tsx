import React, { useState, useRef, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { InputGroup, PresetChips, ShareResultActions } from '../Shared';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { IrpfInput } from '../../types';
import { calculateIrpfSimulated } from '../../services/taxService';
import { formatCurrency } from '../../utils/formatters';
import Schema from '../Schema';

const AIAdvisor = React.lazy(() => import('../AIAdvisor'));

const IrpfView: React.FC = () => {
  const resultsRef = useRef<HTMLDivElement>(null);

  const [data, setData] = useState<IrpfInput>({
    grossIncome: 0,
    dependents: 0,
    alimony: 0,
    otherDeductions: 0,
    officialPension: 0,
  });

  const result = useMemo(
    () => (data.grossIncome > 0 ? calculateIrpfSimulated(data) : null),
    [data]
  );

  const handleCalc = (e: React.FormEvent) => {
    e.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const irpfSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: `Simulador IRPF ${ACTIVE_YEAR}`,
        operatingSystem: 'Web',
        applicationCategory: 'FinanceApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
        description:
          `Simulador oficial de Imposto de Renda ${ACTIVE_YEAR} conforme a Lei nº 15.270/2025. Compare Desconto Simplificado vs Deduções Legais, Redutor e Tributação Alta Renda.`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: 'https://calculadorasalariobr.com.br/' },
          { '@type': 'ListItem', position: 2, name: `Simulador IRPF ${ACTIVE_YEAR}`, item: 'https://calculadorasalariobr.com.br/irpf-simulador' },
        ],
      },
    ],
  };

  return (
    <div className="calc-shell w-full pb-12">
      <Helmet>
        <title>{`Simulador IRPF ${ACTIVE_YEAR} | Alíquota Efetiva e Redutor Lei 15.270`}</title>
        <meta
          name="description"
          content={`Simulador oficial de Imposto de Renda ${ACTIVE_YEAR} com isenção até R$ 5.000, redutor até R$ 7.350 e alerta de tributação mínima de alta renda. Compare desconto simplificado x legal.`}
        />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/irpf-simulador" />
        <meta property="og:title" content={`Simulador IRPF ${ACTIVE_YEAR} | Alíquota Efetiva e Cálculo Oficial`} />
        <meta property="og:description" content={`Simule o IRPF ${ACTIVE_YEAR} com tabela progressiva, desconto simplificado (R$ 607,20) e redutor da Lei nº 15.270/2025.`} />
        <meta property="og:url" content="https://calculadorasalariobr.com.br/irpf-simulador" />
      </Helmet>

      <Schema data={irpfSchema} />

      <header className="mb-8 lg:mb-12">
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Simulador de <span className="text-blue-600">IRPF {ACTIVE_YEAR}</span>
        </h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-2xl">
          Compare o Modelo Legal vs Desconto Simplificado (R$ 607,20) com o redutor oficial da Lei nº 15.270/2025.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
        <section className="w-full lg:w-5/12 bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 relative z-10">
          <h2 className="text-lg font-bold text-slate-800 mb-6 border-b border-slate-100 pb-2">Rendimentos e Deduções</h2>

          <form onSubmit={handleCalc} className="space-y-4">
            <div className="space-y-2.5">
              <InputGroup
                label="Rendimento Tributável Mensal (Bruto)"
                value={data.grossIncome}
                onChange={(v) => setData({ ...data, grossIncome: Math.max(0, Number(v)) })}
                required
              />
              <PresetChips
                title="Faixas para Testar (Lei nº 15.270/2025)"
                items={[
                  { label: 'Isento R$ 5.000', value: 5000 },
                  { label: 'Transição R$ 6.000', value: 6000 },
                  { label: 'Teto Redutor R$ 7.350', value: 7350 },
                  { label: 'R$ 10.000', value: 10000 },
                  { label: 'R$ 20.000', value: 20000 },
                  { label: 'Alta Renda R$ 60.000', value: 60000 },
                ].map((p) => ({
                  label: p.label,
                  active: data.grossIncome === p.value,
                  onClick: () => setData({ ...data, grossIncome: p.value }),
                }))}
              />
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Deduções Legais</p>
              <InputGroup
                label="Previdência Oficial (INSS)"
                value={data.officialPension}
                onChange={(v) => setData({ ...data, officialPension: Math.max(0, Number(v)) })}
                placeholder="Deixe 0 para cálculo automático"
                isCurrency
              />
              <InputGroup
                label="Dependentes (Quantidade)"
                value={data.dependents}
                onChange={(v) => setData({ ...data, dependents: Math.max(0, Math.floor(Number(v))) })}
                isSmall
              />
              <InputGroup
                label="Pensão Alimentícia"
                value={data.alimony}
                onChange={(v) => setData({ ...data, alimony: Math.max(0, Number(v)) })}
                isCurrency
              />
              <InputGroup
                label="Outras Deduções (Previdência Privada, etc)"
                value={data.otherDeductions}
                onChange={(v) => setData({ ...data, otherDeductions: Math.max(0, Number(v)) })}
                isCurrency
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#003673] hover:bg-[#002855] text-white font-bold py-4 rounded-xl shadow-lg transition-all mt-4 active:scale-[0.98] text-lg flex items-center justify-center gap-2"
            >
              Calcular Imposto
            </button>
          </form>
        </section>

        <section className="w-full lg:w-7/12 relative z-10 min-w-0" ref={resultsRef}>
          {result && result.baseSalary > 0 && (
            <div className="animate-fade-in space-y-6 min-w-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={`p-5 sm:p-6 rounded-2xl border-2 transition-all min-w-0 overflow-hidden ${result.isSimplifiedBest ? 'bg-emerald-50 border-emerald-500 shadow-md' : 'bg-white border-slate-100 opacity-80'}`}>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className={`font-bold ${result.isSimplifiedBest ? 'text-emerald-800' : 'text-slate-600'}`}>Desconto Simplificado</h3>
                      <p className="text-xs text-slate-500">Substitui deduções legais</p>
                    </div>
                    {result.isSimplifiedBest && (
                      <span className="bg-emerald-200 text-emerald-800 text-[10px] uppercase font-bold px-2 py-1 rounded-full">Melhor Opção</span>
                    )}
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Rendimento:</span> <span>{formatCurrency(result.baseSalary)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Dedução Padrão (2027):</span> <span>- {formatCurrency(result.standardDeduction)}</span>
                    </div>
                    <div className="border-t border-slate-200 my-2"></div>
                    <div className="flex justify-between font-bold">
                      <span>Base de Cálculo:</span> <span>{formatCurrency(result.simplifiedBase)}</span>
                    </div>
                  </div>
                </div>

                <div className={`p-5 sm:p-6 rounded-2xl border-2 transition-all min-w-0 overflow-hidden ${!result.isSimplifiedBest ? 'bg-emerald-50 border-emerald-500 shadow-md' : 'bg-white border-slate-100 opacity-80'}`}>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className={`font-bold ${!result.isSimplifiedBest ? 'text-emerald-800' : 'text-slate-600'}`}>Deduções Legais</h3>
                      <p className="text-xs text-slate-500">INSS + Dependentes + Outros</p>
                    </div>
                    {!result.isSimplifiedBest && (
                      <span className="bg-emerald-200 text-emerald-800 text-[10px] uppercase font-bold px-2 py-1 rounded-full">Melhor Opção</span>
                    )}
                  </div>

                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between text-red-500">
                      <span>INSS:</span> <span>- {formatCurrency(result.inssDeduction)}</span>
                    </div>
                    <div className="flex justify-between text-red-500">
                      <span>Dependentes:</span> <span>- {formatCurrency(result.dependentsDeduction)}</span>
                    </div>
                    <div className="flex justify-between text-red-500">
                      <span>Outras (Pensão/Prev.):</span> <span>- {formatCurrency(result.otherDeductionsTotal)}</span>
                    </div>
                    <div className="border-t border-slate-200 my-2"></div>
                    <div className="flex justify-between font-bold">
                      <span>Base de Cálculo:</span> <span>{formatCurrency(result.legalBase)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {result.redutor2026 > 0 && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest bg-emerald-600 text-white px-2.5 py-1 rounded-full">
                      Redutor Lei nº 15.270/2025 aplicado
                    </span>
                    <p className="text-sm text-emerald-900 mt-2">
                      Imposto preliminar de <strong>{formatCurrency(result.preliminaryTax)}</strong> reduzido em{' '}
                      <strong>{formatCurrency(result.redutor2026)}</strong> pela regra de isenção/transição vigente em 2027.
                    </p>
                  </div>
                </div>
              )}

              {(result.highIncomeMinimumTaxAnnual ?? 0) > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 space-y-1.5">
                  <span className="text-[10px] font-black uppercase tracking-widest bg-amber-600 text-white px-2.5 py-1 rounded-full">
                    IRPF Mínimo Alta Renda (Lei nº 15.270/2025)
                  </span>
                  <p className="text-sm text-amber-950 pt-1">
                    Projeção anual de <strong>{formatCurrency(result.baseSalary * 12)}</strong> supera R$ 600.000/ano: alíquota mínima de referência{' '}
                    <strong>{result.highIncomeEffectiveRate}%</strong> ({formatCurrency(result.highIncomeMinimumTaxAnnual ?? 0)}/ano no ajuste anual).
                  </p>
                </div>
              )}

              <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                <div className="bg-[#003673] text-white p-5 sm:p-6 min-w-0">
                  <p className="text-xs font-bold uppercase tracking-widest opacity-80 mb-1">Imposto Devido Mensal</p>
                  <div className="flex flex-wrap items-baseline gap-2 min-w-0">
                    <h3 className="fluid-metric font-bold tabular-nums break-words">{formatCurrency(result.taxValue)}</h3>
                    <span className="text-sm font-light">a ser pago ou retido</span>
                  </div>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <p className="text-slate-500 text-xs uppercase font-bold mb-1">Base de Cálculo</p>
                    <p className="text-xl font-bold text-slate-800">{formatCurrency(result.appliedBase)}</p>
                    <p className="text-[10px] text-slate-400 leading-tight mt-1">Valor tributável final.</p>
                  </div>
                  <div className="md:border-x md:border-slate-100 md:px-6">
                    <p className="text-slate-500 text-xs uppercase font-bold mb-1">Parcela a Deduzir</p>
                    <p className="text-xl font-bold text-emerald-600">-{formatCurrency(result.deductibleAmount)}</p>
                    <p className="text-[10px] text-slate-400 leading-tight mt-1">Abatimento da faixa ({result.nominalRate}%).</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs uppercase font-bold mb-1">Alíquota Efetiva</p>
                    <p className="text-xl font-bold text-indigo-600">{result.effectiveRate}%</p>
                    <p className="text-[10px] text-slate-400 leading-tight mt-1">Peso real sobre o bruto.</p>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-3">Detalhamento por Faixa Progressiva</h4>
                  <div className="overflow-x-auto rounded-xl border border-slate-100">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 text-slate-500 uppercase">
                        <tr>
                          <th className="px-3 py-2">Limite da Faixa</th>
                          <th className="px-3 py-2 text-right">Alíquota</th>
                          <th className="px-3 py-2 text-right">Imposto na Faixa</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {result.brackets.map((b, i) => (
                          <tr key={i}>
                            <td className="px-3 py-2 text-slate-700 font-medium">
                              {b.limit === Infinity ? 'Acima de R$ 4.664,68' : `Até ${formatCurrency(b.limit)}`}
                            </td>
                            <td className="px-3 py-2 text-right text-slate-600">{(b.rate * 100).toFixed(1)}%</td>
                            <td className="px-3 py-2 text-right font-bold text-slate-800">{formatCurrency(b.tax)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100 text-sm text-yellow-800 flex gap-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <p>
                      <strong>Dica:</strong> Embora a alíquota nominal possa chegar a {result.nominalRate}%, sua alíquota efetiva é de apenas{' '}
                      <strong>{result.effectiveRate}%</strong> devido à progressividade das faixas e ao redutor de 2027.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-center gap-3 mt-6">
                <ShareResultActions
                  summaryText={`Simulador IRPF ${ACTIVE_YEAR}: Imposto Devido Mensal: ${formatCurrency(result.taxValue)} | Alíquota Efetiva: ${result.effectiveRate.toFixed(2)}%`}
                  shareUrl="https://calculadorasalariobr.com.br/irpf-simulador"
                />
                <button
                  type="button"
                  onClick={() => import('../../utils/pdfGenerator').then((mod) => mod.generateIrpfPdf(result))}
                  className="flex items-center gap-2 bg-[#003673] hover:bg-[#002855] text-white font-bold py-3 px-8 rounded-full shadow-lg transition-all active:scale-95 group"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="group-hover:translate-y-0.5 transition-transform" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>
                  Baixar Simulação IRPF (PDF)
                </button>
              </div>

              <div className="mt-8">
                <React.Suspense fallback={<div className="h-32 bg-slate-50 animate-pulse rounded-2xl border border-slate-100"></div>}>
                  <AIAdvisor
                    context={{
                      type: 'irpf',
                      gross: result.baseSalary,
                      net: result.baseSalary - result.taxValue,
                      discounts: result.taxValue + result.inssDeduction,
                      inss: result.inssDeduction,
                    }}
                  />
                </React.Suspense>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default IrpfView;
