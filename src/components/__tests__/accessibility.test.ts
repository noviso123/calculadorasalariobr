import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { DSR_LABEL, dsrProportionalLabel } from '../Shared';

/**
 * Trava a higiene de acessibilidade e exibição (P2 itens 7/8):
 * - 16 calculadoras com checkbox: resultados com aria-live="polite";
 * - nenhum checkbox com className="hidden" (não focável): usar "sr-only";
 * - exibição do DSR uniforme (mesmo nome canônico em todas as views).
 */
const VIEWS_WITH_CHECKBOX = [
  'CompareView',
  'CreatorIncomeView',
  'FgtsView',
  'McmvSimulatorView',
  'NightHazardView',
  'OvertimeView',
  'PasswordGeneratorView',
  'PisPasepView',
  'RemoteForeignSalaryView',
  'SalaryView',
  'TerminationView',
  'ThirteenthView',
  'UnemploymentView',
  'VacationView',
  'WaterIntakeView',
  'WorkedHoursView',
] as const;

describe('acessibilidade — 16 calculadoras com checkbox', () => {
  it('cada uma das 16 views anuncia resultados com aria-live="polite"', () => {
    expect(VIEWS_WITH_CHECKBOX).toHaveLength(16);
    for (const view of VIEWS_WITH_CHECKBOX) {
      const source = fs.readFileSync(
        `src/components/views/${view}.tsx`,
        'utf-8'
      );
      expect(source, `${view} deve ter aria-live="polite" nos resultados`).toContain(
        'aria-live="polite"'
      );
    }
  });

  it('nenhum checkbox usa className="hidden" (sem foco por teclado)', () => {
    for (const view of VIEWS_WITH_CHECKBOX) {
      const source = fs.readFileSync(
        `src/components/views/${view}.tsx`,
        'utf-8'
      );
      expect(source, `${view} não pode ter checkbox hidden`).not.toMatch(
        /type="checkbox"[\s\S]{0,120}?className="hidden"/
      );
    }
    const shared = fs.readFileSync('src/components/Shared.tsx', 'utf-8');
    expect(shared).not.toMatch(/type="checkbox"[\s\S]{0,120}?className="hidden"/);
  });

  it('checkboxes das 16 views estão dentro de <label> associado', () => {
    for (const view of VIEWS_WITH_CHECKBOX) {
      const source = fs.readFileSync(
        `src/components/views/${view}.tsx`,
        'utf-8'
      );
      const checkboxes = source.split('type="checkbox"').length - 1;
      expect(checkboxes).toBeGreaterThan(0);
      // Todo checkbox deve estar dentro de um <label> (ou ter id + htmlFor).
      const labels = source.split('<label').length - 1;
      expect(labels, `${view}: checkboxes sem <label> associado`).toBeGreaterThanOrEqual(
        checkboxes
      );
    }
  });
});

describe('DSR — exibição uniforme em todas as views', () => {
  it('usa o mesmo nome canônico com a regra aplicada explícita', () => {
    expect(DSR_LABEL).toBe('DSR (Descanso Semanal Remunerado)');
    // Regra única proporcional (Fase 3 — M11): o rótulo fixo de 20%
    // foi removido — o padrão 25/5 equivale aos 20% anteriores.
    expect(dsrProportionalLabel(5, 25)).toBe(
      'DSR (Descanso Semanal Remunerado) (5/25 dias)'
    );
    expect(dsrProportionalLabel(4, 22)).toBe(
      'DSR (Descanso Semanal Remunerado) (4/22 dias)'
    );
  });

  it('views usam os rótulos compartilhados, sem texto divergente', () => {
    const shared = fs.readFileSync('src/components/Shared.tsx', 'utf-8');
    expect(shared).toContain('dsrProportionalLabel');
    expect(shared).not.toContain('DSR_FLAT_RULE_LABEL');
    const overtime = fs.readFileSync(
      'src/components/views/OvertimeView.tsx',
      'utf-8'
    );
    expect(overtime).toContain('dsrProportionalLabel');
    expect(overtime).not.toContain('DSR (${data.restDays}');
    const salary = fs.readFileSync(
      'src/components/views/SalaryView.tsx',
      'utf-8'
    );
    expect(salary).toContain('dsrProportionalLabel');
    expect(salary).not.toContain("'DSR sobre Extras'");
  });
});
