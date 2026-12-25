import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const outDir = 'C:/Users/91866/AppData/Local/Temp/opencode/prem-qa';
fs.mkdirSync(outDir, { recursive: true });
const axeSource = fs.readFileSync('node_modules/axe-core/axe.min.js', 'utf8');

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});

async function scrollThrough(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= height; y += 600) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(400);
}

/* ---------- Contact normal + error states ---------- */
for (const vp of [
  { name: 'd', width: 1440, height: 900 },
  { name: 'm', width: 390, height: 844, dpr: 2, mobile: true },
  { name: 'xs', width: 320, height: 700, dpr: 2, mobile: true },
]) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: vp.dpr || 1,
    hasTouch: Boolean(vp.mobile),
    isMobile: Boolean(vp.mobile),
  });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  await scrollThrough(page);

  const form = page.locator('.contact__form');
  await form.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);

  // Normal form state screenshot
  await form.screenshot({ path: path.join(outDir, `contact-${vp.name}-normal.png`) });

  // Button y before errors
  const btnBefore = await page.locator('.button-primary').boundingBox();

  // Submit empty via keyboard-free click: invalid email first so blur error triggers before click
  await page.fill('#enquiry-email', 'bad-email');
  await page.click('.button-primary');
  await page.waitForTimeout(350);
  const btnAfter = await page.locator('.button-primary').boundingBox();

  const state = await page.evaluate(() => {
    const errs = [...document.querySelectorAll('.field__error')].map((el) => {
      const r = el.getBoundingClientRect();
      const lh = parseFloat(getComputedStyle(el).lineHeight);
      const input = el.parentElement.querySelector('input, textarea').getBoundingClientRect();
      const next = el.closest('.field').nextElementSibling;
      const nextLabel = next ? next.querySelector('label')?.getBoundingClientRect() : null;
      const btn = document.querySelector('.button-primary').getBoundingClientRect();
      return {
        text: el.textContent.trim(),
        height: Math.round(r.height * 10) / 10,
        lines: Math.round((r.height / lh) * 10) / 10,
        top: Math.round(r.top),
        bottom: Math.round(r.bottom),
        inputBottom: Math.round(input.bottom),
        nextTop: nextLabel ? Math.round(nextLabel.top) : null,
        gapToNext: nextLabel ? Math.round(nextLabel.top - r.bottom) : Math.round(btn.top - r.bottom),
      };
    });
    return {
      errs,
      active: document.activeElement?.id,
      formHeight: Math.round(document.querySelector('.contact__form').getBoundingClientRect().height),
    };
  });
  console.log(`\n[${vp.name}] button y: ${btnBefore.y.toFixed(2)} -> ${btnAfter.y.toFixed(2)} | active=${state.active} | formHeight=${state.formHeight}`);
  console.table(state.errs);

  await page.locator('.contact__form-wrap').scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  // element screenshot with fixed overlays excluded: clip the form rect via page screenshot
  const clip = await page.locator('.contact__form').evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: Math.max(0, r.x - 14), y: Math.max(0, r.y - 14), width: Math.min(window.innerWidth - Math.max(0, r.x - 14), r.width + 28), height: Math.min(window.innerHeight - Math.max(0, r.y - 14), r.height + 28) };
  });
  await page.screenshot({ path: path.join(outDir, `contact-${vp.name}-errors.png`), clip });

  await ctx.close();
}

/* ---------- Axe audit desktop + mobile ---------- */
for (const vp of [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844, mobile: true },
]) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    hasTouch: Boolean(vp.mobile),
    isMobile: Boolean(vp.mobile),
  });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  await scrollThrough(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await page.evaluate(axeSource);
  const res = await page.evaluate(async () => {
    return await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
    });
  });
  console.log(`\n===== AXE ${vp.name}: ${res.violations.length} violations, ${res.passes.length} passes, ${res.incomplete.length} incomplete =====`);
  for (const v of res.violations) {
    console.log(`- [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} nodes)`);
    v.nodes.slice(0, 5).forEach((n) => console.log(`    ${n.target.join(' ')} :: ${n.failureSummary?.replace(/\n/g, ' ').slice(0, 220)}`));
  }
  for (const inc of res.incomplete) {
    console.log(`- [incomplete:${inc.impact}] ${inc.id}: ${inc.help} (${inc.nodes.length} nodes)`);
    inc.nodes.slice(0, 3).forEach((n) => console.log(`    ${n.target.join(' ')} :: ${n.failureSummary?.replace(/\n/g, ' ').slice(0, 200)}`));
  }
  await ctx.close();
}

await browser.close();
