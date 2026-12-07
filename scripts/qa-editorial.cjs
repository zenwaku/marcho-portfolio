const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const manifest = require('../src/data/portfolioData.json');

const url = process.env.QA_URL || 'http://127.0.0.1:5173/';
const widthList = [320, 390, 768, 1024, 1440, 1920];

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.QA_CHROME || undefined,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    const requests = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('request', (request) => requests.push(request.url()));
    page.on('response', (response) => {
      if (response.status() >= 400 && response.url().startsWith(new URL(url).origin)) errors.push(`${response.status()} ${response.url()}`);
    });
    await page.route('https://api.counterapi.dev/**', (route) => route.fulfill({ json: { count: 1 } }));
    await page.goto(url);
    await page.locator('h1').waitFor();
    assert.match(await page.locator('h1').innerText(), /^Marcho/);
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('[aria-labelledby]').evaluateAll((elements) => elements.filter((e) => !document.getElementById(e.getAttribute('aria-labelledby'))).length), 0);
    for (const [selector, count] of [['.deck-card', 12], ['.public-education-card', 3], ['.article-card', 10], ['.infographic-lab .media-card', 6], ['.video-list button', 2], ['button.credential-card, .mini-cert-card', 10], ['.experience li', 5]]) {
      assert.equal(await page.locator(selector).count(), count, selector);
    }
    assert.match(await page.getByRole('link', { name: 'Email Me', exact: true }).getAttribute('href'), /^mailto:marchoict@gmail\.com\?/);
    assert.equal(await page.locator('iframe, video, .evidence-canvas').count(), 0);
    assert.equal(requests.some((item) => /pdf\.worker|EvidenceScene|\.glb|\.mp4|\/projects\/.+\.html/.test(item)), false);

    const box = await page.locator('#work').boundingBox();
    assert.ok(box.y < 900, `Selected work starts at ${box.y}`);

    for (const width of widthList) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      const layout = await page.evaluate(() => {
        const width = document.documentElement.clientWidth;
        return {
          width, scrollWidth: document.documentElement.scrollWidth,
          outside: [...document.querySelectorAll('.site-chrome a, main h1, main h2, .button')].filter((e) => {
            const r = e.getBoundingClientRect();
            return r.width > 0 && (r.x < -1 || r.right > width + 1 || e.scrollWidth > e.clientWidth + 2);
          }).map((e) => e.textContent.trim()),
        };
      });
      assert.ok(layout.scrollWidth <= layout.width, `${width}: horizontal overflow`);
      assert.deepEqual(layout.outside, [], `${width}: clipped content`);
      assert.equal(await page.getByRole('navigation', { name: 'Primary navigation' }).isVisible(), true);
    }

    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.screenshot({ path: `docs/qa-editorial-${width}.png` });
      await page.getByRole('button', { name: 'Explore 3D' }).click();
      const canvas = page.locator('.evidence-canvas canvas[data-rendered]');
      await canvas.waitFor({ timeout: 20000 });
      const still = await canvas.screenshot({ path: `docs/qa-editorial-3d-${width}.png` });
      const pixels = await page.evaluate(async (png) => {
        const image = new Image();
        image.src = `data:image/png;base64,${png}`;
        await image.decode();
        const c = new OffscreenCanvas(image.width, image.height);
        const ctx = c.getContext('2d');
        ctx.drawImage(image, 0, 0);
        const { data } = ctx.getImageData(0, 0, image.width, image.height);
        let lit = 0;
        for (let i = 0; i < data.length; i += 4) if (data[i + 1] > 55) lit++;
        return lit / (data.length / 4);
      }, still.toString('base64'));
      assert.ok(pixels > 0.025 && pixels < 0.7, `3D framing at ${width}: ${pixels}`);
      if (width === 1440) {
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await canvas.hover({ position: { x: 23, y: 38 } });
        await page.waitForTimeout(650);
        assert.notDeepEqual(await canvas.screenshot(), still, 'The canvas should respond to pointer input');
        await page.emulateMedia({ reducedMotion: 'reduce' });
      }
      await page.getByRole('button', { name: 'Show still' }).click();
      assert.equal(await page.locator('.evidence-canvas').count(), 0);
    }

    const search = page.getByRole('textbox', { name: 'Search scientific decks' });
    await search.fill('tropisetron');
    assert.equal(await page.locator('.deck-card').count(), 1);
    await search.fill('no such item');
    assert.equal(await page.getByText('No deck matches that filter yet.').isVisible(), true);
    await search.clear();
    await page.getByRole('combobox', { name: 'Therapeutic area' }).selectOption(manifest.slides[0].therapeuticArea);
    assert.ok(await page.locator('.deck-card').count() < 12);
    await page.getByRole('combobox', { name: 'Therapeutic area' }).selectOption('All');

    const dialog = page.getByRole('dialog');
    const close = page.getByRole('button', { name: 'Close', exact: true });
    const ready = async (parent) => {
      await parent.locator('canvas').waitFor();
      await parent.locator('.viewer-status').waitFor({ state: 'hidden', timeout: 25000 });
      assert.ok(await parent.locator('canvas').evaluate((c) => c.width > 300 && c.height > 100));
    };
    const featured = page.locator('.featured-work');
    await featured.click();
    await ready(dialog);
    assert.equal(await close.evaluate((e) => document.activeElement === e), true);
    const pdfCount = requests.filter((request) => request.endsWith('.pdf')).length;
    await dialog.locator('[data-track-click="pdf-next-page"]').click();
    await ready(dialog);
    assert.equal(await dialog.getByRole('img', { name: 'PDF page 2' }).count(), 1);
    await dialog.getByRole('button', { name: 'Zoom in' }).click();
    await ready(dialog);
    assert.equal(requests.filter((request) => request.endsWith('.pdf')).length, pdfCount, 'PDF should not reload for page or zoom');
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    assert.equal(await featured.evaluate((e) => e === document.activeElement), true);

    for (const item of manifest.projects) {
      await page.locator('.public-education-card').filter({ hasText: item.title }).getByRole('button').click();
      const iframe = dialog.locator('iframe');
      await page.waitForFunction(() => document.querySelector('.project-viewer iframe')?.srcdoc.includes('<title>'));
      assert.match(await iframe.getAttribute('srcdoc'), /<script/i);
      await close.click();
    }
    await page.locator('.article-card').first().click();
    assert.ok(await dialog.locator('.article-reader article p').count() > 2);
    await close.click();

    const design = page.locator('.design-lab');
    await design.scrollIntoViewIfNeeded();
    await ready(design);
    await design.locator('[data-track-click="design-pdf-page-4"]').click();
    await ready(design);
    assert.equal(await design.getByRole('img', { name: 'PDF page 4' }).count(), 1);
    await page.locator('.infographic-lab .media-card').first().click();
    assert.equal(await dialog.locator('.image-viewer img').count(), 1);
    await dialog.locator('[data-track-click="image-next-infographic"]').click();
    assert.equal(await dialog.getByText('2 / 6').count(), 1);
    await close.click();

    await page.locator('button.credential-card, .mini-cert-card').filter({ hasText: manifest.certificates[7].title }).click();
    await ready(dialog);
    await dialog.locator('[data-track-click="pdf-next-certificate"]').click();
    assert.equal(await dialog.locator('.image-viewer img').count(), 1);
    await dialog.locator('[data-track-click="image-prev-certificate"]').click();
    await ready(dialog);
    await close.click();

    assert.equal(await page.locator('video').count(), 0);
    const playable = await page.evaluate(() => document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"'));
    if (playable) {
      for (const item of manifest.videos) {
        await page.locator('.video-list button').filter({ hasText: item.title }).click();
        await page.getByRole('button', { name: `Play ${item.title}`, exact: true }).click();
        await page.waitForFunction(() => document.querySelector('video')?.currentTime > .12, null, { timeout: 30000 });
      }
    }

    await page.evaluate(() => { document.body.style.zoom = '2'; window.scrollTo(0, 0); });
    await page.setViewportSize({ width: 1440, height: 900 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
    const fallback = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    await fallback.route('https://api.counterapi.dev/**', (route) => route.fulfill({ json: { count: 1 } }));
    await fallback.route('**/editorial/evidence-slides.glb', (route) => route.abort());
    await fallback.goto(url);
    await fallback.getByRole('button', { name: 'Explore 3D' }).click();
    await fallback.getByText('3D unavailable').waitFor();
    assert.equal(await fallback.locator('.evidence-canvas').count(), 0);
    assert.equal(await fallback.locator('.hero-still').evaluate((element) => getComputedStyle(element).opacity), '1');
    assert.equal(await fallback.getByRole('link', { name: 'View scientific work' }).isVisible(), true);
    await fallback.close();
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ widths: widthList, selectedWorkY: Math.round(box.y), videoPlayback: Boolean(playable), requests: requests.length, errors }, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
