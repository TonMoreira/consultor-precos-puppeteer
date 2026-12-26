const puppeteer = require('puppeteer');
const config = require('./config');
const defaultProducts = require('./produtos');
const stores = require('./stores');
const { exportToExcel } = require('./exporter');
const { deduplicateItems, delay, slugifyFileName } = require('./utils');

function getProductsToSearch() {
  const cliArgs = process.argv.slice(2).filter((arg) => arg !== '--visible');
  if (cliArgs.length > 0) {
    return [cliArgs.join(' ').trim()];
  }
  return defaultProducts.map((p) => p.trim()).filter(Boolean);
}

async function main() {
  const products = getProductsToSearch();

  if (products.length === 0) {
    console.error('Nenhum produto informado. Adicione itens em src/produtos.js ou passe via terminal.');
    process.exitCode = 1;
    return;
  }

  console.log('\nConsultor de Preços — Puppeteer');
  console.log(`Produtos: ${products.join(' | ')}`);
  console.log(`Lojas: ${stores.map((s) => s.name).join(', ')}\n`);

  const browser = await puppeteer.launch({
    headless: config.headless,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const allResults = [];
  const timestamp = new Date().toLocaleString('pt-BR');

  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(config.timeoutMs);
    await page.setUserAgent(config.userAgent);
    await page.setViewport(config.viewport);

    for (const product of products) {
      console.log(`>>> Buscando: "${product}"`);

      for (const store of stores) {
        try {
          const items = await store.search(page, product, config.maxResultsPerStore);
          const enriched = items.map((item) => ({
            ...item,
            produtoBuscado: product,
            consultadoEm: timestamp,
          }));

          allResults.push(...enriched);
          console.log(`    [${store.name}] ${enriched.length} oferta(s) encontrada(s).`);
        } catch (error) {
          console.log(`    [${store.name}] Falha ao consultar: ${error.message}`);
        }

        await delay(config.delayBetweenStoresMs);
      }

      console.log('');
    }
  } finally {
    await browser.close();
  }

  const cleaned = deduplicateItems(allResults).sort((a, b) => a.preco - b.preco);

  if (cleaned.length === 0) {
    console.log('Nenhuma oferta válida encontrada. Algumas lojas podem ter alterado seletores ou bloqueado a consulta automatizada.');
    console.log('Dica: teste com "npm run start:visible" para visualizar o que apareceu no navegador.\n');
    return;
  }

  const dateTag = new Date().toISOString().slice(0, 10);
  const nameTag = products.length === 1 ? slugifyFileName(products[0]) : 'consulta-precos';
  const fileName = `${nameTag}-${dateTag}.xlsx`;

  const filePath = await exportToExcel(cleaned, config.outputDir, fileName);

  console.log(`Total de ofertas válidas (sem duplicatas): ${cleaned.length}`);
  console.log('Top 5 mais baratos:');
  cleaned.slice(0, 5).forEach((item, idx) => {
    const formattedPrice = item.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    console.log(`  ${idx + 1}. ${formattedPrice} — [${item.loja}] ${item.descricao}`);
  });
  console.log(`\nPlanilha Excel gerada em:\n  ${filePath}\n`);
}

main().catch((error) => {
  console.error('Erro inesperado:', error);
  process.exitCode = 1;
});
