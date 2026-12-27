// Run after npm run build. A fresh context keeps the player's own stamps safe.
import { EAST } from '../src/districts/data.js';
import assert from 'node:assert/strict';
import { launch, root } from './browser.mjs';
const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.setDefaultTimeout(120000);
  await page.goto('file://' + root + 'index.html?lang=zh-Hant#quality=0&go');
  const ready = async () => {
    await page.waitForFunction(() => window.PELICAN);
    await page.evaluate(() => PELICAN.manual());
  };
  await ready();
  const state = () => page.evaluate(() => [
    PELICAN.S.got.size, document.querySelector('#medal').hidden,
    document.querySelector('#finale').open, PELICAN.S.paused,
  ]);
  assert.deepEqual(await state(), [0, true, false, false]);
  // Stage only the 15 future IDs. Ride the final metres in the real Central scene.
  const stage = async () => page.evaluate(routes => {
    const g = PELICAN;
    for (const d of routes) if (!g.DISTRICTS.some(x => x.id === d.id)) g.DISTRICTS.push(d);
    return g.DISTRICTS.length;
  }, EAST);
  const live = await page.evaluate(() => PELICAN.DISTRICTS.length);
  await stage();
  const counts = await page.evaluate(() => {
    const g = PELICAN, hk = g.DISTRICTS.filter(d => d.zone !== 'special');
    const all = hk.flatMap(d => d.marks.map(m => m.id));
    // Leave a stamp in an old district for last. Even every special trip cannot replace it.
    const last = g.district('central').marks[0];
    for (const d of g.DISTRICTS) for (const m of d.marks) if (m.id !== last.id) g.S.got.add(m.id);
    g.set({ district: 'central' });
    g.at(last.s - 12);
    g.run(0.1);
    return [g.DISTRICTS.length, hk.length, new Set(all).size];
  });
  assert.deepEqual(counts, [21, 18, 88]);
  assert.deepEqual(await state(), [102, true, false, false]);
  await page.evaluate(() => {
    const g = PELICAN;
    for (const d of g.DISTRICTS.filter(d => d.zone === 'special')) for (const m of d.marks) g.S.got.delete(m.id);
    g.at(g.district('central').marks[0].s - 2);
    g.run(1);
  });
  assert.deepEqual(await state(), [88, false, false, false]);
  assert.ok(await page.locator('#card.show').count());
  await page.evaluate(() => PELICAN.run(8.2));
  assert.deepEqual(await state(), [88, false, true, true]);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !PELICAN.S.paused);
  assert.deepEqual(await state(), [88, false, false, false]);
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('pelican-hk')).got);
  assert.equal(new Set(stored).size, 88);
  await page.reload();
  await ready();
  if (live === 18) {
    // The C build discards IDs outside its playable list. Reinsert them for the replay check.
    assert.deepEqual(await state(), [73, true, false, false]);
    await stage();
    await page.evaluate(ids => {
      PELICAN.S.got = new Set(ids);
      PELICAN.setLang('zh-Hant');
    }, stored);
  }
  assert.deepEqual(await state(), [88, false, false, false]);
  await page.evaluate(() => {
    const g = PELICAN;
    g.at(g.district('central').marks[0].s - 2);
    g.run(10);
  });
  assert.deepEqual(await state(), [88, false, false, false]);
  await page.evaluate(() => PELICAN.setPaused(true));
  await page.tap('#medal');
  assert.deepEqual(await state(), [88, false, true, true]);
  await page.tap('#continue');
  await page.waitForTimeout(100);
  assert.deepEqual(await state(), [88, false, false, true]);
  assert.deepEqual(errors, []);
  console.log('OK: missing HK stamp, special trips, last card, award, replay, pause. Live routes:', live);
} finally {
  await browser.close();
}
