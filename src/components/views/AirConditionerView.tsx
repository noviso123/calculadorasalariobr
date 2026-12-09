import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { thermalLoadFactor } from '../../utils/airConditioner';
import { buildAirConditionerSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Wind } from 'lucide-react';

type InmetroTier = 'inverter_a_ultra' | 'inverter_a' | 'classe_b' | 'classe_c' | 'classe_de' | 'classe_f';

const BTU_OPTIONS = [9000, 12000, 18000, 24000, 30000];

// Faixas oficiais da Nova Etiqueta INMETRO (Portaria nº 269/2021 — PBE 2025/2026, base IDRS e 2.080h/ano)
const INMETRO_FACTOR: Record<InmetroTier, { label: string; idrs: number; badge: string }> = {
  inverter_a_ultra: { label: 'Inverter Ultra Econômico — Classe A (IDRS ~7,20)', idrs: 7.2, badge: 'A+' },
  inverter_a: { label: 'Inverter — Classe A INMETRO (IDRS ≥ 5,50)', idrs: 6.0, badge: 'A' },
  classe_b: { label: 'Classe B INMETRO (IDRS 5,00 a 5,49)', idrs: 5.25, badge: 'B' },
  classe_c: { label: 'Classe C INMETRO (IDRS 4,50 a 4,99)', idrs: 4.75, badge: 'C' },
  classe_de: { label: 'Convencional — Classe D/E INMETRO (IDRS 3,50 a 4,49)', idrs: 4.0, badge: 'D/E' },
  classe_f: { label: 'Antigo / Sem Inverter — Classe F INMETRO (IDRS < 3,50)', idrs: 3.2, badge: 'F' },
};

interface InmetroModelPreset {
  id: string;
  brand: string;
  model: string;
  btu: number;
  kwhYear: number;
  idrs: number;
  classe: string;
}

// Modelos populares do Catálogo INMETRO PBE (Portaria nº 269/2021 — valores de referência da etiqueta ENCE)
const INMETRO_MODELS: InmetroModelPreset[] = [
  { id: 'daikin-9', brand: 'Daikin', model: 'EcoSwing Smart R-32 9.000 BTU', btu: 9000, kwhYear: 302, idrs: 7.22, classe: 'A' },
  { id: 'lg-dual-9', brand: 'LG', model: 'Dual Inverter Voice +AI 9.000 BTU', btu: 9000, kwhYear: 363, idrs: 6.01, classe: 'A' },
  { id: 'samsung-wf-9', brand: 'Samsung', model: 'WindFree Connect Inverter 9.000 BTU', btu: 9000, kwhYear: 364, idrs: 6.0, classe: 'A' },
  { id: 'midea-xs-9', brand: 'Midea', model: 'Xtreme Save Connect 9.000 BTU', btu: 9000, kwhYear: 356, idrs: 6.13, classe: 'A' },
  { id: 'gree-gtop-9', brand: 'Gree', model: 'G-Top Auto Inverter 9.000 BTU', btu: 9000, kwhYear: 370, idrs: 5.9, classe: 'A' },
  { id: 'daikin-12', brand: 'Daikin', model: 'EcoSwing Smart R-32 12.000 BTU', btu: 12000, kwhYear: 412, idrs: 7.06, classe: 'A' },
  { id: 'lg-dual-12', brand: 'LG', model: 'Dual Inverter Voice +AI 12.000 BTU', btu: 12000, kwhYear: 484, idrs: 6.01, classe: 'A' },
  { id: 'samsung-wf-12', brand: 'Samsung', model: 'WindFree Connect Inverter 12.000 BTU', btu: 12000, kwhYear: 485, idrs: 6.0, classe: 'A' },
  { id: 'midea-xs-12', brand: 'Midea', model: 'Xtreme Save Connect 12.000 BTU', btu: 12000, kwhYear: 472, idrs: 6.16, classe: 'A' },
  { id: 'consul-inv-12', brand: 'Consul', model: 'Inverter Bem Estar 12.000 BTU', btu: 12000, kwhYear: 515, idrs: 5.65, classe: 'A' },
  { id: 'electrolux-12', brand: 'Electrolux', model: 'Color Adapt Inverter 12.000 BTU', btu: 12000, kwhYear: 505, idrs: 5.76, classe: 'A' },
  { id: 'elgin-eco-12', brand: 'Elgin', model: 'Eco II Inverter R-32 12.000 BTU', btu: 12000, kwhYear: 525, idrs: 5.54, classe: 'A' },
  { id: 'lg-dual-18', brand: 'LG', model: 'Dual Inverter Voice +AI 18.000 BTU', btu: 18000, kwhYear: 725, idrs: 6.02, classe: 'A' },
  { id: 'samsung-wf-18', brand: 'Samsung', model: 'WindFree Connect Inverter 18.000 BTU', btu: 18000, kwhYear: 730, idrs: 5.98, classe: 'A' },
  { id: 'midea-xs-18', brand: 'Midea', model: 'Xtreme Save Connect 18.000 BTU', btu: 18000, kwhYear: 710, idrs: 6.14, classe: 'A' },
  { id: 'lg-dual-24', brand: 'LG', model: 'Dual Inverter Voice +AI 24.000 BTU', btu: 24000, kwhYear: 970, idrs: 6.0, classe: 'A' },
  { id: 'daikin-24', brand: 'Daikin', model: 'EcoSwing Smart R-32 24.000 BTU', btu: 24000, kwhYear: 890, idrs: 6.53, classe: 'A' },
  { id: 'gree-30', brand: 'Gree', model: 'G-Top Inverter 30.000 BTU', btu: 30000, kwhYear: 1280, idrs: 5.68, classe: 'A' },
];

const AirConditionerView: React.FC = () => {
  const [btu, setBtu] = useState<number>(12000);
  const [tier, setTier] = useState<InmetroTier>('inverter_a');
  const [selectedModelId, setSelectedModelId] = useState<string>('');
  const [inmetroKwhYear, setInmetroKwhYear] = useState<number>(485);
  const [kwhPrice, setKwhPrice] = useState<number>(1.08);
  const [advancedMode, setAdvancedMode] = useState<boolean>(false);

  // Modo rápido
  const [hoursPerDay, setHoursPerDay] = useState<number>(8);
  const [daysPerMonth, setDaysPerMonth] = useState<number>(30);

  // Modo avançado (Seg-Sex vs Fim de semana)
  const [weekdayHours, setWeekdayHours] = useState<number>(8);
  const [weekendHours, setWeekendHours] = useState<number>(12);

  // Dimensionamento de BTUs do ambiente
  const [roomArea, setRoomArea] = useState<number>(15);
  const [peopleCount, setPeopleCount] = useState<number>(2);
  const [electronicsCount, setElectronicsCount] = useState<number>(1);
  const [sunExposure, setSunExposure] = useState<'shade' | 'morning' | 'afternoon'>('morning');
  const [highCeiling, setHighCeiling] = useState<boolean>(false);
  const [topFloorRoof, setTopFloorRoof] = useState<boolean>(false);
  const [largeWindow, setLargeWindow] = useState<boolean>(false);

  const handleSelectModel = (modelId: string) => {
    setSelectedModelId(modelId);
    const found = INMETRO_MODELS.find((m) => m.id === modelId);
    if (found) {
      setBtu(found.btu);
      setInmetroKwhYear(found.kwhYear);
      setAdvancedMode(true);
    }
  };

  const sim = useMemo(() => {
    // Fórmula oficial INMETRO (Portaria nº 269/2021 — ciclo sazonal de 2.080h/ano e fator 827h equivalentes)
    // Consumo Anual INMETRO (kWh/ano) = (BTU × 0,293071 × 827) / (IDRS × 1000)
    // Consumo Médio Real por Hora (kWh/h) = Consumo Anual INMETRO / 2080
    const computedIdrs = advancedMode
      ? inmetroKwhYear > 0
        ? (btu * 0.293071 * 827) / (inmetroKwhYear * 1000)
        : 0
      : INMETRO_FACTOR[tier].idrs;

    const estimatedAnnualInmetroKwh = advancedMode
      ? inmetroKwhYear
      : computedIdrs > 0
        ? (btu * 0.293071 * 827) / (computedIdrs * 1000)
        : 0;

    const kwPerHour = estimatedAnnualInmetroKwh > 0 ? estimatedAnnualInmetroKwh / 2080 : 0;

    const costPerHour = kwPerHour * kwhPrice;

    const monthlyHours = advancedMode
      ? (weekdayHours * 5 + weekendHours * 2) * 4.33
      : hoursPerDay * daysPerMonth;

    const monthlyKwh = kwPerHour * monthlyHours;
    const monthlyCost = monthlyKwh * kwhPrice;

    return {
      kwPerHour,
      computedIdrs,
      costPerHour,
      monthlyHours,
      annualHours: monthlyHours * 12,
      monthlyKwh,
      annualKwh: monthlyKwh * 12,
      dailyCost: monthlyCost / (advancedMode ? 30 : Math.max(1, daysPerMonth)),
      monthlyCost,
      annualCost: monthlyCost * 12,
    };
  }, [btu, tier, inmetroKwhYear, kwhPrice, advancedMode, hoursPerDay, daysPerMonth, weekdayHours, weekendHours]);

  const btuSizing = useMemo(() => {
    const basePerSqm = sunExposure === 'afternoon' ? 800 : sunExposure === 'morning' ? 700 : 600;
    const areaBtu = roomArea * basePerSqm;
    const peopleBtu = Math.max(0, peopleCount - 1) * 600;
    const electronicsBtu = electronicsCount * 600;
    const windowBtu = largeWindow ? 800 : 0;
    const roofBtu = topFloorRoof ? Math.round(roomArea * 150) : 0;
    const subtotal = areaBtu + peopleBtu + electronicsBtu + windowBtu + roofBtu;
    const ceilingBtu = highCeiling ? Math.round(subtotal * 0.15) : 0;
    const exactBtu = subtotal + ceilingBtu;
    const recommendedCommercial =
      BTU_OPTIONS.find((opt) => opt >= exactBtu) ?? BTU_OPTIONS[BTU_OPTIONS.length - 1];
    const thermalLoadFactorValue = thermalLoadFactor(exactBtu, btu);
    return {
      areaBtu,
      peopleBtu,
      electronicsBtu,
      windowBtu,
      roofBtu,
      ceilingBtu,
      exactBtu,
      recommendedCommercial,
      thermalLoadFactor: thermalLoadFactorValue,
    };
  }, [roomArea, peopleCount, electronicsCount, sunExposure, highCeiling, topFloorRoof, largeWindow, btu]);

  const pageTitle = `Consumo de Ar-Condicionado ${ACTIVE_YEAR} | BTU, kWh e IDRS`;
  const pageDesc = `Calcule quanto gasta o ar-condicionado na conta de luz em ${ACTIVE_YEAR} pela etiqueta do INMETRO (kWh/mês ou kWh/ano), BTU, Inverter e horas de uso.`;

  const equipmentLabel = !advancedMode
    ? `${btu.toLocaleString('pt-BR')} BTU (${INMETRO_FACTOR[tier].label})`
    : `${btu.toLocaleString('pt-BR')} BTU (INMETRO ${inmetroKwhYear.toLocaleString('pt-BR')} kWh/ano · IDRS ${sim.computedIdrs.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`;

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Ar-Condicionado ${ACTIVE_YEAR}`,
      rows: [
        ['Equipamento', equipmentLabel],
        ['Consumo mensal', `${sim.monthlyKwh.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kWh/mês`],
        ['Custo por hora', formatCurrency(sim.costPerHour)],
        ['Custo mensal', formatCurrency(sim.monthlyCost)],
        ['Custo anual', formatCurrency(sim.annualCost)],
      ],
    });
    return () => clearSimulation();
  }, [sim, equipmentLabel, registerSimulation, clearSimulation]);

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/ar-condicionado" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/ar-condicionado',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Wind size={14} /> Energia &amp; Casa {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Simulador de Consumo de Ar-Condicionado ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Calcule o gasto real na conta de luz informando o consumo da <strong>Etiqueta do INMETRO (kWh/mês ou kWh/ano)</strong> ou estimando por BTU e tecnologia.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          {/* Seletor Principal: Simples vs Avançado Completo */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl">
            <button
              type="button"
              onClick={() => setAdvancedMode(false)}
              className={`py-2.5 px-3 rounded-xl text-xs font-black transition-all ${
                !advancedMode ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cálculo Simples
            </button>
            <button
              type="button"
              onClick={() => setAdvancedMode(true)}
              className={`py-2.5 px-3 rounded-xl text-xs font-black transition-all ${
                advancedMode ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Avançado Completo
            </button>
          </div>

          {/* Seletor rápido de Modelos Reais — Catálogo INMETRO PBE */}
          <div className="space-y-1.5">
            <label htmlFor="inmetro-model-select" className="block text-xs font-black uppercase tracking-wider text-slate-500">
              Modelo de Referência (Catálogo INMETRO PBE)
            </label>
            <select
              id="inmetro-model-select"
              value={selectedModelId}
              onChange={(e) => handleSelectModel(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              <option value="">Selecionar modelo popular (preenche BTU e kWh/ano)...</option>
              {INMETRO_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.brand} {m.model} — {m.kwhYear} kWh/ano (IDRS {m.idrs.toFixed(2)} · Classe {m.classe})
                </option>
              ))}
            </select>
          </div>

          {/* Capacidade (BTU/h) sempre visível nos 2 modos */}
          <div className="space-y-2">
            <span className="block text-xs font-black uppercase tracking-wider text-slate-500">
              Capacidade (BTU/h)
            </span>
            <PresetChips
              items={BTU_OPTIONS.map((b) => ({
                label: `${b.toLocaleString('pt-BR')} BTU`,
                active: btu === b,
                onClick: () => setBtu(b),
              }))}
            />
          </div>

          {!advancedMode ? (
            <div className="space-y-2">
              <span className="block text-xs font-black uppercase tracking-wider text-slate-500">
                Tecnologia &amp; Selo INMETRO
              </span>
              <div className="grid grid-cols-1 gap-2">
                {(Object.keys(INMETRO_FACTOR) as InmetroTier[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setTier(k)}
                    className={`py-2.5 px-3.5 rounded-xl text-xs font-bold border text-left transition-all ${
                      tier === k ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {INMETRO_FACTOR[k].label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <InputGroup
                label="Consumo Anual INMETRO (kWh/ano)"
                value={inmetroKwhYear}
                onChange={(v) => setInmetroKwhYear(Math.max(0, Number(v)))}
              />
              <p className="text-[11px] text-slate-500">
                Informe o consumo anual da etiqueta do INMETRO (base 2.080h/ano). O simulador calcula automaticamente a potência (kW) e o <strong>Índice IDRS</strong>.
              </p>
            </div>
          )}

          {!advancedMode ? (
            <>
              <InputGroup label="Horas por Dia" value={hoursPerDay} onChange={(v) => setHoursPerDay(Math.min(24, Math.max(0, Number(v))))} />
              <InputGroup label="Dias no Mês" value={daysPerMonth} onChange={(v) => setDaysPerMonth(Math.min(31, Math.max(0, Number(v))))} />
            </>
          ) : (
            <>
              <InputGroup label="Horas/dia (Segunda a Sexta)" value={weekdayHours} onChange={(v) => setWeekdayHours(Math.min(24, Math.max(0, Number(v))))} />
              <InputGroup label="Horas/dia (Sábado e Domingo)" value={weekendHours} onChange={(v) => setWeekendHours(Math.min(24, Math.max(0, Number(v))))} />
            </>
          )}

          <InputGroup label="Tarifa de Energia (R$/kWh)" value={kwhPrice} onChange={(v) => setKwhPrice(Math.max(0, Number(v)))} isCurrency />
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Custo por Hora" value={sim.costPerHour} />
            <ResultCard label="Custo Mensal Estimado" value={sim.monthlyCost} isMain />
            <ResultCard label="Custo Anual (12 meses)" value={sim.annualCost} />
          </div>

          <ShareResultActions
            summaryText={buildAirConditionerSummaryText({
              equipmentLabel,
              monthlyKwh: sim.monthlyKwh,
              costPerHour: sim.costPerHour,
              monthlyCost: sim.monthlyCost,
            })}
            shareUrl="https://calculadorasalariobr.vercel.app/ar-condicionado"
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-3">Detalhamento do Consumo</h2>
            <div className="flex items-center justify-between py-2 border-b border-slate-100 text-sm">
              <span className="text-slate-600 font-medium">Consumo médio por hora de uso</span>
              <span className="font-black text-slate-900 tabular-nums">
                {sim.kwPerHour.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kW
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Média sobre o ciclo INMETRO de 2.080 h/ano — não é a potência instantânea com o compressor ligado
              (num aparelho de 12.000 BTU ela fica em ~0,6–1,0 kW). O custo mensal usa essa média e está correto.
            </p>
            <div className="flex items-center justify-between py-2 border-b border-slate-100 text-sm">
              <span className="text-slate-600 font-medium">Índice IDRS Estimado (Eficiência)</span>
              <span className="font-black text-blue-700 tabular-nums">
                {sim.computedIdrs.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Wh/Wh
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100 text-sm">
              <span className="text-slate-600 font-medium">Total de Horas (Mês / Ano)</span>
              <span className="font-black text-slate-900 tabular-nums">
                {Math.round(sim.monthlyHours).toLocaleString('pt-BR')} h/mês · {Math.round(sim.annualHours).toLocaleString('pt-BR')} h/ano
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100 text-sm">
              <span className="text-slate-600 font-medium">Consumo Estimado (Mês / Ano)</span>
              <span className="font-black text-slate-900 tabular-nums">
                {sim.monthlyKwh.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kWh/mês · {sim.annualKwh.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} kWh/ano
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100 text-sm">
              <span className="text-slate-600 font-medium">Custo Diário Estimado</span>
              <span className="font-black text-slate-900 tabular-nums">{formatCurrency(sim.dailyCost)}/dia</span>
            </div>
            <Row label="Custo Mensal na Conta de Luz" value={sim.monthlyCost} highlight />
          </div>

          {/* Dimensionamento de BTUs */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-black text-slate-800">Quantos BTUs preciso para o meu ambiente?</h2>
                <p className="text-xs text-slate-500">Calcule a capacidade ideal pelo tamanho do quarto/sala, sol e pessoas.</p>
              </div>
              <button
                type="button"
                onClick={() => setBtu(btuSizing.recommendedCommercial)}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black transition-colors shrink-0"
              >
                Aplicar {btuSizing.recommendedCommercial.toLocaleString('pt-BR')} BTU acima
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="space-y-1">
                <span className="block text-[11px] font-black uppercase text-slate-500">Área (m²)</span>
                <input
                  type="number"
                  min="4"
                  max="120"
                  value={roomArea}
                  onChange={(e) => setRoomArea(Math.max(4, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold text-slate-800 text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="block text-[11px] font-black uppercase text-slate-500">Pessoas</span>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={peopleCount}
                  onChange={(e) => setPeopleCount(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold text-slate-800 text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="block text-[11px] font-black uppercase text-slate-500">Eletrônicos</span>
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={electronicsCount}
                  onChange={(e) => setElectronicsCount(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold text-slate-800 text-sm"
                />
              </label>
              <div className="space-y-1">
                <label htmlFor="air-conditioner-incidencia-de-sol" className="block text-[11px] font-black uppercase text-slate-500">Incidência de Sol</label>
                <select
                  id="air-conditioner-incidencia-de-sol"
                  value={sunExposure}
                  onChange={(e) => setSunExposure(e.target.value as 'shade' | 'morning' | 'afternoon')}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold text-slate-800 text-xs bg-white"
                >
                  <option value="shade">Pouco sol / Sombra</option>
                  <option value="morning">Sol da Manhã</option>
                  <option value="afternoon">Sol da Tarde (Forte)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setHighCeiling((prev) => !prev)}
                className={`px-3 py-2 rounded-xl border text-xs font-bold transition-colors ${
                  highCeiling ? 'bg-blue-50 border-blue-300 text-blue-800' : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                {highCeiling ? '✓ Pé-direito alto (+3m)' : 'Pé-direito padrão (~2,7m)'}
              </button>
              <button
                type="button"
                onClick={() => setTopFloorRoof((prev) => !prev)}
                className={`px-3 py-2 rounded-xl border text-xs font-bold transition-colors ${
                  topFloorRoof ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                {topFloorRoof ? '✓ Último andar / Telhado' : 'Andar intermediário / Térreo'}
              </button>
              <button
                type="button"
                onClick={() => setLargeWindow((prev) => !prev)}
                className={`px-3 py-2 rounded-xl border text-xs font-bold transition-colors ${
                  largeWindow ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                {largeWindow ? '✓ Janela grande sem blackout' : 'Janela normal / Blackout'}
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-slate-600">
                <span>Área ({roomArea} m²): <strong>{btuSizing.areaBtu.toLocaleString('pt-BR')} BTU</strong></span>
                <span>Pessoas extras: <strong>{btuSizing.peopleBtu.toLocaleString('pt-BR')} BTU</strong></span>
                <span>Eletrônicos: <strong>{btuSizing.electronicsBtu.toLocaleString('pt-BR')} BTU</strong></span>
                {btuSizing.windowBtu > 0 && (
                  <span>Janela sem blackout: <strong>+{btuSizing.windowBtu.toLocaleString('pt-BR')} BTU</strong></span>
                )}
                {btuSizing.roofBtu > 0 && (
                  <span>Telhado / Último andar: <strong>+{btuSizing.roofBtu.toLocaleString('pt-BR')} BTU</strong></span>
                )}
                {btuSizing.ceilingBtu > 0 && (
                  <span>Pé-direito alto (+15%): <strong>+{btuSizing.ceilingBtu.toLocaleString('pt-BR')} BTU</strong></span>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 text-sm">
                <div>
                  <span className="text-slate-500 font-medium">Capacidade calculada: </span>
                  <strong className="text-slate-900">{btuSizing.exactBtu.toLocaleString('pt-BR')} BTU/h</strong>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Modelo ideal: </span>
                  <strong className="text-blue-700">{btuSizing.recommendedCommercial.toLocaleString('pt-BR')} BTU</strong>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 pt-1">
                Fator de carga térmica do ambiente sobre {btu.toLocaleString('pt-BR')} BTU: <strong>{(btuSizing.thermalLoadFactor * 100).toFixed(0)}%</strong>.
                {btuSizing.thermalLoadFactor < 0.85 && (
                  <> Aparelho superdimensionado para o ambiente (liga/desliga com frequência e gasta mais).</>
                )}
                {btuSizing.thermalLoadFactor > 1.35 && (
                  <> Aparelho subdimensionado: a capacidade está bem abaixo da calculada para o ambiente.</>
                )}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AirConditionerView;
