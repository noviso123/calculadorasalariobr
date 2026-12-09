// DeathPensionView — metadados de SEO e texto de compartilhamento.
// Não há jsdom/testing-library no repo: as views são testadas pelas partes
// puras exportadas (título, descrição, builder do resumo), no mesmo padrão
// dos demais testes de view (edgeAuditViews.test.ts). O conteúdo estático
// da fonte é verificado por leitura do arquivo, como em loasBpcView.test.ts.
import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  DEATH_PENSION_CANONICAL_PATH,
  DEATH_PENSION_PAGE_DESCRIPTION,
  DEATH_PENSION_PAGE_TITLE,
  DEATH_PENSION_UPDATED_AT,
  buildDeathPensionSummaryText,
} from '../views/DeathPensionView';
import { calculateDeathPension } from '../../services/deathPension';

const ROOT = process.cwd();
const viewSource = fs.readFileSync(path.join(ROOT, 'src/components/views/DeathPensionView.tsx'), 'utf-8');

describe('metadados da página /pensao-por-morte', () => {
  it('title ≤ 60 caracteres', () => {
    expect(DEATH_PENSION_PAGE_TITLE.length).toBeLessThanOrEqual(60);
  });

  it('description entre 100 e 160 caracteres', () => {
    expect(DEATH_PENSION_PAGE_DESCRIPTION.length).toBeGreaterThanOrEqual(100);
    expect(DEATH_PENSION_PAGE_DESCRIPTION.length).toBeLessThanOrEqual(160);
  });

  it('title e description são únicos entre si e citam a cota 50% + 10%', () => {
    expect(DEATH_PENSION_PAGE_TITLE).not.toBe(DEATH_PENSION_PAGE_DESCRIPTION);
    expect(DEATH_PENSION_PAGE_DESCRIPTION).toContain('50%');
    expect(DEATH_PENSION_PAGE_DESCRIPTION).toContain('10%');
  });

  it('rota canônica é /pensao-por-morte', () => {
    expect(DEATH_PENSION_CANONICAL_PATH).toBe('/pensao-por-morte');
  });

  it('updatedAt é 08/12/2026', () => {
    expect(DEATH_PENSION_UPDATED_AT).toBe('08/12/2026');
  });
});

describe('texto de compartilhamento (inline na view)', () => {
  const result = calculateDeathPension({
    deceasedBenefit: 3000,
    dependents: 2,
    spouseAge: 50,
    meetsMinimumRequirements: true,
  });

  it('traz benefício, cota, valor mensal, duração e cota por dependente', () => {
    const text = buildDeathPensionSummaryText(result);
    expect(text).toContain('R$ 3.000,00');
    expect(text).toContain('Dependentes: 2 (cota de 70%)');
    expect(text).toContain('Valor mensal estimado: R$ 2.100,00');
    expect(text).toContain('Duração estimada para o cônjuge: Vitalícia');
    expect(text).toContain('Cota por dependente: R$ 1.050,00');
  });

  it('rotula tudo como ESTIMATIVA e remete ao Meu INSS', () => {
    const text = buildDeathPensionSummaryText(result);
    expect(text).toContain('ESTIMATIVA');
    expect(text).toContain('Meu INSS');
    expect(text).toContain('valor oficial é calculado pelo INSS');
  });

  it('duração por faixa etária aparece no resumo (30 anos → 10 anos)', () => {
    const r30 = calculateDeathPension({
      deceasedBenefit: 3000,
      dependents: 1,
      spouseAge: 30,
      meetsMinimumRequirements: true,
    });
    expect(buildDeathPensionSummaryText(r30)).toContain('Duração estimada para o cônjuge: 10 anos');
  });

  it('regra dos 4 meses aparece no resumo', () => {
    const r4 = calculateDeathPension({
      deceasedBenefit: 3000,
      dependents: 1,
      spouseAge: 60,
      meetsMinimumRequirements: false,
    });
    expect(buildDeathPensionSummaryText(r4)).toContain('Duração estimada para o cônjuge: 4 meses');
  });

  it('nunca contém NaN ou Infinity', () => {
    const text = buildDeathPensionSummaryText(result);
    expect(text).not.toContain('NaN');
    expect(text).not.toContain('Infinity');
    expect(text).not.toContain('∞');
  });
});

describe('conteúdo estático da página /pensao-por-morte (W3)', () => {
  it('a linha da cota por dependente tem rótulo próprio no caso de acidente (não "N × 10%")', () => {
    // W3: com morte por acidente, dependentsQuota é o complemento até 100%
    // (50% da base), não N × 10% — o rótulo genérico mentia sobre o valor.
    expect(viewSource).toContain('Acidente/doença do trabalho — complemento até 100%');
    expect(viewSource).toContain('deathByAccident');
  });

  it('informa a exceção do dependente inválido ou com deficiência (EC 103/2019, art. 23, § 2º → 100%)', () => {
    expect(viewSource).toContain('dependente inválido ou com deficiência intelectual, mental ou grave');
    expect(viewSource).toContain('art. 23, § 2º');
    expect(viewSource).toContain('100% do benefício do falecido');
  });

  it('a exceção do dependente inválido/deficiente é modelada (checkbox + 100%), não só avisada em rodapé', () => {
    // W5 (Frente 3): antes o motor ignorava o caso e a view dizia que "esta
    // estimativa não cobre esse caso". Agora há checkbox e o motor aplica 100%.
    expect(viewSource).toContain('hasDisabledDependent');
    expect(viewSource).toContain('Há dependente inválido ou com deficiência intelectual, mental ou grave');
    expect(viewSource).toContain('Dependente inválido/deficiente — complemento até 100%');
    expect(viewSource).not.toContain('esta estimativa não cobre');
  });

  it('a tabela de duração na página é a vigente (Portaria ME 424/2020): vitalícia aos 45, 3 anos até os 21', () => {
    expect(viewSource).toContain('Menos de 22 anos');
    expect(viewSource).toContain('45 anos ou mais');
    expect(viewSource).toContain('Portaria ME nº 424/2020');
  });
});
