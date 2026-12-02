import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';

const AboutView: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto pb-24 animate-fade-in-up">
      <Helmet>
        <title>{`Sobre Nós e Metodologia - Calculadora Salário ${ACTIVE_YEAR}`}</title>
        <meta
          name="description"
          content={`Conheça a missão, metodologia editorial e independência do Calculadora Salário BR ${ACTIVE_YEAR}. Transparência, legislação atualizada e educação financeira gratuita.`}
        />
        <link rel="canonical" href={`${CANONICAL_ORIGIN}/sobre`} />
      </Helmet>

      <header className="mb-10 md:mb-14">
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Sobre o <span className="text-blue-600">Projeto</span>
        </h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-2xl">
          Nossa missão é democratizar a educação financeira, tributária e o entendimento dos direitos trabalhistas no Brasil com total transparência.
        </p>
      </header>

      <div className="glass-card p-6 sm:p-8 md:p-12 rounded-[2.5rem] border-none shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -mr-10 -mt-10 opacity-50"></div>

        <div className="prose prose-slate prose-lg max-w-none text-slate-600 relative z-10">
          <section className="mb-10">
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">Propósito, Alcance e Missão</h2>
            <p className="leading-relaxed">
              O <strong>Calculadora Salário BR {ACTIVE_YEAR}</strong> nasceu para descomplicar cálculos trabalhistas, tributários e financeiros no Brasil. Com a vigência da isenção de IRPF até R$ 5.000 (Lei nº 15.270/2025), as regras atualizadas do PIS/PASEP (EC nº 135/2024) e a ampliação para mais de 50 calculadoras práticas (incluindo financiamentos, investimentos, energia elétrica, veículos e feriados em todos os municípios brasileiros), entregamos uma suíte rápida, acessível e transparente.
            </p>
            <p className="mt-4 leading-relaxed">
              Todos os cálculos rodam localmente no dispositivo do usuário, sem cadastro, preservando a privacidade enquanto oferecemos guias didáticos do nível básico ao avançado em cada ferramenta.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">
              Metodologia e Fontes Legais ({ACTIVE_YEAR})
            </h2>
            <p>
              Nossos algoritmos são revisados periodicamente com base em legislação federal vigente, normas regulatórias e projeções orçamentárias oficiais:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 not-prose">
              {[
                {
                  title: 'CLT Atualizada',
                  desc: 'Decreto-lei nº 5.452/1943 para horas extras, adicional noturno, férias, 13º, escalas e rescisão.',
                },
                {
                  title: `Base ${ACTIVE_YEAR} (PLOA / INPC)`,
                  desc: 'Salário mínimo projetado de R$ 1.741,00 e teto do INSS estimado em R$ 8.933,23 até Portaria MPS/MF.',
                },
                {
                  title: 'Lei nº 15.270/2025',
                  desc: 'Isenção de IRPF até R$ 5.000,00, redutor linear até R$ 7.350,00 e IRPF Mínimo Alta Renda.',
                },
                {
                  title: 'EC 135/2024, BACEN, ANEEL & IBGE',
                  desc: 'PIS/PASEP, FGTS (Lei 13.932), Consignado/Portabilidade, Price/SAC, bandeiras ANEEL e malha municipal IBGE.',
                },
              ].map((item, i) => (
                <div key={i} className="p-5 bg-slate-50/70 rounded-2xl border border-slate-100">
                  <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest mb-1">{item.title}</h3>
                  <p className="text-xs text-slate-500 font-medium">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 md:p-10 rounded-[2rem] not-prose mb-12 shadow-xl shadow-blue-500/10">
            <h3 className="font-black text-white text-xl mb-4 tracking-tight">
              Transparência Editorial, Independência e Sustentabilidade
            </h3>
            <p className="text-blue-100 leading-relaxed font-medium text-sm sm:text-base">
              Este portal é mantido de forma independente e <strong>não possui vínculo com órgãos governamentais, bancos ou sindicatos</strong>. O projeto é financiado de maneira transparente por meio de publicidade programática (Google AdSense), garantindo que 100% das calculadoras permaneçam gratuitas. Os resultados têm caráter educativo e não substituem contadores, advogados ou profissionais habilitados.
            </p>
            <div className="flex flex-wrap gap-3 mt-5 text-xs font-bold">
              <Link to="/politica-privacidade" className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors">
                Política de Privacidade (LGPD)
              </Link>
              <Link to="/politica-de-cookies" className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors">
                Política de Cookies
              </Link>
              <Link to="/termos" className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors">
                Termos de Uso &amp; Isenções
              </Link>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">Contato e Canal LGPD</h2>
            <p className="mb-6">
              Dúvidas sobre cálculos, sugestões de melhorias ou solicitações relacionadas à LGPD? Fale diretamente conosco:
            </p>
            <a
              href="mailto:jtsatiro@hotmail.com"
              className="inline-flex items-center gap-3 bg-white border border-slate-200 px-6 py-4 rounded-2xl font-black text-blue-600 hover:border-blue-500 hover:shadow-lg transition-all active:scale-95 group"
            >
              jtsatiro@hotmail.com
            </a>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AboutView;
