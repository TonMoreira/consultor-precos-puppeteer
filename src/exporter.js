const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

async function exportToExcel(items, outputDir, fileName) {
  fs.mkdirSync(outputDir, { recursive: true });
  const filePath = path.join(outputDir, fileName);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Consultor de Preços (Puppeteer)';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Comparativo de Preços', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  sheet.columns = [
    { header: '#', key: 'rank', width: 6 },
    { header: 'Produto Buscado', key: 'produtoBuscado', width: 26 },
    { header: 'Loja', key: 'loja', width: 18 },
    { header: 'Descrição do Produto Encontrado', key: 'descricao', width: 58 },
    { header: 'Preço (R$)', key: 'preco', width: 15 },
    { header: 'Link', key: 'link', width: 42 },
    { header: 'Consultado em', key: 'consultadoEm', width: 20 },
  ];

  // Estilo do cabeçalho
  const headerRow = sheet.getRow(1);
  headerRow.height = 26;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1E3A8A' },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  // Ordena do mais barato ao mais caro
  const sorted = [...items].sort((a, b) => a.preco - b.preco);

  sorted.forEach((item, index) => {
    const row = sheet.addRow({
      rank: index + 1,
      produtoBuscado: item.produtoBuscado,
      loja: item.loja,
      descricao: item.descricao,
      preco: item.preco,
      link: { text: 'Abrir oferta', hyperlink: item.link },
      consultadoEm: item.consultadoEm,
    });

    row.getCell('rank').alignment = { horizontal: 'center', vertical: 'middle' };
    row.getCell('loja').alignment = { horizontal: 'center', vertical: 'middle' };
    row.getCell('preco').numFmt = 'R$ #,##0.00';
    row.getCell('preco').alignment = { horizontal: 'right', vertical: 'middle' };
    row.getCell('descricao').alignment = { wrapText: true, vertical: 'middle' };
    row.getCell('consultadoEm').alignment = { horizontal: 'center', vertical: 'middle' };

    const linkCell = row.getCell('link');
    linkCell.font = { color: { argb: 'FF2563EB' }, underline: true };
    linkCell.alignment = { horizontal: 'center', vertical: 'middle' };

    if (index === 0) {
      row.eachCell((cell) => {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFD1FAE5' },
        };
      });
    } else if (index % 2 === 1) {
      row.eachCell((cell) => {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF8FAFC' },
        };
      });
    }
  });

  sheet.autoFilter = {
    from: 'A1',
    to: `G${Math.max(sorted.length + 1, 1)}`,
  };

  const summarySheet = workbook.addWorksheet('Resumo por Loja');
  summarySheet.columns = [
    { header: 'Loja', key: 'loja', width: 22 },
    { header: 'Itens Encontrados', key: 'qtd', width: 20 },
    { header: 'Menor Preço (R$)', key: 'min', width: 20 },
    { header: 'Maior Preço (R$)', key: 'max', width: 20 },
  ];

  const sumHeader = summarySheet.getRow(1);
  sumHeader.height = 24;
  sumHeader.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F766E' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  const byStore = new Map();
  for (const item of sorted) {
    if (!byStore.has(item.loja)) byStore.set(item.loja, []);
    byStore.get(item.loja).push(item.preco);
  }

  for (const [loja, prices] of byStore.entries()) {
    const row = summarySheet.addRow({
      loja,
      qtd: prices.length,
      min: Math.min(...prices),
      max: Math.max(...prices),
    });
    row.getCell('min').numFmt = 'R$ #,##0.00';
    row.getCell('max').numFmt = 'R$ #,##0.00';
    row.getCell('qtd').alignment = { horizontal: 'center' };
  }

  await workbook.xlsx.writeFile(filePath);
  return filePath;
}

module.exports = { exportToExcel };
