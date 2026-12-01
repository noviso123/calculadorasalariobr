import React, { useState, useRef, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { UnemploymentInput, AIContext } from '../../types';
import { calculateUnemploymentBenefit } from '../../services/taxService';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, Row } from '../Shared';
import Schema from '../Schema';

const AIAdvisor = React.lazy(() => import('../AIAdvisor'));

const UnemploymentView: React.FC = () => {
  const resultsRef = useRef<HTMLDivElement>(null);
  const [useSingleSalary, setUseSingleSalary] = useState(true);
  const [data, setData] = useState<UnemploymentInput>({
    salary1: 0,
    salary2: 0,
    salary3: 0,
    monthsWorked: 18,
    requestNumber: 1,
  });

  const effectiveInput: UnemploymentInput = useMemo(
    () =>
      useSingleSalary
        ? { ...data, salary2: data.salary1, salary3: data.salary1 }
        : data,
    [data, useSingleSalary]
  );

  const result = useMemo(
    () => (effectiveInput.salary1 > 0 || effectiveInput.salary2 > 0 || effectiveInput.salary3 > 0
      ? calculateUnemploymentBenefit(effectiveInput)
      : null),
    [effectiveInput]
  );

  const handleCalc = (e: React.FormEvent) => {
    e.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const aiContext: AIContext | null = useMemo(() => {
    if (!result || !result.eligible) return null;
    return {
      type: 'unemployment',
      gross: result.averageSalary,
      net: result.installmentValue,
      discounts: 0,
      inss: 0,
      monthsWorked: data.monthsWorked,
    };
  }, [result, data.monthsWorked]);

  const unemploymentSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Calculadora de Seguro-Desemprego 2026',
    operatingSystem: 'Web',
    applicationCategory: 'FinanceApplication',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
    description:
      'Simulador oficial de Seguro-Desemprego 2026 com a tabela atualizada do MTE (piso R$ 1.621,00 e teto R$ 2.518,65) e cálculo de parcelas.',
  };

  return (
    <div className="w-full max-w-6xl mx-auto pb-24">
      <Helmet>
        <title>Calculadora Seguro-Desemprego 2026 | Valor e Parcelas MTE</title>
        <meta
          name="description"
          content="Calcule quantas parcelas e o valor exato do seu Seguro-Desemprego em 2026 com a tabela oficial do MTE (piso R$ 1.621,00 e teto R$ 2.518,65)."
        />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/seguro-desemprego" />
        <meta property="og:title" content="Calculadora Seguro-Desemprego 2026 | Simulador Oficial" />
        <meta property="og:description" content="Descubra elegibilidade, número de parcelas e valor mensal do Seguro-Desemprego 2026." />
        <meta property="og:url" content="https://calculadorasalariobr.com.br/seguro-desemprego" />
      </Helmet>

      <Schema data={unemploymentSchema} />

      <header className="mb-10 md:mb-14">
        <h1 className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight leading-tight">
          Seguro-Desemprego <span className="text-blue-600">2026</span>
        </h1>
        <p className="text-slate-500 text-lg md:text-xl mt-3 max-w-2xl leading-relaxed">
          Simule elegibilidade, quantidade de parcelas e o valor exato pela tabela oficial de 2026 do MTE.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 md:p-10 rounded-[2.5rem] relative z-10 border-none shadow-2xl">
          <div className="mb-6 pl-1">
            <h2 className="text-xl font-black text-slate-800">Dados para Análise</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Tabela Oficial 2026</p>
          </div>

          <form onSubmit={handleCalc} className="space-y-5">
            <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={!useSingleSalary}
                onChange={(e) => setUseSingleSalary(!e.target.checked)}
                className="h-4 w-4 accent-blue-600 rounded"
              />
              <span className="text-xs font-bold text-slate-700">Informar os 3 últimos salários separadamente</span>
            </label>

            {useSingleSalary ? (
              <InputGroup
                label="Média / Último Salário Bruto"
                value={data.salary1}
                onChange={(v) => setData({ ...data, salary1: Math.max(0, Number(v)) })}
                required
              />
            ) : (
              <div className="space-y-4">
                <InputGroup
                  label="Último Salário (Mês 3)"
                  value={data.salary1}
                  onChange={(v) => setData({ ...data, salary1: Math.max(0, Number(v)) })}
                  required
                />
                <InputGroup
                  label="Penúltimo Salário (Mês 2)"
                  value={data.salary2}
                  onChange={(v) => setData({ ...data, salary2: Math.max(0, Number(v)) })}
                />
                <InputGroup
                  label="Antepenúltimo Salário (Mês 1)"
                  value={data.salary3}
                  onChange={(v) => setData({ ...data, salary3: Math.max(0, Number(v)) })}
                />
              </div>
            )}

            <InputGroup
              label="Meses Trabalhados no Período de Referência"
              value={data.monthsWorked}
              onChange={(v) => setData({ ...data, monthsWorked: Math.max(0, Math.floor(Number(v))) })}
              isSmall
            />

            <div>
              <label htmlFor="requestNumber" className="block text-xs font-black text-slate-400 uppercase tracking-[0.1em] mb-2 ml-1">
                Qual solicitação é esta?
              </label>
              <select
                id="requestNumber"
                value={data.requestNumber}
                onChange={(e) => setData({ ...data, requestNumber: Number(e.target.value) as 1 | 2 | 3 })}
                className="w-full p-3.5 border border-slate-200 rounded-2xl bg-white font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={1}>1ª Solicitação (Mínimo 12 meses nos últimos 18)</option>
                <option value={2}>2ª Solicitação (Mínimo 9 meses nos últimos 12)</option>
                <option value={3}>3ª ou mais Solicitações (Mínimo 6 meses)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-500/20 transition-all text-lg"
            >
              Simular Benefício
            </button>
          </form>
        </section>

        <section className="w-full lg:w-7/12 relative z-10" ref={resultsRef}>
          {result && (
            <div className="space-y-6 animate-fade-in">
              <div
                className={`p-8 rounded-[2.5rem] text-white shadow-2xl ${
                  result.eligible
                    ? 'bg-gradient-to-br from-blue-700 to-indigo-800'
                    : 'bg-gradient-to-br from-slate-700 to-slate-900'
                }`}
              >
                <span className="text-[10px] font-black uppercase tracking-[0.2em] bg-white/15 px-3 py-1 rounded-full">
                  {result.eligible ? 'Elegível ao Benefício' : 'Carência Não Atingida'}
                </span>
                <p className="text-4xl md:text-5xl font-black mt-4 tracking-tight">
                  {result.eligible ? `${result.parcelsCount}× de ${formatCurrency(result.installmentValue)}` : 'R$ 0,00'}
                </p>
                <p className="text-sm text-blue-100 mt-3 leading-relaxed">{result.reasonMessage}</p>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <h3 className="font-bold text-slate-800 mb-3 pb-2 border-b border-slate-100">Resumo do Benefício (Tabela 2026)</h3>
                <Row label="Média Salarial Calculada" value={result.averageSalary} />
                <Row label="Valor da Parcela Mensal" value={result.installmentValue} isPositive={result.eligible} />
                <div className="flex justify-between items-center py-2 text-sm">
                  <span className="text-slate-500 font-bold">Quantidade de Parcelas</span>
                  <span className="font-black text-slate-800">{result.parcelsCount} parcelas</span>
                </div>
                <div className="border-t border-slate-100 my-2"></div>
                <Row label="Total Estimado a Receber" value={result.totalBenefit} highlight />

                {result.eligible && (
                  <div className="flex justify-center pt-4">
                    <button
                      type="button"
                      onClick={() => import('../../utils/pdfGenerator').then((mod) => mod.generateUnemploymentPdf(result))}
                      className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-all active:scale-95"
                    >
                      Baixar Simulação (PDF)
                    </button>
                  </div>
                )}
              </div>

              {aiContext && (
                <React.Suspense fallback={<div className="h-32 bg-slate-50 animate-pulse rounded-2xl border border-slate-100"></div>}>
                  <AIAdvisor context={aiContext} />
                </React.Suspense>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default UnemploymentView;
