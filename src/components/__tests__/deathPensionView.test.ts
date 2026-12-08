// DeathPensionView — metadados de SEO e texto de compartilhamento.
// Não há jsdom/testing-library no repo: as views são testadas pelas partes
// puras exportadas (título, descrição, builder do resumo), no mesmo padrão
// dos demais testes de view (edgeAuditViews.test.ts).
import { describe, it, expect } from 'vitest';
import {
  DEATH_PENSION_CANONICAL_PATH,
  DEATH_PENSION_PAGE_DESCRIPTION,
  DEATH_PENSION_PAGE_TITLE,
  DEATH_PENSION_UPDATED_AT,
  buildDeathPensionSummaryText,
} from '../views/DeathPensionView';
import { calculateDeathPension } from '../../services/deathPension';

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
