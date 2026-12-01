import React, { useState, useRef, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { VacationInput, ExtrasInput, ConsignedInput, AIContext } from '../../types';
import { calculateVacation } from '../../services/taxService';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, ExtrasSection, Row } from '../Shared';
import ConsignedSection from '../ConsignedSection';
import AdUnit from '../AdUnit';
import Schema from '../Schema';

const AIAdvisor = React.lazy(() => import('../AIAdvisor'));

const initialExtras: ExtrasInput = {
  workload: 220,
  hours50: 0,
  hours100: 0,
  hoursNight: 0,
  hoursStandby: 0,
  hoursInterjornada: 0,
  includeDsr: true,
};
const initialConsigned: ConsignedInput = {
  monthlyInstallment: 0,
  outstandingBalance: 0,
  hasFgtsWarranty: false,
  fgtsBalance: 0,
};

const VacationView: React.FC = () => {
  const resultsRef = useRef<HTMLDivElement>(null);

  const vacationSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Calculadora de Férias 2026',
    operatingSystem: 'Web',
    applicationCategory: 'FinanceApplication',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
    description:
      'Simulador completo de férias CLT 2026. Calcule 1/3 constitucional, abono pecuniário (venda de férias) e descontos de INSS/IRPF.',
  };

  const [data, setData] = useState<VacationInput>({
    grossSalary: 0,
    includeDependents: false,
    dependents: 0,
    daysTaken: 30,
    sellDays: false,
    daysSold: 10,
    advanceThirteenth: false,
    includeExtras: false,
    extras: initialExtras,
    includeConsigned: false,
    consigned: initialConsigned,
  });

  const result = useMemo(
    () => (data.grossSalary > 0 ? calculateVacation(data) : null),
    [data]
  );

  const handleCalc = (e: React.FormEvent) => {
    e.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleToggleSellDays = (checked: boolean) => {
    if (checked) {
      const validSold = Math.min(10, Math.max(1, data.daysSold || 10));
      const clampedTaken = Math.min(data.daysTaken, 30 - validSold);
      setData({ ...data, sellDays: true, daysSold: validSold, daysTaken: clampedTaken });
    } else {
      setData({ ...data, sellDays: false });
    }
  };

  const handleDaysTakenChange = (newDaysTaken: number) => {
    if (data.sellDays) {
      const maxSold = Math.max(0, 30 - newDaysTaken);
      if (maxSold === 0) {
        setData({ ...data, daysTaken: newDaysTaken, sellDays: false, daysSold: 0 });
      } else {
        setData({ ...data, daysTaken: newDaysTaken, daysSold: Math.min(data.daysSold, maxSold) });
      }
    } else {
      setData({ ...data, daysTaken: newDaysTaken });
    }
  };

  const handleDaysSoldChange = (rawValue: string) => {
    const parsed = Math.min(10, Math.max(1, Number(rawValue) || 1));
    const maxTaken = 30 - parsed;
    setData({
      ...data,
      daysSold: parsed,
      daysTaken: Math.min(data.daysTaken, maxTaken),
    });
  };

  const getAIContext = (): AIContext | null => {
    if (!result) return null;
    return {
      type: 'vacation',
      gross: result.totalGross,
      net: result.finalNetVacation,
      discounts: result.totalDiscounts + result.consignedDiscount,
      inss: result.discountInss,
      extras: result.extrasBreakdown.total,
      daysTaken: data.daysTaken,
    };
  };

  return (
    <div className="w-full max-w-5xl mx-auto pb-24">
      <Helmet>
        <title>Calculadora de Férias 2026 | Simulação CLT Completa</title>
        <meta
          name="description"
          content="Calcule o valor exato das suas férias em 2026. Simule abono pecuniário, 1/3 constitucional e adiantamento do 13º com as novas regras de 2026."
        />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/ferias" />
        <meta property="og:title" content="Calculadora de Férias 2026 | Simule seu Recibo CLT" />
        <meta property="og:description" content="Simulador completo de férias 2026 com abono e descontos oficiais." />
        <meta property="og:url" content="https://calculadorasalariobr.com.br/ferias" />
      </Helmet>

      <Schema data={vacationSchema} />

      <header className="mb-8 md:mb-12">
        <h1 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight">
          Calculadora de <span className="text-blue-600">Férias 2026</span>
        </h1>
        <p className="text-slate-500 mt-2">Simule o valor exato a receber nas suas férias CLT.</p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start w-full relative">
        <section className="w-full lg:w-5/12 glass-card p-6 md:p-10 rounded-[2.5rem] relative z-10 animate-fade-in-up border-none shadow-2xl">
          <div className="mb-8 pl-1">
            <h2 className="text-xl font-black text-slate-800">Parâmetros das Férias</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Regras oficiais 2026</p>
          </div>

          <form onSubmit={handleCalc} className="space-y-6">
            <InputGroup
              label="Salário Bruto"
              value={data.grossSalary}
              onChange={(v) => setData({ ...data, grossSalary: Math.max(0, Number(v)) })}
              required
            />

            <div className={`p-4 rounded-xl border transition-all ${data.includeDependents ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-200'}`}>
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={data.includeDependents}
                  onChange={(e) => setData({ ...data, includeDependents: e.target.checked })}
                  className="h-5 w-5 accent-blue-600 rounded"
                />
                <span className="text-sm font-semibold text-slate-700">Incluir Dependentes (IRPF)</span>
              </label>
              {data.includeDependents && (
                <div className="mt-4 animate-fade-in">
                  <InputGroup
                    label="Número de Dependentes"
                    value={data.dependents}
                    onChange={(v) => setData({ ...data, dependents: Math.max(0, Math.floor(Number(v))) })}
                    isSmall
                    placeholder="0"
                  />
                </div>
              )}
            </div>

            <div>
              <label htmlFor="daysTaken" className="block text-xs font-bold text-slate-500 mb-1 uppercase">
                Dias de Descanso
              </label>
              <select
                id="daysTaken"
                value={data.daysTaken}
                onChange={(e) => handleDaysTakenChange(Number(e.target.value))}
                className="w-full p-3 border rounded-xl bg-slate-50 font-medium text-slate-700 outline-none focus:ring-2 focus:ring-blue-600 transition-all cursor-pointer"
              >
                <option value="30">30 dias</option>
                <option value="20">20 dias</option>
                <option value="15">15 dias</option>
                <option value="10">10 dias</option>
              </select>
            </div>

            <div className={`p-4 rounded-xl border transition-all ${data.sellDays ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-200'}`}>
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={data.sellDays}
                  onChange={(e) => handleToggleSellDays(e.target.checked)}
                  className="h-5 w-5 accent-blue-600 rounded"
                />
                <span className="text-sm font-semibold text-slate-700">Vender Férias (Abono Pecuniário)?</span>
              </label>
              {data.sellDays && (
                <div className="mt-3 animate-fade-in">
                  <label htmlFor="daysSold" className="block text-[10px] font-bold text-blue-700 mb-1 uppercase">
                    Dias para Vender (Máx 10 — total gozo + venda até 30 dias)
                  </label>
                  <input
                    id="daysSold"
                    type="number"
                    max="10"
                    min="1"
                    value={data.daysSold}
                    onChange={(e) => handleDaysSoldChange(e.target.value)}
                    className="w-full p-2 text-sm rounded-lg border border-blue-200 focus:ring-2 focus:ring-blue-400 outline-none"
                  />
                  <p className="text-[11px] text-blue-700 mt-1.5 font-medium">
                    Configuração atual: {data.daysTaken} dias de descanso + {data.daysSold} dias vendidos.
                  </p>
                </div>
              )}
            </div>

            <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors">
              <input
                type="checkbox"
                checked={data.advanceThirteenth}
                onChange={(e) => setData({ ...data, advanceThirteenth: e.target.checked })}
                className="h-5 w-5 accent-blue-600 rounded"
              />
              <span className="text-sm font-semibold text-slate-700">Adiantar 1ª Parcela 13º?</span>
            </label>

            <ExtrasSection
              isActive={data.includeExtras}
              onToggle={(v) => setData({ ...data, includeExtras: v })}
              data={data.extras}
              onChange={(d) => setData({ ...data, extras: d })}
              labelOverride="Incluir Média de Extras"
            />

            <ConsignedSection
              isActive={data.includeConsigned}
              onToggle={(v) => setData({ ...data, includeConsigned: v })}
              data={data.consigned}
              onChange={(d) => setData({ ...data, consigned: d })}
            />

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-500/20 transition-all transform active:scale-[0.98] text-lg mt-2"
            >
              Calcular Férias
            </button>
          </form>
        </section>

        <section className="w-full lg:w-7/12 relative z-10">
          {result && (
            <div ref={resultsRef} className="space-y-6 animate-fade-in-up scroll-mt-6">
              <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-6 md:p-8 rounded-2xl shadow-xl border-t-4 border-yellow-400 flex flex-col items-center justify-center transform hover:scale-[1.01] transition-transform">
                <p className="text-blue-200 text-xs font-bold uppercase tracking-widest text-center mb-1">Total Líquido a Receber</p>
                <p className="text-4xl md:text-5xl font-black text-center tracking-tight drop-shadow-sm">
                  {formatCurrency(result.finalNetVacation)}
                </p>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mt-4">
                <h3 className="font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">Detalhamento</h3>

                <Row label="Férias (Bruto)" value={result.vacationGross} />
                <Row label="1/3 Constitucional" value={result.vacationThird} />
                {result.allowanceGross > 0 && <Row label="Abono Pecuniário (Isento)" value={result.allowanceGross} />}
                {result.allowanceThird > 0 && <Row label="1/3 Abono Pecuniário (Isento)" value={result.allowanceThird} />}
                {result.advanceThirteenth > 0 && <Row label="Adiantamento 13º" value={result.advanceThirteenth} />}
                {result.extrasBreakdown.total > 0 && (
                  <Row label="Média de Extras (inclusa na base acima)" value={result.extrasBreakdown.total} informational />
                )}

                <div className="my-2 border-t border-slate-50"></div>

                <Row label="INSS" value={-result.discountInss} />
                <Row label="IRPF" value={-result.discountIr} />
                {result.consignedDiscount > 0 && <Row label="Empréstimo Consignado" value={-result.consignedDiscount} highlight />}

                <div className="border-t border-slate-100 my-3"></div>
                <div className="flex justify-between font-bold text-lg text-slate-700">
                  <span>Total Descontos</span>
                  <span className="text-red-600">{formatCurrency(result.totalDiscounts + result.consignedDiscount)}</span>
                </div>

                <div className="flex justify-center mt-6">
                  <button
                    type="button"
                    onClick={() => import('../../utils/pdfGenerator').then((mod) => mod.generateVacationPdf(result))}
                    className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-all active:scale-95 group"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="group-hover:translate-y-0.5 transition-transform" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>
                    Baixar Resumo Férias (PDF)
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {result && <div className="w-full h-12 bg-transparent pointer-events-none" aria-hidden="true"></div>}

      {result && (
        <section className="w-full relative z-0 block mt-8">
          <div className="w-full bg-white p-6 md:p-8 rounded-3xl border border-blue-100 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-indigo-600"></div>
            <div className="flex items-center gap-4 mb-6">
              <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-sm border border-blue-100 shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">Análise Inteligente 2026</h3>
                <p className="text-sm text-slate-500">Receba insights financeiros baseados no seu cálculo.</p>
              </div>
            </div>
            <React.Suspense fallback={<div className="h-32 bg-slate-50 animate-pulse rounded-2xl border border-slate-100"></div>}>
              <AIAdvisor context={getAIContext()} />
            </React.Suspense>
          </div>
        </section>
      )}

      {result && <div className="w-full h-12 bg-transparent pointer-events-none" aria-hidden="true"></div>}

      {result && (
        <section className="w-full relative z-0 block mt-8">
          <div className="w-full bg-slate-50 border border-slate-200 border-dashed rounded-xl p-6 flex justify-center">
            <AdUnit slotId="7977197949" />
          </div>
        </section>
      )}
    </div>
  );
};

export default VacationView;
