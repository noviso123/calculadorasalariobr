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
          content={`Política de Privacidade do Calculadora Salário BR ${ACTIVE_YEAR}: conformidade LGPD (Lei 13.709/2018), Marco Civil e Consent Mode v2.`}
        />
        <link rel="canonical" href={`${CANONICAL_ORIGIN}/politica-privacidade`} />
      </Helmet>

      <header className="mb-10 md:mb-14">
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Privacidade e <span className="text-blue-600">Dados (LGPD)</span>
        </h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-2xl">
          Sua privacidade e autodeterminação informativa são prioridades absolutas. Entenda em detalhes como operamos sob Privacy by Design, sem cadastro, sem banco de dados de usuários e com controle granular de cookies.
        </p>
      </header>

      <div className="glass-card p-6 sm:p-8 md:p-12 rounded-[2.5rem] border-none shadow-2xl relative">
        <div className="prose prose-slate prose-lg max-w-none text-slate-600">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-8">
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em] m-0">
              Atualizado em 02 de dezembro de 2026 • Exercício {ACTIVE_YEAR}
            </p>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full font-black uppercase tracking-wider">
              Privacidade e Transparência (LGPD — Lei nº 13.709/2018)
            </span>
          </div>

          <div className="bg-emerald-50/60 p-6 sm:p-8 rounded-[2rem] border border-emerald-100 not-prose mb-10">
            <h2 className="font-black text-emerald-900 text-lg mb-3 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              Arquitetura de Minimização de Dados: Cálculos Processados Localmente
            </h2>
            <p className="text-emerald-800 font-medium leading-relaxed text-sm sm:text-base">
              Nós <strong>não possuímos banco de dados próprio de usuários</strong>, <strong>não exigimos cadastro, login ou envio de documentos</strong> e <strong>não coletamos nem comercializamos</strong> dados pessoais identificados ou sensíveis (nome, CPF, RG, holerite, dados bancários ou senhas). Todas as 68 calculadoras, conversores e utilitários executam os cálculos matematicamente <strong>exclusivamente no navegador do usuário</strong>. Quando autorizado na Central de Cookies, provedores externos (Google AdSense e Vercel Analytics) podem tratar metadados técnicos de navegação conforme suas respectivas políticas.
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
                Apagar Dados Locais Deste Navegador
              </button>
            </div>
            {clearedCount !== null && (
              <p className="mt-2.5 text-xs font-bold text-emerald-900 inline-flex items-center gap-1">
                <Check size={14} />
                {clearedCount > 0
                  ? `${clearedCount} registro(s) salvo(s) localmente foram removidos.`
                  : 'Nenhum dado local opcional estava salvo neste navegador.'}
              </p>
            )}
          </div>

          <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">
            1. Identificação do Controlador e Canal do Encarregado (DPO — Art. 41 da LGPD)
          </h2>
          <p>
            O portal <strong>Calculadora Salário BR</strong> (<code>calculadorasalariobr.com.br</code>) é uma iniciativa editorial privada e independente, sem vínculo governamental. Para fins da Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 — LGPD), solicitações de confirmação, acesso, eliminação, revogação de consentimento ou esclarecimentos podem ser encaminhadas diretamente ao Encarregado pelo Tratamento de Dados (DPO) no canal oficial:{' '}
            <a href="mailto:jtsatiro@hotmail.com" className="text-blue-600 font-bold hover:underline">
              jtsatiro@hotmail.com
            </a>
            , com retorno nos prazos previstos na LGPD (incluindo até 15 dias para declaração completa nos termos do Art. 19, II, quando aplicável).
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            2. Simulações Locais, Dados Sensíveis (Art. 5º, II) e Consultas Públicas
          </h2>
          <p>
            Todas as 68 ferramentas do portal — trabalhistas e previdenciárias (CLT, Férias, 13º, Rescisão, FGTS, PIS/PASEP, Seguro-Desemprego, Escala 6x1, Consignado e Portabilidade), empresas/renda digital (Salário Exterior USD/EUR, Ganhos YouTube/TikTok/Kwai, CLT vs PJ, IRPF {ACTIVE_YEAR}, Preço de Venda), crédito e investimentos (Price/SAC, MCMV, Imóvel, Veículo, Juros Compostos, CDB/LCI, Poupança e IPCA), casa e mobilidade (Energia kWh, Conta de Água m³, BTUs, IPVA, Combustível, Motorista de App), datas/feriados, conversores (Moedas, Medidas, Texto, Calculadora Normal, Gerador de Senhas) e saúde (IMC, Água Diária, Calorias/Macros) — processam os valores digitados <strong>exclusivamente na memória local (RAM) do seu dispositivo</strong>.
          </p>
          <p className="mt-3">
            <strong>Proteção especial para dados sensíveis de saúde e credenciais:</strong> parâmetros corporais digitados nas calculadoras de IMC, Água Diária e Calorias (Art. 5º, II, LGPD), textos colados no Conversor de Texto e senhas geradas via <code>window.crypto.getRandomValues</code> no Gerador de Senhas <strong>nunca são transmitidos pela rede, registrados em logs ou armazenados em servidores</strong>.
          </p>
          <p className="mt-3">
            Preferências opcionais de conveniência (último salário bruto informado, histórico recente das últimas 5 simulações, feriados municipais personalizados e sua escolha de consentimento) permanecem exclusivamente no <code>localStorage</code> do próprio navegador, podendo ser apagadas com um clique pelo botão <em>Apagar Dados Locais</em> acima. Na tela de Feriados, o navegador realiza apenas consultas anônimas de leitura à API pública do IBGE (<code>servicodados.ibge.gov.br</code>) para listar municípios por UF, sem envio de informações pessoais.
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            3. Finalidades e Bases Legais do Tratamento (Art. 7º da LGPD)
          </h2>
          <ul>
            <li>
              <strong>Consentimento do Titular (Art. 7º, I):</strong> habilitação opcional de cookies publicitários/personalização (Google AdSense) e métricas agregadas de desempenho (Vercel Analytics &amp; Speed Insights), configuráveis e revogáveis a qualquer momento na{' '}
              <Link to="/politica-de-cookies" className="text-blue-600 font-bold hover:underline">
                Política de Cookies
              </Link>
              .
            </li>
            <li>
              <strong>Legítimo Interesse (Art. 7º, IX):</strong> defesa da infraestrutura contra ataques automatizados (DDoS/bots), prevenção a tráfego inválido em anúncios e preservação da estabilidade e velocidade do portal.
            </li>
            <li>
              <strong>Cumprimento de Obrigação Legal ou Regulatória (Art. 7º, II):</strong> retenção transitória mínima de metadados técnicos de conexão na rede de entrega de conteúdo (CDN), em consonância com o Marco Civil da Internet (Lei nº 12.965/2014).
            </li>
          </ul>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            4. Google AdSense, Consent Mode v2, Vercel e Transferência Internacional (Art. 33)
          </h2>
          <p>
            Para financiar 100% gratuitamente todas as calculadoras, veiculamos publicidade pelo <strong>Google AdSense</strong> (Google LLC) e monitoramos Web Vitals via <strong>Vercel Analytics &amp; Speed Insights</strong> (Vercel Inc.). O Google respeita em tempo real os 4 sinais do padrão oficial <strong>Google Consent Mode v2</strong> (<code>ad_storage</code>, <code>ad_user_data</code>, <code>ad_personalization</code> e <code>analytics_storage</code>). Quando o visitante recusa publicidade ou personalização, os sinais são enviados como <code>denied</code> e ativamos a redação técnica de dados (<code>ads_data_redaction</code>).
          </p>
          <p className="mt-3">
            Os fornecedores terceiros, incluindo o Google, usam cookies para exibir anúncios com base nas visitas anteriores do usuário a este site ou a outros sites. Saiba mais em{' '}
            <a
              href="https://policies.google.com/technologies/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 font-bold hover:underline"
            >
              Políticas de Publicidade do Google
            </a>
            . Você pode desativar a publicidade personalizada nas Configurações de Anúncios do Google, conforme indicado abaixo.
          </p>
          <p className="mt-3">
            Como Google LLC e Vercel Inc. mantêm servidores distribuídos globalmente (incluindo Estados Unidos e União Europeia), cabeçalhos técnicos HTTP ou identificadores publicitários autorizados podem envolver transferência internacional de dados conforme o Art. 33 da LGPD, amparada por cláusulas contratuais padrão, criptografia em trânsito e políticas globais de privacidade desses provedores.
          </p>
          <p className="mt-3">
            Você pode revisar ou desativar anúncios personalizados diretamente nas{' '}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 font-bold hover:underline"
            >
              Configurações de Anúncios do Google
            </a>{' '}
            e ler detalhes técnicos em{' '}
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
            Em total cumprimento ao Art. 18 da Lei nº 13.709/2018, você pode exercer a qualquer momento: (i) confirmação da existência de tratamento; (ii) acesso e esclarecimento sobre quais chaves locais existem; (iii) correção de preferências; (iv) anonimização, bloqueio ou eliminação imediata via botão local ou solicitação por e-mail; (v) informação sobre compartilhamento com terceiros (Google LLC e Vercel Inc., conforme descrito na Seção 4); (vi) revogação facilitada do consentimento via botão <em>Gerenciar Cookies</em> no rodapé; e (vii) direito de petição à Autoridade Nacional de Proteção de Dados (ANPD).
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            6. Crianças e Adolescentes (Art. 14 da LGPD)
          </h2>
          <p>
            O Calculadora Salário BR destina-se a trabalhadores, empreendedores, estudantes adultos e público geral interessado em planejamento financeiro e trabalhista. Não direcionamos conteúdo nem realizamos cadastro ou coleta intencional de dados pessoais de crianças ou adolescentes.
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            7. Segurança da Informação, Retenção e Disposições Finais
          </h2>
          <p>
            Todo o tráfego do portal é protegido por criptografia HTTPS/TLS com cabeçalhos de segurança rígidos (<code>Strict-Transport-Security</code>, <code>X-Content-Type-Options</code>, <code>X-Frame-Options</code>, <code>Referrer-Policy</code> e <code>Permissions-Policy</code> bloqueando câmera, microfone e geolocalização). Nunca vendemos, alugamos ou cedemos dados de visitantes. Esta Política pode ser atualizada periodicamente para manter aderência legal e transparência integral. Leia também nossos{' '}
            <Link to="/termos" className="text-blue-600 font-bold hover:underline">
              Termos de Uso e Isenções
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyView;
