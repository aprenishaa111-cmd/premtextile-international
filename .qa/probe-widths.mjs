import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
for (const w of [320, 360, 390, 430, 600, 601, 620, 640, 700, 768, 860, 861, 900, 1024, 1280, 1440, 1624, 1920]) {
  await page.setViewportSize({ width: w, height: 900 });
  await page.waitForTimeout(120);
  const info = await page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { l: +r.left.toFixed(1), r: +r.right.toFixed(1), t: +r.top.toFixed(1), b: +r.bottom.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), display: cs.display, font: cs.fontSize, pad: cs.paddingLeft, ls: cs.letterSpacing }; };
    const brandImg = q('.site-header__brand-img');
    const pill = q('.nav-pill');
    const toggle = q('.nav-toggle');
    const brandLink = q('.site-header__brand');
    const links = [...document.querySelectorAll('.nav-pill__link')];
    const pillLinks = links.map((l) => rect(l));
    return {
      cw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth,
      brandImg: rect(brandImg), brandLink: rect(brandLink), pill: rect(pill), toggle: rect(toggle),
      gapBrandPill: brandImg ? +(pill.getBoundingClientRect().left - brandImg.getBoundingClientRect().right).toFixed(1) : null,
      gapBrandToggle: toggle && brandLink && getComputedStyle(toggle).display !== 'none' ? +(toggle.getBoundingClientRect().left - brandLink.getBoundingClientRect().right).toFixed(1) : null,
      pillLinks: pillLinks.map((p) => `${p.w}x${p.h}@${p.font}`),
      brandLeft: brandLink ? getComputedStyle(brandLink).left : null,
    };
  });
  console.log(w, JSON.stringify(info));
}
await browser.close();
