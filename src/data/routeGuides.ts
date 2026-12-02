export interface RouteGuide {
  title: string;
  summary: string;
  bullets: string[];
}

export const ROUTE_GUIDES: Record<string, RouteGuide> = {
  'reajuste-salarial': {
    title: 'Como Funciona o Reajuste Salarial e Dissídio Coletivo',
    summary:
      'O reajuste salarial corrige o salário pela inflação (INPC/IPCA) na data-base da categoria ou por mérito individual.',
    bullets: [
      'Ganho Real: ocorre quando o percentual de aumento supera a inflação acumulada do período.',
      'Impacto no Líquido: mudanças de faixa no INSS e no IRRF podem alterar o ganho líquido final.',
      'Data-base: definida em Convenção Coletiva de Trabalho (CCT) do sindicato da categoria.',
    ],
  },
  'adicional-noturno-insalubridade': {
    title: 'Regras de Adicional Noturno, Insalubridade e Periculosidade',
    summary:
      'Adicionais remuneram condições especiais de trabalho previstas na CLT e integram férias, 13º e FGTS.',
    bullets: [
      'Adicional Noturno Urbano: mínimo de 20% sobre a hora diurna (das 22h às 5h) com hora reduzida de 52m30s.',
      'Insalubridade: 10% (mínimo), 20% (médio) ou 40% (máximo) sobre o salário mínimo vigente.',
      'Periculosidade: 30% sobre o salário-base (não acumulável com insalubridade, salvo norma específica).',
    ],
  },
  'escala-6x1': {
    title: 'Escala 6x1, 5x2, 4x3 e 12x36 na CLT',
    summary:
      'A Constituição limita a jornada padrão a 44 horas semanais e 8 horas diárias, com pelo menos 1 folga semanal.',
    bullets: [
      'Escala 6x1: 6 dias trabalhados para 1 folga (preferencialmente aos domingos).',
      'Escala 5x2: 5 dias úteis com 2 folgas semanais (40h ou 44h compensadas).',
      'Escala 12x36: 12h de trabalho por 36h de descanso mediante acordo individual ou coletivo.',
    ],
  },
  'juros-compostos': {
    title: 'Como Funcionam os Juros Compostos nos Investimentos',
    summary:
      'Nos juros compostos, o rendimento de cada mês passa a render juros no mês seguinte, gerando crescimento exponencial.',
    bullets: [
      'Fórmula: M = C × (1 + i)^t + aportes mensais capitalizados.',
      'Tempo é o fator mais poderoso: quanto maior o prazo, maior o peso dos juros sobre o total.',
      'Sempre compare a taxa líquida já descontando inflação (IPCA) e Imposto de Renda.',
    ],
  },
  'financiamento-price-sac': {
    title: 'Tabela SAC vs. Tabela Price: Qual Escolher?',
    summary:
      'Na Tabela SAC a amortização é constante e as parcelas caem; na Tabela Price as parcelas são fixas.',
    bullets: [
      'SAC: parcela inicial maior, mas saldo devedor cai mais rápido e você paga menos juros totais.',
      'Price: parcela fixa do início ao fim, facilitando o planejamento mensal, porém com juros totais maiores.',
      'Amortização extra: antecipar parcelas reduz diretamente o saldo devedor e elimina juros futuros.',
    ],
  },
  'rendimento-poupanca': {
    title: 'Regra Atual da Poupança (Selic > 8,5% vs. ≤ 8,5%)',
    summary:
      'A caderneta de poupança é isenta de IR para pessoa física, mas seu rendimento segue regra fixa do Banco Central.',
    bullets: [
      'Com Selic acima de 8,5% ao ano: rende 0,5% ao mês + Taxa Referencial (TR).',
      'Com Selic igual ou menor que 8,5% ao ano: rende 70% da Selic + TR.',
      'Aniversário da poupança: o rendimento só é creditado na data de aniversário mensal do depósito.',
    ],
  },
  'simulador-ipva': {
    title: 'Como Calcular o IPVA e Desconto de Cota Única',
    summary:
      'O IPVA é um imposto estadual calculado sobre o valor venal do veículo na tabela FIPE.',
    bullets: [
      'Alíquotas médias: entre 1,5% e 4% para carros de passeio, variando conforme o estado.',
      'Cota única: muitos estados oferecem desconto de 3% a 10% para pagamento à vista em janeiro.',
      'Isenções: veículos antigos (10 a 20+ anos, dependendo da UF) e PCD têm regras próprias.',
    ],
  },
  'dias-entre-datas': {
    title: 'Contagem de Dias Corridos e Dias Úteis',
    summary:
      'Útil para calcular prazos contratuais, aviso prévio, férias, vencimentos e contagem regressiva.',
    bullets: [
      'Dias corridos incluem sábados, domingos e feriados.',
      'Dias úteis consideram apenas segunda a sexta-feira (excluindo finais de semana).',
      'Prazos processuais e trabalhistas costumam excluir o dia do início e incluir o do vencimento.',
    ],
  },
  'salario-anual': {
    title: 'Visão Anual da Remuneração CLT (12 Salários + 13º + 1/3 Férias)',
    summary:
      'Somar todos os ganhos anuais revela sua remuneração real e facilita comparar propostas CLT vs. PJ.',
    bullets: [
      'Inclui 12 salários líquidos mensais + 13º salário líquido + adicional de 1/3 de férias.',
      'O FGTS (8% ao mês) também compõe seu patrimônio anual, embora fique retido na conta vinculada.',
      'Benefícios como VA/VR e plano de saúde aumentam significativamente o pacote anual.',
    ],
  },
  porcentagem: {
    title: 'Cálculos de Porcentagem no Dia a Dia',
    summary:
      'Calcule rapidamente X% de um valor, variação percentual entre dois números ou acréscimos/descontos.',
    bullets: [
      'Desconto: Valor × (1 - taxa/100).',
      'Acréscimo: Valor × (1 + taxa/100).',
      'Variação percentual: ((Valor Final - Valor Inicial) / Valor Inicial) × 100.',
    ],
  },
  'juros-simples': {
    title: 'Juros Simples: Fórmula e Aplicações',
    summary:
      'Nos juros simples, a taxa incide sempre sobre o capital inicial, sem capitalização sobre juros anteriores.',
    bullets: [
      'Fórmula: J = C × i × t (Juros = Capital × Taxa × Tempo).',
      'Comum em cálculos de atraso de boletos, multas contratuais curtas e operações de curto prazo.',
    ],
  },
  'alcool-ou-gasolina': {
    title: 'Regra dos 70%: Álcool (Etanol) ou Gasolina?',
    summary:
      'O etanol tem menor poder calorífico que a gasolina; por isso, em média rende cerca de 70% da autonomia.',
    bullets: [
      'Se Preço do Etanol ÷ Preço da Gasolina ≤ 0,70, o etanol costuma ser mais vantajoso.',
      'Carros modernos podem ter relação real entre 68% e 75% dependendo do motor.',
    ],
  },
  'regra-de-tres': {
    title: 'Regra de Três Simples: Direta e Inversa',
    summary:
      'Método prático para encontrar um valor desconhecido a partir de três valores proporcionais.',
    bullets: [
      'Diretamente proporcional: quando uma grandeza aumenta, a outra também aumenta.',
      'Inversamente proporcional: quando uma grandeza aumenta, a outra diminui na mesma razão.',
    ],
  },
  'calculadora-imc': {
    title: 'Índice de Massa Corporal (IMC) — Classificação OMS',
    summary:
      'O IMC relaciona peso e altura (Peso ÷ Altura²) como indicador inicial de estado nutricional.',
    bullets: [
      'Abaixo de 18,5: Abaixo do peso | 18,5 a 24,9: Peso normal.',
      '25,0 a 29,9: Sobrepeso | 30,0 ou mais: Obesidade (Graus I, II e III).',
      'Não substitui avaliação médica ou exame de composição corporal (massa magra vs. gordura).',
    ],
  },
  'simulador-cdb-lci': {
    title: 'CDB vs. LCI/LCA: Como Comparar Rendimentos',
    summary:
      'O CDB paga Imposto de Renda regressivo (22,5% a 15%), enquanto LCI e LCA são isentos de IR para pessoa física.',
    bullets: [
      'Tabela regressiva de IR (CDB/Tesouro): 22,5% (até 180d), 20% (181-360d), 17,5% (361-720d) e 15% (acima de 720d).',
      'Uma LCI a 85% do CDI pode render mais líquido que um CDB a 100% do CDI no curto prazo.',
    ],
  },
  'minha-casa-minha-vida': {
    title: 'Faixas e Subsídios do Minha Casa, Minha Vida',
    summary:
      'O programa habitacional oferece taxas de juros reduzidas e subsídio conforme a renda familiar bruta mensal.',
    bullets: [
      'Faixa 1, 2 e 3: juros menores que os de mercado e possibilidade de usar o FGTS na entrada.',
      'Comprometimento de renda: a parcela do financiamento habitacional costuma ser limitada a 30% da renda.',
    ],
  },
  'pensao-alimenticia': {
    title: 'Cálculo de Pensão Alimentícia sobre Salário Líquido',
    summary:
      'A pensão alimentícia descontada em folha incide conforme percentual definido judicialmente.',
    bullets: [
      'Base de cálculo: geralmente incide sobre o salário líquido (bruto menos INSS e IRRF).',
      'Dedutibilidade: o valor pago de pensão judicial é dedutível da base de cálculo do IRRF.',
    ],
  },
  'vista-ou-parcelado': {
    title: 'Comprar à Vista com Desconto ou Parcelado Sem Juros?',
    summary:
      'Compare o desconto oferecido à vista contra o rendimento que o dinheiro teria se ficasse aplicado.',
    bullets: [
      'Se o dinheiro aplicado rende ~0,8% ao mês, parcelar em 10x sem juros só perde para descontos acima de ~4% a 5% à vista.',
      'Sempre considere seu fluxo de caixa e evite comprometer a reserva de emergência.',
    ],
  },
};
