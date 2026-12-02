import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';

const TermsView: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto pb-24 animate-fade-in-up">
      <Helmet>
        <title>{`Termos de Uso e Isenções Legais - Calculadora Salário ${ACTIVE_YEAR}`}</title>
        <meta
          name="description"
          content={`Termos de Uso, limitações de responsabilidade e isenções legais do portal Calculadora Salário BR ${ACTIVE_YEAR} para todos os simuladores trabalhistas, financeiros e utilitários.`}
        />
        <link rel="canonical" href={`${CANONICAL_ORIGIN}/termos`} />
      </Helmet>

      <header className="mb-10 md:mb-14">
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Termos de <span className="text-blue-600">Uso</span>
        </h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-2xl">
          Regras de utilização, transparência metodológica e isenções de responsabilidade aplicáveis a todas as calculadoras e conteúdos do portal.
        </p>
      </header>

      <div className="glass-card p-6 sm:p-8 md:p-12 rounded-[2.5rem] border-none shadow-2xl">
        <div className="prose prose-slate prose-lg max-w-none text-slate-600">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-8">
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em] m-0">
              Última atualização: 02 de dezembro de 2026 • Vigência {ACTIVE_YEAR}
            </p>
            <span className="text-[10px] bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-full font-black uppercase tracking-wider">
              Portal Informativo Independente
            </span>
          </div>

          <div className="bg-amber-50/70 p-6 sm:p-8 rounded-[2rem] border border-amber-200/80 not-prose mb-10">
            <h2 className="font-black text-amber-950 text-lg mb-3 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              Aviso Importante de Natureza Informativa e Isenção Legal
            </h2>
            <p className="text-amber-900 font-medium leading-relaxed text-sm sm:text-base">
              Todas as ferramentas e artigos do Calculadora Salário BR possuem caráter <strong>exclusivamente educativo, simulatório e informativo</strong>. Os valores calculados <strong>não constituem</strong> parecer jurídico, contábil, fiscal, previdenciário, financeiro, recomendação de investimento (CVM), oferta de crédito (BACEN) ou diagnóstico médico, e <strong>não substituem</strong> a conferência formal por advogado, contador habilitado (CRC), Departamento Pessoal/RH ou profissional especializado.
            </p>
          </div>

          <h2 className="font-black text-slate-800 mb-4 uppercase tracking-widest text-sm">
            1. Aceitação e Condições de Uso
          </h2>
          <p>
            Ao acessar ou utilizar qualquer página deste portal, você declara ter lido, compreendido e concordado integralmente com estes Termos de Uso, com a{' '}
            <Link to="/politica-privacidade" className="text-blue-600 font-bold hover:underline">
              Política de Privacidade
            </Link>{' '}
            e com a{' '}
            <Link to="/politica-de-cookies" className="text-blue-600 font-bold hover:underline">
              Política de Cookies
            </Link>
            . É concedida licença gratuita, não exclusiva e intransferível para uso pessoal, acadêmico e de planejamento interno. São expressamente proibidos: extração automatizada em massa (<em>scraping</em> abusivo), cópia comercial do código-fonte ou conteúdo editorial, engenharia reversa maliciosa e qualquer uso ilícito.
          </p>

          <h2 className="font-black text-slate-800 mb-4 mt-10 uppercase tracking-widest text-sm">
            2. Ausência de Vínculo Governamental ou Sindical
          </h2>
          <p>
            O Calculadora Salário BR é um portal privado e independente. <strong>Não possuímos qualquer vínculo, representação ou endosso</strong> da Receita Federal do Brasil, Ministério do Trabalho e Emprego (MTE), INSS, Caixa Econômica Federal, Banco Central do Brasil, ANEEL, IBGE ou sindicatos patronais/laborais.
          </p>

          <h2 className="font-black text-slate-800 mb-4 mt-10 uppercase tracking-widest text-sm">
            3. Abrangência e Limitações Específicas dos Simuladores ({ACTIVE_YEAR})
          </h2>
          <p>
            Embora auditemos continuamente nossas fórmulas para refletir a legislação vigente e parâmetros publicados, cada categoria de calculadora possui variáveis externas que fogem ao controle do portal:
          </p>
          <ul>
            <li>
              <strong>Simuladores Trabalhistas, Tributários e Previdenciários:</strong> Salário Líquido, Férias, 13º, Rescisão, Horas Extras, INSS, IRRF (Lei nº 15.270/2025), FGTS, PIS/PASEP (EC nº 135/2024), Seguro-Desemprego, Custo de Funcionário, Escala 6x1 e Pensão Alimentícia. Os resultados dependem de convenções e acordos coletivos (CCT/ACT), adicionais específicos, médias de comissões, decisões judiciais (no caso de pensão) e decretos/portarias anuais do Salário Mínimo e Teto do INSS (valores marcados como projeção {ACTIVE_YEAR}/PLOA/INPC estão sujeitos a alteração até publicação oficial no Diário Oficial da União).
            </li>
            <li>
              <strong>Financiamentos, Crédito e Investimentos:</strong> Tabela Price/SAC, MCMV, Financiamento Imobiliário e de Veículos, Consignado e Portabilidade, Juros Compostos, CDB/LCI/LCA, Poupança, Correção IPCA/IGP-M e Cartões. Não realizamos intermediação financeira nem aprovação de crédito. Taxas efetivas dependem do CET (Custo Efetivo Total), IOF, seguros obrigatórios (MIP/DFI), tarifas bancárias e política de cada instituição. Simulações de rentabilidade passadas ou projetadas não garantem retorno futuro nem configuram recomendação de investimento.
            </li>
            <li>
              <strong>Veículos, Mobilidade e Negócios:</strong> IPVA, Álcool ou Gasolina, Lucro Motorista de App e Preço de Venda. Alíquotas estaduais de IPVA, regras de isenção, repasses de plataformas e custos tributários municipais/estaduais variam conforme UF, município e enquadramento fiscal.
            </li>
            <li>
              <strong>Energia Elétrica, Feriados e Utilidades:</strong> Consumo em kWh, Ar-Condicionado (BTUs) e Feriados Nacionais, Estaduais e Municipais. Bandeiras tarifárias e tarifas regionais da ANEEL sofrem reajustes periódicos pelas distribuidoras locais; feriados estaduais, municipais e pontos facultativos podem ser criados, alterados ou transferidos por leis e decretos municipais/estaduais locais.
            </li>
            <li>
              <strong>Calculadora de Saúde (IMC):</strong> fornece apenas referência matemática padronizada pela Organização Mundial da Saúde (OMS) para adultos. <strong>Não constitui diagnóstico médico, avaliação clínica ou recomendação nutricional</strong>; consulte sempre um médico ou nutricionista.
            </li>
          </ul>

          <h2 className="font-black text-slate-800 mb-4 mt-10 uppercase tracking-widest text-sm">
            4. Relatórios em PDF, Exportações (.ics) e Compartilhamentos
          </h2>
          <p>
            Os arquivos em PDF, eventos de calendário (<code>.ics</code>) e resumos copiados ou compartilhados via WhatsApp são gerados integralmente no dispositivo do próprio usuário a partir dos números por ele informados. O portal não audita nem valida a veracidade dos dados preenchidos. Esses arquivos têm finalidade estritamente pessoal e de conferência preliminar, <strong>não possuem validade fiscal, contábil, trabalhista ou jurídica</strong> e não substituem holerites oficiais, Termos de Rescisão (TRCT), propostas bancárias ou laudos técnicos.
          </p>
          <p className="mt-3">
            Os guias explicativos, tabelas comparativas, glossários e perguntas frequentes (FAQs) publicados nas páginas têm caráter exclusivamente educacional geral e não configuram consultoria jurídica, contábil, tributária, financeira ou médica personalizada.
          </p>

          <h2 className="font-black text-slate-800 mb-4 mt-10 uppercase tracking-widest text-sm">
            5. Publicidade e Conteúdo de Terceiros (Google AdSense)
          </h2>
          <p>
            A gratuidade do portal é sustentada pela veiculação de anúncios gerenciados por redes parceiras, como o Google AdSense. Os anúncios exibidos são de responsabilidade exclusiva dos respectivos anunciantes. O Calculadora Salário BR não endossa, garante ou responde por produtos, serviços, ofertas de crédito ou promessas veiculadas em links ou banners externos.
          </p>

          <h2 className="font-black text-slate-800 mb-4 mt-10 uppercase tracking-widest text-sm">
            6. Limitação de Responsabilidade, Uso Indevido e Disponibilidade
          </h2>
          <p>
            O portal é disponibilizado &ldquo;no estado em que se encontra&rdquo; (<em>as is</em>), podendo passar por manutenções, atualizações de tabelas ou interrupções temporárias sem aviso prévio. Na máxima extensão permitida pela legislação brasileira, os mantenedores do Calculadora Salário BR não respondem por quaisquer perdas financeiras, diferenças em holerites/TRCTs, multas fiscais, decisões contratuais, lucros cessantes ou danos diretos ou indiretos decorrentes do uso exclusivo das estimativas sem conferência técnica profissional prévia. O usuário é integralmente responsável pelos dados inseridos, pela validação final antes de tomar decisões e por eventual uso indevido de PDFs ou resumos perante terceiros.
          </p>

          <h2 className="font-black text-slate-800 mb-4 mt-10 uppercase tracking-widest text-sm">
            7. Propriedade Intelectual, Alterações e Legislação Aplicável
          </h2>
          <p>
            Todos os textos explicativos, estrutura visual, marca, algoritmos de interface e relatórios gerados neste domínio são protegidos pela Lei de Direitos Autorais (Lei nº 9.610/1998). Estes Termos podem ser atualizados a qualquer momento, entrando em vigor a partir da publicação nesta página. Aplica-se integralmente a legislação da República Federativa do Brasil (inclusive Código Civil, Marco Civil da Internet e Código de Defesa do Consumidor, no que couber), elegendo-se o foro competente na forma da lei brasileira. Dúvidas jurídicas ou notificações:{' '}
            <a href="mailto:jtsatiro@hotmail.com" className="text-blue-600 font-bold hover:underline">
              jtsatiro@hotmail.com
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
};

export default TermsView;
