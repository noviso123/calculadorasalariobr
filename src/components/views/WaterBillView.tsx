import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import Schema from '../Schema';
import { Droplets, Gauge, Home, AlertTriangle, TrendingDown } from 'lucide-react';
import { useSimulationShare } from '../../context/SimulationShareContext';
import { formatCurrency } from '../../utils/formatters';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { buildWaterBandValue, buildWaterLeakRow } from '../../utils/sharePhase4C';

import { computeWaterBill, customTariff, TARIFF_PRESETS } from '../../utils/waterTariffs';
import type { TariffConfig } from '../../utils/waterTariffs';

type CalcMode = 'habits' | 'meter';
type TariffPresetKey = 'sabesp_normal' | 'sabesp_social' | 'copasa_mg' | 'sanepar_pr' | 'custom';
type LeakType = 'none' | 'drip' | 'thin_stream' | 'toilet_leak';

// Vazão considerada para a torneira da louça (F3-B15): valor fixo da
// estimativa, exibido junto ao campo para não ficar invisível.
const DISH_FLOW_LPM = 6;

const LEAK_LITERS_PER_DAY: Record<LeakType, { label: string; litersPerDay: number }> = {
  none: { label: 'Sem vazamentos visíveis', litersPerDay: 0 },
  drip: { label: 'Torneira pingando (~46 L/dia)', litersPerDay: 46 },
  toilet_leak: { label: 'Vaso sanitário disparando (~150 L/dia)', litersPerDay: 150 },
  thin_stream: { label: 'Filete contínuo 2 mm (~320 L/dia)', litersPerDay: 320 },
};

export default function WaterBillView() {
  const [mode, setMode] = useState<CalcMode>('habits');

  // Habits inputs
  const [residents, setResidents] = useState<number>(3);
  const [showersPerPerson, setShowersPerPerson] = useState<number>(1);
  const [showerMinutes, setShowerMinutes] = useState<number>(10);
  const [showerFlowLpm, setShowerFlowLpm] = useState<number>(9);
  const [flushesPerPerson, setFlushesPerPerson] = useState<number>(5);
  const [flushLiters, setFlushLiters] = useState<number>(6);
  const [laundryPerWeek, setLaundryPerWeek] = useState<number>(3);
  const [laundryLiters, setLaundryLiters] = useState<number>(110);
  const [dishMinutesPerDay, setDishMinutesPerDay] = useState<number>(15);
  const [hoseUsesPerMonth, setHoseUsesPerMonth] = useState<number>(2);
  const [leakType, setLeakType] = useState<LeakType>('none');

  // Meter inputs
  const [previousReading, setPreviousReading] = useState<number>(1240);
  const [currentReading, setCurrentReading] = useState<number>(1256);

  // Tariff inputs
  const [presetKey, setPresetKey] = useState<TariffPresetKey>('sabesp_normal');
  const [customMinFixed, setCustomMinFixed] = useState<number>(45);
  const [customExcessRate, setCustomExcessRate] = useState<number>(9.5);
  const [sewagePercent, setSewagePercent] = useState<number>(100);

  const tariff: TariffConfig = useMemo(() => {
    if (presetKey !== 'custom') return TARIFF_PRESETS[presetKey];
    return customTariff(customMinFixed, customExcessRate);
  }, [presetKey, customMinFixed, customExcessRate]);

  // Trocar de companhia também ajusta o % de esgoto para o padrão dela
  // (Sabesp 100%, Copasa 74%, Sanepar 80%) — o usuário pode mudar depois.
  const handlePresetChange = (next: TariffPresetKey) => {
    setPresetKey(next);
    if (next !== 'custom') setSewagePercent(TARIFF_PRESETS[next].defaultSewagePercent);
  };

  const sim = useMemo(() => {
    const safeResidents = Math.max(1, residents);

    const showerMonthL = safeResidents * showersPerPerson * showerMinutes * showerFlowLpm * 30;
    const flushMonthL = safeResidents * flushesPerPerson * flushLiters * 30;
    const laundryMonthL = laundryPerWeek * laundryLiters * 4.33;
    const dishMonthL = dishMinutesPerDay * DISH_FLOW_LPM * 30;
    const hoseMonthL = hoseUsesPerMonth * 180;
    const leakMonthL = LEAK_LITERS_PER_DAY[leakType].litersPerDay * 30;

    const habitsTotalLiters =
      showerMonthL + flushMonthL + laundryMonthL + dishMonthL + hoseMonthL + leakMonthL;

    const meterM3 = Math.max(0, currentReading - previousReading);
    const totalM3 = mode === 'habits' ? habitsTotalLiters / 1000 : meterM3;
    const totalLiters = totalM3 * 1000;
    const litersPerPersonDay = totalLiters / (safeResidents * 30);

    const billing = computeWaterBill(totalM3, tariff, sewagePercent);

    // Economy scenario: reduce shower by 4 min (min 4 min) and fix leaks
    const reducedMinutes = Math.max(4, showerMinutes - 4);
    const savedShowerL =
      safeResidents * showersPerPerson * Math.max(0, showerMinutes - reducedMinutes) * showerFlowLpm * 30;
    const savedLiters = savedShowerL + leakMonthL;
    const optimizedM3 = Math.max(0, (habitsTotalLiters - savedLiters) / 1000);
    const optimizedBilling = computeWaterBill(optimizedM3, tariff, sewagePercent);
    // M17: a economia só existe no modo hábitos. No modo hidrômetro ela
    // compararia bases diferentes (leitura do medidor vs. hábitos
    // estimados) e uma "economia" fictícia vazaria para o PDF/WhatsApp.
    const monthlySavings =
      mode === 'habits' ? Math.max(0, billing.totalBill - optimizedBilling.totalBill) : 0;

    const breakdown = [
      { label: 'Banho (Chuveiro)', liters: showerMonthL, color: 'bg-sky-500' },
      { label: 'Descarga Sanitária', liters: flushMonthL, color: 'bg-blue-600' },
      { label: 'Máquina de Lavar', liters: laundryMonthL, color: 'bg-indigo-500' },
      { label: 'Lavar Louça', liters: dishMonthL, color: 'bg-cyan-500' },
      { label: 'Quintal / Carro', liters: hoseMonthL, color: 'bg-teal-500' },
      { label: 'Vazamento', liters: leakMonthL, color: 'bg-rose-500' },
    ].map((item) => ({
      ...item,
      percent: habitsTotalLiters > 0 ? (item.liters / habitsTotalLiters) * 100 : 0,
    }));

    return {
      totalM3,
      totalLiters,
      litersPerPersonDay,
      billing,
      breakdown,
      savedM3: savedLiters / 1000,
      monthlySavings,
      annualSavings: monthlySavings * 12,
      reducedMinutes,
    };
  }, [
    mode,
    residents,
    showersPerPerson,
    showerMinutes,
    showerFlowLpm,
    flushesPerPerson,
    flushLiters,
    laundryPerWeek,
    laundryLiters,
    dishMinutesPerDay,
    hoseUsesPerMonth,
    leakType,
    previousReading,
    currentReading,
    tariff,
    sewagePercent,
  ]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    const leakRow = buildWaterLeakRow(
      LEAK_LITERS_PER_DAY[leakType].label,
      LEAK_LITERS_PER_DAY[leakType].litersPerDay,
    );
    registerSimulation({
      title: `Conta de Água ${ACTIVE_YEAR}`,
      rows: [
        ['Consumo', `${sim.totalM3.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m³ (${sim.totalLiters.toLocaleString('pt-BR')} litros)`],
        ['Conta mensal', formatCurrency(sim.billing.totalBill)],
        ['Tarifa', tariff.label],
        ['Água', formatCurrency(sim.billing.waterCost)],
        ['Esgoto', formatCurrency(sim.billing.sewageCost)],
        // M17: sem linha de economia no modo hidrômetro — ela compararia
        // a leitura do medidor com os hábitos estimados.
        ...(mode === 'habits' ? [['Economia possível por mês', formatCurrency(sim.monthlySavings)] as [string, string]] : []),
        // Média por morador/dia (com a meta da ONU que a tela exibe) e o
        // alerta de vazamento: antes só os totais iam para o PDF.
        ['Média por morador/dia', `${Math.round(sim.litersPerPersonDay)} L/pessoa/dia (meta ONU: até 110 L)`],
        ...(leakRow ? [leakRow] : []),
        // "Distribuição do Consumo por Uso" (só no modo hábitos, onde a
        // tela a exibe) e o "Detalhamento Progressivo da Fatura": antes
        // só os totais iam para o PDF.
        ...(mode === 'habits'
          ? sim.breakdown.map(
              (b) =>
                [
                  `Consumo — ${b.label}`,
                  `${Math.round(b.liters).toLocaleString('pt-BR')} L (${b.percent.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%)`,
                ] as [string, string],
            )
          : []),
        ...sim.billing.bands.map(
          (band, idx) =>
            [`Tarifa — ${band.name}`, buildWaterBandValue(band, idx === 0)] as [string, string],
        ),
      ],
    });
    return () => clearSimulation();
  }, [sim, mode, tariff, leakType, registerSimulation, clearSimulation]);

  const unTargetBadge =
    sim.litersPerPersonDay <= 110
      ? { text: 'Dentro da meta da ONU (≤ 110 L/pessoa/dia)', cls: 'bg-emerald-100 text-emerald-800' }
      : sim.litersPerPersonDay <= 160
        ? { text: 'Consumo moderado (acima dos 110 L da ONU)', cls: 'bg-amber-100 text-amber-800' }
        : { text: 'Consumo elevado (alerta de desperdício)', cls: 'bg-rose-100 text-rose-800' };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{`Calculadora de Conta de Água ${ACTIVE_YEAR} | Consumo em m³`}</title>
        <meta
          name="description"
          content="Estime sua conta de água mensal em m³ por hábitos ou leitura do hidrômetro, compare tarifas (Sabesp, Copasa, Sanepar) e identifique vazamentos."
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/consumo-agua" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: `Calculadora de Conta de Água ${ACTIVE_YEAR} | Consumo em m³`,
          description: 'Estime sua conta de água mensal em m³ por hábitos ou leitura do hidrômetro, compare tarifas (Sabesp, Copasa, Sanepar) e identifique vazamentos.',
          url: 'https://calculadorasalariobr.vercel.app/consumo-agua',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-sky-100 text-sky-700 rounded-2xl">
              <Droplets className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Simulador Avançado de Consumo e Conta de Água (m³)
              </h1>
              <p className="text-sm text-slate-500">
                Calcule consumo em m³/litros por hábitos ou hidrômetro, faixas progressivas, esgoto e vazamentos.
              </p>
            </div>
          </div>

          <div className="flex gap-2 bg-slate-100 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setMode('habits')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                mode === 'habits' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              <Home className="w-4 h-4" /> Por Hábitos
            </button>
            <button
              type="button"
              onClick={() => setMode('meter')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                mode === 'meter' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              <Gauge className="w-4 h-4" /> Hidrômetro (m³)
            </button>
          </div>
        </div>

        {mode === 'habits' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1" htmlFor="water-bill-moradores-na-casa">
                Moradores na Casa
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={residents}
                onChange={(e) => setResidents(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900" id="water-bill-moradores-na-casa" />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1" htmlFor="water-bill-banhos-pessoa-dia">
                Banhos / Pessoa / Dia
              </label>
              <input
                type="number"
                min="0"
                max="5"
                value={showersPerPerson}
                onChange={(e) => setShowersPerPerson(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900" id="water-bill-banhos-pessoa-dia" />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1" htmlFor="water-bill-duracao-media-do-banho-min">
                Duração Média do Banho (min)
              </label>
              <input
                type="number"
                min="1"
                max="60"
                value={showerMinutes}
                onChange={(e) => setShowerMinutes(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900" id="water-bill-duracao-media-do-banho-min" />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1" htmlFor="water-bill-tipo-de-chuveiro-l-min">
                Tipo de Chuveiro (L/min)
              </label>
              <select
                value={showerFlowLpm}
                onChange={(e) => setShowerFlowLpm(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-semibold text-slate-800 bg-white"
               id="water-bill-tipo-de-chuveiro-l-min">
                <option value={6}>Elétrico Econômico (6 L/min)</option>
                <option value={9}>Elétrico Padrão (9 L/min)</option>
                <option value={15}>Ducha a Gás / Alta Pressão (15 L/min)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1" htmlFor="water-bill-descargas-pessoa-dia">
                Descargas / Pessoa / Dia
              </label>
              <input
                type="number"
                min="0"
                max="15"
                value={flushesPerPerson}
                onChange={(e) => setFlushesPerPerson(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900" id="water-bill-descargas-pessoa-dia" />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1" htmlFor="water-bill-valvula-caixa-de-descarga">
                Válvula / Caixa de Descarga
              </label>
              <select
                value={flushLiters}
                onChange={(e) => setFlushLiters(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-semibold text-slate-800 bg-white"
               id="water-bill-valvula-caixa-de-descarga">
                <option value={6}>Caixa Acoplada Moderna (6 L)</option>
                <option value={12}>Válvula de Parede Antiga (12 L)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1" htmlFor="water-bill-lavagens-de-roupa-semana">
                Lavagens de Roupa / Semana
              </label>
              <input
                type="number"
                min="0"
                max="21"
                value={laundryPerWeek}
                onChange={(e) => setLaundryPerWeek(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900" id="water-bill-lavagens-de-roupa-semana" />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1" htmlFor="water-bill-litros-por-ciclo-da-maquina">
                Litros por Ciclo da Máquina
              </label>
              <input
                type="number"
                min="30"
                max="300"
                value={laundryLiters}
                onChange={(e) => setLaundryLiters(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900" id="water-bill-litros-por-ciclo-da-maquina" />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1" htmlFor="water-bill-torneira-louca-min-dia">
                Torneira Louça (min/dia)
              </label>
              <input
                type="number"
                min="0"
                max="120"
                value={dishMinutesPerDay}
                onChange={(e) => setDishMinutesPerDay(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900" id="water-bill-torneira-louca-min-dia" />
              <p className="text-[11px] text-slate-500 mt-1">
                Considera torneira de {DISH_FLOW_LPM} L/min (valor fixo da estimativa).
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1" htmlFor="water-bill-lavagem-quintal-carro-vezes-mes">
                Lavagem Quintal/Carro (vezes/mês)
              </label>
              <input
                type="number"
                min="0"
                max="30"
                value={hoseUsesPerMonth}
                onChange={(e) => setHoseUsesPerMonth(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900" id="water-bill-lavagem-quintal-carro-vezes-mes" />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1" htmlFor="water-bill-simular-vazamento-oculto-ou-visivel">
                Simular Vazamento Oculto ou Visível
              </label>
              <select
                value={leakType}
                onChange={(e) => setLeakType(e.target.value as LeakType)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-semibold text-slate-800 bg-white"
               id="water-bill-simular-vazamento-oculto-ou-visivel">
                {(Object.keys(LEAK_LITERS_PER_DAY) as LeakType[]).map((key) => (
                  <option key={key} value={key}>
                    {LEAK_LITERS_PER_DAY[key].label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1" htmlFor="water-bill-leitura-anterior-m3">
                Leitura Anterior (m³)
              </label>
              <input
                type="number"
                min="0"
                value={previousReading}
                onChange={(e) => setPreviousReading(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900" id="water-bill-leitura-anterior-m3" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1" htmlFor="water-bill-leitura-atual-m3">
                Leitura Atual (m³)
              </label>
              <input
                type="number"
                min="0"
                value={currentReading}
                onChange={(e) => setCurrentReading(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900" id="water-bill-leitura-atual-m3" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1" htmlFor="water-bill-moradores-para-media-pessoa">
                Moradores (para média/pessoa)
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={residents}
                onChange={(e) => setResidents(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900" id="water-bill-moradores-para-media-pessoa" />
            </div>
          </div>
        )}

        {/* Configuração Tarifária */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5 pt-5 border-t border-slate-100">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1" htmlFor="water-bill-companhia-estrutura-tarifaria">
              Companhia / Estrutura Tarifária
            </label>
            <select
              value={presetKey}
              onChange={(e) => handlePresetChange(e.target.value as TariffPresetKey)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-semibold text-slate-800 bg-white"
             id="water-bill-companhia-estrutura-tarifaria">
              {(Object.keys(TARIFF_PRESETS) as Exclude<TariffPresetKey, 'custom'>[]).map((k) => (
                <option key={k} value={k}>
                  {TARIFF_PRESETS[k].label}
                </option>
              ))}
              <option value="custom">Personalizada (Informar Tarifa)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1" htmlFor="water-bill-taxa-de-esgoto">
              Taxa de Esgoto (%)
            </label>
            <select
              value={sewagePercent}
              onChange={(e) => setSewagePercent(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-semibold text-slate-800 bg-white"
             id="water-bill-taxa-de-esgoto">
              <option value={100}>100% sobre Água (Padrão SP/MG)</option>
              <option value={80}>80% sobre Água (Padrão PR)</option>
              <option value={74}>74% sobre Água (Copasa — esgoto dinâmico)</option>
              <option value={50}>50% sobre Água</option>
              <option value={0}>0% (Sem rede de esgoto / Fossa)</option>
            </select>
          </div>

          {presetKey === 'custom' && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1" htmlFor="water-bill-min-10-m3-r">Mín. 10 m³ (R$)</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={customMinFixed}
                  onChange={(e) => setCustomMinFixed(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold text-sm" id="water-bill-min-10-m3-r" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1" htmlFor="water-bill-exced-r-m3">Exced. R$/m³</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={customExcessRate}
                  onChange={(e) => setCustomExcessRate(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold text-sm" id="water-bill-exced-r-m3" />
              </div>
            </div>
          )}
        </div>

        <p className="text-[11px] text-slate-500 leading-relaxed mt-3">
          {tariff.source} Valores de água; o esgoto é calculado sobre o custo da água no percentual acima.
          Confira sua fatura: tarifas variam por município e categoria (residencial/social).
        </p>

        {/* Resultados Principais */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <div className="p-5 rounded-2xl bg-sky-50 border border-sky-200">
            <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Consumo Mensal</p>
            <p className="text-3xl font-black text-sky-950 mt-1">
              {sim.totalM3.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m³
            </p>
            <p className="text-xs text-sky-700 mt-1">
              {Math.round(sim.totalLiters).toLocaleString('pt-BR')} litros/mês
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Conta Total Estimada</p>
            <p className="text-3xl font-black text-emerald-950 mt-1">
              R$ {sim.billing.totalBill.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-emerald-700 mt-1">
              Água {formatCurrency(sim.billing.waterCost)} + Esgoto {formatCurrency(sim.billing.sewageCost)} (R${' '}
              {(sim.billing.totalBill * 12).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}/ano)
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Média por Morador/Dia</p>
            <p className="text-3xl font-black text-slate-900 mt-1">
              {Math.round(sim.litersPerPersonDay)} L
            </p>
            <span className={`inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${unTargetBadge.cls}`}>
              {unTargetBadge.text}
            </span>
          </div>
        </div>
      </div>

      {/* Distribuição por Uso + Simulador de Economia */}
      {mode === 'habits' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-4">
            <h2 className="text-lg font-black text-slate-900">Distribuição do Consumo por Uso</h2>
            <div className="space-y-3">
              {sim.breakdown.map((b) => (
                <div key={b.label}>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>{b.label}</span>
                    <span>
                      {Math.round(b.liters).toLocaleString('pt-BR')} L ({b.percent.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full ${b.color}`} style={{ width: `${Math.min(100, b.percent)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between space-y-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-emerald-600" /> Simulador de Economia Real
              </h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Ao reduzir o banho para <strong>{sim.reducedMinutes} minutos</strong>
                {leakType !== 'none' ? ' e consertar o vazamento' : ''}, sua casa economiza{' '}
                <strong>{sim.savedM3.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m³/mês</strong>:
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <div className="text-xs font-bold uppercase text-emerald-700">Economia Estimada</div>
              <div className="text-2xl font-black text-emerald-950 mt-1">
                {formatCurrency(sim.monthlySavings)}/mês • {formatCurrency(sim.annualSavings)}/ano
              </div>
            </div>

            {leakType !== 'none' && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  O vazamento selecionado desperdiça{' '}
                  <strong>{(LEAK_LITERS_PER_DAY[leakType].litersPerDay * 0.03).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m³/mês</strong> e pode jogar sua conta para faixas tarifárias bem mais caras!
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tabela Progressiva de Faturamento */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
        <h2 className="text-lg font-black text-slate-900 mb-3">
          Detalhamento Progressivo da Fatura ({tariff.label})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4 font-bold">Faixa de Consumo</th>
                <th className="py-2 pr-4 font-bold">Volume Faturado</th>
                <th className="py-2 pr-4 font-bold">Tarifa</th>
                <th className="py-2 font-bold text-right">Subtotal Água</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {sim.billing.bands.map((band, idx) => (
                <tr key={band.name}>
                  <td className="py-2.5 pr-4 font-semibold">{band.name}</td>
                  <td className="py-2.5 pr-4">{band.m3InBand.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m³</td>
                  <td className="py-2.5 pr-4">
                    {idx === 0 ? `Fixa ${formatCurrency(band.unitRate)}` : `${formatCurrency(band.unitRate)}/m³`}
                  </td>
                  <td className="py-2.5 font-bold text-right">{formatCurrency(band.subtotal)}</td>
                </tr>
              ))}
              <tr className="bg-slate-50 font-black text-slate-900">
                <td className="py-2.5 pr-4" colSpan={3}>Esgoto ({sewagePercent}% sobre Água)</td>
                <td className="py-2.5 text-right">{formatCurrency(sim.billing.sewageCost)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
