import React, { useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Award, CheckCircle2, XCircle } from 'lucide-react';
import { PisPasepInput } from '../../types';
import { calculatePisPasep } from '../../services/taxService';
import {
  PIS_INCOME_LIMIT_2027,
  PIS_MAX_VALUE_2027,
  PIS_PAYMENT_CALENDAR_2027,
} from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips } from '../Shared';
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

  const handleCalc = (e: React.FormEvent) => {
    e.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const pisSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'Calculadora PIS/PASEP 2027 (Abono Salarial EC 135)',
        operatingSystem: 'Web',
        applicationCategory: 'FinanceApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
        description:
          'Verifique quem tem direito ao Abono Salarial PIS/PASEP 2027 pela Emenda Constitucional nº 135/2024 (teto de renda R$ 2.873,87 no ano-base 2025) e calcule o valor proporcional até R$ 1.741,00.',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: 'https://calculadorasalariobr.com.br/' },
          { '@type': 'ListItem', position: 2, name: 'PIS/PASEP 2027', item: 'https://calculadorasalariobr.com.br/pis-pasep' },
        ],
      },
    ],
  };

  return (
    <div className="calc-shell w-full pb-12">
      <Helmet>
        <title>Calculadora PIS/PASEP 2027 | Teto R$ 2.873,87 (EC 135) e Calendário</title>
        <meta
          name="description"
          content="Descubra se você tem direito ao Abono Salarial PIS/PASEP 2027 com a regra da EC 135/2024 (teto de R$ 2.873,87 em 2025). Calcule o valor exato (até R$ 1.741,00) e o mês de pagamento."
        />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/pis-pasep" />
        <meta property="og:title" content="Calculadora PIS/PASEP 2027 | Regra EC nº 135/2024" />
        <meta property="og:description" content="Consulte elegibilidade, avos proporcionais (até R$ 1.741,00) e calendário estimado do Abono Salarial 2027." />
        <meta property="og:url" content="https://calculadorasalariobr.com.br/pis-pasep" />
      </Helmet>

      <Schema data={pisSchema} />

      <header className="mb-8 lg:mb-12">
        <div className="inline-flex items-center gap-2 bg-sky-100 text-sky-800 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider mb-3">
          <Award size={14} /> Emenda Constitucional nº 135/2024
        </div>
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          PIS / PASEP <span className="text-sky-600">2027</span>
        </h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-2xl">
          Simule seu direito ao Abono Salarial 2027 (ano-base 2025) já atualizado com o limite de transição de {formatCurrency(PIS_INCOME_LIMIT_2027)} e valor de até {formatCurrency(PIS_MAX_VALUE_2027)}.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-10 items-start">
        <section className="lg:col-span-5 calc-shell-card glass-card p-5 sm:p-8 rounded-[2rem] border-none shadow-2xl">
          <div className="mb-6">
            <h2 className="text-xl font-black text-slate-800">Critérios do Trabalhador</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Ano-Base 2025 → Saque 2027</p>
          </div>

          <form onSubmit={handleCalc} className="space-y-5">
            <div className="space-y-2.5">
              <InputGroup
                label="Média Salarial Mensal em 2025 (R$)"
                value={data.averageMonthlySalary}
                onChange={(v) => setData({ ...data, averageMonthlySalary: Math.max(0, Number(v)) })}
                required
              />
              <PresetChips
                title="Sugestões de Renda (Ano-Base 2025)"
                accent="sky"
                items={[
                  { label: 'Mínimo (R$ 1.741)', value: 1741 },
                  { label: 'R$ 2.200', value: 2200 },
                  { label: 'Teto (R$ 2.873,87)', value: PIS_INCOME_LIMIT_2027 },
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
                label="Meses Trabalhados em 2025"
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
              title="Meses Trabalhados em 2025"
              accent="sky"
              items={[1, 3, 6, 9, 12].map((m) => ({
                label: `${m} ${m === 1 ? 'mês' : 'meses'}`,
                active: data.monthsWorkedInBaseYear === m,
                onClick: () => setData({ ...data, monthsWorkedInBaseYear: m }),
              }))}
            />

            <div>
              <label htmlFor="pis-birth" className="block text-xs font-black text-slate-400 uppercase tracking-[0.1em] mb-2 ml-1">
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
              className="w-full touch-target bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-700 hover:to-blue-800 text-white font-bold py-4 rounded-2xl shadow-xl shadow-sky-500/20 transition-all text-base sm:text-lg"
            >
              Verificar Direito e Valor
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 min-w-0 space-y-6" ref={resultsRef}>
          <div
            className={`p-6 sm:p-8 rounded-[2rem] text-white shadow-2xl ${
              result.eligible ? 'bg-gradient-to-br from-sky-600 to-blue-800' : 'bg-gradient-to-br from-slate-700 to-slate-900'
            }`}
          >
            <div className="flex items-center gap-2">
              {result.eligible ? <CheckCircle2 size={20} className="text-emerald-300" /> : <XCircle size={20} className="text-rose-300" />}
              <span className="text-[10px] font-black uppercase tracking-[0.2em] bg-white/15 px-3 py-1 rounded-full">
                {result.eligible ? `Elegível ao Abono 2027 (${result.parcelsRatioLabel})` : 'Não Elegível no Critério Atual'}
              </span>
            </div>

            <p className="fluid-metric font-black mt-4 tracking-tight">{formatCurrency(result.benefitValue)}</p>

            {result.eligible ? (
              <p className="text-sm text-sky-100 mt-2">
                Previsão de liberação no calendário unificado: <strong>{result.paymentMonthLabel}</strong>.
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
              <h3 className="font-bold text-slate-800 text-sm mb-3">Tabela Proporcional 2027 (Base R$ 1.741)</h3>
              <div className="responsive-table-wrap max-h-64">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-500 uppercase">
                    <tr>
                      <th className="px-3 py-2">Meses (2025)</th>
                      <th className="px-3 py-2 text-right">Valor em 2027</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <tr key={m} className={m === data.monthsWorkedInBaseYear ? 'bg-sky-50 font-bold text-sky-900' : ''}>
                        <td className="px-3 py-1.5">{m} {m === 1 ? 'mês' : 'meses'}</td>
                        <td className="px-3 py-1.5 text-right">{formatCurrency(Math.round((PIS_MAX_VALUE_2027 / 12) * m * 100) / 100)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-800 text-sm mb-3">Calendário Estimado PIS/PASEP 2027</h3>
              <div className="responsive-table-wrap">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-500 uppercase">
                    <tr>
                      <th className="px-3 py-2">Nascidos em</th>
                      <th className="px-3 py-2 text-right">Previsão</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {PIS_PAYMENT_CALENDAR_2027.map((row) => (
                      <tr key={row.birthMonths} className={row.paymentMonth === result.paymentMonthLabel ? 'bg-sky-50 font-bold text-sky-900' : ''}>
                        <td className="px-3 py-2">{row.birthMonths}</td>
                        <td className="px-3 py-2 text-right">{row.paymentMonth}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default PisPasepView;
