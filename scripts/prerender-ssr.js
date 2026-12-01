import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const toAbsolute = (p) => path.resolve(__dirname, '..', p);

const template = fs.readFileSync(toAbsolute('dist/index.html'), 'utf-8');
const { render } = await import(pathToFileURL(toAbsolute('dist-server/entry-server.js')).href);

const routesToPrerender = [
  '/',
  '/ferias',
  '/decimo-terceiro',
  '/rescisao',
  '/consignado',
  '/comparar',
  '/irpf-simulador',
  '/politica-privacidade',
  '/termos',
  '/sobre',
];

const headBlockRegex = /<!--app-head-start-->[\s\S]*?<!--app-head-end-->/;

(async () => {
  console.log('🚀 Starting Native SSR Prerendering...');

  for (const url of routesToPrerender) {
    console.log(`⚡ Prerendering: ${url}`);

    const { html: appHtml, helmet } = render(url);

    const headTags = helmet
      ? [
          helmet.title?.toString() || '',
          helmet.meta?.toString() || '',
          helmet.link?.toString() || '',
          helmet.script?.toString() || '',
        ]
          .filter(Boolean)
          .join('\n    ')
      : '';

    let finalHtml = template.replace('<!--app-html-->', appHtml);

    if (headTags && headBlockRegex.test(finalHtml)) {
      finalHtml = finalHtml.replace(headBlockRegex, headTags);
    }

    const filePath = url === '/' ? 'index.html' : `${url.replace(/^\//, '')}/index.html`;
    const fullPath = toAbsolute(`dist/${filePath}`);
    const dirname = path.dirname(fullPath);

    if (!fs.existsSync(dirname)) {
      fs.mkdirSync(dirname, { recursive: true });
    }

    fs.writeFileSync(fullPath, finalHtml);
    console.log(`✅ Generated: ${filePath}`);
  }

  fs.rmSync(toAbsolute('dist-server'), { recursive: true, force: true });
  console.log('✨ SSR Prerendering Complete!');
})();
