import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR, MEI_DAS_SERVICES } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { buildAppDriverWhatsappText } from '../../utils/sharePhase4C';
import { FUEL_REFERENCE, referenceLabel } from '../../data/referenceRates';
import { InputGroup, ResultCard, Row } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Car, Fuel, ShieldCheck, AlertCircle } from 'lucide-react';

type VehicleMode = 'rented' | 'owned';

const AppDriverProfitView: React.FC = () => {
  const [vehicleMode, setVehicleMode] = useState<VehicleMode>('rented');
  const [grossEarnings, setGrossEarnings] = useState<number>(380);
  const [daysPerWeek, setDaysPerWeek] = useState<number>(6);
  const [kmDriven, setKmDriven] = useState<number>(220);
  const [hoursWorked, setHoursWorked] = useState<number>(10);
  const [kmPerLiter, setKmPerLiter] = useState<number>(11);
  const [fuelPrice, setFuelPrice] = useState<number>(FUEL_REFERENCE.gasolinePerLiter);

  // Carro alugado
  const [weeklyRent, setWeeklyRent] = useState<number>(750);
  // Carro próprio
  const [maintenancePerKm, setMaintenancePerKm] = useState<number>(0.25);
  const [monthlyInsuranceIpva, setMonthlyInsuranceIpva] = useState<number>(350);

  // Custos comuns
  const [dailyFoodExtra, setDailyFoodExtra] = useState<number>(25);
  const [monthlyMei, setMonthlyMei] = useState<number>(MEI_DAS_SERVICES);

  const sim = useMemo(() => {
    const workingDaysMonth = Math.max(1, daysPerWeek * 4.33);
    const fuelCost = kmPerLiter > 0 ? (kmDriven / kmPerLiter) * fuelPrice : 0;

    const dailyRentCost = vehicleMode === 'rented' && daysPerWeek > 0 ? weeklyRent / daysPerWeek : 0;
    const dailyMaintenanceCost = vehicleMode === 'owned' ? kmDriven * maintenancePerKm : 0;
    const dailyInsuranceCost = vehicleMode === 'owned' ? monthlyInsuranceIpva / workingDaysMonth : 0;
    const dailyMeiCost = monthlyMei / workingDaysMonth;

    const totalDailyCost =
      fuelCost + dailyRentCost + dailyMaintenanceCost + dailyInsuranceCost + dailyFoodExtra + dailyMeiCost;

    const netProfit = grossEarnings - totalDailyCost;
    const perHour = hoursWorked > 0 ? netProfit / hoursWorked : 0;
    const perKm = kmDriven > 0 ? netProfit / kmDriven : 0;
    const grossPerKm = kmDriven > 0 ? grossEarnings / kmDriven : 0;

    return {
      workingDaysMonth,
      fuelCost,
      dailyRentCost,
      dailyMaintenanceCost,
      dailyInsuranceCost,
      dailyMeiCost,
      totalDailyCost,
      netProfit,
      perHour,
      perKm,
      grossPerKm,
      weeklyProfit: netProfit * daysPerWeek,
      monthlyProjected: netProfit * workingDaysMonth,
      breakEvenDaily: totalDailyCost,
    };
  }, [
    vehicleMode,
    grossEarnings,
    daysPerWeek,
    kmDriven,
    hoursWorked,
    kmPerLiter,
    fuelPrice,
    weeklyRent,
    maintenancePerKm,
    monthlyInsuranceIpva,
    dailyFoodExtra,
    monthlyMei,
  ]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Lucro Motorista de App ${ACTIVE_YEAR}`,
      rows: [
        ['Lucro líquido / dia', formatCurrency(sim.netProfit)],
        ['Lucro líquido / hora', formatCurrency(sim.perHour)],
        ['Lucro líquido / km', formatCurrency(sim.perKm)],
        ['Projeção mensal líquida', formatCurrency(sim.monthlyProjected)],
        // Ponto de equilíbrio (M6): a tela só o exibe quando o lucro do
        // dia é ≤ 0; o resumo omitia.
        ...(sim.netProfit <= 0
          ? [['Ponto de equilíbrio / dia', formatCurrency(sim.breakEvenDaily)] as [string, string]]
          : []),
        ['Custo total diário', formatCurrency(sim.totalDailyCost)],
        // Composição de custos do "Detalhamento Diário Item a Item" da
        // tela: antes só os totais iam para o PDF.
        ['Faturamento bruto / dia', formatCurrency(grossEarnings)],
        ['Combustível / dia', formatCurrency(sim.fuelCost)],
        ...((vehicleMode === 'rented'
          ? [
              [
                `Aluguel do carro / dia (${formatCurrency(weeklyRent)} / ${daysPerWeek} dias)`,
                formatCurrency(sim.dailyRentCost),
              ],
            ]
          : [
              ['Manutenção e depreciação / dia', formatCurrency(sim.dailyMaintenanceCost)],
              ['Seguro + IPVA / dia', formatCurrency(sim.dailyInsuranceCost)],
            ]) as [string, string][]),
        ['Alimentação e internet / dia', formatCurrency(dailyFoodExtra)],
        ['DAS-MEI / dia', formatCurrency(sim.dailyMeiCost)],
      ],
    });
    return () => clearSimulation();
  }, [sim, grossEarnings, vehicleMode, weeklyRent, daysPerWeek, dailyFoodExtra, registerSimulation, clearSimulation]);

  const pageTitle = `Lucro Motorista de App ${ACTIVE_YEAR} | Uber, 99 e iFood`;
  const pageDesc = `Calcule o lucro líquido real na Uber, 99 e iFood com carro alugado ou próprio em ${ACTIVE_YEAR}: combustível, aluguel semanal, manutenção, MEI, lucro por hora e por km.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/lucro-motorista-app" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
          url: 'https://calculadorasalariobr.vercel.app/lucro-motorista-app',
        }}
      />

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Car size={24} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-slate-900">
                Lucro Real Motorista de App {ACTIVE_YEAR}
              </h1>
              <p className="text-sm text-slate-500">
                Simule Uber, 99 e iFood com <strong>Carro Alugado</strong> ou <strong>Carro Próprio</strong> item a item.
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-2xl bg-slate-100 p-1 border border-slate-200">
            <button
              type="button"
              onClick={() => setVehicleMode('rented')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                vehicleMode === 'rented'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Carro Alugado
            </button>
            <button
              type="button"
              onClick={() => setVehicleMode('owned')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                vehicleMode === 'owned'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Carro Próprio
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <InputGroup
            label="Faturamento Bruto por Dia (R$)"
            value={grossEarnings}
            onChange={(v) => setGrossEarnings(Number(v) || 0)}
            placeholder="380"
          />
          <InputGroup
            label="Dias Trabalhados por Semana"
            value={daysPerWeek}
            onChange={(v) => setDaysPerWeek(Math.min(7, Math.max(1, Number(v) || 1)))}
            placeholder="6"
          />
          <InputGroup
            label="Horas Trabalhadas por Dia"
            value={hoursWorked}
            onChange={(v) => setHoursWorked(Number(v) || 0)}
            placeholder="10"
          />
          <InputGroup
            label="Km Rodados por Dia"
            value={kmDriven}
            onChange={(v) => setKmDriven(Number(v) || 0)}
            placeholder="220"
          />
          <InputGroup
            label="Consumo Médio (km/L)"
            value={kmPerLiter}
            onChange={(v) => setKmPerLiter(Number(v) || 0)}
            placeholder="11"
          />
          <InputGroup
            label="Preço do Combustível (R$/L)"
            value={fuelPrice}
            onChange={(v) => setFuelPrice(Number(v) || 0)}
            placeholder={FUEL_REFERENCE.gasolinePerLiter.toFixed(2)}
          />
          <p className="text-[11px] text-slate-500 leading-relaxed sm:col-span-2 lg:col-span-3 -mt-2">
            Gasolina R$ {FUEL_REFERENCE.gasolinePerLiter.toFixed(2).replace('.', ',')}/L — {referenceLabel(FUEL_REFERENCE.source, FUEL_REFERENCE.reference)}.
          </p>

          {vehicleMode === 'rented' ? (
            <InputGroup
              label="Aluguel Semanal do Carro (R$)"
              value={weeklyRent}
              onChange={(v) => setWeeklyRent(Number(v) || 0)}
              placeholder="750"
            />
          ) : (
            <>
              <InputGroup
                label="Manutenção / Depreciação (R$/km)"
                value={maintenancePerKm}
                onChange={(v) => setMaintenancePerKm(Number(v) || 0)}
                placeholder="0.25"
              />
              <InputGroup
                label="Seguro + IPVA Mensal (R$)"
                value={monthlyInsuranceIpva}
                onChange={(v) => setMonthlyInsuranceIpva(Number(v) || 0)}
                placeholder="350"
              />
            </>
          )}

          <InputGroup
            label="Alimentação / Extras por Dia (R$)"
            value={dailyFoodExtra}
            onChange={(v) => setDailyFoodExtra(Number(v) || 0)}
            placeholder="25"
          />
          <InputGroup
            label="DAS-MEI Mensal (R$)"
            value={monthlyMei}
            onChange={(v) => setMonthlyMei(Number(v) || 0)}
            placeholder={MEI_DAS_SERVICES.toFixed(2)}
          />
        </div>
      </div>

      {/* Resultados */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <ResultCard label="Lucro Líquido / Dia" value={sim.netProfit} />
        <ResultCard label="Lucro Líquido / Hora" value={sim.perHour} />
        <ResultCard label="Lucro Líquido / Km" value={sim.perKm} />
        <ResultCard label="Projeção Mensal Líquida" value={sim.monthlyProjected} />
      </div>

      {/* Detalhamento Item a Item */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Fuel size={18} className="text-indigo-600" />
            Detalhamento Diário Item a Item ({vehicleMode === 'rented' ? 'Carro Alugado' : 'Carro Próprio'})
          </h2>
          <span className="text-xs font-bold text-slate-500">
            Custo total diário: {formatCurrency(sim.totalDailyCost)}
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          <Row label="(+) Faturamento Bruto Diário" value={grossEarnings} />
          <Row label="(-) Combustível do Dia" value={-sim.fuelCost} />
          {vehicleMode === 'rented' ? (
            <Row
              label={`(-) Aluguel Diário (${formatCurrency(weeklyRent)} / ${daysPerWeek} dias)`}
              value={-sim.dailyRentCost}
            />
          ) : (
            <>
              <Row label="(-) Manutenção e Depreciação" value={-sim.dailyMaintenanceCost} />
              <Row label="(-) Seguro + IPVA (rateio diário)" value={-sim.dailyInsuranceCost} />
            </>
          )}
          <Row label="(-) Alimentação / Água / Internet" value={-dailyFoodExtra} />
          <Row label="(-) DAS-MEI (rateio diário)" value={-sim.dailyMeiCost} />
          <Row label="(=) Lucro Líquido Real no Bolso" value={sim.netProfit} />
        </div>

        {sim.netProfit <= 0 && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>
              Atenção: com os valores informados, o faturamento diário não cobre os custos totais (ponto de
              equilíbrio em {formatCurrency(sim.breakEvenDaily)}/dia).
            </span>
          </div>
        )}

        <div className="pt-2">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(
              buildAppDriverWhatsappText({
                vehicleMode,
                netProfit: sim.netProfit,
                monthlyProjected: sim.monthlyProjected,
                breakEvenDaily: sim.breakEvenDaily,
                pageUrl: 'https://calculadorasalariobr.vercel.app/lucro-motorista-app',
              })
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition-colors"
          >
            Compartilhar no WhatsApp
          </a>
        </div>
      </div>

      {/* Guia Educacional */}
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-4 text-sm text-slate-600 leading-relaxed">
        <div className="flex items-center gap-2 text-indigo-700 font-black text-base">
          <ShieldCheck size={20} />
          <h2>Carro Alugado vs. Carro Próprio nos Aplicativos ({ACTIVE_YEAR})</h2>
        </div>
        <p>
          No <strong>carro alugado</strong>, você não paga IPVA, seguro nem manutenção preventiva (inclusos na
          locadora), mas precisa atingir o <strong>ponto de equilíbrio diário</strong> do aluguel + combustível
          antes de começar a lucrar. Já no <strong>carro próprio</strong>, o custo fixo é menor, porém a
          depreciação e a troca de pneus/óleo/freios precisam entrar na conta por km rodado.
        </p>
      </article>
    </div>
  );
};

export default AppDriverProfitView;
