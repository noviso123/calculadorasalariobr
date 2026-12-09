import React, { memo, useCallback, useEffect, useId, useRef, useState } from 'react';
import { Copy, Check, Share2 } from 'lucide-react';
import { ExtrasInput } from '../types';
import { formatCurrency } from '../utils/formatters';
import { MAX_INPUT_INTEGER_DIGITS } from '../utils/inputLimits';
import { buildShareMessage } from '../utils/shareMessage';
import { copyTextWithFallback } from '../utils/copyText';
import { useSimulationShare } from '../context/SimulationShareContext';
import { createShareClickGuard } from '../utils/whatsappShare';

// Re-export para os importadores existentes (ex.: os testes do separador
// da Fase 2): a função vive em utils/shareMessage.ts, onde o builder do
// WhatsApp genérico também a reutiliza (Fase 3 — H3).
export { buildShareMessage } from '../utils/shareMessage';

/**
 * Exibição uniforme do DSR em todas as views (mesmo nome, regra explícita).
 * Regra única (Fase 3 — M11): DSR proporcional — extras ÷ dias úteis × dias
 * de descanso — no holerite, 13º, férias, rescisão e horas extras. O padrão
 * 25 úteis / 5 descanso equivale ao reflexo fixo de 20% anterior.
 * A regra aplicada é sempre declarada junto ao rótulo.
 */
export const DSR_LABEL = 'DSR (Descanso Semanal Remunerado)';
/** Rótulo do DSR proporcional: extras ÷ dias úteis × dias de descanso. */
export function dsrProportionalLabel(restDays: number, businessDays: number): string {
  return `${DSR_LABEL} (${restDays}/${businessDays} dias)`;
}

interface InputGroupProps {
  label: string;
  name?: string;
  value: number;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  isSmall?: boolean;
  isCurrency?: boolean;
  /** Aviso visual abaixo do campo quando o valor sai da faixa usual (Fase 1 — M27). */
  warning?: string;
}

export const formatNumberInputPtBr = (val: number): string => {
  if (!Number.isFinite(val) || val === 0) return '';
  return new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 6,
    useGrouping: true,
  }).format(val);
};

export const parsePtBrNumberString = (raw: string): string => {
  const isNegative = raw.trim().startsWith('-');
  const cleaned = raw.replace(/[^\d.,]/g, '');
  // Fase 1 (H1): um '-' sozinho (ou só com separadores, ex.: '-.') não
  // é um número — devolver '-' fazia `Number('-')` virar `NaN` e o
  // `Math.max(0, NaN)` das views propagava o `NaN` para o estado
  // (a tela exibia "R$ NaN" com o campo parecendo vazio). Vazio vira
  // `0` no `Number('')` das views.
  if (!cleaned || !/\d/.test(cleaned)) return '';
  const sign = isNegative ? '-' : '';
  // Se houver vírgula, pontos são separadores de milhar e vírgula é decimal
  if (cleaned.includes(',')) {
    const [intPart, ...decParts] = cleaned.split(',');
    const normalizedInt = intPart.replace(/\./g, '') || '0';
    const normalizedDec = decParts.join('').replace(/\./g, '');
    return capIntegerDigits(`${sign}${normalizedInt}.${normalizedDec}`);
  }
  // Se houver múltiplos pontos (ex: 1.000.000), todos são separadores de milhar
  const dotParts = cleaned.split('.');
  if (dotParts.length > 2) {
    return capIntegerDigits(`${sign}${dotParts.join('')}`);
  }
  // Se houver 1 ponto seguido de exatamente 3 dígitos e parte inteira != '0' (ex: 300.000), trata como milhar
  if (dotParts.length === 2 && dotParts[1].length === 3 && dotParts[0].length >= 1 && dotParts[0] !== '0') {
    return capIntegerDigits(`${sign}${dotParts.join('')}`);
  }
  return capIntegerDigits(`${sign}${cleaned}`);
};

/**
 * Teto de dígitos da parte inteira (Fase 1 — M26): colar ~400 dígitos
 * virava `Infinity` (`Number('9'.repeat(400)) === Infinity`) e o estado
 * `Infinity` alimentava loops sem teto e exibia "R$ ∞". 15 dígitos
 * (R$ 999 trilhões) estão ordens acima de qualquer valor real.
 */
const capIntegerDigits = (normalized: string): string => {
  const sign = normalized.startsWith('-') ? '-' : '';
  const unsigned = sign ? normalized.slice(1) : normalized;
  const dotIndex = unsigned.indexOf('.');
  const intPart = dotIndex === -1 ? unsigned : unsigned.slice(0, dotIndex);
  const decPart = dotIndex === -1 ? '' : unsigned.slice(dotIndex);
  return `${sign}${intPart.slice(0, MAX_INPUT_INTEGER_DIGITS)}${decPart}`;
};

export const InputGroup: React.FC<InputGroupProps> = memo(({
  label,
  name,
  value,
  onChange,
  placeholder,
  required,
  isSmall,
  isCurrency,
  warning,
}) => {
  const inputId = useId();
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState('');

  const showPrefix =
    isCurrency !== undefined
      ? isCurrency
      : !isSmall &&
        !/(%|meses|dias|dia de|vencimento|horas|anos|km|watt|kwh|btu|idade|peso|altura|dependente|prazo|taxa|parcelas|consumo|qtd|quantidade|numero|número|fator|pessoas|alíquota|aliquota|unid|parte|total \(y\)|valor a|equivale a b|novo valor c|porções|porcoes|litros|gramas)/i.test(
          label
        );

  const displayedValue = isFocused ? draft : formatNumberInputPtBr(value);

  const formatWhileTyping = (raw: string): string => {
    const isNegative = raw.trim().startsWith('-');
    const cleaned = raw.replace(/[^\d.,]/g, '');
    // Fase 1 (H1/M26): '-' sozinho não é exibido (vira vazio, como o
    // estado) e a parte inteira é travada em 15 dígitos para o rascunho
    // nunca exibir "∞" (`Intl` formata `Infinity`) ao colar muitos dígitos.
    if (!cleaned || !/\d/.test(cleaned)) return '';
    const sign = isNegative ? '-' : '';
    if (cleaned.includes(',')) {
      const [intPart, ...decParts] = cleaned.split(',');
      const intDigits = intPart.replace(/\./g, '').slice(0, MAX_INPUT_INTEGER_DIGITS);
      const decDigits = decParts.join('').replace(/\./g, '');
      const formattedInt = intDigits ? new Intl.NumberFormat('pt-BR').format(Number(intDigits)) : '0';
      return `${sign}${formattedInt},${decDigits}`;
    }
    const dotParts = cleaned.split('.');
    if (dotParts.length === 2 && dotParts[0] === '0') {
      const decDigits = dotParts[1];
      return `${sign}0,${decDigits}`;
    }
    if (cleaned.endsWith('.')) {
      const intDigits = cleaned.slice(0, -1).replace(/\./g, '').slice(0, MAX_INPUT_INTEGER_DIGITS);
      const formattedInt = intDigits ? new Intl.NumberFormat('pt-BR').format(Number(intDigits)) : '0';
      return `${sign}${formattedInt}.`;
    }
    if (dotParts.length === 2 && dotParts[1].length < 3) {
      return `${sign}${cleaned}`;
    }
    const digitsOnly = cleaned.replace(/\./g, '').slice(0, MAX_INPUT_INTEGER_DIGITS);
    return digitsOnly ? `${sign}${new Intl.NumberFormat('pt-BR').format(Number(digitsOnly))}` : '';
  };

  const handleFocus = () => {
    setIsFocused(true);
    setDraft(formatNumberInputPtBr(value));
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setDraft(formatWhileTyping(raw));
    onChange(parsePtBrNumberString(raw));
  };

  return (
    <div className="w-full min-w-0">
      <label
        htmlFor={inputId}
        className="block text-xs font-black text-slate-600 uppercase tracking-[0.08em] mb-2 ml-1 leading-snug"
      >
        {label}
      </label>
      <div className="relative group">
        {showPrefix && (
          <span className="absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 z-10 text-slate-600 font-black pointer-events-none group-focus-within:text-blue-600 transition-colors text-sm sm:text-base">
            R$
          </span>
        )}
        <input
          id={inputId}
          name={name}
          type="text"
          inputMode="decimal"
          value={displayedValue}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleChange}
          placeholder={placeholder || '0,00'}
          className={`w-full tabular-nums ${
            showPrefix
              ? 'pl-11 sm:pl-12 pr-4 py-3.5 text-base sm:text-lg'
              : isSmall
                ? 'px-4 py-3 text-sm'
                : 'px-4 py-3.5 text-base sm:text-lg'
          } rounded-2xl sm:rounded-3xl glass-input outline-none text-slate-800 font-black placeholder:text-slate-400`}
          required={required}
        />
      </div>
      {warning && (
        <p className="mt-2 text-[11px] leading-snug font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
          {warning}
        </p>
      )}
    </div>
  );
});

export interface PresetChipItem {
  label: string;
  active?: boolean;
  onClick: () => void;
}

interface PresetChipsProps {
  title?: string;
  items: PresetChipItem[];
  accent?: 'blue' | 'emerald' | 'orange' | 'indigo' | 'sky';
}

const ACCENT_MAP = {
  blue: {
    active: 'bg-blue-600 text-white border-blue-600 shadow-sm',
    idle: 'bg-white/90 text-slate-600 border-slate-200 hover:border-blue-400 hover:text-blue-700',
  },
  emerald: {
    active: 'bg-emerald-600 text-white border-emerald-600 shadow-sm',
    idle: 'bg-white/90 text-slate-600 border-slate-200 hover:border-emerald-400 hover:text-emerald-700',
  },
  orange: {
    active: 'bg-orange-600 text-white border-orange-600 shadow-sm',
    idle: 'bg-white/90 text-slate-600 border-slate-200 hover:border-orange-400 hover:text-orange-700',
  },
  indigo: {
    active: 'bg-indigo-600 text-white border-indigo-600 shadow-sm',
    idle: 'bg-white/90 text-slate-600 border-slate-200 hover:border-indigo-400 hover:text-indigo-700',
  },
  sky: {
    active: 'bg-sky-600 text-white border-sky-600 shadow-sm',
    idle: 'bg-white/90 text-slate-600 border-slate-200 hover:border-sky-400 hover:text-sky-700',
  },
};

export const PresetChips: React.FC<PresetChipsProps> = memo(({ title, items, accent = 'blue' }) => {
  const palette = ACCENT_MAP[accent];
  return (
    <div className="space-y-1.5 min-w-0">
      {title && (
        <p className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-600 ml-1">
          {title}
        </p>
      )}
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={item.onClick}
            className={`px-3 py-1.5 min-h-[34px] rounded-xl text-[11px] sm:text-xs font-bold border transition-all active:scale-95 cursor-pointer ${
              item.active ? palette.active : palette.idle
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
});

interface ExtrasSectionProps {
  isActive: boolean;
  onToggle: (v: boolean) => void;
  data: ExtrasInput;
  onChange: (d: ExtrasInput) => void;
  labelOverride?: string;
}

export const ExtrasSection: React.FC<ExtrasSectionProps> = memo(({ isActive, onToggle, data, onChange, labelOverride }) => (
  <div className={`rounded-3xl border-2 transition-all duration-300 ${isActive ? 'bg-orange-50/50 border-orange-100' : 'bg-slate-50/50 border-slate-100'}`}>
    <label className="flex items-center gap-4 p-4 sm:p-5 cursor-pointer select-none rounded-3xl focus-within:ring-2 focus-within:ring-orange-400">
      <div className={`h-6 w-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${isActive ? 'bg-orange-600 border-orange-600 text-white' : 'bg-white border-slate-200'}`}>
        {isActive && (
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        )}
      </div>
      <input type="checkbox" className="sr-only" checked={isActive} onChange={(e) => onToggle(e.target.checked)} />
      <span className="text-sm font-bold text-slate-700">{labelOverride || 'Incluir Adicionais e Horas Extras'}</span>
    </label>

    {isActive && (
      <div className="p-5 pt-0 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-scale-in border-t border-orange-100/30 mt-2">
        <div className="col-span-1 sm:col-span-2 mt-4">
          <InputGroup
            label="Carga Horária Mensal (h)"
            value={data.workload}
            onChange={(v) => onChange({ ...data, workload: Math.max(1, Number(v) || 220) })}
            isSmall
          />
        </div>
        <InputGroup label="H. Extra 50%" value={data.hours50} onChange={(v) => onChange({ ...data, hours50: Math.max(0, Number(v)) })} isSmall />
        <InputGroup label="H. Extra 100%" value={data.hours100} onChange={(v) => onChange({ ...data, hours100: Math.max(0, Number(v)) })} isSmall />
        <InputGroup label="Adic. Noturno (h)" value={data.hoursNight} onChange={(v) => onChange({ ...data, hoursNight: Math.max(0, Number(v)) })} isSmall />
        <InputGroup label="Sobreaviso (h)" value={data.hoursStandby} onChange={(v) => onChange({ ...data, hoursStandby: Math.max(0, Number(v)) })} isSmall />
        <InputGroup label="Interjornada 50% (h)" value={data.hoursInterjornada} onChange={(v) => onChange({ ...data, hoursInterjornada: Math.max(0, Number(v)) })} isSmall />

        <div className="col-span-1 sm:col-span-2 space-y-2 pt-1">
          <label className="flex items-center gap-3 p-3 rounded-2xl bg-white/80 border border-orange-100 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={data.includeDsr}
              onChange={(e) => onChange({ ...data, includeDsr: e.target.checked })}
              className="h-4 w-4 accent-orange-600 rounded"
            />
            <span className="text-xs font-bold text-slate-700">Incluir {dsrProportionalLabel(data.restDays ?? 5, data.businessDays ?? 25)}</span>
          </label>
          {data.includeDsr && (
            <div className="grid grid-cols-2 gap-3 animate-fade-in">
              <InputGroup
                label="Dias úteis no mês"
                value={data.businessDays ?? 25}
                onChange={(v) => onChange({ ...data, businessDays: Math.max(1, Math.min(31, Math.floor(Number(v) || 25))) })}
                isSmall
              />
              <InputGroup
                label="Dias de descanso no mês"
                value={data.restDays ?? 5}
                onChange={(v) => onChange({ ...data, restDays: Math.max(0, Math.min(31, Math.floor(Number(v) || 0))) })}
                isSmall
              />
            </div>
          )}
          <label className="flex items-center gap-3 p-3 rounded-2xl bg-white/80 border border-orange-100 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={data.applyNightHourReduction ?? true}
              onChange={(e) => onChange({ ...data, applyNightHourReduction: e.target.checked })}
              className="h-4 w-4 accent-orange-600 rounded"
            />
            <span className="text-xs font-bold text-slate-700">Hora noturna reduzida (52m30s — Art. 73 §1º CLT)</span>
          </label>
        </div>
      </div>
    )}
  </div>
));

interface ResultCardProps {
  label: string;
  value: number;
  isMain?: boolean;
  isDanger?: boolean;
  isConsigned?: boolean;
}

export const ResultCard: React.FC<ResultCardProps> = memo(({ label, value, isMain, isDanger, isConsigned }) => {
  let bgClass = 'bg-white/80 border-slate-200/80 shadow-sm';
  let labelClass = 'text-slate-600';
  let valueClass = 'text-slate-900';

  if (isMain) {
    bgClass = 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white border-transparent shadow-xl shadow-blue-500/20';
    labelClass = 'text-blue-100';
    valueClass = 'text-white drop-shadow-md';
  } else if (isDanger) {
    bgClass = 'bg-white/80 border-red-100 shadow-sm';
    labelClass = 'text-red-600';
    valueClass = 'text-red-600';
  } else if (isConsigned) {
    bgClass = 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-transparent shadow-lg shadow-indigo-500/20';
    labelClass = 'text-indigo-100';
    valueClass = 'text-white';
  }

  return (
    <div className={`p-5 sm:p-6 rounded-[1.75rem] border backdrop-blur-xl flex flex-col justify-between transition-shadow hover:shadow-md duration-300 animate-scale-in ${bgClass} min-w-0 overflow-hidden`}>
      <span className={`text-[10px] font-black uppercase tracking-[0.16em] mb-2.5 ${labelClass}`}>{label}</span>
      <span className={`text-lg sm:text-xl xl:text-2xl font-black break-words tracking-tight leading-tight tabular-nums ${valueClass}`}>
        {formatCurrency(value)}
      </span>
    </div>
  );
});

interface RowProps {
  label: string;
  value: number;
  isPositive?: boolean;
  isNegative?: boolean;
  highlight?: boolean;
  informational?: boolean;
}

export const Row: React.FC<RowProps> = memo(({ label, value, isPositive, isNegative, highlight, informational }) => (
  <div className={`flex justify-between items-center py-2 gap-3 min-w-0 ${highlight ? 'font-black text-blue-600' : ''} ${informational ? 'text-slate-600 text-xs' : ''}`}>
    <span className={`${informational ? '' : 'text-slate-700 font-bold'} break-words text-xs sm:text-sm min-w-0`}>{label}</span>
    <span className={`font-black whitespace-nowrap shrink-0 tabular-nums text-xs sm:text-sm ${isPositive ? 'text-emerald-600' : isNegative || value < 0 ? 'text-red-500' : informational ? '' : 'text-slate-800'}`}>
      {value === 0 ? 'R$ 0,00' : formatCurrency(value)}
    </span>
  </div>
));

interface ShareResultActionsProps {
  summaryText: string;
  shareUrl?: string;
}

export const ShareResultActions: React.FC<ShareResultActionsProps> = memo(({ summaryText, shareUrl }) => {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const shareGuardRef = useRef(createShareClickGuard());
  const { registerSummary, clearSummary } = useSimulationShare();

  const getUrl = useCallback(() => {
    if (shareUrl) return shareUrl;
    if (typeof window !== 'undefined') return window.location.href;
    return 'https://calculadorasalariobr.vercel.app/';
  }, [shareUrl]);

  // Fase 3 (H3): registra o resumo in-view no contexto para a barra
  // genérica enviar a MESMA mensagem. Resumo em branco não registra
  // (a genérica cai para as rows). Limpa ao desmontar/mudar o resumo.
  useEffect(() => {
    if (summaryText.trim().length > 0) {
      registerSummary(summaryText, getUrl());
    } else {
      clearSummary();
    }
    return () => clearSummary();
  }, [summaryText, getUrl, registerSummary, clearSummary]);

  // O timer de "Copiado!" é limpo no unmount (o `setTimeout` sem
  // limpeza era um item baixo do relatório).
  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    },
    []
  );

  const buildMessage = () => buildShareMessage(summaryText, getUrl());

  const handleCopy = async () => {
    const fullText = buildMessage();
    // Fase 3 (H4): clipboard com fallback (`execCommand`) e erro visível
    // quando nem o fallback funciona — nunca falha em silêncio.
    const outcome = await copyTextWithFallback(fullText);
    if (outcome === 'failed') {
      setCopied(false);
      setCopyError(true);
      return;
    }
    setCopyError(false);
    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(buildMessage())}`;

  // Fase 3 (M7): trava de duplo clique no WhatsApp in-view — o segundo
  // clique dentro de 1 s não navega (não abre a segunda aba).
  const handleWhatsappClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!shareGuardRef.current()) e.preventDefault();
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5 print:hidden">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all active:scale-95 shadow-xs cursor-pointer"
        >
          {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} className="text-slate-500" />}
          {copied ? 'Copiado!' : 'Copiar Resumo'}
        </button>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleWhatsappClick}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all active:scale-95 shadow-sm shadow-emerald-600/20"
        >
          <Share2 size={14} />
          Compartilhar no WhatsApp
        </a>
      </div>
      {copyError && (
        <p role="alert" className="mt-2 text-[11px] font-bold text-red-600 print:hidden">
          Não foi possível copiar o resumo. Selecione o texto na página e copie manualmente.
        </p>
      )}
    </>
  );
});
