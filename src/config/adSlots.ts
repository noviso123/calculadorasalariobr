/**
 * Configuração centralizada de blocos do Google AdSense por posição.
 *
 * PROBLEMA ATUAL (P1-3) — mesmo slot nos 4 placements:
 * Hoje, sem nenhuma variável de ambiente configurada, os 4 placements
 * abaixo usam o mesmo bloco (DEFAULT_AD_SLOT = '7977197949'). Assim, até
 * 4 <AdUnit> com o mesmo `data-ad-slot` podem coexistir numa mesma página
 * (ex.: inContent em App.tsx + inArticle em SEOContent.tsx + sidebar e
 * footer em Layout.tsx). Isso impede medir RPM/CTR por posição e pode
 * limitar o preenchimento/otimização de cada formato.
 *
 * O QUE O USUÁRIO PRECISA FAZER NO PAINEL DO ADSENSE:
 * Criar 4 blocos de anúncio distintos — um para cada placement — e anotar
 * o ID numérico de cada bloco (o `data-ad-slot` de cada um). Não reutilize
 * o mesmo bloco em mais de um placement. Os nomes sugeridos abaixo são
 * apenas para identificar cada bloco no painel; o nome não precisa ser
 * exatamente este, mas o ID de cada bloco precisa ser diferente.
 *
 *   1. inContent — bloco "In-Content / Calculadora" (usado em App.tsx e
 *      em Seasonal2027View.tsx, após o conteúdo da calculadora).
 *      Variável: VITE_ADSENSE_SLOT_IN_CONTENT
 *      Exemplo: VITE_ADSENSE_SLOT_IN_CONTENT=SUBSTITUIR_PELO_ID_DO_BLOCO_IN_CONTENT
 *
 *   2. inArticle — bloco "In-Article / Texto" (usado em SEOContent.tsx,
 *      GuideArticleView.tsx e Print3DCostView.tsx, no meio do texto).
 *      Variável: VITE_ADSENSE_SLOT_IN_ARTICLE
 *      Exemplo: VITE_ADSENSE_SLOT_IN_ARTICLE=SUBSTITUIR_PELO_ID_DO_BLOCO_IN_ARTICLE
 *
 *   3. sidebar — bloco "Sidebar / Lateral" (usado em Layout.tsx, na
 *      barra lateral; só aparece em telas largas).
 *      Variável: VITE_ADSENSE_SLOT_SIDEBAR
 *      Exemplo: VITE_ADSENSE_SLOT_SIDEBAR=SUBSTITUIR_PELO_ID_DO_BLOCO_SIDEBAR
 *
 *   4. footer — bloco "Footer / Rodapé" (usado em Layout.tsx, no rodapé).
 *      Variável: VITE_ADSENSE_SLOT_FOOTER
 *      Exemplo: VITE_ADSENSE_SLOT_FOOTER=SUBSTITUIR_PELO_ID_DO_BLOCO_FOOTER
 *
 * COMO CONFIGURAR (sem alterar este arquivo):
 * 1. No painel do AdSense, crie os 4 blocos acima e copie o ID de cada um.
 * 2. No arquivo `.env` (produção/Vercel) ou `.env.local` (desenvolvimento),
 *    defina as 4 variáveis com os IDs reais, substituindo cada placeholder
 *    SUBSTITUIR_PELO_ID_DO_BLOCO_* pelo ID numérico do bloco correspondente.
 *    Não invente IDs: use somente os IDs mostrados no painel do AdSense.
 * 3. Faça o deploy novamente para as variáveis valerem em produção
 *    (variáveis VITE_* são embutidas no build; trocar o `.env` sem novo
 *    build não altera o site já publicado).
 * 4. Confira no site publicado se cada posição exibe um `data-ad-slot`
 *    diferente (inspecionar o elemento `<ins class="adsbygoogle">`).
 *
 * FALLBACK (comportamento atual, mantido de propósito):
 * Enquanto alguma variável não estiver definida, aquele placement continua
 * usando DEFAULT_AD_SLOT ('7977197949') — ou seja, nada quebra e nenhum
 * placement some. O fallback só deixa de ser usado quando o ID real do
 * bloco daquele placement for configurado. Não é preciso criar os 4 blocos
 * de uma vez: cada variável configurada já separa aquele placement dos
 * demais. Nenhum bloco é criado aqui — a criação é manual, no painel do
 * AdSense, pois não há acesso a ele a partir deste repositório.
 */
const DEFAULT_AD_SLOT = '7977197949';

export const ADSENSE_SLOTS = {
  inContent: import.meta.env.VITE_ADSENSE_SLOT_IN_CONTENT || DEFAULT_AD_SLOT,
  inArticle: import.meta.env.VITE_ADSENSE_SLOT_IN_ARTICLE || DEFAULT_AD_SLOT,
  sidebar: import.meta.env.VITE_ADSENSE_SLOT_SIDEBAR || DEFAULT_AD_SLOT,
  footer: import.meta.env.VITE_ADSENSE_SLOT_FOOTER || DEFAULT_AD_SLOT,
} as const;
