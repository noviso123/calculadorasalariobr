// Trava o SEGUNDO método de verificação do Search Console para a
// propriedade nova https://calculadorasalariobr.vercel.app/
// (adendo 09/12/2026): metatag google-site-verification no <head> do
// index.html, junto à metatag do AdSense. O método principal continua
// sendo o arquivo HTML googleece890db623bd239.html — a metatag é só
// proteção para a propriedade nova não perder a verificação no futuro,
// exatamente como aconteceu com a antiga quando o redirect quebrou o
// método único dela. Após o deploy, o agente principal clica em
// VERIFICAR no Search Console para confirmar o segundo método.
// A metatag do AdSense e o arquivo HTML NÃO podem ser removidos.
import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

const ROOT = path.resolve(__dirname, '../../..');
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const VERIFICATION_META =
  '<meta name="google-site-verification" content="sePUhlmU4j9uK_k7qVtgqEvtWiJvunr0kPAjBBdzyBk" />';

describe('Segundo método de verificação (Search Console, propriedade nova)', () => {
  const html = read('index.html');

  it('a metatag google-site-verification está no <head> do index.html', () => {
    expect(html).toContain(VERIFICATION_META);
    expect(html.indexOf(VERIFICATION_META)).toBeLessThan(html.indexOf('</head>'));
    // Exatamente uma metatag de verificação do Google (sem duplicata).
    expect(html.match(/<meta name="google-site-verification"/g)?.length).toBe(1);
  });

  it('a metatag do AdSense continua presente (revisão em andamento)', () => {
    expect(html).toContain(
      '<meta name="google-adsense-account" content="ca-pub-9013233807727287">',
    );
  });

  it('o arquivo HTML de verificação (método principal) continua existindo', () => {
    const file = read('public/googleece890db623bd239.html');
    expect(file.trim()).toBe(
      'google-site-verification: googleece890db623bd239.html',
    );
  });
});
