import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { Helmet } from 'react-helmet-async';
import Schema from '../Schema';
import { KeyRound, RefreshCw, Copy, Check, ShieldCheck } from 'lucide-react';
import { copyTextWithFallback } from '../../utils/copyText';
import { generatePassword as generatePasswordPure } from '../../utils/passwordGenerator';

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.?';
const AMBIGUOUS = /[l1IO0]/g;

export default function PasswordGeneratorView() {
  const [length, setLength] = useState<number>(16);
  const [useUpper, setUseUpper] = useState<boolean>(true);
  const [useLower, setUseLower] = useState<boolean>(true);
  const [useNumbers, setUseNumbers] = useState<boolean>(true);
  const [useSymbols, setUseSymbols] = useState<boolean>(true);
  const [avoidAmbiguous, setAvoidAmbiguous] = useState<boolean>(false);
  const [password, setPassword] = useState<string>('•••••••••••••••');
  const [copied, setCopied] = useState<boolean>(false);
  const [copyError, setCopyError] = useState<boolean>(false);

  const charset = useMemo(() => {
    let pool = '';
    if (useUpper) pool += UPPER;
    if (useLower) pool += LOWER;
    if (useNumbers) pool += NUMBERS;
    if (useSymbols) pool += SYMBOLS;
    if (!pool) pool = LOWER + NUMBERS;
    if (avoidAmbiguous) pool = pool.replace(AMBIGUOUS, '');
    return pool || LOWER;
  }, [useUpper, useLower, useNumbers, useSymbols, avoidAmbiguous]);

  const generatePassword = useCallback(() => {
    if (typeof window === 'undefined' || !window.crypto?.getRandomValues) return;
    // M14: 1 caractere garantido de cada classe marcada + embaralhamento
    // (antes o sorteio do pool unido podia gerar senha sem nenhuma classe
    // marcada — com 6 caracteres, em ~15–25% dos casos).
    const random = new Uint32Array(length * 2);
    window.crypto.getRandomValues(random);
    setPassword(
      generatePasswordPure(length, { upper: useUpper, lower: useLower, numbers: useNumbers, symbols: useSymbols, avoidAmbiguous }, random),
    );
  }, [length, useUpper, useLower, useNumbers, useSymbols, avoidAmbiguous]);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      generatePassword();
    });
    return () => cancelAnimationFrame(rafId);
  }, [generatePassword]);

  const entropyBits = useMemo(() => {
    return Math.round(length * Math.log2(Math.max(2, charset.length)));
  }, [length, charset.length]);

  const strength = useMemo(() => {
    if (entropyBits < 45) return { label: 'Fraca', color: 'bg-rose-100 text-rose-800 border-rose-200' };
    if (entropyBits < 70) return { label: 'Média', color: 'bg-amber-100 text-amber-800 border-amber-200' };
    if (entropyBits < 100) return { label: 'Forte', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    return { label: 'Muito Forte', color: 'bg-blue-100 text-blue-800 border-blue-200' };
  }, [entropyBits]);

  const handleCopy = async () => {
    // Fase 3 (H4): mesmo padrão do "Copiar Resumo" — clipboard com
    // fallback (`execCommand`) e erro visível quando a cópia falha.
    const outcome = await copyTextWithFallback(password);
    if (outcome === 'failed') {
      setCopied(false);
      setCopyError(true);
      return;
    }
    setCopyError(false);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{`Gerador de Senhas Seguras e Fortes Online ${ACTIVE_YEAR}`}</title>
        <meta
          name="description"
          content="Gere senhas aleatórias, fortes e seguras com letras maiúsculas, minúsculas, números e símbolos. Proteja suas contas com criptografia local."
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/gerador-senhas" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: `Gerador de Senhas Seguras e Fortes Online ${ACTIVE_YEAR}`,
          description: 'Gere senhas aleatórias, fortes e seguras com letras maiúsculas, minúsculas, números e símbolos. Proteja suas contas com criptografia local.',
          url: 'https://calculadorasalariobr.vercel.app/gerador-senhas',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-indigo-100 text-indigo-700 rounded-2xl">
            <KeyRound className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Gerador de Senhas Seguras (Aleatórias)
            </h1>
            <p className="text-sm text-slate-500">
              Geração 100% local via Web Crypto API — nenhuma senha é enviada ou salva em servidor.
              Cada senha gerada contém ao menos um caractere de cada classe marcada.
            </p>
          </div>
        </div>

        {/* Senha Gerada */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3" aria-live="polite">
          <code className="font-mono text-lg sm:text-2xl font-bold break-all tracking-wide">{password}</code>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={generatePassword}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-4 h-4" /> Gerar Nova
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black flex items-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copiado!' : 'Copiar'}
            </button>
          </div>
        </div>
        {copyError && (
          <p role="alert" className="text-[11px] font-bold text-red-600">
            Não foi possível copiar a senha. Selecione-a e copie manualmente.
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className={`px-3 py-1 rounded-full border text-xs font-black ${strength.color}`}>
            Força: {strength.label}
          </span>
          <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-indigo-600" /> Entropia estimada: {entropyBits} bits ({charset.length} caracteres possíveis)
          </span>
        </div>

        {/* Controles */}
        <div className="mt-6 space-y-4">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500" htmlFor="password-generator-comprimento-da-senha">
                Comprimento da Senha
              </label>
              <span className="text-sm font-black text-indigo-700">{length} caracteres</span>
            </div>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="6"
                max="64"
                value={length}
                onChange={(e) => setLength(Number(e.target.value))}
                className="w-full accent-indigo-600" id="password-generator-comprimento-da-senha" />
              <input
                type="number"
                min="6"
                max="64"
                value={length}
                aria-label="Comprimento da senha (número)"
                onChange={(e) => setLength(Math.min(64, Math.max(6, Number(e.target.value) || 6)))}
                className="w-20 px-3 py-2 rounded-xl border border-slate-200 font-bold text-center text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
              <input type="checkbox" checked={useUpper} onChange={(e) => setUseUpper(e.target.checked)} className="w-4 h-4 accent-indigo-600" />
              <span className="text-xs font-bold text-slate-800">Maiúsculas (A–Z)</span>
            </label>
            <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
              <input type="checkbox" checked={useLower} onChange={(e) => setUseLower(e.target.checked)} className="w-4 h-4 accent-indigo-600" />
              <span className="text-xs font-bold text-slate-800">Minúsculas (a–z)</span>
            </label>
            <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
              <input type="checkbox" checked={useNumbers} onChange={(e) => setUseNumbers(e.target.checked)} className="w-4 h-4 accent-indigo-600" />
              <span className="text-xs font-bold text-slate-800">Números (0–9)</span>
            </label>
            <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
              <input type="checkbox" checked={useSymbols} onChange={(e) => setUseSymbols(e.target.checked)} className="w-4 h-4 accent-indigo-600" />
              <span className="text-xs font-bold text-slate-800">Símbolos (!@#$%...)</span>
            </label>
            <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer sm:col-span-2">
              <input type="checkbox" checked={avoidAmbiguous} onChange={(e) => setAvoidAmbiguous(e.target.checked)} className="w-4 h-4 accent-indigo-600" />
              <span className="text-xs font-bold text-slate-800">Evitar caracteres ambíguos (l, 1, I, O, 0)</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
