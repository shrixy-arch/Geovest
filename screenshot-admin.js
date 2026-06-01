const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    args: ['--no-sandbox', '--force-dark-mode', '--disable-blink-features=AutoDarkMode'],
  });
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    colorScheme: 'dark',
  });
  const page = await ctx.newPage();

  // Use port 3001 — the GeoVest dev server
  const BASE = 'http://localhost:3001';

  await page.goto(`${BASE}/admin`, { waitUntil: 'networkidle' });
  await page.waitForSelector('text=Brief Creator', { timeout: 30000 });
  await page.waitForTimeout(800);

  // 1. Clean initial state
  await page.screenshot({ path: 'C:/tmp/admin-1-initial.png' });
  console.log('1. Initial state');

  // Auto-populate Middle East Conflict
  await page.selectOption('select', 'Middle East Conflict');
  await page.waitForTimeout(600);

  // Fill event details
  await page.fill('input[placeholder*="Iran threatens"]', 'Iran threatens Hormuz closure — May 2025');
  await page.fill('input[type="date"]', '2025-05-15');
  await page.click('button:has-text("High")');
  await page.fill('textarea[placeholder*="Iran"]', "Iran's threat to close the Hormuz Strait sends Brent crude above $95, threatening India's import bill and OMC margins.");

  // Move sliders
  await page.evaluate(() => {
    const sliders = [...document.querySelectorAll('input[type="range"]')];
    [78, 85, 70, 55, 72].forEach((v, i) => {
      if (!sliders[i]) return;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(sliders[i], String(v));
      sliders[i].dispatchEvent(new Event('input', { bubbles: true }));
    });
  });
  await page.waitForTimeout(500);

  // 2. Full view after auto-populate — shows sectors, stocks, preview
  await page.evaluate(() => window.scrollTo({ top: 0 }));
  await page.screenshot({ path: 'C:/tmp/admin-2-autofilled.png' });
  console.log('2. After auto-populate (sectors/stocks/preview filled)');

  // 3. Scroll to show GeoScore builder + live preview side by side
  await page.evaluate(() => {
    const el = document.querySelector('h2');
    let target = null;
    for (const h of document.querySelectorAll('h2')) {
      if (h.textContent.includes('GeoScore')) { target = h; break; }
    }
    if (target) target.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'C:/tmp/admin-3-geoscore.png' });
  console.log('3. GeoScore builder');

  // Add analyst note
  await page.fill('textarea[placeholder*="Rising crude"]', 'Rising crude above $90 pressures OMC margins significantly. Expect near-term weakness in HPCL and BPCL as subsidy burden increases. Defence PSUs like BEL and HAL may see renewed institutional interest.');
  await page.fill('input[placeholder*="Saudi"]', 'Saudi Aramco attack 2019');
  await page.waitForTimeout(300);

  // 4. Scroll to analyst note + preview bottom
  await page.evaluate(() => window.scrollTo({ top: 99999 }));
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'C:/tmp/admin-4-analyst.png' });
  console.log('4. Analyst note + save button');

  // 5. Full page composite
  await page.evaluate(() => window.scrollTo({ top: 0 }));
  await page.screenshot({ path: 'C:/tmp/admin-5-full.png', fullPage: true });
  console.log('5. Full page');

  await browser.close();
  console.log('Done.');
})();
