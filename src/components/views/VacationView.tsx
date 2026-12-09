import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Sun, Check } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { VacationInput, ExtrasInput, ConsignedInput, AIContext } from '../../types';
import { calculateVacation, getVacationEntitledDays } from '../../services/taxService';
import { ACTIVE_YEAR, MINIMUM_WAGE } from '../../config/taxConstants';
import { getComparativeItems } from '../../data/comparative2026x2027';
import { formatCurrency } from '../../utils/formatters';
import { buildVacationShare } from '../../utils/shareSummaries';
import { getSavedSalary } from '../../utils/localSalary';
import { getShareUrl } from '../../utils/siteUrl';
import { InputGroup, ExtrasSection, PresetChips, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import ConsignedSection from '../ConsignedSection';
import Schema from '../Schema';
import AdUnit from '../AdUnit';
import { ADSENSE_SLOTS } from '../../config/adSlots';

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

// Leva 2 — W2 (item 7): faixa 2026 × 2027 — as regras CLT das férias
// não mudam; só os parâmetros (salário mínimo, teto do INSS) mudam na
// projeção de 2027. Os valores vêm do comparativo oficial do portal.
const VACATION_2026_2027 = getComparativeItems(['ferias-13-rescisao', 'salario-minimo', 'inss']);

const VacationView: React.FC = () => {
  const resultsRef = useRef<HTMLDivElement>(null);

  const vacationSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: `Calculadora de Férias ${ACTIVE_YEAR}`,
        operatingSystem: 'Web',
        applicationCategory: 'FinanceApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
        description:
          `Simulador completo de férias CLT ${ACTIVE_YEAR}. Calcule 1/3 constitucional, abono pecuniário (venda de férias), faltas Art. 130 CLT e descontos de INSS/IRPF.`,
      },
    ],
  };

  const [includeAlimony, setIncludeAlimony] = useState(false);
  const [alimonyAmount, setAlimonyAmount] = useState<number>(0);

  const [data, setData] = useState<VacationInput>({
    grossSalary: getSavedSalary(),
    isApprentice: false,
    includeDependents: false,
    dependents: 0,
    daysTaken: 30,
    sellDays: false,
    daysSold: 10,
    advanceThirteenth: false,
    unjustifiedAbsences: 0,
    includeExtras: false,
    extras: initialExtras,
    includeConsigned: false,
    consigned: initialConsigned,
  });

  const entitledDays = useMemo(() => getVacationEntitledDays(data.unjustifiedAbsences), [data.unjustifiedAbsences]);
  const maxDaysSold = Math.floor(entitledDays / 3);

  const effectiveAlimony = includeAlimony ? Math.max(0, alimonyAmount) : 0;

  // A pensão entra na base do IRRF das férias no serviço (Fase 3 — M9)
  // e continua sendo descontada do líquido exibido.
  const result = useMemo(
    () => (data.grossSalary > 0 ? calculateVacation({ ...data, alimony: effectiveAlimony }) : null),
    [data, effectiveAlimony]
  );

  const finalNetWithAlimony = result ? Math.max(0, result.finalNetVacation - effectiveAlimony) : 0;
  const totalDiscountsWithAlimony = result ? result.totalDiscounts + result.consignedDiscount + effectiveAlimony : 0;

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Textos de compartilhamento (Copiar Resumo / WhatsApp): inclui abono +
  // 1/3 do abono + adiantamento do 13º (os componentes somavam R$ 4.444,44
  // vs Total Bruto R$ 9.166,67), a pensão no inline e o consignado (M2).
  const shareTexts = useMemo(
    () => (result ? buildVacationShare(result, effectiveAlimony) : null),
    [result, effectiveAlimony],
  );

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    if (!result || !shareTexts) {
      clearSimulation();
      return;
    }
    registerSimulation({
      title: `Férias ${ACTIVE_YEAR}`,
      gross: result.totalGross,
      inss: result.discountInss,
      irrf: result.discountIr,
      net: finalNetWithAlimony,
      rows: shareTexts.rows,
      downloadPdf: () => import('../../utils/pdfGenerator').then((mod) => mod.generateVacationPdf({ ...result, alimonyDiscount: effectiveAlimony })),
    });
    return () => clearSimulation();
  }, [result, shareTexts, finalNetWithAlimony, effectiveAlimony, registerSimulation, clearSimulation]);

  const handleCalc = (e: React.FormEvent) => {
    e.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleToggleSellDays = (checked: boolean) => {
    if (checked && maxDaysSold > 0) {
      const validSold = Math.min(maxDaysSold, Math.max(1, data.daysSold || maxDaysSold));
      const clampedTaken = Math.min(data.daysTaken, entitledDays - validSold);
      setData({ ...data, sellDays: true, daysSold: validSold, daysTaken: clampedTaken });
    } else {
      setData({ ...data, sellDays: false });
    }
  };

  const handleDaysTakenChange = (newDaysTaken: number) => {
    const safeTaken = Math.min(entitledDays, Math.max(1, newDaysTaken));
    if (data.sellDays) {
      const allowedSold = Math.min(maxDaysSold, Math.max(0, entitledDays - safeTaken));
      if (allowedSold === 0) {
        setData({ ...data, daysTaken: safeTaken, sellDays: false, daysSold: 0 });
      } else {
        setData({ ...data, daysTaken: safeTaken, daysSold: Math.min(data.daysSold, allowedSold) });
      }
    } else {
      setData({ ...data, daysTaken: safeTaken });
    }
  };

  const handleDaysSoldChange = (rawValue: string) => {
    const parsed = Math.min(maxDaysSold, Math.max(1, Number(rawValue) || 1));
    const maxTaken = entitledDays - parsed;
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
      daysTaken: result.effectiveDaysTaken,
    };
  };

  return (
    <div className="calc-shell w-full pb-8">
      <Helmet>
        <title>{`Calculadora de Férias CLT ${ACTIVE_YEAR} | 1/3, Abono e Líquido`}</title>
        <meta
          name="description"
          content={`Simule o valor estimado das suas férias em ${ACTIVE_YEAR}: abono pecuniário, 1/3 constitucional, faltas Art. 130 CLT e adiantamento do 13º.`}
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/ferias" />
      </Helmet>

      <Schema data={vacationSchema} />

      <header className="mb-8 lg:mb-12">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider mb-3">
          <Sun size={14} /> CLT ARTS. 129 A 145
        </span>
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Calculadora de <span className="text-blue-600">Férias {ACTIVE_YEAR}</span>
        </h1>
        <p className="fluid-subtitle text-slate-500 mt-2">Simule o valor estimado a receber nas suas férias CLT {ACTIVE_YEAR}, incluindo redução por faltas (Art. 130) e INSS vigente.</p>
      </header>

      <div className="flex flex-col lg:flex-row gap-6 xl:gap-10 items-start w-full relative">
        <section className="w-full lg:w-5/12 calc-shell-card glass-card p-5 sm:p-8 rounded-[2rem] relative z-10 animate-fade-in-up border-none shadow-2xl">
          <div className="mb-8 pl-1">
            <h2 className="text-xl font-black text-slate-800">Parâmetros das Férias</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Regras CLT {ACTIVE_YEAR}</p>
          </div>

          <form onSubmit={handleCalc} className="space-y-6">
            <div className="space-y-2.5">
              <InputGroup
                label="Salário Bruto"
                value={data.grossSalary}
                onChange={(v) => setData({ ...data, grossSalary: Math.max(0, Number(v)) })}
                required
              />
              <PresetChips
                title="Sugestões de Salário"
                items={[
                  { label: `Mínimo (${formatCurrency(MINIMUM_WAGE)})`, value: MINIMUM_WAGE },
                  { label: 'R$ 2.500', value: 2500 },
                  { label: 'R$ 3.500', value: 3500 },
                  { label: 'R$ 5.000', value: 5000 },
                  { label: 'R$ 8.000', value: 8000 },
                ].map((p) => ({
                  label: p.label,
                  active: data.grossSalary === p.value,
                  onClick: () => setData({ ...data, grossSalary: p.value }),
                }))}
              />
              <PresetChips
                title="Cenários de Férias"
                items={[
                  {
                    label: '30 dias completos',
                    active: !data.sellDays && data.daysTaken === 30,
                    onClick: () => setData({ ...data, sellDays: false, daysSold: 0, daysTaken: Math.min(30, entitledDays) }),
                  },
                  {
                    label: '20d + 10d vendidos',
                    active: data.sellDays && data.daysSold === 10 && data.daysTaken === 20,
                    onClick: () => setData({ ...data, sellDays: maxDaysSold >= 10, daysSold: Math.min(10, maxDaysSold), daysTaken: Math.min(20, entitledDays) }),
                  },
                  {
                    label: '15 dias',
                    active: !data.sellDays && data.daysTaken === 15,
                    onClick: () => setData({ ...data, sellDays: false, daysSold: 0, daysTaken: Math.min(15, entitledDays) }),
                  },
                ]}
              />
            </div>

            {/* Jovem Aprendiz (FGTS 2% — Lei nº 8.036/1990, art. 15; férias
                junto com as férias escolares — Decreto nº 9.579/2018, art. 68) */}
            <div className={`p-4 rounded-xl border-2 transition-all ${data.isApprentice ? 'bg-teal-50/50 border-teal-100' : 'bg-slate-50/50 border-slate-100'}`}>
              <label className="flex items-center gap-3 cursor-pointer select-none">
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
                <p className="mt-3 text-[11px] text-slate-500 font-medium leading-relaxed animate-scale-in">
                  O depósito do FGTS do aprendiz é de 2% (Lei nº 8.036/1990, art. 15), e as férias e o 1/3 são iguais
                  aos dos demais empregados. As férias do aprendiz devem coincidir, preferencialmente, com as férias
                  escolares (Decreto nº 9.579/2018, art. 68). Para o aprendiz menor de 18 anos, a coincidência com
                  as férias escolares é obrigatória (IN SIT nº 146/2018, art. 19), e não é permitido vender férias
                  (abono pecuniário — CLT, art. 143, §3º) nem fracionar as férias (CLT, art. 134, §2º).
                </p>
              )}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <InputGroup
                label="Faltas Injustificadas no Período (Art. 130 CLT)"
                value={data.unjustifiedAbsences || 0}
                onChange={(v) => {
                  const absences = Math.max(0, Math.floor(Number(v)));
                  const newEntitled = getVacationEntitledDays(absences);
                  const newMaxSold = Math.floor(newEntitled / 3);
                  const nextSold = data.sellDays ? Math.min(data.daysSold, newMaxSold) : data.daysSold;
                  const nextTaken = Math.min(data.daysTaken, Math.max(0, newEntitled - (data.sellDays ? nextSold : 0)));
                  setData({
                    ...data,
                    unjustifiedAbsences: absences,
                    daysSold: nextSold,
                    daysTaken: nextTaken || newEntitled,
                    sellDays: newMaxSold > 0 ? data.sellDays : false,
                  });
                }}
                isSmall
              />
              <p className={`text-[11px] font-bold ${entitledDays === 0 ? 'text-red-600' : 'text-slate-500'}`}>
                {entitledDays === 0
                  ? 'Acima de 32 faltas injustificadas, perde-se o direito às férias do período (Art. 130, IV CLT).'
                  : `Direito adquirido: ${entitledDays} dias corridos (abono máx: ${maxDaysSold} dias).`}
              </p>
            </div>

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

            {entitledDays > 0 && (
              <>
                <div>
                  <label htmlFor="daysTaken" className="block text-xs font-bold text-slate-500 mb-1 uppercase">
                    Dias de Descanso (até {entitledDays} dias)
                  </label>
                  <select
                    id="daysTaken"
                    value={Math.min(data.daysTaken, entitledDays)}
                    onChange={(e) => handleDaysTakenChange(Number(e.target.value))}
                    className="w-full p-3 border rounded-xl bg-slate-50 font-medium text-slate-700 outline-none focus:ring-2 focus:ring-blue-600 transition-all cursor-pointer"
                  >
                    {[30, 24, 20, 18, 15, 12, 10, 8].filter((d) => d <= entitledDays).map((d) => (
                      <option key={d} value={d}>{d} dias</option>
                    ))}
                  </select>
                </div>

                <div className={`p-4 rounded-xl border transition-all ${data.sellDays ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-200'}`}>
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={data.sellDays}
                      disabled={maxDaysSold === 0}
                      onChange={(e) => handleToggleSellDays(e.target.checked)}
                      className="h-5 w-5 accent-blue-600 rounded"
                    />
                    <span className="text-sm font-semibold text-slate-700">Vender Férias (Abono Pecuniário)?</span>
                  </label>
                  {data.sellDays && maxDaysSold > 0 && (
                    <div className="mt-3 animate-fade-in">
                      <label htmlFor="daysSold" className="block text-[10px] font-bold text-blue-700 mb-1 uppercase">
                        Dias para Vender (Máx {maxDaysSold} — gozo + venda até {entitledDays} dias)
                      </label>
                      <input
                        id="daysSold"
                        type="number"
                        max={maxDaysSold}
                        min="1"
                        value={data.daysSold}
                        onChange={(e) => handleDaysSoldChange(e.target.value)}
                        className="w-full p-2 text-sm rounded-lg border border-blue-200 focus:ring-2 focus:ring-blue-400 outline-none"
                      />
                      <p className="text-[11px] text-blue-700 mt-1.5 font-medium">
                        Configuração atual: {Math.min(data.daysTaken, entitledDays - data.daysSold)} dias de descanso + {data.daysSold} dias vendidos.
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}

            <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors">
              <input
                type="checkbox"
                checked={data.advanceThirteenth}
                onChange={(e) => setData({ ...data, advanceThirteenth: e.target.checked })}
                className="h-5 w-5 accent-blue-600 rounded"
              />
              <span className="text-sm font-semibold text-slate-700">Adiantar 1ª Parcela 13º?</span>
            </label>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeAlimony}
                  onChange={(e) => setIncludeAlimony(e.target.checked)}
                  className="h-4 w-4 accent-blue-600 rounded"
                />
                <span className="text-sm font-semibold text-slate-700">Descontar Pensão Alimentícia nas Férias</span>
              </label>
              {includeAlimony && (
                <div className="animate-fade-in">
                  <InputGroup
                    label="Valor da Pensão nas Férias (R$)"
                    value={alimonyAmount}
                    onChange={(v) => setAlimonyAmount(Math.max(0, Number(v)))}
                    isCurrency
                    isSmall
                  />
                </div>
              )}
            </div>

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

        <section className="w-full lg:w-7/12 relative z-10 min-w-0">
          {/* Estado vazio — mesmo padrão da home: sem resultado, a área do
              resultado exibe o anúncio in-content (mesmo slot do M1, que
              fica suprimido sem simulação nesta view). Com resultado, o
              anúncio some e o resultado ocupa o lugar. */}
          {!result && (
            <AdUnit
              key="in-content-empty-vacation"
              slotId={ADSENSE_SLOTS.inContent}
              format="horizontal"
              placement="in-content"
            />
          )}
          {result && (
            <div ref={resultsRef} className="space-y-6 animate-fade-in-up scroll-mt-6 min-w-0" aria-live="polite">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 sm:p-7 rounded-[2rem] bg-gradient-to-br from-slate-800 to-slate-950 text-white shadow-2xl flex flex-col justify-between min-w-0 overflow-hidden">
                  <p className="text-blue-200/80 text-[10px] font-black uppercase tracking-[0.2em] mb-2">
                    Total Líquido a Receber ({result.effectiveDaysTaken}d gozo{result.effectiveDaysSold > 0 ? ` + ${result.effectiveDaysSold}d abono` : ''})
                  </p>
                  <p className="fluid-metric font-black tracking-tight tabular-nums break-words">
                    {formatCurrency(finalNetWithAlimony)}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-3 leading-relaxed">
                    Valor estimado em conta até 2 dias antes do início das férias.
                  </p>
                </div>

                <div className="p-5 sm:p-7 rounded-[2rem] bg-white border border-slate-200/80 shadow-sm flex flex-col justify-between min-w-0 overflow-hidden">
                  <div className="space-y-3">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Total Bruto (Férias + 1/3{result.allowanceGross > 0 || result.allowanceThird > 0 ? ' + Abono' : ''}{result.advanceThirteenth > 0 ? ' + Adiant. 13º' : ''})</p>
                      <p className="text-xl font-black text-slate-800 tabular-nums mt-0.5">
                        {formatCurrency(result.totalGross)}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-100">
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-rose-500">Total de Descontos</p>
                      <p className="text-xl font-black text-rose-600 tabular-nums mt-0.5">
                        - {formatCurrency(totalDiscountsWithAlimony)}
                      </p>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-3">
                    INSS + IRRF {effectiveAlimony > 0 ? '+ Pensão ' : ''}(Regras CLT {ACTIVE_YEAR})
                  </p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80">
                <h3 className="font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">Detalhamento</h3>

                <Row label={`Férias Brutas (${result.effectiveDaysTaken} dias)`} value={result.vacationGross} />
                <Row label="1/3 Constitucional" value={result.vacationThird} />
                {result.allowanceGross > 0 && <Row label={`Abono Pecuniário (${result.effectiveDaysSold}d - Isento)`} value={result.allowanceGross} />}
                {result.allowanceThird > 0 && <Row label="1/3 Abono Pecuniário (Isento)" value={result.allowanceThird} />}
                {result.advanceThirteenth > 0 && <Row label="Adiantamento 13º" value={result.advanceThirteenth} />}
                {result.extrasBreakdown.total > 0 && (
                  <Row label="Média de Extras (inclusa na base acima)" value={result.extrasBreakdown.total} informational />
                )}

                <div className="my-2 border-t border-slate-50"></div>

                <Row label="INSS" value={-result.discountInss} />
                <Row label="IRPF" value={-result.discountIr} />
                {effectiveAlimony > 0 && <Row label="Pensão Alimentícia" value={-effectiveAlimony} isNegative />}
                {result.consignedDiscount > 0 && <Row label="Empréstimo Consignado" value={-result.consignedDiscount} highlight />}

                <div className="border-t border-slate-100 my-3"></div>
                <div className="flex justify-between font-bold text-lg text-slate-700">
                  <span>Total Descontos</span>
                  <span className="text-red-600">{formatCurrency(totalDiscountsWithAlimony)}</span>
                </div>

                <div className="flex flex-col items-center gap-3 mt-6">
                  <ShareResultActions
                    summaryText={shareTexts?.summaryText ?? ''}
                    shareUrl={getShareUrl(`/ferias?salario=${data.grossSalary}`)}
                  />
                </div>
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
              <AIAdvisor context={getAIContext()} />
            </React.Suspense>
          </div>
        </section>
      )}

      <article className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 md:p-8 space-y-5 text-sm text-slate-600 leading-relaxed">
        <h2 className="text-xl font-black text-slate-900">
          Guia Completo de Férias CLT ({ACTIVE_YEAR}): Regras, Prazos e Direitos
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
            <h3 className="font-black text-slate-800">1. Adicional de 1/3 Constitucional</h3>
            <p>
              Todo trabalhador CLT tem direito a receber o salário correspondente aos dias de férias acrescido de
              1/3 (33,33%) do valor. O INSS e o IRRF incidem sobre o total bruto das férias + 1/3.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
            <h3 className="font-black text-slate-800">2. Vender Férias (Abono Pecuniário)</h3>
            <p>
              É direito do empregado converter até 1/3 das férias (máximo de 10 dias) em dinheiro. O abono
              pecuniário e seu 1/3 são <strong>isentos de INSS e Imposto de Renda</strong>.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
            <h3 className="font-black text-slate-800">3. Tabela de Faltas Injustificadas (Art. 130 CLT)</h3>
            <p>
              Até 5 faltas: 30 dias | 6 a 14 faltas: 24 dias | 15 a 23 faltas: 18 dias | 24 a 32 faltas: 12 dias |
              Acima de 32 faltas: perde o direito às férias do período.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
            <h3 className="font-black text-slate-800">4. Prazo de Pagamento e Fracionamento</h3>
            <p>
              O pagamento deve ser feito até <strong>2 dias antes</strong> do início do descanso (Art. 145 CLT).
              As férias podem ser divididas em até 3 períodos (um com pelo menos 14 dias e os demais com no mínimo 5 dias).
            </p>
          </div>
        </div>

        {/* Leva 2 — W2 (item 7): faixa 2026 × 2027. */}
        <div className="p-5 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-3">
          <h3 className="font-black text-slate-800">5. Férias em 2026 × 2027: o que muda?</h3>
          <p>
            As regras da CLT não mudam: 30 dias, 1/3 constitucional, abono de até 10 dias e fracionamento
            continuam iguais em 2027. O que muda são os parâmetros — salário mínimo e teto do INSS — e os
            valores de 2027 abaixo são <strong>projeção</strong> (os oficiais saem em janeiro de 2027).
          </p>
          {VACATION_2026_2027.map((item) => (
            <div key={item.id} className="p-4 rounded-2xl bg-white border border-indigo-100 space-y-1.5">
              <p className="font-bold text-slate-800">
                {item.topic}{' '}
                <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full align-middle">
                  {item.statusLabel}
                </span>
              </p>
              <p>
                <strong>2026 (oficial):</strong> {item.param2026}
              </p>
              <p>
                <strong>2027 (projeção):</strong> {item.param2027}
              </p>
              <p>
                <strong>Exemplo:</strong> {item.comparativeExample}
              </p>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
};

export default VacationView;
