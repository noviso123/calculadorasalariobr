import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import Schema from '../Schema';
import { Calculator, Delete, History, Trash2 } from 'lucide-react';
import { useSimulationShare } from '../../context/SimulationShareContext';

interface HistoryItem {
  expression: string;
  result: string;
}

export default function StandardCalculatorView() {
  const [display, setDisplay] = useState<string>('0');
  const [expression, setExpression] = useState<string>('');
  const [scientific, setScientific] = useState<boolean>(false);
  const [memory, setMemory] = useState<number>(0);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [justEvaluated, setJustEvaluated] = useState<boolean>(false);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    if (history.length === 0) {
      clearSimulation();
      return;
    }
    const last = history[0];
    registerSimulation({
      title: `Calculadora ${ACTIVE_YEAR}`,
      rows: [['Último cálculo', `${last.expression} = ${last.result}`]],
    });
    return () => clearSimulation();
  }, [history, registerSimulation, clearSimulation]);

  const appendValue = useCallback(
    (val: string) => {
      if (justEvaluated && /[0-9.]/.test(val)) {
        setDisplay(val === '.' ? '0.' : val);
        setExpression('');
        setJustEvaluated(false);
        return;
      }
      setJustEvaluated(false);
      setDisplay((prev) => {
        if (prev === '0' && val !== '.') return val;
        if (val === '.' && prev.includes('.')) return prev;
        return prev + val;
      });
    },
    [justEvaluated]
  );

  const handleOperator = useCallback(
    (op: string) => {
      setJustEvaluated(false);
      setExpression((prev) => `${prev}${display} ${op} `);
      setDisplay('0');
    },
    [display]
  );

  const handleClear = useCallback(() => {
    setDisplay('0');
    setExpression('');
    setJustEvaluated(false);
  }, []);

  const handleBackspace = useCallback(() => {
    if (justEvaluated) return;
    setDisplay((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'));
  }, [justEvaluated]);

  const handleEvaluate = useCallback(() => {
    const fullExpr = `${expression}${display}`.replace(/×/g, '*').replace(/÷/g, '/');
    try {
      // Safe math evaluation for arithmetic + Math.* functions
      // F3-B8: o `%` era aceito aqui mas não existe tecla nem atalho para
      // ele (código morto — `10 % 3` seria resto da divisão em JS).
      const sanitized = fullExpr.replace(/[^0-9+\-*/().\s]/g, '');
      if (!sanitized.trim()) return;
      const fn = new Function(`"use strict"; return (${sanitized});`);
      const raw = fn();
      if (typeof raw !== 'number' || !Number.isFinite(raw)) {
        setDisplay('Erro');
        return;
      }
      const formatted = Number(raw.toPrecision(12)).toString();
      setHistory((prev) => [{ expression: `${expression}${display}`, result: formatted }, ...prev].slice(0, 15));
      setDisplay(formatted);
      setExpression('');
      setJustEvaluated(true);
    } catch {
      setDisplay('Erro');
    }
  }, [expression, display]);

  const applyUnary = (label: string, fn: (n: number) => number) => {
    const num = parseFloat(display);
    if (Number.isNaN(num)) return;
    const res = fn(num);
    if (!Number.isFinite(res)) {
      setDisplay('Erro');
      return;
    }
    const formatted = Number(res.toPrecision(12)).toString();
    setHistory((prev) => [{ expression: `${label}(${display})`, result: formatted }, ...prev].slice(0, 15));
    setDisplay(formatted);
    setJustEvaluated(true);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (/^[0-9.]$/.test(e.key)) appendValue(e.key);
      else if (e.key === '+') handleOperator('+');
      else if (e.key === '-') handleOperator('-');
      else if (e.key === '*') handleOperator('×');
      else if (e.key === '/') {
        e.preventDefault();
        handleOperator('÷');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEvaluate();
      } else if (e.key === 'Backspace') handleBackspace();
      else if (e.key === 'Escape') handleClear();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendValue, handleOperator, handleEvaluate, handleBackspace, handleClear]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Helmet>
        <title>{`Calculadora Online Normal e Científica com Histórico ${ACTIVE_YEAR}`}</title>
        <meta
          name="description"
          content="Calculadora online gratuita com modo padrão e científico, suporte a teclado, memória (M+, M-, MR) e histórico de operações."
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/calculadora-normal" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: `Calculadora Online Normal e Científica com Histórico ${ACTIVE_YEAR}`,
          description: 'Calculadora online gratuita com modo padrão e científico, suporte a teclado, memória (M+, M-, MR) e histórico de operações.',
          url: 'https://calculadorasalariobr.vercel.app/calculadora-normal',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />
      <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 text-blue-700 rounded-2xl">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Calculadora Normal &amp; Científica
              </h1>
              <p className="text-sm text-slate-500">
                Com memória (MC/MR/M+/M-), funções científicas, histórico e atalhos de teclado.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setScientific((s) => !s)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              scientific ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {scientific ? 'Modo Científico: ON' : 'Modo Científico: OFF'}
          </button>
        </div>

        {/* Visor */}
        <div className="p-5 rounded-2xl bg-slate-900 text-white text-right mb-4">
          <div className="text-xs text-slate-400 min-h-4 truncate">{expression || '\u00A0'}</div>
          <div className="text-3xl sm:text-4xl font-black tracking-tight mt-1 break-all">{display}</div>
        </div>

        {/* Memória */}
        <div className="grid grid-cols-4 gap-2 mb-3">
          <button type="button" onClick={() => setMemory(0)} className="py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700">MC</button>
          <button type="button" onClick={() => setDisplay(memory.toString())} className="py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700">MR ({memory})</button>
          <button type="button" onClick={() => setMemory((m) => m + (parseFloat(display) || 0))} className="py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700">M+</button>
          <button type="button" onClick={() => setMemory((m) => m - (parseFloat(display) || 0))} className="py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700">M-</button>
        </div>

        {/* Científico */}
        {scientific && (
          <div className="grid grid-cols-5 gap-2 mb-3">
            <button type="button" onClick={() => applyUnary('√', Math.sqrt)} className="py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold">√x</button>
            <button type="button" onClick={() => applyUnary('x²', (n) => n * n)} className="py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold">x²</button>
            <button type="button" onClick={() => applyUnary('1/x', (n) => 1 / n)} className="py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold">1/x</button>
            <button type="button" onClick={() => applyUnary('log', Math.log10)} className="py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold">log</button>
            <button type="button" onClick={() => applyUnary('ln', Math.log)} className="py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold">ln</button>
            <button type="button" onClick={() => applyUnary('sin', (n) => Math.sin((n * Math.PI) / 180))} className="py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold">sin</button>
            <button type="button" onClick={() => applyUnary('cos', (n) => Math.cos((n * Math.PI) / 180))} className="py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold">cos</button>
            <button type="button" onClick={() => applyUnary('tan', (n) => Math.tan((n * Math.PI) / 180))} className="py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold">tan</button>
            <button type="button" onClick={() => setDisplay(Math.PI.toFixed(8))} className="py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold">π</button>
            <button type="button" onClick={() => setDisplay(Math.E.toFixed(8))} className="py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold">e</button>
          </div>
        )}

        {/* Teclado Principal */}
        <div className="grid grid-cols-4 gap-2.5">
          <button type="button" onClick={handleClear} className="py-3.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 font-black">C</button>
          <button type="button" onClick={() => setDisplay('0')} className="py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold">CE</button>
          <button type="button" onClick={handleBackspace} aria-label="Apagar" className="py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold flex items-center justify-center"><Delete className="w-5 h-5" /></button>
          <button type="button" onClick={() => handleOperator('÷')} className="py-3.5 rounded-xl bg-blue-100 hover:bg-blue-200 text-blue-800 font-black text-lg">÷</button>

          {['7', '8', '9'].map((n) => (
            <button key={n} type="button" onClick={() => appendValue(n)} className="py-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-900 font-bold text-lg border border-slate-200">{n}</button>
          ))}
          <button type="button" onClick={() => handleOperator('×')} className="py-3.5 rounded-xl bg-blue-100 hover:bg-blue-200 text-blue-800 font-black text-lg">×</button>

          {['4', '5', '6'].map((n) => (
            <button key={n} type="button" onClick={() => appendValue(n)} className="py-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-900 font-bold text-lg border border-slate-200">{n}</button>
          ))}
          <button type="button" onClick={() => handleOperator('-')} className="py-3.5 rounded-xl bg-blue-100 hover:bg-blue-200 text-blue-800 font-black text-lg">-</button>

          {['1', '2', '3'].map((n) => (
            <button key={n} type="button" onClick={() => appendValue(n)} className="py-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-900 font-bold text-lg border border-slate-200">{n}</button>
          ))}
          <button type="button" onClick={() => handleOperator('+')} className="py-3.5 rounded-xl bg-blue-100 hover:bg-blue-200 text-blue-800 font-black text-lg">+</button>

          <button type="button" onClick={() => applyUnary('+/-', (n) => -n)} className="py-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-900 font-bold text-lg border border-slate-200">+/-</button>
          <button type="button" onClick={() => appendValue('0')} className="py-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-900 font-bold text-lg border border-slate-200">0</button>
          <button type="button" onClick={() => appendValue('.')} className="py-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-900 font-bold text-lg border border-slate-200">,</button>
          <button type="button" onClick={handleEvaluate} className="py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-lg">=</button>
        </div>
      </div>

      {/* Histórico */}
      <div className="lg:col-span-4 bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
            <History className="w-4 h-4 text-blue-600" /> Histórico
          </h2>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setHistory([])}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" /> Limpar
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="text-xs text-slate-400">Nenhum cálculo realizado ainda.</p>
        ) : (
          <div className="space-y-2 overflow-y-auto max-h-96">
            {history.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setDisplay(item.result);
                  setJustEvaluated(true);
                }}
                className="w-full text-right p-3 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-100 transition-colors"
              >
                <div className="text-xs text-slate-500">{item.expression} =</div>
                <div className="text-base font-black text-slate-900">{item.result}</div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
