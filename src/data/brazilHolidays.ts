export interface StateHolidayDef {
  month: number; // 0-indexed (0 = Jan, 11 = Dez)
  day: number;
  name: string;
  curiosity: string;
  cltRule?: string;
}

export interface CityHolidayGroup {
  city: string;
  holidays: StateHolidayDef[];
}

export interface StateHolidaysInfo {
  uf: string;
  name: string;
  stateHolidays: StateHolidayDef[];
  cities: CityHolidayGroup[];
}

export const BRAZIL_STATES_HOLIDAYS: Record<string, StateHolidaysInfo> = {
  AC: {
    uf: 'AC',
    name: 'Acre',
    stateHolidays: [
      { month: 0, day: 23, name: 'Dia do Evangélico (AC)', curiosity: 'Feriado estadual criado pela Lei nº 1.538/2004.' },
      { month: 5, day: 15, name: 'Aniversário do Estado do Acre', curiosity: 'Data da elevação do Acre à categoria de Estado (1962).' },
      { month: 8, day: 5, name: 'Dia da Amazônia (AC)', curiosity: 'Feriado estadual dedicado à proteção da floresta amazônica.' },
      { month: 10, day: 17, name: 'Assinatura do Tratado de Petrópolis (AC)', curiosity: 'Marca a incorporação definitiva do Acre ao Brasil em 1903.' },
    ],
    cities: [
      {
        city: 'Rio Branco',
        holidays: [{ month: 11, day: 28, name: 'Aniversário de Rio Branco', curiosity: 'Fundação da capital acreana às margens do Rio Acre (1882).' }],
      },
    ],
  },
  AL: {
    uf: 'AL',
    name: 'Alagoas',
    stateHolidays: [
      { month: 5, day: 24, name: 'São João (AL)', curiosity: 'Tradicional feriado estadual junino em Alagoas.' },
      { month: 5, day: 29, name: 'São Pedro (AL)', curiosity: 'Encerramento das festividades juninas no estado.' },
      { month: 8, day: 16, name: 'Emancipação Política de Alagoas', curiosity: 'Marca a separação da capitania de Pernambuco em 1817.' },
    ],
    cities: [
      {
        city: 'Maceió',
        holidays: [
          { month: 7, day: 27, name: 'Nossa Senhora dos Prazeres (Maceió)', curiosity: 'Padroeira oficial da capital alagoana.' },
          { month: 11, day: 8, name: 'Nossa Senhora da Conceição (Maceió)', curiosity: 'Feriado municipal religioso tradicional em Maceió.' },
        ],
      },
    ],
  },
  AM: {
    uf: 'AM',
    name: 'Amazonas',
    stateHolidays: [
      { month: 8, day: 5, name: 'Elevação do Amazonas à Província', curiosity: 'Data magna estadual celebrada desde 1850.' },
      { month: 11, day: 8, name: 'Dia de Nossa Senhora da Conceição (AM)', curiosity: 'Feriado estadual em homenagem à padroeira do Amazonas.' },
    ],
    cities: [
      {
        city: 'Manaus',
        holidays: [{ month: 9, day: 24, name: 'Aniversário de Manaus', curiosity: 'Elevação do Lugar da Barra à categoria de cidade (1848).' }],
      },
    ],
  },
  AP: {
    uf: 'AP',
    name: 'Amapá',
    stateHolidays: [
      { month: 2, day: 19, name: 'Dia de São José (Padroeiro do Amapá)', curiosity: 'Feriado estadual instituído em homenagem ao padroeiro.' },
      { month: 6, day: 25, name: 'Dia de São Tiago (AP)', curiosity: 'Celebrado principalmente na tradição cultural de Mazagão.' },
      { month: 8, day: 13, name: 'Criação do Território Federal do Amapá', curiosity: 'Data histórica da autonomia político-administrativa (1943).' },
      { month: 9, day: 5, name: 'Criação do Estado do Amapá', curiosity: 'Promulgação da Constituição de 1988 que criou o Estado.' },
    ],
    cities: [
      {
        city: 'Macapá',
        holidays: [{ month: 1, day: 4, name: 'Aniversário de Macapá', curiosity: 'Fundação da Vila de São José de Macapá em 1758.' }],
      },
    ],
  },
  BA: {
    uf: 'BA',
    name: 'Bahia',
    stateHolidays: [
      { month: 6, day: 2, name: 'Independência da Bahia (2 de Julho)', curiosity: 'Data Magna da Bahia: celebra a vitória sobre tropas portuguesas em 1823.' },
    ],
    cities: [
      {
        city: 'Salvador',
        holidays: [
          { month: 5, day: 24, name: 'São João (Salvador)', curiosity: 'Feriado municipal nas celebrações juninas da capital.' },
          { month: 11, day: 8, name: 'Nossa Senhora da Conceição da Praia', curiosity: 'Tradicional feriado religioso de Salvador.' },
        ],
      },
      {
        city: 'Feira de Santana',
        holidays: [{ month: 6, day: 26, name: 'Senhora Santana (Feira de Santana)', curiosity: 'Dia da padroeira do município.' }],
      },
      {
        city: 'Vitória da Conquista',
        holidays: [
          { month: 7, day: 15, name: 'Nossa Senhora das Vitórias (Vitória da Conquista)', curiosity: 'Padroeira do município.' },
          { month: 10, day: 9, name: 'Aniversário de Vitória da Conquista', curiosity: 'Emancipação política em 1840.' },
        ],
      },
      {
        city: 'Camaçari',
        holidays: [
          { month: 0, day: 7, name: 'São Thomaz de Cantuária (Camaçari)', curiosity: 'Padroeiro do município.' },
          { month: 8, day: 28, name: 'Emancipação de Camaçari', curiosity: 'Aniversário da cidade.' },
        ],
      },
      {
        city: 'Itabuna',
        holidays: [
          { month: 2, day: 19, name: 'São José (Padroeiro de Itabuna)', curiosity: 'Feriado religioso municipal.' },
          { month: 6, day: 28, name: 'Aniversário de Itabuna', curiosity: 'Emancipação político-administrativa (1910).' },
        ],
      },
    ],
  },
  CE: {
    uf: 'CE',
    name: 'Ceará',
    stateHolidays: [
      { month: 2, day: 19, name: 'Dia de São José (Padroeiro do Ceará)', curiosity: 'Data magna religiosa e cultural no estado.' },
      { month: 2, day: 25, name: 'Data Magna do Ceará (Abolição da Escravidão)', curiosity: 'Ceará foi a primeira província a abolir a escravidão em 1884.' },
    ],
    cities: [
      {
        city: 'Fortaleza',
        holidays: [
          { month: 3, day: 13, name: 'Aniversário de Fortaleza', curiosity: 'Fundação da capital cearense em 1726.' },
          { month: 7, day: 15, name: 'Nossa Senhora da Assunção (Fortaleza)', curiosity: 'Padroeira de Fortaleza (Caminhada com Maria).' },
        ],
      },
      {
        city: 'Caucaia',
        holidays: [
          { month: 7, day: 15, name: 'Nossa Senhora dos Prazeres (Caucaia)', curiosity: 'Padroeira municipal.' },
          { month: 9, day: 15, name: 'Aniversário de Caucaia', curiosity: 'Elevação do município em 1759.' },
        ],
      },
      {
        city: 'Juazeiro do Norte',
        holidays: [
          { month: 6, day: 22, name: 'Aniversário de Juazeiro do Norte', curiosity: 'Emancipação política em 1911.' },
          { month: 8, day: 15, name: 'Nossa Senhora das Dores (Juazeiro do Norte)', curiosity: 'Grande romaria e feriado religioso da cidade.' },
        ],
      },
      {
        city: 'Sobral',
        holidays: [
          { month: 6, day: 5, name: 'Aniversário de Sobral', curiosity: 'Fundação do município (1773).' },
          { month: 11, day: 8, name: 'Nossa Senhora da Conceição (Sobral)', curiosity: 'Padroeira municipal.' },
        ],
      },
    ],
  },
  DF: {
    uf: 'DF',
    name: 'Distrito Federal',
    stateHolidays: [
      { month: 3, day: 21, name: 'Fundação de Brasília (Aniversário do DF)', curiosity: 'Inauguração da capital federal em 21 de abril de 1960 (coincide com Tiradentes).' },
      { month: 10, day: 30, name: 'Dia do Evangélico (DF)', curiosity: 'Feriado distrital oficial previsto na Lei Distrital nº 963/1995.' },
    ],
    cities: [
      {
        city: 'Brasília',
        holidays: [{ month: 3, day: 21, name: 'Aniversário de Brasília', curiosity: 'Celebrado em todo o Distrito Federal junto ao feriado de 21/04.' }],
      },
    ],
  },
  ES: {
    uf: 'ES',
    name: 'Espírito Santo',
    stateHolidays: [
      { month: 4, day: 23, name: 'Colonização do Solo Espírito-Santense', curiosity: 'Data histórica capixaba (chegada de Vasco Fernandes Coutinho em 1535).' },
    ],
    cities: [
      {
        city: 'Vitória',
        holidays: [{ month: 8, day: 8, name: 'Aniversário de Vitória / N. Sra. da Vitória', curiosity: 'Fundação da capital capixaba em 1551.' }],
      },
      {
        city: 'Vila Velha',
        holidays: [{ month: 4, day: 23, name: 'Aniversário de Vila Velha', curiosity: 'Município mais antigo do Espírito Santo.' }],
      },
      {
        city: 'Serra',
        holidays: [
          { month: 5, day: 29, name: 'Dia de São Pedro (Serra)', curiosity: 'Feriado municipal tradicional.' },
          { month: 11, day: 8, name: 'Nossa Senhora da Conceição / Aniversário da Serra', curiosity: 'Padroeira e fundação do município (1556).' },
        ],
      },
      {
        city: 'Cariacica',
        holidays: [{ month: 5, day: 24, name: 'São João Batista / Aniversário de Cariacica', curiosity: 'Padroeiro e aniversário da cidade.' }],
      },
    ],
  },
  GO: {
    uf: 'GO',
    name: 'Goiás',
    stateHolidays: [
      { month: 6, day: 26, name: 'Fundação da Cidade de Goiás (Data Magna)', curiosity: 'Celebra a antiga capital e patrimônio cultural do estado.' },
      { month: 9, day: 24, name: 'Pedra Fundamental de Goiânia', curiosity: 'Marco histórico estadual e municipal da nova capital.' },
    ],
    cities: [
      {
        city: 'Goiânia',
        holidays: [
          { month: 4, day: 24, name: 'Nossa Senhora Auxiliadora (Goiânia)', curiosity: 'Padroeira da capital goiana.' },
          { month: 9, day: 24, name: 'Aniversário de Goiânia', curiosity: 'Lançamento da pedra fundamental em 1933.' },
        ],
      },
      {
        city: 'Aparecida de Goiânia',
        holidays: [{ month: 4, day: 11, name: 'Aniversário de Aparecida de Goiânia', curiosity: 'Fundação do município em 1922.' }],
      },
      {
        city: 'Anápolis',
        holidays: [
          { month: 6, day: 26, name: 'Santana (Padroeira de Anápolis)', curiosity: 'Feriado religioso municipal.' },
          { month: 6, day: 31, name: 'Aniversário de Anápolis', curiosity: 'Emancipação política em 1907.' },
        ],
      },
    ],
  },
  MA: {
    uf: 'MA',
    name: 'Maranhão',
    stateHolidays: [
      { month: 6, day: 28, name: 'Adesão do Maranhão à Independência do Brasil', curiosity: 'Data Magna estadual celebrada desde 1823.' },
    ],
    cities: [
      {
        city: 'São Luís',
        holidays: [
          { month: 8, day: 8, name: 'Aniversário de São Luís', curiosity: 'Fundação da capital maranhense em 1612.' },
          { month: 11, day: 8, name: 'Nossa Senhora da Conceição (São Luís)', curiosity: 'Feriado religioso municipal na capital.' },
        ],
      },
      {
        city: 'Imperatriz',
        holidays: [
          { month: 6, day: 16, name: 'Aniversário de Imperatriz', curiosity: 'Fundação da segunda maior cidade maranhense (1852).' },
          { month: 9, day: 15, name: 'Santa Teresa D\'Ávila (Imperatriz)', curiosity: 'Padroeira do município.' },
        ],
      },
    ],
  },
  MG: {
    uf: 'MG',
    name: 'Minas Gerais',
    stateHolidays: [
      { month: 3, day: 21, name: 'Data Magna de Minas Gerais (Tiradentes)', curiosity: 'Prevista na Constituição Estadual de MG em homenagem à Inconfidência.' },
    ],
    cities: [
      {
        city: 'Belo Horizonte',
        holidays: [
          { month: 7, day: 15, name: 'Assunção de Nossa Senhora (BH)', curiosity: 'Padroeira da capital mineira (N. Sra. da Boa Viagem).' },
          { month: 11, day: 8, name: 'Imaculada Conceição (BH)', curiosity: 'Feriado religioso municipal tradicional em BH.' },
          { month: 11, day: 12, name: 'Aniversário de Belo Horizonte', curiosity: 'Inauguração da capital planejada em 1897.' },
        ],
      },
      {
        city: 'Uberlândia',
        holidays: [{ month: 7, day: 31, name: 'Aniversário de Uberlândia', curiosity: 'Emancipação político-administrativa em 1888.' }],
      },
      {
        city: 'Contagem',
        holidays: [{ month: 7, day: 30, name: 'Aniversário de Contagem', curiosity: 'Emancipação do município em 1911.' }],
      },
      {
        city: 'Betim',
        holidays: [{ month: 6, day: 16, name: 'Nossa Senhora do Carmo (Betim)', curiosity: 'Padroeira do município.' }],
      },
      {
        city: 'Juiz de Fora',
        holidays: [{ month: 5, day: 13, name: 'Santo Antônio (Padroeiro de Juiz de Fora)', curiosity: 'Dia do padroeiro municipal.' }],
      },
      {
        city: 'Montes Claros',
        holidays: [{ month: 6, day: 3, name: 'Aniversário de Montes Claros', curiosity: 'Elevação à cidade em 1857.' }],
      },
      {
        city: 'Uberaba',
        holidays: [
          { month: 2, day: 2, name: 'Aniversário de Uberaba', curiosity: 'Elevação à vila em 1820.' },
          { month: 7, day: 15, name: 'Nossa Senhora da Abadia (Uberaba)', curiosity: 'Padroeira tradicional da cidade.' },
        ],
      },
      {
        city: 'Governador Valadares',
        holidays: [{ month: 0, day: 30, name: 'Aniversário de Governador Valadares', curiosity: 'Emancipação em 1938.' }],
      },
    ],
  },
  MS: {
    uf: 'MS',
    name: 'Mato Grosso do Sul',
    stateHolidays: [
      { month: 9, day: 11, name: 'Criação do Estado de Mato Grosso do Sul', curiosity: 'Lei Complementar nº 31/1977 que criou o estado.' },
    ],
    cities: [
      {
        city: 'Campo Grande',
        holidays: [
          { month: 5, day: 13, name: 'Santo Antônio (Padroeiro de Campo Grande)', curiosity: 'Feriado religioso municipal.' },
          { month: 7, day: 26, name: 'Aniversário de Campo Grande', curiosity: 'Emancipação da capital sul-mato-grossense (1899).' },
        ],
      },
      {
        city: 'Dourados',
        holidays: [
          { month: 11, day: 8, name: 'Nossa Senhora da Imaculada Conceição (Dourados)', curiosity: 'Padroeira municipal.' },
          { month: 11, day: 20, name: 'Aniversário de Dourados', curiosity: 'Emancipação em 1935.' },
        ],
      },
    ],
  },
  MT: {
    uf: 'MT',
    name: 'Mato Grosso',
    stateHolidays: [
      { month: 10, day: 20, name: 'Consciência Negra (MT)', curiosity: 'Já era feriado estadual em MT antes da unificação nacional.' },
    ],
    cities: [
      {
        city: 'Cuiabá',
        holidays: [
          { month: 3, day: 8, name: 'Aniversário de Cuiabá', curiosity: 'Fundação da capital mato-grossense em 1719.' },
          { month: 11, day: 8, name: 'Nossa Senhora da Conceição (Cuiabá)', curiosity: 'Feriado municipal religioso tradicional.' },
        ],
      },
      {
        city: 'Várzea Grande',
        holidays: [{ month: 4, day: 15, name: 'Aniversário de Várzea Grande', curiosity: 'Fundação da Cidade Industrial em 1867.' }],
      },
      {
        city: 'Rondonópolis',
        holidays: [{ month: 11, day: 10, name: 'Aniversário de Rondonópolis', curiosity: 'Emancipação política em 1953.' }],
      },
    ],
  },
  PA: {
    uf: 'PA',
    name: 'Pará',
    stateHolidays: [
      { month: 7, day: 15, name: 'Adesão do Grão-Pará à Independência', curiosity: 'Data Magna do Pará (1823).' },
    ],
    cities: [
      {
        city: 'Belém',
        holidays: [
          { month: 0, day: 12, name: 'Aniversário de Belém', curiosity: 'Fundação do Forte do Presépio em 1616.' },
          { month: 11, day: 8, name: 'Nossa Senhora da Conceição (Belém)', curiosity: 'Feriado municipal na capital paraense.' },
        ],
      },
      {
        city: 'Ananindeua',
        holidays: [{ month: 0, day: 3, name: 'Aniversário de Ananindeua', curiosity: 'Emancipação política em 1944.' }],
      },
      {
        city: 'Santarém',
        holidays: [
          { month: 5, day: 22, name: 'Aniversário de Santarém', curiosity: 'Fundação da Pérola do Tapajós em 1661.' },
          { month: 11, day: 8, name: 'Nossa Senhora da Conceição (Santarém)', curiosity: 'Padroeira do município.' },
        ],
      },
    ],
  },
  PB: {
    uf: 'PB',
    name: 'Paraíba',
    stateHolidays: [
      { month: 7, day: 5, name: 'Fundação do Estado da Paraíba', curiosity: 'Data Magna estadual em homenagem à fundação em 1585 e a João Pessoa.' },
    ],
    cities: [
      {
        city: 'João Pessoa',
        holidays: [
          { month: 5, day: 24, name: 'São João (João Pessoa)', curiosity: 'Tradicional feriado junino municipal.' },
          { month: 7, day: 5, name: 'Nossa Senhora das Neves / Aniversário da Cidade', curiosity: 'Padroeira e aniversário da capital (coincide com o estadual).' },
          { month: 11, day: 8, name: 'Nossa Senhora da Conceição (João Pessoa)', curiosity: 'Feriado municipal religioso.' },
        ],
      },
      {
        city: 'Campina Grande',
        holidays: [
          { month: 5, day: 24, name: 'São João (Campina Grande)', curiosity: 'Feriado municipal do Maior São João do Mundo.' },
          { month: 9, day: 11, name: 'Aniversário de Campina Grande', curiosity: 'Elevação à categoria de cidade em 1864.' },
          { month: 11, day: 8, name: 'Nossa Senhora da Conceição (Campina Grande)', curiosity: 'Padroeira municipal.' },
        ],
      },
    ],
  },
  PE: {
    uf: 'PE',
    name: 'Pernambuco',
    stateHolidays: [
      { month: 2, day: 6, name: 'Data Magna de Pernambuco (Revolução de 1817)', curiosity: 'Feriado estadual obrigatório em todo Pernambuco (Lei nº 16.059/2017).' },
      { month: 5, day: 24, name: 'São João (PE)', curiosity: 'Feriado estadual tradicional das festas juninas nordestinas.' },
    ],
    cities: [
      {
        city: 'Recife',
        holidays: [
          { month: 6, day: 16, name: 'Nossa Senhora do Carmo (Recife)', curiosity: 'Padroeira da capital pernambucana.' },
          { month: 11, day: 8, name: 'Nossa Senhora da Conceição (Recife)', curiosity: 'Festa do Morro da Conceição (feriado municipal).' },
        ],
      },
      {
        city: 'Jaboatão dos Guararapes',
        holidays: [{ month: 4, day: 4, name: 'Aniversário de Jaboatão dos Guararapes', curiosity: 'Fundação em 1593.' }],
      },
      {
        city: 'Olinda',
        holidays: [{ month: 2, day: 12, name: 'Aniversário de Olinda', curiosity: 'Fundação por Duarte Coelho em 1535.' }],
      },
      {
        city: 'Caruaru',
        holidays: [{ month: 4, day: 18, name: 'Aniversário de Caruaru', curiosity: 'Elevação à cidade em 1857.' }],
      },
      {
        city: 'Petrolina',
        holidays: [
          { month: 7, day: 15, name: 'Nossa Senhora Rainha dos Anjos (Petrolina)', curiosity: 'Padroeira municipal.' },
          { month: 8, day: 21, name: 'Aniversário de Petrolina', curiosity: 'Emancipação política em 1895.' },
        ],
      },
    ],
  },
  PI: {
    uf: 'PI',
    name: 'Piauí',
    stateHolidays: [
      { month: 9, day: 19, name: 'Dia do Piauí', curiosity: 'Feriado estadual em homenagem à proclamação da adesão à Independência (1822).' },
    ],
    cities: [
      {
        city: 'Teresina',
        holidays: [{ month: 7, day: 16, name: 'Aniversário de Teresina', curiosity: 'Primeira capital planejada do Brasil, fundada em 1852.' }],
      },
    ],
  },
  PR: {
    uf: 'PR',
    name: 'Paraná',
    stateHolidays: [
      { month: 11, day: 19, name: 'Emancipação Política do Paraná', curiosity: 'Celebrada historicamente em 19/12 (atualmente ponto facultativo/data comemorativa estadual).' },
    ],
    cities: [
      {
        city: 'Curitiba',
        holidays: [
          { month: 2, day: 29, name: 'Aniversário de Curitiba', curiosity: 'Fundação da capital paranaense em 1693.' },
          { month: 8, day: 8, name: 'Nossa Senhora da Luz dos Pinhais', curiosity: 'Padroeira oficial de Curitiba (feriado municipal).' },
        ],
      },
      {
        city: 'Londrina',
        holidays: [
          { month: 5, day: 12, name: 'Sagrado Coração de Jesus (Londrina)', curiosity: 'Padroeiro do município.' },
          { month: 11, day: 10, name: 'Aniversário de Londrina', curiosity: 'Emancipação municipal em 1934.' },
        ],
      },
      {
        city: 'Maringá',
        holidays: [{ month: 4, day: 10, name: 'Aniversário de Maringá', curiosity: 'Fundação da Cidade Canção em 1947.' }],
      },
      {
        city: 'Ponta Grossa',
        holidays: [
          { month: 6, day: 26, name: 'Sant\'Ana (Padroeira de Ponta Grossa)', curiosity: 'Feriado religioso municipal.' },
          { month: 8, day: 15, name: 'Aniversário de Ponta Grossa', curiosity: 'Elevação à freguesia em 1823.' },
        ],
      },
      {
        city: 'Cascavel',
        holidays: [{ month: 10, day: 14, name: 'Aniversário de Cascavel', curiosity: 'Emancipação política em 1951.' }],
      },
      {
        city: 'Foz do Iguaçu',
        holidays: [{ month: 5, day: 10, name: 'Aniversário de Foz do Iguaçu', curiosity: 'Criação do município em 1914.' }],
      },
    ],
  },
  RJ: {
    uf: 'RJ',
    name: 'Rio de Janeiro',
    stateHolidays: [
      { month: 3, day: 23, name: 'Dia de São Jorge (RJ)', curiosity: 'Feriado estadual obrigatório em todo o Estado do Rio (Lei nº 5.198/2008).' },
      { month: 10, day: 20, name: 'Zumbi e Consciência Negra (RJ)', curiosity: 'Feriado estadual e nacional.' },
    ],
    cities: [
      {
        city: 'Rio de Janeiro',
        holidays: [{ month: 0, day: 20, name: 'Dia de São Sebastião (Rio de Janeiro)', curiosity: 'Padroeiro da cidade do Rio de Janeiro (feriado municipal).' }],
      },
      {
        city: 'São Gonçalo',
        holidays: [
          { month: 0, day: 10, name: 'São Gonçalo de Amarante (São Gonçalo)', curiosity: 'Padroeiro do município.' },
          { month: 8, day: 22, name: 'Aniversário de São Gonçalo', curiosity: 'Emancipação em 1890.' },
        ],
      },
      {
        city: 'Duque de Caxias',
        holidays: [{ month: 5, day: 13, name: 'Santo Antônio (Duque de Caxias)', curiosity: 'Padroeiro do município.' }],
      },
      {
        city: 'Nova Iguaçu',
        holidays: [
          { month: 0, day: 15, name: 'Aniversário de Nova Iguaçu', curiosity: 'Criação da Vila de Iguassú em 1833.' },
          { month: 5, day: 13, name: 'Santo Antônio (Nova Iguaçu)', curiosity: 'Padroeiro municipal.' },
        ],
      },
      {
        city: 'Niterói',
        holidays: [
          { month: 5, day: 24, name: 'São João Batista (Padroeiro de Niterói)', curiosity: 'Feriado religioso municipal.' },
          { month: 10, day: 22, name: 'Aniversário de Niterói', curiosity: 'Fundação de Araribóia em 1573.' },
        ],
      },
      {
        city: 'Campos dos Goytacazes',
        holidays: [{ month: 7, day: 6, name: 'Santíssimo Salvador (Campos)', curiosity: 'Padroeiro tradicional do município.' }],
      },
      {
        city: 'Petrópolis',
        holidays: [{ month: 2, day: 16, name: 'Aniversário de Petrópolis', curiosity: 'Fundação da Cidade Imperial em 1843.' }],
      },
    ],
  },
  RN: {
    uf: 'RN',
    name: 'Rio Grande do Norte',
    stateHolidays: [
      { month: 9, day: 3, name: 'Mártires de Cunhaú e Uruaçu (RN)', curiosity: 'Feriado estadual em memória dos protomártires potiguares.' },
    ],
    cities: [
      {
        city: 'Natal',
        holidays: [
          { month: 0, day: 6, name: 'Santos Reis (Natal)', curiosity: 'Copadroeiros da capital potiguar.' },
          { month: 10, day: 21, name: 'Nossa Senhora da Apresentação (Natal)', curiosity: 'Padroeira de Natal (feriado municipal).' },
          { month: 11, day: 25, name: 'Aniversário de Natal', curiosity: 'Fundada em 25 de dezembro de 1599 (coincide com o Natal).' },
        ],
      },
      {
        city: 'Mossoró',
        holidays: [
          { month: 8, day: 30, name: 'Abolição da Escravatura em Mossoró', curiosity: 'Mossoró aboliu a escravidão em 1883, cinco anos antes da Lei Áurea.' },
          { month: 11, day: 13, name: 'Santa Luzia (Padroeira de Mossoró)', curiosity: 'Grande festa religiosa e feriado municipal.' },
        ],
      },
    ],
  },
  RO: {
    uf: 'RO',
    name: 'Rondônia',
    stateHolidays: [
      { month: 0, day: 4, name: 'Criação do Estado de Rondônia', curiosity: 'Instalação oficial do Estado em 1982.' },
      { month: 5, day: 18, name: 'Dia do Evangélico (RO)', curiosity: 'Feriado estadual previsto na Lei nº 1.026/2001.' },
    ],
    cities: [
      {
        city: 'Porto Velho',
        holidays: [
          { month: 4, day: 24, name: 'Nossa Senhora Auxiliadora (Porto Velho)', curiosity: 'Padroeira da capital rondoniense.' },
          { month: 9, day: 2, name: 'Aniversário de Porto Velho', curiosity: 'Criação do município em 1914.' },
        ],
      },
    ],
  },
  RR: {
    uf: 'RR',
    name: 'Roraima',
    stateHolidays: [
      { month: 9, day: 5, name: 'Criação do Estado de Roraima', curiosity: 'Data da elevação a Estado na Constituição de 1988.' },
    ],
    cities: [
      {
        city: 'Boa Vista',
        holidays: [
          { month: 0, day: 20, name: 'São Sebastião (Boa Vista)', curiosity: 'Padroeiro municipal tradicional.' },
          { month: 6, day: 9, name: 'Aniversário de Boa Vista', curiosity: 'Emancipação do município em 1890.' },
        ],
      },
    ],
  },
  RS: {
    uf: 'RS',
    name: 'Rio Grande do Sul',
    stateHolidays: [
      { month: 8, day: 20, name: 'Revolução Farroupilha / Dia do Gaúcho (RS)', curiosity: 'Data Magna do Rio Grande do Sul (20 de Setembro).' },
    ],
    cities: [
      {
        city: 'Porto Alegre',
        holidays: [{ month: 1, day: 2, name: 'Nossa Senhora dos Navegantes (Porto Alegre)', curiosity: 'Padroeira da capital gaúcha (feriado municipal).' }],
      },
      {
        city: 'Caxias do Sul',
        holidays: [{ month: 4, day: 26, name: 'Nossa Senhora de Caravaggio (Caxias do Sul)', curiosity: 'Padroeira venerada na região da Serra Gaúcha.' }],
      },
      {
        city: 'Canoas',
        holidays: [
          { month: 1, day: 2, name: 'Nossa Senhora dos Navegantes (Canoas)', curiosity: 'Feriado religioso municipal.' },
          { month: 5, day: 27, name: 'Aniversário de Canoas', curiosity: 'Emancipação em 1939.' },
        ],
      },
      {
        city: 'Pelotas',
        holidays: [{ month: 6, day: 7, name: 'Aniversário de Pelotas', curiosity: 'Criação da freguesia em 1812.' }],
      },
      {
        city: 'Santa Maria',
        holidays: [{ month: 11, day: 8, name: 'Nossa Senhora da Conceição (Santa Maria)', curiosity: 'Padroeira municipal.' }],
      },
      {
        city: 'Novo Hamburgo',
        holidays: [{ month: 3, day: 5, name: 'Emancipação de Novo Hamburgo', curiosity: 'Aniversário da cidade (1927).' }],
      },
    ],
  },
  SC: {
    uf: 'SC',
    name: 'Santa Catarina',
    stateHolidays: [
      { month: 7, day: 11, name: 'Dia de Santa Catarina (Criação da Capitania)', curiosity: 'Data Magna estadual (observando regra local do domingo subsequente conforme legislação vigente).' },
      { month: 10, day: 25, name: 'Dia de Santa Catarina de Alexandria', curiosity: 'Padroeira que dá nome ao estado.' },
    ],
    cities: [
      {
        city: 'Florianópolis',
        holidays: [{ month: 2, day: 23, name: 'Aniversário de Florianópolis', curiosity: 'Fundação da antiga Nossa Senhora do Desterro em 1673.' }],
      },
      {
        city: 'Joinville',
        holidays: [{ month: 2, day: 9, name: 'Aniversário de Joinville', curiosity: 'Fundação da Colônia Dona Francisca em 1851.' }],
      },
      {
        city: 'Blumenau',
        holidays: [{ month: 8, day: 2, name: 'Aniversário de Blumenau', curiosity: 'Fundação por Hermann Blumenau em 1850.' }],
      },
      {
        city: 'Chapecó',
        holidays: [{ month: 7, day: 25, name: 'Aniversário de Chapecó', curiosity: 'Emancipação política em 1917.' }],
      },
      {
        city: 'Itajaí',
        holidays: [{ month: 5, day: 15, name: 'Aniversário de Itajaí', curiosity: 'Emancipação do município em 1860.' }],
      },
      {
        city: 'Criciúma',
        holidays: [{ month: 11, day: 4, name: 'Santa Bárbara (Padroeira de Criciúma)', curiosity: 'Padroeira dos mineiros e da cidade.' }],
      },
    ],
  },
  SE: {
    uf: 'SE',
    name: 'Sergipe',
    stateHolidays: [
      { month: 6, day: 8, name: 'Emancipação Política de Sergipe', curiosity: 'Data Magna estadual: independência administrativa da Bahia em 1820.' },
    ],
    cities: [
      {
        city: 'Aracaju',
        holidays: [
          { month: 2, day: 17, name: 'Aniversário de Aracaju', curiosity: 'Transferência da capital sergipana em 1855.' },
          { month: 11, day: 8, name: 'Nossa Senhora da Conceição (Aracaju)', curiosity: 'Padroeira oficial de Aracaju.' },
        ],
      },
    ],
  },
  SP: {
    uf: 'SP',
    name: 'São Paulo',
    stateHolidays: [
      { month: 6, day: 9, name: 'Revolução Constitucionalista de 1932 (SP)', curiosity: 'Data Magna do Estado de São Paulo (Lei Estadual nº 9.497/1997).' },
    ],
    cities: [
      {
        city: 'São Paulo',
        holidays: [{ month: 0, day: 25, name: 'Aniversário da Cidade de São Paulo', curiosity: 'Fundação do Pátio do Colégio em 25 de janeiro de 1554.' }],
      },
      {
        city: 'Campinas',
        holidays: [{ month: 11, day: 8, name: 'Nossa Senhora da Conceição (Campinas)', curiosity: 'Padroeira de Campinas (feriado municipal).' }],
      },
      {
        city: 'Guarulhos',
        holidays: [{ month: 11, day: 8, name: 'Aniversário de Guarulhos / N. Sra. da Conceição', curiosity: 'Fundação e dia da padroeira em 8 de dezembro.' }],
      },
      {
        city: 'Santo André',
        holidays: [{ month: 3, day: 8, name: 'Aniversário de Santo André', curiosity: 'Fundação da Vila de Santo André da Borda do Campo (1553).' }],
      },
      {
        city: 'São Bernardo do Campo',
        holidays: [{ month: 7, day: 20, name: 'Aniversário de São Bernardo do Campo', curiosity: 'Emancipação e tradição do ABC Paulista (1553).' }],
      },
      {
        city: 'São Caetano do Sul',
        holidays: [{ month: 6, day: 28, name: 'Aniversário de São Caetano do Sul', curiosity: 'Fundação do núcleo colonial em 1877.' }],
      },
      {
        city: 'Osasco',
        holidays: [{ month: 1, day: 19, name: 'Aniversário de Osasco', curiosity: 'Emancipação político-administrativa em 1962.' }],
      },
      {
        city: 'Sorocaba',
        holidays: [{ month: 7, day: 15, name: 'Aniversário de Sorocaba', curiosity: 'Fundação por Baltasar Fernandes em 1654.' }],
      },
      {
        city: 'Ribeirão Preto',
        holidays: [
          { month: 0, day: 20, name: 'São Sebastião (Ribeirão Preto)', curiosity: 'Padroeiro oficial do município.' },
          { month: 5, day: 19, name: 'Aniversário de Ribeirão Preto', curiosity: 'Fundação da cidade em 1856.' },
        ],
      },
      {
        city: 'São José dos Campos',
        holidays: [
          { month: 2, day: 19, name: 'São José (Padroeiro de SJC)', curiosity: 'Feriado religioso municipal.' },
          { month: 6, day: 27, name: 'Aniversário de São José dos Campos', curiosity: 'Elevação à vila em 1767.' },
        ],
      },
      {
        city: 'São José do Rio Preto',
        holidays: [{ month: 2, day: 19, name: 'São José / Aniversário de São José do Rio Preto', curiosity: 'Padroeiro e fundação do município (1852).' }],
      },
      {
        city: 'Bauru',
        holidays: [{ month: 7, day: 1, name: 'Aniversário de Bauru', curiosity: 'Emancipação municipal em 1896.' }],
      },
      {
        city: 'Piracicaba',
        holidays: [
          { month: 5, day: 13, name: 'Santo Antônio (Piracicaba)', curiosity: 'Padroeiro municipal.' },
          { month: 7, day: 1, name: 'Aniversário de Piracicaba', curiosity: 'Fundação da Noiva da Colina em 1767.' },
        ],
      },
      {
        city: 'Jundiaí',
        holidays: [{ month: 7, day: 15, name: 'Nossa Senhora do Desterro (Jundiaí)', curiosity: 'Padroeira oficial de Jundiaí.' }],
      },
      {
        city: 'Santos',
        holidays: [
          { month: 0, day: 26, name: 'Aniversário de Santos', curiosity: 'Elevação à categoria de cidade em 1839.' },
          { month: 8, day: 8, name: 'Nossa Senhora do Monte Serrat (Santos)', curiosity: 'Padroeira da cidade de Santos.' },
        ],
      },
    ],
  },
  TO: {
    uf: 'TO',
    name: 'Tocantins',
    stateHolidays: [
      { month: 8, day: 8, name: 'Nossa Senhora da Natividade (Padroeira do TO)', curiosity: 'Feriado estadual religioso e tradicional em Natividade.' },
      { month: 9, day: 5, name: 'Criação do Estado do Tocantins', curiosity: 'Estado mais jovem do Brasil, criado pela Constituição de 1988.' },
    ],
    cities: [
      {
        city: 'Palmas',
        holidays: [
          { month: 2, day: 19, name: 'São José (Padroeiro de Palmas)', curiosity: 'Feriado religioso municipal.' },
          { month: 4, day: 20, name: 'Aniversário de Palmas', curiosity: 'Instalação da capital planejada em 1989.' },
        ],
      },
    ],
  },
};
