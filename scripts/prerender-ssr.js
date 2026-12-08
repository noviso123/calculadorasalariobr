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
  '/custo-impressao-3d',
  '/feriados-nacionais',
  '/pensao-alimenticia',
  '/vista-ou-parcelado',
  '/salario-exterior-home-office',
  '/ganhos-youtube-tiktok',
  '/conversor-moedas',
  '/conversor-medidas',
  '/conversor-texto',
  '/calculadora-normal',
  '/como-ganhar-dinheiro-na-internet',
  '/como-ganhar-dinheiro-2027',
  '/como-ganhar-renda-extra',
  '/calculadora-agua',
  '/calculadora-calorias',
  '/gerador-senhas',
  '/consumo-agua',
  '/salario-minimo-2027',
  '/tabela-inss-2027',
  '/salario-liquido-2027',
  '/guia/salario-liquido-2026',
  '/guia/ferias-clt',
  '/guia/decimo-terceiro-2026',
  '/guia/rescisao-clt',
  '/guia/horas-extras-dsr',
  '/guia/jovem-aprendiz',
  '/guia/seguro-desemprego',
  '/guia/irpf-2026',
  '/guia/fgts-saque-aniversario',
  '/guia/pis-pasep-2026',
  '/guia/consignado-clt',
  '/guia/aviso-previo',
  '/guia/plr',
  '/guia/salario-familia',
  '/guia/custo-funcionario-clt',
  '/guia/aposentadoria-2026',
  '/guia/tipos-aposentadoria',
  '/guia/aposentadoria-invalidez',
  '/guia/aposentadoria-pcd',
  '/guia/loas-bpc',
  '/guias',
  '/salario-bruto-reverso',
  '/aposentadoria',
  '/simulador-aposentadoria',
  '/salario-aposentado',
  '/aposentadoria-privada',
  '/consignado-aposentado',
  '/pensao-por-morte',
  '/loas-bpc',
  '/aviso-previo',
  '/salario-minimo',
  '/salario-liquido/2000',
  '/salario-liquido/3000',
  '/salario-liquido/5000',
  '/salario-liquido/10000',
  '/politica-privacidade',
  '/politica-de-cookies',
  '/termos',
  '/sobre',
  '/contato',
];

const headBlockRegex = /<!--app-head-start-->[\s\S]*?<!--app-head-end-->/;

(async () => {
  console.log('🚀 Starting Native SSR Prerendering...');

  for (const url of routesToPrerender) {
    console.log(`⚡ Prerendering: ${url}`);

    const { html: rawAppHtml, helmet } = await render(url);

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

    // react-helmet-async v3 gerencia no cliente apenas tags com data-rh="true".
    // As tags içadas pelo renderToString não trazem o atributo — sem ele, o
    // Helmet do cliente insere tags novas e o documento fica com title, meta,
    // link/canonical e JSON-LD duplicados (SEO 92 nas páginas internas).
    // O helmet.toString() já inclui o atributo; as tags içadas, não — por
    // isso marcamos aqui quando ele está ausente.
    const markHelmetTags = (tags) =>
      tags.includes('data-rh')
        ? tags
        : tags.replace(/<(title|meta|link|script|base|noscript|style)([\s/>])/g, '<$1 data-rh="true"$2');
    const headTags = markHelmetTags(helmetHeadTags || hoistedHeadTags);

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
