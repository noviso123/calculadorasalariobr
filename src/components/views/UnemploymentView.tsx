import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { ExternalLink } from 'lucide-react';
import { UnemploymentInput, AIContext } from '../../types';
import { calculateUnemploymentBenefit } from '../../services/taxService';
import {
  ACTIVE_YEAR,
  MINIMUM_WAGE,
  UNEMPLOYMENT_MAX_VALUE,
  UNEMPLOYMENT_MIN_VALUE,
} from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, Row, ShareResultActions } from '../Shared';
import { buildUnemploymentShare } from '../../utils/sharePhase1Misc';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';

const AIAdvisor = React.lazy(() => import('../AIAdvisor'));

const UNEMPLOYMENT_SALARY_PRESETS = [
  { label: `Mínimo (R$ ${MINIMUM_WAGE.toLocaleString('pt-BR')})`, value: MINIMUM_WAGE },
  { label: 'R$ 2.300', value: 2300 },
  { label: 'R$ 3.500', value: 3500 },
  { label: 'R$ 4.500', value: 4500 },
];

const MONTHS_PRESETS = [6, 9, 12, 18, 24, 36];

// M3 (Fase 4): janela da CARÊNCIA por solicitação (Lei 7.998/1990,
// art. 4º) — 1ª: 12 meses nos últimos 18; 2ª: 9 nos últimos 12;
// 3ª+: 6 imediatamente anteriores. O nº de parcelas usa os 36 meses.
const CARENCIA_WINDOW_MONTHS: Record<1 | 2 | 3, number> = { 1: 18, 2: 12, 3: 6 };
const CARENCIA_WINDOW_LABEL: Record<1 | 2 | 3, string> = {
  1: 'Meses Trabalhados nos Últimos 18 Meses (Carência)',
  2: 'Meses Trabalhados nos Últimos 12 Meses (Carência)',
  3: 'Meses Trabalhados nos Últimos 6 Meses (Carência)',
};

const UnemploymentView: React.FC = () => {
  const resultsRef = useRef<HTMLDivElement>(null);
  const [useSingleSalary, setUseSingleSalary] = useState(true);
  const [data, setData] = useState<UnemploymentInput>({
    salary1: 0,
    salary2: 0,
    salary3: 0,
    monthsWorked: 18,
    monthsWorkedRecent: 18,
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
    () =>
      effectiveInput.salary1 > 0 || effectiveInput.salary2 > 0 || effectiveInput.salary3 > 0
        ? calculateUnemploymentBenefit(effectiveInput)
        : null,
    [effectiveInput]
  );

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // H9 (Fase 1): quando inelegível, NÃO registra a simulação — a barra
  // genérica cai no fallback neutro ("Confira esta simulação…", sem
  // valores), em vez de enviar "0 parcelas de R$ 0,00" / "Líquido:
  // R$ 0,00" sem o motivo. O motivo continua na tela
  // (result.reasonMessage) e o botão "Baixar PDF" some junto, como nas
  // demais rotas sem simulação registrada.
  useEffect(() => {
    if (!result) {
      clearSimulation();
      return;
    }
    const share = buildUnemploymentShare(result);
    if (!share) {
      clearSimulation();
      return;
    }
    registerSimulation({
      ...share,
      // H2: o bruto é a média salarial e o "líquido" é o total do
      // benefício — os rótulos dizem isso, em vez de "Bruto"/"Líquido".
      grossLabel: 'Média Salarial',
      netLabel: 'Total do Benefício',
      downloadPdf: () => import('../../utils/pdfGenerator').then((mod) => mod.generateUnemploymentPdf(result)),
    });
    return () => clearSimulation();
  }, [result, registerSimulation, clearSimulation]);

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
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: `Calculadora de Seguro-Desemprego ${ACTIVE_YEAR}`,
        operatingSystem: 'Web',
        applicationCategory: 'FinanceApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
        description: `Simulador do Seguro-Desemprego ${ACTIVE_YEAR} conforme regras do MTE (3 a 5 parcelas, carência por solicitação, piso ${formatCurrency(UNEMPLOYMENT_MIN_VALUE)} e teto ${formatCurrency(UNEMPLOYMENT_MAX_VALUE)}).`,
      },
    ],
  };

  return (
    <div className="calc-shell w-full pb-12">
      <Helmet>
        <title>{`Calculadora Seguro-Desemprego ${ACTIVE_YEAR} | Valor e Parcelas MTE`}</title>
        <meta
          name="description"
          content={`Estime de 3 a 5 parcelas e o valor do Seguro-Desemprego em ${ACTIVE_YEAR} conforme as regras do MTE (piso ${formatCurrency(UNEMPLOYMENT_MIN_VALUE)} e teto ${formatCurrency(UNEMPLOYMENT_MAX_VALUE)}).`}
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/seguro-desemprego" />
      </Helmet>

      <Schema data={unemploymentSchema} />

      <header className="mb-8 lg:mb-12">
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Seguro-Desemprego <span className="text-blue-600">{ACTIVE_YEAR}</span>
        </h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-2xl">
          O trabalhador formal recebe de <strong>3 a 5 parcelas</strong> conforme os meses trabalhados nos últimos 36 meses (nº de parcelas) e a carência do período recente — 12 meses nos últimos 18 (1ª solicitação), 9 nos últimos 12 (2ª) ou 6 imediatamente anteriores (3ª+) — conforme o número da solicitação (MTE / Gov.br).
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-6 xl:gap-10 items-start">
        <section className="w-full lg:w-5/12 calc-shell-card glass-card p-5 sm:p-8 rounded-[2rem] relative z-10 border-none shadow-2xl min-w-0">
          <div className="mb-6 pl-1">
            <h2 className="text-xl font-black text-slate-800">Dados para Análise MTE</h2>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Tabela {ACTIVE_YEAR} (Piso {formatCurrency(UNEMPLOYMENT_MIN_VALUE)})</p>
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
              <div className="space-y-2.5">
                <InputGroup
                  label="Média / Último Salário Bruto"
                  value={data.salary1}
                  onChange={(v) => setData({ ...data, salary1: Math.max(0, Number(v)) })}
                  required
                />
                <PresetChips
                  title="Sugestões de Salário"
                  items={UNEMPLOYMENT_SALARY_PRESETS.map((p) => ({
                    label: p.label,
                    active: data.salary1 === p.value,
                    onClick: () => setData({ ...data, salary1: p.value }),
                  }))}
                />
              </div>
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

            <div className="space-y-2.5">
              <InputGroup
                label="Meses Trabalhados nos Últimos 36 Meses (nº de parcelas)"
                value={data.monthsWorked}
                onChange={(v) => setData({ ...data, monthsWorked: Math.min(36, Math.max(0, Math.floor(Number(v)))) })}
                isSmall
              />
              <PresetChips
                title="Atalho de Meses Trabalhados"
                items={MONTHS_PRESETS.map((m) => ({
                  label: `${m}m`,
                  active: data.monthsWorked === m,
                  onClick: () => setData({ ...data, monthsWorked: m }),
                }))}
              />
              <InputGroup
                label={CARENCIA_WINDOW_LABEL[data.requestNumber]}
                value={data.monthsWorkedRecent ?? data.monthsWorked}
                onChange={(v) =>
                  setData({
                    ...data,
                    monthsWorkedRecent: Math.min(
                      CARENCIA_WINDOW_MONTHS[data.requestNumber],
                      Math.max(0, Math.floor(Number(v)))
                    ),
                  })
                }
                isSmall
              />
              <p className="text-[11px] text-slate-500 leading-relaxed">
                A carência conta só o período recente: quem trabalhou 12 meses há 2 anos (dentro dos 36 meses, fora dos
                últimos 18) <strong>não</strong> cumpre a carência da 1ª solicitação. O nº de parcelas continua usando
                os 36 meses.
              </p>
            </div>

            <div>
              <label htmlFor="requestNumber" className="block text-xs font-black text-slate-500 uppercase tracking-[0.1em] mb-2 ml-1">
                Qual solicitação é esta?
              </label>
              <select
                id="requestNumber"
                value={data.requestNumber}
                onChange={(e) => {
                  const next = Number(e.target.value) as 1 | 2 | 3;
                  setData({
                    ...data,
                    requestNumber: next,
                    // A janela de carência muda com a solicitação:
                    // trava os meses recentes no teto da nova janela.
                    monthsWorkedRecent: Math.min(
                      data.monthsWorkedRecent ?? data.monthsWorked,
                      CARENCIA_WINDOW_MONTHS[next]
                    ),
                  });
                }}
                className="w-full p-3.5 border border-slate-200 rounded-2xl bg-white font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value={1}>1ª Solicitação (Mín. 12 meses nos últimos 18 meses)</option>
                <option value={2}>2ª Solicitação (Mín. 9 meses nos últimos 12 meses)</option>
                <option value={3}>3ª ou mais Solicitações (Mín. 6 meses imediatamente anteriores)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full touch-target bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-500/20 transition-all text-base sm:text-lg"
            >
              Simular Benefício
            </button>
          </form>
        </section>

        <section className="w-full lg:w-7/12 relative z-10 min-w-0 space-y-6" ref={resultsRef} aria-live="polite">
          {result && (
            <div className="space-y-6 animate-fade-in">
              <div
                className={`p-6 sm:p-8 rounded-[2rem] text-white shadow-2xl min-w-0 overflow-hidden ${
                  result.eligible
                    ? 'bg-gradient-to-br from-blue-700 to-indigo-800'
                    : 'bg-gradient-to-br from-slate-700 to-slate-900'
                }`}
              >
                <span className="text-[10px] font-black uppercase tracking-[0.2em] bg-white/15 px-3 py-1 rounded-full">
                  {result.eligible ? 'Elegível ao Benefício' : 'Carência Não Atingida'}
                </span>
                <p className="fluid-metric font-black mt-4 tracking-tight tabular-nums break-words">
                  {result.eligible ? `${result.parcelsCount}× de ${formatCurrency(result.installmentValue)}` : 'R$ 0,00'}
                </p>
                <p className="text-sm text-blue-100 mt-3 leading-relaxed">{result.reasonMessage}</p>
              </div>

              <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2 min-w-0">
                <h3 className="font-bold text-slate-800 mb-3 pb-2 border-b border-slate-100">Resumo do Benefício (Tabela {ACTIVE_YEAR})</h3>
                <Row label="Média Salarial Calculada" value={result.averageSalary} />
                <Row label="Valor da Parcela Mensal" value={result.installmentValue} isPositive={result.eligible} />
                <div className="flex justify-between items-center py-2 text-sm">
                  <span className="text-slate-500 font-bold">Quantidade de Parcelas</span>
                  <span className="font-black text-slate-800 tabular-nums">{result.parcelsCount} parcelas (3 a 5 pela regra MTE)</span>
                </div>
                <div className="border-t border-slate-100 my-2"></div>
                <Row label="Total Estimado a Receber" value={result.totalBenefit} highlight />

                {result.eligible && (
                  <div className="flex flex-col items-center gap-3 pt-4">
                    <ShareResultActions
                      summaryText={`Seguro-Desemprego ${ACTIVE_YEAR}: ${result.parcelsCount} parcelas de ${formatCurrency(result.installmentValue)}
Total: ${formatCurrency(result.totalBenefit)}`}
                      shareUrl="https://calculadorasalariobr.vercel.app/seguro-desemprego"
                    />
                  </div>
                )}
              </div>

              {aiContext && (
                <React.Suspense fallback={<div className="h-32 bg-slate-50 animate-pulse rounded-2xl border border-slate-100" />}>
                  <AIAdvisor context={aiContext} />
                </React.Suspense>
              )}
            </div>
          )}

          {/* QUADRO DE REGRAS OFICIAIS MTE / GOV.BR */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="font-black text-slate-800 text-sm sm:text-base">Regras Oficiais do MTE (3 a 5 Parcelas)</h3>
              <a
                href="https://www.gov.br/trabalho-e-emprego/pt-br/servicos/trabalhador/seguro-desemprego/seguro-desemprego-formal"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-1"
              >
                Fonte oficial Gov.br / MTE <ExternalLink size={12} />
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 bg-blue-50/60 border border-blue-100 rounded-2xl space-y-1.5">
                <p className="font-black text-blue-900 uppercase tracking-wider text-[10px]">Parcelas por Tempo Trabalhado</p>
                <p className="text-slate-700">• <strong>3 parcelas:</strong> de 6 a 11 meses trabalhados</p>
                <p className="text-slate-700">• <strong>4 parcelas:</strong> de 12 a 23 meses trabalhados</p>
                <p className="text-slate-700">• <strong>5 parcelas:</strong> 24 meses ou mais trabalhados</p>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5">
                <p className="font-black text-slate-700 uppercase tracking-wider text-[10px]">Carência Mínima por Solicitação</p>
                <p className="text-slate-700">• <strong>1ª solicitação:</strong> mín. 12 meses nos últimos 18 meses</p>
                <p className="text-slate-700">• <strong>2ª solicitação:</strong> mín. 9 meses nos últimos 12 meses</p>
                <p className="text-slate-700">• <strong>3ª+ solicitação:</strong> mín. 6 meses imediatamente anteriores</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default UnemploymentView;
