import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ACTIVE_YEAR, INSS_CEILING, MINIMUM_WAGE } from '../../config/taxConstants';
import { TOTAL_CALCULADORAS, TOTAL_GUIAS } from '../../config/siteMetrics';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';
import { formatCurrency } from '../../utils/formatters';

// GAP-08 (versão estrita, 10/12/2026): o PERSON_SCHEMA vive aqui, no chunk
// lazy do AboutView — e em nenhum outro lugar do código. É o único módulo
// que carrega o nome do autor, então ele não aparece no bundle JS
// compartilhado. O bloco Person continua publicado em /sobre (E-E-A-T),
// agora como script JSON-LD próprio dentro do Helmet desta view.
const PERSON_SCHEMA = {
  '@type': 'Person',
  '@id': 'https://calculadorasalariobr.vercel.app/sobre#autor',
  name: 'Jhonatan Satiro',
  url: 'https://calculadorasalariobr.vercel.app/sobre',
  image: 'https://calculadorasalariobr.vercel.app/images/jhonatan-satiro.jpg',
  jobTitle:
    'Consultor Credenciado Senior Sistemas | Gestão de Acesso e Segurança, HCM e Desenvolvimento LSP, Java e Javascript',
  description:
    'Criador e responsável pela Calculadora Salário BR. Especialista em Senior Sistemas (HCM, GRS e Gestão de Acesso), consultor de implementação na Service Core, bacharel em Sistemas de Informação pela UBM — Centro Universitário de Barra Mansa.',
  worksFor: { '@type': 'Organization', name: 'Service Core' },
  alumniOf: { '@type': 'EducationalOrganization', name: 'UBM — Centro Universitário de Barra Mansa' },
  sameAs: ['https://www.linkedin.com/in/jhonatan-satiro-008379148'],
};

const AboutView: React.FC = () => {
  const pageTitle = `Sobre Nós e Metodologia | Calculadora Salário ${ACTIVE_YEAR}`;
  const pageDesc = `Conheça a missão, metodologia, fontes oficiais e independência editorial do Calculadora Salário BR ${ACTIVE_YEAR}.`;

  return (
    <div className="w-full max-w-4xl mx-auto pb-24 animate-fade-in-up">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={`${CANONICAL_ORIGIN}/sobre`} />
        {/* GAP-08: Person JSON-LD próprio de /sobre (E-E-A-T). */}
        <script type="application/ld+json">
          {JSON.stringify({ '@context': 'https://schema.org', ...PERSON_SCHEMA })}
        </script>
      </Helmet>

      <header className="mb-10 md:mb-14">
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Sobre o <span className="text-blue-600">Projeto</span>
        </h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-2xl">
          Nossa missão é democratizar a educação financeira, trabalhista, tributária e prática no Brasil com {TOTAL_CALCULADORAS} calculadoras, conversores e ferramentas gratuitos e transparentes, além de {TOTAL_GUIAS} guias.
        </p>
      </header>

      <div className="glass-card p-6 sm:p-8 md:p-12 rounded-[2.5rem] border-none shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -mr-10 -mt-10 opacity-50"></div>

        <div className="prose prose-slate prose-lg max-w-none text-slate-600 relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-8">
            <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em] m-0">
              Última atualização: 02 de dezembro de 2026
            </p>
          </div>

          <section className="mb-10">
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">Propósito, Alcance e Organização</h2>
            <p className="leading-relaxed">
              O <strong>Calculadora Salário BR {ACTIVE_YEAR}</strong> nasceu para tornar cálculos complexos simples e auditáveis por qualquer cidadão. Hoje o portal reúne <strong>{TOTAL_CALCULADORAS} calculadoras, conversores e ferramentas organizados em 12 categorias temáticas, além de {TOTAL_GUIAS} guias</strong>: CLT &amp; Salário {ACTIVE_YEAR}, Benefícios &amp; INSS, Empresas &amp; Tabelas, Renda Digital &amp; Extra, Conversores &amp; Utilidades, Crédito &amp; Financiamentos, Investimentos &amp; Finanças, Matemática &amp; Compras, Casa &amp; Energia (incluindo conta de luz e conta de água em m³), Veículos &amp; Mobilidade, Datas &amp; Feriados e Saúde &amp; Bem-Estar.
            </p>
            <p className="mt-4 leading-relaxed">
              Os valores que você digita nas calculadoras são processados no seu navegador e não são enviados aos nossos servidores. Anúncios e métricas podem usar cookies; consulte nossa Política de Cookies para gerenciar suas preferências.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">
              Metodologia Técnica e Base Legal ({ACTIVE_YEAR})
            </h2>
            <p>
              Nossos cálculos combinam fórmulas matemáticas padronizadas e legislação pública aplicável:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 not-prose">
              {[
                {
                  title: 'CLT e Benefícios',
                  desc: 'Decreto-lei nº 5.452/1943 para horas extras, adicional noturno, férias, 13º, escalas, seguro-desemprego e rescisão.',
                },
                {
                  title: `Base Oficial ${ACTIVE_YEAR} & Virada 2027`,
                  desc: `Salário mínimo oficial de ${formatCurrency(MINIMUM_WAGE)} e teto do INSS de ${formatCurrency(INSS_CEILING)} vigentes em ${ACTIVE_YEAR}, com transição programada para 01/01/2027 às 00h01 (America/Sao_Paulo).`,
                },
                {
                  title: 'Lei nº 15.270/2025 (IRPF)',
                  desc: 'Isenção mensal de IRRF até R$ 5.000,00, redutor linear até R$ 7.350,00 e regras de tributação mínima de alta renda.',
                },
                {
                  title: 'EC 135, BACEN, ANEEL, Saneamento & OMS',
                  desc: 'PIS/PASEP (ano-base 2024: R$ 2.765,93), FGTS, Price/SAC, ANEEL, faixas residenciais de água/esgoto, OMS/Lipschitz 60+ e Mifflin-St Jeor.',
                },
              ].map((item, i) => (
                <div key={i} className="p-5 bg-slate-50/70 rounded-2xl border border-slate-100">
                  <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest mb-1">{item.title}</h3>
                  <p className="text-xs text-slate-500 font-medium">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">
              Onde Conferir as Fontes Oficiais (Passo a Passo)
            </h2>
            <p>
              Recomendamos sempre validar seus resultados finais diretamente nos portais oficiais das instituições competentes:
            </p>
            <ul>
              <li><strong>INSS, Extrato CNIS e Meu INSS:</strong> consulte <code>gov.br/inss</code> ou aplicativo Meu INSS para conferência de contribuições e alíquotas oficiais publicadas por Portaria MPS/MF.</li>
              <li><strong>IRRF, Carnê-Leão, MEI e Simples Nacional:</strong> confira tabelas, limites anuais e declarações em <code>gov.br/receitafederal</code> e Portal do Simples Nacional.</li>
              <li><strong>FGTS, PIS/PASEP e Carteira Digital (CTPS):</strong> acompanhe saldos, saques e abono salarial nos aplicativos oficiais Carteira de Trabalho Digital e FGTS (Caixa / Banco do Brasil).</li>
              <li><strong>Crédito, Juros e Câmbio (PTAX/IOF):</strong> compare taxas CET e normas de portabilidade no portal do Banco Central do Brasil (<code>bcb.gov.br</code>).</li>
              <li><strong>Energia, Água e Feriados Locais:</strong> confira bandeiras tarifárias em <code>gov.br/aneel</code>, a tabela tarifária vigente da concessionária de água/esgoto do seu estado e leis municipais da sua prefeitura.</li>
              <li><strong>Saúde e Nutrição:</strong> utilize as calculadoras apenas como triagem preliminar e consulte médicos (CRM) ou nutricionistas (CRN) para avaliação clínica individual.</li>
            </ul>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">
              Política Editorial, Independência e Correções
            </h2>
            <p className="leading-relaxed">
              Todas as fórmulas principais contam com bateria de testes automatizados antes de cada publicação e são atualizadas sempre que novas leis, portarias ou tabelas anuais entram em vigor. O portal mantém independência editorial total, sendo financiado por anúncios do Google AdSense sem interferência nos resultados matemáticos das calculadoras.
            </p>
          </section>

          <section className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 md:p-10 rounded-[2rem] not-prose mb-12 shadow-xl shadow-blue-500/10">
            <h3 className="font-black text-white text-xl mb-4 tracking-tight">
              Blindagem de Transparência e Documentos Legais
            </h3>
            <p className="text-blue-100 leading-relaxed font-medium text-sm sm:text-base">
              Este portal <strong>não possui vínculo com órgãos governamentais, bancos, sindicatos ou plataformas privadas</strong>. Os resultados têm finalidade estritamente educativa e não substituem contadores, advogados ou profissionais habilitados. Conheça todos os detalhes nos nossos documentos oficiais:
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

          <section className="mb-10">
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">Autor</h2>
            <div className="p-6 bg-slate-50/70 rounded-2xl border border-slate-200 not-prose">
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <img
                  src="/images/jhonatan-satiro-160.jpg"
                  alt="Foto de Jhonatan Satiro, criador da Calculadora Salário BR"
                  className="shrink-0 w-20 h-20 rounded-full object-cover"
                  width={80}
                  height={80}
                  loading="lazy"
                />
                <div className="min-w-0">
                  <p className="font-black text-slate-800 text-lg leading-tight">Jhonatan Satiro</p>
                  <p className="text-sm font-semibold text-blue-600 mt-1">
                    Consultor Credenciado Senior Sistemas — Gestão de Acesso e Segurança, HCM e Desenvolvimento LSP
                  </p>
                  <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                    Criador e responsável pela Calculadora Salário BR, portal de simuladores trabalhistas e tributários com cálculos baseados nas tabelas oficiais vigentes. Especialista em Senior Sistemas (HCM, GRS e Gestão de Acesso), com experiência em implantação, customizações, desenvolvimento, integrações e sustentação de ambientes corporativos, atuando com gestão de ponto, controle de acesso, LSP, Java, JavaScript e PL/SQL Oracle.
                  </p>
                  <ul className="mt-3 space-y-1 text-sm text-slate-500">
                    <li>
                      <strong className="text-slate-700">Atualmente:</strong> Consultor de Implementação na Service Core (desde maio de 2026), em Vitória, Espírito Santo.
                    </li>
                    <li>
                      <strong className="text-slate-700">Formação:</strong> Bacharelado em Sistemas de Informação pela UBM — Centro Universitário de Barra Mansa (2017–2020).
                    </li>
                    <li>
                      <strong className="text-slate-700">Certificações:</strong> Senior Certified Talent Operation Ponto e Senior Certified Gestão de Riscos e Segurança X, ambas pela Senior Sistemas (2026).
                    </li>
                    <li>
                      <strong className="text-slate-700">LinkedIn:</strong>{' '}
                      <a
                        href="https://www.linkedin.com/in/jhonatan-satiro-008379148"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 font-semibold hover:underline"
                      >
                        linkedin.com/in/jhonatan-satiro-008379148
                      </a>
                    </li>
                    <li>
                      <strong className="text-slate-700">Contato:</strong>{' '}
                      <a href="mailto:jtsatiro@hotmail.com" className="text-blue-600 font-semibold hover:underline">
                        jtsatiro@hotmail.com
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">Contato, Correções Editoriais e Canal LGPD</h2>
            <p className="mb-6">
              Encontrou alguma atualização legislativa, sugestão de nova calculadora ou deseja exercer direitos previstos na LGPD? Entre em contato diretamente pelo canal oficial — veja também a nossa{' '}
              <Link to="/contato" className="text-blue-600 font-semibold hover:underline">
                página de Contato
              </Link>{' '}
              com orientações sobre o que enviar:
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
