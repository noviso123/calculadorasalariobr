export interface RouteFoundation {
  whatIsTitle: string;
  whatIsBody: string;
  whoHasRightOrUses: string;
}

export const ROUTE_FOUNDATIONS: Record<string, RouteFoundation> = {
  salary: {
    whatIsTitle: 'O que é CLT e Salário Líquido?',
    whatIsBody:
      'A CLT (Consolidação das Leis do Trabalho — Decreto-Lei nº 5.452/1943) rege o contrato com carteira assinada no Brasil. O salário líquido é o valor que realmente cai na conta bancária após descontar INSS progressivo, IRRF (com redutor da Lei nº 15.270/2025), vale-transporte e outros itens do holerite.',
    whoHasRightOrUses:
      'Todo trabalhador com carteira assinada (presencial, híbrido ou home office) e candidatos avaliando propostas salariais.',
  },
  vacation: {
    whatIsTitle: 'O que são Férias CLT e Adicional de 1/3?',
    whatIsBody:
      'A cada 12 meses trabalhados (período aquisitivo), a CLT garante até 30 dias de descanso remunerado acrescido do adicional constitucional de 1/3 (33,33% a mais sobre o valor), pago até 2 dias antes do início do gozo.',
    whoHasRightOrUses:
      'Empregados CLT após 12 meses de contrato (ou proporcionais na rescisão), podendo vender até 10 dias (abono pecuniário isento de IR e INSS).',
  },
  thirteenth: {
    whatIsTitle: 'O que é o 13º Salário (Gratificação Natalina)?',
    whatIsBody:
      'Instituído pela Lei nº 4.090/1962, o 13º corresponde a 1/12 da remuneração por mês trabalhado no ano (fração igual ou superior a 15 dias conta como mês cheio), pago em até duas parcelas: até 30/11 (sem descontos) e até 20/12 (com INSS e IRRF exclusivos).',
    whoHasRightOrUses:
      'Trabalhadores CLT, empregados domésticos, trabalhadores rurais, avulsos e aposentados/pensionistas do INSS.',
  },
  termination: {
    whatIsTitle: 'O que é Rescisão de Contrato (TRCT)?',
    whatIsBody:
      'O Termo de Rescisão do Contrato de Trabalho (TRCT) reúne todas as verbas devidas no desligamento: saldo de salário, aviso prévio (trabalhado ou indenizado), férias vencidas/proporcionais + 1/3, 13º proporcional, saque do FGTS e multa de 40% (ou 20% no acordo legal).',
    whoHasRightOrUses:
      'Qualquer empregado CLT em desligamento sem justa causa, pedido de demissão, acordo trabalhista (Art. 484-A) ou término de contrato de experiência.',
  },
  overtime: {
    whatIsTitle: 'O que são Horas Extras e Reflexo no DSR?',
    whatIsBody:
      'Horas extras são as horas trabalhadas além da jornada contratual, remuneradas com no mínimo +50% em dias úteis e +100% em domingos e feriados sem folga. Quando habituais, geram reflexo no Descanso Semanal Remunerado (DSR), férias, 13º e FGTS.',
    whoHasRightOrUses:
      'Trabalhadores CLT sujeitos a controle de ponto (Art. 59 da CLT) que extrapolam a jornada diária ou semanal.',
  },
  unemployment: {
    whatIsTitle: 'O que é o Seguro-Desemprego?',
    whatIsBody:
      'Benefício temporário pago pelo FAT/MTE em 3 a 5 parcelas para garantir assistência financeira ao trabalhador dispensado sem justa causa ou por rescisão indireta enquanto recoloca-se no mercado.',
    whoHasRightOrUses:
      'Empregados formais dispensados sem justa causa que cumpram a carência mínima de meses trabalhados (12, 9 ou 6 meses conforme a solicitação).',
  },
  fgts: {
    whatIsTitle: 'O que é o FGTS e o Saque-Aniversário?',
    whatIsBody:
      'O Fundo de Garantia do Tempo de Serviço (8% do salário bruto depositados todo mês pela empresa, sem desconto do trabalhador) funciona como poupança vinculada na Caixa, liberada na demissão sem justa causa, compra da casa própria ou via Saque-Aniversário.',
    whoHasRightOrUses:
      'Todo trabalhador com registro em carteira (CLT), além de jovens aprendizes (2%) e empregados domésticos.',
  },
  pis: {
    whatIsTitle: 'O que é o Abono Salarial PIS / PASEP?',
    whatIsBody:
      'Benefício anual de até 1 salário mínimo pago a quem trabalhou com carteira assinada por pelo menos 30 dias no ano-base, com média salarial dentro do limite vigente (teto em transição pela EC nº 135/2024) e cadastro ativo há 5 anos.',
    whoHasRightOrUses:
      'Trabalhadores da iniciativa privada (PIS — Caixa) e servidores públicos (PASEP — Banco do Brasil) dentro dos critérios legais.',
  },
  consigned: {
    whatIsTitle: 'O que é Margem Consignável e Consignado CLT?',
    whatIsBody:
      'É o limite legal máximo do salário líquido (35% para empréstimo pessoal + 5% exclusivos para cartão consignado) que pode ser comprometido com parcelas descontadas diretamente na folha de pagamento pela Lei nº 14.431/2022 e pelo e-Consignado.',
    whoHasRightOrUses:
      'Trabalhadores CLT autorizados, aposentados e pensionistas do INSS e servidores públicos (SIAPE, estaduais e municipais).',
  },
  consigned_portability: {
    whatIsTitle: 'O que é Portabilidade de Crédito Consignado?',
    whatIsBody:
      'Direito garantido pela Resolução CMN/BACEN nº 4.292/2013 de transferir o saldo devedor de um empréstimo consignado caro para outro banco com taxa de juros menor, sem multa contratual nem cobrança de TAC.',
    whoHasRightOrUses:
      'Qualquer contratante de empréstimo consignado CLT (e-Consignado), INSS ou servidor público que encontre juros mais baixos em outra instituição.',
  },
  compare: {
    whatIsTitle: 'O que é a Comparação CLT vs. PJ / MEI?',
    whatIsBody:
      'Análise matemática que equipara um salário CLT (incluindo 13º, férias + 1/3, FGTS, INSS e benefícios) a uma remuneração PJ (considerando impostos do DAS-MEI ou Simples Nacional/Fator R, contador e provisão própria de descanso).',
    whoHasRightOrUses:
      'Profissionais avaliando propostas de contratação como Pessoa Jurídica, freelancers em transição e empresas estruturando vagas.',
  },
  irpf: {
    whatIsTitle: 'O que é o Simulador de IRPF e Redutor da Lei nº 15.270?',
    whatIsBody:
      'Imposto de Renda Pessoa Física retido na fonte sobre rendimentos após deduções legais (INSS, dependentes, pensão ou desconto simplificado), aplicando a isenção até R$ 5.000,00 e o redutor linear até R$ 7.350,00 previstos na Lei nº 15.270/2025.',
    whoHasRightOrUses:
      'Assalariados, autônomos e contribuintes que desejam conferir a retenção mensal de IRRF e o impacto da alta renda.',
  },
  employer_cost: {
    whatIsTitle: 'O que é Custo Total de um Funcionário CLT?',
    whatIsBody:
      'Soma do salário nominal mais todos os encargos patronais obrigatórios (FGTS 8%, provisão mensal de 13º, férias + 1/3, multa rescisória estimada e INSS/RAT/Terceiros quando aplicável fora do Simples Nacional Anexo I/II/III/V).',
    whoHasRightOrUses:
      'Empreendedores, microempresas do Simples Nacional, empresas no Lucro Presumido/Real, departamentos de RH e contadores.',
  },
  tables: {
    whatIsTitle: 'O que são as Tabelas Oficiais INSS, IRRF, PIS e MEI (2026 × 2027)?',
    whatIsBody:
      'Painel consolidado com todas as faixas salariais progressivas do INSS, tabela e redutor do IRRF, faixas de Seguro-Desemprego, limite de renda do PIS/PASEP e valores do DAS-MEI vigentes para o exercício.',
    whoHasRightOrUses:
      'Trabalhadores, analistas de folha de pagamento, contadores e estudantes conferindo alíquotas oficiais atualizadas.',
  },
  'reajuste-salarial': {
    whatIsTitle: 'O que é Reajuste Salarial, Dissídio e Ganho Real?',
    whatIsBody:
      'Correção do salário contratual na data-base sindical (geralmente atrelada ao INPC/IPCA) ou por mérito individual. Existe ganho real apenas quando o aumento aplicado supera a inflação acumulada no período.',
    whoHasRightOrUses:
      'Empregados CLT em época de convenção coletiva/dissídio e gestores planejando revisões salariais de equipe.',
  },
  'adicional-noturno-insalubridade': {
    whatIsTitle: 'O que é Adicional Noturno, Insalubridade e Periculosidade?',
    whatIsBody:
      'Verbas trabalhistas que compensam trabalho entre 22h e 5h (mínimo +20% com hora reduzida de 52m30s), exposição a agentes nocivos acima da tolerância (10%, 20% ou 40% sobre o mínimo) ou risco acentuado de vida (30% sobre o salário-base).',
    whoHasRightOrUses:
      'Trabalhadores de turnos noturnos, indústria, saúde, logística, motoboys, eletricistas e profissionais de segurança.',
  },
  'inss-autonomo-mei': {
    whatIsTitle: 'O que é INSS Autônomo (11% / 20%) e DAS-MEI?',
    whatIsBody:
      'Formas de contribuição previdenciária para quem trabalha por conta própria: o MEI paga 5% do mínimo + tributo fixo no DAS; o autônomo pode optar por 11% (plano simplificado sobre 1 mínimo) ou 20% (entre piso e teto do INSS).',
    whoHasRightOrUses:
      'Microempreendedores Individuais (MEI), prestadores de serviço sem vínculo CLT, profissionais liberais e motoristas de app.',
  },
  'calendario-trabalhista': {
    whatIsTitle: 'O que é o Calendário Trabalhista CLT?',
    whatIsBody:
      'Conjunto de prazos legais mensais e anuais da relação de emprego: 5º dia útil para salário, dia 20 para FGTS, até 2 dias antes do descanso para férias e 30/11 + 20/12 para o 13º salário.',
    whoHasRightOrUses:
      'Trabalhadores conferindo datas de depósito, equipes de Departamento Pessoal (DP) e gestores de PME.',
  },
  'trocar-emprego': {
    whatIsTitle: 'O que Analisar Antes de Trocar de Emprego?',
    whatIsBody:
      'Comparação estratégica entre sua remuneração líquida e saldo rescisório atual (considerando o que se deixa ao pedir demissão, como multa de 40% do FGTS) contra o novo salário líquido + benefícios propostos.',
    whoHasRightOrUses:
      'Profissionais CLT que receberam uma nova carta-proposta e querem avaliar em quantos meses a troca compensa financeiramente.',
  },
  'escala-6x1': {
    whatIsTitle: 'O que são as Escalas 6x1, 5x2, 4x3 e 12x36?',
    whatIsBody:
      'Modelos de organização da jornada semanal permitidos pela Constituição e CLT: 6x1 (6 dias trabalhados e 1 folga, até 44h), 5x2 (40h ou 44h compensadas), 4x3 (36h com 3 folgas) e plantão 12x36.',
    whoHasRightOrUses:
      'Empresários, gerentes de loja/restaurante, RH avaliando impacto de contratação na transição de escalas e empregados.',
  },
  'juros-compostos': {
    whatIsTitle: 'O que são Juros Compostos ("Juros Sobre Juros")?',
    whatIsBody:
      'Regime financeiro em que os juros ganhos (ou devidos) a cada mês são incorporados ao saldo principal e passam a render juros nos períodos seguintes, gerando crescimento exponencial ao longo do tempo.',
    whoHasRightOrUses:
      'Investidores iniciantes e avançados projetando independência financeira, aposentadoria ou comparando dívidas.',
  },
  'financiamento-price-sac': {
    whatIsTitle: 'O que é Tabela Price vs. Sistema SAC?',
    whatIsBody:
      'Os dois principais sistemas de amortização de financiamentos: na Tabela Price as prestações mensais são fixas do início ao fim; na SAC a amortização da dívida é constante e as parcelas diminuem todo mês, gerando menos juros totais.',
    whoHasRightOrUses:
      'Qualquer pessoa financiando imóvel, terreno, reforma ou crédito de longo prazo.',
  },
  'rendimento-poupanca': {
    whatIsTitle: 'O que é e Como Funciona a Caderneta de Poupança?',
    whatIsBody:
      'Aplicação tradicional isenta de Imposto de Renda para pessoa física cujo rendimento segue regra do Banco Central: 0,5% ao mês + TR quando a Selic supera 8,5% a.a., ou 70% da Selic + TR quando fica igual ou abaixo desse patamar.',
    whoHasRightOrUses:
      'Poupadores comparando se vale a pena manter dinheiro na poupança ou migrar para Tesouro Selic / CDB 100% CDI.',
  },
  'simulador-ipva': {
    whatIsTitle: 'O que é o IPVA e a Alíquota Estadual?',
    whatIsBody:
      'Imposto sobre a Propriedade de Veículos Automotores cobrado anualmente pelos estados sobre o valor venal da Tabela FIPE, com alíquotas de 1,5% a 4% e descontos frequentes para pagamento em cota única.',
    whoHasRightOrUses:
      'Proprietários de carros, motos e utilitários planejando o orçamento de janeiro ou decidindo entre cota única e parcelamento.',
  },
  'dias-entre-datas': {
    whatIsTitle: 'O que é Contagem de Dias Corridos e Dias Úteis?',
    whatIsBody:
      'Cálculo exato do intervalo do calendário entre duas datas, separando dias corridos totais (incluindo fins de semana) de dias úteis (segunda a sexta-feira).',
    whoHasRightOrUses:
      'Qualquer pessoa conferindo prazos contratuais, contagem de férias, aviso prévio, carências ou dias restantes até metas.',
  },
  'salario-anual': {
    whatIsTitle: 'O que é a Remuneração Anual Completa CLT?',
    whatIsBody:
      'Visão consolidada de tudo o que o trabalhador ganha em 12 meses: 12 salários líquidos + 13º salário + 1/3 constitucional de férias + depósitos anuais de FGTS (8% ao mês) e benefícios.',
    whoHasRightOrUses:
      'Profissionais CLT planejando orçamento anual, comparando ofertas de emprego ou calculando equivalência para contrato PJ.',
  },
  porcentagem: {
    whatIsTitle: 'O que é Cálculo de Porcentagem (%)?',
    whatIsBody:
      'Razão expressa por 100 unidades, usada para calcular descontos, acréscimos, variação percentual entre dois valores e descoberta do valor original antes de uma taxa.',
    whoHasRightOrUses:
      'Consumidores, estudantes, lojistas e analistas financeiros em cálculos diários.',
  },
  'juros-simples': {
    whatIsTitle: 'O que são Juros Simples?',
    whatIsBody:
      'Sistema linear em que a taxa incide exclusivamente sobre o capital inicial (J = C × i × t), sem cobrar juros sobre juros acumulados — comum em mora diária de boletos vencidos.',
    whoHasRightOrUses:
      'Pessoas conferindo encargos de atraso em boletos, faturas curtas ou estudando matemática financeira básica.',
  },
  'alcool-ou-gasolina': {
    whatIsTitle: 'O que é a Regra dos 70% Entre Etanol e Gasolina?',
    whatIsBody:
      'Comparativo de custo por quilômetro entre os dois combustíveis: como o etanol entrega em média ~70% da autonomia energética da gasolina, compensa quando seu preço no posto é igual ou inferior a 70% do preço da gasolina.',
    whoHasRightOrUses:
      'Motoristas de carros flex no abastecimento diário e motoristas de aplicativo buscando menor custo/km.',
  },
  'regra-de-tres': {
    whatIsTitle: 'O que é Regra de Três Simples (Direta e Inversa)?',
    whatIsBody:
      'Método matemático de proporcionalidade para encontrar uma quarta medida desconhecida a partir de três valores conhecidos, tanto em proporção direta quanto inversa.',
    whoHasRightOrUses:
      'Estudantes, profissionais ajustando escalas de trabalho, lojistas e uso doméstico em receitas e conversões.',
  },
  'consumo-energia': {
    whatIsTitle: 'O que é Consumo em kWh e Bandeira Tarifária ANEEL?',
    whatIsBody:
      'Cálculo do gasto real de qualquer eletrodoméstico em reais na conta de luz: multiplica potência (W), tempo de uso e tarifa do kWh, somando acréscimos das Bandeiras ANEEL (Verde, Amarela, Vermelha 1 e 2) e iluminação pública.',
    whoHasRightOrUses:
      'Famílias querendo identificar os aparelhos que mais encarecem a fatura mensal de energia elétrica.',
  },
  cashback: {
    whatIsTitle: 'O que é Cashback e Preço Líquido Real?',
    whatIsBody:
      'Cashback significa "dinheiro de volta": uma parte do valor pago na compra retorna como saldo em conta ou crédito na loja, reduzindo o preço líquido efetivo pago pelo consumidor.',
    whoHasRightOrUses:
      'Compradores avaliando se uma promoção com cashback vence um desconto direto à vista ou Pix.',
  },
  'calculadora-idade': {
    whatIsTitle: 'O que é Cálculo de Idade Exata no Calendário?',
    whatIsBody:
      'Contagem precisa de anos, meses, semanas e dias vividos desde o nascimento (considerando anos bissextos e duração exata de cada mês) até hoje ou qualquer data futura.',
    whoHasRightOrUses:
      'Pessoas conferindo idade exata para regras previdenciárias do INSS, concursos públicos, matrículas escolares e eventos.',
  },
  'melhores-cartoes-credito': {
    whatIsTitle: 'O que Comparar nos Cartões de Crédito (Cashback vs. Milhas)?',
    whatIsBody:
      'Avaliação do retorno financeiro anual líquido (cashback ou milhas geradas menos eventual tarifa de anuidade) conforme o volume de gastos mensais na fatura.',
    whoHasRightOrUses:
      'Usuários escolhendo cartão sem anuidade com cashback ou cartões de pontos/salas VIP com isenção por gasto ou investimento.',
  },
  'ar-condicionado': {
    whatIsTitle: 'O que são BTUs e Como Dimensionar Ar-Condicionado?',
    whatIsBody:
      'BTU (Unidade Térmica Britânica) mede a capacidade de refrigeração do equipamento. O cálculo soma metragem do cômodo (600 a 800 BTUs/m²), número de pessoas e equipamentos eletrônicos geradores de calor.',
    whoHasRightOrUses:
      'Quem vai comprar ar-condicionado Split/Inverter para quarto, sala ou escritório sem errar na potência.',
  },
  'calculadora-imc': {
    whatIsTitle: 'O que é o Índice de Massa Corporal (IMC)?',
    whatIsBody:
      'Indicador internacional adotado pela Organização Mundial da Saúde (OMS), obtido dividindo o peso em quilos pela altura em metros ao quadrado, usado como referência inicial de faixa nutricional em adultos.',
    whoHasRightOrUses:
      'Adultos acompanhando metas de peso saudável (lembrando que atletas precisam complementar com percentual de gordura).',
  },
  'simulador-cdb-lci': {
    whatIsTitle: 'O que é CDB vs. LCI e LCA na Renda Fixa?',
    whatIsBody:
      'Comparação entre títulos bancários garantidos pelo FGC: o CDB sofre desconto regressivo de Imposto de Renda sobre o lucro (22,5% a 15%), enquanto LCI e LCA são isentas de IR para pessoa física.',
    whoHasRightOrUses:
      'Investidores escolhendo a aplicação de renda fixa que deixa mais dinheiro líquido no bolso no prazo planejado.',
  },
  'calculadora-desconto': {
    whatIsTitle: 'O que é Calculadora de Desconto e Cupom Cumulativo?',
    whatIsBody:
      'Ferramenta que calcula rapidamente o valor economizado em reais e o preço final após aplicar descontos simples ou cupons sucessivos sobre um valor original.',
    whoHasRightOrUses:
      'Consumidores conferindo promoções reais, descontos no Pix e liquidações no varejo.',
  },
  'conversor-juros': {
    whatIsTitle: 'O que é Taxa de Juros Equivalente (Mensal ↔ Anual)?',
    whatIsBody:
      'Conversão exata sob regime de juros compostos usando exponenciação — evitando o erro comum de multiplicar por 12 ou dividir por 12 ao comparar contratos mensais e anuais.',
    whoHasRightOrUses:
      'Pessoas comparando empréstimos, financiamentos (divulgados ao mês) e investimentos (divulgados ao ano).',
  },
  'minha-casa-minha-vida': {
    whatIsTitle: 'O que é o Programa Minha Casa, Minha Vida (MCMV)?',
    whatIsBody:
      'Política habitacional federal com taxas de juros reduzidas e subsídios governamentais escalonados conforme faixas de renda familiar bruta mensal e uso de saldo do FGTS.',
    whoHasRightOrUses:
      'Famílias adquirindo o primeiro imóvel residencial urbano dentro dos limites de renda e valor do programa.',
  },
  'financiamento-imobiliario': {
    whatIsTitle: 'O que é Financiamento Imobiliário (SFH / SFI)?',
    whatIsBody:
      'Crédito de longo prazo (até 360 ou 420 meses) com garantia do próprio imóvel para comprar casa ou apartamento, combinando entrada, amortização (SAC ou Price), juros e seguros MIP/DFI.',
    whoHasRightOrUses:
      'Compradores de imóveis novos ou usados simulando valor da entrada, parcela inicial vs. final e comprometimento de renda.',
  },
  'financiamento-veiculo': {
    whatIsTitle: 'O que é Financiamento de Veículo (CDC)?',
    whatIsBody:
      'Operação de Crédito Direto ao Consumidor em parcelas fixas (Tabela Price) com o veículo alienado como garantia, na qual entrada, prazo e CET definem o total de juros pagos até a quitação.',
    whoHasRightOrUses:
      'Compradores de carros e motos novos ou usados comparando simulações antes de fechar contrato na concessionária ou banco.',
  },
  'correcao-ipca': {
    whatIsTitle: 'O que é Correção Monetária pelo IPCA?',
    whatIsBody:
      'Atualização de valores pela inflação oficial do Brasil (IPCA/IBGE) para preservar o poder de compra ao longo do tempo e medir se um investimento ou salário teve ganho real.',
    whoHasRightOrUses:
      'Inquilinos/proprietários, investidores, trabalhadores conferindo perdas inflacionárias e correção de contratos.',
  },
  'orcamento-pessoal': {
    whatIsTitle: 'O que é o Orçamento Pessoal Método 50-30-20?',
    whatIsBody:
      'Modelo simples de organização do salário líquido dividindo 50% para gastos essenciais, 30% para desejos/estilo de vida e 20% para quitação de dívidas e investimentos.',
    whoHasRightOrUses:
      'Qualquer trabalhador ou família buscando organizar contas mensais e criar o hábito de poupar todo mês.',
  },
  'reserva-emergencia': {
    whatIsTitle: 'O que é Reserva de Emergência?',
    whatIsBody:
      'Fundo financeiro equivalente a 3–6 meses (CLT estável) ou 6–12 meses (autônomo/MEI/PJ) de despesas essenciais mensais, mantido em liquidez diária para imprevistos sem recorrer a dívidas caras.',
    whoHasRightOrUses:
      'Todas as pessoas físicas, especialmente trabalhadores construindo segurança financeira familiar.',
  },
  'dia-da-semana': {
    whatIsTitle: 'O que Faz a Calculadora de Dia da Semana?',
    whatIsBody:
      'Identifica exatamente em qual dia da semana (segunda a domingo) cai qualquer data passada ou futura no calendário gregoriano, considerando automaticamente anos bissextos.',
    whoHasRightOrUses:
      'Qualquer pessoa planejando viagens, feriados, datas comemorativas ou conferindo dias de vencimento e nascimento.',
  },
  'horas-trabalhadas': {
    whatIsTitle: 'O que é Controle de Ponto e Horas Trabalhadas?',
    whatIsBody:
      'Soma dos períodos trabalhados (manhã e tarde/noite) subtraindo o intervalo de almoço, convertendo minutos sexagesimais (ex.: 8h30) em horas decimais (8,50h) para conferência de folha e banco de horas.',
    whoHasRightOrUses:
      'Empregados CLT conferindo cartão de ponto, gestores de equipes e prestadores de serviço cobrando por hora.',
  },
  'salario-por-hora': {
    whatIsTitle: 'O que é Salário por Hora e Divisor Mensal (220h / 200h)?',
    whatIsBody:
      'Valor de cada hora trabalhada obtido dividindo o salário mensal pelo divisor legal da jornada (220h para 44h/sem, 200h para 40h/sem, 180h para 36h/sem), base para cálculo de horas extras e faltas.',
    whoHasRightOrUses:
      'Trabalhadores CLT avaliando quanto vale sua hora real de trabalho e freelancers/PJs precificando serviços.',
  },
  'vale-refeicao-diario': {
    whatIsTitle: 'O que é Calculadora de Vale-Refeição / Alimentação Diário?',
    whatIsBody:
      'Planejamento que divide o saldo mensal de VR/VA pelos dias efetivamente trabalhados presencialmente no mês para evitar ficar sem saldo na última semana.',
    whoHasRightOrUses:
      'Profissionais CLT em modelo presencial ou híbrido gerenciando o gasto diário com refeições.',
  },
  'lucro-motorista-app': {
    whatIsTitle: 'O que é Lucro Real do Motorista de App (Carro Alugado vs. Próprio)?',
    whatIsBody:
      'Apuração detalhada do que sobra livre no bolso após descontar do faturamento bruto todos os gastos reais: combustível, aluguel semanal (ou manutenção + seguro/IPVA), alimentação e DAS-MEI.',
    whoHasRightOrUses:
      'Motoristas da Uber, 99, inDrive e entregadores iFood rodando com carro alugado ou próprio.',
  },
  'preco-de-venda': {
    whatIsTitle: 'O que é Formação de Preço de Venda e Margem Real?',
    whatIsBody:
      'Cálculo profissional que embute custo do produto, impostos (Simples/MEI), taxas da maquininha/marketplace e margem desejada sobre o preço final (e não markup simples sobre o custo).',
    whoHasRightOrUses:
      'Lojistas, vendedores de Mercado Livre/Shopee/iFood, artesãos, MEIs e autônomos.',
  },
  'feriados-nacionais': {
    whatIsTitle: 'O que são Feriados Nacionais, Estaduais, Municipais e Facultativos?',
    whatIsBody:
      'Classificação legal das datas de folga no Brasil: feriados obrigatórios em todo o país (Lei Federal), datas magnas dos 27 estados, feriados municipais locais e pontos facultativos — definindo quando há folga ou hora extra em dobro (100%) na CLT.',
    whoHasRightOrUses:
      'Trabalhadores CLT, empresas, RHs e qualquer pessoa montando seu calendário (.ics/PDF) por estado e cidade.',
  },
  'pensao-alimenticia': {
    whatIsTitle: 'O que é Pensão Alimentícia Descontada em Folha?',
    whatIsBody:
      'Obrigação fixada em acordo ou decisão judicial calculada como percentual sobre os rendimentos líquidos (ou brutos) e descontada diretamente no holerite, sendo dedutível na base do IRRF do pagador.',
    whoHasRightOrUses:
      'Pagadores (alimentantes), beneficiários e setores de RH que precisam apurar corretamente o valor em folha.',
  },
  'vista-ou-parcelado': {
    whatIsTitle: 'O que é Comparar Compra À Vista com Desconto vs. Parcelado Sem Juros?',
    whatIsBody:
      'Cálculo financeiro pelo Valor Presente Líquido (VPL) que verifica se o desconto à vista supera o rendimento que seu dinheiro obteria investido em renda fixa enquanto paga as parcelas mês a mês.',
    whoHasRightOrUses:
      'Consumidores antes de compras de maior valor (eletrônicos, eletrodomésticos, móveis, cursos ou serviços).',
  },
  'salario-exterior-home-office': {
    whatIsTitle: 'O que é Salário Home Office no Exterior (USD, EUR, GBP, CAD)?',
    whatIsBody:
      'Simulação completa de recebimento internacional para quem trabalha remotamente do Brasil: conversão cambial com taxa/spread da plataforma e comparativo entre PJ Simples Nacional (exportação de serviços isenta de PIS/COFINS/ISS + Fator R), PF Carnê-Leão e elegibilidade ao MEI.',
    whoHasRightOrUses:
      'Desenvolvedores, designers, freelancers e profissionais contratados por empresas dos EUA, Europa ou Canadá.',
  },
  'ganhos-youtube-tiktok': {
    whatIsTitle: 'O que é Simulador de Ganhos YouTube, TikTok, Kwai e Twitch?',
    whatIsBody:
      'Estimador de receita mensal por visualizações e RPM em dólar somado a patrocínios em real, considerando retenção tributária dos EUA (formulário W-8BEN: 30% sobre audiência americana vs. 24% global) e impostos no Brasil (MEI, Simples Nacional ou Carnê-Leão).',
    whoHasRightOrUses:
      'Criadores de conteúdo, YouTubers, TikTokers, streamers e editores monetizando canais digitais.',
  },
  'conversor-moedas': {
    whatIsTitle: 'O que é o Conversor de Moedas com IOF e Cotação Personalizada?',
    whatIsBody:
      'Ferramenta interativa para converter entre 15 moedas internacionais (Dólar, Euro, Libra, Iene, Peso, Bitcoin etc.) com inversão instantânea, simulação de IOF/spread bancário e tabela rápida de equivalências.',
    whoHasRightOrUses:
      'Viajantes, compradores em sites internacionais, freelancers em dólar e investidores acompanhando câmbio.',
  },
  'conversor-medidas': {
    whatIsTitle: 'O que é o Conversor de Medidas e Temperatura Completo?',
    whatIsBody:
      'Conversor universal de Temperatura (Celsius, Fahrenheit, Kelvin), Comprimento, Peso/Massa, Volume, Área (incluindo Alqueire Paulista e Hectare), Velocidade e Dados Digitais (KB, MB, GB, TB).',
    whoHasRightOrUses:
      'Estudantes, cozinheiros, profissionais de engenharia/TI e qualquer pessoa precisando converter unidades rapidamente.',
  },
  'conversor-texto': {
    whatIsTitle: 'O que é o Conversor de Texto (Maiúsculo, Minúsculo e Slug)?',
    whatIsBody:
      'Utilitário instantâneo para transformar textos colados em MAIÚSCULO, minúsculo, Primeira letra maiúscula, Título, Alternado, URL slug amigável, remover acentos ou espaços extras, com contador de caracteres e palavras.',
    whoHasRightOrUses:
      'Redatores, estudantes, analistas de SEO, programadores e qualquer pessoa ajustando formatação de texto.',
  },
  'calculadora-normal': {
    whatIsTitle: 'O que é a Calculadora Normal & Científica Online?',
    whatIsBody:
      'Calculadora rápida para uso diário no computador ou celular com suporte a teclado físico, memória (MC, MR, M+, M-), histórico clicável e modo científico alternável (raiz, potência, log, seno, cosseno, tangente, π e e).',
    whoHasRightOrUses:
      'Qualquer usuário precisando fazer contas rápidas do dia a dia ou cálculos científicos sem sair do navegador.',
  },
  'como-ganhar-dinheiro-na-internet': {
    whatIsTitle: 'O que é o Guia Completo de Como Ganhar Dinheiro na Internet?',
    whatIsBody:
      'Guia passo a passo com planejador de meta mensal (R$/dia e R$/hora), comparativo de modelos digitais (freelancer em dólar, YouTube/TikTok, afiliados e e-commerce), erros comuns e regularização fiscal (MEI, Simples e Carnê-Leão).',
    whoHasRightOrUses:
      'Iniciantes e profissionais buscando estruturar fontes de renda online com clareza financeira e tributária.',
  },
  'como-ganhar-dinheiro-2027': {
    whatIsTitle: 'O que é o Guia de Estratégias para Ganhar Dinheiro em 2027?',
    whatIsBody:
      'Roteiro atualizado para 2027 reunindo as oportunidades de maior alavancagem: serviços com Inteligência Artificial, trabalho remoto em dólar/euro, renda passiva com juros compostos e planejamento tributário com isenção de IRRF até R$ 5.000.',
    whoHasRightOrUses:
      'Profissionais, autônomos e investidores planejando aumentar a renda líquida e o patrimônio em 2027.',
  },
  'como-ganhar-renda-extra': {
    whatIsTitle: 'O que é o Guia Prático de Como Ganhar Renda Extra?',
    whatIsBody:
      'Guia com calculadora de meta diária (dias úteis ou fins de semana) e estratégias práticas para faturar no tempo livre com aplicativos (Uber/99/iFood), venda de alimentos e revenda, cashback/milhas e comparação com horas extras CLT.',
    whoHasRightOrUses:
      'Trabalhadores CLT e autônomos querendo complementar a renda mensal para quitar dívidas ou montar reserva.',
  },
  'calculadora-agua': {
    whatIsTitle: 'O que é a Calculadora de Água Diária (Hidratação)?',
    whatIsBody:
      'Estimador diário de hidratação em litros, mililitros, copos de 250 mL e garrafas de 500 mL calculado a partir do peso corporal, idade (ajuste para 60+ anos), intensidade de treino e clima quente.',
    whoHasRightOrUses:
      'Qualquer pessoa buscando melhorar saúde renal, disposição e desempenho físico com metas claras de hidratação por período do dia.',
  },
  'calculadora-calorias': {
    whatIsTitle: 'O que é a Calculadora de Calorias (TMB/TDEE) e Macronutrientes?',
    whatIsBody:
      'Simulador nutricional completo baseado na equação de Mifflin-St Jeor para calcular Taxa Metabólica Basal, gasto calórico diário por nível de atividade e metas de proteínas, gorduras e carboidratos conforme objetivo.',
    whoHasRightOrUses:
      'Praticantes de musculação, caminhada, corrida ou qualquer pessoa ajustando dieta para emagrecimento, manutenção ou ganho de massa.',
  },
  'gerador-senhas': {
    whatIsTitle: 'O que é o Gerador de Senhas Seguras com Entropia?',
    whatIsBody:
      'Ferramenta criptográfica local via Web Crypto API que gera senhas aleatórias personalizáveis (comprimento de 6 a 64 caracteres, símbolos e exclusão de caracteres ambíguos) calculando a força e a entropia em bits.',
    whoHasRightOrUses:
      'Usuários criando contas bancárias, e-mails, redes sociais, acessos corporativos e gerenciadores de senha.',
  },
  'consumo-agua': {
    whatIsTitle: 'O que é o Simulador Avançado de Consumo e Conta de Água (m³)?',
    whatIsBody:
      'Simulação completa de gasto residencial de água por hábitos (banho, descarga, máquina de lavar, louça, quintal e vazamentos) ou leitura do hidrômetro, aplicando tarifa progressiva por faixa (m³), taxa de esgoto, comparação à meta da ONU (110 L/pessoa/dia) e economia potencial.',
    whoHasRightOrUses:
      'Moradores, síndicos e famílias buscando controlar a conta de água/esgoto, detectar vazamentos e reduzir desperdícios.',
  },
};
