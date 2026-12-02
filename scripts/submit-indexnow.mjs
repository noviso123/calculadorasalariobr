/* global console, process, fetch */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const HOST = 'calculadorasalariobr.com.br';
const KEY = 'c41ca7a9e8b24f61a3d5f0e29b8147cd';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_PATH = path.resolve(__dirname, '..', 'public', 'sitemap.xml');

async function main() {
  const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  const urlList = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1].trim()).filter(Boolean);

  if (urlList.length === 0) {
    console.error('No <loc> URLs found in public/sitemap.xml');
    process.exit(1);
  }

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify(payload),
  });

  const text = await res.text();
  console.log(`IndexNow HTTP ${res.status} (${urlList.length} URLs submitted)`);
  if (text) {
    console.log('Response body:', text);
  }

  if (res.status !== 200 && res.status !== 202) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
