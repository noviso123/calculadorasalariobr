// Leva 4 — W1: testes da view do simulador de aposentadoria.
// Padrão dos testes de conteúdo existentes: asserções sobre o fonte da view
// (título, descrição, rotas de links, fontes, avisos de estimativa).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';

const read = (p: string) => fs.readFileSync(p, 'utf-8');
const src = () => read('src/components/views/RetirementSimulatorView.tsx');

const extractTemplate = (source: string, name: string): string => {
  const m = source.match(new RegExp(`const ${name} = \`([\\s\\S]*?)\`;`));
  if (!m) throw new Error(`const ${name} não encontrada`);
  // ${ACTIVE_YEAR} vira 2026 na renderização.
  return m[1].replace(/\$\{ACTIVE_YEAR\}/g, '2026');
};

describe('Leva 4 — W1: simulador de aposentadoria (view)', () => {
  it('título ≤ 60 caracteres e descrição entre 100 e 160 caracteres', () => {
    const s = src();
    const title = extractTemplate(s, 'pageTitle');
    const desc = extractTemplate(s, 'pageDesc');
    expect(title.length, `título com ${title.length} caracteres`).toBeLessThanOrEqual(60);
    expect(title.length).toBeGreaterThan(0);
    expect(desc.length, `descrição com ${desc.length} caracteres`).toBeGreaterThanOrEqual(100);
    expect(desc.length, `descrição com ${desc.length} caracteres`).toBeLessThanOrEqual(160);
  });

  it('título e descrição são únicos (não repetem os da página /aposentadoria)', () => {
    const s = src();
    const retirement = read('src/components/views/RetirementView.tsx');
    expect(s).toContain('Simulador de Aposentadoria');
    expect(s).not.toContain('Aposentadoria e Salário ${ACTIVE_YEAR} — INSS e Benefício');
    expect(retirement).not.toContain('Simulador de Aposentadoria ${ACTIVE_YEAR}: todas as regras do INSS');
  });

  it('usa as constantes ativas (sem valores de 2026 fixos no título/descrição)', () => {
    const s = src();
    expect(s).toContain("from '../../config/taxConstants'");
    expect(s).toContain('ACTIVE_YEAR');
    expect(s).toContain('MINIMUM_WAGE');
    expect(s).toContain('INSS_CEILING');
    expect(s).toContain('pageTitle = `Simulador de Aposentadoria ${ACTIVE_YEAR}');
    expect(s).not.toContain('R$ 1.621,00');
    expect(s).not.toContain('R$ 8.475,55');
  });

  it('tem data de atualização 08/12/2026 e avisa que os valores são estimativas', () => {
    const s = src();
    expect(s).toContain('Atualizado em 08/12/2026');
    expect(s).toContain('Todos os valores são estimativas');
    expect(s).toContain('Estimativa');
    // O campo isEstimate: true vive no motor; a view exibe o selo "Estimativa".
    expect(read('src/services/retirementSimulator.ts')).toContain('isEstimate: true');
    expect(s).toMatch(/O valor oficial\s+só sai da simulação do Meu INSS/);
  });

  it('liga os links internos exigidos', () => {
    const s = src();
    expect(s).toContain('to="/aposentadoria"');
    expect(s).toContain('to="/guia/aposentadoria-2026"');
    expect(s).toContain('to="/guia/tipos-aposentadoria"');
    expect(s).toContain('to="/pensao-por-morte"');
    expect(s).toContain('/simulador-aposentadoria');
  });

  it('seção de fontes com links https (gov.br/INSS e Planalto)', () => {
    const s = src();
    expect(s).toContain('https://www.gov.br/inss/pt-br/noticias/noticias/regras-de-transicao-mudam-os-requisitos-para-aposentadoria-em-2026');
    expect(s).toContain('https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc103.htm');
    expect(s).toContain('https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp142.htm');
    expect(s).toContain('https://meu.inss.gov.br/');
    expect(s).toContain('Fontes oficiais');
    expect(s).toContain('Regras verificadas em 08/12/2026');
  });

  it('cobre todas as modalidades no formulário e no resultado', () => {
    const s = src();
    // Entradas.
    expect(s).toContain('Data de Nascimento');
    expect(s).toContain('Tempo de contribuição');
    expect(s).toContain('Salário médio de contribuição');
    expect(s).toContain('13/11/2019');
    expect(s).toContain('atividade especial');
    expect(s).toContain('atividade rural');
    expect(s).toContain('magistério');
    expect(s).toContain('LC 142/2013');
    expect(s).toContain('incapacidade permanente');
    expect(s).toContain('RPPS');
    // Resultado.
    expect(s).toContain('Melhor regra para você');
    expect(s).toContain('Resultado por regra');
    expect(s).toContain('O que falta');
    expect(s).toContain('O que fazer');
    expect(s).toContain('ADI 6.309');
  });

  it('incapacidade distingue acidente comum (dispensa carência) de acidente de trabalho (100%)', () => {
    const s = src();
    // REVISÃO W1 — Lei 8.213/1991, art. 26, II: acidente de QUALQUER natureza
    // dispensa a carência; os 100% (EC 103/2019, art. 26, § 3º, II) são só
    // para acidente de trabalho e doença profissional/do trabalho.
    expect(s).toContain('Acidente de qualquer natureza');
    expect(s).toContain('Acidente de trabalho, doença profissional ou doença do trabalho (benefício de 100% da média)');
    expect(s).toContain('anyAccident');
    expect(read('src/services/retirementSimulator.ts')).toContain('anyAccident');
  });

  it('usa o motor puro e monta o compartilhamento inline (sem editar share*)', () => {
    const s = src();
    expect(s).toContain("from '../../services/retirementSimulator'");
    expect(s).toContain('simulateRetirement');
    expect(s).toContain('ShareResultActions');
    expect(s).toContain('Simulador de Aposentadoria ${ACTIVE_YEAR} — Calculadora Salário BR');
    expect(s).not.toContain("from '../../utils/share");
    expect(s).not.toContain('buildRetirementSimulator');
  });

  it('não contém nome de usuário nem CPF/CNPJ no código', () => {
    const s = src();
    expect(s).not.toMatch(/jhonatan/i);
    expect(s).not.toMatch(/satiro/i);
    expect(s).not.toMatch(/CPF/i);
    expect(s).not.toMatch(/CNPJ/i);
  });

  it('o motor não contém nome de usuário nem CPF/CNPJ no código', () => {
    const motor = read('src/services/retirementSimulator.ts');
    expect(motor).not.toMatch(/jhonatan/i);
    expect(motor).not.toMatch(/satiro/i);
    expect(motor).not.toMatch(/CPF/i);
    expect(motor).not.toMatch(/CNPJ/i);
  });
});
