import React, { useEffect, useState } from 'react';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { Helmet } from 'react-helmet-async';
import Schema from '../Schema';
import { ArrowLeftRight, Ruler } from 'lucide-react';
import { useSimulationShare } from '../../context/SimulationShareContext';

type CategoryKey =
  | 'temperatura'
  | 'comprimento'
  | 'peso'
  | 'volume'
  | 'area'
  | 'velocidade'
  | 'dados';

interface UnitDef {
  id: string;
  label: string;
  factor: number; // relative to base unit (ignored for temperature)
}

const CATEGORIES: Record<CategoryKey, { name: string; units: UnitDef[] }> = {
  temperatura: {
    name: 'Temperatura',
    units: [
      { id: 'c', label: 'Celsius (°C)', factor: 1 },
      { id: 'f', label: 'Fahrenheit (°F)', factor: 1 },
      { id: 'k', label: 'Kelvin (K)', factor: 1 },
    ],
  },
  comprimento: {
    name: 'Comprimento',
    units: [
      { id: 'm', label: 'Metro (m)', factor: 1 },
      { id: 'km', label: 'Quilômetro (km)', factor: 1000 },
      { id: 'cm', label: 'Centímetro (cm)', factor: 0.01 },
      { id: 'mm', label: 'Milímetro (mm)', factor: 0.001 },
      { id: 'in', label: 'Polegada (in)', factor: 0.0254 },
      { id: 'ft', label: 'Pé (ft)', factor: 0.3048 },
      { id: 'yd', label: 'Jarda (yd)', factor: 0.9144 },
      { id: 'mi', label: 'Milha (mi)', factor: 1609.344 },
    ],
  },
  peso: {
    name: 'Peso / Massa',
    units: [
      { id: 'kg', label: 'Quilograma (kg)', factor: 1 },
      { id: 'g', label: 'Grama (g)', factor: 0.001 },
      { id: 'mg', label: 'Miligrama (mg)', factor: 0.000001 },
      { id: 't', label: 'Tonelada (t)', factor: 1000 },
      { id: 'lb', label: 'Libra (lb)', factor: 0.45359237 },
      { id: 'oz', label: 'Onça (oz)', factor: 0.0283495 },
    ],
  },
  volume: {
    name: 'Volume',
    units: [
      { id: 'l', label: 'Litro (L)', factor: 1 },
      { id: 'ml', label: 'Mililitro (mL)', factor: 0.001 },
      { id: 'm3', label: 'Metro Cúbico (m³)', factor: 1000 },
      { id: 'cup', label: 'Xícara (240 mL)', factor: 0.24 },
      { id: 'gal', label: 'Galão Americano (gal)', factor: 3.78541 },
    ],
  },
  area: {
    name: 'Área',
    units: [
      { id: 'm2', label: 'Metro Quadrado (m²)', factor: 1 },
      { id: 'km2', label: 'Quilômetro Quadrado (km²)', factor: 1_000_000 },
      { id: 'ha', label: 'Hectare (ha)', factor: 10_000 },
      { id: 'alq_sp', label: 'Alqueire Paulista', factor: 24_200 },
      { id: 'ft2', label: 'Pé Quadrado (ft²)', factor: 0.092903 },
    ],
  },
  velocidade: {
    name: 'Velocidade',
    units: [
      { id: 'kmh', label: 'km/h', factor: 1 },
      { id: 'ms', label: 'm/s', factor: 3.6 },
      { id: 'mph', label: 'mph (Milhas/h)', factor: 1.609344 },
      { id: 'kn', label: 'Nós (knots)', factor: 1.852 },
    ],
  },
  dados: {
    name: 'Dados Digitais',
    units: [
      { id: 'mb', label: 'Megabyte (MB)', factor: 1 },
      { id: 'kb', label: 'Kilobyte (KB)', factor: 1 / 1024 },
      { id: 'gb', label: 'Gigabyte (GB)', factor: 1024 },
      { id: 'tb', label: 'Terabyte (TB)', factor: 1024 * 1024 },
      { id: 'b', label: 'Byte (B)', factor: 1 / (1024 * 1024) },
    ],
  },
};

function convertTemperature(value: number, from: string, to: string): number {
  let celsius = value;
  if (from === 'f') celsius = (value - 32) * (5 / 9);
  else if (from === 'k') celsius = value - 273.15;

  if (to === 'f') return celsius * (9 / 5) + 32;
  if (to === 'k') return celsius + 273.15;
  return celsius;
}

export default function UnitConverterView() {
  const [category, setCategory] = useState<CategoryKey>('temperatura');
  const [value, setValue] = useState<number>(25);
  const [fromUnit, setFromUnit] = useState<string>('c');
  const [toUnit, setToUnit] = useState<string>('f');

  const currentUnits = CATEGORIES[category].units;

  const handleCategoryChange = (newCat: CategoryKey) => {
    setCategory(newCat);
    const units = CATEGORIES[newCat].units;
    setFromUnit(units[0].id);
    setToUnit(units[1]?.id || units[0].id);
  };

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const convertValue = (targetId: string): number => {
    if (category === 'temperatura') {
      return convertTemperature(value, fromUnit, targetId);
    }
    const fromDef = currentUnits.find((u) => u.id === fromUnit) || currentUnits[0];
    const toDef = currentUnits.find((u) => u.id === targetId) || currentUnits[0];
    return (value * fromDef.factor) / toDef.factor;
  };

  const result = convertValue(toUnit);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    const fromLabel = currentUnits.find((u) => u.id === fromUnit)?.label ?? fromUnit;
    const toLabel = currentUnits.find((u) => u.id === toUnit)?.label ?? toUnit;
    registerSimulation({
      title: 'Conversor de Medidas',
      rows: [
        ['Conversão', `${value.toLocaleString('pt-BR')} ${fromLabel} = ${result.toLocaleString('pt-BR', { maximumFractionDigits: 6 })} ${toLabel}`],
      ],
    });
    return () => clearSimulation();
  }, [value, fromUnit, toUnit, result, currentUnits, registerSimulation, clearSimulation]);

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{`Conversor de Medidas ${ACTIVE_YEAR}: Peso, Comprimento e Volume`}</title>
        <meta
          name="description"
          content="Converta unidades de temperatura, comprimento, peso, volume, área, velocidade e dados digitais de forma rápida e precisa."
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/conversor-medidas" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: `Conversor de Medidas ${ACTIVE_YEAR}: Peso, Comprimento e Volume`,
          description: 'Converta unidades de temperatura, comprimento, peso, volume, área, velocidade e dados digitais de forma rápida e precisa.',
          url: 'https://calculadorasalariobr.vercel.app/conversor-medidas',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-indigo-100 text-indigo-700 rounded-2xl">
            <Ruler className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Conversor de Medidas Completo
            </h1>
            <p className="text-sm text-slate-500">
              Temperatura (Celsius, Fahrenheit, Kelvin), Comprimento, Peso, Volume, Área, Velocidade e Dados.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {(Object.keys(CATEGORIES) as CategoryKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleCategoryChange(key)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                category === key
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {CATEGORIES[key].name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5" htmlFor="unit-converter-valor">
              Valor
            </label>
            <input
              type="number"
              step="any"
              value={value}
              onChange={(e) => setValue(Number(e.target.value) || 0)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" id="unit-converter-valor" />
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5" htmlFor="unit-converter-de">
              De
            </label>
            <select
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 font-semibold text-slate-800 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
             id="unit-converter-de">
              {currentUnits.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Inverter unidades"
              className="p-3 rounded-xl bg-slate-100 hover:bg-indigo-100 text-slate-700 hover:text-indigo-700 transition-colors"
            >
              <ArrowLeftRight className="w-5 h-5" />
            </button>
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5" htmlFor="unit-converter-para">
              Para
            </label>
            <select
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 font-semibold text-slate-800 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
             id="unit-converter-para">
              {currentUnits.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 p-6 rounded-2xl bg-indigo-50 border border-indigo-200">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">Resultado</p>
          <p className="text-3xl sm:text-4xl font-black text-indigo-950 mt-1">
            {result.toLocaleString('pt-BR', { maximumFractionDigits: 6 })}{' '}
            <span className="text-lg font-bold text-indigo-700">
              {currentUnits.find((u) => u.id === toUnit)?.label}
            </span>
          </p>
          {category === 'dados' && (
            <p className="text-[11px] text-indigo-800 mt-2 leading-relaxed">
              Dados digitais na base 1024 (padrão de sistemas operacionais — 1 KB = 1.024 B, 1 MB = 1.024 KB).
              O SI define 1 kB = 1.000 B (nessa convenção, 1 MB = 1.000.000 B).
            </p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
        <h2 className="text-lg font-black text-slate-900 mb-4">
          Todas as conversões em {CATEGORIES[category].name}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {currentUnits.map((u) => (
            <div key={u.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
              <span className="text-xs font-bold text-slate-600">{u.label}</span>
              <span className="text-sm font-black text-slate-900">
                {convertValue(u.id).toLocaleString('pt-BR', { maximumFractionDigits: 4 })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
