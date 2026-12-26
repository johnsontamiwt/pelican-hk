// 九龍四區（十八區 B 批）共用：有走廊嘅舊公屋、排檔、牌坊、亭、石、海旁鏡面，同埋砌好一區要交返出去嘅嘢。
import { Mirror, uvQuad, THREE, V, at, rng, lerp, smooth } from './deps.js';
import * as P from './props.js';
import { roof } from './ytm.js';
import { SEA, Sea, sub, pick, dim, tuck } from './island.js';
const { box, cyl, ball, tube, rod, surface } = P;
export { roof };
const X90 = Math.PI / 2;

/* ---------- 舊公屋 ---------- */
/** Painter for the wall behind an access corridor: three floors of doors, gates and little windows. 8 x 9 m. */
export const homesPainter = (lit, wall = '#ece4d2', doors = ['#5f8f86', '#8a5a3c', '#4f7898', '#a8453a', '#7a8a5a']) => (g, w, h, em) => {
  const R = rng(83), fh = h / 3, B = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(x, y, a, b); }; B(0, 0, w, h, em ? '#000' : wall); if (!em) for (let i = 0; i < 70; i++) B(R() * w, R() * h, 2 + R() * 4, 10 + R() * 60, `rgba(80,70,50,${R() * 0.09})`);
  for (let f = 0; f < 3; f++) { const y = f * fh; if (!em) { const q = g.createLinearGradient(0, y, 0, y + fh * 0.4); q.addColorStop(0, 'rgba(40,36,34,.5)'); q.addColorStop(1, 'rgba(40,36,34,0)'); g.fillStyle = q; g.fillRect(0, y, w, fh * 0.4); }
    for (let i = 0; i < 4; i++) { const x = i * w / 4 + 8, on = R() < lit, c = doors[(R() * doors.length) | 0], glow = ['#ffd48a', '#ffe6b8', '#cfe9ff', '#ffc27a'][(R() * 4) | 0], dy = y + fh * 0.24, dh = fh * 0.76, open = R() < 0.4;
      B(x, dy, 46, dh, em ? (on && open ? glow : '#000') : open ? '#6b5038' : c); g.strokeStyle = em ? '#000' : '#b9b8ac'; g.lineWidth = 1.6; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(x + 3 + k * 6.6, dy); g.lineTo(x + 3 + k * 6.6, dy + dh); g.stroke(); } for (const q of [0.3, 0.6]) B(x, dy + dh * q, 46, 3, em ? '#000' : '#b9b8ac'); if (!em && R() < 0.6) B(x + 14, dy - 12, 18, 9, '#c8352c');
      B(x + 56, dy, 48, fh * 0.34, em ? (on ? glow : '#000') : '#5a6f74'); for (let k = 1; k < 5; k++) B(x + 56 + k * 9.6, dy, 1.6, fh * 0.34, em ? '#000' : '#d6d6cc'); B(x + 56, dy + fh * 0.16, 48, 2, em ? '#000' : '#d6d6cc'); } if (em) for (let i = 0; i < 2; i++) if (lit > 0.3) B(w * (0.2 + i * 0.5), y + fh * 0.1, 46, 5, '#f4fff0'); }
};
/** Slab block with open corridors along the front. n = floors, z = 0 is the line of the parapets, the ground floor is open. */
export function homes(f, R, { w = 32, n = 7, d = 9, face, c = '#f0e8d6', rail = '#8fb0a4', H = 3, bay = 4, wash = 0.4, ends = true, night = false, post = c }) {
  const T = Math.ceil(n / 3), k = Math.round(w / 8), q = w / k; f('matte', box(w - 0.04, n * H, d - 1.4), dim(c, 0.8), at(0, n * H / 2, -1.44 - (d - 1.4) / 2)); for (let t = 0; t < T; t++) { const m = Math.min(3, n - t * 3), g = m === 3 ? face : { ...face, v1: lerp(face.v0, face.v1, m / 3) }; for (let i = 0; i < k; i++) f('wall', uvQuad(q, m * H, g, (i + t) % 2 > 0), '#ffffff', at(-w / 2 + (i + 0.5) * q, t * 9 + m * H / 2, -1.4)); }
  for (let j = 0; j <= n; j++) { f('matte', box(w + 0.2, 0.2, 1.62), dim(c, 0.95), at(0, j * H, -0.72)); if (j && j < n) { f('matte', box(w + 0.16, 0.92, 0.12), rail, at(0, j * H + 0.52, 0)); f('matte', box(w + 0.2, 0.08, 0.22), dim(rail, 1.14), at(0, j * H + 1.02, 0)); } } const b = Math.round(w / bay); for (let i = 0; i <= b; i++) f('matte', box(0.24, n * H, 0.3), post, at(-w / 2 + i * w / b, n * H / 2, -0.04));
  if (ends) for (const e of [-1, 1]) f('matte', box(0.24, n * H + 0.9, d), c, at(e * (w / 2 + 0.12), (n * H + 0.9) / 2, -d / 2)); f('matte', box(w + 0.3, 0.7, 0.16), c, at(0, n * H + 0.36, 0)); f('matte', box(w * 0.18, 2.6, d * 0.5), dim(c, 0.9), at(-w * 0.2, n * H + 1.4, -d * 0.55)); f('matte', cyl(1, 1, 1.4, 14), '#c4ccc8', at(w * 0.24, n * H + 1.3, -d * 0.5));
  for (let j = 1; j < n; j++) for (let i = 0; i < b; i++) { const x = -w / 2 + (i + 0.5) * w / b; if (R() < wash) { f('matte', rod(V(x - 1.4, j * H + 2.3, 0.3), V(x + 1.4, j * H + 2.3, 0.3), 0.018, 0.018, 4), '#c9a26a'); for (let u = 0; u < 4; u++) f('two', new THREE.PlaneGeometry(0.46, 0.7 + R() * 0.3), pick(R, ['#d8463c', '#f4f0e4', '#e8b53c', '#6aa07c', '#5b93be', '#f1ece0']), at(x - 1.05 + u * 0.68, j * H + 1.9, 0.3, 0, (R() - 0.5) * 0.3)); } else if (R() < 0.25) P.folk(f, P.FOLK[(R() * 6) | 0], at(x, j * H + 0.1, -0.4, 0, -X90 + (R() - 0.5)), {}); else if (R() < 0.2) for (let u = 0; u < 3; u++) P.foliage(f, R, x - 0.5 + u * 0.5, j * H + 1.24, 0.02, 0.24, 0.22, 0.2, ['#5d9350', '#79ab58'], 5, 1.1); if (night && R() < 0.55) f('glow', box(1.1, 0.06, 0.1), '#eafff0', at(x, j * H + 2.86, -0.9)); }
}

/** Factory front: long ribbon windows, stained render, a hoist door on each floor. */
export const millPainter = (lit = 0.4, wall = '#e4ded0') => (g, w, h, em) => { const R = rng(41), fh = h / 3, B = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(x, y, a, b); }; B(0, 0, w, h, em ? '#000' : wall); if (!em) for (let i = 0; i < 110; i++) B(R() * w, R() * h, 2 + R() * 6, 20 + R() * 100, `rgba(70,66,56,${R() * 0.1})`);
  for (let f = 0; f < 3; f++) { const y = f * fh, d = w * 0.76; for (let i = 0; i < 7; i++) { const x = 8 + i * (d - 14) / 7, a = (d - 14) / 7 - 6, on = R() < lit; B(x, y + fh * 0.24, a, fh * 0.44, em ? (on ? ['#ffe0a8', '#eafaf0', '#ffd08a'][i % 3] : '#000') : R() < 0.25 ? '#8fa4a6' : '#55696e'); for (let k = 0; k < 3; k++) B(x, y + fh * (0.24 + k * 0.147), a, 2, em ? '#000' : '#b6b8ae'); B(x + a / 2, y + fh * 0.24, 2, fh * 0.44, em ? '#000' : '#b6b8ae'); if (!em && R() < 0.35) { B(x + 6, y + fh * 0.7, 36, 22, '#cfd2cc'); B(x + 10, y + fh * 0.72, 16, 14, '#9aa09c'); B(x + 20, y + fh * 0.84, 2, fh * 0.16, 'rgba(70,60,40,.5)'); } }
    B(d, y + fh * 0.1, w - d - 10, fh * 0.9, em ? (f === 1 ? '#b87838' : '#000') : '#7f8a86'); if (!em) { for (let k = 0; k < 12; k++) B(d, y + fh * (0.1 + k * 0.075), w - d - 10, 2, 'rgba(40,46,46,.35)'); B(0, y + fh * 0.93, w, fh * 0.07, '#cfc8b8'); B(0, y + fh * 0.99, w, 2, '#8a8678'); } } };

/* ---------- 排檔 ---------- */
export const GOODS = {
  radio(f, R, x, y, z) { const c = pick(R, ['#c8463c', '#2f3a40', '#d9c08a', '#4f7f8c', '#8a5a34']); f('matte', box(0.46, 0.28, 0.16), c, at(x, y + 0.14, z)); f('matte', cyl(0.09, 0.09, 0.02, 12), '#1f2426', at(x - 0.11, y + 0.13, z + 0.085, X90)); f('glow', box(0.16, 0.05, 0.02), '#ffc46a', at(x + 0.1, y + 0.19, z + 0.085)); for (const q of [0.05, 0.14]) f('matte', cyl(0.022, 0.022, 0.03, 8), '#e6e2d4', at(x + q, y + 0.09, z + 0.09, X90)); f('metal', rod(V(x + 0.18, y + 0.28, z), V(x + 0.34, y + 0.66, z), 0.006, 0.004, 4), '#dfe4e4'); },
  telly(f, R, x, y, z) { f('matte', box(0.5, 0.4, 0.34), pick(R, ['#6a4a30', '#2f3436', '#c9c2b0']), at(x, y + 0.2, z)); f('glow', box(0.34, 0.27, 0.02), pick(R, ['#8fc8e8', '#a8e0c8', '#e8c8a0', '#c8a8e0']), at(x - 0.05, y + 0.21, z + 0.18)); for (const q of [0.28, 0.2]) f('matte', cyl(0.024, 0.024, 0.03, 8), '#e6e2d4', at(x + 0.19, y + q, z + 0.18, X90)); },
  cable(f, R, x, y, z) { f('matte', new THREE.TorusGeometry(0.15, 0.045, 6, 16), pick(R, ['#d8463c', '#3f7fb0', '#e8b53c', '#2b3034', '#e6e2d4', '#4f9a6c']), at(x, y + 0.06, z, X90)); f('matte', new THREE.TorusGeometry(0.14, 0.045, 6, 16), pick(R, ['#d8463c', '#3f7fb0', '#e8b53c', '#2b3034']), at(x, y + 0.14, z, X90)); },
  torch(f, R, x, y, z) { for (let i = 0; i < 3; i++) { f('matte', cyl(0.035, 0.035, 0.26, 8), pick(R, ['#c9ced0', '#2b3034', '#d8463c', '#e8b53c']), at(x - 0.14 + i * 0.14, y + 0.13, z)); f('glow', cyl(0.05, 0.05, 0.04, 10), '#fff6d8', at(x - 0.14 + i * 0.14, y + 0.28, z)); } },
  cloth(f, R, x, y, z) { for (let i = 0; i < 3; i++) f('matte', cyl(0.09, 0.09, 0.7, 10), pick(R, ['#c8463c', '#3f7fb0', '#e8b53c', '#7a5a9a', '#4f9a6c', '#f0d4d8', '#e6e2d4']), at(x - 0.17 + i * 0.17, y + 0.09 + (i % 2) * 0.13, z, X90)); },
  fruit(f, R, x, y, z) { const c = pick(R, ['#f08a2c', '#e8c23c', '#c8352c', '#7fae4a', '#8a3f6a', '#e8a03c']); f('matte', box(0.5, 0.12, 0.44), '#b98a4e', at(x, y + 0.06, z)); for (let i = 0; i < 9; i++) f('matte', ball(0.085, 8, 6), c, at(x - 0.16 + (i % 3) * 0.16, y + 0.17 + (i === 4 ? 0.1 : 0), z - 0.13 + ((i / 3) | 0) * 0.13)); },
  flower(f, R, x, y, z) { f('matte', cyl(0.12, 0.15, 0.3, 12), '#8f9a9e', at(x, y + 0.15, z)); const c = pick(R, ['#f3c14a', '#e2506a', '#f4efe4', '#d86ab0', '#8b6fc0']); for (let i = 0; i < 9; i++) f('matte', ball(0.065, 7, 5), c, at(x + Math.cos(i * 2.4) * 0.05 * Math.sqrt(i), y + 0.46 + (i % 3) * 0.05, z + Math.sin(i * 2.4) * 0.05 * Math.sqrt(i))); P.foliage(f, R, x, y + 0.36, z, 0.17, 0.12, 0.17, ['#4f8a4c', '#6aa356'], 5, 1.1); },
};
/** 街邊排檔：green iron stall, stepped goods, a bulb under the canopy. */
export function stall(f, R, { w = 2.6, c = '#3f7a5c', top = '#4a8a68', goods = ['radio'], keep = true, lit = '#ffd48a' } = {}) {
  f('matte', box(w, 2.5, 0.08), dim(c, 0.8), at(0, 1.25, -0.8)); for (const s of [-1, 1]) { f('matte', box(0.07, 2.6, 0.07), c, at(s * w / 2, 1.3, 0.62)); f('matte', box(0.06, 1.5, 1.4), dim(c, 0.9), at(s * w / 2, 1.76, -0.1)); } f('matte', box(w + 0.2, 0.07, 1.7), top, at(0, 2.58, -0.04, 0.07)); f('two', new THREE.PlaneGeometry(w + 0.2, 1.05), top, at(0, 2.44, 1.26, -1.22)); f('two', new THREE.PlaneGeometry(w + 0.2, 0.2), dim(top, 1.15), at(0, 2.16, 1.74));
  f('matte', box(w - 0.1, 0.72, 1.1), dim(c, 0.92), at(0, 0.36, 0.05)); f('matte', box(w, 0.05, 1.3), '#b98a52', at(0, 0.75, 0.08)); for (const [y, z, h] of [[0.78, 0.44, 0], [1.12, -0.06, 1], [1.62, -0.5, 1]]) { if (h) f('matte', box(w - 0.16, 0.04, 0.42), '#a87c4a', at(0, y - 0.02, z)); const n = Math.round(w / 0.56); for (let i = 0; i < n; i++) GOODS[pick(R, goods)](f, R, -w / 2 + 0.32 + i * (w - 0.64) / Math.max(1, n - 1), y, z); }
  for (const x of [-w * 0.26, w * 0.26]) { f('matte', rod(V(x, 2.5, 0.5), V(x, 2.24, 0.5), 0.008, 0.008, 4), '#22262a'); f('glow', ball(0.075, 9, 7), lit, at(x, 2.18, 0.5)); } if (keep) P.folk(f, P.FOLK[(R() * 6) | 0], at((R() - 0.5) * w * 0.4, 0.12, -0.5, 0, -X90));
}

/* ---------- 牌坊、亭、石 ---------- */
/** 牌坊：posts at x, a tie beam and a roof over each bay. */
export function gate(f, { w = 9, h = 6, board = null, bw = 4, c = '#b3302a', tile = '#c98a2c', trim = '#f0c25a', band = '#2f6f8a', stone = '#ded6c4', side = 3.4 } = {}) {
  const X = [-w / 2, w / 2]; for (const s of [-1, 1]) if (side) X.push(s * (w / 2 + side)); for (const x of X) { const H = Math.abs(x) > w / 2 + 0.1 ? h - 1.3 : h; f('matte', cyl(0.3, 0.27, H, 16), c, at(x, H / 2, 0)); f('matte', box(1, 0.7, 1), stone, at(x, 0.35, 0)); f('matte', box(0.72, 0.2, 0.72), trim, at(x, H - 0.1, 0)); }
  const span = (x, W, H) => { f('matte', box(W, 0.55, 0.42), c, at(x, H - 0.4, 0)); f('matte', box(W, 0.6, 0.34), band, at(x, H - 1.0, 0)); f('matte', box(W, 0.22, 0.42), c, at(x, H - 1.4, 0)); const n = Math.round(W / 0.62); for (let i = 0; i < n; i++) f('matte', box(0.3, 0.3, 0.42), i % 2 ? trim : '#4f9a8a', at(x - W / 2 + (i + 0.5) * W / n, H - 1.0, 0)); for (let i = 0; i <= n; i++) f('matte', box(0.18, 0.34, 1.1), i % 2 ? '#3f8f7a' : trim, at(x - W / 2 + i * W / n, H + 0.05, 0)); roof(f, at(x, H + 0.24, 0), W + 1.7, 2.7, 1.15, tile, trim); };
  span(0, w, h); if (side) for (const s of [-1, 1]) span(s * (w / 2 + side / 2), side, h - 1.3); if (board) { f('matte', box(bw + 0.3, bw * 0.24 + 0.3, 0.16), trim, at(0, h - 1.05, 0.26)); f('sign', uvQuad(bw, bw * 0.24, board), '#ffffff', at(0, h - 1.05, 0.36)); }
}
/** Many-sided pavilion roof with corners that turn up. */
export const cap = (n, r, h, lift = 0.4) => surface((u, v, p) => { const a = v * 6.28318, k = 6.28318 / n, e = ((a % k) + k) % k - k / 2, q = r * u * Math.cos(k / 2) / Math.cos(e), t = Math.abs(e) / (k / 2); p.set(Math.cos(a) * q, h * (1 - u) ** 1.55 + lift * u ** 4 * t ** 4, Math.sin(a) * q); }, 9, n * 8, { wrap: true, flip: true });
export function pavilion(f, { n = 6, r = 2.2, h = 3, tile = '#5f6a68', post = '#8a3a2c', trim = '#c9c0ac', base = '#cfc6b2', two = false } = {}) {
  f('matte', cyl(r * 1.12, r * 1.12, 0.36, n), base, at(0, 0.18, 0, 0, Math.PI / n + X90)); for (let i = 0; i < n; i++) { const a = i / n * 6.28318, b = (i + 1) / n * 6.28318, A = V(Math.cos(a) * r * 0.86, 0, Math.sin(a) * r * 0.86), B = V(Math.cos(b) * r * 0.86, 0, Math.sin(b) * r * 0.86); f('matte', cyl(0.11, 0.1, h, 10), post, at(A.x, 0.36 + h / 2, A.z)); for (const [y, t] of [[0.36 + h - 0.22, 0.09], [0.36 + h - 0.6, 0.05]]) f('matte', rod(A.clone().setY(y), B.clone().setY(y), t, t, 6), post); if (i % 2) f('matte', rod(A.clone().setY(0.86), B.clone().setY(0.86), 0.08, 0.08, 6), post); }
  const g = (y, R0, H0) => { f('two', cap(n, R0, H0), tile, at(0, y, 0)); for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 6.28318, q = (u) => { const w = R0 * u; return V(Math.cos(a) * w, y + H0 * Math.max(0, 1 - u) ** 1.55 + 0.4 * u ** 4 + 0.05, Math.sin(a) * w); }; f('matte', tube([0.05, 0.3, 0.55, 0.8, 1.02].map(q), 0.055, 12, 5), trim); } }; g(0.3 + h, r * 1.42, 1.3); if (two) { f('matte', cyl(r * 0.62, r * 0.62, 1, n), post, at(0, h + 1.35, 0)); g(h + 1.7, r * 1.02, 1.2); } const y = h + (two ? 3 : 1.65); f('matte', ball(0.17, 10, 8), trim, at(0, y, 0)); f('matte', new THREE.ConeGeometry(0.09, 0.42, 8), trim, at(0, y + 0.28, 0));
}
/** A weathered rock. */
export function boulder(f, m, c, seed = 0, detail = 3, mat = 'matte') { const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.1 * Math.sin(x * 4 + y * 3 + seed) + 0.07 * Math.sin(y * 8 + z * 5 + seed * 2) + 0.035 * Math.sin(x * 17 + z * 13 + seed); p.setXYZ(i, x * n, y * n, z * n); } g.computeVertexNormals(); f(mat, g, c, m); }
/** Flight of steps climbing away from the road: from (z0, y0) to (z1, y1). */
export function steps(f, x, w, z0, z1, y0, y1, c = '#cfc6b6', rail = '#8f9a9e') { const n = Math.max(2, Math.round((y1 - y0) / 0.32)); for (let i = 0; i < n; i++) { const y = lerp(y0, y1, (i + 1) / n), z = lerp(z0, z1, (i + 0.5) / n); f('matte', box(w, 0.5, Math.abs(z1 - z0) / n + 0.1), dim(c, i % 2 ? 0.94 : 1), at(x, y - 0.25, z)); } for (const s of [-1, 1]) { f('matte', rod(V(x + s * w / 2, y0 + 0.95, z0), V(x + s * w / 2, y1 + 0.95, z1), 0.04, 0.04, 6), rail); for (let i = 0; i <= 6; i++) f('matte', cyl(0.03, 0.03, 0.95, 5), rail, at(x + s * w / 2, lerp(y0, y1, i / 6) + 0.47, lerp(z0, z1, i / 6))); } }

/* ---------- water ---------- */
/** Sea beyond an edge, with a mirror that leaves out what cannot be seen in it. */
export function harbour(st, o) {
  const mirror = new Mirror(SEA), draw = mirror.render.bind(mirror), sea = new Sea({ mirror, ...o }); mirror.near = true; st.root.add(sea.mesh);
  mirror.render = (r, scene, cam, hide) => { if (!mirror.near) return; const dry = scene.children.filter((q) => q !== st.root && !q.isMesh && !q.isLight && q.children.length && !q.children.some((c) => c.isLight)); draw(r, scene, cam, [...hide, ...dry]); }; return { mirror, sea };
}

/** What a finished district hands back to the game. port: [from, to] of the open waterside. shade(tone): [skyline by day, its lights, tint, hills]. */
export function stage({ id, st, ground, traffic, pals, mirror, sea, mist, mats, glows, far, hills = [], port = null, night = false, rake = 0, look, shade, extra, lift = 0.75, y = 1.05, hide = [], soft = 1 }) {
  return { id, coast: port, root: st.root, street: st, ground, traffic, friends: pals.list, mirror, hide: [ground.mesh, ...(sea ? [sea.mesh] : []), ...hide], mist, mats, rake, night, glows, look, soft, cam: { y },
    update(dt, t, dist, speed, riderZ, L) {
      const s = ((dist % 480) + 480) % 480, T = this.tone; this.s = s; tuck(st, L); if (port) { const wet = smooth(port[0] - 14, port[0] + 14, s) * smooth(port[1] + 2, port[1] - 14, s); this.cam.y = y + lift * wet; this.wet = wet; if (mirror) mirror.near = s > port[0] - 60 || s < port[1] + 60 - 480; }
      st.update(dist); mist.update(t, dist); ground.update(t, dist, riderZ); if (sea) { sea.update(t, dist); if (this.toned !== T) { this.toned = T; sea.tone(T); } } far?.update(dist); traffic.update(dt, speed, this.hush); pals.update(dt, t, speed, this.hush); extra?.(this, t, dist, dt, L);
      const k = shade(T); if (far) { far.day.color.set(k[2]).multiplyScalar(k[0]); far.lit.opacity = k[1]; } for (const h of hills) h.material.color.set(k[2]).multiplyScalar(k[3] ?? k[0]);
    } };
}
