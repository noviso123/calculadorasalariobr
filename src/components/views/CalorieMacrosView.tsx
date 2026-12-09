import React, { useEffect, useMemo, useState } from 'react';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { Helmet } from 'react-helmet-async';
import Schema from '../Schema';
import { Flame } from 'lucide-react';
import { useSimulationShare } from '../../context/SimulationShareContext';

type SexOption = 'M' | 'F';
type GoalOption = 'cut' | 'maintain' | 'bulk';

export default function CalorieMacrosView() {
  const [weight, setWeight] = useState<number>(72);
  const [heightCm, setHeightCm] = useState<number>(175);
  const [age, setAge] = useState<number>(30);
  const [sex, setSex] = useState<SexOption>('M');
  const [activity, setActivity] = useState<string>('1.55');
  const [goal, setGoal] = useState<GoalOption>('maintain');

  const sim = useMemo(() => {
    const sexOffset = sex === 'M' ? 5 : -161;
    const bmr = Math.max(0, 10 * weight + 6.25 * heightCm - 5 * age + sexOffset);
    const tdee = bmr * Number(activity);

    const goalDelta = goal === 'cut' ? -400 : goal === 'bulk' ? 350 : 0;
    const targetCalories = Math.max(1200, Math.round(tdee + goalDelta));

    const proteinG = Math.round(Math.max(0, weight) * 2);
    const fatG = Math.round(Math.max(0, weight) * 0.8);
    const usedCalories = proteinG * 4 + fatG * 9;
    const carbsG = Math.max(0, Math.round((targetCalories - usedCalories) / 4));

    return {
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      targetCalories,
      proteinG,
      fatG,
      carbsG,
    };
  }, [weight, heightCm, age, sex, activity, goal]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Calorias e Macronutrientes`,
      rows: [
        ['TMB', `${sim.bmr} kcal`],
        ['TDEE', `${sim.tdee} kcal`],
        ['Calorias-alvo', `${sim.targetCalories} kcal`],
        ['Proteína', `${sim.proteinG} g`],
        ['Gordura', `${sim.fatG} g`],
        ['Carboidratos', `${sim.carbsG} g`],
      ],
    });
    return () => clearSimulation();
  }, [sim, registerSimulation, clearSimulation]);

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{`Calculadora de Calorias e Macronutrientes (TMB / TDEE) ${ACTIVE_YEAR}`}</title>
        <meta
          name="description"
          content="Calcule sua Taxa Metabólica Basal (TMB), gasto calórico diário (TDEE) e divisão ideal de proteínas, carboidratos e gorduras para emagrecer ou ganhar massa."
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/calculadora-calorias" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: `Calculadora de Calorias e Macronutrientes (TMB / TDEE) ${ACTIVE_YEAR}`,
          description: 'Calcule sua Taxa Metabólica Basal (TMB), gasto calórico diário (TDEE) e divisão ideal de proteínas, carboidratos e gorduras para emagrecer ou ganhar massa.',
          url: 'https://calculadorasalariobr.vercel.app/calculadora-calorias',
          applicationCategory: 'HealthApplication',
          operatingSystem: 'All',
        }}
      />
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-orange-100 text-orange-700 rounded-2xl">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Calculadora de Calorias &amp; Macronutrientes (TMB / TDEE)
            </h1>
            <p className="text-sm text-slate-500">
              Descubra sua Taxa Metabólica Basal, gasto calórico total e divisão de proteínas, carboidratos e gorduras.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5" htmlFor="calorie-macros-peso-kg">
              Peso (kg)
            </label>
            <input
              type="number"
              min="25"
              max="300"
              step="0.5"
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value) || 0)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 font-bold text-slate-900" id="calorie-macros-peso-kg" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5" htmlFor="calorie-macros-altura-cm">
              Altura (cm)
            </label>
            <input
              type="number"
              min="100"
              max="250"
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value) || 0)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 font-bold text-slate-900" id="calorie-macros-altura-cm" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5" htmlFor="calorie-macros-idade-anos">
              Idade (anos)
            </label>
            <input
              type="number"
              min="14"
              max="110"
              value={age}
              onChange={(e) => setAge(Number(e.target.value) || 0)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 font-bold text-slate-900" id="calorie-macros-idade-anos" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5" htmlFor="calorie-macros-sexo-biologico">
              Sexo Biológico
            </label>
            <select
              value={sex}
              onChange={(e) => setSex(e.target.value as SexOption)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 font-semibold text-slate-800 bg-white"
             id="calorie-macros-sexo-biologico">
              <option value="M">Masculino</option>
              <option value="F">Feminino</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5" htmlFor="calorie-macros-nivel-de-atividade">
              Nível de Atividade
            </label>
            <select
              value={activity}
              onChange={(e) => setActivity(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 font-semibold text-slate-800 bg-white"
             id="calorie-macros-nivel-de-atividade">
              <option value="1.2">Sedentário (1,2)</option>
              <option value="1.375">Leve — 1 a 3x/sem (1,375)</option>
              <option value="1.55">Moderado — 3 a 5x/sem (1,55)</option>
              <option value="1.725">Intenso — diário (1,725)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5" htmlFor="calorie-macros-objetivo">
              Objetivo
            </label>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value as GoalOption)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 font-semibold text-slate-800 bg-white"
             id="calorie-macros-objetivo">
              <option value="cut">Emagrecer (−400 kcal/dia)</option>
              <option value="maintain">Manter Peso (TDEE)</option>
              <option value="bulk">Ganhar Massa (+350 kcal/dia)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <div className="p-5 rounded-2xl bg-orange-50 border border-orange-200">
            <p className="text-xs font-bold uppercase tracking-wider text-orange-700">Meta Calórica Diária</p>
            <p className="text-3xl font-black text-orange-950 mt-1">
              {sim.targetCalories.toLocaleString('pt-BR')} kcal
            </p>
            <p className="text-xs text-orange-700 mt-1">
              TMB: {sim.bmr.toLocaleString('pt-BR')} kcal | TDEE: {sim.tdee.toLocaleString('pt-BR')} kcal
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Proteínas &amp; Gorduras</p>
            <p className="text-xl font-black text-slate-900 mt-1">
              {sim.proteinG}g Proteína • {sim.fatG}g Gordura
            </p>
            <p className="text-xs text-slate-500 mt-1">Base: 2,0 g/kg proteína e 0,8 g/kg gordura</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Carboidratos</p>
            <p className="text-3xl font-black text-slate-900 mt-1">{sim.carbsG} g/dia</p>
            <p className="text-xs text-slate-500 mt-1">Saldo calórico restante dividido por 4 kcal/g</p>
          </div>
        </div>
      </div>
    </div>
  );
}
