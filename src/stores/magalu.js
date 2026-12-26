const { parsePriceBRL, cleanText } = require('../utils');

async function searchMagalu(page, query, maxResults) {
  const url = `https://www.magazineluiza.com.br/busca/${encodeURIComponent(query)}/`;
  const response = await page.goto(url, { waitUntil: 'domcontentloaded' });

  if (response && response.status() === 403) {
    console.log('    [Magazine Luiza] Aviso: acesso bloqueado pela loja (HTTP 403).');
    return [];
  }

  await page.waitForSelector('a[data-testid="product-card-container"]', { timeout: 12000 }).catch(() => {});

  const rawItems = await page.evaluate((limit) => {
    const cards = Array.from(document.querySelectorAll('a[data-testid="product-card-container"]'));
    const results = [];

    for (const card of cards) {
      if (results.length >= limit) break;

      const titleEl = card.querySelector('[data-testid="product-title"], h2, h3');
      const priceEl = card.querySelector('[data-testid="price-value"], [data-testid="price-original"]');

      const title = titleEl ? titleEl.textContent : '';
      const link = card.href || '';
      const priceText = priceEl ? priceEl.textContent : '';

      if (title && link && priceText) {
        results.push({ title, link, priceText });
      }
    }

    return results;
  }, maxResults);

  return rawItems
    .map((item) => ({
      loja: 'Magazine Luiza',
      descricao: cleanText(item.title),
      preco: parsePriceBRL(item.priceText),
      link: item.link.split('?')[0],
    }))
    .filter((item) => item.preco !== null);
}

module.exports = {
  name: 'Magazine Luiza',
  search: searchMagalu,
};
