import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, ResultCard, Row, ShareResultActions } from '../Shared';
import Schema from '../Schema';
import { Car } from 'lucide-react';

const AppDriverProfitView: React.FC = () => {
  const [grossEarnings, setGrossEarnings] = useState<number>(350);
  const [kmDriven, setKmDriven] = useState<number>(220);
  const [hoursWorked, setHoursWorked] = useState<number>(10);
  const [kmPerLiter, setKmPerLiter] = useState<number>(11);
  const [fuelPrice, setFuelPrice] = useState<number>(6.09);
  const [maintenancePerKm, setMaintenancePerKm] = useState<number>(0.25);

  const sim = useMemo(() => {
    const fuelCost = kmPerLiter > 0 ? (kmDriven / kmPerLiter) * fuelPrice : 0;
    const maintenanceCost = kmDriven * maintenancePerKm;
    const netProfit = grossEarnings - fuelCost - maintenanceCost;
    const perHour = hoursWorked > 0 ? netProfit / hoursWorked : 0;
    const perKm = kmDriven > 0 ? netProfit / kmDriven : 0;

    return {
      fuelCost,
      maintenanceCost,
      netProfit,
      perHour,
      perKm,
      monthlyProjected: netProfit * 24,
    };
  }, [grossEarnings, kmDriven, hoursWorked, kmPerLiter, fuelPrice, maintenancePerKm]);

  const pageTitle = `Calculadora de Lucro Real Motorista de App ${ACTIVE_YEAR} | Uber, 99 e iFood`;
  const pageDesc = `Calcule o lucro líquido real por dia, por hora e por km rodando na Uber, 99 ou iFood descontando combustível e manutenção.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/lucro-motorista-app" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/lucro-motorista-app',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-wider">
          <Car size={14} /> Autônomos &amp; Apps {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Lucro Real Motorista de App ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Descubra quanto sobrou de verdade no bolso após descontar combustível e desgaste do veículo.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-4">
          <InputGroup label="Faturamento Bruto no Dia (R$)" value={grossEarnings} onChange={(v) => setGrossEarnings(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Km Rodados no Dia" value={kmDriven} onChange={(v) => setKmDriven(Math.max(0, Number(v)))} />
          <InputGroup label="Horas Trabalhadas no Dia" value={hoursWorked} onChange={(v) => setHoursWorked(Math.max(0.5, Number(v)))} />
          <InputGroup label="Consumo do Veículo (km/L)" value={kmPerLiter} onChange={(v) => setKmPerLiter(Math.max(1, Number(v)))} />
          <InputGroup label="Preço do Combustível (R$/L)" value={fuelPrice} onChange={(v) => setFuelPrice(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Reserva Manutenção/Pneu (R$/km)" value={maintenancePerKm} onChange={(v) => setMaintenancePerKm(Math.max(0, Number(v)))} isCurrency />
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Lucro Líquido no Dia" value={sim.netProfit} isMain />
            <ResultCard label="Ganho Líquido / Hora" value={sim.perHour} />
            <ResultCard label="Ganho Líquido / Km" value={sim.perKm} />
          </div>

          <ShareResultActions
            summaryText={`Lucro Real App: Bruto ${formatCurrency(grossEarnings)} (${kmDriven}km em ${hoursWorked}h) | Combustível ${formatCurrency(sim.fuelCost)} | Lucro Líquido: ${formatCurrency(sim.netProfit)} (${formatCurrency(sim.perHour)}/h)`}
            shareUrl="https://calculadorasalariobr.com.br/lucro-motorista-app"
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <Row label="Gasto com Combustível" value={sim.fuelCost} isNegative />
            <Row label="Reserva de Manutenção/Desgaste" value={sim.maintenanceCost} isNegative />
            <Row label="Projeção Mensal (24 dias)" value={sim.monthlyProjected} highlight />
          </div>
        </section>
      </div>
    </div>
  );
};

export default AppDriverProfitView;
