import React from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import Schema from '../Schema';
import { Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PIS_2026_SCHEDULE } from '../../data/pisCalendar2026';
import { getRouteDate } from '../../data/routeDates';

const CALENDAR_EVENTS = [
  {
    title: `1ª Parcela do 13º Salário ${ACTIVE_YEAR}`,
    date: `Até 30 de novembro de ${ACTIVE_YEAR}`,
    detail: 'Equivalente a 50% do salário bruto proporcional, sem descontos de INSS/IRRF.',
    to: '/decimo-terceiro',
  },
  {
    title: `2ª Parcela do 13º Salário ${ACTIVE_YEAR}`,
    date: `Até 20 de dezembro de ${ACTIVE_YEAR} — se cair em fim de semana ou feriado, antecipar para o dia útil anterior`,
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
  const pageTitle = `Calendário Trabalhista ${ACTIVE_YEAR} | 13º, PIS, FGTS e IRPF`;
  const pageDesc = `Confira o calendário estimado de pagamento do 13º salário, PIS/PASEP, Saque-Aniversário FGTS e Restituição do IRPF em ${ACTIVE_YEAR}.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/calendario-trabalhista" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/calendario-trabalhista',
          // Leva 2 (coordenador): dateModified no bloco próprio da view —
          // o Layout não emite um segundo WebPage para esta rota.
          dateModified: getRouteDate('/calendario-trabalhista')?.updatedAt,
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Calendar size={14} /> Calendário Estimado {ACTIVE_YEAR}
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

      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900">
            Calendário PIS 2026 por mês de nascimento (ano-base 2024)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Abono salarial pago pela Caixa (PIS) conforme o mês de nascimento; o PASEP (Banco do Brasil)
            segue o final da inscrição nas mesmas datas. Saque até 30/12/2026. O calendário de 2027 ainda
            não foi divulgado pelo Codefat.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4 font-bold">Nascidos em</th>
                <th className="py-2 font-bold">Pagamento a partir de</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {PIS_2026_SCHEDULE.map((row) => (
                <tr key={row.born}>
                  <td className="py-2.5 pr-4 font-semibold">{row.born}</td>
                  <td className="py-2.5 font-bold">{row.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          Quando o dia 15 cai em fim de semana, o crédito ocorre no dia útil seguinte — por isso janeiro,
          fevereiro e novembro/dezembro recebem em 16/02, 16/03 e 17/08/2026. Consulte o valor e a
          elegibilidade na Carteira de Trabalho Digital ou pelo Alô Trabalho (158).
        </p>
        <Link to="/pis-pasep" className="inline-block text-sm font-black text-blue-700 hover:text-blue-800">
          Simular o valor do PIS/PASEP →
        </Link>
      </section>
    </div>
  );
};

export default Calendar2027View;
