import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Briefcase, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { TerminationInput, ExtrasInput, ConsignedInput, AIContext, NoticeStatus, ApprenticeTerminationReason } from '../../types';
import { calculateTermination } from '../../services/taxService';
import { ACTIVE_YEAR, MINIMUM_WAGE } from '../../config/taxConstants';
import { getComparativeItems } from '../../data/comparative2026x2027';
import { formatCurrency } from '../../utils/formatters';
import { buildTerminationShare } from '../../utils/shareSummaries';
import { getSavedSalary } from '../../utils/localSalary';
import { getSalaryShareUrl } from '../../utils/siteUrl';
import { InputGroup, ExtrasSection, PresetChips, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import ConsignedSection from '../ConsignedSection';
import Schema from '../Schema';
import AdUnit from '../AdUnit';
import { ADSENSE_SLOTS } from '../../config/adSlots';
import { buildTerminationComparison, TERMINATION_RIGHTS_MATRIX, TERMINATION_COMPARISON_MOTIVES } from '../../data/terminationComparison';
// Re-exportado para os testes e para o PDF (o comparativo vive em data/).
export { buildTerminationComparison, TERMINATION_RIGHTS_MATRIX, TERMINATION_COMPARISON_MOTIVES, TERMINATION_COMPARISON_REFERENCE } from '../../data/terminationComparison';

const AIAdvisor = React.lazy(() => import('../AIAdvisor'));

const BankIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="21" width="18" height="2" rx="1" />
    <rect x="5" y="3" width="14" height="14" rx="2" />
    <path d="M12 11h.01" />
    <path d="M12 7h.01" />
    <path d="M9 11h.01" />
    <path d="M15 11h.01" />
    <path d="M12 15h.01" />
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
  applyNightHourReduction: true,
};
const initialConsigned: ConsignedInput = {
  monthlyInstallment: 0,
  outstandingBalance: 0,
  hasFgtsWarranty: false,
  fgtsBalance: 0,
};

// Notas por hipótese de extinção do contrato de aprendizagem (CLT,
// art. 433; Lei nº 8.036/1990, arts. 15, 18 §1º e 20). Fontes oficiais
// verificadas na Parte 2 do Programa Jovem Aprendiz (ver relatório em
// ~/workspace/calc-aprendiz/RELATORIO-FINAL.md).
const APPRENTICE_TERMINATION_NOTES: Record<ApprenticeTerminationReason, string> = {
  term_end:
    'Término do contrato (ou aprendiz completa 24 anos): 13º proporcional e férias (vencidas + proporcionais) com 1/3 são devidos; o saldo do FGTS pode ser sacado integralmente (Lei nº 8.036/1990, art. 20, IX). Não há multa de 40%, aviso prévio nem seguro-desemprego — o contrato é por prazo determinado.',
  poor_performance:
    'Desempenho insuficiente ou inadaptação (art. 433, I): exige laudo de avaliação da entidade formadora. 13º proporcional e férias são devidos; não há multa de 40% (leitura predominante), aviso prévio nem seguro-desemprego. O saque do FGTS é divergente: depende do código informado no eSocial — o saldo acima fica retido até a definição; confirme com o empregador ou no app FGTS.',
  serious_offense:
    'Falta disciplinar grave (art. 433, II — condutas do art. 482): 13º proporcional e férias proporcionais NÃO são devidos; só as férias vencidas (com 1/3) e o saldo de salário. Sem multa de 40%, sem saque do FGTS, sem aviso prévio e sem seguro-desemprego.',
  school_absence:
    'Ausência injustificada à escola com perda do ano letivo (art. 433, III): 13º proporcional e férias são devidos; não há multa de 40% (leitura predominante), aviso prévio nem seguro-desemprego. O saque do FGTS é divergente: depende do código informado no eSocial — o saldo acima fica retido até a definição; confirme com o empregador ou no app FGTS.',
  apprentice_request:
    'A pedido do aprendiz (art. 433, IV): 13º proporcional e férias são devidos; não há multa de 40%, saque do FGTS, aviso prévio nem seguro-desemprego. Os arts. 479 e 480 da CLT não se aplicam (art. 433, §2º).',
  dismissal_no_cause:
    'Dispensa sem hipótese legal, antes do prazo: 13º proporcional e férias são devidos; multa de 40% do FGTS + saque integral; indenização do art. 479 CLT (metade da remuneração até o termo, informada acima); seguro-desemprego estimado abaixo, se cumprir os requisitos do MTE. Não há aviso prévio, em regra.',
};


// Leva 2 — W2 (item 7): faixa 2026 × 2027 — as regras da rescisão não
// mudam; só os parâmetros (salário mínimo, teto do INSS, teto do
// seguro-desemprego) mudam na projeção de 2027. Os valores vêm do
// comparativo oficial do portal.
const TERMINATION_2026_2027 = getComparativeItems([
  'ferias-13-rescisao',
  'seguro-desemprego',
  'salario-minimo',
  'inss',
]);

const TerminationView: React.FC = () => {
  const resultsRef = useRef<HTMLDivElement>(null);

  const terminationSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: `Calculadora de Rescisão de Contrato ${ACTIVE_YEAR}`,
        operatingSystem: 'Web',
        applicationCategory: 'FinanceApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
        description: `Simulador completo de rescisão trabalhista ${ACTIVE_YEAR}. Calcule FGTS, aviso prévio, férias (inclusive em dobro Art. 137) e 13º proporcional e Seguro-Desemprego.`,
      },
    ],
  };

  const [includeAlimony, setIncludeAlimony] = useState(false);
  const [alimonyAmount, setAlimonyAmount] = useState<number>(0);

  const [data, setData] = useState<TerminationInput>({
    grossSalary: getSavedSalary(),
    startDate: '',
    endDate: '',
    reason: 'dismissal_no_cause',
    isApprentice: false,
    apprenticeReason: 'term_end',
    monthsRemainingToTerm: 0,
    noticeStatus: 'indemnified',
    hasExpiredVacation: false,
    expiredVacationDouble: false,
    thirteenthAdvancePaid: false,
    includeDependents: false,
    dependents: 0,
    includeExtras: false,
    extras: initialExtras,
    includeConsigned: false,
    consigned: initialConsigned,
    unemploymentRequestNumber: 1,
  });

  const applyContractDurationPreset = (months: number) => {
    const end = new Date();
    const start = new Date(end);
    start.setMonth(start.getMonth() - months);
    const toIso = (d: Date) => d.toISOString().split('T')[0];
    setData((prev) => ({ ...prev, startDate: toIso(start), endDate: toIso(end) }));
  };

  const hasInvertedDates = Boolean(data.startDate && data.endDate && data.startDate > data.endDate);

  // Pensão descontada do líquido exibido (e do PDF / WhatsApp) — mesmo
  // padrão das views de 13º, férias e horas extras. A pensão também entra
  // na base do IRRF do saldo de salário no serviço (Fase 3 — M9).
  const effectiveAlimony = includeAlimony ? Math.max(0, alimonyAmount) : 0;

  const result = useMemo(
    () =>
      data.grossSalary > 0 && data.startDate && data.endDate && !hasInvertedDates
        ? calculateTermination({ ...data, alimony: effectiveAlimony })
        : null,
    [data, hasInvertedDates, effectiveAlimony]
  );

  const finalNetWithAlimony = result ? Math.max(0, result.finalNetTermination - effectiveAlimony) : 0;

  const handleCalc = (e: React.FormEvent) => {
    e.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const aiContext: AIContext | null = useMemo(() => {
    if (!result) return null;
    return {
      type: 'termination' as const,
      gross: result.totalGross,
      net: result.finalNetTermination,
      discounts: result.totalDiscounts + result.consignedDiscount,
      inss: result.discountInss,
      terminationReason: data.isApprentice ? (data.apprenticeReason ?? 'term_end') : data.reason,
    };
  }, [result, data.reason, data.isApprentice, data.apprenticeReason]);

  const fgtsFineLabel =
    result && result.fgtsFineRate > 0
      ? `Multa Rescisória (${Math.round(result.fgtsFineRate * 100)}%)`
      : 'Multa Rescisória (Não aplicável)';

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Textos de compartilhamento (Copiar Resumo / WhatsApp): rows + summaryText
  // montados pelo builder puro — inclui líquido TRCT, aviso prévio, FGTS a
  // sacar, seguro-desemprego, pensão e consignado/quitação (H6, H7, M2) e a
  // data do desligamento em pt-BR (Fase 4/I12).
  const shareTexts = useMemo(
    () => (result ? buildTerminationShare(result, effectiveAlimony, data.endDate) : null),
    [result, effectiveAlimony, data.endDate],
  );

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    if (!result || !shareTexts) {
      clearSimulation();
      return;
    }
    registerSimulation({
      title: `Rescisão CLT ${ACTIVE_YEAR}`,
      gross: result.totalGross,
      inss: result.discountInss,
      irrf: result.discountIr,
      net: finalNetWithAlimony,
      rows: shareTexts.rows,
      downloadPdf: () => import('../../utils/pdfGenerator').then((mod) => mod.generateTerminationPdf({ ...result, alimonyDiscount: effectiveAlimony })),
    });
    return () => clearSimulation();
  }, [result, shareTexts, finalNetWithAlimony, effectiveAlimony, registerSimulation, clearSimulation]);

  const fgtsCardSubtitle = !result
    ? ''
    : data.isApprentice
      ? data.apprenticeReason === 'term_end'
        ? 'Saque 100% (término do contrato — art. 20, IX)'
        : data.apprenticeReason === 'dismissal_no_cause'
          ? 'Saque 100% + Multa de 40%'
          : data.apprenticeReason === 'poor_performance' || data.apprenticeReason === 'school_absence'
            ? 'Saque divergente — ver nota abaixo'
            : 'Saldo retido na conta FGTS (sem saque nesta modalidade)'
      : result.canWithdrawFgts
        ? result.fgtsWithdrawRate < 1
          ? `Saque de ${Math.round(result.fgtsWithdrawRate * 100)}% (Acordo Art. 484-A CLT)`
          : 'Saque 100% + Multa de 40%'
        : 'Saldo retido na conta FGTS (sem saque nesta modalidade)';

  // Leva 2 — W2 (item 4): comparativo por motivo — tabela estática,
  // sempre visível, calculada pelo motor sobre o caso de referência.
  const terminationComparison = useMemo(() => buildTerminationComparison(), []);

  return (
    <div className="calc-shell w-full pb-8">
      <Helmet>
        <title>{`Calculadora de Rescisão CLT ${ACTIVE_YEAR} | FGTS e Multa 40%`}</title>
        <meta
          name="description"
          content={`Simulador de Rescisão ${ACTIVE_YEAR} (TRCT). Calcule saldo de salário, aviso prévio, férias proporcionais e em dobro, multa de 40% do FGTS e Seguro-Desemprego.`}
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/rescisao" />
      </Helmet>

      <Schema data={terminationSchema} />

      <header className="mb-8 lg:mb-12">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider mb-3">
          <Briefcase size={14} /> CLT ART. 477 E MULTA FGTS
        </span>
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Rescisão de <span className="text-blue-600">Contrato {ACTIVE_YEAR}</span>
        </h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-2xl">
          Simulação completa de valores para desligamento trabalhista com base nas regras e tabelas de {ACTIVE_YEAR}.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-6 xl:gap-10 items-start w-full relative">
        <section className="w-full lg:w-5/12 calc-shell-card glass-card p-5 sm:p-8 rounded-[2rem] relative z-10 animate-fade-in-up border-none shadow-2xl">
          <div className="mb-8 pl-1">
            <h2 className="text-xl font-black text-slate-800">Dados do Contrato</h2>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Simulação Rescisória</p>
          </div>

          <form onSubmit={handleCalc} className="space-y-5">
            <div className="space-y-2.5">
              <InputGroup
                label="Último Salário Bruto"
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="startDate" className="block text-xs font-bold text-slate-500 mb-1">
                  Data Admissão
                </label>
                <input
                  id="startDate"
                  type="date"
                  value={data.startDate}
                  onChange={(e) => setData({ ...data, startDate: e.target.value })}
                  className="w-full p-3 border rounded-lg text-slate-700 bg-slate-50 outline-none"
                  required
                />
              </div>
              <div>
                <label htmlFor="endDate" className="block text-xs font-bold text-slate-500 mb-1">
                  Data Saída
                </label>
                <input
                  id="endDate"
                  type="date"
                  value={data.endDate}
                  onChange={(e) => {
                    const newDate = e.target.value;
                    let newThirteenthPaid = data.thirteenthAdvancePaid;

                    if (newDate) {
                      const end = new Date(newDate + 'T12:00:00');
                      const month = end.getMonth();
                      if (month === 11) newThirteenthPaid = true;
                      else if (month === 0) newThirteenthPaid = false;
                    }

                    setData({ ...data, endDate: newDate, thirteenthAdvancePaid: newThirteenthPaid });
                  }}
                  className="w-full p-3 border rounded-lg text-slate-700 bg-slate-50 outline-none"
                  required
                />
              </div>
            </div>

            <PresetChips
              title="Preenchimento Rápido de Tempo de Casa"
              items={[
                { label: '6 meses', onClick: () => applyContractDurationPreset(6) },
                { label: '1 ano', onClick: () => applyContractDurationPreset(12) },
                { label: '2 anos', onClick: () => applyContractDurationPreset(24) },
                { label: '5 anos', onClick: () => applyContractDurationPreset(60) },
              ]}
            />

            {hasInvertedDates && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700">
                A data de saída não pode ser anterior à data de admissão.
              </div>
            )}

            {/* Jovem Aprendiz (FGTS 2% — Lei nº 8.036/1990, art. 15; extinção
                pelas hipóteses do art. 433 da CLT) */}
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
                  Contrato de aprendizagem (CLT, arts. 428 a 433): o depósito do FGTS é de 2% (Lei nº 8.036/1990,
                  art. 15). Escolha abaixo a hipótese de extinção do contrato — multa, saque do FGTS, aviso prévio,
                  indenização do art. 479 e seguro-desemprego seguem as regras do aprendiz.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="terminationReason" className="block text-xs font-bold text-slate-500 mb-1">
                Motivo do Desligamento
              </label>
              <select
                id="terminationReason"
                value={data.isApprentice ? (data.apprenticeReason ?? 'term_end') : data.reason}
                onChange={(e) => {
                  if (data.isApprentice) {
                    setData({ ...data, apprenticeReason: e.target.value as ApprenticeTerminationReason });
                    return;
                  }
                  const r = e.target.value as TerminationInput['reason'];
                  let ns = data.noticeStatus;
                  if (r === 'dismissal_no_cause') ns = 'indemnified';
                  if (r === 'resignation') ns = 'worked';
                  if (r === 'dismissal_cause') ns = 'worked';
                  if (r === 'agreement') ns = 'indemnified';
                  setData({ ...data, reason: r, noticeStatus: ns });
                }}
                className="w-full p-3 border rounded-xl bg-slate-50 font-medium text-slate-700 outline-none"
              >
                {data.isApprentice ? (
                  <>
                    <option value="term_end">Término do contrato / aprendiz completa 24 anos</option>
                    <option value="poor_performance">Desempenho insuficiente ou inadaptação (art. 433, I)</option>
                    <option value="serious_offense">Falta disciplinar grave (art. 433, II)</option>
                    <option value="school_absence">Ausência injustificada à escola com perda do ano (art. 433, III)</option>
                    <option value="apprentice_request">A pedido do aprendiz (art. 433, IV)</option>
                    <option value="dismissal_no_cause">Dispensa sem hipótese legal (antes do prazo)</option>
                  </>
                ) : (
                  <>
                    <option value="dismissal_no_cause">Demissão sem Justa Causa</option>
                    <option value="dismissal_cause">Demissão por Justa Causa</option>
                    <option value="resignation">Pedido de Demissão</option>
                    <option value="agreement">Acordo Comum (Art. 484-A)</option>
                  </>
                )}
              </select>
            </div>

            {((!data.isApprentice && data.reason === 'dismissal_no_cause') ||
              (data.isApprentice && data.apprenticeReason === 'dismissal_no_cause')) && (
              <div>
                <label htmlFor="terminationUnemploymentReq" className="block text-xs font-bold text-slate-500 mb-1">
                  Histórico Seguro-Desemprego (MTE — 3 a 5 parcelas)
                </label>
                <select
                  id="terminationUnemploymentReq"
                  value={data.unemploymentRequestNumber ?? 1}
                  onChange={(e) =>
                    setData({ ...data, unemploymentRequestNumber: Number(e.target.value) as 1 | 2 | 3 })
                  }
                  className="w-full p-3 border rounded-xl bg-slate-50 font-medium text-slate-700 text-sm outline-none"
                >
                  <option value={1}>1ª Solicitação (mín. 12 meses nos últimos 18m)</option>
                  <option value={2}>2ª Solicitação (mín. 9 meses nos últimos 12m)</option>
                  <option value={3}>3ª+ Solicitação (mín. 6 meses imediatamente anteriores)</option>
                </select>
              </div>
            )}

            {((!data.isApprentice && (data.reason === 'dismissal_no_cause' || data.reason === 'agreement')) ||
              (data.isApprentice && data.apprenticeReason === 'dismissal_no_cause')) && (
              <div className="space-y-1">
                <InputGroup
                  label={`Saldo Base do FGTS para Multa (${data.isApprentice ? '40%' : data.reason === 'agreement' ? '20%' : '40%'}) — Opcional`}
                  value={data.fgtsBalanceOverride ?? 0}
                  onChange={(v) =>
                    setData({
                      ...data,
                      // Fase 3 — H6: o campo alimenta o fgtsBalanceOverride
                      // lido pelo serviço. O consigned.fgtsBalance continua
                      // exclusivo da garantia do consignado (10%).
                      fgtsBalanceOverride: Math.max(0, Number(v)),
                    })
                  }
                  isCurrency
                  placeholder="0,00"
                />
                <p className="text-[11px] text-slate-500 px-1">
                  Se deixar R$ 0,00, o simulador estima o saldo pelo tempo de casa ({data.isApprentice ? '2%/mês' : '8%/mês'}). Informe o saldo real do app FGTS para cálculo mais fiel da multa.
                </p>
              </div>
            )}

            {data.isApprentice && data.apprenticeReason === 'dismissal_no_cause' && (
              <div className="space-y-1">
                <InputGroup
                  label="Meses restantes até o termo do contrato"
                  value={data.monthsRemainingToTerm ?? 0}
                  onChange={(v) => setData({ ...data, monthsRemainingToTerm: Math.max(0, Math.floor(Number(v) || 0)) })}
                  placeholder="0"
                />
                <p className="text-[11px] text-slate-500 px-1">
                  A indenização do art. 479 CLT é metade da remuneração por cada mês restante até o fim do contrato.
                </p>
              </div>
            )}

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

            {!data.isApprentice && data.reason !== 'dismissal_cause' && (
              <div>
                <label htmlFor="noticeStatus" className="block text-xs font-bold text-slate-500 mb-1">
                  Aviso Prévio
                </label>
                <select
                  id="noticeStatus"
                  value={data.noticeStatus}
                  onChange={(e) => setData({ ...data, noticeStatus: e.target.value as NoticeStatus })}
                  className="w-full p-3 border rounded-xl bg-slate-50 font-medium text-slate-700 outline-none"
                >
                  {data.reason === 'dismissal_no_cause' && (
                    <>
                      <option value="indemnified">Indenizado</option>
                      <option value="worked">Trabalhado</option>
                    </>
                  )}
                  {data.reason === 'resignation' && (
                    <>
                      <option value="worked">Trabalhado</option>
                      <option value="not_fulfilled">Não Cumprido (Desconto)</option>
                      <option value="waived">Dispensado</option>
                    </>
                  )}
                  {data.reason === 'agreement' && (
                    <>
                      <option value="indemnified">Indenizado (50%)</option>
                      <option value="worked">Trabalhado</option>
                    </>
                  )}
                </select>
              </div>
            )}

            <ExtrasSection
              isActive={data.includeExtras}
              onToggle={(v) => setData({ ...data, includeExtras: v })}
              data={data.extras}
              onChange={(d) => setData({ ...data, extras: d })}
              labelOverride="Incluir Extras / Base"
            />

            <ConsignedSection
              isActive={data.includeConsigned}
              onToggle={(v) => setData({ ...data, includeConsigned: v })}
              data={data.consigned}
              onChange={(d) => setData({ ...data, consigned: d })}
              isTermination
            />

            <div className="flex flex-col gap-2">
              <div className={`p-4 rounded-xl border transition-all ${data.hasExpiredVacation ? 'bg-amber-50 border-amber-200' : 'bg-slate-50 border-transparent'}`}>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.hasExpiredVacation}
                    onChange={(e) =>
                      setData({
                        ...data,
                        hasExpiredVacation: e.target.checked,
                        expiredVacationCount: e.target.checked ? 1 : 0,
                        expiredVacationDouble: e.target.checked ? data.expiredVacationDouble : false,
                      })
                    }
                    className="h-5 w-5 accent-amber-600 rounded"
                  />
                  <span className="text-sm font-semibold text-slate-700">Possui Férias Vencidas?</span>
                </label>
                {data.hasExpiredVacation && (
                  <div className="mt-3 space-y-3 animate-fade-in pl-8">
                    <div>
                      <label htmlFor="expiredVacationCount" className="block text-xs font-bold text-amber-800 mb-1">
                        Quantas vencidas?
                      </label>
                      <input
                        id="expiredVacationCount"
                        type="number"
                        min="1"
                        max="5"
                        value={data.expiredVacationCount || 1}
                        onChange={(e) => setData({ ...data, expiredVacationCount: Math.max(1, Math.min(5, Number(e.target.value))) })}
                        className="w-24 p-2 text-sm border border-amber-300 rounded-lg text-amber-900 bg-white outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(data.expiredVacationDouble)}
                        onChange={(e) => setData({ ...data, expiredVacationDouble: e.target.checked })}
                        className="h-4 w-4 accent-amber-600 rounded"
                      />
                      <span className="text-xs font-bold text-amber-900">Pagamento em dobro (Art. 137 CLT)</span>
                    </label>
                  </div>
                )}
              </div>

              {data.reason !== 'dismissal_cause' && (
                <label className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border transition-colors ${data.thirteenthAdvancePaid ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-transparent'}`}>
                  <input
                    type="checkbox"
                    checked={data.thirteenthAdvancePaid}
                    onChange={(e) => setData({ ...data, thirteenthAdvancePaid: e.target.checked })}
                    className="h-5 w-5 accent-blue-600 rounded"
                  />
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-slate-700">1ª Parcela do 13º já paga?</span>
                  </div>
                </label>
              )}

              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2.5">
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeAlimony}
                    onChange={(e) => setIncludeAlimony(e.target.checked)}
                    className="h-4 w-4 accent-blue-600 rounded"
                  />
                  <span className="text-sm font-semibold text-slate-700">Descontar Pensão Alimentícia na Rescisão</span>
                </label>
                {includeAlimony && (
                  <div className="animate-fade-in">
                    <InputGroup
                      label="Valor da Pensão na Rescisão (R$)"
                      value={alimonyAmount}
                      onChange={(v) => setAlimonyAmount(Math.max(0, Number(v)))}
                      isCurrency
                      isSmall
                    />
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-500/20 transition-all transform active:scale-[0.98] text-lg mt-4"
            >
              Simular Rescisão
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
              key="in-content-empty-termination"
              slotId={ADSENSE_SLOTS.inContent}
              format="horizontal"
              placement="in-content"
            />
          )}
          {result && (
            <div ref={resultsRef} className="space-y-6 animate-fade-in scroll-mt-6" aria-live="polite">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className={`p-5 sm:p-7 rounded-[2rem] border shadow-2xl backdrop-blur-xl flex flex-col justify-between transition-all animate-scale-in duration-500 min-w-0 overflow-hidden ${finalNetWithAlimony === 0 ? 'bg-slate-900 text-white' : 'bg-gradient-to-br from-slate-800 to-slate-950 text-white'}`}>
                  <p className={`${finalNetWithAlimony === 0 ? 'text-slate-400' : 'text-blue-100/70'} text-[10px] font-black uppercase tracking-[0.2em] mb-3`}>
                    Líquido Rescisório (TRCT)
                  </p>
                  <p className="fluid-metric font-black tracking-tight tabular-nums break-words">
                    {formatCurrency(finalNetWithAlimony)}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-4 leading-relaxed">
                    {finalNetWithAlimony === 0 ? 'Deduções superiores aos ganhos (Zerado)' : 'Valor aproximado a ser creditado em conta.'}
                  </p>
                </div>

                <div className={`p-5 sm:p-7 rounded-[2rem] shadow-2xl flex flex-col justify-between transition-all animate-scale-in duration-500 min-w-0 overflow-hidden ${result.canWithdrawFgts ? 'bg-gradient-to-br from-emerald-600 to-emerald-800 text-white shadow-emerald-500/20' : 'bg-slate-100 text-slate-700 border border-slate-200'}`}>
                  <p className={`${result.canWithdrawFgts ? 'text-emerald-100/70' : 'text-slate-500'} text-[10px] font-black uppercase tracking-[0.2em] mb-3`}>
                    Líquido FGTS a Sacar
                  </p>
                  <p className="fluid-metric font-black tracking-tight tabular-nums break-words">{formatCurrency(result.finalFgtsToWithdraw)}</p>
                  <div className="flex justify-between items-center mt-4">
                    <p className={`text-[10px] ${result.canWithdrawFgts ? 'text-emerald-200' : 'text-slate-500'}`}>{fgtsCardSubtitle}</p>
                  </div>
                </div>
              </div>

              {result.unemploymentEstimate && (
                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <span className="text-[10px] font-black uppercase tracking-widest text-blue-700">
                      Estimativa Seguro-Desemprego {ACTIVE_YEAR} ({result.unemploymentEstimate.requestNumber}ª{result.unemploymentEstimate.requestNumber === 3 ? '+' : ''} Solicitação MTE)
                    </span>
                    <p className="text-sm font-bold text-slate-800 mt-1">
                      {result.unemploymentEstimate.eligible
                        ? `Direito estimado a ${result.unemploymentEstimate.estimatedParcels} parcelas de ${formatCurrency(result.unemploymentEstimate.estimatedInstallment)}`
                        : result.unemploymentEstimate.reasonMessage}
                    </p>
                  </div>
                  <Link
                    to="/seguro-desemprego"
                    className="text-xs font-black text-white bg-blue-600 hover:bg-blue-700 px-4 py-2.5 rounded-xl shrink-0"
                  >
                    Simular Completo →
                  </Link>
                </div>
              )}

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mt-4">
                <h3 className="font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">Detalhamento TRCT</h3>

                <Row label="Saldo de Salário" value={result.balanceSalary} />
                {result.noticeWarning > 0 && <Row label="Aviso Prévio Indenizado (Isento IR/INSS)" value={result.noticeWarning} />}
                {(result.indemnity479 ?? 0) > 0 && (
                  <Row label="Indenização Art. 479 CLT (metade até o termo)" value={result.indemnity479 ?? 0} />
                )}
                <Row label={`Férias Proporcionais (${result.vacationMonths}/12)`} value={result.vacationProportional} />
                {result.vacationExpired > 0 && (
                  <Row label={data.expiredVacationDouble ? 'Férias Vencidas (Em Dobro - Art. 137)' : 'Férias Vencidas'} value={result.vacationExpired} />
                )}
                <Row label="1/3 Férias (Isento IR/INSS)" value={result.vacationThird} />
                <Row label={`13º Proporcional (${result.thirteenthMonths}/12)`} value={result.thirteenthProportional} />

                <div className="my-2 border-t border-slate-50"></div>

                <Row label="INSS (Saldo de Salário + 13º)" value={-result.discountInss} />
                <Row label="IRPF (Saldo de Salário em separado)" value={-result.irBreakdown.salary} />
                {result.irBreakdown.thirteenth > 0 && (
                  <Row label="IRPF (13º Proporcional em separado)" value={-result.irBreakdown.thirteenth} />
                )}

                {result.noticeDeduction > 0 && <Row label="Desconto Aviso Prévio" value={-result.noticeDeduction} />}
                {result.thirteenthAdvanceDeduction > 0 && <Row label="Adiantamento 13º" value={-result.thirteenthAdvanceDeduction} />}
                {effectiveAlimony > 0 && <Row label="Pensão Alimentícia" value={-effectiveAlimony} isNegative />}
                {result.consignedDiscount > 0 && <Row label="Empréstimo Consignado" value={-result.consignedDiscount} highlight />}

                <div className="border-t border-slate-100 my-3"></div>
                <div className="flex justify-between font-bold text-lg text-slate-700">
                  <span>Total Proventos</span>
                  <span className="text-emerald-700">{formatCurrency(result.totalGross)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg text-slate-700">
                  <span>Total Descontos</span>
                  <span className="text-red-600">{formatCurrency(result.totalDiscounts + result.consignedDiscount + effectiveAlimony)}</span>
                </div>
              </div>

              {result.consignedDiscount > 0 && (
                <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 mt-4 space-y-3">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="bg-indigo-600 text-white p-1 rounded">
                      <BankIcon />
                    </div>
                    <h4 className="text-sm font-bold text-indigo-800 uppercase">Fluxo de Quitação do Empréstimo</h4>
                  </div>

                  <div className="space-y-2 text-xs md:text-sm text-indigo-900">
                    <div className="flex justify-between border-b border-indigo-200 pb-1">
                      <span>Dívida Inicial Declarada:</span>
                      <strong>{formatCurrency(result.remainingLoanBalance + result.consignedDiscount + result.totalFgtsDeduction)}</strong>
                    </div>

                    <Row label="1. Abatido na Rescisão (TRCT 35%)" value={-result.consignedDiscount} />

                    {result.totalFgtsDeduction > 0 && (
                      <div className="bg-white/60 p-2 rounded border border-indigo-200 mt-2">
                        <p className="text-[10px] font-bold text-indigo-500 uppercase mb-1">Garantia FGTS Executada</p>
                        {result.warrantyUsed > 0 && <Row label="(-) Uso da Garantia (10%)" value={-result.warrantyUsed} />}
                        {result.fineUsed > 0 && <Row label="(-) Uso da Multa Rescisória" value={-result.fineUsed} />}
                      </div>
                    )}

                    <div className="flex justify-between font-bold text-indigo-700 bg-indigo-100 p-2 rounded mt-2">
                      <span>Saldo Devedor Restante:</span>
                      <span>{formatCurrency(result.remainingLoanBalance)}</span>
                    </div>
                    {result.remainingLoanBalance > 0 && (
                      <p className="text-[10px] text-red-500 text-right mt-1">*O valor restante deverá ser renegociado com o banco.</p>
                    )}
                  </div>
                </div>
              )}

              <div className="bg-[#ecfdf5] p-6 rounded-2xl border border-emerald-200 mt-6 shadow-sm relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex justify-between items-center mb-4 border-b border-emerald-200/60 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="bg-emerald-100 p-1.5 rounded-lg text-emerald-600">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                      </div>
                      <h4 className="font-bold text-emerald-800 text-sm md:text-base">Detalhamento FGTS</h4>
                    </div>
                    <span className="text-[10px] bg-white text-emerald-700 px-3 py-1 rounded-full font-bold border border-emerald-100 shadow-sm">
                      {(data.fgtsBalanceOverride ?? 0) > 0 ? 'Base: Informado' : 'Base: Estimado'}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-emerald-900">
                    <Row label="Saldo de Depósitos (Estimado)" value={result.estimatedFgtsBalance} />
                    <Row label={fgtsFineLabel} value={result.fgtsFine} />

                    <div className="border-t border-emerald-200/60 my-2"></div>

                    <div className="flex justify-between items-center">
                      <span className="text-emerald-700 font-medium">Total em Conta FGTS</span>
                      <span className="font-bold text-emerald-900 text-lg">{formatCurrency(result.totalFgts)}</span>
                    </div>

                    {result.totalFgtsDeduction > 0 && (
                      <div className="bg-red-50/80 p-3 rounded-lg border border-red-100 mt-2 backdrop-blur-sm">
                        <div className="flex justify-between text-red-600 font-medium text-xs md:text-sm">
                          <span>(-) Amortização Empréstimo</span>
                          <span>{formatCurrency(-result.totalFgtsDeduction)}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-center gap-3 mt-8">
                  <ShareResultActions
                    summaryText={shareTexts?.summaryText ?? ''}
                    shareUrl={getSalaryShareUrl('/rescisao', data.grossSalary)}
                  />
                </div>
              </div>

              {data.isApprentice && (
                <div className="bg-teal-50 p-5 rounded-2xl border border-teal-100 mt-4">
                  <h4 className="font-bold text-teal-800 text-sm mb-2">Regras do aprendiz nesta rescisão</h4>
                  <p className="text-xs md:text-sm text-teal-900 leading-relaxed">
                    {APPRENTICE_TERMINATION_NOTES[data.apprenticeReason ?? 'term_end']}
                  </p>
                  <p className="text-xs md:text-sm text-teal-900 leading-relaxed mt-2">
                    O depósito do FGTS do aprendiz é de 2% (Lei nº 8.036/1990, art. 15). O pagamento das verbas
                    rescisórias deve ocorrer em até 10 dias contados do término do contrato (CLT, art. 477, §6º).
                    Se o aprendiz tem menos de 18 anos, a quitação precisa da assistência do responsável legal
                    (CLT, art. 439). Fechamento do estabelecimento, morte do empregador e rescisão indireta têm
                    regras próprias (Portaria MTE nº 3.872/2023, art. 71) e não estão nesta simulação.
                  </p>
                </div>
              )}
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

      {/* Leva 2 — W2 (item 4): comparativo por motivo de desligamento —
          seção estática, sempre visível. Valores do caso de referência
          (salário de R$ 3.000,00, 24 meses de casa, sem férias vencidas,
          sem adiantamento do 13º, sem extras, sem dependentes e sem
          consignado); simule o seu caso acima. Fontes: CLT, arts. 477,
          482, 484-A e 487; Lei nº 12.506/2011; Lei nº 8.036/1990,
          arts. 18 e 20; MTE (seguro-desemprego). */}
      <section className="w-full mt-10 space-y-6">
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden">
          <div className="p-5 sm:p-7 border-b border-slate-100">
            <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
              O que recebo em cada motivo de desligamento?
            </h2>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
              Caso de referência: salário de R$ 3.000,00, 27 meses de casa (admissão 01/03/2024, saída
              15/06/2026), sem férias vencidas, sem adiantamento do 13º, sem extras, sem dependentes e sem
              consignado. O TRCT é o valor líquido do termo; o FGTS a sacar é saldo estimado + multa e cai
              na conta vinculada, fora do TRCT.
            </p>
          </div>
          <div className="responsive-table-wrap">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50/80 text-slate-500 uppercase text-[10px] font-black tracking-[0.15em] border-b border-slate-100">
                  <th className="px-4 sm:px-6 py-4 text-left">Motivo</th>
                  <th className="px-4 sm:px-6 py-4 text-right">TRCT líquido</th>
                  <th className="px-4 sm:px-6 py-4 text-right">FGTS a sacar</th>
                  <th className="px-4 sm:px-6 py-4 text-right">Multa do FGTS</th>
                  <th className="px-4 sm:px-6 py-4 text-right">Seguro-desemprego</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
                {terminationComparison.map((row) => (
                  <tr key={row.key} className="hover:bg-slate-50">
                    <td className="px-4 sm:px-6 py-4">
                      <p className="font-bold text-slate-800">{row.label}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">{row.legalBasis}</p>
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-right font-black text-slate-800 tabular-nums whitespace-nowrap">
                      {formatCurrency(row.trctNet)}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-right tabular-nums whitespace-nowrap">
                      {formatCurrency(row.fgtsToWithdraw)}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-right tabular-nums whitespace-nowrap">
                      {formatCurrency(row.fgtsFine)}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-right tabular-nums whitespace-nowrap">
                      {row.unemployment}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden">
          <div className="p-5 sm:p-7 border-b border-slate-100">
            <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
              Quais verbas cada motivo gera?
            </h2>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
              Na justa causa, só há saldo de salário e férias vencidas + 1/3 (se houver). No pedido de
              demissão, o aviso é trabalhado pelo empregado — se não for cumprido, é descontado.
            </p>
          </div>
          <div className="responsive-table-wrap">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50/80 text-slate-500 uppercase text-[10px] font-black tracking-[0.15em] border-b border-slate-100">
                  <th className="px-4 sm:px-6 py-4 text-left">Verba</th>
                  {TERMINATION_COMPARISON_MOTIVES.map((m) => (
                    <th key={m} className="px-4 sm:px-6 py-4 text-center">
                      {m}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
                {TERMINATION_RIGHTS_MATRIX.map((line) => (
                  <tr key={line.verba} className="hover:bg-slate-50">
                    <td className="px-4 sm:px-6 py-4 font-bold text-slate-800">{line.verba}</td>
                    {line.values.map((v, i) => (
                      <td
                        key={`${line.verba}-${TERMINATION_COMPARISON_MOTIVES[i]}`}
                        className={`px-4 sm:px-6 py-4 text-center whitespace-nowrap ${
                          v === 'Não' ? 'text-slate-500' : v === 'Sim' ? 'text-emerald-700 font-bold' : ''
                        }`}
                      >
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="px-5 sm:px-7 py-4 text-xs text-slate-500 leading-relaxed border-t border-slate-100">
            Fontes: CLT (Decreto-Lei nº 5.452/1943), arts. 443, 445, 477, 482, 484-A e 487; Lei nº
            12.506/2011 (aviso prévio proporcional); Lei nº 8.036/1990, arts. 18 e 20 (multa e saque do
            FGTS); Ministério do Trabalho e Emprego — regras do seguro-desemprego. O prazo legal de
            pagamento das verbas é de até 10 dias corridos após o término do contrato (CLT, art. 477, §6º).
          </p>
        </div>

        {/* Leva 2 — W2 (item 7): faixa 2026 × 2027. */}
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden">
          <div className="p-5 sm:p-7 border-b border-slate-100">
            <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
              Rescisão em 2026 × 2027: o que muda?
            </h2>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
              As regras da rescisão não mudam: as verbas, a multa de 40% do FGTS e o prazo de 10 dias
              continuam iguais em 2027. O que muda são os parâmetros — salário mínimo, teto do INSS e teto
              do seguro-desemprego — e os valores de 2027 abaixo são <strong>projeção</strong> (os oficiais
              saem em janeiro de 2027).
            </p>
          </div>
          <div className="p-5 sm:p-7 space-y-3">
            {TERMINATION_2026_2027.map((item) => (
              <div key={item.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p className="font-bold text-slate-800 text-sm sm:text-base">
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
        </div>
      </section>
    </div>
  );
};

export default TerminationView;
