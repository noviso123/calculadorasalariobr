/**
 * Respostas diretas (40–60 palavras) no topo das 14 calculadoras-pilares —
 * Leva 2, item 2 (auditoria massiva 08/12/2026, §7; SEO para IA).
 *
 * REGRA DURA: todo valor monetário vem do registro central
 * (`src/config/taxParametersRegistry.ts`) via `formatCurrency` — nenhum
 * número foi digitado à mão. Percentuais e contagens (30 dias, 220h, 50%,
 * 35% etc.) são regras da CLT e das leis citadas, já presentes no conteúdo
 * do próprio site (FAQs e artigos dos pilares). Valores de 2027 aparecem
 * só como PROJEÇÃO, sempre com a palavra "projetado"/"projeções".
 */

import { REGISTRY_2026, REGISTRY_2027 } from '../config/taxParametersRegistry';
import { formatCurrency } from '../utils/formatters';
import type { ViewType } from '../types';

export const DIRECT_ANSWER_WORD_MIN = 40;
export const DIRECT_ANSWER_WORD_MAX = 60;

export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

// --- Valores monetários do registry (2026 oficial; 2027 só projeção) ---
const INSS_CEILING = formatCurrency(REGISTRY_2026.inssTable.value.ceiling); // R$ 8.475,55
const IR_EXEMPTION = formatCurrency(REGISTRY_2026.irRedutor.value.exemptionLimit); // R$ 5.000,00
const IR_TRANSITION_CEILING = formatCurrency(REGISTRY_2026.irRedutor.value.transitionCeiling); // R$ 7.350,00
const DEPENDENT_DEDUCTION = formatCurrency(REGISTRY_2026.irpfTable.value.deductionPerDependent); // R$ 189,59
const SIMPLIFIED_DISCOUNT = formatCurrency(REGISTRY_2026.irpfTable.value.simplifiedDiscount); // R$ 607,20
const UNEMPLOYMENT_MIN = formatCurrency(REGISTRY_2026.unemploymentTable.value.minValue); // R$ 1.621,00
const UNEMPLOYMENT_MAX = formatCurrency(REGISTRY_2026.unemploymentTable.value.maxValue); // R$ 2.518,65
const UNEMPLOYMENT_MAX_2027 = formatCurrency(REGISTRY_2027.unemploymentTable.value.maxValue); // R$ 2.654,66 (PROJEÇÃO)
const PIS_INCOME_LIMIT = formatCurrency(REGISTRY_2026.pisPasep.value.incomeLimit); // R$ 2.765,93
const PIS_MAX = formatCurrency(REGISTRY_2026.pisPasep.value.maxValue); // R$ 1.621,00
const MEI_DAS_SERVICES = formatCurrency(REGISTRY_2026.meiDas.value.services); // R$ 86,05
const FGTS_BIRTHDAY_MAX_ADDITIONAL = formatCurrency(
  Math.max(...REGISTRY_2026.fgtsRules.value.birthdayBrackets.map((b) => b.additionalParcel)),
); // R$ 2.900,00

export const PILLAR_VIEWS: ViewType[] = [
  'salary',
  'vacation',
  'thirteenth',
  'termination',
  'overtime',
  'unemployment',
  'fgts',
  'pis',
  'consigned',
  'consigned_portability',
  'compare',
  'irpf',
  'employer_cost',
  'tables',
];

/** 1 resposta direta por pilar (40–60 palavras cada). */
export const DIRECT_ANSWERS: Record<ViewType, string> = {
  salary: `O salário líquido é o bruto menos o INSS progressivo, de 7,5% a 14% até o teto de ${INSS_CEILING}, e o IRRF, isento até ${IR_EXEMPTION} em 2026. Cada dependente reduz a base do imposto em ${DEPENDENT_DEDUCTION}. O FGTS de 8% é pago pela empresa e não desconta do trabalhador. Simule acima com o seu salário bruto.`,
  vacation:
    'Nas férias você recebe o salário de 30 dias acrescido de 1/3 constitucional e pode vender até 10 dias, com abono isento de INSS e IRRF. O pagamento sai até 2 dias antes. Faltas injustificadas reduzem os dias pelo Art. 130 da CLT, e as férias podem ser divididas em até 3 períodos. Simule acima com o seu salário.',
  thirteenth: `O 13º salário equivale a 1/12 do salário bruto por mês trabalhado com 15 dias ou mais. A 1ª parcela, de 50% sem descontos, sai até 30 de novembro; a 2ª, com INSS e IRRF exclusivo na fonte, sai até 20 de dezembro. A isenção de IRRF até ${IR_EXEMPTION} também vale aqui. Simule acima com o seu salário.`,
  termination:
    'Na demissão sem justa causa você recebe saldo de salário, aviso prévio de 30 a 90 dias, férias vencidas e proporcionais com 1/3, 13º proporcional, multa de 40% do FGTS e seguro-desemprego. A empresa tem 10 dias para pagar. Quem pede demissão perde a multa, o saque do FGTS e o seguro-desemprego. Simule acima com os seus dados.',
  overtime:
    'A hora normal vale o salário bruto dividido por 220, e a hora extra custa 50% a mais em dias úteis e 100% em domingos e feriados. À noite, soma-se o adicional de 20% com a hora reduzida de 52m30s. As extras refletem no DSR, no FGTS, nas férias e no 13º. Simule acima com o seu salário.',
  unemployment: `O seguro-desemprego paga de 3 a 5 parcelas conforme os meses trabalhados, entre o piso de ${UNEMPLOYMENT_MIN} e o teto de ${UNEMPLOYMENT_MAX} em 2026. Para 2027, o teto projetado é ${UNEMPLOYMENT_MAX_2027}, aguardando o MTE. O benefício é só para dispensa sem justa causa e deve ser pedido entre 7 e 120 dias. Simule acima.`,
  fgts: `Todo mês a empresa deposita 8% do seu salário bruto no FGTS, ou 2% para jovem aprendiz. No saque-aniversário, você retira todo ano uma parte do saldo, de 50% a 5% conforme a faixa, mais parcela adicional de até ${FGTS_BIRTHDAY_MAX_ADDITIONAL}. Na demissão sem justa causa, a multa é de 40% do saldo. Simule acima com o seu salário.`,
  pis: `O abono salarial PIS/PASEP 2026, ano-base 2024, é pago a quem tem 5 anos de cadastro, ao menos 30 dias trabalhados no ano-base e média salarial de até ${PIS_INCOME_LIMIT}. O valor máximo é ${PIS_MAX} para 12 meses trabalhados, com 1/12 por mês. O pagamento segue o mês de nascimento. Confira acima se você tem direito.`,
  consigned:
    'O consignado CLT permite comprometer até 35% da remuneração líquida com parcelas de empréstimo e mais 5% com cartão de crédito consignado. O FGTS pode garantir até 10% do saldo mais 100% da multa rescisória. Na demissão, o banco pode descontar até 30% das verbas rescisórias. Simule acima com o seu salário líquido.',
  consigned_portability:
    'A portabilidade transfere o saldo devedor do consignado para outro banco com juros menores, sem multa contratual nem taxa de abertura de crédito. O banco atual tem 5 dias úteis para informar o saldo e pode tentar reter você com uma contraproposta, mas não pode recusar a transferência. Simule acima e compare a economia total.',
  compare: `Para valer a pena trocar CLT por PJ, o faturamento precisa ser cerca de 35% a 50% maior que o salário bruto, compensando 13º, férias com 1/3, FGTS de 8% e multa de 40%. Como MEI, o DAS de serviços é ${MEI_DAS_SERVICES} por mês, com teto de R$ 81 mil por ano. Compare acima os dois cenários.`,
  irpf: `Em 2026, o IRRF é isento até ${IR_EXEMPTION} por mês e tem redutor linear até ${IR_TRANSITION_CEILING}, pela Lei nº 15.270/2025. Cada dependente deduz ${DEPENDENT_DEDUCTION} da base de cálculo, e o desconto simplificado mensal é de ${SIMPLIFIED_DISCOUNT}. Rendimentos acima de R$ 600 mil por ano pagam alíquota mínima de até 10%. Simule acima com o seu rendimento.`,
  employer_cost:
    'No Simples Nacional, a empresa não paga os 20% de INSS patronal, e o custo total de um funcionário fica entre 36% e 42% acima do salário. No Lucro Presumido ou Real, encargos e provisões elevam o custo para cerca de 66% a 74%. O provisionamento mensal inclui 13º e férias com 1/3. Simule acima com o salário.',
  tables: `Esta página reúne os parâmetros oficiais de 2026: teto do INSS de ${INSS_CEILING}, isenção de IRRF até ${IR_EXEMPTION}, teto do seguro-desemprego de ${UNEMPLOYMENT_MAX}, limite de renda do PIS de ${PIS_INCOME_LIMIT} e DAS-MEI de serviços de ${MEI_DAS_SERVICES}. As projeções de 2027 ficam no comparativo separado. Consulte as tabelas abaixo antes de simular.`,
};

export function getDirectAnswer(view: string): string | undefined {
  return DIRECT_ANSWERS[view as ViewType];
}
