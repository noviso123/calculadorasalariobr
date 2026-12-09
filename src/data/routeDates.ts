/**
 * Datas de revisão por rota — Leva 2, itens 1–2 (auditoria massiva 08/12/2026, §7).
 *
 * Semântica de `updatedAt`: data da última revisão e conferência do conteúdo
 * da página (não necessariamente a data da última edição de código).
 * - Páginas cujos parâmetros vêm do registro central
 *   (`src/config/taxParametersRegistry.ts`): usam o `checkedAt` do registro
 *   (`2026-12-03`), ou seja, a data em que os valores oficiais de 2026
 *   (ou as projeções de 2027) foram conferidos pela última vez.
 * - Demais páginas: `2026-12-08`, data desta revisão Leva 2 — exceto as
 *   3 rotas de documentos (`/termos`, `/politica-privacidade`,
 *   `/politica-de-cookies`), revisadas em `2026-12-09` (divulgação GA/GTM
 *   em Privacidade/Cookies e canônico da migração no §8 dos Termos).
 *
 * Cobertura: as 91 rotas de `routes.txt` SEM data própria. Os 20 guias
 * (`/guia/*`) NÃO entram aqui: cada um já exibe "Atualizado em" e emite
 * `dateModified` no Article JSON-LD de `GuideArticleView` (a partir de
 * `guideArticles.ts`), e duplicar a data seria regressão.
 *
 * Uso:
 * - `SEOContent` exibe "Atualizado em DD/MM/AAAA" no rodapé de metodologia
 *   das 85 rotas de calculadora (todas as rotas de `CalculatorPage`).
 * - `Layout` emite o WebPage JSON-LD com `dateModified` para as 91 rotas e
 *   exibe a data visível no rodapé global só nas 6 rotas que NÃO renderizam
 *   `SEOContent` (`ROUTES_WITH_LAYOUT_FOOTER_DATE`).
 */

import { REGISTRY_2026, REGISTRY_2027 } from '../config/taxParametersRegistry';
import { CANONICAL_ORIGIN } from '../utils/siteUrl';

/** Data desta revisão Leva 2 (08/12/2026), usada nas rotas sem `checkedAt` no registry. */
export const LEVA2_REVIEW_DATE = '2026-12-08';

/** Data da revisão dos documentos do portal (09/12/2026): GA/GTM em Privacidade/Cookies, canônico da migração no §8 dos Termos. */
export const DOCS_REVIEW_DATE = '2026-12-09';

export interface RouteDate {
  /** Data ISO (AAAA-MM-DD) da última revisão/conferência do conteúdo. */
  updatedAt: string;
  /** Rótulo curto da fonte principal dos valores da página. */
  source: string;
}

const tax = (checkedAt: string, source: string): RouteDate => ({ updatedAt: checkedAt, source });
const reviewed = (source: string): RouteDate => ({ updatedAt: LEVA2_REVIEW_DATE, source });
const reviewedOn = (updatedAt: string, source: string): RouteDate => ({ updatedAt, source });

/** As 91 rotas sem data própria (111 de `routes.txt` menos os 20 guias). */
export const ROUTE_DATES: Record<string, RouteDate> = {
  // --- Parâmetros do registry: checkedAt 2026-12-03 (36 rotas) ---
  '/': tax(REGISTRY_2026.inssTable.checkedAt, 'Portaria MPS/MF nº 13/2026 e Lei nº 15.270/2025'),
  '/ferias': tax(REGISTRY_2026.inssTable.checkedAt, 'CLT (Decreto-lei nº 5.452/1943)'),
  '/decimo-terceiro': tax(REGISTRY_2026.inssTable.checkedAt, 'CLT e Lei nº 4.090/1962'),
  '/rescisao': tax(REGISTRY_2026.inssTable.checkedAt, 'CLT e Lei nº 12.506/2011'),
  '/horas-extras': tax(REGISTRY_2026.inssTable.checkedAt, 'CLT, Art. 59 e Art. 73'),
  '/seguro-desemprego': tax(
    REGISTRY_2026.unemploymentTable.checkedAt,
    'MTE / CODEFAT — tabela vigente desde 11/01/2026',
  ),
  '/fgts': tax(REGISTRY_2026.fgtsRules.checkedAt, 'Lei nº 8.036/1990 e Lei nº 13.932/2019'),
  '/pis-pasep': tax(REGISTRY_2026.pisPasep.checkedAt, 'EC nº 135/2024 e Resolução CODEFAT'),
  '/consignado': tax(REGISTRY_2026.irRedutor.checkedAt, 'Lei nº 14.431/2022'),
  '/portabilidade-consignado': tax(
    REGISTRY_2026.irRedutor.checkedAt,
    'Resolução CMN/BACEN nº 4.292/2013',
  ),
  '/comparar': tax(REGISTRY_2026.meiDas.checkedAt, 'LC nº 123/2006 e Lei nº 15.270/2025'),
  '/irpf-simulador': tax(REGISTRY_2026.irRedutor.checkedAt, 'Lei nº 15.270/2025'),
  '/custo-funcionario': tax(REGISTRY_2026.simplesNacional.checkedAt, 'LC nº 123/2006 e CLT'),
  '/tabela-inss-irrf': tax(
    REGISTRY_2026.inssTable.checkedAt,
    'Portaria MPS/MF nº 13/2026 e Lei nº 15.270/2025',
  ),
  '/adicional-noturno-insalubridade': tax(
    REGISTRY_2026.minimumWage.checkedAt,
    'CLT, Art. 73 e Art. 193',
  ),
  '/aposentadoria': tax(REGISTRY_2026.inssTable.checkedAt, 'INSS e Lei nº 8.213/1991'),
  '/aviso-previo': tax(REGISTRY_2026.inssTable.checkedAt, 'CLT e Lei nº 12.506/2011'),
  '/calendario-trabalhista': tax(REGISTRY_2026.minimumWage.checkedAt, 'MTE e calendário oficial 2026'),
  '/inss-autonomo-mei': tax(
    REGISTRY_2026.meiDas.checkedAt,
    'Decreto nº 12.797/2025 e LC nº 123/2006',
  ),
  '/pensao-alimenticia': tax(REGISTRY_2026.irpfTable.checkedAt, 'CLT e decisão judicial'),
  '/reajuste-salarial': tax(REGISTRY_2026.minimumWage.checkedAt, 'INPC/IBGE e convenção coletiva'),
  '/salario-anual': tax(REGISTRY_2026.inssTable.checkedAt, 'CLT e Portaria MPS/MF nº 13/2026'),
  '/salario-bruto-reverso': tax(
    REGISTRY_2026.irRedutor.checkedAt,
    'Portaria MPS/MF nº 13/2026 e Lei nº 15.270/2025',
  ),
  '/salario-liquido-2027': tax(
    REGISTRY_2027.inssTable.checkedAt,
    'Projeção PLOA 2027 — INPC estimado de 5,40%',
  ),
  '/salario-liquido/2000': tax(
    REGISTRY_2026.inssTable.checkedAt,
    'Portaria MPS/MF nº 13/2026 e Lei nº 15.270/2025',
  ),
  '/salario-liquido/3000': tax(
    REGISTRY_2026.inssTable.checkedAt,
    'Portaria MPS/MF nº 13/2026 e Lei nº 15.270/2025',
  ),
  '/salario-liquido/5000': tax(
    REGISTRY_2026.inssTable.checkedAt,
    'Portaria MPS/MF nº 13/2026 e Lei nº 15.270/2025',
  ),
  '/salario-liquido/10000': tax(
    REGISTRY_2026.inssTable.checkedAt,
    'Portaria MPS/MF nº 13/2026 e Lei nº 15.270/2025',
  ),
  '/salario-minimo': tax(REGISTRY_2026.minimumWage.checkedAt, 'Decreto nº 12.797/2025'),
  '/salario-minimo-2027': tax(
    REGISTRY_2027.minimumWage.checkedAt,
    'PLOA 2027 (projeção) — aguarda decreto',
  ),
  '/salario-por-hora': tax(REGISTRY_2026.minimumWage.checkedAt, 'CLT e Decreto nº 12.797/2025'),
  '/tabela-inss-2027': tax(
    REGISTRY_2027.inssTable.checkedAt,
    'Projeção INPC 5,40% — aguarda portaria MPS/MF',
  ),
  '/trocar-emprego': tax(REGISTRY_2026.inssTable.checkedAt, 'CLT e Lei nº 15.270/2025'),
  '/escala-6x1': tax(REGISTRY_2026.minimumWage.checkedAt, 'CLT'),
  '/horas-trabalhadas': tax(REGISTRY_2026.minimumWage.checkedAt, 'CLT'),
  '/vale-refeicao-diario': tax(REGISTRY_2026.minimumWage.checkedAt, 'CLT e PAT'),

  // --- Revisão editorial Leva 2: 2026-12-08 (49 rotas) ---
  '/alcool-ou-gasolina': reviewed('Tabela FIPE e regra dos 70%'),
  '/ar-condicionado': reviewed('Procel e tabelas de BTUs'),
  '/calculadora-agua': reviewed('OMS e diretrizes de hidratação'),
  '/calculadora-calorias': reviewed('Equação de Mifflin-St Jeor'),
  '/calculadora-desconto': reviewed('Matemática comercial'),
  '/calculadora-idade': reviewed('Calendário gregoriano'),
  '/calculadora-imc': reviewed('OMS e critério de Lipschitz'),
  '/calculadora-normal': reviewed('Padrões de cálculo'),
  '/cashback': reviewed('Regras dos programas de cashback'),
  '/como-ganhar-dinheiro-2027': reviewed('Revisão editorial do portal'),
  '/como-ganhar-dinheiro-na-internet': reviewed('Revisão editorial do portal'),
  '/como-ganhar-renda-extra': reviewed('Revisão editorial do portal'),
  '/consumo-agua': reviewed('Tarifas de saneamento estaduais'),
  '/consumo-energia': reviewed('ANEEL e bandeiras tarifárias'),
  '/contato': reviewed('Documentos do portal'),
  '/conversor-juros': reviewed('BACEN e matemática financeira'),
  '/conversor-medidas': reviewed('Padrões métricos e imperiais'),
  '/conversor-moedas': reviewed('Cotações de mercado e IOF'),
  '/conversor-texto': reviewed('Padrões de formatação de texto'),
  '/correcao-ipca': reviewed('IBGE (IPCA)'),
  '/custo-impressao-3d': reviewed('Revisão editorial do portal'),
  '/dia-da-semana': reviewed('Calendário gregoriano'),
  '/dias-entre-datas': reviewed('Calendário gregoriano'),
  '/feriados-nacionais': reviewed('Leis nº 662/1949, nº 9.093/1995 e nº 14.759/2023'),
  '/financiamento-imobiliario': reviewed('SFH e BACEN'),
  '/financiamento-price-sac': reviewed('BACEN e matemática financeira (Price/SAC)'),
  '/financiamento-veiculo': reviewed('Tabela FIPE e BACEN'),
  '/ganhos-youtube-tiktok': reviewed('Lei nº 15.270/2025 e Simples Nacional'),
  '/gerador-senhas': reviewed('Padrões de segurança (entropia)'),
  '/guias': reviewed('Guias do portal'),
  '/juros-compostos': reviewed('BACEN e matemática financeira'),
  '/juros-simples': reviewed('BACEN e matemática financeira'),
  '/lucro-motorista-app': reviewed('Revisão editorial do portal'),
  '/melhores-cartoes-credito': reviewed('Revisão editorial do portal'),
  '/minha-casa-minha-vida': reviewed('Caixa e MCMV'),
  '/orcamento-pessoal': reviewed('Metodologia 50-30-20'),
  '/politica-de-cookies': reviewedOn(DOCS_REVIEW_DATE, 'Documentos do portal'),
  '/politica-privacidade': reviewedOn(DOCS_REVIEW_DATE, 'Documentos do portal'),
  '/porcentagem': reviewed('Matemática comercial'),
  '/preco-de-venda': reviewed('Matemática comercial'),
  '/regra-de-tres': reviewed('Matemática comercial'),
  '/rendimento-poupanca': reviewed('BACEN'),
  '/reserva-emergencia': reviewed('BACEN e metodologia de reserva'),
  '/salario-exterior-home-office': reviewed('Lei nº 15.270/2025 e Simples Nacional'),
  '/simulador-cdb-lci': reviewed('BACEN e Receita Federal'),
  '/simulador-ipva': reviewed('SEFAZ estaduais'),
  '/sobre': reviewed('Documentos do portal'),
  '/termos': reviewedOn(DOCS_REVIEW_DATE, 'Documentos do portal'),
  '/vista-ou-parcelado': reviewed('BACEN e matemática financeira'),

  // --- Leva 4 (08/12/2026): universo aposentadoria/pensionista + LOAS/BPC ---
  '/simulador-aposentadoria': reviewed('EC nº 103/2019 e gov.br/INSS'),
  '/salario-aposentado': reviewed('Lei nº 15.270/2025 e Lei nº 7.713/1988'),
  '/aposentadoria-privada': reviewed('Lei nº 11.053/2004'),
  '/consignado-aposentado': reviewed('Lei nº 10.820/2003 e gov.br/INSS'),
  '/pensao-por-morte': reviewed('EC nº 103/2019 e Lei nº 13.135/2015'),
  '/loas-bpc': reviewed('Lei nº 8.742/1993 (LOAS) e gov.br/INSS'),
};

/**
 * Rotas que NÃO renderizam `SEOContent` (não são `CalculatorPage` em
 * `App.tsx`) e, portanto, não ganham a data visível no rodapé de
 * metodologia: o `Layout` exibe a data delas no rodapé global. Os 20 guias
 * ficam fora daqui porque já exibem a própria data no `GuideArticleView`.
 */
export const ROUTES_WITH_LAYOUT_FOOTER_DATE: ReadonlySet<string> = new Set([
  '/guias',
  '/sobre',
  '/termos',
  '/contato',
  '/politica-privacidade',
  '/politica-de-cookies',
]);

export function getRouteDate(path: string): RouteDate | undefined {
  return ROUTE_DATES[path];
}

/** '2026-12-03' → '03/12/2026'. Retorna a entrada intacta se não for ISO válida. */
export function formatDateBR(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  return `${m[3]}/${m[2]}/${m[1]}`;
}

const PILLAR_ROUTES: Record<string, string> = {
  salary: '/',
  vacation: '/ferias',
  thirteenth: '/decimo-terceiro',
  termination: '/rescisao',
  overtime: '/horas-extras',
  unemployment: '/seguro-desemprego',
  fgts: '/fgts',
  pis: '/pis-pasep',
  consigned: '/consignado',
  consigned_portability: '/portabilidade-consignado',
  compare: '/comparar',
  irpf: '/irpf-simulador',
  employer_cost: '/custo-funcionario',
  tables: '/tabela-inss-irrf',
};

/**
 * Converte o `view` do `SEOContent`/`CalculatorPage` no path da rota.
 * Pilares usam o mapa acima; bandas salariais (`salario-liquido-2000`)
 * viram `/salario-liquido/2000`; as demais views já são o slug da rota.
 */
export function getRoutePathForView(view: string): string {
  if (PILLAR_ROUTES[view]) return PILLAR_ROUTES[view];
  const band = view.match(/^salario-liquido-(2000|3000|5000|10000)$/);
  if (band) return `/salario-liquido/${band[1]}`;
  return `/${view}`;
}

export function getRouteDateForView(view: string): RouteDate | undefined {
  return getRouteDate(getRoutePathForView(view));
}

/**
 * Rotas que já emitem seu próprio bloco WebPage JSON-LD na view
 * (`/tabela-inss-irrf`, `/feriados-nacionais`, `/calendario-trabalhista`).
 * O `Layout` NÃO emite um segundo bloco para elas (coordenador, pós-merge
 * Leva 2: antes havia 2 blocos WebPage nessas 3 páginas); em vez disso,
 * cada view inclui `dateModified` no seu próprio bloco.
 */
export const ROUTES_WITH_OWN_WEBPAGE = new Set([
  '/tabela-inss-irrf',
  '/feriados-nacionais',
  '/calendario-trabalhista',
]);

/**
 * Bloco WebPage JSON-LD com `dateModified` para a rota, ou `null` quando a
 * rota não tem data neste mapa (guias — já têm Article `dateModified` — e
 * 404) ou quando a view já emite seu próprio bloco WebPage
 * (`ROUTES_WITH_OWN_WEBPAGE`). O `Layout` é o emissor único deste bloco.
 */
export function buildRouteWebPageSchema(path: string): Record<string, string> | null {
  if (ROUTES_WITH_OWN_WEBPAGE.has(path)) return null;
  const entry = getRouteDate(path);
  if (!entry) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    url: path === '/' ? `${CANONICAL_ORIGIN}/` : `${CANONICAL_ORIGIN}${path}`,
    dateModified: entry.updatedAt,
  };
}
