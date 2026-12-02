import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const toAbsolute = (p) => path.resolve(__dirname, '..', p);

let template = fs.readFileSync(toAbsolute('dist/index.html'), 'utf-8');
const { render } = await import(pathToFileURL(toAbsolute('dist-server/entry-server.js')).href);

const routesToPrerender = [
  '/',
  '/ferias',
  '/decimo-terceiro',
  '/rescisao',
  '/horas-extras',
  '/seguro-desemprego',
  '/fgts',
  '/pis-pasep',
  '/consignado',
  '/portabilidade-consignado',
  '/comparar',
  '/irpf-simulador',
  '/custo-funcionario',
  '/tabela-inss-irrf',
  '/reajuste-salarial',
  '/adicional-noturno-insalubridade',
  '/inss-autonomo-mei',
  '/calendario-trabalhista',
  '/trocar-emprego',
  '/escala-6x1',
  '/juros-compostos',
  '/financiamento-price-sac',
  '/rendimento-poupanca',
  '/simulador-ipva',
  '/dias-entre-datas',
  '/salario-anual',
  '/porcentagem',
  '/juros-simples',
  '/alcool-ou-gasolina',
  '/regra-de-tres',
  '/consumo-energia',
  '/cashback',
  '/calculadora-idade',
  '/melhores-cartoes-credito',
  '/ar-condicionado',
  '/calculadora-imc',
  '/simulador-cdb-lci',
  '/calculadora-desconto',
  '/conversor-juros',
  '/minha-casa-minha-vida',
  '/financiamento-imobiliario',
  '/financiamento-veiculo',
  '/correcao-ipca',
  '/orcamento-pessoal',
  '/reserva-emergencia',
  '/dia-da-semana',
  '/horas-trabalhadas',
  '/salario-por-hora',
  '/vale-refeicao-diario',
  '/lucro-motorista-app',
  '/preco-de-venda',
  '/feriados-nacionais',
  '/pensao-alimenticia',
  '/vista-ou-parcelado',
  '/salario-exterior-home-office',
  '/ganhos-youtube-tiktok',
  '/conversor-moedas',
  '/conversor-medidas',
  '/conversor-texto',
  '/politica-privacidade',
  '/politica-de-cookies',
  '/termos',
  '/sobre',
];

const headBlockRegex = /<!--app-head-start-->[\s\S]*?<!--app-head-end-->/;

// Inline main stylesheet to eliminate render-blocking CSS request on Mobile
const cssLinkMatch = template.match(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/);
if (cssLinkMatch) {
  const cssRelPath = cssLinkMatch[1].replace(/^\//, '');
  const cssFullPath = toAbsolute(`dist/${cssRelPath}`);
  if (fs.existsSync(cssFullPath)) {
    const cssContent = fs.readFileSync(cssFullPath, 'utf-8');
    template = template.replace(cssLinkMatch[0], `<style>${cssContent}</style>`);
  }
}

(async () => {
  console.log('🚀 Starting Native SSR Prerendering...');

  for (const url of routesToPrerender) {
    console.log(`⚡ Prerendering: ${url}`);

    const { html: rawAppHtml, helmet } = render(url);

    // React 19 + react-helmet-async v3 emits <title>, <meta>, and <link> tags at the start of
    // the rendered string when rendering #root rather than the full <html> document.
    // Move them into <head> and replace the fallback tags so every route has exactly one <title>.
    const rootShellIndex = rawAppHtml.indexOf('<div ');
    const hoistedHeadTags = rootShellIndex > 0 ? rawAppHtml.slice(0, rootShellIndex).trim() : '';
    const appHtml = rootShellIndex > 0 ? rawAppHtml.slice(rootShellIndex) : rawAppHtml;

    const helmetHeadTags = helmet
      ? [
          helmet.title?.toString() || '',
          helmet.meta?.toString() || '',
          helmet.link?.toString() || '',
          helmet.script?.toString() || '',
        ]
          .filter(Boolean)
          .join('\n    ')
      : '';

    const headTags = helmetHeadTags || hoistedHeadTags;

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
