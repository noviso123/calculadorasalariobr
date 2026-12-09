import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { SalaryInput, ExtrasInput, ConsignedInput, AIContext, InsalubrityGrade } from '../../types';
import { calculateSalary } from '../../services/taxService';
import { ACTIVE_YEAR, FAMILY_SALARY_THRESHOLD, FAMILY_SALARY_VALUE, INSS_CEILING, MINIMUM_WAGE } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { buildSalaryShareGross, buildSalaryShareRows, buildSalarySummaryText } from '../../utils/salaryShareRows';
import { getSavedSalary, saveSalaryLocally } from '../../utils/localSalary';
import { getSalaryShareUrl } from '../../utils/siteUrl';
import { InputGroup, ExtrasSection, ResultCard, ShareResultActions, dsrProportionalLabel } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import { Check, Calculator } from 'lucide-react';
import ConsignedSection from '../ConsignedSection';
import AdUnit from '../AdUnit';
import { ADSENSE_SLOTS } from '../../config/adSlots';
import PayslipTable, { PayslipItem } from '../PayslipTable';
import Schema from '../Schema';

const PieChartVisual = React.lazy(() => import('../PieChartVisual'));
const AIAdvisor = React.lazy(() => import('../AIAdvisor'));

const initialExtras: ExtrasInput = {
  workload: 220,
  hours50: 0,
  hours100: 0,
  hoursNight: 0,
  hoursStandby: 0,
  hoursInterjornada: 0,
  includeDsr: true,
  applyNightHourReduction: true,
};
const initialConsigned: ConsignedInput = {
  monthlyInstallment: 0,
  outstandingBalance: 0,
  hasFgtsWarranty: false,
  fgtsBalance: 0,
};

const SALARY_PRESETS = [
  { label: `Mínimo (${formatCurrency(MINIMUM_WAGE)})`, value: MINIMUM_WAGE },
  { label: 'R$ 2.500', value: 2500 },
  { label: 'R$ 3.500', value: 3500 },
  { label: 'R$ 5.000', value: 5000 },
  { label: 'R$ 7.350', value: 7350 },
  { label: 'R$ 10.000', value: 10000 },
];

const SalaryView: React.FC = () => {
  const resultsRef = useRef<HTMLDivElement>(null);
  const [showHazardAndAlimony, setShowHazardAndAlimony] = useState(false);

  const [data, setData] = useState<SalaryInput>(() => {
    const initialSalary = getSavedSalary();
    return {
      grossSalary: initialSalary,
    includeDependents: false,
    dependents: 0,
    includeFamilySalary: false,
    familySalaryDependents: 0,
    otherDiscounts: 0,
    healthInsurance: 0,
    transportVoucherPercent: 6,
    includeTransportVoucher: false,
    transportDailyCost: 0,
    workDays: 22,
    insalubrityGrade: 'none',
    hasDangerousness: false,
    isApprentice: false,
    alimony: 0,
    includeExtras: false,
    extras: initialExtras,
    includeConsigned: false,
    consigned: initialConsigned,
    };
  });

  const result = useMemo(() => {
    if (data.grossSalary <= 0) return null;
    const effectiveInput: SalaryInput = showHazardAndAlimony
      ? data
      : {
          ...data,
          insalubrityGrade: 'none',
          hasDangerousness: false,
          alimony: 0,
        };
    return calculateSalary(effectiveInput);
  }, [data, showHazardAndAlimony]);

  // Contagem de filhos elegíveis ao salário-família exibida no holerite:
  // prefere o eco do resultado (contagem efetivamente aplicada, já com o
  // teto); antes de o serviço preencher o eco, usa a contagem informada.
  const familySalaryCount = result?.familySalaryDependents ?? data.familySalaryDependents ?? 0;

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    if (!result) {
      clearSimulation();
      return;
    }
    const gross = buildSalaryShareGross(result);
    registerSimulation({
      title: `Salário Líquido ${ACTIVE_YEAR}`,
      gross,
      inss: result.inss,
      irrf: result.irpf,
      net: result.finalNetSalary,
      rows: buildSalaryShareRows(result, familySalaryCount),
      downloadPdf: () => import('../../utils/pdfGenerator').then((mod) => mod.generatePayslipPdf(result)),
    });
    return () => clearSimulation();
  }, [result, familySalaryCount, registerSimulation, clearSimulation]);

  const handleCalc = (e: React.FormEvent) => {
    e.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleReset = () => {
    setData({
      grossSalary: 0,
      includeDependents: false,
      dependents: 0,
      includeFamilySalary: false,
      familySalaryDependents: 0,
      otherDiscounts: 0,
      healthInsurance: 0,
      transportVoucherPercent: 6,
      includeTransportVoucher: false,
      transportDailyCost: 0,
      workDays: 22,
      insalubrityGrade: 'none',
      hasDangerousness: false,
      isApprentice: false,
      alimony: 0,
      includeExtras: false,
      extras: initialExtras,
      includeConsigned: false,
      consigned: initialConsigned,
    });
  };

  const aiContext: AIContext | null = useMemo(() => {
    if (!result) return null;
    return {
      type: 'salary' as const,
      gross: result.grossSalary + result.insalubrityValue + result.dangerousnessValue,
      net: result.finalNetSalary,
      discounts: result.totalDiscounts + result.consignedDiscount,
      inss: result.inss,
      extras: result.totalExtras,
    };
  }, [result]);

  const salarySchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: `Calculadora de Salário Líquido ${ACTIVE_YEAR}`,
        operatingSystem: 'Web',
        applicationCategory: 'FinanceApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
        description:
          `Cálculo preciso de salário líquido ${ACTIVE_YEAR} com descontos oficiais de INSS (teto ${formatCurrency(INSS_CEILING)} / SM ${formatCurrency(MINIMUM_WAGE)}), FGTS e IRPF (Lei nº 15.270/2025).`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: 'https://calculadorasalariobr.vercel.app/' },
          { '@type': 'ListItem', position: 2, name: `Salário Líquido ${ACTIVE_YEAR}`, item: 'https://calculadorasalariobr.vercel.app/' },
        ],
      },
    ],
  };

  return (
    <div className="calc-shell w-full pb-8">
      <Helmet>
        <title>{`Calculadora de Salário Líquido ${ACTIVE_YEAR} | CLT, INSS e IRRF`}</title>
        <meta
          name="description"
          content={`Simule seu salário líquido CLT em ${ACTIVE_YEAR} com INSS, IRRF, dependentes e descontos. Veja os valores e entenda cada cálculo.`}
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/" />
      </Helmet>

      <Schema data={salarySchema} />

      <header className="mb-8 lg:mb-12">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider mb-3">
          <Calculator size={14} /> INSS &amp; IRRF {ACTIVE_YEAR} (LEI 15.270/2025)
        </span>
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Salário Líquido <span className="text-blue-600">{ACTIVE_YEAR}</span>
        </h1>
        <p className="fluid-subtitle text-slate-600 mt-3 max-w-2xl">
          Simule seus ganhos reais em {ACTIVE_YEAR}, descontos progressivos oficiais do INSS e o redutor do IRPF (Lei nº 15.270/2025) com clareza e transparência.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-6 xl:gap-10 items-start w-full relative">
        <section className="w-full lg:w-5/12 calc-shell-card glass-card p-5 sm:p-8 rounded-[2rem] relative z-10 animate-fade-in-up border-none shadow-2xl">
          <div className="mb-6 pl-1 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-black text-slate-800">Configuração de Ganhos</h2>
              <p className="text-xs text-slate-600 font-bold uppercase tracking-widest mt-1">Base Oficial CLT {ACTIVE_YEAR}</p>
            </div>
            {data.grossSalary > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-bold text-slate-400 hover:text-red-500 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-red-50 transition-colors"
              >
                Limpar
              </button>
            )}
          </div>

          <form onSubmit={handleCalc} className="space-y-6">
            <div>
              <InputGroup
                label="Salário Bruto Mensal"
                value={data.grossSalary}
                onChange={(v) => {
                  const next = Math.max(0, Number(v));
                  setData({ ...data, grossSalary: next });
                  saveSalaryLocally(next);
                }}
                required
              />
              <div className="flex flex-wrap gap-2 mt-3">
                {SALARY_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setData({ ...data, grossSalary: preset.value })}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
                      data.grossSalary === preset.value
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white/80 text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-600'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dependentes de IRPF (dedução de R$ 189,59 por dependente — NÃO gera salário-família) */}
            <div className={`p-5 rounded-3xl border-2 transition-all ${data.includeDependents ? 'bg-blue-50/50 border-blue-100' : 'bg-slate-50/50 border-slate-100'}`}>
              <label className="flex items-center gap-4 cursor-pointer select-none">
                <div className={`h-6 w-6 rounded-lg border-2 flex items-center justify-center transition-all ${data.includeDependents ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200'}`}>
                  {data.includeDependents && <Check size={14} strokeWidth={3} />}
                </div>
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={data.includeDependents}
                  onChange={(e) => setData({ ...data, includeDependents: e.target.checked })}
                />
                <span className="text-sm font-bold text-slate-700">Dependentes para IRPF</span>
              </label>
              {data.includeDependents && (
                <div className="mt-4 animate-scale-in">
                  <InputGroup
                    label="Quantidade de Dependentes"
                    value={data.dependents}
                    onChange={(v) => setData({ ...data, dependents: Math.max(0, Math.floor(Number(v))) })}
                    isSmall
                    placeholder="0"
                  />
                </div>
              )}
            </div>

            {/* Salário-família: contagem PRÓPRIA, separada dos dependentes de IRPF */}
            <div className={`p-5 rounded-3xl border-2 transition-all ${data.includeFamilySalary ? 'bg-emerald-50/50 border-emerald-100' : 'bg-slate-50/50 border-slate-100'}`}>
              <label className="flex items-center gap-4 cursor-pointer select-none">
                <div className={`h-6 w-6 rounded-lg border-2 flex items-center justify-center transition-all ${data.includeFamilySalary ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-200'}`}>
                  {data.includeFamilySalary && <Check size={14} strokeWidth={3} />}
                </div>
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={data.includeFamilySalary}
                  onChange={(e) => setData({ ...data, includeFamilySalary: e.target.checked })}
                />
                <span className="text-sm font-bold text-slate-700">Recebe salário-família</span>
              </label>
              {data.includeFamilySalary && (
                <div className="mt-4 animate-scale-in space-y-3">
                  <InputGroup
                    label="Filhos elegíveis (quantidade)"
                    value={data.familySalaryDependents ?? 0}
                    onChange={(v) => setData({ ...data, familySalaryDependents: Math.max(0, Math.floor(Number(v))) })}
                    isSmall
                    placeholder="0"
                  />
                  <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                    Filhos de até 14 anos, ou de qualquer idade se inválido. Valor de{' '}
                    {formatCurrency(FAMILY_SALARY_VALUE)} por filho, para remuneração de até{' '}
                    {formatCurrency(FAMILY_SALARY_THRESHOLD)}.
                  </p>
                </div>
              )}
            </div>

            {/* Jovem Aprendiz (FGTS 2% — Lei nº 8.036/1990, art. 15) */}
            <div className={`p-5 rounded-3xl border-2 transition-all ${data.isApprentice ? 'bg-teal-50/50 border-teal-100' : 'bg-slate-50/50 border-slate-100'}`}>
              <label className="flex items-center gap-4 cursor-pointer select-none">
                <div className={`h-6 w-6 rounded-lg border-2 flex items-center justify-center transition-all ${data.isApprentice ? 'bg-teal-600 border-teal-600 text-white' : 'bg-white border-slate-200'}`}>
                  {data.isApprentice && <Check size={14} strokeWidth={3} />}
                </div>
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={Boolean(data.isApprentice)}
                  onChange={(e) => setData({ ...data, isApprentice: e.target.checked })}
                />
                <span className="text-sm font-bold text-slate-700">Sou Jovem Aprendiz</span>
              </label>
              {data.isApprentice && (
                <p className="mt-4 text-[11px] text-slate-500 font-medium leading-relaxed animate-scale-in">
                  O FGTS do aprendiz é de 2% (Lei nº 8.036/1990, art. 15), em vez de 8%. INSS e IRRF são iguais
                  aos dos demais empregados, por isso o salário líquido não muda. 13º e férias proporcionais.
                </p>
              )}
            </div>

            {/* Adicionais CLT (Insalubridade / Periculosidade) e Pensão Alimentícia */}
            <div className={`rounded-3xl border-2 transition-all ${showHazardAndAlimony ? 'bg-indigo-50/50 border-indigo-100' : 'bg-slate-50/50 border-slate-100'}`}>
              <label className="flex items-center gap-4 p-5 cursor-pointer select-none">
                <div className={`h-6 w-6 rounded-lg border-2 flex items-center justify-center transition-all ${showHazardAndAlimony ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200'}`}>
                  {showHazardAndAlimony && <Check size={14} strokeWidth={3} />}
                </div>
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={showHazardAndAlimony}
                  onChange={(e) => setShowHazardAndAlimony(e.target.checked)}
                />
                <span className="text-sm font-bold text-slate-700">Insalubridade, Periculosidade e Pensão</span>
              </label>
              {showHazardAndAlimony && (
                <div className="p-5 pt-0 space-y-4 border-t border-indigo-100/50 mt-1 animate-fade-in">
                  <div className="pt-3">
                    <label htmlFor="insalubrityGrade" className="block text-xs font-black text-slate-400 uppercase tracking-[0.1em] mb-2">
                      Insalubridade (sobre Mínimo {formatCurrency(MINIMUM_WAGE)})
                    </label>
                    <select
                      id="insalubrityGrade"
                      value={data.insalubrityGrade || 'none'}
                      onChange={(e) => setData({ ...data, insalubrityGrade: e.target.value as InsalubrityGrade })}
                      className="w-full p-3 rounded-2xl bg-white border border-indigo-100 text-sm font-bold text-slate-700 outline-none"
                    >
                      <option value="none">Não recebe</option>
                      <option value="min">Grau Mínimo (10% — {formatCurrency(MINIMUM_WAGE * 0.1)})</option>
                      <option value="medium">Grau Médio (20% — {formatCurrency(MINIMUM_WAGE * 0.2)})</option>
                      <option value="max">Grau Máximo (40% — {formatCurrency(MINIMUM_WAGE * 0.4)})</option>
                    </select>
                  </div>

                  <label className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-indigo-100 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={Boolean(data.hasDangerousness)}
                      onChange={(e) => setData({ ...data, hasDangerousness: e.target.checked })}
                      className="h-4 w-4 accent-indigo-600 rounded"
                    />
                    <span className="text-xs font-bold text-slate-700">Periculosidade (30% sobre salário base)</span>
                  </label>
                  {data.hasDangerousness && (data.insalubrityGrade ?? 'none') !== 'none' && (
                    <p className="text-[11px] text-indigo-700 font-medium leading-tight">
                      Art. 193 §2º CLT: não acumulam; será aplicado automaticamente o adicional mais vantajoso.
                    </p>
                  )}

                  <InputGroup
                    label="Pensão Alimentícia Judicial (R$)"
                    value={data.alimony || 0}
                    onChange={(v) => setData({ ...data, alimony: Math.max(0, Number(v)) })}
                    isSmall
                    isCurrency
                  />
                </div>
              )}
            </div>

            <ExtrasSection
              isActive={data.includeExtras}
              onToggle={(v) => setData({ ...data, includeExtras: v })}
              data={data.extras}
              onChange={(d) => setData({ ...data, extras: d })}
            />

            <ConsignedSection
              isActive={data.includeConsigned}
              onToggle={(v) => setData({ ...data, includeConsigned: v })}
              data={data.consigned}
              onChange={(d) => setData({ ...data, consigned: d })}
            />

            <div className={`p-4 rounded-xl border transition-all ${data.includeTransportVoucher ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-200'}`}>
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={data.includeTransportVoucher}
                  onChange={(e) => setData({ ...data, includeTransportVoucher: e.target.checked })}
                  className="h-5 w-5 accent-blue-600 rounded"
                />
                <span className="text-sm font-semibold text-slate-700">Incluir Vale Transporte (até 6%)</span>
              </label>
              {data.includeTransportVoucher && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 animate-fade-in">
                  <InputGroup
                    label="Custo Diário (R$)"
                    value={data.transportDailyCost || 0}
                    onChange={(v) => setData({ ...data, transportDailyCost: Math.max(0, Number(v)) })}
                    isSmall
                    isCurrency
                  />
                  <InputGroup
                    label="Dias Úteis"
                    value={data.workDays || 22}
                    onChange={(v) => setData({ ...data, workDays: Math.max(0, Math.min(31, Number(v))) })}
                    isSmall
                  />
                </div>
              )}
            </div>

            <InputGroup
              label="Plano de Saúde"
              value={data.healthInsurance}
              onChange={(v) => setData({ ...data, healthInsurance: Math.max(0, Number(v)) })}
            />
            <InputGroup
              label="Outros Descontos"
              value={data.otherDiscounts}
              onChange={(v) => setData({ ...data, otherDiscounts: Math.max(0, Number(v)) })}
            />

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-500/20 transition-all transform active:scale-[0.98] text-lg mt-2"
            >
              Calcular Líquido
            </button>
          </form>
        </section>

        <section className="w-full lg:w-7/12 relative z-10 min-w-0">
          {/* Estado vazio — sem resultado ainda, a área do resultado exibe
              o anúncio in-content (mesmo slot do M1 em App.tsx, que fica
              suprimido sem simulação nesta view: no máximo 1 <ins> por
              slot ID visível na página). NÃO é o mesmo elemento mudando de
              lugar: são dois AdUnit distintos — na 1ª simulação este
              DESMONTA e o M1 MONTA do zero com novo push (2 pushes do slot
              por pageview; ver P1-1 no relatório Leva 2).
              Quando o resultado existe, o anúncio some e o resultado
              ocupa o lugar. O AdUnit herda consent gate, lazy loading e
              rótulo; o PDF/WhatsApp não são afetados (o botão de PDF só
              existe com simulação registrada, e o anúncio só existe sem
              resultado — os dois estados nunca coexistem). */}
          {!result && (
            <AdUnit
              key="in-content-empty-salary"
              slotId={ADSENSE_SLOTS.inContent}
              format="horizontal"
              placement="in-content"
            />
          )}
          {result && (
            <div ref={resultsRef} className="space-y-6 animate-fade-in-up scroll-mt-6 min-w-0" aria-live="polite">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ResultCard
                  label="Salário Bruto Total"
                  value={buildSalaryShareGross(result)}
                />
                <ResultCard label="Salário Líquido" value={result.finalNetSalary} isMain />

                {result.consignedDiscount > 0 ? (
                  <ResultCard label="Empréstimo (Desc.)" value={result.consignedDiscount} isConsigned />
                ) : (
                  <div className="hidden sm:block"></div>
                )}
                <ResultCard label="Total Descontos" value={result.totalDiscounts + result.consignedDiscount} isDanger />
              </div>

              {result.grossSalary <= 5000 && result.irpf === 0 && (
                <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
                  <Check size={16} className="text-emerald-600 shrink-0" />
                  <span>
                    Isento de IRPF {ACTIVE_YEAR} pela Lei nº 15.270/2025 (faixa de isenção até R$ 5.000,00).
                  </span>
                </div>
              )}

              {result.grossSalary > 5000 && result.grossSalary <= 7350 && (result.irRedutor ?? 0) > 0 && (
                <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-bold">
                  <Check size={16} className="text-blue-600 shrink-0" />
                  <span>
                    Redutor Gradual IRPF {ACTIVE_YEAR} aplicado ({formatCurrency(result.irRedutor ?? 0)}) — Lei nº 15.270/2025, transição de R$ 5.000 a R$ 7.350.
                  </span>
                </div>
              )}

              <ShareResultActions
                summaryText={buildSalarySummaryText(result, familySalaryCount)}
                shareUrl={getSalaryShareUrl('/', data.grossSalary)}
              />

              <div className="mt-4">
                <PayslipTable
                  earnings={[
                    { label: 'Salário Base', value: result.grossSalary, type: 'earning' },
                    ...(result.insalubrityValue > 0 ? [{ label: 'Adicional de Insalubridade', value: result.insalubrityValue, type: 'earning' } as PayslipItem] : []),
                    ...(result.dangerousnessValue > 0 ? [{ label: 'Adicional de Periculosidade (30%)', value: result.dangerousnessValue, type: 'earning' } as PayslipItem] : []),
                    ...(result.familySalary > 0 ? [{ label: `Salário-Família (${familySalaryCount} ${familySalaryCount === 1 ? 'filho' : 'filhos'})`, value: result.familySalary, type: 'earning' } as PayslipItem] : []),
                    ...(result.extrasBreakdown.value50 > 0 ? [{ label: 'Hora Extra 50%', value: result.extrasBreakdown.value50, type: 'earning' } as PayslipItem] : []),
                    ...(result.extrasBreakdown.value100 > 0 ? [{ label: 'Hora Extra 100%', value: result.extrasBreakdown.value100, type: 'earning' } as PayslipItem] : []),
                    ...(result.extrasBreakdown.valueNight > 0 ? [{ label: 'Adicional Noturno', value: result.extrasBreakdown.valueNight, type: 'earning' } as PayslipItem] : []),
                    ...(result.extrasBreakdown.valueStandby > 0 ? [{ label: 'Sobreaviso', value: result.extrasBreakdown.valueStandby, type: 'earning' } as PayslipItem] : []),
                    ...(result.extrasBreakdown.valueInterjornada > 0 ? [{ label: 'Interjornada', value: result.extrasBreakdown.valueInterjornada, type: 'earning' } as PayslipItem] : []),
                    ...(result.extrasBreakdown.valueDsr > 0 ? [{ label: dsrProportionalLabel(data.extras.restDays ?? 5, data.extras.businessDays ?? 25), value: result.extrasBreakdown.valueDsr, type: 'earning' } as PayslipItem] : []),
                  ]}
                  discounts={[
                    { label: 'INSS', value: result.inss, type: 'discount' },
                    { label: 'Imposto de Renda (IRPF)', value: result.irpf, type: 'discount' },
                    ...(result.alimonyDiscount > 0 ? [{ label: 'Pensão Alimentícia', value: result.alimonyDiscount, type: 'discount' } as PayslipItem] : []),
                    ...(result.transportVoucher > 0 ? [{ label: 'Vale Transporte', value: result.transportVoucher, type: 'discount' } as PayslipItem] : []),
                    ...(result.healthInsurance > 0 ? [{ label: 'Plano de Saúde', value: result.healthInsurance, type: 'discount' } as PayslipItem] : []),
                    ...(result.otherDiscounts > 0 ? [{ label: 'Outros Descontos', value: result.otherDiscounts, type: 'discount' } as PayslipItem] : []),
                    ...(result.consignedDiscount > 0 ? [{ label: 'Empréstimo Consignado', value: result.consignedDiscount, type: 'discount' } as PayslipItem] : []),
                  ]}
                  totalGross={result.grossSalary + result.insalubrityValue + result.dangerousnessValue + result.totalExtras + result.familySalary}
                  totalDiscounts={result.totalDiscounts + result.consignedDiscount}
                  netValue={result.finalNetSalary}
                  footerNote={
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-center gap-2 text-[10px] md:text-sm">
                        <span className="text-emerald-600 font-bold">FGTS do Mês: {formatCurrency(result.fgtsMonthly)}</span>
                        <span className="text-slate-300">|</span>
                        <span className="text-indigo-600 font-bold">Margem Emp. Disp: {formatCurrency(result.availableConsignableMargin)}</span>
                      </div>
                      <div className="flex items-center justify-center gap-2 text-[10px] md:text-xs opacity-80">
                        <span className="text-slate-500 font-semibold italic">Margem exclusiva p/ Cartão (5%): {formatCurrency(result.cardMargin)}</span>
                      </div>
                    </div>
                  }
                />
              </div>

              <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-100 flex justify-center h-fit min-h-[280px] min-w-0 overflow-hidden">
                <React.Suspense fallback={<div className="h-[300px] w-full bg-slate-50 animate-pulse rounded-full flex items-center justify-center text-slate-300">Carregando visualização...</div>}>
                  <PieChartVisual data={result} />
                </React.Suspense>
              </div>
            </div>
          )}
        </section>
      </div>

      {result && (
        <section className="w-full relative z-0 block mt-10">
          <div className="w-full bg-white p-6 md:p-8 rounded-3xl border border-blue-100 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-indigo-600"></div>
            <div className="flex items-center gap-4 mb-6">
              <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-sm border border-blue-100 shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">Análise Inteligente {ACTIVE_YEAR}</h3>
                <p className="text-sm text-slate-500">Receba insights financeiros baseados no seu cálculo.</p>
              </div>
            </div>
            <React.Suspense fallback={<div className="h-32 bg-slate-50 animate-pulse rounded-2xl border border-slate-100"></div>}>
              <AIAdvisor context={aiContext} />
            </React.Suspense>
          </div>
        </section>
      )}

      <article className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 md:p-8 space-y-5 text-sm text-slate-600 leading-relaxed">
        <h2 className="text-xl font-black text-slate-900">
          Como é Calculado o Salário Líquido ({ACTIVE_YEAR})? Entenda Cada Desconto
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
            <h3 className="font-black text-slate-800">1. INSS Progressivo</h3>
            <p>
              O desconto do INSS é calculado por faixas salariais (de 7,5% a 14%), aplicando cada alíquota apenas
              sobre a parcela do salário que cai dentro daquela faixa, respeitando o teto previdenciário.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
            <h3 className="font-black text-slate-800">2. IRRF {ACTIVE_YEAR} e Redutor (Lei nº 15.270)</h3>
            <p>
              Após deduzir o INSS, dependentes (ou desconto simplificado mensal) e pensão alimentícia, aplica-se a
              tabela progressiva do IRRF com o redutor oficial vigente em {ACTIVE_YEAR}.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
            <h3 className="font-black text-slate-800">3. Vale-Transporte e Benefícios</h3>
            <p>
              O Vale-Transporte pode ser descontado em até 6% do salário-base (limitado ao valor total das
              passagens). Plano de saúde, coparticipação e consignado seguem os valores informados no holerite.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
            <h3 className="font-black text-slate-800">4. FGTS ({data.isApprentice ? '2%' : '8%'} — Não Desconta do Salário)</h3>
            <p>
              O depósito mensal de {data.isApprentice ? '2%' : '8%'} do FGTS é obrigação exclusiva do empregador e não é descontado do seu
              salário líquido.
            </p>
          </div>
        </div>
      </article>
    </div>
  );
};

export default SalaryView;
