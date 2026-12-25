import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';

const outDir = 'C:/Users/91866/AppData/Local/Temp/opencode/prem-qa';
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });

const cases = [
  { name: '1440', w: 1440, h: 900, menu: false },
  { name: '1024', w: 1024, h: 768, menu: false },
  { name: '768', w: 768, h: 900, menu: false },
  { name: '601', w: 601, h: 800, menu: false },
  { name: '390', w: 390, h: 844, menu: true },
  { name: '320', w: 320, h: 700, menu: true },
];

for (const c of cases) {
  const ctx = await browser.newContext({ viewport: { width: c.w, height: c.h }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1300);
  await page.screenshot({ path: path.join(outDir, `hdr-${c.name}-fold.png`) });
  const clip = await page.evaluate(() => {
    const h = document.querySelector('.site-header').getBoundingClientRect();
    return { x: Math.max(0, h.x - 20), y: Math.max(0, h.y - 20), width: Math.min(window.innerWidth, h.width + 40), height: h.height + 46 };
  });
  await page.screenshot({ path: path.join(outDir, `hdr-${c.name}-pill.png`), clip });

  if (c.name === '1440') {
    const fab = page.locator('.site-nav__link', { hasText: 'Fabrics' });
    await fab.hover();
    await page.waitForTimeout(950);
    const hoverClip = await page.evaluate(() => {
      const h = document.querySelector('.site-header').getBoundingClientRect();
      return { x: Math.max(0, h.x - 20), y: Math.max(0, h.y - 20), width: Math.min(window.innerWidth, h.width + 40), height: h.height + 46 };
    });
    await page.screenshot({ path: path.join(outDir, 'hdr-1440-hover.png'), clip: hoverClip });
    await page.mouse.move(10, 400);
    await page.waitForTimeout(900);
    // Scrolled state over fabrics/dark sections
    await page.evaluate(() => document.querySelector('.fabrics')?.scrollIntoView());
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(outDir, 'hdr-1440-scrolled.png') });
  }

  if (c.menu) {
    await page.locator('.menu-toggle').click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(outDir, `hdr-${c.name}-menu.png`) });
  }

  const metrics = await page.evaluate(() => {
    const hdr = document.querySelector('.site-header');
    const h = hdr.getBoundingClientRect();
    const cs = getComputedStyle(hdr);
    const links = [...document.querySelectorAll('.site-nav__link')].map((a) => {
      const r = a.getBoundingClientRect();
      const top = a.querySelector('.site-nav__char-copy');
      const tcs = getComputedStyle(top);
      return {
        label: a.textContent.trim().slice(0, 30),
        sr: a.querySelector('.sr-only')?.textContent,
        chars: a.querySelectorAll('.site-nav__char').length,
        w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y),
        altColor: getComputedStyle(a.querySelector('.site-nav__char-copy--alt')).color,
        dur: tcs.transitionDuration,
        delay: tcs.transitionDelay,
      };
    });
    const toggle = document.querySelector('.menu-toggle');
    const tr = toggle.getBoundingClientRect();
    return {
      viewport: window.innerWidth,
      top: cs.top, left: cs.left, transform: cs.transform, radius: cs.borderRadius,
      bg: cs.backgroundColor, border: cs.borderTopWidth + ' ' + cs.borderTopColor,
      blur: cs.backdropFilter, shadow: cs.boxShadow.slice(0, 90),
      width: Math.round(h.width), height: Math.round(h.height), x: Math.round(h.x), y: Math.round(h.y),
      centered: Math.abs((h.x + h.width / 2) - window.innerWidth / 2) < 1.5,
      maxScroll: document.documentElement.scrollWidth > window.innerWidth,
      navDisplay: getComputedStyle(document.querySelector('.site-nav')).display,
      toggleDisplay: getComputedStyle(toggle).display,
      toggleSize: [Math.round(tr.width), Math.round(tr.height)],
      links,
    };
  });
  console.log(c.name, JSON.stringify(metrics, null, 1));
  if (errors.length) console.log('ERRORS', errors);
  await ctx.close();
}

await browser.close();
