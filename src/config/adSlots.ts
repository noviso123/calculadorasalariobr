/**
 * Configuração centralizada de blocos do Google AdSense por posição.
 *
 * Blocos reais criados no painel do AdSense em 04/12/2026 (editor
 * pub-9013233807727287), todos Display responsivo:
 *
 *   1. inContent — "Calculadora - Topo" (7977197949), usado em App.tsx e
 *      em Seasonal2027View.tsx, após o conteúdo da calculadora.
 *   2. inArticle — "Calculadora - In Article" (6915836988), usado em
 *      SEOContent.tsx, GuideArticleView.tsx e Print3DCostView.tsx.
 *   3. sidebar — "Calculadora - Sidebar" (1803111107), usado em
 *      Layout.tsx, na barra lateral (só em telas largas).
 *   4. footer — "Calculadora - Footer" (6863866095), usado em Layout.tsx.
 *
 * Cada placement pode ser sobrescrito por variável de ambiente
 * (VITE_ADSENSE_SLOT_IN_CONTENT, VITE_ADSENSE_SLOT_IN_ARTICLE,
 * VITE_ADSENSE_SLOT_SIDEBAR, VITE_ADSENSE_SLOT_FOOTER). Sem a variável,
 * vale o ID real acima — nenhum placement compartilha mais o mesmo slot.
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
  inContent: import.meta.env.VITE_ADSENSE_SLOT_IN_CONTENT || DEFAULT_AD_SLOTS.inContent,
  inArticle: import.meta.env.VITE_ADSENSE_SLOT_IN_ARTICLE || DEFAULT_AD_SLOTS.inArticle,
  sidebar: import.meta.env.VITE_ADSENSE_SLOT_SIDEBAR || DEFAULT_AD_SLOTS.sidebar,
  footer: import.meta.env.VITE_ADSENSE_SLOT_FOOTER || DEFAULT_AD_SLOTS.footer,
} as const;
