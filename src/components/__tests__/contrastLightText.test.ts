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
    expect(salary).toContain('text-xs font-bold text-slate-600 hover:text-red-700 px-3 py-1.5 rounded-xl bg-slate-100');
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

// Contraste do verde (correção 11/12/2026 — PageSpeed mobile de /ferias: Acessibilidade 96,
// auditoria de contraste reprovada em 2 elementos). Medido por script (WCAG 2.x):
//   text-emerald-600 (#059669): 3,77:1 sobre branco, 3,60:1 sobre slate-50 e 3,58:1 sobre
//   emerald-50 — FALHA AA para texto normal (exige 4,5:1).
//   text-emerald-700 (#047857): 5,48:1 sobre branco, 5,24:1 sobre slate-50, 5,21:1 sobre
//   emerald-50 e 5,43:1 sobre blue-50/10 composto sobre branco — PASSA AA normal.
//   Correção: as 18 ocorrências de TEXTO emerald-600 sobre fundo claro viraram emerald-700.
//   Achado extra da mesma auditoria: text-emerald-700/80 sobre emerald-50 compõe para
//   #329377 = 3,58:1 (FALHA); removida a opacidade (emerald-700 sólido = 5,21:1).
//   MANTIDOS em text-emerald-600 (allowlist abaixo): só ÍCONES lucide/SVG (objeto gráfico,
//   WCAG 1.4.11 exige 3:1) — emerald-600 dá 3,77:1 sobre branco, 3,58:1 sobre emerald-50 e
//   3,32:1 sobre emerald-100, todos acima de 3:1. Nenhuma ocorrência era texto sobre fundo
//   escuro. Qualquer novo text-emerald-600 fora da allowlist — ou deslocamento de linha —
//   falha este teste de propósito: confira se é texto (use emerald-700) ou ícone antes.
const EMERALD_ICON_ALLOWLIST = new Set([
  // Ícones sobre branco/fundo claro genérico (3,77:1 sobre branco ≥ 3:1 gráfico).
  'src/App.tsx:285', // Check (copiado)
  'src/components/SEOContent.tsx:1783', // CheckCircle2
  'src/components/Shared.tsx:478', // Check (copiado)
  'src/components/views/BudgetPlannerView.tsx:154', // Sparkles
  'src/components/views/ConsignedPortabilityView.tsx:298', // CheckCircle2
  'src/components/views/CookiesPolicyView.tsx:280', // ShieldCheck
  'src/components/views/ExtraIncomeView.tsx:99', // BookOpen
  'src/components/views/LoasBpcView.tsx:227', // CheckCircle2
  'src/components/views/MakeMoneyOnlineView.tsx:66', // DollarSign
  'src/components/views/MakeMoneyOnlineView.tsx:186', // CheckCircle2
  'src/components/views/MakeMoneyOnlineView.tsx:190', // CheckCircle2
  'src/components/views/MakeMoneyOnlineView.tsx:194', // CheckCircle2
  'src/components/views/MakeMoneyOnlineView.tsx:198', // CheckCircle2
  'src/components/views/WaterBillView.tsx:574', // TrendingDown
  'src/components/views/WorkedHoursView.tsx:565', // Coins
  // Ícones sobre bg-emerald-50 (3,58:1 ≥ 3:1 gráfico).
  'src/components/views/McmvSimulatorView.tsx:459', // CheckCircle2
  'src/components/views/SalaryView.tsx:492', // Check
  'src/components/views/WorkedHoursView.tsx:397', // CheckCircle2
  // Ícone SVG sobre bg-emerald-100 (3,32:1 ≥ 3:1 gráfico).
  'src/components/views/TerminationView.tsx:766',
]);

const EMERALD = {
  '600': '059669',
  '700': '047857',
  white: 'ffffff',
  'slate-50': 'f8fafc',
  'emerald-50': 'ecfdf5',
  'emerald-100': 'd1fae5',
  // bg-blue-50/10 sobre branco (célula de tabela do CompareView): #fdfeff.
  'blue-50/10': 'fdfeff',
};

// Compõe uma cor com opacidade sobre o fundo (ex.: text-emerald-700/80 sobre emerald-50).
function blend(fg: string, bg: string, alpha: number): string {
  return [0, 2, 4]
    .map((i) => Math.round(parseInt(fg.slice(i, i + 2), 16) * alpha + parseInt(bg.slice(i, i + 2), 16) * (1 - alpha)))
    .map((c) => c.toString(16).padStart(2, '0'))
    .join('');
}

describe('contraste — text-emerald-600 só em ícone (texto usa emerald-700)', () => {
  it('toda ocorrência de text-emerald-600 em src/ está na allowlist de ícones', () => {
    const found: string[] = [];
    for (const file of walk(path.join(ROOT, 'src'))) {
      const rel = path.relative(ROOT, file).split(path.sep).join('/');
      const lines = fs.readFileSync(file, 'utf-8').split('\n');
      lines.forEach((line, i) => {
        if (line.includes('text-emerald-600')) found.push(`${rel}:${i + 1}`);
      });
    }
    expect(found.length).toBe(EMERALD_ICON_ALLOWLIST.size);
    for (const loc of found) {
      expect(EMERALD_ICON_ALLOWLIST.has(loc), `${loc} usa text-emerald-600 fora da allowlist — se for texto sobre fundo claro, use text-emerald-700`).toBe(true);
    }
    for (const loc of EMERALD_ICON_ALLOWLIST) {
      expect(found, `allowlist obsoleta: ${loc} não tem mais text-emerald-600`).toContain(loc);
    }
  });

  it('emerald-600 falha AA normal sobre fundo claro e emerald-700 passa (WCAG)', () => {
    for (const bg of [EMERALD.white, EMERALD['slate-50'], EMERALD['emerald-50'], EMERALD['blue-50/10']]) {
      expect(contrast(EMERALD['600'], bg)).toBeLessThan(4.5);
      expect(contrast(EMERALD['700'], bg)).toBeGreaterThanOrEqual(4.5);
    }
    // Ícones mantidos: objeto gráfico exige 3:1 (WCAG 1.4.11) — emerald-600 passa nos fundos reais.
    for (const bg of [EMERALD.white, EMERALD['emerald-50'], EMERALD['emerald-100']]) {
      expect(contrast(EMERALD['600'], bg)).toBeGreaterThanOrEqual(3);
    }
  });

  it('sem opacidade que derrube o verde: PieChartVisual não usa text-emerald-700/80', () => {
    const pie = fs.readFileSync(path.join(ROOT, 'src/components/PieChartVisual.tsx'), 'utf-8');
    expect(pie).not.toContain('text-emerald-700/80');
    // A opacidade compunha para 3,58:1 sobre emerald-50 (falha); o sólido passa com 5,21:1.
    expect(contrast(blend(EMERALD['700'], EMERALD['emerald-50'], 0.8), EMERALD['emerald-50'])).toBeLessThan(4.5);
    expect(contrast(EMERALD['700'], EMERALD['emerald-50'])).toBeGreaterThanOrEqual(4.5);
  });
});

// Contraste de texto claro sobre fundos verdes + slate sobre o fundo da página
// (correção 11/12/2026, conclusão dos pontos de contraste). Medido por script (WCAG 2.x):
//   (a) Branco sobre emerald-600 = 3,77:1 e sobre teal-600 = 3,74:1 — FALHA AA texto normal.
//       emerald-100 sobre emerald-600 = 3,32:1; emerald-100/70 composto = 2,38:1;
//       emerald-200 sobre emerald-600 = 2,94:1 — FALHAM. Correção: fundos com texto claro
//       escurecidos um tom (emerald-700: branco 5,48:1, emerald-100 4,84:1 — PASSA) e
//       labels do card FGTS da rescisão sem opacidade (emerald-100 sólido).
//       Badge bg-white/15 do card FGTS: branco sobre o composto com emerald-700 = 4,13:1
//       (FALHA); gradiente escurecido para emerald-800 (composto 5,36:1 — PASSA).
//       MANTIDOS bg-emerald-600/bg-teal-600 (allowlist): só gráfico sem texto (pontos,
//       barras) e ícone branco de checkbox/check (objeto gráfico ≥3:1: 3,77/3,74:1).
//   (b) PageSpeed de /ferias após o PR #14: text-slate-500 sobre o fundo da página
//       #F0F4F8 = 4,31:1 (FALHA AA) no breadcrumb e no subtítulo — padrão repetido nos
//       cabeçalhos. Correção: slate-600 sobre #F0F4F8 = 6,86:1 (PASSA). Mesmo critério
//       sobre bg-slate-100 (slate-500 = 4,34:1 FALHA; slate-600 = 6,92:1 PASSA).
//       slate-500 sobre branco (4,76:1), glass-card composto (4,67:1) e bg-white/90
//       composto (4,72:1) já passa e NÃO foi alterado.
const GREEN_BG_GRAPHIC_ALLOWLIST = new Set([
  'src/components/PieChartVisual.tsx:50', // dotClass (ponto da legenda, sem texto)
  'src/components/PieChartVisual.tsx:138', // ponto colorido
  'src/components/PieChartVisual.tsx:148', // barra de proporção
  'src/components/views/CompareView.tsx:760', // container de ícone SVG branco (gráfico)
  'src/components/views/SalaryView.tsx:279', // checkbox: ícone Check branco (gráfico)
  'src/components/views/SalaryView.tsx:311', // checkbox teal: ícone branco (gráfico)
  'src/components/views/TerminationView.tsx:339', // checkbox teal: ícone branco (gráfico)
  'src/components/views/ThirteenthView.tsx:214', // checkbox teal: ícone branco (gráfico)
  'src/components/views/VacationView.tsx:253', // checkbox teal: ícone branco (gráfico)
]);

const GREEN = {
  white: 'ffffff',
  'emerald-100': 'd1fae5',
  'emerald-200': 'a7f3d0',
  'emerald-600': '059669',
  'emerald-700': '047857',
  'emerald-800': '065f46',
  'teal-600': '0d9488',
  'teal-700': '0f766e',
  page: 'f0f4f8',
};

describe('contraste — texto claro sobre fundo verde usa tom 700+', () => {
  it('todo bg-emerald-600/bg-teal-600 restante é gráfico sem texto (allowlist)', () => {
    const found: string[] = [];
    for (const file of walk(path.join(ROOT, 'src'))) {
      const rel = path.relative(ROOT, file).split(path.sep).join('/');
      const lines = fs.readFileSync(file, 'utf-8').split('\n');
      lines.forEach((line, i) => {
        if (/bg-(emerald|teal)-600/.test(line)) found.push(`${rel}:${i + 1}`);
      });
    }
    expect(found.length).toBe(GREEN_BG_GRAPHIC_ALLOWLIST.size);
    for (const loc of found) {
      expect(GREEN_BG_GRAPHIC_ALLOWLIST.has(loc), `${loc} usa bg verde 600 fora da allowlist — se tiver texto claro, use o tom 700`).toBe(true);
    }
    for (const loc of GREEN_BG_GRAPHIC_ALLOWLIST) {
      expect(found, `allowlist obsoleta: ${loc}`).toContain(loc);
    }
  });

  it('nenhum gradiente verde começa no tom 600 nem label com opacidade reprovada', () => {
    for (const file of walk(path.join(ROOT, 'src'))) {
      const rel = path.relative(ROOT, file).split(path.sep).join('/');
      const src = fs.readFileSync(file, 'utf-8');
      expect(src, `${rel}: gradiente from-emerald-600/to-teal-600 com texto claro reprova AA`).not.toMatch(/(from|to)-(emerald|teal)-600/);
      expect(src, `${rel}: text-emerald-100/70 sobre verde reprova AA`).not.toContain('text-emerald-100/70');
    }
  });

  it('as razões antes/depois conferem (WCAG)', () => {
    // Antes: falha AA normal.
    expect(contrast(GREEN.white, GREEN['emerald-600'])).toBeLessThan(4.5);
    expect(contrast(GREEN.white, GREEN['teal-600'])).toBeLessThan(4.5);
    expect(contrast(GREEN['emerald-100'], GREEN['emerald-600'])).toBeLessThan(4.5);
    expect(contrast(GREEN['emerald-200'], GREEN['emerald-600'])).toBeLessThan(4.5);
    expect(contrast(blend(GREEN['emerald-100'], GREEN['emerald-600'], 0.7), GREEN['emerald-600'])).toBeLessThan(4.5);
    // Depois: passa AA normal.
    expect(contrast(GREEN.white, GREEN['emerald-700'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(GREEN.white, GREEN['teal-700'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(GREEN['emerald-100'], GREEN['emerald-700'])).toBeGreaterThanOrEqual(4.5);
    // Badge bg-white/15: composto reprova sobre emerald-700, passa sobre emerald-800.
    expect(contrast(GREEN.white, blend(GREEN.white, GREEN['emerald-700'], 0.15))).toBeLessThan(4.5);
    expect(contrast(GREEN.white, blend(GREEN.white, GREEN['emerald-800'], 0.15))).toBeGreaterThanOrEqual(4.5);
    // Ícones mantidos: gráfico exige 3:1.
    expect(contrast(GREEN.white, GREEN['emerald-600'])).toBeGreaterThanOrEqual(3);
    expect(contrast(GREEN.white, GREEN['teal-600'])).toBeGreaterThanOrEqual(3);
  });
});

describe('contraste — slate sobre o fundo da página #F0F4F8', () => {
  it('nenhum text-slate-500 dentro de <header> (cabeçalho fica sobre #F0F4F8)', () => {
    const offenders: string[] = [];
    for (const file of walk(path.join(ROOT, 'src'))) {
      const rel = path.relative(ROOT, file).split(path.sep).join('/');
      const lines = fs.readFileSync(file, 'utf-8').split('\n');
      let inHeader = 0;
      lines.forEach((line, i) => {
        if (line.includes('<header')) inHeader += 1;
        if (inHeader > 0 && line.includes('text-slate-500')) offenders.push(`${rel}:${i + 1}`);
        if (line.includes('</header>')) inHeader = Math.max(0, inHeader - 1);
      });
    }
    expect(offenders, `text-slate-500 em cabeçalho reprova sobre #F0F4F8 (4,31:1) — use text-slate-600`).toEqual([]);
  });

  it('breadcrumb e subtítulos usam slate-600', () => {
    const layout = fs.readFileSync(path.join(ROOT, 'src/components/Layout.tsx'), 'utf-8');
    expect(layout).not.toContain('<span className="text-slate-500">{ROUTE_BREADCRUMBS');
    expect(layout).not.toContain('className="text-slate-500 hover:text-blue-700');
    for (const file of walk(path.join(ROOT, 'src'))) {
      const rel = path.relative(ROOT, file).split(path.sep).join('/');
      const src = fs.readFileSync(file, 'utf-8');
      expect(src, `${rel}: fluid-subtitle slate-500 reprova sobre #F0F4F8`).not.toContain('fluid-subtitle text-slate-500');
    }
  });

  it('as razões sobre #F0F4F8 e slate-100 conferem (WCAG)', () => {
    expect(contrast(SLATE['500'], GREEN.page)).toBeLessThan(4.5);
    expect(contrast(SLATE['600'], GREEN.page)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(SLATE['500'], SLATE['slate-100'])).toBeLessThan(4.5);
    expect(contrast(SLATE['600'], SLATE['slate-100'])).toBeGreaterThanOrEqual(4.5);
    // Onde slate-500 já passa, ele fica: branco, glass-card e bg-white/90 compostos.
    expect(contrast(SLATE['500'], SLATE.white)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(SLATE['500'], blend(SLATE.white, GREEN.page, 0.78))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(SLATE['500'], blend(SLATE.white, GREEN.page, 0.9))).toBeGreaterThanOrEqual(4.5);
  });
});

// Contraste das demais matizes (correção 11/12/2026, fechamento dos pontos de contraste).
// Auditoria de todo o src: texto sobre fundo colorido médio de qualquer matiz e texto
// colorido médio sobre fundo claro. Medido por script (WCAG 2.x), antes -> depois:
//   Branco sobre orange-600 3,56 / sky-600 4,10 / amber-600 3,19 (FALHA) ->
//     tom 700: 5,18 / 5,93 / 5,02 (PASSA). Chips do ACCENT_MAP (orange/sky), abas e
//     badges âmbar, botões gradiente laranja/sky.
//   blue-100 sobre gradiente from-blue-600 4,24 (FALHA) -> from-blue-700 5,49 (PASSA):
//     cards de resultado (10 views + ResultCard) e cards sólidos bg-blue-600 com label
//     blue-100. Botões from-blue-600 com texto branco (5,17) já passavam e ficam.
//   indigo-100 sobre from-indigo-500 3,63 e branco 4,47 (FALHA) -> from-indigo-600
//     5,10 / 6,29 (PASSA). indigo-200 sobre indigo-600 4,22 (FALHA) -> indigo-100 5,10.
//   red-500 sobre branco 3,76 (FALHA) -> red-600 4,83 (PASSA); sobre red-50/indigo-50
//     red-600 ainda falha (4,41/4,32) -> red-700 (5,91/5,79). rose-500 -> rose-600;
//     rose-600 sobre slate-50 4,49 (FALHA) -> rose-700. orange-600 texto -> orange-700
//     (H1 fluid 28px+ é texto grande: orange-600 3,22 e sky-600 3,71 passam no 3:1).
//   Badge bg-white/15 sobre sky-600 3,31 / orange-600 (FALHA) -> gradiente escurecido
//     e badge white/10 sobre sky-700 4,87; white/15 sobre orange-800 5,32 (PASSA).
//   Placeholders e prefixos: indigo-300/indigo-400 sobre branco 2,00/2,98 (FALHA) ->
//     slate-500 4,76 / indigo-600 6,29; blue-200/70 sobre white/10 no azul-900 3,60
//     (FALHA) -> blue-200 sólido 5,52. Label do AdUnit: slate-500 sobre #F0F4F8 4,31
//     (FALHA) -> slate-600 6,86; blue-200/70 na sidebar 4,01 -> blue-200 sólido.
//   Hover: branco sobre hover:bg-blue-500 3,68 (FALHA) -> hover:bg-blue-700 6,70.
//   MANTIDOS (allowlist): só gráfico/ícone sem texto — ponto do PieChart, check branco
//     do checkbox laranja (3,56 ≥ 3:1) e ícones red-500/blue-500/indigo-500 (≥3:1 nos
//     fundos reais). Barras/pontos coloridos sem texto e gradientes decorativos ficam.
const ACCENT_GRAPHIC_ALLOWLIST = new Set([
  'src/components/PieChartVisual.tsx:52', // dotClass bg-orange-600 (ponto da legenda)
  'src/components/Shared.tsx:282', // checkbox: ícone Check branco sobre bg-orange-600
  'src/components/views/LoasBpcView.tsx:229', // ícone XCircle text-red-500
  'src/components/views/CompareView.tsx:543', // ícone TrendingUp text-indigo-500 (card slate-900)
  'src/components/views/NationalHolidaysView.tsx:853', // ícone Info text-blue-500
  'src/components/SEOContent.tsx:53', // ícone HelpCircle text-blue-500
  'src/components/SEOContent.tsx:636', // ícone ShieldCheck text-blue-500
]);

const ACCENT = {
  white: 'ffffff',
  page: 'f0f4f8',
  'orange-600': 'ea580c',
  'orange-700': 'c2410c',
  'orange-800': '9a3412',
  'sky-100': 'e0f2fe',
  'sky-600': '0284c7',
  'sky-700': '0369a1',
  'amber-600': 'd97706',
  'amber-700': 'b45309',
  'blue-100': 'dbeafe',
  'blue-200': 'bfdbfe',
  'blue-500': '3b82f6',
  'blue-600': '2563eb',
  'blue-700': '1d4ed8',
  'blue-900': '1e3a8a',
  'indigo-100': 'e0e7ff',
  'indigo-200': 'c7d2fe',
  'indigo-500': '6366f1',
  'indigo-600': '4f46e5',
  'red-50': 'fef2f2',
  'red-500': 'ef4444',
  'red-600': 'dc2626',
  'red-700': 'b91c1c',
  'rose-500': 'f43f5e',
  'rose-600': 'e11d48',
  'rose-700': 'be123c',
  'slate-50': 'f8fafc',
  'slate-500': '64748b',
  'slate-600': '475569',
  'slate-900': '0f172a',
};

describe('contraste — accents indigo/azul/laranja e demais matizes', () => {
  it('nenhum fundo médio reprovado com texto claro volta (amber/sky/orange 600, gradientes)', () => {
    for (const file of walk(path.join(ROOT, 'src'))) {
      const rel = path.relative(ROOT, file).split(path.sep).join('/');
      const src = fs.readFileSync(file, 'utf-8');
      expect(src, `${rel}: bg-amber-600/bg-sky-600 com texto branco reprova AA — use o tom 700`).not.toMatch(/bg-(amber|sky)-600/);
      expect(src, `${rel}: gradiente de card from-blue-600 com label blue-100 reprova — use from-blue-700`).not.toContain('bg-gradient-to-br from-blue-600');
      expect(src, `${rel}: gradiente from-indigo-500/from-sky-600/from-orange-600 reprova AA`).not.toMatch(/from-(indigo-500|sky-600|orange-600)/);
      expect(src, `${rel}: hover:bg-blue-500 com texto branco reprova AA`).not.toContain('hover:bg-blue-500');
      expect(src, `${rel}: hover:text-red-500 reprova AA`).not.toContain('hover:text-red-500');
      expect(src, `${rel}: text-indigo-200 sobre indigo-600 reprova — use text-indigo-100`).not.toContain('text-indigo-200');
      expect(src, `${rel}: placeholder claro reprova AA`).not.toMatch(/placeholder:text-(indigo-300|blue-200\/70)/);
      expect(src, `${rel}: text-blue-200/70 reprova AA`).not.toContain('text-blue-200/70');
    }
  });

  it('bg-orange-600 e texto médio 500 restantes são só gráfico/ícone (allowlist)', () => {
    const found: string[] = [];
    for (const file of walk(path.join(ROOT, 'src'))) {
      const rel = path.relative(ROOT, file).split(path.sep).join('/');
      const lines = fs.readFileSync(file, 'utf-8').split('\n');
      lines.forEach((line, i) => {
        if (/bg-orange-600|text-(red|blue|indigo)-500/.test(line)) found.push(`${rel}:${i + 1}`);
      });
    }
    expect(found.length).toBe(ACCENT_GRAPHIC_ALLOWLIST.size);
    for (const loc of found) {
      expect(ACCENT_GRAPHIC_ALLOWLIST.has(loc), `${loc} fora da allowlist — se for texto, escureça um tom`).toBe(true);
    }
    for (const loc of ACCENT_GRAPHIC_ALLOWLIST) {
      expect(found, `allowlist obsoleta: ${loc}`).toContain(loc);
    }
  });

  it('chips do ACCENT_MAP e label do AdUnit usam os tons corrigidos', () => {
    const shared = fs.readFileSync(path.join(ROOT, 'src/components/Shared.tsx'), 'utf-8');
    expect(shared).toContain("active: 'bg-orange-700 text-white border-orange-700");
    expect(shared).toContain("active: 'bg-sky-700 text-white border-sky-700");
    const adUnit = fs.readFileSync(path.join(ROOT, 'src/components/AdUnit.tsx'), 'utf-8');
    expect(adUnit).toContain("'text-blue-200' : 'text-slate-600'");
  });

  it('as razões antes/depois conferem (WCAG)', () => {
    // Antes: falha AA normal.
    expect(contrast(ACCENT.white, ACCENT['orange-600'])).toBeLessThan(4.5);
    expect(contrast(ACCENT.white, ACCENT['sky-600'])).toBeLessThan(4.5);
    expect(contrast(ACCENT.white, ACCENT['amber-600'])).toBeLessThan(4.5);
    expect(contrast(ACCENT['blue-100'], ACCENT['blue-600'])).toBeLessThan(4.5);
    expect(contrast(ACCENT['indigo-100'], ACCENT['indigo-500'])).toBeLessThan(4.5);
    expect(contrast(ACCENT['indigo-200'], ACCENT['indigo-600'])).toBeLessThan(4.5);
    expect(contrast(ACCENT['sky-100'], ACCENT['sky-600'])).toBeLessThan(4.5);
    expect(contrast(ACCENT['red-500'], ACCENT.white)).toBeLessThan(4.5);
    expect(contrast(ACCENT['red-600'], ACCENT['red-50'])).toBeLessThan(4.5);
    expect(contrast(ACCENT['rose-500'], ACCENT.white)).toBeLessThan(4.5);
    expect(contrast(ACCENT['rose-600'], ACCENT['slate-50'])).toBeLessThan(4.5);
    expect(contrast(ACCENT.white, ACCENT['blue-500'])).toBeLessThan(4.5);
    // Depois: passa AA normal.
    expect(contrast(ACCENT.white, ACCENT['orange-700'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(ACCENT.white, ACCENT['sky-700'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(ACCENT.white, ACCENT['amber-700'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(ACCENT['blue-100'], ACCENT['blue-700'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(ACCENT['indigo-100'], ACCENT['indigo-600'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(ACCENT['sky-100'], ACCENT['sky-700'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(ACCENT['red-600'], ACCENT.white)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(ACCENT['red-700'], ACCENT['red-50'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(ACCENT['rose-600'], ACCENT.white)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(ACCENT['rose-700'], ACCENT['slate-50'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(ACCENT.white, ACCENT['blue-700'])).toBeGreaterThanOrEqual(4.5);
    // Badges translúcidos compostos sobre o ponto mais claro do gradiente.
    expect(contrast(ACCENT.white, blend(ACCENT.white, ACCENT['sky-600'], 0.15))).toBeLessThan(4.5);
    expect(contrast(ACCENT.white, blend(ACCENT.white, ACCENT['sky-700'], 0.1))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(ACCENT.white, blend(ACCENT.white, ACCENT['orange-800'], 0.15))).toBeGreaterThanOrEqual(4.5);
    // Placeholder/label sobre o azul-900 da sidebar e sobre o fundo da página.
    expect(contrast(blend(ACCENT['blue-200'], blend(ACCENT.white, ACCENT['blue-900'], 0.1), 0.7), blend(ACCENT.white, ACCENT['blue-900'], 0.1))).toBeLessThan(4.5);
    expect(contrast(ACCENT['blue-200'], blend(ACCENT.white, ACCENT['blue-900'], 0.1))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(ACCENT['slate-500'], ACCENT.page)).toBeLessThan(4.5);
    expect(contrast(ACCENT['slate-600'], ACCENT.page)).toBeGreaterThanOrEqual(4.5);
    // Ícones mantidos: gráfico exige 3:1 (WCAG 1.4.11).
    expect(contrast(ACCENT.white, ACCENT['orange-600'])).toBeGreaterThanOrEqual(3);
    expect(contrast(ACCENT['red-500'], ACCENT.white)).toBeGreaterThanOrEqual(3);
    expect(contrast(ACCENT['blue-500'], ACCENT.white)).toBeGreaterThanOrEqual(3);
    expect(contrast(ACCENT['indigo-500'], ACCENT['slate-900'])).toBeGreaterThanOrEqual(3);
  });
});
