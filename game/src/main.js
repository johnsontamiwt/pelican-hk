// 《塘鵝環遊香港》主程式：揀區、揀角色、揀單車，然後一直踩。
import * as THREE from 'three';
import { V, lerp, clamp, damp, smooth, wrap, dispose } from './util.js';
import { ROSTER, rider as riderSpec } from '../../characters/roster.js';
import { BIKES, bikeSpec } from './bikes/specs.js';
import { Pelican } from './rider/pelican.js';
import { Bike } from './bikes/bike.js';
import { Butterfly } from './butterfly.js';
import { DISTRICTS, district, ORDER, ZONES } from './districts/data.js';
import { LOG, madeBy } from './history.js';
import { picker } from './map.js';
import { LOOP, makeSky } from './districts/kit.js';
import { buildCentral } from './districts/central.js';
import { buildYTM } from './districts/ytm.js';
import { buildShatin } from './districts/shatin.js';
import { buildParis } from './districts/paris.js';
import { buildTainan } from './districts/tainan.js';
import { buildOsaka } from './districts/osaka.js';
import { buildTaiO } from './districts/taio.js';
import { buildWanChai } from './districts/wanchai.js';
import { buildEastern } from './districts/eastern.js';
import { buildSouthern } from './districts/southern.js';
import { buildShamShuiPo } from './districts/shamshuipo.js';
import { buildKowloonCity } from './districts/kowlooncity.js';
import { buildWongTaiSin } from './districts/wongtaisin.js';
import { buildKwunTong } from './districts/kwuntong.js';
import { buildTsuenWan } from './districts/tsuenwan.js';
import { buildKwaiTsing } from './districts/kwaitsing.js';
import { buildTuenMun } from './districts/tuenmun.js';
import { buildNorth } from './districts/north.js';
import { buildTaiPo } from './districts/taipo.js';
import { buildSaiKung } from './districts/saikung.js';
import { buildYuenLong } from './districts/yuenlong.js';
import { ICONS } from './icons.js';
import { Sound, BGM, FX, playlist, videos, target, embed, onYouTube } from './sound.js';
import { render as song, SCORES } from './music.js';
import * as i18n from './i18n.js';
import { t, format } from './i18n.js';
import { PARTS, TONE, PRESETS, PIECE, blank, clean, encode, decode, drift } from './palette.js';
import { Post, TONES } from './atmos.js';
import thumbs from 'thumbs';

const BUILD = { central: buildCentral, ytm: buildYTM, shatin: buildShatin, paris: buildParis, tainan: buildTainan, osaka: buildOsaka, taio: buildTaiO, wanchai: buildWanChai, eastern: buildEastern, southern: buildSouthern, shamshuipo: buildShamShuiPo, kowlooncity: buildKowloonCity, wongtaisin: buildWongTaiSin, kwuntong: buildKwunTong, tsuenwan: buildTsuenWan, kwaitsing: buildKwaiTsing, tuenmun: buildTuenMun, yuenlong: buildYuenLong, north: buildNorth, taipo: buildTaiPo, saikung: buildSaiKung };
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], opt = new URLSearchParams(location.hash.slice(1)); // 例：#quality=3；語言用 ?lang=ja

/* ---------- state and preferences. Everything stays in this browser's localStorage; nothing is sent anywhere. ---------- */
const KEY = 'pelican-hk', load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, saved = load();
const has = (list) => (v) => list.some((d) => d.id === v), one = (list) => (v) => list.includes(v), order = ['side', 'rear', 'front'];
const S = { time: 0, dist: 0, wheel: 0, speed: 0, target: 16 / 3.6, paused: false, steer: 0, menu: true, got: new Set(Array.isArray(saved.got) ? saved.got.filter((id) => DISTRICTS.some((d) => d.marks.some((m) => m.id === id))) : []) };
const PREF = { // name: [default, is it valid?]
  fps: [false, (v) => typeof v === 'boolean'],
  lang: [null, i18n.exists], district: ['central', has(DISTRICTS)], rider: ['tong', has(ROSTER)], bike: ['road', has(BIKES)], view: ['side', one(order)], kmh: [16, (v) => v >= 6 && v <= 32], bgm: ['none', one(BGM)], yt: ['', (v) => typeof v === 'string' && v.length < 3001],
};
for (const [k, [d, ok]] of Object.entries(PREF)) { const v = opt.get(k) || saved[k]; S[k] = ok(v) ? v : d; } S.pal = clean(saved.pal); S.fx = Object.fromEntries(FX.map((k) => [k, saved.fx?.[k] === true])); S.url = new URLSearchParams(location.search).get('lang'); i18n.use(i18n.detect({ url: S.url, saved: S.lang }));
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...Object.fromEntries(Object.keys(PREF).map((k) => [k, S[k]])), pal: S.pal, fx: S.fx, got: [...S.got] })); } catch { /* 私隱模式：今次踩完就算 */ } };
const tn = (kind, id) => t(`${kind}.${id}.name`), ts = (kind, id) => t(`${kind}.${id}.${{ district: 'mood', rider: 'role', bike: 'note' }[kind]}`);

/* ---------- renderer ---------- */
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: false, powerPreference: 'high-performance' }); } catch (e) { $('#boot p').textContent = t('app.noWebGL'); throw e; }
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.info.autoReset = false; const post = new Post(renderer);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, 0.1, 1000); scene.fog = new THREE.FogExp2('#ffffff', 0.005);
const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(), rimA = new THREE.DirectionalLight('#fff', 0), rimB = new THREE.DirectionalLight('#fff', 0); sun.castShadow = true; scene.add(hemi, sun, sun.target, rimA, rimB);
Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 10, bottom: -9, near: 1, far: 70 }); sun.shadow.normalBias = 0.03; sun.shadow.bias = -0.0005; sun.shadow.radius = 2; rimA.position.set(-3, 3, -5); rimB.position.set(5, 2.5, -3);
// Three small lamps that travel with the rider on wet neon nights: cream in front, warm behind, cyan low down. Their short reach keeps them off the shops.
const edge = new THREE.Group(), LAMPS = [['#ffead6', 5.6, 2.7, [1.18, 2.3, 1.39]], ['#ff702a', 12, 3.1, [-0.95, 2.3, -1.1]], ['#31caff', 5.5, 2.2, [0.75, 0.6, -1.5]]].map(([c, w, f, p]) => { const o = new THREE.PointLight(c, w, 3.9, 2); o.position.set(...p); o.userData = { w, f }; edge.add(o); return o; }); edge.visible = false; scene.add(edge);

/* ---------- cast ---------- */
const team = new THREE.Group(), fly = new Butterfly(), birds = {}; scene.add(team, fly.root); let bird = null, bike = null;
function cast() {
  if (bike) dispose(bike.root); if (bird) team.remove(bird.root);
  bird = birds[S.rider] ||= new Pelican(riderSpec(S.rider)); dress(); bike = new Bike(bikeSpec(S.bike), bird, S.pal); bird.fit(bike); team.add(bike.root, bird.root); settle();
}
function dress() { const k = `${S.pal.hat}/${S.pal.wrap}`; if ((bird.worn || 'null/null') !== k) { bird.dress(S.pal); bird.worn = k; } }
function settle(n = 80) { const t = S.time; for (let i = n; i > 0; i--) { S.time = t - i / 60; ride(1 / 60); } S.time = t; }

/* ---------- world ---------- */
let W = null, sky = null, envRT = null; const L = { sky: null, fog: scene.fog, hemi, sun };
function travel(id) {
  if (W) { dispose(W.root); dispose(W.ground.mesh); W.mirror?.dispose(); }
  W = BUILD[id](); scene.add(W.root, W.ground.mesh); post.focus = !!W.focus; light(); W.traffic?.lanes.forEach((l, i) => { l.off = 24 + i * 22; }); S.dist = 12; for (const m of district(id).marks) seen[m.id] = false; applyQuality();
}
/** Sky, sun, haze and lit windows for the district's own hour, or for the one picked in the palette. */
function light() {
  if (sky) { dispose(sky); envRT.dispose(); } const t = TONES[S.pal.tone], K = t ? { ...t, sun: W.look.sun } : W.look, dir = V(...K.sun).normalize(), p = { ...K.sky, sun: dir }; W.tone = t ? S.pal.tone : null; W.dark = !W.focus ? 0 : t ? { dawn: 0, dusk: 0.55, night: 1 }[S.pal.tone] : 1; W.ground.u.uNight.value = W.dark; W.neonK = K.neon; sky = L.sky = makeSky(p); scene.add(sky);
  scene.fog.color.set(K.fog[0]); scene.fog.density = K.fog[1]; hemi.color.set(K.hemi[0]); hemi.groundColor.set(K.hemi[1]); hemi.intensity = K.hemi[2]; sun.color.set(K.sunC); sun.intensity = K.sunI; sun.position.copy(dir).multiplyScalar(32).add(sun.target.position.set(0.5, 1, -2)); renderer.toneMappingExposure = K.exposure; post.grade(K.grade);
  const M = W.mats; M.wall.emissiveIntensity = K.win; M.glow.color.setScalar(0.75 + 0.75 * K.lamp); M.paper?.color.setScalar(Math.min(1, K.lamp)); W.mist.tint(new THREE.Color(K.fog[0]).lerp(new THREE.Color('#ffffff'), 0.3)); W.ground.u.uRake.value = W.night ? 0 : t && S.pal.tone === 'night' ? 0 : W.rake; for (const [m, o] of W.glows || []) m.opacity = o * Math.min(1, K.lamp); if (M.sign?.emissiveMap) M.sign.emissiveIntensity = 0.35 * K.lamp;
  rimA.color.set(K.rim?.[0] || '#fff'); rimB.color.set(K.rim?.[1] || '#fff'); rimA.intensity = (K.rim?.[2] || 0); rimB.intensity = (K.rim?.[2] || 0) * 1.2;
  const s = new THREE.Scene(), k = makeSky({ ...p, stars: 0 }); k.material.toneMapped = false; s.add(k); const f = new THREE.Mesh(new THREE.CircleGeometry(380, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: K.bounce })); f.position.y = -6; s.add(f); const pm = new THREE.PMREMGenerator(renderer); envRT = pm.fromScene(s, 0.02, 0.1, 900); scene.environment = envRT.texture; scene.environmentIntensity = K.env; pm.dispose(); dispose(k); dispose(f);
}

/* ---------- cameras: cylindrical, so a switch swings round the rider instead of cutting through ---------- */
const VIEWS = {
  side: { az: 1.47, r: 4.9, y: 1.0, t: [0.14, 1.2], fov: 38, w: 2.45, wP: 2.02 }, rear: { az: 2.8, azP: 2.97, r: 4.5, y: 1.75, t: [0.3, 1.25], fov: 46, w: 1.75 },
  front: { az: 0.57, r: 4.5, y: 1.4, t: [0.08, 1.15], fov: 42, w: 1.95 }, menu: { az: 0.98, r: 4.7, y: 1.35, t: [0.1, 1.1], fov: 36, w: 2.1 },
};
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cam = { glide: 0, az: 1.3, r: 5.4, y: 1.5, tx: 0.2, ty: 1.15, fov: 36, w: 2.35, lm: 0, tall: 0, ox: 0, oy: 0 }, drag = { x: 0, y: 0, tx: 0, ty: 0, on: false }; let override = null;
function updateCamera(dt, snap) {
  const name = S.menu ? 'menu' : S.view, v = VIEWS[name], k = snap ? 1 : 1 - Math.exp(-2.6 * dt), asp = camera.aspect, portrait = smooth(1.15, 0.6, asp), iw = innerWidth, ih = innerHeight, low = smooth(540, 400, ih);
  const caseBike = S.bike === 'vintage' && name === 'side';       // its chain case hides the far pedal from straight across, so the side camera stands 15° further forward (game/tools/sweep.mjs)
  for (const [a, b] of [['az', lerp(v.az, v.azP ?? v.az, portrait) - (caseBike ? Math.PI / 12 * (1 - 0.6 * cam.lm) : 0)], ['r', v.r * (name === 'side' ? W.cam.close || 1 : 1)], ['y', v.y + (name === 'side' ? (W.cam.y - 1) : 0) + (caseBike ? 0.08 : 0)], ['tx', v.t[0]], ['ty', v.t[1]], ['fov', v.fov], ['w', lerp(v.w, v.wP ?? v.w, portrait)]]) cam[a] = lerp(cam[a], b, k);
  // Near a landmark the side camera eases back and tips up a little, so the place gets room in the picture.
  const n = name === 'side' ? nearMark(34) : null; cam.lm = lerp(cam.lm, n ? smooth(26, 10, Math.abs(n.x)) : 0, snap ? 1 : 1 - Math.exp(-1.3 * dt)); cam.tall = lerp(cam.tall, n ? smooth(26, 10, Math.abs(n.x)) * (n.m.tall || 0) : 0, snap ? 1 : 1 - Math.exp(-1.3 * dt));
  if (!drag.on) { drag.tx = damp(drag.tx, 0, 0.9, dt); drag.ty = damp(drag.ty, 0, 0.9, dt); } drag.x = damp(drag.x, drag.tx, 9, dt); drag.y = damp(drag.y, drag.ty, 9, dt);
  // Free part of the window: the start panel takes the left (or the bottom on a phone held upright).
  // From the front the bill points at the right-hand edge, and swings further out when it turns to look; keep some room there, and more when a right-to-left card stands on that side.
  const lean = name === 'front' ? iw * (0.07 * portrait + (rtl() && !(ih <= 520 && iw >= 560) ? 0.13 * (1 - portrait) : 0)) : 0;
  // On an upright phone the card stands 10 px higher, to leave a line for the scene's credit; the picture moves up with it.
  const up = iw <= 620 && !S.menu && !playing ? 10 * portrait : 0, beside = playing && !S.menu && ih <= 520 && iw >= 560 ? 224 : 0, box = S.menu ? panel() : { l: rtl() ? beside : 0, r: (rtl() ? 0 : beside) + lean, t: low * 14, b: ih * (lerp(0.12, 0.2, low) * (1 - portrait) + (name === 'side' ? 0 : portrait * (0.17 + (name === 'rear' ? 0.1 : 0.04) * smooth(800, 730, ih)))) + { side: 0, front: 1, rear: 2.6 }[name] * up }, fw = iw - box.l - box.r, fh = ih - box.b - box.t; cam.ox = lerp(cam.ox, (box.r - box.l) / 2, k); cam.oy = lerp(cam.oy, (box.b - box.t) / 2, k);
  const fov = cam.fov + portrait * (S.menu ? 2 : 11) + cam.tall * lerp(7, 13, portrait) * (S.menu ? 0 : 1), T = Math.tan(fov * Math.PI / 360), needW = cam.w / (2 * T * asp * (fw / iw)), needH = 2.25 / (2 * T * (fh / ih)), r = Math.min(Math.max(cam.r * (1 - 0.3 * portrait * cam.tall), needW, needH), S.menu ? 12 : 6.6) * (1 + 0.08 * low) * (1 + 0.28 * cam.lm * (1 - portrait * 0.6) + 0.14 * cam.tall * (1 - portrait));
  // Stand the wheels just above the controls (and the card, on a phone): the rest of the picture goes to the place, right up to its roof.
  const keep = lerp(lerp(104, 72, low), playing ? 400 : 232, portrait) + up, cy = clamp(cam.y + drag.y + portrait * 0.1, 0.35, 5), ground = cy + r * Math.tan(Math.atan((1 - 2 * keep / ih + 2 * cam.oy / ih) * T) - Math.atan(cy / (r - 0.1))), side = name === 'side', k2 = side ? Math.max(portrait, Math.min(1, cam.tall)) : 0, ease = lerp(cam.ty + 0.6 * cam.lm * (1 - portrait * 0.5), ground, k2), ty = side ? Math.min(ease, ground) : ease;
  // Tracking shot: riding side-on, the camera drifts a little ahead and behind, as if from another bicycle. It settles beside a landmark and under the player's own hand.
  cam.glide = lerp(cam.glide, W.focus && name === 'side' && !calm && !drag.on && !S.paused ? 1 - cam.lm : 0, snap ? 1 : 1 - Math.exp(-1.3 * dt)); const gl = cam.glide * (1 - 0.5 * portrait), T2 = S.time;
  const az = cam.az + drag.x + gl * (0.07 * Math.sin(T2 * 0.34) + 0.022 * Math.sin(T2 * 0.78)), br = S.paused ? 0 : 1; camera.position.set(cam.tx + Math.cos(az) * r, clamp(cam.y + drag.y + gl * 0.05 * Math.sin(T2 * 0.45 - 0.98) + 0.014 * Math.sin(S.time * 1.3) * br + portrait * 0.1, 0.35, 5), Math.sin(az) * r);
  camera.fov = fov; camera.lookAt(cam.tx, ty + 0.006 * Math.sin(S.time * 1.9) * br, 0); if (Math.abs(cam.ox) + Math.abs(cam.oy) > 0.5) camera.setViewOffset(iw, ih, cam.ox, cam.oy, iw, ih); else camera.clearViewOffset();
  if (override) { camera.clearViewOffset(); camera.position.fromArray(override.p); camera.fov = override.f || 36; camera.lookAt(...override.t); }
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(); sky.position.copy(camera.position);
}
function panel() { const side = (w) => rtl() ? { l: 0, r: w } : { l: w, r: 0 }; const b = $('#menu'), upright = innerWidth <= 860 && !(innerHeight <= 520 && innerWidth >= 560); return upright ? { l: 0, r: 0, t: 62, b: b.offsetHeight } : { ...side(b.offsetWidth), t: 0, b: 0 }; }

/* ---------- simulation ---------- */
const perch = V(); let crank = 0, poi = false;
function ride(dt) {
  const t = S.time; crank = S.wheel * bike.gear; S.steer = 0.045 * Math.sin(t * 0.9) + 0.02 * Math.sin(crank + 0.4); bike.update(S.wheel, crank, S.steer);
  team.position.z = 0.1 * Math.sin(t * 0.43); team.rotation.set(-0.018 * Math.sin(crank) - 0.03 * Math.sin(t * 0.9 + 0.5), 0.02 * Math.cos(t * 0.43), 0); team.updateMatrixWorld(true);
  bird.update({ dt, time: t, crank, speed: S.speed, pedals: bike.pedals, grips: bike.gripPts, view: S.menu ? 'front' : S.view, poi });
  perch.set(-0.02, bird.A.HR.y * 1.24 + 0.012, 0); bird.head.localToWorld(perch); fly.update(dt, t, S.speed, perch);
}
function step(dt) {
  S.time += dt; S.speed = damp(S.speed, S.target, 1.4, dt); const dx = S.speed * dt; S.dist += dx; S.wheel += dx / bike.S.R;      // 唔跣：轉角 = 路程 ÷ 半徑
  const n = nearMark(22); poi = !!n && n.x > -4; W.hush = !!n; ride(dt); world(dt); if (!S.menu) checkIn();
}
function world(dt) { const u = W.ground.u; u.uWA.value = bike.REAR.x; u.uWB.value = bike.FRONT.x; W.update(dt, S.time, S.dist, S.speed, team.position.z, L); sky.userData.u.uT.value = S.time; }

/* ---------- landmarks ---------- */
// Rebuild the award from the original stamp IDs, including Tai O for Islands.
const localRoutes = DISTRICTS.filter((d) => d.zone !== 'special');
const finishedHK = () => localRoutes.length === 18 && localRoutes.every((d) => d.marks.every((m) => S.got.has(m.id)));
const finale = $('#finale'), medal = $('#medal');
let pending = false, wasPaused = false;
function celebrate() {
  pending = false;
  wasPaused = S.paused;
  setPaused(true);
  finale.showModal();
}
medal.addEventListener('click', celebrate);
$('#continue').addEventListener('click', () => finale.close());
finale.addEventListener('close', () => setPaused(wasPaused));

const seen = {}; let cardT = 0;
const ahead = (m) => wrap(m.s - S.dist, LOOP);
function nearMark(d) { for (const m of district(S.district).marks) { const x = ahead(m); if (Math.abs(x) < d) return { m, x }; } return null; }
function checkIn() {
  for (const m of district(S.district).marks) {
    const x = ahead(m);
    if (x < 7 && x > 0 && !seen[m.id]) {
      seen[m.id] = true;
      const fresh = !S.got.has(m.id);
      S.got.add(m.id);
      persist();
      card(tn('mark', m.id), t(`mark.${m.id}.fact`, m.v), false, m.source);
      badges(fresh ? m.id : null);
      if (fresh) {
        sound.stamp();
        if (district(S.district).zone !== 'special' && finishedHK()) pending = true;
      }
    } else if (x < -30) seen[m.id] = false;
  }
}
function card(h, p, plain, source) {
  const link = $('#card a');
  link.hidden = !source;
  if (source) link.href = source;
  const c = $('#card'); c.classList.remove('show'); void c.offsetWidth; c.querySelector('h2').textContent = h; c.querySelector('p').textContent = p; c.classList.toggle('plain', !!plain); c.classList.add('show'); cardT = plain ? 5 : 9; }
function badges(fresh) {
  medal.hidden = !finishedHK();
  const D = district(S.district), n = D.marks.filter((m) => S.got.has(m.id)).length; $('#marks').innerHTML = `<p><span>${t('hud.stamps')}</span><span dir="ltr">${format(S.got.size)} / ${format(DISTRICTS.reduce((a, d) => a + d.marks.length, 0))}</span></p><ol>${D.marks.map((m) => `<li class="bdg${S.got.has(m.id) ? ' got' : ''}${fresh === m.id ? ' new' : ''}" role="img" title="${tn('mark', m.id)}" aria-label="${tn('mark', m.id)}: ${t(S.got.has(m.id) ? 'hud.collected' : 'hud.notYet')}"><svg viewBox="0 0 24 24"><path d="${ICONS[m.id]}"/></svg></li>`).join('')}</ol>`; return n;
}

/* ---------- quality: starts high, steps down only while that really makes frames faster ---------- */
const Q = [{ dpr: 0.85, shadow: 1024, refl: 0 }, { dpr: 1, shadow: 1536, refl: 0.35 }, { dpr: 1.3, shadow: 2048, refl: 0.36 }, { dpr: 2, shadow: 4096, refl: 0.5 }];
let level = opt.has('quality') ? clamp(+opt.get('quality') | 0, 0, 3) : matchMedia('(pointer: coarse)').matches ? 1 : 2, locked = opt.has('quality'), lastAvg = 0, born = 0, acc = 0, frames = 0;
function applyQuality() { const q = Q[level]; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, q.dpr)); if (W?.mirror) W.mirror.on = q.refl > 0; edge.visible = !!W?.focus && level > 0; if (sun.shadow.mapSize.x !== q.shadow) { sun.shadow.mapSize.set(q.shadow, q.shadow); sun.shadow.map?.dispose(); sun.shadow.map = null; } resize(); born = performance.now(); acc = frames = 0; }
function resize() { const w = innerWidth, h = innerHeight, d = renderer.getPixelRatio() * (Q[level].refl || 0.1); renderer.setSize(w, h, false); post.size(renderer.domElement.width, renderer.domElement.height, level); camera.aspect = w / h; W?.mirror?.size(w * d, h * d); }
addEventListener('resize', () => { resize(); reveal(true); if (W && bike) updateCamera(0, true); });
function tune(avg) { if (lastAvg && avg > lastAvg * 0.94) { level++; locked = true; } else if (avg > 1 / 54 && level > 0) { lastAvg = avg; level--; } else { lastAvg = 0; return; } applyQuality(); }
function mood() { // what the district's own weather needs each frame
  post.mC.uniforms.soft.value = W.soft ?? 1; if (!W.focus) return; for (const o of LAMPS) o.intensity = o.userData.w * lerp(0.25, 1, W.dark) * (1 + 0.12 * Math.sin(S.time * o.userData.f)); edge.position.z = team.position.z; const u = post.mC.uniforms; u.subject.value = camera.position.distanceTo(aim.set(0.1, 1, team.position.z)); u.night.value = W.dark; u.reveal.value = S.menu ? 0 : cam.lm; u.lens.value = 2 * Math.tan(camera.fov * Math.PI / 360);
}
const aim = V(); function draw() { mood(); renderer.info.reset(); W.mirror?.render(renderer, scene, camera, W.hide); post.render(scene, camera); }

/* ---------- start screen ---------- */
const sound = new Sound(S), GROUPS = { district: ['#pd', ORDER], rider: ['#pr', ROSTER.map((r) => ({ id: r.id, c: r.color, k: r.id === 'ou' || r.id === 'mui' ? '#1d2a33' : '#fff' }))], bike: ['#pb', BIKES.map((b) => ({ id: b.id, c: '#23303a' }))] };
for (const [key, [sel, items]] of Object.entries(GROUPS)) {
  const row = $(sel + ' .row'); row.innerHTML = items.map((o) => `<button class="opt" role="radio" data-id="${o.id}" style="--c:${o.c};--k:${o.k || '#fff'}">${thumbs[`${key}-${o.id}`] ? `<img alt="" src="${thumbs[`${key}-${o.id}`]}">` : ''}<span><b></b><small></small></span></button>`).join('');
  row.addEventListener('click', (e) => { const b = e.target.closest('.opt'); if (b) pick(key, b.dataset.id); }); arrows(row, '.opt', (b) => pick(key, b.dataset.id));
}
/* The districts are one long strip, zone by zone, with a button per zone that jumps to it: room for all eighteen districts and the special trips. */
const strip = $('#pd .row'), cards = $$('#pd .opt'), zoneOf = (b) => district(b.dataset.id).zone; let held = 0;
ORDER.forEach((d, i) => { if (i && ORDER[i - 1].zone !== d.zone) cards[i].insertAdjacentHTML('beforebegin', '<i class="cut"></i>'); }); $('#zones').innerHTML = ZONES.map((z) => `<button data-zone="${z}"></button>`).join('');
function zone(id) { $$('#zones button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.zone === id)); }
/** Bring a card to the start of the strip. */
function slide(b, quick) { const p = strip.getBoundingClientRect(), q = b.getBoundingClientRect(); if (!p.width) return; held = performance.now() + (quick ? 120 : 700); strip.scrollTo({ left: strip.scrollLeft + (rtl() ? q.right - p.right + 3 : q.left - p.left - 3), behavior: quick || calm ? 'instant' : 'smooth' }); }
function inView(b, k = 0.98) { const p = strip.getBoundingClientRect(), q = b.getBoundingClientRect(); return Math.min(p.right, q.right) - Math.max(p.left, q.left) >= q.width * k; }
function ends() { const x = Math.abs(strip.scrollLeft); $('#pd .prev').hidden = x < 4; $('#pd .more').hidden = x > strip.scrollWidth - strip.clientWidth - 4; }
strip.addEventListener('scroll', () => { ends(); if (performance.now() > held) zone(zoneOf(cards.find((b) => inView(b, 0.5)) || cards[0])); }, { passive: true });
$('#zones').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; zone(b.dataset.zone); slide(cards.find((c) => zoneOf(c) === b.dataset.zone)); });
for (const [s, k] of [['.prev', -1], ['.more', 1]]) $('#pd ' + s).addEventListener('click', () => { const i = cards.findIndex((b) => inView(b, 0.5)); slide(cards[clamp(i + k * 3, 0, cards.length - 1)]); held = 0; });
/** Show the chosen district: leave the strip alone if its card is already in full view. */
function reveal(quick) { const b = cards.find((c) => c.dataset.id === S.district); if (!inView(b)) slide(b, quick); zone(zoneOf(b)); ends(); }
/** Arrow keys move through a group of choices, following the reading direction. */
function rtl() { return i18n.locale().dir === 'rtl'; }
function arrows(row, sel, act) { row.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], L = [...row.querySelectorAll(sel)], i = L.indexOf(document.activeElement); if (!d || i < 0) return; e.preventDefault(); e.stopPropagation(); const k = /Left|Right/.test(e.key) && rtl() ? -d : d, n = L[(i + k + L.length) % L.length]; act(n); n.focus({ preventScroll: true }); }); }
function pick(key, id) { if (S[key] === id) return; S[key] = id; marks(); palette(); persist(); if (key === 'district') { veil(() => { travel(id); world(0); }); sound.music(); } else cast(); }
function marks() {
  for (const [key, [sel]] of Object.entries(GROUPS)) $$(sel + ' .opt').forEach((b) => { const on = b.dataset.id === S[key]; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; if (on && key !== 'district') { const r = b.parentElement; if (r.scrollWidth > r.clientWidth) { const p = r.getBoundingClientRect(), q = b.getBoundingClientRect(); r.scrollLeft += q.left + q.width / 2 - p.left - p.width / 2; } } });
  reveal(); const D = district(S.district), here = tn('district', S.district); $('#sum').innerHTML = `${t('menu.summary', { rider: tn('rider', S.rider), bike: tn('bike', S.bike), district: here })}<small>${t('menu.story', { story: t(`district.${S.district}.story`) })}</small>`; $('#made').textContent = credit(madeBy(S.district)); $('#pen').textContent = here === D.en ? D.zh : D.en; $('#pzh').textContent = here; $('#pzh').classList.toggle('la', !/[\u3040-\u9fff]/.test(here)); badges();
}
/** Cover the stage while a district is being built (about a second). */
function veil(fn) { const B = document.body, p = $('#boot p'); p.textContent = t('app.going', { district: tn('district', S.district) }); B.classList.add('busy'); B.classList.remove('ready'); setTimeout(() => { fn(); updateCamera(0, true); renderer.compile(scene, camera); draw(); born = performance.now(); B.classList.remove('busy'); B.classList.add('ready'); }, 40); }
function setMenu(on) { pending = false; S.menu = on; document.body.classList.toggle('menu', on); $('#card').classList.remove('show'); popSound(false); (on ? $('#t-snd') : $('#pop')).append($('#sndbox')); setPaused(false); setSpeed(on ? 14 : S.kmh, true); hud(); if (!on) { document.activeElement?.blur(); bird.nextLook = 0.6; } born = performance.now(); acc = frames = 0; }
$('#go').addEventListener('click', () => { setMenu(false); for (const m of district(S.district).marks) seen[m.id] = false; card(t(`district.${S.district}.story`), ts('district', S.district), true); }); $('#back').addEventListener('click', () => setMenu(true));
let tab = 'pick'; function setTab(id) { tab = id; for (const k of ['pick', 'pal', 'snd']) { $('#t-' + k).hidden = k !== id; const b = $('#tb-' + k); b.setAttribute('aria-selected', k === id); b.tabIndex = k === id ? 0 : -1; } $('#resetrow').hidden = id === 'pick'; arm(false); }
$$('[data-tab]').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab))); arrows($('.tabs'), 'button', (b) => setTab(b.dataset.tab));

/* ---------- about ---------- */
let page = 'about'; const PAGES = { about: '#abread', log: '#ablog' };
function about(on) { const a = $('#about'); if (a.hidden === !on) return; if (on) turn('about'); a.hidden = !on; for (const s of ['#menu', '.lang', '#player']) $(s).inert = on; if (on) $('#abx').focus(); else $('#abopen').focus(); }
$('#abopen').addEventListener('click', () => about(true)); $('#abx').addEventListener('click', () => about(false)); $('#about').addEventListener('click', (e) => { if (e.target.id === 'about') about(false); }); $('#about').addEventListener('keydown', (e) => { if (e.key === 'Escape') about(false); });

/** The map of the eighteen districts: another way to choose, beside the strip of cards. Opening it leaves the ride alone. */
const map = picker({ got: S.got, here: () => S.district, pick: (id) => pick('district', id), block: (on) => { for (const s of ['#menu', '.lang', '#player']) $(s).inert = on; } });

/** Two pages in one window: about, and the change log. */
function turn(id) { page = id; for (const [k, s] of Object.entries(PAGES)) { $(s).hidden = k !== id; const b = $('#ab-' + k); b.setAttribute('aria-selected', k === id); b.tabIndex = k === id ? 0 : -1; } $(PAGES[id]).scrollTop = 0; $('#abh').textContent = t(id + '.title'); }
$$('[data-ab]').forEach((b) => b.addEventListener('click', () => turn(b.dataset.ab))); arrows($('.abtabs'), 'button', (b) => turn(b.dataset.ab));
/** The scene's credit line: which model made it. */
const credit = (model) => model ? t('credit.by', { model }) : '';
function logUI() {
  const model = (v) => [v.model, ...Object.entries(v.riders || {}).map(([r, m]) => t('log.rider', { model: m, who: tn('rider', r) }))].map((x) => `<span>${x}</span>`).join(''), row = (k, v) => `<div><dt>${t('log.' + k)}</dt><dd>${v}</dd></div>`, where = (ids) => ids.map((d) => tn('district', d)).join(' · ');
  $('#log').innerHTML = LOG.map((v) => `<li data-v="${v.id}"><p class="when"><time datetime="${v.date}">${format(v.date, 'day')}</time>${v.pr ? `<span dir="ltr">PR #${v.pr}</span>` : ''}</p><h3>${t(`log.v.${v.id}.name`)}</h3><dl>${['added', 'redone'].filter((k) => v[k]).map((k) => row(k, where(v[k]))).join('')}${row('model', model(v))}</dl><ul>${Array.from({ length: v.notes }, (_, i) => `<li>${t(`log.v.${v.id}.n${i + 1}`)}</li>`).join('')}</ul></li>`).join('');
}

/* ---------- language ---------- */
const langList = () => { $('#lang').innerHTML = i18n.locales().map((l) => `<option value="${l.code}" lang="${l.tag}" dir="${l.dir}">${l.name} · ${l.short}</option>`).join(''); };
$('#lang').addEventListener('change', (e) => { S.lang = e.target.value; if (S.url) { S.url = null; try { const u = new URL(location.href); u.searchParams.delete('lang'); history.replaceState(null, '', u); } catch { /* 本機檔案改唔到網址 */ } } setLang(S.lang); persist(); });
function setLang(id) {
  const l = i18n.use(id), root = document.documentElement; root.lang = l.tag; root.dir = l.dir; document.title = t('app.title'); $('#lang').value = l.code; $('.lang b').textContent = l.name; $('.lang i').textContent = l.short; $('#over').textContent = t('app.small'); $('#over').lang = /[\u3400-\u9fff]/.test(t('app.small')) ? 'zh-Hant-HK' : 'en';
  $$('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); }); $$('[data-a]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.a))); $$('[data-p]').forEach((e) => { e.placeholder = t(e.dataset.p); }); $$('.stamp span').forEach((e, i) => { e.textContent = t(i ? 'hud.stampBottom' : 'hud.stampTop'); });
  for (const [key, [sel]] of Object.entries(GROUPS)) $$(sel + ' .opt').forEach((b) => { b.querySelector('b').textContent = tn(key, b.dataset.id); b.querySelector('small').textContent = ts(key, b.dataset.id); });
  $$('#zones button').forEach((b) => { b.textContent = t('menu.zone.' + b.dataset.zone); }); reveal(true);
  $$('.tr8').forEach((e) => { e.hidden = e.previousElementSibling.textContent.slice(1, -1) === e.textContent; });       // the quotes are in English: no need to say them twice
  $('#card').classList.remove('show'); logUI(); map.draw(); turn(page); setPaused(S.paused); marks(); palette(); syncSpeed(); soundUI(); note(); arm(false); if (W) hud();
}

/* ---------- palette ---------- */
$('#sets').innerHTML = Object.keys(PRESETS).map((k) => `<button data-set="${k}"><i></i><span></span></button>`).join(''); $('#tones').innerHTML = Object.keys(TONE).map((k) => `<button data-tone="${k}"></button>`).join('');
$('#cols').innerHTML = PARTS.map((k) => `<div><label><input type="color" data-col="${k}"><span></span></label><button class="undo" data-undo="${k}"><svg viewBox="0 0 24 24"><path d="M5 9h9a5 5 0 0 1 0 10H8M9 5 5 9l4 4"/></svg></button></div>`).join('');
const own = (k) => k === 'hat' || k === 'wrap' ? riderSpec(S.rider).tint[k] : k === 'frame' ? bikeSpec(S.bike).color : bikeSpec(S.bike).accent; let repaint = 0;
function palette() {
  const P = S.pal, same = (a) => { const b = { ...blank(), ...a }; return Object.keys(b).every((k) => (b[k] || null) === (P[k] || null)); };
  $$('[data-set]').forEach((b) => { const q = PRESETS[b.dataset.set], on = same(q); b.setAttribute('aria-pressed', on); b.querySelector('span').textContent = t('palette.set.' + b.dataset.set); b.querySelector('i').style.background = `linear-gradient(115deg,${q.frame || own('frame')} 52%,${q.accent || own('accent')} 52%)`; });
  $$('[data-tone]').forEach((b) => { b.textContent = t('palette.tone.' + b.dataset.tone); b.setAttribute('aria-pressed', b.dataset.tone === P.tone); });
  $$('[data-col]').forEach((i) => { const k = i.dataset.col, n = t('palette.' + (k === 'hat' ? 'part.' + PIECE[S.rider][0] : k === 'wrap' ? 'part.' + PIECE[S.rider][1] : k)); i.value = P[k] || own(k); i.setAttribute('aria-label', n); i.nextElementSibling.textContent = n; const u = $(`[data-undo=${k}]`); u.style.visibility = P[k] ? 'visible' : 'hidden'; u.setAttribute('aria-label', `${t('palette.undo')}: ${n}`); });
  const d = drift(P, S.rider); $('#warn').hidden = !d; if (d) { $('#warn span').textContent = t(d.other ? 'palette.warnAs' : 'palette.warn', { item: t('palette.part.' + d.piece), rider: tn('rider', S.rider), other: d.other ? tn('rider', d.other) : '' }); } $('#code').value = encode(P); $('#palundo').hidden = same({});
}
function setPal(p) {
  const old = S.pal, n = S.pal = clean({ ...old, ...p }); palette(); persist(); if (!bird) return;
  if (n.tone !== old.tone) { light(); world(0); } if (n.hat !== old.hat || n.wrap !== old.wrap) dress(); if (n.frame !== old.frame || n.accent !== old.accent) { clearTimeout(repaint); repaint = setTimeout(cast, 60); }   // dragging in the colour box fires many times a second
}
$('#sets').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setPal({ ...blank(), ...PRESETS[b.dataset.set] }); }); $('#tones').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setPal({ tone: b.dataset.tone }); });
$('#cols').addEventListener('input', (e) => setPal({ [e.target.dataset.col]: e.target.value })); $('#cols').addEventListener('click', (e) => { const b = e.target.closest('[data-undo]'); if (b) setPal({ [b.dataset.undo]: null }); }); $('#palundo').addEventListener('click', () => setPal(blank())); $('#warn button').addEventListener('click', () => { const d = drift(S.pal, S.rider); if (d) setPal({ [d.key]: null }); });
$('#copy').addEventListener('click', async () => { const i = $('#code'); let ok = false; try { await navigator.clipboard.writeText(i.value); ok = true; } catch { i.select(); ok = document.execCommand('copy'); } if (ok) { $('#copy').textContent = t('palette.copied'); setTimeout(() => { $('#copy').textContent = t('palette.copy'); }, 1600); } });
let noted = null; function note(k = noted) { noted = k; const bad = k === 'bad'; $('#codemsg').textContent = !k ? '' : bad ? t('palette.codeBad') + encode(clean(PRESETS.coast)) : t('palette.codeOk'); $('#codemsg').classList.toggle('bad', bad); }   // kept as a key, so a change of language redraws it
$('#apply').addEventListener('click', () => { const p = decode($('#paste').value); note(p ? 'ok' : 'bad'); if (p) { setPal(p); $('#paste').value = ''; } }); $('#paste').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#apply').click(); });

/* ---------- sound ---------- */
$('#bgm').innerHTML = BGM.map((k) => `<button role="radio" data-bgm="${k}"></button>`).join(''); $('#fx').innerHTML = FX.map((k) => `<button role="switch" data-fx="${k}"><span></span><i></i></button>`).join(''); sound.onstate = soundUI; let lastSong = S.bgm === 'none' || S.bgm === 'yt' ? 'coast' : S.bgm;
function soundUI() {
  $$('[data-bgm]').forEach((b) => { const on = b.dataset.bgm === S.bgm; b.textContent = t('sound.bgm.' + b.dataset.bgm); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }); $$('[data-fx]').forEach((b) => { b.firstChild.textContent = t('sound.fx.' + b.dataset.fx); b.setAttribute('aria-checked', S.fx[b.dataset.fx]); });
  const any = (S.bgm !== 'none' && (S.bgm !== 'yt' || playing)) || FX.some((k) => S.fx[k]), need = (S.bgm === 'coast' || S.bgm === 'wind' || FX.some((k) => S.fx[k])) && !sound.live; $('#snd').classList.toggle('lit', any); $('#sndmsg').textContent = need && mute ? t('sound.noAudio') : need ? t('sound.tap') : sound.busy ? t('sound.making') : '';
  ytBad(); $('#ytbox').hidden = S.bgm !== 'yt'; $('#ytgo').textContent = t(playing ? 'sound.ytStop' : 'sound.ytPlay'); if (document.activeElement !== $('#yt')) $('#yt').value = S.yt; $('#ytmsg').textContent = $('#ytmsg').classList.contains('bad') ? t('sound.ytBad') : t('sound.ytNote') + (location.protocol === 'file:' ? ' ' + t('sound.ytFile') : '');
}
let playing = null, mute = false;
function setBgm(k) { if (S.bgm === 'yt' && k !== 'yt') youtube(null); S.bgm = k; if (k === 'coast' || k === 'wind') lastSong = k; persist(); mute = k !== 'none' && k !== 'yt' && !sound.wake(); sound.music(); soundUI(); }
/** The YouTube player is only created after someone presses Play, and removed on Stop. A list that YouTube refuses to show on other sites leaves a dead player, so errors are listened for and explained. */
let yt = null;
function youtube(to) {
  clearInterval(yt?.hello); yt = playing = to; const f = $('#frame'); f.textContent = ''; $('#player').hidden = !to; document.body.classList.toggle('yt', !!to);
  if (to) { const i = document.createElement('iframe'), say = (o) => i.contentWindow?.postMessage(JSON.stringify({ id: 'yt', ...o }), 'https://www.youtube-nocookie.com'); i.title = 'YouTube'; i.allow = 'autoplay; encrypted-media; picture-in-picture'; i.referrerPolicy = 'strict-origin-when-cross-origin'; i.src = embed(to) + (location.protocol === 'file:' ? '' : '&origin=' + encodeURIComponent(location.origin)); f.append(i); $('#ytopen').href = onYouTube(to); let n = 0;
    Object.assign(to, { i, say, left: 8, bad: null, hello: setInterval(() => { if (n++ > 40) clearInterval(to.hello); say({ event: 'listening' }); say({ event: 'command', func: 'addEventListener', args: ['onError'] }); }, 500) }); }
  soundUI();
}
addEventListener('message', (e) => {
  if (!yt?.i || e.source !== yt.i.contentWindow) return; let d; try { d = JSON.parse(e.data); } catch { return; } if (d.info?.playlist) yt.queue = d.info.playlist.length; if (d.event !== 'onError') return; const now = Date.now(); if (now - (yt.at || 0) < 700) return; yt.at = now;
  if (d.info !== 153 && (yt.list ? yt.queue : yt.ids.length) > 1 && yt.left-- > 0) return yt.say({ event: 'command', func: 'nextVideo', args: [] });      // one song cannot be played here: go on to the next
  if (d.info !== 153 && yt.list && !yt.queue && yt.ids.length) return youtube({ list: null, ids: yt.ids });                                       // the list is refused, but the link also named a video
  clearInterval(yt.hello); yt.bad = { code: d.info, list: !!yt.list && !yt.queue }; yt.i.remove(); ytBad();
});
function ytBad() { const b = yt?.bad; if (!b) return; const p = document.createElement('p'); p.setAttribute('role', 'alert'); p.textContent = t(b.code === 153 ? 'sound.ytFile' : b.list ? 'sound.ytRefused' : 'sound.ytGone', { code: String(b.code) }); $('#frame').replaceChildren(p); }
$('#bgm').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setBgm(b.dataset.bgm); }); arrows($('#bgm'), 'button', (b) => setBgm(b.dataset.bgm)); $('#fx').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.fx[b.dataset.fx] = !S.fx[b.dataset.fx]; persist(); if (S.fx[b.dataset.fx]) sound.wake(); soundUI(); });
$('#yt').addEventListener('input', (e) => { S.yt = e.target.value.trim(); $('#ytmsg').classList.remove('bad'); persist(); soundUI(); }); $('#ytgo').addEventListener('click', () => { const to = playing ? null : target(S.yt), bad = !playing && !to; $('#ytmsg').classList.toggle('bad', bad); youtube(to); }); $('#yt').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !playing) $('#ytgo').click(); }); $('#ytx').addEventListener('click', () => youtube(null));
function popSound(on) { $('#pop').hidden = !on; $('#snd').setAttribute('aria-expanded', on); if (on) $('#card').classList.remove('show'); }
$('#snd').addEventListener('click', () => popSound($('#pop').hidden)); $('#popx').addEventListener('click', () => { popSound(false); $('#snd').focus(); });
// Remembered music and sounds start at the first tap or key, as browsers require. YouTube always waits for its own button.
for (const n of ['pointerup', 'keydown']) addEventListener(n, () => { if (sound.live || !(S.bgm === 'coast' || S.bgm === 'wind' || FX.some((k) => S.fx[k]))) return; if (sound.wake()) sound.music(); }, true); document.addEventListener('visibilitychange', () => { if (sound.A) document.hidden ? sound.A.suspend() : sound.A.resume(); });

/* ---------- reset ---------- */
let armed = 0; function arm(on) { clearTimeout(armed); armed = on ? setTimeout(() => arm(false), 4000) : 0; $('#reset').textContent = t(on ? 'settings.resetSure' : 'settings.reset'); $('#reset').classList.toggle('hot', on); }
$('#reset').addEventListener('click', () => { if (!armed) { arm(true); return; } arm(false); const d0 = S.district; youtube(null); for (const [k, [d]] of Object.entries(PREF)) S[k] = d; S.fx = Object.fromEntries(FX.map((k) => [k, false])); setPal(blank()); persist(); setView(S.view, true); setSpeed(S.kmh, true); syncSpeed(); sound.music(); setLang(i18n.detect({ url: S.url })); clearTimeout(repaint); cast(); if (d0 !== S.district) veil(() => { travel(S.district); world(0); }); });

/* ---------- controls ---------- */
function setView(v, quiet) { S.view = v; if (!quiet) persist(); if (bird) bird.nextLook = Math.min(bird.nextLook, 0.5); $$('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === v)); }
// Measure actual animation intervals, independent of the capped physics clock.
const fpsButton = $('#fps'), fpsValue = $('#fps b'), lapButton = $('#lap'), laps = $('#laps');
const results = new Map(); // Last complete lap per route, for this page only.
let lastFrame, lastDist, windowMs, windowFrames, lap, pausedBeforeLaps;
const rate = n => Number.isFinite(n) ? format(Math.round(n * 10) / 10) : '—';
function paintLap() {
  $('#avg').textContent = rate(lap.frames * 1000 / lap.ms);
  $('#min').textContent = rate(lap.min);
  $('#lapIcon').textContent = lap.done ? '✓' : '›';
  $('#meter').style.setProperty('--lap', Math.min(100, 100 * lap.dist / LOOP) + '%');
  lapButton.title = t('hud.laps');
  lapButton.setAttribute('aria-label', [t('hud.laps'), t('hud.avg'), $('#avg').textContent, t('hud.min'), $('#min').textContent].join(' '));
}
function resetFps() {
  // Pause and tab changes break the interval, but keep the distance and samples.
  lastFrame = null;
  if (!lap || !S.fps || S.menu || lap.id !== S.district) {
    lap = { id: S.district, dist: 0, frames: 0, ms: 0, min: Infinity, done: false };
    windowMs = windowFrames = 0;
  }
  fpsButton.title = t('hud.fps');
  fpsButton.setAttribute('aria-pressed', String(S.fps));
  lapButton.hidden = fpsValue.hidden = !S.fps;
  fpsValue.textContent = S.fps ? '—' : '';
  if (S.fps) paintLap();
}
function sampleFps(now) {
  if (lastFrame === null) { lastFrame = now; lastDist = S.dist; return; }
  const ms = now - lastFrame, distance = S.dist - lastDist;
  lastFrame = now;
  lastDist = S.dist;
  if (ms <= 0) return;
  windowMs += ms;
  windowFrames++;
  const full = windowMs >= 1000;
  if (full) {
    const current = windowFrames * 1000 / windowMs;
    fpsValue.textContent = rate(current);
    if (!lap.done) lap.min = Math.min(lap.min, current);
    windowMs = windowFrames = 0;
  }
  if (lap.done) return;
  lap.ms += ms;
  lap.frames++;
  lap.dist += distance;
  if (lap.dist >= LOOP) {
    lap.done = true;
    results.set(lap.id, { avg: lap.frames * 1000 / lap.ms, min: lap.min });
  }
  if (full || lap.done) paintLap();
}
fpsButton.addEventListener('click', (e) => {
  S.fps = !S.fps;
  resetFps();
  persist();
  if (e.detail) fpsButton.blur();
});
lapButton.addEventListener('click', () => {
  pausedBeforeLaps = S.paused;
  setPaused(true);
  $('#lapNow').textContent = tn('district', lap.id) + ' · ' + Math.min(LOOP, Math.floor(lap.dist)) + ' / ' + LOOP + ' m' + (lap.done ? ' ✓' : '');
  const table = $('#laps table'), rows = table.tBodies[0];
  rows.replaceChildren();
  table.hidden = !results.size;
  for (const [id, result] of results) {
    const row = rows.insertRow();
    for (const value of [tn('district', id), rate(result.avg), rate(result.min)]) row.insertCell().textContent = value;
  }
  laps.showModal();
});
$('#laps button').addEventListener('click', () => laps.close());
laps.addEventListener('close', () => setPaused(pausedBeforeLaps));
document.addEventListener('visibilitychange', resetFps);
function setPaused(p) { S.paused = p; resetFps(); document.body.classList.toggle('paused', p); $('#play').setAttribute('aria-label', t(p ? 'hud.resume' : 'hud.pause')); $('#play span').textContent = t(p ? 'hud.resume' : 'hud.pause'); }
function syncSpeed() { $('#speed').value = S.kmh; $('#spd').textContent = format(Math.round(S.kmh)); }
function setSpeed(k, quiet) { k = clamp(k, 6, 32); S.target = k / 3.6; if (!quiet) { S.kmh = Math.round(k); syncSpeed(); persist(); } }
$$('[data-view]').forEach((b) => b.addEventListener('click', () => { setView(b.dataset.view); b.blur(); })); $('#play').addEventListener('click', (e) => { setPaused(!S.paused); e.currentTarget.blur(); }); $('#speed').addEventListener('input', (e) => setSpeed(+e.target.value));
addEventListener('keydown', (e) => {
  if (finale.open || laps.open || e.metaKey || e.ctrlKey || e.altKey || S.menu || (e.target.matches?.('input:not([type=range]),select,textarea'))) return; if (!$('#pop').hidden && e.code !== 'Escape' && e.target.closest?.('#pop')) return; const c = e.code;
  if (c === 'Space' && $('#meter').contains(e.target)) return;
  if (c === 'Space') { e.preventDefault(); if (!e.repeat) setPaused(!S.paused); } else if (c === 'KeyC' && !e.repeat) setView(order[(order.indexOf(S.view) + 1) % 3]); else if (/^Digit[123]$/.test(c)) setView(order[+c[5] - 1]);
  else if (c === 'ArrowUp' || c === 'ArrowDown') { e.preventDefault(); setSpeed(S.target * 3.6 + (c === 'ArrowUp' ? 2 : -2)); } else if (c === 'KeyH' && !e.repeat) document.body.classList.toggle('nohud'); else if (c === 'KeyM' && !e.repeat) setBgm(S.bgm === 'none' ? lastSong : 'none'); else if (c === 'Escape') $('#pop').hidden ? setMenu(true) : popSound(false);
});
{ const cv = $('#c'); let last = null; cv.addEventListener('pointerdown', (e) => { drag.on = true; last = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', (e) => { if (!drag.on) return; drag.tx = clamp(drag.tx + (e.clientX - last[0]) * 0.005, -0.75, 0.75); drag.ty = clamp(drag.ty + (e.clientY - last[1]) * 0.005, -0.9, 1.5); last = [e.clientX, e.clientY]; }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { drag.on = false; }); }
function hud() {
  const D = district(S.district), list = D.marks.map((m) => ({ m, x: ahead(m) })), here = list.find((o) => Math.abs(o.x) < 12); let n = null; for (const o of list) { const d = o.x > 0 ? o.x : o.x + LOOP; if (!n || d < n.d) n = { ...o, d }; }
  $('#next').innerHTML = here ? `<i>${t('hud.passing')}</i>${tn('mark', here.m.id)}` : `<i>${t('hud.next')}</i>${t('hud.distance', { place: tn('mark', n.m.id), distance: Math.max(10, Math.round(n.d / 10) * 10) })}`;
}

/* ---------- loop ---------- */
let prev = 0, hudT = 0, manual = false;
function tick(dt) {
  if (cardT > 0 && !S.paused && (cardT -= dt) <= 0) $('#card').classList.remove('show');
  if (pending && cardT <= 0 && !S.menu && !S.paused && $('#pop').hidden) celebrate();
  if ((hudT -= dt) < 0) { hudT = 0.25; hud(); }
}
function frame(now) {
  if (manual) return; requestAnimationFrame(frame); const raw = (now - prev) / 1000; prev = now; const dt = clamp(raw, 0, 0.05);
  if (!S.paused) step(dt); updateCamera(dt); draw(); sound.update(W, crank, bike.gear); tick(dt);
  if (S.fps && !S.paused && !S.menu && !document.hidden) sampleFps(now);
  if (!locked && raw < 0.25 && now - born > 1500) { acc += raw; if (++frames === 50) { tune(acc / 50); acc = frames = 0; } }
}
langList(); setLang(i18n.locale().code); setTab('pick'); $('#boot p').textContent = t('app.loading'); syncSpeed();
setTimeout(() => {
  setView(S.view, true); S.speed = 14 / 3.6; travel(S.district); cast(); setMenu(opt.get('go') == null); world(0); updateCamera(0, true); hud(); renderer.compile(scene, camera); draw(); document.body.classList.add('ready'); prev = performance.now(); requestAnimationFrame(frame);
  /* 俾 game/tools 影相同測試用 */
  window.PELICAN = { map, DISTRICTS, post, light, sound, song, SCORES, i18n, ids: { rider: ROSTER.map((r) => r.id), bike: BIKES.map((b) => b.id) }, langList, setLang, setPal, setTab, encode, decode, drift, playlist, videos, target, embed, clean, card, S, VIEWS, THREE, scene, camera, renderer, cam, get W() { return W; }, get bird() { return bird; }, get bike() { return bike; }, get team() { return team; }, fly, setView, setSpeed, setPaused, setMenu, district,
    manual(on = true) { manual = on; if (!on) { prev = performance.now(); requestAnimationFrame(frame); } }, run(sec) { for (let i = 0, n = Math.round(sec * 60); i < n; i++) { step(1 / 60); tick(1 / 60); } },
    set(o) { const go = o.district && o.district !== S.district; Object.assign(S, o); marks(); palette(); if (go) travel(S.district); cast(); world(0); }, at(s) { S.dist = s; for (const k in seen) seen[k] = false; world(0); settle(); },
    shot(view, ov = null) { if (view) setView(view, true); override = ov; updateCamera(0, true); hud(); draw(); draw(); }, stats: () => ({ level, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }) };
}, 30);
