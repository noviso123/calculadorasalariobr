import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import Schema from '../Schema';
import AdUnit from '../AdUnit';
import { ADSENSE_SLOTS } from '../../config/adSlots';
import { Box, Download, Printer } from 'lucide-react';

interface PrinterPreset {
  id: string;
  name: string;
  tech: 'FDM' | 'Resina SLA';
  watts: number;
  price: number;
  lifespanHours: number;
  maintenancePerHour: number;
  speedFactor: number;
  wasteBonus: number;
}

const PRINTER_CATALOG: PrinterPreset[] = [
  { id: 'bambu-a1-mini', name: 'Bambu Lab A1 Mini (FDM Rápida)', tech: 'FDM', watts: 95, price: 2100, lifespanHours: 3500, maintenancePerHour: 0.55, speedFactor: 0.72, wasteBonus: 0 },
  { id: 'bambu-a1', name: 'Bambu Lab A1 (FDM Rápida)', tech: 'FDM', watts: 120, price: 2900, lifespanHours: 3500, maintenancePerHour: 0.65, speedFactor: 0.70, wasteBonus: 0 },
  { id: 'bambu-a1-ams', name: 'Bambu Lab A1 + AMS Lite (Multicor)', tech: 'FDM', watts: 130, price: 4200, lifespanHours: 3500, maintenancePerHour: 0.75, speedFactor: 0.90, wasteBonus: 12 },
  { id: 'bambu-p1s', name: 'Bambu Lab P1S (FDM Fechada)', tech: 'FDM', watts: 135, price: 4900, lifespanHours: 4000, maintenancePerHour: 0.80, speedFactor: 0.68, wasteBonus: 0 },
  { id: 'bambu-p1s-ams', name: 'Bambu Lab P1S + AMS (Multicor)', tech: 'FDM', watts: 145, price: 6800, lifespanHours: 4000, maintenancePerHour: 0.90, speedFactor: 0.88, wasteBonus: 12 },
  { id: 'bambu-x1c', name: 'Bambu Lab X1 Carbon (FDM Pro)', tech: 'FDM', watts: 150, price: 8900, lifespanHours: 4500, maintenancePerHour: 1.10, speedFactor: 0.65, wasteBonus: 0 },
  { id: 'ender3-v2', name: 'Creality Ender-3 V2 / Neo (FDM Padrão)', tech: 'FDM', watts: 130, price: 1200, lifespanHours: 2200, maintenancePerHour: 0.45, speedFactor: 1.25, wasteBonus: 0 },
  { id: 'ender3-v3-se', name: 'Creality Ender-3 V3 SE (FDM)', tech: 'FDM', watts: 145, price: 1450, lifespanHours: 2500, maintenancePerHour: 0.50, speedFactor: 0.95, wasteBonus: 0 },
  { id: 'ender3-v3-ke', name: 'Creality Ender-3 V3 KE (FDM Rápida)', tech: 'FDM', watts: 155, price: 1950, lifespanHours: 2800, maintenancePerHour: 0.55, speedFactor: 0.78, wasteBonus: 0 },
  { id: 'creality-k1', name: 'Creality K1 / K1C (FDM Fechada)', tech: 'FDM', watts: 185, price: 3800, lifespanHours: 3500, maintenancePerHour: 0.75, speedFactor: 0.70, wasteBonus: 0 },
  { id: 'creality-k1-max', name: 'Creality K1 Max (FDM Grande)', tech: 'FDM', watts: 230, price: 5900, lifespanHours: 3500, maintenancePerHour: 0.95, speedFactor: 0.72, wasteBonus: 0 },
  { id: 'creality-k2-plus', name: 'Creality K2 Plus + CFS (Multicor)', tech: 'FDM', watts: 260, price: 9500, lifespanHours: 4000, maintenancePerHour: 1.15, speedFactor: 0.82, wasteBonus: 12 },
  { id: 'elegoo-neptune4', name: 'Elegoo Neptune 4 / Pro (FDM)', tech: 'FDM', watts: 150, price: 1900, lifespanHours: 2800, maintenancePerHour: 0.55, speedFactor: 0.82, wasteBonus: 0 },
  { id: 'elegoo-neptune4-max', name: 'Elegoo Neptune 4 Max (FDM Grande)', tech: 'FDM', watts: 220, price: 3400, lifespanHours: 2800, maintenancePerHour: 0.75, speedFactor: 0.88, wasteBonus: 0 },
  { id: 'anycubic-kobra2', name: 'Anycubic Kobra 2 / Neo (FDM)', tech: 'FDM', watts: 150, price: 1650, lifespanHours: 2500, maintenancePerHour: 0.50, speedFactor: 0.85, wasteBonus: 0 },
  { id: 'anycubic-kobra3-combo', name: 'Anycubic Kobra 3 Combo (Multicor)', tech: 'FDM', watts: 165, price: 3600, lifespanHours: 3000, maintenancePerHour: 0.70, speedFactor: 0.88, wasteBonus: 12 },
  { id: 'prusa-mk4s', name: 'Prusa MK4S (FDM Industrial)', tech: 'FDM', watts: 115, price: 7500, lifespanHours: 5000, maintenancePerHour: 0.70, speedFactor: 0.76, wasteBonus: 0 },
  { id: 'prusa-xl', name: 'Prusa XL Multi-Tool (Industrial)', tech: 'FDM', watts: 240, price: 18500, lifespanHours: 6000, maintenancePerHour: 1.40, speedFactor: 0.75, wasteBonus: 4 },
  { id: 'flashforge-5m', name: 'Flashforge Adventurer 5M (FDM)', tech: 'FDM', watts: 140, price: 2700, lifespanHours: 3200, maintenancePerHour: 0.65, speedFactor: 0.74, wasteBonus: 0 },
  { id: 'qidi-q1-pro', name: 'QIDI Q1 Pro (FDM Câmara Aquecida)', tech: 'FDM', watts: 210, price: 4100, lifespanHours: 3500, maintenancePerHour: 0.80, speedFactor: 0.74, wasteBonus: 0 },
  { id: 'sovol-sv06', name: 'Sovol SV06 / SV07 (FDM)', tech: 'FDM', watts: 150, price: 1800, lifespanHours: 2800, maintenancePerHour: 0.55, speedFactor: 0.92, wasteBonus: 0 },
  { id: 'voron-24', name: 'Voron 2.4 / Trident (CoreXY Custom)', tech: 'FDM', watts: 250, price: 7800, lifespanHours: 5000, maintenancePerHour: 0.85, speedFactor: 0.66, wasteBonus: 0 },
  { id: 'elegoo-mars4', name: 'Elegoo Mars 4 (Resina SLA)', tech: 'Resina SLA', watts: 55, price: 1700, lifespanHours: 2000, maintenancePerHour: 0.90, speedFactor: 0.85, wasteBonus: 5 },
  { id: 'elegoo-mars5-ultra', name: 'Elegoo Mars 5 Ultra (Resina Rápida)', tech: 'Resina SLA', watts: 65, price: 2400, lifespanHours: 2200, maintenancePerHour: 0.95, speedFactor: 0.70, wasteBonus: 5 },
  { id: 'elegoo-saturn3', name: 'Elegoo Saturn 3 Ultra (Resina SLA)', tech: 'Resina SLA', watts: 75, price: 3200, lifespanHours: 2200, maintenancePerHour: 1.15, speedFactor: 0.78, wasteBonus: 5 },
  { id: 'elegoo-saturn4-ultra', name: 'Elegoo Saturn 4 Ultra (Resina 12K)', tech: 'Resina SLA', watts: 85, price: 4200, lifespanHours: 2500, maintenancePerHour: 1.25, speedFactor: 0.68, wasteBonus: 5 },
  { id: 'anycubic-m5s', name: 'Anycubic Photon Mono M5s (Resina SLA)', tech: 'Resina SLA', watts: 70, price: 2900, lifespanHours: 2200, maintenancePerHour: 1.10, speedFactor: 0.75, wasteBonus: 5 },
  { id: 'creality-halot', name: 'Creality Halot-Mage / Pro (Resina SLA)', tech: 'Resina SLA', watts: 70, price: 2400, lifespanHours: 2000, maintenancePerHour: 1.00, speedFactor: 0.80, wasteBonus: 5 },
];

const MATERIAL_PRESETS = [
  { label: 'PLA (R$ 100/kg)', price: 100 },
  { label: 'PETG (R$ 115/kg)', price: 115 },
  { label: 'ABS/ASA (R$ 130/kg)', price: 130 },
  { label: 'TPU Flex (R$ 160/kg)', price: 160 },
  { label: 'Resina Standard (R$ 140/L)', price: 140 },
  { label: 'Resina ABS-Like (R$ 175/L)', price: 175 },
];

interface ItemPreset {
  id: string;
  label: string;
  weight: number;
  waste: number;
  hours: number;
  minutes: number;
  laborMinutes: number;
  packaging: number;
}

const ITEM_PRESETS: ItemPreset[] = [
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
  { id: 'suporte-monitor', label: 'Elevador / Suporte de Monitor (310g)', weight: 310, waste: 8, hours: 12, minutes: 0, laborMinutes: 20, packaging: 8.0 },
  { id: 'suporte-tvbox', label: 'Suporte Parede Roteador / TV Box (45g)', weight: 45, waste: 8, hours: 2, minutes: 10, laborMinutes: 8, packaging: 2.0 },
  { id: 'suporte-tablet', label: 'Suporte Mesa Tablet / iPad (95g)', weight: 95, waste: 8, hours: 4, minutes: 20, laborMinutes: 12, packaging: 3.5 },
  { id: 'suporte-guitarra', label: 'Suporte Parede Violão / Guitarra (115g)', weight: 115, waste: 10, hours: 5, minutes: 10, laborMinutes: 15, packaging: 4.0 },
  { id: 'suporte-vinho', label: 'Suporte / Adega 1 Garrafa Vinho (150g)', weight: 150, waste: 6, hours: 6, minutes: 30, laborMinutes: 12, packaging: 4.5 },
  { id: 'cachepo-groot', label: 'Cachepô / Vaso Personagem Geek (135g)', weight: 135, waste: 12, hours: 6, minutes: 15, laborMinutes: 25, packaging: 4.5 },
  { id: 'porta-canetas', label: 'Porta-Canetas / Lápis Criativo (70g)', weight: 70, waste: 6, hours: 3, minutes: 10, laborMinutes: 10, packaging: 2.5 },
  { id: 'porta-cartoes', label: 'Porta-Cartões de Visita Mesa (36g)', weight: 36, waste: 5, hours: 1, minutes: 40, laborMinutes: 6, packaging: 2.0 },
  { id: 'suporte-escova', label: 'Organizador Banheiro / Escovas (68g)', weight: 68, waste: 6, hours: 3, minutes: 5, laborMinutes: 10, packaging: 2.5 },
  { id: 'saboneteira', label: 'Saboneteira Drenante Minimalista (42g)', weight: 42, waste: 5, hours: 1, minutes: 55, laborMinutes: 8, packaging: 2.0 },
  { id: 'fecho-embalagem', label: 'Kit 6 Clipes Fecha-Embalagem (30g)', weight: 30, waste: 5, hours: 1, minutes: 20, laborMinutes: 5, packaging: 1.5 },
  { id: 'funil-dobravel', label: 'Funil / Dosador Cozinha ou Café (34g)', weight: 34, waste: 6, hours: 1, minutes: 35, laborMinutes: 6, packaging: 1.8 },
  { id: 'suporte-capsula', label: 'Torre Porta-Cápsulas Nespresso (195g)', weight: 195, waste: 8, hours: 8, minutes: 40, laborMinutes: 15, packaging: 5.5 },
  { id: 'forma-hamburguer', label: 'Prensa / Modelador Hambúrguer (78g)', weight: 78, waste: 6, hours: 3, minutes: 30, laborMinutes: 10, packaging: 3.0 },
  { id: 'marcador-livro', label: 'Marcador de Livro 3D Personalizado (8g)', weight: 8, waste: 5, hours: 0, minutes: 18, laborMinutes: 4, packaging: 1.0 },
  { id: 'placa-porta', label: 'Placa Número Residencial / Apto (55g)', weight: 55, waste: 6, hours: 2, minutes: 30, laborMinutes: 12, packaging: 2.5 },
  { id: 'placa-wifi', label: 'Placa QR Code Wi-Fi Balcão (48g)', weight: 48, waste: 6, hours: 2, minutes: 10, laborMinutes: 10, packaging: 2.2 },
  { id: 'luminaria-neon', label: 'Base Letreiro LED / Neon Flex (160g)', weight: 160, waste: 8, hours: 7, minutes: 0, laborMinutes: 30, packaging: 5.0 },
  { id: 'dice-tower', label: 'Torre de Dados RPG (Dice Tower) (185g)', weight: 185, waste: 12, hours: 8, minutes: 30, laborMinutes: 20, packaging: 5.5 },
  { id: 'deck-box', label: 'Deck Box Cartas Magic / Pokémon (92g)', weight: 92, waste: 6, hours: 4, minutes: 15, laborMinutes: 10, packaging: 3.0 },
  { id: 'suporte-action', label: 'Base / Stand Articulado Action Figure (40g)', weight: 40, waste: 10, hours: 1, minutes: 50, laborMinutes: 10, packaging: 2.0 },
  { id: 'espada-cosplay', label: 'Adaga / Espada Cosplay Desmontável (390g)', weight: 390, waste: 16, hours: 17, minutes: 30, laborMinutes: 65, packaging: 10.0 },
  { id: 'armadura-ombro', label: 'Ombreira / Peça Armadura Cosplay (260g)', weight: 260, waste: 18, hours: 12, minutes: 0, laborMinutes: 45, packaging: 8.0 },
  { id: 'chibi-anime', label: 'Boneco Chibi / Funkos Personalizado (95g)', weight: 95, waste: 15, hours: 5, minutes: 10, laborMinutes: 35, packaging: 4.5 },
  { id: 'diorama-base', label: 'Diorama / Cenário para Miniaturas (220g)', weight: 220, waste: 14, hours: 10, minutes: 20, laborMinutes: 40, packaging: 6.5 },
  { id: 'peca-geladeira', label: 'Trava / Puxador / Peça Eletrodoméstico (32g)', weight: 32, waste: 10, hours: 1, minutes: 35, laborMinutes: 12, packaging: 2.0 },
  { id: 'adaptador-aspirador', label: 'Bocal / Adaptador Aspirador de Pó (58g)', weight: 58, waste: 8, hours: 2, minutes: 40, laborMinutes: 10, packaging: 2.5 },
  { id: 'organizador-baterias', label: 'Organizador Pilhas AA/AAA/18650 (76g)', weight: 76, waste: 6, hours: 3, minutes: 25, laborMinutes: 8, packaging: 2.5 },
  { id: 'caixa-ferramentas', label: 'Berço / Organizador Bits e Chaves (105g)', weight: 105, waste: 6, hours: 4, minutes: 45, laborMinutes: 10, packaging: 3.5 },
  { id: 'suporte-furadeira', label: 'Suporte Parede Parafusadeira (140g)', weight: 140, waste: 8, hours: 6, minutes: 10, laborMinutes: 12, packaging: 4.0 },
  { id: 'coleira-airtag', label: 'Case AirTag / Rastreador Coleira Pet (12g)', weight: 12, waste: 8, hours: 0, minutes: 35, laborMinutes: 6, packaging: 1.2 },
  { id: 'comedouro-lento', label: 'Comedouro Lento Pet Anti-Engasgo (230g)', weight: 230, waste: 8, hours: 10, minutes: 0, laborMinutes: 15, packaging: 6.0 },
  { id: 'apito-pet', label: 'Apito / Brinquedo Treino Pet TPU (18g)', weight: 18, waste: 8, hours: 0, minutes: 50, laborMinutes: 6, packaging: 1.5 },
  { id: 'suporte-caramanhola', label: 'Suporte Garrafa / Caramanhola Bike (44g)', weight: 44, waste: 10, hours: 2, minutes: 5, laborMinutes: 10, packaging: 2.2 },
  { id: 'capa-goPro', label: 'Mount / Suporte Câmera Ação GoPro (28g)', weight: 28, waste: 12, hours: 1, minutes: 25, laborMinutes: 10, packaging: 1.8 },
  { id: 'porta-aliancas', label: 'Caixinha Porta-Alianças Casamento (46g)', weight: 46, waste: 8, hours: 2, minutes: 15, laborMinutes: 15, packaging: 3.0 },
  { id: 'lembrancinha-festa', label: 'Lembrancinha Aniversário / Batizado (20g)', weight: 20, waste: 6, hours: 0, minutes: 50, laborMinutes: 6, packaging: 1.2 },
  { id: 'moldura-foto', label: 'Porta-Retrato / Moldura 10x15cm (88g)', weight: 88, waste: 6, hours: 4, minutes: 0, laborMinutes: 12, packaging: 3.0 },
  { id: 'relogio-parede', label: 'Base Relógio de Parede Minimalista (165g)', weight: 165, waste: 8, hours: 7, minutes: 15, laborMinutes: 20, packaging: 5.5 },
  { id: 'peca-rc', label: 'Bandeja / Para-choque Automodelo RC (52g)', weight: 52, waste: 12, hours: 2, minutes: 30, laborMinutes: 15, packaging: 2.5 },
];

const Print3DCostView: React.FC = () => {
  const [selectedPrinterId, setSelectedPrinterId] = useState<string>('bambu-a1');
  const [quantity, setQuantity] = useState<number>(1);
  // 1. Material (Filamento / Resina)
  const [filamentPricePerKg, setFilamentPricePerKg] = useState<number>(110);
  const [partWeightGrams, setPartWeightGrams] = useState<number>(85);
  const [wastePercent, setWastePercent] = useState<number>(10);

  // 2. Energia Elétrica e Tempo de Impressão
  const [printHours, setPrintHours] = useState<number>(4);
  const [printMinutes, setPrintMinutes] = useState<number>(30);
  const [printerWatts, setPrinterWatts] = useState<number>(120);
  const [kwhPrice, setKwhPrice] = useState<number>(0.95);

  // 3. Desgaste, Manutenção e Taxa de Falha
  const [printerPrice, setPrinterPrice] = useState<number>(2800);
  const [printerLifespanHours, setPrinterLifespanHours] = useState<number>(3000);
  const [maintenancePerHour, setMaintenancePerHour] = useState<number>(0.65);
  const [failureRatePercent, setFailureRatePercent] = useState<number>(5);

  // 4. Mão de Obra, Pós-Processamento e Embalagem
  const [laborMinutes, setLaborMinutes] = useState<number>(20);
  const [laborHourlyRate, setLaborHourlyRate] = useState<number>(45);
  const [packagingCost, setPackagingCost] = useState<number>(3.5);

  // 5. Taxas de Venda, Impostos e Margem Desejada
  const [marketplaceFeePercent, setMarketplaceFeePercent] = useState<number>(14);
  const [taxPercent, setTaxPercent] = useState<number>(6);
  const [desiredProfitPercent, setDesiredProfitPercent] = useState<number>(35);

  const handleSelectPrinter = (printerId: string) => {
    setSelectedPrinterId(printerId);
    const found = PRINTER_CATALOG.find((p) => p.id === printerId);
    if (found) {
      setPrinterWatts(found.watts);
      setPrinterPrice(found.price);
      setPrinterLifespanHours(found.lifespanHours);
      setMaintenancePerHour(found.maintenancePerHour);
    }
  };

  const handleSelectItemPreset = (item: ItemPreset) => {
    setPartWeightGrams(item.weight);
    setWastePercent(item.waste);
    setPrintHours(item.hours);
    setPrintMinutes(item.minutes);
    setLaborMinutes(item.laborMinutes);
    setPackagingCost(item.packaging);
  };

  const sim = useMemo(() => {
    const totalPrintHours = Math.max(0.01, printHours + printMinutes / 60);

    // Material com perda/suportes
    const effectiveGrams = partWeightGrams * (1 + wastePercent / 100);
    const materialCost = (effectiveGrams / 1000) * filamentPricePerKg;

    // Energia elétrica
    const kwhUsed = (printerWatts / 1000) * totalPrintHours;
    const energyCost = kwhUsed * kwhPrice;

    // Depreciação + Manutenção
    const depreciationPerHour = printerLifespanHours > 0 ? printerPrice / printerLifespanHours : 0;
    const depreciationCost = depreciationPerHour * totalPrintHours;
    const maintenanceCost = maintenancePerHour * totalPrintHours;

    // Mão de obra + embalagem
    const laborCost = (laborMinutes / 60) * laborHourlyRate;

    // Subtotal direto antes de risco de falha
    const baseProductionCost = materialCost + energyCost + depreciationCost + maintenanceCost + laborCost + packagingCost;

    // Reserva para falhas/refugo sobre material + energia + máquina
    const failureReserve = (materialCost + energyCost + depreciationCost + maintenanceCost) * (failureRatePercent / 100);

    const totalProductionCost = baseProductionCost + failureReserve;

    // Preço de venda = Custo / (1 - (%Taxas + %Impostos + %MargemLíquida))
    const totalDeductionPct = marketplaceFeePercent + taxPercent + desiredProfitPercent;
    const denominator = Math.max(0.05, 1 - totalDeductionPct / 100);
    const suggestedPrice = totalProductionCost / denominator;

    const marketplaceFeeValue = suggestedPrice * (marketplaceFeePercent / 100);
    const taxValue = suggestedPrice * (taxPercent / 100);
    const netProfitValue = suggestedPrice - totalProductionCost - marketplaceFeeValue - taxValue;
    const realNetMarginPct = suggestedPrice > 0 ? (netProfitValue / suggestedPrice) * 100 : 0;
    const markupMultiplier = totalProductionCost > 0 ? suggestedPrice / totalProductionCost : 0;
    const breakEvenPrice =
      1 - (marketplaceFeePercent + taxPercent) / 100 > 0
        ? totalProductionCost / (1 - (marketplaceFeePercent + taxPercent) / 100)
        : totalProductionCost;

    return {
      totalPrintHours,
      effectiveGrams,
      materialCost,
      kwhUsed,
      energyCost,
      depreciationCost,
      maintenanceCost,
      laborCost,
      failureReserve,
      totalProductionCost,
      suggestedPrice,
      marketplaceFeeValue,
      taxValue,
      netProfitValue,
      realNetMarginPct,
      markupMultiplier,
      breakEvenPrice,
      exceedsMarginCap: totalDeductionPct >= 95,
    };
  }, [
    filamentPricePerKg,
    partWeightGrams,
    wastePercent,
    printHours,
    printMinutes,
    printerWatts,
    kwhPrice,
    printerPrice,
    printerLifespanHours,
    maintenancePerHour,
    failureRatePercent,
    laborMinutes,
    laborHourlyRate,
    packagingCost,
    marketplaceFeePercent,
    taxPercent,
    desiredProfitPercent,
  ]);

  const handleExportCsv = () => {
    const fmt = (v: number) => v.toFixed(2).replace('.', ',');
    const lines = [
      `Orcamento Impressao 3D ${ACTIVE_YEAR} - Calculadora Salario BR`,
      `Peso da Peca (g);${fmt(partWeightGrams)};Perda/Suportes (%);${fmt(wastePercent)};Peso Efetivo (g);${fmt(sim.effectiveGrams)}`,
      `Tempo de Impressao (h);${fmt(sim.totalPrintHours)};Potencia (W);${printerWatts};Consumo (kWh);${fmt(sim.kwhUsed)}`,
      '',
      'Item;Valor (R$)',
      `Material (Filamento/Resina);${fmt(sim.materialCost)}`,
      `Energia Eletrica;${fmt(sim.energyCost)}`,
      `Depreciacao da Impressora;${fmt(sim.depreciationCost)}`,
      `Manutencao e Insumos;${fmt(sim.maintenanceCost)}`,
      `Reserva para Falhas (${failureRatePercent}%);${fmt(sim.failureReserve)}`,
      `Mao de Obra / Pos-Processamento;${fmt(sim.laborCost)}`,
      `Embalagem / Etiqueta;${fmt(packagingCost)}`,
      `Custo Total de Producao;${fmt(sim.totalProductionCost)}`,
      `Taxa Marketplace / Cartao (${marketplaceFeePercent}%);${fmt(sim.marketplaceFeeValue)}`,
      `Impostos (${taxPercent}%);${fmt(sim.taxValue)}`,
      `Lucro Liquido Real (${sim.realNetMarginPct.toFixed(1)}%);${fmt(sim.netProfitValue)}`,
      `Preco de Venda Sugerido;${fmt(sim.suggestedPrice)}`,
      `Preco Minimo (Ponto de Equilibrio);${fmt(sim.breakEvenPrice)}`,
    ];

    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orcamento-impressao-3d-${ACTIVE_YEAR}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const pageTitle = `Calculadora de Custo de Impressão 3D ${ACTIVE_YEAR} | Preço de Venda e Margem`;
  const pageDesc = `Calcule o custo real de impressão 3D em ${ACTIVE_YEAR}: filamento/resina, energia elétrica, depreciação, manutenção, taxa de falha, mão de obra, taxas de marketplace e margem líquida.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/custo-impressao-3d" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/custo-impressao-3d',
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-wider">
          <Box size={14} /> Precificação &amp; Negócios {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de Custo de Impressão 3D ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Mensure todos os custos reais da peça — filamento/resina, energia elétrica, depreciação da máquina, manutenção, falhas, mão de obra e taxas de venda — para descobrir o preço ideal e o lucro líquido real.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="printer-catalog-select" className="block text-xs font-black uppercase tracking-wider text-blue-700">
              Modelo da Impressora 3D (Preenche Watts, Valor e Manutenção)
            </label>
            <select
              id="printer-catalog-select"
              value={selectedPrinterId}
              onChange={(e) => handleSelectPrinter(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              {PRINTER_CATALOG.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.watts}W · {formatCurrency(p.price)}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2.5">
            <label htmlFor="item-catalog-select" className="block text-xs font-black uppercase tracking-wider text-blue-700">
              Catálogo Completo de Produtos 3D (80 Modelos Prontos)
            </label>
            <select
              id="item-catalog-select"
              value={ITEM_PRESETS.find((i) => i.weight === partWeightGrams && i.hours === printHours && i.minutes === printMinutes)?.id || 'custom'}
              onChange={(e) => {
                if (e.target.value === 'custom') return;
                const found = ITEM_PRESETS.find((i) => i.id === e.target.value);
                if (found) handleSelectItemPreset(found);
              }}
              className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              <option value="custom">Personalizado Livre (Configurar Tudo Item a Item)</option>
              {ITEM_PRESETS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label} — {item.hours}h{String(item.minutes).padStart(2, '0')}m · Acab. {item.laborMinutes}min
                </option>
              ))}
            </select>

            <PresetChips
              title="Preenchimento Rápido"
              items={ITEM_PRESETS.filter((i) => ['chaveiro', 'suporte-celular', 'anime-fdm', 'anime-resina', 'vaso-geom'].includes(i.id)).map((item) => ({
                label: item.label,
                active: partWeightGrams === item.weight && printHours === item.hours && printMinutes === item.minutes,
                onClick: () => handleSelectItemPreset(item),
              }))}
            />
          </div>

          <div className="space-y-4">
            <h2 className="text-xs font-black uppercase tracking-wider text-blue-700">1. Material (Filamento / Resina) &amp; Quantidade</h2>
            <InputGroup label="Quantidade de Peças no Pedido" value={quantity} onChange={(v) => setQuantity(Math.max(1, Math.floor(Number(v))))} isSmall />
            <PresetChips
              items={MATERIAL_PRESETS.map((m) => ({
                label: m.label,
                active: filamentPricePerKg === m.price,
                onClick: () => setFilamentPricePerKg(m.price),
              }))}
            />
            <InputGroup label="Preço do Rolo / Litro (R$/kg)" value={filamentPricePerKg} onChange={(v) => setFilamentPricePerKg(Math.max(0, Number(v)))} isCurrency />
            <div className="grid grid-cols-2 gap-3">
              <InputGroup label="Peso da Peça (gramas)" value={partWeightGrams} onChange={(v) => setPartWeightGrams(Math.max(0, Number(v)))} isSmall />
              <InputGroup label="Perda / Suportes (%)" value={wastePercent} onChange={(v) => setWastePercent(Math.max(0, Number(v)))} isSmall />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200/70 space-y-4">
            <h2 className="text-xs font-black uppercase tracking-wider text-blue-700">2. Energia &amp; Tempo de Impressão</h2>
            <div className="grid grid-cols-2 gap-3">
              <InputGroup label="Tempo (Horas)" value={printHours} onChange={(v) => setPrintHours(Math.max(0, Math.floor(Number(v))))} isSmall />
              <InputGroup label="Tempo (Minutos)" value={printMinutes} onChange={(v) => setPrintMinutes(Math.min(59, Math.max(0, Math.floor(Number(v)))))} isSmall />
            </div>
            <PresetChips
              title="Potência Média da Impressora"
              items={[
                { label: 'Resina SLA (60W)', w: 60 },
                { label: 'Bambu A1/P1S (120W)', w: 120 },
                { label: 'Ender/FDM (150W)', w: 150 },
                { label: 'Fechada/Aquecida (220W)', w: 220 },
              ].map((p) => ({
                label: p.label,
                active: printerWatts === p.w,
                onClick: () => setPrinterWatts(p.w),
              }))}
            />
            <div className="grid grid-cols-2 gap-3">
              <InputGroup label="Potência (Watts)" value={printerWatts} onChange={(v) => setPrinterWatts(Math.max(0, Number(v)))} isSmall />
              <InputGroup label="Tarifa Energia (R$/kWh)" value={kwhPrice} onChange={(v) => setKwhPrice(Math.max(0, Number(v)))} isCurrency isSmall />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200/70 space-y-4">
            <h2 className="text-xs font-black uppercase tracking-wider text-blue-700">3. Máquina, Manutenção &amp; Falhas</h2>
            <div className="grid grid-cols-2 gap-3">
              <InputGroup label="Valor Impressora (R$)" value={printerPrice} onChange={(v) => setPrinterPrice(Math.max(0, Number(v)))} isCurrency isSmall />
              <InputGroup label="Vida Útil (Horas)" value={printerLifespanHours} onChange={(v) => setPrinterLifespanHours(Math.max(100, Number(v)))} isSmall />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <InputGroup label="Manutenção (R$/hora)" value={maintenancePerHour} onChange={(v) => setMaintenancePerHour(Math.max(0, Number(v)))} isCurrency isSmall />
              <InputGroup label="Taxa de Falha (%)" value={failureRatePercent} onChange={(v) => setFailureRatePercent(Math.max(0, Number(v)))} isSmall />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200/70 space-y-4">
            <h2 className="text-xs font-black uppercase tracking-wider text-blue-700">4. Mão de Obra, Embalagem &amp; Margem</h2>
            <div className="grid grid-cols-2 gap-3">
              <InputGroup label="Acabamento (Minutos)" value={laborMinutes} onChange={(v) => setLaborMinutes(Math.max(0, Number(v)))} isSmall />
              <InputGroup label="Sua Hora (R$/h)" value={laborHourlyRate} onChange={(v) => setLaborHourlyRate(Math.max(0, Number(v)))} isCurrency isSmall />
            </div>
            <InputGroup label="Embalagem / Caixa / Etiqueta (R$)" value={packagingCost} onChange={(v) => setPackagingCost(Math.max(0, Number(v)))} isCurrency />
            <div className="grid grid-cols-3 gap-2">
              <InputGroup label="Taxa Venda (%)" value={marketplaceFeePercent} onChange={(v) => setMarketplaceFeePercent(Math.max(0, Number(v)))} isSmall />
              <InputGroup label="Imposto (%)" value={taxPercent} onChange={(v) => setTaxPercent(Math.max(0, Number(v)))} isSmall />
              <InputGroup label="Margem (%)" value={desiredProfitPercent} onChange={(v) => setDesiredProfitPercent(Math.max(0, Number(v)))} isSmall />
            </div>
          </div>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label={quantity > 1 ? `Custo Total (${quantity} un.)` : 'Custo Total Produção'} value={sim.totalProductionCost * quantity} />
            <ResultCard label={quantity > 1 ? `Lucro Líquido (${quantity} un.)` : 'Lucro Líquido Real'} value={sim.netProfitValue * quantity} />
            <ResultCard label={quantity > 1 ? `Venda Total (${quantity} un.)` : 'Preço de Venda Sugerido'} value={sim.suggestedPrice * quantity} isMain />
          </div>

          {quantity > 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 text-xs">
              <div>
                <span className="block text-[10px] font-black uppercase tracking-wider text-slate-500">Custo Unitário (1 peça)</span>
                <span className="text-base font-black text-slate-800 tabular-nums">{formatCurrency(sim.totalProductionCost)}</span>
              </div>
              <div>
                <span className="block text-[10px] font-black uppercase tracking-wider text-emerald-700">Lucro Unitário (1 peça)</span>
                <span className="text-base font-black text-emerald-700 tabular-nums">{formatCurrency(sim.netProfitValue)}</span>
              </div>
              <div>
                <span className="block text-[10px] font-black uppercase tracking-wider text-blue-700">Venda Unitária (1 peça)</span>
                <span className="text-base font-black text-blue-700 tabular-nums">{formatCurrency(sim.suggestedPrice)}</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Margem Líquida Real</span>
              <p className="text-xl font-black text-emerald-600 tabular-nums mt-1">{sim.realNetMarginPct.toFixed(1)}%</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Markup Multiplicador</span>
              <p className="text-xl font-black text-blue-700 tabular-nums mt-1">{sim.markupMultiplier.toFixed(2)}x</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm col-span-2 sm:col-span-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Preço Mínimo (Zero Lucro)</span>
              <p className="text-xl font-black text-slate-800 tabular-nums mt-1">{formatCurrency(sim.breakEvenPrice)}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 print:hidden">
            <ShareResultActions
              summaryText={`Impressão 3D (${partWeightGrams}g | ${printHours}h${printMinutes}m): Custo ${formatCurrency(sim.totalProductionCost)} | Venda Sugerida: ${formatCurrency(sim.suggestedPrice)} | Lucro Real: ${formatCurrency(sim.netProfitValue)} (${sim.realNetMarginPct.toFixed(1)}%)`}
              shareUrl="https://calculadorasalariobr.com.br/custo-impressao-3d"
            />
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black shadow-sm transition-colors cursor-pointer"
            >
              <Download size={14} />
              Exportar Orçamento (Excel/CSV)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-black shadow-sm transition-colors cursor-pointer"
            >
              <Printer size={14} />
              Imprimir / PDF
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-3">Detalhamento Completo de Custos e Venda</h2>
            <Row label={`Material (${sim.effectiveGrams.toFixed(1)}g c/ perdas)`} value={sim.materialCost} />
            <Row label={`Energia Elétrica (${sim.kwhUsed.toFixed(2)} kWh)`} value={sim.energyCost} />
            <Row label="Depreciação da Impressora" value={sim.depreciationCost} />
            <Row label="Manutenção / Bico / Mesa" value={sim.maintenanceCost} />
            <Row label={`Reserva de Falhas (${failureRatePercent}%)`} value={sim.failureReserve} />
            <Row label={`Mão de Obra (${laborMinutes} min)`} value={sim.laborCost} />
            <Row label="Embalagem e Etiqueta" value={packagingCost} />
            <Row label="Custo Total de Produção" value={sim.totalProductionCost} highlight />
            <div className="my-2 border-t border-slate-100" />
            <Row label={`Taxa Marketplace / Cartão (${marketplaceFeePercent}%)`} value={-sim.marketplaceFeeValue} isNegative />
            <Row label={`Impostos (${taxPercent}%)`} value={-sim.taxValue} isNegative />
            <Row label={`Lucro Líquido Real (${sim.realNetMarginPct.toFixed(1)}%)`} value={sim.netProfitValue} isPositive />
          </div>

          <AdUnit slotId={ADSENSE_SLOTS.inArticle} format="auto" />
        </section>
      </div>

      {/* Tabela Completa de Precificação para Todos os 18 Produtos */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900">
            Tabela de Preço de Venda e Lucro Real por Produto (Com Sua Máquina e Taxas Atuais)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Calculada ao vivo usando seus parâmetros atuais ({formatCurrency(filamentPricePerKg)}/kg, {printerWatts}W, {formatCurrency(kwhPrice)}/kWh, taxa {marketplaceFeePercent}%, imposto {taxPercent}% e margem {desiredProfitPercent}%). Clique em qualquer item para carregar na calculadora.
          </p>
        </div>
        <div className="responsive-table-wrap rounded-2xl border border-slate-200">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Produto 3D</th>
                <th className="px-4 py-3 text-right">Tempo</th>
                <th className="px-4 py-3 text-right">Custo Produção</th>
                <th className="px-4 py-3 text-right">Mínimo (Zero Lucro)</th>
                <th className="px-4 py-3 text-right font-black text-blue-700">Preço Sugerido</th>
                <th className="px-4 py-3 text-right font-black text-emerald-700">Lucro Líquido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {ITEM_PRESETS.map((item) => {
                const h = Math.max(0.01, item.hours + item.minutes / 60);
                const mat = ((item.weight * (1 + item.waste / 100)) / 1000) * filamentPricePerKg;
                const ene = (printerWatts / 1000) * h * kwhPrice;
                const dep = (printerLifespanHours > 0 ? printerPrice / printerLifespanHours : 0) * h;
                const mnt = maintenancePerHour * h;
                const lab = (item.laborMinutes / 60) * laborHourlyRate;
                const fail = (mat + ene + dep + mnt) * (failureRatePercent / 100);
                const cost = mat + ene + dep + mnt + lab + item.packaging + fail;
                const denom = Math.max(0.05, 1 - (marketplaceFeePercent + taxPercent + desiredProfitPercent) / 100);
                const price = cost / denom;
                const be = 1 - (marketplaceFeePercent + taxPercent) / 100 > 0 ? cost / (1 - (marketplaceFeePercent + taxPercent) / 100) : cost;
                const profit = price - cost - price * (marketplaceFeePercent / 100) - price * (taxPercent / 100);
                return (
                  <tr
                    key={item.id}
                    onClick={() => handleSelectItemPreset(item)}
                    className="hover:bg-blue-50/60 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-2.5 font-bold text-slate-800">{item.label}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{item.hours}h{String(item.minutes).padStart(2, '0')}m</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{formatCurrency(cost)}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-slate-500">{formatCurrency(be)}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums font-black text-blue-700">{formatCurrency(price)}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums font-black text-emerald-700">{formatCurrency(profit)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Como calcular o custo real de uma impressão 3D?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Some o custo do filamento ou resina (incluindo perdas e suportes), energia elétrica (kWh × tarifa), depreciação da impressora por hora, manutenção, reserva para falhas, mão de obra e embalagem. Para definir o preço de venda, divida o custo total por (1 - soma das taxas de marketplace, impostos e margem líquida desejada).',
              },
            },
            {
              '@type': 'Question',
              name: 'Qual a potência média de uma impressora 3D em Watts?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Impressoras FDM abertas (como Bambu Lab A1 e Ender-3) consomem em média de 95W a 155W durante a impressão contínua após aquecer a mesa. Modelos fechados chegam a 150W–230W, enquanto impressoras de resina SLA consomem cerca de 55W a 75W.',
              },
            },
          ],
        }}
      />
    </div>
  );
};

export default Print3DCostView;
