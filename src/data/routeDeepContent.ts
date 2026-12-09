export interface RouteDeepContent {
  formula: string;
  deepSections: { heading: string; body: string }[];
  scenarios: { label: string; detail: string }[];
}

export const ROUTE_DEEP_CONTENT: Record<string, RouteDeepContent> = {
  'financiamento-veiculo': {
    formula: 'Parcela (Price) = PV × [i × (1 + i)^n] ÷ [(1 + i)^n - 1] | PV = Valor do Veículo - Entrada',
    deepSections: [
      {
        heading: 'Como a Taxa de Juros e o Prazo Multiplicam o Custo Real do Carro',
        body: 'No financiamento automotivo brasileiro, os bancos utilizam quase sempre a Tabela Price (parcelas fixas mensais). Quando você financia por 48 ou 60 meses com entrada reduzida, grande parte das primeiras prestações serve apenas para pagar juros, enquanto o saldo devedor cai lentamente. Além disso, o veículo sofre depreciação anual na Tabela FIPE — ou seja, você paga juros sobre um bem cujo valor de mercado cai todo ano.',
      },
      {
        heading: 'O que Observar no CET Além da Taxa Anunciada',
        body: 'A taxa nominal anunciada na concessionária raramente reflete o custo completo da operação. Antes de assinar, exija o Custo Efetivo Total (CET), que soma juros + IOF + Tarifa de Cadastro (TC) + Gravame/Registro de Contrato + eventual seguro prestamista. Pelo Código de Defesa do Consumidor, venda casada de seguros é proibida e você tem direito a desconto proporcional dos juros sempre que antecipar parcelas.',
      },
    ],
    scenarios: [
      {
        label: 'Entrada de 20% em 48x (R$ 75 mil)',
        detail: 'Financiando R$ 60 mil a 1,65%/mês: 48x de R$ 1.824 | Total pago: R$ 102,5 mil (+R$ 27,5 mil de juros).',
      },
      {
        label: 'Entrada de 40% em 36x (R$ 75 mil)',
        detail: 'Financiando R$ 45 mil a 1,45%/mês: 36x de R$ 1.613 | Total pago: R$ 88,1 mil (economiza R$ 14,4 mil).',
      },
    ],
  },
  'financiamento-imobiliario': {
    formula: 'SAC: Amortização = PV ÷ n; Juros_k = Saldo_{k-1} × i | Price: Parcela fixa com juros decrescentes',
    deepSections: [
      {
        heading: 'Composição Completa da Prestação Imobiliária (SFH/SFI)',
        body: 'Na prática bancária brasileira, a parcela mensal do imóvel não contém apenas amortização e juros. Ela inclui dois seguros habitacionais obrigatórios — MIP (Morte e Invalidez Permanente, que varia conforme a idade dos compradores) e DFI (Danos Físicos ao Imóvel) — além de uma taxa administrativa mensal (geralmente R$ 25). Também é preciso reservar entre 4% e 6% do valor do imóvel para ITBI municipal e registro em cartório.',
      },
      {
        heading: 'Estratégia de Amortização Antecipada com FGTS e 13º Salário',
        body: 'Ao usar o saldo do FGTS (permitido a cada 2 anos no SFH para amortizar saldo devedor ou abater até 80% de 12 parcelas) ou recursos próprios, prefira reduzir o PRAZO em vez do valor da prestação, desde que a parcela atual caiba no seu orçamento. Reduzir o prazo corta parcelas inteiras do fim do contrato e multiplica a economia de juros.',
      },
    ],
    scenarios: [
      {
        label: 'Imóvel R$ 350 mil (Entrada R$ 70 mil)',
        detail: 'Saldo R$ 280 mil em 360x a 9,9% a.a.: na SAC inicia ~R$ 3.010 e cai até ~R$ 785; na Price fica ~R$ 2.380.',
      },
      {
        label: 'Amortizando R$ 20 mil no 1º Ano',
        detail: 'Pode eliminar mais de 40 parcelas finais e economizar acima de R$ 75 mil em juros compostos ao longo do contrato.',
      },
    ],
  },
  'minha-casa-minha-vida': {
    formula: 'Comprometimento Máximo ≈ 30% da Renda Familiar Bruta | Subsídio inversamente proporcional à renda',
    deepSections: [
      {
        heading: 'Como Funcionam as Faixas de Renda, Juros Reduzidos e Subsídio',
        body: 'O Programa Minha Casa, Minha Vida (MCMV) divide as famílias por faixas de renda bruta mensal e diferencia regiões (Norte/Nordeste vs. Sul/Sudeste/Centro-Oeste) e perfil (cotista do FGTS com pelo menos 36 meses de contribuição vs. não cotista). Quanto menor a faixa de renda familiar, menor a taxa de juros anual (chegando perto de 4% a 5% ao ano para cotistas na Faixa 1) e maior o desconto de subsídio concedido pela União/FGTS.',
      },
      {
        heading: 'Documentos e Critérios Essenciais para Aprovação',
        body: 'Para enquadramento no MCMV, o comprador não pode possuir outro imóvel residencial em seu nome nem ter financiamento ativo no SFH. O saldo do FGTS pode ser utilizado integralmente para compor a entrada ou reduzir o valor financiado diretamente junto ao agente financeiro (Caixa ou Banco do Brasil).',
      },
    ],
    scenarios: [
      {
        label: 'Faixa 1 / 2 (Cotista FGTS)',
        detail: 'Juros reduzidos (~4,25% a 7,0% a.a.) + subsídio direto de até dezenas de milhares de reais abatido na entrada.',
      },
      {
        label: 'Faixa 3 (Renda intermediária)',
        detail: 'Juros abaixo dos bancos privados tradicionais (~7,66% a 8,16% a.a.) com teto maior do valor do imóvel.',
      },
    ],
  },
  'financiamento-price-sac': {
    formula: 'SAC: P_1 = (PV ÷ n) + (PV × i) | Price: PMT = PV × i ÷ [1 - (1 + i)^(-n)]',
    deepSections: [
      {
        heading: 'Anatomia da Amortização: Por que o Saldo Devedor Cai Diferente',
        body: 'Na Tabela SAC, cada parcela paga exatamente 1/n da dívida principal mais os juros sobre o saldo restante; por isso a dívida diminui em ritmo linear desde o mês 1. Na Tabela Price, a parcela é constante, mas nos primeiros anos quase todo o pagamento vai para juros e muito pouco amortiza o principal — fazendo o custo total acumulado em prazos longos ser significativamente superior.',
      },
      {
        heading: 'Quando Escolher Price em vez de SAC Faz Sentido',
        body: 'Embora a SAC custe menos juros no longo prazo, sua primeira parcela costuma ser 20% a 30% mais alta do que a equivalente na Price. Se sua renda atual aprova apenas na Tabela Price (respeitando o teto bancário de 30% da renda) ou se você planeja quitar antecipadamente nos primeiros anos usando FGTS/vendas de ativos, a Price pode viabilizar a aprovação imediata.',
      },
    ],
    scenarios: [
      {
        label: 'Financiamento R$ 200 mil em 240x (0,8%/mês)',
        detail: 'SAC: inicia em R$ 2.433, termina em R$ 840 (Total: R$ 392,8 mil). Price: 240x fixas de R$ 1.878 (Total: R$ 450,7 mil).',
      },
      {
        label: 'Economia Bruta da SAC neste Cenário',
        detail: 'Diferença de R$ 57.900,00 a menos pagos ao banco na Tabela SAC mantendo a mesma taxa e prazo.',
      },
    ],
  },
  'juros-compostos': {
    formula: 'M = C × (1 + i)^n + PMT × [((1 + i)^n - 1) ÷ i]',
    deepSections: [
      {
        heading: 'Os Três Motores do Crescimento Exponencial',
        body: 'Nos juros compostos existem apenas três alavancas matemáticas: capital aportado (C e PMT), taxa de rentabilidade líquida (i) e tempo (n). Em horizontes acima de 10 a 15 anos, o expoente "n" (tempo) supera o efeito do aporte mensal: em determinado ponto de inflexão, apenas os rendimentos mensais do patrimônio acumulado passam a superar tudo o que você deposita do próprio salário.',
      },
      {
        heading: 'Conversão Correta de Taxas e Desconto da Inflação',
        body: 'Um erro frequente ao projetar investimentos é dividir a taxa anual por 12. Em juros compostos, 12% ao ano equivale a aproximadamente 0,9489% ao mês ((1,12)^(1/12) - 1), e não 1,00%. Da mesma forma, se a inflação projetada for 4,5% ao ano, utilize a taxa real pela equação de Fisher: (1 + taxa nominal) ÷ (1 + inflação) - 1.',
      },
    ],
    scenarios: [
      {
        label: 'R$ 10 mil + R$ 500/mês por 10 anos (0,85%/mês)',
        detail: 'Total investido: R$ 70.000 | Juros acumulados: ~R$ 60.800 | Saldo final bruto: ~R$ 130.800.',
      },
      {
        label: 'Mesmo aporte estendido para 20 anos',
        detail: 'Total investido: R$ 130.000 | Saldo final bruto ultrapassa R$ 455.000 (mais de 3,5x em juros).',
      },
    ],
  },
  'simulador-cdb-lci': {
    formula: 'CDB Líquido = Rendimento Bruto × (1 - Alíquota IR) | Equivalência LCI = %CDI_CDB × (1 - Alíquota IR)',
    deepSections: [
      {
        heading: 'Como Descobrir Automaticamente Qual Rende Mais no Seu Prazo',
        body: 'Para comparar um CDB com uma LCI ou LCA, multiplique a taxa do CDB por (1 - IR do seu prazo). Exemplo: em aplicações de até 180 dias (IR de 22,5%), um CDB que paga 100% do CDI equivale exatamente a uma LCI/LCA pagando 77,5% do CDI. Acima de 720 dias (IR de 15%), o mesmo CDB a 100% do CDI só empata com uma LCI/LCA a 85% do CDI.',
      },
      {
        heading: 'Atenção à Carência Legal das LCIs/LCAs e Cobertura FGC',
        body: 'Embora isentas de Imposto de Renda para pessoa física, LCIs e LCAs possuem prazo mínimo obrigatório sem liquidez antes do resgate (conforme resoluções recentes do CMN). Já CDBs de liquidez diária permitem resgate a qualquer momento em casos de emergência. Ambos possuem proteção do FGC até R$ 250 mil por CPF e instituição financeira.',
      },
    ],
    scenarios: [
      {
        label: 'Prazo Curto (1 ano — IR 20%)',
        detail: 'LCI a 86% do CDI rende líquido equivalente a um CDB de ~107,5% do CDI.',
      },
      {
        label: 'Prazo Longo (> 2 anos — IR 15%)',
        detail: 'CDB a 110% do CDI rende líquido equivalente a uma LCI de ~93,5% do CDI.',
      },
    ],
  },
  'rendimento-poupanca': {
    formula: 'Selic > 8,5% a.a.: 0,5% a.m. + TR | Selic ≤ 8,5% a.a.: 70% da Selic + TR',
    deepSections: [
      {
        heading: 'A Armadilha da Data de Aniversário Mensal',
        body: 'Diferente do Tesouro Selic ou de um CDB de liquidez diária (que rendem proporcionalmente a cada dia útil), a caderneta de poupança tradicional só credita juros uma vez por mês na data exata em que o depósito completou 30 dias ("data-base"). Se você sacar o dinheiro no 29º dia, perde 100% do rendimento daquele mês inteiro.',
      },
      {
        heading: 'Comparação Prática Contra Reserva em 100% do CDI',
        body: 'Com a Selic acima de 8,5% ao ano, o teto da poupança fica travado em ~6,17% ao ano + TR. Nesse cenário, mesmo descontando a maior alíquota do IR (22,5%) em prazos curtos, aplicações conservadoras pós-fixadas a 100% do CDI superam a poupança mantendo garantia equivalente e liquidez diária real.',
      },
    ],
    scenarios: [
      {
        label: 'R$ 20.000 por 12 meses na Poupança (~6,5% a.a.)',
        detail: 'Saldo estimado ao final de 1 ano: ~R$ 21.300 (isento de IR, sujeito ao dia de aniversário).',
      },
      {
        label: 'R$ 20.000 em CDB 100% CDI (Selic ~11% — após 17,5% IR)',
        detail: 'Rendimento líquido superior no mesmo prazo de 1 ano e remuneração diária a cada dia útil.',
      },
    ],
  },
  'simulador-ipva': {
    formula: 'IPVA = Valor Venal (Tabela FIPE / SEFAZ) × Alíquota Estadual (%)',
    deepSections: [
      {
        heading: 'Por que a Alíquota e o Desconto Mudam Tanto Entre Estados',
        body: 'O IPVA é um tributo estadual; por isso cada Secretaria da Fazenda (SEFAZ) define sua tabela própria. Automóveis de passeio variam tipicamente de 2% (SC/ES) a 3% (RJ/BA/PR/RS) e 4% (SP/MG). Motocicletas, caminhões, utilitários e veículos movidos exclusivamente a GNV, etanol ou eletricidade podem ter alíquotas reduzidas ou isenção parcial conforme a legislação local.',
      },
      {
        heading: 'Análise Matemática: Pagar Cota Única ou Parcelar?',
        body: 'Compare o percentual de desconto oferecido na cota única contra o rendimento líquido do dinheiro investido caso você parcele. Em estados com desconto de 5% a 10% à vista frente ao parcelamento em 5 meses, pagar em cota única oferece ganho equivalente muito superior a qualquer renda fixa segura.',
      },
    ],
    scenarios: [
      {
        label: 'Carro R$ 80.000 em Estado 4% (ex.: SP)',
        detail: 'IPVA cheio: R$ 3.200 | Com 3% cota única: R$ 3.104 (economia imediata de R$ 96 frente a 5x de R$ 640).',
      },
      {
        label: 'Carro R$ 80.000 em Estado 2% (ex.: SC)',
        detail: 'IPVA cheio: R$ 1.600, metade da carga tributária do mesmo veículo em estados de 4%.',
      },
    ],
  },
  'lucro-motorista-app': {
    formula: 'Lucro Líquido/Dia = Faturamento - Combustível - (Aluguel/Dias ou Manutenção + Seguro/IPVA) - Extras - MEI',
    deepSections: [
      {
        heading: 'Custos Visíveis vs. Custos Invisíveis na Rotina dos Aplicativos',
        body: 'O saldo semanal mostrado no aplicativo da Uber, 99 ou iFood representa apenas o faturamento bruto já descontada a taxa da plataforma, nunca o lucro real. Sem separar aluguel semanal, combustível, troca periódica de pneus, pastilhas, óleo, seguro específico para aplicativo e DAS-MEI, o motorista acaba "trocando carro por dinheiro" sem perceber a descapitalização.',
      },
      {
        heading: 'Métricas de Ouro: R$/km Líquido e Ponto de Equilíbrio Diário',
        body: 'Quem dirige com carro alugado precisa atingir o ponto de equilíbrio logo nas primeiras horas do dia para pagar a diária do veículo + combustível. Acompanhar o ganho líquido por quilômetro rodado (e não apenas o valor da corrida) ajuda a recusar trajetos longos com retorno vazio que destroem a margem líquida.',
      },
    ],
    scenarios: [
      {
        label: 'Carro Alugado (R$ 750/sem, 6d, 220 km/dia)',
        detail: 'Custo diário médio ~R$ 275 (aluguel R$ 125 + combustível R$ 122 + extras/MEI R$ 28). Faturando R$ 420/dia, sobra R$ 145 líquidos.',
      },
      {
        label: 'Carro Próprio Quitado (manut. R$ 0,25/km + seg/IPVA)',
        detail: 'Custo diário menor (~R$ 217 no mesmo perfil), elevando o lucro líquido para ~R$ 203/dia (R$ 5.270/mês em 26d).',
      },
    ],
  },
  'consumo-energia': {
    formula: 'Custo Mensal = [(Potência_W × Horas/dia × Dias) ÷ 1.000] × (Tarifa_kWh + Adicional Bandeira) + Taxa Fixa',
    deepSections: [
      {
        heading: 'Como Ler Sua Conta de Luz (TE + TUSD + Impostos + Bandeiras)',
        body: 'Na fatura de energia residencial, o preço real do kWh não é apenas a tarifa base publicada pela distribuidora: sobre ela incidem TUSD (Tarifa de Uso do Sistema de Distribuição), PIS/COFINS, ICMS estadual, eventual Bandeira Tarifária ANEEL vigente no mês e a Contribuição de Iluminação Pública (COSIP/CIP) definida por cada prefeitura.',
      },
      {
        heading: 'Vilões Silenciosos do Consumo Residencial em kWh',
        body: 'Equipamentos que geram calor ou frio intenso respondem pela maior parte da conta. Um chuveiro elétrico de 5.500 W consome em 1 hora o mesmo que uma TV LED de 100 W ligada por 55 horas. Geladeiras com borracha de vedação ressecada e aparelhos antigos ligados 24h também elevam muito a fatura mensal.',
      },
    ],
    scenarios: [
      {
        label: 'Chuveiro 5.500W — 45 min/dia (30 dias)',
        detail: 'Consumo: 123,75 kWh/mês. A R$ 0,85/kWh (Verde) = R$ 105,19 | Bandeira Vermelha 2 = R$ 114,94/mês.',
      },
      {
        label: 'Ar-Condicionado 9.000 BTUs Inverter (8h/noite)',
        detail: 'Consumo médio efetivo ~140 kWh/mês (~R$ 119 na bandeira verde com modulação do compressor).',
      },
    ],
  },
  'feriados-nacionais': {
    formula: 'Trabalho em Feriado Nacional CLT sem folga compensatória = Hora Normal × 2 (+100%)',
    deepSections: [
      {
        heading: 'Diferença Legal Entre Feriado Nacional, Estadual/Municipal e Ponto Facultativo',
        body: 'Os 10 Feriados Nacionais definidos por Lei Federal (incluindo o Dia da Consciência Negra em 20/11 pela Lei nº 14.759/2023) são obrigatórios em todo o território brasileiro. Cada estado ainda pode decretar sua data magna estadual, e cada município tem até 4 feriados religiosos locais (incluindo Sexta-Feira Santa). Já Carnaval e Corpus Christi são pontos facultativos federais, salvo lei local específica.',
      },
      {
        heading: 'Direitos CLT ao Trabalhar em Feriados e Banco de Horas',
        body: 'Se a empresa convocar o empregado CLT para trabalhar em Feriado Nacional obrigatório e não conceder folga compensatória válida dentro das regras do acordo/banco de horas, a Súmula 146 do TST determina o pagamento das horas trabalhadas em dobro (adicional de 100%) sobre o valor normal.',
      },
    ],
    scenarios: [
      {
        label: 'Jornada 8h em Feriado Nacional (Salário R$ 2.200)',
        detail: 'Hora normal R$ 10,00 × 2 = R$ 20,00/h | Dia extra rende R$ 160,00 brutos (ou folga compensatória).',
      },
      {
        label: 'Carnaval (Terça-feira) na Iniciativa Privada',
        detail: 'Ponto facultativo nacional: expediente normal na maioria dos estados (exceto RJ onde é feriado estadual).',
      },
    ],
  },
  'escala-6x1': {
    formula: 'Capacidade Semanal por Funcionário = Dias Trabalhados × Jornada Líquida | Folga 6x1 = 1 para 6 dias',
    deepSections: [
      {
        heading: 'Impacto Operacional da Transição de 6x1 para 5x2 ou 4x3 nas Empresas',
        body: 'Quando uma empresa que opera 6 ou 7 dias por semana (como comércio, restaurantes, farmácias e atendimento) migra da escala 6x1 para 5x2 ou 4x3 reduzindo a jornada semanal de 44h para 40h ou 36h sem cortar salários, gera-se um déficit semanal de horas por colaborador que precisa ser coberto com remanejamento de turnos, novas contratações ou horas extras.',
      },
      {
        heading: 'Como Funciona a Escala 5x2 Compensada (44h) e a Escala 12x36',
        body: 'Na escala 5x2 compensada, o trabalhador cumpre 8h48 diárias de segunda a sexta (totalizando 44h semanais) e ganha o sábado livre sem contratação adicional nem queda salarial. Já na escala 12x36, trabalha-se 12 horas seguidas com 36 horas ininterruptas de descanso, exigindo atenção especial ao adicional noturno em plantões das 22h às 5h.',
      },
    ],
    scenarios: [
      {
        label: 'Equipe de 10 pessoas (6x1 44h → 5x2 40h)',
        detail: 'Demanda de 440h/sem cai para 400h/sem: déficit de 40h semanais (equivale a 1 contratação adicional de 40h).',
      },
      {
        label: 'Migração para 5x2 Compensada (8h48/dia)',
        detail: 'Mantém exatamente 44h/sem por pessoa sem precisar aumentar a folha, liberando 2 dias de descanso semanais.',
      },
    ],
  },
  'reajuste-salarial': {
    formula: 'Novo Salário = Salário Atual × (1 + Reajuste%) | Ganho Real = [(1 + Reajuste) ÷ (1 + Inflação)] - 1',
    deepSections: [
      {
        heading: 'Reposição da Inflação (Dissídio) vs. Ganho Real do Poder de Compra',
        body: 'Todo ano, na data-base sindical, negocia-se o dissídio coletivo tomando como referência a inflação medida pelo INPC nos últimos 12 meses. Um aumento exatamente igual à inflação apenas preserva seu poder de compra do ano anterior; você só melhora de padrão de vida quando o percentual aplicado supera a inflação acumulada no período.',
      },
      {
        heading: 'Por que o Líquido Pode Subir em Proporção Diferente do Bruto',
        body: 'Como as tabelas de INSS e IRRF têm faixas com alíquotas crescentes, um aumento no salário bruto pode empurrar a nova parcela excedente para uma faixa tributária mais alta — fazendo com que um reajuste de 10% no bruto gere, por exemplo, 8,2% ou 8,9% no salário líquido que cai na conta.',
      },
    ],
    scenarios: [
      {
        label: 'Salário R$ 4.000 com Reajuste de 7% (Inflação 4,5%)',
        detail: 'Bruto sobe para R$ 4.280,00 (+R$ 280), gerando ganho real efetivo de +2,39% acima da inflação.',
      },
      {
        label: 'Salário R$ 4.000 com Reajuste de 4,5% (Inflação 4,5%)',
        detail: 'Bruto vai a R$ 4.180,00 com ganho real 0% — apenas mantém o mesmo poder de compra.',
      },
    ],
  },
  'adicional-noturno-insalubridade': {
    formula: 'Noturno = Hora Diurna × 1,20 × (60 ÷ 52,5) | Insalubridade = Mínimo × 10%/20%/40% | Periculosidade = Base × 30%',
    deepSections: [
      {
        heading: 'Os Dois Multiplicadores do Trabalho Noturno Urbano (22h às 5h)',
        body: 'Muitos trabalhadores desconhecem que o trabalho noturno urbano na CLT possui dois benefícios acumulados: além do adicional mínimo de 20% sobre a hora normal, cada hora noturna no relógio dura apenas 52 minutos e 30 segundos (hora ficta reduzida). Isso faz com que 7 horas no relógio (22h às 5h) correspondam a 8 horas pagas na folha (~14,28% a mais em horas).',
      },
      {
        heading: 'Base de Cálculo de Insalubridade vs. Periculosidade',
        body: 'Enquanto a periculosidade (atividades com inflamáveis, explosivos, energia elétrica, segurança patrimonial ou motocicleta) incide à taxa fixa de 30% sobre o salário-base contratual, a insalubridade (10%, 20% ou 40% conforme laudo PPRA/PGR/LTCAT) é calculada sobre o salário mínimo nacional, salvo piso mais favorável em convenção coletiva.',
      },
    ],
    scenarios: [
      {
        label: '7h Noturnas no Relógio (22h às 5h)',
        detail: 'Equivalem a 8,0 horas fictas com acréscimo de 20% — rendimento efetivo ~37,14% maior que 7h diurnas.',
      },
      {
        label: 'Salário R$ 3.000 + Periculosidade (30%)',
        detail: 'Adicional de R$ 900,00/mês somado à base para férias, 13º salário, FGTS e horas extras.',
      },
    ],
  },
  'inss-autonomo-mei': {
    formula: 'MEI: 5% Salário Mínimo + ISS/ICMS fixo | Autônomo Simplificado: 11% Mínimo | Normal: 20% (Mínimo ao Teto)',
    deepSections: [
      {
        heading: 'Plano Simplificado (11%) vs. Plano Tradicional (20%) para Autônomos',
        body: 'Contribuintes individuais que prestam serviço por conta própria a pessoas físicas podem recolher no código simplificado (11% sobre 1 salário mínimo), pagando muito menos por mês — porém ficam restritos à aposentadoria por idade no valor de 1 salário mínimo. Já quem busca aposentadoria acima do mínimo (até o teto do INSS) ou aproveitamento de tempo de contribuição deve optar pela alíquota de 20% sobre o valor declarado entre o piso e o teto previdenciário.',
      },
      {
        heading: 'Benefícios Previdenciários Inclusos no DAS-MEI em Dia',
        body: 'Mesmo pagando a menor alíquota previdenciária do país (5% do salário mínimo via DAS mensal), o Microempreendedor Individual tem acesso a aposentadoria por idade, auxílio por incapacidade temporária (auxílio-doença), salário-maternidade, auxílio-reclusão e pensão por morte para dependentes, respeitadas as carências legais.',
      },
    ],
    scenarios: [
      {
        label: 'Contribuição Mensal via DAS-MEI (2026)',
        detail: 'Valor reduzido fixo mensal (5% INSS + R$ 1 a R$ 6 ISS/ICMS), garantindo cobertura previdenciária básica.',
      },
      {
        label: 'Autônomo no Teto do INSS (20%)',
        detail: 'Permite contribuir sobre valores maiores para elevar a média salarial da aposentadoria futura.',
      },
    ],
  },
  'pensao-alimenticia': {
    formula: 'Pensão (% sobre Líquido) = % × (Salário Bruto - INSS - IRRF) [com dedução legal do IR]',
    deepSections: [
      {
        heading: 'Por que o Cálculo de Pensão + IRRF Exige Fórmula Iterativa/Circular',
        body: 'Quando o ofício judicial determina pensão alimentícia como percentual dos "rendimentos líquidos" (bruto menos descontos obrigatórios de INSS e IRRF), cria-se uma interdependência matemática: a pensão deduz a base do IRRF, e o IRRF menor altera o líquido sobre o qual a pensão incide. Nossa calculadora resolve esse sistema simultaneamente em precisão contábil.',
      },
      {
        heading: 'Verbas que Costumam Entrar ou Ficar Fora da Base da Pensão',
        body: 'Em regra, quando fixada sobre o salário líquido, a pensão incide também sobre 13º salário, férias e horas extras habituais. Já verbas estritamente indenizatórias — como vale-transporte, vale-alimentação PAT, reembolso de despesas e depósitos mensais de FGTS — ficam fora, salvo determinação expressa na sentença judicial.',
      },
    ],
    scenarios: [
      {
        label: 'Salário R$ 5.000 com Pensão Judicial de 20%',
        detail: 'Desconta INSS e IRRF ajustado pela própria dedução da pensão, gerando desconto mensal próximo de R$ 890–920.',
      },
      {
        label: 'Reflexo no Imposto de Renda do Alimentante',
        detail: '100% da pensão paga por decisão judicial ou escritura pública é dedutível integralmente da base do IRRF.',
      },
    ],
  },
  'vista-ou-parcelado': {
    formula: 'VPL Parcelado = ∑ [Parcela ÷ (1 + i_rendimento)^k] | Vence À Vista se Preço Descontado < VPL',
    deepSections: [
      {
        heading: 'Por que Comparar o Desconto Contra o Valor Presente Líquido (VPL)',
        body: 'Muita gente compara um desconto de 5% à vista contra 10% ao ano na renda fixa e acha que parcelar em 10x ou 12x vence automaticamente. Porém, a cada mês você saca uma parcela da aplicação — portanto o saldo médio aplicado durante o ano é apenas metade do valor inicial! O método exato desconta cada parcela futura pela taxa mensal líquida do seu investimento.',
      },
      {
        heading: 'Risco de Endividamento vs. Cashback/Milhas no Cartão',
        body: 'Além do ganho financeiro do investimento, pagar parcelado "sem juros" no cartão pode ainda gerar ~1% a 2% de retorno em cashback ou milhas, desde que a fatura seja paga integralmente em dia e o limite comprometido não desequilibre seu orçamento mensal.',
      },
    ],
    scenarios: [
      {
        label: 'Compra R$ 3.000 em 10x sem juros vs. 5% à vista (R$ 2.850)',
        detail: 'Com renda fixa líquida de 0,85%/mês, parcelar traz VPL ~R$ 2.864 — desconto de 5% à vista já sai vencendo.',
      },
      {
        label: 'Mesma compra com apenas 2% de desconto à vista (R$ 2.940)',
        detail: 'Parcelar em 10x no cartão (com o dinheiro rendendo 0,85%/mês + cashback) gera vantagem líquida real.',
      },
    ],
  },
  'preco-de-venda': {
    formula: 'Preço de Venda = Custo Total ÷ [1 - (Impostos% + Taxas_Marketplace_Cartão% + Margem_Lucro_Desejada%) ÷ 100]',
    deepSections: [
      {
        heading: 'O Erro Fatal de Multiplicar o Custo pelo Percentual de Margem',
        body: 'Se um produto custa R$ 100,00 e você apenas soma 30% vendendo por R$ 130,00 em um marketplace que cobra 18% de comissão + 6% de Simples Nacional, você pagará R$ 31,20 apenas em taxas e impostos — ficando com R$ 98,80 no caixa e tomando R$ 1,20 de prejuízo a cada venda feita. Por isso a precificação profissional usa o divisor sobre o preço final.',
      },
      {
        heading: 'Margem de Contribuição vs. Custos Fixos do Negócio',
        body: 'A margem calculada por unidade deve primeiro cobrir todos os custos variáveis (mercadoria, embalagem, frete subsídio, comissão, taxa da maquininha e imposto sobre faturamento). O que sobra compõe a Margem de Contribuição que pagará aluguel, energia, pró-labore e lucro líquido da empresa.',
      },
    ],
    scenarios: [
      {
        label: 'Custo R$ 100 | Taxas+Imposto 24% | Margem Desejada 20%',
        detail: 'Divisor: 1 - 0,44 = 0,56 → Preço ideal: R$ 178,57 (sobra exato R$ 35,71 de lucro líquido por unidade).',
      },
      {
        label: 'Venda Direta (Taxa Cartão 4% + MEI 0%) | Margem 25%',
        detail: 'Divisor: 1 - 0,29 = 0,71 → Preço competitivo de R$ 140,85 mantendo 25% limpos.',
      },
    ],
  },
  'calculadora-imc': {
    formula: 'IMC = Peso (kg) ÷ Altura (m)² | Faixa Normal OMS: 18,5 a 24,9 kg/m²',
    deepSections: [
      {
        heading: 'Limitações do IMC e Indicadores Complementares de Saúde',
        body: 'Criado como indicador populacional adotado pela Organização Mundial da Saúde (OMS), o IMC relaciona peso total e estatura, sem distinguir quanto desse peso vem de massa muscular esquelética, água ou tecido adiposo visceral. Por isso, deve ser interpretado junto com circunferência abdominal, relação cintura-estatura e exames laboratoriais.',
      },
      {
        heading: 'Faixas para Adultos vs. Idosos e Atletas',
        body: 'Em adultos entre 18 e 60 anos, a faixa eutrófica (saudável) vai de 18,5 a 24,9 kg/m². Para idosos acima de 60–65 anos, diretrizes geriátricas frequentemente consideram saudável uma faixa ligeiramente maior (22 a 27 kg/m²) para proteção contra sarcopenia e reserva nutricional.',
      },
    ],
    scenarios: [
      {
        label: 'Adulto 1,75m com 72 kg',
        detail: 'IMC = 72 ÷ (1,75 × 1,75) = 23,51 kg/m² (Peso Normal dentro da faixa ideal OMS 56,7 kg a 76,3 kg).',
      },
      {
        label: 'Adulto 1,75m com 86 kg',
        detail: 'IMC = 28,08 kg/m² (Sobrepeso — cerca de 9,7 kg acima do limite superior de 24,9 kg/m²).',
      },
    ],
  },
  'orcamento-pessoal': {
    formula: 'Renda Líquida Mensal = 50% (Necessidades Essenciais) + 30% (Estilo de Vida) + 20% (Quitação & Investimentos)',
    deepSections: [
      {
        heading: 'Adaptando o Método 50-30-20 à Realidade Salarial Brasileira',
        body: 'Em cidades com aluguel caro ou para famílias em fase inicial de carreira, os custos essenciais (moradia, mercado, contas básicas, saúde e transporte) frequentemente ocupam 60% a 65% da renda líquida. Nesses casos, preserve a disciplina reduzindo os desejos pessoais para 20% e mantendo ao menos 15% a 20% direcionados para quitação de dívidas e reserva.',
      },
      {
        heading: 'Regra de Ouro: Pague-se Primeiro Logo no 5º Dia Útil',
        body: 'Esperar sobrar dinheiro no final do mês quase nunca funciona. Transfira a fatia dos 20% para a conta de investimentos logo no dia do pagamento — e ajuste o estilo de vida (30%) automaticamente ao saldo restante.',
      },
    ],
    scenarios: [
      {
        label: 'Salário Líquido R$ 3.500/mês (50-30-20)',
        detail: 'R$ 1.750 Essenciais | R$ 1.050 Estilo de Vida/Lazer | R$ 700/mês Investimentos (R$ 8.400/ano guardados).',
      },
      {
        label: 'Salário Líquido R$ 6.000/mês (50-30-20)',
        detail: 'R$ 3.000 Essenciais | R$ 1.800 Lazer | R$ 1.200/mês Investimentos (R$ 14.400/ano sem contar juros).',
      },
    ],
  },
  'reserva-emergencia': {
    formula: 'Reserva Ideal = Custo de Vida Mensal Essencial × Meses de Proteção (3–6 CLT | 6–12 Autônomo/PJ)',
    deepSections: [
      {
        heading: 'Por que a Base da Reserva é o Gasto Mensal e Não o Salário Total',
        body: 'Em uma emergência — como demissão inesperada, redução de freelas ou problema de saúde — você não precisa manter os gastos supérfluos de lazer do mês normal, mas sim cobrir 100% das despesas essenciais (moradia, alimentação, saúde, energia e internet). Quem mantém um custo fixo enxuto consegue blindar sua família com um valor menor e em menos meses.',
      },
      {
        heading: 'Onde Guardar Para Não Perder Acesso Nem Rentabilidade',
        body: 'A reserva de emergência não existe para ficar rica na bolsa, mas para estar disponível em minutos ou em 1 dia útil sem risco de desvalorização quando você mais precisar. Prefira Tesouro Selic, CDBs de bancos sólidos com liquidez diária pagando 100% do CDI ou fundos DI taxa zero.',
      },
    ],
    scenarios: [
      {
        label: 'CLT com Gasto Essencial de R$ 2.800/mês (6 meses)',
        detail: 'Meta ideal: R$ 16.800 em CDB 100% CDI / Tesouro Selic (juntando R$ 700/mês, atinge 100% em ~22 meses com juros).',
      },
      {
        label: 'Autônomo / MEI com Gasto de R$ 3.500/mês (12 meses)',
        detail: 'Meta ideal: R$ 42.000 para atravessar qualquer oscilação sazonal de faturamento sem entrar no rotativo.',
      },
    ],
  },
  'alcool-ou-gasolina': {
    formula: 'Índice = Preço Etanol ÷ Preço Gasolina | Custo/km = Preço Combustível ÷ Consumo Real (km/L)',
    deepSections: [
      {
        heading: 'Quando a Regra Clássica dos 70% Falha no Seu Carro',
        body: 'O número mágico de 0,70 surgiu décadas atrás com a primeira geração de motores flex. Hoje, motores modernos com alta taxa de compressão e injeção direta chegam a entregar entre 72% e 76% da autonomia da gasolina no etanol, enquanto outros modelos turbo ficam próximos de 66%. Medir uma única vez quantos km/L seu próprio carro faz com cada combustível na sua cidade elimina qualquer chute.',
      },
      {
        heading: 'Impacto Acumulado em 2.000 km Rodados por Mês',
        body: 'Para quem dirige todos os dias — especialmente representantes comerciais e motoristas de aplicativo — uma diferença de apenas R$ 0,04 por quilômetro rodado representa R$ 80,00 por mês ou quase R$ 1.000,00 de economia limpa por ano no orçamento.',
      },
    ],
    scenarios: [
      {
        label: 'Gasolina R$ 6,10 vs. Etanol R$ 4,05',
        detail: 'Razão 66,4% (abaixo de 70%): Etanol é claramente mais econômico em quase todo carro flex.',
      },
      {
        label: 'Gasolina R$ 6,00 (13 km/L) vs. Etanol R$ 4,35 (9,8 km/L)',
        detail: 'Custo/km: Gasolina R$ 0,461/km vs. Etanol R$ 0,444/km — pelo consumo real, Etanol ainda vence mesmo a 72,5%!',
      },
    ],
  },
  'calendario-trabalhista': {
    formula: 'Pagamento Salarial ≤ 5º dia útil (sábado incluso, exceto feriado) | 13º: 30/11 e 20/12 | Rescisão ≤ 10 dias corridos',
    deepSections: [
      {
        heading: 'Contagem Oficial do 5º Dia Útil na Legislação Brasileira',
        body: 'Segundo a Instrução Normativa MTE nº 2, o sábado é contado como dia útil para efeito de pagamento mensal de salários — mesmo que a empresa trabalhe na escala 5x2 e não abra aos sábados. Somente domingos e feriados são excluídos da contagem do 1º ao 5º dia útil de cada mês.',
      },
      {
        heading: 'Prazos Críticos de Férias, FGTS e Verbas Rescisórias',
        body: 'O depósito mensal do FGTS (8%) vence até o dia 20 do mês seguinte via FGTS Digital. O pagamento das férias + 1/3 deve ocorrer até 2 dias antes do início do descanso, e o acerto rescisório deve ser quitado em até 10 dias corridos após o desligamento.',
      },
    ],
    scenarios: [
      {
        label: 'Mês começando na Quinta-feira (sem feriado)',
        detail: '1º útil Qui, 2º Sex, 3º Sáb, 4º Seg, 5º Terça-feira (dia 6 é o limite legal de pagamento).',
      },
      {
        label: '1ª e 2ª Parcelas do 13º Salário',
        detail: '1ª parcela até 30 de novembro (ou véspera útil); 2ª parcela até 20 de dezembro (com INSS/IRRF).',
      },
    ],
  },
  'trocar-emprego': {
    formula: 'Saldo Real = (Novo Líquido + VR/VA + Benefícios + PLR/12) - (Atual + Custo Deslocamento + Perda Rescisória/12)',
    deepSections: [
      {
        heading: 'O Custo Oculto do Pedido de Demissão ao Trocar de Empresa',
        body: 'Quando você pede demissão para assumir uma vaga nova, deixa de receber a multa rescisória de 40% sobre o FGTS acumulado e não pode sacar o saldo imediatamente na demissão (nem acionar o seguro-desemprego). Por isso, avalie em quantos meses o ganho líquido mensal extra do novo emprego compensa o saldo deixado para trás.',
      },
      {
        heading: 'Benefícios Isentos que Valem Mais do que Aumento Bruto',
        body: 'Vale-refeição/alimentação, plano de saúde sem coparticipação para dependentes, previdência privada com contrapartida e home office integral (reduzindo gasto de transporte e alimentação fora) não sofrem desconto de INSS nem IRRF — valendo proporcionalmente mais no bolso do que um acréscimo equivalente no salário bruto.',
      },
    ],
    scenarios: [
      {
        label: 'Aumento de R$ 4.000 para R$ 5.200 Bruto',
        detail: 'Ganho líquido mensal próximo de +R$ 950 a R$ 1.050 dependendo do redutor de IRRF e dependentes.',
      },
      {
        label: 'Saldo FGTS acumulado de R$ 15 mil (Multa 40% = R$ 6 mil)',
        detail: 'Um aumento líquido de R$ 1.000/mês recupera o equivalente à multa em ~6 meses no novo cargo.',
      },
    ],
  },
  'dias-entre-datas': {
    formula: 'Dias Corridos = (Data_Fim - Data_Início) ÷ 86.400.000 ms | Dias Úteis = Seg a Sex entre as datas',
    deepSections: [
      {
        heading: 'Contagem de Prazos Civis, Bancários e Trabalhistas',
        body: 'Na legislação civil e processual brasileira, salvo disposição contrária, exclui-se o dia do começo e inclui-se o dia do vencimento. Já em contratos comerciais, aviso prévio indenizado/trabalhado e férias, os dias são contados de forma contínua (corridos), iniciando sempre no dia seguinte à notificação.',
      },
      {
        heading: 'Diferença Entre Dias Úteis Bancários e Trabalhistas',
        body: 'Para vencimento de boletos e transferências bancárias, consideram-se dias úteis apenas de segunda a sexta-feira (excluindo feriados nacionais e locais). Já na CLT, como vimos na IN nº 2, o sábado entra na contagem salarial.',
      },
    ],
    scenarios: [
      {
        label: 'Aviso Prévio de 30 Dias (mais 3 dias/ano)',
        detail: '1 ano completo = 33 dias; 5 anos = 45 dias; teto legal de 90 dias para 20 anos ou mais de empresa.',
      },
      {
        label: 'Mês Comercial Padrão vs. Calendário Real',
        detail: 'Meses alternam entre 28, 29, 30 e 31 dias corridos, com média de 20 a 23 dias úteis bancários.',
      },
    ],
  },
  'salario-anual': {
    formula: 'Pacote Anual Direto = (12 × Líquido Mensal) + 13º Líquido + (1/3 Férias Líquido) | + FGTS Anual (13 × 8%)',
    deepSections: [
      {
        heading: 'Por que Analisar sua Renda no Horizonte de 12 Meses',
        body: 'Olhar apenas para o depósito mensal do holerite faz parecer que um salário CLT de R$ 5.000 equivale a R$ 5.000 PJ. Na visão anual, somam-se 13º salário, adicional constitucional de 1/3 sobre férias, FGTS mensal e eventuais benefícios (VR/VA/PLR), revelando o pacote total verdadeiro de compensação anual.',
      },
      {
        heading: 'Planejamento do 13º e 1/3 de Férias no Orçamento Anual',
        body: 'Como as parcelas extras concentram-se em períodos específicos (férias, novembro e dezembro), utilizá-las integralmente para IPVA, IPTU, material escolar e aportes de investimentos evita endividamento nos meses mais pesados do início do ano.',
      },
    ],
    scenarios: [
      {
        label: 'Salário Bruto de R$ 4.000/mês na CLT',
        detail: 'Gera 13,33 salários diretos no ano (~R$ 53.333 brutos) + ~R$ 4.160 depositados de FGTS no ano.',
      },
      {
        label: 'Comparação com VR de R$ 800/mês + PLR de 1 salário',
        detail: 'Adiciona +R$ 13.600 livres/ano no pacote total de remuneração anual do trabalhador.',
      },
    ],
  },
  porcentagem: {
    formula: 'Parte = Total × (P ÷ 100) | Variação% = [(Final - Inicial) ÷ Inicial] × 100 | Reverso = Final ÷ (1 + P ÷ 100)',
    deepSections: [
      {
        heading: 'Os Três Problemas Clássicos de Porcentagem (Direta, Variação e Reversa)',
        body: 'Além de descobrir quanto é X% de um valor, o cálculo mais errôneo no dia a dia é tentar reverter um aumento subtraindo o mesmo percentual: se um produto subiu 25% (de R$ 100 para R$ 125), ele só precisa cair 20% para voltar a R$ 100. Sempre divida por (1 + taxa) para achar o valor original antes do acréscimo.',
      },
      {
        heading: 'Acréscimos e Descontos Sucessivos Não se Somam Diretamente',
        body: 'Aplicar dois aumentos de 10% seguidos gera 21% acumulados (1,10 × 1,10 = 1,21), e não 20%. Já dois descontos de 10% equivalem a 19% de abatimento total sobre o preço inicial (0,90 × 0,90 = 0,81).',
      },
    {
      heading: 'Ponto Percentual vs. Variação Percentual: o Erro que Distorce Qualquer Comparação',
      body: 'Subir de 10% para 12% é um aumento de 2 pontos percentuais, mas de 20% em termos relativos (2 ÷ 10 × 100). A mesma confusão aparece em preços: de R$ 1.200 para R$ 1.500 o aumento é de +25%, mas para voltar de R$ 1.500 a R$ 1.200 a queda precisa ser de apenas −20% — porque a base da conta muda.',
    },
    {
      heading: 'Como Estimar Porcentagem de Cabeça em Segundos',
      body: 'Ache 10% dividindo por 10 e 1% dividindo por 100, depois combine: 15% de R$ 800 é 10% (R$ 80) + 5% (metade de 10%, R$ 40) = R$ 120. Para 25%, divida por 4; para 50%, divida por 2; para 75%, some 50% + 25%. O método funciona para qualquer valor e evita depender da calculadora em compras e negociações.',
    },
    ],
    scenarios: [
      {
        label: 'Variação de R$ 1.200 para R$ 1.500',
        detail: 'Aumento de (300 ÷ 1.200) × 100 = +25% | Para voltar de R$ 1.500 a R$ 1.200, a queda é de -20%.',
      },
      {
        label: 'Dois descontos sucessivos de 15% + 10% sobre R$ 500',
        detail: '500 × 0,85 × 0,90 = R$ 382,50 (desconto efetivo de 23,5%, e não 25%).',
      },
    {
      label: 'Reajuste de 7,5% sobre salário de R$ 3.200',
      detail: '3.200 × 0,075 = R$ 240,00 de aumento → novo salário de R$ 3.440,00 (3.200 × 1,075).',
    },
    {
      label: 'Três descontos sucessivos de 20% + 10% + 5% sobre R$ 1.000',
      detail: '1.000 × 0,80 × 0,90 × 0,95 = R$ 684,00 (desconto efetivo de 31,6%, e não 35%).',
    },
    ],
  },
  'juros-simples': {
    formula: 'Juros = Capital × Taxa × Tempo (J = C × i × t) | Montante = C × (1 + i × t)',
    deepSections: [
      {
        heading: 'Diferença Prática Entre Regime Linear (Simples) e Exponencial (Compostos)',
        body: 'Nos juros simples, o rendimento ou encargo mensal é sempre calculado sobre o capital original, crescendo em linha reta (mesmo valor em reais todos os meses). É o padrão usado em juros de mora diários de boletos vencidos (ex.: 1% ao mês = 0,0333% por dia de atraso) e operações de curtíssimo prazo.',
      },
      {
        heading: 'Cuidado ao Converter Taxa e Prazo para a Mesma Unidade',
        body: 'Para a fórmula J = C × i × t funcionar corretamente, taxa e tempo devem estar obrigatoriamente na mesma unidade: se a taxa for mensal (ex.: 2% a.m.), o tempo precisa estar em meses; se a taxa for anual, divida por 12 (no regime simples) para obter a taxa mensal linear.',
      },
    ],
    scenarios: [
      {
        label: 'Boleto de R$ 1.000 com 15 dias de atraso (multa 2% + mora 1%/mês)',
        detail: 'Multa fixa R$ 20,00 + juros simples de 0,5% (15d) R$ 5,00 = R$ 1.025,00 no total.',
      },
      {
        label: 'R$ 10.000 a 1%/mês simples por 12 meses',
        detail: 'Gera exatamente R$ 100,00/mês = R$ 11.200,00 ao final (frente a R$ 11.268,25 nos compostos).',
      },
    ],
  },
  'regra-de-tres': {
    formula: 'Direta: A/B = C/X → X = (B × C) ÷ A | Inversa: A × B = C × X → X = (A × B) ÷ C',
    deepSections: [
      {
        heading: 'Como Identificar Imediatamente se a Proporção é Direta ou Inversa',
        body: 'Pergunte sempre: "se a primeira grandeza dobrar, a segunda dobra ou cai pela metade?". Se aumentar uma faz a outra aumentar (ex.: mais peças produzidas exigem mais matéria-prima), é direta e multiplica em cruz. Se aumentar uma reduz a outra (ex.: dobrar a velocidade cai o tempo de viagem pela metade), é inversa e multiplica em linha.',
      },
      {
        heading: 'Aplicações Cotidianas em Finanças, Cozinha e Trabalho',
        body: 'A regra de três resolve rapidamente conversões de escalas em receitas, cálculos de comissões proporcionais, estimativa de dias trabalhados no mês e rateio proporcional de despesas compartilhadas.',
      },
    ],
    scenarios: [
      {
        label: 'Direta: 12 dias trabalhados em mês de 30 dias (Salário R$ 3.000)',
        detail: 'X = (3.000 × 12) ÷ 30 = R$ 1.200,00 proporcionais aos dias trabalhados.',
      },
      {
        label: 'Inversa: 4 analistas fazem um projeto em 15 dias; com 6 analistas?',
        detail: 'X = (4 × 15) ÷ 6 = 10 dias no total (mais gente, menor prazo).',
      },
    ],
  },
  cashback: {
    formula: 'Retorno (R$) = Valor_Compra × (Cashback% ÷ 100) | Preço Efetivo = Valor_Compra - Retorno (R$)',
    deepSections: [
      {
        heading: 'Cashback Livre vs. Crédito Preso em Loja ou Programa de Pontos',
        body: 'Nem todo cashback tem o mesmo valor financeiro. O cashback depositado em dinheiro livre na conta digital (que pode ser sacado via Pix ou rendendo CDI imediatamente) vale mais do que crédito que expira em 30 dias e obriga uma segunda compra na mesma loja.',
      },
      {
        heading: 'Quando o Desconto Direto no Pix Vence o Cashback no Cartão',
        body: 'Sempre compare o preço líquido final após o retorno. Como o dinheiro de um desconto à vista já sai menor do seu bolso no ato da compra — e se parcelado no cartão com cashback você ainda acumula pontos — verifique o teto máximo em reais por campanha antes de comprar.',
      },
    {
      heading: 'Teto por Campanha e por Mês: Quando o Percentual Anunciado Não É o Real',
      body: 'O percentual de cashback anunciado só vale até o teto do programa. Uma oferta de 8% sobre R$ 1.500 renderia R$ 120, mas com teto de R$ 100 por compra o retorno real cai para 6,67% (100 ÷ 1.500 × 100). Antes de concentrar gastos em um cartão ou loja por causa do percentual, confira o teto por compra, por mês e por categoria — ele é o número que decide quanto volta de fato.',
    },
    {
      heading: 'Prazo de Crédito e Expiração: Cashback Só Vale se Você Conseguir Usar',
      body: 'O retorno pode levar dias para cair (após confirmação do pagamento e, em compras online, do prazo de entrega/troca) e pode expirar se não for resgatado dentro do prazo do programa. Saldo livre que pode ser sacado via Pix vale mais do que crédito preso que obriga uma segunda compra na mesma loja antes de vencer. Leia as regras do programa: prazo de crédito, prazo de validade e valor mínimo de resgate variam de um programa para outro.',
    },
    ],
    scenarios: [
      {
        label: 'Produto R$ 2.000 com 12% de cashback (R$ 240 de volta)',
        detail: 'Custo efetivo real cai para R$ 1.760 — equivalente a um desconto direto de 12% caso o saldo seja livre.',
      },
      {
        label: '8% de desconto no Pix (R$ 1.840) vs. 10% cashback preso em loja',
        detail: 'O Pix garante R$ 160 líquidos imediatos sem obrigar nova compra futura dentro do prazo de validade.',
      },
    {
      label: '1% de cashback sobre R$ 3.000/mês de fatura',
      detail: 'Gera R$ 30,00/mês = R$ 360,00 livres no ano, desde que não haja teto mensal limitando o retorno.',
    },
    {
      label: 'Compra de R$ 899 com 10% de cashback',
      detail: 'Volta R$ 89,90 (899 × 0,10) e o custo efetivo cai para R$ 809,10 — equivalente a um desconto direto de 10% se o saldo for livre.',
    },
    ],
  },
  'calculadora-idade': {
    formula: 'Idade Exata = Diferença calendário gregoriano (Anos completos, Meses completos, Dias restantes + Bissextos)',
    deepSections: [
      {
        heading: 'Anos Bissextos e Meses de 28, 30 e 31 Dias no Cálculo Exato',
        body: 'Dividir o total de dias vividos por 365 gera distorções de vários dias ao longo de décadas por causa dos anos bissextos (a cada 4 anos, exceto séculos não divisíveis por 400). Nossa ferramenta percorre o calendário civil real mês a mês para exibir idade exata em anos, meses, dias, semanas totais vividas e contagem regressiva do próximo aniversário.',
      },
      {
        heading: 'Uso Prático em Regras de Aposentadoria, Concursos e Seguros',
        body: 'Saber a idade precisa em uma data futura específica (como posse em concurso público, vigência previdenciária ou mudança de faixa etária de plano de saúde) evita erros de planejamento por diferença de dias.',
      },
    ],
    scenarios: [
      {
        label: 'Pessoa nascida em 15/05/1995 em Dezembro/2026',
        detail: 'Tem 31 anos, 6 meses e dias exatos contabilizando todos os anos bissextos (1996 a 2024).',
      },
      {
        label: 'Planejamento Previdenciário (Idade Mínima INSS)',
        detail: 'Simule uma data futura para ver exatamente quando atingirá 62 ou 65 anos completos.',
      },
    ],
  },
  'melhores-cartoes-credito': {
    formula: 'Retorno Anual Líquido = (Gasto Mensal × 12 × %Cashback_ou_Milhas) - Anuidade Anual',
    deepSections: [
      {
        heading: 'Como Comparar Cartões de Pontos/Milhas Contra Cartões de Cashback',
        body: 'Um cartão que oferece 2,0 pontos por dólar gasto exige converter o valor dos pontos em reais (em média R$ 17 a R$ 35 por milheiro na venda/resgate de passagens) e dividir pelo dólar atual para achar o cashback equivalente. Para faturas abaixo de R$ 4.000/mês, cartões sem anuidade com 1% a 1,5% de cashback costumam render mais líquido com menos trabalho.',
      },
      {
        heading: 'Regras de Isenção de Anuidade por Fatura ou Investimento',
        body: 'Grande parte dos cartões Black/Infinite isenta 100% da anuidade quando você atinge uma meta mensal de gastos ou mantém valor investido na instituição financeira. Nunca pague R$ 1.200/ano de anuidade se seus pontos geram apenas R$ 500/ano em retorno.',
      },
    ],
    scenarios: [
      {
        label: 'Fatura de R$ 3.000/mês com 1% Cashback (Sem Anuidade)',
        detail: 'Pode gerar R$ 30/mês = até R$ 360,00 no ano, se mantida a fatura de R$ 3.000/mês e as regras do programa — valores estimados, sem garantia.',
      },
      {
        label: 'Fatura de R$ 8.000/mês (2,2 pts/US$ — isento de anuidade)',
        detail: 'Com dólar a ~R$ 5,70, acumula ~37.000 pontos/ano (~R$ 740–1.000 em passagens ou bônus de transferência).',
      },
    ],
  },
  'ar-condicionado': {
    formula: 'BTUs = (Área_m² × 600 [ou 800 c/ sol]) + (Pessoas_extras × 600) + (Eletrônicos × 600)',
    deepSections: [
      {
        heading: 'Por que Subdimensionar ou Superdimensionar BTUs Custa Caro',
        body: 'Um aparelho fraco demais para a metragem do cômodo (especialmente em salas com sol da tarde ou janelas grandes) mantém o compressor em potência máxima continuamente, aumentando a conta de luz e desgastando o motor. Já a tecnologia Inverter ajusta a rotação conforme a temperatura estabiliza, economizando até 40%–60% de energia frente a modelos convencionais on/off.',
      },
      {
        heading: 'Fatores Térmicos Adicionais: Pé-Direito Alto, Sol Poente e Cozinhas',
        body: 'Ambientes com incidência solar direta à tarde pedem 800 BTUs por m² em vez dos 600 BTUs padrão. Cada pessoa adicional além da primeira e cada computador, TV grande ou equipamento que emite calor somam +600 BTUs ao dimensionamento final para arredondar ao modelo comercial (9.000, 12.000, 18.000 ou 24.000 BTUs).',
      },
    ],
    scenarios: [
      {
        label: 'Quarto de 12 m² sem sol direto (2 pessoas + 1 TV)',
        detail: '(12 × 600) + 600 (2ª pessoa) + 600 (TV) = 8.400 BTUs → Modelo ideal: 9.000 BTUs Inverter.',
      },
      {
        label: 'Sala de 20 m² com sol à tarde (3 pessoas + TV/PC)',
        detail: '(20 × 800) + 1.200 + 1.200 = 18.400 BTUs → Recomenda-se 18.000 ou 24.000 BTUs.',
      },
    ],
  },
  'calculadora-desconto': {
    formula: 'Economia = Preço Original × (D% ÷ 100) | Preço Final = Preço Original × (1 - D% ÷ 100)',
    deepSections: [
      {
        heading: 'Conferindo Promoções Reais vs. "Metade do Dobro"',
        body: 'No varejo e em datas como Black Friday, muitos lojistas elevam o preço dias antes para anunciar descontos percentuais altos. Saber calcular tanto o valor final quanto a porcentagem reversa real entre o preço histórico e o preço promocional ajuda a identificar ofertas legítimas.',
      },
      {
        heading: 'Aplicando Cupons Sobre Preços Já Remarcados (Descontos em Cascata)',
        body: 'Quando você usa um cupom adicional (ex.: +10%) sobre um produto que já está com 30% de desconto na vitrine, os descontos operam de forma multiplicativa: 0,70 × 0,90 = 0,63 (desconto total de 37%, e não 40%).',
      },
    ],
    scenarios: [
      {
        label: 'Produto R$ 1.200 com 25% de Desconto Direto',
        detail: 'Economia de R$ 300,00 → Preço final cai para R$ 900,00.',
      },
      {
        label: 'Desconto 30% + Cupom Extra 10% sobre R$ 1.000',
        detail: 'Vai para R$ 700 e depois R$ 630,00 (economia total de R$ 370 = 37% efetivo).',
      },
    ],
  },
  'conversor-juros': {
    formula: 'Anual = (1 + i_mensal)^12 - 1 | Mensal = (1 + i_anual)^(1/12) - 1',
    deepSections: [
      {
        heading: 'Juros Compostos Equivalentes vs. Divisão Simples por 12',
        body: 'Bancos costumam anunciar aplicações em taxa ANUAL (ex.: 13% ao ano) e empréstimos ou cartões em taxa MENSAL (ex.: 1,99% ao mês) justamente porque o cérebro subestima a capitalização composta. Converter tudo para a mesma unidade usando exponenciação mostra o custo ou ganho verdadeiro sem distorções.',
      },
      {
        heading: 'Exemplos Clássicos do Mercado Brasileiro',
        body: 'Uma taxa de 1,00% ao mês em juros compostos corresponde a 12,68% ao ano. Já 2,00% ao mês salta para 26,82% ao ano, e 10% ao mês no rotativo explode para mais de 213,84% em apenas 12 meses.',
      },
    ],
    scenarios: [
      {
        label: '1,50% ao mês em empréstimo/investimento',
        detail: 'Equivale exatamente a (1,015)^12 - 1 = 19,56% ao ano.',
      },
      {
        label: 'Selic / CDI de 11,75% ao ano',
        detail: 'Equivale a (1,1175)^(1/12) - 1 = 0,930% ao mês (bruto antes de IR).',
      },
    ],
  },
  'correcao-ipca': {
    formula: 'Valor Corrigido = Valor Original × (1 + IPCA_Acumulado%) | Ganho Real = [(1 + Rendimento) ÷ (1 + IPCA)] - 1',
    deepSections: [
      {
        heading: 'O Efeito Silencioso da Inflação Sobre Dinheiro Parado em Conta',
        body: 'Deixar R$ 10.000 parados em conta corrente sem rendimento por 5 anos com inflação média de 5% ao ano não muda o número do saldo na tela, mas reduz seu poder de compra para ~R$ 7.835 em valores reais — uma perda invisível superior a 21% em bens e serviços.',
      },
      {
        heading: 'Uso em Reajustes de Aluguéis, Contratos e Salários',
        body: 'O IPCA (medido mensalmente pelo IBGE) serve de referência para metas de juros do Banco Central, atualização de contratos de prestação de serviços, títulos Tesouro IPCA+ e análise de ganho real de reajustes salariais.',
      },
    ],
    scenarios: [
      {
        label: 'Valor R$ 1.000 com IPCA acumulado de 25% em alguns anos',
        detail: 'Para manter o mesmo poder de compra, o valor corrigido precisa ser R$ 1.250,00.',
      },
      {
        label: 'Aplicação que rendeu 11% no ano com IPCA de 4,5%',
        detail: 'Ganho real efetivo = (1,11 ÷ 1,045) - 1 = +6,22% acima da inflação.',
      },
    ],
  },
  'dia-da-semana': {
    formula: 'Cálculo exato pelo Calendário Gregoriano (Zeller / Date API) considerando anos bissextos',
    deepSections: [
      {
        heading: 'Para que Conferir o Dia da Semana de Datas Futuras e Passadas',
        body: 'Verificar rapidamente em qual dia da semana cairá um aniversário, feriado nacional, vencimento de contrato ou data histórica ajuda no planejamento de viagens (emendar feriados de terça/quinta), audiências, escalas de trabalho e eventos familiares.',
      },
      {
        heading: 'Por que uma Mesma Data Muda de Dia da Semana a Cada Ano',
        body: 'Como 365 dias divididos por 7 deixam resto 1 (e 366 dias no ano bissexto deixam resto 2), qualquer data fixa avança 1 dia da semana em anos comuns e 2 dias da semana após o dia 29 de fevereiro dos anos bissextos.',
      },
      {
        heading: 'Dia da Semana e Prazos: Sábado, Feriado e Prorrogação do Vencimento',
        body: 'Saber em qual dia da semana cai uma data é o primeiro passo para conferir um prazo — mas não é o único. O sábado conta como dia útil para o pagamento do salário, pela Instrução Normativa nº 2 do MTE: o 5º dia útil do mês inclui o sábado, salvo quando ele cai em feriado. Já para prazos bancários, processuais e da maioria dos contratos, o sábado não é dia útil: só contam segunda a sexta-feira, excluídos os feriados. E há a regra da prorrogação: quando um prazo vence em sábado, domingo ou feriado, o vencimento passa para o próximo dia útil (Código Civil, art. 132, § 1º). Exemplo: uma conta com vencimento no sábado pode ser paga na segunda-feira sem multa por atraso — mas confira o contrato, porque alguns prazos contam em dias corridos e não se prorrogam.',
      },
    ],
    scenarios: [
      {
        label: 'Feriado em Quinta-feira ou Terça-feira',
        detail: 'Gera possibilidade de emenda ("ponte") mediante acordo de banco de horas ou compensação.',
      },
      {
        label: 'Feriado caindo no Sábado ou Domingo',
        detail: 'Na CLT não há transferência automática para segunda-feira nem pagamento extra se não houver trabalho.',
      },
    ],
  },
  'horas-trabalhadas': {
    formula: 'Horas Líquidas = (Saída - Entrada) - Intervalo_Almoço | Decimal = Horas + (Minutos ÷ 60)',
    deepSections: [
      {
        heading: 'Regra de Tolerância no Cartão de Ponto (Art. 58 §1º CLT)',
        body: 'Pela CLT, variações de horário no registro de ponto que não excedam 5 minutos por batida — observando o limite máximo de 10 minutos diários na soma total do dia — não são descontadas por atraso nem pagas como hora extra. Passando desse limite, conta-se a totalidade do tempo excedente.',
      },
      {
        heading: 'Cuidado na Conversão de Minutos para Decimal ao Calcular Extras',
        body: 'Um erro muito comum é digitar 8 horas e 45 minutos como "8,45 horas" na calculadora. Na folha de pagamento, 45 minutos equivalem a 45 ÷ 60 = 0,75 hora — portanto o multiplicador correto é 8,75 horas.',
      },
    ],
    scenarios: [
      {
        label: 'Turno 08:00 às 17:48 com 1h00 de almoço',
        detail: 'Jornada diária = 8h48min = 8,80 horas/dia × 5 dias = exatamente 44h00 semanais (escala 5x2 compensada).',
      },
      {
        label: 'Entrada 08:00, Almoço 12:00–13:00, Saída 19:30',
        detail: 'Total trabalhado = 10h30min (2h30min = 2,50h extras além das 8h regulares).',
      },
    ],
  },
  'salario-por-hora': {
    formula: 'Valor Hora Bruto = Salário Mensal ÷ Divisor Mensal (220h / 200h / 180h) | Extra 50% = Hora × 1,50',
    deepSections: [
      {
        heading: 'Entendendo os Divisores Oficiais CLT (220h, 200h, 180h e 150h)',
        body: 'O divisor mensal já inclui o Descanso Semanal Remunerado (DSR). Quem trabalha 44h por semana tem divisor 220 (e não 176h); quem trabalha 40h/semana usa 200h; em escalas de 36h/semana (como 6h/dia em 6 dias ou certos turnos) o divisor é 180h; e em jornadas de 30h semanais (5 dias de 6h), o divisor é 150h.',
      },
      {
        heading: 'Usando o Valor da Sua Hora Líquida Para Precificar Projetos e Horas Extras',
        body: 'Além do valor bruto contratual, calcular o valor líquido efetivo da sua hora trabalhada ajuda a avaliar se uma hora extra realmente compensa o cansaço ou quanto você precisa cobrar por hora em trabalhos extras como autônomo/freelancer.',
      },
    ],
    scenarios: [
      {
        label: 'Salário R$ 3.300,00 em Jornada de 44h (Divisor 220h)',
        detail: 'Hora normal: R$ 15,00/h | Hora Extra 50%: R$ 22,50/h | Hora Extra 100%: R$ 30,00/h.',
      },
      {
        label: 'Mesmo Salário R$ 3.300,00 em Jornada de 40h (Divisor 200h)',
        detail: 'Hora normal sobe para R$ 16,50/h (+10% por hora trabalhada).',
      },
    ],
  },
  'vale-refeicao-diario': {
    formula: 'Orçamento Diário = Crédito Mensal de VR/VA ÷ Dias Úteis / Presenciais Trabalhados no Mês',
    deepSections: [
      {
        heading: 'Planejamento Semanal Para o Saldo Não Acabar Antes do Dia 20',
        body: 'Meses no Brasil variam entre 19 e 23 dias úteis de trabalho presencial. Dividir o benefício mensal exatamente pelos dias que você almoçará fora define um teto diário realista — evitando gastar demais nas primeiras duas semanas e precisar completar com dinheiro do salário líquido no fim do mês.',
      },
      {
        heading: 'Regras Legais do PAT Sobre Desconto e Uso de VR/VA',
        body: 'Empresas inscritas no Programa de Alimentação do Trabalhador (PAT) podem descontar até 20% do valor do benefício concedido (embora muitas descontem valores simbólicos menores), mantendo isenção de INSS e FGTS sobre o benefício. Pelo decreto vigente, o saldo destina-se exclusivamente à alimentação/refeições.',
      },
    ],
    scenarios: [
      {
        label: 'VR de R$ 880,00/mês em Mês com 22 Dias Úteis',
        detail: 'Orçamento exato de R$ 40,00 por refeição diária (ou R$ 50,00/dia se trabalhar híbrido 4x/sem em ~17,5 dias).',
      },
      {
        label: 'Economizando R$ 5/dia Levando Marmita 2x na Semana',
        detail: 'Libera ~R$ 40 a R$ 100/mês extras que acumulam para compras de supermercado no VA.',
      },
    ],
  },
};
