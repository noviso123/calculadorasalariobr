import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Clock } from 'lucide-react';
import { AIContext, OvertimeInput } from '../../types';
import { calculateOvertime } from '../../services/taxService';
import { ACTIVE_YEAR, MINIMUM_WAGE } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { buildOvertimeShare } from '../../utils/shareSummaries';
import { getSavedSalary } from '../../utils/localSalary';
import { getShareUrl } from '../../utils/siteUrl';
import { InputGroup, PresetChips, Row, ShareResultActions, dsrProportionalLabel } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';

const AIAdvisor = React.lazy(() => import('../AIAdvisor'));

const OVERTIME_PRESETS = [
  { label: `Mínimo (${formatCurrency(MINIMUM_WAGE)})`, value: MINIMUM_WAGE },
  { label: 'R$ 3.000', value: 3000 },
  { label: 'R$ 5.000', value: 5000 },
  { label: 'R$ 8.000', value: 8000 },
];

const OvertimeView: React.FC = () => {
  const resultsRef = useRef<HTMLDivElement>(null);

  const [includeAlimony, setIncludeAlimony] = useState(false);
  const [alimonyAmount, setAlimonyAmount] = useState<number>(0);

  const [data, setData] = useState<OvertimeInput>({
    grossSalary: getSavedSalary(),
    workload: 220,
    hours50: 10,
    hours100: 0,
    hoursNight: 0,
    hoursStandby: 0,
    hoursInterjornada: 0,
    applyNightHourReduction: true,
    businessDays: 25,
    restDays: 5,
    includeDsr: true,
    dependents: 0,
  });

  const effectiveAlimony = includeAlimony ? Math.max(0, alimonyAmount) : 0;

  // A pensão entra na base do IRRF no serviço (Fase 3 — M9) e continua
  // sendo descontada do líquido exibido.
  const result = useMemo(
    () => (data.grossSalary > 0 ? calculateOvertime({ ...data, alimony: effectiveAlimony }) : null),
    [data, effectiveAlimony]
  );

  const netExtrasWithAlimony = result ? Math.max(0, result.netExtras - effectiveAlimony) : 0;

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Textos de compartilhamento (Copiar Resumo / WhatsApp): inclui o DSR, a
  // pensão no inline e os reflexos (FGTS, férias + 1/3, 13º) — M2.
  const shareTexts = useMemo(
    () =>
      result
        ? buildOvertimeShare(
            result,
            effectiveAlimony,
            dsrProportionalLabel(data.restDays, data.businessDays),
          )
        : null,
    [result, effectiveAlimony, data.restDays, data.businessDays],
  );

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    if (!result || !shareTexts) {
      clearSimulation();
      return;
    }
    registerSimulation({
      title: `Horas Extras ${ACTIVE_YEAR}`,
      gross: result.totalGrossExtras,
      // H2: os canônicos são SÓ as extras, não o salário — o rótulo
      // diz isso, em vez do genérico "Bruto"/"Líquido".
      grossLabel: 'Bruto (horas extras)',
      inss: result.additionalInss,
      irrf: result.additionalIrpf,
      net: netExtrasWithAlimony,
      netLabel: 'Líquido (horas extras)',
      rows: shareTexts.rows,
      downloadPdf: () => import('../../utils/pdfGenerator').then((mod) => mod.generateOvertimePdf({ ...result, alimonyDiscount: effectiveAlimony })),
    });
    return () => clearSimulation();
  }, [result, shareTexts, netExtrasWithAlimony, effectiveAlimony, registerSimulation, clearSimulation]);

  const handleCalc = (e: React.FormEvent) => {
    e.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const aiContext: AIContext | null = useMemo(() => {
    if (!result || result.totalGrossExtras <= 0) return null;
    return {
      type: 'overtime',
      gross: result.totalGrossExtras,
      net: result.netExtras,
      discounts: result.additionalInss + result.additionalIrpf,
      inss: result.additionalInss,
      extras: result.totalGrossExtras,
    };
  }, [result]);

  const overtimeSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: `Calculadora de Horas Extras e DSR ${ACTIVE_YEAR}`,
        operatingSystem: 'Web',
        applicationCategory: 'FinanceApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
        description:
          `Calcule horas extras 50%, 100%, adicional noturno 20% com redução 52m30s (Art. 73 CLT), sobreaviso, interjornada, DSR e reflexos em FGTS, Férias e 13º em ${ACTIVE_YEAR}.`,
      },
    ],
  };

  return (
    <div className="calc-shell w-full pb-12">
      <Helmet>
        <title>{`Calculadora de Horas Extras ${ACTIVE_YEAR} | 50%, 100%, Noturno e DSR`}</title>
        <meta
          name="description"
          content={`Calcule horas extras 50% e 100%, adicional noturno (52m30s Art. 73 CLT), DSR e reflexos no FGTS, férias e 13º em ${ACTIVE_YEAR}.`}
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/horas-extras" />
      </Helmet>

      <Schema data={overtimeSchema} />

      <header className="mb-8 lg:mb-12">
        <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-800 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider mb-3">
          <Clock size={14} /> CLT Arts. 59, 66 e 73
        </div>
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Horas Extras e <span className="text-orange-600">DSR {ACTIVE_YEAR}</span>
        </h1>
        <p className="fluid-subtitle text-slate-600 mt-3 max-w-2xl">
          Calcule uma estimativa do valor da sua hora trabalhada, adicionais de 50%, 100%, adicional noturno (52m30s), DSR e os reflexos no 13º, férias e FGTS.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-10 items-start">
        <section className="lg:col-span-5 calc-shell-card glass-card p-5 sm:p-8 rounded-[2rem] border-none shadow-2xl">
          <div className="mb-6">
            <h2 className="text-xl font-black text-slate-800">Jornada e Horas Trabalhadas</h2>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Padrão {ACTIVE_YEAR}</p>
          </div>

          <form onSubmit={handleCalc} className="space-y-5">
            <InputGroup
              label="Salário Base Mensal (R$)"
              value={data.grossSalary}
              onChange={(v) => setData({ ...data, grossSalary: Math.max(0, Number(v)) })}
              required
            />

            <PresetChips
              title="Sugestões de Salário"
              accent="orange"
              items={OVERTIME_PRESETS.map((preset) => ({
                label: preset.label,
                active: data.grossSalary === preset.value,
                onClick: () => setData({ ...data, grossSalary: preset.value }),
              }))}
            />

            <PresetChips
              title="Cenários Rápidos de Jornada"
              accent="orange"
              items={[
                {
                  label: '10h Extras 50%',
                  active: data.hours50 === 10 && data.hours100 === 0 && data.hoursNight === 0,
                  onClick: () => setData({ ...data, hours50: 10, hours100: 0, hoursNight: 0 }),
                },
                {
                  label: '20h 50% + 8h 100%',
                  active: data.hours50 === 20 && data.hours100 === 8,
                  onClick: () => setData({ ...data, hours50: 20, hours100: 8, hoursNight: 0 }),
                },
                {
                  label: '40h Adicional Noturno',
                  active: data.hoursNight === 40,
                  onClick: () => setData({ ...data, hours50: 0, hours100: 0, hoursNight: 40 }),
                },
              ]}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ot-workload" className="block text-xs font-black text-slate-500 uppercase tracking-[0.1em] mb-2 ml-1">
                  Divisor Mensal
                </label>
                <select
                  id="ot-workload"
                  value={data.workload}
                  onChange={(e) => setData({ ...data, workload: Number(e.target.value) })}
                  className="w-full p-3.5 border border-slate-200 rounded-2xl bg-white font-bold text-slate-700 text-sm outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value={220}>220h (44h/sem — Padrão CLT)</option>
                  <option value={200}>200h (40h/sem)</option>
                  <option value={180}>180h (36h/sem / 6h dia)</option>
                  <option value={150}>150h (30h/sem)</option>
                </select>
              </div>
              <InputGroup
                label="Dependentes (IRRF)"
                value={data.dependents}
                onChange={(v) => setData({ ...data, dependents: Math.max(0, Math.floor(Number(v))) })}
                isSmall
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <InputGroup label="Horas Extras 50%" value={data.hours50} onChange={(v) => setData({ ...data, hours50: Math.max(0, Number(v)) })} isSmall />
              <InputGroup label="Horas Extras 100%" value={data.hours100} onChange={(v) => setData({ ...data, hours100: Math.max(0, Number(v)) })} isSmall />
              <InputGroup label="Noturno 20% (h)" value={data.hoursNight} onChange={(v) => setData({ ...data, hoursNight: Math.max(0, Number(v)) })} isSmall />
              <InputGroup label="Sobreaviso 1/3 (h)" value={data.hoursStandby} onChange={(v) => setData({ ...data, hoursStandby: Math.max(0, Number(v)) })} isSmall />
              <div className="col-span-2">
                <InputGroup label="Interjornada 50% (Supressão intervalo - h)" value={data.hoursInterjornada} onChange={(v) => setData({ ...data, hoursInterjornada: Math.max(0, Number(v)) })} isSmall />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-orange-50/60 border border-orange-100 space-y-3">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={data.applyNightHourReduction}
                  onChange={(e) => setData({ ...data, applyNightHourReduction: e.target.checked })}
                  className="h-4 w-4 accent-orange-600 rounded"
                />
                <span className="text-xs font-bold text-slate-700">Hora noturna reduzida (52m30s — Art. 73 §1º CLT)</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={data.includeDsr}
                  onChange={(e) => setData({ ...data, includeDsr: e.target.checked })}
                  className="h-4 w-4 accent-orange-600 rounded"
                />
                <span className="text-xs font-bold text-slate-700">Calcular {dsrProportionalLabel(data.restDays, data.businessDays)}</span>
              </label>

              {data.includeDsr && (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <InputGroup
                    label="Dias Úteis no Mês"
                    value={data.businessDays}
                    onChange={(v) => setData({ ...data, businessDays: Math.max(1, Math.floor(Number(v) || 25)) })}
                    isSmall
                  />
                  <InputGroup
                    label="Domingos e Feriados"
                    value={data.restDays}
                    onChange={(v) => setData({ ...data, restDays: Math.max(0, Math.floor(Number(v))) })}
                    isSmall
                  />
                </div>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeAlimony}
                  onChange={(e) => setIncludeAlimony(e.target.checked)}
                  className="h-4 w-4 accent-orange-600 rounded"
                />
                <span className="text-xs font-bold text-slate-700">Descontar Pensão Alimentícia sobre Extras</span>
              </label>
              {includeAlimony && (
                <div className="animate-fade-in">
                  <InputGroup
                    label="Valor da Pensão sobre Extras (R$)"
                    value={alimonyAmount}
                    onChange={(v) => setAlimonyAmount(Math.max(0, Number(v)))}
                    isCurrency
                    isSmall
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full touch-target bg-gradient-to-r from-orange-700 to-amber-700 hover:from-orange-800 hover:to-amber-800 text-white font-bold py-4 rounded-2xl shadow-xl shadow-orange-500/20 transition-all text-base sm:text-lg"
            >
              Calcular Horas Extras
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 min-w-0 space-y-6" ref={resultsRef} aria-live="polite">
          {result ? (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-gradient-to-br from-orange-800 to-amber-800 text-white p-6 sm:p-8 rounded-[2rem] shadow-2xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] bg-white/15 px-3 py-1 rounded-full">
                      Líquido Extra no Bolso
                    </span>
                    <p className="fluid-metric font-black mt-3 tracking-tight">{formatCurrency(netExtrasWithAlimony)}</p>
                    <p className="text-xs text-orange-100 mt-1">
                      Bruto das extras + DSR: <strong>{formatCurrency(result.totalGrossExtras)}</strong>
                    </p>
                  </div>
                  <div className="bg-white/10 p-4 rounded-2xl border border-white/15 space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-orange-100">Salário-Hora Normal:</span>
                      <span className="font-black">{formatCurrency(result.hourlyRate)}/h</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-orange-100">Hora Extra 50%:</span>
                      <span className="font-bold">{formatCurrency(result.hourlyRate * 1.5)}/h</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-orange-100">Hora Extra 100%:</span>
                      <span className="font-bold">{formatCurrency(result.hourlyRate * 2)}/h</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <h3 className="font-bold text-slate-800 mb-3 pb-2 border-b border-slate-100">Detalhamento de Verbas e Tributos {ACTIVE_YEAR}</h3>
                <Row label="Horas Extras 50%" value={result.value50} />
                <Row label="Horas Extras 100%" value={result.value100} />
                <Row label={`Adicional Noturno (${result.effectiveNightHours.toFixed(2)}h efetivas)`} value={result.valueNight} />
                <Row label="Sobreaviso (1/3)" value={result.valueStandby} />
                <Row label="Interjornada (50%)" value={result.valueInterjornada} />
                <Row label={dsrProportionalLabel(data.restDays, data.businessDays)} value={result.dsrValue} isPositive />
                <Row label="Subtotal Bruto das Extras" value={result.totalGrossExtras} highlight />
                <Row label={`INSS Adicional (Tabela ${ACTIVE_YEAR})`} value={-result.additionalInss} isNegative />
                <Row label="IRRF Adicional (Lei 15.270)" value={-result.additionalIrpf} isNegative />
                {effectiveAlimony > 0 && <Row label="Pensão Alimentícia sobre Extras" value={-effectiveAlimony} isNegative />}
                <Row label="Ganho Líquido Real no Contracheque" value={netExtrasWithAlimony} highlight isPositive />

                <div className="pt-4 mt-4 border-t border-slate-100">
                  <p className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
                    Reflexos Trabalhistas Gerados no Mês
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                      <span className="text-[10px] font-bold uppercase text-emerald-700 block">FGTS (8%)</span>
                      <span className="text-lg font-black text-emerald-800">{formatCurrency(result.fgtsReflection)}</span>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                      <span className="text-[10px] font-bold uppercase text-blue-700 block">Férias + 1/3</span>
                      <span className="text-lg font-black text-blue-800">{formatCurrency(result.vacationThirdReflection)}</span>
                    </div>
                    <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-100">
                      <span className="text-[10px] font-bold uppercase text-indigo-700 block">13º Salário</span>
                      <span className="text-lg font-black text-indigo-800">{formatCurrency(result.thirteenthReflection)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-3 pt-5">
                  <ShareResultActions
                    summaryText={shareTexts?.summaryText ?? ''}
                    shareUrl={getShareUrl(`/horas-extras?salario=${data.grossSalary}`)}
                  />
                </div>
              </div>

              {aiContext && (
                <React.Suspense fallback={<div className="h-32 bg-slate-50 animate-pulse rounded-2xl border border-slate-100" />}>
                  <AIAdvisor context={aiContext} />
                </React.Suspense>
              )}
            </div>
          ) : (
            <div className="bg-white/70 border border-slate-200/80 rounded-[2rem] p-8 sm:p-10 text-center space-y-3">
              <p className="text-lg font-black text-slate-700">Informe seu salário para calcular o valor estimado da sua hora</p>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Simulamos automaticamente a hora noturna reduzida de 52m30s, o DSR do calendário e os descontos marginais de INSS e IRRF {ACTIVE_YEAR}.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default OvertimeView;
