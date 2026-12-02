import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import Schema from '../Schema';
import { Calendar, Download, Printer, Info, CheckCircle2, Clock } from 'lucide-react';

const WEEKDAYS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

type HolidayFilter = 'all' | 'national' | 'optional';

interface HolidayItem {
  date: Date;
  name: string;
  category: 'national' | 'optional';
  typeLabel: string;
  cltRule: string;
  curiosity: string;
}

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

function formatIcsDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

const NationalHolidaysView: React.FC = () => {
  const [filter, setFilter] = useState<HolidayFilter>('all');

  const holidays = useMemo(() => {
    const easter = getEasterDate(ACTIVE_YEAR);
    const list: HolidayItem[] = [
      {
        date: new Date(ACTIVE_YEAR, 0, 1),
        name: 'Confraternização Universal (Ano Novo)',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Instituído pela Lei nº 662/1949; marca o início do ano civil no Brasil.',
      },
      {
        date: addDays(easter, -48),
        name: 'Carnaval (Segunda-feira)',
        category: 'optional',
        typeLabel: 'Ponto Facultativo',
        cltRule: 'Não é feriado nacional; trabalho normal salvo acordo/CCT.',
        curiosity: 'Tradicional véspera de Carnaval, adotada em órgãos públicos e bancos.',
      },
      {
        date: addDays(easter, -47),
        name: 'Carnaval (Terça-feira)',
        category: 'optional',
        typeLabel: 'Ponto Facultativo',
        cltRule: 'Ponto facultativo na maior parte do país (feriado estadual apenas no RJ).',
        curiosity: 'Data móvel calculada 47 dias antes do Domingo de Páscoa.',
      },
      {
        date: addDays(easter, -46),
        name: 'Quarta-Feira de Cinzas (até 14h)',
        category: 'optional',
        typeLabel: 'Ponto Facultativo',
        cltRule: 'Expediente facultativo até as 14h no serviço público federal.',
        curiosity: 'Marca o início da Quaresma no calendário cristão.',
      },
      {
        date: addDays(easter, -2),
        name: 'Sexta-Feira Santa (Paixão de Cristo)',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Feriado religioso nacional previsto na Lei nº 9.093/1995.',
      },
      {
        date: new Date(ACTIVE_YEAR, 3, 21),
        name: 'Tiradentes',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Homenagem a Joaquim José da Silva Xavier, mártir da Inconfidência Mineira.',
      },
      {
        date: new Date(ACTIVE_YEAR, 4, 1),
        name: 'Dia Mundial do Trabalho',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Celebrado desde 1924 no Brasil em homenagem às conquistas trabalhistas.',
      },
      {
        date: addDays(easter, 60),
        name: 'Corpus Christi',
        category: 'optional',
        typeLabel: 'Ponto Facultativo',
        cltRule: 'Ponto facultativo federal; pode ser feriado municipal dependendo da cidade.',
        curiosity: 'Celebrado 60 dias após a Páscoa, sempre em uma quinta-feira.',
      },
      {
        date: new Date(ACTIVE_YEAR, 8, 7),
        name: 'Independência do Brasil',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Comemora a proclamação da Independência em 7 de setembro de 1822.',
      },
      {
        date: new Date(ACTIVE_YEAR, 9, 12),
        name: 'Nossa Senhora Aparecida',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Padroeira do Brasil (Lei nº 6.802/1980); também se celebra o Dia das Crianças.',
      },
      {
        date: new Date(ACTIVE_YEAR, 9, 28),
        name: 'Dia do Servidor Público',
        category: 'optional',
        typeLabel: 'Ponto Facultativo',
        cltRule: 'Válido para servidores públicos; empresas privadas funcionam normalmente.',
        curiosity: 'Instituído pelo Decreto-Lei nº 1.713/1939.',
      },
      {
        date: new Date(ACTIVE_YEAR, 10, 2),
        name: 'Finados',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Dia dedicado à memória dos falecidos; feriado nacional pela Lei nº 10.607/2002.',
      },
      {
        date: new Date(ACTIVE_YEAR, 10, 15),
        name: 'Proclamação da República',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Marca o fim do Império e início da República em 15 de novembro de 1889.',
      },
      {
        date: new Date(ACTIVE_YEAR, 10, 20),
        name: 'Dia Nacional de Zumbi e da Consciência Negra',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Tornou-se feriado nacional em todo o país pela Lei nº 14.759/2023.',
      },
      {
        date: new Date(ACTIVE_YEAR, 11, 24),
        name: 'Véspera de Natal (após 14h)',
        category: 'optional',
        typeLabel: 'Ponto Facultativo',
        cltRule: 'Ponto facultativo após 14h no serviço público; empresas seguem acordo interno.',
        curiosity: 'Tradicional preparação para a ceia de Natal.',
      },
      {
        date: new Date(ACTIVE_YEAR, 11, 25),
        name: 'Natal',
        category: 'national',
        typeLabel: 'Feriado Nacional',
        cltRule: 'Folga obrigatória ou hora extra 100% (em dobro).',
        curiosity: 'Feriado nacional previsto na Lei nº 662/1949.',
      },
      {
        date: new Date(ACTIVE_YEAR, 11, 31),
        name: 'Véspera de Ano Novo (após 14h)',
        category: 'optional',
        typeLabel: 'Ponto Facultativo',
        cltRule: 'Ponto facultativo após 14h no serviço público; bancos fecham para balanço.',
        curiosity: 'Último dia do ano civil.',
      },
    ];

    return list
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .map((item) => ({
        ...item,
        dateLabel: item.date.toLocaleDateString('pt-BR'),
        weekday: WEEKDAYS[item.date.getDay()],
      }));
  }, []);

  const filteredHolidays = useMemo(() => {
    if (filter === 'all') return holidays;
    return holidays.filter((h) => h.category === filter);
  }, [holidays, filter]);

  const handleDownloadIcs = () => {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Calculadora Salario BR//Feriados Nacionais//PT-BR',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
    ];

    filteredHolidays.forEach((h, idx) => {
      const dtStart = formatIcsDate(h.date);
      const dtEnd = formatIcsDate(addDays(h.date, 1));
      lines.push('BEGIN:VEVENT');
      lines.push(`UID:feriado-${ACTIVE_YEAR}-${idx}@calculadorasalariobr.com.br`);
      lines.push(`DTSTART;VALUE=DATE:${dtStart}`);
      lines.push(`DTEND;VALUE=DATE:${dtEnd}`);
      lines.push(`SUMMARY:${h.name} (${h.typeLabel})`);
      lines.push(`DESCRIPTION:${h.cltRule} ${h.curiosity}`);
      lines.push('END:VEVENT');
    });

    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `feriados-${filter}-${ACTIVE_YEAR}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const pageTitle = `Feriados Nacionais e Pontos Facultativos ${ACTIVE_YEAR} | Calendário CLT e PDF`;
  const pageDesc = `Confira todos os feriados nacionais e pontos facultativos de ${ACTIVE_YEAR}, baixe o calendário para Google Agenda/Outlook (.ics) ou imprima em PDF.`;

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

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Calendar size={24} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-slate-900">
                Feriados Nacionais e Facultativos {ACTIVE_YEAR}
              </h1>
              <p className="text-sm text-slate-500">
                Calendário completo com regras CLT, curiosidades, exportação para agenda (.ics) e PDF.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              onClick={handleDownloadIcs}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Download size={15} />
              Integrar Agenda (.ics)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-black flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Printer size={15} />
              Gerar PDF / Imprimir
            </button>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap gap-2 print:hidden">
          {[
            { id: 'all' as const, label: `Todos (${holidays.length})` },
            {
              id: 'national' as const,
              label: `Feriados Nacionais (${holidays.filter((h) => h.category === 'national').length})`,
            },
            {
              id: 'optional' as const,
              label: `Pontos Facultativos (${holidays.filter((h) => h.category === 'optional').length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-black border transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Lista de Feriados */}
        <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-2xl overflow-hidden">
          {filteredHolidays.map((h) => (
            <div
              key={`${h.dateLabel}-${h.name}`}
              className="p-4 sm:p-5 bg-white hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-black text-slate-900">{h.dateLabel}</span>
                  <span className="text-xs font-bold text-slate-500">({h.weekday})</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-black inline-flex items-center gap-1 ${
                      h.category === 'national'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {h.category === 'national' ? <CheckCircle2 size={11} /> : <Clock size={11} />}
                    {h.typeLabel}
                  </span>
                </div>
                <h2 className="text-base font-black text-slate-800">{h.name}</h2>
                <p className="text-xs text-slate-600">{h.cltRule}</p>
                <p className="text-xs text-slate-500 flex items-start gap-1.5">
                  <Info size={13} className="text-blue-500 shrink-0 mt-0.5" />
                  <span>{h.curiosity}</span>
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/70 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <span>
            Trabalhou em um <strong>Feriado Nacional</strong> sem folga compensatória? Na CLT, o dia vale{' '}
            <strong>100% em dobro</strong>.
          </span>
          <Link to="/horas-extras" className="font-black text-blue-700 hover:underline">
            Calcular Hora Extra 100% →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NationalHolidaysView;
