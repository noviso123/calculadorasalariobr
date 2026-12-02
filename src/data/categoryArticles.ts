export interface CategoryBlogArticle {
  headline: string;
  readTime: string;
  intro: string;
  sections: { heading: string; body: string }[];
  practicalExample: {
    title: string;
    scenario: string;
    takeaway: string;
  };
}

export const CATEGORY_BLOG_ARTICLES: Record<
  'clt' | 'financiamento' | 'investimentos' | 'veiculos' | 'tempo' | 'utilidades',
  CategoryBlogArticle
> = {
  clt: {
    headline: 'Entendendo Seu Holerite e Direitos Trabalhistas CLT em Detalhes',
    readTime: '4 min de leitura',
    intro:
      'Saber exatamente como cada verba é calculada no regime CLT evita surpresas no dia do pagamento e permite conferir férias, 13º salário, horas extras e rescisões com segurança jurídica.',
    sections: [
      {
        heading: 'Alíquota Nominal vs. Alíquota Efetiva no INSS e IRRF',
        body: 'No Brasil, o desconto previdenciário e o Imposto de Renda Retido na Fonte são progressivos por faixa. Isso significa que um reajuste que coloca seu salário na faixa seguinte nunca reduz o valor líquido — a alíquota maior incide apenas sobre a parcela excedente, reduzida pela parcela a deduzir oficial ou pelo desconto simplificado mensal.',
      },
      {
        heading: 'Reflexo das Horas Extras e Adicionais nas Verbas Trabalhistas',
        body: 'Horas extras habituais, adicional noturno (com hora reduzida de 52m30s), insalubridade e periculosidade não pagam apenas o mês corrente: eles integram a média do 13º salário, das férias acrescidas de 1/3, do Descanso Semanal Remunerado (DSR) e da base mensal de 8% do FGTS.',
      },
      {
        heading: 'Pacote Anual Real e Comparação CLT vs. PJ',
        body: 'Ao comparar uma vaga CLT com uma proposta PJ, o erro mais comum é comparar apenas o líquido mensal. Somando 12 salários, 13º, 1/3 de férias e FGTS mensal, o trabalhador CLT recebe o equivalente a mais de 14 remunerações brutas por ano além de seguro-desemprego e multa rescisória de 40%.',
      },
    ],
    practicalExample: {
      title: 'Exemplo Prático: Como 10% de Horas Extras Impactam o Ano Todo',
      scenario:
        'Um profissional com salário-base de R$ 3.500,00 que realiza R$ 350,00 mensais médios em horas extras + DSR passa a acumular reflexo adicional proporcional no 13º (+R$ 350,00/ano), nas férias com 1/3 (+R$ 466,67/ano) e no FGTS (+R$ 336,00/ano).',
      takeaway:
        'Conferir médias e reflexos garante que nenhum valor devido deixe de entrar na folha, nas férias ou na rescisão.',
    },
  },
  financiamento: {
    headline: 'Como Funcionam Juros, Amortização, Portabilidade e Custo Efetivo Total (CET)',
    readTime: '4 min de leitura',
    intro:
      'Financiamentos imobiliários, empréstimos consignados e créditos de longo prazo exigem atenção não apenas ao valor da parcela mensal, mas principalmente à taxa efetiva, ao sistema de amortização e ao total pago até a quitação.',
    sections: [
      {
        heading: 'Sistema SAC vs. Tabela Price na Prática',
        body: 'Na Tabela SAC, a amortização da dívida é constante todos os meses, fazendo o saldo devedor cair mais rápido e gerando parcelas decrescentes ao longo do tempo. Na Tabela Price, todas as parcelas são iguais, facilitando o orçamento inicial, mas o saldo devedor cai mais devagar e o total de juros pagos ao final costuma ser maior.',
      },
      {
        heading: 'Portabilidade de Crédito e Consignado CLT (e-Consignado)',
        body: 'Pela Resolução CMN/BACEN nº 4.292/2013, o cliente pode transferir seu empréstimo consignado para outro banco que cobre juros menores sem pagar multa nem taxa de abertura (TAC). No consignado CLT, a margem legal para empréstimo é de 35% da remuneração líquida disponível, podendo usar saldo do FGTS como garantia para reduzir ainda mais a taxa.',
      },
      {
        heading: 'O Poder da Amortização Antecipada com Prazo Reduzido',
        body: 'Sempre que você antecipa parcelas usando FGTS, 13º salário ou reserva extra, o valor abatido incide direto no principal da dívida, eliminando integralmente os juros compostos que incidiriam sobre aquelas prestações nos meses restantes.',
      },
    ],
    practicalExample: {
      title: 'Exemplo Prático: Reduzindo Juros na Portabilidade ou Amortização',
      scenario:
        'Em um saldo devedor de R$ 18.000,00 em 42 meses, reduzir a taxa de 2,65% a.m. para 1,79% a.m. mantendo o prazo diminui a parcela de ~R$ 715 para ~R$ 612, gerando uma economia superior a R$ 4.300,00 sem desembolsar nada na troca.',
      takeaway:
        'Compare sempre mantendo o mesmo prazo restante para ter certeza de que a nova proposta gera economia total real.',
    },
  },
  investimentos: {
    headline: 'Guia Completo de Juros Compostos, Renda Fixa e Planejamento Patrimonial',
    readTime: '4 min de leitura',
    intro:
      'Construir patrimônio exige entender o efeito exponencial do tempo sobre os juros compostos, comparar ativos pela rentabilidade líquida (descontando IR e inflação) e manter proteção contra imprevistos.',
    sections: [
      {
        heading: 'Regra de Ouro: Rentabilidade Bruta vs. Líquida (IR Regressivo)',
        body: 'Títulos tributados como CDB e Tesouro Direto seguem a tabela regressiva do Imposto de Renda: 22,5% até 180 dias, 20% de 181 a 360 dias, 17,5% de 361 a 720 dias e 15% acima de 720 dias. Já LCI, LCA e Poupança são isentas de IR para pessoa física, o que muda o vencedor dependendo do prazo.',
      },
      {
        heading: 'Inflação (IPCA) e Poder de Compra ao Longo dos Anos',
        body: 'Ganhar 10% no ano quando a inflação foi de 4,5% significa um ganho real aproximado de 5,26%, e não de 10%. Sempre acompanhe a correção pelo IPCA para saber se seu dinheiro está realmente aumentando de poder de compra ou apenas acompanhando os preços.',
      },
      {
        heading: 'Orçamento 50-30-20 e Reserva de Emergência Antes de Arriscar',
        body: 'Antes de buscar ativos voláteis, separe 50% do líquido para custos essenciais, 30% para estilo de vida e 20% para investir. Os primeiros aportes devem formar de 6 a 12 meses de despesas essenciais em aplicações com liquidez diária e garantia FGC ou Tesouro Selic.',
      },
    ],
    practicalExample: {
      title: 'Exemplo Prático: Consistência Mensal com Juros Compostos',
      scenario:
        'Aportando R$ 500,00 por mês a uma taxa líquida equivalente de 0,85% ao mês, em 10 anos você terá investido R$ 60.000,00 do próprio bolso e acumulado mais de R$ 103.500,00 — sendo mais de R$ 43.500,00 apenas em rendimentos.',
      takeaway:
        'Tempo e regularidade de aportes pesam mais no resultado final do que tentar acertar grandes saltos de curto prazo.',
    },
  },
  veiculos: {
    headline: 'Custos Reais de Ter, Financiar ou Trabalhar com Carro no Brasil',
    readTime: '4 min de leitura',
    intro:
      'Seja para comprar seu próximo carro ou rodar como motorista de aplicativo (Uber, 99 e iFood), calcular apenas a parcela ou o faturamento bruto mascara despesas invisíveis que definem se a operação dá lucro ou prejuízo.',
    sections: [
      {
        heading: 'Financiamento Automotivo: Entrada, Prazo e CET',
        body: 'Veículos sofrem depreciação natural todos os anos. Financiar 100% do carro em 60 meses faz você pagar juros elevados sobre um bem que perde valor de mercado. Dar uma entrada maior (30% a 50%) e escolher prazos menores reduz drasticamente o Custo Efetivo Total.',
      },
      {
        heading: 'Motorista de App: Carro Alugado vs. Carro Próprio',
        body: 'No carro alugado, o motorista evita IPVA, seguro e oficina, mas começa todo dia com um custo fixo alto (aluguel semanal dividido pelos dias trabalhados) e precisa bater o ponto de equilíbrio antes de lucrar. No carro próprio, o fixo diário cai, porém é obrigatório reservar entre R$ 0,20 e R$ 0,35 por km para pneus, revisões e depreciação.',
      },
      {
        heading: 'Combustível e Impostos Anuais (Regra dos 70% e IPVA)',
        body: 'No etanol vs. gasolina, o limite tradicional de 70% serve como referência rápida, mas medir o consumo real em km/L na sua rota urbana revela exatamente qual combustível entrega o menor custo por quilômetro rodado.',
      },
    ],
    practicalExample: {
      title: 'Exemplo Prático: Ponto de Equilíbrio Diário no Aplicativo',
      scenario:
        'Com aluguel semanal de R$ 750,00 rodando 6 dias/semana (R$ 125/dia) e R$ 120/dia de combustível + R$ 25 de extras, os primeiros R$ 270,00 faturados no dia apenas pagam os custos. Faturando R$ 420,00, o lucro líquido real no bolso é de R$ 150,00/dia.',
      takeaway:
        'Acompanhe sempre o lucro líquido por km e por hora trabalhada, nunca apenas o valor bruto exibido no aplicativo.',
    },
  },
  tempo: {
    headline: 'Planejamento de Datas, Feriados Nacionais, Dias Úteis e Controle de Jornada',
    readTime: '3 min de leitura',
    intro:
      'Controlar com precisão dias úteis, feriados nacionais vs. pontos facultativos e banco de horas evita erros em prazos contratuais, agendamentos de pagamento e fechamento da folha mensal.',
    sections: [
      {
        heading: 'Feriado Nacional Obrigatório vs. Ponto Facultativo',
        body: 'Feriados instituídos por Lei Federal (como 1º de Janeiro, Sexta-Feira Santa, Tiradentes, 1º de Maio, 7 de Setembro, 12 de Outubro, Finados, Proclamação da República, Consciência Negra em 20/11 e Natal) garantem descanso remunerado ou pagamento em dobro (100%) na CLT. Já Carnaval e Corpus Christi são pontos facultativos na esfera federal.',
      },
      {
        heading: 'Dias Úteis para Salários, Boletos e Vale-Refeição',
        body: 'Na legislação trabalhista brasileira (IN MTE nº 2), o pagamento salarial até o 5º dia útil inclui o sábado como dia útil (salvo se for feriado). Para vale-refeição e prazos bancários, consideram-se os dias efetivamente trabalhados ou úteis bancários de segunda a sexta.',
      },
      {
        heading: 'Horas Trabalhadas e Conversão Decimal na Folha',
        body: 'Um erro clássico no controle de ponto é somar horas como decimais comuns. Trabalhar 8 horas e 30 minutos corresponde a 8,50 horas decimais (e não 8,30) na hora de multiplicar pelo valor da sua hora contratual.',
      },
    ],
    practicalExample: {
      title: 'Exemplo Prático: Hora Trabalhada em Feriado Nacional',
      scenario:
        'Um funcionário que ganha R$ 2.640,00/mês (R$ 12,00/hora na jornada de 220h) e trabalha 8 horas em um Feriado Nacional sem folga compensatória recebe R$ 24,00 por hora trabalhada (R$ 192,00 adicionais pelo dia em dobro).',
      takeaway:
        'Sincronize os feriados no seu calendário (.ics) para planejar folgas, viagens e escalas sem surpresas.',
    },
  },
  utilidades: {
    headline: 'Eficiência no Dia a Dia: Energia Elétrica, Saúde, Descontos e Precificação',
    readTime: '3 min de leitura',
    intro:
      'Pequenos cálculos cotidianos — como descobrir quantos kWh um aparelho consome com bandeira tarifária, dimensionar BTUs de ar-condicionado ou formar preço de venda sem prejuízo — trazem economia direta imediata.',
    sections: [
      {
        heading: 'Conta de Luz: Como kWh e Bandeiras ANEEL Pesam na Fatura',
        body: 'Todo aparelho elétrico consome energia proporcional à sua potência em Watts e ao tempo ligado: (Watts × Horas/dia × Dias) ÷ 1.000 = kWh. Em meses de bandeira Amarela ou Vermelha, cada kWh recebe um acréscimo extra definido pela ANEEL, somado à contribuição de iluminação pública municipal.',
      },
      {
        heading: 'Precificação Comercial: Markup vs. Margem de Lucro Real',
        body: 'Em vendas online, marketplaces e maquininhas de cartão cobram taxas percentuais sobre o preço final pago pelo cliente, não sobre o seu custo de compra. Usar markup simples sem embutir taxas e impostos no divisor pode zerar ou negativar seu lucro real.',
      },
      {
        heading: 'Compras Inteligentes: Descontos Sucessivos, Porcentagem e Saúde',
        body: 'Na hora de negociar preços, descontos aplicados em sequência incidem sobre o novo saldo (10% + 10% resulta em 19% no total). Já indicadores como o IMC servem como triagem inicial de peso saudável segundo a Organização Mundial da Saúde.',
      },
    ],
    practicalExample: {
      title: 'Exemplo Prático: Impacto de 1 Hora a Mais no Chuveiro Elétrico',
      scenario:
        'Um chuveiro de 5.500 W ligado 1h por dia durante 30 dias consome 165 kWh/mês. Com tarifa de R$ 0,85/kWh na bandeira verde, são R$ 140,25/mês — subindo para R$ 153,25/mês sob Bandeira Vermelha Patamar 2 (+R$ 0,07877/kWh).',
      takeaway:
        'Simular cenários reais antes de comprar aparelhos ou definir preços evita desperdícios mensais invisíveis.',
    },
  },
};
