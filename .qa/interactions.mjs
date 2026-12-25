import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass: Boolean(pass), detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} — ${name}${detail ? ` :: ${detail}` : ''}`);
};

/* ---------------- Desktop interactions ---------------- */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1800);

  // Fonts
  const fontInfo = await page.evaluate(() => ({
    h1: getComputedStyle(document.querySelector('h1')).fontFamily,
    body: getComputedStyle(document.body).fontFamily,
    loaded: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight}`).filter((v, i, a) => a.indexOf(v) === i),
  }));
  check('Fonts: serif display on h1', /Cormorant Garamond/.test(fontInfo.h1), fontInfo.h1);
  check('Fonts: sans body', /Plus Jakarta Sans/.test(fontInfo.body), fontInfo.body);
  check('Fonts loaded', fontInfo.loaded.length >= 5, fontInfo.loaded.join(', '));

  // Swatches
  await page.locator('.fabrics').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const ids = ['percale', 'sateen', 'jacquard', 'muslin', 'twill'];
  const expectedNames = { percale: 'Percale', sateen: 'Sateen', jacquard: 'Jacquard', muslin: 'Muslin', twill: 'Twill' };
  for (const id of ids) {
    await page.locator(`.swatch--${id}`).click();
    await page.waitForTimeout(500);
    const state = await page.evaluate((fid) => {
      const pressed = [...document.querySelectorAll('.swatch')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.fabric);
      const dossier = document.querySelector('.dossier');
      return {
        pressed,
        dossierName: dossier.querySelector('.dossier__name').textContent,
        dossierFabric: dossier.dataset.fabric,
        heading: dossier.querySelector('.dossier__name').textContent,
        live: document.querySelector('.fabrics [role="status"]').textContent.trim(),
      };
    }, id);
    check(`Swatch ${id} selects + updates dossier`, state.pressed.length === 1 && state.pressed[0] === id && state.dossierFabric === id && state.dossierName === expectedNames[id], JSON.stringify(state));
  }

  // Hover veil
  await page.locator('.swatch--muslin').click();
  await page.waitForTimeout(300);
  await page.locator('.swatch--muslin').scrollIntoViewIfNeeded();
  await page.mouse.move(5, 5);
  await page.waitForTimeout(300);
  const veilBefore = await page.evaluate(() => {
    const v = document.querySelector('.swatch--muslin .swatch__veil');
    return { opacity: getComputedStyle(v).opacity };
  });
  await page.locator('.swatch--muslin').hover();
  await page.waitForTimeout(600);
  const veilAfter = await page.evaluate(() => {
    const v = document.querySelector('.swatch--muslin .swatch__veil');
    const r = v.getBoundingClientRect();
    const f = v.closest('.swatch__fabric').getBoundingClientRect();
    return { opacity: getComputedStyle(v).opacity, insideFabric: r.top >= f.top - 1 && r.bottom <= f.bottom + 1 };
  });
  check('Hover veil hidden before hover', veilBefore.opacity === '0', JSON.stringify(veilBefore));
  check('Hover veil reveals on hover, within fabric', veilAfter.opacity === '1' && veilAfter.insideFabric, JSON.stringify(veilAfter));

  // Dossier CTA seeds message
  await page.locator('.dossier__cta').click();
  await page.waitForTimeout(1200);
  const seeded = await page.inputValue('#enquiry-message');
  check('Dossier CTA pre-fills message and reaches contact', seeded.includes('Muslin') && seeded.includes('Oat'), seeded.slice(0, 120));
  const contactInView = await page.evaluate(() => {
    const r = document.querySelector('#contact').getBoundingClientRect();
    return { top: Math.round(r.top), scrollY: Math.round(window.scrollY) };
  });
  check('Contact section scrolled into view', contactInView.top <= 120 && contactInView.top > -50, JSON.stringify(contactInView));

  // Validation: clear message, button must not move when the blur error appears
  const btnBefore = await page.locator('.button-primary').boundingBox();
  await page.fill('#enquiry-message', '');
  const btnAfter = await page.locator('.button-primary').boundingBox();
  check('Submit button does not shift when a blur error appears', Math.abs(btnBefore.y - btnAfter.y) < 0.5, `${btnBefore.y} -> ${btnAfter.y}`);
  await page.click('.button-primary');
  await page.waitForTimeout(250);
  const errState = await page.evaluate(() => ({
    active: document.activeElement?.id,
    nameErr: document.querySelector('#enquiry-name-error')?.textContent,
    emailErr: document.querySelector('#enquiry-email-error')?.textContent,
    msgErr: document.querySelector('#enquiry-message-error')?.textContent,
    nameInvalid: document.querySelector('#enquiry-name').getAttribute('aria-invalid'),
    emailInvalid: document.querySelector('#enquiry-email').getAttribute('aria-invalid'),
    msgInvalid: document.querySelector('#enquiry-message').getAttribute('aria-invalid'),
    statusText: document.querySelector('.contact__status-region')?.textContent.trim(),
  }));
  check('Empty submit shows errors and focuses name', errState.active === 'enquiry-name' && errState.nameErr && errState.emailErr && errState.msgErr && errState.statusText === '', JSON.stringify(errState));
  check('aria-invalid set on invalid fields', errState.nameInvalid === 'true' && errState.emailInvalid === 'true' && errState.msgInvalid === 'true');

  // Blur validation on email
  await page.fill('#enquiry-email', 'not-an-email');
  await page.locator('#enquiry-email').blur();
  await page.waitForTimeout(150);
  const emailErr = await page.locator('#enquiry-email-error').textContent();
  check('Invalid email error on blur', /Check the email address for typos/.test(emailErr), emailErr);
  const errorWraps = await page.evaluate(() => {
    const check = (sel) => {
      const el = document.querySelector(sel);
      const r = el.getBoundingClientRect();
      const lh = parseFloat(getComputedStyle(el).lineHeight);
      return { sel, height: Math.round(r.height), lines: Math.round(r.height / lh) };
    };
    return [check('.field__error')];
  });

  // Fill name, invalid email, message -> first invalid should be email
  await page.fill('#enquiry-name', 'Asha Rao');
  await page.fill('#enquiry-message', 'Need percale sheets for a small hotel.');
  await page.click('.button-primary');
  await page.waitForTimeout(200);
  const focusAfter = await page.evaluate(() => document.activeElement?.id);
  check('Focus moves to first invalid (email)', focusAfter === 'enquiry-email', focusAfter);

  // Valid submit
  await page.fill('#enquiry-email', 'asha@example.com');
  await page.click('.button-primary');
  await page.waitForTimeout(300);
  const afterSubmit = await page.evaluate(() => ({
    url: location.href,
    status: document.querySelector('.contact__status')?.textContent.replace(/\s+/g, ' ').trim(),
    errorsLeft: document.querySelectorAll('.field__error').length,
  }));
  console.log('After valid submit:', afterSubmit);
  check('Valid submit reports email-app status', afterSubmit.status?.includes('Your email app is opening'), afterSubmit.status || 'no status');
  check('No field errors after valid submit', afterSubmit.errorsLeft === 0);
  check('No console/page errors on desktop', errors.length === 0, errors.join(' | '));

  // Active nav via scroll
  await page.evaluate(() => document.querySelector('#craft').scrollIntoView());
  await page.waitForTimeout(700);
  const navActiveCraft = await page.evaluate(() => document.querySelector('.site-nav__link.is-active .sr-only')?.textContent);
  check('Active nav updates on scroll to Craft', navActiveCraft === 'Craft', navActiveCraft || 'none');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  const navActiveHome = await page.evaluate(() => document.querySelector('.site-nav__link.is-active .sr-only')?.textContent);
  check('Active nav Home at top', navActiveHome === 'Home', navActiveHome || 'none');

  // Keyboard: Tab order starts with skip link visible on focus (fresh page)
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  await page.keyboard.press('Tab');
  await page.waitForTimeout(400);
  const firstTab = await page.evaluate(() => {
    const el = document.activeElement;
    const r = el.getBoundingClientRect();
    return { cls: el.className, text: el.textContent.trim(), top: Math.round(r.top), visible: r.top >= 0 && r.bottom <= window.innerHeight };
  });
  check('First Tab reaches visible skip link', String(firstTab.cls).includes('skip-link') && firstTab.visible, JSON.stringify(firstTab));

  await ctx.close();
}

/* ---------------- Mobile menu + touch ---------------- */
{
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);

  // mobile menu
  await page.locator('.menu-toggle').click();
  await page.waitForTimeout(500);
  const openState = await page.evaluate(() => ({
    expanded: document.querySelector('.menu-toggle').getAttribute('aria-expanded'),
    bodyOverflow: document.body.style.overflow,
    menuExists: Boolean(document.querySelector('#mobile-menu')),
    active: document.activeElement?.textContent.replace(/\s+/g, ' ').trim(),
    activeInMenu: Boolean(document.activeElement?.closest('#mobile-menu')),
    links: document.querySelectorAll('#mobile-menu a').length,
  }));
  check('Mobile menu opens with aria-expanded and body lock', openState.expanded === 'true' && openState.bodyOverflow === 'hidden' && openState.menuExists, JSON.stringify(openState));
  check('Focus moves into mobile menu (first link)', openState.activeInMenu, openState.active);

  // Focus trap: shift+tab walks backwards inside the open header only and wraps
  const sequence = [];
  let escaped = false;
  for (let i = 0; i < 10; i += 1) {
    await page.keyboard.press('Shift+Tab');
    const step = await page.evaluate(() => {
      const el = document.activeElement;
      return {
        label: el.getAttribute('aria-label') || el.querySelector?.('.sr-only')?.textContent || el.textContent.replace(/\s+/g, ' ').trim() || el.className,
        cls: String(el.className),
        inHeader: Boolean(el.closest('.site-header') || el.closest('#mobile-menu')),
      };
    });
    sequence.push(step.label);
    if (!step.inHeader) escaped = true;
  }
  check('Focus trap: Shift+Tab stays within open header and wraps', !escaped && sequence.includes('info@premtextile.in') && sequence.filter((s) => s === '01Home').length >= 1, sequence.join(' > '));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  await page.locator('.menu-toggle').click();
  await page.waitForTimeout(350);
  // Now Tab forward through every item; must stay inside header
  const fwd = [];
  let fwdEscaped = false;
  for (let i = 0; i < 10; i += 1) {
    await page.keyboard.press('Tab');
    const step = await page.evaluate(() => {
      const el = document.activeElement;
      return { label: el.getAttribute('aria-label') || el.querySelector?.('.sr-only')?.textContent || el.textContent.replace(/\s+/g, ' ').trim(), inHeader: Boolean(el.closest('.site-header') || el.closest('#mobile-menu')) };
    });
    fwd.push(step.label);
    if (!step.inHeader) fwdEscaped = true;
  }
  check('Focus trap: Tab stays within open header and wraps', !fwdEscaped && fwd.includes('01Home') && fwd.includes('info@premtextile.in'), fwd.join(' > '));

  // Escape closes
  await page.keyboard.press('Escape');
  await page.waitForTimeout(350);
  const closed = await page.evaluate(() => ({
    expanded: document.querySelector('.menu-toggle').getAttribute('aria-expanded'),
    menu: Boolean(document.querySelector('#mobile-menu')),
    bodyOverflow: document.body.style.overflow,
    active: document.activeElement?.className,
  }));
  check('Escape closes menu, unlocks body, returns focus to toggle', closed.expanded === 'false' && !closed.menu && closed.bodyOverflow === '' && String(closed.active).includes('menu-toggle'), JSON.stringify(closed));

  // Swatch + pinned veil on mobile
  await page.locator('.fabrics').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const initialVeil = await page.evaluate(() => ({
    selected: document.querySelector('.swatch.is-selected')?.dataset.fabric,
    pinned: getComputedStyle(document.querySelector('.swatch.is-selected .swatch__veil')).opacity,
    other: getComputedStyle(document.querySelector('.swatch--sateen .swatch__veil')).opacity,
  }));
  check('Mobile: selected swatch pins veil; unselected hidden', initialVeil.selected === 'percale' && initialVeil.pinned === '1' && initialVeil.other === '0', JSON.stringify(initialVeil));

  await page.locator('.swatch--jacquard').tap();
  await page.waitForTimeout(550);
  const afterTap = await page.evaluate(() => ({
    selected: document.querySelector('.swatch.is-selected')?.dataset.fabric,
    pressed: document.querySelector('.swatch--jacquard').getAttribute('aria-pressed'),
    pinned: getComputedStyle(document.querySelector('.swatch--jacquard .swatch__veil')).opacity,
    prevPinned: getComputedStyle(document.querySelector('.swatch--percale .swatch__veil')).opacity,
    dossier: document.querySelector('.dossier__name').textContent,
    veilText: document.querySelector('.swatch--jacquard .swatch__veil').textContent.replace(/\s+/g, ' ').trim(),
    veilFits: (() => {
      const v = document.querySelector('.swatch--jacquard .swatch__veil').getBoundingClientRect();
      const f = document.querySelector('.swatch--jacquard .swatch__fabric').getBoundingClientRect();
      return v.top >= f.top - 1 && v.bottom <= f.bottom + 1;
    })(),
  }));
  check('Mobile: tapping Jacquard updates dossier + pins veil', afterTap.selected === 'jacquard' && afterTap.pressed === 'true' && afterTap.pinned === '1' && afterTap.prevPinned === '0' && afterTap.dossier === 'Jacquard', JSON.stringify(afterTap));
  check('Mobile: pinned veil fits inside fabric', afterTap.veilFits, afterTap.veilText);

  // Mobile menu closes when nav link clicked
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await page.locator('.menu-toggle').click();
  await page.waitForTimeout(450);
  await page.locator('#mobile-menu a[href="#craft"]').click();
  await page.waitForTimeout(900);
  const afterNav = await page.evaluate(() => ({
    menu: Boolean(document.querySelector('#mobile-menu')),
    expanded: document.querySelector('.menu-toggle').getAttribute('aria-expanded'),
    bodyOverflow: document.body.style.overflow,
    scrollY: Math.round(window.scrollY),
    craftTop: Math.round(document.querySelector('#craft').getBoundingClientRect().top),
  }));
  check('Mobile: nav link closes menu and scrolls to section', !afterNav.menu && afterNav.expanded === 'false' && afterNav.bodyOverflow === '' && Math.abs(afterNav.craftTop) < 130, JSON.stringify(afterNav));
  check('No console/page errors on mobile', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

/* ---------------- Reduced motion ---------------- */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  const rm = await page.evaluate(() => {
    const heroLine = document.querySelector('.hero__line > span');
    const frame = document.querySelector('.hero__frame');
    const hiddenReveal = [...document.querySelectorAll('[data-reveal]')].filter((el) => getComputedStyle(el).opacity === '0').length;
    const willReveal = document.querySelectorAll('.will-reveal').length;
    const swatchAnim = getComputedStyle(document.querySelector('.swatch__inner')).transitionDuration;
    return {
      heroLineAnim: getComputedStyle(heroLine).animationName,
      frameAnim: getComputedStyle(frame).animationName,
      hiddenReveal,
      willReveal,
      swatchTransition: swatchAnim,
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
      heroLineOpacity: getComputedStyle(heroLine).opacity,
      frameClip: getComputedStyle(frame).clipPath,
    };
  });
  check('Reduced motion: hero animations disabled', rm.heroLineAnim === 'none' && rm.frameAnim === 'none', JSON.stringify(rm));
  check('Reduced motion: no reveal hidden / no will-reveal classes', rm.hiddenReveal === 0 && rm.willReveal === 0);
  check('Reduced motion: transitions disabled', rm.swatchTransition === '0s', rm.swatchTransition);
  await ctx.close();
}

/* ---------------- Overflow across widths ---------------- */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 360, 390, 480, 640, 768, 820, 900, 1024, 1120, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(350);
    const o = await page.evaluate(() => {
      const doc = document.documentElement;
      const bad = [];
      const vw = window.innerWidth;
      document.querySelectorAll('body *').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && (r.right > vw + 1 || r.left < -1)) {
          const cs = getComputedStyle(el);
          // ignore elements in clipped ancestors (e.g. hero figure bleed if any)
          let clipped = false;
          let p = el.parentElement;
          while (p && p !== document.body) {
            const pcs = getComputedStyle(p);
            if (pcs.overflowX === 'hidden' || pcs.overflowX === 'clip') {
              clipped = true;
              break;
            }
            p = p.parentElement;
          }
          if (!clipped && cs.position !== 'fixed') bad.push(`${el.tagName.toLowerCase()}.${String(el.className.baseVal ?? el.className).split(' ')[0]}:${Math.round(r.left)}..${Math.round(r.right)}`);
        }
      });
      return { sw: doc.scrollWidth, iw: window.innerWidth, bad: bad.slice(0, 8) };
    });
    check(`No horizontal overflow at ${width}px`, o.sw <= o.iw && o.bad.length === 0, JSON.stringify(o));
  }
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n===== ${results.length - failed.length}/${results.length} checks passed =====`);
if (failed.length) console.log('FAILED:', failed.map((f) => `${f.name} — ${f.detail}`).join('\n'));
process.exit(failed.length ? 1 : 0);
