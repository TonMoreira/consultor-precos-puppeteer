const { parsePriceBRL, cleanText } = require('../utils');

async function searchKabum(page, query, maxResults) {
  const url = `https://www.kabum.com.br/busca/${encodeURIComponent(query.trim().replace(/\s+/g, '-'))}`;
  await page.goto(url, { waitUntil: 'domcontentloaded' });

  await page.waitForSelector('main a[href*="/produto/"], article.productCard', { timeout: 15000 }).catch(() => {});

  const rawItems = await page.evaluate((limit) => {
    const cards = Array.from(document.querySelectorAll('main a[href*="/produto/"], article.productCard'));
    const results = [];

    for (const card of cards) {
      if (results.length >= limit) break;

      const isAnchor = card.tagName === 'A';
      const link = isAnchor ? card.href : (card.querySelector('a[href*="/produto/"]') || {}).href || '';

      // Título: tenta seletores semânticos e fallback para o texto mais descritivo do card
      const titleEl = card.querySelector('span.nameCard, h2, h3, [class*="nameCard"]');
      let title = titleEl ? titleEl.textContent : '';
      if (!title) {
        const candidates = Array.from(card.querySelectorAll('span, div'))
          .map((el) => (el.children.length === 0 ? el.textContent.trim() : ''))
          .filter((t) => t.length >= 25 && !t.includes('R$') && !t.toLowerCase().includes('avalia'));
        title = candidates[0] || '';
      }

      // Preço: tenta seletor clássico ou extrai o preço atual (antes de "No PIX" / após preço riscado)
      let priceText = '';
      const classicPriceEl = card.querySelector('span.priceCard');
      if (classicPriceEl) {
        priceText = classicPriceEl.textContent;
      } else {
        const fullText = (card.innerText || '').replace(/\s+/g, ' ');
        const beforeInstallments = fullText.split(/ou\s+\d+x/i)[0] || fullText;
        const matches = beforeInstallments.match(/R\$\s*[\d.]+,\d{2}/g);
        if (matches && matches.length > 0) {
          priceText = matches[matches.length - 1];
        }
      }

      if (title && link && priceText) {
        results.push({ title, link, priceText });
      }
    }

    return results;
  }, maxResults);

  return rawItems
    .map((item) => ({
      loja: 'KaBuM!',
      descricao: cleanText(item.title),
      preco: parsePriceBRL(item.priceText),
      link: item.link.split('?')[0],
    }))
    .filter((item) => item.preco !== null);
}

module.exports = {
  name: 'KaBuM!',
  search: searchKabum,
};
