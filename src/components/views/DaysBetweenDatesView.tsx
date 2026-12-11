import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { ShareResultActions } from '../Shared';
import { buildDaysBetweenSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Calendar } from 'lucide-react';

const DaysBetweenDatesView: React.FC = () => {
  const [startDate, setStartDate] = useState<string>(`${ACTIVE_YEAR}-01-01`);
  const [endDate, setEndDate] = useState<string>(`${ACTIVE_YEAR}-12-31`);

  const sim = useMemo(() => {
    const d1 = new Date(`${startDate}T00:00:00`);
    const d2 = new Date(`${endDate}T00:00:00`);
    if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) {
      return { totalDays: 0, businessDays: 0, weekends: 0 };
    }
    const min = d1 <= d2 ? d1 : d2;
    const max = d1 <= d2 ? d2 : d1;
    const totalDays = Math.round((max.getTime() - min.getTime()) / (1000 * 60 * 60 * 24));
    let businessDays = 0;
    let weekends = 0;
    const cursor = new Date(min);
    while (cursor < max) {
      const day = cursor.getDay();
      if (day === 0 || day === 6) weekends++;
      else businessDays++;
      cursor.setDate(cursor.getDate() + 1);
    }
    return { totalDays, businessDays, weekends };
  }, [startDate, endDate]);

  const daysShare = useMemo(
    () =>
      buildDaysBetweenSummaryText({
        startDateIso: startDate,
        endDateIso: endDate,
        totalDays: sim.totalDays,
        businessDays: sim.businessDays,
        weekends: sim.weekends,
      }),
    [startDate, endDate, sim],
  );

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Dias Entre Datas ${ACTIVE_YEAR}`,
      rows: daysShare.rows,
    });
    return () => clearSimulation();
  }, [daysShare, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora de Dias Entre Datas e Dias Úteis ${ACTIVE_YEAR}`;
  const pageDesc = `Calcule quantos dias corridos, dias úteis (segunda a sexta) e fins de semana existem entre duas datas em ${ACTIVE_YEAR}.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/dias-entre-datas" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/dias-entre-datas',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-wider">
          <Calendar size={14} /> Datas &amp; Prazos {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Dias Entre Datas e Dias Úteis ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Descubra rapidamente o total de dias corridos, dias úteis e finais de semana entre duas datas.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <label className="space-y-1.5">
          <span className="block text-xs font-black uppercase text-slate-500">Data Inicial</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl border border-slate-200 font-bold text-slate-800"
          />
        </label>
        <label className="space-y-1.5">
          <span className="block text-xs font-black uppercase text-slate-500">Data Final</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl border border-slate-200 font-bold text-slate-800"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-700 to-indigo-700 text-white shadow-xl">
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-100">Dias Corridos</span>
          <p className="text-3xl font-black tabular-nums mt-2">{sim.totalDays} dias</p>
        </div>
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Dias Úteis (Seg–Sex, sem descontar feriados)</span>
          <p className="text-3xl font-black text-emerald-700 tabular-nums mt-2">{sim.businessDays} dias</p>
          <p className="text-[11px] text-slate-500 mt-1">Contagem de segunda a sexta; feriados nacionais, estaduais e municipais não são abatidos automaticamente.</p>
        </div>
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Sábados e Domingos</span>
          <p className="text-3xl font-black text-slate-800 tabular-nums mt-2">{sim.weekends} dias</p>
        </div>
      </div>

      <ShareResultActions
        summaryText={daysShare.summaryText}
        shareUrl="https://calculadorasalariobr.vercel.app/dias-entre-datas"
      />
    </div>
  );
};

export default DaysBetweenDatesView;
