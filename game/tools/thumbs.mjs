// 影選單縮圖：五個角色頭像、九款單車、十區實景。改咗造型之後再行一次，然後 npm run build。只影一張：node game/tools/thumbs.mjs district-osaka
import { mkdirSync } from 'node:fs';
import { launch, studio, save as write, root } from './browser.mjs';
import { bundle } from './build.mjs';
const only = process.argv[2], save = (f, d) => { if (!only || f.includes(only)) write(f, d); }, dir = root + 'game/assets/thumbs/'; mkdirSync(dir, { recursive: true }); const b = await launch(), shrink = (pg, url, w, h) => pg.evaluate(async ([url, w, h]) => { const i = new Image(); i.src = url; await i.decode(); const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; const k = Math.max(w / i.width, h / i.height); g.drawImage(i, (w - i.width * k) / 2, (h - i.height * k) / 2, i.width * k, i.height * k); return c.toDataURL('image/webp', 0.84); }, [url, w, h]);
const p = await studio(b);
for (const [id, bg, dy] of [['tong', '#f0cfc2', 0], ['ou', '#cfe3ef', 0], ['mui', '#f8dcb6', 0], ['suk', '#ddd0bd', 0], ['george', '#bfe0ea', 0]]) {
  const url = await p.evaluate(([id, bg, dy]) => { const S = STUDIO, r = S.ROSTER.find((x) => x.id === id); S.build(id, r.bike); S.pose(0.8, { look: [0, -0.35, 0] }); S.bird.root.updateMatrixWorld(true); const v = new S.THREE.Vector3(); S.bird.bones[4].getWorldPosition(v); const k = r.scale; return S.shot({ p: [v.x + 0.72 * k + 0.12, v.y + 0.1 + dy, 2.7], t: [v.x + 0.12 * k, v.y - 0.13 * k + dy, 0], f: 19 * k + 2, w: 640, h: 640, bg }); }, [id, bg, dy]);
  save(`${dir}rider-${id}.webp`, await shrink(p, url, 240, 240));
}
for (const id of await p.evaluate(() => STUDIO.BIKES.map((b) => b.id))) { const url = await p.evaluate((id) => { const S = STUDIO; S.build(null, id); S.pose(0.6); return S.shot({ p: [0.1, 0.62, 5.2], t: [0.06, 0.52, 0], f: 13.6, w: 1280, h: 800 }); }, id); save(`${dir}bike-${id}.webp`, await shrink(p, url, 320, 172)); }
await bundle(root + '.scratch/thumbs.html'); const q = await b.newPage({ viewport: { width: 1120, height: 660 } }); await q.goto(`file://${root}.scratch/thumbs.html#quality=3&go`); await q.waitForFunction(() => window.PELICAN); await q.evaluate(() => { PELICAN.manual(); document.body.classList.add('nohud'); });
for (const [d, s, v] of [['central', 412, [[-1, 2.0, 2], [1, 10, -30], 50]], ['ytm', 46, [[-3, 2.2, 1.4], [10, 5.0, -5], 58]], ['shatin', 66, [[2, 2.6, 4], [2, 5.0, -20], 60]], ['paris', 412, [[-6, 2.0, 2], [0, 17, -98], 46]], ['tainan', 200, [[-6, 2.4, 3], [3, 6.2, -28], 50]], ['osaka', 64, [[-3, 2.6, 2], [1, 9, -31], 52]], ['taio', 128, [[-5, 2.5, -1.2], [2, 2.3, -16], 50]], ['wanchai', 418, [[-2, 1.7, 3], [0.5, 5.6, -20], 52]], ['eastern', 338, [[-5, 2.2, 1], [3.5, 3.6, -12], 56]], ['southern', 150, [[-4, 3.4, -2], [3, 2.4, -22], 52]]]) {
  await q.evaluate(([d, s, v]) => { const G = PELICAN; G.set({ district: d }); G.at(s); for (const l of G.W.traffic?.lanes || []) l.off = 40; G.run(0.2); G.team.visible = G.fly.root.visible = false; G.shot('side', { p: v[0], t: v[1], f: v[2] }); G.team.visible = G.fly.root.visible = true; }, [d, s, v]);
  save(`${dir}district-${d}.webp`, await shrink(q, 'data:image/png;base64,' + (await q.screenshot()).toString('base64'), 320, 188));
}
await b.close(); console.log('thumbs ok');
