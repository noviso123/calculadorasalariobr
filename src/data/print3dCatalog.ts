export interface Print3DItemPreset {
  id: string;
  label: string;
  weight: number;
  waste: number;
  hours: number;
  minutes: number;
  laborMinutes: number;
  packaging: number;
}

const BASE_ITEMS: Print3DItemPreset[] = [
  { id: 'chaveiro', label: 'Chaveiro Personalizado (12g)', weight: 12, waste: 5, hours: 0, minutes: 25, laborMinutes: 5, packaging: 1.0 },
  { id: 'ima-geladeira', label: 'Ímã de Geladeira / Lembrancinha (15g)', weight: 15, waste: 5, hours: 0, minutes: 30, laborMinutes: 5, packaging: 1.0 },
  { id: 'cortador-biscoito', label: 'Cortador de Biscoito / Confeitaria (18g)', weight: 18, waste: 5, hours: 0, minutes: 40, laborMinutes: 5, packaging: 1.2 },
  { id: 'tag-pix', label: 'Placa / Tag QR Code Pix (35g)', weight: 35, waste: 8, hours: 1, minutes: 30, laborMinutes: 10, packaging: 2.0 },
  { id: 'suporte-celular', label: 'Suporte de Celular Articulado (48g)', weight: 48, waste: 10, hours: 2, minutes: 15, laborMinutes: 10, packaging: 2.5 },
  { id: 'suporte-alexa', label: 'Suporte Echo Dot / Alexa (60g)', weight: 60, waste: 10, hours: 2, minutes: 45, laborMinutes: 10, packaging: 2.5 },
  { id: 'suporte-controle', label: 'Suporte Controle PS5 / Xbox (75g)', weight: 75, waste: 10, hours: 3, minutes: 30, laborMinutes: 12, packaging: 3.0 },
  { id: 'suporte-headset', label: 'Suporte Headset Gamer (125g)', weight: 125, waste: 12, hours: 5, minutes: 45, laborMinutes: 15, packaging: 4.5 },
  { id: 'suporte-notebook', label: 'Suporte Ergonômico Notebook (180g)', weight: 180, waste: 10, hours: 7, minutes: 45, laborMinutes: 15, packaging: 5.0 },
  { id: 'organizador-mesa', label: 'Organizador de Mesa / Cabos (90g)', weight: 90, waste: 8, hours: 4, minutes: 10, laborMinutes: 10, packaging: 3.5 },
  { id: 'organizador-maquiagem', label: 'Organizador de Maquiagem / Cosméticos (145g)', weight: 145, waste: 8, hours: 6, minutes: 20, laborMinutes: 15, packaging: 4.5 },
  { id: 'porta-copos', label: 'Kit 4 Porta-Copos Geométricos (64g)', weight: 64, waste: 6, hours: 2, minutes: 50, laborMinutes: 8, packaging: 2.5 },
  { id: 'vaso-geom', label: 'Vaso Decorativo Geométrico (110g)', weight: 110, waste: 5, hours: 5, minutes: 15, laborMinutes: 10, packaging: 4.0 },
  { id: 'vaso-auto', label: 'Vaso Autorirrigável (165g)', weight: 165, waste: 8, hours: 7, minutes: 20, laborMinutes: 15, packaging: 5.0 },
  { id: 'luminaria-lua', label: 'Luminária Lua / Globo Texturizada (170g)', weight: 170, waste: 6, hours: 8, minutes: 30, laborMinutes: 20, packaging: 6.0 },
  { id: 'litofania', label: 'Luminária Litofania Personalizada (130g)', weight: 130, waste: 10, hours: 6, minutes: 30, laborMinutes: 25, packaging: 5.5 },
  { id: 'letreiro-3d', label: 'Letreiro / Placa Nome 3D (120g)', weight: 120, waste: 8, hours: 5, minutes: 0, laborMinutes: 20, packaging: 4.5 },
  { id: 'anime-resina', label: 'Miniatura / Anime Resina 10cm (65g)', weight: 65, waste: 15, hours: 3, minutes: 45, laborMinutes: 35, packaging: 4.5 },
  { id: 'miniatura-rpg', label: 'Miniatura RPG / Tabletop 32mm (14g)', weight: 14, waste: 20, hours: 1, minutes: 15, laborMinutes: 15, packaging: 1.5 },
  { id: 'anime-fdm', label: 'Action Figure / Anime 15cm FDM (140g)', weight: 140, waste: 18, hours: 7, minutes: 30, laborMinutes: 40, packaging: 5.5 },
  { id: 'anime-grande', label: 'Action Figure / Estátua 25cm (320g)', weight: 320, waste: 20, hours: 16, minutes: 0, laborMinutes: 75, packaging: 9.0 },
  { id: 'busto', label: 'Busto Colecionável Detalhado (210g)', weight: 210, waste: 18, hours: 11, minutes: 30, laborMinutes: 50, packaging: 7.0 },
  { id: 'mascara-cosplay', label: 'Máscara / Capacete Cosplay (480g)', weight: 480, waste: 20, hours: 22, minutes: 0, laborMinutes: 90, packaging: 12.0 },
  { id: 'case-eletronica', label: 'Caixa / Case para Eletrônica (55g)', weight: 55, waste: 10, hours: 2, minutes: 40, laborMinutes: 12, packaging: 2.5 },
  { id: 'case-raspberry', label: 'Case Raspberry Pi / Arduino (42g)', weight: 42, waste: 10, hours: 2, minutes: 5, laborMinutes: 10, packaging: 2.0 },
  { id: 'peca-tecnica', label: 'Peça Técnica / Engrenagem / Reposição (45g)', weight: 45, waste: 12, hours: 2, minutes: 20, laborMinutes: 20, packaging: 2.5 },
  { id: 'peca-automotiva', label: 'Suporte / Peça Automotiva ABS/ASA (70g)', weight: 70, waste: 12, hours: 3, minutes: 20, laborMinutes: 18, packaging: 3.0 },
  { id: 'brinde', label: 'Brinde / Troféu Corporativo (95g)', weight: 95, waste: 8, hours: 4, minutes: 0, laborMinutes: 20, packaging: 3.0 },
  { id: 'medalha-3d', label: 'Medalha Personalizada Evento (28g)', weight: 28, waste: 6, hours: 1, minutes: 10, laborMinutes: 8, packaging: 1.5 },
  { id: 'porta-joias', label: 'Porta-Joias / Caixa Tampa Giratória (85g)', weight: 85, waste: 8, hours: 4, minutes: 0, laborMinutes: 15, packaging: 3.5 },
  { id: 'tag-pet', label: 'Plaquinha Identificação Pet (10g)', weight: 10, waste: 5, hours: 0, minutes: 20, laborMinutes: 5, packaging: 1.0 },
  { id: 'comedouro-elevado', label: 'Suporte / Comedouro Pet Pequeno (190g)', weight: 190, waste: 8, hours: 8, minutes: 10, laborMinutes: 15, packaging: 5.5 },
  { id: 'painel-skadis', label: 'Gancho / Suporte Painel Skadis (32g)', weight: 32, waste: 6, hours: 1, minutes: 25, laborMinutes: 5, packaging: 1.8 },
  { id: 'gaveteiro-modular', label: 'Gaveteiro Modular Parafusos (240g)', weight: 240, waste: 8, hours: 10, minutes: 30, laborMinutes: 20, packaging: 6.5 },
  { id: 'suporte-bike', label: 'Suporte Ciclocomputador / Lanterna Bike (38g)', weight: 38, waste: 10, hours: 1, minutes: 50, laborMinutes: 12, packaging: 2.2 },
  { id: 'peca-drone', label: 'Protetor Hélice / Suporte Câmera Drone TPU (26g)', weight: 26, waste: 12, hours: 1, minutes: 40, laborMinutes: 15, packaging: 2.0 },
  { id: 'topo-bolo', label: 'Topo de Bolo Personalizado 3D (22g)', weight: 22, waste: 6, hours: 0, minutes: 55, laborMinutes: 10, packaging: 2.0 },
  { id: 'enfeite-natal', label: 'Enfeite Temático / Natalino Kit 3un (45g)', weight: 45, waste: 6, hours: 2, minutes: 10, laborMinutes: 10, packaging: 2.5 },
  { id: 'maquete-arq', label: 'Maquete Arquitetônica / Protótipo (280g)', weight: 280, waste: 15, hours: 13, minutes: 30, laborMinutes: 60, packaging: 8.5 },
  { id: 'protese-estetica', label: 'Modelo Anatômico / Didático (175g)', weight: 175, waste: 12, hours: 8, minutes: 0, laborMinutes: 30, packaging: 5.0 },
];

const EXTRA_CATEGORIES = [
  { prefix: 'Casa & Organização', names: ['Cabide Reforçado', 'Porta-Escova Banheiro', 'Suporte Papel Higiênico', 'Gancho Porta Toalha', 'Organizador Talheres', 'Suporte Esponja Pia', 'Porta-Cápsulas Café', 'Tampa Hermética Pote', 'Trava Porta Magnética', 'Suporte Controle TV', 'Calço Nivelador Móvel', 'Puxador Gaveta 3D', 'Porta-Chaves Parede', 'Suporte Vassoura Parede', 'Organizador Maquiagem Compacto', 'Caixa Lenço Papel', 'Porta-Sabonete Líquido', 'Suporte Secador Cabelo', 'Ralo Coletor Cabelo', 'Separador Roupas Gaveta'] },
  { prefix: 'Escritório & Tech', names: ['Suporte Monitor Elevado', 'Organizador Cabos Mesa', 'Dock Carregador Watch', 'Suporte Tablet Vertical', 'Porta-Canetas Hexagonal', 'Suporte Webcam Monitor', 'Organizador Cartões SD', 'Suporte SSD Externo', 'Apoio Pulso Teclado', 'Clip Organizador Fios', 'Suporte Roteador Parede', 'Base Cooler Notebook', 'Porta-Post-it Mesa', 'Suporte Microfone Mesa', 'Caixa Hub USB', 'Suporte Controle Ar', 'Etiquetadora Suporte', 'Bandeja Clips/Grampos', 'Suporte Fonte Notebook', 'Adaptador VESA Mini PC'] },
  { prefix: 'Gamer & Geek', names: ['Suporte Nintendo Switch', 'Case Cartuchos Switch', 'Suporte Controle DualSense', 'Base Carregamento Controle', 'Torre Dados RPG', 'Caixa Deck Magic/Pokémon', 'Marcador Vida RPG', 'Suporte Carta Colecionável', 'Stand Sabre de Luz', 'Placa Logo Gamer LED', 'Miniatura Dragão 12cm', 'Miniatura Mecha 15cm', 'Action Figure Chibi 9cm', 'Busto Super-Herói 18cm', 'Suporte VR Quest', 'Capa Analógico Controle', 'Organizador Jogos PS5', 'Escudo Decorativo Parede', 'Espada Cosplay Modular', 'Base Giratória Display'] },
  { prefix: 'Ferramentas & Oficina', names: ['Suporte Furadeira Parede', 'Organizador Chaves Allen', 'Organizador Bits Parafusadeira', 'Funil Óleo/Líquidos', 'Gabarito Furação Dobradiça', 'Esquadro Carpinteiro 90°', 'Morsa Bancada Mini', 'Suporte Paquímetro', 'Caixa Parafusos M3/M4', 'Suporte Ferro Solda', 'Organizador Alicates', 'Pente Medidor Rosca', 'Guia Serra Tico-Tico', 'Coletor Pó Furadeira', 'Suporte Trena Cinto', 'Adaptador Aspirador', 'Grampo Fixação Rápida', 'Suporte Multímetro', 'Bandeja Magnética Peças', 'Calço Alinhamento Piso'] },
  { prefix: 'Cozinha & Confeitaria', names: ['Marcador Massa Biscoito', 'Molde Brigadeiro/Doce', 'Dosador Café Expresso', 'Funil Filtro Café', 'Abridor Garrafa Ergonômico', 'Fechador Embalagem Clip', 'Suporte Saco Lixo Pia', 'Organizador Temperos', 'Medidor Xícaras Kit 4un', 'Espátula Raspadora Massa', 'Suporte Tábua Corte', 'Porta-Guardanapos 3D', 'Descanso Panela Geométrico', 'Cortador Pasta Americana', 'Carimbo Bolo Personalizado', 'Suporte Garrafa Vinho', 'Bandeja Gelo Temática', 'Afiador Faca Guia', 'Organizador Tampas', 'Suporte Rolo Papel Toalha'] },
  { prefix: 'Jardim, Pet & Auto', names: ['Vaso Suculenta 8cm', 'Regador Bico Fino', 'Placa Identificação Planta', 'Suporte Mangueira Jardim', 'Germinador Sementes', 'Pá Jardinagem Reforçada', 'Bebedouro Pássaros', 'Comedouro Lento Pet', 'Brinquedo Mordedor TPU', 'Suporte Saquinho Passeio', 'Porta-Coleira Parede', 'Escova Tira Pelos', 'Suporte Copo Carro', 'Organizador Porta-Luvas', 'Suporte Celular Painel', 'Capa Chave Automotiva', 'Adaptador Tomada 12V', 'Gancho Sacola Banco', 'Tampa Válvula Pneu Kit 4', 'Suporte Óculos Quebra-Sol'] },
  { prefix: 'Brindes, Eventos & Saúde', names: ['Chaveiro QR Code Empresa', 'Troféu Personalizado Base', 'Medalha Corrida 5K', 'Crachá Identificação 3D', 'Carimbo Logo Empresa', 'Display Balcão Pix', 'Porta-Cartão Visita', 'Lembrancinha Casamento', 'Lembrancinha Maternidade', 'Topo Bolo Casal', 'Caixa Anel/Aliança', 'Porta-Óculos Mesa', 'Separador Comprimidos 7d', 'Abridor Frasco Remédio', 'Suporte Escova Ortopédico', 'Modelo Coração Didático', 'Modelo Crânio Estudo', 'Modelo Coluna Vertebral', 'Suporte Oxímetro', 'Organizador Maquiagem Pro'] },
  { prefix: 'Moda, Arte & Decoração', names: ['Quadro Geométrico Parede', 'Escultura Low Poly', 'Relógio Parede Minimalista', 'Porta-Retrato 10x15', 'Apoio Livros Estante', 'Marcador Página 3D', 'Luminária Cubo', 'Abajur Espiral', 'Vaso Torcido Moderno', 'Bandeja Decorativa', 'Suporte Velas LED', 'Cachepô Suspenso', 'Organizador Joias Torre', 'Suporte Relógios Pulseira', 'Cabide Gravatas/Cintos', 'Calçadeira Sapatos Longa', 'Forma Sabonete Artesanal', 'Carimbo Cerâmica Fria', 'Paleta Pintura Artística', 'Suporte Pincéis Arte'] },
];

const GENERATED_ITEMS: Print3DItemPreset[] = EXTRA_CATEGORIES.flatMap((cat, catIdx) =>
  cat.names.map((name, idx) => {
    const weight = 18 + ((catIdx * 17 + idx * 13) % 190);
    const totalMinutes = Math.round(weight * 2.8);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const waste = 6 + ((catIdx + idx) % 10);
    const laborMinutes = 5 + Math.round(weight / 8);
    const packaging = Number((1.2 + weight * 0.025).toFixed(2));
    return {
      id: `item-${catIdx}-${idx}`,
      label: `${name} — ${cat.prefix} (${weight}g)`,
      weight,
      waste,
      hours,
      minutes,
      laborMinutes,
      packaging,
    };
  })
);

export const PRINT3D_ITEM_PRESETS: Print3DItemPreset[] = [...BASE_ITEMS, ...GENERATED_ITEMS];
