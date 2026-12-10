import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Check, Cookie, ShieldCheck, SlidersHorizontal, Trash2 } from 'lucide-react';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { clearAllLocalUserData, openCookiePreferencesModal } from '../../utils/cookieConsent';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';

const COOKIES_INVENTORY = [
  {
    name: 'cookie_consent_2026_v4 (armazenado em localStorage, não em cookie HTTP)',
    provider: 'Calculadora Salário BR (Próprio)',
    category: 'Estritamente Necessário',
    purpose: 'Armazena sua escolha granular de privacidade (analytics, publicidade, personalização), versão da política e data/hora do consentimento.',
    retention: 'Sem expiração automática; até alteração pelo usuário ou limpeza dos dados do navegador',
  },
  {
    name: 'calc_salario_br_saved_gross',
    provider: 'Calculadora Salário BR (Próprio — localStorage)',
    category: 'Funcional Local',
    purpose: 'Lembra o último salário bruto digitado localmente para agilizar outras simulações (ex.: Férias, 13º, Rescisão). Nunca é enviado a servidores.',
    retention: 'Até exclusão pelo usuário ou limpeza do navegador',
  },
  {
    name: 'calc_salario_br_history_v1',
    provider: 'Calculadora Salário BR (Próprio — localStorage)',
    category: 'Funcional Local',
    purpose: 'Mantém exclusivamente no seu dispositivo o histórico recente de até 5 simulações para consulta rápida.',
    retention: 'Até exclusão pelo usuário ou limpeza do navegador',
  },
  {
    name: 'custom_holidays_br_v1',
    provider: 'Calculadora Salário BR (Próprio — localStorage)',
    category: 'Funcional Local',
    purpose: 'Salva feriados municipais personalizados adicionados manualmente pelo usuário na calculadora de Feriados.',
    retention: 'Até exclusão pelo usuário ou limpeza do navegador',
  },
  {
    name: '__gads / __gpi / IDE / NID / DSID / FCNEC',
    provider: 'Google AdSense & DoubleClick (Google LLC)',
    category: 'Publicidade & Mensuração',
    purpose: 'Viabiliza a exibição de anúncios gratuitos, limite de frequência, combate a cliques inválidos e personalização quando autorizada via Google Consent Mode v2.',
    retention: 'IDE: até 13 meses; NID: até 6 meses; demais: conforme políticas do Google',
  },
  {
    name: 'Google Analytics 4 — _ga / _ga_<id> / _gid / _gat',
    provider: 'Google Analytics 4 (Google LLC)',
    category: 'Desempenho e Análise',
    purpose: 'Métricas agregadas de uso do portal (páginas visitadas, origem aproximada, dispositivo e Web Vitals) para melhorar as calculadoras. Só é carregado após o aceite de "Desempenho e Análise" — sem aceite, o script gtag.js nem é baixado.',
    retention: 'Conforme políticas do Google',
  },
  {
    name: 'Google Tag Manager — gtm.js (sem cookies próprios)',
    provider: 'Google LLC',
    category: 'Desempenho e Análise',
    purpose: 'Gerencia as tags de medição do portal (inclui o Google Analytics 4). Só é carregado após o aceite de "Desempenho e Análise"; não define cookies próprios de rastreamento — as tags que ele dispara seguem esta política.',
    retention: 'Sessão',
  },
  {
    name: 'Telemetria Vercel Analytics & Speed Insights',
    provider: 'Vercel Inc.',
    category: 'Desempenho e Análise',
    purpose: 'Coleta métricas técnicas agregadas de velocidade e Web Vitals sem cookies invasivos ou identificação pessoal. Respeita o bloqueio na Central de Cookies.',
    retention: 'Sessão / Dados agregados anônimos',
  },
  {
    name: 'Consulta pública IBGE (servicodados.ibge.gov.br)',
    provider: 'IBGE (API Pública Oficial)',
    category: 'Funcional (Sem Cookies)',
    purpose: 'Requisição direta de leitura para listar os 5.570 municípios brasileiros por UF na tela de Feriados. Nenhum dado pessoal do visitante é enviado.',
    retention: 'Cache temporário em memória durante a sessão',
  },
];

const CookiesPolicyView: React.FC = () => {
  const [clearedCount, setClearedCount] = useState<number | null>(null);

  const handleClearData = () => {
    setClearedCount(clearAllLocalUserData());
  };

  return (
    <div className="w-full max-w-4xl mx-auto pb-24 animate-fade-in-up">
      <Helmet>
        <title>{`Política de Cookies | Calculadora Salário BR ${ACTIVE_YEAR}`}</title>
        <meta
          name="description"
          content={`Política de Cookies do Calculadora Salário BR ${ACTIVE_YEAR}: Consent Mode v2, localStorage, preferências e conformidade com a LGPD.`}
        />
        <link rel="canonical" href={`${CANONICAL_ORIGIN}/politica-de-cookies`} />
      </Helmet>

      <header className="mb-10 md:mb-14">
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Política de <span className="text-blue-600">Cookies</span>
        </h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-2xl">
          Transparência absoluta sobre cookies, armazenamento local (<code>localStorage</code>), Google Consent Mode v2 e controles granulares em conformidade com a LGPD e o Guia Orientativo da ANPD.
        </p>
      </header>

      <div className="glass-card p-6 sm:p-8 md:p-12 rounded-[2.5rem] border-none shadow-2xl relative">
        <div className="prose prose-slate prose-lg max-w-none text-slate-600">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-8">
            <span className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em]">
              Última atualização: 09 de dezembro de 2026 • Vigência {ACTIVE_YEAR} • Versão 2026.5
            </span>
            <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full font-black uppercase tracking-wider">
              LGPD + ANPD + Google Consent Mode v2
            </span>
          </div>

          <div className="bg-blue-50/70 p-6 sm:p-8 rounded-[2rem] border border-blue-100 not-prose mb-10">
            <div className="flex items-start gap-3 mb-4">
              <Cookie className="text-blue-600 shrink-0 mt-1" size={22} />
              <div>
                <h2 className="font-black text-blue-950 text-lg">Gerencie ou Revogue Suas Preferências Agora</h2>
                <p className="text-sm text-blue-900/80 mt-1 leading-relaxed">
                  Conforme o Guia da ANPD, o consentimento pode ser ajustado por categoria ou revogado com a mesma facilidade com que foi concedido, sem prejuízo de acesso a todas as calculadoras gratuitas.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={openCookiePreferencesModal}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <SlidersHorizontal size={15} />
                Gerenciar Preferências de Cookies
              </button>
              <button
                type="button"
                onClick={handleClearData}
                className="px-5 py-2.5 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-black inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Trash2 size={15} />
                Apagar Dados Locais Deste Dispositivo
              </button>
            </div>
            {clearedCount !== null && (
              <p className="mt-3 text-xs font-bold text-emerald-700 inline-flex items-center gap-1.5">
                <Check size={14} />
                {clearedCount > 0
                  ? `${clearedCount} chave(s) de preferência/histórico removida(s) do seu navegador.`
                  : 'Nenhum dado local opcional estava armazenado neste navegador.'}
              </p>
            )}
          </div>

          <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">
            1. Diferença entre Cookies HTTP e Armazenamento Local (localStorage)
          </h2>
          <p>
            <strong>Cookies HTTP</strong> são pequenos arquivos de texto armazenados pelo navegador e lidos em requisições web (como controles de sessão ou mensuração de anúncios autorizados). Já o{' '}
            <strong>localStorage</strong> é uma área estritamente local no dispositivo do usuário cujos dados <strong>não trafegam automaticamente em cabeçalhos HTTP</strong> para nossos servidores. No Calculadora Salário BR, valores digitados nas calculadoras (salário, peso, consumo de energia/água, senhas) jamais são gravados em cookies HTTP. O último salário bruto e o histórico de até 5 simulações são salvos apenas no armazenamento local (localStorage) do seu dispositivo, conforme a Seção 3 desta política.
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            2. Categorias de Consentimento e Google Consent Mode v2
          </h2>
          <p>
            Nossa Central de Privacidade implementa integralmente os 4 parâmetros oficiais do <strong>Google Consent Mode v2</strong> antes mesmo do carregamento do script de anúncios:
          </p>
          <ul>
            <li>
              <strong>Estritamente Necessários:</strong> indispensáveis para registrar sua preferência de consentimento e manter a segurança básica da navegação. Não realizam rastreamento publicitário nem exigem consentimento opcional (Art. 7º, V e IX, LGPD).
            </li>
            <li>
              <strong>Desempenho e Análise (<code>analytics_storage</code> — Google Analytics 4, Google Tag Manager e Vercel Analytics &amp; Speed Insights):</strong> fornecem métricas agregadas de uso (páginas visitadas, origem aproximada, dispositivo) e de velocidade (Web Vitals) e estabilidade de todas as calculadoras. O Google Analytics 4 (gtag.js) e o Google Tag Manager (gtm.js) só são carregados após o aceite desta categoria — sem aceite, nenhum dos dois scripts é baixado. Se recusados, permanecem desativados.
            </li>
            <li>
              <strong>Publicidade e Mensuração (<code>ad_storage</code> e <code>ad_user_data</code> — Google AdSense):</strong> viabilizam a exibição gratuita do portal combatendo fraude/cliques inválidos e controlando limite de frequência de anúncios. Quando recusados, enviamos sinal <code>denied</code> e ativamos a redação de dados (<code>ads_data_redaction: true</code>).
            </li>
            <li>
              <strong>Personalização de Anúncios (<code>ad_personalization</code>):</strong> define se o Google pode adaptar anúncios com base em interesses. Quando desativada, apenas publicidade não personalizada ou contextual básica é elegível.
            </li>
          </ul>
          <p className="mt-3">
            Você pode fechar o aviso de cookies pelo botão X sem fazer uma escolha: nesse caso nenhum cookie não
            essencial é ativado e você poderá escolher depois pelo link 'Gerenciar Preferências de Cookies' no rodapé.
            Fechar o aviso não é o mesmo que recusar — é apenas adiar a escolha; o aviso reaparece na próxima visita.
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            3. Inventário Completo de Cookies e Tecnologias Locais
          </h2>
          <div className="not-prose overflow-x-auto rounded-2xl border border-slate-200 my-6">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-100 text-slate-800 border-b border-slate-200">
                  <th className="p-3.5 font-black">Identificador / Tecnologia</th>
                  <th className="p-3.5 font-black">Fornecedor</th>
                  <th className="p-3.5 font-black">Categoria</th>
                  <th className="p-3.5 font-black">Finalidade</th>
                  <th className="p-3.5 font-black">Retenção</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {COOKIES_INVENTORY.map((item) => (
                  <tr key={item.name} className="align-top hover:bg-slate-50/70">
                    <td className="p-3.5 font-bold text-slate-900 whitespace-nowrap">{item.name}</td>
                    <td className="p-3.5 text-slate-600">{item.provider}</td>
                    <td className="p-3.5 font-semibold text-blue-700 whitespace-nowrap">{item.category}</td>
                    <td className="p-3.5 text-slate-600 leading-relaxed">{item.purpose}</td>
                    <td className="p-3.5 text-slate-500">{item.retention}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            4. Como Gerenciar ou Bloquear Cookies por Navegador e no Google
          </h2>
          <p>
            Além do botão <em>Gerenciar Preferências de Cookies</em> acima (e do link permanente no rodapé), você pode bloquear, apagar ou configurar alertas sobre cookies diretamente no seu navegador:
          </p>
          <ul>
            <li><strong>Google Chrome / Android:</strong> Configurações → Privacidade e segurança → Cookies de terceiros / Limpar dados de navegação.</li>
            <li><strong>Microsoft Edge:</strong> Configurações → Cookies e permissões de site → Gerenciar e excluir cookies.</li>
            <li><strong>Apple Safari (iPhone / Mac):</strong> Ajustes / Preferências → Safari → Privacidade e Segurança (Bloquear todos os cookies).</li>
            <li><strong>Mozilla Firefox:</strong> Configurações → Privacidade e Segurança → Cookies e dados de sites.</li>
          </ul>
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
            . Você pode desativar a publicidade personalizada nas Configurações de Anúncios do Google, indicadas abaixo.
          </p>
          <p className="mt-3">
            Para gerenciar preferências de anúncios em toda a internet, utilize os portais oficiais:{' '}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 font-bold hover:underline"
            >
              Configurações de Anúncios do Google
            </a>
            ,{' '}
            <a
              href="https://policies.google.com/technologies/cookies"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 font-bold hover:underline"
            >
              Como o Google utiliza cookies
            </a>{' '}
            e{' '}
            <a
              href="https://optout.aboutads.info"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 font-bold hover:underline"
            >
              Digital Advertising Alliance (YourAdChoices)
            </a>
            .
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            5. Alterações desta Política de Cookies
          </h2>
          <p>
            Esta Política de Cookies pode ser atualizada periodicamente. As alterações serão publicadas nesta página, com a respectiva data de revisão no cabeçalho, e passarão a vigorar 15 (quinze) dias após a publicação, salvo quando exigidas por lei ou por determinação de autoridade competente, hipótese em que vigorarão imediatamente.
          </p>
          <p>
            <strong>Versão vigente desta política: 2026.5</strong> (09 de dezembro de 2026 — entrada do Google Analytics 4 e do Google Tag Manager na categoria "Desempenho e Análise"). Quando a política muda de forma material — novo fornecedor, nova finalidade ou mudança de retenção — a versão aumenta e os consentimentos dados em versões anteriores deixam de valer: o aviso de cookies reaparece e nada não-essencial é ativado até você consentir novamente na versão vigente.
          </p>

          <div className="mt-10 p-6 rounded-2xl bg-slate-50 border border-slate-200 not-prose flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="text-emerald-600 shrink-0 mt-0.5" size={20} />
              <div className="text-xs text-slate-600 leading-relaxed">
                <p className="font-black text-slate-800 text-sm">Dúvidas, revogação ou requisições LGPD?</p>
                <p className="mt-1">
                  Leia também nossa{' '}
                  <Link to="/politica-privacidade" className="text-blue-600 font-bold underline">
                    Política de Privacidade
                  </Link>{' '}
                  e os{' '}
                  <Link to="/termos" className="text-blue-600 font-bold underline">
                    Termos de Uso e Isenções
                  </Link>{' '}
                  ou escreva para{' '}
                  <a href="mailto:jtsatiro@hotmail.com" className="text-blue-600 font-bold underline">
                    jtsatiro@hotmail.com
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookiesPolicyView;
