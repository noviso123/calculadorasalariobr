import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { CANONICAL_ORIGIN, getShareUrl } from '../../utils/siteUrl';
import { InputGroup, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { HeartPulse, Info } from 'lucide-react';

type SexOption = 'M' | 'F';
type ActivityLevel = '1.2' | '1.375' | '1.55' | '1.725';

const ACTIVITY_LABELS: { value: ActivityLevel; label: string }[] = [
  { value: '1.2', label: 'Sedentário (escritório / pouco exercício)' },
  { value: '1.375', label: 'Leve (caminhada ou exercício 1–3x/sem)' },
  { value: '1.55', label: 'Moderado (treino 3–5x/sem)' },
  { value: '1.725', label: 'Intenso (treino diário ou trabalho físico)' },
];

const BmiCalculatorView: React.FC = () => {
  const [weight, setWeight] = useState<number>(72);
  const [heightCm, setHeightCm] = useState<number>(175);
  const [age, setAge] = useState<number>(30);
  const [sex, setSex] = useState<SexOption>('M');
  const [activity, setActivity] = useState<ActivityLevel>('1.375');

  const sim = useMemo(() => {
    const h = heightCm / 100;
    const bmi = h > 0 ? weight / (h * h) : 0;

    let classification: string;
    let badgeClass: string;
    const isElderly = age >= 60;
    const isYouth = age < 18;

    if (isElderly) {
      // Critério de Lipschitz (OPAS) para idosos (60+ anos)
      if (bmi < 22) {
        classification = 'Baixo peso (Idoso 60+)';
        badgeClass = 'bg-sky-50 border-sky-200 text-sky-900';
      } else if (bmi <= 27) {
        classification = 'Peso adequado / Eutrófico (Idoso 60+)';
        badgeClass = 'bg-emerald-50 border-emerald-200 text-emerald-900';
      } else {
        classification = 'Sobrepeso (Idoso 60+)';
        badgeClass = 'bg-amber-50 border-amber-200 text-amber-900';
      }
    } else if (bmi < 18.5) {
      classification = isYouth ? 'Abaixo do peso (ref. adulto — consulte percentil)' : 'Abaixo do peso';
      badgeClass = 'bg-sky-50 border-sky-200 text-sky-900';
    } else if (bmi < 25) {
      classification = isYouth ? 'Peso normal (ref. adulto — consulte percentil)' : 'Peso normal';
      badgeClass = 'bg-emerald-50 border-emerald-200 text-emerald-900';
    } else if (bmi < 30) {
      classification = isYouth ? 'Sobrepeso (ref. adulto — consulte percentil)' : 'Sobrepeso';
      badgeClass = 'bg-amber-50 border-amber-200 text-amber-900';
    } else if (bmi < 35) {
      classification = 'Obesidade Grau I';
      badgeClass = 'bg-orange-50 border-orange-200 text-orange-900';
    } else if (bmi < 40) {
      classification = 'Obesidade Grau II';
      badgeClass = 'bg-rose-50 border-rose-200 text-rose-900';
    } else {
      classification = 'Obesidade Grau III';
      badgeClass = 'bg-red-50 border-red-200 text-red-900';
    }

    const minHealthyWeight = (isElderly ? 22 : 18.5) * h * h;
    const maxHealthyWeight = (isElderly ? 27 : 24.9) * h * h;
    let weightDeltaText = isElderly
      ? 'Dentro da faixa recomendada para idosos (IMC 22 a 27 — Lipschitz/OPAS).'
      : 'Dentro da faixa de peso de referência da OMS.';
    if (weight < minHealthyWeight) {
      weightDeltaText = `Faltam cerca de ${(minHealthyWeight - weight).toFixed(1)} kg para o limite inferior da faixa de referência.`;
    } else if (weight > maxHealthyWeight) {
      weightDeltaText = `Acima da faixa de referência em ${(weight - maxHealthyWeight).toFixed(1)} kg.`;
    }

    // Equação de Mifflin-St Jeor (TMB estimada)
    const sexOffset = sex === 'M' ? 5 : -161;
    const bmr = Math.max(0, 10 * weight + 6.25 * heightCm - 5 * age + sexOffset);
    const tdee = bmr * Number(activity);

    const scalePercent = Math.min(100, Math.max(0, ((bmi - 14) / (42 - 14)) * 100));

    return {
      bmi,
      classification,
      badgeClass,
      minHealthyWeight,
      maxHealthyWeight,
      weightDeltaText,
      bmr,
      tdee,
      scalePercent,
    };
  }, [weight, heightCm, age, sex, activity]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `IMC e Calorias ${ACTIVE_YEAR}`,
      rows: [
        ['IMC', `${sim.bmi.toFixed(1)} kg/m² (${sim.classification})`],
        ['Faixa de peso saudável', `${sim.minHealthyWeight.toFixed(1)}–${sim.maxHealthyWeight.toFixed(1)} kg`],
        ['Gasto diário estimado', `${Math.round(sim.tdee)} kcal`],
      ],
    });
    return () => clearSimulation();
  }, [sim, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora de IMC ${ACTIVE_YEAR} | Índice de Massa Corporal`;
  const pageDesc = `Calcule seu IMC em ${ACTIVE_YEAR}, veja sua faixa de peso de referência OMS e estime sua Taxa Metabólica Basal (TMB) e gasto calórico diário.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={`${CANONICAL_ORIGIN}/calculadora-imc`} />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: `${CANONICAL_ORIGIN}/calculadora-imc`,
          applicationCategory: 'HealthApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider">
          <HeartPulse size={14} /> Saúde &amp; Dia a Dia
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de IMC e Calorias ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Descubra seu Índice de Massa Corporal (OMS), o intervalo de peso de referência para sua altura e seu gasto energético diário estimado.
        </p>
      </header>

      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <InputGroup label="Peso (kg)" value={weight} onChange={(v) => setWeight(Math.max(1, Number(v)))} />
          <InputGroup label="Altura (cm)" value={heightCm} onChange={(v) => setHeightCm(Math.max(50, Number(v)))} />
          <InputGroup label="Idade (anos)" value={age} onChange={(v) => setAge(Math.max(10, Math.min(110, Number(v))))} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="bmi-sex" className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Sexo Biológico (para TMB)
            </label>
            <select
              id="bmi-sex"
              value={sex}
              onChange={(e) => setSex(e.target.value as SexOption)}
              className="glass-input w-full rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 outline-none"
            >
              <option value="M">Masculino</option>
              <option value="F">Feminino</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="bmi-activity" className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Nível de Atividade Física Semanal
          </label>
          <select
            id="bmi-activity"
            value={activity}
            onChange={(e) => setActivity(e.target.value as ActivityLevel)}
            className="glass-input w-full rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 outline-none"
          >
            {ACTIVITY_LABELS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-xl">
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-100">Seu IMC Atual</span>
          <p className="text-3xl font-black tabular-nums mt-2">{sim.bmi.toFixed(1)} kg/m²</p>
          <p className="text-xs text-blue-100 mt-1">
            Faixa ref. (18,5–24,9): {sim.minHealthyWeight.toFixed(1)} kg a {sim.maxHealthyWeight.toFixed(1)} kg
          </p>
        </div>

        <div className={`p-6 rounded-3xl border shadow-sm ${sim.badgeClass}`}>
          <span className="text-[10px] font-black uppercase tracking-widest opacity-70">Classificação OMS</span>
          <p className="text-2xl font-black mt-2">{sim.classification}</p>
          <p className="text-xs mt-1 font-medium">{sim.weightDeltaText}</p>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Gasto Calórico Estimado</span>
          <p className="text-2xl font-black text-slate-900 tabular-nums mt-2">
            {Math.round(sim.tdee).toLocaleString('pt-BR')} kcal/dia
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Basal (TMB repouso): {Math.round(sim.bmr).toLocaleString('pt-BR')} kcal/dia
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-600">
          <span>Escala visual IMC (OMS adultos)</span>
          <span>{sim.bmi.toFixed(1)} kg/m²</span>
        </div>
        <div className="relative h-4 rounded-full overflow-hidden flex">
          <div className="bg-sky-400" style={{ width: '16%' }} title="Abaixo (<18.5)" />
          <div className="bg-emerald-500" style={{ width: '23%' }} title="Normal (18.5–24.9)" />
          <div className="bg-amber-400" style={{ width: '18%' }} title="Sobrepeso (25–29.9)" />
          <div className="bg-orange-500" style={{ width: '18%' }} title="Obesidade I (30–34.9)" />
          <div className="bg-rose-600" style={{ width: '25%' }} title="Obesidade II/III (>=35)" />
          <div
            className="absolute top-0 bottom-0 w-1.5 bg-slate-950 ring-2 ring-white rounded-full"
            style={{ left: `calc(${sim.scalePercent}% - 3px)` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-slate-400 font-bold">
          <span>&lt;18,5</span>
          <span>18,5 – 24,9</span>
          <span>25 – 29,9</span>
          <span>30 – 34,9</span>
          <span>&ge; 35</span>
        </div>
        <p className="text-[11px] text-slate-500 flex items-start gap-1.5 pt-2">
          <Info size={14} className="shrink-0 mt-0.5 text-slate-400" />
          <span>
            Nota informativa: o IMC não diferencia massa muscular de gordura corporal (atletas e idosos exigem avaliação individual). Esta ferramenta não substitui diagnóstico médico ou nutricional.
          </span>
        </p>
      </div>

      <ShareResultActions
        summaryText={`Meu IMC: ${sim.bmi.toFixed(1)} kg/m² (${sim.classification}) | Faixa ref.: ${sim.minHealthyWeight.toFixed(1)}–${sim.maxHealthyWeight.toFixed(1)} kg | Gasto diário estimado: ${Math.round(sim.tdee)} kcal.`}
        shareUrl={getShareUrl('/calculadora-imc')}
      />
    </div>
  );
};

export default BmiCalculatorView;
