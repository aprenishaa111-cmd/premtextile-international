import { chromium } from 'playwright-core';
import fs from 'node:fs';

const axeSource = fs.readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass: Boolean(pass), detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} — ${name}${detail ? ` :: ${detail}` : ''}`);
};
const near = (a, b, tol = 1.5) => Math.abs(a - b) <= tol;

async function load(page) {
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1400);
}

/* ---------------- Desktop ---------------- */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  await load(page);

  // Structure, role names, decorative letters hidden
  const base = await page.evaluate(() => {
    const hdr = document.querySelector('.site-header');
    const r = hdr.getBoundingClientRect();
    const cs = getComputedStyle(hdr);
    const inner = document.querySelector('.site-header__inner').getBoundingClientRect();
    const main = document.querySelector('#main');
    const first = document.querySelector('.hero').getBoundingClientRect();
    const heroKicker = document.querySelector('.hero__kicker, .hero__eyebrow, .hero__copy > *');
    return {
      header: { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height, center: r.left + r.width / 2 },
      cs: { position: cs.position, top: cs.top, left: cs.left, transform: cs.transform, radius: cs.borderRadius, bg: cs.backgroundColor, blur: cs.backdropFilter, border: cs.borderTopWidth, borderColor: cs.borderTopColor, shadow: cs.boxShadow },
      inner: { left: inner.left, right: inner.right, top: inner.top, bottom: inner.bottom },
      mainPadTop: getComputedStyle(main).paddingTop,
      heroTop: first.top,
      heroKickerTop: heroKicker ? heroKicker.getBoundingClientRect().top : null,
      vw: window.innerWidth,
      srCount: document.querySelectorAll('.site-nav__link .sr-only').length,
      rollAriaHidden: [...document.querySelectorAll('.site-nav__roll')].every((el) => el.getAttribute('aria-hidden') === 'true'),
      navLabels: [...document.querySelectorAll('.site-nav__link .sr-only')].map((el) => el.textContent),
      dupText: document.querySelector('.site-nav__link').textContent,
    };
  });
  check('Header is fixed pill, centered at top 2rem', base.cs.position === 'fixed' && near(base.header.top, 32) && base.header.width < base.vw && near(base.header.left + base.header.width / 2, base.vw / 2), JSON.stringify({ ...base.header, top: base.cs.top }));
  check('Pill has 30px radius, blurred translucent fill, 1px border, shadow', base.cs.radius === '30px' && /blur\(10px\)/.test(base.cs.blur) && /rgba\(251, 248, 243, 0\.72\)/.test(base.cs.bg) && base.cs.border === '1px' && /rgba/.test(base.cs.shadow), JSON.stringify(base.cs));
  check('Pill transform centres via translateX(-50%) from left 50%', base.cs.left === '720px' && /matrix\(1, 0, 0, 1, -/.test(base.cs.transform), `${base.cs.left} ${base.cs.transform}`);
  check('Main reserves 90px; hero starts at 90; pill bottom meets 90', base.mainPadTop === '90px' && near(base.heroTop, 90) && near(base.header.bottom, 90), `${base.mainPadTop} hero=${base.heroTop} pillBottom=${base.header.bottom}`);
  check('Hero first content clears pill', base.heroKickerTop !== null && base.heroKickerTop > base.header.bottom, `kicker=${base.heroKickerTop} pillBottom=${base.header.bottom}`);
  check('Nav links keep five labels with sr-only + aria-hidden roll', JSON.stringify(base.navLabels) === JSON.stringify(['Home', 'Fabrics', 'Craft', 'About', 'Contact']) && base.srCount === 5 && base.rollAriaHidden, JSON.stringify(base.navLabels));

  // Accessible names not duplicated
  const nav = page.locator('nav[aria-label="Primary"]');
  const names = [];
  for (const name of ['Home', 'Fabrics', 'Craft', 'About', 'Contact']) {
    names.push(await nav.getByRole('link', { name, exact: true }).count());
  }
  check('Accessible names resolve once per link (not doubled)', names.every((n) => n === 1), JSON.stringify(names));

  // Active Home rolled by default, others resting
  const activeState = await page.evaluate(() => {
    const read = (a) => {
      const char = a.querySelector('.site-nav__char');
      const cr = char.getBoundingClientRect();
      const alt = a.querySelector('.site-nav__char-copy--alt').getBoundingClientRect();
      const top = a.querySelector('.site-nav__char-copy:not(.site-nav__char-copy--alt)').getBoundingClientRect();
      const cs = getComputedStyle(a.querySelector('.site-nav__char-copy'));
      return {
        active: a.classList.contains('is-active'),
        current: a.getAttribute('aria-current'),
        color: getComputedStyle(a).color,
        underlineVisible: getComputedStyle(a, '::after').content !== 'none',
        underline: getComputedStyle(a, '::after').backgroundColor,
        underlineH: getComputedStyle(a, '::after').height,
        delay: cs.transitionDelay,
        dur: cs.transitionDuration,
        altTop: Math.round((alt.top - cr.top) * 10) / 10,
        topTop: Math.round((top.top - cr.top) * 10) / 10,
        charH: Math.round(cr.height * 10) / 10,
      };
    };
    return [...document.querySelectorAll('.site-nav__link')].map(read);
  });
  check('Active Home link stays ink with terracotta underline; copy rests', activeState[0].active && activeState[0].current === 'location' && activeState[0].color === 'rgb(28, 27, 25)' && activeState[0].underlineVisible && activeState[0].underline === 'rgb(184, 93, 59)' && activeState[0].underlineH === '1.5px' && near(activeState[0].altTop, activeState[0].charH) && activeState.slice(1).every((s) => near(s.altTop, s.charH) && !s.underlineVisible), JSON.stringify(activeState));

  // Delays + hover roll
  const delays = await page.evaluate(() => {
    const a = [...document.querySelectorAll('.site-nav__link')].find((el) => el.querySelector('.sr-only')?.textContent === 'Fabrics');
    return {
      count: a.querySelectorAll('.site-nav__char').length,
      delays: [...a.querySelectorAll('.site-nav__char-copy:not(.site-nav__char-copy--alt)')].map((el) => getComputedStyle(el).transitionDelay),
      durations: [...a.querySelectorAll('.site-nav__char-copy:not(.site-nav__char-copy--alt)')].map((el) => getComputedStyle(el).transitionDuration),
      calcs: [...a.querySelectorAll('.site-nav__char')].map((el) => el.style.getPropertyValue('--i')),
    };
  });
  const expectedDelays = ['0s', '0.028s', '0.056s', '0.084s', '0.112s', '0.14s', '0.168s'];
  check('Letters carry incremental transition-delay (28ms × index)', JSON.stringify(delays.delays) === JSON.stringify(expectedDelays) && delays.durations.every((d) => d === '0.52s'), JSON.stringify(delays));
  check('Fabrics split into 7 chars with --i 0..6', delays.count === 7 && delays.calcs.join(',') === '0,1,2,3,4,5,6', delays.calcs.join(','));

  const fab = nav.getByRole('link', { name: 'Fabrics', exact: true });
  await fab.hover();
  await page.waitForTimeout(950);
  const hovered = await page.evaluate(() => {
    const a = [...document.querySelectorAll('.site-nav__link')].find((el) => el.querySelector('.sr-only')?.textContent === 'Fabrics');
    return [...a.querySelectorAll('.site-nav__char')].map((char) => {
      const cr = char.getBoundingClientRect();
      const alt = char.querySelector('.site-nav__char-copy--alt').getBoundingClientRect();
      const top = char.querySelector('.site-nav__char-copy:not(.site-nav__char-copy--alt)').getBoundingClientRect();
      return {
        altTop: Math.round((alt.top - cr.top) * 10) / 10,
        altBottom: Math.round((alt.bottom - cr.bottom) * 10) / 10,
        topBottom: Math.round((top.bottom - cr.top) * 10) / 10,
        altColor: getComputedStyle(char.querySelector('.site-nav__char-copy--alt')).color,
      };
    });
  });
  check('Hover rolls every Fabric letter up to the terracotta copy', hovered.every((h) => near(h.altTop, 0) && near(h.altBottom, 0) && h.altColor === 'rgb(184, 93, 59)'), JSON.stringify(hovered[0]));
  check('Hover moves the resting copy out of view', hovered.every((h) => h.topBottom <= 1), JSON.stringify(hovered.map((h) => h.topBottom)));
  await page.mouse.move(10, 400);
  await page.waitForTimeout(850);
  const back = await page.evaluate(() => {
    const a = [...document.querySelectorAll('.site-nav__link')].find((el) => el.querySelector('.sr-only')?.textContent === 'Fabrics');
    const char = a.querySelector('.site-nav__char');
    const cr = char.getBoundingClientRect();
    return (char.querySelector('.site-nav__char-copy--alt').getBoundingClientRect().top - cr.top);
  });
  check('Unhover rolls letters back down', near(back, 18.2, 0.6), String(back));

  // Keyboard focus rolls the letter too
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
  await page.keyboard.press('Tab'); // skip link
  await page.keyboard.press('Tab'); // wordmark
  await page.keyboard.press('Tab'); // Home
  await page.keyboard.press('Tab'); // Fabrics
  await page.waitForTimeout(900);
  const focused = await page.evaluate(() => {
    const el = document.activeElement;
    const char = el.querySelector('.site-nav__char');
    const cr = char.getBoundingClientRect();
    const alt = char.querySelector('.site-nav__char-copy--alt').getBoundingClientRect();
    return { isFabrics: el.querySelector('.sr-only')?.textContent, focusVisible: el.matches(':focus-visible'), altOffset: Math.round((alt.top - cr.top) * 10) / 10, outline: getComputedStyle(el).outlineStyle };
  });
  check('Keyboard focus rolls Fabrics letters and shows focus ring', focused.isFabrics === 'Fabrics' && focused.focusVisible && near(focused.altOffset, 0) && focused.outline === 'solid', JSON.stringify(focused));

  // Fixed while scrolling + active updates
  await page.evaluate(() => document.querySelector('#craft').scrollIntoView());
  await page.waitForTimeout(700);
  const scrolled = await page.evaluate(() => {
    const h = document.querySelector('.site-header').getBoundingClientRect();
    const active = document.querySelector('.site-nav__link.is-active .sr-only')?.textContent;
    return { top: h.top, center: h.left + h.width / 2, vw: window.innerWidth, active };
  });
  check('Pill stays fixed at top 2rem while scrolling', near(scrolled.top, 32) && near(scrolled.center, scrolled.vw / 2), JSON.stringify(scrolled));
  check('Scroll updates active nav to Craft', scrolled.active === 'Craft', scrolled.active);

  // Anchor offset clears pill
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await nav.getByRole('link', { name: 'Contact', exact: true }).click();
  await page.waitForTimeout(900);
  const anchor = await page.evaluate(() => {
    const pill = document.querySelector('.site-header').getBoundingClientRect();
    const sec = document.querySelector('#contact').getBoundingClientRect();
    const h = document.querySelector('#contact .section-heading, #contact h2, #contact h1');
    return { pillBottom: pill.bottom, secTop: sec.top, headingTop: h ? h.getBoundingClientRect().top : null };
  });
  check('Anchor jump leaves Contact clear of the floating pill', anchor.secTop >= anchor.pillBottom - 1 && anchor.headingTop > anchor.pillBottom, JSON.stringify(anchor));

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  check('No console/page errors desktop', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

/* ---------------- Intermediate widths ---------------- */
{
  const ctx = await browser.newContext({ viewport: { width: 768, height: 900 } });
  const page = await ctx.newPage();
  await load(page);
  const widths = [];
  for (const w of [601, 640, 700, 768, 820, 900, 1024, 1120, 1280, 1440, 1920]) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.waitForTimeout(250);
    const m = await page.evaluate(() => {
      const hdr = document.querySelector('.site-header');
      const r = hdr.getBoundingClientRect();
      return {
        vw: window.innerWidth,
        x: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width),
        centered: Math.abs((r.left + r.width / 2) - window.innerWidth / 2) < 1.5,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        navVisible: getComputedStyle(document.querySelector('.site-nav')).display !== 'none',
        childrenFit: [...hdr.querySelectorAll('.site-header__inner > *')].filter((el) => el.getClientRects().length > 0).every((el) => {
          if (el.classList.contains('site-nav')) {
            return [...el.querySelectorAll('.site-nav__link')].every((a) => {
              const ar = a.getBoundingClientRect();
              return ar.left >= r.left + 4 && ar.right <= r.right - 4;
            });
          }
          const er = el.getBoundingClientRect();
          return er.left >= r.left - 0.5 && er.right <= r.right + 0.5;
        }),
      };
    });
    widths.push(m);
  }
  check('601–1920px: pill fits viewport, centered, children inside', widths.every((m) => m.x >= 15 && m.right <= m.vw - 15 && m.centered && !m.overflow && m.childrenFit), JSON.stringify(widths));
  check('601px+ keeps full text nav (no toggle)', widths.every((m) => m.navVisible), JSON.stringify(widths.map((m) => [m.vw, m.w, m.navVisible])));
  await ctx.close();
}

/* ---------------- Mobile ---------------- */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  await load(page);

  const closed = await page.evaluate(() => {
    const hdr = document.querySelector('.site-header');
    const r = hdr.getBoundingClientRect();
    const toggle = document.querySelector('.menu-toggle');
    const tr = toggle.getBoundingClientRect();
    const mark = document.querySelector('.site-header .wordmark__text').getBoundingClientRect();
    return {
      x: r.left, right: r.right, top: r.top, bottom: r.bottom, center: r.left + r.width / 2, vw: window.innerWidth,
      toggleDisplay: getComputedStyle(toggle).display, toggle: { w: tr.width, h: tr.height, right: tr.right },
      mark: { left: mark.left, right: mark.right },
      navDisplay: getComputedStyle(document.querySelector('.site-nav')).display,
      mainPad: getComputedStyle(document.querySelector('#main')).paddingTop,
      expanded: toggle.getAttribute('aria-expanded'),
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      headerText: hdr.innerText.replace(/\s+/g, ' ').trim(),
    };
  });
  check('Mobile ≤600: pill spans gutters, centered, text nav hidden, toggle shown', near(closed.x, 16) && near(closed.right, closed.vw - 16) && near(closed.center, closed.vw / 2) && closed.toggleDisplay === 'flex' && closed.navDisplay === 'none', JSON.stringify(closed));
  check('Mobile: toggle meets 44px target and fits inside pill', closed.toggle.h >= 44 && closed.toggle.w >= 44 && closed.toggle.right <= closed.right - 4, JSON.stringify(closed.toggle));
  check('Mobile: wordmark and toggle do not collide', closed.mark.right < closed.toggle.right - closed.toggle.w - 4, JSON.stringify({ mark: closed.mark, toggle: closed.toggle }));
  check('Mobile: main reserves 84px, pill bottom at 84, no overflow', closed.mainPad === '84px' && near(closed.bottom, 84) && near(closed.top, 32) && !closed.overflow, JSON.stringify({ mainPad: closed.mainPad, top: closed.top, bottom: closed.bottom }));

  // Open menu
  await page.locator('.menu-toggle').tap();
  await page.waitForTimeout(700);
  const opened = await page.evaluate(() => {
    const panel = document.querySelector('#mobile-menu');
    const pr = panel.getBoundingClientRect();
    const hdr = document.querySelector('.site-header').getBoundingClientRect();
    const scrim = document.querySelector('.mobile-menu__scrim');
    const sr = scrim.getBoundingClientRect();
    const links = [...panel.querySelectorAll('.mobile-menu__link')].map((a) => {
      const r = a.getBoundingClientRect();
      return { label: a.querySelector('.mobile-menu__label-text')?.textContent, y: Math.round(r.top), h: Math.round(r.height), w: Math.round(r.width), inPanel: r.top >= pr.top - 1 && r.bottom <= pr.bottom + 1 && r.left >= pr.left - 1 && r.right <= pr.right + 1 };
    });
    const cs = getComputedStyle(panel);
    return {
      exists: Boolean(panel), role: panel.getAttribute('role'), modal: panel.getAttribute('aria-modal'),
      rect: { x: pr.x, y: pr.y, w: pr.width, h: pr.height, bottom: pr.bottom, right: pr.right },
      hdrBottom: hdr.bottom, vw: window.innerWidth, vh: window.innerHeight,
      gapFromPill: pr.top - hdr.bottom,
      glass: cs.backdropFilter, bg: cs.backgroundColor, radius: cs.borderRadius,
      scrollable: panel.scrollHeight > panel.clientHeight,
      panelScrollH: panel.scrollHeight, panelClientH: panel.clientHeight,
      links, email: panel.querySelector('.mobile-menu__email')?.getBoundingClientRect().toJSON(),
      activeInPanel: Boolean(document.activeElement?.closest('#mobile-menu')),
      activeLabel: document.activeElement?.querySelector('.mobile-menu__label-text')?.textContent,
      bodyOverflow: document.body.style.overflow,
      expanded: document.querySelector('.menu-toggle').getAttribute('aria-expanded'),
      toggleText: document.querySelector('.menu-toggle').innerText.trim(),
      scrim: { x: sr.left, y: sr.top, w: sr.width, h: sr.height },
      mainScrollLocked: window.scrollY,
    };
  });
  check('Mobile drawer opens as glass sheet below pill, centered in gutters', opened.exists && opened.role === 'dialog' && opened.modal === 'true' && near(opened.rect.x, 16) && near(opened.rect.right, opened.vw - 16) && near(opened.gapFromPill, 10) && /blur\(16px\)/.test(opened.glass) && opened.rect.bottom <= opened.vh - 12 && opened.rect.bottom > opened.hdrBottom, JSON.stringify(opened.rect));
  check('Drawer lists 5 links fully inside, not clipped', opened.links.length === 5 && opened.links.every((l) => l.inPanel && l.h >= 44) && opened.links.map((l) => l.label).join(',') === 'Home,Fabrics,Craft,About,Contact', JSON.stringify(opened.links));
  check('Drawer fits content at 390×844 without scroll', !opened.scrollable && opened.rect.y >= 0 && opened.rect.bottom <= opened.vh, `scrollH=${opened.panelScrollH} clientH=${opened.panelClientH}`);
  check('Drawer scrim covers viewport', opened.scrim.x === 0 && opened.scrim.y === 0 && opened.scrim.w === opened.vw && opened.scrim.h === opened.vh, JSON.stringify(opened.scrim));
  check('Menu open: focus lands on Home, body locked, toggle says Close', opened.activeInPanel && opened.activeLabel === 'Home' && opened.bodyOverflow === 'hidden' && opened.expanded === 'true' && opened.toggleText === 'Close', JSON.stringify({ active: opened.activeLabel, over: opened.bodyOverflow, expanded: opened.expanded, text: opened.toggleText }));

  // Focus trap forward
  const fwd = [];
  let escaped = false;
  for (let i = 0; i < 9; i += 1) {
    await page.keyboard.press('Tab');
    const step = await page.evaluate(() => {
      const el = document.activeElement;
      return { label: el.querySelector?.('.sr-only')?.textContent || el.getAttribute('aria-label') || el.innerText?.replace(/\s+/g, ' ').trim() || el.className, inScope: Boolean(el.closest('.site-header') || el.closest('#mobile-menu')) };
    });
    fwd.push(step.label);
    if (!step.inScope) escaped = true;
  }
  check('Focus trap (Tab): stays across pill + drawer and wraps', !escaped && fwd.some((l) => l.includes('Home')) && fwd.includes('info@premtextile.in'), fwd.join(' > '));

  // Focus trap backward
  const back = [];
  let backEscaped = false;
  for (let i = 0; i < 9; i += 1) {
    await page.keyboard.press('Shift+Tab');
    const step = await page.evaluate(() => {
      const el = document.activeElement;
      return { label: el.querySelector?.('.sr-only')?.textContent || el.getAttribute('aria-label') || el.innerText?.replace(/\s+/g, ' ').trim() || el.className, inScope: Boolean(el.closest('.site-header') || el.closest('#mobile-menu')) };
    });
    back.push(step.label);
    if (!step.inScope) backEscaped = true;
  }
  check('Focus trap (Shift+Tab): stays inside pill + drawer', !backEscaped, back.join(' > '));

  // Escape closes and returns focus to toggle
  await page.keyboard.press('Escape');
  await page.waitForTimeout(350);
  const closedByEsc = await page.evaluate(() => ({
    exists: Boolean(document.querySelector('#mobile-menu')), expanded: document.querySelector('.menu-toggle').getAttribute('aria-expanded'),
    over: document.body.style.overflow, active: document.activeElement?.className, scrim: Boolean(document.querySelector('.mobile-menu__scrim')),
  }));
  check('Escape closes drawer, unlocks body, returns focus to toggle', !closedByEsc.exists && !closedByEsc.scrim && closedByEsc.expanded === 'false' && closedByEsc.over === '' && String(closedByEsc.active).includes('menu-toggle'), JSON.stringify(closedByEsc));

  // Scrim click closes
  await page.locator('.menu-toggle').tap();
  await page.waitForTimeout(550);
  await page.locator('.mobile-menu__scrim').tap({ position: { x: 8, y: 8 } });
  await page.waitForTimeout(350);
  check('Tapping scrim closes drawer', await page.evaluate(() => !document.querySelector('#mobile-menu') && document.body.style.overflow === ''));

  // Drawer link closes + navigates to Craft
  await page.locator('.menu-toggle').tap();
  await page.waitForTimeout(550);
  await page.locator('#mobile-menu a[href="#craft"]').tap();
  await page.waitForTimeout(950);
  const navResult = await page.evaluate(() => {
    const pill = document.querySelector('.site-header').getBoundingClientRect();
    const craft = document.querySelector('#craft').getBoundingClientRect();
    const heading = document.querySelector('#craft .section-heading, #craft h2');
    return { menu: Boolean(document.querySelector('#mobile-menu')), over: document.body.style.overflow, expanded: document.querySelector('.menu-toggle').getAttribute('aria-expanded'), craftTop: craft.top, pillBottom: pill.bottom, headingTop: heading ? heading.getBoundingClientRect().top : null, active: document.querySelector('.site-nav__link.is-active .sr-only')?.textContent };
  });
  check('Drawer link closes and lands Craft below pill', !navResult.menu && navResult.over === '' && navResult.expanded === 'false' && navResult.craftTop >= navResult.pillBottom - 1 && navResult.headingTop > navResult.pillBottom, JSON.stringify(navResult));

  // While open, resize past 600 closes drawer
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.locator('.menu-toggle').tap();
  await page.waitForTimeout(400);
  await page.setViewportSize({ width: 900, height: 900 });
  await page.waitForTimeout(500);
  const resized = await page.evaluate(() => ({ menu: Boolean(document.querySelector('#mobile-menu')), over: document.body.style.overflow, nav: getComputedStyle(document.querySelector('.site-nav')).display, toggle: getComputedStyle(document.querySelector('.menu-toggle')).display }));
  check('Crossing above 600px closes drawer and restores text nav', !resized.menu && resized.over === '' && resized.nav !== 'none' && resized.toggle === 'none', JSON.stringify(resized));

  check('No console/page errors on mobile', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

/* ---------------- 320 narrow + reduced motion ---------------- */
{
  const ctx = await browser.newContext({ viewport: { width: 320, height: 700 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await load(page);
  const narrow = await page.evaluate(() => {
    const h = document.querySelector('.site-header').getBoundingClientRect();
    const mark = document.querySelector('.site-header .wordmark__text').getBoundingClientRect();
    const toggle = document.querySelector('.menu-toggle').getBoundingClientRect();
    return { x: h.left, right: h.right, gap: toggle.left - mark.right, toggleRight: toggle.right, hdrRight: h.right, markW: mark.width, overflow: document.documentElement.scrollWidth > innerWidth };
  });
  check('320px: pill, wordmark and toggle all fit without crowding', near(narrow.x, 16) && near(narrow.right, 304) && narrow.gap >= 8 && narrow.toggleRight <= narrow.hdrRight - 4 && !narrow.overflow, JSON.stringify(narrow));
  await page.locator('.menu-toggle').tap();
  await page.waitForTimeout(650);
  const narrowMenu = await page.evaluate(() => {
    const p = document.querySelector('#mobile-menu').getBoundingClientRect();
    const links = [...document.querySelectorAll('.mobile-menu__link')].map((a) => a.getBoundingClientRect());
    const email = document.querySelector('.mobile-menu__email').getBoundingClientRect();
    const panel = document.querySelector('#mobile-menu');
    const foot = document.querySelector('.mobile-menu__foot').getBoundingClientRect();
    return { x: p.x, right: p.right, top: p.top, bottom: p.bottom, vh: innerHeight, vw: innerWidth, scrollable: panel.scrollHeight > panel.clientHeight, scrollH: panel.scrollHeight, clientH: panel.clientHeight, lastLinkBottom: links.at(-1).bottom, footBottom: foot.bottom, emailRight: email.right, overflowX: document.documentElement.scrollWidth > innerWidth };
  });
  check('320×700: drawer fits or scrolls internally within viewport', near(narrowMenu.x, 16) && near(narrowMenu.right, 304) && narrowMenu.top >= 84 && narrowMenu.bottom <= narrowMenu.vh && !narrowMenu.overflowX, JSON.stringify(narrowMenu));
  await page.screenshot({ path: 'C:/Users/91866/AppData/Local/Temp/opencode/prem-qa/hdr-320-menu-scrolled.png' });
  await ctx.close();
}
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await load(page);
  const rm = await page.evaluate(() => {
    const a = [...document.querySelectorAll('.site-nav__link')].find((el) => el.querySelector('.sr-only')?.textContent === 'Home');
    const copy = a.querySelector('.site-nav__char-copy');
    const panel = getComputedStyle(document.querySelector('.site-header'));
    return { dur: getComputedStyle(copy).transitionDuration, delay: getComputedStyle(copy).transitionDelay, hdrTransition: panel.transitionDuration };
  });
  await page.locator('nav[aria-label="Primary"]').getByRole('link', { name: 'About', exact: true }).hover();
  await page.waitForTimeout(120);
  const rmHover = await page.evaluate(() => {
    const a = [...document.querySelectorAll('.site-nav__link')].find((el) => el.querySelector('.sr-only')?.textContent === 'About');
    const char = a.querySelector('.site-nav__char');
    const cr = char.getBoundingClientRect();
    const alt = char.querySelector('.site-nav__char-copy--alt').getBoundingClientRect();
    return { altOffset: Math.round((alt.top - cr.top) * 10) / 10, color: getComputedStyle(char.querySelector('.site-nav__char-copy--alt')).color };
  });
  check('Reduced motion: roll transitions removed and state snaps instantly', rm.dur === '0s' && rm.delay === '0s' && near(rmHover.altOffset, 0) && rmHover.color === 'rgb(184, 93, 59)', JSON.stringify({ rm, rmHover }));
  await ctx.close();
}

/* ---------------- Axe: desktop, hover, mobile, drawer ---------------- */
async function runAxe(page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => window.axe.run(document, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
  }));
}
function reportAxe(tag, res) {
  console.log(`\n===== AXE ${tag}: ${res.violations.length} violations, ${res.passes.length} passes, ${res.incomplete.length} incomplete =====`);
  for (const v of res.violations) {
    console.log(`- [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} nodes)`);
    v.nodes.slice(0, 6).forEach((n) => console.log(`    ${n.target.join(' ')} :: ${n.failureSummary?.replace(/\n/g, ' ').slice(0, 260)}`));
  }
  for (const inc of res.incomplete) {
    console.log(`- [incomplete:${inc.impact}] ${inc.id}: ${inc.help} (${inc.nodes.length} nodes)`);
    inc.nodes.slice(0, 3).forEach((n) => console.log(`    ${n.target.join(' ')} :: ${n.failureSummary?.replace(/\n/g, ' ').slice(0, 200)}`));
  }
  check(`Axe ${tag}: zero violations`, res.violations.length === 0, res.violations.map((v) => `${v.id}(${v.nodes.length})`).join(', '));
}
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await load(page);
  reportAxe('desktop default', await runAxe(page));
  await page.locator('nav[aria-label="Primary"]').getByRole('link', { name: 'Fabrics', exact: true }).hover();
  await page.waitForTimeout(900);
  reportAxe('desktop hover (terracotta roll)', await runAxe(page));
  await ctx.close();
}
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await load(page);
  reportAxe('mobile default', await runAxe(page));
  await page.locator('.menu-toggle').tap();
  await page.waitForTimeout(650);
  reportAxe('mobile drawer open', await runAxe(page));
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n===== ${results.length - failed.length}/${results.length} checks passed =====`);
if (failed.length) console.log('FAILED:\n' + failed.map((f) => `- ${f.name} — ${f.detail}`).join('\n'));
process.exit(failed.length ? 1 : 0);
