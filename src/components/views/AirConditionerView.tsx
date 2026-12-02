import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import Schema from '../Schema';
import { Wind } from 'lucide-react';

type InmetroTier = 'inverter_a_plus' | 'inverter_a' | 'convencional_a' | 'convencional_bc' | 'convencional_df';
type EquipmentSource = 'btu' | 'idrs' | 'inmetro_kwh_year';

const BTU_OPTIONS = [9000, 12000, 18000, 24000, 30000];

const INMETRO_FACTOR: Record<InmetroTier, { label: string; kwPer1000Btu: number }> = {
  inverter_a_plus: { label: 'Dual Inverter / Inverter A+++ (Ultra Econômico)', kwPer1000Btu: 0.055 },
  inverter_a: { label: 'Inverter — Selo INMETRO A (Econômico)', kwPer1000Btu: 0.068 },
  convencional_a: { label: 'Convencional — Selo INMETRO A', kwPer1000Btu: 0.092 },
  convencional_bc: { label: 'Convencional — Selo INMETRO B/C', kwPer1000Btu: 0.115 },
  convencional_df: { label: 'Antigo / Sem Inverter — Selo INMETRO D–F', kwPer1000Btu: 0.135 },
};

const AirConditionerView: React.FC = () => {
  const [sourceMode, setSourceMode] = useState<EquipmentSource>('btu');
  const [btu, setBtu] = useState<number>(12000);
  const [tier, setTier] = useState<InmetroTier>('inverter_a');
  const [idrsValue, setIdrsValue] = useState<number>(7.01);
  const [inmetroKwhYear, setInmetroKwhYear] = useState<number>(415);
  const [kwhPrice, setKwhPrice] = useState<number>(0.85);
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
  const [strongSun, setStrongSun] = useState<boolean>(false);
  const [highCeiling, setHighCeiling] = useState<boolean>(false);
  const [topFloorRoof, setTopFloorRoof] = useState<boolean>(false);
  const [largeWindow, setLargeWindow] = useState<boolean>(false);

  const sim = useMemo(() => {
    let kwPerHour = (btu / 1000) * INMETRO_FACTOR[tier].kwPer1000Btu;
    if (advancedMode && sourceMode === 'idrs') {
      // Fórmula oficial IDRS (Wh/Wh): Potência (kW) = (BTU * 0,293071 / 1000) / IDRS
      kwPerHour = idrsValue > 0 ? (btu * 0.293071) / 1000 / idrsValue : kwPerHour;
    } else if (advancedMode && sourceMode === 'inmetro_kwh_year') {
      // Etiqueta INMETRO nova (IDRS): consumo anual padrão baseado em 2.080h/ano
      kwPerHour = inmetroKwhYear / 2080;
    }

    const costPerHour = kwPerHour * kwhPrice;

    const monthlyHours = advancedMode
      ? (weekdayHours * 5 + weekendHours * 2) * 4.33
      : hoursPerDay * daysPerMonth;

    const monthlyKwh = kwPerHour * monthlyHours;
    const monthlyCost = monthlyKwh * kwhPrice;

    return {
      kwPerHour,
      costPerHour,
      monthlyHours,
      annualHours: monthlyHours * 12,
      monthlyKwh,
      annualKwh: monthlyKwh * 12,
      dailyCost: monthlyCost / (advancedMode ? 30 : Math.max(1, daysPerMonth)),
      monthlyCost,
      annualCost: monthlyCost * 12,
    };
  }, [sourceMode, btu, tier, idrsValue, inmetroKwhYear, kwhPrice, advancedMode, hoursPerDay, daysPerMonth, weekdayHours, weekendHours]);

  const btuSizing = useMemo(() => {
    const basePerSqm = strongSun ? 800 : 600;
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
    return {
      areaBtu,
      peopleBtu,
      electronicsBtu,
      windowBtu,
      roofBtu,
      ceilingBtu,
      exactBtu,
      recommendedCommercial,
    };
  }, [roomArea, peopleCount, electronicsCount, strongSun, highCeiling, topFloorRoof, largeWindow]);

  const pageTitle = `Simulador de Consumo de Ar-Condicionado ${ACTIVE_YEAR} | BTU, Inverter e INMETRO`;
  const pageDesc = `Calcule quanto gasta o ar-condicionado na conta de luz em ${ACTIVE_YEAR} pela etiqueta do INMETRO (kWh/mês ou kWh/ano), BTU, Inverter e horas de uso.`;

  const equipmentLabel =
    !advancedMode || sourceMode === 'btu'
      ? `${btu.toLocaleString('pt-BR')} BTU (${INMETRO_FACTOR[tier].label})`
      : sourceMode === 'idrs'
        ? `${btu.toLocaleString('pt-BR')} BTU (IDRS ${idrsValue.toLocaleString('pt-BR')})`
        : `${btu.toLocaleString('pt-BR')} BTU (INMETRO ${inmetroKwhYear.toLocaleString('pt-BR')} kWh/ano)`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/ar-condicionado" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/ar-condicionado',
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
              onClick={() => {
                setAdvancedMode(false);
                setSourceMode('btu');
              }}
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

          {advancedMode && (
            <div className="space-y-2">
              <span className="block text-xs font-black uppercase tracking-wider text-slate-500">
                Método de Eficiência (Avançado)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { id: 'idrs', label: 'Índice IDRS (ex: 7,01)' },
                  { id: 'inmetro_kwh_year', label: 'INMETRO (kWh/ano)' },
                  { id: 'btu', label: 'Por Selo INMETRO' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSourceMode(m.id as EquipmentSource)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all ${
                      sourceMode === m.id
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {(!advancedMode || sourceMode === 'btu') && (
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
          )}

          {advancedMode && sourceMode === 'idrs' && (
            <div className="space-y-2">
              <InputGroup
                label="Índice de Desempenho (IDRS da Etiqueta)"
                value={idrsValue}
                onChange={(v) => setIdrsValue(Math.max(1, Number(v)))}
              />
              <p className="text-[11px] text-slate-500">
                Informe o IDRS da etiqueta nova do INMETRO (ex.: <strong>7,01</strong>). O simulador cruza com os <strong>{btu.toLocaleString('pt-BR')} BTU</strong> acima para calcular a potência exata em kW.
              </p>
            </div>
          )}

          {advancedMode && sourceMode === 'inmetro_kwh_year' && (
            <div className="space-y-2">
              <InputGroup
                label="Consumo Anual INMETRO IDRS (kWh/ano)"
                value={inmetroKwhYear}
                onChange={(v) => setInmetroKwhYear(Math.max(10, Number(v)))}
              />
              <p className="text-[11px] text-slate-500">
                Na etiqueta ENCE nova (IDRS), o consumo anual padrão considera 2.080 horas/ano. O simulador calcula a potência real (kW) do seu aparelho.
              </p>
            </div>
          )}

          {!advancedMode ? (
            <>
              <InputGroup label="Horas por Dia" value={hoursPerDay} onChange={(v) => setHoursPerDay(Math.min(24, Math.max(0, Number(v))))} />
              <InputGroup label="Dias no Mês" value={daysPerMonth} onChange={(v) => setDaysPerMonth(Math.min(31, Math.max(1, Number(v))))} />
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
            summaryText={`Ar-Condicionado ${equipmentLabel}: ${sim.monthlyKwh.toFixed(1)} kWh/mês | Custo/hora: ${formatCurrency(sim.costPerHour)} | Custo Mensal: ${formatCurrency(sim.monthlyCost)}`}
            shareUrl="https://calculadorasalariobr.com.br/ar-condicionado"
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-3">Detalhamento do Consumo</h2>
            <div className="flex items-center justify-between py-2 border-b border-slate-100 text-sm">
              <span className="text-slate-600 font-medium">Potência Média do Aparelho</span>
              <span className="font-black text-slate-900 tabular-nums">
                {sim.kwPerHour.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kW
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
                onClick={() => {
                  setSourceMode('btu');
                  setBtu(btuSizing.recommendedCommercial);
                }}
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
                <span className="block text-[11px] font-black uppercase text-slate-500">Incidência de Sol</span>
                <button
                  type="button"
                  onClick={() => setStrongSun((prev) => !prev)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-black transition-colors ${
                    strongSun ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {strongSun ? 'Sol forte à tarde' : 'Pouco sol / Sombra'}
                </button>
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
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AirConditionerView;
