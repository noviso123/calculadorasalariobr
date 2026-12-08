import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import {
  UPDATED_AT,
  buildRetireeSalarySummaryText,
  pageDesc,
  pageTitle,
} from '../views/RetireeSalaryView';

const source = fs.readFileSync('src/components/views/RetireeSalaryView.tsx', 'utf-8');

describe('RetireeSalaryView — salário de aposentado', () => {
  it('title ≤ 60 caracteres e description entre 100 e 160 caracteres, únicos', () => {
    expect(pageTitle.length).toBeLessThanOrEqual(60);
    expect(pageDesc.length).toBeGreaterThanOrEqual(100);
    expect(pageDesc.length).toBeLessThanOrEqual(160);
    expect(pageTitle).toContain('Aposentado');
    expect(pageDesc).toContain('1.903,98');
  });

  it('updatedAt é 08/12/2026 e aparece na tela', () => {
    expect(UPDATED_AT).toBe('08/12/2026');
    expect(source).toContain('Atualizado em {UPDATED_AT}');
  });

  it('texto de compartilhamento é montado inline e traz bruto, IRRF e líquido', () => {
    const text = buildRetireeSalarySummaryText(6000, 0, 6000, true).replace(/\u00a0/g, ' ');
    expect(text).toContain('R$ 6.000,00');
    expect(text).toContain('R$ 0,00');
    expect(text).toContain('isenção de 65 anos');
    expect(text).toContain('/salario-aposentado');
    const without65 = buildRetireeSalarySummaryText(6000, 394.54, 5605.46, false);
    expect(without65).not.toContain('isenção de 65 anos');
  });

  it('tem canonical /salario-aposentado, Schema WebApplication e seção de fontes oficiais', () => {
    expect(source).toContain('`${CANONICAL_ORIGIN}/salario-aposentado`');
    expect(source).toContain("'WebApplication'");
    expect(source).toContain(
      'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026'
    );
    expect(source).toContain('Lei nº 7.713/1988');
    expect(source).toContain('Lei nº 15.270/2025');
  });

  it('explica que não há INSS sobre o benefício e mostra o comparativo com/sem isenção 65+', () => {
    expect(source).toContain('não contribui sobre o benefício');
    expect(source).toContain('Comparativo: com e sem a isenção dos 65 anos');
    expect(source).toContain('irpfWithoutExemption');
    expect(source).toContain('exemptionSavings');
  });

  it('tem checkbox de 65 anos, campo de dependentes e links internos relevantes', () => {
    expect(source).toContain('type="checkbox"');
    expect(source).toContain('Tenho 65 anos ou mais');
    expect(source).toContain('Dependentes para IRRF');
    expect(source).toContain('to="/aposentadoria"');
    expect(source).toContain('to="/irpf-simulador"');
    expect(source).toContain('to="/tabela-inss-irrf"');
    expect(source).toContain('to="/guia/aposentadoria-2026"');
  });

  it('usa as tabelas 2026 e o cálculo do serviço (sem duplicar a regra do redutor)', () => {
    expect(source).toContain('calculateRetireeIncome');
    expect(source).toContain('SENIOR_EXEMPTION_MONTHLY');
    expect(source).not.toContain('regressiveIncomeTaxRateByMonths');
    expect(source).toContain(`tabelas de {ACTIVE_YEAR}`);
  });
});
