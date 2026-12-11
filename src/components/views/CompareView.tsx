import React, { useState, useMemo, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { TrendingUp, ShieldCheck, AlertTriangle } from 'lucide-react';
import { InputGroup, PresetChips, ShareResultActions } from '../Shared';
import Schema from '../Schema';
import { ACTIVE_YEAR, MEI_DAS_SERVICES } from '../../config/taxConstants';
import { calculateSalary, calculatePjTax, calculateAnnualClt, calculateEmployerCostDetailed } from '../../services/taxService';
import { formatCurrency } from '../../utils/formatters';
import { SalaryInput, PjInput, PjRegime, ComparisonChartData } from '../../types';
import { buildCompareSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';

const CompareChart = React.lazy(() => import('../CompareChart'));

// Leva 2 — W2 (itens 3 e 8): ponto de equilíbrio CLT × PJ por faixa
// salarial e exemplo anual. A busca binária reutiliza calculateAnnualClt
// (total anual CLT = líquido anual + FGTS) e calculatePjTax (líquido
// anual PJ) — nenhuma lógica tributária é duplicada aqui. Premissas
// fixas da tabela: Simples Nacional Anexo III com Fator R, contador de
// R$ 300/mês, 30 dias sem faturar por ano, sem outros gastos e sem
// benefícios CLT (o simulador acima aceita benefícios e outros regimes).
export const BREAK_EVEN_BANDS = [2000, 3000, 5000, 8000, 12000, 20000];

export interface BreakEvenBandRow {
  cltGross: number;
  cltAnnualTotal: number;
  pjBreakEvenMonthly: number;
  premiumPct: number;
}

const PJ_BREAK_EVEN_DEFAULTS = {
  regime: 'simples_nacional_3',
  accountantCost: 300,
  otherMonthlyExpenses: 0,
  vacationDaysTarget: 30,
  useFactorR: true,
} as const;

/** Menor faturamento mensal PJ cujo líquido anual empata com o total
 *  anual CLT (líquido + FGTS) do salário informado. Busca binária com
 *  precisão de R$ 1 sobre as funções oficiais do motor de cálculo. */
export function calculatePjBreakEvenMonthly(cltGrossSalary: number): number {
  const clt = calculateAnnualClt(cltGrossSalary, 0);
  const cltAnnualTotal = clt.annualNet + clt.annualFgts;
  const pjAnnualNet = (grossMonthly: number) =>
    calculatePjTax({ grossMonthly, ...PJ_BREAK_EVEN_DEFAULTS }).annualNet;
  let low = Math.max(1, cltGrossSalary);
  let high = cltGrossSalary * 2;
  while (pjAnnualNet(high) < cltAnnualTotal) high *= 2;
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (pjAnnualNet(mid) >= cltAnnualTotal) high = mid;
    else low = mid;
    if (high - low < 0.5) break;
  }
  return Math.round(high);
}

export function buildBreakEvenBands(): BreakEvenBandRow[] {
  return BREAK_EVEN_BANDS.map((cltGross) => {
    const clt = calculateAnnualClt(cltGross, 0);
    const cltAnnualTotal = clt.annualNet + clt.annualFgts;
    const pjBreakEvenMonthly = calculatePjBreakEvenMonthly(cltGross);
    return {
      cltGross,
      cltAnnualTotal,
      pjBreakEvenMonthly,
      premiumPct: Math.round(((pjBreakEvenMonthly - cltGross) / cltGross) * 100),
    };
  });
}

export interface CltPjAnnualExample {
  cltGross: number;
  cltBenefitsMonthly: number;
  cltAnnualTotal: number;
  cltMonthlyAverage: number;
  pjGrossMonthly: number;
  pjAnnualNet: number;
  pjMonthlyAverage: number;
  differenceAnnual: number;
}

/** Exemplo anual do conteúdo estático: CLT de R$ 5.000 + R$ 800/mês de
 *  benefícios contra PJ de R$ 7.500 no Simples Nacional Anexo III com
 *  Fator R (mesmo caso do atalho "CLT 5k × PJ 7,5k" do simulador). */
export function buildCltPjAnnualExample(): CltPjAnnualExample {
  const cltGross = 5000;
  const cltBenefitsMonthly = 800;
  const pjGrossMonthly = 7500;
  const clt = calculateAnnualClt(cltGross, cltBenefitsMonthly);
  const cltAnnualTotal = clt.annualNet + clt.annualFgts;
  const pj = calculatePjTax({ grossMonthly: pjGrossMonthly, ...PJ_BREAK_EVEN_DEFAULTS });
  return {
    cltGross,
    cltBenefitsMonthly,
    cltAnnualTotal,
    cltMonthlyAverage: cltAnnualTotal / 12,
    pjGrossMonthly,
    pjAnnualNet: pj.annualNet,
    pjMonthlyAverage: pj.monthlyAverageReal,
    differenceAnnual: pj.annualNet - cltAnnualTotal,
  };
}

const CompareView: React.FC = () => {
  const [cltData, setCltData] = useState<SalaryInput>({
    grossSalary: 0,
    dependents: 0,
    includeDependents: false,
    otherDiscounts: 0,
    healthInsurance: 0,
    transportVoucherPercent: 6,
    includeTransportVoucher: false,
    includeExtras: false,
    extras: { workload: 220, hours50: 0, hours100: 0, hoursNight: 0, hoursStandby: 0, hoursInterjornada: 0, includeDsr: false },
    includeConsigned: false,
    consigned: { monthlyInstallment: 0, outstandingBalance: 0, hasFgtsWarranty: false, fgtsBalance: 0 },
  });

  const [cltBenefits, setCltBenefits] = useState<number>(0);

  const [pjData, setPjData] = useState<PjInput>({
    grossMonthly: 0,
    regime: 'simples_nacional_3',
    accountantCost: 300,
    otherMonthlyExpenses: 0,
    vacationDaysTarget: 30,
    useFactorR: true,
  });

  const [showAnnual, setShowAnnual] = useState(false);

  const hasBothInputs = cltData.grossSalary > 0 && pjData.grossMonthly > 0;
  const resultClt = useMemo(() => (hasBothInputs ? calculateSalary(cltData) : null), [hasBothInputs, cltData]);
  const resultPj = useMemo(() => (hasBothInputs ? calculatePjTax(pjData) : null), [hasBothInputs, pjData]);

  // Anualização CLT (Fase 3 — M10): mesma função da view de salário
  // anual — 12× líquido mensal + líquido do 13º + líquido marginal do
  // 1/3 de férias + FGTS × (13 + 1/3), mais os benefícios informados.
  const cltAnnual = useMemo(() => {
    if (!resultClt) return null;
    return calculateAnnualClt(cltData.grossSalary, cltBenefits);
  }, [resultClt, cltData.grossSalary, cltBenefits]);

  const cltAnnualTotal = useMemo(() => {
    if (!cltAnnual) return 0;
    return cltAnnual.annualNet + cltAnnual.annualFgts;
  }, [cltAnnual]);

  const cltMonthlyAverage = useMemo(() => cltAnnualTotal / 12, [cltAnnualTotal]);

  const chartData = useMemo<ComparisonChartData[]>(() => {
    if (!resultClt || !resultPj || !cltAnnual) return [];

    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    let cltAcc = 0;
    let pjAcc = 0;

    const monthlyClt = resultClt.finalNetSalary + resultClt.fgtsMonthly + cltBenefits;

    return months.map((month, index) => {
      pjAcc += resultPj.monthlyAverageReal;

      cltAcc += monthlyClt;
      // Jul: 1/3 de férias pelo líquido marginal + FGTS sobre o 1/3.
      if (index === 6) cltAcc += cltAnnual.vacationThirdNet + resultClt.fgtsMonthly / 3;
      // Nov/Dez: 13º líquido em duas metades; o FGTS sobre o 13º cai em dez.
      if (index === 10) cltAcc += cltAnnual.thirteenthNet / 2;
      if (index === 11) cltAcc += cltAnnual.thirteenthNet / 2 + resultClt.fgtsMonthly;

      return {
        month,
        cltCumulative: Math.round(cltAcc),
        pjCumulative: Math.round(pjAcc),
      };
    });
  }, [resultClt, resultPj, cltBenefits, cltAnnual]);

  // Custo do empregador detalhado (Fase 3 — M12): com encargos sobre as
  // provisões e reserva da multa de 40% do FGTS — o custo "simples"
  // subestimava o custo real em R$ 323,50/mês a R$ 3.000.
  const employerCost = useMemo(() => {
    if (cltData.grossSalary <= 0) return null;
    return calculateEmployerCostDetailed({
      grossSalary: cltData.grossSalary,
      regime: 'lucro_presumido_real',
      ratPercent: 2,
      transportVoucherCompanyCost: 0,
      mealVoucherMonthly: 0,
      healthPlanMonthly: 0,
      otherBenefitsMonthly: 0,
    });
  }, [cltData.grossSalary]);

  // Leva 2 — W2 (itens 3 e 8): tabelas estáticas calculadas pelo motor —
  // break-even por faixa e exemplo anual — visíveis mesmo sem simulação.
  const breakEvenBands = useMemo(() => buildBreakEvenBands(), []);
  const annualExample = useMemo(() => buildCltPjAnnualExample(), []);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    if (!resultClt || !resultPj) {
      clearSimulation();
      return;
    }
    registerSimulation({
      title: `Comparativo CLT vs PJ ${ACTIVE_YEAR}`,
      gross: cltData.grossSalary,
      inss: resultClt.inss,
      irrf: resultClt.irpf,
      net: resultClt.finalNetSalary,
      rows: [
        ['Bruto CLT', formatCurrency(cltData.grossSalary)],
        ['Líquido CLT', formatCurrency(resultClt.finalNetSalary)],
        ['Bruto PJ', formatCurrency(pjData.grossMonthly)],
        ['Líquido PJ', formatCurrency(resultPj.netMonthly)],
        ['Total Anual CLT', formatCurrency(cltAnnualTotal)],
        ['Total Anual PJ', formatCurrency(resultPj.annualNet)],
      ],
      downloadPdf: () =>
        import('../../utils/pdfGenerator').then((mod) =>
          mod.generateComparePdf({
            grossClt: cltData.grossSalary,
            cltBenefits,
            resultClt,
            grossPj: pjData.grossMonthly,
            resultPj,
            cltAnnualTotal,
          })
        ),
    });
    return () => clearSimulation();
  }, [resultClt, resultPj, cltData, pjData, cltBenefits, cltAnnualTotal, registerSimulation, clearSimulation]);

  const handleCalc = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const compareSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: `Comparador CLT vs PJ ${ACTIVE_YEAR}`,
        operatingSystem: 'Web',
        applicationCategory: 'FinanceApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
        description: `Compare salário CLT (com 13º, férias, FGTS e benefícios) contra faturamento PJ (MEI DAS ${formatCurrency(MEI_DAS_SERVICES)}, Simples Nacional com Fator R e Lucro Presumido) em ${ACTIVE_YEAR}.`,
      },
    ],
  };

  return (
    <div className="calc-shell w-full pb-8">
      <Helmet>
        <title>{`Comparador CLT x PJ ${ACTIVE_YEAR} | Cálculo Anual Completo`}</title>
        <meta
          name="description"
          content={`Compare CLT e PJ em ${ACTIVE_YEAR} (MEI ou Simples Nacional com Fator R), incluindo 13º, férias, FGTS e benefícios.`}
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/comparar" />
      </Helmet>

      <Schema data={compareSchema} />

      <header className="mb-8 lg:mb-12">
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          CLT vs <span className="text-indigo-600">PJ {ACTIVE_YEAR}</span>
        </h1>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-3">
          <p className="fluid-subtitle text-slate-500 max-w-2xl">
            Simulação comparativa profunda considerando faturamento, impostos, pró-labore (Fator R), FGTS e benefícios anuais em {ACTIVE_YEAR}.
          </p>

          <div className="flex bg-slate-100 p-1.5 rounded-2xl w-fit border border-slate-200 shadow-inner">
            <button
              type="button"
              onClick={() => setShowAnnual(false)}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${!showAnnual ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Mensal
            </button>
            <button
              type="button"
              onClick={() => setShowAnnual(true)}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${showAnnual ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Anual
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row gap-6 xl:gap-8 items-start">
        <section className="w-full lg:w-5/12 xl:w-4/12 calc-shell-card glass-card p-5 sm:p-6 rounded-3xl animate-fade-in-up relative z-10 transition-all border-none shadow-2xl min-w-0">
          <h2 className="text-xl font-bold text-slate-700 mb-4 flex items-center gap-2">Configurar Valores</h2>

          <div className="mb-5">
            <PresetChips
              title="Sugestões CLT vs PJ"
              accent="indigo"
              items={[
                {
                  label: 'CLT 3,5k × PJ 5k',
                  active: cltData.grossSalary === 3500 && pjData.grossMonthly === 5000,
                  onClick: () => {
                    setCltData({ ...cltData, grossSalary: 3500 });
                    setCltBenefits(600);
                    setPjData({ ...pjData, grossMonthly: 5000, regime: 'mei' });
                  },
                },
                {
                  label: 'CLT 5k × PJ 7,5k',
                  active: cltData.grossSalary === 5000 && pjData.grossMonthly === 7500,
                  onClick: () => {
                    setCltData({ ...cltData, grossSalary: 5000 });
                    setCltBenefits(800);
                    setPjData({ ...pjData, grossMonthly: 7500, regime: 'simples_nacional_3' });
                  },
                },
                {
                  label: 'CLT 8k × PJ 12k',
                  active: cltData.grossSalary === 8000 && pjData.grossMonthly === 12000,
                  onClick: () => {
                    setCltData({ ...cltData, grossSalary: 8000 });
                    setCltBenefits(1000);
                    setPjData({ ...pjData, grossMonthly: 12000, regime: 'simples_nacional_3' });
                  },
                },
                {
                  label: 'CLT 12k × PJ 18k',
                  active: cltData.grossSalary === 12000 && pjData.grossMonthly === 18000,
                  onClick: () => {
                    setCltData({ ...cltData, grossSalary: 12000 });
                    setCltBenefits(1200);
                    setPjData({ ...pjData, grossMonthly: 18000, regime: 'simples_nacional_3' });
                  },
                },
              ]}
            />
          </div>

          <form onSubmit={handleCalc} className="space-y-6">
            <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 shadow-inner">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                <h3 className="text-xs font-black text-blue-700 uppercase tracking-widest">Opção CLT</h3>
              </div>
              <InputGroup
                label="Salário Bruto Mensal"
                value={cltData.grossSalary}
                onChange={(v) => setCltData({ ...cltData, grossSalary: Math.max(0, Number(v)) })}
                required
              />
              <div className="mt-4">
                <InputGroup
                  label="Benefícios (VR / VA / Auxílios)"
                  value={cltBenefits}
                  onChange={(v) => setCltBenefits(Math.max(0, Number(v)))}
                  placeholder="Ex: 1200"
                  isSmall
                  isCurrency
                />
              </div>
            </div>

            <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100 shadow-inner">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-2 w-2 rounded-full bg-indigo-500"></div>
                <h3 className="text-xs font-black text-indigo-700 uppercase tracking-widest">Opção PJ</h3>
              </div>
              <InputGroup
                label="Faturamento Mensal (NF)"
                value={pjData.grossMonthly}
                onChange={(v) => setPjData({ ...pjData, grossMonthly: Math.max(0, Number(v)) })}
                required
              />

              <div className="mt-6 space-y-5">
                <div>
                  <label htmlFor="pjRegime" className="block text-[10px] font-black text-slate-500 uppercase mb-2 ml-1 tracking-widest">
                    Regime Tributário {ACTIVE_YEAR}
                  </label>
                  <select
                    id="pjRegime"
                    value={pjData.regime}
                    onChange={(e) => setPjData({ ...pjData, regime: e.target.value as PjRegime })}
                    className="w-full px-4 py-3.5 rounded-2xl bg-white border border-indigo-100 outline-none focus:ring-2 ring-indigo-500/20 font-bold text-slate-700 transition-all text-sm shadow-sm"
                  >
                    <option value="mei">MEI (Até R$ 6.750/mês — DAS {formatCurrency(MEI_DAS_SERVICES)})</option>
                    <option value="simples_nacional_3">Simples Nacional (Anexo III - Serviços/TI)</option>
                    <option value="simples_nacional_5">Simples Nacional (Anexo V - Sem Fator R)</option>
                    <option value="lucro_presumido">Lucro Presumido</option>
                  </select>
                </div>

                {pjData.regime === 'simples_nacional_3' && (
                  <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-indigo-100 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={Boolean(pjData.useFactorR)}
                      onChange={(e) => setPjData({ ...pjData, useFactorR: e.target.checked })}
                      className="h-4 w-4 accent-indigo-600 rounded mt-0.5"
                    />
                    <span className="text-xs font-bold text-slate-700 leading-snug">
                      Aplicar Fator R (Pró-Labore de 28% + INSS 11% + IRRF {ACTIVE_YEAR})
                    </span>
                  </label>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InputGroup
                    label="Contador (Mensal)"
                    value={pjData.accountantCost}
                    onChange={(v) => setPjData({ ...pjData, accountantCost: Math.max(0, Number(v)) })}
                    isSmall
                    isCurrency
                  />
                  <InputGroup
                    label="Outros Gastos (Mensal)"
                    value={pjData.otherMonthlyExpenses}
                    onChange={(v) => setPjData({ ...pjData, otherMonthlyExpenses: Math.max(0, Number(v)) })}
                    placeholder="Ex: Saúde"
                    isSmall
                    isCurrency
                  />
                </div>

                <div className="pt-2">
                  <label htmlFor="vacationDaysTarget" className="block text-[10px] font-black text-slate-500 uppercase mb-2 ml-1 tracking-widest">
                    Dias Sem Faturar (Férias/Ano)
                  </label>
                  <input
                    id="vacationDaysTarget"
                    type="range"
                    min="0"
                    max="45"
                    step="5"
                    value={pjData.vacationDaysTarget}
                    onChange={(e) => setPjData({ ...pjData, vacationDaysTarget: Number(e.target.value) })}
                    className="w-full accent-indigo-600"
                  />
                  <div className="flex justify-between text-[10px] font-bold text-slate-500 px-1 mt-1">
                    <span>Sem Parar</span>
                    <span className="text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                      {pjData.vacationDaysTarget} dias
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </section>

        <section className="w-full lg:w-7/12 xl:w-8/12 relative z-10 min-w-0">
          {resultClt && resultPj ? (
            <div className="animate-fade-in-up space-y-6 sm:space-y-8 min-w-0" aria-live="polite">
              {resultPj.meiLimitExceeded && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-4 shadow-sm">
                  <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={22} />
                  <div>
                    <h4 className="font-bold text-amber-900 text-sm">Faturamento acima do teto anual do MEI</h4>
                    <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                      Sua projeção anual ({formatCurrency(pjData.grossMonthly * 12)}) ultrapassa o limite oficial do MEI de{' '}
                      <strong>R$ 81.000,00/ano</strong> (média de R$ 6.750,00/mês). Considere simular no{' '}
                      <strong>Simples Nacional (Anexo III)</strong> para evitar desenquadramento retroativo.
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                <div className="bg-white p-5 sm:p-6 rounded-[1.75rem] border border-blue-100 shadow-lg relative overflow-hidden group transition-all min-w-0">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-blue-50 rounded-full -mr-10 -mt-10 group-hover:bg-blue-100 transition-colors"></div>
                  <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.16em] block mb-2 relative">Equivalente Real CLT</span>
                  <div className="flex items-baseline gap-1 relative min-w-0">
                    <span className="text-lg sm:text-xl font-black text-slate-800 leading-tight tabular-nums break-words">
                      {formatCurrency(showAnnual ? cltAnnualTotal : cltMonthlyAverage)}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-3 leading-relaxed font-bold uppercase tracking-tight">
                    {showAnnual ? 'Total Acumulado em 1 Ano' : 'Média Mensal Real (c/ 13º, 1/3 e FGTS)'}
                  </p>
                </div>

                <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-5 sm:p-6 rounded-[1.75rem] shadow-xl shadow-indigo-500/20 relative overflow-hidden group transition-all text-white min-w-0">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -mr-10 -mt-10 group-hover:bg-white/20 transition-colors"></div>
                  <span className="text-[10px] font-black text-indigo-200 uppercase tracking-[0.16em] block mb-2 relative">PJ Líquido Real</span>
                  <div className="flex items-baseline gap-1 relative min-w-0">
                    <span className="text-lg sm:text-xl font-black leading-tight tabular-nums break-words">
                      {formatCurrency(showAnnual ? resultPj.annualNet : resultPj.monthlyAverageReal)}
                    </span>
                  </div>
                  <p className="text-[10px] text-indigo-200/80 mt-3 leading-relaxed font-bold uppercase tracking-tight">
                    {showAnnual ? 'Líquido de Impostos e Despesas' : 'Média Mensal (Com Férias)'}
                  </p>
                </div>

                {(() => {
                  const cltValue = showAnnual ? cltAnnualTotal : cltMonthlyAverage;
                  const pjValue = showAnnual ? resultPj.annualNet : resultPj.monthlyAverageReal;
                  const diff = pjValue - cltValue;
                  const pjIsBetter = diff > 0;

                  return (
                    <div className={`p-5 sm:p-6 rounded-[1.75rem] border shadow-lg relative overflow-hidden group transition-all min-w-0 ${pjIsBetter ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.16em] block mb-2">
                        Vantagem {pjIsBetter ? 'PJ' : 'CLT'}
                      </span>
                      <div className="flex items-baseline gap-1 min-w-0">
                        <span className={`text-lg sm:text-xl font-black ${pjIsBetter ? 'text-emerald-700' : 'text-red-600'} leading-tight tabular-nums break-words`}>
                          {formatCurrency(Math.abs(diff))}
                        </span>
                      </div>
                      <p className={`text-[10px] mt-3 font-black uppercase tracking-tight ${pjIsBetter ? 'text-emerald-700' : 'text-red-700'}`}>
                        {pjIsBetter ? 'PJ sobra mais no bolso' : 'CLT compensa mais os benefícios'}
                      </p>
                    </div>
                  );
                })()}
              </div>

              {resultPj.proLaboreGross > 0 && (
                <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-5 text-xs text-indigo-900 flex flex-wrap gap-6 justify-between items-center">
                  <div>
                    <span className="font-black uppercase tracking-widest text-[10px] text-indigo-600 block">Detalhamento Fator R (28%)</span>
                    <p className="mt-1">
                      Pró-Labore: <strong>{formatCurrency(resultPj.proLaboreGross)}</strong> | INSS Sócio (11%):{' '}
                      <strong>{formatCurrency(resultPj.proLaboreInss)}</strong> | IRRF Pró-Labore:{' '}
                      <strong>{formatCurrency(resultPj.proLaboreIrpf)}</strong>
                    </p>
                  </div>
                </div>
              )}

              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden animate-fade-in">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
                      <TrendingUp className="text-indigo-500" />
                      Projeção de Acúmulo Anual
                    </h3>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
                      Comparativo de liquidez ao longo de 12 meses
                    </p>
                  </div>
                </div>

                <React.Suspense fallback={<div className="h-[300px] w-full bg-slate-50 animate-pulse rounded-2xl"></div>}>
                  <CompareChart data={chartData} />
                </React.Suspense>
              </div>

              {employerCost && (
                <div className="bg-slate-900 rounded-[2rem] p-5 sm:p-8 text-white relative overflow-hidden group shadow-2xl animate-fade-in min-w-0">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full -mr-32 -mt-32 blur-3xl transition-transform group-hover:scale-125"></div>

                  <div className="relative z-10 min-w-0">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-7">
                      <div className="min-w-0">
                        <span className="bg-indigo-500/20 text-indigo-300 px-3.5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-500/20 inline-flex items-center gap-2 w-fit">
                          <ShieldCheck size={14} /> Ferramenta de Negociação
                        </span>
                        <h3 className="text-xl sm:text-2xl lg:text-3xl font-black mt-3 tracking-tight">Quanto você custa para a Empresa?</h3>
                        <p className="text-slate-400 mt-1.5 text-sm sm:text-base max-w-xl">
                          Use estes dados para negociar um valor PJ maior mostrando a economia patronal.
                        </p>
                      </div>
                      <div className="text-left md:text-right shrink-0 min-w-0">
                        <p className="text-[11px] text-slate-400 uppercase font-black tracking-widest mb-1">Custo Anual Total (CLT)</p>
                        <p className="fluid-metric font-black text-indigo-400 tabular-nums break-words">
                          {formatCurrency(employerCost.totalAnnualCost)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div className="bg-white/5 border border-white/10 p-4 sm:p-5 rounded-2xl hover:bg-white/10 transition-colors min-w-0 overflow-hidden">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Encargos (INSS / RAT / Terceiros)</p>
                        <p className="text-lg sm:text-xl font-black tabular-nums break-words leading-snug text-white">
                          {formatCurrency(employerCost.inssPatronal + employerCost.ratValue + employerCost.terceirosValue)}
                        </p>
                      </div>
                      <div className="bg-white/5 border border-white/10 p-4 sm:p-5 rounded-2xl hover:bg-white/10 transition-colors min-w-0 overflow-hidden">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Depósito FGTS (8%)</p>
                        <p className="text-lg sm:text-xl font-black tabular-nums break-words leading-snug text-white">
                          {formatCurrency(employerCost.fgtsMonthly)}
                        </p>
                      </div>
                      <div className="bg-white/5 border border-white/10 p-4 sm:p-5 rounded-2xl hover:bg-white/10 transition-colors min-w-0 overflow-hidden">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Provisões (13º / Férias)</p>
                        <p className="text-lg sm:text-xl font-black tabular-nums break-words leading-snug text-white">
                          {formatCurrency(employerCost.provision13th + employerCost.provisionVacationThird)}
                        </p>
                      </div>
                      <div className="bg-white/5 border border-white/10 p-4 sm:p-5 rounded-2xl hover:bg-white/10 transition-colors min-w-0 overflow-hidden">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Encargos sobre Provisões</p>
                        <p className="text-lg sm:text-xl font-black tabular-nums break-words leading-snug text-white">
                          {formatCurrency(employerCost.chargesOnProvisions)}
                        </p>
                      </div>
                      <div className="bg-white/5 border border-white/10 p-4 sm:p-5 rounded-2xl hover:bg-white/10 transition-colors min-w-0 overflow-hidden">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Reserva Multa FGTS 40%</p>
                        <p className="text-lg sm:text-xl font-black tabular-nums break-words leading-snug text-white">
                          {formatCurrency(employerCost.fgtsFineReserve)}
                        </p>
                      </div>
                      <div className="bg-indigo-500/15 border border-indigo-400/30 p-4 sm:p-5 rounded-2xl min-w-0 overflow-hidden">
                        <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider mb-1.5">Margem de Negociação PJ</p>
                        <p className="text-lg sm:text-xl font-black text-indigo-300 tabular-nums break-words leading-snug">
                          Até {formatCurrency(employerCost.totalMonthlyCost)}/mês
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-white rounded-[2rem] border border-slate-200 shadow-2xl overflow-hidden animate-scale-in min-w-0">
                <div className="bg-slate-900 text-white p-5 sm:p-7 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h4 className="text-lg sm:text-xl font-black tracking-tight">
                      {showAnnual ? `Projeção Anual Completa ${ACTIVE_YEAR}` : 'Composição Média Mensal'}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-bold">Detalhamento Técnico dos Regimes</p>
                  </div>
                  <div className="hidden md:block bg-white/10 px-4 py-2 rounded-xl border border-white/10 shrink-0">
                    <span className="text-[10px] font-bold text-blue-400 mr-2 uppercase">Base:</span>
                    <span className="text-sm font-black underline decoration-blue-500 underline-offset-4">{resultPj.regimeLabel}</span>
                  </div>
                </div>

                {pjData.regime === 'lucro_presumido' && (
                  <div className="mx-4 sm:mx-6 mt-4 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                    <strong>Aviso — Lucro Presumido (simplificação):</strong> aplicamos uma alíquota
                    efetiva de 14,33% sobre o faturamento, acrescida do adicional de 10% de IRPJ sobre a
                    parcela da base presumida que exceder R$ 20 mil/mês (faturamento acima de ~R$ 62,5
                    mil/mês para serviços, presunção de 32%), sem decomposição por tributo
                    (IRPJ, CSLL, PIS, COFINS e ISS). O valor real varia conforme a atividade,
                    a presunção aplicável e o município — confirme com seu contador antes de decidir.
                  </div>
                )}

                <div className="responsive-table-wrap">
                  <table className="w-full text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-slate-50/80 text-slate-500 uppercase text-[10px] font-black tracking-[0.15em] border-b border-slate-100">
                        <th className="px-4 sm:px-6 py-4 text-left">Rubrica / Item</th>
                        <th className="px-4 sm:px-6 py-4 text-center bg-blue-50/30 text-blue-600">CLT Total</th>
                        <th className="px-4 sm:px-6 py-4 text-center bg-indigo-50/30 text-indigo-600">PJ Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
                      <tr>
                        <td className="px-4 sm:px-6 py-4">
                          <p className="font-bold text-slate-800">{showAnnual ? 'Faturamento / Salário Bruto' : 'Base Mensal'}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">Valor antes de impostos ou despesas.</p>
                        </td>
                        <td className="px-4 sm:px-6 py-4 text-center bg-blue-50/10 tabular-nums whitespace-nowrap">
                          {formatCurrency(showAnnual ? cltData.grossSalary * 13 + cltData.grossSalary / 3 : cltData.grossSalary)}
                        </td>
                        <td className="px-4 sm:px-6 py-4 text-center bg-indigo-50/10 tabular-nums whitespace-nowrap">
                          {formatCurrency(showAnnual ? pjData.grossMonthly * ((360 - pjData.vacationDaysTarget) / 30) : pjData.grossMonthly)}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 sm:px-6 py-4">
                          <p className="font-bold text-slate-800">Carga Tributária (Impostos)</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">CLT: INSS+IRPF | PJ: DAS/Simples/Pró-Labore.</p>
                        </td>
                        <td className="px-4 sm:px-6 py-4 text-center text-red-500 bg-blue-50/10 tabular-nums whitespace-nowrap">
                          -{formatCurrency(showAnnual ? (resultClt.inss + resultClt.irpf) * 13 : resultClt.inss + resultClt.irpf)}
                        </td>
                        <td className="px-4 sm:px-6 py-4 text-center text-red-500 bg-indigo-50/10 tabular-nums whitespace-nowrap">
                          -{formatCurrency(showAnnual ? resultPj.annualTax : resultPj.taxValue)}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 sm:px-6 py-4">
                          <p className="font-bold text-slate-800">Gastos Operacionais PJ</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">Contador e custos mensais da empresa PJ.</p>
                        </td>
                        <td className="px-4 sm:px-6 py-4 text-center bg-blue-50/10 opacity-30">—</td>
                        <td className="px-4 sm:px-6 py-4 text-center text-red-500 bg-indigo-50/10 tabular-nums whitespace-nowrap">
                          -{formatCurrency(showAnnual ? resultPj.annualExpenses : resultPj.totalMonthlyExpenses)}
                        </td>
                      </tr>
                      {showAnnual && cltAnnual && (
                        <tr>
                          <td className="px-4 sm:px-6 py-4">
                            <p className="font-bold text-slate-800">IRRF Marginal do 1/3 de Férias</p>
                            <p className="text-[10px] text-slate-500 mt-0.5">O 1/3 entra no bruto acima, mas é tributado à alíquota marginal.</p>
                          </td>
                          <td className="px-4 sm:px-6 py-4 text-center text-red-500 bg-blue-50/10 tabular-nums whitespace-nowrap">
                            -{formatCurrency(cltData.grossSalary / 3 - cltAnnual.vacationThirdNet)}
                          </td>
                          <td className="px-4 sm:px-6 py-4 text-center bg-indigo-50/10 opacity-30">—</td>
                        </tr>
                      )}
                      <tr>
                        <td className="px-4 sm:px-6 py-4">
                          <p className="font-bold text-slate-800">Benefícios & FGTS</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">FGTS (8%) + VR/VA/Auxílios informados.</p>
                        </td>
                        <td className="px-4 sm:px-6 py-4 text-center text-emerald-700 bg-blue-50/10 font-bold tabular-nums whitespace-nowrap">
                          +{formatCurrency(showAnnual ? (resultClt.fgtsMonthly * (13 + 1 / 3) + cltBenefits * 12) : resultClt.fgtsMonthly + cltBenefits)}
                        </td>
                        <td className="px-4 sm:px-6 py-4 text-center bg-indigo-50/10 opacity-30">—</td>
                      </tr>
                      <tr className="bg-slate-50 font-black text-base sm:text-lg text-slate-900 border-t-2 border-slate-200">
                        <td className="px-4 sm:px-6 py-5">
                          <p className="tracking-tight italic">
                            DINHEIRO NO BOLSO <span className="text-xs font-bold text-slate-500 not-italic">(LÍQUIDO REAL)</span>
                          </p>
                        </td>
                        <td className="px-4 sm:px-6 py-5 text-center text-blue-700 bg-blue-50/20 shadow-inner tabular-nums whitespace-nowrap">
                          {formatCurrency(showAnnual ? cltAnnualTotal : cltMonthlyAverage)}
                        </td>
                        <td className="px-4 sm:px-6 py-5 text-center text-indigo-700 bg-indigo-50/20 shadow-inner tabular-nums whitespace-nowrap">
                          {formatCurrency(showAnnual ? resultPj.annualNet : resultPj.monthlyAverageReal)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex justify-center">
                <ShareResultActions
                  summaryText={buildCompareSummaryText({
                    grossClt: resultClt.grossSalary,
                    netClt: resultClt.finalNetSalary,
                    netPj: resultPj.netMonthly,
                    meiLimitExceeded: resultPj.meiLimitExceeded,
                    lucroPresumido: pjData.regime === 'lucro_presumido',
                  })}
                  shareUrl="https://calculadorasalariobr.vercel.app/comparar"
                />
              </div>

              {(() => {
                const cltValue = showAnnual ? cltAnnualTotal : cltMonthlyAverage;
                const pjValue = showAnnual ? resultPj.annualNet : resultPj.monthlyAverageReal;
                const pjIsBetter = pjValue > cltValue;

                const annualIncomesForPj = Math.max(1, (360 - pjData.vacationDaysTarget) / 30);
                const fixedProLaboreTaxAnnual = (resultPj.proLaboreInss + resultPj.proLaboreIrpf) * annualIncomesForPj;
                const estimatedBreakEven =
                  pjData.regime === 'mei'
                    ? (cltAnnualTotal + resultPj.annualExpenses + resultPj.annualTax) / annualIncomesForPj
                    : (cltAnnualTotal + resultPj.annualExpenses + fixedProLaboreTaxAnnual) /
                      (annualIncomesForPj * Math.max(0.05, 1 - resultPj.taxRate / 100));

                return (
                  <div className={`p-5 sm:p-8 rounded-[2rem] border-2 shadow-2xl relative overflow-hidden transition-all min-w-0 ${pjIsBetter ? 'bg-[#f0fdf4] border-emerald-200' : 'bg-blue-50 border-blue-200'}`}>
                    <div className="relative z-10 flex flex-col md:flex-row gap-6 sm:gap-8 items-center min-w-0">
                      <div className={`h-20 w-20 sm:h-24 sm:w-24 rounded-3xl flex items-center justify-center shrink-0 shadow-2xl animate-bounce-subtle ${pjIsBetter ? 'bg-emerald-600 text-white' : 'bg-blue-600 text-white'}`}>
                        {pjIsBetter ? (
                          <svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" /></svg>
                        )}
                      </div>
                      <div className="flex-1 text-center md:text-left min-w-0">
                        <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-800 mb-3 tracking-tight">
                          {pjIsBetter ? 'A mudança para PJ é Lucrativa!' : 'Cuidado: O CLT oferece mais proteção!'}
                        </h3>
                        <p className="text-slate-600 leading-relaxed text-lg mb-6">
                          No seu perfil, o modelo {pjIsBetter ? 'PJ' : 'CLT'} deixa{' '}
                          <strong className="text-slate-900">{formatCurrency(Math.abs(pjValue - cltValue))}</strong> a mais no seu bolso{' '}
                          {showAnnual ? 'por ano' : 'por mês'}.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-white/70 p-5 rounded-2xl border border-white shadow-sm">
                            <p className="text-[10px] font-black text-slate-500 uppercase mb-1 tracking-widest">
                              Ponto de Equilíbrio (Break-even)
                            </p>
                            <p className="text-slate-700 font-medium">
                              Para empatar com o pacote CLT anual, sua Nota Fiscal mensal deve ser de no mínimo:
                              <strong className="text-indigo-600 text-xl block mt-1 tracking-tighter">
                                {formatCurrency(estimatedBreakEven)} / mês
                              </strong>
                            </p>
                          </div>
                          <div className="bg-white/70 p-5 rounded-2xl border border-white shadow-sm flex items-center gap-4">
                            <div className="h-10 w-10 bg-amber-50 rounded-full flex items-center justify-center text-amber-600 shrink-0">
                              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>
                            </div>
                            <p className="text-[10px] text-slate-500 font-bold uppercase leading-tight">
                              Lembre-se: PJ não tem Seguro-Desemprego nem multa de 40% do FGTS. Considere isso na negociação.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-20 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200 text-slate-500 group">
              <div className="bg-white p-6 rounded-full shadow-inner mb-6 transition-transform group-hover:scale-110 duration-500">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="opacity-20"><circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" /></svg>
              </div>
              <p className="font-black text-xl text-slate-600 tracking-tight">Análise Inteligente Pronta</p>
              <p className="text-sm mt-2 opacity-60">Preencha o faturamento PJ e o salário CLT para ver o comparativo completo.</p>
            </div>
          )}
        </section>
      </div>

      {/* Leva 2 — W2 (itens 3 e 8): conteúdo estático — break-even por
          faixa e exemplo anual CLT × PJ, sempre visíveis, calculados
          pelo motor (não são valores digitados à mão). */}
      <section className="w-full mt-10 space-y-6">
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden">
          <div className="p-5 sm:p-7 border-b border-slate-100">
            <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
              Quanto pedir de PJ para empatar com o CLT? (break-even por faixa)
            </h2>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
              Para cada salário bruto CLT, o faturamento mensal PJ mínimo que empata com o pacote anual CLT
              (12 líquidos + 13º + 1/3 de férias + FGTS de 8%). Premissas: Simples Nacional Anexo III com
              Fator R, contador de R$ 300/mês, 30 dias sem faturar por ano, sem outros gastos e sem benefícios
              CLT. Valores de {ACTIVE_YEAR}.
            </p>
          </div>
          <div className="responsive-table-wrap">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50/80 text-slate-500 uppercase text-[10px] font-black tracking-[0.15em] border-b border-slate-100">
                  <th className="px-4 sm:px-6 py-4 text-left">Salário bruto CLT</th>
                  <th className="px-4 sm:px-6 py-4 text-right">Total anual CLT (líq. + FGTS)</th>
                  <th className="px-4 sm:px-6 py-4 text-right">PJ mensal p/ empatar</th>
                  <th className="px-4 sm:px-6 py-4 text-right">Prêmio sobre o bruto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
                {breakEvenBands.map((row) => (
                  <tr key={row.cltGross} className="hover:bg-slate-50">
                    <td className="px-4 sm:px-6 py-4 font-bold text-slate-800">{formatCurrency(row.cltGross)}</td>
                    <td className="px-4 sm:px-6 py-4 text-right tabular-nums whitespace-nowrap">
                      {formatCurrency(row.cltAnnualTotal)}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-right font-black text-indigo-700 tabular-nums whitespace-nowrap">
                      {formatCurrency(row.pjBreakEvenMonthly)}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-right tabular-nums whitespace-nowrap">
                      +{row.premiumPct}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="px-5 sm:px-7 py-4 text-xs text-slate-500 leading-relaxed border-t border-slate-100">
            O prêmio é maior nas faixas baixas e cai nas faixas altas, porque o IRRF do CLT pesa mais que
            a tributação do Simples — nas faixas mais altas, a alíquota efetiva do Simples volta a subir.
            No MEI (faturamento até R$ 6.750/mês), o ponto de equilíbrio é menor — simule acima com o regime
            MEI. O break-even da sua simulação aparece no cartão “Ponto de Equilíbrio” do resultado.
          </p>
        </div>

        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden">
          <div className="p-5 sm:p-7 border-b border-slate-100">
            <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
              Exemplo anual: CLT de R$ 5.000 × PJ de R$ 7.500
            </h2>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
              CLT com R$ 800/mês de benefícios (VR/VA/auxílios) contra PJ no Simples Nacional Anexo III com
              Fator R, contador de R$ 300/mês e 30 dias sem faturar por ano. Valores de {ACTIVE_YEAR}.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 sm:p-7">
            <div className="bg-blue-50/60 border border-blue-100 rounded-2xl p-5">
              <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">CLT — total anual</p>
              <p className="text-xl font-black text-slate-800 mt-2 tabular-nums">
                {formatCurrency(annualExample.cltAnnualTotal)}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Média mensal de {formatCurrency(annualExample.cltMonthlyAverage)} (líquido + 13º + 1/3 + FGTS +
                benefícios de {formatCurrency(annualExample.cltBenefitsMonthly)}/mês)
              </p>
            </div>
            <div className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-5">
              <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">PJ — líquido anual</p>
              <p className="text-xl font-black text-slate-800 mt-2 tabular-nums">
                {formatCurrency(annualExample.pjAnnualNet)}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Média mensal de {formatCurrency(annualExample.pjMonthlyAverage)} sobre faturamento de{' '}
                {formatCurrency(annualExample.pjGrossMonthly)}/mês
              </p>
            </div>
            <div
              className={`rounded-2xl p-5 border ${
                annualExample.differenceAnnual >= 0
                  ? 'bg-emerald-50/60 border-emerald-100'
                  : 'bg-red-50/60 border-red-100'
              }`}
            >
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Diferença anual</p>
              <p
                className={`text-xl font-black mt-2 tabular-nums ${
                  annualExample.differenceAnnual >= 0 ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {annualExample.differenceAnnual >= 0 ? '+' : ''}
                {formatCurrency(annualExample.differenceAnnual)}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {annualExample.differenceAnnual >= 0
                  ? 'Neste exemplo o PJ fica à frente no ano — sem contar estabilidade, plano de saúde e seguro-desemprego, que só o CLT tem.'
                  : 'Neste exemplo o pacote CLT fica à frente no ano — o PJ precisaria de faturamento maior para empatar.'}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CompareView;
