import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
for (const y of [0, 900, 1460, 2482, 3242, 4042, 4882, 6652, 7302, 10031, 10893, 12119]) {
  await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await page.waitForTimeout(350);
  const info = await page.evaluate(() => {
    const header = document.querySelector('.site-header');
    const img = document.querySelector('.site-header__brand-img');
    const cs = getComputedStyle(img);
    const probeY = 2 * parseFloat(getComputedStyle(document.documentElement).fontSize) + 29;
    const at = [...document.querySelectorAll('[data-header-theme]')].filter(e => { const r = e.getBoundingClientRect(); return r.top <= probeY && r.bottom > probeY; }).map(e => `${e.id || e.className}:${e.dataset.headerTheme}`);
    const active = document.querySelector('.nav-pill__link.is-active')?.textContent;
    return { sy: Math.round(scrollY), theme: header.dataset.theme, filter: cs.filter, opacity: cs.opacity, at, active };
  });
  console.log(y, JSON.stringify(info));
}
await browser.close();
