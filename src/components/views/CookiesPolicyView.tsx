import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Check, Cookie, ShieldCheck, SlidersHorizontal, Trash2 } from 'lucide-react';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { clearAllLocalUserData, openCookiePreferencesModal } from '../../utils/cookieConsent';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';

const COOKIES_INVENTORY = [
  {
    name: 'cookie_consent_2026_v3',
    provider: 'Calculadora Salário BR (Próprio)',
    category: 'Estritamente Necessário',
    purpose: 'Armazena sua escolha granular de privacidade (analytics, publicidade, personalização), versão da política e data/hora do consentimento.',
    retention: '12 meses ou até alteração/limpeza pelo usuário',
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
    retention: 'Conforme políticas do Google (até 13 meses)',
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
        <title>{`Política de Cookies - Calculadora Salário ${ACTIVE_YEAR}`}</title>
        <meta
          name="description"
          content={`Política de Cookies completa do Calculadora Salário BR ${ACTIVE_YEAR}. Inventário de cookies, Google Consent Mode v2, armazenamento local e controle LGPD/ANPD.`}
        />
        <link rel="canonical" href={`${CANONICAL_ORIGIN}/politica-de-cookies`} />
      </Helmet>

      <header className="mb-10 md:mb-14">
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Política de <span className="text-blue-600">Cookies</span>
        </h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-2xl">
          Transparência total sobre cookies, armazenamento local e controles de consentimento em conformidade com a LGPD e o Guia da ANPD.
        </p>
      </header>

      <div className="glass-card p-6 sm:p-8 md:p-12 rounded-[2.5rem] border-none shadow-2xl relative">
        <div className="prose prose-slate prose-lg max-w-none text-slate-600">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-8">
            <span className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em]">
              Última atualização: 02 de dezembro de 2026 • Vigência {ACTIVE_YEAR}
            </span>
            <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full font-black uppercase tracking-wider">
              LGPD + Google Consent Mode v2
            </span>
          </div>

          <div className="bg-blue-50/70 p-6 sm:p-8 rounded-[2rem] border border-blue-100 not-prose mb-10">
            <div className="flex items-start gap-3 mb-4">
              <Cookie className="text-blue-600 shrink-0 mt-1" size={22} />
              <div>
                <h2 className="font-black text-blue-950 text-lg">Gerencie suas Preferências Agora</h2>
                <p className="text-sm text-blue-900/80 mt-1 leading-relaxed">
                  Você pode revisar, personalizar ou revogar seu consentimento a qualquer momento, bem como apagar os dados salvos localmente no seu navegador.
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
            1. O que são Cookies e Armazenamento Local (localStorage)?
          </h2>
          <p>
            <strong>Cookies</strong> são pequenos arquivos de texto gravados pelo navegador durante a navegação. Já o{' '}
            <strong>localStorage</strong> é uma área de armazenamento local do próprio navegador usada exclusivamente no seu dispositivo. No Calculadora Salário BR, utilizamos o armazenamento local para lembrar suas preferências de privacidade e cálculos recentes sem enviar seus dados salariais a nenhum servidor.
          </p>

          <h2 className="text-2xl font-black text-slate-800 mb-4 mt-10 tracking-tight">
            2. Categorias que Utilizamos
          </h2>
          <ul>
            <li>
              <strong>Estritamente Necessários:</strong> indispensáveis para registrar sua escolha de privacidade e garantir a integridade básica da navegação. Não podem ser desativados nos controles do banner, mas não realizam rastreamento publicitário.
            </li>
            <li>
              <strong>Desempenho e Análise (Vercel Analytics &amp; Speed Insights):</strong> fornecem estatísticas agregadas de tempo de carregamento e estabilidade das 54+ calculadoras. Podem ser desativados livremente.
            </li>
            <li>
              <strong>Publicidade e Mensuração (Google AdSense):</strong> permitem a exibição de anúncios que financiam o acesso gratuito ao portal. Caso você recuse, ativamos o modo restrito com redação de dados (<code>ads_data_redaction</code>) via Google Consent Mode v2.
            </li>
            <li>
              <strong>Personalização de Anúncios:</strong> controla se o Google pode usar sinais de contexto/interesses para personalizar anúncios. Quando desativada, apenas anúncios não personalizados são elegíveis.
            </li>
          </ul>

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
            4. Como Bloquear Cookies Diretamente no Navegador ou no Google
          </h2>
          <p>
            Além da nossa Central de Preferências, você pode bloquear, limpar ou receber alertas sobre cookies diretamente nas configurações do seu navegador (Google Chrome, Microsoft Edge, Mozilla Firefox ou Apple Safari). Observe que o bloqueio total de armazenamento local pode impedir que o site lembre suas preferências de consentimento entre visitas.
          </p>
          <p className="mt-3">
            Para controlar anúncios personalizados do Google ou de terceiros em toda a web, acesse:{' '}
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
            ou{' '}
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

          <div className="mt-10 p-6 rounded-2xl bg-slate-50 border border-slate-200 not-prose flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="text-emerald-600 shrink-0 mt-0.5" size={20} />
              <div className="text-xs text-slate-600 leading-relaxed">
                <p className="font-black text-slate-800 text-sm">Dúvidas ou requisições LGPD?</p>
                <p className="mt-1">
                  Leia também nossa{' '}
                  <Link to="/politica-privacidade" className="text-blue-600 font-bold underline">
                    Política de Privacidade
                  </Link>{' '}
                  e os{' '}
                  <Link to="/termos" className="text-blue-600 font-bold underline">
                    Termos de Uso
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
