import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, ExternalLink } from 'lucide-react';
import { GUIDE_ARTICLES, GuideArticleSlug } from '../../data/guideArticles';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';
import Schema from '../Schema';
import AdUnit from '../AdUnit';
import { ADSENSE_SLOTS } from '../../config/adSlots';

interface Props {
  slug: GuideArticleSlug;
}

const GuideArticleView: React.FC<Props> = ({ slug }) => {
  const article = GUIDE_ARTICLES[slug];
  const canonicalUrl = `${CANONICAL_ORIGIN}/guia/${article.slug}`;

  return (
    <article className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <Helmet>
        <title>{article.title}</title>
        <meta name="description" content={article.description} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={article.title} />
        <meta property="og:description" content={article.description} />
        <meta property="og:url" content={canonicalUrl} />
        <meta name="twitter:title" content={article.title} />
        <meta name="twitter:description" content={article.description} />
        <link rel="canonical" href={canonicalUrl} />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: article.h1,
          description: article.description,
          // W7 F6-2 (revisão 09/12/2026): Article sem `image` em 20/20 guias —
          // o Google exige imagem no Article. Mesma imagem OG dos guias.
          image: `${CANONICAL_ORIGIN}/marketing/og-guias.webp`,
          datePublished: article.updatedIso,
          dateModified: article.updatedIso,
          mainEntityOfPage: canonicalUrl,
          author: {
            '@type': 'Organization',
            name: 'Calculadora Salário BR',
          },
          publisher: {
            '@type': 'Organization',
            name: 'Calculadora Salário BR',
            url: CANONICAL_ORIGIN,
          },
        }}
      />

      {/* P1-2 (auditoria massiva 08/12): FAQPage do guia — as FAQs são as
          mesmas exibidas na seção visível abaixo, redigidas a partir do guia. */}
      {article.faqs && article.faqs.length > 0 && (
        <Schema
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: article.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.q,
              acceptedAnswer: { '@type': 'Answer', text: faq.a },
            })),
          }}
        />
      )}

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
            <BookOpen size={14} /> Guia Prático 2026
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
            <Calendar size={13} /> Atualizado em {article.updatedAt}
          </span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">{article.h1}</h1>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed bg-slate-50 border border-slate-200 rounded-2xl p-4">
          <strong>Resumo:</strong> {article.summary}
        </p>
      </header>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        {article.sections.map((sec, secIdx) => (
          <React.Fragment key={sec.heading}>
            <section className="space-y-2.5">
              <h2 className="text-xl font-black text-slate-900">{sec.heading}</h2>
              {sec.paragraphs.map((p, idx) => (
                <p key={idx} className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {p}
                </p>
              ))}
            </section>
            {/* In-article no meio do guia (após ~metade das seções): a
                posição anterior, no fim do artigo, quase nunca entrava na
                viewport. Mesmo slot, mesma densidade (1 por guia). */}
            {secIdx === Math.floor(article.sections.length / 2) - 1 && (
              <AdUnit key={`guide-${article.slug}`} slotId={ADSENSE_SLOTS.inArticle} format="auto" placement="in-article" />
            )}
          </React.Fragment>
        ))}

        {article.faqs && article.faqs.length > 0 && (
          <section className="pt-4 border-t border-slate-100 space-y-4">
            <h2 className="text-xl font-black text-slate-900">Perguntas frequentes</h2>
            {article.faqs.map((faq) => (
              <div key={faq.q} className="space-y-1">
                <h3 className="text-sm sm:text-base font-bold text-slate-800">{faq.q}</h3>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </section>
        )}

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <Link
            to={article.calculatorTo}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-black transition-colors"
          >
            {article.calculatorLabel} <ArrowRight size={16} />
          </Link>
          <Link to="/tabela-inss-irrf" className="text-xs font-black text-blue-600 hover:underline">
            Ver Tabelas INSS e IRRF 2026
          </Link>
        </div>

        {article.relatedLinks && article.relatedLinks.length > 0 && (
          <div className="pt-4 border-t border-slate-100">
            <p className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
              Veja também
            </p>
            <div className="flex flex-wrap gap-2">
              {article.relatedLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100 transition-colors"
                >
                  {link.label} <ArrowRight size={13} />
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <section className="bg-slate-50 rounded-3xl border border-slate-200 p-6 space-y-3">
        <h2 className="text-base font-black text-slate-800">Fontes Oficiais Consultadas</h2>
        <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
          {article.sources.map((src) => (
            <li key={src.url}>
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-blue-700 hover:underline font-semibold"
              >
                {src.label} <ExternalLink size={13} />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <p className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs sm:text-sm text-amber-900 leading-relaxed">
        Aviso: os valores e exemplos deste guia são estimativas informativas, sem valor oficial. Confira o resultado na calculadora correspondente e confirme com RH, contador ou advogado antes de tomar qualquer decisão.
      </p>
    </article>
  );
};

export default GuideArticleView;
