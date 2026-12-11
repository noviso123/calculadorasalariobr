import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { ANEEL_FLAG_REFERENCE, referenceLabel } from '../../data/referenceRates';
import { buildEnergyCostSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Zap } from 'lucide-react';

type TariffFlag = 'verde' | 'amarela' | 'vermelha1' | 'vermelha2' | 'escassez';

// Valores ANEEL 2026 do módulo central (`referenceRates.ts`); a bandeira
// de escassez hídrica (R$ 9,49/100 kWh) não estava na lista (F3-B13).
const FLAG_OPTIONS: Record<TariffFlag, { label: string; extraPerKwh: number }> = {
  verde: { label: 'Bandeira Verde (Sem acréscimo)', extraPerKwh: ANEEL_FLAG_REFERENCE.greenPerKwh },
  amarela: { label: 'Bandeira Amarela (+R$ 0,01885/kWh)', extraPerKwh: ANEEL_FLAG_REFERENCE.yellowPerKwh },
  vermelha1: { label: 'Vermelha Patamar 1 (+R$ 0,04463/kWh)', extraPerKwh: ANEEL_FLAG_REFERENCE.red1PerKwh },
  vermelha2: { label: 'Vermelha Patamar 2 (+R$ 0,07877/kWh)', extraPerKwh: ANEEL_FLAG_REFERENCE.red2PerKwh },
  escassez: { label: 'Escassez Hídrica (+R$ 0,0949/kWh)', extraPerKwh: ANEEL_FLAG_REFERENCE.scarcityPerKwh },
};

const EnergyCostView: React.FC = () => {
  const [watts, setWatts] = useState<number>(1500);
  const [hoursPerDay, setHoursPerDay] = useState<number>(8);
  const [daysPerMonth, setDaysPerMonth] = useState<number>(30);
  const [kwhPrice, setKwhPrice] = useState<number>(0.85);
  const [flag, setFlag] = useState<TariffFlag>('verde');
  const [advancedMode, setAdvancedMode] = useState<boolean>(false);
  const [publicLightingFee, setPublicLightingFee] = useState<number>(0);

  const sim = useMemo(() => {
    const monthlyKwh = (watts * hoursPerDay * daysPerMonth) / 1000;
    const baseCost = monthlyKwh * kwhPrice;
    const flagExtra = monthlyKwh * FLAG_OPTIONS[flag].extraPerKwh;
    const lighting = advancedMode ? publicLightingFee : 0;
    const monthlyCost = baseCost + flagExtra + lighting;
    return {
      monthlyKwh,
      baseCost,
      flagExtra,
      lighting,
      monthlyCost,
      annualCost: monthlyCost * 12,
    };
  }, [watts, hoursPerDay, daysPerMonth, kwhPrice, flag, advancedMode, publicLightingFee]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Consumo de Energia ${ACTIVE_YEAR}`,
      rows: [
        ['Consumo mensal', `${sim.monthlyKwh.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kWh/mês`],
        ['Bandeira', FLAG_OPTIONS[flag].label],
        ['Custo mensal', formatCurrency(sim.monthlyCost)],
        ['Custo anual', formatCurrency(sim.annualCost)],
      ],
    });
    return () => clearSimulation();
  }, [sim, watts, hoursPerDay, flag, registerSimulation, clearSimulation]);

  const pageTitle = `Consumo de Energia (kWh) ${ACTIVE_YEAR} | Conta de Luz e Bandeiras`;
  const pageDesc = `Calcule quanto um aparelho gasta na conta de luz por mês e por ano em ${ACTIVE_YEAR} com Bandeiras Tarifárias ANEEL (Verde, Amarela, Vermelha e Escassez Hídrica).`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/consumo-energia" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/consumo-energia',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-black uppercase tracking-wider">
          <Zap size={14} /> Energia &amp; Casa {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Simulador de Consumo de Energia ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Descubra quanto um chuveiro, ar-condicionado ou geladeira custa na conta de luz com simulação de Bandeiras Tarifárias ANEEL.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup label="Potência do Aparelho (Watts)" value={watts} onChange={(v) => setWatts(Math.max(0, Number(v)))} />
          <PresetChips
            items={[150, 900, 1500, 5500].map((w) => ({
              label: `${w}W`,
              active: watts === w,
              onClick: () => setWatts(w),
            }))}
          />
          <InputGroup label="Horas de Uso por Dia" value={hoursPerDay} onChange={(v) => setHoursPerDay(Math.max(0, Number(v)))} />
          <InputGroup label="Dias no Mês" value={daysPerMonth} onChange={(v) => setDaysPerMonth(Math.max(1, Number(v)))} />
          <InputGroup label="Tarifa de Energia (R$/kWh)" value={kwhPrice} onChange={(v) => setKwhPrice(Math.max(0, Number(v)))} isCurrency />

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setAdvancedMode(false)}
              className={`py-2 px-3 rounded-xl text-xs font-bold border ${
                !advancedMode ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Simples
            </button>
            <button
              type="button"
              onClick={() => setAdvancedMode(true)}
              className={`py-2 px-3 rounded-xl text-xs font-bold border ${
                advancedMode ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Avançado (Bandeiras)
            </button>
          </div>

          {advancedMode && (
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div className="space-y-1.5">
                <span className="block text-xs font-black uppercase tracking-wider text-slate-500">
                  Bandeira Tarifária ANEEL
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  {(Object.keys(FLAG_OPTIONS) as TariffFlag[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setFlag(k)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border text-left ${
                        flag === k ? 'bg-amber-700 text-white border-amber-700' : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      {FLAG_OPTIONS[k].label}
                    </button>
                  ))}
                </div>
              </div>
              <InputGroup
                label="Taxa Iluminação Pública / Fixa (R$)"
                value={publicLightingFee}
                onChange={(v) => setPublicLightingFee(Math.max(0, Number(v)))}
                isCurrency
              />
            </div>
          )}
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Custo Mensal na Conta" value={sim.monthlyCost} isMain />
            <ResultCard label="Custo Anual (12 meses)" value={sim.annualCost} />
            <div className="p-5 sm:p-6 rounded-[1.75rem] border bg-white/80 border-slate-200/80 shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-black uppercase tracking-[0.16em] mb-2.5 text-slate-500">Consumo Mensal</span>
              <span className="text-lg sm:text-xl xl:text-2xl font-black text-slate-900 tabular-nums">{sim.monthlyKwh.toFixed(1)} kWh</span>
            </div>
          </div>

          <ShareResultActions
            summaryText={buildEnergyCostSummaryText({
              watts,
              hoursPerDay,
              flagLabel: FLAG_OPTIONS[flag].label,
              monthlyKwh: sim.monthlyKwh,
              monthlyCost: sim.monthlyCost,
              annualCost: sim.annualCost,
            })}
            shareUrl="https://calculadorasalariobr.vercel.app/consumo-energia"
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-3">Detalhamento da Conta</h2>
            <Row label="Energia Base (kWh x Tarifa)" value={sim.baseCost} />
            <Row label={`Adicional ${FLAG_OPTIONS[flag].label}`} value={sim.flagExtra} isNegative />
            {sim.lighting > 0 && <Row label="Iluminação Pública / Taxa Fixa" value={sim.lighting} isNegative />}
            <Row label="Custo Mensal Total" value={sim.monthlyCost} highlight />
          </div>

          <article className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3 text-sm text-slate-600 shadow-sm">
            <h2 className="text-base font-black text-slate-800">Como funciona o cálculo de energia elétrica (kWh)?</h2>
            <p>
              A fórmula oficial é <strong>kWh = (Potência em Watts × Horas por dia × Dias no mês) ÷ 1.000</strong>. Em seguida, multiplica-se o total de kWh pela tarifa da distribuidora (R$/kWh) e soma-se o adicional da bandeira tarifária vigente da ANEEL.
            </p>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Bandeiras ANEEL 2026 — {referenceLabel(ANEEL_FLAG_REFERENCE.source, ANEEL_FLAG_REFERENCE.reference)}:
              verde sem acréscimo; amarela +R$ 0,01885/kWh; vermelha patamar 1 +R$ 0,04463/kWh; vermelha
              patamar 2 +R$ 0,07877/kWh; escassez hídrica +R$ 0,0949/kWh (R$ 9,49/100 kWh). A escassez
              hídrica não foi acionada em 2026, mas existe na tabela da ANEEL.
            </p>
            <p>
              <strong>Dica de economia:</strong> aparelhos com resistência elétrica (chuveiro 5.500W, ferro de passar, airfryer) e ar-condicionado representam a maior parte da fatura residencial.
            </p>
          </article>
        </section>
      </div>
    </div>
  );
};

export default EnergyCostView;
