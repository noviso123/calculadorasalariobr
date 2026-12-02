import React from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';

const PrivacyView: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto pb-24 animate-fade-in-up">
      <Helmet>
        <title>{`Privacidade - Calculadora Salário ${ACTIVE_YEAR}`}</title>
        <meta name="description" content={`Política de Privacidade e LGPD do Calculadora Salário BR ${ACTIVE_YEAR}. Saiba como protegemos seus dados e gerenciamos cookies do Google AdSense.`} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/politica-privacidade" />
      </Helmet>

      <header className="mb-10 md:mb-14">
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">Privacidade e <span className="text-blue-600">Dados</span></h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-2xl">Sua segurança é nossa prioridade. Entenda como processamos suas simulações de forma anônima.</p>
      </header>

      <div className="glass-card p-6 sm:p-8 md:p-12 rounded-[2.5rem] border-none shadow-2xl relative">
        <div className="prose prose-slate prose-lg max-w-none text-slate-600">
          <p className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em] mb-8">Atualizado para Exercício 2027</p>

          <div className="bg-emerald-50/50 p-6 sm:p-8 rounded-[2rem] border border-emerald-100/50 not-prose mb-10">
            <h2 className="font-black text-emerald-900 text-lg mb-3 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
              Compromisso com a LGPD
            </h2>
            <p className="text-emerald-800 font-medium leading-relaxed">
              Nós <strong>não coletamos</strong> dados pessoais sensíveis (nome, CPF, endereço). Todos os cálculos são realizados localmente no seu navegador de forma anônima.
            </p>
          </div>

          <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">1. Simulações Anônimas e Armazenamento Local</h2>
          <p>
            Diferente de sistemas bancários, o Calculadora Salário BR {ACTIVE_YEAR} não exige login nem cadastro. Todos os mais de 50 simuladores do portal — incluindo cálculos trabalhistas (CLT, Férias, 13º, Rescisão, FGTS, PIS/PASEP e Consignado/Portabilidade), financiamentos (Price/SAC, MCMV, Imobiliário e Veículos), investimentos (Juros Compostos, CDB/LCI, Poupança e IPCA), veículos/app (IPVA e Motorista de App), energia elétrica (kWh e bandeiras ANEEL), feriados nacionais/estaduais/municipais, saúde (IMC) e utilitários — são executados <strong>100% localmente no seu navegador</strong>. Apenas preferências opcionais (como sua escolha de cookies ou salário salvo localmente) ficam armazenadas no <code>localStorage</code> do próprio dispositivo.
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-6 tracking-tight mt-12">2. Google AdSense, Vercel Analytics, Cookies e Consent Mode v2</h2>
          <p>
            Utilizamos o <strong>Google AdSense</strong> para exibir anúncios que mantêm todas as calculadoras gratuitas, e o <strong>Vercel Analytics &amp; Speed Insights</strong> para métricas anônimas e agregadas de desempenho (sem identificação pessoal). O Google, como fornecedor terceirizado, utiliza cookies (incluindo o cookie de publicidade) para veicular anúncios com base em suas visitas anteriores a este ou a outros sites, respeitando a sua escolha no banner de consentimento LGPD/Consent Mode v2 (<em>Aceitar Cookies</em> ou <em>Apenas Essenciais</em>).
          </p>
          <p className="mt-3">
            Você pode gerenciar ou desativar a publicidade personalizada a qualquer momento acessando as{' '}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 font-bold hover:underline"
            >
              Configurações de Anúncios do Google
            </a>{' '}
            ou consultando como o Google utiliza informações de sites parceiros na página de{' '}
            <a
              href="https://policies.google.com/technologies/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 font-bold hover:underline"
            >
              Políticas de Publicidade do Google
            </a>.
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-6 tracking-tight mt-12">3. Segurança</h2>
          <p>Implementamos boas práticas modernas para garantir uma navegação segura. Não vendemos, trocamos ou alugamos informações de identificação dos usuários para terceiros.</p>

          <div className="mt-16 p-8 bg-slate-50 rounded-[2rem] border border-slate-100 text-center not-prose">
            <p className="text-slate-500 font-medium italic mb-2 leading-relaxed">
              &ldquo;Ao utilizar nosso portal, você manifesta sua concordância com esta Política de Privacidade.&rdquo;
            </p>
            <div className="h-1 w-12 bg-blue-400 mx-auto rounded-full"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyView;
