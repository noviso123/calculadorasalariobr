import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

// Auditoria massiva 08/12 (P1-1): cada imagem OG referenciada pelo Layout
// existe em public/marketing/ e tem exatamente 1200×630 (summary_large_image).
// W8 F7-4 (revisão 09/12/2026): PNG → WebP q82 (−87%); o parser lê as
// dimensões do cabeçalho WebP (VP8X, VP8 lossy ou VP8L).
function webpSize(file: string): { width: number; height: number } {
  const buf = fs.readFileSync(file);
  expect(buf.subarray(0, 4).toString('latin1')).toBe('RIFF');
  expect(buf.subarray(8, 12).toString('latin1')).toBe('WEBP');
  let off = 12;
  while (off + 8 <= buf.length) {
    const tag = buf.subarray(off, off + 4).toString('latin1');
    const size = buf.readUInt32LE(off + 4);
    const data = off + 8;
    if (tag === 'VP8X') {
      return { width: buf.readUIntLE(data + 4, 3) + 1, height: buf.readUIntLE(data + 7, 3) + 1 };
    }
    if (tag === 'VP8 ') {
      return { width: buf.readUInt16LE(data + 6) & 0x3fff, height: buf.readUInt16LE(data + 8) & 0x3fff };
    }
    if (tag === 'VP8L') {
      const b = buf.readUInt32LE(data + 1);
      return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
    }
    off = data + size + (size % 2);
  }
  throw new Error(`nenhum chunk VP8/VP8X/VP8L em ${file}`);
}

describe('OG images por grupo (Layout)', () => {
  const layout = fs.readFileSync('src/components/Layout.tsx', 'utf-8');
  const urls = [...new Set([...layout.matchAll(/marketing\/([a-z0-9-]+\.webp)/g)].map((m) => m[1]))];

  it('todas as imagens OG referenciadas existem e têm 1200×630', () => {
    expect(urls.length).toBeGreaterThanOrEqual(7);
    for (const file of urls) {
      const full = path.join('public/marketing', file);
      expect(fs.existsSync(full), `imagem OG ausente: ${full}`).toBe(true);
      const { width, height } = webpSize(full);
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
