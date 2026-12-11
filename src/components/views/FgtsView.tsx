import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { PiggyBank } from 'lucide-react';
import { AIContext, FgtsInput } from '../../types';
import { calculateFgts } from '../../services/taxService';
import { ACTIVE_YEAR, FGTS_BIRTHDAY_BRACKETS, MINIMUM_WAGE } from '../../config/taxConstants';
import { getComparativeItems } from '../../data/comparative2026x2027';
import { formatCurrency } from '../../utils/formatters';
import { clampNumber } from '../../utils/inputLimits';
import { buildFgtsShare } from '../../utils/shareSummaries';
import { InputGroup, PresetChips, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';

const AIAdvisor = React.lazy(() => import('../AIAdvisor'));

const FGTS_PRESETS = [
  { label: `Mínimo (${formatCurrency(MINIMUM_WAGE)})`, value: MINIMUM_WAGE },
  { label: 'R$ 3.500', value: 3500 },
  { label: 'R$ 6.000', value: 6000 },
  { label: 'R$ 10.000', value: 10000 },
];

// Leva 2 — W2 (item 9): faixa 2026 × 2027 do FGTS — as alíquotas e as
// 7 faixas do saque-aniversário não mudam por lei; só o depósito mínimo
// acompanha o salário mínimo (projeção). Valores do comparativo oficial.
const FGTS_2026_2027 = getComparativeItems(['fgts']);

const FgtsView: React.FC = () => {
  const resultsRef = useRef<HTMLDivElement>(null);

  const [data, setData] = useState<FgtsInput>({
    grossSalary: 0,
    currentBalance: 5000,
    months: 24,
    annualInterestPercent: 3.5,
    isApprentice: false,
  });

  const result = useMemo(
    () => (data.grossSalary > 0 || data.currentBalance > 0 ? calculateFgts(data) : null),
    [data]
  );

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Textos de compartilhamento (Copiar Resumo / WhatsApp) montados pelo
  // builder puro — inclui o saldo projetado, o saque-aniversário sobre o
  // saldo atual e sobre o projetado, a multa sobre o saldo atual e a
  // ressalva do saque-aniversário (Fase 4/M5, M6, H7-inline).
  const shareTexts = useMemo(
    () => (result ? buildFgtsShare(result, data.months) : null),
    [result, data.months],
  );

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    if (!result || !shareTexts) {
      clearSimulation();
      return;
    }
    registerSimulation({
      title: `FGTS ${ACTIVE_YEAR}`,
      rows: shareTexts.rows,
      downloadPdf: () => import('../../utils/pdfGenerator').then((mod) => mod.generateFgtsPdf(result)),
    });
    return () => clearSimulation();
  }, [result, shareTexts, registerSimulation, clearSimulation]);

  const handleCalc = (e: React.FormEvent) => {
    e.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const aiContext: AIContext | null = useMemo(() => {
    if (!result || result.projectedBalance <= 0) return null;
    return {
      type: 'fgts',
      gross: result.projectedBalance,
      net: result.birthdayWithdrawalProjected,
      discounts: 0,
      inss: 0,
    };
  }, [result]);

  const fgtsSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: `Calculadora de FGTS e Saque-Aniversário ${ACTIVE_YEAR}`,
        operatingSystem: 'Web',
        applicationCategory: 'FinanceApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
        description:
          'Simule o depósito mensal do FGTS (8% CLT ou 2% aprendiz), projete seu saldo com juros e veja uma estimativa do Saque-Aniversário pelas 7 faixas da Lei nº 13.932/2019. Estimativa informativa, sem valor oficial — confirme no extrato da Caixa.',
      },
    ],
  };

  return (
    <div className="calc-shell w-full pb-12">
      <Helmet>
        <title>{`Calculadora de FGTS ${ACTIVE_YEAR} | Saque-Aniversário e Multa`}</title>
        <meta
          name="description"
          content={`Calcule quanto a empresa deposita no seu FGTS por mês (8%), projete seu saldo futuro, simule a multa de 40% e veja uma estimativa do Saque-Aniversário ${ACTIVE_YEAR}.`}
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/fgts" />
      </Helmet>

      <Schema data={fgtsSchema} />

      <header className="mb-8 lg:mb-12">
        <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider mb-3">
          <PiggyBank size={14} /> Lei nº 8.036/1990 & Lei nº 13.932/2019
        </div>
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          FGTS e <span className="text-emerald-700">Saque-Aniversário {ACTIVE_YEAR}</span>
        </h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-2xl">
          Projete o crescimento do seu FGTS, calcule a parcela anual liberada no mês de aniversário e compare com o Saque-Rescisão na demissão.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-10 items-start">
        <section className="lg:col-span-5 calc-shell-card glass-card p-5 sm:p-8 rounded-[2rem] border-none shadow-2xl">
          <div className="mb-6">
            <h2 className="text-xl font-black text-slate-800">Parâmetros da Conta FGTS</h2>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Simulação {ACTIVE_YEAR}</p>
          </div>

          <form onSubmit={handleCalc} className="space-y-5">
            <InputGroup
              label="Salário Bruto Mensal (R$)"
              value={data.grossSalary}
              onChange={(v) => setData({ ...data, grossSalary: Math.max(0, Number(v)) })}
            />

            <PresetChips
              title="Sugestões de Salário"
              accent="emerald"
              items={FGTS_PRESETS.map((preset) => ({
                label: preset.label,
                active: data.grossSalary === preset.value,
                onClick: () => setData({ ...data, grossSalary: preset.value }),
              }))}
            />

            <InputGroup
              label="Saldo Atual na Conta FGTS (R$)"
              value={data.currentBalance}
              onChange={(v) => setData({ ...data, currentBalance: Math.max(0, Number(v)) })}
              isCurrency
            />

            <PresetChips
              title="Saldo FGTS e Prazo"
              accent="emerald"
              items={[
                ...[500, 3000, 10000, 25000].map((bal) => ({
                  label: `Saldo ${formatCurrency(bal)}`,
                  active: data.currentBalance === bal,
                  onClick: () => setData({ ...data, currentBalance: bal }),
                })),
                ...[12, 24, 60].map((m) => ({
                  label: `${m}m`,
                  active: data.months === m,
                  onClick: () => setData({ ...data, months: m }),
                })),
              ]}
            />

            <div className="grid grid-cols-2 gap-4">
              <InputGroup
                label="Prazo de Projeção (meses)"
                value={data.months}
                onChange={(v) => setData({ ...data, months: Math.min(480, Math.max(0, Math.floor(Number(v)))) })}
                isSmall
              />
              <InputGroup
                label="Rendimento Anual (% a.a.)"
                value={data.annualInterestPercent}
                // Fase 1 (M27): teto alinhado ao motor (`taxService`
                // aceita até 30% a.a.; a view travava em 20% sem aviso).
                onChange={(v) => setData({ ...data, annualInterestPercent: clampNumber(v, 0, 30, 3.5) })}
                warning={data.annualInterestPercent > 10 ? 'Juros acima de 10% a.a. estão fora do usual para o FGTS (3% a.a. + TR) — confira o valor digitado.' : undefined}
                isSmall
              />
            </div>

            <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={Boolean(data.isApprentice)}
                onChange={(e) => setData({ ...data, isApprentice: e.target.checked })}
                className="h-4 w-4 accent-emerald-600 rounded"
              />
              <span className="text-xs font-bold text-slate-700">Contrato Jovem Aprendiz (depósito de 2% em vez de 8%)</span>
            </label>

            <button
              type="submit"
              className="w-full touch-target bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-emerald-500/20 transition-all text-base sm:text-lg"
            >
              Simular Saldo e Saques
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 min-w-0 space-y-6" ref={resultsRef} aria-live="polite">
          {result && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-emerald-700 to-teal-800 text-white p-6 rounded-[2rem] shadow-xl">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] bg-white/15 px-3 py-1 rounded-full">
                    Saldo Projetado em {data.months} meses
                  </span>
                  <p className="fluid-metric font-black mt-3">{formatCurrency(result.projectedBalance)}</p>
                  <p className="text-xs text-emerald-100 mt-1">
                    Depósito mensal: <strong>{formatCurrency(result.monthlyDeposit)}</strong>
                  </p>
                </div>

                <div className="bg-white p-6 rounded-[2rem] border-2 border-emerald-200 shadow-sm">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                    Saque-Aniversário Atual
                  </span>
                  <p className="fluid-metric font-black text-slate-800 mt-3">{formatCurrency(result.birthdayWithdrawalCurrent)}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Sobre o saldo projetado: <strong className="text-emerald-700">{formatCurrency(result.birthdayWithdrawalProjected)}</strong>
                  </p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <h3 className="font-bold text-slate-800 mb-3 pb-2 border-b border-slate-100">Comparativo: Rescisão vs Saque-Aniversário</h3>
                <Row label="Depósito Mensal Obrigatório" value={result.monthlyDeposit} />
                <Row label="Total de Depósitos (Inicial + Mensais)" value={result.totalDeposited} />
                <Row label="Rendimento de Juros + TR + Lucros" value={result.totalInterestEarned} isPositive />
                <Row label="Multa Rescisória 40% (sobre Saldo Atual)" value={result.fine40Current} />
                <Row label="Total Saque-Rescisão (Demissão s/ Justa Causa)" value={result.terminationTotalWithdraw40} highlight isPositive />
                <Row label="Acordo Art. 484-A (80% de Saldo + Multa)" value={result.terminationTotalWithdraw20} />

                <div className="mt-4 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                  <strong>Atenção à regra:</strong> Quem opta pelo Saque-Aniversário perde o direito de sacar o saldo integral na demissão sem justa causa (recebe apenas a multa de 40%), e o retorno ao Saque-Rescisão tem carência de 25 meses.
                </div>

                <div className="flex flex-col items-center gap-3 pt-4">
                  <ShareResultActions
                    summaryText={shareTexts?.summaryText ?? ''}
                    shareUrl="https://calculadorasalariobr.vercel.app/fgts"
                  />
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-800 text-sm mb-3">Tabela Oficial de Alíquotas — Saque-Aniversário</h3>
                <div className="responsive-table-wrap">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase">
                      <tr>
                        <th className="px-3 py-2">Limite das Faixas de Saldo</th>
                        <th className="px-3 py-2 text-right">Alíquota</th>
                        <th className="px-3 py-2 text-right">Parcela Adicional</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {FGTS_BIRTHDAY_BRACKETS.map((b) => (
                        // B5 (Fase 4): destaca a faixa do SALDO ATUAL —
                        // o card ao lado é o "Saque-Aniversário Atual";
                        // antes destacava a faixa do saldo projetado.
                        <tr key={b.label} className={b.label === result.birthdayBracketLabelCurrent ? 'bg-emerald-50 font-bold text-emerald-900' : ''}>
                          <td className="px-3 py-2">{b.label}</td>
                          <td className="px-3 py-2 text-right">{Math.round(b.rate * 100)}%</td>
                          <td className="px-3 py-2 text-right">{formatCurrency(b.additionalParcel)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-[11px] text-slate-500 mt-3 leading-relaxed">
                  Faixa destacada: saldo atual ({formatCurrency(data.currentBalance)}). O saque sobre o saldo
                  projetado ({formatCurrency(result.projectedBalance)}) cai na faixa “{result.birthdayBracketLabel}”.
                </p>
                <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                  Fonte: tabela oficial do saque-aniversário (Lei nº 8.036/1990, anexo, e Lei nº 13.932/2019),
                  conferida em fgts.gov.br em 08/12/2026 — as 7 faixas, alíquotas e parcelas adicionais acima
                  são as publicadas pela Caixa.
                </p>
              </div>

              {aiContext && (
                <React.Suspense fallback={<div className="h-32 bg-slate-50 animate-pulse rounded-2xl border border-slate-100" />}>
                  <AIAdvisor context={aiContext} />
                </React.Suspense>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Leva 2 — W2 (item 9): o que faltava na cobertura do FGTS —
          como aderir ao saque-aniversário e a faixa 2026 × 2027.
          Seção estática, sempre visível. */}
      <section className="w-full mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl p-6 md:p-8 space-y-3">
          <h2 className="text-xl font-black text-slate-800 tracking-tight">
            Como aderir ao saque-aniversário?
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            A adesão é gratuita e feita pelo trabalhador no <strong>aplicativo FGTS</strong> (Caixa), no site{' '}
            <strong>fgts.gov.br</strong> ou em uma agência da Caixa. Não é preciso ir ao RH da empresa: a
            opção vale para todas as contas vinculadas do trabalhador.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            O saque fica disponível no <strong>mês de aniversário e nos 2 meses seguintes</strong> — fora
            desse prazo, o valor volta para a conta vinculada e só poderá ser sacado no aniversário do ano
            seguinte. O valor é calculado sobre a soma dos saldos de todas as contas, pela tabela de 7 faixas
            acima (alíquota de 50% a 5% + parcela adicional).
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            Antes de aderir, pese a troca: quem opta pelo saque-aniversário <strong>perde o saque integral
            do saldo na demissão sem justa causa</strong> (recebe só a multa de 40%), e voltar ao
            saque-rescisão exige <strong>carência de 25 meses</strong>. Também é possível antecipar as
            parcelas futuras do saque-aniversário em bancos, usando o saldo como garantia — operação com
            juros, avalie antes de contratar.
          </p>
        </div>

        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl p-6 md:p-8 space-y-3">
          <h2 className="text-xl font-black text-slate-800 tracking-tight">
            FGTS em 2026 × 2027: o que muda?
          </h2>
          {FGTS_2026_2027.map((item) => (
            <div key={item.id} className="space-y-2 text-sm text-slate-600 leading-relaxed">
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
          <p className="text-xs text-slate-500 leading-relaxed border-t border-slate-100 pt-3">
            Os valores de 2027 são projeção (INPC 5,40%): as alíquotas de 8% e as 7 faixas do
            saque-aniversário são fixadas em lei e não mudam; só o depósito mínimo acompanha o salário
            mínimo, se o reajuste for confirmado por decreto.
          </p>
        </div>
      </section>
    </div>
  );
};

export default FgtsView;
