const { parsePriceBRL, cleanText } = require('../utils');

async function searchMercadoLivre(page, query, maxResults) {
  const url = `https://lista.mercadolivre.com.br/${encodeURIComponent(query.trim().replace(/\s+/g, '-'))}`;
  await page.goto(url, { waitUntil: 'domcontentloaded' });

  const currentUrl = page.url();
  if (currentUrl.includes('account-verification') || currentUrl.includes('/login')) {
    console.log('    [Mercado Livre] Aviso: a loja redirecionou para verificação/login de conta.');
    return [];
  }

  await page.waitForSelector('li.ui-search-layout__item, div.ui-search-result__wrapper', { timeout: 12000 }).catch(() => {});

  const rawItems = await page.evaluate((limit) => {
    const cards = Array.from(document.querySelectorAll('li.ui-search-layout__item, div.ui-search-result__wrapper'));
    const results = [];

    for (const card of cards) {
      if (results.length >= limit) break;

      const titleEl = card.querySelector('h2, h3, a.poly-component__title, a.ui-search-link__title-card');
      const linkEl = card.querySelector('a.poly-component__title, a.ui-search-link, a[href*="mercadolivre.com.br"]');
      const fractionEl = card.querySelector('.andes-money-amount__fraction');
      const centsEl = card.querySelector('.andes-money-amount__cents');

      const title = titleEl ? titleEl.textContent : '';
      const link = linkEl ? linkEl.href : '';
      let priceText = '';
      if (fractionEl) {
        priceText = centsEl
          ? `${fractionEl.textContent},${centsEl.textContent}`
          : fractionEl.textContent;
      }

      if (title && link && priceText) {
        results.push({ title, link, priceText });
      }
    }

    return results;
  }, maxResults);

  return rawItems
    .map((item) => ({
      loja: 'Mercado Livre',
      descricao: cleanText(item.title),
      preco: parsePriceBRL(item.priceText),
      link: item.link.split('#')[0],
    }))
    .filter((item) => item.preco !== null);
}

module.exports = {
  name: 'Mercado Livre',
  search: searchMercadoLivre,
};
