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
              Atualizado em 09/12/2026 • Exercício {ACTIVE_YEAR}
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
              Nós <strong>não possuímos banco de dados próprio de usuários</strong>, <strong>não exigimos cadastro, login ou envio de documentos</strong> e <strong>não coletamos nem comercializamos</strong> dados pessoais identificados ou sensíveis (nome, CPF, RG, holerite, dados bancários ou senhas). Todas as calculadoras, conversores e utilitários do portal executam os cálculos matematicamente <strong>exclusivamente no navegador do usuário</strong>. Quando autorizado na Central de Cookies, provedores externos (Google AdSense, Google Analytics 4, Google Tag Manager e Vercel Analytics) podem tratar metadados técnicos de navegação conforme suas respectivas políticas.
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
            O portal <strong>Calculadora Salário BR</strong> (<code>calculadorasalariobr.vercel.app</code>) é uma iniciativa editorial privada e independente, sem vínculo governamental. Para fins da Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 — LGPD), o portal é o controlador dos dados tratados neste site. Solicitações de confirmação, acesso, eliminação, revogação de consentimento ou esclarecimentos podem ser encaminhadas diretamente ao Encarregado pelo Tratamento de Dados (DPO) no canal oficial:{' '}
            <a href="mailto:jtsatiro@hotmail.com" className="text-blue-600 font-bold hover:underline">
              jtsatiro@hotmail.com
            </a>
            {', ou pela '}
            <Link to="/contato" className="text-blue-600 font-bold hover:underline">
              página de contato
            </Link>
            , com retorno em até 15 (quinze) dias, conforme a regulamentação da ANPD.
          </p>
          <p className="mt-3">
            Os simuladores e guias deste portal têm caráter exclusivamente educativo e informativo e não substituem a validação formal por advogado, contador habilitado, Departamento Pessoal/RH, gerente bancário ou profissional de saúde, conforme os Termos de Uso e Isenções.
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            2. Simulações Locais, Dados Sensíveis (Art. 5º, II) e Consultas Públicas
          </h2>
          <p>
            Todas as ferramentas do portal — trabalhistas e previdenciárias (CLT, Férias, 13º, Rescisão, FGTS, PIS/PASEP, Seguro-Desemprego, Escala 6x1, Consignado e Portabilidade), empresas/renda digital (Salário Exterior USD/EUR/GBP/CAD, Ganhos YouTube/TikTok/Kwai, CLT vs PJ, IRPF {ACTIVE_YEAR}, Preço de Venda), crédito e investimentos (Price/SAC, MCMV, Imóvel, Veículo, Juros Compostos, CDB/LCI, Poupança e IPCA), casa e mobilidade (Energia kWh, Conta de Água m³, BTUs, IPVA, Combustível, Motorista de App), datas/feriados, conversores (Moedas, Medidas, Texto, Calculadora Normal, Gerador de Senhas) e saúde (IMC, Água Diária, Calorias/Macros) — processam os valores digitados <strong>exclusivamente na memória local (RAM) do seu dispositivo</strong>.
          </p>
          <p className="mt-3">
            <strong>Proteção especial para dados sensíveis de saúde e credenciais:</strong> parâmetros corporais digitados nas calculadoras de IMC, Água Diária e Calorias (Art. 5º, II, LGPD), textos colados no Conversor de Texto e senhas geradas via <code>window.crypto.getRandomValues</code> no Gerador de Senhas <strong>nunca são transmitidos pela rede, registrados em logs ou armazenados em servidores</strong>.
          </p>
          <p className="mt-3">
            <strong>Exceção por iniciativa do visitante:</strong> ao clicar em 'Compartilhar no WhatsApp' ou copiar o
            resumo de uma simulação, você mesmo envia os valores e o resultado exibidos para o aplicativo escolhido
            (WhatsApp/Meta) ou para a área de transferência. Esse envio só acontece por sua ação e não é feito
            automaticamente pelo portal.
          </p>
          <p className="mt-3">
            Para sua conveniência, o portal salva automaticamente no localStorage do seu navegador o último salário bruto digitado e o histórico das últimas 5 simulações (rota, valor e data/hora), além dos feriados municipais personalizados e da sua escolha de consentimento. Esses dados ficam somente no seu dispositivo, não são enviados aos nossos servidores e podem ser apagados a qualquer momento pelo botão 'Apagar Dados Locais Deste Navegador' acima ou na Central de Cookies. Na tela de Feriados, o navegador realiza apenas consultas anônimas de leitura à API pública do IBGE (<code>servicodados.ibge.gov.br</code>) para listar municípios por UF, sem envio de informações pessoais.
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            3. Finalidades e Bases Legais do Tratamento (Art. 7º da LGPD)
          </h2>
          <ul>
            <li>
              <strong>Consentimento do Titular (Art. 7º, I):</strong> habilitação opcional de cookies publicitários/personalização (Google AdSense) e métricas agregadas de desempenho (Google Analytics 4, Google Tag Manager e Vercel Analytics &amp; Speed Insights), configuráveis e revogáveis a qualquer momento na{' '}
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
          <p className="mt-3">
            Os valores digitados nas calculadoras são processados e, quando for o caso, salvos exclusivamente no seu navegador, por sua iniciativa, para executar a simulação solicitada por você; não há transmissão desses valores aos nossos servidores. Google LLC e Vercel Inc. atuam como operadores dos tratamentos descritos na Seção 4, nos limites de suas respectivas políticas de privacidade.
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            4. Google AdSense, Google Analytics 4, Google Tag Manager, Consent Mode v2, Vercel e Transferência Internacional (Art. 33)
          </h2>
          <p>
            Para financiar 100% gratuitamente todas as calculadoras, veiculamos publicidade pelo <strong>Google AdSense</strong> (Google LLC) e monitoramos Web Vitals via <strong>Vercel Analytics &amp; Speed Insights</strong> (Vercel Inc.). Medimos também o uso do portal com o <strong>Google Analytics 4</strong>, gerenciado pelo <strong>Google Tag Manager</strong> (Google LLC): páginas visitadas, origem aproximada, dispositivo e Web Vitals, de forma agregada. O Google Analytics 4 e o Google Tag Manager só são carregados após o aceite de "Desempenho e Análise" na Central de Cookies — sem aceite, nenhum dos dois scripts é baixado. O Google respeita em tempo real os 4 sinais do padrão oficial <strong>Google Consent Mode v2</strong> (<code>ad_storage</code>, <code>ad_user_data</code>, <code>ad_personalization</code> e <code>analytics_storage</code>). Quando o visitante recusa publicidade ou personalização, os sinais são enviados como <code>denied</code> e ativamos a redação técnica de dados (<code>ads_data_redaction</code>).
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
            e ler detalhes técnicos nas Políticas de Publicidade do Google.
          </p>
          <p className="mt-3">
            Carregamos as fontes de texto (Inter e Outfit) a partir dos servidores do Google (Google Fonts). Ao carregar a página, seu navegador faz uma requisição a esses servidores, que podem registrar seu endereço IP e dados técnicos de conexão, conforme a política de privacidade do Google. Não há alternativa de fonte local atualmente.
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            5. Direitos do Titular dos Dados (Art. 18 da LGPD)
          </h2>
          <p>
            Em cumprimento ao art. 18 da Lei nº 13.709/2018, você pode exercer a qualquer momento, gratuitamente, pelo e-mail jtsatiro@hotmail.com (assunto 'LGPD — [direito solicitado]'): (i) confirmação da existência de tratamento; (ii) acesso aos dados tratados; (iii) correção de dados incompletos, inexatos ou desatualizados; (iv) anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade com a LGPD; (v) portabilidade dos dados a outro fornecedor de serviço ou produto, mediante requisição expressa, nos termos da regulamentação da ANPD; (vi) eliminação dos dados pessoais tratados com base no seu consentimento; (vii) informação sobre as entidades públicas e privadas com as quais realizamos uso compartilhado de dados (Google LLC e Vercel Inc., conforme a Seção 4); (viii) informação sobre a possibilidade de não fornecer consentimento e sobre as consequências dessa negativa (neste portal, a negativa não impede o uso das calculadoras, apenas desativa anúncios personalizados e métricas); (ix) revogação do consentimento a qualquer momento, com a mesma facilidade com que foi concedido, pelo botão 'Gerenciar Preferências de Cookies' no rodapé ou nesta página; (x) oposição ao tratamento realizado com base no legítimo interesse (art. 7º, IX), indicando os motivos da oposição; (xi) revisão de decisões tomadas unicamente com base em tratamento automatizado de dados pessoais, quando houver; e (xii) petição à Autoridade Nacional de Proteção de Dados (ANPD). Os dados armazenados apenas no seu navegador (salário salvo, histórico de simulações e feriados personalizados) podem ser eliminados imediatamente pelo botão 'Apagar Dados Locais Deste Navegador' nesta página; essa eliminação não remove cookies de terceiros (Google), que devem ser excluídos nas configurações do seu navegador, conforme a Seção 4 da Política de Cookies.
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
            Todo o tráfego do portal é protegido por criptografia HTTPS/TLS com cabeçalhos de segurança rígidos (<code>Strict-Transport-Security</code>, <code>X-Content-Type-Options</code>, <code>X-Frame-Options</code>, <code>Referrer-Policy</code> e <code>Permissions-Policy</code> bloqueando câmera, microfone e geolocalização). Nunca vendemos, alugamos ou cedemos dados de visitantes. Esta Política pode ser atualizada periodicamente para manter aderência legal e transparência integral. As alterações serão publicadas nesta página, com a respectiva data de revisão no cabeçalho, e passarão a vigorar 15 (quinze) dias após a publicação, salvo quando exigidas por lei ou por determinação de autoridade competente, hipótese em que vigorarão imediatamente. Leia também nossos{' '}
            <Link to="/termos" className="text-blue-600 font-bold hover:underline">
              Termos de Uso e Isenções
            </Link>
            .
          </p>
          <p className="mt-3">
            Retenção: não mantemos banco de dados de usuários e não armazenamos em nossos servidores os valores digitados nas calculadoras. Os dados mantidos no seu navegador (último salário bruto, histórico de até 5 simulações e feriados personalizados) permanecem ali até que você os apague pelo botão 'Apagar Dados Locais' ou limpe os dados do navegador. Sua escolha de consentimento permanece registrada até que você a altere na Central de Cookies ou limpe os dados do navegador; não há expiração automática. Se a Política de Cookies mudar de forma material, a versão aumenta e o consentimento anterior deixa de valer: o aviso de cookies reaparece para novo consentimento. Os metadados técnicos tratados por terceiros seguem as retenções indicadas na Política de Cookies. E-mails que você nos enviar com solicitações LGPD serão mantidos apenas pelo tempo necessário para atender à solicitação e comprovar o atendimento, e depois eliminados.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyView;
