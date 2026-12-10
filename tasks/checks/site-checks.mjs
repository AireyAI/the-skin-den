// The Skin Den — public site regression checks.
// Usage (from the project root):  node tasks/checks/site-checks.mjs [baseUrl]
//   baseUrl defaults to the local preview, http://127.0.0.1:4318 (start it with: node preview-safe.mjs)
//   Use https://theskinden.co.uk to check the live site.
// Prints one PASS/FAIL line per check and exits 1 if anything failed.
// Kept in tasks/, which _config.yml excludes from the published site.
import puppeteer from 'puppeteer';

const BASE = (process.argv[2] || 'http://127.0.0.1:4318').replace(/\/$/, '');
// The local preview server answers missing paths with plain text, does not serve .mjs files and is not
// an origin the account API accepts, so on a local run the 404 page is checked directly and the two
// apps are skipped (they do not use the public site's stylesheets).
const LOCAL = /127\.0\.0\.1|localhost/.test(BASE);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const results = [];
const skip = (name, why) => results.push(`SKIP  ${name}  — ${why}`);
const ok = (name, pass, info = '') => results.push(`${pass ? 'PASS' : 'FAIL'}  ${name}${info && !pass ? '  — ' + info : ''}`);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ignorable = t => /manifest|favicon\.ico/i.test(t);

async function open(browser, path, w, h, opts = {}) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: opts.dpr || 1, isMobile: w < 700, hasTouch: w < 700 });
  if (opts.reduce) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  if (!opts.freshVisitor) await page.evaluateOnNewDocument(() => { try { localStorage.setItem('tsd-cookie-consent', 'declined'); } catch (e) {} });
  page.errs = [];
  page.on('pageerror', e => page.errs.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !ignorable(m.text()) && !/status of 404/.test(m.text())) page.errs.push(m.text()); });
  page.on('response', r => { if (r.status() >= 400 && !ignorable(r.url()) && !opts.expect404) page.errs.push(r.status() + ' ' + r.url().replace(BASE, '')); });
  page.ctx = ctx;
  await page.goto(BASE + path, { waitUntil: 'networkidle2', timeout: 45000 });
  await sleep(opts.settle ?? 1500);
  return page;
}
const close = p => p.ctx.close();

const browser = await puppeteer.launch({
  headless: 'new', executablePath: CHROME,
  args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});

// ── Desktop homepage ─────────────────────────────────────────────────────
let p = await open(browser, '/', 1440, 900, { settle: 4000 });
ok('desktop: no script errors on load', p.errs.length === 0, p.errs.join(' | '));
ok('desktop: hero film plays (large file)', await p.evaluate(() => { const f = document.querySelector('.hero__film'); return !!f && f.classList.contains('is-playing') && !f.paused && /room-loop\.mp4$/.test(f.currentSrc); }));
ok('desktop: hero photograph loaded', await p.$eval('.hero__media img', i => i.complete && i.naturalWidth > 0));
ok('desktop: headline is one h1 with the approved words', await p.$eval('h1', h => h.textContent.replace(/\s+/g, ' ').trim()) === 'Advanced skincare. Personalised treatments. Healthier skin.');
ok('desktop: the headline clears the photograph', await p.evaluate(() => Math.max(...[...document.querySelectorAll('.hero__title .line__in')].map(l => { const r = document.createRange(); r.selectNodeContents(l); return r.getBoundingClientRect().right; })) < document.querySelector('.hero__media').getBoundingClientRect().left + 40));
ok('desktop: no headline line is clipped', await p.evaluate(() => [...document.querySelectorAll('.hero__title .line')].every(l => l.scrollWidth <= l.clientWidth + 1)));
await p.evaluate(() => document.getElementById('treatments').scrollIntoView({ behavior: 'instant' })); await sleep(500);
await p.click('#tab-advanced'); await sleep(600);
ok('desktop: choosing Advanced shows only its panel', await p.evaluate(() => !document.getElementById('panel-advanced').hidden && document.getElementById('panel-facials').hidden && document.getElementById('tab-advanced').getAttribute('aria-selected') === 'true'));
await p.focus('#tab-advanced'); await p.keyboard.press('ArrowRight'); await sleep(400);
ok('desktop: ArrowRight moves to Skin Boosters', await p.evaluate(() => document.activeElement.id === 'tab-boosters' && !document.getElementById('panel-boosters').hidden));
await p.keyboard.press('End'); await sleep(300);
ok('desktop: End moves to Polynucleotides', await p.evaluate(() => document.activeElement.id === 'tab-polynucleotides' && !document.getElementById('panel-polynucleotides').hidden));
ok('desktop: focused category shows a visible focus ring', await p.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; }));
await p.evaluate(() => { location.hash = '#acne'; }); await sleep(900);
const acne = await p.evaluate(() => ({ top: Math.round(document.getElementById('acne').getBoundingClientRect().top), facials: !document.getElementById('panel-facials').hidden, cover: document.querySelector('.tabs').getBoundingClientRect().bottom }));
ok('desktop: #acne opens Facials and lands just below the pinned switcher', acne.facials && acne.top >= acne.cover && acne.top < 320, JSON.stringify(acne));
await p.click('.result'); await sleep(900);
const lb = await p.evaluate(() => ({ open: document.getElementById('lightbox').classList.contains('is-open'), counter: document.getElementById('lb-counter').textContent, focus: document.activeElement.id }));
ok('desktop: a before/after photo opens the viewer', lb.open && lb.counter === '1 / 3' && lb.focus === 'lb-close', JSON.stringify(lb));
await p.keyboard.press('ArrowRight'); await sleep(200);
ok('desktop: ArrowRight steps the viewer', await p.$eval('#lb-counter', e => e.textContent) === '2 / 3');
await p.keyboard.press('Escape'); await sleep(900);
ok('desktop: Escape closes the viewer and returns focus', await p.evaluate(() => document.getElementById('lightbox').hidden && document.activeElement.classList.contains('result')));
const missing = await p.evaluate(() => ['top', 'clinic', 'paths', 'about', 'treatments', 'before-afters', 'acne', 'panel-facials', 'panel-advanced', 'panel-boosters', 'panel-polynucleotides', 'reviews', 'book', 'booking-panel', 'booking-copy', 'booking-ctas', 'main'].filter(id => !document.getElementById(id)));
ok('desktop: every existing anchor is still present', missing.length === 0, missing.join(','));
const dead = await p.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href')).filter(h => h.length > 1 && !document.getElementById(h.slice(1))));
ok('desktop: no in-page link points nowhere', dead.length === 0, dead.join(','));
ok('desktop: no script errors after interacting', p.errs.length === 0, p.errs.join(' | '));
await close(p);

// ── Phone homepage ───────────────────────────────────────────────────────
p = await open(browser, '/', 390, 844, { dpr: 2, settle: 4000 });
ok('phone: no script errors on load', p.errs.length === 0, p.errs.join(' | '));
ok('phone: hero film plays (small file)', await p.evaluate(() => { const f = document.querySelector('.hero__film'); return !!f && f.classList.contains('is-playing') && !f.paused && /room-loop-720\.mp4$/.test(f.currentSrc); }));
ok('phone: no sideways scrolling', await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
ok('phone: hero words start below the sign in the photograph', await p.evaluate(() => { const h = document.querySelector('.hero'), pad = parseFloat(getComputedStyle(h).paddingTop); return pad > 300 && document.querySelector('.hero__label').getBoundingClientRect().top >= pad - 1; }));
ok('phone: booking button is on the first screen', await p.evaluate(() => { const b = document.querySelector('.hero .btn'); return !!b && b.getBoundingClientRect().bottom <= innerHeight; }));
await p.click('#burger'); await sleep(500);
ok('phone: Menu opens the drawer and moves focus into it', await p.evaluate(() => document.getElementById('mobile-drawer').classList.contains('is-open') && document.getElementById('burger').getAttribute('aria-expanded') === 'true' && document.activeElement.classList.contains('mobile-drawer__close')));
await p.keyboard.press('Escape'); await sleep(500);
ok('phone: Escape closes the drawer and returns focus', await p.evaluate(() => !document.getElementById('mobile-drawer').classList.contains('is-open') && document.activeElement.id === 'burger'));
await p.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' })); await sleep(600);
ok('phone: nav becomes the floating capsule once scrolled', await p.$eval('.nav', e => e.classList.contains('nav--floating')));
await p.evaluate(() => window.scrollTo({ top: document.getElementById('top').offsetHeight + 300, behavior: 'instant' })); await sleep(800);
ok('phone: book bar appears after the hero', await p.evaluate(() => document.body.classList.contains('past-hero')));
await p.evaluate(() => { const el = document.querySelector('#panel-facials .item:nth-of-type(4)'); window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 220, behavior: 'instant' }); }); await sleep(600);
const stuck = await p.evaluate(() => Math.round(document.querySelector('.tabs').getBoundingClientRect().top));
ok('phone: category switcher stays pinned under the nav', stuck >= 56 && stuck <= 80, 'switcher top=' + stuck);
await p.evaluate(() => document.getElementById('tab-boosters').click()); await sleep(700);
const sw = await p.evaluate(() => { const pr = document.getElementById('panel-boosters').getBoundingClientRect(); const tb = document.querySelector('.tabs').getBoundingClientRect(); return { shown: !document.getElementById('panel-boosters').hidden, gap: Math.round(pr.top - tb.bottom) }; });
ok('phone: a new category starts just under the switcher', sw.shown && sw.gap >= -2 && sw.gap <= 40, JSON.stringify(sw));
ok('phone: touch targets are at least 44px', await p.evaluate(() => [...document.querySelectorAll('.nav__burger, .tab, .hero .btn, .hero .link, .bookbar .btn, .bookbar__wa')].every(e => e.getBoundingClientRect().height >= 44)));
await close(p);

p = await open(browser, '/', 375, 667, { dpr: 2 });
ok('short phone: booking button is on the first screen', await p.evaluate(() => { const b = document.querySelector('.hero .btn'); return !!b && b.getBoundingClientRect().bottom <= innerHeight; }));
await close(p);

// ── Reduced motion ───────────────────────────────────────────────────────
p = await open(browser, '/', 1440, 900, { reduce: true });
ok('reduced motion: the film is never loaded', await p.evaluate(() => { const f = document.querySelector('.hero__film'); return !f || !f.currentSrc; }));
ok('reduced motion: hero content is fully visible', await p.evaluate(() => [...document.querySelectorAll('.hero__title, .hero__foot, .hero__label')].every(e => getComputedStyle(e).opacity === '1')));
await close(p);

// ── Cookie note ──────────────────────────────────────────────────────────
for (const [w, h, label] of [[390, 844, 'phone'], [375, 667, 'short phone']]) {
  p = await open(browser, '/', w, h, { dpr: 2, freshVisitor: true, settle: 3500 });
  const st = () => p.evaluate(() => { const c = document.getElementById('cookie'); return { shown: !c.hidden && c.classList.contains('is-visible'), stored: Object.keys(localStorage).length }; });
  ok(`${label}: no cookie note on the first screen`, !(await st()).shown);
  await p.evaluate(() => window.scrollTo({ top: document.getElementById('top').offsetHeight + 200, behavior: 'instant' })); await sleep(900);
  const s2 = await st();
  ok(`${label}: cookie note appears after the hero, nothing stored yet`, s2.shown && s2.stored === 0, JSON.stringify(s2));
  await p.click('#cookie-decline'); await sleep(400);
  ok(`${label}: "No thanks" closes it and is remembered`, !(await st()).shown && (await st()).stored === 1);
  await close(p);
}
p = await open(browser, '/', 1440, 900, { freshVisitor: true, settle: 3000 });
ok('desktop: cookie note appears shortly after load', await p.evaluate(() => !document.getElementById('cookie').hidden));
await close(p);


// ── Concern links (desktop and phone): each opens the right category and lands under the pinned switcher
const CONCERNS = [['#acne', 'panel-facials', 'acne'], ['#t-chemical-peel', 'panel-advanced', 't-chemical-peel'], ['#t-microneedling', 'panel-advanced', 't-microneedling'], ['#panel-boosters', 'panel-boosters', null], ['#t-vitaran-eyes', 'panel-polynucleotides', 't-vitaran-eyes'], ['#t-leave-it-up-to-rachel', 'panel-facials', 't-leave-it-up-to-rachel']];
for (const [w, h, label] of [[1440, 900, 'desktop'], [390, 844, 'phone']]) {
  const q = await open(browser, '/', w, h, { dpr: w < 700 ? 2 : 1 });
  if (!(await q.$('.concern'))) { skip(`${label}: concern links`, 'not on this build'); await close(q); continue; }
  for (const [href, panel, row] of CONCERNS) {
    await q.evaluate(() => { document.documentElement.classList.remove('smooth-scroll'); window.scrollTo({ top: 0, behavior: 'instant' }); }); await sleep(200);
    await q.evaluate(href => document.querySelector(`.concern[href="${href}"]`).click(), href); await sleep(700);
    const r = await q.evaluate((panel, row) => {
      const shown = !document.getElementById(panel).hidden;
      const bar = document.querySelector('.tabs').getBoundingClientRect().bottom;
      const el = row ? document.getElementById(row) : document.getElementById(panel);
      const top = el.getBoundingClientRect().top;
      return { shown, top: Math.round(top), bar: Math.round(bar), inView: top >= bar - 2 && top < innerHeight - 80 };
    }, panel, row);
    ok(`${label}: concern link ${href} opens the right treatment below the switcher`, r.shown && r.inView, JSON.stringify(r));
  }
  await close(q);
}
{
  const q = await open(browser, '/', 1440, 900);
  // Focusing the button scrolls the page; with smooth scrolling on, that glide would still be running
  // when the next step jumps, so switch it off for this block and let each scroll settle.
  await q.evaluate(() => document.documentElement.classList.remove('smooth-scroll'));
  if (await q.$('.concern')) {
    await q.evaluate(() => document.querySelector('.treatments__cta').focus()); await q.keyboard.press('Tab'); await sleep(400);
    ok('desktop: keyboard focus reaches the concern links', await q.evaluate(() => document.activeElement.classList.contains('concern')));
  } else skip('desktop: keyboard focus reaches the concern links', 'not on this build');
  await q.evaluate(() => { document.documentElement.classList.remove('smooth-scroll'); window.scrollTo({ top: 0, behavior: 'instant' }); });
  // The page glides there with smooth scrolling (about 2,900px), so allow the glide to finish
  if (await q.$('.firstvisit')) {
    await q.evaluate(() => document.querySelector('.firstvisit a[href="#t-skin-consultation"]').click()); await sleep(1800);
    const fv = await q.evaluate(() => ({ facials: !document.getElementById('panel-facials').hidden, top: Math.round(document.getElementById('t-skin-consultation').getBoundingClientRect().top), bar: Math.round(document.querySelector('.tabs').getBoundingClientRect().bottom), y: Math.round(scrollY), hash: location.hash }));
    ok('desktop: the first-visit link opens the Skin Consultation row', fv.facials && fv.top >= fv.bar - 2 && fv.top < 900, JSON.stringify(fv));
  } else skip('desktop: the first-visit link opens the Skin Consultation row', 'not on this build');
  await close(q);
}

// ── No JavaScript ────────────────────────────────────────────────────────
{
  const ctx = await browser.createBrowserContext(); const q = await ctx.newPage();
  await q.setJavaScriptEnabled(false); await q.setViewport({ width: 390, height: 844 });
  await q.goto(BASE + '/', { waitUntil: 'networkidle2' });
  ok('no JS: every treatment category is shown', await q.evaluate(() => [...document.querySelectorAll('.menu__panel')].filter(x => x.offsetHeight > 0).length === 4));
  if (await q.$('.concern[href="#t-chemical-peel"]')) {
    await q.click('.concern[href="#t-chemical-peel"]'); await sleep(500);
    ok('no JS: a concern link jumps to its treatment', await q.evaluate(() => { const t = document.getElementById('t-chemical-peel').getBoundingClientRect().top; return t > -5 && t < 200; }));
  }
  await ctx.close();
}

// ── Contrast on every page ───────────────────────────────────────────────
async function contrast(path, w, h) {
  const q = await open(browser, path, w, h, { settle: 2500, expect404: path.includes('missing') });
  const bad = await q.evaluate(() => {
    const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,\/]+/).map(parseFloat); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
    const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const over = (t, u) => ({ r: t.r * t.a + u.r * (1 - t.a), g: t.g * t.a + u.g * (1 - t.a), b: t.b * t.a + u.b * (1 - t.a), a: 1 });
    const out = [], seen = new Set(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const n = walk.currentNode; if (!n.textContent.trim()) continue;
      const el = n.parentElement; if (seen.has(el)) continue; seen.add(el);
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none' || !el.getClientRects().length) continue;
      if (el.closest('[hidden], .lightbox, .mobile-drawer, svg, script, style, noscript, .nav')) continue;  // the nav is judged by eye over the hero photo
      if (innerWidth <= 900 && el.closest('.hero')) continue;  // phone hero words sit over the photo's steam veil: judged by eye
      let op = 1, bgs = [];
      for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); op *= parseFloat(s.opacity); const b = parse(s.backgroundColor); if (b && b.a > 0) bgs.push(b); if (b && b.a === 1) break; }
      const fg0 = parse(cs.color); if (!fg0) continue;
      let bg = { r: 255, g: 255, b: 255, a: 1 }; for (const b of bgs.slice().reverse()) bg = over(b, bg);
      const fg = over({ ...fg0, a: fg0.a * op }, bg);
      const L1 = lum(fg), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      const size = parseFloat(cs.fontSize), large = size >= 24 || (size >= 18.66 && parseInt(cs.fontWeight) >= 700);
      if (op > 0.05 && ratio < (large ? 3 : 4.5)) out.push(`${ratio.toFixed(2)} "${n.textContent.trim().slice(0, 30)}"`);
    }
    return out;
  });
  ok(`contrast: ${path} at ${w}px`, bad.length === 0, bad.slice(0, 5).join(' | '));
  await close(q);
}
for (const [path, w] of [['/', 390], ['/', 1440], ['/faq.html', 390], ['/policy.html', 1280], [LOCAL ? '/404.html' : '/missing-page', 390]]) await contrast(path, w, 844);

// ── Other pages and apps load cleanly ────────────────────────────────────
for (const path of ['/faq.html', '/policy.html', '/account/', '/admin/']) {
  if (LOCAL && /account|admin/.test(path)) { skip(`${path}: loads cleanly`, 'live-only check (local preview limits)'); continue; }
  const q = await open(browser, path, 1280, 800, { settle: 2000 });
  ok(`${path}: loads with no failed requests or script errors`, q.errs.length === 0, q.errs.join(' | '));
  ok(`${path}: no sideways scrolling at 1280`, await q.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  await close(q);
}

await browser.close();
console.log(results.join('\n'));
const failed = results.filter(r => r.startsWith('FAIL')).length;
console.log(`${failed} failed of ${results.length - results.filter(r => r.startsWith('SKIP')).length} run, ${results.filter(r => r.startsWith('SKIP')).length} skipped  (${BASE})`);
process.exit(failed ? 1 : 0);
