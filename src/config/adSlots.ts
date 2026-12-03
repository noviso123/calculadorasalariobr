/**
 * Configuração centralizada de blocos do Google AdSense por posição.
 * Permite medir RPM/CTR separadamente assim que blocos dedicados forem criados
 * no painel do AdSense (ou configurados via variáveis VITE_ADSENSE_SLOT_*).
 */
const DEFAULT_AD_SLOT = '7977197949';

export const ADSENSE_SLOTS = {
  inContent: import.meta.env.VITE_ADSENSE_SLOT_IN_CONTENT || DEFAULT_AD_SLOT,
  inArticle: import.meta.env.VITE_ADSENSE_SLOT_IN_ARTICLE || DEFAULT_AD_SLOT,
  sidebar: import.meta.env.VITE_ADSENSE_SLOT_SIDEBAR || DEFAULT_AD_SLOT,
  footer: import.meta.env.VITE_ADSENSE_SLOT_FOOTER || DEFAULT_AD_SLOT,
} as const;
