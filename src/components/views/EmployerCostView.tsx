import React, { useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Building2, Download } from 'lucide-react';
import { EmployerCostInput, EmployerTaxRegime } from '../../types';
import { calculateEmployerCostDetailed } from '../../services/taxService';
import { ACTIVE_YEAR, MINIMUM_WAGE_2027 } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, Row, ShareResultActions } from '../Shared';
import Schema from '../Schema';

const EMPLOYER_PRESETS = [
  { label: 'Mínimo (R$ 1.741)', value: MINIMUM_WAGE_2027 },
  { label: 'R$ 3.500', value: 3500 },
  { label: 'R$ 5.000', value: 5000 },
  { label: 'R$ 10.000', value: 10000 },
];

const EmployerCostView: React.FC = () => {
  const resultsRef = useRef<HTMLDivElement>(null);

  const [data, setData] = useState<EmployerCostInput>({
    grossSalary: 3500,
    regime: 'lucro_presumido_real',
    ratPercent: 2,
    transportVoucherCompanyCost: 220,
    mealVoucherMonthly: 600,
    healthPlanMonthly: 0,
    otherBenefitsMonthly: 0,
  });

  const result = useMemo(
    () => (data.grossSalary > 0 ? calculateEmployerCostDetailed(data) : null),
    [data]
  );

  const handleCalc = (e: React.FormEvent) => {
    e.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const employerSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: `Calculadora de Custo de Funcionário CLT ${ACTIVE_YEAR}`,
        operatingSystem: 'Web',
        applicationCategory: 'BusinessApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
        description:
          `Calcule quanto custa um funcionário CLT para empresa em ${ACTIVE_YEAR} no Simples Nacional (Anexos I/III/V e IV), Lucro Presumido e Lucro Real: INSS patronal, RAT, Sistema S, FGTS, provisões de 13º, férias e multa de 40%.`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: 'https://calculadorasalariobr.com.br/' },
          { '@type': 'ListItem', position: 2, name: `Custo do Funcionário ${ACTIVE_YEAR}`, item: 'https://calculadorasalariobr.com.br/custo-funcionario' },
        ],
      },
    ],
  };

  return (
    <div className="calc-shell w-full pb-12">
      <Helmet>
        <title>{`Custo de Funcionário CLT ${ACTIVE_YEAR} | Simples Nacional e Lucro Presumido`}</title>
        <meta
          name="description"
          content={`Descubra quanto custa contratar um funcionário CLT em ${ACTIVE_YEAR} no Simples Nacional ou Lucro Presumido/Real. Inclui INSS patronal (20%), FGTS (8%), RAT, Terceiros, 13º, férias + 1/3 e benefícios.`}
        />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/custo-funcionario" />
        <meta property="og:title" content={`Calculadora de Custo de Funcionário CLT ${ACTIVE_YEAR} | Para Empresas e RH`} />
        <meta property="og:description" content={`Simule todos os encargos patronais e provisões mensais antes de contratar em ${ACTIVE_YEAR}.`} />
        <meta property="og:url" content="https://calculadorasalariobr.com.br/custo-funcionario" />
      </Helmet>

      <Schema data={employerSchema} />

      <header className="mb-8 lg:mb-12">
        <div className="inline-flex items-center gap-2 bg-slate-200 text-slate-800 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider mb-3">
          <Building2 size={14} /> Simulador Patronal & RH {ACTIVE_YEAR}
        </div>
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Custo de <span className="text-blue-600">Funcionário CLT {ACTIVE_YEAR}</span>
        </h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-2xl">
          Calcule o investimento real da empresa por colaborador considerando regime tributário, encargos sociais, provisões mensais e benefícios.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-10 items-start">
        <section className="lg:col-span-5 calc-shell-card glass-card p-5 sm:p-8 rounded-[2rem] border-none shadow-2xl">
          <div className="mb-6">
            <h2 className="text-xl font-black text-slate-800">Regime, Salário e Benefícios</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Simulação Empresarial 2027</p>
          </div>

          <form onSubmit={handleCalc} className="space-y-5">
            <InputGroup
              label="Salário Bruto em Carteira (R$)"
              value={data.grossSalary}
              onChange={(v) => setData({ ...data, grossSalary: Math.max(0, Number(v)) })}
              required
            />

            <PresetChips
              title="Sugestões de Salário"
              items={EMPLOYER_PRESETS.map((preset) => ({
                label: preset.label,
                active: data.grossSalary === preset.value,
                onClick: () => setData({ ...data, grossSalary: preset.value }),
              }))}
            />

            <PresetChips
              title="Pacote Rápido de Benefícios"
              items={[
                {
                  label: 'Sem benefícios',
                  onClick: () =>
                    setData({ ...data, transportVoucherCompanyCost: 0, mealVoucherMonthly: 0, healthPlanMonthly: 0, otherBenefitsMonthly: 0 }),
                },
                {
                  label: 'VT + VR Básico',
                  onClick: () =>
                    setData({ ...data, transportVoucherCompanyCost: 220, mealVoucherMonthly: 600, healthPlanMonthly: 0, otherBenefitsMonthly: 0 }),
                },
                {
                  label: 'Pacote Completo',
                  onClick: () =>
                    setData({ ...data, transportVoucherCompanyCost: 250, mealVoucherMonthly: 900, healthPlanMonthly: 450, otherBenefitsMonthly: 100 }),
                },
              ]}
            />

            <div>
              <label htmlFor="emp-regime" className="block text-xs font-black text-slate-400 uppercase tracking-[0.1em] mb-2 ml-1">
                Regime Tributário da Empresa
              </label>
              <select
                id="emp-regime"
                value={data.regime}
                onChange={(e) => setData({ ...data, regime: e.target.value as EmployerTaxRegime })}
                className="w-full p-3.5 border border-slate-200 rounded-2xl bg-white font-bold text-slate-700 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="simples_i_iii_v">Simples Nacional (Anexos I, II, III e V — Sem CPP 20%)</option>
                <option value="simples_iv">Simples Nacional Anexo IV (INSS 20% + RAT, sem Terceiros)</option>
                <option value="lucro_presumido_real">Lucro Presumido / Lucro Real (CPP 20% + RAT + 5,8% Terceiros)</option>
              </select>
            </div>

            {data.regime !== 'simples_i_iii_v' && (
              <div>
                <label htmlFor="emp-rat" className="block text-xs font-black text-slate-400 uppercase tracking-[0.1em] mb-2 ml-1">
                  Alíquota RAT / SAT (Risco de Acidente)
                </label>
                <select
                  id="emp-rat"
                  value={data.ratPercent}
                  onChange={(e) => setData({ ...data, ratPercent: Number(e.target.value) })}
                  className="w-full p-3.5 border border-slate-200 rounded-2xl bg-white font-bold text-slate-700 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={1}>1% (Risco Leve — Escritórios / Tecnologia)</option>
                  <option value={2}>2% (Risco Médio — Comércio / Serviços Gerais)</option>
                  <option value={3}>3% (Risco Grave — Indústria / Logística / Obra)</option>
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputGroup
                label="Custo Empresa VT (R$)"
                value={data.transportVoucherCompanyCost}
                onChange={(v) => setData({ ...data, transportVoucherCompanyCost: Math.max(0, Number(v)) })}
                isSmall
                isCurrency
              />
              <InputGroup
                label="VR / VA Mensal (R$)"
                value={data.mealVoucherMonthly}
                onChange={(v) => setData({ ...data, mealVoucherMonthly: Math.max(0, Number(v)) })}
                isSmall
                isCurrency
              />
              <InputGroup
                label="Plano de Saúde (R$)"
                value={data.healthPlanMonthly}
                onChange={(v) => setData({ ...data, healthPlanMonthly: Math.max(0, Number(v)) })}
                isSmall
                isCurrency
              />
              <InputGroup
                label="Outros Benefícios (R$)"
                value={data.otherBenefitsMonthly}
                onChange={(v) => setData({ ...data, otherBenefitsMonthly: Math.max(0, Number(v)) })}
                isSmall
                isCurrency
              />
            </div>

            <button
              type="submit"
              className="w-full touch-target bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-500/20 transition-all text-base sm:text-lg"
            >
              Calcular Custo Mensal e Anual
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 min-w-0 space-y-6" ref={resultsRef}>
          {result && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-gradient-to-br from-slate-900 to-blue-950 text-white p-6 sm:p-8 rounded-[2rem] shadow-2xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] bg-white/15 px-3 py-1 rounded-full">
                      Custo Mensal Total da Empresa
                    </span>
                    <p className="fluid-metric font-black mt-3 tracking-tight">{formatCurrency(result.totalMonthlyCost)}</p>
                    <p className="text-xs text-blue-200 mt-1">
                      Fator multiplicador: <strong>{result.costMultiplier.toFixed(2)}×</strong> o salário ({result.overheadPercent.toFixed(1)}% acima do bruto)
                    </p>
                  </div>
                  <div className="bg-white/10 p-4 rounded-2xl border border-white/15">
                    <span className="text-[10px] font-black uppercase text-blue-200">Projeção Anual (12 meses)</span>
                    <p className="text-2xl font-black mt-1">{formatCurrency(result.totalAnnualCost)}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
                <h3 className="font-bold text-slate-800 mb-3 pb-2 border-b border-slate-100">Composição Analítica dos Encargos e Provisões</h3>
                <Row label="Salário Bruto Base" value={result.grossSalary} />
                <Row label="INSS Patronal (CPP)" value={result.inssPatronal} />
                <Row label="RAT / SAT (Risco Ambiental)" value={result.ratValue} />
                <Row label="Terceiros (Sistema S / INCRA)" value={result.terceirosValue} />
                <Row label="FGTS Mensal (8%)" value={result.fgtsMonthly} />
                <Row label="Provisão Mensal de 13º Salário (1/12)" value={result.provision13th} />
                <Row label="Provisão Mensal de Férias + 1/3" value={result.provisionVacationThird} />
                <Row label="Encargos Sociais sobre Provisões (13º/Férias)" value={result.chargesOnProvisions} />
                <Row label="Reserva para Multa 40% FGTS" value={result.fgtsFineReserve} />
                <Row label="Benefícios (VT + VR/VA + Saúde + Outros)" value={result.benefitsTotal} />
                <Row label="Custo Mensal Total Real" value={result.totalMonthlyCost} highlight />

                <div className="flex flex-col items-center gap-3 pt-5">
                  <ShareResultActions
                    summaryText={`Custo de Funcionário CLT ${ACTIVE_YEAR}: Salário Base ${formatCurrency(result.grossSalary)} | Encargos + Provisões: ${formatCurrency(result.totalMonthlyCost - result.grossSalary - result.benefitsTotal)} | Benefícios: ${formatCurrency(result.benefitsTotal)} | Custo Mensal Total: ${formatCurrency(result.totalMonthlyCost)}`}
                    shareUrl="https://calculadorasalariobr.com.br/custo-funcionario"
                  />
                  <button
                    type="button"
                    onClick={() => import('../../utils/pdfGenerator').then((mod) => mod.generateEmployerCostPdf(result))}
                    className="touch-target flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-all active:scale-95"
                  >
                    <Download size={18} />
                    Baixar Orçamento Empresarial (PDF)
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default EmployerCostView;
