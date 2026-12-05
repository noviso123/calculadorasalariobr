import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { CANONICAL_ORIGIN, getShareUrl } from '../../utils/siteUrl';
import { InputGroup, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { ArrowRightLeft, Calculator, Sparkles } from 'lucide-react';

type ProportionMode = 'direct' | 'inverse';

interface RulePreset {
  label: string;
  mode: ProportionMode;
  a: number;
  b: number;
  c: number;
  unitA: string;
  unitB: string;
}

const PRESETS: RulePreset[] = [
  { label: 'Viagem (km/L)', mode: 'direct', a: 120, b: 10, c: 450, unitA: 'km', unitB: 'litros' },
  { label: 'Receita (Porções)', mode: 'direct', a: 4, b: 250, c: 10, unitA: 'porções', unitB: 'g' },
  { label: 'Obra / Equipe (Inversa)', mode: 'inverse', a: 4, b: 12, c: 6, unitA: 'pessoas', unitB: 'dias' },
  { label: 'Velocidade x Tempo (Inversa)', mode: 'inverse', a: 80, b: 3, c: 100, unitA: 'km/h', unitB: 'horas' },
];

const RuleOfThreeView: React.FC = () => {
  const [mode, setMode] = useState<ProportionMode>('direct');
  const [a, setA] = useState<number>(100);
  const [b, setB] = useState<number>(250);
  const [c, setC] = useState<number>(40);
  const [unitA, setUnitA] = useState<string>('unid.');
  const [unitB, setUnitB] = useState<string>('R$ / valor');

  const sim = useMemo(() => {
    if (mode === 'direct') {
      const x = a !== 0 ? (b * c) / a : 0;
      const formula = `X = (B × C) ÷ A = (${b} × ${c}) ÷ ${a}`;
      return { x, formula, ratioPerUnit: a !== 0 ? b / a : 0 };
    }
    const x = c !== 0 ? (a * b) / c : 0;
    const formula = `X = (A × B) ÷ C = (${a} × ${b}) ÷ ${c}`;
    return { x, formula, ratioPerUnit: a * b };
  }, [mode, a, b, c]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Regra de Três ${ACTIVE_YEAR}`,
      rows: [
        ['Proporção', `${a} → ${b} | ${c} → X`],
        ['Resultado X', sim.x.toLocaleString('pt-BR', { maximumFractionDigits: 4 })],
        ['Tipo', mode === 'direct' ? 'Direta' : 'Inversa'],
      ],
    });
    return () => clearSimulation();
  }, [sim, a, b, c, mode, registerSimulation, clearSimulation]);

  const applyPreset = (preset: RulePreset) => {
    setMode(preset.mode);
    setA(preset.a);
    setB(preset.b);
    setC(preset.c);
    setUnitA(preset.unitA);
    setUnitB(preset.unitB);
  };

  const swapRows = () => {
    setA(c);
    setC(a);
  };

  const pageTitle = `Calculadora de Regra de Três Simples Direta e Inversa ${ACTIVE_YEAR}`;
  const pageDesc = `Calcule regra de três simples diretamente e inversamente proporcional com passo a passo da fórmula e exemplos práticos em ${ACTIVE_YEAR}.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={`${CANONICAL_ORIGIN}/regra-de-tres`} />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: `${CANONICAL_ORIGIN}/regra-de-tres`,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Calculator size={14} /> Matemática Prática
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Regra de Três Simples ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Resolva proporções diretas (mais → mais) ou inversas (mais → menos, como equipe vs prazo) com a fórmula detalhada.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-500 inline-flex items-center gap-1 mr-1">
          <Sparkles size={13} className="text-blue-600" /> Exemplos prontos:
        </span>
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => applyPreset(preset)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 bg-white hover:bg-blue-50 hover:border-blue-300 text-slate-700 transition-colors cursor-pointer"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-2xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setMode('direct')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                mode === 'direct' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Diretamente Proporcional
            </button>
            <button
              type="button"
              onClick={() => setMode('inverse')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                mode === 'inverse' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Inversamente Proporcional
            </button>
          </div>

          <button
            type="button"
            onClick={swapRows}
            className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowRightLeft size={14} /> Inverter A ↔ C
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <InputGroup label={`Valor A (${unitA})`} value={a} onChange={(v) => setA(Number(v))} isCurrency={false} />
          <InputGroup label={`Equivale a B (${unitB})`} value={b} onChange={(v) => setB(Number(v))} isCurrency={false} />
          <InputGroup label={`Novo Valor C (${unitA})`} value={c} onChange={(v) => setC(Number(v))} isCurrency={false} />
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
              Incógnita X ({unitB})
            </span>
            <p className="text-xl font-black text-blue-700 tabular-nums mt-0.5">
              {sim.x.toLocaleString('pt-BR', { maximumFractionDigits: 4 })}
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-500 bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
          <span>
            {mode === 'direct'
              ? 'Na proporção direta, ao aumentar A/C na mesma razão, B/X também aumentam na mesma razão.'
              : 'Na proporção inversa, aumentar a grandeza A→C reduz proporcionalmente a grandeza B→X (produto A×B constante).'}
          </span>
          <code className="text-slate-700 font-bold bg-white px-2.5 py-1 rounded-lg border border-slate-200">
            {sim.formula}
          </code>
        </div>
      </div>

      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-xl">
        <span className="text-xs font-black uppercase tracking-widest text-blue-100">
          Resultado Final ({mode === 'direct' ? 'Proporção Direta' : 'Proporção Inversa'})
        </span>
        <p className="text-3xl sm:text-4xl font-black tabular-nums mt-1">
          X = {sim.x.toLocaleString('pt-BR', { maximumFractionDigits: 4 })} {unitB}
        </p>
        <p className="text-xs text-blue-100 mt-2">
          {mode === 'direct'
            ? `Fator unitário: 1 ${unitA} equivale a ${sim.ratioPerUnit.toLocaleString('pt-BR', { maximumFractionDigits: 4 })} ${unitB}.`
            : `Produto constante da operação: ${sim.ratioPerUnit.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}.`}
        </p>
      </div>

      <ShareResultActions
        summaryText={`Regra de Três (${mode === 'direct' ? 'Direta' : 'Inversa'}): ${a} → ${b} | ${c} → X = ${sim.x.toLocaleString('pt-BR', { maximumFractionDigits: 4 })}`}
        shareUrl={getShareUrl('/regra-de-tres')}
      />
    </div>
  );
};

export default RuleOfThreeView;
