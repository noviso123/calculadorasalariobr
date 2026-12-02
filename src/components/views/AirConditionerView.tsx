import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import Schema from '../Schema';
import { Wind } from 'lucide-react';

type InmetroTier = 'inverter_a' | 'convencional_a' | 'convencional_bc';
type EquipmentSource = 'btu' | 'inmetro_kwh_month' | 'inmetro_kwh_year';

const BTU_OPTIONS = [9000, 12000, 18000, 24000, 30000];

const INMETRO_FACTOR: Record<InmetroTier, { label: string; kwPer1000Btu: number }> = {
  inverter_a: { label: 'Inverter — Selo INMETRO A (Econômico)', kwPer1000Btu: 0.068 },
  convencional_a: { label: 'Convencional — Selo INMETRO A', kwPer1000Btu: 0.092 },
  convencional_bc: { label: 'Convencional — Selo INMETRO B/C', kwPer1000Btu: 0.115 },
};

const AirConditionerView: React.FC = () => {
  const [sourceMode, setSourceMode] = useState<EquipmentSource>('btu');
  const [btu, setBtu] = useState<number>(12000);
  const [tier, setTier] = useState<InmetroTier>('inverter_a');
  const [inmetroKwhMonth, setInmetroKwhMonth] = useState<number>(20.4);
  const [inmetroKwhYear, setInmetroKwhYear] = useState<number>(480);
  const [kwhPrice, setKwhPrice] = useState<number>(0.85);
  const [advancedMode, setAdvancedMode] = useState<boolean>(false);

  // Modo rápido
  const [hoursPerDay, setHoursPerDay] = useState<number>(8);
  const [daysPerMonth, setDaysPerMonth] = useState<number>(30);

  // Modo avançado (Seg-Sex vs Fim de semana)
  const [weekdayHours, setWeekdayHours] = useState<number>(8);
  const [weekendHours, setWeekendHours] = useState<number>(12);

  const sim = useMemo(() => {
    let kwPerHour = (btu / 1000) * INMETRO_FACTOR[tier].kwPer1000Btu;
    if (sourceMode === 'inmetro_kwh_month') {
      // Etiqueta INMETRO antiga: consumo mensal padrão baseado em 1h/dia x 30 dias = 30h/mês
      kwPerHour = inmetroKwhMonth / 30;
    } else if (sourceMode === 'inmetro_kwh_year') {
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
      monthlyKwh,
      monthlyCost,
      annualCost: monthlyCost * 12,
    };
  }, [sourceMode, btu, tier, inmetroKwhMonth, inmetroKwhYear, kwhPrice, advancedMode, hoursPerDay, daysPerMonth, weekdayHours, weekendHours]);

  const pageTitle = `Simulador de Consumo de Ar-Condicionado ${ACTIVE_YEAR} | BTU, Inverter e INMETRO`;
  const pageDesc = `Calcule quanto gasta o ar-condicionado na conta de luz em ${ACTIVE_YEAR} pela etiqueta do INMETRO (kWh/mês ou kWh/ano), BTU, Inverter e horas de uso.`;

  const equipmentLabel =
    sourceMode === 'btu'
      ? `${btu.toLocaleString('pt-BR')} BTU (${INMETRO_FACTOR[tier].label})`
      : sourceMode === 'inmetro_kwh_month'
        ? `Etiqueta INMETRO (${inmetroKwhMonth.toLocaleString('pt-BR')} kWh/mês)`
        : `Etiqueta INMETRO IDRS (${inmetroKwhYear.toLocaleString('pt-BR')} kWh/ano)`;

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
          <div className="space-y-2">
            <span className="block text-xs font-black uppercase tracking-wider text-slate-500">
              Origem do Consumo do Aparelho
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: 'btu', label: 'Por BTU + Selo' },
                { id: 'inmetro_kwh_month', label: 'INMETRO (kWh/mês)' },
                { id: 'inmetro_kwh_year', label: 'INMETRO (kWh/ano)' },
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

          {sourceMode === 'btu' && (
            <>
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
            </>
          )}

          {sourceMode === 'inmetro_kwh_month' && (
            <div className="space-y-2">
              <InputGroup
                label="Consumo da Etiqueta INMETRO (kWh/mês)"
                value={inmetroKwhMonth}
                onChange={(v) => setInmetroKwhMonth(Math.max(1, Number(v)))}
              />
              <p className="text-[11px] text-slate-500">
                Na etiqueta ENCE tradicional, o valor em kWh/mês considera 1h por dia (30h/mês). O simulador converte automaticamente para a sua rotina real abaixo.
              </p>
            </div>
          )}

          {sourceMode === 'inmetro_kwh_year' && (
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

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setAdvancedMode(false)}
              className={`py-2 px-3 rounded-xl text-xs font-bold border ${
                !advancedMode ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Cálculo Rápido
            </button>
            <button
              type="button"
              onClick={() => setAdvancedMode(true)}
              className={`py-2 px-3 rounded-xl text-xs font-bold border ${
                advancedMode ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Avançado (Semanal)
            </button>
          </div>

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
              <span className="text-slate-600 font-medium">Total de Horas no Mês</span>
              <span className="font-black text-slate-900 tabular-nums">
                {Math.round(sim.monthlyHours).toLocaleString('pt-BR')} h
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100 text-sm">
              <span className="text-slate-600 font-medium">Consumo Mensal Estimado</span>
              <span className="font-black text-slate-900 tabular-nums">
                {sim.monthlyKwh.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kWh
              </span>
            </div>
            <Row label="Custo Mensal na Conta de Luz" value={sim.monthlyCost} highlight />
          </div>
        </section>
      </div>
    </div>
  );
};

export default AirConditionerView;
