import React from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';

const AboutView: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto pb-24 animate-fade-in-up">
      <Helmet>
        <title>{`Sobre Nós - Calculadora Salário ${ACTIVE_YEAR}`}</title>
        <meta name="description" content={`Conheça a missão do Calculadora Salário BR ${ACTIVE_YEAR}. Transparência, legislação atualizada e educação financeira gratuita para todos os brasileiros.`} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/sobre" />
      </Helmet>

      <header className="mb-10 md:mb-14">
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">Sobre o <span className="text-blue-600">Projeto</span></h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-2xl">Nossa missão é democratizar a educação financeira e o entendimento dos direitos trabalhistas no Brasil.</p>
      </header>

      <div className="glass-card p-6 sm:p-8 md:p-12 rounded-[2.5rem] border-none shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -mr-10 -mt-10 opacity-50"></div>

        <div className="prose prose-slate prose-lg max-w-none text-slate-600 relative z-10">
          <section className="mb-10">
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">Propósito e Missão</h2>
            <p className="leading-relaxed">
              O <strong>Calculadora Salário BR 2027</strong> nasceu para simplificar o cálculo trabalhista no Brasil. Com a vigência da isenção de IRPF até R$ 5.000 (Lei nº 15.270/2025), a transição do PIS/PASEP (EC nº 135/2024) e os parâmetros previdenciários de 2027, o trabalhador brasileiro conta com uma suíte transparente, rápida e auditada.
            </p>
            <p className="mt-4 leading-relaxed">
              Nossa missão é fornecer simuladores gratuitos, privados e baseados em legislação para que cada cidadão possa planejar sua vida financeira com segurança.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">Compromisso com a Precisão (2027)</h2>
            <p>
              Todos os algoritmos de cálculo utilizados neste portal são auditados e baseados estritamente nas fontes legais e projeções econômicas oficiais para 2027:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 not-prose">
              {[
                { title: 'CLT Atualizada', desc: 'Decreto-lei nº 5.452/1943 para horas extras, adicional noturno, férias, 13º e rescisão.' },
                { title: 'Base 2027 (PLOA / INPC)', desc: 'Salário mínimo projetado de R$ 1.741,00 e teto do INSS estimado em R$ 8.933,23 até Portaria MPS/MF.' },
                { title: 'Lei nº 15.270/2025', desc: 'Isenção de IRPF até R$ 5.000,00, redutor linear até R$ 7.350,00 e IRPF Mínimo Alta Renda.' },
                { title: 'EC nº 135/2024 & Lei 13.932', desc: 'Teto do PIS/PASEP 2027 (R$ 2.873,87), FGTS Saque-Aniversário e consignado (Lei 14.431).' },
              ].map((item, i) => (
                <div key={i} className="p-5 bg-slate-50/50 rounded-2xl border border-slate-100/50">
                  <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest mb-1">{item.title}</h3>
                  <p className="text-xs text-slate-500 font-medium">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 md:p-10 rounded-[2rem] not-prose mb-12 shadow-xl shadow-blue-500/10">
            <h3 className="font-black text-white text-xl mb-4 tracking-tight">Transparência Editorial</h3>
            <p className="text-blue-100 leading-relaxed font-medium">
              Este site é mantido por uma equipe independente. Embora busquemos máxima precisão, <strong>não somos um órgão governamental</strong>. Nossas simulações têm finalidade educativa e de planejamento pessoal.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-slate-800 mb-6 tracking-tight">Contato</h2>
            <p className="mb-6">Dúvida, sugestão ou feedback? Fale com nossa equipe.</p>
            <a href="mailto:contato@calculadorasalariobr.com.br" className="inline-flex items-center gap-3 bg-white border border-slate-200 px-6 py-4 rounded-2xl font-black text-blue-600 hover:border-blue-500 hover:shadow-lg transition-all active:scale-95 group">
              contato@calculadorasalariobr.com.br
            </a>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AboutView;
