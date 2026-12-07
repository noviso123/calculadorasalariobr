/**
 * Configuração centralizada de blocos do Google AdSense por posição.
 *
 * Blocos reais criados no painel do AdSense em 04/12/2026 (editor
 * pub-9013233807727287), todos Display responsivo:
 *
 *   1. inContent — "Calculadora - Topo" (7977197949), usado em App.tsx
 *      (M1, após o resultado) e nas 5 views de calculadora
 *      (SalaryView, VacationView, ThirteenthView, TerminationView,
 *      IrpfView) como anúncio de estado vazio — o MESMO elemento, em
 *      posições mutuamente exclusivas (nunca 2 <ins> por página).
 *   2. inArticle — "Calculadora - In Article" (6915836988), usado em
 *      SEOContent.tsx, GuideArticleView.tsx e GuidesIndexView.tsx.
 *   3. sidebar — "Calculadora - Sidebar" (1803111107), usado em
 *      Layout.tsx, na barra lateral (só em telas largas).
 *   4. footer — "Calculadora - Footer" (6863866095), usado em Layout.tsx.
 *
 * Os IDs acima são usados diretamente, sem leitura de variável de
 * ambiente: em 04/12/2026 verificou-se que as variáveis
 * VITE_ADSENSE_SLOT_* configuradas na Vercel estavam todas com o valor
 * antigo (7977197949), sobrescrevendo os novos blocos mesmo com o código
 * atualizado. Para trocar um bloco, edite o ID neste arquivo e faça o
 * deploy — não use variáveis de ambiente para os slots.
 * Confira no site publicado se cada posição exibe um `data-ad-slot`
 * diferente (inspecionar o elemento `<ins class="adsbygoogle">`).
 */
/** Versão da configuração de slots — mude ao alterar os blocos, para forçar novo hash do bundle. */
export const ADSENSE_SLOTS_VERSION = '2026-12-04-v2';

const DEFAULT_AD_SLOTS = {
  inContent: '7977197949',
  inArticle: '6915836988',
  sidebar: '1803111107',
  footer: '6863866095',
} as const;

export const ADSENSE_SLOTS = {
  inContent: DEFAULT_AD_SLOTS.inContent,
  inArticle: DEFAULT_AD_SLOTS.inArticle,
  sidebar: DEFAULT_AD_SLOTS.sidebar,
  footer: DEFAULT_AD_SLOTS.footer,
} as const;
