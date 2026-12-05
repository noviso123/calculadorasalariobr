/**
 * Validação estrutural do JSON-LD no build (P2 — higiene/SEO técnico).
 *
 * Percorre todos os HTMLs pré-renderizados em dist/ e garante que:
 *  1. todo bloco <script type="application/ld+json"> faz parse como JSON;
 *  2. todo bloco é um objeto (ou array de objetos) com @type presente;
 *  3. todo valor de @type (inclusive aninhado) pertence aos tipos usados pelo portal;
 *  4. todo bloco de nível superior declara @context https://schema.org.
 *
 * Não substitui o Rich Results Test oficial (sem navegador/API pública
 * disponível neste ambiente): valida estrutura, não elegibilidade no Google.
 *
 * Uso: node scripts/validate-jsonld.mjs [distDir]
 * Saída: erro (exit 1) com o arquivo/bloco problemático, ou resumo OK.
 */
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.argv[2] ?? 'dist');

// Tipos @type efetivamente emitidos pelo portal (Layout, Schema e views).
const KNOWN_TYPES = new Set([
  'WebApplication',
  'SoftwareApplication',
  'WebSite',
  'WebPage',
  'Organization',
  'Person',
  'EducationalOrganization',
  'BreadcrumbList',
  'ListItem',
  'FAQPage',
  'Question',
  'Answer',
  'Article',
  'Offer',
  'ItemList',
]);

const SCRIPT_RE = /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g;

function collectHtmlFiles(dir) {
  // Apenas os HTMLs de rota pré-renderizados (index.html); arquivos
  // estáticos como 404.html e o de verificação do Google não têm JSON-LD.
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectHtmlFiles(full));
    else if (entry.isFile() && entry.name === 'index.html') out.push(full);
  }
  return out.sort();
}

function collectTypes(node, acc) {
  if (Array.isArray(node)) {
    for (const item of node) collectTypes(item, acc);
    return;
  }
  if (node && typeof node === 'object') {
    if (typeof node['@type'] === 'string') acc.push(node['@type']);
    else if (Array.isArray(node['@type'])) acc.push(...node['@type']);
    for (const value of Object.values(node)) collectTypes(value, acc);
  }
}

function validateBlock(raw, file, index) {
  const where = `${file} [bloco ${index + 1}]`;
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(`${where}: JSON inválido`, { cause: err });
  }
  const blocks = Array.isArray(parsed) ? parsed : [parsed];
  for (const block of blocks) {
    if (!block || typeof block !== 'object' || Array.isArray(block)) {
      throw new Error(`${where}: bloco JSON-LD deve ser um objeto`);
    }
    if (block['@context'] !== 'https://schema.org') {
      throw new Error(`${where}: @context ausente ou diferente de https://schema.org`);
    }
    const types = [];
    collectTypes(block, types);
    if (types.length === 0) {
      throw new Error(`${where}: nenhum @type encontrado`);
    }
    for (const type of types) {
      if (!KNOWN_TYPES.has(type)) {
        throw new Error(`${where}: @type inesperado "${type}"`);
      }
    }
  }
  return blocks.length;
}

const files = collectHtmlFiles(distDir);
if (files.length === 0) {
  throw new Error(`Nenhum HTML encontrado em ${distDir} — rode o prerender antes.`);
}

let totalBlocks = 0;
let totalTypes = 0;
const seenTypes = new Set();
for (const file of files) {
  const html = fs.readFileSync(file, 'utf-8');
  const matches = [...html.matchAll(SCRIPT_RE)];
  if (matches.length === 0) {
    throw new Error(`${file}: nenhum bloco JSON-LD encontrado`);
  }
  for (const [index, match] of matches.entries()) {
    const parsed = JSON.parse(match[1]);
    const blocks = Array.isArray(parsed) ? parsed : [parsed];
    for (const block of blocks) {
      const types = [];
      collectTypes(block, types);
      for (const t of types) seenTypes.add(t);
      totalTypes += types.length;
    }
    validateBlock(match[1], file, index);
    totalBlocks += 1;
  }
}

console.log(
  `JSON-LD OK: ${totalBlocks} blocos em ${files.length} HTMLs, ` +
    `${totalTypes} @type(s) — tipos: ${[...seenTypes].sort().join(', ')}`
);
