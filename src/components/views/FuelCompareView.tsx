import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { CANONICAL_ORIGIN, getShareUrl } from '../../utils/siteUrl';
import { FUEL_REFERENCE, referenceLabel } from '../../data/referenceRates';
import { InputGroup, ResultCard, ShareResultActions } from '../Shared';
import { buildFuelCompareSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Fuel, Sparkles } from 'lucide-react';

const VEHICLE_PROFILES = [
  { label: 'Popular 1.0 (Urbano)', alcKmL: 8.8, gasKmL: 12.6, kmMonth: 1000 },
  { label: 'Sedan / SUV Flex', alcKmL: 7.4, gasKmL: 10.8, kmMonth: 1200 },
  { label: 'Motorista App (4.000 km)', alcKmL: 9.2, gasKmL: 13.0, kmMonth: 4000 },
];

const FuelCompareView: React.FC = () => {
  const [alcoholPrice, setAlcoholPrice] = useState<number>(FUEL_REFERENCE.ethanolPerLiter);
  const [gasolinePrice, setGasolinePrice] = useState<number>(FUEL_REFERENCE.gasolinePerLiter);
  const [useCustomConsumption, setUseCustomConsumption] = useState<boolean>(true);
  const [alcoholKmL, setAlcoholKmL] = useState<number>(8.8);
  const [gasolineKmL, setGasolineKmL] = useState<number>(12.6);
  const [monthlyKm, setMonthlyKm] = useState<number>(1200);

  const sim = useMemo(() => {
    const ratio = gasolinePrice > 0 ? alcoholPrice / gasolinePrice : 0;
    const breakevenThreshold =
      useCustomConsumption && gasolineKmL > 0 ? alcoholKmL / gasolineKmL : 0.7;

    const costPerKmAlcohol =
      useCustomConsumption && alcoholKmL > 0 ? alcoholPrice / alcoholKmL : alcoholPrice / 7;
    const costPerKmGasoline =
      useCustomConsumption && gasolineKmL > 0 ? gasolinePrice / gasolineKmL : gasolinePrice / 10;

    const monthlyAlcohol = monthlyKm * costPerKmAlcohol;
    const monthlyGasoline = monthlyKm * costPerKmGasoline;
    const monthlySavings = Math.abs(monthlyGasoline - monthlyAlcohol);
    const annualSavings = monthlySavings * 12;

    const isAlcoholBetter = ratio <= breakevenThreshold;
    const best = isAlcoholBetter ? 'Álcool (Etanol)' : 'Gasolina';

    return {
      ratioPct: ratio * 100,
      thresholdPct: breakevenThreshold * 100,
      costPerKmAlcohol,
      costPerKmGasoline,
      monthlyAlcohol,
      monthlyGasoline,
      monthlySavings,
      annualSavings,
      best,
      isAlcoholBetter,
      maxAlcoholPrice: gasolinePrice * breakevenThreshold,
    };
  }, [alcoholPrice, gasolinePrice, useCustomConsumption, alcoholKmL, gasolineKmL, monthlyKm]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Álcool ou Gasolina ${ACTIVE_YEAR}`,
      rows: [
        ['Relação álcool/gasolina', `${sim.ratioPct.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`],
        ['Melhor opção', sim.best],
        ['Economia anual', `${formatCurrency(sim.annualSavings)} (${monthlyKm} km/mês)`],
      ],
    });
    return () => clearSimulation();
  }, [sim, alcoholPrice, gasolinePrice, monthlyKm, registerSimulation, clearSimulation]);

  const pageTitle = `Álcool ou Gasolina ${ACTIVE_YEAR} | Qual Compensa Mais?`;
  const pageDesc = `Descubra se compensa mais Álcool (Etanol) ou Gasolina em ${ACTIVE_YEAR} pela regra dos 70% ou pelo consumo real (km/L) do seu carro, com economia mensal e anual.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={`${CANONICAL_ORIGIN}/alcool-ou-gasolina`} />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: `${CANONICAL_ORIGIN}/alcool-ou-gasolina`,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-black uppercase tracking-wider">
          <Fuel size={14} /> Combustível {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Álcool ou Gasolina: Qual Compensa? ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Compare pelo índice padrão de 70% ou informe o consumo real (km/L) do seu veículo para saber quanto economiza no mês e no ano.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-500 inline-flex items-center gap-1">
          <Sparkles size={13} className="text-amber-600" /> Perfis de veículo:
        </span>
        {VEHICLE_PROFILES.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setUseCustomConsumption(true);
              setAlcoholKmL(p.alcKmL);
              setGasolineKmL(p.gasKmL);
              setMonthlyKm(p.kmMonth);
            }}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-amber-50 text-xs font-bold text-slate-700 cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        <div className="inline-flex p-1 rounded-2xl bg-slate-100 border border-slate-200">
          <button
            type="button"
            onClick={() => setUseCustomConsumption(true)}
            className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer ${
              useCustomConsumption ? 'bg-slate-900 text-white' : 'text-slate-600'
            }`}
          >
            Consumo Real do Carro (km/L)
          </button>
          <button
            type="button"
            onClick={() => setUseCustomConsumption(false)}
            className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer ${
              !useCustomConsumption ? 'bg-slate-900 text-white' : 'text-slate-600'
            }`}
          >
            Regra Clássica dos 70%
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <InputGroup label="Preço do Álcool / Etanol (R$/L)" value={alcoholPrice} onChange={(v) => setAlcoholPrice(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Preço da Gasolina (R$/L)" value={gasolinePrice} onChange={(v) => setGasolinePrice(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Rodagem Mensal (km/mês)" value={monthlyKm} onChange={(v) => setMonthlyKm(Math.max(0, Number(v)))} />
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          Preços médios: gasolina R$ {FUEL_REFERENCE.gasolinePerLiter.toFixed(2).replace('.', ',')}/L e etanol R${' '}
          {FUEL_REFERENCE.ethanolPerLiter.toFixed(2).replace('.', ',')}/L — {referenceLabel(FUEL_REFERENCE.source, FUEL_REFERENCE.reference)}.
        </p>

        {useCustomConsumption && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <InputGroup label="Consumo do carro no Álcool (km/L)" value={alcoholKmL} onChange={(v) => setAlcoholKmL(Math.max(1, Number(v)))} />
            <InputGroup label="Consumo do carro na Gasolina (km/L)" value={gasolineKmL} onChange={(v) => setGasolineKmL(Math.max(1, Number(v)))} />
          </div>
        )}
      </div>

      <div className={`p-6 sm:p-8 rounded-3xl border shadow-lg ${sim.isAlcoholBetter ? 'bg-emerald-50 border-emerald-200' : 'bg-blue-50 border-blue-200'}`}>
        <span className="text-xs font-black uppercase tracking-widest text-slate-500">Melhor opção financeira agora</span>
        <p className="text-2xl sm:text-4xl font-black text-slate-900 mt-1">{sim.best}</p>
        <p className="text-sm text-slate-700 mt-2">
          Relação atual: o etanol custa <strong>{sim.ratioPct.toFixed(1)}%</strong> da gasolina. Para o seu veículo, o ponto de equilíbrio é{' '}
          <strong>{sim.thresholdPct.toFixed(1)}%</strong> (etanol compensa até{' '}
          <strong>{formatCurrency(sim.maxAlcoholPrice)}/L</strong>).
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ResultCard label="Gasto/mês no Álcool" value={sim.monthlyAlcohol} isMain={sim.isAlcoholBetter} />
        <ResultCard label="Gasto/mês na Gasolina" value={sim.monthlyGasoline} isMain={!sim.isAlcoholBetter} />
        <ResultCard label="Economia Mensal" value={sim.monthlySavings} />
        <ResultCard label="Economia em 12 Meses" value={sim.annualSavings} />
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-5 text-xs sm:text-sm text-slate-600 flex flex-wrap items-center justify-between gap-3">
        <span>
          Custo por km no Etanol: <strong className="text-slate-900">{formatCurrency(sim.costPerKmAlcohol)}/km</strong>
        </span>
        <span>
          Custo por km na Gasolina: <strong className="text-slate-900">{formatCurrency(sim.costPerKmGasoline)}/km</strong>
        </span>
      </div>

      <ShareResultActions
        summaryText={buildFuelCompareSummaryText({
          alcoholPrice,
          gasolinePrice,
          ratioPct: sim.ratioPct,
          best: sim.best,
          annualSavings: sim.annualSavings,
          monthlyKm,
        })}
        shareUrl={getShareUrl('/alcool-ou-gasolina')}
      />
    </div>
  );
};

export default FuelCompareView;
