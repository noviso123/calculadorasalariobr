// Contraste de texto claro (correção 10/12/2026 — revisão final completa 09/12/2026).
//   Problema medido: text-slate-400 sobre branco 2,56:1 e sobre slate-100 2,34:1 (FALHA AA).
//   Correção: text-slate-400 -> text-slate-500 SOMENTE em fundo claro
//   (slate-500: 4,76:1 sobre branco, 4,55:1 sobre slate-50, 4,59:1 sobre slate-50/80 — PASSA AA normal).
//   Exceção: o botão "limpar" de SalaryView fica sobre bg-slate-100, onde slate-500 dá 4,34:1
//   (marginal); por isso ele usa text-slate-600 (6,92:1).
//   MANTIDOS em text-slate-400 (allowlist abaixo): só usos sobre fundo ESCURO, onde slate-400
//   passa AA (6,96:1 sobre slate-900; 5,71:1 sobre slate-800) e trocar por slate-500 PIORARIA
//   o contraste (3,75:1 sobre slate-900; 3,07:1 sobre slate-800). Qualquer novo uso de
//   text-slate-400 fora da allowlist — ou deslocamento de linha — falha este teste de propósito:
//   a allowlist só cresce após conferir o fundo real do contexto.
import { describe, expect, it } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

const ROOT = process.cwd();

// Arquivo + linha de cada text-slate-400 que FICA (fundo escuro comprovado). Formato "caminho:linha".
const DARK_BACKGROUND_ALLOWLIST = new Set([
  // Layout.tsx — botão X do diálogo "Instalar App" (bg-slate-900).
  'src/components/Layout.tsx:1423',
  // CookieConsent.tsx — banner e modal escuros (bg-slate-900; box bg-slate-800/60 e /40).
  'src/components/CookieConsent.tsx:199',
  'src/components/CookieConsent.tsx:281',
  'src/components/CookieConsent.tsx:290',
  'src/components/CookieConsent.tsx:304',
  'src/components/CookieConsent.tsx:361',
  'src/components/CookieConsent.tsx:384',
  // CompareView.tsx — card escuro bg-slate-900 (568–606) e cabeçalho escuro (628).
  'src/components/views/CompareView.tsx:568',
  'src/components/views/CompareView.tsx:573',
  'src/components/views/CompareView.tsx:582',
  'src/components/views/CompareView.tsx:588',
  'src/components/views/CompareView.tsx:594',
  'src/components/views/CompareView.tsx:600',
  'src/components/views/CompareView.tsx:606',
  'src/components/views/CompareView.tsx:628',
  // WorkedHoursView.tsx — card escuro bg-slate-900 (434, 440).
  'src/components/views/WorkedHoursView.tsx:434',
  'src/components/views/WorkedHoursView.tsx:440',
  // TerminationView.tsx — card de resultado escuro (bg-slate-900 ou gradiente slate-800→950).
  'src/components/views/TerminationView.tsx:644',
  'src/components/views/TerminationView.tsx:650',
  // VacationView.tsx — card escuro gradiente slate-800→950 (457).
  'src/components/views/VacationView.tsx:457',
  // StandardCalculatorView.tsx — display escuro bg-slate-900 (184).
  'src/components/views/StandardCalculatorView.tsx:184',
]);

const SOURCE_EXTS = new Set(['.ts', '.tsx']);

function* walk(dir: string): Generator<string> {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '__tests__' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (SOURCE_EXTS.has(path.extname(entry.name))) yield full;
  }
}

// WCAG 2.x — luminância relativa e razão de contraste (mesma fórmula do relatório).
function luminance(hex: string): number {
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(fg: string, bg: string): number {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

const SLATE = {
  '400': '94a3b8',
  '500': '64748b',
  '600': '475569',
  white: 'ffffff',
  'slate-50': 'f8fafc',
  // bg-slate-50/80 sobre branco (cabeçalhos de tabela): #f9fbfd.
  'slate-50/80': 'f9fbfd',
  'slate-100': 'f1f5f9',
  'slate-800': '1e293b',
  'slate-900': '0f172a',
};

describe('contraste — text-slate-400 só sobre fundo escuro', () => {
  it('toda ocorrência de text-slate-400 em src/ está na allowlist de fundo escuro', () => {
    const found: string[] = [];
    for (const file of walk(path.join(ROOT, 'src'))) {
      const rel = path.relative(ROOT, file).split(path.sep).join('/');
      const lines = fs.readFileSync(file, 'utf-8').split('\n');
      lines.forEach((line, i) => {
        if (line.includes('text-slate-400')) found.push(`${rel}:${i + 1}`);
      });
    }
    expect(found.length).toBe(DARK_BACKGROUND_ALLOWLIST.size);
    for (const loc of found) {
      expect(DARK_BACKGROUND_ALLOWLIST.has(loc), `${loc} usa text-slate-400 fora da allowlist — confira o fundo real antes de permitir`).toBe(true);
    }
    // A allowlist não pode ter entradas obsoletas (ocorrência removida sem atualizar o teste).
    for (const loc of DARK_BACKGROUND_ALLOWLIST) {
      expect(found, `allowlist obsoleta: ${loc} não tem mais text-slate-400`).toContain(loc);
    }
  });

  it('a exceção sobre bg-slate-100 usa text-slate-600 (SalaryView, botão limpar)', () => {
    const salary = fs.readFileSync(path.join(ROOT, 'src/components/views/SalaryView.tsx'), 'utf-8');
    expect(salary).toContain('text-xs font-bold text-slate-600 hover:text-red-500 px-3 py-1.5 rounded-xl bg-slate-100');
    expect(salary).not.toContain('text-slate-400');
  });

  it('as razões de contraste dos pares da correção passam AA normal (WCAG)', () => {
    // Antes (bug): slate-400 sobre fundos claros falha.
    expect(contrast(SLATE['400'], SLATE.white)).toBeLessThan(4.5);
    expect(contrast(SLATE['400'], SLATE['slate-100'])).toBeLessThan(4.5);
    // Depois: slate-500 sobre fundos claros passa.
    expect(contrast(SLATE['500'], SLATE.white)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(SLATE['500'], SLATE['slate-50'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(SLATE['500'], SLATE['slate-50/80'])).toBeGreaterThanOrEqual(4.5);
    // Exceção: slate-500 sobre slate-100 é marginal (4,34); slate-600 passa folgado.
    expect(contrast(SLATE['500'], SLATE['slate-100'])).toBeLessThan(4.5);
    expect(contrast(SLATE['600'], SLATE['slate-100'])).toBeGreaterThanOrEqual(4.5);
  });

  it('os usos mantidos em slate-400 passam AA sobre fundo escuro — e slate-500 pioraria', () => {
    expect(contrast(SLATE['400'], SLATE['slate-900'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(SLATE['400'], SLATE['slate-800'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(SLATE['500'], SLATE['slate-900'])).toBeLessThan(4.5);
    expect(contrast(SLATE['500'], SLATE['slate-800'])).toBeLessThan(4.5);
  });
});
