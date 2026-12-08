const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const manifest = require('../src/data/portfolioData.json');

const url = process.env.QA_URL || 'http://127.0.0.1:5173/';
const widthList = [320, 390, 768, 1024, 1440, 1920];

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.QA_CHROME || undefined,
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
    assert.doesNotMatch(await page.locator('main').innerText(), /Novell|Explore 3D|AI-assisted evidence review/i);
    assert.match(await page.locator('.hero-role').innerText(), /Medical Scientific Liaison/);
    for (const [selector, count] of [['.deck-card', 12], ['.public-education-card', 3], ['.article-card', 10], ['.infographic-lab .media-card', 6], ['.video-list button', 2], ['button.credential-card, .mini-cert-card', 10], ['.fit-section .experience:not(.education-history) li', 6]]) {
      assert.equal(await page.locator(selector).count(), count, selector);
    }
    assert.match(await page.getByRole('link', { name: 'Email Me', exact: true }).getAttribute('href'), /^mailto:marchoict@gmail\.com\?/);
    assert.equal(await page.locator('iframe, video, .evidence-canvas').count(), 0);
    assert.equal(requests.some((item) => /pdf\.worker|EducationDeck|\.glb|\.mp4|\/projects\/.+\.html/.test(item)), false);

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

    const methods = page.locator('.methods-illustration');
    const motion = methods.locator('.methods-highlight');
    const motionStyle = (property) => motion.evaluate((el, key) => getComputedStyle(el)[key], property);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    assert.equal(await motionStyle('animationPlayState'), 'paused');
    await methods.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('.methods-illustration').dataset.running === 'true');
    const start = await motionStyle('transform');
    await page.waitForFunction((value) => getComputedStyle(document.querySelector('.methods-highlight')).transform !== value, start);
    await methods.getByRole('button', { name: 'Pause animation' }).click();
    assert.equal(await motionStyle('animationPlayState'), 'paused');
    await methods.getByRole('button', { name: 'Play animation' }).click();
    assert.equal(await motionStyle('animationPlayState'), 'running');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await motionStyle('animationName'), 'none');
    assert.equal(await methods.getByRole('button').isVisible(), false);
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await methods.screenshot({ path: `docs/qa-methods-${width}.png` });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `docs/qa-editorial-${width}.png` });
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

    let verifiedSlides = 0;
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: width === 320 ? 568 : width === 390 ? 844 : 900 });
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      for (const [projectIndex, item] of manifest.projects.entries()) {
        const trigger = page.locator('.public-education-card').filter({ hasText: item.title }).getByRole('button');
        await trigger.click();
        const slide = dialog.locator('.edu-slide');
        const art = slide.locator('img');
        const next = dialog.getByRole('button', { name: 'Selanjutnya' });
        const photoReady = () => art.evaluate((el) => el.decode());
        await photoReady();
        assert.equal(await slide.locator('.edu-byline').innerText(), 'dr. Marcho');
        assert.equal(await slide.locator('.edu-copy > *').count(), 2);
        await page.keyboard.press('ArrowRight');
        assert.equal(await slide.locator('.edu-byline').count(), 0);
        await page.keyboard.press('Home');
        assert.equal(await slide.locator('.edu-byline').count(), 1);
        if (width !== 320) await dialog.screenshot({ path: `docs/qa-edu-${projectIndex}-${width}-cover.png` });
        const animation = art.evaluate((el) => getComputedStyle(el).transform);
        const before = await animation;
        await page.waitForTimeout(360);
        assert.notEqual(await art.evaluate((el) => getComputedStyle(el).transform), before);
        await dialog.getByRole('button', { name: 'Jeda animasi' }).click();
        assert.equal(await art.evaluate((el) => getComputedStyle(el).animationPlayState), 'paused');
        await dialog.getByRole('button', { name: 'Lanjutkan animasi' }).click();
        const total = [22, 25, 15][projectIndex];
        const assets = new Set();
        for (let i = 0; i < total; i++) {
          await photoReady();
          assets.add(await art.getAttribute('src'));
          const layout = await slide.evaluate((e) => {
            const text = e.querySelector('.edu-copy').getBoundingClientRect();
            const art = e.querySelector('.edu-photo').getBoundingClientRect();
            return { overlap: Math.min(text.right, art.right) - Math.max(text.left, art.left) > 1 && Math.min(text.bottom, art.bottom) - Math.max(text.top, art.top) > 1, fits: e.scrollWidth <= e.clientWidth + 1 };
          });
          assert.deepEqual(layout, { overlap: false, fits: true }, `${width}, project ${projectIndex}, page ${i + 1}`);
          assert.doesNotMatch(await slide.innerText(), /slide\s+\d|opening|html presentation/i);
          assert.equal(await art.evaluate((el) => getComputedStyle(el).animationIterationCount), 'infinite');
          if (i === 1 && width !== 320) await dialog.screenshot({ path: `docs/qa-edu-${projectIndex}-${width}-sample.png` });
          if (i < total - 1) await next.click();
          verifiedSlides++;
        }
        assert.equal(assets.size, total, 'Every slide should use distinct art within its deck');
        assert.ok(await next.isDisabled());
        await dialog.getByRole('button', { name: 'Daftar topik' }).click();
        assert.equal(await dialog.getByRole('navigation', { name: 'Daftar topik' }).getByRole('button').count(), total);
        await dialog.getByRole('navigation', { name: 'Daftar topik' }).getByRole('button').nth(1).click();
        await dialog.getByRole('button', { name: 'Referensi' }).click();
        assert.ok(await dialog.locator('#edu-references a').first().isVisible());
        await page.emulateMedia({ reducedMotion: 'reduce' });
        assert.equal(await art.evaluate((el) => getComputedStyle(el).animationName), 'none');
        await page.keyboard.press('Escape');
        await dialog.waitFor({ state: 'hidden' });
        assert.equal(await trigger.evaluate((e) => e === document.activeElement), true);
        await page.emulateMedia({ reducedMotion: 'no-preference' });
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const selector of ['.article-art img', '.infographic-lab .media-card img']) {
      assert.equal(await page.locator(selector).evaluateAll((images) => images.every((img) => {
        const { width, height } = img.getBoundingClientRect();
        return Math.abs(width / height - 9 / 16) < .01 && width > 150;
      })), true);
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
    await dialog.getByRole('button', { name: 'Zoom', exact: true }).click();
    assert.ok(await dialog.locator('.infographic-viewer-art').evaluate((e) => e.scrollWidth > e.clientWidth));
    await dialog.getByRole('button', { name: 'Fit width' }).click();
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
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ widths: widthList, verifiedSlides, selectedWorkY: Math.round(box.y), videoPlayback: Boolean(playable), requests: requests.length, errors }, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
