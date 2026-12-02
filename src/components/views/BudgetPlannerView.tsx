import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { getSavedSalary } from '../../utils/localSalary';
import { InputGroup, ResultCard, Row, ShareResultActions } from '../Shared';
import Schema from '../Schema';
import { Wallet } from 'lucide-react';

const BudgetPlannerView: React.FC = () => {
  const [monthlyIncome, setMonthlyIncome] = useState<number>(() => getSavedSalary() || 3500);
  const [housing, setHousing] = useState<number>(1200);
  const [groceries, setGroceries] = useState<number>(650);
  const [utilities, setUtilities] = useState<number>(350);
  const [otherBills, setOtherBills] = useState<number>(400);

  const sim = useMemo(() => {
    const totalBills = housing + groceries + utilities + otherBills;
    const freeBalance = monthlyIncome - totalBills;
    const dailyAllowance = freeBalance > 0 ? freeBalance / 30 : 0;
    const committedPct = monthlyIncome > 0 ? (totalBills / monthlyIncome) * 100 : 0;

    return {
      totalBills,
      freeBalance,
      dailyAllowance,
      committedPct,
      rule50: monthlyIncome * 0.5,
      rule30: monthlyIncome * 0.3,
      rule20: monthlyIncome * 0.2,
    };
  }, [monthlyIncome, housing, groceries, utilities, otherBills]);

  const pageTitle = `Orçamento Pessoal ${ACTIVE_YEAR} | Contas vs Renda e Regra 50-30-20`;
  const pageDesc = `Organize seu orçamento mensal em ${ACTIVE_YEAR}: compare renda líquida vs contas fixas, veja quanto sobra por dia e aplique a regra 50-30-20.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/orcamento-pessoal" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/orcamento-pessoal',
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
          Compare sua renda com suas contas do mês, descubra quanto pode gastar por dia e veja sua meta pela regra 50-30-20.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-4">
          <InputGroup label="Renda Líquida Mensal (R$)" value={monthlyIncome} onChange={(v) => setMonthlyIncome(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Moradia / Aluguel / Financiamento (R$)" value={housing} onChange={(v) => setHousing(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Mercado / Alimentação (R$)" value={groceries} onChange={(v) => setGroceries(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Luz, Água, Internet e Celular (R$)" value={utilities} onChange={(v) => setUtilities(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Transporte, Saúde e Outras Contas (R$)" value={otherBills} onChange={(v) => setOtherBills(Math.max(0, Number(v)))} isCurrency />
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Total das Contas" value={sim.totalBills} isDanger />
            <ResultCard label="Saldo Livre no Mês" value={sim.freeBalance} isMain />
            <ResultCard label="Disponível por Dia (30d)" value={sim.dailyAllowance} />
          </div>

          <ShareResultActions
            summaryText={`Orçamento Mensal ${ACTIVE_YEAR}: Renda ${formatCurrency(monthlyIncome)} | Contas ${formatCurrency(sim.totalBills)} (${sim.committedPct.toFixed(0)}%) | Saldo Livre: ${formatCurrency(sim.freeBalance)} (${formatCurrency(sim.dailyAllowance)}/dia)`}
            shareUrl="https://calculadorasalariobr.com.br/orcamento-pessoal"
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-3">Meta Ideal (Regra 50-30-20)</h2>
            <Row label="50% Essenciais (Moradia, Mercado, Contas)" value={sim.rule50} />
            <Row label="30% Lazer e Desejos Pessoais" value={sim.rule30} />
            <Row label="20% Reserva e Investimentos" value={sim.rule20} isPositive />
            <Row label="Saldo Livre Atual" value={sim.freeBalance} highlight />
          </div>
        </section>
      </div>
    </div>
  );
};

export default BudgetPlannerView;
