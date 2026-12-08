// Leva 4 — W6: testes da view de checagem LOAS/BPC (/loas-bpc).
// A view não é renderizada aqui (o repo não usa testing-library): os
// testes cobrem o texto de compartilhamento exportado pela view e o
// conteúdo estático do arquivo-fonte (avisos centrais do BPC).
import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { buildLoasBpcShareText } from '../views/LoasBpcView';
import { checkLoasEligibility, type LoasEligibilityInput } from '../../services/loasEligibility';

const ROOT = process.cwd();
const viewSource = fs.readFileSync(path.join(ROOT, 'src/components/views/LoasBpcView.tsx'), 'utf-8');

const eligibleInput: LoasEligibilityInput = {
  familyIncome: 1200,
  familyMembers: 4,
  age: 70,
  hasLongTermDisability: false,
  cadUnicoUpToDate: true,
};

describe('LoasBpcView — texto de compartilhamento (inline na view)', () => {
  it('caso elegível: traz renda per capita, limite, resultado e valor de 1 salário mínimo', () => {
    const result = checkLoasEligibility(eligibleInput);
    const text = buildLoasBpcShareText(eligibleInput, result);
    expect(text).toContain('R$ 300,00');
    expect(text).toContain('R$ 405,25');
    expect(text).toContain('Elegível');
    expect(text).toContain('R$ 1.621,00');
    expect(text).toContain('/loas-bpc');
  });

  it('caso não elegível por renda: não promete valor do benefício', () => {
    const input = { ...eligibleInput, familyIncome: 3000 };
    const result = checkLoasEligibility(input);
    expect(result.status).toBe('not_eligible_income');
    const text = buildLoasBpcShareText(input, result);
    expect(text).toContain('Não elegível por renda');
    expect(text).toContain('não aplicável');
    expect(text).not.toContain('Valor do benefício: R$');
  });

  it('todo texto de compartilhamento carrega os avisos centrais do BPC', () => {
    const result = checkLoasEligibility(eligibleInput);
    const text = buildLoasBpcShareText(eligibleInput, result);
    expect(text).toContain('não é aposentadoria');
    expect(text).toContain('não exige contribuição');
    expect(text).toContain('não paga 13º');
    expect(text).toContain('não gera pensão por morte');
  });

  it('usa o singular "pessoa" com 1 membro e o plural com mais de 1', () => {
    const one = { ...eligibleInput, familyMembers: 1, familyIncome: 400 };
    expect(buildLoasBpcShareText(one, checkLoasEligibility(one))).toContain('(1 pessoa)');
    const many = { ...eligibleInput, familyMembers: 4 };
    expect(buildLoasBpcShareText(many, checkLoasEligibility(many))).toContain('(4 pessoas)');
  });

  it('com a exclusão do § 14 marcada, o texto informa o valor excluído da conta', () => {
    const input = { ...eligibleInput, familyIncome: 2000, familyMembers: 4, otherBenefitUpToMinimumWage: true };
    const result = checkLoasEligibility(input);
    expect(result.status).toBe('eligible');
    const text = buildLoasBpcShareText(input, result);
    expect(text).toContain('Renda excluída da conta');
    expect(text).toContain('R$ 1.621,00');
  });

  it('sem a exclusão marcada, o texto não menciona valor excluído', () => {
    const result = checkLoasEligibility(eligibleInput);
    const text = buildLoasBpcShareText(eligibleInput, result);
    expect(text).not.toContain('Renda excluída da conta');
  });
});

describe('LoasBpcView — conteúdo estático da página', () => {
  it('declara o aviso central (não é aposentadoria, sem 13º, sem pensão por morte, sem contribuição)', () => {
    expect(viewSource).toContain('o BPC não é aposentadoria');
    expect(viewSource).toContain('não paga 13º');
    expect(viewSource).toContain('não gera pensão por morte');
    expect(viewSource).toContain('não exige contribuição');
  });

  it('traz a regra de renda (1/4 do mínimo, R$ 405,25), a idade (65) e o CadÚnico', () => {
    expect(viewSource).toContain('1/4 do salário mínimo');
    expect(viewSource).toContain('65 anos');
    expect(viewSource).toContain('CadÚnico');
  });

  it('oferece a exclusão do art. 20, § 14 (BPC/benefício de outro membro até 1 salário mínimo)', () => {
    expect(viewSource).toContain('otherBenefitUpToMinimumWage');
    expect(viewSource).toContain('art. 20, § 14');
    expect(viewSource).toContain('não entra na renda familiar');
  });

  it('menciona a revisão a cada 2 anos e a flexibilização da Lei 14.176/2021 sem prometer a ampliação', () => {
    expect(viewSource).toContain('revisto a cada 2 anos');
    expect(viewSource).toContain('14.176/2021');
    expect(viewSource).toContain('não promete a ampliação');
  });

  it('rotula 2027 como projeção (não oficial) e liga o guia completo', () => {
    expect(viewSource).toContain('Projeção para 2027 (não oficial)');
    expect(viewSource).toContain('/guia/loas-bpc');
  });

  it('usa os componentes compartilhados e o Schema WebApplication da casa', () => {
    expect(viewSource).toContain("from '../Shared'");
    expect(viewSource).toContain('ShareResultActions');
    expect(viewSource).toContain("'@type': 'WebApplication'");
    expect(viewSource).toContain("from '../Schema'");
  });

  it('não registra simulação salarial (o BPC não é salário: nada de useSimulationShare)', () => {
    expect(viewSource).not.toContain('useSimulationShare');
    expect(viewSource).not.toContain('registerSimulation');
  });
});
