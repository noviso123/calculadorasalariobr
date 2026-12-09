import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import {
  UPDATED_AT,
  buildPrivatePensionSummaryText,
  pageDesc,
  pageTitle,
} from '../views/PrivatePensionView';

const source = fs.readFileSync('src/components/views/PrivatePensionView.tsx', 'utf-8');

describe('PrivatePensionView — aposentadoria privada PGBL/VGBL', () => {
  it('title ≤ 60 caracteres e description entre 100 e 160 caracteres, únicos', () => {
    expect(pageTitle.length).toBeLessThanOrEqual(60);
    expect(pageDesc.length).toBeGreaterThanOrEqual(100);
    expect(pageDesc.length).toBeLessThanOrEqual(160);
    expect(pageTitle).toContain('PGBL');
    expect(pageTitle).toContain('VGBL');
  });

  it('updatedAt é 08/12/2026 e aparece na tela', () => {
    expect(UPDATED_AT).toBe('08/12/2026');
    expect(source).toContain('Atualizado em {UPDATED_AT}');
  });

  it('texto de compartilhamento é montado inline e traz plano, aporte, saldo bruto e líquido', () => {
    const text = buildPrivatePensionSummaryText('pgbl', 500, 20, 200000, 180000).replace(/\u00a0/g, ' ');
    expect(text).toContain('PGBL');
    expect(text).toContain('R$ 500,00');
    expect(text).toContain('20 anos');
    expect(text).toContain('R$ 200.000,00');
    expect(text).toContain('R$ 180.000,00');
    expect(text).toContain('/aposentadoria-privada');
  });

  it('tem canonical /aposentadoria-privada, Schema WebApplication e fontes oficiais', () => {
    expect(source).toContain('`${CANONICAL_ORIGIN}/aposentadoria-privada`');
    expect(source).toContain("'WebApplication'");
    expect(source).toContain('Lei nº 11.053/2004');
    expect(source).toContain('https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2004/lei/l11053.htm');
    expect(source).toContain(
      'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026'
    );
  });

  it('NÃO reutiliza a tabela regressiva de CDB (financingMath) — usa a tabela da previdência', () => {
    expect(source).not.toContain('regressiveIncomeTaxRateByMonths');
    expect(source).not.toContain('financingMath');
    expect(source).toContain('REGRESSIVE_PENSION_TAX_TABLE');
    expect(source).toContain('calculatePrivatePension');
  });

  it('mostra a tabela regressiva 35–10%, os dois regimes e a economia fiscal do PGBL', () => {
    expect(source).toContain('Tabela regressiva definitiva da previdência');
    expect(source).toContain('Regressivo definitivo');
    expect(source).toContain('Progressivo compensável');
    expect(source).toContain('Economia fiscal do PGBL');
    expect(source).toContain('12%');
    expect(source).toContain('Lei nº 9.532/1997');
  });

  it('rotula a rentabilidade como projeção editável, não garantia, e explica PGBL × VGBL', () => {
    expect(source).toContain('Rentabilidade Anual Projetada');
    expect(source).toContain('não é garantia');
    expect(source).toContain('Valores estimados');
    expect(source).toContain('VGBL: aportes não são dedutíveis');
    expect(source).toContain('IR no resgate incide só sobre o rendimento');
  });

  it('tem seletor PGBL/VGBL, campos de aporte/prazo/renda e links internos relevantes', () => {
    expect(source).toContain("(['pgbl', 'vgbl'] as const)");
    expect(source).toContain('Aporte Mensal (R$)');
    expect(source).toContain('Anos de Acumulação');
    expect(source).toContain('Renda Tributável Anual (R$)');
    expect(source).toContain('to="/aposentadoria"');
    expect(source).toContain('to="/salario-aposentado"');
    expect(source).toContain('to="/guia/aposentadoria-2026"');
  });
});
