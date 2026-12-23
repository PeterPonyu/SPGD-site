import { test, expect } from '@playwright/test';

// The published site, or any copy of it:  SITE_URL=http://127.0.0.1:8000/SPGD-site/ npm test
const SITE = (process.env.SITE_URL || 'https://peterponyu.github.io/SPGD-site/').replace(/\/?$/, '/');
const CODE = 'https://github.com/PeterPonyu/SPGD-site';
const ARCHIVE = 'https://doi.org/10.5281/zenodo.21869990';
const OLD_ADDRESSES = { 'methods/': 'undo', 'evidence/': 'studied', 'results/': 'code', 'claims/': 'limits' };

test.describe('links and addresses', () => {
  test('the page opens', async ({ page }) => {
    const answer = await page.goto(SITE);
    expect(answer?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
  });

  for (const [address, section] of Object.entries(OLD_ADDRESSES)) {
    test(`/${address} leads to #${section}`, async ({ page, request }) => {
      const answer = await request.get(SITE + address);
      expect(answer.status()).toBe(200);
      expect(await answer.text(), 'a normal link for readers without a refresh').toContain(`href="../#${section}"`);
      await page.goto(SITE + address);
      await page.waitForURL(`${SITE}#${section}`);
      await expect(page.locator(`#${section}`)).toBeVisible();
    });
  }

  test('home, SCPortal, code and archive are linked', async ({ page }) => {
    await page.goto(SITE);
    for (const href of ['https://peterponyu.github.io/', 'https://peterponyu.github.io/scportal/', CODE, ARCHIVE]) {
      await expect(page.locator(`a[href="${href}"]`).first(), href).toBeVisible();
    }
  });

  test('links inside the page have a target, an unknown address gives the 404 page', async ({ page }) => {
    await page.goto(SITE);
    const missing = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map((a) => a.hash.slice(1)).filter((id) => !document.getElementById(id)));
    expect(missing).toEqual([]);
    const answer = await page.goto(SITE + 'no-such-page/');
    expect(answer?.status()).toBe(404);
    await expect(page.locator('main a').first()).toBeVisible();
  });
});

test.describe('nothing goes out that must stay in', () => {
  test('no results, no pictures of results, no local paths, no submission talk', async ({ page, request }) => {
    for (const file of ['', '404.html', 'slide.js', 'tissue.js', ...Object.keys(OLD_ADDRESSES)]) {
      const text = await (await request.get(SITE + file)).text();
      expect(text.match(/0\.203|\bSOTA\b|unpublished|未发表|fig_spatial|DestVI|competitive with default|\/home\/[a-z]|<img\b/i)?.[0], file).toBeUndefined();
      expect(text.match(/under review|submitted to|manuscript|preprint|\bintended\b|reviewer faq|portal inputs|bibtex/i)?.[0], file).toBeUndefined();
    }
    await page.goto(SITE);
    expect((await request.get(SITE + 'media/fig_spatial.png')).status()).toBe(404);
  });

  test('the archive is the only DOI, and no private repository is linked', async ({ page }) => {
    await page.goto(SITE);
    const links = await page.locator('a[href]').evaluateAll((a) => a.map((x) => x.href));
    expect([...new Set(links.filter((u) => /doi\.org/.test(u)))]).toEqual([ARCHIVE]);
    expect(links.filter((u) => /PeterPonyu\/HetCLOP/i.test(u))).toEqual([]);
  });

  test('every request stays on the site', async ({ page }) => {
    const others = [];
    page.on('request', (r) => { if (/^https?:/.test(r.url()) && !r.url().startsWith(new URL(SITE).origin)) others.push(r.url()); });
    await page.goto(SITE, { waitUntil: 'networkidle' });
    expect(others).toEqual([]);
  });
});

test.describe('the drawing works for everyone', () => {
  test('by keyboard and by choosing a spot size', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(SITE);
    const shares = () => page.locator('.types b').allInnerTexts();
    const before = await shares();
    expect(Math.abs(before.reduce((t, v) => t + parseInt(v, 10), 0) - 100)).toBeLessThanOrEqual(3);
    await page.locator('.slide-lens').focus();
    await page.keyboard.press('ArrowLeft');
    await expect.poll(shares).not.toEqual(before);
    await expect(page.locator('.said')).toContainText('cells');
    await page.locator('.sizes input[value="16"]').check({ force: true });
    await expect(page.locator('.told')).toContainText('16 µm');
    expect(errors).toEqual([]);
  });

  test('the sum can be undone', async ({ page }) => {
    await page.goto(SITE);
    await page.locator('.solve').click();
    await expect(page.locator('.off')).toHaveText('0 %');
    expect(await page.locator('.knobs output').allInnerTexts()).toEqual(await page.locator('.types b').allInnerTexts());
  });

  test('names, labels and a text for the drawing', async ({ page }) => {
    await page.goto(SITE);
    const nameless = await page.evaluate(() => [...document.querySelectorAll('a[href],button,input')].filter((e) => !(e.textContent.trim() || e.getAttribute('aria-label') || e.labels?.length)).map((e) => e.outerHTML.slice(0, 80)));
    expect(nameless).toEqual([]);
    const levels = await page.locator('h1,h2,h3').evaluateAll((h) => h.map((e) => +e.tagName[1]));
    expect(levels.every((l, i) => i === 0 || l <= levels[i - 1] + 1)).toBe(true);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('.skip')).toHaveAttribute('href', '#main');
    await expect(page.locator('figcaption')).toContainText('Drawing, not data');
  });

  for (const width of [1280, 768, 390, 320]) {
    test(`no sideways scrolling at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(SITE);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    });
  }
});
