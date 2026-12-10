import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Coins, Check } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { ThirteenthInput, ExtrasInput, ConsignedInput, AIContext } from '../../types';
import { calculateThirteenth } from '../../services/taxService';
import { ACTIVE_YEAR, MINIMUM_WAGE } from '../../config/taxConstants';
import { getComparativeItems } from '../../data/comparative2026x2027';
import { formatCurrency } from '../../utils/formatters';
import { buildThirteenthShare } from '../../utils/shareSummaries';
import { getSavedSalary } from '../../utils/localSalary';
import { getShareUrl } from '../../utils/siteUrl';
import { InputGroup, ExtrasSection, PresetChips, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import ConsignedSection from '../ConsignedSection';
import Schema from '../Schema';
import AdUnit from '../AdUnit';
import { ADSENSE_SLOTS } from '../../config/adSlots';

const AIAdvisor = React.lazy(() => import('../AIAdvisor'));

const ArrowIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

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

// Leva 2 — W2 (item 7): faixa 2026 × 2027 — as regras do 13º (Lei nº
// 4.090/1962) não mudam; só os parâmetros (salário mínimo, teto do INSS)
// mudam na projeção de 2027. Os valores vêm do comparativo oficial do portal.
const THIRTEENTH_2026_2027 = getComparativeItems(['ferias-13-rescisao', 'salario-minimo', 'inss']);

const ThirteenthView: React.FC = () => {
  const resultsRef = useRef<HTMLDivElement>(null);

  const thirteenthSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: `Calculadora de 13º Salário ${ACTIVE_YEAR}`,
        operatingSystem: 'Web',
        applicationCategory: 'FinanceApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
        description: `Calcule as parcelas do décimo terceiro salário ${ACTIVE_YEAR} com descontos estimados de INSS e IRRF (Lei nº 15.270/2025).`,
      },
    ],
  };

  const [includeAlimony, setIncludeAlimony] = useState(false);
  const [alimonyAmount, setAlimonyAmount] = useState<number>(0);

  const [data, setData] = useState<ThirteenthInput>({
    grossSalary: getSavedSalary(),
    monthsWorked: 12,
    isApprentice: false,
    includeDependents: false,
    dependents: 0,
    includeExtras: false,
    extras: initialExtras,
    includeConsigned: false,
    consigned: initialConsigned,
  });

  const effectiveAlimony = includeAlimony ? Math.max(0, alimonyAmount) : 0;

  // A pensão entra na base do IRRF do 13º no serviço (Fase 3 — M9) e
  // continua sendo descontada do líquido exibido.
  const result = useMemo(
    () => (data.grossSalary > 0 ? calculateThirteenth({ ...data, alimony: effectiveAlimony }) : null),
    [data, effectiveAlimony]
  );

  const parcel2NetWithAlimony = result ? Math.max(0, result.parcel2.finalValue - effectiveAlimony) : 0;
  const totalNetWithAlimony = result ? Math.max(0, result.finalTotalNet - effectiveAlimony) : 0;

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Textos de compartilhamento (Copiar Resumo / WhatsApp): inclui a 2ª
  // parcela líquida (headline da tela), a pensão no inline e o consignado
  // da 2ª parcela (H7, M2).
  const shareTexts = useMemo(
    () => (result ? buildThirteenthShare(result, effectiveAlimony) : null),
    [result, effectiveAlimony],
  );

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    if (!result || !shareTexts) {
      clearSimulation();
      return;
    }
    registerSimulation({
      title: `13º Salário ${ACTIVE_YEAR}`,
      gross: result.totalGross,
      inss: result.parcel2.inss,
      irrf: result.parcel2.irpf,
      net: totalNetWithAlimony,
      rows: shareTexts.rows,
      downloadPdf: () => import('../../utils/pdfGenerator').then((mod) => mod.generateThirteenthPdf({ ...result, alimonyDiscount: effectiveAlimony })),
    });
    return () => clearSimulation();
  }, [result, shareTexts, totalNetWithAlimony, effectiveAlimony, registerSimulation, clearSimulation]);

  const handleCalc = (e: React.FormEvent) => {
    e.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const getAIContext = (): AIContext | null => {
    if (!result) return null;
    return {
      type: 'thirteenth',
      gross: result.totalGross,
      net: result.finalTotalNet,
      discounts: result.parcel2.inss + result.parcel2.irpf + result.parcel2.consignedDiscount,
      inss: result.parcel2.inss,
      monthsWorked: data.monthsWorked,
    };
  };

  return (
    <div className="calc-shell w-full pb-12">
      <Helmet>
        <title>{`Calculadora de 13º Salário ${ACTIVE_YEAR} | Simule Suas Parcelas`}</title>
        <meta
          name="description"
          content={`Calcule seu décimo terceiro salário para ${ACTIVE_YEAR}. Simule a 1ª e 2ª parcela com descontos de INSS e IRPF atualizados (isenção até R$ 5.000). Grátis e preciso.`}
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/decimo-terceiro" />
      </Helmet>

      <Schema data={thirteenthSchema} />

      <header className="mb-8 lg:mb-12">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider mb-3">
          <Coins size={14} /> LEI Nº 4.090/1962 • 1ª E 2ª PARCELA
        </span>
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Décimo Terceiro <span className="text-blue-600">{ACTIVE_YEAR}</span>
        </h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-2xl">
          Simule a Gratificação Natalina {ACTIVE_YEAR} com o cálculo exato das parcelas e descontos de fim de ano.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-6 xl:gap-10 items-start w-full relative">
        <section className="w-full lg:w-5/12 calc-shell-card glass-card p-5 sm:p-8 rounded-[2rem] relative z-10 animate-fade-in-up border-none shadow-2xl">
          <div className="mb-8 pl-1">
            <h2 className="text-xl font-black text-slate-800">Configurar Gratificação</h2>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Base {ACTIVE_YEAR}</p>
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
            </div>

            <div className="space-y-2.5">
              <InputGroup
                label="Meses Trabalhados no Ano (1 a 12)"
                value={data.monthsWorked}
                onChange={(v) => setData({ ...data, monthsWorked: Math.min(12, Math.max(1, Math.floor(Number(v) || 1))) })}
                isSmall
              />
              <PresetChips
                title="Meses Trabalhados"
                items={[3, 6, 9, 12].map((m) => ({
                  label: `${m} meses`,
                  active: data.monthsWorked === m,
                  onClick: () => setData({ ...data, monthsWorked: m }),
                }))}
              />
            </div>

            {/* Jovem Aprendiz (FGTS 2% — Lei nº 8.036/1990, art. 15) */}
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
                  O 13º do aprendiz é proporcional (1/12 por mês trabalhado, fração de 15 dias ou mais), como o de
                  qualquer empregado. O depósito do FGTS sobre o 13º é de 2% (Lei nº 8.036/1990, art. 15), e não há
                  desconto de FGTS no salário. O 13º não é devido em caso de dispensa por justa causa.
                </p>
              )}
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

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeAlimony}
                  onChange={(e) => setIncludeAlimony(e.target.checked)}
                  className="h-4 w-4 accent-blue-600 rounded"
                />
                <span className="text-sm font-bold text-slate-700">Descontar Pensão Alimentícia no 13º</span>
              </label>
              {includeAlimony && (
                <div className="animate-fade-in">
                  <InputGroup
                    label="Valor da Pensão no 13º (R$)"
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
              className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold py-4 rounded-xl shadow-lg transition-all mt-2 active:scale-[0.98] text-lg"
            >
              Simular Parcelas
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
              key="in-content-empty-thirteenth"
              slotId={ADSENSE_SLOTS.inContent}
              format="horizontal"
              placement="in-content"
            />
          )}
          {result && (
            <div ref={resultsRef} className="space-y-6 animate-fade-in scroll-mt-6 min-w-0" aria-live="polite">
              <h3 className="font-bold text-slate-700 md:text-lg">Fluxo de Recebimento</h3>

              <div className="bg-emerald-50 border border-emerald-100 p-5 sm:p-6 rounded-2xl relative overflow-hidden shadow-sm min-w-0">
                <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-2 mb-2">
                  <div className="min-w-0">
                    <p className="text-emerald-700 text-xs font-bold uppercase tracking-wider">1ª Parcela (Nov)</p>
                    <p className="fluid-metric font-extrabold text-emerald-800 mt-1 tabular-nums break-words">{formatCurrency(result.parcel1.value)}</p>
                  </div>
                  <span className="bg-emerald-200 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full w-fit shrink-0">SEM DESCONTOS</span>
                </div>
              </div>

              <div className="flex justify-center -my-2 opacity-30 text-slate-500 rotate-90 md:rotate-0">
                <ArrowIcon />
              </div>

              <div className="bg-white border border-slate-200 p-5 sm:p-6 rounded-2xl shadow-sm min-w-0 overflow-hidden">
                <div className="flex justify-between items-end mb-4">
                  <div className="min-w-0">
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">2ª Parcela (Dez) - Líquida</p>
                    <p className="fluid-metric font-extrabold text-slate-800 mt-1 tabular-nums break-words">{formatCurrency(parcel2NetWithAlimony)}</p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100">
                  <Row label="13º Salário Bruto Total" value={result.totalGross} />
                  {result.extrasBreakdown.total > 0 && (
                    <Row label="Média de Extras (inclusa na base acima)" value={result.extrasBreakdown.total} informational />
                  )}

                  <div className="my-2 border-t border-slate-50"></div>

                  <Row label="INSS" value={-result.parcel2.inss} />
                  <Row label="IRPF" value={-result.parcel2.irpf} />
                  <Row label="Desc. Adiantamento (1ª Parcela)" value={-result.parcel2.discountAdvance} />
                  {effectiveAlimony > 0 && <Row label="Pensão Alimentícia" value={-effectiveAlimony} isNegative />}
                  {result.parcel2.consignedDiscount > 0 && <Row label="Empréstimo Consignado" value={-result.parcel2.consignedDiscount} highlight />}
                </div>
              </div>

              <div className="mt-6 bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-5 sm:p-7 rounded-2xl shadow-xl border-t-4 border-blue-400 flex flex-col items-center justify-center min-w-0 overflow-hidden">
                <p className="text-blue-200 text-xs font-bold uppercase tracking-widest text-center mb-1">Total Líquido (Soma das Parcelas)</p>
                <p className="fluid-metric font-black text-center tracking-tight drop-shadow-sm tabular-nums break-words">
                  {formatCurrency(totalNetWithAlimony)}
                </p>
              </div>

              <div className="flex flex-col items-center gap-3 mt-6">
                <ShareResultActions
                  summaryText={shareTexts?.summaryText ?? ''}
                  shareUrl={getShareUrl(`/decimo-terceiro?salario=${data.grossSalary}`)}
                />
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
          Guia Completo do 13º Salário CLT ({ACTIVE_YEAR}): Parcelas, Prazos e Descontos
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
            <h3 className="font-black text-slate-800">1. Primeira Parcela (prazo até 30 de Novembro)</h3>
            <p>
              Corresponde a <strong>50% do salário bruto proporcional</strong> aos meses trabalhados no ano, sem
              nenhum desconto de INSS ou Imposto de Renda. Em {ACTIVE_YEAR}, o prazo legal da 1ª parcela (30/11) já foi encerrado; também pode ser adiantada junto com as férias.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
            <h3 className="font-black text-slate-800">2. Segunda Parcela (vence até 20 de Dezembro)</h3>
            <p>
              Paga a outra metade até <strong>20 de dezembro</strong>, com os descontos integrais de <strong>INSS e IRRF</strong> calculados
              sobre o valor total do 13º salário (tributação exclusiva na fonte).
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
            <h3 className="font-black text-slate-800">3. Regra dos 15 Dias no Mês</h3>
            <p>
              Cada mês em que o trabalhador atuou por <strong>15 dias ou mais</strong> conta como 1/12 avos
              completo no cálculo do 13º salário proporcional.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
            <h3 className="font-black text-slate-800">4. Médias de Horas Extras e Comissões</h3>
            <p>
              Horas extras habituais, adicional noturno, periculosidade, insalubridade e comissões integram a
              base de cálculo do 13º salário pela média anual.
            </p>
          </div>
        </div>

        {/* Leva 2 — W2 (item 7): faixa 2026 × 2027. */}
        <div className="p-5 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-3">
          <h3 className="font-black text-slate-800">5. 13º salário em 2026 × 2027: o que muda?</h3>
          <p>
            As regras do 13º não mudam: 1/12 por mês com 15 dias ou mais, 1ª parcela sem descontos até 30 de
            novembro e 2ª parcela com INSS e IRRF exclusivo até 20 de dezembro. O que muda são os
            parâmetros — salário mínimo e teto do INSS — e os valores de 2027 abaixo são{' '}
            <strong>projeção</strong> (os oficiais saem em janeiro de 2027).
          </p>
          {THIRTEENTH_2026_2027.map((item) => (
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

export default ThirteenthView;
