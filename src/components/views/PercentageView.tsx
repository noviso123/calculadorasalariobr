import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { CANONICAL_ORIGIN, getShareUrl } from '../../utils/siteUrl';
import { InputGroup, ResultCard, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Percent, Sparkles } from 'lucide-react';

type CalcMode = 'of_value' | 'variation' | 'proportion' | 'reverse';

const MODE_LABELS: { id: CalcMode; title: string; subtitle: string }[] = [
  { id: 'of_value', title: 'X% de um Valor', subtitle: 'Descobrir parte, +X% e -X%' },
  { id: 'variation', title: 'Variação % (A → B)', subtitle: 'Quanto subiu ou caiu em %' },
  { id: 'proportion', title: 'Representação (X em Y)', subtitle: 'Quantos % X representa do total' },
  { id: 'reverse', title: 'Valor Original (Reverso)', subtitle: 'Preço antes de desconto ou aumento' },
];

const PercentageView: React.FC = () => {
  const [mode, setMode] = useState<CalcMode>('of_value');
  const [percent, setPercent] = useState<number>(15);
  const [baseValue, setBaseValue] = useState<number>(1000);
  const [valueA, setValueA] = useState<number>(2500);
  const [valueB, setValueB] = useState<number>(2950);
  const [reverseType, setReverseType] = useState<'discount' | 'increase'>('discount');
  const [finalValue, setFinalValue] = useState<number>(800);

  const sim = useMemo(() => {
    const part = (baseValue * percent) / 100;
    const increased = baseValue + part;
    const decreased = baseValue - part;

    const diff = valueB - valueA;
    const variationPct = valueA !== 0 ? (diff / valueA) * 100 : 0;

    const proportionPct = valueB !== 0 ? (valueA / valueB) * 100 : 0;

    const factor = reverseType === 'discount' ? 1 - percent / 100 : 1 + percent / 100;
    const originalPrice = factor > 0 ? finalValue / factor : 0;
    const reverseDiff = Math.abs(originalPrice - finalValue);

    return {
      part,
      increased,
      decreased,
      diff,
      variationPct,
      proportionPct,
      originalPrice,
      reverseDiff,
    };
  }, [percent, baseValue, valueA, valueB, reverseType, finalValue]);

  const summaryText = useMemo(() => {
    if (mode === 'of_value') {
      return `Porcentagem: ${percent}% de ${formatCurrency(baseValue)} = ${formatCurrency(sim.part)} (+${percent}%: ${formatCurrency(sim.increased)} | -${percent}%: ${formatCurrency(sim.decreased)})`;
    }
    if (mode === 'variation') {
      return `Variação %: de ${formatCurrency(valueA)} para ${formatCurrency(valueB)} = ${sim.variationPct >= 0 ? '+' : ''}${sim.variationPct.toFixed(2)}%`;
    }
    if (mode === 'proportion') {
      return `Proporção: ${valueA} em ${valueB} representa ${sim.proportionPct.toFixed(2)}%`;
    }
    return `Valor Original: preço final ${formatCurrency(finalValue)} com ${reverseType === 'discount' ? 'desconto' : 'aumento'} de ${percent}% → original era ${formatCurrency(sim.originalPrice)}`;
  }, [mode, percent, baseValue, valueA, valueB, finalValue, reverseType, sim]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    const rows: [string, string][] =
      mode === 'of_value'
        ? [
            ['Valor base', formatCurrency(baseValue)],
            [`${percent}% do valor`, formatCurrency(sim.part)],
            ['Valor com aumento', formatCurrency(sim.increased)],
            ['Valor com desconto', formatCurrency(sim.decreased)],
          ]
        : mode === 'variation'
          ? [
              ['Valor inicial', formatCurrency(valueA)],
              ['Valor final', formatCurrency(valueB)],
              ['Variação percentual', `${sim.variationPct >= 0 ? '+' : ''}${sim.variationPct.toFixed(2)}%`],
              ['Diferença absoluta', formatCurrency(sim.diff)],
            ]
          : mode === 'proportion'
            ? [
                ['Valores', `${valueA} em ${valueB}`],
                ['Proporção', `${sim.proportionPct.toFixed(2)}%`],
              ]
            : [
                ['Preço final', formatCurrency(finalValue)],
                ['Valor original', formatCurrency(sim.originalPrice)],
                ['Diferença', formatCurrency(sim.reverseDiff)],
              ];
    registerSimulation({
      title: `Calculadora de Porcentagem ${ACTIVE_YEAR}`,
      rows,
    });
    return () => clearSimulation();
  }, [sim, mode, baseValue, finalValue, percent, valueA, valueB, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora de Porcentagem ${ACTIVE_YEAR} | Aumento e Desconto`;
  const pageDesc = `Calcule porcentagem online em ${ACTIVE_YEAR}: X% de um valor, variação percentual entre dois valores, quanto X representa de Y e cálculo reverso.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={`${CANONICAL_ORIGIN}/porcentagem`} />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: `${CANONICAL_ORIGIN}/porcentagem`,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Percent size={14} /> Matemática Financeira
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de Porcentagem ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Escolha o tipo de cálculo: percentual de um valor, variação entre dois preços, participação no total ou valor original reverso.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {MODE_LABELS.map((item) => {
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                active
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
              }`}
            >
              <p className="text-xs font-black">{item.title}</p>
              <p className={`text-[11px] mt-0.5 ${active ? 'text-blue-100' : 'text-slate-500'}`}>
                {item.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {mode === 'of_value' && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 inline-flex items-center gap-1">
              <Sparkles size={13} className="text-blue-600" /> Atalhos:
            </span>
            {[
              { label: 'Desconto 10% à vista', p: 10, v: 500 },
              { label: 'Reajuste 7,5% salário', p: 7.5, v: 3200 },
              { label: 'Comissão 15%', p: 15, v: 2000 },
            ].map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => {
                  setPercent(ex.p);
                  setBaseValue(ex.v);
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-blue-50 text-xs font-bold text-slate-700 cursor-pointer"
              >
                {ex.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <InputGroup label="Percentual (%)" value={percent} onChange={(v) => setPercent(Math.max(0, Number(v)))} />
            <InputGroup label="Valor Base (R$)" value={baseValue} onChange={(v) => setBaseValue(Math.max(0, Number(v)))} isCurrency />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label={`${percent}% do Valor`} value={sim.part} isMain />
            <ResultCard label={`Valor com +${percent}%`} value={sim.increased} />
            <ResultCard label={`Valor com -${percent}%`} value={sim.decreased} />
          </div>
        </>
      )}

      {mode === 'variation' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <InputGroup label="Valor Inicial (Antes)" value={valueA} onChange={(v) => setValueA(Math.max(0, Number(v)))} isCurrency />
            <InputGroup label="Valor Final (Depois)" value={valueB} onChange={(v) => setValueB(Math.max(0, Number(v)))} isCurrency />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className={`p-6 rounded-3xl border shadow-sm ${sim.variationPct >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'}`}>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Variação Percentual</span>
              <p className="text-3xl font-black text-slate-900 tabular-nums mt-1">
                {sim.variationPct >= 0 ? '+' : ''}
                {sim.variationPct.toFixed(2)}%
              </p>
            </div>
            <ResultCard
              label="Diferença Absoluta"
              value={sim.diff}
              isMain={sim.diff >= 0}
              isDanger={sim.diff < 0}
            />
          </div>
        </>
      )}

      {mode === 'proportion' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <InputGroup label="Parte (X)" value={valueA} onChange={(v) => setValueA(Math.max(0, Number(v)))} isCurrency={false} />
            <InputGroup label="Total (Y)" value={valueB} onChange={(v) => setValueB(Math.max(0, Number(v)))} isCurrency={false} />
          </div>
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-xl space-y-3">
            <span className="text-xs font-black uppercase tracking-widest text-blue-100">Participação Percentual</span>
            <p className="text-3xl sm:text-4xl font-black tabular-nums">{sim.proportionPct.toFixed(2)}%</p>
            <div className="w-full h-3 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full bg-emerald-300 rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.max(0, sim.proportionPct))}%` }}
              />
            </div>
          </div>
        </>
      )}

      {mode === 'reverse' && (
        <>
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="inline-flex p-1 rounded-2xl bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => setReverseType('discount')}
                className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer ${
                  reverseType === 'discount' ? 'bg-blue-600 text-white' : 'text-slate-600'
                }`}
              >
                Preço após Desconto (-%)
              </button>
              <button
                type="button"
                onClick={() => setReverseType('increase')}
                className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer ${
                  reverseType === 'increase' ? 'bg-blue-600 text-white' : 'text-slate-600'
                }`}
              >
                Preço após Aumento (+%)
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputGroup label="Valor Final Pago/Atual (R$)" value={finalValue} onChange={(v) => setFinalValue(Math.max(0, Number(v)))} isCurrency />
              <InputGroup label="Percentual Aplicado (%)" value={percent} onChange={(v) => setPercent(Math.max(0, Math.min(99, Number(v))))} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ResultCard label="Valor Original (Antes do %)" value={sim.originalPrice} isMain />
            <ResultCard label={reverseType === 'discount' ? 'Desconto Economizado' : 'Acréscimo Embutido'} value={sim.reverseDiff} />
          </div>
        </>
      )}

      <ShareResultActions summaryText={summaryText} shareUrl={getShareUrl('/porcentagem')} />
    </div>
  );
};

export default PercentageView;
