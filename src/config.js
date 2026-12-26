const path = require('path');

const isVisibleFlag = process.argv.includes('--visible');

module.exports = {
  headless: isVisibleFlag ? false : true,
  timeoutMs: 25000,
  maxResultsPerStore: 8,
  outputDir: path.resolve(__dirname, '..', 'output'),
  userAgent:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  viewport: { width: 1366, height: 900 },
  delayBetweenStoresMs: 1500,
};
