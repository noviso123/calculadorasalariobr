import React from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import Schema from '../Schema';
import { Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

const CALENDAR_EVENTS = [
  {
    title: `1ª Parcela do 13º Salário ${ACTIVE_YEAR}`,
    date: `Até 30 de novembro de ${ACTIVE_YEAR}`,
    detail: 'Equivalente a 50% do salário bruto proporcional, sem descontos de INSS/IRRF.',
    to: '/decimo-terceiro',
  },
  {
    title: `2ª Parcela do 13º Salário ${ACTIVE_YEAR}`,
    date: `Até 20 de dezembro de ${ACTIVE_YEAR}`,
    detail: 'Desconta INSS e IRRF sobre o valor total do 13º salário.',
    to: '/decimo-terceiro',
  },
  {
    title: `Abono Salarial PIS/PASEP ${ACTIVE_YEAR}`,
    date: `Fevereiro a Agosto de ${ACTIVE_YEAR}`,
    detail: 'Pagamento escalonado por mês de nascimento para quem cumpriu os requisitos legais.',
    to: '/pis-pasep',
  },
  {
    title: `Saque-Aniversário FGTS ${ACTIVE_YEAR}`,
    date: 'Mês de aniversário + 2 meses seguintes',
    detail: 'Disponível para optantes da modalidade a partir do 1º dia útil do mês de aniversário.',
    to: '/fgts',
  },
  {
    title: `Restituição IRPF ${ACTIVE_YEAR}`,
    date: `Maio a Setembro de ${ACTIVE_YEAR}`,
    detail: '5 lotes mensais pagos pela Receita Federal conforme prioridade legal e entrega.',
    to: '/irpf-simulador',
  },
];

const Calendar2027View: React.FC = () => {
  const pageTitle = `Calendário Trabalhista e Pagamentos ${ACTIVE_YEAR} | 13º, PIS, FGTS e IRPF`;
  const pageDesc = `Confira as datas oficiais de pagamento do 13º salário, PIS/PASEP, Saque-Aniversário FGTS e Restituição do IRPF em ${ACTIVE_YEAR}.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/calendario-trabalhista" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/calendario-trabalhista',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Calendar size={14} /> Datas Oficiais {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calendário Trabalhista e Pagamentos {ACTIVE_YEAR}
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Consulte os principais prazos legais de recebimento para trabalhadores CLT e contribuintes em {ACTIVE_YEAR}.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CALENDAR_EVENTS.map((ev) => (
          <Link
            key={ev.title}
            to={ev.to}
            className="bg-white p-6 rounded-3xl border border-slate-200 hover:border-blue-300 shadow-sm transition-all space-y-2 group"
          >
            <span className="text-xs font-black uppercase tracking-wider text-blue-600">{ev.date}</span>
            <h2 className="text-lg font-black text-slate-900 group-hover:text-blue-700">{ev.title}</h2>
            <p className="text-sm text-slate-600">{ev.detail}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Calendar2027View;
