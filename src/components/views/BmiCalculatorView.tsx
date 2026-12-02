import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { InputGroup, ShareResultActions } from '../Shared';
import Schema from '../Schema';
import { HeartPulse } from 'lucide-react';

const BmiCalculatorView: React.FC = () => {
  const [weight, setWeight] = useState<number>(72);
  const [heightCm, setHeightCm] = useState<number>(175);

  const sim = useMemo(() => {
    const h = heightCm / 100;
    const bmi = h > 0 ? weight / (h * h) : 0;
    let classification: string;
    if (bmi < 18.5) classification = 'Abaixo do peso';
    else if (bmi < 25) classification = 'Peso normal';
    else if (bmi < 30) classification = 'Sobrepeso';
    else if (bmi < 35) classification = 'Obesidade Grau I';
    else if (bmi < 40) classification = 'Obesidade Grau II';
    else classification = 'Obesidade Grau III';
    return { bmi, classification };
  }, [weight, heightCm]);

  const pageTitle = `Calculadora de IMC ${ACTIVE_YEAR} | Índice de Massa Corporal`;
  const pageDesc = `Calcule seu IMC (Índice de Massa Corporal) online em ${ACTIVE_YEAR} com classificação oficial por peso e altura.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/calculadora-imc" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/calculadora-imc',
          applicationCategory: 'HealthApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider">
          <HeartPulse size={14} /> Saúde &amp; Dia a Dia
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de IMC ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Informe seu peso e altura para calcular seu Índice de Massa Corporal na hora.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <InputGroup label="Peso (kg)" value={weight} onChange={(v) => setWeight(Math.max(1, Number(v)))} />
        <InputGroup label="Altura (cm)" value={heightCm} onChange={(v) => setHeightCm(Math.max(50, Number(v)))} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-xl">
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-100">Seu IMC</span>
          <p className="text-3xl font-black tabular-nums mt-2">{sim.bmi.toFixed(1)} kg/m²</p>
        </div>
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Classificação</span>
          <p className="text-2xl font-black text-slate-900 mt-2">{sim.classification}</p>
        </div>
      </div>

      <ShareResultActions
        summaryText={`Meu IMC: ${sim.bmi.toFixed(1)} kg/m² (${sim.classification})`}
        shareUrl="https://calculadorasalariobr.com.br/calculadora-imc"
      />
    </div>
  );
};

export default BmiCalculatorView;
