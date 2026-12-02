import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Check, SlidersHorizontal, Trash2 } from 'lucide-react';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { clearAllLocalUserData, openCookiePreferencesModal } from '../../utils/cookieConsent';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';

const PrivacyView: React.FC = () => {
  const [clearedCount, setClearedCount] = useState<number | null>(null);

  const handleClearData = () => {
    setClearedCount(clearAllLocalUserData());
  };

  return (
    <div className="w-full max-w-4xl mx-auto pb-24 animate-fade-in-up">
      <Helmet>
        <title>{`Política de Privacidade e LGPD - Calculadora Salário ${ACTIVE_YEAR}`}</title>
        <meta
          name="description"
          content={`Política de Privacidade do Calculadora Salário BR ${ACTIVE_YEAR} em conformidade com a LGPD (Lei 13.709/2018), Marco Civil da Internet e Google AdSense Consent Mode v2.`}
        />
        <link rel="canonical" href={`${CANONICAL_ORIGIN}/politica-privacidade`} />
      </Helmet>

      <header className="mb-10 md:mb-14">
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Privacidade e <span className="text-blue-600">Dados (LGPD)</span>
        </h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-2xl">
          Sua segurança e autodeterminação informativa são prioridades. Entenda como operamos sob Privacy by Design, sem cadastro e com controle total de cookies.
        </p>
      </header>

      <div className="glass-card p-6 sm:p-8 md:p-12 rounded-[2.5rem] border-none shadow-2xl relative">
        <div className="prose prose-slate prose-lg max-w-none text-slate-600">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-8">
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em] m-0">
              Atualizado em 02 de dezembro de 2026 • Exercício {ACTIVE_YEAR}
            </p>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full font-black uppercase tracking-wider">
              Lei nº 13.709/2018 (LGPD)
            </span>
          </div>

          <div className="bg-emerald-50/60 p-6 sm:p-8 rounded-[2rem] border border-emerald-100 not-prose mb-10">
            <h2 className="font-black text-emerald-900 text-lg mb-3 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              Compromisso de Minimização de Dados e Processamento Local
            </h2>
            <p className="text-emerald-800 font-medium leading-relaxed text-sm sm:text-base">
              Nós <strong>não possuímos banco de dados próprio de usuários</strong>, <strong>não exigimos cadastro, login ou envio de documentos</strong> e <strong>não coletamos</strong> dados pessoais identificados ou sensíveis (nome, CPF, RG, dados bancários ou biometria). Todas as mais de 50 calculadoras executam os cálculos matematicamente <strong>no próprio navegador do usuário</strong>.
            </p>
            <div className="flex flex-wrap gap-2.5 mt-4">
              <button
                type="button"
                onClick={openCookiePreferencesModal}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <SlidersHorizontal size={14} />
                Gerenciar Preferências de Cookies
              </button>
              <button
                type="button"
                onClick={handleClearData}
                className="px-4 py-2 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 size={14} />
                Apagar Dados Locais
              </button>
            </div>
            {clearedCount !== null && (
              <p className="mt-2.5 text-xs font-bold text-emerald-900 inline-flex items-center gap-1">
                <Check size={14} />
                {clearedCount > 0
                  ? `${clearedCount} registro(s) salvo(s) localmente foram removidos.`
                  : 'Nenhum dado local estava salvo neste navegador.'}
              </p>
            )}
          </div>

          <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">
            1. Identificação do Controlador e Canal do Encarregado (DPO)
          </h2>
          <p>
            O portal <strong>Calculadora Salário BR</strong> é uma iniciativa editorial independente sem vínculo governamental. Para fins da Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 — LGPD), solicitações relacionadas a privacidade, esclarecimentos ou exercício de direitos do titular podem ser enviadas diretamente ao canal oficial de atendimento:{' '}
            <a href="mailto:jtsatiro@hotmail.com" className="text-blue-600 font-bold hover:underline">
              jtsatiro@hotmail.com
            </a>
            , com prazo de resposta de até 15 (quinze) dias conforme o Art. 19 da LGPD.
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            2. Simulações Locais vs. Dados Técnicos de Navegação
          </h2>
          <p>
            Todos os mais de 50 simuladores do portal — trabalhistas (CLT, Férias, 13º, Rescisão, FGTS, PIS/PASEP, Seguro-Desemprego, Escala 6x1, Consignado e Portabilidade), financiamentos (Price/SAC, MCMV, Imobiliário e Veículos), investimentos (Juros Compostos, CDB/LCI, Poupança e IPCA), veículos/mobilidade (IPVA, Álcool ou Gasolina e Motorista de App), energia elétrica (tarifas e bandeiras ANEEL), feriados nacionais/estaduais/municipais, saúde (IMC) e utilitários — processam os valores digitados exclusivamente na memória do seu dispositivo.
          </p>
          <p className="mt-3">
            Preferências opcionais de conveniência (último salário bruto informado, histórico das últimas 5 simulações, feriados municipais personalizados e sua escolha de consentimento) permanecem exclusivamente no <code>localStorage</code> do seu navegador, sob seu total controle. Caso você utilize a tela de Feriados, o navegador realiza apenas consultas anônimas de leitura à API pública oficial do IBGE (<code>servicodados.ibge.gov.br</code>) para listar os municípios brasileiros, sem transmissão de dados pessoais.
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            3. Finalidades e Bases Legais do Tratamento (Art. 7º da LGPD)
          </h2>
          <ul>
            <li>
              <strong>Consentimento do Titular (Art. 7º, I):</strong> utilizado para habilitar cookies de publicidade/personalização (Google AdSense) e métricas de desempenho (Vercel Analytics &amp; Speed Insights), configuráveis granularmente na nossa{' '}
              <Link to="/politica-de-cookies" className="text-blue-600 font-bold hover:underline">
                Política de Cookies
              </Link>
              .
            </li>
            <li>
              <strong>Legítimo Interesse (Art. 7º, IX):</strong> proteção da infraestrutura contra ataques automatizados, fraudes de tráfego e garantia da estabilidade técnica das páginas.
            </li>
            <li>
              <strong>Cumprimento de Obrigação Legal (Art. 7º, II):</strong> manutenção transitória de registros técnicos de requisição na infraestrutura de hospedagem (CDN), em consonância com o Marco Civil da Internet (Lei nº 12.965/2014).
            </li>
          </ul>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            4. Google AdSense, Consent Mode v2, Vercel e Transferência Internacional
          </h2>
          <p>
            Para manter o acesso 100% gratuito a todas as calculadoras, exibimos anúncios via <strong>Google AdSense</strong> (Google LLC) e monitoramos estabilidade via <strong>Vercel Analytics &amp; Speed Insights</strong> (Vercel Inc.). O Google pode utilizar cookies publicitários (como <code>__gads</code> e <code>IDE</code>) conforme a sua escolha registrada no banner LGPD e transmitida em tempo real pelo padrão oficial <strong>Google Consent Mode v2</strong>. Quando você recusa cookies de publicidade, sinalizamos <code>ad_storage: denied</code> e ativamos a redação de dados de anúncios (<code>ads_data_redaction</code>).
          </p>
          <p className="mt-3">
            Como Google LLC e Vercel Inc. operam infraestrutura global de entrega de conteúdo e servidores fora do Brasil, eventuais dados técnicos de conexão (como endereço IP truncado/cabeçalhos HTTP necessários à entrega da página ou do anúncio) podem ser objeto de transferência internacional em conformidade com o Art. 33 da LGPD, sob salvaguardas contratuais padrão e políticas de segurança desses provedores.
          </p>
          <p className="mt-3">
            Você pode ajustar ou desativar a publicidade personalizada diretamente nas{' '}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 font-bold hover:underline"
            >
              Configurações de Anúncios do Google
            </a>{' '}
            e consultar os detalhes na página de{' '}
            <a
              href="https://policies.google.com/technologies/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 font-bold hover:underline"
            >
              Políticas de Publicidade do Google
            </a>
            .
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            5. Direitos do Titular dos Dados (Art. 18 da LGPD)
          </h2>
          <p>
            Nos termos do Art. 18 da LGPD, você tem direito a: (i) confirmar a existência de tratamento; (ii) acessar eventuais dados mantidos; (iii) corrigir dados incompletos ou desatualizados; (iv) solicitar anonimização, bloqueio ou eliminação de dados desnecessários; (v) obter informações sobre compartilhamento com terceiros; (vi) revogar o consentimento a qualquer momento através do botão <em>Gerenciar Cookies</em> no rodapé ou na Política de Cookies; e (vii) peticionar perante a Autoridade Nacional de Proteção de Dados (ANPD).
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            6. Crianças e Adolescentes (Art. 14 da LGPD)
          </h2>
          <p>
            O Calculadora Salário BR destina-se a trabalhadores, estudantes adultos, empreendedores e profissionais de RH. Não direcionamos serviços nem coletamos intencionalmente dados pessoais de crianças ou adolescentes.
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            7. Segurança da Informação e Atualizações desta Política
          </h2>
          <p>
            Todo o tráfego é protegido por criptografia HTTPS/TLS com cabeçalhos rigorosos de segurança (<code>Strict-Transport-Security</code>, <code>X-Content-Type-Options</code>, <code>X-Frame-Options</code> e <code>Referrer-Policy</code>). Não vendemos, trocamos ou alugamos dados de usuários. Esta política pode ser atualizada periodicamente para refletir mudanças legislativas ou técnicas, mantendo sempre a data da última revisão visível no topo desta página. Consulte também nossos{' '}
            <Link to="/termos" className="text-blue-600 font-bold hover:underline">
              Termos de Uso
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyView;
