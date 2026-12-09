import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { buildCarFinancingSummaryText } from '../../utils/sharePhase1Misc';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Car } from 'lucide-react';

const CarFinancingView: React.FC = () => {
  const [vehiclePrice, setVehiclePrice] = useState<number>(75000);
  const [downPayment, setDownPayment] = useState<number>(20000);
  const [monthlyRate, setMonthlyRate] = useState<number>(1.65);
  const [months, setMonths] = useState<number>(48);

  const sim = useMemo(() => {
    const financed = Math.max(0, vehiclePrice - downPayment);
    const i = monthlyRate / 100;
    const installment =
      i > 0 ? (financed * (i * Math.pow(1 + i, months))) / (Math.pow(1 + i, months) - 1) : financed / months;
    const totalPaid = installment * months;
    return {
      financed,
      installment,
      totalPaid,
      totalInterest: Math.max(0, totalPaid - financed),
    };
  }, [vehiclePrice, downPayment, monthlyRate, months]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Financiamento de Veículo ${ACTIVE_YEAR}`,
      rows: [
        ['Valor do veículo', formatCurrency(vehiclePrice)],
        ['Entrada', formatCurrency(downPayment)],
        ['Parcela', `${months}x de ${formatCurrency(sim.installment)}`],
        ['Total pago', formatCurrency(sim.totalPaid)],
        ['Juros totais', formatCurrency(sim.totalInterest)],
      ],
    });
    return () => clearSimulation();
  }, [sim, vehiclePrice, downPayment, months, registerSimulation, clearSimulation]);

  const pageTitle = `Simulador de Financiamento de Veículo ${ACTIVE_YEAR} | Carro e Moto`;
  const pageDesc = `Simule o financiamento de carro ou moto em ${ACTIVE_YEAR} com entrada, taxa mensal e prazo de 12x a 60x e veja a parcela e o custo total.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/financiamento-veiculo" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/financiamento-veiculo',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-wider">
          <Car size={14} /> Veículos {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Simulador de Financiamento de Veículo ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Calcule o valor da parcela fixa do seu carro ou moto, juros totais e custo final.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup label="Valor do Veículo (R$)" value={vehiclePrice} onChange={(v) => setVehiclePrice(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Entrada (R$)" value={downPayment} onChange={(v) => setDownPayment(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Taxa de Juros Mensal (% a.m.)" value={monthlyRate} onChange={(v) => setMonthlyRate(Math.max(0, Number(v)))} />
          <InputGroup label="Prazo (Meses)" value={months} onChange={(v) => setMonths(Math.min(72, Math.max(6, Number(v))))} />
          <PresetChips
            items={[12, 24, 36, 48, 60].map((m) => ({
              label: `${m}x`,
              active: months === m,
              onClick: () => setMonths(m),
            }))}
          />
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Valor Financiado" value={sim.financed} />
            <ResultCard label={`Parcela Fixa (${months}x)`} value={sim.installment} isMain />
            <ResultCard label="Juros Totais" value={sim.totalInterest} isDanger />
          </div>

          <ShareResultActions
            summaryText={buildCarFinancingSummaryText(
              vehiclePrice,
              downPayment,
              months,
              sim.installment,
              sim.totalPaid,
              sim.totalInterest
            )}
            shareUrl="https://calculadorasalariobr.vercel.app/financiamento-veiculo"
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <Row label="Total das Parcelas" value={sim.totalPaid} />
            <Row label="Juros Pagos no Contrato" value={sim.totalInterest} isNegative />
            <Row label="Custo Total (Entrada + Parcelas)" value={downPayment + sim.totalPaid} highlight />
          </div>
        </section>
      </div>
    </div>
  );
};

export default CarFinancingView;
