import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { ShareResultActions } from '../Shared';
import Schema from '../Schema';
import { Clock } from 'lucide-react';

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

function formatDuration(mins: number): string {
  const sign = mins < 0 ? '-' : '';
  const abs = Math.abs(Math.round(mins));
  return `${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}h${String(abs % 60).padStart(2, '0')}m`;
}

const WorkedHoursView: React.FC = () => {
  const [entry1, setEntry1] = useState('08:00');
  const [exit1, setExit1] = useState('12:00');
  const [entry2, setEntry2] = useState('13:00');
  const [exit2, setExit2] = useState('17:48');
  const [dailyGoalHours, setDailyGoalHours] = useState(8);

  const sim = useMemo(() => {
    const morning = Math.max(0, parseMinutes(exit1) - parseMinutes(entry1));
    const afternoon = Math.max(0, parseMinutes(exit2) - parseMinutes(entry2));
    const totalMinutes = morning + afternoon;
    const balanceMinutes = totalMinutes - dailyGoalHours * 60;
    return {
      totalFormatted: formatDuration(totalMinutes),
      balanceFormatted: formatDuration(balanceMinutes),
      isPositive: balanceMinutes >= 0,
    };
  }, [entry1, exit1, entry2, exit2, dailyGoalHours]);

  const pageTitle = `Calculadora de Horas Trabalhadas e Banco de Horas ${ACTIVE_YEAR}`;
  const pageDesc = `Calcule o total de horas trabalhadas no dia descontando o intervalo de almoço e veja o saldo do seu banco de horas em ${ACTIVE_YEAR}.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/horas-trabalhadas" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/horas-trabalhadas',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Clock size={14} /> Ponto &amp; CLT {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de Horas Trabalhadas &amp; Banco de Horas
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Informe seus horários de entrada, almoço e saída para calcular a jornada do dia e o saldo no banco de horas.
        </p>
      </header>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        {[
          { label: 'Entrada', val: entry1, set: setEntry1 },
          { label: 'Saída Almoço', val: exit1, set: setExit1 },
          { label: 'Volta Almoço', val: entry2, set: setEntry2 },
          { label: 'Saída Final', val: exit2, set: setExit2 },
        ].map((f) => (
          <label key={f.label} className="space-y-1">
            <span className="block text-[11px] font-black uppercase text-slate-500">{f.label}</span>
            <input
              type="time"
              value={f.val}
              onChange={(e) => f.set(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-800"
            />
          </label>
        ))}
        <label className="space-y-1 col-span-2 sm:col-span-1">
          <span className="block text-[11px] font-black uppercase text-slate-500">Meta (h/dia)</span>
          <input
            type="number"
            min="1"
            max="12"
            step="0.5"
            value={dailyGoalHours}
            onChange={(e) => setDailyGoalHours(Math.max(1, Number(e.target.value)))}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-800"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-xl">
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-100">Total Trabalhado no Dia</span>
          <p className="text-3xl font-black tabular-nums mt-2">{sim.totalFormatted}</p>
        </div>
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Saldo Banco de Horas</span>
          <p className={`text-3xl font-black tabular-nums mt-2 ${sim.isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
            {sim.isPositive ? `+${sim.balanceFormatted}` : sim.balanceFormatted}
          </p>
        </div>
      </div>

      <ShareResultActions
        summaryText={`Ponto do Dia: Total Trabalhado ${sim.totalFormatted} | Saldo Banco de Horas: ${sim.isPositive ? `+${sim.balanceFormatted}` : sim.balanceFormatted}`}
        shareUrl="https://calculadorasalariobr.com.br/horas-trabalhadas"
      />
    </div>
  );
};

export default WorkedHoursView;
