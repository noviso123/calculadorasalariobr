import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { calculateSalary } from '../../services/taxService';
import { ACTIVE_YEAR, MINIMUM_WAGE } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';

const ConsignedView: React.FC = () => {
  const resultsRef = useRef<HTMLDivElement>(null);
  const [grossSalary, setGrossSalary] = useState(0);
  const [dependents, setDependents] = useState(0);
  const [currentInstallment, setCurrentInstallment] = useState(0);

  const result = useMemo(() => {
    if (grossSalary <= 0) return null;
    return calculateSalary({
      grossSalary,
      includeDependents: dependents > 0,
      dependents,
      otherDiscounts: 0,
      healthInsurance: 0,
      transportVoucherPercent: 0,
      includeTransportVoucher: false,
      includeExtras: false,
      extras: { workload: 220, hours50: 0, hours100: 0, hoursNight: 0, hoursStandby: 0, hoursInterjornada: 0, includeDsr: false },
      includeConsigned: currentInstallment > 0,
      consigned: {
        monthlyInstallment: currentInstallment,
        outstandingBalance: 0,
        hasFgtsWarranty: false,
        fgtsBalance: 0,
      },
    });
  }, [grossSalary, dependents, currentInstallment]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    if (!result) {
      clearSimulation();
      return;
    }
    registerSimulation({
      title: `Margem Consignável ${ACTIVE_YEAR}`,
      gross: result.grossSalary,
      inss: result.inss,
      irrf: result.irpf,
      net: result.netSalary,
      rows: [
        ['Margem consignável total', formatCurrency(result.totalConsignableMargin)],
        ['Margem disponível', formatCurrency(result.availableConsignableMargin)],
        ['Margem cartão', formatCurrency(result.cardMargin)],
        // A parcela já comprometida, exibida na tela ("Após descontar
        // parcela de ..."). O líquido base já chega ao PDF via campo
        // canônico (item I2). Sem parcela informada a linha não existe.
        ...(result.consignedDiscount > 0
          ? [['Parcela já comprometida', formatCurrency(result.consignedDiscount)] as [string, string]]
          : []),
      ],
    });
    return () => clearSimulation();
  }, [result, registerSimulation, clearSimulation]);

  const handleCalc = (e: React.FormEvent) => {
    e.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const consignedSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: `Simulador de Margem Consignável ${ACTIVE_YEAR}`,
        operatingSystem: 'Web',
        applicationCategory: 'FinanceApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
        description: `Calcule sua margem consignável CLT (35% empréstimo + 5% cartão) com base nas tabelas de INSS e IRRF ${ACTIVE_YEAR}.`,
      },
    ],
  };

  return (
    <div className="calc-shell w-full max-w-4xl mx-auto animate-fade-in space-y-6 md:space-y-8 pb-12">
      <Helmet>
        <title>{`Simulador Margem Consignável ${ACTIVE_YEAR} - Cálculo Exato`}</title>
        <meta
          name="description"
          content={`Descubra sua margem consignável CLT (35% empréstimo + 5% cartão sobre a renda líquida) de acordo com as tabelas de ${ACTIVE_YEAR}.`}
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/consignado" />
      </Helmet>

      <Schema data={consignedSchema} />

      <header>
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Simulador de <span className="text-indigo-600">Margem Consignável {ACTIVE_YEAR}</span>
        </h1>
        <p className="text-slate-500 text-sm md:text-base mt-2">
          Descubra exatamente quanto do seu salário líquido pode ser comprometido pela Lei nº 14.431/2022.
        </p>
      </header>

      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100">
        <form onSubmit={handleCalc} className="space-y-6">
          <div className="bg-indigo-50 p-5 rounded-2xl border border-indigo-100 space-y-4">
            <p className="text-indigo-800 text-sm">
              A legislação permite comprometer até <strong>35% da renda líquida</strong> com empréstimo consignado e mais{' '}
              <strong>5% exclusivos</strong> para cartão de crédito consignado.
            </p>
            <InputGroup
              label="Seu Salário Bruto"
              value={grossSalary}
              onChange={(v) => setGrossSalary(Math.max(0, Number(v)))}
              required
            />
            <PresetChips
              title="Sugestões de Salário"
              accent="indigo"
              items={[
                { label: `Mínimo (${formatCurrency(MINIMUM_WAGE)})`, value: MINIMUM_WAGE },
                { label: 'R$ 2.500', value: 2500 },
                { label: 'R$ 3.500', value: 3500 },
                { label: 'R$ 5.000', value: 5000 },
                { label: 'R$ 8.000', value: 8000 },
              ].map((p) => ({
                label: p.label,
                active: grossSalary === p.value,
                onClick: () => setGrossSalary(p.value),
              }))}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputGroup
                label="Dependentes (IRPF)"
                value={dependents}
                onChange={(v) => setDependents(Math.max(0, Math.floor(Number(v))))}
                isSmall
              />
              <InputGroup
                label="Parcela Consignada Atual (R$)"
                value={currentInstallment}
                onChange={(v) => setCurrentInstallment(Math.max(0, Number(v)))}
                isSmall
                isCurrency
              />
            </div>
            <PresetChips
              title="Parcela Já Comprometida"
              accent="indigo"
              items={[
                { label: 'Sem parcela', value: 0 },
                { label: 'R$ 300', value: 300 },
                { label: 'R$ 600', value: 600 },
              ].map((p) => ({
                label: p.label,
                active: currentInstallment === p.value,
                onClick: () => setCurrentInstallment(p.value),
              }))}
            />
          </div>
          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg transition-all text-lg"
          >
            Calcular Margem
          </button>
        </form>

        {result && (
          <div ref={resultsRef} className="mt-8 space-y-6 animate-fade-in scroll-mt-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-indigo-600 text-white p-5 sm:p-6 rounded-2xl shadow-lg min-w-0 overflow-hidden">
                <p className="text-indigo-200 text-xs font-bold uppercase tracking-wider">Margem Empréstimo (35%)</p>
                <p className="fluid-metric font-extrabold mt-2 tabular-nums break-words">{formatCurrency(result.totalConsignableMargin)}</p>
                <p className="text-xs text-indigo-200 mt-2">Limite mensal para parcelas</p>
              </div>
              <div className="bg-emerald-600 text-white p-5 sm:p-6 rounded-2xl shadow-lg min-w-0 overflow-hidden">
                <p className="text-emerald-100 text-xs font-bold uppercase tracking-wider">Margem Disponível Livre</p>
                <p className="fluid-metric font-extrabold mt-2 tabular-nums break-words">{formatCurrency(result.availableConsignableMargin)}</p>
                <p className="text-xs text-emerald-100 mt-2">
                  {currentInstallment > 0 ? `Após descontar parcela de ${formatCurrency(result.consignedDiscount)}` : 'Sem parcela informada'}
                </p>
              </div>
              <div className="bg-white border-2 border-slate-100 p-5 sm:p-6 rounded-2xl min-w-0 overflow-hidden">
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Margem Cartão Consignado (5%)</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-700 mt-2 tabular-nums break-words">{formatCurrency(result.cardMargin)}</p>
                <p className="text-xs text-slate-400 mt-2">Exclusiva para cartão consignado</p>
              </div>
              <div className="bg-white border-2 border-slate-100 p-5 sm:p-6 rounded-2xl min-w-0 overflow-hidden">
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Renda Líquida Base</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-700 mt-2 tabular-nums break-words">{formatCurrency(result.netSalary)}</p>
                <p className="text-xs text-slate-400 mt-2">Bruto menos INSS ({formatCurrency(result.inss)}) e IRRF ({formatCurrency(result.irpf)})</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConsignedView;
