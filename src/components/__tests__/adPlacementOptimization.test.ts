import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const read = (p: string) => fs.readFileSync(p, 'utf-8');

// Otimização de posicionamento dos anúncios (viewability, mesma densidade):
// M1 — in-content logo após o resultado da calculadora (App.tsx);
// M2 — sidebar no topo da barra lateral, antes do menu (Layout.tsx).
// Segue o padrão dos testes existentes do repo (leitura de fonte + asserts
// de conteúdo/ordem), sem tocar em AdUnit.tsx, adSlots.ts ou nos cálculos.

const KNOWN_SLOT_IDS = ['7977197949', '6915836988', '1803111107', '6863866095'] as const;

function countAdUnitUsages(): number {
  let total = 0;
  const walk = (dir: string): void => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === '__tests__') continue;
        walk(full);
      } else if (entry.name.endsWith('.tsx') && entry.name !== 'AdUnit.tsx') {
        total += (read(full).match(/<AdUnit/g) ?? []).length;
      }
    }
  };
  walk('src');
  return total;
}

describe('M1 — in-content logo após o resultado da calculadora (App.tsx)', () => {
  const src = read('src/App.tsx');

  it('o AdUnit in-content fica depois do calcRef e antes da barra de compartilhar', () => {
    const calcRefIdx = src.indexOf('ref={calcRef}');
    const adIdx = src.indexOf('placement="in-content"');
    const shareIdx = src.indexOf('Compartilhar WhatsApp');
    expect(calcRefIdx).toBeGreaterThanOrEqual(0);
    expect(adIdx).toBeGreaterThan(calcRefIdx);
    expect(adIdx).toBeLessThan(shareIdx);
  });

  it('o AdUnit in-content continua antes do SEOContent e é o mesmo elemento', () => {
    const adIdx = src.indexOf('placement="in-content"');
    const seoIdx = src.indexOf('<SEOContent view={view} />');
    expect(adIdx).toBeGreaterThanOrEqual(0);
    expect(seoIdx).toBeGreaterThan(adIdx);
    expect(src).toContain(
      '<AdUnit key={`in-content-${view}`} slotId={ADSENSE_SLOTS.inContent} format="horizontal" placement="in-content" />',
    );
  });
});

describe('M2 — sidebar no topo da barra lateral (Layout.tsx)', () => {
  const src = read('src/components/Layout.tsx');

  it('o AdUnit sidebar fica depois do cabeçalho sticky e antes do <nav> da sidebar', () => {
    const headerIdx = src.indexOf('sticky top-0 z-30');
    const adIdx = src.indexOf('placement="sidebar"');
    // O <nav> da sidebar é o de className flex-1 — há um <nav> anterior
    // (pílulas mobile, no header) que não é o menu da sidebar.
    const sidebarNavIdx = src.indexOf('<nav className={`flex-1');
    expect(headerIdx).toBeGreaterThanOrEqual(0);
    expect(adIdx).toBeGreaterThan(headerIdx);
    expect(adIdx).toBeLessThan(sidebarNavIdx);
  });

  it('o bloco da sidebar mantém gating, desktopOnly e rótulo, sem duplicar', () => {
    expect(src).toContain('!isSidebarCollapsed && isKnownRoute && (');
    expect(src).toContain('desktopOnly');
    expect(src).toContain('label="Publicidade"');
    expect((src.match(/placement="sidebar"/g) ?? []).length).toBe(1);
  });
});

describe('Trava de densidade — mesma quantidade de anúncios, mesmos slots', () => {
  it('o total de usos JSX <AdUnit> em src continua 6', () => {
    expect(countAdUnitUsages()).toBe(6);
  });

  it('a página 404 continua sem anúncios', () => {
    expect(read('src/components/views/NotFoundView.tsx')).not.toContain('<AdUnit');
  });

  it('ADSENSE_SLOTS tem exatamente os 4 IDs conhecidos', () => {
    const slots = read('src/config/adSlots.ts');
    for (const id of KNOWN_SLOT_IDS) expect(slots).toContain(`'${id}'`);
    const ids = [...slots.matchAll(/'(\d{10})'/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(4);
    expect([...new Set(ids)].sort()).toEqual([...KNOWN_SLOT_IDS].sort());
  });
});

describe('Gate intacto — consentimento e lazy loading em AdUnit.tsx', () => {
  it('AdUnit.tsx mantém o early return do consent gate', () => {
    expect(read('src/components/AdUnit.tsx')).toContain(
      'if (!canRender || !advertisingAllowed) return null;',
    );
  });
});
