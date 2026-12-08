/**
 * Registro único de métricas de rotas do portal.
 * Fonte única para textos institucionais, rodapé e auditorias.
 *
 * Fórmula explícita do inventário (merge P1/P2, 05/12/2026):
 *   82 calculadoras/conversores/ferramentas (68 da base + 8 rotas de intenção + 6 da Leva 4)
 * +  4 páginas institucionais
 * +  3 páginas sazonais 2027
 * + 20 guias (6 da base + 5 da Leva 2 + 5 da Leva 3 + 4 da Leva 4, 08/12/2026)
 * +  1 contato
 * +  1 índice de guias (/guias)
 * = 111 rotas
 */
export const CALCULATOR_ROUTE_SLUGS = [
  '/', '/ferias', '/decimo-terceiro', '/rescisao', '/horas-extras', '/horas-trabalhadas',
  '/salario-por-hora', '/salario-anual', '/reajuste-salarial', '/adicional-noturno-insalubridade',
  '/pensao-alimenticia', '/fgts', '/seguro-desemprego', '/pis-pasep', '/vale-refeicao-diario',
  '/inss-autonomo-mei', '/calendario-trabalhista', '/comparar', '/irpf-simulador', '/tabela-inss-irrf',
  '/custo-funcionario', '/escala-6x1', '/trocar-emprego', '/preco-de-venda', '/custo-impressao-3d',
  '/salario-exterior-home-office', '/ganhos-youtube-tiktok', '/como-ganhar-dinheiro-na-internet',
  '/como-ganhar-dinheiro-2027', '/como-ganhar-renda-extra', '/conversor-moedas', '/conversor-medidas',
  '/conversor-texto', '/calculadora-normal', '/gerador-senhas', '/financiamento-price-sac',
  '/financiamento-imobiliario', '/minha-casa-minha-vida', '/consignado', '/portabilidade-consignado',
  '/conversor-juros', '/melhores-cartoes-credito', '/juros-compostos', '/juros-simples',
  '/simulador-cdb-lci', '/rendimento-poupanca', '/reserva-emergencia', '/orcamento-pessoal',
  '/correcao-ipca', '/vista-ou-parcelado', '/porcentagem', '/calculadora-desconto', '/cashback',
  '/regra-de-tres', '/consumo-energia', '/consumo-agua', '/ar-condicionado', '/financiamento-veiculo',
  '/simulador-ipva', '/alcool-ou-gasolina', '/lucro-motorista-app', '/feriados-nacionais',
  '/dias-entre-datas', '/dia-da-semana', '/calculadora-idade', '/calculadora-imc',
  '/calculadora-agua', '/calculadora-calorias',
  // Rotas de intenção (P1, 05/12/2026)
  '/salario-bruto-reverso', '/aposentadoria', '/aviso-previo', '/salario-minimo',
  '/salario-liquido/2000', '/salario-liquido/3000', '/salario-liquido/5000', '/salario-liquido/10000',
  // Leva 4 (08/12/2026): universo aposentadoria/pensionista + LOAS/BPC
  '/simulador-aposentadoria', '/salario-aposentado', '/aposentadoria-privada',
  '/consignado-aposentado', '/pensao-por-morte', '/loas-bpc',
] as const;

export const INSTITUTIONAL_ROUTE_SLUGS = [
  '/sobre',
  '/politica-privacidade',
  '/politica-de-cookies',
  '/termos',
] as const;

export const SEASONAL_ROUTE_SLUGS = [
  '/salario-minimo-2027',
  '/tabela-inss-2027',
  '/salario-liquido-2027',
] as const;

export const GUIDE_ROUTE_SLUGS = [
  '/guia/salario-liquido-2026',
  '/guia/ferias-clt',
  '/guia/decimo-terceiro-2026',
  '/guia/rescisao-clt',
  '/guia/horas-extras-dsr',
  '/guia/jovem-aprendiz',
  '/guia/seguro-desemprego',
  '/guia/irpf-2026',
  '/guia/fgts-saque-aniversario',
  '/guia/pis-pasep-2026',
  '/guia/consignado-clt',
  '/guia/aviso-previo',
  '/guia/plr',
  '/guia/salario-familia',
  '/guia/custo-funcionario-clt',
  '/guia/aposentadoria-2026',
  // Leva 4 (08/12/2026)
  '/guia/tipos-aposentadoria',
  '/guia/aposentadoria-invalidez',
  '/guia/aposentadoria-pcd',
  '/guia/loas-bpc',
] as const;

export const CONTACT_ROUTE_SLUGS = ['/contato'] as const;

export const GUIDES_INDEX_ROUTE_SLUGS = ['/guias'] as const;

export const TOTAL_CALCULADORAS = CALCULATOR_ROUTE_SLUGS.length;
export const TOTAL_PAGINAS_INSTITUCIONAIS = INSTITUTIONAL_ROUTE_SLUGS.length;
export const TOTAL_PAGINAS_SAZONAIS = SEASONAL_ROUTE_SLUGS.length;
export const TOTAL_GUIAS = GUIDE_ROUTE_SLUGS.length;
export const TOTAL_CONTATO = CONTACT_ROUTE_SLUGS.length;
export const TOTAL_GUIAS_INDICE = GUIDES_INDEX_ROUTE_SLUGS.length;
export const TOTAL_ROTAS_BASE = TOTAL_CALCULADORAS + TOTAL_PAGINAS_INSTITUCIONAIS;

/** Total de rotas do portal: 82 + 4 + 3 + 20 + 1 + 1 = 111 (6 calculadoras + 4 guias Leva 4, 08/12/2026). */
export const TOTAL_ROTAS =
  TOTAL_CALCULADORAS +
  TOTAL_PAGINAS_INSTITUCIONAIS +
  TOTAL_PAGINAS_SAZONAIS +
  TOTAL_GUIAS +
  TOTAL_CONTATO +
  TOTAL_GUIAS_INDICE;

/** Todas as rotas do portal, na ordem do inventário. */
export const ALL_ROUTE_SLUGS = [
  ...CALCULATOR_ROUTE_SLUGS,
  ...INSTITUTIONAL_ROUTE_SLUGS,
  ...SEASONAL_ROUTE_SLUGS,
  ...GUIDE_ROUTE_SLUGS,
  ...CONTACT_ROUTE_SLUGS,
  ...GUIDES_INDEX_ROUTE_SLUGS,
] as const;
