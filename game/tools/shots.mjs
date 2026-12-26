// 由成品 index.html 影相，全部用最高畫質。改咗造型或者場景之後：npm run build && npm run shots
import { mkdirSync, rmSync } from 'node:fs';
import { launch, root } from './browser.mjs';
import { feet } from './feet.mjs';
const dir = root + 'screenshots/', only = process.argv[2]; if (!only) rmSync(dir, { recursive: true, force: true }); for (const d of ['districts', 'landmarks', 'bikes', 'characters', 'ui', 'en']) mkdirSync(dir + d, { recursive: true });
const b = await launch(); let n = 0;
async function open(w, h, scale = 1, lang = '') { const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, locale: lang || 'zh-HK' })).newPage(); p.on('pageerror', (e) => console.error(e.message)); await p.goto(`file://${root}index.html${lang && `?lang=${lang}`}#quality=3`); await p.waitForFunction(() => window.PELICAN); await p.evaluate(() => { PELICAN.manual(); }); return p; }
/** Finds the pedal angle where this camera sees the far foot and the far pedal best. Fails if the frame still hides them: a foot nobody can see on its pedal looks like a foot in mid-air. */
async function clearest(p, o) {
  const eye = o.near ? [0.53, 0.65, 1.5] : o.cam.p; let best = null; await p.evaluate((o) => { const G = PELICAN; G.setMenu(false); G.set({ district: o.d, rider: o.r, bike: o.b }); }, o);
  for (let t = 2.4; t < 4.25; t += 0.1) { await p.evaluate((t) => { const G = PELICAN; for (let i = 0; i < 900 && Math.abs(((G.S.wheel * G.bike.gear) % 6.2832) - t) > 0.04; i++) G.run(1 / 120); }, t); const [, [foot, pedal]] = await p.evaluate(feet, { eye }), score = Math.min(1, foot / 0.85) * 0.6 + Math.min(1, pedal / 0.45) * 0.4 + 0.5 * Math.abs(Math.cos(t)) - (foot < 0.55 || pedal < 0.25 ? 1 : 0); if (!best || score > best.score) best = { turn: +t.toFixed(1), foot, pedal, score }; }
  console.log(`${o.b.padEnd(9)} ${o.near ? '近鏡' : '側面'} 曲柄 ${best.turn}：遠側腳露出 ${Math.round(best.foot * 100)}%，踏板 ${Math.round(best.pedal * 100)}%`); if (best.foot < 0.5 || best.pedal < 0.2) { console.error(`  ✗ ${o.b} 遠側腳俾車架遮住`); process.exitCode = 1; } return best.turn;
}
/** turn: pedal angle; 'clear' picks the clearest one. */
async function pose(p, o) {
  if (o.turn === 'clear') o = { ...o, turn: await clearest(p, o) };
  await p.evaluate((o) => { const G = PELICAN; document.body.classList.toggle('nohud', !o.hud && !o.menu); G.setLang(o.lang || 'zh-Hant'); G.setTab(o.tab || 'pick'); G.setPal({ tone: 'auto', frame: null, accent: null, hat: null, wrap: null, ...o.pal }); G.setMenu(!!o.menu); G.set({ district: o.d, rider: o.r, bike: o.b }); G.at(o.s - (o.back ?? 3)); (G.W.traffic?.lanes || []).forEach((l, i) => { l.off = (o.off ?? 34) + i * 10; }); if (o.friends) G.W.friends?.forEach((f, i) => { f.x = o.friends[i]; }); G.W.duskLock = o.k ?? 0.42; const v = o.look || o.v || 'side'; G.setView(v, true); G.bird.nextLook = 0; G.run((o.back ?? 3) / G.S.speed); G.run(Math.max(0, 1.2 - (o.back ?? 3) / G.S.speed)); const turn = o.turn ?? 3.4; for (let i = 0; i < 400 && Math.abs(((G.S.wheel * G.bike.gear) % 6.2832) - turn) > 0.08; i++) G.run(1 / 60); G.bird.nextBlink = 9; G.bird.blink = 0; G.run(1 / 60); G.fly.root.visible = !o.nofly; G.shot(o.v || 'side', o.cam || null);
    if (o.near) { const q = o.near === 'grip' ? G.bike.gripPts[0].pos : G.bike.BB, v = new G.THREE.Vector3(q.x, q.y, o.near === 'grip' ? q.z : 0); G.team.localToWorld(v); G.shot('side', o.near === 'grip' ? { p: [v.x + 0.28, v.y + 0.22, v.z + 0.85], t: [v.x - 0.05, v.y, v.z], f: 34 } : { p: [v.x + 0.55, v.y + 0.35, 1.5], t: [v.x, v.y, 0], f: 30 }); } }, o); await p.waitForTimeout(o.near ? 250 : 900);
}
async function shoot(p, file, o) { if (only && !file.includes(only)) return; await pose(p, o); await p.screenshot({ path: dir + file + '.jpg', type: 'jpeg', quality: o.lang ? 95 : 90 }); n++; }
/** Several views in one picture, each with a caption. */
async function sheet(file, cols, w, h, list) { if (only && !file.includes(only)) return; const p = await open(w, h), cells = []; for (const [cap, o] of list) { await pose(p, { nofly: 1, ...o }); cells.push([cap, 'data:image/jpeg;base64,' + (await p.screenshot({ type: 'jpeg', quality: 92 })).toString('base64')]); } await p.context().close();
  const q = await b.newPage({ viewport: { width: cols * w, height: Math.ceil(list.length / cols) * h } }); await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},${w}px)}div{position:relative;height:${h}px}img{width:100%;display:block}b{position:absolute;left:12px;top:12px;background:#fbf3e1;color:#1d2a33;font:600 18px "PingFang HK",sans-serif;padding:5px 11px;border-radius:5px}</style>${cells.map(([c, u]) => `<div><img src="${u}">${c && `<b>${c}</b>`}</div>`).join('')}`); await q.waitForTimeout(300); await q.screenshot({ path: dir + file + '.jpg', type: 'jpeg', quality: 90 }); await q.close(); n++; }
const away = [40, 43, -40, -30], p = await open(1600, 900);
/* 每區一張（連介面） */
await shoot(p, 'districts/01-central', { d: 'central', r: 'tong', b: 'road', s: 408, hud: 1, back: 8, off: 60 });
await shoot(p, 'districts/02-yau-tsim-mong', { d: 'ytm', r: 'ou', b: 'brompton', s: 68, hud: 1, back: 30 });
await shoot(p, 'districts/03-sha-tin', { d: 'shatin', r: 'mui', b: 'mtb', s: 68, hud: 1, back: 8, friends: away });
await shoot(p, 'districts/04-paris', { d: 'paris', r: 'tong', b: 'road', s: 405, hud: 1, back: 8, friends: away });
await shoot(p, 'districts/05-tainan', { d: 'tainan', r: 'ou', b: 'vintage', s: 196, hud: 1, back: 8, friends: away });
await shoot(p, 'districts/06-osaka', { d: 'osaka', r: 'mui', b: 'dahon', s: 62, hud: 1, back: 8, friends: away });
await shoot(p, 'districts/07-taio', { d: 'taio', r: 'tong', b: 'road', s: 126, hud: 1, back: 8, friends: away });
await shoot(p, 'districts/08-wan-chai', { d: 'wanchai', r: 'ou', b: 'brompton', s: 418, hud: 1, back: 8, friends: away });
await shoot(p, 'districts/09-eastern', { d: 'eastern', r: 'suk', b: 'moulton', s: 266, hud: 1, back: 8, friends: away });
await shoot(p, 'districts/10-southern', { d: 'southern', r: 'mui', b: 'dahon', s: 152, hud: 1, back: 8, friends: away });
/* 每款單車一張：九款都由阿塘踩，同一角度，雙腳同雙翼都睇得清 */
const BIKE = [['road', 'Road Bike', 'central', 124], ['mtb', 'Mountain Bike', 'shatin', 132], ['dahon', 'Dahon 式', 'shatin', 138], ['brompton', 'Brompton 式', 'shatin', 222], ['birdy', 'Birdy 式', 'central', 250], ['moulton', 'Alex Moulton 式', 'shatin', 242], ['strida', 'Strida 式', 'central', 112], ['reach', 'Pacific Reach 式', 'shatin', 232], ['vintage', '復古車', 'central', 130]];
for (const [i, [id, , d, s]] of BIKE.entries()) await shoot(p, `bikes/0${i + 1}-${id}`, { d, r: 'tong', b: id, s, nofly: 1, turn: 'clear', off: 60, cam: { p: [0.75, 1.05, 4.6], t: [0.1, 0.98, 0], f: 30 }, friends: away });
/* 接觸位近鏡：每款車左邊睇翼尖，右邊睇雙腳 */
await sheet('bikes/contact-grips-feet', 6, 480, 400, BIKE.flatMap(([id, name]) => [[`${name}・把手`, { d: 'shatin', r: 'tong', b: id, s: 132, near: 'grip', friends: away }], [`${name}・踏板`, { d: 'shatin', r: 'tong', b: id, s: 132, near: 'foot', turn: 'clear', friends: away }]]));
/* 每個角色一張：專屬單車 */
for (const [i, [id, bk, d, s, y]] of [['tong', 'road', 'central', 66, 1.18], ['ou', 'brompton', 'central', 112, 1.1], ['mui', 'mtb', 'shatin', 128, 1.0], ['suk', 'moulton', 'shatin', 214, 1.18], ['george', 'vintage', 'shatin', 236, 1.14]].entries()) await shoot(p, `characters/0${i + 1}-${id}`, { d, r: id, b: bk, s, nofly: 1, cam: { p: [3.0, 1.4, 2.65], t: [0.16, y - 0.1, 0], f: 35 }, look: 'front', friends: away });
await sheet('characters/06-tong-vs-george', 2, 800, 800, [['阿塘：長頸、紅帽紅頸巾', { d: 'shatin', r: 'tong', b: 'road', s: 236, cam: { p: [2.4, 1.5, 3.2], t: [0.12, 1.08, 0], f: 32 }, look: 'front', friends: away }], ['George：短頸大眼、太陽眼鏡、海藍間條同背囊', { d: 'shatin', r: 'george', b: 'road', s: 236, cam: { p: [2.4, 1.5, 3.2], t: [0.12, 1.08, 0], f: 32 }, look: 'front', friends: away }]]);
/* 三鏡頭、色調、開始畫面 */
for (const v of ['side', 'rear', 'front']) await shoot(p, `ui/camera-${v}`, { d: 'shatin', r: 'tong', b: 'road', s: 150, v, hud: 1, friends: [9, 6.4, 22, 34] });
await shoot(p, 'ui/start-desktop', { d: 'central', r: 'tong', b: 'road', s: 24, menu: 1 }); await shoot(p, 'ui/start-palette', { d: 'ytm', r: 'george', b: 'vintage', s: 40, menu: 1, tab: 'pal', pal: { frame: '#8fcdb6', accent: '#fbf3e1', hat: '#3f7fd0' } }); await shoot(p, 'ui/start-sound', { d: 'shatin', r: 'suk', b: 'reach', s: 24, menu: 1, tab: 'snd' });
for (const [d, s] of [['wanchai', 330], ['eastern', 250], ['southern', 120]]) await shoot(p, `ui/ride-${d}-rear`, { d, r: 'tong', b: 'road', s, v: 'rear', hud: 1, friends: away });
await shoot(p, 'ui/night', { d: 'ytm', r: 'suk', b: 'moulton', s: 40, v: 'front', hud: 1, k: 1 });
await sheet('ui/languages', 2, 1280, 720, [['繁體中文', 'zh-Hant'], ['简体中文', 'zh-Hans'], ['English', 'en'], ['日本語', 'ja'], ['Deutsch', 'de'], ['Français', 'fr']].map(([, lang], i) => ['', { d: ['central', 'ytm', 'shatin'][i % 3], r: ['tong', 'ou', 'george', 'suk', 'mui', 'tong'][i], b: ['road', 'birdy', 'strida', 'moulton', 'dahon', 'brompton'][i], s: [24, 40, 24][i % 3], menu: 1, lang }]));
await sheet('ui/tones', 3, 960, 540, [['朝早', 'dawn'], ['黃昏', 'dusk'], ['夜晚', 'night']].map(([c, tone]) => [c, { d: 'central', r: 'tong', b: 'road', s: 100, v: 'front', pal: { tone } }]));
const q = await open(1600, 900); /* 每個地標一張 */
for (const [d, r, k, L] of [['central', 'tong', 'road', { slab: 62, escalator: 172, tower: 300, wheel: 412 }], ['ytm', 'ou', 'brompton', { neon: 67.5, temple: 196, clock: 318, stars: 398 }], ['shatin', 'suk', 'moulton', { chekung: 70, river: 183, pagoda: 300, amah: 416 }], ['paris', 'tong', 'road', { arc: 62, obelisk: 172, seine: 300, eiffel: 412 }], ['tainan', 'ou', 'vintage', { confucius: 40, hayashi: 118, chikan: 200, guohua: 280, shennong: 362, anping: 430 }], ['osaka', 'mui', 'dahon', { dotonbori: 62, shinsaibashi: 158, kuromon: 238, tsutenkaku: 324, castle: 434 }], ['taio', 'tong', 'road', { wingon: 46, stilt: 126, sunki: 196, heritage: 276, yeunghau: 354, salt: 430 }], ['wanchai', 'ou', 'brompton', { bluehouse: 52, leetung: 140, valley: 232, wcpier: 336, bauhinia: 418 }], ['eastern', 'suk', 'moulton', { taikoo: 56, skwtram: 150, leiyuemun: 266, saiwanho: 342, chaiwan: 436 }], ['southern', 'mui', 'dahon', { cablecar: 56, repulse: 152, aberdeen: 256, apleichau: 336, stanley: 436 }]]) for (const [m, s] of Object.entries(L)) await shoot(q, `landmarks/${d}-${m}`, { d, r, b: k, s, back: d === 'ytm' ? 30 : 8, hud: 1, friends: away });
const m = await open(390, 844, 2); await shoot(m, 'ui/phone-start', { d: 'ytm', r: 'ou', b: 'brompton', s: 40, menu: 1 }); await shoot(m, 'ui/phone-ride', { d: 'shatin', r: 'mui', b: 'mtb', s: 68, hud: 1, back: 8, friends: away });
await shoot(m, 'ui/phone-start-southern', { d: 'southern', r: 'tong', b: 'road', s: 150, menu: 1 }); await shoot(m, 'ui/phone-ride-eastern', { d: 'eastern', r: 'tong', b: 'road', s: 342, hud: 1, back: 8, friends: away });
const l = await open(844, 390, 2); await shoot(l, 'ui/phone-landscape-start', { d: 'wanchai', r: 'tong', b: 'road', s: 418, menu: 1 }); await shoot(l, 'ui/phone-landscape-southern', { d: 'southern', r: 'tong', b: 'road', s: 256, hud: 1, back: 8, friends: away }); await shoot(l, 'ui/phone-landscape', { d: 'ytm', r: 'tong', b: 'road', s: 316, hud: 1, back: 30 });
/* 英文宣傳圖：用 ?lang=en 開，畀預告片用。行法：node game/tools/shots.mjs en/ */
if (!only || 'en/'.includes(only) || only.startsWith('en/')) { const e = await open(1600, 900, 1, 'en'); await e.addStyleTag({ content: '#over,#pen{display:none!important}' }); // 遊戲入面標題同路牌有行細中文副題，宣傳圖要全英文，只喺影相時收起
  const en = (file, o) => shoot(e, 'en/' + file, { lang: 'en', friends: away, ...o });
  await en('01-start', { d: 'central', r: 'tong', b: 'road', s: 24, menu: 1 });
  await en('02-yau-tsim-mong-night', { d: 'ytm', r: 'tong', b: 'road', s: 40, v: 'front', hud: 1, k: 1 });
  await en('03-neon-street', { d: 'ytm', r: 'ou', b: 'brompton', s: 67.5, hud: 1, back: 30, k: 1 });
  await en('04-central-wheel', { d: 'central', r: 'tong', b: 'road', s: 408, hud: 1, back: 8, off: 60 });
  await en('05-sha-tin-river', { d: 'shatin', r: 'george', b: 'vintage', s: 183, hud: 1, back: 8 }); }
/* 更新日誌（桌面同手機）；大澳右下角署名嘅手機版，桌面版睇 districts/07-taio */
for (const [w, h, k, name] of [[1440, 900, 1, 'desktop'], [390, 844, 2, 'phone']]) { if (only && !`ui/changelog-${name} ui/credit-${name}`.includes(only)) continue; const q = await open(w, h, k), o = { d: 'taio', r: 'tong', b: 'road', s: 126, back: 8, friends: away };
  if (name === 'phone') await shoot(q, 'ui/credit-phone', { ...o, hud: 1 }); await pose(q, { ...o, menu: 1 }); await q.click('#abopen'); await q.click('#ab-log'); for (const [part, y] of [['', 0], ['-end', 1e6]]) { await q.evaluate((y) => { document.querySelector('#ablog').scrollTop = y; }, y); await q.waitForTimeout(150); await q.screenshot({ path: `${dir}ui/changelog-${name}${part}.jpg`, type: 'jpeg', quality: 90 }); n++; } await q.context().close(); }
await b.close(); console.log(`${n} 張`);
