// Leva 2 — anúncios, P1-1 (bloqueio registrado) e P2-1 (comentário corrigido).
// P1-1: a mitigação por portal NÃO foi implementada — mover o <ins> preenchido
// recarrega o iframe do criativo (appendChild/insertBefore, que é o que os
// portais do React usam, remove e reinsere o nó; Chrome for Developers,
// "Move DOM Element Without Losing State") e o AdSense proíbe reload
// programático de anúncios. O `moveBefore()` preservaria o estado, mas só
// existe em Chrome/Edge 133+ e Firefox 144+ (Safari não tem) e mover o nó
// por fora do React quebraria a reconciliação. Estes testes travam a
// decisão: nada de portal nos anúncios e o comportamento real documentado.
import { describe, expect, it } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

const ROOT = process.cwd();
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf-8');
const listSrcFiles = (dir: string): string[] =>
  fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    // Exclui __tests__: os próprios testes mencionam os termos proibidos
    // nas asserções e dariam falso positivo no escaneamento.
    if (e.isDirectory() && e.name === '__tests__') return [];
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return listSrcFiles(p);
    return /\.(ts|tsx)$/.test(e.name) ? [p] : [];
  });

const EMPTY_STATE_VIEWS = [
  'src/components/views/SalaryView.tsx',
  'src/components/views/VacationView.tsx',
  'src/components/views/ThirteenthView.tsx',
  'src/components/views/TerminationView.tsx',
  'src/components/views/IrpfView.tsx',
];

describe('Leva 2 — anúncios P1-1: sem portal nos anúncios (decisão travada)', () => {
  it('nenhum createPortal / moveBefore nos anúncios (o <ins> não é reposicionado por portal)', () => {
    for (const file of listSrcFiles('src')) {
      const src = read(file);
      expect(src, file).not.toContain('createPortal');
      expect(src, file).not.toContain('moveBefore');
    }
  });

  it('o AdUnit continua com 1 push por montagem (pushedRef) — sem segundo push artificial', () => {
    const src = read('src/components/AdUnit.tsx');
    expect(src).toContain('pushedRef');
    expect(src).toContain("(window.adsbygoogle = window.adsbygoogle || []).push({})");
  });

  it('a exclusividade mútua estado vazio ↔ M1 continua: no máximo 1 <ins> do slot por vez', () => {
    const app = read('src/App.tsx');
    expect(app).toContain('(!EMPTY_STATE_AD_VIEWS.has(view) || simulation)');
    for (const view of EMPTY_STATE_VIEWS) {
      expect(read(view)).toContain('{!result && (');
    }
  });
});

describe('Leva 2 — anúncios P2-1: comentário descreve o comportamento real', () => {
  it('nenhum comentário afirma que o elemento "muda de lugar"', () => {
    for (const file of ['src/App.tsx', ...EMPTY_STATE_VIEWS]) {
      const src = read(file);
      expect(src, file).not.toContain('muda de lugar');
      expect(src, file).not.toContain('volta ao lugar');
    }
  });

  it('App.tsx documenta desmontagem + remontagem com 2 pushes do slot', () => {
    const app = read('src/App.tsx');
    expect(app).toContain('DESMONTA');
    expect(app).toContain('MONTA do zero');
    expect(app).toContain('2 pushes');
    expect(app).toContain('P1-1');
  });
});
