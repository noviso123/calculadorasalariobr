import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

// Auditoria massiva 08/12 (P1-1): cada imagem OG referenciada pelo Layout
// existe em public/marketing/ e tem exatamente 1200×630 (summary_large_image).
function pngSize(file: string): { width: number; height: number } {
  const buf = fs.readFileSync(file);
  expect(buf.subarray(1, 4).toString('latin1')).toBe('PNG');
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

describe('OG images por grupo (Layout)', () => {
  const layout = fs.readFileSync('src/components/Layout.tsx', 'utf-8');
  const urls = [...new Set([...layout.matchAll(/marketing\/([a-z0-9-]+\.png)/g)].map((m) => m[1]))];

  it('todas as imagens OG referenciadas existem e têm 1200×630', () => {
    expect(urls.length).toBeGreaterThanOrEqual(7);
    for (const file of urls) {
      const full = path.join('public/marketing', file);
      expect(fs.existsSync(full), `imagem OG ausente: ${full}`).toBe(true);
      const { width, height } = pngSize(full);
      expect({ width, height }, `${file}: dimensões`).toEqual({ width: 1200, height: 630 });
    }
  });

  it('o Layout declara as dimensões 1200×630 nas meta tags', () => {
    expect(layout).toContain('<meta property="og:image:width" content="1200" />');
    expect(layout).toContain('<meta property="og:image:height" content="630" />');
  });

  it('o mapa por grupo cobre todos os grupos do menu + institucional', () => {
    for (const group of [
      'clt', 'benefits', 'business', 'credit', 'investments', 'converters',
      'math', 'daily', 'veiculos', 'dates', 'saude', 'guides', 'guias', 'institutional',
    ]) {
      expect(layout).toContain(`  ${group}: {`);
    }
  });
});
