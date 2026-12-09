import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { calculateSalary } from '../../services/taxService';
import { formatCurrency } from '../../utils/formatters';
import { getSavedSalary } from '../../utils/localSalary';
import { InputGroup, ResultCard, Row, ShareResultActions } from '../Shared';
import { buildJobOfferSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { ArrowLeftRight } from 'lucide-react';

const baseSalaryFlags = {
  dependents: 0,
  includeDependents: false,
  otherDiscounts: 0,
  healthInsurance: 0,
  transportVoucherPercent: 6,
  includeTransportVoucher: false,
  transportDailyCost: 0,
  workDays: 22,
  insalubrityGrade: 'none' as const,
  hasDangerousness: false,
  alimony: 0,
  includeExtras: false,
  extras: {
    workload: 220,
    hours50: 0,
    hours100: 0,
    hoursNight: 0,
    hoursStandby: 0,
    hoursInterjornada: 0,
    includeDsr: true,
    applyNightHourReduction: true,
  },
  includeConsigned: false,
  consigned: {
    activeLoansCount: 0,
    monthlyInstallment: 0,
    marginPercent: 35,
    outstandingBalance: 0,
    hasFgtsWarranty: false,
    fgtsBalance: 0,
  },
};

const JobOfferCompareView: React.FC = () => {
  const [salaryA, setSalaryA] = useState<number>(() => getSavedSalary() || 3500);
  const [benefitsA, setBenefitsA] = useState<number>(600);
  const [salaryB, setSalaryB] = useState<number>(4800);
  const [benefitsB, setBenefitsB] = useState<number>(800);

  const comp = useMemo(() => {
    const resA = calculateSalary({ ...baseSalaryFlags, grossSalary: salaryA });
    const resB = calculateSalary({ ...baseSalaryFlags, grossSalary: salaryB });
    // F3-B12: separar "dinheiro na mão" (líquido + benefícios) da
    // "remuneração total" (que soma o FGTS — 8% que não é dinheiro na
    // mão, fica retido na conta vinculada).
    const cashA = resA.finalNetSalary + benefitsA;
    const cashB = resB.finalNetSalary + benefitsB;
    const totalA = cashA + resA.fgtsMonthly;
    const totalB = cashB + resB.fgtsMonthly;
    return {
      resA,
      resB,
      cashA,
      cashB,
      totalA,
      totalB,
      diffMonthlyCash: cashB - cashA,
      diffMonthly: totalB - totalA,
      diffAnnual: (totalB - totalA) * (13 + 1 / 3),
      diffAnnualCash: (cashB - cashA) * (13 + 1 / 3),
    };
  }, [salaryA, benefitsA, salaryB, benefitsB]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Comparador de Empregos ${ACTIVE_YEAR}`,
      gross: comp.resB.grossSalary,
      inss: comp.resB.inss,
      irrf: comp.resB.irpf,
      net: comp.resB.finalNetSalary,
      rows: [
        ['Líquido atual', formatCurrency(comp.resA.finalNetSalary)],
        ['Líquido novo', formatCurrency(comp.resB.finalNetSalary)],
        ['Benefícios', `${formatCurrency(benefitsA)} → ${formatCurrency(benefitsB)}`],
        ['Diferença mensal', formatCurrency(comp.diffMonthly)],
        // FGTS de cada oferta e os pacotes totais da tela: antes só o
        // líquido e os benefícios iam para o PDF.
        ['FGTS mensal atual (8%)', formatCurrency(comp.resA.fgtsMonthly)],
        ['FGTS mensal novo (8%)', formatCurrency(comp.resB.fgtsMonthly)],
        ['Dinheiro na mão atual (líquido + benefícios)', formatCurrency(comp.cashA)],
        ['Dinheiro na mão nova proposta (líquido + benefícios)', formatCurrency(comp.cashB)],
        ['Diferença mensal em dinheiro', formatCurrency(comp.diffMonthlyCash)],
        ['Remuneração total atual (líquido + benefícios + FGTS)', formatCurrency(comp.totalA)],
        ['Remuneração total nova proposta (líquido + benefícios + FGTS)', formatCurrency(comp.totalB)],
        ['Diferença anual estimada (com 13º e férias)', formatCurrency(comp.diffAnnual)],
      ],
    });
    return () => clearSimulation();
  }, [comp, benefitsA, benefitsB, registerSimulation, clearSimulation]);

  const pageTitle = `Vale a Pena Trocar de Emprego? Comparador ${ACTIVE_YEAR}`;
  const pageDesc = `Compare seu emprego atual com uma nova proposta CLT em ${ACTIVE_YEAR}: salário líquido, benefícios (VR/VA), FGTS e ganho anual real.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/trocar-emprego" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/trocar-emprego',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-wider">
          <ArrowLeftRight size={14} /> Decisão de Carreira {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Vale a Pena Trocar de Emprego? ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Compare sua remuneração total atual com a nova oferta considerando salário líquido após INSS/IRRF, benefícios (VR/VA) e FGTS.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="glass-card p-6 rounded-3xl border border-slate-200 space-y-4">
          <h2 className="text-base font-black text-slate-800">Emprego Atual (Proposta A)</h2>
          <InputGroup label="Salário Bruto Atual (R$)" value={salaryA} onChange={(v) => setSalaryA(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Benefícios Mensais (VR/VA/Plano) (R$)" value={benefitsA} onChange={(v) => setBenefitsA(Math.max(0, Number(v)))} isCurrency />
        </section>

        <section className="glass-card p-6 rounded-3xl border border-blue-200 space-y-4">
          <h2 className="text-base font-black text-blue-900">Nova Proposta (Proposta B)</h2>
          <InputGroup label="Novo Salário Bruto (R$)" value={salaryB} onChange={(v) => setSalaryB(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Novos Benefícios Mensais (VR/VA/Plano) (R$)" value={benefitsB} onChange={(v) => setBenefitsB(Math.max(0, Number(v)))} isCurrency />
        </section>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <ResultCard label="Salário Líquido Atual" value={comp.resA.finalNetSalary} />
        <ResultCard label="Novo Salário Líquido (Somente Salário)" value={comp.resB.finalNetSalary} isMain />
        <ResultCard label="Diferença no Salário Líquido" value={comp.resB.finalNetSalary - comp.resA.finalNetSalary} />
      </div>

      <ShareResultActions
        summaryText={buildJobOfferSummaryText({
          netCurrent: comp.resA.finalNetSalary,
          netNew: comp.resB.finalNetSalary,
          benefitsCurrent: benefitsA,
          benefitsNew: benefitsB,
          diffMonthlyCash: comp.diffMonthlyCash,
          diffMonthlyTotal: comp.diffMonthly,
        })}
        shareUrl="https://calculadorasalariobr.vercel.app/trocar-emprego"
      />

      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
        <h2 className="text-base font-black text-slate-800 mb-3">Detalhamento Separado Item a Item</h2>
        <Row label="Salário Líquido Atual (somente salário)" value={comp.resA.finalNetSalary} />
        <Row label="Novo Salário Líquido (somente salário)" value={comp.resB.finalNetSalary} isPositive />
        <Row label="Benefícios Atuais (VR/VA/Plano)" value={benefitsA} />
        <Row label="Novos Benefícios (VR/VA/Plano)" value={benefitsB} isPositive />
        <Row label="Diferença em Benefícios" value={benefitsB - benefitsA} />
        <Row label="FGTS Mensal Atual (8%)" value={comp.resA.fgtsMonthly} />
        <Row label="Novo FGTS Mensal (8%)" value={comp.resB.fgtsMonthly} isPositive />
        <Row label="Dinheiro na Mão Atual (líquido + benefícios)" value={comp.cashA} />
        <Row label="Dinheiro na Mão Nova Proposta (líquido + benefícios)" value={comp.cashB} highlight isPositive />
        <Row label="Diferença Mensal em Dinheiro" value={comp.diffMonthlyCash} isPositive={comp.diffMonthlyCash >= 0} />
        <Row label="Remuneração Total Atual (líquido + benefícios + FGTS)" value={comp.totalA} />
        <Row label="Remuneração Total Nova Proposta (líquido + benefícios + FGTS)" value={comp.totalB} highlight />
        <Row label="Diferença Mensal na Remuneração Total (com FGTS)" value={comp.diffMonthly} isPositive={comp.diffMonthly >= 0} />
        <Row label="Diferença Anual Estimada (com 13º e Férias)" value={comp.diffAnnual} highlight />
        <p className="text-[11px] text-slate-500 leading-relaxed pt-1">
          O FGTS (8%) não é dinheiro na mão — fica retido na conta vinculada e só pode ser sacado nas
          hipóteses legais (demissão sem justa causa, saque-aniversário, compra de imóvel etc.). Compare
          as ofertas primeiro pelo dinheiro na mão; a remuneração total inclui o FGTS como benefício diferido.
        </p>
      </div>
    </div>
  );
};

export default JobOfferCompareView;
