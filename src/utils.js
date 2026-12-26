/**
 * Converte strings de preço em Real (ex: "R$ 1.299,90" ou "1299,90") para número float.
 */
function parsePriceBRL(rawText) {
  if (!rawText) return null;
  const cleaned = String(rawText)
    .replace(/\s+/g, ' ')
    .replace(/R\$/gi, '')
    .replace(/[^\d.,]/g, '')
    .trim();

  if (!cleaned) return null;

  // Formato brasileiro: 1.299,90
  if (cleaned.includes(',') && cleaned.includes('.')) {
    const normalized = cleaned.replace(/\./g, '').replace(',', '.');
    const num = Number.parseFloat(normalized);
    return Number.isFinite(num) && num > 0 ? num : null;
  }

  // Apenas vírgula decimal: 299,90
  if (cleaned.includes(',')) {
    const num = Number.parseFloat(cleaned.replace(',', '.'));
    return Number.isFinite(num) && num > 0 ? num : null;
  }

  // Apenas ponto (pode ser milhar ex: "1.299" ou decimal ex: "299.90")
  if (cleaned.includes('.')) {
    const parts = cleaned.split('.');
    if (parts.length === 2 && parts[1].length <= 2) {
      const num = Number.parseFloat(cleaned);
      return Number.isFinite(num) && num > 0 ? num : null;
    }
    const num = Number.parseFloat(cleaned.replace(/\./g, ''));
    return Number.isFinite(num) && num > 0 ? num : null;
  }

  const num = Number.parseFloat(cleaned);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function cleanText(text) {
  return String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
}

function deduplicateItems(items) {
  const seen = new Set();
  return items.filter((item) => {
    const descKey = cleanText(item.descricao).toLowerCase();
    const key = `${item.loja}|${descKey}|${item.preco}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function slugifyFileName(text) {
  return String(text || 'consulta')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
}

module.exports = {
  parsePriceBRL,
  cleanText,
  deduplicateItems,
  delay,
  slugifyFileName,
};
