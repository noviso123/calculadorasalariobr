// RetireeConsignedView — metadados de SEO e texto de compartilhamento.
// Não há jsdom/testing-library no repo: as views são testadas pelas partes
// puras exportadas (título, descrição, builder do resumo), no mesmo padrão
// dos demais testes de view (edgeAuditViews.test.ts).
import { describe, it, expect } from 'vitest';
import {
  RETIREE_CONSIGNED_CANONICAL_PATH,
  RETIREE_CONSIGNED_PAGE_DESCRIPTION,
  RETIREE_CONSIGNED_PAGE_TITLE,
  RETIREE_CONSIGNED_UPDATED_AT,
  buildRetireeConsignedSummaryText,
} from '../views/RetireeConsignedView';
import { calculateRetireeConsigned, REFERENCE_MONTHLY_RATE } from '../../services/retireeConsigned';

describe('metadados da página /consignado-aposentado', () => {
  it('title ≤ 60 caracteres', () => {
    expect(RETIREE_CONSIGNED_PAGE_TITLE.length).toBeLessThanOrEqual(60);
  });

  it('description entre 100 e 160 caracteres', () => {
    expect(RETIREE_CONSIGNED_PAGE_DESCRIPTION.length).toBeGreaterThanOrEqual(100);
    expect(RETIREE_CONSIGNED_PAGE_DESCRIPTION.length).toBeLessThanOrEqual(160);
  });

  it('title e description são únicos entre si e citam a margem de 45%', () => {
    expect(RETIREE_CONSIGNED_PAGE_TITLE).not.toBe(RETIREE_CONSIGNED_PAGE_DESCRIPTION);
    expect(RETIREE_CONSIGNED_PAGE_DESCRIPTION).toContain('45%');
  });

  it('rota canônica é /consignado-aposentado', () => {
    expect(RETIREE_CONSIGNED_CANONICAL_PATH).toBe('/consignado-aposentado');
  });

  it('updatedAt é 08/12/2026', () => {
    expect(RETIREE_CONSIGNED_UPDATED_AT).toBe('08/12/2026');
  });
});

describe('texto de compartilhamento (inline na view)', () => {
  const result = calculateRetireeConsigned({
    netBenefit: 3000,
    committedInstallment: 0,
    desiredAmount: 10000,
    termMonths: 48,
    monthlyRate: REFERENCE_MONTHLY_RATE,
  });

  it('traz benefício, margens, parcela máxima, valor liberado e total', () => {
    const text = buildRetireeConsignedSummaryText(result);
    expect(text).toContain('R$ 3.000,00');
    expect(text).toContain('Margem empréstimo (35%): R$ 1.050,00');
    expect(text).toContain('Margem cartão de crédito (5%): R$ 150,00');
    expect(text).toContain('Margem cartão benefício (5%): R$ 150,00');
    expect(text).toContain('Parcela máxima: R$ 1.050,00');
    expect(text).toContain('Valor liberado estimado: R$ 10.000,00');
    expect(text).toContain('48x de');
    expect(text).toContain('Total estimado:');
  });

  it('avisa que a taxa final é do banco e que a simulação é informativa', () => {
    const text = buildRetireeConsignedSummaryText(result);
    expect(text).toContain('taxa final é definida pelo banco');
    expect(text).toContain('informativa');
    expect(text).toContain('Meu INSS');
  });

  it('nunca contém NaN ou Infinity', () => {
    const text = buildRetireeConsignedSummaryText(result);
    expect(text).not.toContain('NaN');
    expect(text).not.toContain('Infinity');
    expect(text).not.toContain('∞');
  });
});
