import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { getSavedSalary } from '../../utils/localSalary';
import { CANONICAL_ORIGIN, getShareUrl } from '../../utils/siteUrl';
import { InputGroup, ResultCard, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Sparkles, Wallet } from 'lucide-react';

interface BudgetRule {
  id: '50-30-20' | '60-20-20' | '40-20-40';
  label: string;
  essentials: number;
  lifestyle: number;
  invest: number;
}

const BUDGET_RULES: BudgetRule[] = [
  { id: '50-30-20', label: '50 / 30 / 20 (Clássico)', essentials: 0.5, lifestyle: 0.3, invest: 0.2 },
  { id: '60-20-20', label: '60 / 20 / 20 (Custo Alto)', essentials: 0.6, lifestyle: 0.2, invest: 0.2 },
  { id: '40-20-40', label: '40 / 20 / 40 (Foco FIRE)', essentials: 0.4, lifestyle: 0.2, invest: 0.4 },
];

function futureValueMonthly(monthlyContribution: number, annualRatePct: number, months: number): number {
  // Fase 1 (M28): guarda com `Number.isFinite` — `NaN <= 0` é `false`
  // e o `NaN` passava, gerando projeções `NaN`; taxa não-finita é
  // tratada como 0% (só acumula os aportes).
  if (!Number.isFinite(monthlyContribution) || !Number.isFinite(months) || monthlyContribution <= 0 || months <= 0) return 0;
  if (!Number.isFinite(annualRatePct)) return monthlyContribution * months;
  const r = Math.pow(1 + annualRatePct / 100, 1 / 12) - 1;
  if (r <= 0) return monthlyContribution * months;
  return monthlyContribution * ((Math.pow(1 + r, months) - 1) / r);
}

const BudgetPlannerView: React.FC = () => {
  const [monthlyIncome, setMonthlyIncome] = useState<number>(() => getSavedSalary() || 3500);
  const [housing, setHousing] = useState<number>(1200);
  const [groceries, setGroceries] = useState<number>(650);
  const [utilities, setUtilities] = useState<number>(350);
  const [otherBills, setOtherBills] = useState<number>(400);
  const [ruleId, setRuleId] = useState<BudgetRule['id']>('50-30-20');
  const [annualReturnRate, setAnnualReturnRate] = useState<number>(10.5);

  const activeRule = useMemo(
    () => BUDGET_RULES.find((r) => r.id === ruleId) ?? BUDGET_RULES[0],
    [ruleId]
  );

  const sim = useMemo(() => {
    const totalBills = housing + groceries + utilities + otherBills;
    const freeBalance = monthlyIncome - totalBills;
    const dailyAllowance = freeBalance > 0 ? freeBalance / 30 : 0;
    const committedPct = monthlyIncome > 0 ? (totalBills / monthlyIncome) * 100 : 0;

    const monthlyToInvest = freeBalance > 0 ? freeBalance : 0;
    const proj1y = futureValueMonthly(monthlyToInvest, annualReturnRate, 12);
    const proj5y = futureValueMonthly(monthlyToInvest, annualReturnRate, 60);
    const proj10y = futureValueMonthly(monthlyToInvest, annualReturnRate, 120);

    let healthStatus = {
      label: 'Orçamento Saudável',
      color: 'bg-emerald-500',
      box: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    };
    if (freeBalance < 0) {
      healthStatus = {
        label: 'Déficit Mensal (Gastos acima da renda)',
        color: 'bg-rose-600',
        box: 'bg-rose-50 border-rose-200 text-rose-900',
      };
    } else if (committedPct > 75) {
      healthStatus = {
        label: 'Alerta: Mais de 75% comprometido com contas',
        color: 'bg-amber-500',
        box: 'bg-amber-50 border-amber-200 text-amber-900',
      };
    }

    return {
      totalBills,
      freeBalance,
      dailyAllowance,
      committedPct,
      essentialsTarget: monthlyIncome * activeRule.essentials,
      lifestyleTarget: monthlyIncome * activeRule.lifestyle,
      investTarget: monthlyIncome * activeRule.invest,
      proj1y,
      proj5y,
      proj10y,
      healthStatus,
    };
  }, [monthlyIncome, housing, groceries, utilities, otherBills, activeRule, annualReturnRate]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Orçamento Pessoal ${ACTIVE_YEAR}`,
      rows: [
        ['Renda mensal', formatCurrency(monthlyIncome)],
        ['Contas', `${formatCurrency(sim.totalBills)} (${sim.committedPct.toFixed(0)}% da renda)`],
        ['Saldo livre', formatCurrency(sim.freeBalance)],
        ['Disponível por dia', formatCurrency(sim.dailyAllowance)],
        // As metas da regra ativa, exibidas na tela: antes só os totais
        // iam para o PDF.
        [`${Math.round(activeRule.essentials * 100)}% Essenciais (moradia, mercado, contas)`, formatCurrency(sim.essentialsTarget)],
        [`${Math.round(activeRule.lifestyle * 100)}% Lazer e desejos pessoais`, formatCurrency(sim.lifestyleTarget)],
        [`${Math.round(activeRule.invest * 100)}% Reserva e investimentos`, formatCurrency(sim.investTarget)],
      ],
    });
    return () => clearSimulation();
  }, [sim, monthlyIncome, activeRule, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora de Orçamento Pessoal ${ACTIVE_YEAR} | Regra 50-30-20`;
  const pageDesc = `Organize seu orçamento mensal em ${ACTIVE_YEAR}: compare renda vs contas fixas, aplique as regras 50-30-20 ou 60-20-20 e simule quanto acumula em 1, 5 e 10 anos.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={`${CANONICAL_ORIGIN}/orcamento-pessoal`} />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: `${CANONICAL_ORIGIN}/orcamento-pessoal`,
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider">
          <Wallet size={14} /> Organização Financeira {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Orçamento Pessoal: Contas vs Dinheiro ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Controle seu comprometimento mensal, teste metodologias de divisão de renda e projete o patrimônio acumulado com sua sobra mensal.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-500 inline-flex items-center gap-1">
          <Sparkles size={13} className="text-emerald-600" /> Metodologia:
        </span>
        {BUDGET_RULES.map((rule) => (
          <button
            key={rule.id}
            type="button"
            onClick={() => setRuleId(rule.id)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
              ruleId === rule.id
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50'
            }`}
          >
            {rule.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-4">
          <InputGroup label="Renda Líquida Mensal (R$)" value={monthlyIncome} onChange={(v) => setMonthlyIncome(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Moradia / Aluguel / Financiamento (R$)" value={housing} onChange={(v) => setHousing(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Mercado / Alimentação (R$)" value={groceries} onChange={(v) => setGroceries(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Luz, Água, Internet e Celular (R$)" value={utilities} onChange={(v) => setUtilities(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Transporte, Saúde e Outras Contas (R$)" value={otherBills} onChange={(v) => setOtherBills(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Rentabilidade Anual Estimada para Sobra (% a.a.)" value={annualReturnRate} onChange={(v) => setAnnualReturnRate(Math.max(0, Number(v)))} />
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Total das Contas" value={sim.totalBills} isDanger />
            <ResultCard label="Saldo Livre no Mês" value={sim.freeBalance} isMain={sim.freeBalance >= 0} isDanger={sim.freeBalance < 0} />
            <ResultCard label="Disponível por Dia (30d)" value={sim.dailyAllowance} />
          </div>

          <div className={`p-5 rounded-3xl border space-y-2.5 ${sim.healthStatus.box}`}>
            <div className="flex items-center justify-between text-xs font-black">
              <span>{sim.healthStatus.label}</span>
              <span>{sim.committedPct.toFixed(1)}% da renda comprometida</span>
            </div>
            <div className="w-full h-3 rounded-full bg-white/80 overflow-hidden border border-black/5">
              <div
                className={`h-full rounded-full transition-all ${sim.healthStatus.color}`}
                style={{ width: `${Math.min(100, Math.max(0, sim.committedPct))}%` }}
              />
            </div>
          </div>

          <ShareResultActions
            summaryText={`Orçamento Mensal ${ACTIVE_YEAR}: Renda ${formatCurrency(monthlyIncome)}\nContas ${formatCurrency(sim.totalBills)} (${sim.committedPct.toFixed(0)}%)\nSaldo Livre: ${formatCurrency(sim.freeBalance)} (${formatCurrency(sim.dailyAllowance)}/dia).`}
            shareUrl={getShareUrl('/orcamento-pessoal')}
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-3">Meta Ideal ({activeRule.label})</h2>
            <Row label={`${Math.round(activeRule.essentials * 100)}% Essenciais (Moradia, Mercado, Contas)`} value={sim.essentialsTarget} />
            <Row label={`${Math.round(activeRule.lifestyle * 100)}% Lazer e Desejos Pessoais`} value={sim.lifestyleTarget} />
            <Row label={`${Math.round(activeRule.invest * 100)}% Reserva e Investimentos`} value={sim.investTarget} isPositive />
            <Row label="Saldo Livre Atual" value={sim.freeBalance} highlight />
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
            <h2 className="text-base font-black text-slate-800">
              Projeção se Investir o Saldo Livre ({formatCurrency(Math.max(0, sim.freeBalance))}/mês a {annualReturnRate}% a.a.)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-black uppercase text-slate-500 block">Em 1 Ano</span>
                <span className="text-lg font-black text-slate-900 tabular-nums">{formatCurrency(sim.proj1y)}</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-black uppercase text-slate-500 block">Em 5 Anos</span>
                <span className="text-lg font-black text-blue-700 tabular-nums">{formatCurrency(sim.proj5y)}</span>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                <span className="text-[10px] font-black uppercase text-emerald-700 block">Em 10 Anos</span>
                <span className="text-lg font-black text-emerald-900 tabular-nums">{formatCurrency(sim.proj10y)}</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default BudgetPlannerView;
