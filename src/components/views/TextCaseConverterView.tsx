import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import Schema from '../Schema';
import { Type, Copy, Check, Trash2 } from 'lucide-react';
import { useSimulationShare } from '../../context/SimulationShareContext';
import { copyTextWithFallback } from '../../utils/copyText';

function toSentenceCase(text: string): string {
  return text
    .toLowerCase()
    .replace(/(^\s*[a-zà-ú])|([.!?]\s+[a-zà-ú])/g, (match) => match.toUpperCase());
}

function toTitleCase(text: string): string {
  return text
    .toLowerCase()
    .replace(/(^|\s)([a-zà-ú])/g, (match) => match.toUpperCase());
}

function toAlternatingCase(text: string): string {
  let upper = true;
  return text
    .split('')
    .map((ch) => {
      if (/[a-zA-Zà-úÀ-Ú]/.test(ch)) {
        const res = upper ? ch.toUpperCase() : ch.toLowerCase();
        upper = !upper;
        return res;
      }
      return ch;
    })
    .join('');
}

function removeAccents(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function toSlug(text: string): string {
  return removeAccents(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function TextCaseConverterView() {
  const [text, setText] = useState<string>(
    'Cole seu texto aqui para converter entre MAIÚSCULAS, minúsculas, Primeira letra maiúscula e muito mais.'
  );
  const [copied, setCopied] = useState<boolean>(false);
  const [copyError, setCopyError] = useState<boolean>(false);

  const stats = useMemo(() => {
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, '').length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const lines = text ? text.split(/\r\n|\r|\n/).length : 0;
    return { chars, charsNoSpaces, words, lines };
  }, [text]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  // O texto atual (já convertido) entra nas rows: antes só as estatísticas
  // iam para o PDF e a saída da ferramenta sumia. Texto longo é truncado
  // para o documento não virar um bloco infinito.
  useEffect(() => {
    registerSimulation({
      title: `Conversor de Texto`,
      rows: [
        ['Caracteres', `${stats.chars}`],
        ['Caracteres sem espaços', `${stats.charsNoSpaces}`],
        ['Palavras', `${stats.words}`],
        ['Linhas', `${stats.lines}`],
        ...(text.trim()
          ? [
              [
                'Texto atual',
                text.length > 500 ? `${text.slice(0, 500)}…` : text,
              ] as [string, string],
            ]
          : []),
      ],
    });
    return () => clearSimulation();
  }, [stats, text, registerSimulation, clearSimulation]);

  const handleCopy = async () => {
    // Fase 3 (H4): mesmo padrão do "Copiar Resumo" — clipboard com
    // fallback (`execCommand`) e erro visível quando a cópia falha.
    const outcome = await copyTextWithFallback(text);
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
        <title>Conversor de Texto: Maiúsculas, Minúsculas e Título 2026</title>
        <meta
          name="description"
          content="Converta textos para maiúsculas, minúsculas, Primeira Letra Maiúscula, Título ou alternado com contador de palavras e caracteres."
        />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/conversor-texto" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Conversor de Texto: Maiúsculas, Minúsculas e Título 2026',
          description: 'Converta textos para maiúsculas, minúsculas, Primeira Letra Maiúscula, Título ou alternado com contador de palavras e caracteres.',
          url: 'https://calculadorasalariobr.com.br/conversor-texto',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-violet-100 text-violet-700 rounded-2xl">
            <Type className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Conversor de Texto e Maiúsculas / Minúsculas
            </h1>
            <p className="text-sm text-slate-500">
              Converta para MAIÚSCULO, minúsculo, Primeira letra maiúscula, Título, Slug, remova acentos e conte caracteres.
            </p>
          </div>
        </div>

        <textarea
          rows={7}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Cole ou digite seu texto aqui..."
          className="w-full p-4 rounded-2xl border border-slate-200 text-slate-800 font-medium focus:ring-2 focus:ring-violet-500 outline-none resize-y"
        />

        <div className="flex flex-wrap gap-2 mt-4">
          <button
            type="button"
            onClick={() => setText(text.toUpperCase())}
            className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-colors"
          >
            TUDO MAIÚSCULO
          </button>
          <button
            type="button"
            onClick={() => setText(text.toLowerCase())}
            className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-colors"
          >
            tudo minúsculo
          </button>
          <button
            type="button"
            onClick={() => setText(toSentenceCase(text))}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors"
          >
            Primeira letra maiúscula
          </button>
          <button
            type="button"
            onClick={() => setText(toTitleCase(text))}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors"
          >
            Primeira De Cada Palavra
          </button>
          <button
            type="button"
            onClick={() => setText(toAlternatingCase(text))}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
          >
            aLtErNaDo
          </button>
          <button
            type="button"
            onClick={() => setText(removeAccents(text))}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
          >
            Remover Acentos
          </button>
          <button
            type="button"
            onClick={() => setText(text.replace(/\s+/g, ' ').trim())}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
          >
            Remover Espaços Extras
          </button>
          <button
            type="button"
            onClick={() => setText(toSlug(text))}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
          >
            url-slug-amigavel
          </button>
          <button
            type="button"
            onClick={() => setText(text.split('').reverse().join(''))}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
          >
            Inverter Texto
          </button>
          <button
            type="button"
            onClick={() => setText(text.replace(/-/g, ' ').replace(/\s+/g, ' ').trim())}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
          >
            Remover Hífens (-)
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 mt-5 pt-5 border-t border-slate-100">
          <div className="flex flex-wrap gap-4 text-xs font-bold text-slate-600">
            <span>Caracteres: <strong className="text-slate-900">{stats.chars}</strong></span>
            <span>Sem espaços: <strong className="text-slate-900">{stats.charsNoSpaces}</strong></span>
            <span>Palavras: <strong className="text-slate-900">{stats.words}</strong></span>
            <span>Linhas: <strong className="text-slate-900">{stats.lines}</strong></span>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copiado!' : 'Copiar Texto'}
            </button>
            <button
              type="button"
              onClick={() => setText('')}
              className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-4 h-4" /> Limpar
            </button>
          </div>
        </div>
        {copyError && (
          <p role="alert" className="mt-2 text-[11px] font-bold text-red-600">
            Não foi possível copiar o texto. Selecione-o e copie manualmente.
          </p>
        )}
      </div>
    </div>
  );
}
