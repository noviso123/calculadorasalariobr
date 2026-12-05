import { describe, expect, it } from 'vitest';
import { buildGenericPdfRows, scrapeDomRows } from '../usePdfDownload';
import type { SimulationShareData } from '../../context/SimulationShareContext';
import { formatCurrency } from '../../utils/formatters';

const brl = (v: number): string => formatCurrency(v);

describe('buildGenericPdfRows (I2/M13 — canônicos no PDF genérico)', () => {
  it('retorna [] sem simulação', () => {
    expect(buildGenericPdfRows(null)).toEqual([]);
  });

  it('inclui bruto/INSS/IRRF/líquido antes das rows (caso TaxTables)', () => {
    const sim: SimulationShareData = {
      title: `Tabela INSS e IRRF 2026`,
      gross: 4500,
      inss: 450.35,
      irrf: 0,
      net: 4049.65,
      rows: [['FGTS mensal', brl(360)]],
    };
    expect(buildGenericPdfRows(sim)).toEqual([
      ['Salário Bruto', brl(4500)],
      ['INSS', brl(450.35)],
      ['IRRF', brl(0)],
      ['Salário Líquido', brl(4049.65)],
      ['FGTS mensal', brl(360)],
    ]);
  });

  it('mantém as rows quando não há canônicos', () => {
    const sim: SimulationShareData = {
      title: 'CDB vs LCI',
      rows: [
        ['Valor aplicado', 'R$ 10.000,00 em 12 meses'],
        ['Lucro líquido CDB (IR 20%)', brl(892.0)],
      ],
    };
    expect(buildGenericPdfRows(sim)).toEqual(sim.rows);
  });

  it('não duplica row canônica de mesmo valor, mas mantém valor diferente', () => {
    const sim: SimulationShareData = {
      title: 'Pensão Alimentícia',
      gross: 5000,
      inss: 501.51,
      irrf: 0,
      net: 3000,
      rows: [
        // Rótulo fora da família canônica ("Restante") — fica, mesmo com
        // o mesmo valor do líquido canônico: o rótulo tem sentido próprio
        // no contexto da pensão.
        ['Restante', brl(3000)],
        // Valor diferente do líquido canônico — fica, mesmo com "líquido" no rótulo.
        ['Líquido antes da pensão', brl(4498.49)],
        // Mesmo valor do bruto canônico — sai.
        ['Bruto anual', brl(5000)],
        // 'Contribuição mensal (INSS)' com o mesmo valor do INSS — sai.
        ['Contribuição mensal (INSS)', brl(501.51)],
      ],
    };
    const rows = buildGenericPdfRows(sim);
    expect(rows).toContainEqual(['Salário Bruto', brl(5000)]);
    expect(rows).toContainEqual(['INSS', brl(501.51)]);
    expect(rows).toContainEqual(['Salário Líquido', brl(3000)]);
    expect(rows).toContainEqual(['Restante', brl(3000)]);
    expect(rows).toContainEqual(['Líquido antes da pensão', brl(4498.49)]);
    expect(rows).not.toContainEqual(['Bruto anual', brl(5000)]);
    expect(rows).not.toContainEqual(['Contribuição mensal (INSS)', brl(501.51)]);
  });

  it('mantém "Bruto com adicionais" quando difere do bruto registrado (NightHazard)', () => {
    const sim: SimulationShareData = {
      title: 'Adicional Noturno',
      gross: 4000,
      rows: [
        ['Salário-base', brl(3500)],
        ['Adicionais', brl(500)],
        ['Bruto com adicionais', brl(4000)],
      ],
    };
    // 'Bruto com adicionais' tem o mesmo valor do bruto canônico aqui —
    // a linha canônica o cobre; o salário-base (valor diferente) fica.
    const rows = buildGenericPdfRows(sim);
    expect(rows).toContainEqual(['Salário Bruto', brl(4000)]);
    expect(rows).toContainEqual(['Salário-base', brl(3500)]);
    expect(rows).toContainEqual(['Adicionais', brl(500)]);
    expect(rows).not.toContainEqual(['Bruto com adicionais', brl(4000)]);

    const sim2: SimulationShareData = {
      title: 'Adicional Noturno',
      gross: 3500,
      rows: [
        ['Salário-base', brl(3500)],
        ['Bruto com adicionais', brl(4000)],
      ],
    };
    // Bruto registrado é só a base: o total com adicionais é outro valor
    // e precisa ficar no PDF.
    expect(buildGenericPdfRows(sim2)).toContainEqual(['Bruto com adicionais', brl(4000)]);
  });

  it('retorna [] quando a simulação não tem canônicos nem rows', () => {
    expect(buildGenericPdfRows({ title: 'Vazia', rows: [] })).toEqual([]);
  });
});

describe('scrapeDomRows (I6 — endurecimento do scrape)', () => {
  // DOM falso mínimo: só o que o scrape usa (querySelectorAll, closest,
  // parentElement, querySelector, textContent, value, type).
  type FakeEl = {
    textContent?: string | null;
    parentElement?: FakeEl | null;
    closest: (selector: string) => FakeEl | null;
    querySelector?: (selector: string) => FakeEl | null;
    value?: string;
    type?: string;
  };
  const el = (partial: Partial<FakeEl>): FakeEl => ({
    closest: () => null,
    ...partial,
  });
  const fakeRoot = (labels: FakeEl[], headings: FakeEl[]): unknown => ({
    querySelectorAll: (selector: string) => (selector === 'label' ? labels : headings),
  });

  it('ignora checkbox/radio e o valor "on" (caso gerador de senhas)', () => {
    const checkbox = el({ value: 'on', type: 'checkbox' });
    const radio = el({ value: 'on', type: 'radio' });
    const labels = [
      el({ textContent: 'Letras maiúsculas', parentElement: el({ querySelector: () => checkbox }) }),
      el({ textContent: 'Números', parentElement: el({ querySelector: () => radio }) }),
      el({
        textContent: 'Comprimento da Senha',
        parentElement: el({ querySelector: () => el({ value: '16', type: 'range' }) }),
      }),
    ];
    const rows = scrapeDomRows(fakeRoot(labels, []) as never);
    expect(rows).toEqual([['Comprimento da Senha', '16']]);
  });

  it('ignora elementos sob [data-no-pdf] e deduplica linhas iguais', () => {
    const hiddenInput = el({ value: 'secreto', type: 'text' });
    const labels = [
      el({
        textContent: 'Campo interno',
        closest: () => el({}),
        parentElement: el({ querySelector: () => hiddenInput }),
      }),
      el({
        textContent: 'Salário',
        parentElement: el({ querySelector: () => el({ value: '5000', type: 'number' }) }),
      }),
      el({
        textContent: 'Salário',
        parentElement: el({ querySelector: () => el({ value: '5000', type: 'number' }) }),
      }),
    ];
    const rows = scrapeDomRows(fakeRoot(labels, []) as never);
    expect(rows).toEqual([['Salário', '5000']]);
  });

  it('captura h2/h3 com valor grande e ignora os sem valor', () => {
    const big = el({ textContent: 'R$ 100,00' });
    const headings = [
      el({ textContent: 'Resultado', parentElement: el({ querySelector: () => big }) }),
      el({ textContent: 'Seção vazia', parentElement: el({ querySelector: () => null }) }),
    ];
    expect(scrapeDomRows(fakeRoot([], headings) as never)).toEqual([['Resultado', 'R$ 100,00']]);
  });

  it('retorna [] sem root ou sem nada capturável', () => {
    expect(scrapeDomRows(null)).toEqual([]);
    expect(scrapeDomRows(fakeRoot([], []) as never)).toEqual([]);
  });
});
