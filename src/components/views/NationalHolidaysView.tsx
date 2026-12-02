import React, { useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { ShareResultActions } from '../Shared';
import Schema from '../Schema';
import { Calendar } from 'lucide-react';

const WEEKDAYS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

function getEasterDate(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
}

function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

const NationalHolidaysView: React.FC = () => {
  const holidays = useMemo(() => {
    const easter = getEasterDate(ACTIVE_YEAR);
    const list = [
      { date: new Date(ACTIVE_YEAR, 0, 1), name: 'Confraternização Universal (Ano Novo)', type: 'Feriado Nacional' },
      { date: addDays(easter, -47), name: 'Carnaval (Terça-feira)', type: 'Ponto Facultativo' },
      { date: addDays(easter, -2), name: 'Sexta-Feira Santa (Paixão de Cristo)', type: 'Feriado Nacional' },
      { date: new Date(ACTIVE_YEAR, 3, 21), name: 'Tiradentes', type: 'Feriado Nacional' },
      { date: new Date(ACTIVE_YEAR, 4, 1), name: 'Dia Mundial do Trabalho', type: 'Feriado Nacional' },
      { date: addDays(easter, 60), name: 'Corpus Christi', type: 'Ponto Facultativo' },
      { date: new Date(ACTIVE_YEAR, 8, 7), name: 'Independência do Brasil', type: 'Feriado Nacional' },
      { date: new Date(ACTIVE_YEAR, 9, 12), name: 'Nossa Senhora Aparecida', type: 'Feriado Nacional' },
      { date: new Date(ACTIVE_YEAR, 10, 2), name: 'Finados', type: 'Feriado Nacional' },
      { date: new Date(ACTIVE_YEAR, 10, 15), name: 'Proclamação da República', type: 'Feriado Nacional' },
      { date: new Date(ACTIVE_YEAR, 10, 20), name: 'Dia Nacional de Zumbi e da Consciência Negra', type: 'Feriado Nacional' },
      { date: new Date(ACTIVE_YEAR, 11, 25), name: 'Natal', type: 'Feriado Nacional' },
    ];

    return list.map((item) => ({
      ...item,
      dateLabel: item.date.toLocaleDateString('pt-BR'),
      weekday: WEEKDAYS[item.date.getDay()],
    }));
  }, []);

  const pageTitle = `Feriados Nacionais ${ACTIVE_YEAR} | Calendário Completo para CLT`;
  const pageDesc = `Confira todos os feriados nacionais do Brasil em ${ACTIVE_YEAR} válidos para todos os estados e saiba seus direitos CLT ao trabalhar no feriado (hora em dobro 100%).`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/feriados-nacionais" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/feriados-nacionais',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Calendar size={14} /> Calendário Oficial {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Feriados Nacionais {ACTIVE_YEAR} (Todos os Estados)
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Lista completa de feriados nacionais válidos em todo o Brasil em {ACTIVE_YEAR}. Pela CLT, trabalhar em feriado nacional sem folga compensatória dá direito a{' '}
          <strong>pagamento em dobro (adicional de 100%)</strong>.
        </p>
      </header>

      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs sm:text-sm font-bold text-blue-950">
          Vai trabalhar no feriado? Calcule o valor exato da sua hora extra de 100%.
        </p>
        <Link
          to="/horas-extras"
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold whitespace-nowrap w-fit"
        >
          Calcular Hora Extra 100%
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="responsive-table-wrap">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-black">
              <tr>
                <th className="px-5 py-3.5">Data</th>
                <th className="px-5 py-3.5">Dia da Semana</th>
                <th className="px-5 py-3.5">Feriado</th>
                <th className="px-5 py-3.5">Tipo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {holidays.map((h) => (
                <tr key={h.dateLabel + h.name} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-black text-slate-900 tabular-nums whitespace-nowrap">{h.dateLabel}</td>
                  <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">{h.weekday}</td>
                  <td className="px-5 py-3.5 font-bold text-slate-800">{h.name}</td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        h.type === 'Feriado Nacional'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {h.type}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ShareResultActions
        summaryText={`Calendário de Feriados Nacionais ${ACTIVE_YEAR} (todos os estados) + Regra CLT de Hora em Dobro (100%)`}
        shareUrl="https://calculadorasalariobr.com.br/feriados-nacionais"
      />
    </div>
  );
};

export default NationalHolidaysView;
