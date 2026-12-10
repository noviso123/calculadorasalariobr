import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { ShareResultActions } from '../Shared';
import { buildWeekdayCountdownSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Calendar } from 'lucide-react';

const WEEKDAYS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

const WeekdayCountdownView: React.FC = () => {
  const [targetDate, setTargetDate] = useState<string>(`${ACTIVE_YEAR}-12-25`);

  const sim = useMemo(() => {
    const d = new Date(`${targetDate}T00:00:00`);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (Number.isNaN(d.getTime())) {
      return { weekday: '—', diffDays: 0 };
    }
    const diffDays = Math.round((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return {
      weekday: WEEKDAYS[d.getDay()],
      diffDays,
    };
  }, [targetDate]);

  const weekdayShare = useMemo(
    () =>
      buildWeekdayCountdownSummaryText({
        targetDateIso: targetDate,
        weekday: sim.weekday,
        diffDays: sim.diffDays,
      }),
    [targetDate, sim],
  );

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Dia da Semana ${ACTIVE_YEAR}`,
      rows: weekdayShare.rows,
    });
    return () => clearSimulation();
  }, [weekdayShare, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora de Dia da Semana e Quantos Dias Faltam ${ACTIVE_YEAR}`;
  const pageDesc = `Descubra que dia da semana cai qualquer data em ${ACTIVE_YEAR} e quantos dias faltam (ou já passaram) até ela, com contagem regressiva exata.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/dia-da-semana" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/dia-da-semana',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-wider">
          <Calendar size={14} /> Tempo &amp; Datas
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Dia da Semana &amp; Contagem de Dias ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Escolha uma data para saber exatamente o dia da semana e quantos dias faltam até ela.
        </p>
      </header>

      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm max-w-md">
        <label className="space-y-1.5 block">
          <span className="block text-xs font-black uppercase text-slate-500">Data Desejada</span>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl border border-slate-200 font-bold text-slate-800"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-xl">
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-100">Dia da Semana</span>
          <p className="text-2xl sm:text-3xl font-black mt-2">{sim.weekday}</p>
        </div>
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Contagem de Dias</span>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 tabular-nums mt-2">
            {sim.diffDays >= 0 ? `Faltam ${sim.diffDays} dias` : `Passaram ${Math.abs(sim.diffDays)} dias`}
          </p>
        </div>
      </div>

      <ShareResultActions
        summaryText={weekdayShare.summaryText}
        shareUrl="https://calculadorasalariobr.vercel.app/dia-da-semana"
      />
    </div>
  );
};

export default WeekdayCountdownView;
