import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ACTIVE_YEAR } from '../../config/taxConstants';

// Fase 6 — F4-B1: lista única de links populares da 404. O `public/404.html`
// (estático, servido pela Vercel) deve espelhar exatamente estes destinos —
// o teste `phase6Content.test.ts` trava a igualdade entre as duas listas,
// para que uma mudança aqui não fique só de um lado.
export const POPULAR_LINKS: { to: string; label: string }[] = [
  { to: '/', label: 'Salário Líquido' },
  { to: '/ferias', label: 'Férias CLT' },
  { to: '/decimo-terceiro', label: '13º Salário' },
  { to: '/rescisao', label: 'Rescisão CLT' },
  { to: '/horas-extras', label: 'Horas Extras & DSR' },
  { to: '/seguro-desemprego', label: 'Seguro-Desemprego' },
  { to: '/fgts', label: 'FGTS' },
  { to: '/irpf-simulador', label: 'Simulador IRPF' },
  { to: '/tabela-inss-irrf', label: `Tabelas INSS e IRRF ${ACTIVE_YEAR}` },
  { to: '/minha-casa-minha-vida', label: 'Minha Casa Minha Vida' },
  { to: '/financiamento-imobiliario', label: 'Financiamento Imobiliário' },
  { to: '/custo-impressao-3d', label: 'Custo de Impressão 3D' },
];

const NotFoundView: React.FC = () => (
  <div className="w-full max-w-3xl mx-auto py-12 sm:py-20 text-center animate-fade-in-up">
    <Helmet>
      <title>{`Página não encontrada | Calculadora Salário BR ${ACTIVE_YEAR}`}</title>
      <meta name="robots" content="noindex, follow" />
      <meta
        name="description"
        content="A página que você tentou acessar não existe ou foi movida. Use os atalhos para voltar às calculadoras trabalhistas, tributárias e financeiras."
      />
    </Helmet>

    <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Erro 404</p>
    <h1 className="fluid-h1 font-black text-slate-800 tracking-tight mt-2">Página não encontrada</h1>
    <p className="fluid-subtitle text-slate-500 mt-3 max-w-xl mx-auto">
      O endereço não existe ou foi movido. Escolha uma das calculadoras mais acessadas abaixo ou use a busca do menu
      (<kbd className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-xs font-bold">Ctrl</kbd>+
      <kbd className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-xs font-bold">K</kbd>).
    </p>

    <div className="mt-8 flex flex-wrap justify-center gap-2.5">
      {POPULAR_LINKS.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 shadow-sm text-sm font-bold text-blue-700 hover:bg-blue-50 transition-colors"
        >
          {item.label}
        </Link>
      ))}
    </div>

    <Link
      to="/"
      className="inline-block mt-8 px-6 py-3 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white font-black text-sm shadow-lg transition-colors"
    >
      Voltar para a página inicial
    </Link>
  </div>
);

export default NotFoundView;
