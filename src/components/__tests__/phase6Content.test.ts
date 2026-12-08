import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { calculateIrpfSimulated, calculateThirteenth } from '../../services/taxService';
import { buildIrpfShare } from '../../utils/sharePhase1Misc';
import { ROUTE_GUIDES } from '../../data/routeGuides';
import { POPULAR_LINKS } from '../views/NotFoundView';

const read = (p: string) => fs.readFileSync(p, 'utf-8');

const HIGH_INCOME_INPUT = {
  grossIncome: 60000,
  dependents: 0,
  alimony: 0,
  otherDeductions: 0,
  officialPension: 0,
};

describe('Fase 6 — M22: IRPF mínimo de alta renda não é o valor devido', () => {
  it('a R$ 60 mil/mês o mínimo é R$ 14.400/ano, o IRRF anual já pago é R$ 183.834,60 e o adicional é zero', () => {
    const res = calculateIrpfSimulated(HIGH_INCOME_INPUT);
    expect(res.highIncomeEffectiveRate).toBe(2);
    expect(res.highIncomeMinimumTaxAnnual).toBe(14400);
    // IRRF mensal já retido (Lei 15.270/2025, art. 16-A §3º: deduz-se do mínimo).
    expect(res.taxValue).toBe(15319.55);
    expect(res.taxValue * 12).toBeCloseTo(183834.6, 2);
    expect(res.highIncomeAdditionalTaxAnnual).toBe(0);
  });

  it('o adicional é sempre mínimo − IRRF anual já pago, com piso zero', () => {
    for (const gross of [50001, 60000, 80000, 100000, 150000]) {
      const res = calculateIrpfSimulated({ ...HIGH_INCOME_INPUT, grossIncome: gross });
      const expected = Math.max(
        0,
        Math.round(((res.highIncomeMinimumTaxAnnual ?? 0) - res.taxValue * 12) * 100) / 100,
      );
      expect(res.highIncomeAdditionalTaxAnnual).toBe(expected);
    }
    const high = calculateIrpfSimulated({ ...HIGH_INCOME_INPUT, grossIncome: 100000 });
    expect(high.highIncomeMinimumTaxAnnual).toBe(120000);
    expect(high.highIncomeAdditionalTaxAnnual).toBe(0);
  });

  it('o resumo compartilhado traz o mínimo de referência E o adicional estimado (não só o bruto)', () => {
    const summary = buildIrpfShare(calculateIrpfSimulated(HIGH_INCOME_INPUT)).summaryText;
    // formatCurrency usa espaço inseparável (U+00A0) após "R$" — \s cobre.
    expect(summary).toMatch(/mínimo de referência R\$\s+14\.400,00\/ano/);
    expect(summary).toMatch(/adicional estimado no ajuste anual: R\$\s+0,00\/ano/);
    expect(summary).not.toMatch(/14\.400,00\/ano no ajuste anual/);
  });

  it('a view reescreve o texto: sem "no ajuste anual" para o bruto; exibe o adicional', () => {
    const src = read('src/components/views/IrpfView.tsx');
    expect(src).not.toContain('/ano no ajuste anual');
    expect(src).toContain('adicional estimado no ajuste anual');
    expect(src).toContain('highIncomeAdditionalTaxAnnual');
    expect(src).toContain('art. 16-A, §3º');
  });
});

describe('Fase 6 — M23: sem valores de 2026 fixos em textos com ano ativo', () => {
  it('MinimumWageView usa a constante ativa (h1 e parágrafo)', () => {
    const src = read('src/components/views/MinimumWageView.tsx');
    expect(src).toContain('Salário mínimo {ACTIVE_YEAR}: {formatCurrency(MINIMUM_WAGE)}');
    expect(src).not.toContain('formatCurrency(MINIMUM_WAGE_2026)}, fixado pelo');
    // A tabela de histórico 2026 × 2027 continua com os valores explícitos por ano (legítimo).
    expect(src).toContain('formatCurrency(MINIMUM_WAGE_2026)');
    expect(src).toContain('formatCurrency(MINIMUM_WAGE_2027)');
  });

  it('SEOContent usa as constantes ativas no FAQ de parâmetros vigentes', () => {
    const src = read('src/components/SEOContent.tsx');
    expect(src).toContain('Salário Mínimo de ${formatCurrency(MINIMUM_WAGE)}');
    expect(src).toContain('teto INSS de ${formatCurrency(INSS_CEILING)}');
    expect(src).not.toContain('Salário Mínimo de R$ 1.621,00');
    expect(src).not.toContain('teto INSS de R$ 8.475,55');
  });

  it('AboutView usa as constantes ativas', () => {
    const src = read('src/components/views/AboutView.tsx');
    expect(src).toContain('formatCurrency(MINIMUM_WAGE)');
    expect(src).toContain('formatCurrency(INSS_CEILING)');
    expect(src).not.toContain('R$ 1.621,00');
    expect(src).not.toContain('R$ 8.475,55');
  });
});

describe('Fase 6 — M24: títulos das 10 views usam o ano ativo', () => {
  const VIEWS: [string, string][] = [
    ['CalorieMacrosView', 'Calculadora de Calorias e Macronutrientes (TMB / TDEE) ${ACTIVE_YEAR}'],
    ['CurrencyConverterView', 'Conversor de Moedas ${ACTIVE_YEAR}: Dólar, Euro, Libra e Bitcoin'],
    ['ExtraIncomeView', 'Como Ganhar Renda Extra ${ACTIVE_YEAR}: Ideias e Simulador de Meta'],
    ['MakeMoneyOnlineView', 'Como Ganhar Dinheiro na Internet ${ACTIVE_YEAR}: Guia e Simulador'],
    ['PasswordGeneratorView', 'Gerador de Senhas Seguras e Fortes Online ${ACTIVE_YEAR}'],
    ['StandardCalculatorView', 'Calculadora Online Normal e Científica com Histórico ${ACTIVE_YEAR}'],
    ['TextCaseConverterView', 'Conversor de Texto: Maiúsculas, Minúsculas e Título ${ACTIVE_YEAR}'],
    ['UnitConverterView', 'Conversor de Medidas ${ACTIVE_YEAR}: Peso, Comprimento e Volume'],
    ['WaterBillView', 'Calculadora de Conta de Água ${ACTIVE_YEAR} | Consumo em m³'],
    ['WaterIntakeView', 'Calculadora de Água Diária ${ACTIVE_YEAR}: Litros Ideais por Dia'],
  ];

  it.each(VIEWS)('%s: <title> e nome do Schema sem "2026" fixo', (view, title) => {
    const src = read(`src/components/views/${view}.tsx`);
    expect(src).toContain(`<title>{\`${title}\`}</title>`);
    expect(src).toContain(`name: \`${title}\``);
    const titleLine = src.match(/<title>[\s\S]*?<\/title>/)?.[0] ?? '';
    expect(titleLine).not.toContain('2026');
  });
});

describe('Fase 6 — M25/F5-B1/F5-B2/F5-B3/F5-B4: conteúdo', () => {
  it('M25: o calendário do 13º ressalva o fim de semana/feriado no prazo de 20/12', () => {
    const src = read('src/components/views/Calendar2027View.tsx');
    expect(src).toContain('2ª Parcela do 13º Salário');
    expect(src).toContain('se cair em fim de semana ou feriado, antecipar para o dia útil anterior');
  });

  it('F5-B1 — FALSO ALARME: o guia do 13º já alinha o split com a calculadora (1ª R$ 2.083,33 / 2ª R$ 1.694,74)', () => {
    // A auditoria afirmou que a calculadora arredonda a 1ª parcela para cima
    // (R$ 2.083,34), mas o motor divide o valor bruto NÃO arredondado:
    // (5000/12×10)/2 = 2083,333… → R$ 2.083,33. O guia estava certo; nada
    // foi alterado em guideArticles.ts — este teste trava o alinhamento.
    const res = calculateThirteenth({
      grossSalary: 5000,
      monthsWorked: 10,
      includeDependents: false,
      dependents: 0,
      includeExtras: false,
      extras: { workload: 220, hours50: 0, hours100: 0, hoursNight: 0, hoursStandby: 0, hoursInterjornada: 0, includeDsr: false, applyNightHourReduction: true },
      includeConsigned: false,
      consigned: { monthlyInstallment: 0, outstandingBalance: 0, hasFgtsWarranty: false, fgtsBalance: 0 },
    });
    expect(res.parcel1.value).toBe(2083.33);
    expect(res.parcel2.value).toBe(1694.74);
    expect(res.totalNet).toBe(3778.07);
    const guide = read('src/data/guideArticles.ts');
    expect(guide).toContain('R$ 2.083,33');
    expect(guide).toContain('R$ 1.694,74');
    expect(guide).not.toContain('R$ 2.083,34');
    expect(guide).not.toContain('R$ 1.694,73');
  });

  it('F5-B2: a faixa do ar-condicionado fecha com a tarifa citada (216 × R$ 0,80 = R$ 172,80)', () => {
    const guides = read('src/data/routeGuides.ts');
    expect(guides).toContain('custa entre R$ 115 e R$ 173 na conta de luz');
    expect(guides).not.toContain('custa entre R$ 115 e R$ 185');
    expect(216 * 0.8).toBeCloseTo(172.8, 2);
  });

  it('F5-B3: o artigo de IRPF não sugere a mecânica mensal no ajuste anual', () => {
    const src = read('src/components/SEOContent.tsx');
    expect(src).toContain('redutor próprio de até R$ 2.694,15');
    expect(src).not.toContain('(R$ 60 mil/ano)');
  });

  it('F5-B4: rodapé e Sobre contam 76 calculadoras/conversores/ferramentas e citam os 5 guias à parte', () => {
    const layout = read('src/components/Layout.tsx');
    const about = read('src/components/views/AboutView.tsx');
    expect(layout).toContain('{TOTAL_CALCULADORAS} calculadoras, conversores e ferramentas');
    expect(layout).toContain('além de {TOTAL_GUIAS} guias práticos');
    expect(about).toContain('{TOTAL_CALCULADORAS} calculadoras, conversores e ferramentas');
    expect(about).toContain('além de {TOTAL_GUIAS} guias');
    expect(layout).not.toContain('calculadoras, conversores e guias trabalhistas');
    expect(about).not.toContain('calculadoras, conversores e guias gratuitos');
    expect(about).not.toContain('calculadoras, conversores e guias organizados');
  });
});

describe('Fase 6 — M20: labels associadas em todas as views', () => {
  const viewFiles = fs
    .readdirSync('src/components/views')
    .filter((f) => f.endsWith('.tsx'))
    .sort();

  // Fim de uma tag JSX que começa em `start` (o '<'): o '>' que fecha a
  // tag, ignorando '>' dentro de {expressões} (ex.: onChange={(e) => ...})
  // e dentro de aspas — o regex simples `[^>]*` quebra nesses casos.
  const tagEnd = (src: string, start: number): number => {
    let depth = 0;
    let quote: string | null = null;
    let i = start + 1;
    while (i < src.length) {
      const c = src[i];
      if (quote) {
        if (c === '\\') {
          i += 2;
          continue;
        }
        if (c === quote) quote = null;
      } else if (c === '"' || c === "'" || c === '`') quote = c;
      else if (c === '{') depth += 1;
      else if (c === '}') depth -= 1;
      else if (c === '>' && depth === 0) return i + 1;
      i += 1;
    }
    throw new Error(`tag sem fechamento em ${start}`);
  };

  const labelRanges = (src: string) => {
    const ranges: { start: number; end: number; htmlFor: string | null }[] = [];
    let from = 0;
    for (;;) {
      const start = src.indexOf('<label', from);
      if (start === -1) break;
      const openEnd = tagEnd(src, start);
      const close = src.indexOf('</label>', openEnd);
      if (close === -1) break;
      const open = src.slice(start, openEnd);
      ranges.push({
        start,
        end: close + '</label>'.length,
        htmlFor: open.match(/htmlFor="([^"]+)"/)?.[1] ?? null,
      });
      from = close + '</label>'.length;
    }
    return ranges;
  };

  const controlTags = (src: string) => {
    const tags: { tag: string; pos: number; name: string }[] = [];
    let from = 0;
    for (;;) {
      const m = /<(input|select|textarea)\b/.exec(src.slice(from));
      if (!m) break;
      const start = from + m.index;
      const end = tagEnd(src, start);
      tags.push({ tag: src.slice(start, end), pos: start, name: m[1] });
      from = end;
    }
    return tags;
  };

  it('nenhum <label> solto sem htmlFor e nenhum controle sem nome acessível', () => {
    expect(viewFiles.length).toBeGreaterThan(80);
    for (const file of viewFiles) {
      const src = read(`src/components/views/${file}`);
      const labels = labelRanges(src);
      const ids = new Set([...src.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
      // (a) todo label: ou envolve o controle, ou tem htmlFor com alvo existente.
      for (const label of labels) {
        const inner = src.slice(label.start, label.end);
        if (/<(input|select|textarea)\b/.test(inner)) continue;
        expect(label.htmlFor, `${file}: <label> sem htmlFor e sem envolver o controle`).not.toBeNull();
        expect(ids.has(label.htmlFor as string), `${file}: htmlFor="${label.htmlFor}" sem id correspondente`).toBe(true);
      }
      // (b) todo controle: dentro de <label>, ou com id referenciado, ou com aria-label.
      const referenced = new Set(labels.map((l) => l.htmlFor).filter(Boolean) as string[]);
      for (const { tag, pos, name } of controlTags(src)) {
        const wrapped = labels.some((l) => pos > l.start && pos < l.end);
        if (wrapped) continue;
        if (/aria-label=/.test(tag)) continue;
        const id = tag.match(/ id="([^"]+)"/)?.[1];
        expect(
          id !== undefined && referenced.has(id),
          `${file}:${src.slice(0, pos).split('\n').length}: <${name}> sem label associada (id="${id ?? ''}")`,
        ).toBe(true);
      }
    }
  });
});

describe('Fase 6 — M21: FAQs das 3 sazonais 2027', () => {
  it.each(['salario-minimo-2027', 'tabela-inss-2027', 'salario-liquido-2027'] as const)(
    '%s tem entrada em ROUTE_GUIDES com 3–5 FAQs',
    (key) => {
      const guide = ROUTE_GUIDES[key];
      expect(guide).toBeDefined();
      expect(guide.faqs.length).toBeGreaterThanOrEqual(3);
      expect(guide.faqs.length).toBeLessThanOrEqual(5);
      for (const faq of guide.faqs) {
        expect(faq.q.trim().length).toBeGreaterThan(10);
        expect(faq.a.trim().length).toBeGreaterThan(40);
      }
      expect(guide.title).toContain('2027');
      expect(guide.summary).toMatch(/projeção|Projeção/);
    },
  );

  it('as FAQs citam os valores de 2027 verificados no registro/motor', () => {
    expect(ROUTE_GUIDES['salario-minimo-2027'].faqs.map((f) => f.a).join(' ')).toContain('R$ 1.741,00');
    expect(ROUTE_GUIDES['tabela-inss-2027'].faqs.map((f) => f.a).join(' ')).toContain('R$ 8.933,23');
    expect(ROUTE_GUIDES['salario-liquido-2027'].faqs.map((f) => f.a).join(' ')).toContain('R$ 2.756,11');
  });

  it('/aposentadoria, /cashback e /porcentagem já tinham FAQ — não eram problema (falso alarme parcial)', () => {
    expect(ROUTE_GUIDES['aposentadoria'].faqs.length).toBeGreaterThanOrEqual(3);
    expect(ROUTE_GUIDES['cashback'].faqs.length).toBeGreaterThanOrEqual(3);
    expect(ROUTE_GUIDES['porcentagem'].faqs.length).toBeGreaterThanOrEqual(3);
  });
});

describe('Fase 6 — F4-B1/B2/B3: navegação', () => {
  it('F4-B1: public/404.html tem exatamente os mesmos destinos que o NotFoundView', () => {
    const html = read('public/404.html');
    const nav = html.match(/<nav class="links"[\s\S]*?<\/nav>/)?.[0] ?? '';
    const htmlHrefs = [...nav.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    const viewHrefs = POPULAR_LINKS.map((l) => l.to);
    expect(htmlHrefs).toEqual(viewHrefs);
    // Rótulos iguais após normalizar o ano (a view usa ${ACTIVE_YEAR}) e entidades HTML.
    const htmlLabels = [...nav.matchAll(/<a href="[^"]+">([^<]+)<\/a>/g)]
      .map((m) => m[1].replace(/&amp;/g, '&').replace(/\s*\d{4}\s*$/, '').trim());
    const viewLabels = POPULAR_LINKS.map((l) =>
      l.label.replace(/\s*\d{4}\s*$/, '').trim(),
    );
    expect(htmlLabels).toEqual(viewLabels);
  });

  it('F4-B2: o modo manutenção é lido de variável de ambiente, não fixo em false', () => {
    const src = read('src/App.tsx');
    expect(src).toContain("import.meta.env.VITE_MAINTENANCE_MODE === 'true'");
    expect(src).not.toContain('const isMaintenance = false');
  });

  it('F4-B3: o contato monta o mailto com assunto e corpo; formulário com labels associadas', () => {
    const src = read('src/components/views/ContactView.tsx');
    expect(src).toContain('mailto:${CONTACT_EMAIL}');
    expect(src).toContain('subject=${encodeURIComponent');
    expect(src).toContain('body=${encodeURIComponent');
    expect(src).toContain('Solicitação LGPD — direitos (Art. 18)');
    expect(src).toContain('htmlFor="contact-subject"');
    expect(src).toContain('id="contact-subject"');
    expect(src).toContain('htmlFor="contact-message"');
    expect(src).toContain('id="contact-message"');
    expect(src).not.toContain('Não utilizamos formulário no site');
  });
});

describe('Fase 6 — M23: checklist da virada 2026→2027', () => {
  it('os 3 arquivos de M23 usam as constantes ativas e entram no checklist (ver RELATORIO da fase)', () => {
    // Trava de regressão: se qualquer um voltar a citar o valor de 2026
    // junto do ano ativo, a virada quebra em 01/01/2027.
    expect(read('src/components/views/MinimumWageView.tsx')).not.toContain(
      'Salário mínimo {ACTIVE_YEAR}: {formatCurrency(MINIMUM_WAGE_2026)}',
    );
    expect(read('src/components/SEOContent.tsx')).not.toContain('Salário Mínimo de R$ 1.621,00');
    expect(read('src/components/views/AboutView.tsx')).not.toContain('Salário mínimo oficial de R$ 1.621,00');
  });
});

describe('Auditoria massiva 08/12 — FAQs dos 11 guias (P1-2)', () => {
  it('todo guia tem 3–5 FAQs próprias redigidas a partir do guia', async () => {
    const { GUIDE_ARTICLES } = await import('../../data/guideArticles');
    const slugs = Object.keys(GUIDE_ARTICLES);
    expect(slugs.length).toBe(11);
    for (const slug of slugs) {
      const faqs = GUIDE_ARTICLES[slug as keyof typeof GUIDE_ARTICLES].faqs ?? [];
      expect(faqs.length, `${slug}: faqs`).toBeGreaterThanOrEqual(3);
      expect(faqs.length, `${slug}: faqs`).toBeLessThanOrEqual(5);
      for (const faq of faqs) {
        expect(faq.q.trim().length, `${slug}: pergunta curta`).toBeGreaterThan(10);
        expect(faq.a.trim().length, `${slug}: resposta curta`).toBeGreaterThan(40);
      }
    }
  });
});
