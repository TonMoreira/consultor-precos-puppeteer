const { parsePriceBRL, cleanText } = require('../utils');

async function searchAmazon(page, query, maxResults) {
  const url = `https://www.amazon.com.br/s?k=${encodeURIComponent(query)}`;
  await page.goto(url, { waitUntil: 'domcontentloaded' });

  await page.waitForSelector('div[data-component-type="s-search-result"]', { timeout: 12000 }).catch(() => {});

  const rawItems = await page.evaluate((limit) => {
    const cards = Array.from(document.querySelectorAll('div[data-component-type="s-search-result"]'));
    const results = [];

    for (const card of cards) {
      if (results.length >= limit) break;

      const titleEl = card.querySelector('h2 span, h2 a span');
      const linkEl = card.querySelector('h2 a, a.a-link-normal.s-no-outline');
      const priceWholeEl = card.querySelector('.a-price:not(.a-text-price) .a-price-whole');
      const priceFractionEl = card.querySelector('.a-price:not(.a-text-price) .a-price-fraction');
      const offscreenEl = card.querySelector('.a-price:not(.a-text-price) .a-offscreen');

      const title = titleEl ? titleEl.textContent : '';
      const link = linkEl ? linkEl.href : '';
      let priceText = offscreenEl ? offscreenEl.textContent : '';

      if (!priceText && priceWholeEl) {
        const whole = priceWholeEl.textContent.replace(/[.,]/g, '');
        const fraction = priceFractionEl ? priceFractionEl.textContent.replace(/[^\d]/g, '') : '00';
        priceText = `${whole},${fraction}`;
      }

      if (title && link && priceText) {
        results.push({ title, link, priceText });
      }
    }

    return results;
  }, maxResults);

  return rawItems
    .map((item) => ({
      loja: 'Amazon Brasil',
      descricao: cleanText(item.title),
      preco: parsePriceBRL(item.priceText),
      link: item.link.split('?')[0],
    }))
    .filter((item) => item.preco !== null);
}

module.exports = {
  name: 'Amazon Brasil',
  search: searchAmazon,
};
