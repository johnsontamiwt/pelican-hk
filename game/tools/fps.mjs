// npm run build && node game/tools/fps.mjs
import assert from 'node:assert/strict';
import { launch, root } from './browser.mjs';

const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(120000);
  const ready = async () => {
    await page.waitForFunction(() => {
      if (!window.PELICAN) return false;
      PELICAN.manual();
      return true;
    });
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#boot')).visibility === 'hidden');
  };
  await page.goto('file://' + root + 'index.html?lang=en#quality=0&go');
  await ready();
  const fps = page.locator('#fps');
  const check = async (on, value) => {
    assert.equal(await fps.getAttribute('aria-pressed'), String(on));
    assert.equal(await fps.locator('b').isVisible(), on);
    assert.equal(await fps.locator('b').textContent(), value);
  };
  await check(false, '');
  await fps.tap();
  await check(true, '—');
  // Supply exact timestamps to the real frame callback. Keep the GPU out of this timing test.
  await page.evaluate(() => {
    const g = PELICAN;
    g.post.render = () => {};
    if (g.W.mirror) g.W.mirror.render = () => {};
    const raf = window.requestAnimationFrame;
    let render;
    window.requestAnimationFrame = fn => { render = fn; };
    g.manual(false);
    window.framesAt = times => {
      window.requestAnimationFrame = fn => { render = fn; };
      try { for (const time of times) render(time); }
      finally { window.requestAnimationFrame = raf; }
    };
    window.requestAnimationFrame = raf;
    window.framesAt(Array.from({length: 61}, (_, i) => 1000 + i * 1000 / 60));
  });
  await check(true, '60');
  await page.evaluate(() => window.framesAt([4000]));
  await check(true, '0.5');
  await page.evaluate(() => PELICAN.setPaused(true));
  await check(true, '—');
  await page.evaluate(() => { PELICAN.setPaused(false); window.framesAt([9000, 9500, 10000]); });
  await check(true, '2');
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await check(true, '—');
  await page.evaluate(() => PELICAN.setMenu(true));
  assert.equal(await fps.isVisible(), false);
  await page.evaluate(() => PELICAN.setMenu(false));
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('pelican-hk')).fps), true);
  await page.reload();
  await ready();
  // Only the preference persists. A slow first paint may already have a fresh sample.
  assert.equal(await fps.getAttribute('aria-pressed'), 'true');
  assert.match(await fps.locator('b').textContent(), /^(—|\d+(?:\.\d)?)$/);
  await fps.press('Space');
  await check(false, '');
  assert.equal(await page.evaluate(() => PELICAN.S.paused), false);
  await fps.press('Enter');
  await check(true, '—');
  await fps.tap();
  await check(false, '');
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('pelican-hk')).fps), false);
  assert.deepEqual(errors, []);
  console.log('FPS timing, long frames, pause, visibility, menu, storage, touch and keyboard OK');
} finally {
  await browser.close();
}
