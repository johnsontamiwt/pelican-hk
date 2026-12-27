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
  const stats = () => page.locator('#lap b').allTextContents();
  await check(true, '60');
  assert.deepEqual(await stats(), ['60', '60']);
  await page.evaluate(() => window.framesAt([4000]));
  await check(true, '0.5');
  // 61 frame intervals in 3 seconds, not the mean of 60 and 0.5.
  assert.deepEqual(await stats(), ['20.3', '0.5']);
  await page.evaluate(() => PELICAN.setPaused(true));
  await check(true, '—');
  await page.evaluate(() => { PELICAN.setPaused(false); window.framesAt([9000, 9500, 10000]); });
  await check(true, '2');
  assert.deepEqual(await stats(), ['15.8', '0.5']);
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await check(true, '—');
  // Cross 480 m in a partial time window. The lap locks while live FPS keeps moving.
  await page.evaluate(() => {
    window.framesAt([30000]);
    PELICAN.S.dist += 480;
    window.framesAt([30500, 31000]);
  });
  await check(true, '2');
  assert.deepEqual(await stats(), ['14.2', '0.5']);
  assert.equal(await page.locator('#lapIcon').textContent(), '✓');
  await page.locator('#lap').tap();
  assert.equal(await page.evaluate(() => PELICAN.S.paused), true);
  assert.equal(await page.locator('#laps tbody tr').count(), 1);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !PELICAN.S.paused);
  // Use deterministic frame intervals and advance distance separately from real time.
  for (const [i, id] of ['north', 'taipo', 'saikung'].entries()) {
    await page.evaluate(({ i, id }) => {
      const g = PELICAN;
      g.setMenu(true);
      g.set({ district: id });
      if (g.W.mirror) g.W.mirror.render = () => {};
      g.setMenu(false);
      const start = 40000 + i * 5000, n = 25 * (i + 1);
      window.framesAt(Array.from({length:n + 1}, (_, j) => start + j * 1000 / n));
      g.S.dist += 480;
      window.framesAt(Array.from({length:n}, (_, j) => start + 1000 + (j + 1) * 1000 / n));
    }, { i, id });
    assert.deepEqual(await stats(), Array(2).fill(String(25 * (i + 1))));
  }
  await page.evaluate(() => PELICAN.setPaused(true));
  await page.locator('#lap').press('Space');
  assert.deepEqual(await page.locator('#laps tbody tr td:nth-child(2)').allTextContents(), ['14.2', '25', '50', '75']);
  await page.locator('#laps button').click();
  await page.waitForFunction(() => !document.querySelector('#laps').open);
  assert.equal(await page.evaluate(() => PELICAN.S.paused), true);
  await fps.tap();
  await fps.tap();
  assert.deepEqual(await stats(), ['—', '—']);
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
  console.log('Lap averages, minimum, three districts, comparison, FPS timing, long frames, pause, visibility, menu, storage, touch and keyboard OK');
} finally {
  await browser.close();
}
