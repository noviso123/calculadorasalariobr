// Leva 3 — W2: guia novo /guia/plr (PLR — Participação nos Lucros ou
// Resultados).
import type { GuideArticleData } from '../guideArticles';

export const ARTICLE: GuideArticleData = {
  slug: 'plr',
  title: 'PLR 2026: o que é, tabela do IR e quem tem direito',
  description:
    'Guia da PLR 2026: o que é a Participação nos Lucros ou Resultados, quem tem direito, a tabela exclusiva do IR na fonte e exemplos de PLR líquida.',
  h1: 'PLR 2026: o que é, quem tem direito e quanto de imposto paga — guia completo',
  summary:
    'A PLR é a Participação nos Lucros ou Resultados: um valor extra que a empresa paga aos empregados quando metas ou lucros combinados em acordo são atingidos, regulada pela Lei nº 10.101/2000. Ela não é salário: não tem INSS nem FGTS e não entra no 13º, nas férias ou na rescisão. O imposto de renda é retido exclusivamente na fonte, por uma tabela anual própria, isenta até R$ 8.214,40 no ano — e a isenção de R$ 5.000,00 por mês do salário não vale para ela. Este guia explica quem tem direito, como funciona a negociação, a tabela completa do IR com exemplos resolvidos de R$ 5.000,00, R$ 10.000,00 e R$ 20.000,00, a diferença para bônus e prêmio e o que fazer se a empresa não pagar.',
  updatedAt: '08/12/2026',
  updatedIso: '2026-12-08',
  calculatorTo: '/irpf-simulador',
  calculatorLabel: 'Simular o IRRF no simulador de IRPF',
  relatedLinks: [
    { to: '/guia/irpf-2026', label: 'Guia: IRPF 2026 — isenção de R$ 5.000, tabela e declaração' },
    { to: '/guia/salario-liquido-2026', label: 'Guia: Salário líquido 2026' },
    { to: '/decimo-terceiro', label: 'Calculadora de 13º salário' },
    { to: '/guia/rescisao-clt', label: 'Guia: Rescisão CLT' },
  ],
  faqs: [
    {
      q: 'Quem tem direito a receber PLR?',
      a: 'Em regra, todos os empregados CLT abrangidos pelo programa negociado na empresa — incluindo quem está no período de experiência e, conforme o acordo, temporários, de forma proporcional ao tempo trabalhado. O direito só existe se houver acordo ou convenção coletiva, comissão paritária ou previsão no contrato: nenhuma empresa é obrigada por lei a pagar PLR. Empregados domésticos, servidores públicos, estagiários e prestadores PJ não recebem PLR pela Lei nº 10.101/2000.',
    },
    {
      q: 'Qual é o imposto de renda da PLR em 2026?',
      a: 'A PLR é tributada exclusivamente na fonte, por uma tabela anual própria da Lei nº 10.101/2000, sem se somar ao salário: até R$ 8.214,40 no ano é isenta; de R$ 8.214,41 a R$ 9.922,28, 7,5% (dedução de R$ 616,08); de R$ 9.922,29 a R$ 13.167,00, 15% (R$ 1.360,25); de R$ 13.167,01 a R$ 16.380,38, 22,5% (R$ 2.347,78); acima de R$ 16.380,38, 27,5% (R$ 3.166,80). A isenção de R$ 5.000,00 por mês do salário não vale para a PLR.',
    },
    {
      q: 'PLR tem desconto de INSS ou FGTS?',
      a: 'Não. A PLR não é salário e não constitui base de incidência de nenhum encargo trabalhista (Lei nº 10.101/2000, art. 3º): não há desconto de INSS do trabalhador, não há INSS patronal sobre ela e não há depósito de 8% de FGTS. O único desconto é o imposto de renda retido na fonte, pela tabela exclusiva da PLR.',
    },
    {
      q: 'A PLR entra no 13º salário, nas férias ou na rescisão?',
      a: 'Não. Por não ter natureza salarial, a PLR não integra a base do 13º salário, das férias, do aviso prévio, da multa de 40% do FGTS nem de nenhum outro direito calculado sobre o salário. Na rescisão, o empregado pode receber a PLR proporcional ao tempo trabalhado no ano, mas só se o acordo ou a convenção previr esse pagamento proporcional.',
    },
    {
      q: 'O que fazer se a empresa não pagar a PLR prometida?',
      a: 'Primeiro, confira o acordo ou a convenção coletiva da categoria: é ele que define quem recebe, as metas e as datas de pagamento. Se o pagamento era devido e não veio, procure o sindicato da categoria ou a comissão paritária que negociou o programa; também é possível denunciar ao Ministério do Trabalho e Emprego ou entrar com ação na Justiça do Trabalho, respeitando o prazo de 2 anos após o fim do contrato e 5 anos retroativos.',
    },
  ],
  sections: [
    {
      heading: '1. O que é PLR e por que ela não é salário',
      paragraphs: [
        'A PLR é a Participação nos Lucros ou Resultados: um valor extra que a empresa paga aos empregados quando metas ou resultados combinados previamente são atingidos. Ela é um direito previsto no art. 7º, inciso XI, da Constituição Federal — participação nos lucros, ou resultados, desvinculada da remuneração — e regulamentada pela Lei nº 10.101/2000, conhecida como Lei da PLR. Na prática, é uma fatia do lucro ou do resultado da empresa dividida com quem ajudou a produzi-lo.',
        'O ponto que define tudo sobre a PLR é a sua natureza: ela não é salário. O art. 3º da Lei nº 10.101/2000 diz que a participação não substitui nem complementa a remuneração devida a qualquer empregado, não constitui base de incidência de qualquer encargo trabalhista e não se lhe aplica o princípio da habitualidade. Isso significa que a empresa não pode trocar salário ou reajuste por PLR, que a PLR não gera reflexos em outros direitos e que recebê-la todos os anos não a transforma em salário.',
        'O nome já diz as duas modalidades possíveis. Na participação nos lucros, o pagamento depende de a empresa ter lucro no período: sem lucro, não há PLR. Na participação nos resultados, o pagamento depende do atingimento de metas — produtividade, qualidade, faturamento, redução de custos ou outros indicadores — mesmo que a empresa não tenha fechado o período com lucro. Muitas empresas combinam as duas coisas: uma parte atrelada ao lucro e outra às metas. O que vale é o que estiver escrito no instrumento negociado.',
        'Para o trabalhador, a consequência prática mais importante dessa natureza não salarial é o bolso: sobre a PLR não incide INSS nem FGTS, e o imposto de renda segue uma tabela própria, bem mais leve que a do salário (seções 5 e 7). Para a empresa, a vantagem é simétrica: ela distribui parte do resultado sem criar encargo trabalhista permanente. Mas essa vantagem só existe quando a PLR é paga dentro das regras da lei. Paga fora delas — sem negociação, sem critérios objetivos, como pagamento unilateral — ela pode ser descaracterizada pela Justiça do Trabalho e passar a ser tratada como salário, com todos os reflexos.',
      ],
    },
    {
      heading: '2. Quem tem direito à PLR — e quem fica de fora',
      paragraphs: [
        'Nenhuma empresa é obrigada por lei a pagar PLR. O direito nasce de um instrumento negociado: convenção ou acordo coletivo com o sindicato, ou comissão paritária escolhida pelas partes, com a participação de um representante indicado pelo sindicato da categoria (Lei nº 10.101/2000, art. 2º). Se a empresa não tem PLR prevista em acordo, convenção, regulamento negociado ou contrato, não há obrigação de pagar — e não adianta a empresa ter lucrado muito no ano.',
        'Quando o programa existe, em regra têm direito todos os empregados contratados sob o regime CLT abrangidos por ele. Quem está no período de experiência também entra, de forma proporcional ao tempo trabalhado, se o acordo assim previr. Trabalhadores temporários seguem a mesma lógica: o direito depende do que diz o instrumento. A lei veda a discriminação (art. 5º): a empresa não pode distribuir PLR só para alguns empregados e excluir outros do mesmo grupo de forma arbitrária. Critérios diferenciados por cargo, setor ou nível hierárquico são válidos — gerentes podem receber percentuais maiores que operadores, por exemplo — desde que definidos de forma objetiva no acordo.',
        'Alguns grupos ficam fora da Lei nº 10.101/2000. O empregado doméstico não tem direito à PLR por essa lei, porque o empregador doméstico é pessoa física e não é equiparado a empresa, e a lei disciplina a participação dos empregados de empresas. Servidores públicos seguem regime próprio e não entram na lei. Estagiários, regidos pela Lei nº 11.788/2008, não são empregados CLT e não têm direito. Autônomos, freelancers e prestadores de serviço PJ também não, por não terem vínculo empregatício. Sócios e diretores estatutários sem vínculo de emprego igualmente não recebem PLR pelo regime da Lei nº 10.101/2000, que trata dos empregados.',
        'Na dúvida sobre o seu caso, o documento que decide é o instrumento coletivo da sua categoria ou o acordo da sua empresa. Ele diz quem está abrangido, qual é o período de apuração, quais são as metas e quando o pagamento acontece. Peça uma cópia ao RH ou ao sindicato: é um direito seu conhecer as regras do programa antes do período começar, e não depois de ele terminar.',
      ],
    },
    {
      heading: '3. Como funciona: negociação, metas e periodicidade',
      paragraphs: [
        'A PLR começa na negociação. A empresa e os empregados definem, antes do período de apuração, as regras do programa: quais metas serão medidas, quanto vale cada meta, quem participa, qual é o período avaliado e quando o pagamento acontece. O instrumento decorrente da negociação deve trazer regras claras e objetivas sobre os direitos da participação — sem critérios vagos ou decididos depois do resultado. Essa negociação prévia é o que separa a PLR de um bônus decidido unilateralmente pelo patrão (seção 8).',
        'As metas mais comuns combinam um indicador geral da empresa — lucro, faturamento ou resultado operacional — com indicadores por área ou por empregado, como produtividade, qualidade, absenteísmo ou satisfação do cliente. O modelo pode ser de meta geral, em que todos recebem se a empresa bater o resultado; de metas individuais ou por setor, em que cada um recebe conforme o seu desempenho; ou combinado, em que é preciso bater a meta geral e a individual. O valor pode ser igual para todos, proporcional ao salário ou calculado por faixas e pesos definidos no acordo.',
        'A periodicidade tem um limite legal rígido: a PLR pode ser paga no máximo duas vezes no mesmo ano civil, com intervalo mínimo de um trimestre civil entre os pagamentos (Lei nº 10.101/2000, art. 3º, § 3º). Na prática, as empresas pagam em uma parcela única — geralmente no início do ano seguinte, depois de apurado o resultado — ou em duas parcelas, como uma antecipação no meio do ano e o saldo no ano seguinte. Pagar PLR todo mês, ou em três ou quatro parcelas no mesmo ano, descaracteriza o benefício: pagamentos frequentes demais passam a ter cara de salário.',
        'Também é vedado o pagamento de qualquer antecipação ou distribuição de valores a título de PLR que não esteja vinculada aos resultados obtidos. Em outras palavras, a empresa não pode chamar de PLR um valor fixo pago por liberalidade, sem meta e sem apuração de resultado. E o valor da PLR não é garantido: se as metas não forem atingidas, ou se não houver lucro no modelo de participação nos lucros, o pagamento pode ser zero naquele período — desde que as regras estivessem claras no acordo desde o início.',
      ],
    },
    {
      heading: '4. O que a empresa pode e não pode fazer',
      paragraphs: [
        'A empresa pode definir metas e critérios objetivos de distribuição, desde que negociados e escritos no acordo antes do período de apuração. Pode pagar em uma ou duas parcelas por ano, condicionar o pagamento ao atingimento das metas, diferenciar os valores por cargo ou setor com critérios objetivos e definir um período de apuração — por exemplo, o ano civil ou o ano fiscal da empresa. Pode também estabelecer uma proporcionalidade pelo tempo trabalhado, de modo que quem entrou no meio do período receba a parte proporcional aos meses trabalhados.',
        'A empresa não pode usar a PLR para substituir salário, reajuste salarial ou qualquer verba remuneratória: o art. 3º da Lei nº 10.101/2000 proíbe expressamente que a participação substitua ou complemente a remuneração. Não pode pagar PLR de forma unilateral, sem negociação com os empregados ou o sindicato, nem sem vincular o pagamento a metas ou resultados. Não pode excluir arbitrariamente um empregado que cumpriu os critérios estabelecidos no acordo, nem mudar as regras no meio do período para reduzir o valor devido.',
        'A empresa também não pode pagar a PLR mais de duas vezes no mesmo ano civil, nem com intervalo menor que um trimestre entre as parcelas. Não pode descontar INSS ou FGTS sobre a PLR — e se descontar, o desconto é indevido (seção 7). E não pode atrasar o pagamento além do que o acordo prevê sem consequência: vencido o prazo pactuado, o valor é devido e pode ser cobrado, inclusive judicialmente.',
        'Para o trabalhador, o controle prático é simples: guarde o acordo ou a convenção, acompanhe as metas do seu setor e confira o demonstrativo de pagamento quando a PLR cair. O demonstrativo deve mostrar o valor bruto, o imposto retido e o líquido — sem INSS e sem FGTS. Se o valor vier diferente do esperado, a primeira pergunta é sempre a mesma: o que diz o acordo sobre aquela meta e aquele período.',
      ],
    },
    {
      heading: '5. O imposto da PLR: tributação exclusiva na fonte e a tabela própria de 2026',
      paragraphs: [
        'O ponto central da PLR é o imposto. Ela é tributada exclusivamente na fonte, em separado dos demais rendimentos, no ano em que é paga, com uma tabela progressiva anual própria, prevista no art. 3º, § 5º, e no Anexo da Lei nº 10.101/2000. Exclusiva na fonte significa três coisas: a PLR não se soma ao salário do mês para calcular o IRRF mensal; ela não entra no ajuste anual da declaração; e o imposto retido na fonte é definitivo — não há imposto a pagar nem a restituir sobre a PLR depois.',
        'A tabela vigente em 2026 é a publicada pela Receita Federal na página de tributação de 2026, em vigor desde maio de 2025 (Lei nº 15.191/2025), e não foi alterada pela reforma do IR de 2026. É uma tabela anual: o que conta é o total de PLR recebido no ano civil, somando todas as parcelas. Até R$ 8.214,40 no ano, a PLR é isenta. De R$ 8.214,41 a R$ 9.922,28, a alíquota é de 7,5%, com parcela a deduzir de R$ 616,08. De R$ 9.922,29 a R$ 13.167,00, a alíquota é de 15%, com dedução de R$ 1.360,25. De R$ 13.167,01 a R$ 16.380,38, a alíquota é de 22,5%, com dedução de R$ 2.347,78. Acima de R$ 16.380,38, a alíquota é de 27,5%, com dedução de R$ 3.166,80.',
        'Atenção a uma confusão muito comum: a isenção de R$ 5.000,00 por mês criada pela Lei nº 15.270/2025 vale para os rendimentos tributáveis sujeitos à incidência mensal, ou seja, para o salário. Ela não vale para a PLR. A PLR continua com a sua tabela própria, com isenção anual de R$ 8.214,40. Quem recebe PLR de R$ 5.000,00 no ano não paga imposto — mas não por causa da lei do salário, e sim porque R$ 5.000,00 está abaixo do limite de isenção da tabela da PLR.',
        'A conta é a mesma das outras tabelas do imposto de renda: imposto = base de cálculo × alíquota da faixa − parcela a deduzir. A base é o total de PLR recebido no ano, e a única dedução admitida na base é a pensão alimentícia paga em dinheiro por decisão judicial, acordo homologado na Justiça ou separação ou divórcio consensual por escritura pública, desde que corresponda a esse rendimento (Lei nº 10.101/2000, art. 3º, § 10). Não há dedução por dependentes nem desconto simplificado na PLR: os R$ 189,59 por dependente e o desconto simplificado de R$ 607,20 valem para o salário, não para a PLR.',
        'Quando a PLR é paga em duas parcelas, o imposto da segunda parcela é calculado sobre o total acumulado no ano, abatendo o imposto já retido na primeira. É o chamado recálculo: a empresa soma as duas parcelas, aplica a tabela sobre o total, e desconta o que já foi retido. Assim, quem recebeu a primeira parcela isenta e, com a segunda, ultrapassa o limite de isenção, paga o imposto só sobre o excedente acumulado — e nunca duas vezes sobre o mesmo valor. Um exemplo com duas parcelas está na seção 6.',
      ],
    },
    {
      heading: '6. Exemplos resolvidos: PLR de R$ 5.000,00, R$ 10.000,00 e R$ 20.000,00',
      paragraphs: [
        'Exemplo 1 — PLR de R$ 5.000,00 no ano. O valor está abaixo do limite de isenção de R$ 8.214,40: imposto retido R$ 0,00 e PLR líquida de R$ 5.000,00. Alíquota efetiva de 0%. É o caso mais comum de quem recebe uma PLR modesta: o valor cai integralmente, sem nenhum desconto.',
        'Exemplo 2 — PLR de R$ 10.000,00 no ano. O valor cai na faixa de 15%: R$ 10.000,00 × 15% = R$ 1.500,00, menos a parcela a deduzir de R$ 1.360,25, resultando em imposto retido de R$ 139,75. PLR líquida de R$ 9.860,25. Alíquota efetiva de 1,40%. Repare como o imposto é baixo: apesar de a alíquota da faixa ser 15%, a parcela a deduzir absorve quase todo o imposto.',
        'Exemplo 3 — PLR de R$ 20.000,00 no ano. O valor cai na faixa de 27,5%: R$ 20.000,00 × 27,5% = R$ 5.500,00, menos a parcela a deduzir de R$ 3.166,80, resultando em imposto retido de R$ 2.333,20. PLR líquida de R$ 17.666,80. Alíquota efetiva de 11,67% — menos da metade da alíquota nominal da faixa, por causa da dedução.',
        'Exemplo 4 — PLR de R$ 15.000,00 no ano. Faixa de 22,5%: R$ 15.000,00 × 22,5% = R$ 3.375,00, menos R$ 2.347,78, resultando em imposto retido de R$ 1.027,22. PLR líquida de R$ 13.972,78. Alíquota efetiva de 6,85%.',
        'Exemplo 5 — PLR em duas parcelas de R$ 6.000,00. Na primeira parcela, o total acumulado no ano é R$ 6.000,00, abaixo da isenção: imposto retido R$ 0,00, líquido de R$ 6.000,00. Na segunda parcela, o acumulado vai a R$ 12.000,00, faixa de 15%: R$ 12.000,00 × 15% = R$ 1.800,00, menos R$ 1.360,25, totalizando R$ 439,75 de imposto no ano; como nada foi retido na primeira parcela, os R$ 439,75 são retidos integralmente na segunda. Líquido da segunda parcela: R$ 5.560,25. Líquido total do ano: R$ 11.560,25.',
        'Para calibrar o olhar, veja onde o imposto começa de fato. Com PLR de R$ 9.000,00 no ano, o imposto é de R$ 58,92 (R$ 9.000,00 × 7,5% − R$ 616,08), com líquido de R$ 8.941,08. No topo da faixa de 7,5%, com PLR de R$ 9.922,28, o imposto é de R$ 128,09. No topo da faixa de 15%, com PLR de R$ 13.167,00, o imposto é de R$ 614,80. E no topo da faixa de 22,5%, com PLR de R$ 16.380,38, o imposto é de R$ 1.337,81. A alíquota efetiva cresce devagar: 0% até R$ 8.214,40, 1,40% em R$ 10.000,00, 6,85% em R$ 15.000,00 e 11,67% em R$ 20.000,00.',
      ],
    },
    {
      heading: '7. PLR não tem INSS nem FGTS — e a diferença no bolso é grande',
      paragraphs: [
        'A PLR não tem desconto de INSS do trabalhador, não gera INSS patronal para a empresa e não tem depósito de 8% de FGTS. Isso decorre diretamente da sua natureza não salarial (Lei nº 10.101/2000, art. 3º): sem natureza de remuneração, não há base para encargo trabalhista ou previdenciário. O único desconto na PLR é o imposto de renda retido na fonte, pela tabela da seção 5.',
        'A comparação com o salário mostra o tamanho da diferença. Os mesmos R$ 10.000,00 pagos como salário em um mês teriam INSS de R$ 988,09 e IRRF mensal de R$ 1.569,55, totalizando R$ 2.557,64 de descontos. Pagos como PLR, os mesmos R$ 10.000,00 têm apenas R$ 139,75 de imposto de renda — uma diferença de R$ 2.417,89 a favor da PLR. É por isso que empresas e empregados preferem a PLR ao aumento salarial quando o objetivo é distribuir resultado: o valor chega quase integral ao trabalhador.',
        'Essa vantagem tem um outro lado, que precisa ser dito com clareza: a PLR não conta para a aposentadoria, porque não há contribuição ao INSS sobre ela, e não aumenta o saldo do FGTS, porque não há depósito sobre ela. Quem recebe PLR alta todos os anos não deve contar com esse valor na hora de estimar a aposentadoria pelo INSS nem o saldo para saque do FGTS. A PLR é renda extra, não base de direitos.',
        'Se aparecer desconto de INSS ou de FGTS no demonstrativo da sua PLR, desconfie: o desconto é indevido. Confira o holerite ou o demonstrativo separadamente — a PLR deve vir discriminada, com o bruto, o IRRF retido pela tabela exclusiva e o líquido, sem nenhuma linha de INSS ou FGTS. Se o desconto existir, peça a correção ao RH e, se não resolver, leve o caso ao sindicato.',
      ],
    },
    {
      heading: '8. PLR, bônus, prêmio e abono: qual é a diferença',
      paragraphs: [
        'Bônus é o termo genérico do mercado para qualquer pagamento extra, mas juridicamente ele não tem um regime próprio como a PLR. Quando o bônus é pago por liberalidade do empregador, sem negociação coletiva e sem vinculação a metas ou resultados apurados, ele tende a ser tratado como salário: integra a remuneração, sofre INSS e FGTS, entra na tabela mensal do IRRF e gera reflexos em férias, 13º e rescisão. A diferença prática é o instrumento: a PLR nasce de negociação formal com regras prévias; o bônus unilateral nasce da decisão da empresa.',
        'O prêmio tem previsão na CLT (art. 457, § 4º): são liberalidades concedidas pelo empregador em dinheiro, bens ou serviços ao empregado ou grupo de empregados, em razão de desempenho superior ao ordinariamente esperado. O prêmio também não integra o salário, desde que concedido nessas condições. A diferença para a PLR é a origem e o objeto: o prêmio recompensa desempenho individual superior, pode ser concedido por ato unilateral do empregador e não precisa de negociação coletiva nem de apuração de lucro ou resultado da empresa. A PLR, por outro lado, é sempre coletiva na origem — negociada — e sempre vinculada a metas ou resultados.',
        'O abono é um pagamento eventual, geralmente em valor fixo, concedido pela empresa em situações específicas — por exemplo, um abono no fim do ano. Sem previsão em acordo e sem vinculação a resultados, o abono segue o mesmo destino do bônus unilateral: natureza salarial, com INSS, FGTS e IRRF mensal. A regra de ouro para distinguir os quatro é perguntar três coisas: houve negociação coletiva ou comissão paritária? O pagamento está vinculado a metas ou resultados apurados? Está escrito num instrumento com regras claras e objetivas? Se a resposta for sim às três, é PLR. Se for não, o valor provavelmente é salário com outro nome — e deve ser tributado como tal.',
        'Essa distinção importa também para a empresa. Chamar de PLR um pagamento que na verdade é bônus unilateral não protege a empresa: se a Justiça do Trabalho entender que não houve negociação nem vinculação a resultados, o valor pode ser reclassificado como salário, com cobrança retroativa de INSS, FGTS e reflexos. Por isso empresas sérias formalizam o programa de PLR com assessoria jurídica e mantêm o acordo arquivado e acessível aos empregados.',
      ],
    },
    {
      heading: '9. PLR no 13º salário, nas férias e na rescisão',
      paragraphs: [
        'A PLR não integra o 13º salário. O 13º é calculado sobre a remuneração do mês de dezembro — salário base mais adicionais de natureza salarial, como horas extras habituais, insalubridade e periculosidade — e a PLR, por não ser salário, fica de fora da base. O mesmo vale para as férias: o terço constitucional e a remuneração das férias são calculados sobre o salário, sem a PLR. Receber PLR não aumenta nem o 13º nem as férias.',
        'Na rescisão, a PLR também não entra nas verbas calculadas sobre o salário: saldo de salário, aviso prévio, férias proporcionais e vencidas, 13º proporcional e multa de 40% do FGTS são calculados sem a PLR. O que pode existir na rescisão é o pagamento da PLR proporcional ao tempo trabalhado no ano — mas só se o acordo ou a convenção coletiva previr esse pagamento. Muitos acordos preveem que o empregado dispensado sem justa causa durante o período de apuração recebe a PLR proporcional aos meses trabalhados; outros exigem que o empregado esteja na empresa na data do pagamento. O que decide é o instrumento: leia a cláusula de proporcionalidade antes de assumir que vai receber ou que não vai receber.',
        'Um exemplo ajuda a entender a proporcionalidade. Se o acordo prevê PLR anual de R$ 12.000,00 para quem trabalhou o ano inteiro e o empregado foi dispensado sem justa causa após 6 meses, a PLR proporcional seria de R$ 6.000,00 — isenta de imposto pela tabela anual, com líquido de R$ 6.000,00. Se o mesmo acordo exigisse estar empregado na data do pagamento, o empregado dispensado não receberia nada. Por isso, na rescisão, a pergunta certa ao RH ou ao sindicato não é "tenho direito à PLR?", e sim "o que o acordo diz sobre a PLR proporcional de quem saiu no meio do período?".',
        'Também não há incidência de PLR sobre o aviso prévio indenizado nem sobre a multa do FGTS, e a PLR recebida no ano da dispensa não altera o valor do seguro-desemprego, que é calculado sobre a média dos salários. Em resumo: a PLR é um pagamento à parte, com vida própria, e a rescisão segue o seu curso normal sem ela — exceto pela parcela proporcional, quando o acordo prevê.',
      ],
    },
    {
      heading: '10. PLR na declaração anual e o que fazer se a empresa não pagar',
      paragraphs: [
        'Na declaração anual do Imposto de Renda, a PLR recebida em 2026 vai para a ficha de Rendimentos Sujeitos à Tributação Exclusiva/Definitiva, com o valor que aparece no informe de rendimentos fornecido pela empresa. Ela não entra na ficha de rendimentos tributáveis recebidos de pessoa jurídica e não se soma ao salário na declaração. Como o imposto já foi retido definitivamente na fonte, não há ajuste a fazer sobre a PLR: nem imposto a pagar, nem restituição a receber por causa dela.',
        'Se a empresa não pagar a PLR que era devida, o primeiro passo é conferir o acordo ou a convenção coletiva: quem recebe, quais eram as metas, qual era o prazo e se as metas foram de fato atingidas. Se o pagamento era devido e não veio, procure o sindicato da categoria ou a comissão paritária que negociou o programa — muitas vezes o atraso é um erro administrativo ou uma divergência sobre a apuração das metas, e se resolve na negociação. Também é possível fazer uma denúncia ao Ministério do Trabalho e Emprego.',
        'Se a via administrativa não resolver, cabe ação na Justiça do Trabalho para cobrar a PLR, respeitando o prazo de 2 anos contados do fim do contrato de trabalho e o limite de 5 anos retroativos a partir do ajuizamento (Constituição Federal, art. 7º, XXIX). Guarde os documentos: o acordo ou a convenção, os demonstrativos de metas, os holerites do período e qualquer comunicação da empresa sobre o programa. Sem o instrumento negociado, é muito mais difícil provar o direito — e sem ele, na verdade, o direito pode nem existir, porque a PLR só existe quando há programa instituído.',
        'Para simular o impacto do imposto sobre os seus rendimentos, use o simulador de IRPF do site: ele calcula o IRRF mensal sobre o salário pela tabela de 2026, o que ajuda a comparar quanto os mesmos R$ 10.000,00 custariam de imposto como salário — R$ 1.569,55 de IRRF mais R$ 988,09 de INSS — e como PLR — apenas R$ 139,75 de imposto. A comparação deixa claro por que a PLR é a forma mais eficiente de distribuir resultado, e por que vale a pena acompanhar o acordo da sua empresa.',
      ],
    },
    {
      heading: '11. Erros comuns sobre a PLR',
      paragraphs: [
        'O primeiro erro é achar que a PLR é obrigatória. Não é: sem acordo, convenção ou programa negociado, a empresa não deve nada a título de PLR, mesmo tendo lucrado. O segundo erro é confundir a PLR com o 14º salário: não existe 14º salário na lei, e a PLR não é um salário extra — é uma participação condicionada a metas ou resultados.',
        'O terceiro erro é aplicar a tabela do salário à PLR. A PLR tem tabela própria, anual e exclusiva na fonte, e a isenção de R$ 5.000,00 por mês do salário não vale para ela. Quem calcula o imposto da PLR pela tabela mensal erra feio — para mais, quase sempre. O quarto erro é achar que a PLR conta para a aposentadoria ou para o FGTS: não conta, porque não há contribuição sobre ela. E o quinto erro é esperar que a PLR aumente o 13º, as férias ou a rescisão: por não ter natureza salarial, ela não gera nenhum desses reflexos.',
        'Por fim, o erro mais caro para a empresa: pagar PLR sem negociação formal, em parcelas mensais ou sem metas definidas, e descobrir depois que o valor foi reclassificado como salário, com cobrança de INSS, FGTS e reflexos retroativos. Para o trabalhador, o erro simétrico é não guardar o acordo: sem ele, não há como conferir se o valor pago está certo, se as metas foram medidas como combinado ou se a PLR proporcional da rescisão era devida. Guarde o instrumento, acompanhe as metas e confira o demonstrativo — a PLR é um direito negociado, e direito negociado se verifica no papel.',
      ],
    },
  ],
  sources: [
    { label: 'Lei nº 10.101/2000 — Participação nos Lucros ou Resultados', url: 'https://www.planalto.gov.br/ccivil_03/leis/l10101.htm' },
    { label: 'Receita Federal — Tributação de 2026 (tabela da PLR)', url: 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026' },
    { label: 'Constituição Federal, art. 7º, XI (participação nos lucros)', url: 'https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm' },
    { label: 'CLT — Decreto-Lei nº 5.452/1943 (art. 457, § 4º, prêmios)', url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm' },
  ],
};
