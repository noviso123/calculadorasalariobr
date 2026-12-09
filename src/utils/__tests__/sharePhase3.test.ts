import { describe, expect, it } from 'vitest';
import type { SimulationShareData } from '../../context/SimulationShareContext';
import { formatCurrency } from '../formatters';
import { buildShareMessage } from '../shareMessage';
import { copyTextWithFallback } from '../copyText';
import {
  buildGenericWhatsappMessage,
  createShareClickGuard,
  SHARE_CLICK_DEBOUNCE_MS,
} from '../whatsappShare';
import { CANONICAL_ORIGIN, getCanonicalPageUrl, getShareUrl } from '../siteUrl';

const PAGE_URL = 'https://calculadorasalariobr.vercel.app/salario-liquido';
const DISCLAIMER =
  '_Estimativa informativa sem valor oficial. Confirme com RH, contador ou instituição responsável._';

const rowsSimulation: SimulationShareData = {
  title: 'Salário Líquido',
  gross: 5000,
  inss: 501.51,
  irrf: 0,
  net: 4498.49,
  rows: [['FGTS', formatCurrency(400)]],
};

function genericMessage(input: {
  simulation?: SimulationShareData | null;
  summaryText?: string | null;
  summaryShareUrl?: string | null;
  pageUrl?: string;
}): string {
  return buildGenericWhatsappMessage({
    simulation: input.simulation ?? rowsSimulation,
    summaryText: input.summaryText,
    summaryShareUrl: input.summaryShareUrl,
    pageUrl: input.pageUrl ?? PAGE_URL,
  });
}

describe('Fase 3 (H3) — WhatsApp genérico unificado com o resumo in-view', () => {
  it('(a) com resumo registrado, a mensagem genérica é IDÊNTICA à in-view', () => {
    const summaryText = `Bruto ${formatCurrency(5000)}\nLíquido ${formatCurrency(4498.49)}`;
    const summaryShareUrl = `${CANONICAL_ORIGIN}/salario-liquido`;
    const generic = genericMessage({ summaryText, summaryShareUrl });
    expect(generic).toBe(buildShareMessage(summaryText, summaryShareUrl));
    // Aviso legal e link preservados.
    expect(generic).toContain(DISCLAIMER);
    expect(generic).toContain(`Simule grátis: ${summaryShareUrl}`);
  });

  it('(a) o resumo tem precedência sobre as rows: nenhum valor das rows vaza', () => {
    const summaryText = `Bruto ${formatCurrency(5000)}\nLíquido ${formatCurrency(4498.49)}`;
    const generic = genericMessage({ summaryText, summaryShareUrl: PAGE_URL });
    expect(generic).not.toContain(`• FGTS: ${formatCurrency(400)}`);
    expect(generic).not.toContain('*Salário Líquido*');
  });

  it('(a) sem resumo, a genérica usa as rows (views só-genéricas não quebram)', () => {
    const message = genericMessage({});
    expect(message).toContain(`• Bruto: ${formatCurrency(5000)}`);
    expect(message).toContain(`• Líquido: ${formatCurrency(4498.49)}`);
    expect(message).toContain(`• FGTS: ${formatCurrency(400)}`);
    expect(message).toContain(`Simule grátis: ${PAGE_URL}`);
    expect(message).toContain(DISCLAIMER);
  });

  it('(a) resumo em branco é tratado como ausente (cai para as rows)', () => {
    expect(genericMessage({ summaryText: '   \n  ' })).toContain(`• Bruto: ${formatCurrency(5000)}`);
    expect(genericMessage({ summaryText: '' })).toContain(`• Líquido: ${formatCurrency(4498.49)}`);
  });

  it('(a) sem resumo e sem shareUrl do resumo, usa o pageUrl como link', () => {
    const summaryText = `Líquido ${formatCurrency(4498.49)}`;
    const generic = genericMessage({ summaryText, summaryShareUrl: null });
    expect(generic).toBe(buildShareMessage(summaryText, PAGE_URL));
  });
});

describe('Fase 3 (H4) — copyTextWithFallback: clipboard, fallback e falha', () => {
  it('(b) clipboard OK → "clipboard" (o fallback nem é chamado)', async () => {
    let execCalled = false;
    const outcome = await copyTextWithFallback('resumo', {
      writeToClipboard: async () => {},
      copyViaExecCommand: () => {
        execCalled = true;
        return true;
      },
    });
    expect(outcome).toBe('clipboard');
    expect(execCalled).toBe(false);
  });

  it('(b) clipboard ausente/negado + fallback OK → "fallback"', async () => {
    const outcome = await copyTextWithFallback('resumo', {
      writeToClipboard: async () => {
        throw new Error('clipboard indisponível');
      },
      copyViaExecCommand: () => true,
    });
    expect(outcome).toBe('fallback');
  });

  it('(b) clipboard negado + fallback recusado → "failed" (o chamador mostra o erro)', async () => {
    const outcome = await copyTextWithFallback('resumo', {
      writeToClipboard: async () => {
        throw new Error('negado');
      },
      copyViaExecCommand: () => false,
    });
    expect(outcome).toBe('failed');
  });

  it('(b) fallback que lança exceção também vira "failed", sem propagar', async () => {
    const outcome = await copyTextWithFallback('resumo', {
      writeToClipboard: async () => {
        throw new Error('negado');
      },
      copyViaExecCommand: () => {
        throw new Error('execCommand indisponível');
      },
    });
    expect(outcome).toBe('failed');
  });
});

describe('Fase 3 (M7) — trava de duplo clique no WhatsApp', () => {
  it('(c) dois cliques rápidos → só o primeiro é aceito', () => {
    const guard = createShareClickGuard();
    expect(guard(10000)).toBe(true);
    expect(guard(10000)).toBe(false);
    expect(guard(10500)).toBe(false);
  });

  it('(c) após a janela de 1 s, o clique volta a ser aceito', () => {
    expect(SHARE_CLICK_DEBOUNCE_MS).toBe(1000);
    const guard = createShareClickGuard();
    expect(guard(10000)).toBe(true);
    expect(guard(10999)).toBe(false);
    expect(guard(11000)).toBe(true);
    expect(guard(11000)).toBe(false);
  });

  it('(c) a janela é configurável', () => {
    const guard = createShareClickGuard(500);
    expect(guard(10000)).toBe(true);
    expect(guard(10499)).toBe(false);
    expect(guard(10500)).toBe(true);
  });
});

describe('Fase 3 (M8) — URL canônica no shareUrl', () => {
  it('(d) getShareUrl retorna a origem canônica (não lê window.location)', () => {
    // A função não toca em `window` — em preview/localhost a origem da
    // página não pode vazar para o link compartilhado.
    expect(getShareUrl('/calculadora-imc')).toBe(`${CANONICAL_ORIGIN}/calculadora-imc`);
    expect(getShareUrl('/horas-extras?salario=5000')).toBe(
      `${CANONICAL_ORIGIN}/horas-extras?salario=5000`
    );
  });

  it('(d) getShareUrl normaliza o caminho sem barra inicial', () => {
    expect(getShareUrl('porcentagem')).toBe(`${CANONICAL_ORIGIN}/porcentagem`);
  });

  it('(d) getCanonicalPageUrl usa a origem canônica com o caminho/query atuais', () => {
    const g = globalThis as Record<string, unknown>;
    const prevWindow = g.window;
    try {
      g.window = { location: { pathname: '/gerador-senhas', search: '' } };
      expect(getCanonicalPageUrl()).toBe(`${CANONICAL_ORIGIN}/gerador-senhas`);
      g.window = { location: { pathname: '/horas-extras', search: '?salario=5000' } };
      expect(getCanonicalPageUrl()).toBe(`${CANONICAL_ORIGIN}/horas-extras?salario=5000`);
    } finally {
      if (prevWindow === undefined) delete g.window;
      else g.window = prevWindow;
    }
  });
});

describe('Fase 3 (M9) — fallback neutro sem simulação', () => {
  it('(e) sem simulação, o fallback é neutro (sem a palavra "simulação")', () => {
    const message = buildGenericWhatsappMessage({
      simulation: null,
      pageUrl: `${CANONICAL_ORIGIN}/gerador-senhas`,
    });
    expect(message).toContain('Confira esta ferramenta na Calculadora Salário BR:');
    expect(message).toContain(`${CANONICAL_ORIGIN}/gerador-senhas`);
    expect(message).toContain(DISCLAIMER);
    expect(message).not.toContain('simulação');
    expect(message).not.toContain('Simulação');
    expect(message).not.toContain('• Bruto');
  });

  it('(e) o fallback neutro vale para qualquer ferramenta sem simulação', () => {
    for (const title of ['Calendário Trabalhista', 'Conversor de Texto', 'Como Ganhar Renda Extra']) {
      const message = buildGenericWhatsappMessage({
        simulation: null,
        pageUrl: PAGE_URL,
      });
      expect(message).not.toContain('simulação');
      expect(message).not.toContain(title);
    }
  });
});
