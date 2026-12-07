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

  it('o cartão decorativo da sidebar vive dentro do AdUnit, não no Layout (colapso gracioso)', () => {
    // Revisão final 07/12: o cartão bg-white/5 ficava no Layout fora do
    // AdUnit; quando o slot ficava "unfilled", a regra :has() escondia só
    // o AdUnit e sobrava uma faixa branca vazia (~42px) no topo da sidebar.
    // O cartão agora é o próprio wrapper do AdUnit (ramo sidebar), então
    // o :has(unfilled) esconde o cartão junto.
    const adUnit = read('src/components/AdUnit.tsx');
    expect(adUnit).toContain("isSidebar ? 'my-2 bg-white/5 p-3 rounded-2xl border border-white/10 backdrop-blur-md'");
    expect(src).not.toContain('bg-white/5 p-3 rounded-2xl border border-white/10 backdrop-blur-md');
  });
});

describe('Estado vazio — anúncio na área de resultado (5 calculadoras)', () => {
  const salary = read('src/components/views/SalaryView.tsx');
  const app = read('src/App.tsx');

  // Views com o padrão idêntico (resultado nulo antes da simulação,
  // layout de duas colunas, simulação registrada ⟺ resultado existe):
  // home, férias, 13º, rescisão e IRPF. O mesmo AdUnit in-content
  // ocupa a área vazia; o M1 é suprimido sem simulação nessas views.
  const EMPTY_STATE_VIEWS: Array<{ view: string; file: string; key: string }> = [
    { view: 'salary', file: 'src/components/views/SalaryView.tsx', key: 'in-content-empty-salary' },
    { view: 'vacation', file: 'src/components/views/VacationView.tsx', key: 'in-content-empty-vacation' },
    { view: 'thirteenth', file: 'src/components/views/ThirteenthView.tsx', key: 'in-content-empty-thirteenth' },
    { view: 'termination', file: 'src/components/views/TerminationView.tsx', key: 'in-content-empty-termination' },
    { view: 'irpf', file: 'src/components/views/IrpfView.tsx', key: 'in-content-empty-irpf' },
  ];

  it.each(EMPTY_STATE_VIEWS)(
    'a view $view renderiza o AdUnit in-content na área de resultado só quando não há resultado',
    ({ file, key }) => {
      const src = read(file);
      // A área de resultado é a section lg:w-7/12; o anúncio fica dentro
      // dela, antes do bloco do resultado — e some quando o resultado
      // existe (o resultado ocupa o lugar).
      const sectionIdx = src.indexOf('<section className="w-full lg:w-7/12');
      const adIdx = src.indexOf(`key="${key}"`);
      const resultIdx = src.indexOf('{result &&');
      expect(sectionIdx).toBeGreaterThanOrEqual(0);
      expect(adIdx).toBeGreaterThan(sectionIdx);
      expect(adIdx).toBeLessThan(resultIdx);
      expect(src).toContain('{!result && (');
      expect(src).toContain('slotId={ADSENSE_SLOTS.inContent}');
      expect(src).toContain('format="horizontal"');
      expect(src).toContain('placement="in-content"');
    },
  );

  it('o anúncio de estado vazio usa o mesmo slot inContent do M1 (nada de slot novo)', () => {
    expect(salary).toContain('format="horizontal"');
    expect(salary).toContain('placement="in-content"');
    // Usos do slot inContent no src: o M1 (App.tsx) + 1 por view com
    // estado vazio — nunca visíveis ao mesmo tempo (o gate abaixo).
    let inContentUses = 0;
    const walk = (dir: string): void => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (entry.name === '__tests__') continue;
          walk(full);
        } else if (entry.name.endsWith('.tsx')) {
          inContentUses += (read(full).match(/slotId=\{ADSENSE_SLOTS\.inContent\}/g) ?? []).length;
        }
      }
    };
    walk('src');
    expect(inContentUses).toBe(1 + EMPTY_STATE_VIEWS.length);
  });

  it('o M1 é suprimido nas views com estado vazio sem simulação (o estado vazio ocupa o lugar)', () => {
    for (const { view } of EMPTY_STATE_VIEWS) {
      expect(app).toContain(`'${view}'`);
    }
    expect(app).toContain('(!EMPTY_STATE_AD_VIEWS.has(view) || simulation) && (');
    // O M1 continua existindo (mesmo elemento, mesma key/slot/formato).
    expect(app).toContain(
      '<AdUnit key={`in-content-${view}`} slotId={ADSENSE_SLOTS.inContent} format="horizontal" placement="in-content" />',
    );
  });

  it('o anúncio de estado vazio não pode cair no PDF nem no WhatsApp', () => {
    // O botão "Baixar PDF" só existe com simulação registrada (App.tsx)
    // e o anúncio de estado vazio só existe sem resultado — e a view só
    // registra a simulação quando há resultado (SalaryView). Os dois
    // estados nunca coexistem; o WhatsApp lê as rows da simulação, não o
    // DOM. Aqui trava-se a guarda do lado da view:
    expect(salary).toContain('{!result && (');
    const useEffectIdx = salary.indexOf('registerSimulation({');
    const clearIdx = salary.indexOf('clearSimulation();');
    expect(useEffectIdx).toBeGreaterThanOrEqual(0);
    expect(clearIdx).toBeGreaterThanOrEqual(0);
    // Sem resultado, a view limpa a simulação (nada para PDF/WhatsApp).
    expect(salary).toContain('if (!result) {');
  });
});

describe('Trava de densidade — mesma quantidade de anúncios, mesmos slots', () => {
  it('o total de usos JSX <AdUnit> em src é 11 (6 base + 5 reposicionamentos)', () => {
    // Os 5 usos extras são os anúncios de estado vazio (home, férias,
    // 13º, rescisão, IRPF): cada um é o MESMO elemento inContent do M1,
    // só muda de lugar conforme o estado (sem resultado ele fica na área
    // de resultado; com resultado, o M1 volta ao lugar após o resultado).
    // Nunca há 2 <ins> do mesmo slot visíveis ao mesmo tempo — a trava é
    // o gate do teste anterior. A densidade VISÍVEL por página não muda:
    // calculadoras seguem 4 desktop / 3 mobile.
    expect(countAdUnitUsages()).toBe(11);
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
