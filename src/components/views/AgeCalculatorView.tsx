import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { ShareResultActions } from '../Shared';
import { buildAgeSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Cake } from 'lucide-react';

const AgeCalculatorView: React.FC = () => {
  const [birthDate, setBirthDate] = useState<string>('1995-05-15');

  const sim = useMemo(() => {
    const b = new Date(`${birthDate}T00:00:00`);
    const now = new Date();
    if (Number.isNaN(b.getTime()) || b > now) {
      return { years: 0, months: 0, days: 0, totalDays: 0 };
    }
    let years = now.getFullYear() - b.getFullYear();
    let months = now.getMonth() - b.getMonth();
    let days = now.getDate() - b.getDate();
    if (days < 0) {
      months -= 1;
      days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    const totalDays = Math.floor((now.getTime() - b.getTime()) / (1000 * 60 * 60 * 24));
    return { years, months, days, totalDays };
  }, [birthDate]);

  const ageShare = useMemo(
    () =>
      buildAgeSummaryText({
        birthDateIso: birthDate,
        years: sim.years,
        months: sim.months,
        days: sim.days,
        totalDays: sim.totalDays,
      }),
    [birthDate, sim],
  );

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Idade Exata ${ACTIVE_YEAR}`,
      rows: ageShare.rows,
    });
    return () => clearSimulation();
  }, [ageShare, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora de Idade Exata ${ACTIVE_YEAR} | Anos, Meses e Dias`;
  const pageDesc = `Descubra sua idade exata hoje em anos, meses e dias, com o total de dias vividos e a data do próximo aniversário — grátis e sem cadastro.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/calculadora-idade" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/calculadora-idade',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-wider">
          <Cake size={14} /> Datas &amp; Idade
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de Idade Exata ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Informe sua data de nascimento para calcular sua idade exata em anos, meses e dias.
        </p>
      </header>

      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm max-w-md">
        <label className="space-y-1.5 block">
          <span className="block text-xs font-black uppercase text-slate-500">Data de Nascimento</span>
          <input
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl border border-slate-200 font-bold text-slate-800"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-700 to-indigo-700 text-white shadow-xl">
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-100">Idade Exata Hoje</span>
          <p className="text-2xl sm:text-3xl font-black tabular-nums mt-2">
            {sim.years} anos, {sim.months} meses e {sim.days} dias
          </p>
        </div>
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Total de Dias Vividos</span>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 tabular-nums mt-2">
            {sim.totalDays.toLocaleString('pt-BR')} dias
          </p>
        </div>
      </div>

      <ShareResultActions
        summaryText={ageShare.summaryText}
        shareUrl="https://calculadorasalariobr.vercel.app/calculadora-idade"
      />
    </div>
  );
};

export default AgeCalculatorView;
