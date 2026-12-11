import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Award, CheckCircle2, XCircle } from 'lucide-react';
import { PisPasepInput } from '../../types';
import { calculatePisPasep, getPisProportionalValue } from '../../services/taxService';
import {
  ACTIVE_YEAR,
  MINIMUM_WAGE,
  PIS_BASE_YEAR,
  PIS_INCOME_LIMIT,
  PIS_MAX_VALUE,
  PIS_PAYMENT_CALENDAR,
} from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';

const MONTHS_PT = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const PisPasepView: React.FC = () => {
  const resultsRef = useRef<HTMLDivElement>(null);

  const [data, setData] = useState<PisPasepInput>({
    averageMonthlySalary: 2200,
    monthsWorkedInBaseYear: 12,
    yearsRegistered: 6,
    employerReportedEsocial: true,
    birthMonth: 5,
  });

  const result = useMemo(() => calculatePisPasep(data), [data]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `PIS / PASEP ${ACTIVE_YEAR}`,
      rows: [
        ['Elegível ao abono', result.eligible ? 'Sim' : 'Não'],
        ['Valor do abono', formatCurrency(result.benefitValue)],
        ['Proporção', result.parcelsRatioLabel],
        ['Mês de liberação', result.paymentMonthLabel],
        // As 2 tabelas da tela, com os mesmos valores e fórmulas: a
        // proporcional por meses trabalhados e o calendário por mês de
        // nascimento. Antes só o resultado do usuário ia para o PDF.
        ...Array.from({ length: 12 }, (_, i) => i + 1).map(
          (m) =>
            [
              `Abono — ${m} ${m === 1 ? 'mês' : 'meses'} trabalhados`,
              // M1 (Fase 4): tabela oficial em reais inteiros (6 meses
              // = R$ 811,00), não a fração (1621/12)×m.
              formatCurrency(getPisProportionalValue(m, PIS_MAX_VALUE)),
            ] as [string, string],
        ),
        ...PIS_PAYMENT_CALENDAR.map(
          (row) =>
            [`Calendário — nascidos em ${row.birthMonths}`, row.paymentMonth] as [string, string],
        ),
      ],
    });
    return () => clearSimulation();
  }, [result, registerSimulation, clearSimulation]);

  const handleCalc = (e: React.FormEvent) => {
    e.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const pisSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: `Calculadora PIS/PASEP ${ACTIVE_YEAR} (Abono Salarial EC 135)`,
        operatingSystem: 'Web',
        applicationCategory: 'FinanceApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
        description:
          `Verifique quem tem direito ao Abono Salarial PIS/PASEP ${ACTIVE_YEAR} pela Emenda Constitucional nº 135/2024 (limite de renda média de ${formatCurrency(PIS_INCOME_LIMIT)} no ano-base ${PIS_BASE_YEAR} para elegibilidade) e calcule o valor proporcional até ${formatCurrency(PIS_MAX_VALUE)}.`,
      },
    ],
  };

  return (
    <div className="calc-shell w-full pb-12">
      <Helmet>
        <title>{`Calculadora PIS/PASEP ${ACTIVE_YEAR} | Abono Salarial`}</title>
        <meta
          name="description"
          content={`Veja se tem direito ao PIS/PASEP ${ACTIVE_YEAR} (ano-base ${PIS_BASE_YEAR}, EC 135/2024) e calcule o valor proporcional e calendário oficial.`}
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/pis-pasep" />
      </Helmet>

      <Schema data={pisSchema} />

      <header className="mb-8 lg:mb-12">
        <div className="inline-flex items-center gap-2 bg-sky-100 text-sky-800 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider mb-3">
          <Award size={14} /> Emenda Constitucional nº 135/2024
        </div>
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          PIS / PASEP <span className="text-sky-600">{ACTIVE_YEAR}</span>
        </h1>
        <p className="fluid-subtitle text-slate-600 mt-3 max-w-2xl">
          Simule seu direito ao Abono Salarial {ACTIVE_YEAR} (ano-base {PIS_BASE_YEAR}) com o limite oficial de {formatCurrency(PIS_INCOME_LIMIT)} e valor de até {formatCurrency(PIS_MAX_VALUE)}.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-10 items-start">
        <section className="lg:col-span-5 calc-shell-card glass-card p-5 sm:p-8 rounded-[2rem] border-none shadow-2xl">
          <div className="mb-6">
            <h2 className="text-xl font-black text-slate-800">Critérios do Trabalhador</h2>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Ano-Base {PIS_BASE_YEAR} → Saque {ACTIVE_YEAR}</p>
          </div>

          <form onSubmit={handleCalc} className="space-y-5">
            <div className="space-y-2.5">
              <InputGroup
                label={`Média Salarial Mensal em ${PIS_BASE_YEAR} (R$)`}
                value={data.averageMonthlySalary}
                onChange={(v) => setData({ ...data, averageMonthlySalary: Math.max(0, Number(v)) })}
                required
              />
              <PresetChips
                title={`Sugestões de Renda (Ano-Base ${PIS_BASE_YEAR})`}
                accent="sky"
                items={[
                  { label: `Mínimo (${formatCurrency(MINIMUM_WAGE)})`, value: MINIMUM_WAGE },
                  { label: 'R$ 2.200', value: 2200 },
                  { label: `Limite renda (${formatCurrency(PIS_INCOME_LIMIT)})`, value: PIS_INCOME_LIMIT },
                  { label: 'Acima (R$ 3.200)', value: 3200 },
                ].map((p) => ({
                  label: p.label,
                  active: data.averageMonthlySalary === p.value,
                  onClick: () => setData({ ...data, averageMonthlySalary: p.value }),
                }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <InputGroup
                label={`Meses Trabalhados em ${PIS_BASE_YEAR}`}
                value={data.monthsWorkedInBaseYear}
                onChange={(v) => setData({ ...data, monthsWorkedInBaseYear: Math.min(12, Math.max(0, Math.floor(Number(v)))) })}
                isSmall
              />
              <InputGroup
                label="Anos de Cadastro PIS/PASEP"
                value={data.yearsRegistered}
                onChange={(v) => setData({ ...data, yearsRegistered: Math.max(0, Number(v)) })}
                isSmall
              />
            </div>

            <PresetChips
              title={`Meses Trabalhados em ${PIS_BASE_YEAR}`}
              accent="sky"
              items={[1, 3, 6, 9, 12].map((m) => ({
                label: `${m} ${m === 1 ? 'mês' : 'meses'}`,
                active: data.monthsWorkedInBaseYear === m,
                onClick: () => setData({ ...data, monthsWorkedInBaseYear: m }),
              }))}
            />

            <div>
              <label htmlFor="pis-birth" className="block text-xs font-black text-slate-500 uppercase tracking-[0.1em] mb-2 ml-1">
                Mês de Nascimento
              </label>
              <select
                id="pis-birth"
                value={data.birthMonth}
                onChange={(e) => setData({ ...data, birthMonth: Number(e.target.value) })}
                className="w-full p-3.5 border border-slate-200 rounded-2xl bg-white font-bold text-slate-700 text-sm outline-none focus:ring-2 focus:ring-sky-500"
              >
                {MONTHS_PT.map((m, idx) => (
                  <option key={m} value={idx + 1}>{m}</option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={data.employerReportedEsocial}
                onChange={(e) => setData({ ...data, employerReportedEsocial: e.target.checked })}
                className="h-4 w-4 accent-sky-600 rounded"
              />
              <span className="text-xs font-bold text-slate-700">Empregador informou dados corretamente no eSocial / RAIS</span>
            </label>

            <button
              type="submit"
              className="w-full touch-target bg-gradient-to-r from-sky-700 to-blue-700 hover:from-sky-800 hover:to-blue-800 text-white font-bold py-4 rounded-2xl shadow-xl shadow-sky-500/20 transition-all text-base sm:text-lg"
            >
              Verificar Direito e Valor
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 min-w-0 space-y-6" ref={resultsRef} aria-live="polite">
          <div
            className={`p-6 sm:p-8 rounded-[2rem] text-white shadow-2xl ${
              result.eligible ? 'bg-gradient-to-br from-sky-700 to-blue-800' : 'bg-gradient-to-br from-slate-700 to-slate-900'
            }`}
          >
            <div className="flex items-center gap-2">
              {result.eligible ? <CheckCircle2 size={20} className="text-emerald-300" /> : <XCircle size={20} className="text-rose-300" />}
              <span className="text-[10px] font-black uppercase tracking-[0.2em] bg-white/10 px-3 py-1 rounded-full">
                {result.eligible ? `Elegível ao Abono ${ACTIVE_YEAR} (${result.parcelsRatioLabel})` : 'Não Elegível no Critério Atual'}
              </span>
            </div>

            <p className="fluid-metric font-black mt-4 tracking-tight">{formatCurrency(result.benefitValue)}</p>

            {result.eligible ? (
              <p className="text-sm text-sky-100 mt-2">
                Mês de liberação no calendário unificado {ACTIVE_YEAR}: <strong>{result.paymentMonthLabel}</strong> (lotes liberados entre fevereiro e agosto de {ACTIVE_YEAR}, com saque aberto até o encerramento do calendário anual).
              </p>
            ) : (
              <ul className="mt-3 space-y-1 text-xs text-rose-100 list-disc pl-4">
                {result.failingReasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-800 text-sm mb-3">Tabela Proporcional {ACTIVE_YEAR} (Base {formatCurrency(PIS_MAX_VALUE)})</h3>
              <div className="responsive-table-wrap max-h-64">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-500 uppercase">
                    <tr>
                      <th className="px-3 py-2">Meses ({PIS_BASE_YEAR})</th>
                      <th className="px-3 py-2 text-right">Valor em {ACTIVE_YEAR}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <tr key={m} className={m === data.monthsWorkedInBaseYear ? 'bg-sky-50 font-bold text-sky-900' : ''}>
                        <td className="px-3 py-1.5">{m} {m === 1 ? 'mês' : 'meses'}</td>
                        <td className="px-3 py-1.5 text-right">{formatCurrency(getPisProportionalValue(m, PIS_MAX_VALUE))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-slate-500 mt-3 leading-relaxed">
                <strong>Prazo final de saque ({ACTIVE_YEAR}):</strong> o encerramento do saque do calendário 2026 ocorre em <strong>28/12/2026</strong>, conforme regras do MTE / CODEFAT.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-800 text-sm mb-3">Calendário PIS/PASEP {ACTIVE_YEAR}</h3>
              <div className="responsive-table-wrap">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-500 uppercase">
                    <tr>
                      <th className="px-3 py-2">Nascidos em</th>
                      <th className="px-3 py-2 text-right">Calendário {ACTIVE_YEAR}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {PIS_PAYMENT_CALENDAR.map((row) => (
                      <tr key={row.birthMonths} className={row.paymentMonth === result.paymentMonthLabel ? 'bg-sky-50 font-bold text-sky-900' : ''}>
                        <td className="px-3 py-2">{row.birthMonths}</td>
                        <td className="px-3 py-2 text-right">{row.paymentMonth}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-slate-500 mt-3 leading-relaxed">
                <strong>Prazo final de saque ({ACTIVE_YEAR}):</strong> o encerramento do saque do calendário 2026 ocorre em <strong>28/12/2026</strong>, conforme regras do MTE / CODEFAT.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default PisPasepView;
