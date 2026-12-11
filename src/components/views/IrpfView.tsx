import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { InputGroup, PresetChips, ShareResultActions } from '../Shared';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { IrpfInput } from '../../types';
import { calculateIrpfSimulated } from '../../services/taxService';
import { formatCurrency } from '../../utils/formatters';
import { buildIrpfShare } from '../../utils/sharePhase1Misc';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import AdUnit from '../AdUnit';
import { ADSENSE_SLOTS } from '../../config/adSlots';

const AIAdvisor = React.lazy(() => import('../AIAdvisor'));

// Leva 2 — W2 (item 5): exemplos por faixa de rendimento, calculados
// pelo motor (calculateIrpfSimulated) — sem dependentes, INSS automático
// e sem outras deduções, conforme a Lei nº 15.270/2025. Os valores são
// gerados em tempo de execução, nunca digitados à mão, para não
// desatualizarem quando o registro de parâmetros mudar.
export const IRPF_EXAMPLE_BANDS = [3000, 5000, 6000, 7350, 10000, 20000, 60000];

export interface IrpfBandExample {
  gross: number;
  inss: number;
  preliminaryTax: number;
  redutor: number;
  tax: number;
  effectiveRate: number;
  net: number;
}

export function buildIrpfBandExamples(): IrpfBandExample[] {
  return IRPF_EXAMPLE_BANDS.map((gross) => {
    const r = calculateIrpfSimulated({
      grossIncome: gross,
      dependents: 0,
      alimony: 0,
      otherDeductions: 0,
      officialPension: 0,
    });
    return {
      gross,
      inss: r.inssDeduction,
      preliminaryTax: r.preliminaryTax,
      redutor: r.redutor2026,
      tax: r.taxValue,
      effectiveRate: r.effectiveRate,
      net: gross - r.inssDeduction - r.taxValue,
    };
  });
}

const IrpfView: React.FC = () => {
  const resultsRef = useRef<HTMLDivElement>(null);

  // Leva 2 — W2 (item 5): tabela estática de exemplos por faixa.
  const bandExamples = useMemo(() => buildIrpfBandExamples(), []);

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

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // H10 (Fase 1): as rows trazem o regime e o desconto efetivamente
  // aplicado; no modo simplificado o canônico `inss` é omitido (o INSS
  // não foi deduzido da base — venceu o desconto padrão) e a row
  // "Imposto de Renda Final" sai (duplicava o canônico IRRF).
  const irpfShare = useMemo(
    () => (result ? buildIrpfShare(result) : null),
    [result]
  );

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    if (!result || !irpfShare) {
      clearSimulation();
      return;
    }
    registerSimulation({
      ...irpfShare.simulation,
      downloadPdf: () => import('../../utils/pdfGenerator').then((mod) => mod.generateIrpfPdf(result)),
    });
    return () => clearSimulation();
  }, [result, irpfShare, registerSimulation, clearSimulation]);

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
          `Simulador de Imposto de Renda ${ACTIVE_YEAR} conforme a Lei nº 15.270/2025. Compare Desconto Simplificado vs Deduções Legais, Redutor e Tributação Alta Renda.`,
      },
    ],
  };

  return (
    <div className="calc-shell w-full pb-12">
      <Helmet>
        <title>{`Simulador IRPF ${ACTIVE_YEAR} | Alíquota Efetiva e Redutor Lei 15.270`}</title>
        <meta
          name="description"
          content={`Simulador de Imposto de Renda ${ACTIVE_YEAR}: isenção mensal até R$ 5.000, redutor até R$ 7.350 (Lei 15.270) e comparativo simplificado x legal.`}
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/irpf-simulador" />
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
          {/* Estado vazio — mesmo padrão da home, com a mesma guarda do
              registro de simulação (!result): sem resultado, a área exibe
              o anúncio in-content (mesmo slot do M1, suprimido sem
              simulação nesta view). Com resultado, o anúncio some. */}
          {!result && (
            <AdUnit
              key="in-content-empty-irpf"
              slotId={ADSENSE_SLOTS.inContent}
              format="horizontal"
              placement="in-content"
            />
          )}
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
                      <span>Dedução Padrão ({ACTIVE_YEAR}):</span> <span>- {formatCurrency(result.standardDeduction)}</span>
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
                      <strong>{formatCurrency(result.redutor2026)}</strong> pela regra de isenção/transição vigente em {ACTIVE_YEAR}.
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
                    <strong>{result.highIncomeEffectiveRate}%</strong>, ou seja, imposto mínimo de referência de{' '}
                    <strong>{formatCurrency(result.highIncomeMinimumTaxAnnual ?? 0)}/ano</strong> — antes das deduções legais.
                  </p>
                  <p className="text-sm text-amber-950">
                    Desse mínimo deduzem-se o IR devido, o IRRF já retido no ano e o redutor (art. 16-A, §3º): com IRRF
                    estimado de <strong>{formatCurrency(result.taxValue * 12)}/ano</strong> já pago, o{' '}
                    <strong>adicional estimado no ajuste anual é de {formatCurrency(result.highIncomeAdditionalTaxAnnual ?? 0)}/ano</strong>
                    {(result.highIncomeAdditionalTaxAnnual ?? 0) === 0 &&
                      ' — nenhum adicional a pagar, pois o imposto já retido supera o mínimo de referência.'}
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
                    <p className="text-[10px] text-slate-500 leading-tight mt-1">Valor tributável final.</p>
                  </div>
                  <div className="md:border-x md:border-slate-100 md:px-6">
                    <p className="text-slate-500 text-xs uppercase font-bold mb-1">Parcela a Deduzir</p>
                    <p className="text-xl font-bold text-emerald-700">-{formatCurrency(result.deductibleAmount)}</p>
                    <p className="text-[10px] text-slate-500 leading-tight mt-1">Abatimento da faixa ({result.nominalRate}%).</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs uppercase font-bold mb-1">Alíquota Efetiva</p>
                    <p className="text-xl font-bold text-indigo-600">{result.effectiveRate}%</p>
                    <p className="text-[10px] text-slate-500 leading-tight mt-1">Peso real sobre o bruto.</p>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-3">Detalhamento por Faixa Progressiva</h4>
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
                      <strong>{result.effectiveRate}%</strong> devido à progressividade das faixas e ao redutor de {ACTIVE_YEAR}.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-center gap-3 mt-6">
                <ShareResultActions
                  summaryText={irpfShare ? irpfShare.summaryText : ''}
                  shareUrl="https://calculadorasalariobr.vercel.app/irpf-simulador"
                />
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

      {/* Leva 2 — W2 (item 5): exemplos por faixa de rendimento — tabela
          estática, sempre visível, calculada pelo motor. */}
      <section className="w-full mt-10 bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden">
        <div className="p-5 sm:p-7 border-b border-slate-100">
          <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            Exemplos por faixa: quanto de IR pago em cada rendimento ({ACTIVE_YEAR})
          </h2>
          <p className="text-sm text-slate-500 mt-2 leading-relaxed">
            Simulação mensal sem dependentes, com INSS automático e sem outras deduções. A isenção total vai
            até R$ 5.000,00 e o redutor da Lei nº 15.270/2025 reduz o imposto gradualmente até R$ 7.350,00.
          </p>
        </div>
        <div className="responsive-table-wrap">
          <table className="w-full text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50/80 text-slate-500 uppercase text-[10px] font-black tracking-[0.15em] border-b border-slate-100">
                <th className="px-4 sm:px-6 py-4 text-left">Rendimento mensal</th>
                <th className="px-4 sm:px-6 py-4 text-right">INSS</th>
                <th className="px-4 sm:px-6 py-4 text-right">IR preliminar</th>
                <th className="px-4 sm:px-6 py-4 text-right">Redutor Lei 15.270</th>
                <th className="px-4 sm:px-6 py-4 text-right">IR devido</th>
                <th className="px-4 sm:px-6 py-4 text-right">Alíquota efetiva</th>
                <th className="px-4 sm:px-6 py-4 text-right">Líquido (após INSS e IR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
              {bandExamples.map((row) => (
                <tr key={row.gross} className="hover:bg-slate-50">
                  <td className="px-4 sm:px-6 py-4 font-bold text-slate-800 whitespace-nowrap">
                    {formatCurrency(row.gross)}
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-right tabular-nums whitespace-nowrap">
                    {formatCurrency(row.inss)}
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-right tabular-nums whitespace-nowrap">
                    {formatCurrency(row.preliminaryTax)}
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-right text-emerald-700 tabular-nums whitespace-nowrap">
                    {row.redutor > 0 ? `-${formatCurrency(row.redutor)}` : '—'}
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-right font-black text-slate-800 tabular-nums whitespace-nowrap">
                    {formatCurrency(row.tax)}
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-right tabular-nums whitespace-nowrap">
                    {row.effectiveRate.toFixed(2).replace('.', ',')}%
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-right font-bold text-blue-700 tabular-nums whitespace-nowrap">
                    {formatCurrency(row.net)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="px-5 sm:px-7 py-4 text-xs text-slate-500 leading-relaxed border-t border-slate-100">
          Com dependentes (R$ 189,59 cada), pensão alimentícia ou previdência privada, a base cai e o imposto
          pode ser menor — simule acima com as suas deduções. A simulação é mensal e não substitui a
          declaração anual de ajuste.
        </p>
      </section>
    </div>
  );
};

export default IrpfView;
