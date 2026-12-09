import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, Scale } from 'lucide-react';
import { GUIDE_ARTICLES } from '../../data/guideArticles';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';
import Schema from '../Schema';
import AdUnit from '../AdUnit';
import { ADSENSE_SLOTS } from '../../config/adSlots';

const SEASONAL_PAGES = [
  {
    to: '/salario-minimo-2027',
    title: 'Salário Mínimo 2027',
    description:
      'Projeção do piso nacional para 2027 comparada ao valor oficial de 2026 (R$ 1.621,00), com impacto no INSS, no MEI e na insalubridade.',
    badge: 'Projeção 2027',
  },
  {
    to: '/tabela-inss-2027',
    title: 'Tabela INSS 2027',
    description:
      'Projeção das faixas progressivas e do teto do INSS para 2027 comparada às faixas oficiais de 2026.',
    badge: 'Projeção 2027',
  },
  {
    to: '/salario-liquido-2027',
    title: 'Salário Líquido 2027',
    description:
      'Simulador comparativo do salário líquido entre a base oficial de 2026 e a projeção de 2027.',
    badge: 'Projeção 2027',
  },
];

const pageTitle = `Guias Práticos ${ACTIVE_YEAR} — Salário, Férias, 13º e Rescisão`;
const pageDesc = `Guias práticos da Calculadora Salário BR: salário líquido ${ACTIVE_YEAR}, férias CLT, 13º, rescisão, horas extras e DSR, além das páginas sazonais de 2027.`;

const GuidesIndexView: React.FC = () => {
  const canonicalUrl = `${CANONICAL_ORIGIN}/guias`;
  const guides = Object.values(GUIDE_ARTICLES);

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDesc} />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDesc} />
        <meta property="og:url" content={canonicalUrl} />
        <link rel="canonical" href={canonicalUrl} />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: pageTitle,
          description: pageDesc,
          url: canonicalUrl,
          itemListElement: guides.map((g, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: g.title,
            url: `${CANONICAL_ORIGIN}/guia/${g.slug}`,
          })),
        }}
      />

      <p className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs sm:text-sm text-amber-900 leading-relaxed">
        Aviso: os valores e exemplos deste guia são estimativas informativas, sem valor oficial. Confira o resultado na calculadora correspondente e confirme com RH, contador ou advogado antes de tomar qualquer decisão.
      </p>

      <header className="space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <BookOpen size={14} /> Guias Práticos {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Guias práticos de salário, CLT e benefícios
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed">
          Explicações passo a passo, com exemplos resolvidos e valores oficiais de {ACTIVE_YEAR}, para entender o
          holerite, as férias, o 13º, a rescisão e as horas extras — e as páginas sazonais com as projeções de 2027.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-xl font-black text-slate-900">Guias completos</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guides.map((g) => (
            <article
              key={g.slug}
              className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-3 flex flex-col"
            >
              <h3 className="text-base font-black text-slate-900 leading-snug">{g.h1}</h3>
              <p className="text-sm text-slate-600 leading-relaxed flex-1">{g.summary}</p>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500">
                  <Calendar size={13} /> Atualizado em {g.updatedAt}
                </span>
                <Link
                  to={`/guia/${g.slug}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black transition-colors"
                >
                  Ler guia <ArrowRight size={14} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
          <Scale size={20} className="text-blue-600" /> Páginas sazonais 2027 (projeções)
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Os valores de 2027 abaixo são projeções baseadas no PLOA 2027 e no INPC estimado, aguardando Decreto
          Presidencial e Portaria oficial. As calculadoras principais seguem a base oficial de 2026.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SEASONAL_PAGES.map((p) => (
            <article
              key={p.to}
              className="bg-amber-50/60 rounded-3xl border border-amber-200 p-6 space-y-3 flex flex-col"
            >
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-[11px] font-black uppercase tracking-wider self-start">
                {p.badge}
              </span>
              <h3 className="text-base font-black text-slate-900">{p.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed flex-1">{p.description}</p>
              <Link
                to={p.to}
                className="inline-flex items-center gap-1.5 text-sm font-black text-blue-700 hover:underline"
              >
                Abrir página <ArrowRight size={14} />
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* In-article entre o grid de guias e o CTA final: a posição
          anterior, no fim da página, quase nunca entrava na viewport.
          Mesmo slot, mesma densidade (1 em /guias). */}
      <AdUnit key="guides-index" slotId={ADSENSE_SLOTS.inArticle} format="auto" placement="in-article" />

      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-3">
        <h2 className="text-xl font-black text-slate-900">Prefere calcular direto?</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Os guias acima explicam a conta; as calculadoras aplicam as mesmas tabelas oficiais de {ACTIVE_YEAR} ao seu
          caso.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black transition-colors"
          >
            Calculadora de Salário Líquido <ArrowRight size={14} />
          </Link>
          <Link
            to="/tabela-inss-irrf"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black transition-colors"
          >
            Tabelas INSS e IRRF {ACTIVE_YEAR} <ArrowRight size={14} />
          </Link>
          <Link
            to="/salario-minimo"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black transition-colors"
          >
            Salário Mínimo {ACTIVE_YEAR} <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default GuidesIndexView;
