import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { calculateSalary } from '../../services/taxService';
import { formatCurrency } from '../../utils/formatters';
import { getSavedSalary } from '../../utils/localSalary';
import { InputGroup, ResultCard, Row, ShareResultActions } from '../Shared';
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
    const totalA = resA.finalNetSalary + benefitsA + resA.fgtsMonthly;
    const totalB = resB.finalNetSalary + benefitsB + resB.fgtsMonthly;
    return {
      resA,
      resB,
      totalA,
      totalB,
      diffMonthly: totalB - totalA,
      diffAnnual: (totalB - totalA) * 13.33,
    };
  }, [salaryA, benefitsA, salaryB, benefitsB]);

  const pageTitle = `Vale a Pena Trocar de Emprego? Comparador ${ACTIVE_YEAR}`;
  const pageDesc = `Compare seu emprego atual com uma nova proposta CLT em ${ACTIVE_YEAR}: salário líquido, benefícios (VR/VA), FGTS e ganho anual real.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/trocar-emprego" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/trocar-emprego',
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
        <ResultCard label="Pacote Atual (Líquido + Benef. + FGTS)" value={comp.totalA} />
        <ResultCard label="Nova Proposta (Líquido + Benef. + FGTS)" value={comp.totalB} isMain />
        <ResultCard label="Diferença Mensal Real" value={comp.diffMonthly} />
      </div>

      <ShareResultActions
        summaryText={`Comparador de Empregos ${ACTIVE_YEAR}: Atual ${formatCurrency(comp.totalA)} vs Nova ${formatCurrency(comp.totalB)} | Diferença: ${formatCurrency(comp.diffMonthly)}/mês`}
        shareUrl="https://calculadorasalariobr.com.br/trocar-emprego"
      />

      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
        <Row label="Líquido Emprego Atual" value={comp.resA.finalNetSalary} />
        <Row label="Líquido Nova Proposta" value={comp.resB.finalNetSalary} isPositive />
        <Row label="Diferença Anual Estimada (com 13º e Férias)" value={comp.diffAnnual} highlight />
      </div>
    </div>
  );
};

export default JobOfferCompareView;
