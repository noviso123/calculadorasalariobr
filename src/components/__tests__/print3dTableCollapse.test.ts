// Tabela 3D minimizada: top 5 por padrão, botão para ver todos os 200 itens.
// Padrão dos testes de conteúdo existentes: asserções sobre o fonte da view.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';

const src = () => fs.readFileSync('src/components/views/Print3DCostView.tsx', 'utf-8');

describe('Tabela 3D — minimizada com top 5 e botão ver todos', () => {
  it('tabela começa minimizada (estado false) e mostra só os 5 primeiros', () => {
    const s = src();
    expect(s).toContain('const [tableExpanded, setTableExpanded] = useState<boolean>(false)');
    expect(s).toContain('const TABLE_COLLAPSED_ROWS = 5');
    expect(s).toContain('ITEM_PRESETS.slice(0, TABLE_COLLAPSED_ROWS)');
  });

  it('botão mostra "Ver todos os 200 itens" minimizado e "Ver menos" expandido', () => {
    const s = src();
    expect(s).toContain('Ver todos os ${ITEM_PRESETS.length} itens');
    expect(s).toContain('Ver menos — mostrar só os 5 primeiros');
    expect(s).toContain('onClick={() => setTableExpanded((v) => !v)}');
    expect(s).toContain('aria-expanded={tableExpanded}');
  });

  it('o catálogo continua com 200 itens (a mudança é só visual)', () => {
    const catalog = fs.readFileSync('src/data/print3dCatalog.ts', 'utf-8');
    expect(catalog).toContain('PRINT3D_ITEM_PRESETS');
    expect(catalog).not.toContain('slice(0, 5)');
  });
});
