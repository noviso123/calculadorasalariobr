import React, { useEffect, useMemo, useState } from 'react';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { Helmet } from 'react-helmet-async';
import Schema from '../Schema';
import { Droplets, Sun, Activity } from 'lucide-react';
import { useSimulationShare } from '../../context/SimulationShareContext';

type ActivityOption = 'sedentary' | 'light' | 'moderate' | 'intense';

export default function WaterIntakeView() {
  const [weight, setWeight] = useState<number>(72);
  const [age, setAge] = useState<number>(30);
  const [activity, setActivity] = useState<ActivityOption>('moderate');
  const [hotClimate, setHotClimate] = useState<boolean>(false);

  const result = useMemo(() => {
    const mlPerKg = age >= 60 ? 30 : activity === 'intense' ? 40 : 35;
    const baseMl = Math.max(0, weight) * mlPerKg;

    const activityBonus: Record<ActivityOption, number> = {
      sedentary: 0,
      light: 250,
      moderate: 500,
      intense: 750,
    };

    const climateBonus = hotClimate ? 300 : 0;
    const totalMl = Math.round(baseMl + activityBonus[activity] + climateBonus);
    const totalLiters = totalMl / 1000;
    const cups250 = Math.ceil(totalMl / 250);
    const bottles500 = (totalMl / 500).toFixed(1);

    return {
      mlPerKg,
      totalMl,
      totalLiters,
      cups250,
      bottles500,
      morningMl: Math.round(totalMl * 0.35),
      afternoonMl: Math.round(totalMl * 0.45),
      nightMl: Math.round(totalMl * 0.2),
    };
  }, [weight, age, activity, hotClimate]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Água Diária (Hidratação)`,
      rows: [
        ['Peso', `${weight} kg`],
        ['Ingestão ideal', `${result.totalMl.toLocaleString('pt-BR')} ml (${result.totalLiters.toFixed(1)} L)`],
        ['Copos de 250 ml', `${result.cups250} copos`],
        ['Garrafas de 500 ml', `${result.bottles500} garrafas`],
      ],
    });
    return () => clearSimulation();
  }, [result, weight, registerSimulation, clearSimulation]);

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{`Calculadora de Água Diária ${ACTIVE_YEAR}: Litros Ideais por Dia`}</title>
        <meta
          name="description"
          content="Descubra quantos litros e copos de água você deve beber por dia de acordo com seu peso, idade, nível de atividade física e clima."
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/calculadora-agua" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: `Calculadora de Água Diária ${ACTIVE_YEAR}: Litros Ideais por Dia`,
          description: 'Descubra quantos litros e copos de água você deve beber por dia de acordo com seu peso, idade, nível de atividade física e clima.',
          url: 'https://calculadorasalariobr.vercel.app/calculadora-agua',
          applicationCategory: 'HealthApplication',
          operatingSystem: 'All',
        }}
      />
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-sky-100 text-sky-700 rounded-2xl">
            <Droplets className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Calculadora de Água Diária (Hidratação Ideal)
            </h1>
            <p className="text-sm text-slate-500">
              Calcule quantos litros e copos de água você precisa por dia conforme peso, idade, treino e clima.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5" htmlFor="water-intake-peso-atual-kg">
              Peso Atual (kg)
            </label>
            <input
              type="number"
              min="15"
              max="300"
              step="0.5"
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value) || 0)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 font-bold text-slate-900 focus:ring-2 focus:ring-sky-500 outline-none" id="water-intake-peso-atual-kg" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5" htmlFor="water-intake-idade-anos">
              Idade (anos)
            </label>
            <input
              type="number"
              min="5"
              max="120"
              value={age}
              onChange={(e) => setAge(Number(e.target.value) || 0)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 font-bold text-slate-900 focus:ring-2 focus:ring-sky-500 outline-none" id="water-intake-idade-anos" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5" htmlFor="water-intake-atividade-fisica">
              Atividade Física
            </label>
            <select
              value={activity}
              onChange={(e) => setActivity(e.target.value as ActivityOption)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 font-semibold text-slate-800 bg-white focus:ring-2 focus:ring-sky-500 outline-none"
             id="water-intake-atividade-fisica">
              <option value="sedentary">Sedentário (sem treino)</option>
              <option value="light">Leve (caminhada / 1–2x sem)</option>
              <option value="moderate">Moderado (3–5x semana)</option>
              <option value="intense">Intenso (diário / atleta)</option>
            </select>
          </div>

          <div className="flex items-end">
            <label className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={hotClimate}
                onChange={(e) => setHotClimate(e.target.checked)}
                className="w-4 h-4 accent-sky-600"
              />
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Sun className="w-4 h-4 text-amber-600" /> Clima Quente (+300 mL)
              </span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6" aria-live="polite">
          <div className="p-5 rounded-2xl bg-sky-50 border border-sky-200">
            <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Meta Diária</p>
            <p className="text-3xl font-black text-sky-950 mt-1">
              {result.totalLiters.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L
            </p>
            <p className="text-xs text-sky-700 mt-1">
              {result.totalMl.toLocaleString('pt-BR')} mL/dia ({result.mlPerKg} mL/kg base)
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Copos (250 mL)</p>
            <p className="text-3xl font-black text-slate-900 mt-1">{result.cups250} copos</p>
            <p className="text-xs text-slate-500 mt-1">Equivalente a {result.bottles500} garrafas de 500 mL</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-sky-600" /> Sugestão por Período
            </p>
            <div className="text-xs font-semibold text-slate-700 mt-2 space-y-1">
              <p>Manhã (35%): <strong>{result.morningMl} mL</strong></p>
              <p>Tarde (45%): <strong>{result.afternoonMl} mL</strong></p>
              <p>Noite (20%): <strong>{result.nightMl} mL</strong></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
