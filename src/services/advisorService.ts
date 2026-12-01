import { AIContext } from '../types';
import { FINANCIAL_KNOWLEDGE } from '../config/financialKnowledge';
import { ACTIVE_YEAR, INSS_CEILING, INSS_MAX_CONTRIBUTION } from '../config/taxConstants';
import { formatCurrency } from '../utils/formatters';

export const getFinancialAdvice = async (context: AIContext): Promise<string> => {
  await new Promise((resolve) => setTimeout(resolve, 150));

  const { net, gross, type } = context;
  if (!net || net <= 0) return 'Aguardando dados para realizar a análise financeira...';

  const tier = FINANCIAL_KNOWLEDGE.tiers.find((t) => net >= t.min && net <= t.max) || FINANCIAL_KNOWLEDGE.tiers[0];

  let advice = `### Plano Financeiro Personalizado: ${tier.label}\n\n`;

  const needs = net * 0.5;
  const wants = net * 0.3;
  const invest = net * 0.2;

  advice += `Para um orçamento equilibrado de **${formatCurrency(net)}**, siga a regra 50-30-20:\n\n`;
  advice += `- **Necessidades (50%):** ${formatCurrency(needs)}\n`;
  advice += `- **Estilo de Vida (30%):** ${formatCurrency(wants)}\n`;
  advice += `- **Investimento (20%):** **${formatCurrency(invest)}**\n\n`;

  const reserveGoal = needs * 6;
  advice += `#### Proteção e Reserva de Emergência\n`;
  advice += `Meta recomendada: **${formatCurrency(reserveGoal)}** (equivalente a 6 meses de gastos essenciais em liquidez diária).\n\n`;

  advice += `#### Estratégia de Alocação (Perfil: ${tier.label})\n`;
  advice += `*${tier.strategy}*\n\n`;

  tier.allocations.forEach((alloc) => {
    advice += `- **${alloc.percentage}% em ${alloc.asset}**: ${alloc.description} *(Risco: ${alloc.risk})*\n`;
  });

  advice += `\n**Dica Fiscal ${ACTIVE_YEAR}:** ${tier.taxTip}\n\n`;

  if (type === 'salary') {
    if (gross <= 5000) {
      advice += `> **Benefício Lei nº 15.270/2025:** Seu rendimento bruto está na faixa de **isenção total de IRRF** (até R$ 5.000,00). Direcione a economia mensal para acelerar sua reserva.\n\n`;
    } else if (gross <= 7350) {
      advice += `> **Faixa de Transição IRRF ${ACTIVE_YEAR}:** Você já conta com o **redutor linear** da Lei nº 15.270/2025. Avalie aportes em PGBL ou deduções legais caso tenha gastos elegíveis.\n\n`;
    }
    if (gross > INSS_CEILING) {
      advice += `> **Teto do INSS ${ACTIVE_YEAR}:** Sua contribuição previdenciária atingiu o teto de ${ACTIVE_YEAR} (${formatCurrency(INSS_MAX_CONTRIBUTION)}). Considere previdência complementar para manter o padrão na aposentadoria.\n\n`;
    }
  } else if (type === 'vacation') {
    advice += `> **Estratégia de Férias:** Utilize o seu 1/3 constitucional para quitar eventuais dívidas caras ou reforçar a reserva antes de planejar gastos extras.\n\n`;
  } else if (type === 'thirteenth') {
    advice += `> **Gestão do 13º Salário:** Separe parte da 1ª parcela (sem descontos) para despesas anuais de janeiro (IPVA, IPTU e matrícula) evitando juros.\n\n`;
  } else if (type === 'termination') {
    advice += `> **Gestão de Rescisão:** Priorize liquidez imediata (Tesouro Selic / CDB 100% CDI com resgate diário). Evite imobilizar o capital até estabilizar sua próxima fonte de renda.\n\n`;
  } else if (type === 'irpf') {
    advice += `> **Otimização IRPF ${ACTIVE_YEAR}:** Compare sempre o Desconto Simplificado (R$ 607,20) com as Deduções Legais (INSS + Dependentes + Pensão) somados ao redutor da Lei nº 15.270/2025.\n\n`;
  } else if (type === 'unemployment') {
    advice += `> **Gestão do Seguro-Desemprego:** Ajuste seus custos fixos ao valor da parcela mensal imediatamente para preservar sua reserva de emergência enquanto busca recolocação.\n\n`;
  } else if (type === 'overtime') {
    advice += `> **Gestão de Horas Extras:** Lembre-se de que extras eventuais variam na folha; evite comprometer parcelas fixas contando apenas com horas extras e direcione o ganho líquido adicional para metas.\n\n`;
  } else if (type === 'fgts') {
    advice += `> **Planejamento do FGTS:** Antes de aderir ao Saque-Aniversário, avalie a regra da carência de 25 meses para retornar ao Saque-Rescisão caso haja risco de demissão.\n\n`;
  }

  advice += `---\n*Esta análise utiliza princípios educacionais de planejamento financeiro. Não constitui recomendação direta de compra ou venda de ativos.*`;

  return advice;
};
