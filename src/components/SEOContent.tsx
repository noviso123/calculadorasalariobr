import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ViewType } from '../types';
import {
  ACTIVE_YEAR,
  COMPARATIVE_YEAR,
  INSS_CEILING,
  INSS_MAX_CONTRIBUTION,
  MEI_DAS_BOTH,
  MEI_DAS_COMMERCE,
  MEI_DAS_INSS_5_PERCENT,
  MEI_DAS_SERVICES,
  MINIMUM_WAGE,
  PIS_BASE_YEAR,
  PIS_INCOME_LIMIT,
  PIS_MAX_VALUE,
  UNEMPLOYMENT_MAX_VALUE,
  UNEMPLOYMENT_MIN_VALUE,
} from '../config/taxConstants';
import { calculateSalary, calculateThirteenth, calculateVacation } from '../services/taxService';
import { formatCurrency } from '../utils/formatters';
import { ShieldCheck, ChevronRight, FileText, HelpCircle, ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import Schema from './Schema';
import AdUnit from './AdUnit';
import { ADSENSE_SLOTS } from '../config/adSlots';
import { ROUTE_GUIDES } from '../data/routeGuides';
import { ROUTE_FOUNDATIONS } from '../data/routeFoundations';
import { CATEGORY_BLOG_ARTICLES } from '../data/categoryArticles';
import { ROUTE_DEEP_CONTENT } from '../data/routeDeepContent';
import { formatDateBR, getRouteDateForView, RouteDate } from '../data/routeDates';
import DirectAnswer from './DirectAnswer';

const InternalLink = ({ to, label }: { to: string; label: string }) => (
  <Link
    to={to}
    className="text-blue-600 font-bold hover:underline cursor-pointer inline-flex items-center gap-1"
  >
    {label}
    <ChevronRight size={12} strokeWidth={3} />
  </Link>
);

const FaqDetails = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <details className="group border-t border-slate-100 py-4">
    <summary className="flex items-center justify-between cursor-pointer list-none font-bold text-slate-700 hover:text-blue-700 transition-colors gap-3">
      <span className="flex items-center gap-2.5 text-sm md:text-base">
        <HelpCircle size={18} className="text-blue-500 shrink-0" />
        {title}
      </span>
      <span className="text-slate-500 text-xs font-black group-open:rotate-180 transition-transform shrink-0">▼</span>
    </summary>
    <div className="mt-3 pl-7 text-sm text-slate-600 leading-relaxed space-y-2">{children}</div>
  </details>
);

const SALARY_REFERENCE_POINTS = [
  MINIMUM_WAGE, 2000, 2500, 3000, 3500, 4000, 5000, 6000, 7350, INSS_CEILING, 10000, 15000,
];

const RELATED_TOOLS: { view: ViewType; to: string; title: string; desc: string }[] = [
  { view: 'salary', to: '/', title: `Salário Líquido ${ACTIVE_YEAR}`, desc: 'INSS, IRRF e FGTS mensais' },
  { view: 'tables', to: '/tabela-inss-irrf', title: `Tabelas INSS e IRRF ${ACTIVE_YEAR}`, desc: `Base ${ACTIVE_YEAR} e comparativo ${COMPARATIVE_YEAR}` },
  { view: 'vacation', to: '/ferias', title: 'Férias CLT', desc: '1/3 constitucional, abono e faltas' },
  { view: 'thirteenth', to: '/decimo-terceiro', title: '13º Salário', desc: '1ª e 2ª parcelas com descontos' },
  { view: 'termination', to: '/rescisao', title: 'Rescisão (TRCT)', desc: 'Aviso, multa 40% FGTS e acordo' },
  { view: 'overtime', to: '/horas-extras', title: 'Horas Extras & DSR', desc: '50%, 100% e noturno 52m30s' },
  { view: 'unemployment', to: '/seguro-desemprego', title: 'Seguro-Desemprego', desc: `Valor e parcelas MTE ${ACTIVE_YEAR}` },
  { view: 'fgts', to: '/fgts', title: 'FGTS & Aniversário', desc: 'Projeção de saldo e 7 faixas' },
  { view: 'pis', to: '/pis-pasep', title: `PIS / PASEP ${ACTIVE_YEAR}`, desc: `Limite de renda ${formatCurrency(PIS_INCOME_LIMIT)} (EC 135)` },
  { view: 'irpf', to: '/irpf-simulador', title: `Simulador IRPF ${ACTIVE_YEAR}`, desc: 'Redutor Lei 15.270 e alta renda' },
  { view: 'compare', to: '/comparar', title: `CLT vs PJ ${ACTIVE_YEAR}`, desc: `MEI ${formatCurrency(MEI_DAS_SERVICES)}, Fator R e anual` },
  { view: 'employer_cost', to: '/custo-funcionario', title: 'Custo Funcionário', desc: 'Simples Nacional vs Lucro Real' },
];

type RouteCategory =
  | 'clt'
  | 'financiamento'
  | 'investimentos'
  | 'veiculos'
  | 'tempo'
  | 'utilidades'
  | 'saude'
  | 'renda_digital'
  | 'conversores';

const getRouteCategory = (view: string): RouteCategory => {
  if (['calculadora-imc', 'calculadora-agua', 'calculadora-calorias'].includes(view)) {
    return 'saude';
  }
  if (
    [
      'como-ganhar-dinheiro-na-internet',
      'como-ganhar-dinheiro-2027',
      'como-ganhar-renda-extra',
      'salario-exterior-home-office',
      'ganhos-youtube-tiktok',
    ].includes(view)
  ) {
    return 'renda_digital';
  }
  if (
    ['conversor-moedas', 'conversor-medidas', 'conversor-texto', 'calculadora-normal', 'gerador-senhas'].includes(view)
  ) {
    return 'conversores';
  }
  if (['simulador-ipva', 'financiamento-veiculo', 'alcool-ou-gasolina', 'lucro-motorista-app'].includes(view)) {
    return 'veiculos';
  }
  if (
    [
      'financiamento-price-sac',
      'financiamento-imobiliario',
      'minha-casa-minha-vida',
      'consigned',
      'consigned_portability',
      'conversor-juros',
    ].includes(view)
  ) {
    return 'financiamento';
  }
  if (
    [
      'juros-compostos',
      'juros-simples',
      'rendimento-poupanca',
      'simulador-cdb-lci',
      'correcao-ipca',
      'orcamento-pessoal',
      'reserva-emergencia',
      'vista-ou-parcelado',
      'cashback',
      'melhores-cartoes-credito',
    ].includes(view)
  ) {
    return 'investimentos';
  }
  if (
    [
      'feriados-nacionais',
      'dias-entre-datas',
      'dia-da-semana',
      'calculadora-idade',
      'calendario-trabalhista',
      'horas-trabalhadas',
    ].includes(view)
  ) {
    return 'tempo';
  }
  if (
    [
      'consumo-energia',
      'consumo-agua',
      'ar-condicionado',
      'porcentagem',
      'regra-de-tres',
      'calculadora-desconto',
      'preco-de-venda',
      'custo-impressao-3d',
    ].includes(view)
  ) {
    return 'utilidades';
  }
  return 'clt';
};

const CATEGORY_TOOLS: Record<RouteCategory, { to: string; title: string; desc: string }[]> = {
  veiculos: [
    { to: '/financiamento-veiculo', title: 'Financiamento de Veículo', desc: 'Parcelas, entrada e juros totais' },
    { to: '/simulador-ipva', title: 'Simulador de IPVA', desc: 'Cota única com desconto ou parcelado' },
    { to: '/alcool-ou-gasolina', title: 'Álcool ou Gasolina', desc: 'Regra dos 70% e custo por km' },
    { to: '/lucro-motorista-app', title: 'Motorista de App', desc: 'Carro alugado vs próprio e MEI' },
    { to: '/financiamento-price-sac', title: 'Tabela Price vs SAC', desc: 'Compare amortizações e juros' },
    { to: '/vista-ou-parcelado', title: 'À Vista ou Parcelado', desc: 'Vale a pena o desconto à vista?' },
  ],
  financiamento: [
    { to: '/financiamento-price-sac', title: 'Tabela Price vs SAC', desc: 'Compare parcelas fixas e decrescentes' },
    { to: '/financiamento-imobiliario', title: 'Financiamento Imobiliário', desc: 'Simule entrada, prazo e renda' },
    { to: '/minha-casa-minha-vida', title: 'Minha Casa Minha Vida', desc: 'Faixas de renda e subsídio' },
    { to: '/financiamento-veiculo', title: 'Financiamento de Veículo', desc: 'Parcelas, entrada e juros totais' },
    { to: '/portabilidade-consignado', title: 'Portabilidade Consignado', desc: 'Compare taxas e economia total' },
    { to: '/conversor-juros', title: 'Conversor de Taxas', desc: 'Juros mensais para anuais' },
  ],
  investimentos: [
    { to: '/juros-compostos', title: 'Juros Compostos', desc: 'Projeção de aportes e rendimentos' },
    { to: '/simulador-cdb-lci', title: 'CDB vs LCI/LCA', desc: 'Compare rendimento líquido com IR' },
    { to: '/rendimento-poupanca', title: 'Rendimento da Poupança', desc: 'Regra Selic e aniversário mensal' },
    { to: '/correcao-ipca', title: 'Correção pelo IPCA', desc: 'Poder de compra e ganho real' },
    { to: '/reserva-emergencia', title: 'Reserva de Emergência', desc: 'Meta ideal de 6 a 12 meses' },
    { to: '/orcamento-pessoal', title: 'Orçamento 50-30-20', desc: 'Planeje seus gastos mensais' },
  ],
  tempo: [
    { to: '/feriados-nacionais', title: `Feriados Nacionais ${ACTIVE_YEAR}`, desc: 'Obrigatórios, facultativos e .ics' },
    { to: '/dias-entre-datas', title: 'Dias Entre Datas', desc: 'Contagem de dias corridos e úteis' },
    { to: '/dia-da-semana', title: 'Dia da Semana', desc: 'Descubra o dia de qualquer data' },
    { to: '/calculadora-idade', title: 'Calculadora de Idade', desc: 'Anos, meses, dias e aniversário' },
    { to: '/calendario-trabalhista', title: 'Calendário Trabalhista', desc: 'Prazos de folha, 13º e férias' },
    { to: '/horas-trabalhadas', title: 'Horas Trabalhadas', desc: 'Cartão de ponto e intervalos' },
  ],
  utilidades: [
    { to: '/consumo-energia', title: 'Consumo de Energia (kWh)', desc: 'Conta de luz e bandeiras ANEEL' },
    { to: '/consumo-agua', title: 'Consumo e Conta de Água', desc: 'Simule m³, faixas, esgoto e vazamentos' },
    { to: '/ar-condicionado', title: 'Cálculo de BTUs', desc: 'Potência ideal por ambiente' },
    { to: '/porcentagem', title: 'Calculadora de Porcentagem', desc: 'Variações, acréscimos e descontos' },
    { to: '/regra-de-tres', title: 'Regra de Três Simples', desc: 'Proporção direta e inversa' },
    { to: '/preco-de-venda', title: 'Preço de Venda e Margem', desc: 'Markup, taxas e lucro real' },
  ],
  saude: [
    { to: '/calculadora-imc', title: 'Calculadora de IMC', desc: 'Classificação OMS, Idosos 60+ e TMB' },
    { to: '/calculadora-agua', title: 'Água Diária Ideal', desc: 'Litros e copos por peso e treino' },
    { to: '/calculadora-calorias', title: 'Calorias & Macros', desc: 'TMB, TDEE, proteínas e carboidratos' },
    { to: '/calculadora-idade', title: 'Calculadora de Idade', desc: 'Anos, meses, dias e próximo aniversário' },
    { to: '/conversor-medidas', title: 'Conversor de Medidas', desc: 'Peso, altura, volume e temperatura' },
    { to: '/orcamento-pessoal', title: 'Orçamento 50-30-20', desc: 'Organize gastos com saúde e bem-estar' },
  ],
  renda_digital: [
    { to: '/salario-exterior-home-office', title: 'Salário Exterior (USD/EUR)', desc: 'Simples Nacional exportação vs Carnê-Leão' },
    { to: '/ganhos-youtube-tiktok', title: 'YouTube, TikTok & Kwai', desc: 'RPM em dólar, W-8BEN e impostos' },
    { to: '/como-ganhar-dinheiro-na-internet', title: 'Ganhar Dinheiro Online', desc: 'Guia completo + planejador de meta' },
    { to: '/como-ganhar-dinheiro-2027', title: 'Ganhar Dinheiro em 2027', desc: 'IA, moeda forte e planejamento fiscal' },
    { to: '/como-ganhar-renda-extra', title: 'Como Ganhar Renda Extra', desc: 'Apps, revenda, milhas e meta diária' },
    { to: '/preco-de-venda', title: 'Preço de Venda e Margem', desc: 'Taxas de marketplace e lucro líquido' },
    { to: '/custo-impressao-3d', title: 'Custo Impressão 3D', desc: 'Shopee, Mercado Livre e lucro real' },
  ],
  conversores: [
    { to: '/conversor-moedas', title: 'Conversor de Moedas', desc: '15 moedas, IOF, spread e cotação livre' },
    { to: '/conversor-medidas', title: 'Conversor de Medidas', desc: 'Celsius, Fahrenheit, Kelvin, km, kg, GB' },
    { to: '/conversor-texto', title: 'Conversor de Texto', desc: 'Maiúsculo, minúsculo, slug e contador' },
    { to: '/calculadora-normal', title: 'Calculadora Normal', desc: 'Básica, científica, memória e histórico' },
    { to: '/gerador-senhas', title: 'Gerador de Senhas', desc: 'Senhas fortes locais com entropia' },
    { to: '/porcentagem', title: 'Calculadora de Porcentagem', desc: 'Acréscimos, descontos e variações' },
  ],
  clt: RELATED_TOOLS.map(({ to, title, desc }) => ({ to, title, desc })),
};

const CATEGORY_DEEP_DIVE: Record<
  RouteCategory,
  {
    referenceLabel: string;
    referenceText: string;
    practicalTip: string;
    checklist: string[];
    howToInterpret: string;
    commonMistakes: string[];
  }
> = {
  veiculos: {
    referenceLabel: 'Fontes e Normas Automotivas',
    referenceText:
      'Referências baseadas na Tabela FIPE, alíquotas estaduais das SEFAZ, Código de Defesa do Consumidor e padrões de eficiência energética do INMETRO.',
    practicalTip:
      'Compare sempre o Custo Efetivo Total (CET) no financiamento e o gasto real por quilômetro rodado (combustível + manutenção + IPVA/seguro).',
    checklist: [
      'Conferir CET e seguros embutidos antes de assinar o contrato.',
      'Simular entrada maior para reduzir drasticamente o total de juros.',
      'Provisionar IPVA, licenciamento e manutenção preventiva por km.',
    ],
    howToInterpret:
      'Observe principalmente o total de juros pagos ao longo do contrato e o custo real por km ou mês. Uma parcela aparentemente baixa em 60x pode custar quase dois veículos ao final.',
    commonMistakes: [
      'Olhar apenas o valor da parcela sem conferir a taxa mensal e o CET total.',
      'Ignorar seguro, IPVA, pneus e depreciação ao calcular lucro ou gasto mensal.',
      'Financiar com entrada muito baixa por prazos longos (48x a 60x).',
    ],
  },
  financiamento: {
    referenceLabel: 'Normas do Banco Central e Sistema Financeiro',
    referenceText:
      'Baseado em Matemática Financeira padrão (Sistemas Price e SAC), Resolução CMN/BACEN nº 4.292/2013 (Portabilidade) e diretrizes habitacionais do SFH.',
    practicalTip:
      'Evite comprometer mais de 30% a 35% da sua renda líquida em parcelas e avalie amortizações extras para cortar juros futuros pela raiz.',
    checklist: [
      'Comparar parcelas fixas (Price) contra decrescentes (SAC).',
      'Solicitar o DED e comparar a taxa mensal equivalente com outro banco.',
      'Verificar IOF, tarifas de registro e possibilidade de usar FGTS.',
    ],
    howToInterpret:
      'Compare o saldo total pago até a quitação (Principal + Juros), não só a primeira parcela. Na portabilidade ou amortização, confirme se há redução de prazo ou de taxa real.',
    commonMistakes: [
      'Alongar o prazo para baixar a parcela achando que houve economia (os juros totais sobem).',
      'Desconsiderar seguros obrigatórios (MIP/DFI) e taxas administrativas no CET.',
      'Não pesquisar portabilidade quando os juros de mercado caem.',
    ],
  },
  investimentos: {
    referenceLabel: 'Indicadores BACEN, Receita Federal e IBGE',
    referenceText:
      'Utiliza juros compostos equivalentes, regra vigente da poupança (BACEN), tabela regressiva de IR da Receita Federal (22,5% a 15%) e IPCA oficial (IBGE).',
    practicalTip:
      'Olhe sempre para a rentabilidade líquida acima da inflação (ganho real) e respeite a liquidez necessária para a sua reserva de emergência.',
    checklist: [
      'Descontar Imposto de Renda e inflação ao comparar CDB vs LCI/LCA.',
      'Manter a reserva de emergência em liquidez diária com FGC ou Tesouro.',
      'Reavaliar aportes mensais aproveitando o efeito dos juros compostos.',
    ],
    howToInterpret:
      'Separe o rendimento nominal do ganho real (acima do IPCA) e confira a liquidez antes de aplicar. Pequenas diferenças de taxa anual mudam muito o saldo em 5 a 20 anos.',
    commonMistakes: [
      'Comparar CDB tributado com LCI/LCA isenta olhando apenas o % do CDI bruto.',
      'Multiplicar taxa mensal por 12 em vez de usar juros compostos equivalentes.',
      'Imobilizar a reserva de emergência em títulos sem liquidez diária.',
    ],
  },
  tempo: {
    referenceLabel: 'Legislação de Feriados e Calendário Oficial',
    referenceText:
      'Calculado pelo calendário gregoriano completo com base nas Leis Federais nº 662/1949, nº 9.093/1995 e nº 14.759/2023 (Consciência Negra) e IN MTE nº 2.',
    practicalTip:
      'Diferencie feriados nacionais obrigatórios de pontos facultativos e utilize a exportação .ics para sincronizar todas as datas no calendário.',
    checklist: [
      'Conferir se a data é feriado nacional, estadual/municipal ou facultativo.',
      'Validar prazos trabalhistas e bancários considerando apenas dias úteis.',
      'Exportar o calendário (.ics) ou salvar em PDF para planejamento anual.',
    ],
    howToInterpret:
      'Confira sempre se a contagem usa dias corridos ou dias úteis e lembre que feriados estaduais/municipais (como aniversário da cidade) também afetam prazos locais.',
    commonMistakes: [
      'Tratar ponto facultativo (Carnaval/Corpus Christi) como feriado nacional obrigatório.',
      'Esquecer que sábado conta como dia útil para pagamento salarial (IN MTE nº 2).',
      'Somar horas e minutos de ponto na base decimal (1h30 = 1,5h, e não 1,30h).',
    ],
  },
  utilidades: {
    referenceLabel: 'Padrões Técnicos ANEEL, Procel e Varejo',
    referenceText:
      'Parâmetros alinhados às bandeiras tarifárias da ANEEL, tabelas de potência Procel/BTUs e matemática comercial de precificação.',
    practicalTip:
      'Pequenos ajustes no dia a dia (bandeira tarifária, potência de BTUs correta ou margem sobre preço final) geram grande economia mensal.',
    checklist: [
      'Conferir potência em Watts ou metragem real do ambiente antes de simular.',
      'Aplicar bandeira tarifária e taxa de iluminação no cálculo de energia.',
      'Diferenciar Markup sobre custo de Margem Real sobre preço de venda.',
    ],
    howToInterpret:
      'Valide cada premissa de entrada (Watts do aparelho, metragem e sol direto, tarifa real de kWh na fatura ou taxa total do marketplace) para obter previsões fiéis à sua realidade.',
    commonMistakes: [
      'Confundir Markup sobre custo com Margem de Lucro sobre o preço final de venda.',
      'Calcular conta de luz ignorando bandeira tarifária e taxa de iluminação pública.',
      'Somar descontos sucessivos diretamente (10% + 10% dá 19%, e não 20%).',
    ],
  },
  saude: {
    referenceLabel: 'Diretrizes OMS, OPAS/Lipschitz e Mifflin-St Jeor',
    referenceText:
      'Classificação baseada nos padrões da Organização Mundial da Saúde (OMS) para adultos, critério de Lipschitz/OPAS para idosos (60+ anos) e equação de Mifflin-St Jeor para TMB.',
    practicalTip:
      'Utilize o IMC como triagem inicial junto à sua idade exata e ao gasto calórico diário (TDEE), sempre validando metas nutricionais com profissional de saúde.',
    checklist: [
      'Informar idade exata para aplicar automaticamente a faixa de adulto (OMS) ou idoso 60+ (Lipschitz).',
      'Selecionar o nível real de atividade física semanal para calcular o TDEE.',
      'Complementar o IMC com circunferência abdominal ou bioimpedância se tiver alta massa muscular.',
    ],
    howToInterpret:
      'Observe sua classificação ajustada à faixa etária, o intervalo de peso saudável em kg e a estimativa de calorias diárias (TMB e TDEE) para manutenção ou déficit moderado.',
    commonMistakes: [
      'Aplicar a mesma régua de IMC adulto (18,5–24,9) em idosos com 60+ anos (o adequado é 22–27).',
      'Usar o IMC isolado para atletas ou praticantes avançados de musculação.',
      'Adotar dietas restritivas abaixo da Taxa Metabólica Basal sem acompanhamento médico.',
    ],
  },
  renda_digital: {
    referenceLabel: 'Legislação Tributária Digital, Exportação e W-8BEN',
    referenceText:
      `Baseado nas regras de Carnê-Leão ${ACTIVE_YEAR} (Lei nº 15.270/2025), MEI, Simples Nacional (Anexo III/V + Fator R com isenção de PIS/COFINS/ISS na exportação) e retenção IRS W-8BEN.`,
    practicalTip:
      'Compare sempre o ganho líquido final após spread cambial, taxas de plataforma e imposto brasileiro antes de escolher entre PF, MEI ou Simples Nacional.',
    checklist: [
      'Enviar o formulário fiscal W-8BEN no AdSense/YouTube para evitar retenção global de 24%.',
      'Comparar Carnê-Leão (PF) contra Simples Nacional (Fator R 28%) ao superar a faixa de isenção.',
      'Calcular todas as despesas e metas diárias antes de precificar serviços ou vendas.',
    ],
    howToInterpret:
      'Analise a diferença entre o valor bruto em moeda estrangeira ou faturamento e o valor líquido que realmente sobra após spread cambial, retenções na fonte e tributos.',
    commonMistakes: [
      'Esquecer de enviar o W-8BEN e perder 24% de toda a receita mundial no YouTube/AdSense.',
      'Receber salários altos do exterior na Pessoa Física pagando até 27,5% de IR sem comparar o CNPJ exportador.',
      'Ignorar taxas de plataformas, câmbio e custos invisíveis ao estipular metas de renda extra.',
    ],
  },
  conversores: {
    referenceLabel: 'Padrões Técnicos de Conversão e Formatação',
    referenceText:
      'Conversões padronizadas no navegador com validação instantânea, precisão numérica e processamento local sem envio de dados a servidores externos.',
    practicalTip:
      'Confira sempre a unidade, o formato ou a codificação selecionada antes de copiar ou exportar o resultado final.',
    checklist: [
      'Validar o formato de entrada e a unidade de destino antes de copiar o resultado.',
      'Conferir arredondamentos, acentos ou caracteres especiais quando aplicável.',
      'Usar os botões de cópia rápida para evitar erros manuais de digitação.',
    ],
    howToInterpret:
      'Os resultados são calculados em tempo real no seu dispositivo para referência imediata e conferência prática.',
    commonMistakes: [
      'Copiar o resultado sem verificar se a unidade ou o formato selecionado corresponde ao destino desejado.',
      'Ignorar diferenças entre padrões métricos, imperiais ou codificações de texto.',
      'Não revisar espaços extras ou separadores decimais ao colar em planilhas e sistemas.',
    ],
  },
  clt: {
    referenceLabel: 'Legislação Trabalhista e Previdenciária',
    referenceText:
      `Parâmetros alinhados à CLT (Decreto-lei nº 5.452/1943), tabelas progressivas oficiais de INSS (Portaria MPS/MF nº 13/2026) e IRRF vigentes em ${ACTIVE_YEAR} (Lei nº 15.270/2025), além de FGTS e MTE.`,
    practicalTip:
      'Verifique sempre como horas extras habituais, adicionais e faltas impactam automaticamente férias, 13º salário, FGTS e eventual rescisão.',
    checklist: [
      'Conferir alíquota efetiva de INSS e dedução mais vantajosa no IRRF.',
      'Validar reflexos em DSR, 13º salário, férias + 1/3 e FGTS (8%).',
      'Guardar o resumo em PDF para comparar com seu holerite oficial.',
    ],
    howToInterpret:
      'Note a diferença entre alíquota nominal da faixa e alíquota efetiva descontada no holerite, além do patrimônio indireto formado pelo FGTS (8%) e 13º/férias proporcionais.',
    commonMistakes: [
      'Aplicar a alíquota máxima de INSS/IRRF sobre todo o salário em vez do cálculo progressivo.',
      'Esquecer que o desconto de FGTS (8%) não sai do salário líquido do trabalhador.',
      'Comparar salário CLT mensal com proposta PJ sem incluir 13º, férias + 1/3, FGTS e INSS.',
    ],
  },
};

// D-G1 — overrides de deep-dive por rota: quando a rota tem entrada aqui,
// o bloco de referência/checklist/"como interpretar"/"erros comuns" usa o
// texto da rota em vez do texto genérico da categoria. Rotas sem entrada
// seguem com CATEGORY_DEEP_DIVE[getRouteCategory(view)].
const ROUTE_DEEP_DIVE_OVERRIDE: Record<
  string,
  {
    referenceLabel: string;
    referenceText: string;
    practicalTip: string;
    checklist: string[];
    howToInterpret: string;
    commonMistakes: string[];
  }
> = {
  'calculadora-desconto': {
    referenceLabel: 'Matemática Comercial e Código de Defesa do Consumidor',
    referenceText:
      'Descontos sucessivos se multiplicam (CDC, art. 39: o preço anunciado deve ser o preço final praticado) e o valor original se recupera dividindo o preço pago por (1 − taxa).',
    practicalTip:
      'Antes de fechar, calcule o preço final com todos os descontos aplicados em sequência — e compare com o preço à vista em outra loja.',
    checklist: [
      'Aplicar os descontos um após o outro, multiplicando por (1 − taxa) a cada etapa.',
      'Conferir se o desconto anunciado incide sobre o preço cheio ou sobre o valor já reduzido.',
      'Calcular o valor original dividindo o preço pago por (1 − taxa) antes de avaliar a oferta.',
    ],
    howToInterpret:
      'Leia o resultado como preço final e economia em reais, não só como percentual: 10% + 10% são 19% de desconto total (R$ 200,00 viram R$ 162,00), e não 20%. Um desconto grande sobre um preço inflado pode ser pior que um desconto pequeno sobre o preço normal — compare sempre o valor final entre lojas, e desconfie de "50% + 50%", que na prática são 75%, e não 100%.',
    commonMistakes: [
      'Somar descontos sucessivos diretamente (10% + 10% dá 19%, e não 20%).',
      'Achar que o percentual anunciado incide sobre o preço original quando ele já foi aplicado sobre um valor reduzido.',
      'Comparar percentuais de desconto sem comparar o preço final em reais entre as lojas.',
    ],
  },
  'regra-de-tres': {
    referenceLabel: 'Proporcionalidade Direta e Inversa (Matemática Básica)',
    referenceText:
      'Na proporção direta, as grandezas variam no mesmo sentido (mais quantidade, maior resultado); na inversa, em sentidos opostos (mais trabalhadores, menos dias). O produto cruzado só vale na direta.',
    practicalTip:
      'Antes de montar a conta, pergunte: "se esta grandeza dobrar, a outra dobra ou cai pela metade?" — a resposta decide entre direta e inversa.',
    checklist: [
      'Identificar se a relação é direta ou inversa antes de montar a proporção.',
      'Manter as mesmas unidades dos dois lados (dias com dias, reais com reais).',
      'Conferir o resultado com um caso extremo: dobrar a entrada deve dobrar (direta) ou dividir (inversa) a saída.',
    ],
    howToInterpret:
      'Confira se o resultado faz sentido na prática: 4 trabalhadores levam 6 dias para uma obra; com 8 trabalhadores, a obra leva 3 dias (inversa), e não 12. Se o resultado cresceu quando deveria cair — ou o contrário — a proporção foi montada no sentido errado. Em receitas e comissões, a regra é quase sempre direta: dobrar a quantidade dobra o custo ou o ganho.',
    commonMistakes: [
      'Usar o produto cruzado da proporção direta num problema de proporção inversa.',
      'Misturar unidades (horas com dias, kg com gramas) sem converter antes.',
      'Aplicar regra de três a relações que não são proporcionais, como juros compostos ou descontos sucessivos.',
    ],
  },
  'preco-de-venda': {
    referenceLabel: 'Precificação: Markup, Margem e Taxas de Marketplace',
    referenceText:
      'Markup incide sobre o custo e margem incide sobre o preço de venda; as taxas de marketplace (12% a 18%) e os impostos incidem sobre o preço final, não sobre o lucro.',
    practicalTip:
      'Calcule o preço de trás para frente: custo + taxas + impostos + lucro desejado — e só depois confira se o mercado aceita esse preço.',
    checklist: [
      'Separar markup sobre o custo de margem real sobre o preço de venda.',
      'Incluir taxas de marketplace, frete e impostos no preço, não no lucro.',
      'Simular o lucro líquido por unidade antes de dar desconto ou entrar em promoção.',
    ],
    howToInterpret:
      'Olhe o lucro líquido por unidade vendida, e não o faturamento: um produto de R$ 100,00 com custo de R$ 50,00 e taxa de 15% não lucra R$ 50,00 — lucra R$ 35,00 antes dos impostos. Se a margem líquida ficar abaixo de 10%, qualquer devolução ou atraso de entrega come o lucro do mês. Preço baixo com margem negativa é prejuízo com volume.',
    commonMistakes: [
      'Confundir markup sobre o custo com margem de lucro sobre o preço final de venda.',
      'Esquecer taxas de marketplace, frete e impostos ao calcular o lucro.',
      'Dar desconto sem recalcular a margem — 10% de desconto pode zerar 30% do lucro.',
    ],
  },
  'custo-impressao-3d': {
    referenceLabel: 'Custos de Impressão 3D: Filamento, Energia, Depreciação e Taxas',
    referenceText:
      'O custo real soma filamento (R$ 100–115/kg em PLA/PETG), energia (0,095 a 0,155 kWh/h), depreciação da máquina diluída em 2.500–4.500 horas, falhas (5% a 10%) e taxas de marketplace (12% a 18%).',
    practicalTip:
      'Precifique pela hora de máquina cheia (filamento + energia + depreciação + mão de obra), e não só pelo grama de filamento.',
    checklist: [
      'Pesar a peça com suportes e purga, não só o modelo limpo, ao calcular o filamento.',
      'Incluir depreciação da máquina e reserva de falhas (5% a 10%) em todo orçamento.',
      'Somar mão de obra de pós-processamento (lixa, cura, pintura, embalagem) ao custo.',
    ],
    howToInterpret:
      'Compare o custo por hora de impressão com o preço cobrado: uma peça de 10 horas a R$ 0,83/h de depreciação mais filamento e energia custa bem mais que o filamento sozinho. Se o preço de venda não cobre a hora de máquina mais a sua hora de acabamento, o pedido dá prejuízo mesmo com a impressora "já paga" — porque a próxima máquina sai desse caixa.',
    commonMistakes: [
      'Precificar só pelo grama de filamento, ignorando energia, depreciação e falhas.',
      'Esquecer a purga e a torre de limpeza em impressões multicoloridas (AMS/CFS/ACE).',
      'Não reservar margem para reimpressão de peças com defeito ou descolamento.',
    ],
  },
  'calculadora-agua': {
    referenceLabel: 'Hidratação: Recomendação por Peso Corporal e Atividade Física',
    referenceText:
      'A referência usual é de 30 a 35 ml de água por quilo de peso corporal por dia, com acréscimo em dias de treino intenso, calor ou baixa umidade — sem substituir a orientação de um profissional de saúde.',
    practicalTip:
      'Distribua a meta ao longo do dia em copos de 200 ml: beber tudo de uma vez não hidrata melhor e sobrecarrega o organismo.',
    checklist: [
      'Calcular a meta com o peso atual (30–35 ml por quilo) e ajustar nos dias de treino.',
      'Contar só água e líquidos sem açúcar; café e álcool não entram na meta de hidratação.',
      'Repor líquido durante e após o treino, e não só quando a sede aparece.',
    ],
    howToInterpret:
      'Use o resultado como meta diária total, e não como dose por hora: uma pessoa de 70 kg tem meta de cerca de 2,1 a 2,45 litros por dia, e quem treina forte no calor precisa de mais. Urina clara e sede eventual são sinais melhores que qualquer número fixo — a calculadora dá a referência, e o corpo dá o ajuste fino. Gestantes, idosos e quem tem doença renal devem seguir a orientação médica.',
    commonMistakes: [
      'Beber a meta inteira de uma vez em vez de distribuir ao longo do dia.',
      'Contar refrigerante, café e bebida alcoólica como se fossem água.',
      'Ignorar o acréscimo necessário em dias de treino intenso ou calor forte.',
    ],
  },
  'melhores-cartoes-credito': {
    referenceLabel: 'Cartões de Crédito: Anuidade, Rotativo, Milhas e Cashback',
    referenceText:
      'O rotativo é o juro mais caro do mercado e a anuidade só vale se os benefícios superarem o custo; milhas e cashback valem o que valem na hora do resgate, não na propaganda.',
    practicalTip:
      'Compare o ganho anual real (cashback ou milhas que você de fato usa) com a anuidade — e fuja do rotativo a qualquer custo.',
    checklist: [
      'Somar anuidade, cashback e milhas usados no ano antes de escolher o cartão.',
      'Conferir a taxa do rotativo e do parcelamento da fatura antes de precisar deles.',
      'Verificar se os pontos expiram e quanto valem em passagem ou produto na hora do resgate.',
    ],
    howToInterpret:
      'Leia o cartão pelo custo total do ano, e não pelo benefício isolado: um cartão sem anuidade com 1% de cashback livre pode valer mais que um cartão de R$ 1.000,00 de anuidade com 2% em pontos que expiram. Se você paga a fatura em dia, o juro não importa; se atrasa, o rotativo vira o custo dominante — e nenhum programa de pontos compensa juro de rotativo.',
    commonMistakes: [
      'Escolher o cartão pela propaganda de milhas sem conferir anuidade e expiração dos pontos.',
      'Pagar só o mínimo da fatura e cair no rotativo, o juro mais caro do mercado.',
      'Concentrar gastos num cartão com cashback preso achando que é dinheiro livre.',
    ],
  },
  cashback: {
    referenceLabel: 'Cashback: Retorno Real, Teto, Prazo e Dinheiro Livre vs. Preso',
    referenceText:
      'Cashback é devolução comercial sobre compras de consumo próprio; o retorno real depende do teto por compra ou por mês, do prazo de expiração e de o saldo ser livre para saque ou preso na loja.',
    practicalTip:
      'Compare sempre o preço efetivo (preço − cashback) entre lojas — e prefira cashback livre a cashback preso com percentual maior.',
    checklist: [
      'Calcular o retorno real considerando o teto: 8% com teto de R$ 100 sobre R$ 1.500 são 6,67%, e não 8%.',
      'Conferir se o saldo é livre para saque via Pix ou preso na loja ou carteira.',
      'Verificar o prazo de expiração e o valor mínimo para resgate antes de acumular.',
    ],
    howToInterpret:
      'Compare o preço efetivo, e não o percentual anunciado: pagar R$ 2.000,00 com 10% de cashback preso sai por R$ 1.800,00 efetivos, mas se outra loja vende o mesmo produto por R$ 1.840,00 no Pix, o Pix vence — e o dinheiro fica livre. Com R$ 3.000,00 de gastos por mês, 1% devolve R$ 30,00 por mês, ou R$ 360,00 em 12 meses — percentuais pequenos só pesam com gasto alto e constante.',
    commonMistakes: [
      'Comparar percentuais de cashback sem considerar o teto por compra ou por mês.',
      'Tratar cashback preso na loja como se fosse dinheiro livre para qualquer uso.',
      'Pagar mais caro numa loja só porque o cashback anunciado é maior.',
    ],
  },
  'conversor-juros': {
    referenceLabel: 'Equivalência de Taxas: Juros Compostos e Conversão Exponencial',
    referenceText:
      'Taxas equivalentes em juros compostos usam a fórmula exponencial: mensal para anual, (1 + taxa)^12 − 1; anual para mensal, (1 + taxa)^(1/12) − 1. Multiplicar por 12 só vale em juros simples.',
    practicalTip:
      'Converta sempre para a mesma base (mensal ou anual) antes de comparar dois contratos — e compare o CET, não só a taxa nominal.',
    checklist: [
      'Usar a equivalência exponencial, e nunca multiplicar ou dividir a taxa por 12.',
      'Converter as duas taxas para a mesma base antes de comparar financiamentos.',
      'Conferir se a taxa anunciada é nominal ou efetiva (com IOF e tarifas).',
    ],
    howToInterpret:
      'Leia a taxa anual equivalente, e não a mensal multiplicada: 1% ao mês em juros compostos são 12,68% ao ano, e não 12%; 2% ao mês são 26,82% ao ano, e não 24%. A diferença cresce com a taxa e com o prazo — num financiamento longo, meio ponto por mês decide milhares de reais de juros totais. Se o contrato mostra só a taxa mensal, converta antes de assinar.',
    commonMistakes: [
      'Multiplicar a taxa mensal por 12 para achar a anual em juros compostos.',
      'Comparar um contrato com taxa mensal com outro com taxa anual sem converter.',
      'Confundir taxa nominal com CET (que inclui IOF, tarifas e seguros).',
    ],
  },
  'lucro-motorista-app': {
    referenceLabel: 'Motorista de App: Custos por Km, MEI e Carro Próprio vs. Alugado',
    referenceText:
      'O lucro real desconta combustível, manutenção, depreciação, IPVA, seguro e aluguel do carro da receita bruta; o MEI recolhe o DAS mensal e o motorista sem CNPJ paga Carnê-Leão sobre os ganhos.',
    practicalTip:
      'Calcule o ganho por hora rodada, e não por corrida: uma corrida longa com volta vazia pode pagar menos por hora que duas curtas.',
    checklist: [
      'Descontar combustível, manutenção, IPVA, seguro e depreciação antes de falar em lucro.',
      'Comparar carro próprio (depreciação + manutenção) com alugado (aluguel fixo sem imprevisto).',
      'Provisionar o DAS do MEI e o Imposto de Renda sobre os ganhos do mês.',
    ],
    howToInterpret:
      'Olhe o lucro por hora e por km, e não o valor bruto do dia: R$ 300,00 de receita com R$ 120,00 de combustível, R$ 60,00 de aluguel e R$ 40,00 de manutenção e depreciação deixam R$ 80,00 líquidos — e o imposto ainda não entrou. Se o ganho por hora rodada ficar abaixo do valor da sua hora em outro trabalho, o app está pagando menos que a alternativa, mesmo com a agenda cheia.',
    commonMistakes: [
      'Contar a receita bruta do dia como lucro, sem descontar combustível e manutenção.',
      'Esquecer depreciação, IPVA e seguro no custo por km do carro próprio.',
      'Não provisionar MEI e Imposto de Renda, e descobrir o imposto só no fim do ano.',
    ],
  },
};

const getDeepDive = (view: string) =>
  ROUTE_DEEP_DIVE_OVERRIDE[view] ?? CATEGORY_DEEP_DIVE[getRouteCategory(view)];

// P0-2 — páginas-pilares (as 14 com contentMap próprio: salary, vacation, thirteenth,
// termination, overtime, unemployment, fgts, pis, consigned, consigned_portability, compare,
// irpf, employer_cost, tables). Rotas fora do contentMap não recebem mais o artigo completo
// da categoria: recebem só 1 parágrafo (intro) + link para a página-pilar correspondente.
// Categorias sem pilar dedicado (veiculos, tempo, utilidades, saude, conversores) apontam
// para a página-pilar principal (salário líquido) até ganharem pilar próprio.
const PILLAR_LINK: Record<RouteCategory, { to: string; label: string }> = {
  clt: { to: '/', label: `Salário Líquido ${ACTIVE_YEAR}` },
  financiamento: { to: '/consignado', label: 'Consignado CLT' },
  investimentos: { to: '/irpf-simulador', label: `Simulador IRPF ${ACTIVE_YEAR}` },
  veiculos: { to: '/', label: `Salário Líquido ${ACTIVE_YEAR}` },
  tempo: { to: '/', label: `Salário Líquido ${ACTIVE_YEAR}` },
  utilidades: { to: '/', label: `Salário Líquido ${ACTIVE_YEAR}` },
  saude: { to: '/', label: `Salário Líquido ${ACTIVE_YEAR}` },
  renda_digital: { to: '/comparar', label: `CLT vs PJ ${ACTIVE_YEAR}` },
  conversores: { to: '/', label: `Salário Líquido ${ACTIVE_YEAR}` },
};

const MethodologyFooter = ({ isGeneric, routeDate }: { isGeneric?: boolean; routeDate?: RouteDate }) => (
  <div className="mt-8 pt-6 border-t border-slate-200 text-xs text-slate-500 bg-slate-50 p-4 sm:p-5 rounded-2xl flex items-start gap-3">
    <ShieldCheck size={18} className="text-blue-500 mt-0.5 shrink-0" />
    <div className="space-y-2 min-w-0">
    <p className="leading-relaxed">
      {isGeneric ? (
        <>
          <strong>Transparência e Metodologia {ACTIVE_YEAR}:</strong> Os cálculos são executados 100% localmente
          no seu navegador com fórmulas matemáticas e financeiras padronizadas (Tabela Price, SAC, juros compostos
          e indicadores públicos de {ACTIVE_YEAR}). Os resultados têm caráter informativo e educacional.
        </>
      ) : (
        <>
          <strong>Transparência Legal e Metodologia {ACTIVE_YEAR}:</strong> Os cálculos ativos utilizam a base oficial
          vigente de {ACTIVE_YEAR} — <strong>Decreto nº 12.797/2025</strong> (Salário Mínimo de {formatCurrency(MINIMUM_WAGE)}),{' '}
          <strong>Portaria Interministerial MPS/MF nº 13/2026</strong> (teto do INSS de {formatCurrency(INSS_CEILING)}),{' '}
          <strong>CLT</strong> (Decreto-lei nº 5.452/1943), <strong>Lei nº 15.270/2025</strong> (isenção de IRRF
          até R$ 5.000,00, redutor linear até R$ 7.350,00 e tributação mínima alta renda),{' '}
          <strong>EC nº 135/2024</strong> (limite de {formatCurrency(PIS_INCOME_LIMIT)} no PIS/PASEP ano-base {PIS_BASE_YEAR}),{' '}
          <strong>Lei nº 13.932/2019</strong> (FGTS Saque-Aniversário) e <strong>Lei nº 14.431/2022</strong> (Consignado).
          Mudanças e previsões para {COMPARATIVE_YEAR} são exibidas separadamente no{' '}
          <Link to="/tabela-inss-irrf#comparativo-2026-2027" className="text-blue-700 font-bold hover:underline">
            Comparativo 2026 × 2027
          </Link>
          .
        </>
      )}
    </p>
      {/* Leva 2, item 1: data visível de revisão da página + fonte. */}
      {routeDate && (
        <p className="leading-relaxed font-semibold text-slate-600">
          Atualizado em {formatDateBR(routeDate.updatedAt)} · Fonte: {routeDate.source}
        </p>
      )}
    </div>
  </div>
);

interface Props {
  view: ViewType | string;
}

const EMPTY_EXTRAS = {
  workload: 220,
  hours50: 0,
  hours100: 0,
  hoursNight: 0,
  hoursStandby: 0,
  hoursInterjornada: 0,
  includeDsr: false,
};

const EMPTY_CONSIGNED = {
  monthlyInstallment: 0,
  outstandingBalance: 0,
  hasFgtsWarranty: false,
  fgtsBalance: 0,
};

const quickSalary = (grossSalary: number) =>
  calculateSalary({
    grossSalary,
    includeDependents: false,
    dependents: 0,
    otherDiscounts: 0,
    healthInsurance: 0,
    transportVoucherPercent: 6,
    includeTransportVoucher: false,
    includeExtras: false,
    extras: EMPTY_EXTRAS,
    includeConsigned: false,
    consigned: EMPTY_CONSIGNED,
  });

const quickVacation = (grossSalary: number) =>
  calculateVacation({
    grossSalary,
    includeDependents: false,
    dependents: 0,
    daysTaken: 30,
    sellDays: false,
    daysSold: 0,
    advanceThirteenth: false,
    unjustifiedAbsences: 0,
    includeExtras: false,
    extras: EMPTY_EXTRAS,
    includeConsigned: false,
    consigned: EMPTY_CONSIGNED,
  });

const quickThirteenth = (grossSalary: number) =>
  calculateThirteenth({
    grossSalary,
    monthsWorked: 12,
    includeDependents: false,
    dependents: 0,
    includeExtras: false,
    extras: EMPTY_EXTRAS,
    includeConsigned: false,
    consigned: EMPTY_CONSIGNED,
  });

const SEOContent: React.FC<Props> = ({ view }) => {
  const referenceRows = useMemo(() => {
    if (view !== 'salary') return [];
    return SALARY_REFERENCE_POINTS.map((gross) => quickSalary(gross));
  }, [view]);

  const faqExamples = useMemo(() => {
    const sMin = quickSalary(MINIMUM_WAGE);
    const s1700 = quickSalary(1700);
    const s1800 = quickSalary(1800);
    const s1900 = quickSalary(1900);
    const s2000 = quickSalary(2000);
    const s2400 = quickSalary(2400);
    const s3000 = quickSalary(3000);
    const s4000 = quickSalary(4000);
    const s5000 = quickSalary(5000);
    const s8000 = quickSalary(8000);
    const s8500 = quickSalary(8500);
    const s9000 = quickSalary(9000);
    const s10000 = quickSalary(10000);
    const s11000 = quickSalary(11000);
    const s12000 = quickSalary(12000);
    const s15000 = quickSalary(15000);
    const s16000 = quickSalary(16000);
    const s20000 = quickSalary(20000);
    const vMin = quickVacation(MINIMUM_WAGE);
    const v3000 = quickVacation(3000);
    const t2000 = quickThirteenth(2000);
    const t3000 = quickThirteenth(3000);
    return {
      sMin,
      s1700,
      s1800,
      s1900,
      s2000,
      s2400,
      s3000,
      s4000,
      s5000,
      s8000,
      s8500,
      s9000,
      s10000,
      s11000,
      s12000,
      s15000,
      s16000,
      s20000,
      vMin,
      v3000,
      t2000,
      t3000,
    };
  }, []);

  const faqMap: Record<ViewType, { q: string; a: string }[]> = {
    salary: [
      {
        q: `Como funciona o cálculo do salário líquido em ${ACTIVE_YEAR}?`,
        a: `O cálculo parte do salário bruto (mais adicionais e horas extras) e aplica a tabela progressiva do INSS ${ACTIVE_YEAR} (7,5% a 14% até o teto de ${formatCurrency(INSS_CEILING)}, com desconto máximo de ${formatCurrency(INSS_MAX_CONTRIBUTION)}), seguida do IRRF conforme a Lei nº 15.270/2025 e eventuais descontos de vale-transporte, pensão ou plano de saúde.`,
      },
      {
        q: `Qual o valor do salário mínimo e da isenção de Imposto de Renda em ${ACTIVE_YEAR}?`,
        a: `Em ${ACTIVE_YEAR}, o salário mínimo oficial é de ${formatCurrency(MINIMUM_WAGE)}, e a Lei nº 15.270/2025 garante isenção total de IRRF na fonte para quem recebe até R$ 5.000,00 de rendimento tributável mensal.`,
      },
      {
        q: 'Como funciona o desconto gradual do IRRF entre R$ 5.000,01 e R$ 7.350,00?',
        a: 'Nessa faixa de transição, aplica-se um redutor linear progressivo sobre o imposto calculado pela tabela tradicional, reduzindo o IRRF de forma gradual até zerar o benefício a partir de R$ 7.350,01.',
      },
      {
        q: 'Qual a diferença entre alíquota nominal e alíquota efetiva do INSS e IRRF?',
        a: 'A alíquota nominal é o percentual máximo da faixa em que o salário se enquadra (ex: 14% no INSS ou 27,5% no IRRF), mas o desconto real é calculado por fatias progressivas. Por isso, a alíquota efetiva descontada no holerite é sempre menor.',
      },
      {
        q: 'O FGTS de 8% é descontado do salário líquido do trabalhador?',
        a: 'Não. O depósito de 8% do FGTS é uma obrigação patronal paga pela empresa além do salário bruto, sem nenhum desconto no contracheque do empregado.',
      },
      {
        q: 'Como vale-transporte, dependentes e pensão alimentícia afetam o salário líquido?',
        a: 'O vale-transporte pode descontar até 6% do salário base. Já dependentes (R$ 189,59 por dependente) e pensão alimentícia judicial reduzem a base de cálculo do IRRF, diminuindo o imposto retido na fonte.',
      },
      {
        q: `Quanto vale 1 hora de trabalho no CLT em ${ACTIVE_YEAR}?`,
        a: `Para jornada padrão de 220 horas mensais (44h semanais), divide-se o salário bruto por 220. Sobre o mínimo de ${formatCurrency(MINIMUM_WAGE)}, 1 hora normal vale ${formatCurrency(MINIMUM_WAGE / 220)} e 1 hora extra de 50% vale ${formatCurrency((MINIMUM_WAGE / 220) * 1.5)}.`,
      },
      {
        q: 'Vale mais a pena o Desconto Legal ou o Desconto Simplificado Mensal no IRRF?',
        a: 'O simulador compara automaticamente os dois e aplica o mais vantajoso: o Desconto Simplificado (R$ 607,20 em 2026) costuma ser melhor quando o INSS + dependentes + pensão somam menos que esse valor.',
      },
      {
        q: 'Insalubridade e periculosidade podem ser acumuladas no salário?',
        a: 'Não. Conforme o Art. 193 §2º da CLT, os adicionais não se acumulam: o trabalhador recebe apenas o adicional mais vantajoso entre insalubridade (10%, 20% ou 40% do salário mínimo) e periculosidade (30% do salário base).',
      },
      {
        q: 'Quando vale a pena trocar CLT por PJ ou MEI?',
        a: 'Em regra, a proposta PJ precisa ser pelo menos 30% a 45% maior que o salário bruto CLT para compensar a ausência de 13º salário, férias + 1/3, FGTS (8% + multa de 40%) e custos com impostos e contabilidade.',
      },
    ],
    vacation: [
      {
        q: `Qual o prazo para pagamento das férias em ${ACTIVE_YEAR}?`,
        a: 'O empregador deve pagar as férias acrescidas do terço constitucional até 2 dias antes do início do descanso (Art. 145 da CLT).',
      },
      {
        q: 'Faltas injustificadas reduzem os dias de férias?',
        a: 'Sim. Conforme o Art. 130 da CLT: até 5 faltas garantem 30 dias; 6 a 14 faltas reduzem para 24 dias; 15 a 23 para 18 dias; 24 a 32 para 12 dias; acima de 32 faltas perde-se o direito às férias do período.',
      },
      {
        q: 'O abono pecuniário (venda de até 10 dias) sofre desconto de INSS e IRRF?',
        a: 'Não. Por ter natureza indenizatória, os dias vendidos e o respectivo 1/3 sobre o abono são totalmente isentos de INSS e Imposto de Renda.',
      },
      {
        q: 'Quanto recebo de férias ganhando 1 salário mínimo ou R$ 3.000?',
        a: `Sobre 30 dias de férias aplica-se o adicional de 1/3 constitucional: com salário mínimo de ${formatCurrency(MINIMUM_WAGE)}, o bruto das férias é de ${formatCurrency(faqExamples.vMin.totalGross)} (líquido de ${formatCurrency(faqExamples.vMin.finalNetVacation)} após INSS). Com salário de R$ 3.000,00, o bruto é de ${formatCurrency(faqExamples.v3000.totalGross)} (líquido de ${formatCurrency(faqExamples.v3000.finalNetVacation)} após INSS de ${formatCurrency(faqExamples.v3000.discountInss)}, isento de IRRF até R$ 5.000).`,
      },
      {
        q: 'Posso dividir as férias em quantos períodos na CLT?',
        a: 'Desde que haja concordância do empregado, as férias podem ser fracionadas em até 3 períodos, sendo que um deles não pode ser inferior a 14 dias corridos e os demais não podem ser inferiores a 5 dias corridos cada um (Art. 134 §1º da CLT).',
      },
    ],
    thirteenth: [
      {
        q: `Quando são pagas a 1ª e a 2ª parcela do 13º salário ${ACTIVE_YEAR}?`,
        a: 'A primeira parcela (50% do bruto, sem descontos) é paga entre 1º de fevereiro e 30 de novembro. A segunda parcela, já com INSS e IRRF exclusivos na fonte, é paga até 20 de dezembro.',
      },
      {
        q: 'Quem trabalhou apenas parte do ano recebe 13º proporcional?',
        a: 'Sim. Cada mês com 15 ou mais dias trabalhados gera 1/12 avo do salário bruto acrescido da média anual de horas extras e adicionais habituais.',
      },
      {
        q: 'A isenção de IR até R$ 5.000 vale também no 13º salário?',
        a: 'Sim. A tributação exclusiva na fonte do 13º salário segue a tabela mensal vigente do IRRF, aplicando o redutor da Lei nº 15.270/2025.',
      },
      {
        q: 'Quem ganha R$ 2.000 ou R$ 3.000 recebe quanto de 13º salário?',
        a: `Com R$ 2.000,00 brutos (12 meses trabalhados em ${ACTIVE_YEAR}), a 1ª parcela é de ${formatCurrency(faqExamples.t2000.parcel1.value)} sem descontos e a 2ª fica em ${formatCurrency(faqExamples.t2000.parcel2.finalValue)} (total líquido ${formatCurrency(faqExamples.t2000.finalTotalNet)}). Com R$ 3.000,00, a 1ª parcela é de ${formatCurrency(faqExamples.t3000.parcel1.value)} e a 2ª fica em ${formatCurrency(faqExamples.t3000.parcel2.finalValue)} (total líquido ${formatCurrency(faqExamples.t3000.finalTotalNet)}).`,
      },
    ],
    termination: [
      {
        q: 'Qual o prazo legal para pagamento da rescisão CLT?',
        a: 'A empresa tem o prazo de até 10 dias corridos após o término do contrato para quitar todas as verbas rescisórias (Art. 477 §6º da CLT).',
      },
      {
        q: 'Quem pede demissão perde o FGTS e o Seguro-Desemprego?',
        a: 'Perde o direito ao seguro-desemprego e à multa de 40%, e não pode sacar o FGTS na saída. O saldo, porém, continua na conta vinculada e pode ser usado em outras hipóteses previstas em lei.',
      },
      {
        q: 'O que recebo na demissão por justa causa?',
        a: 'Na demissão por justa causa o trabalhador recebe apenas o saldo de salário dos dias trabalhados e eventuais férias vencidas acrescidas de 1/3 constitucional. Não há aviso prévio, 13º proporcional, férias proporcionais, multa de 40% do FGTS, saque do FGTS nem Seguro-Desemprego.',
      },
      {
        q: 'Qual a diferença entre aviso prévio trabalhado e indenizado na rescisão?',
        a: 'No aviso prévio trabalhado, o funcionário cumpre os 30 dias (com redução de 2h/dia ou 7 dias corridos na demissão sem justa causa). No indenizado, a empresa dispensa o trabalho imediato e paga o valor correspondente na rescisão, incluindo os 3 dias extras por ano trabalhado (Lei nº 12.506/2011).',
      },
      {
        q: 'Quais as verbas no Acordo Comum (Art. 484-A da CLT)?',
        a: 'No acordo consensual, o empregado recebe 50% do aviso prévio indenizado, multa de 20% do FGTS e saque de até 80% do saldo, mas não tem direito ao Seguro-Desemprego.',
      },
      {
        q: 'Quando as férias vencidas devem ser pagas em dobro na rescisão?',
        a: 'Segundo o Art. 137 da CLT, se passar o período concessivo (12 meses após completar o período aquisitivo) sem concessão das férias, elas são devidas em dobro com 1/3.',
      },
    ],
    unemployment: [
      {
        q: `Qual o piso e o teto do Seguro-Desemprego ${ACTIVE_YEAR}?`,
        a: `Nenhuma parcela pode ser inferior ao salário mínimo vigente (${formatCurrency(UNEMPLOYMENT_MIN_VALUE)} em ${ACTIVE_YEAR}), e o teto oficial do benefício é de ${formatCurrency(UNEMPLOYMENT_MAX_VALUE)}.`,
      },
      {
        q: 'Quantos meses preciso trabalhar e qual a duração das parcelas (3 a 5)?',
        a: 'O trabalhador formal recebe de 3 a 5 parcelas: 3 parcelas (6 a 11 meses trabalhados nos últimos 36m), 4 parcelas (12 a 23 meses) e 5 parcelas (24+ meses). A carência mínima exigida é de 12 meses nos últimos 18 meses na 1ª solicitação, 9 meses nos últimos 12 na 2ª solicitação, e 6 meses imediatamente anteriores a partir da 3ª solicitação (regras oficiais do MTE / Gov.br).',
      },
      {
        q: 'Quem pede demissão ou faz acordo tem direito ao Seguro-Desemprego?',
        a: 'Não. O benefício é restrito à dispensa sem justa causa (ou rescisão indireta) para quem não possui renda própria suficiente nem outro benefício previdenciário contínuo.',
      },
      {
        q: 'Qual o prazo para dar entrada no Seguro-Desemprego após a demissão?',
        a: 'O trabalhador formal tem de 7 a 120 dias corridos após a data da dispensa para solicitar o benefício pelo aplicativo Carteira de Trabalho Digital ou portal Gov.br.',
      },
      {
        q: 'Qual o valor do Seguro-Desemprego em 2027?',
        a: 'Ainda não há valor oficial para 2027: as faixas e o teto são publicados pelo MTE em janeiro de 2027. Pela projeção (INPC estimado de 5,40%), o piso seria de R$ 1.741,00 (novo salário mínimo projetado) e o teto de R$ 2.654,66 — até a publicação oficial, a calculadora usa os valores oficiais de 2026 (piso de R$ 1.621,00 e teto de R$ 2.518,65).',
      },
    ],
    overtime: [
      {
        q: 'Como calcular o valor da hora normal com divisor 220h?',
        a: 'Divide-se o salário bruto mensal por 220 (jornada padrão de 44h semanais). Para jornadas de 40h ou 36h semanais, utilizam-se divisores 200h ou 180h.',
      },
      {
        q: 'Como funciona a hora noturna reduzida de 52 minutos e 30 segundos?',
        a: 'Pelo Art. 73 §1º da CLT, entre 22h e 5h urbanos cada hora computa 52m30s, aplicando o fator 60/52,5 (1,142857) sobre as horas no relógio, além do adicional mínimo de 20%.',
      },
      {
        q: 'Como calcular o DSR sobre horas extras?',
        a: 'Soma-se o valor bruto das horas extras e adicionais do mês, divide-se pelo número de dias úteis e multiplica-se pela quantidade de domingos e feriados do mês.',
      },
      {
        q: 'Qual a diferença entre hora extra de 50% e 100%?',
        a: 'A hora extra de 50% (acréscimo mínimo legal da Constituição) aplica-se em dias úteis de segunda a sábado; já a hora extra de 100% (em dobro) aplica-se a domingos e feriados não compensados.',
      },
    ],
    fgts: [
      {
        q: 'Qual a porcentagem depositada mensalmente no FGTS?',
        a: 'Para trabalhadores CLT em geral, a empresa deposita o equivalente a 8% sobre a remuneração bruta mensal (incluindo horas extras, 13º e férias). Para Jovem Aprendiz, a alíquota é de 2%.',
      },
      {
        q: 'Como funciona o cálculo do Saque-Aniversário do FGTS?',
        a: 'Aplica-se uma alíquota de 50% a 5% conforme a faixa de saldo (7 faixas da Lei nº 13.932/2019), somada a uma parcela adicional fixa que vai de R$ 0 até R$ 2.900,00.',
      },
      {
        q: 'Se eu optar pelo Saque-Aniversário e for demitido, perco a multa de 40%?',
        a: 'Não perde a multa de 40%, mas você saca apenas a multa rescisória e não o saldo principal do FGTS (exceto nas regras transitórias publicadas por MP específica).',
      },
      {
        q: 'Quanto rende R$ 10.000 no FGTS por ano?',
        a: 'O FGTS rende 3% ao ano + TR (Taxa Referencial) + distribuição de lucros anual, ficando historicamente entre 5% e 7,5% ao ano (cerca de R$ 500 a R$ 750/ano para cada R$ 10 mil de saldo).',
      },
    ],
    pis: [
      {
        q: `Quem tem direito ao PIS/PASEP ${ACTIVE_YEAR} (ano-base ${PIS_BASE_YEAR})?`,
        a: `Trabalhadores inscritos há pelo menos 5 anos, com ao menos 30 dias de carteira assinada em ${PIS_BASE_YEAR}, dados enviados no eSocial/RAIS e média salarial de até ${formatCurrency(PIS_INCOME_LIMIT)} (regra da EC nº 135/2024).`,
      },
      {
        q: `Por que o limite de renda média para ter direito ao PIS ${ACTIVE_YEAR} não é mais exatamente 2 salários mínimos?`,
        a: `A Emenda Constitucional nº 135/2024 desvinculou o limite de elegibilidade do salário mínimo: partiu de R$ 2.640 em 2023 corrigido pelo INPC (chegando a ${formatCurrency(PIS_INCOME_LIMIT)} no ano-base ${PIS_BASE_YEAR}) até alcançar 1,5 salário mínimo. O valor máximo pago do abono continua sendo 1 salário mínimo proporcional aos meses trabalhados.`,
      },
      {
        q: `Qual o valor máximo do Abono Salarial em ${ACTIVE_YEAR}?`,
        a: `Quem trabalhou os 12 meses de ${PIS_BASE_YEAR} recebe 1 salário mínimo vigente em ${ACTIVE_YEAR} (${formatCurrency(PIS_MAX_VALUE)}), enquanto quem trabalhou menos meses recebe 1/12 avo por mês.`,
      },
      {
        q: 'Como saber se tenho direito ao PIS/PASEP pelo CPF?',
        a: 'A consulta oficial é feita gratuitamente pelo aplicativo Carteira de Trabalho Digital (aba Benefícios → Abono Salarial) ou pelo portal Gov.br usando seu CPF e senha.',
      },
    ],
    consigned: [
      {
        q: 'Qual a margem máxima de consignado CLT pela Lei nº 14.431/2022?',
        a: 'O limite legal compromete até 35% da remuneração líquida para empréstimo pessoal consignado e mais 5% exclusivos para cartão de crédito consignado.',
      },
      {
        q: 'A margem consignável usa o salário bruto ou líquido?',
        a: 'A base legal é a remuneração líquida disponível (salário bruto menos INSS, IRRF e pensão alimentícia obrigatória).',
      },
      {
        q: 'É possível usar o FGTS como garantia no consignado CLT?',
        a: 'Sim, contratos enquadrados podem vincular até 10% do saldo do FGTS mais 100% da multa rescisória de 40% em caso de demissão.',
      },
      {
        q: 'O que acontece com o consignado se eu for demitido da empresa?',
        a: 'Na demissão sem justa causa, o banco pode descontar até 30% das verbas rescisórias (ou usar a garantia de 10% do FGTS + multa de 40%) e o saldo restante passa a ser cobrado por boleto ou débito em conta.',
      },
    ],
    consigned_portability: [
      {
        q: 'Como funciona a portabilidade de crédito consignado CLT e INSS?',
        a: 'A portabilidade permite transferir o saldo devedor de um empréstimo consignado para outro banco com taxa de juros menor, sem cobrança de multa contratual nem taxa de abertura de crédito (TAC).',
      },
      {
        q: 'Quais documentos preciso para pedir portabilidade de consignado?',
        a: 'Você precisa do Demonstrativo de Evolução da Dívida (DED) com o saldo devedor para quitação antecipada, número do contrato atual, documento de identidade (RG/CNH), CPF, comprovante de residência e contracheque recente.',
      },
      {
        q: 'Quanto tempo demora a portabilidade de consignado?',
        a: 'Pelas normas do Banco Central, o banco original tem até 5 dias úteis para informar o saldo devedor ou fazer uma contraproposta de retenção ao cliente.',
      },
      {
        q: 'O banco atual pode recusar a portabilidade do meu consignado?',
        a: 'Não. A portabilidade de crédito é um direito garantido pelo Banco Central: o banco de origem não pode impedir a transferência, apenas apresentar uma contraproposta com juros menores para tentar reter o contrato.',
      },
    ],
    compare: [
      {
        q: `Qual o limite e valor do DAS-MEI em ${ACTIVE_YEAR}?`,
        a: `Com o salário mínimo vigente de ${formatCurrency(MINIMUM_WAGE)} em ${ACTIVE_YEAR}, o INSS do MEI (5%) é de ${formatCurrency(MEI_DAS_INSS_5_PERCENT)}, resultando em DAS de Serviços de ${formatCurrency(MEI_DAS_SERVICES)}/mês (${formatCurrency(MEI_DAS_COMMERCE)} Comércio e ${formatCurrency(MEI_DAS_BOTH)} ambos), mantido o teto de R$ 81 mil/ano.`,
      },
      {
        q: `Quando vale a pena sair da CLT para virar PJ em ${ACTIVE_YEAR}?`,
        a: 'Em geral, recomenda-se faturamento PJ pelo menos 35% a 50% maior que o salário bruto CLT para compensar perda de 13º, férias + 1/3, FGTS (8%), multa de 40%, VR/plano de saúde e custos contábeis.',
      },
      {
        q: 'Como funciona o Fator R no Simples Nacional (Anexo III vs V)?',
        a: 'Se o pró-labore + folha representar ao menos 28% do faturamento dos últimos 12 meses, atividades do Anexo V (15,5% inicial) migram para o Anexo III (6% inicial), gerando economia expressiva mesmo pagando 11% de INSS sobre o pró-labore.',
      },
      {
        q: 'Salário de R$ 5.000 CLT equivale a quanto como PJ?',
        a: 'Considerando 13º salário, férias + 1/3, FGTS (8%), INSS e eventuais benefícios (VR/plano de saúde), um salário de R$ 5.000,00 CLT costuma exigir faturamento PJ entre R$ 6.800,00 e R$ 7.800,00 mensais para manter o mesmo padrão líquido e reserva.',
      },
    ],
    irpf: [
      {
        q: `Como funciona o redutor de IRRF da Lei nº 15.270/2025 em ${ACTIVE_YEAR}?`,
        a: 'Após calcular o imposto pela tabela progressiva (usando deduções legais ou o desconto simplificado de R$ 607,20), aplica-se o redutor de até R$ 312,89 para zerar o IR até R$ 5.000,00 ou a fórmula 978,62 - (0,133145 × rendimento tributável) até R$ 7.350,00.',
      },
      {
        q: 'Como funciona o IRPF Mínimo para altas rendas (acima de R$ 600 mil/ano)?',
        a: 'A Lei nº 15.270/2025 instituiu alíquota mínima efetiva progressiva até 10% (atingida em R$ 1,2 milhão/ano) na declaração anual, além de retenção de 10% sobre dividendos superiores a R$ 50 mil/mês pagos pela mesma empresa.',
      },
      {
        q: 'Qual a diferença entre alíquota nominal e alíquota efetiva?',
        a: 'A alíquota nominal (7,5% a 27,5%) incide apenas sobre cada fatia excedente da tabela; já a alíquota efetiva é o percentual real pago sobre todo o rendimento bruto.',
      },
      {
        q: `Quanto deduz por dependente no Imposto de Renda em ${ACTIVE_YEAR}?`,
        a: 'A dedução legal por dependente no IRRF mensal é de R$ 189,59 (R$ 2.275,08 ao ano), aplicada apenas quando o cálculo pelas deduções legais supera o desconto simplificado mensal de R$ 607,20.',
      },
    ],
    employer_cost: [
      {
        q: `Quanto custa um funcionário CLT no Simples Nacional vs Lucro Presumido em ${ACTIVE_YEAR}?`,
        a: 'No Simples Nacional (Anexos I, II, III e V) a empresa é isenta de INSS patronal (20%), RAT e Terceiros, gerando custo de encargos + provisões em torno de 36% a 42% sobre o salário. No Lucro Presumido/Real esse acréscimo sobe para 66% a 74% mais benefícios.',
      },
      {
        q: 'Por que 13º salário e férias entram como custo mensal?',
        a: 'Embora pagos em épocas específicas do ano, o regime de competência exige provisionar mensalmente 1/12 de 13º (8,33%) e 1/12 de férias + 1/3 (11,11%), além dos encargos que incidem sobre essas provisões.',
      },
      {
        q: 'O Anexo IV do Simples Nacional paga INSS patronal?',
        a: 'Sim. Obras, limpeza, vigilância e advocacia enquadrados no Anexo IV recolhem 20% de CPP + RAT sobre a folha fora do DAS, ficando dispensados apenas das contribuições a Terceiros (Sistema S).',
      },
      {
        q: 'Quanto custa um funcionário que ganha 1 salário mínimo para a empresa?',
        a: `Sobre o salário mínimo vigente de ${formatCurrency(MINIMUM_WAGE)} em ${ACTIVE_YEAR}, um funcionário no Simples Nacional (Anexos I–III) custa em média 36% a 42% a mais com FGTS, 13º e férias + 1/3. No Lucro Presumido ou Real, encargos e provisões elevam o custo em cerca de 68% a 74% antes de vale-transporte e vale-alimentação.`,
      },
    ],
    tables: [
      {
        q: 'Por que o simulador usa 2026 agora e como funciona o comparativo 2027?',
        a: 'Até 31/12/2026 às 23h59 (America/Sao_Paulo), todas as calculadoras aplicam exclusivamente os parâmetros oficiais de 2026 (Decreto nº 12.797/2025, Portaria MPS/MF nº 13/2026 e Lei nº 15.270/2025). As mudanças e previsões para 2027 são exibidas de forma separada no Comparativo 2026 × 2027 e só entram em vigor após 01/01/2027 às 00h01 mediante publicação e validação oficial.',
      },
      {
        q: `A tabela de alíquotas do IRRF mudou entre 2026 e ${COMPARATIVE_YEAR}?`,
        a: 'Mantêm-se as alíquotas tradicionais (0% até R$ 2.428,80; 7,5% a 27,5%) somadas ao mecanismo de redução da Lei nº 15.270/2025 que garante isenção mensal até R$ 5.000,00 e redução linear até R$ 7.350,00.',
      },
      {
        q: `Qual o teto máximo de desconto do INSS em ${ACTIVE_YEAR}?`,
        a: `Com o teto previdenciário de ${formatCurrency(INSS_CEILING)} em ${ACTIVE_YEAR}, o desconto máximo do INSS para empregados CLT é de ${formatCurrency(INSS_MAX_CONTRIBUTION)} por mês (mesmo para salários de R$ 10.000, R$ 12.000, R$ 15.000 ou R$ 20.000).`,
      },
    ],
  };

  // P0-2: sem fallback para faqMap.salary. Antes, rotas sem FAQ próprio (ex.: porcentagem,
  // cashback) herdavam as 10 FAQs de salário líquido/INSS/IRRF. Prefere-se não exibir FAQ
  // a exibir FAQ errado; as rotas trabalhistas/tributárias já têm FAQ próprio (faqMap ou guia).
  const rawFaqs = faqMap[view as ViewType] ?? ROUTE_GUIDES[view]?.faqs ?? [];
  const category = getRouteCategory(view);
  // Leva 2, item 1: data de revisão desta rota (undefined só fora do mapa).
  const routeDate = getRouteDateForView(view);
  const CATEGORY_EXTRA_FAQS: Partial<Record<RouteCategory, { q: string; a: string }[]>> = {
    renda_digital: [
      {
        q: 'Qual a diferença prática entre Markup e Margem de Lucro na precificação?',
        a: 'O Markup é um multiplicador aplicado sobre o custo (ex: 2,0x), enquanto a Margem de Lucro é o percentual que sobra sobre o preço final de venda após descontar taxas de marketplace, cartão e impostos.',
      },
      {
        q: 'Como incluir taxas de Shopee, Mercado Livre e maquininha sem perder dinheiro?',
        a: 'Nunca some a taxa direto ao custo; divida o custo total por (1 - soma das taxas % + impostos % + margem desejada %) para que a comissão incida sobre o preço cheio.',
      },
      {
        q: 'Como precificar produtos para vender no Mercado Livre, Shopee e Elo7 com lucro real?',
        a: 'Considere o custo completo de produção (material, energia, desgaste, embalagem e mão de obra), some a comissão da plataforma (12%–18% + taxa fixa por item) e impostos (MEI/Simples) antes de definir promoções.',
      },
      {
        q: 'Preciso abrir MEI para vender na internet ou trabalhar para o exterior?',
        a: 'Para vendas recorrentes em marketplaces ou prestação de serviços digitais/exterior, o MEI (até R$ 81 mil/ano) ou Simples Nacional reduz drasticamente a carga tributária em comparação ao Carnê-Leão na pessoa física.',
      },
      {
        q: 'Como calcular o ganho líquido de entregas (Mercado Livre Flex, iFood, Uber) descontando custos?',
        a: 'Subtraia do faturamento bruto os gastos reais com combustível/energia, manutenção por km, depreciação do veículo, seguro e taxa do app para descobrir o lucro líquido real por hora e por km.',
      },
    ],
    clt: [
      {
        q: 'Como funciona a isenção de IRRF até R$ 5.000,00 pela Lei nº 15.270/2025?',
        a: 'Trabalhadores com rendimento tributável mensal de até R$ 5.000,00 têm isenção total de IRRF na fonte em 2026; entre R$ 5.000,01 e R$ 7.350,00 aplica-se o redutor linear gradual.',
      },
      {
        q: 'O FGTS de 8% é descontado do salário líquido do trabalhador?',
        a: 'Não. O depósito de 8% do FGTS é uma obrigação patronal paga pela empresa além do salário bruto, sem nenhum desconto no holerite do empregado.',
      },
    ],
  };
  // P0-2: os 3 itens de salário/INSS/IRRF/2027 abaixo só entram no pool quando a rota é da
  // categoria CLT; antes eram injetados em todas as páginas (ex.: "teto INSS" e "alíquota
  // efetiva" no FAQ de conversor de texto, IMC e gerador de senhas). Os demais itens do
  // pool são neutros (privacidade local, exportação, gratuidade etc.) e valem para todas.
  const EXTRA_FAQS_POOL_BASE: { q: string; a: string }[] = [
    ...(CATEGORY_EXTRA_FAQS[category] ?? []),
    ...(category === 'clt'
      ? [
          {
            q: `Os cálculos desta ferramenta já estão atualizados para ${ACTIVE_YEAR}?`,
            a: `Sim. Todas as fórmulas, alíquotas e referências do portal seguem os parâmetros vigentes de ${ACTIVE_YEAR} (como Salário Mínimo de ${formatCurrency(MINIMUM_WAGE)}, teto INSS de ${formatCurrency(INSS_CEILING)} e Lei nº 15.270/2025 do IRRF).`,
          },
        ]
      : []),
    {
      q: 'Os valores digitados na calculadora ficam salvos ou são enviados a algum servidor?',
      a: 'Não. Todos os cálculos são executados localmente no seu navegador (Client-Side), sem cadastro e sem envio de dados financeiros ou pessoais a servidores externos.',
    },
    {
      q: 'Posso exportar ou compartilhar o resultado da simulação?',
      a: 'Sim. Você pode copiar o resumo com um clique, compartilhar direto no WhatsApp ou baixar/imprimir o relatório completo em PDF (e Excel/CSV nas calculadoras compatíveis).',
    },
    {
      q: 'Como comparar diferentes cenários antes de tomar uma decisão financeira?',
      a: 'Altere os campos de entrada livremente (valores, prazos, taxas ou descontos) e observe a atualização em tempo real dos cards e do detalhamento item a item.',
    },
    ...(category === 'clt'
      ? [
          {
            q: 'Qual a diferença entre alíquota nominal e alíquota efetiva nos descontos?',
            a: 'A alíquota nominal é o percentual máximo da faixa em que o valor se enquadra; já a alíquota efetiva é o percentual real descontado sobre o total após a aplicação progressiva e eventuais redutores.',
          },
        ]
      : []),
    {
      q: 'Os resultados têm validade oficial ou substituem um contador?',
      a: 'O portal tem caráter educativo e de planejamento financeiro. Para fechamento contábil, folha oficial, contratos ou declarações fiscais, confirme sempre com um contador ou com a instituição responsável.',
    },
    {
      q: 'Funciona normalmente no celular e sem instalar aplicativo?',
      a: 'Sim. Todas as ferramentas do portal são 100% responsivas para celular, tablet e computador, funcionando direto no navegador sem necessidade de download.',
    },
    {
      q: 'Onde encontro outras calculadoras relacionadas a este tema?',
      a: 'Logo abaixo desta seção você encontra os atalhos de Buscas Populares e Outras Calculadoras Relacionadas, além do menu lateral completo organizado por 12 categorias.',
    },
    {
      q: 'O uso das calculadoras é totalmente gratuito?',
      a: 'Sim, todas as simulações, exportações em PDF/CSV e guias explicativos do portal são 100% gratuitos e sem limite de uso.',
    },
    {
      q: 'Preciso criar conta ou informar e-mail para usar as calculadoras?',
      a: 'Não. Todas as simulações funcionam sem cadastro, sem e-mail e sem login — basta abrir a página e preencher os valores.',
    },
    {
      q: 'As tabelas e valores usados são atualizados todo ano?',
      a: 'Sim. As tabelas oficiais (salário mínimo, INSS, IRRF e benefícios) são revisadas a cada ano quando o governo publica os novos valores, e o portal passa a aplicá-los nas simulações do ano vigente.',
    },
    {
      q: 'O que fazer se o resultado não bater com meu holerite?',
      a: 'Confira os valores digitados (salário bruto, descontos e dependentes) e compare item a item com o holerite; diferenças pequenas costumam vir de arredondamento ou de verbas específicas da empresa. Para a folha oficial, confirme com o RH ou com o contador.',
    },
    {
      q: 'As simulações valem para MEI, autônomo e PJ?',
      a: 'As calculadoras CLT valem para empregados com carteira assinada. MEI e autônomos têm regras próprias de contribuição (há simuladores específicos no portal), e PJ não tem INSS e IRRF na fonte como o CLT — use o comparador CLT x PJ para comparar os dois cenários.',
    },
    {
      q: 'Como os valores são arredondados no resultado?',
      a: 'Os valores são exibidos em reais com duas casas decimais (centavos), seguindo o arredondamento padrão; pequenas diferenças de centavos podem ocorrer em relação a outros sistemas por causa da ordem dos arredondamentos.',
    },
    ...(category === 'clt'
      ? [
          {
            q: 'Como funciona a virada automática de tabelas para 2027?',
            a: 'Até 31/12/2026 às 23h59 (horário de Brasília), todas as simulações utilizam exclusivamente a Base Oficial de 2026. Parâmetros de 2027 ficam separados na página comparativa até publicação oficial.',
          },
        ]
      : []),
  ];

  // P1-2 (auditoria massiva 08/12): rotação determinística do pool de FAQs
  // genéricas por rota. Antes, as 3 primeiras do pool fixo apareciam nas
  // mesmas 31–39 páginas; com a rotação (offset = hash da rota) cada pergunta
  // genérica aparece em ~1/4 das páginas, e o pool neutro maior (12 itens)
  // dilui ainda mais a repetição. O teto de 3 por página é mantido.
  const hashRoute = (s: string): number => {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  };
  const EXTRA_FAQS_POOL =
    EXTRA_FAQS_POOL_BASE.length === 0
      ? EXTRA_FAQS_POOL_BASE
      : [
          ...EXTRA_FAQS_POOL_BASE.slice(hashRoute(view) % EXTRA_FAQS_POOL_BASE.length),
          ...EXTRA_FAQS_POOL_BASE.slice(0, hashRoute(view) % EXTRA_FAQS_POOL_BASE.length),
        ];
  // B2 (AdSense): teto de 3 FAQs genéricas por página. Antes o pool completava
  // o FAQ até 10 itens, o que exibia as mesmas perguntas neutras em quase
  // todas as páginas (528 instâncias medidas na auditoria) e poluía o
  // FAQPage JSON-LD. As FAQs próprias da rota (rawFaqs) nunca são cortadas.
  // O teto total de 10 é mantido: rotas que já têm 10 FAQs próprias não
  // ganham nenhuma genérica (antes também não ganhavam).
  const MAX_GENERIC_FAQS = 3;
  const MAX_TOTAL_FAQS = 10;
  const seenQuestions = new Set(rawFaqs.map((item) => item.q));
  const faqs = [...rawFaqs];
  let genericFaqCount = 0;
  for (const extra of EXTRA_FAQS_POOL) {
    if (genericFaqCount >= MAX_GENERIC_FAQS || faqs.length >= MAX_TOTAL_FAQS) break;
    if (!seenQuestions.has(extra.q)) {
      faqs.push(extra);
      seenQuestions.add(extra.q);
      genericFaqCount += 1;
    }
  }

  const getFaqSchema = () => ({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  });

  const contentMap: Record<ViewType | 'porcentagem' | 'cashback', React.ReactNode> = {
    salary: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-6">
        <header>
          <h2 className="text-2xl font-black text-slate-800">Salário Líquido {ACTIVE_YEAR}: Tabela Progressiva INSS, IRRF e Referências Rápidas</h2>
          <p className="text-slate-600 mt-3 leading-relaxed text-sm md:text-base">
            O <strong>Salário Líquido {ACTIVE_YEAR}</strong> representa o valor disponível após os descontos progressivos do <strong>INSS</strong> (teto de <strong>{formatCurrency(INSS_CEILING)}</strong> e salário mínimo de <strong>{formatCurrency(MINIMUM_WAGE)}</strong>) e do <strong>IRRF</strong>, que garante <strong>isenção total até R$ 5.000,00</strong> e redutor linear até <strong>R$ 7.350,00</strong> pela Lei nº 15.270/2025.
          </p>
        {/* B2-EDITORIAL: salary — parágrafo editorial próprio do pilar (80–150 palavras). */}
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Digite o salário bruto e ajuste os campos da simulação — dependentes para o IRPF, salário-família quando houver filhos elegíveis, vale-transporte, plano de saúde e outros descontos — e a calculadora mostra, item por item, quanto sai de INSS progressivo, quanto sai de IRRF com o redutor da lei, quanto a empresa deposita de FGTS e, principalmente, quanto sobra de salário líquido no fim do mês. Use o resultado para conferir o holerite antes de questionar um desconto, comparar duas propostas com o mesmo valor nominal, negociar um aumento sabendo o ganho real ou planejar o orçamento com o valor que de fato cai na conta. Lembre-se de que o FGTS não é desconto do trabalhador e de que a simulação usa os parâmetros oficiais do ano vigente, sem substituir a folha de pagamento da empresa.
        </p>
        </header>

        <div className="responsive-table-wrap rounded-2xl border border-slate-200">
          <table className="w-full text-xs md:text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Salário Bruto</th>
                <th className="px-4 py-3 text-right">INSS</th>
                <th className="px-4 py-3 text-right">IRRF</th>
                <th className="px-4 py-3 text-right">FGTS (8%)</th>
                <th className="px-4 py-3 text-right font-black text-blue-700">Líquido {ACTIVE_YEAR}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {referenceRows.map((row) => (
                <tr key={row.grossSalary} className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-bold">{formatCurrency(row.grossSalary)}</td>
                  <td className="px-4 py-2 text-right text-rose-700">{formatCurrency(row.inss)}</td>
                  <td className="px-4 py-2 text-right text-orange-700">{formatCurrency(row.irpf)}</td>
                  <td className="px-4 py-2 text-right text-emerald-700">{formatCurrency(row.fgtsMonthly)}</td>
                  <td className="px-4 py-2 text-right font-black text-blue-700">{formatCurrency(row.finalNetSalary)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">
          Precisa simular verbas específicas ou ver o comparativo? Acesse <InternalLink to="/tabela-inss-irrf" label={`Tabelas ${ACTIVE_YEAR} & Comparativo ${COMPARATIVE_YEAR}`} />, <InternalLink to="/horas-extras" label="Horas Extras & DSR" />, <InternalLink to="/fgts" label="FGTS & Saque-Aniversário" /> ou <InternalLink to="/pis-pasep" label={`PIS/PASEP ${ACTIVE_YEAR}`} />.
        </p>
      </article>
    ),
    vacation: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">Regras das Férias CLT ({ACTIVE_YEAR})</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          A cada 12 meses trabalhados, o empregado conquista férias remuneradas acrescidas de <strong>1/3 constitucional (+33,33%)</strong>. Pela CLT, até 1/3 do período pode ser convertido em <strong>abono pecuniário</strong> (isento de INSS e IRRF), e eventuais faltas injustificadas seguem a escala do Art. 130 da CLT.
        </p>
        {/* B2-EDITORIAL: vacation — parágrafo editorial próprio do pilar (80–150 palavras). */}
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Informe o salário bruto, quantos dias de férias vai tirar, se pretende vender parte do período e se quer adiantar o 13º, e a calculadora separa o valor das férias, o adicional de um terço, os descontos de INSS e IRRF e o valor líquido a receber antes do descanso. O resultado ajuda a decidir se vale a pena vender até dez dias, a conferir se a empresa pagou o valor certo e na data certa e a planejar as despesas da viagem sem contar com dinheiro que ainda não entrou. Atenção às faltas injustificadas, que reduzem os dias de direito, e ao fracionamento, que permite dividir as férias em até três períodos, desde que um deles tenha ao menos quatorze dias corridos.
        </p>
        <p className="text-sm text-slate-600">
          Aproveite também para simular seu <InternalLink to="/decimo-terceiro" label={`13º Salário ${ACTIVE_YEAR}`} /> ou planejar uma possível <InternalLink to="/rescisao" label="Rescisão Trabalhista" />.
        </p>
      </article>
    ),
    thirteenth: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">1ª e 2ª Parcela do 13º Salário em {ACTIVE_YEAR}</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Instituído pela Lei nº 4.090/62, o 13º garante 1/12 avo por mês com 15+ dias de serviço. A <strong>1ª parcela</strong> paga exatamente 50% do bruto sem descontos até 30 de novembro; na <strong>2ª parcela</strong> (até 20 de dezembro) incidem o INSS {ACTIVE_YEAR} e o IRRF exclusivo na fonte com o redutor da Lei nº 15.270/2025.
        </p>
        {/* B2-EDITORIAL: thirteenth — parágrafo editorial próprio do pilar (80–150 palavras). */}
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Informe o salário bruto e quantos meses trabalhou no ano, com direito a considerar frações de quinze dias ou mais como mês cheio, e a calculadora divide o 13º nas duas parcelas previstas em lei, mostrando o valor bruto de cada uma, os descontos incidentes apenas na segunda e o total líquido a receber. Use o resultado para planejar as despesas de fim de ano, decidir entre quitar dívidas, montar uma reserva ou antecipar parcelas, e para conferir se a empresa pagou a primeira parcela sem descontos e a segunda com os descontos corretos. Quem foi admitido no meio do ano recebe apenas o valor proporcional aos meses trabalhados, e afastamentos podem alterar a contagem.
        </p>
      </article>
    ),
    termination: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">Guia Completo de Rescisão Trabalhista (TRCT) {ACTIVE_YEAR}</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Na demissão sem justa causa, somam-se saldo de salário, aviso prévio proporcional (30 a 90 dias pela Lei nº 12.506/2011), férias + 1/3 (proporcionais e vencidas, inclusive em dobro pelo Art. 137), 13º proporcional, multa de 40% do FGTS e direito ao <InternalLink to="/seguro-desemprego" label={`Seguro-Desemprego ${ACTIVE_YEAR}`} />.
        </p>
        {/* B2-EDITORIAL: termination — parágrafo editorial próprio do pilar (80–150 palavras). */}
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Escolha o motivo do desligamento, informe as datas de admissão e saída, o salário bruto e as condições do aviso prévio, e a calculadora detalha cada verba da rescisão: saldo de salário, aviso prévio, férias vencidas e proporcionais com o adicional de um terço, 13º proporcional, multa do FGTS e o direito ao seguro-desemprego quando aplicável. O resultado serve para conferir o termo de rescisão antes de assinar, comparar o que se perde ao pedir demissão em relação à dispensa sem justa causa e planejar as finanças do período sem renda. Lembre-se de que a empresa tem prazo legal para quitar as verbas e de que os valores exibidos são estimativas que não substituem o cálculo oficial da folha.
        </p>
      </article>
    ),
    unemployment: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">Tabela do Seguro-Desemprego {ACTIVE_YEAR} (Piso {formatCurrency(UNEMPLOYMENT_MIN_VALUE)} | Teto {formatCurrency(UNEMPLOYMENT_MAX_VALUE)})</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          O valor das 3, 4 ou 5 parcelas varia conforme a média dos últimos 3 salários brutos anteriores à dispensa sem justa causa, garantindo o piso nacional de {formatCurrency(UNEMPLOYMENT_MIN_VALUE)} até o teto oficial de {formatCurrency(UNEMPLOYMENT_MAX_VALUE)} em {ACTIVE_YEAR}.
        </p>
        {/* B2-EDITORIAL: unemployment — parágrafo editorial próprio do pilar (80–150 palavras). */}
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Informe a média dos três últimos salários brutos, os meses trabalhados e quantas vezes já solicitou o benefício, e a calculadora indica quantas parcelas você tem direito a receber e o valor de cada uma, respeitando o piso e o teto oficiais do ano vigente. O resultado ajuda a planejar o orçamento dos meses sem renda, a entender como o tempo de trabalho altera a quantidade de parcelas e a conferir se o valor aprovado pelo órgão responsável corresponde ao cálculo esperado. O requerimento deve ser feito dentro do prazo legal após a dispensa, e o pagamento depende do cumprimento da carência mínima, que varia conforme o número da solicitação.
        </p>
        <p className="text-sm text-slate-600 leading-relaxed">
          <strong>Seguro-Desemprego 2027 (projeção):</strong> as faixas oficiais de 2027 só serão publicadas pelo MTE em janeiro de 2027. Pela projeção com INPC estimado de 5,40%, o piso seria de <strong>R$ 1.741,00</strong> e o teto de <strong>R$ 2.654,66</strong>. Até a publicação oficial, todas as simulações usam os valores oficiais de 2026 — veja o <InternalLink to="/salario-minimo-2027" label="salário mínimo projetado para 2027" />.
        </p>
      </article>
    ),
    overtime: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">Como Calcular Horas Extras, Noturno (52m30s) e DSR em {ACTIVE_YEAR}</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Cada hora extra em dias úteis vale no mínimo <strong>+50%</strong> e em domingos/feriados <strong>+100%</strong> sobre a hora normal (salário ÷ 220h). O adicional noturno urbano acrescenta +20% e considera a hora ficta reduzida de <strong>52m30s</strong> (fator 60/52,5), refletindo ainda sobre DSR, FGTS (8%), férias e 13º.
        </p>
        {/* B2-EDITORIAL: overtime — parágrafo editorial próprio do pilar (80–150 palavras). */}
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Informe o salário bruto, a jornada mensal e a quantidade de horas extras a cinquenta por cento, a cem por cento, noturnas, de sobreaviso e de intervalo suprimido, e a calculadora mostra o valor de cada tipo de hora, o reflexo no descanso semanal remunerado e o total líquido de extras a receber. O resultado ajuda a conferir se o holerite pagou todas as horas registradas no ponto, a decidir entre receber as horas ou acumulá-las em banco de horas e a entender por que a hora noturna vale mais, já que a hora ficta reduzida aumenta a quantidade de horas contadas. Horas extras habituais ainda refletem em férias, 13º e FGTS, o que torna a conferência mensal ainda mais importante.
        </p>
      </article>
    ),
    fgts: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">FGTS {ACTIVE_YEAR}: Rendimento, Saque-Aniversário e Multa de 40%</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Todos os meses o empregador deposita 8% do salário bruto na conta vinculada da Caixa (2% para Jovem Aprendiz). Ao escolher entre Saque-Rescisão e Saque-Aniversário (7 faixas progressivas da Lei nº 13.932/2019), avalie o impacto sobre eventual demissão e a carência de 25 meses para reversão.
        </p>
        {/* B2-EDITORIAL: fgts — parágrafo editorial próprio do pilar (80–150 palavras). */}
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Informe o salário bruto e o saldo atual da conta vinculada, e a calculadora projeta o depósito mensal de oito por cento feito pela empresa, a evolução do saldo ao longo dos meses e o valor disponível em cada modalidade de saque. O resultado ajuda a decidir entre manter o saque-rescisão, que libera todo o saldo na demissão sem justa causa com a multa, e aderir ao saque-aniversário, que antecipa uma parte do saldo todo ano mas limita o saque na demissão. Avalie com calma, porque voltar ao saque-rescisão exige cumprir uma carência, e lembre-se de que o depósito do FGTS não é desconto no seu salário.
        </p>
      </article>
    ),
    pis: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">Regras do Abono Salarial PIS/PASEP {ACTIVE_YEAR} (EC nº 135/2024)</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Com a Emenda Constitucional nº 135/2024, o limite de renda para o Abono Salarial pago em <strong>{ACTIVE_YEAR}</strong> (referente ao ano-base <strong>{PIS_BASE_YEAR}</strong>) passou a ser corrigido pelo INPC, com limite de elegibilidade em <strong>{formatCurrency(PIS_INCOME_LIMIT)}</strong> de média mensal. O benefício máximo acompanha o salário mínimo {ACTIVE_YEAR} (<strong>{formatCurrency(PIS_MAX_VALUE)}</strong>).
        </p>
        {/* B2-EDITORIAL: pis — parágrafo editorial próprio do pilar (80–150 palavras). */}
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Informe a média salarial do ano-base, quantos meses trabalhou com carteira assinada naquele ano e há quanto tempo está cadastrado, e a calculadora verifica se você cumpre os critérios do abono salarial e estima o valor proporcional aos meses trabalhados, limitado a um salário mínimo. O resultado ajuda a saber se vale a pena procurar o pagamento, em qual mês ele cai conforme o mês de nascimento e qual instituição paga o benefício, se a Caixa para trabalhadores da iniciativa privada ou o Banco do Brasil para servidores públicos. Confira também se o empregador informou corretamente seus dados, pois divergências no cadastro são a causa mais comum de benefício não liberado.
        </p>
      </article>
    ),
    consigned: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">Margem Consignável CLT {ACTIVE_YEAR} (Lei nº 14.431/2022)</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          A legislação permite comprometer até <strong>35% da remuneração líquida</strong> com parcelas de empréstimo pessoal consignado e <strong>5% adicionais</strong> exclusivos para cartão de crédito consignado.
        </p>
        {/* B2-EDITORIAL: consigned — parágrafo editorial próprio do pilar (80–150 palavras). */}
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Informe o salário líquido e as parcelas de empréstimos consignados que você já paga, e a calculadora mostra quanto da sua margem consignável ainda está livre, qual o valor máximo da parcela que cabe no seu salário e quanto você consegue contratar sem estourar o limite legal. O resultado ajuda a decidir se um novo empréstimo cabe no orçamento, a comparar propostas de bancos diferentes antes de assinar e a evitar comprometer uma parte grande demais da renda com dívidas descontadas direto na folha. Lembre-se de que a parcela é descontada automaticamente todo mês, então qualquer imprevisto pesa mais quando a margem já está quase toda usada.
        </p>
      </article>
    ),
    consigned_portability: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">Portabilidade de Crédito Consignado &amp; CLT {ACTIVE_YEAR}</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          A portabilidade permite migrar seu empréstimo consignado (CLT, INSS ou Servidor) para outro banco com
          taxa de juros menor, reduzindo o valor da parcela ou o prazo total sem cobrança de multa rescisória.
        </p>
        {/* B2-EDITORIAL: consigned_portability — parágrafo editorial próprio do pilar (80–150 palavras). */}
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Informe o saldo devedor atual, a taxa de juros do contrato vigente, a taxa oferecida pelo outro banco e o prazo restante, e a calculadora compara a parcela atual com a nova parcela, mostrando a economia mensal e o total economizado até a quitação. O resultado ajuda a decidir se a troca vale a pena, a negociar uma taxa melhor com o banco atual usando a proposta concorrente como argumento e a conferir se não há custos escondidos na migração. Compare sempre o custo total da operação, e não apenas a taxa anunciada, e lembre-se de que a portabilidade é um direito seu, sem multa contratual nem cobrança de taxa de abertura de crédito.
        </p>
      </article>
    ),
    compare: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">CLT vs PJ em {ACTIVE_YEAR}: MEI (DAS {formatCurrency(MEI_DAS_SERVICES)}), Fator R e Equilíbrio Anual</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Com o salário mínimo vigente de {formatCurrency(MINIMUM_WAGE)} em {ACTIVE_YEAR}, o DAS-MEI de serviços é de <strong>{formatCurrency(MEI_DAS_SERVICES)}</strong> mensais. Acima do teto anual de R$ 81.000,00, prestadores migram para o Simples Nacional, onde o <strong>Fator R (pró-labore de 28%)</strong> reduz a tributação inicial de 15,5% (Anexo V) para 6% (Anexo III).
        </p>
        {/* B2-EDITORIAL: compare — parágrafo editorial próprio do pilar (80–150 palavras). */}
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Informe o salário CLT com os benefícios oferecidos e a proposta como pessoa jurídica com o regime tributário pretendido, e o comparador calcula o equivalente líquido mensal e anual de cada opção, somando 13º, férias com o adicional, FGTS e impostos de um lado e tributos, contador e provisões do outro. O resultado ajuda a enxergar além do valor nominal da proposta, a descobrir a partir de qual remuneração a pessoa jurídica passa a compensar e a negociar benefícios ou valores com números na mão. Considere também o que não aparece na conta, como estabilidade, plano de saúde, auxílio e a segurança de ter os direitos trabalhistas garantidos.
        </p>
      </article>
    ),
    irpf: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">IRPF {ACTIVE_YEAR}: Isenção até R$ 5.000, Redutor e Tributação Alta Renda</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          A Lei nº 15.270/2025 garante em {ACTIVE_YEAR} o redutor que zera o IRRF até <strong>R$ 5.000,00/mês</strong> (e, no ajuste anual, até R$ 60.000/ano, com redutor próprio de até R$ 2.694,15) e reduz linearmente o tributo até <strong>R$ 7.350,00</strong>, compensado pela alíquota mínima progressiva (até 10%) para rendimentos anuais acima de R$ 600 mil e retenção sobre lucros acima de R$ 50 mil/mês.
        </p>
        {/* B2-EDITORIAL: irpf — parágrafo editorial próprio do pilar (80–150 palavras). */}
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Informe o rendimento mensal, o desconto de INSS, o número de dependentes, a pensão alimentícia e outras deduções, e o simulador mostra a base de cálculo, o imposto retido na fonte e a alíquota efetiva, já aplicando a isenção para rendimentos até cinco mil reais e o redutor gradual previsto em lei. O resultado ajuda a conferir se o desconto no holerite está correto, a entender quanto cada dependente reduz o imposto e a planejar o impacto de um aumento salarial no valor retido todo mês. Lembre-se de que a simulação é mensal e não substitui a declaração anual de ajuste, na qual deduções como despesas médicas e educação também entram na conta.
        </p>
        <div className="space-y-3">
          <h3 className="text-base font-black text-slate-800">Quanto sobra por faixa em 2026 (sem dependentes)</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Valores com a tabela oficial de 2026: INSS progressivo (7,5% até R$ 1.621,00; 9% até R$ 2.902,84; 12% até R$ 4.354,27; 14% até o teto de R$ 8.475,55) e IRRF com isenção até R$ 5.000,00 e redutor até R$ 7.350,00 (Lei nº 15.270/2025). Sem dependentes, sem horas extras e sem descontos opcionais.
          </p>
          <div className="responsive-table-wrap rounded-2xl border border-slate-200">
            <table className="w-full text-xs md:text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[11px]">
                <tr>
                  <th className="px-4 py-3">Salário bruto</th>
                  <th className="px-4 py-3 text-right">INSS</th>
                  <th className="px-4 py-3 text-right">IRRF</th>
                  <th className="px-4 py-3 text-right">Líquido</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-bold">R$ 3.000,00</td>
                  <td className="px-4 py-2 text-right">R$ 248,60</td>
                  <td className="px-4 py-2 text-right">R$ 0,00</td>
                  <td className="px-4 py-2 text-right font-black text-blue-700">R$ 2.751,40</td>
                </tr>
                <tr className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-bold">R$ 5.000,00</td>
                  <td className="px-4 py-2 text-right">R$ 501,51</td>
                  <td className="px-4 py-2 text-right">R$ 0,00</td>
                  <td className="px-4 py-2 text-right font-black text-blue-700">R$ 4.498,49</td>
                </tr>
                <tr className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-bold">R$ 7.350,00</td>
                  <td className="px-4 py-2 text-right">R$ 830,51</td>
                  <td className="px-4 py-2 text-right">R$ 884,13</td>
                  <td className="px-4 py-2 text-right font-black text-blue-700">R$ 5.635,36</td>
                </tr>
                <tr className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-bold">R$ 10.000,00</td>
                  <td className="px-4 py-2 text-right">R$ 988,09</td>
                  <td className="px-4 py-2 text-right">R$ 1.569,55</td>
                  <td className="px-4 py-2 text-right font-black text-blue-700">R$ 7.442,36</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Leitura: até R$ 5.000,00 o IRRF é zero e só o INSS desconta; em R$ 7.350,00 o redutor já está praticamente zerado e o IRRF é de R$ 884,13; em R$ 10.000,00 o INSS trava no teto (R$ 988,09) e todo aumento do bruto passa a ser tributado só pelo IRRF, a 27,5%.
          </p>
        </div>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Acima da faixa do redutor vale a tabela cheia — e, para as rendas mais altas, a Lei nº 15.270/2025 criou ainda o imposto mínimo: quem tem rendimentos anuais acima de R$ 600 mil paga uma alíquota mínima progressiva, de até 10%, no ajuste anual, mesmo que as deduções zerassem o imposto pela tabela comum. Na prática, é um piso de tributação para a alta renda, apurado na declaração anual e não no holerite mensal: o desconto na folha continua seguindo a tabela mensal e o redutor, e o acerto do mínimo acontece no ajuste anual. Quem está nessa faixa deve planejar o ano com o contador, porque o valor devido no ajuste pode ser maior do que a soma das retenções mensais.
        </p>
      </article>
    ),
    employer_cost: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">Quanto Custa um Funcionário CLT em {ACTIVE_YEAR} por Regime Tributário</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          O custo total varia drasticamente entre empresas do <strong>Simples Nacional Anexos I/III/V</strong> (dispensadas dos 20% de INSS patronal, RAT e 5,8% de Terceiros) e empresas do <strong>Lucro Presumido / Lucro Real</strong>, nas quais encargos + provisões mensais de 13º, férias e multa de FGTS elevam o desembolso em cerca de 68% a 74% antes dos benefícios.
        </p>
        {/* B2-EDITORIAL: employer_cost — parágrafo editorial próprio do pilar (80–150 palavras). */}
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Informe o salário bruto, o regime tributário da empresa e os benefícios oferecidos, e a calculadora soma encargos patronais, provisões mensais de 13º e férias com o adicional, reserva para a multa do FGTS e o custo dos benefícios, mostrando o custo total mensal e anual de cada funcionário. O resultado ajuda a precificar uma contratação antes de abrir a vaga, a comparar o custo entre regimes tributários, a planejar o orçamento do time ao longo do ano e a entender por que o valor desembolsado pela empresa é bem maior do que o salário que aparece na carteira. Os valores são estimativas e a confirmação final deve ser feita com o contador responsável pela folha.
        </p>
      </article>
    ),
    tables: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-5">
        <h2 className="text-2xl font-black text-slate-800">Tabelas Oficiais de {ACTIVE_YEAR} e Comparativo 2026 × 2027</h2>
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Esta página centraliza os parâmetros oficiais vigentes em <strong>{ACTIVE_YEAR}</strong> — faixas do <strong>INSS</strong>, tabela e redutor do <strong>IRRF (Lei nº 15.270/2025)</strong>, <strong>Seguro-Desemprego</strong>, <strong>PIS/PASEP (EC nº 135/2024)</strong> e <strong>DAS-MEI</strong> — além de apresentar separadamente o comparativo completo das mudanças e previsões para {COMPARATIVE_YEAR}.
        </p>
        {/* B2-EDITORIAL: tables — parágrafo editorial próprio do pilar (80–150 palavras). */}
        <p className="text-slate-600 leading-relaxed text-sm md:text-base">
          Use esta página como referência rápida sempre que precisar conferir um desconto no holerite ou planejar uma simulação: escolha a faixa do seu salário e veja a alíquota progressiva do INSS, a tabela do IRRF com o redutor que garante isenção até cinco mil reais, as faixas do seguro-desemprego, o limite de renda do PIS e os valores do DAS-MEI, todos com os parâmetros oficiais do ano vigente. O comparativo com o ano seguinte fica em uma seção separada, para que as projeções não se misturem com os valores que valem hoje. Consulte as tabelas antes de aceitar um desconto que pareça errado e guarde a página como referência para as próximas simulações.
        </p>
      </article>
    ),
    porcentagem: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-6">
        <header>
          <h2 className="text-2xl font-black text-slate-800">Porcentagem: Como Calcular X% de um Valor, Variação e Valor Original</h2>
          <p className="text-slate-600 mt-3 leading-relaxed text-sm md:text-base">
            A <strong>porcentagem</strong> é a forma mais usada de comparar valores no dia a dia: descontos,
            acréscimos, reajustes e variações de preço são todos o mesmo cálculo — uma parte de 100.
            A fórmula-base é <strong>parte = total × (p ÷ 100)</strong>. Com ela você resolve
            quanto é X% de um valor, quanto sobe ou cai um preço em % e qual era o valor original
            antes de um desconto ou aumento.
          </p>
        </header>

        <div className="space-y-3">
          <h3 className="text-base font-black text-slate-800">As 4 fórmulas que resolvem quase tudo</h3>
          <ul className="space-y-2 text-sm text-slate-600 leading-relaxed list-disc pl-5">
            <li><strong>X% de um valor:</strong> parte = total × (p ÷ 100). Ex.: 15% de R$ 1.000 = 1.000 × 0,15 = R$ 150,00.</li>
            <li><strong>Com acréscimo:</strong> total × (1 + p ÷ 100). Ex.: R$ 1.000 com +15% = 1.000 × 1,15 = R$ 1.150,00.</li>
            <li><strong>Com desconto:</strong> total × (1 − p ÷ 100). Ex.: R$ 1.000 com −15% = 1.000 × 0,85 = R$ 850,00.</li>
            <li><strong>Variação %:</strong> ((final − inicial) ÷ inicial) × 100. Ex.: R$ 2.500 → R$ 2.950 = (450 ÷ 2.500) × 100 = +18%.</li>
            <li><strong>Valor original (reverso):</strong> final ÷ (1 ± p ÷ 100). Ex.: pagou R$ 680,00 após 15% de desconto → 680 ÷ 0,85 = R$ 800,00.</li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-base font-black text-slate-800">Exemplos resolvidos passo a passo</h3>
          <div className="responsive-table-wrap rounded-2xl border border-slate-200">
            <table className="w-full text-xs md:text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[11px]">
                <tr>
                  <th className="px-4 py-3">Situação</th>
                  <th className="px-4 py-3">Conta</th>
                  <th className="px-4 py-3 text-right">Resultado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-bold">15% de R$ 1.000 (com +15% e −15%)</td>
                  <td className="px-4 py-2">1.000 × 0,15 = 150 · 1.000 × 1,15 = 1.150 · 1.000 × 0,85 = 850</td>
                  <td className="px-4 py-2 text-right font-black text-blue-700">R$ 150 · R$ 1.150 · R$ 850</td>
                </tr>
                <tr className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-bold">Desconto de 20% em R$ 350</td>
                  <td className="px-4 py-2">350 × 0,20 = 70 de desconto · 350 − 70 = 280</td>
                  <td className="px-4 py-2 text-right font-black text-blue-700">R$ 280,00</td>
                </tr>
                <tr className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-bold">Variação de R$ 2.500 para R$ 2.950</td>
                  <td className="px-4 py-2">(2.950 − 2.500) ÷ 2.500 × 100 = 450 ÷ 2.500 × 100</td>
                  <td className="px-4 py-2 text-right font-black text-blue-700">+18%</td>
                </tr>
                <tr className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-bold">Preço original após 15% de desconto (pagou R$ 680)</td>
                  <td className="px-4 py-2">680 ÷ (1 − 0,15) = 680 ÷ 0,85 = 800 · economia: 800 − 680 = 120</td>
                  <td className="px-4 py-2 text-right font-black text-blue-700">R$ 800,00</td>
                </tr>
                <tr className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-bold">Dois aumentos seguidos de 10% sobre R$ 200</td>
                  <td className="px-4 py-2">200 × 1,10 × 1,10 = 200 × 1,21 = 242 (acumulado de +21%, não +20%)</td>
                  <td className="px-4 py-2 text-right font-black text-blue-700">R$ 242,00</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">
          O erro mais comum é achar que aumentar 10% e depois descontar 10% volta ao valor inicial:
          R$ 100 com +10% vai a R$ 110, e −10% de R$ 110 é R$ 11 — o resultado final é R$ 99, não R$ 100.
          Percentuais sucessivos sempre se multiplicam, nunca se somam. Para reverter um aumento, divida
          por (1 + taxa); para reverter um desconto, divida por (1 − taxa).
        </p>

        <p className="text-sm text-slate-600 leading-relaxed">
          Continue calculando: <InternalLink to="/calculadora-desconto" label="Calculadora de Desconto" />,{' '}
          <InternalLink to="/regra-de-tres" label="Regra de Três Simples" />,{' '}
          <InternalLink to="/reajuste-salarial" label="Simulador de Aumento Salarial" />,{' '}
          <InternalLink to="/preco-de-venda" label="Preço de Venda e Margem" /> ou{' '}
          <InternalLink to="/juros-simples" label="Juros Simples" />.
        </p>
      </article>
    ),
    cashback: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-6">
        <header>
          <h2 className="text-2xl font-black text-slate-800">Cashback: Quanto Volta em Dinheiro e Qual o Preço Real da Compra</h2>
          <p className="text-slate-600 mt-3 leading-relaxed text-sm md:text-base">
            O <strong>cashback</strong> devolve parte do valor gasto em uma compra — em dinheiro na conta,
            em crédito na loja ou em saldo em carteira digital. A conta é simples:{' '}
            <strong>retorno (R$) = valor da compra × (cashback% ÷ 100)</strong> e o{' '}
            <strong>preço efetivo = valor da compra − retorno</strong>. Mas o percentual anunciado
            nem sempre é o que você recebe de fato: teto por campanha, prazo para o crédito cair,
            saldo preso na loja e expiração mudam o valor real do retorno.
          </p>
        </header>

        <div className="space-y-3">
          <h3 className="text-base font-black text-slate-800">Antes de comprar, confira 4 coisas no programa</h3>
          <ul className="space-y-2 text-sm text-slate-600 leading-relaxed list-disc pl-5">
            <li><strong>Saldo livre ou preso:</strong> dinheiro que pode ser sacado via Pix vale mais do que crédito que só pode ser gasto na mesma loja.</li>
            <li><strong>Teto por campanha:</strong> muitos programas limitam o retorno em reais por compra ou por mês — acima do teto, o percentual efetivo cai.</li>
            <li><strong>Prazo de crédito e expiração:</strong> o valor pode levar dias para cair e pode expirar se não for usado dentro do prazo do programa.</li>
            <li><strong>Desconto à vista × cashback:</strong> compare sempre o preço líquido final. Com percentual igual, o desconto direto quase sempre vence, porque o dinheiro sai menor do bolso na hora e não fica preso. Confira as regras do seu próprio programa ou cartão antes de decidir — percentuais, tetos e prazos variam de um programa para outro.</li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-base font-black text-slate-800">Exemplos resolvidos passo a passo</h3>
          <div className="responsive-table-wrap rounded-2xl border border-slate-200">
            <table className="w-full text-xs md:text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[11px]">
                <tr>
                  <th className="px-4 py-3">Situação</th>
                  <th className="px-4 py-3">Conta</th>
                  <th className="px-4 py-3 text-right">Resultado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-bold">Compra de R$ 500 com 5% de cashback</td>
                  <td className="px-4 py-2">500 × 0,05 = 25 · custo efetivo: 500 − 25 = 475</td>
                  <td className="px-4 py-2 text-right font-black text-emerald-700">R$ 25 de volta · R$ 475</td>
                </tr>
                <tr className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-bold">Produto de R$ 2.000 com 12% de cashback</td>
                  <td className="px-4 py-2">2.000 × 0,12 = 240 · custo efetivo: 2.000 − 240 = 1.760</td>
                  <td className="px-4 py-2 text-right font-black text-emerald-700">R$ 240 de volta · R$ 1.760</td>
                </tr>
                <tr className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-bold">Compra de R$ 1.500 com 8% e teto de R$ 100</td>
                  <td className="px-4 py-2">1.500 × 0,08 = 120, mas o teto limita a 100 · 100 ÷ 1.500 = 6,67% real · efetivo: 1.500 − 100 = 1.400</td>
                  <td className="px-4 py-2 text-right font-black text-emerald-700">R$ 100 de volta · R$ 1.400</td>
                </tr>
                <tr className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-bold">Pix com 8% de desconto × cashback de 10% preso (R$ 2.000)</td>
                  <td className="px-4 py-2">Pix: 2.000 × 0,92 = 1.840 líquidos na hora · Cashback: 2.000 − 200 = 1.800, mas preso na loja</td>
                  <td className="px-4 py-2 text-right font-black text-emerald-700">Pix vence: R$ 1.840 livres</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">
          Cashback não é motivo para gastar mais: o retorno só vale a pena quando a compra já estava
          planejada e o preço efetivo é menor que o das alternativas. Concentrar gastos em um só cartão
          para atingir uma meta de cashback só compensa se o retorno superar o que você ganharia com
          desconto à vista ou com um cartão sem anuidade. Em geral, programas de fidelidade e cashback
          sobre compras de consumo próprio são tratados como devolução ou desconto comercial, salvo
          regras específicas de bonificação — em caso de dúvida sobre o seu caso, confirme com o
          programa ou com um contador.
        </p>

        <p className="text-sm text-slate-600 leading-relaxed">
          Continue calculando: <InternalLink to="/melhores-cartoes-credito" label="Melhores Cartões de Crédito" />,{' '}
          <InternalLink to="/calculadora-desconto" label="Calculadora de Desconto" />,{' '}
          <InternalLink to="/vista-ou-parcelado" label="Comprar à Vista ou Parcelado" /> ou{' '}
          <InternalLink to="/porcentagem" label="Calculadora de Porcentagem" />.
        </p>
      </article>
    ),
  };

  return (
    <div className="mt-10 w-full animate-fade-in">
      {/* Leva 2, item 2: resposta direta no topo, só nos 14 pilares. */}
      <DirectAnswer view={view} />
      <div className="flex items-center gap-4 mb-6">
        <div className="bg-blue-600 p-3 rounded-2xl shadow-xl shadow-blue-500/20 ring-4 ring-blue-50 shrink-0">
          <FileText className="text-white" size={22} />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight leading-none">
            {/* P0-2: "Guia Trabalhista" só para rotas CLT sem guia (pilares); porcentagem/cashback
                exibiam esse título trabalhista indevidamente. */}
            {ROUTE_GUIDES[view] || category !== 'clt'
              ? `Guia Completo & Metodologia ${ACTIVE_YEAR}`
              : `Guia Trabalhista & Base Legal ${ACTIVE_YEAR}`}
          </h2>
          <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.2em] mt-1.5">Explicação Completa, Tabelas e Perguntas Frequentes</p>
        </div>
      </div>

      {/* P0-2: schema de FAQ só quando há FAQ a exibir (sem FAQ errado, sem FAQPage vazio). */}
      {faqs.length > 0 && <Schema data={getFaqSchema()} />}

      <div className="space-y-6">
        {contentMap[view as ViewType] ??
          (ROUTE_GUIDES[view] ? (
            (() => {
              const guide = ROUTE_GUIDES[view];
              const deepDive = getDeepDive(view);
              const deepContent = ROUTE_DEEP_CONTENT[view];
              return (
                <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-6">
                  <div className="space-y-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-black border border-blue-200/80">
                      <ShieldCheck size={13} />
                      Conteúdo Técnico Verificado • Base {ACTIVE_YEAR}
                    </span>
                    <h2 className="text-2xl font-black text-slate-900 leading-tight">{guide.title}</h2>
                    <p className="text-slate-600 leading-relaxed text-sm md:text-base">{guide.summary}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {guide.bullets.map((b) => (
                      <div
                        key={b}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs sm:text-sm text-slate-700 leading-relaxed flex items-start gap-2.5"
                      >
                        <CheckCircle2 size={16} className="text-blue-600 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>

                  {deepContent && (
                    <div className="space-y-5 pt-2 border-t border-slate-100">
                      <div className="p-4 rounded-2xl bg-slate-900 text-slate-100 space-y-1">
                        <p className="text-[10px] font-black uppercase tracking-widest text-blue-300">
                          Fórmula e Regra Aplicada
                        </p>
                        <p className="font-mono text-xs sm:text-sm break-words leading-relaxed">
                          {deepContent.formula}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {deepContent.deepSections.map((sec) => (
                          <div
                            key={sec.heading}
                            className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-2"
                          >
                            <h3 className="text-sm sm:text-base font-black text-slate-800">{sec.heading}</h3>
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{sec.body}</p>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-2.5">
                        <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
                          Cenários Numéricos Reais ({ACTIVE_YEAR})
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {deepContent.scenarios.map((sc) => (
                            <div
                              key={sc.label}
                              className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-200/70 space-y-1"
                            >
                              <p className="text-xs font-black text-indigo-900">{sc.label}</p>
                              <p className="text-xs text-slate-700 leading-relaxed">{sc.detail}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                    <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/50 border border-blue-100 space-y-2">
                      <h3 className="text-xs font-black uppercase tracking-wider text-blue-900">
                        {deepDive.referenceLabel}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{deepDive.referenceText}</p>
                      <p className="text-xs font-semibold text-blue-900 pt-1">
                        Dica prática: <span className="font-normal text-slate-700">{deepDive.practicalTip}</span>
                      </p>
                    </div>

                    <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-2">
                      <h3 className="text-xs font-black uppercase tracking-wider text-emerald-900">
                        Checklist Antes de Tomar sua Decisão
                      </h3>
                      <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
                        {deepDive.checklist.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <CheckCircle2 size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              );
            })()
          ) : (
            // P0-2: removido o parágrafo genérico ("Guia Prático e Metodologia de Cálculo")
            // que era exibido em rotas sem contentMap nem guia (porcentagem, cashback). Essas
            // rotas agora ficam só com o resumo da categoria (1 parágrafo + link para a página-pilar) abaixo.
            null
          ))}

        {/* B2 (AdSense): fundação da rota — o bloco "O que é…?" de
            ROUTE_FOUNDATIONS era código morto (nunca importado) e agora
            adiciona 39–75 palavras únicas por rota. Renderiza só quando a
            rota tem fundação; rotas sem entrada seguem sem o bloco. */}
        {(() => {
          const foundation = ROUTE_FOUNDATIONS[view];
          if (!foundation) return null;
          return (
            <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-3">
              <h3 className="text-base sm:text-lg font-black text-slate-800">{foundation.whatIsTitle}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{foundation.whatIsBody}</p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                <strong className="text-slate-800">Quem usa:</strong> {foundation.whoHasRightOrUses}
              </p>
            </section>
          );
        })()}

        {/* COMO INTERPRETAR E ERROS COMUNS (TODAS AS 54 ROTAS) */}
        <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="space-y-2">
            <h3 className="text-base sm:text-lg font-black text-slate-800">
              Como Interpretar os Resultados ({ACTIVE_YEAR})
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {getDeepDive(view).howToInterpret}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/70 space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
              <AlertTriangle size={14} className="text-amber-600 shrink-0" />
              Erros Comuns a Evitar
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
              {getDeepDive(view).commonMistakes.map((mistake) => (
                <li key={mistake} className="flex items-start gap-2">
                  <span className="text-amber-700 font-black">•</span>
                  <span>{mistake}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* IN-ARTICLE AD SLOT NO MEIO DO CONTEÚDO EDITORIAL */}
        <AdUnit key={`in-article-${view}`} slotId={ADSENSE_SLOTS.inArticle} format="auto" placement="in-article" />

        {/* P0-2: ARTIGO DE CATEGORIA — SÓ RESUMO. O artigo completo da categoria (seções,
            glossário, tabela comparativa, passo a passo, fontes) era injetado idêntico em
            todas as rotas sem contentMap (~54), ex.: Celsius/KB/IOF numa página de texto.
            Páginas-pilares (contentMap) já têm conteúdo próprio e não entram aqui; as demais
            mostram só a introdução (1 parágrafo) + link para a página-pilar correspondente. */}
        {(() => {
          const blog = CATEGORY_BLOG_ARTICLES[getRouteCategory(view)];
          if (contentMap[view as ViewType]) return null;
          const pillar = PILLAR_LINK[getRouteCategory(view)];
          return (
            <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-4">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">{blog.headline}</h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{blog.intro}</p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Página-pilar relacionada: <InternalLink to={pillar.to} label={pillar.label} />
              </p>
            </article>
          );
        })()}

        {/* FAQ ESTRUTURADO COM MARKUP VISÍVEL PARA CRAWLER E AUTO ADS */}
        {/* P0-2: só renderiza quando há FAQ (próprio ou neutro); sem FAQ errado, sem seção vazia. */}
        {faqs.length > 0 && (
          <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10">
            <h3 className="text-lg sm:text-xl font-black text-slate-800 mb-3">Perguntas Frequentes (FAQ {ACTIVE_YEAR})</h3>
            <div>
              {faqs.map((item) => (
                <FaqDetails key={item.q} title={item.q}>
                  <p>{item.a}</p>
                </FaqDetails>
              ))}
            </div>
          </section>
        )}

        {/* BUSCAS POPULARES CONTEXTUAIS (SOMENTE QUANDO ESPECÍFICAS DA ROTA) */}
        {(() => {
          const contextualPopular =
            ROUTE_GUIDES[view]?.popularSearches ??
            (
              {
                salary: [
                  { to: `/?salario=${MINIMUM_WAGE}`, label: `Salário de ${formatCurrency(MINIMUM_WAGE)} líquido` },
                  { to: '/?salario=2500', label: `Salário de ${formatCurrency(2500)} líquido` },
                  { to: '/?salario=3000', label: `Salário de ${formatCurrency(3000)} líquido` },
                  { to: '/?salario=5000', label: `Salário de ${formatCurrency(5000)} líquido` },
                  { to: '/?salario=7500', label: `Salário de ${formatCurrency(7500)} líquido` },
                  { to: '/?salario=10000', label: `Salário de ${formatCurrency(10000)} líquido` },
                ],
                consigned: [
                  { to: '/portabilidade-consignado', label: 'Portabilidade de Consignado CLT' },
                  { to: '/consignado', label: 'Margem Consignável 35%' },
                  { to: '/fgts', label: 'Garantia FGTS no Consignado' },
                  { to: '/', label: `Salário Líquido ${ACTIVE_YEAR}` },
                ],
                consigned_portability: [
                  { to: '/consignado', label: 'Calcular Margem 35% CLT' },
                  { to: '/financiamento-price-sac', label: 'Simular Tabela Price vs SAC' },
                  { to: '/conversor-juros', label: 'Converter Juros Mensal/Anual' },
                  { to: '/fgts', label: 'Saldo FGTS e Saque-Aniversário' },
                ],
              } as Partial<Record<string, { to: string; label: string }[]>>
            )[view];

          if (!contextualPopular || contextualPopular.length === 0) return null;

          return (
            <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
              <h3 className="text-base sm:text-lg font-black text-slate-800 mb-3">
                Buscas Populares e Simulações Relacionadas ({ACTIVE_YEAR})
              </h3>
              <div className="flex flex-wrap gap-2">
                {contextualPopular.map((item) => (
                  <Link
                    key={item.to + item.label}
                    to={item.to}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-xs font-bold text-slate-700 hover:text-blue-700 transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </section>
          );
        })()}

        {/* MALHA DE LINKAGEM INTERNA ENTRE CALCULADORAS */}
        <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base sm:text-lg font-black text-slate-800">
              {/* P0-2: "e Tabelas" (INSS/IRRF) só para pilares CLT; porcentagem/cashback caíam aqui. */}
              {ROUTE_GUIDES[view] || category !== 'clt'
                ? `Outras Calculadoras Relacionadas ${ACTIVE_YEAR}`
                : `Outras Calculadoras e Tabelas ${ACTIVE_YEAR}`}
            </h3>
            <Link
              to={ROUTE_GUIDES[view] || category !== 'clt' ? '/juros-compostos' : '/tabela-inss-irrf'}
              className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-1"
            >
              {ROUTE_GUIDES[view] || category !== 'clt' ? 'Simuladores financeiros' : 'Ver todas as tabelas'} <ArrowRight size={12} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {CATEGORY_TOOLS[getRouteCategory(view)]
              .filter((t) => t.to !== (view === 'salary' ? '/' : `/${view}`))
              .slice(0, 6)
              .map((tool) => (
                <Link
                  key={tool.to}
                  to={tool.to}
                  className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 hover:bg-blue-50/60 hover:border-blue-300 transition-colors group"
                >
                  <p className="text-sm font-black text-slate-800 group-hover:text-blue-700 flex items-center justify-between">
                    <span>{tool.title}</span>
                    <ChevronRight size={14} className="text-slate-500 group-hover:text-blue-600" />
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{tool.desc}</p>
                </Link>
              ))}
          </div>
        </section>
      </div>

      <div className="pb-6">
        {/* P0-2: rodapé legal (CLT/INSS/IRRF) só para rotas CLT; antes, porcentagem/cashback
            (sem guia) recebiam o texto legal trabalhista por caírem no ramo `isGeneric=false`. */}
        <MethodologyFooter isGeneric={Boolean(ROUTE_GUIDES[view]) || category !== 'clt'} routeDate={routeDate} />
      </div>
    </div>
  );
};

export default SEOContent;
