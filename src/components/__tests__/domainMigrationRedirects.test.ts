// Trava os dois fixes da migração de domínio (adendo 09/12/2026):
//  FIX 1 — public/ads.txt termina com quebra de linha (59 bytes). O AdSense
//  falhou 3x em verificar por ads.txt com o arquivo em 58 bytes sem \n final.
//  FIX 2 — vercel.json: as regras de redirect por host do domínio antigo NÃO
//  se aplicam ao arquivo de verificação do Search Console
//  /googleece890db623bd239.html — NEM à sua forma sem extensão
//  /googleece890db623bd239 (a que o cleanUrls produz com 308). Sem a exceção
//  da forma sem extensão, o arquivo respondia 301 para o domínio novo e o
//  Google deixou de reconhecer a verificação da propriedade antiga (perdida
//  entre 15:35 e 18:37 de 09/12), travando a Mudança de endereço. A exceção
//  é um negative lookahead no source. ATENÇÃO (09/12 17:28 -03):
//  o `source` do vercel.json segue a sintaxe path-to-regexp, NÃO RegExp
//  puro — a Vercel REJEITOU o lookahead com grupo aninhado + `$`
//  (`(?!googleece890db623bd239(\.html)?$)`) no deploy da PR #10
//  ("invalid `source` pattern"). O lookahead válido é o de PREFIXO:
//  `(?!googleece890db623bd239)` — as duas formas do arquivo (com e sem
//  `.html`) começam com o mesmo prefixo, então uma só asserção exclui as
//  duas; não há grupo aninhado nem `$`, e o formato é o mesmo do lookahead
//  antigo (só `.html`), que a Vercel já aceitava no deploy da PR #9.
//  Um rewrite serve o arquivo direto (200) no lugar do 308 do cleanUrls.
//  Comportamento esperado após o deploy:
//   - https://calculadorasalariobr.com.br/googleece890db623bd239.html → 308
//     (cleanUrls, mesmo host) → /googleece890db623bd239 → 200
//     com "google-site-verification: googleece890db623bd239.html"
//   - qualquer outra URL do domínio antigo → 301 para o domínio novo.
//  O comportamento de roteamento da Vercel só pode ser provado ao vivo
//  (curl após o deploy); aqui travamos a configuração e a semântica do regex.
import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

const ROOT = path.resolve(__dirname, '../../..');
const VERIFICATION_FILE = 'googleece890db623bd239.html';
const VERIFICATION_CONTENT = 'google-site-verification: googleece890db623bd239.html';

const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

interface RedirectRule {
  source: string;
  has?: Array<{ type: string; value: string }>;
  destination: string;
  statusCode: number;
}
interface RewriteRule {
  source: string;
  destination: string;
}
interface VercelConfig {
  redirects: RedirectRule[];
  rewrites: RewriteRule[];
}

describe('FIX 1 — ads.txt termina com quebra de linha', () => {
  it('o conteúdo é a linha do AdSense + \\n final (59 bytes)', () => {
    const ads = read('public/ads.txt');
    expect(ads).toBe(
      'google.com, pub-9013233807727287, DIRECT, f08c47fec0942fa0\n',
    );
    expect(Buffer.byteLength(ads, 'utf8')).toBe(59);
    expect(ads.endsWith('\n')).toBe(true);
  });
});

describe('FIX 2 — arquivo de verificação do Search Console fora do 301', () => {
  const vercel = JSON.parse(read('vercel.json')) as VercelConfig;

  it('o arquivo de verificação existe em public/ com o conteúdo exato', () => {
    const file = read(`public/${VERIFICATION_FILE}`);
    expect(file.trim()).toBe(VERIFICATION_CONTENT);
  });

  it('as duas regras de redirect por host excluem o arquivo de verificação', () => {
    const hostRules = vercel.redirects.filter((r) =>
      r.has?.some(
        (h) =>
          h.type === 'host' &&
          (h.value === 'calculadorasalariobr.com.br' ||
            h.value === 'www.calculadorasalariobr.com.br'),
      ),
    );
    expect(hostRules).toHaveLength(2);
    for (const rule of hostRules) {
      expect(rule.statusCode).toBe(301);
      expect(rule.destination).toBe(
        'https://calculadorasalariobr.vercel.app/$1',
      );
      // Negative lookahead de PREFIXO: o source não casa o arquivo de
      // verificação, nem com .html nem sem extensão (forma do cleanUrls) —
      // as duas formas começam com o mesmo prefixo. Sem grupo aninhado
      // nem `$`: a Vercel (path-to-regexp) rejeita `(?!...(\.html)?$)`.
      expect(rule.source).toContain(
        `(?!${VERIFICATION_FILE.replace('.html', '')})`,
      );
    }
  });

  it('o regex do source casa todas as rotas e NÃO casa o arquivo de verificação', () => {
    const hostRules = vercel.redirects.filter((r) =>
      r.has?.some((h) => h.type === 'host'),
    );
    for (const rule of hostRules) {
      const re = new RegExp(`^${rule.source}$`);
      expect('/ferias'.match(re)?.[1]).toBe('ferias');
      expect('/guia/seguro-desemprego'.match(re)?.[1]).toBe(
        'guia/seguro-desemprego',
      );
      expect('/ads.txt'.match(re)?.[1]).toBe('ads.txt');
      expect('/'.match(re)?.[1]).toBe('');
      expect(`/${VERIFICATION_FILE}`.match(re)).toBeNull();
      // A forma sem extensão (que o cleanUrls produz) também não casa.
      expect(`/${VERIFICATION_FILE.replace('.html', '')}`.match(re)).toBeNull();
    }
  });

  it('um rewrite serve o arquivo de verificação direto (antes das regras SPA)', () => {
    const idx = vercel.rewrites.findIndex(
      (r) => r.source === `/${VERIFICATION_FILE}`,
    );
    expect(idx).toBeGreaterThanOrEqual(0);
    expect(vercel.rewrites[idx].destination).toBe(
      `/${VERIFICATION_FILE.replace('.html', '')}`,
    );
    // A regra precisa vir antes do fallback SPA ("/" → /index.html).
    const spaIdx = vercel.rewrites.findIndex(
      (r) => r.source === '/' && r.destination === '/index.html',
    );
    expect(idx).toBeLessThan(spaIdx);
  });

  it('os redirects legados internos continuam intactos', () => {
    const legacy = vercel.redirects.filter((r) => !r.has);
    expect(legacy).toContainEqual(
      expect.objectContaining({
        source: '/salario-liquido',
        destination: '/',
        statusCode: 301,
      }),
    );
    expect(legacy).toContainEqual(
      expect.objectContaining({
        source: '/calculadora-salario',
        destination: '/',
        statusCode: 301,
      }),
    );
  });
});
