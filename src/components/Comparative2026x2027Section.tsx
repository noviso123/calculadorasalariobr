import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Filter, Scale, Clock, CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';
import {
  COMPARATIVE_2026_2027_ITEMS,
  LAST_COMPARATIVE_VERIFICATION_DATE,
} from '../data/comparative2026x2027';
import { PARAMETER_STATUS_LABELS, ParameterStatus } from '../config/taxParametersRegistry';
import { useTaxRuntime } from '../context/TaxRuntimeContext';

const STATUS_BADGE_STYLES: Record<ParameterStatus, string> = {
  OFICIAL_E_VIGENTE: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  APROVADO_VIGENCIA_FUTURA: 'bg-blue-100 text-blue-800 border-blue-200',
  PROPOSTA: 'bg-amber-100 text-amber-800 border-amber-200',
  PROJECAO: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  ESTIMATIVA: 'bg-violet-100 text-violet-800 border-violet-200',
  PENDENTE_DE_PUBLICACAO: 'bg-orange-100 text-orange-800 border-orange-200',
  NAO_CONFIRMADO: 'bg-slate-200 text-slate-800 border-slate-300',
};

const ALL_STATUSES: ParameterStatus[] = [
  'OFICIAL_E_VIGENTE',
  'APROVADO_VIGENCIA_FUTURA',
  'PROPOSTA',
  'PROJECAO',
  'ESTIMATIVA',
  'PENDENTE_DE_PUBLICACAO',
  'NAO_CONFIRMADO',
];

const Comparative2026x2027Section: React.FC = () => {
  const runtime = useTaxRuntime();
  const [selectedStatus, setSelectedStatus] = useState<'ALL' | ParameterStatus>('ALL');

  const filteredItems = useMemo(() => {
    if (selectedStatus === 'ALL') return COMPARATIVE_2026_2027_ITEMS;
    return COMPARATIVE_2026_2027_ITEMS.filter((item) => item.status === selectedStatus);
  }, [selectedStatus]);

  return (
    <section
      id="comparativo-2026-2027"
      className="bg-white p-5 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6 scroll-mt-24"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 bg-slate-900 text-white text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
            <Scale size={13} />
            {runtime.isPostTransition ? 'Histórico Oficial 2026 × 2027' : 'Comparativo Informativo 2026 × 2027'}
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {runtime.bannerComparative}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-3xl leading-relaxed">
            Esta seção separa rigorosamente o que é <strong>oficial e vigente em 2026</strong> do que é{' '}
            <strong>proposta, projeção, estimativa ou aprovação futura para 2027</strong>, sem interferir nos cálculos ativos das 67 calculadoras.
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs space-y-1 shrink-0">
          <p className="font-black text-slate-800 flex items-center gap-1.5">
            <Clock size={14} className="text-blue-600" />
            Virada programada: 01/01/2027 às 00h01
          </p>
          <p className="text-slate-600">
            Fuso: <code className="font-bold">{runtime.timezone}</code> • Versão ativa:{' '}
            <code className="font-bold">{runtime.versionId}</code>
          </p>
          <p className="text-slate-500">Última verificação documental: {LAST_COMPARATIVE_VERIFICATION_DATE}</p>
        </div>
      </div>

      {/* LEGENDA DE CLASSIFICAÇÃO JURÍDICA / ADMINISTRATIVA */}
      <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/80 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Filter size={13} /> Filtrar por situação jurídica ou administrativa
          </span>
          <span className="text-[11px] text-slate-500 font-semibold">
            Exibindo {filteredItems.length} de {COMPARATIVE_2026_2027_ITEMS.length} temas
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedStatus('ALL')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-black border transition-colors cursor-pointer ${
              selectedStatus === 'ALL'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Todos ({COMPARATIVE_2026_2027_ITEMS.length})
          </button>
          {ALL_STATUSES.map((st) => {
            const count = COMPARATIVE_2026_2027_ITEMS.filter((i) => i.status === st).length;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setSelectedStatus(st)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black border transition-colors cursor-pointer ${
                  selectedStatus === st
                    ? 'ring-2 ring-slate-900 ' + STATUS_BADGE_STYLES[st]
                    : STATUS_BADGE_STYLES[st] + ' opacity-85 hover:opacity-100'
                }`}
              >
                {PARAMETER_STATUS_LABELS[st]} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* ALERTA DE PROTEÇÃO CONTRA DADOS INCOMPLETOS */}
      <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
        <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong className="font-black">Como tratamos os dados de 2027:</strong>{' '}
          até 31/12/2026 às 23h59 ({runtime.timezone}), nenhuma previsão de 2027 altera suas simulações. Após a virada, cada parâmetro de 2027 só entra em vigor após publicação oficial e conferência dos cálculos.
        </div>
      </div>

      {/* GRADE COMPLETA DOS 12 ASSUNTOS COM OS 10 CAMPOS OBRIGATÓRIOS */}
      <div className="space-y-4">
        {filteredItems.map((item, idx) => (
          <article
            key={item.id}
            className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs"
          >
            <div className="bg-slate-50 px-4 sm:px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-6 h-6 rounded-lg bg-slate-900 text-white text-xs font-black flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900">{item.topic}</h3>
                  <span className="text-[11px] font-semibold text-slate-500">{item.category}</span>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black border uppercase tracking-wider ${STATUS_BADGE_STYLES[item.status]}`}
              >
                {item.status === 'OFICIAL_E_VIGENTE' ? (
                  <CheckCircle2 size={12} />
                ) : (
                  <HelpCircle size={12} />
                )}
                {item.statusLabel}
              </span>
            </div>

            <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200/70">
                <span className="block text-[10px] font-black uppercase text-emerald-800 mb-1">
                  1. Parâmetro Oficial 2026
                </span>
                <p className="font-bold text-slate-800 leading-relaxed">{item.param2026}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="block text-[10px] font-black uppercase text-slate-600 mb-1">
                  2. Referência 2027 ({item.statusLabel})
                </span>
                <p className="font-bold text-slate-800 leading-relaxed">{item.param2027}</p>
              </div>

              <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-200/60">
                <span className="block text-[10px] font-black uppercase text-blue-800 mb-1">
                  3. Diferença em Reais (R$)
                </span>
                <p className="font-black text-blue-900 leading-relaxed">{item.diffReais}</p>
              </div>

              <div className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-200/60">
                <span className="block text-[10px] font-black uppercase text-indigo-800 mb-1">
                  4. Diferença Percentual (%)
                </span>
                <p className="font-black text-indigo-900 leading-relaxed">{item.diffPercent}</p>
              </div>
            </div>

            <div className="px-4 sm:px-5 pb-4 sm:pb-5 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1">
                <span className="block text-[10px] font-black uppercase text-slate-500">5. O que mudou</span>
                <p className="text-slate-700 leading-relaxed">{item.whatChanged}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1">
                <span className="block text-[10px] font-black uppercase text-slate-500">6. Impacto prático</span>
                <p className="text-slate-700 leading-relaxed">{item.practicalImpact}</p>
              </div>

              <div className="p-3 rounded-xl bg-blue-50/40 border border-blue-100 space-y-1">
                <span className="block text-[10px] font-black uppercase text-blue-700">7. Exemplo comparativo</span>
                <p className="text-slate-800 font-medium leading-relaxed">{item.comparativeExample}</p>
              </div>
            </div>

            <div className="px-4 sm:px-5 py-2.5 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
              <span>
                <strong>8. Fonte oficial:</strong>{' '}
                <a
                  href={item.officialSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-700 font-semibold hover:underline inline-flex items-center gap-1"
                >
                  {item.officialSource} <ExternalLink size={11} />
                </a>
              </span>
              <span className="flex flex-wrap items-center gap-3">
                <span>
                  <strong>9. Última verificação:</strong> {item.lastVerifiedAt}
                </span>
                <span>
                  <strong>10. Situação:</strong> {item.statusLabel}
                </span>
              </span>
            </div>
          </article>
        ))}
      </div>

      <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-5 space-y-4">
        <div>
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Páginas Dedicadas de Projeção 2027</h3>
          <div className="flex flex-wrap gap-2 mt-2">
            <Link to="/salario-minimo-2027" className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-blue-700 hover:bg-blue-50">
              Salário Mínimo 2027 (PLOA)
            </Link>
            <Link to="/tabela-inss-2027" className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-blue-700 hover:bg-blue-50">
              Tabela INSS 2027 (Projeção)
            </Link>
            <Link to="/salario-liquido-2027" className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-blue-700 hover:bg-blue-50">
              Salário Líquido 2027 (Simulação)
            </Link>
          </div>
        </div>
        <div className="pt-3 border-t border-slate-200/70">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Guias Trabalhistas Completos</h3>
          <div className="flex flex-wrap gap-2 mt-2">
            <Link to="/guia/salario-liquido-2026" className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100">
              Guia Salário Líquido 2026
            </Link>
            <Link to="/guia/ferias-clt" className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100">
              Guia Férias CLT
            </Link>
            <Link to="/guia/decimo-terceiro-2026" className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100">
              Guia 13º Salário 2026
            </Link>
            <Link to="/guia/rescisao-clt" className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100">
              Guia Rescisão CLT
            </Link>
            <Link to="/guia/horas-extras-dsr" className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100">
              Guia Horas Extras e DSR
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Comparative2026x2027Section;
