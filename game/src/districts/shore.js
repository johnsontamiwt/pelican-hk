// 水鄉工具（大澳用）：有凹凸嘅舊材質、潮汐水面同泥灘、遠山、隨風擺嘅布同蘆葦、小艇、白鷺、中華白海豚。
// 全部即時計出嚟，冇貼圖檔。材質喺記憶體砌一次，色同法線一齊出，所以斜陽打落鐵皮、木板、青磚度會有真嘅明暗。
import { THREE, V, Parts, at, rng, lerp, clamp, smooth, wrap, canvasTex, LOOP } from './deps.js';
import { surface, taperTube, tube, rod } from '../util.js';
import { detail } from '../atmos.js';

export const WATER = -0.6;
const ball = (r, a = 12, b = 9) => new THREE.SphereGeometry(r, a, b), cyl = (r0, r1, h, seg = 10) => new THREE.CylinderGeometry(r1, r0, h, seg), box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

/* ---------- skins: tileable colour + normal, drawn from a height function ---------- */
/** Value noise that repeats every px by py cells, so a tile has no seam. */
function lattice(seed) {
  const R = rng(seed), T = Float32Array.from({ length: 4096 }, R), m = (a, p) => ((a % p) + p) % p;
  return (x, y, px, py = px) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, h = y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h), q = (a, b) => T[(m(a, px) * 57 + m(b, py) * 131 + px * 7) & 4095]; return lerp(lerp(q(i, j), q(i + 1, j), u), lerp(q(i, j + 1), q(i + 1, j + 1), u), v); };
}
/** fn(u, v) returns [height, r, g, b, roughness, metalness]. */
function relief(n, k, fn, orm) {
  const H = new Float32Array(n * n), C = new Uint8Array(n * n * 4), N = new Uint8Array(n * n * 4), O = orm ? new Uint8Array(n * n * 4) : null, b = (x) => clamp(x, 0, 255) | 0;
  for (let j = 0, q = 0; j < n; j++) for (let i = 0; i < n; i++, q++) { const o = fn((i + 0.5) / n, (j + 0.5) / n); H[q] = o[0]; C[q * 4] = b(o[1]); C[q * 4 + 1] = b(o[2]); C[q * 4 + 2] = b(o[3]); C[q * 4 + 3] = 255; if (O) { O[q * 4] = 255; O[q * 4 + 1] = b(o[4] * 255); O[q * 4 + 2] = b(o[5] * 255); O[q * 4 + 3] = 255; } }
  for (let j = 0, q = 0; j < n; j++) for (let i = 0; i < n; i++, q++) { const x = (H[j * n + (i + 1) % n] - H[j * n + (i + n - 1) % n]) * k, y = (H[((j + 1) % n) * n + i] - H[((j + n - 1) % n) * n + i]) * k, l = 1 / Math.hypot(x, y, 1); N[q * 4] = (0.5 - x * l * 0.5) * 255; N[q * 4 + 1] = (0.5 - y * l * 0.5) * 255; N[q * 4 + 2] = (0.5 + l * 0.5) * 255; N[q * 4 + 3] = 255; }
  const tex = (d, srgb) => { const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return { map: tex(C, true), normalMap: tex(N), ...(O ? { orm: tex(O) } : {}) };
}
const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const M = { tin: 2.4, plank: 1.2, post: 1.2, brick: 1.04, stone: 2.4, quay: 2.4, tile: 1.2, plaster: 3 };       // how many metres one tile covers
let cut = null;       // the pixels are worked out once and shared by every visit
function tiles() {
  if (cut) return cut; const N = lattice(7), F = Math.floor, two = (u, v, a, b) => N(u * a, v * b, a, b) * 0.6 + N(u * a * 3, v * b * 3, a * 3, b * 3) * 0.4, rnd = (i, j) => N(i + 0.5, j + 0.5, 64);
  cut = {
    tin: relief(512, 2.6, (u, v) => { const a = Math.sin(u * 20 * 6.28318), sh = (v * 2) % 1, seam = smooth(0.985, 1, sh) + smooth(0.012, 0, sh), rust = clamp(smooth(0.55, 0.8, two(u, v, 9, 3) + 0.16 * smooth(0.72, 1, sh)) + 0.5 * smooth(0.62, 0.8, N(u * 40, v * 4, 40, 4))), screw = smooth(0.22, 0.1, Math.hypot(((u * 10) % 1) - 0.25, (sh - 0.93) * 12)), c = mix3([222 + 18 * a, 226 + 18 * a, 226 + 18 * a], [150, 98, 66], rust * 0.72).map((x) => x * (1 - 0.35 * seam) * (0.9 + 0.16 * two(u, v, 5, 5))); return [0.5 + 0.5 * a + seam * 0.6 + screw * 0.7, ...c, 0.36 + 0.5 * rust, 0.62 * (1 - rust)]; }, true),
    plank: relief(512, 3.4, (u, v) => { const y = v * 8, b = F(y), f = y - b, off = rnd(b, 3), x = (u + off) % 1, gap = smooth(0.06, 0.015, Math.min(f, 1 - f)) + smooth(0.006, 0.002, Math.abs(x - 0.5)), gr = N(u * 5, v * 96, 5, 96) * 0.6 + N(u * 14, v * 190, 14, 190) * 0.4, k = 0.72 + 0.34 * rnd(b, x < 0.5 ? 9 : 21), nail = smooth(0.013, 0.007, Math.hypot(Math.min(Math.abs(x - 0.47), Math.abs(x - 0.53)), (Math.abs(f - 0.5) - 0.28) / 8)); const c = [214, 200, 178].map((q, i) => q * k * (0.76 + 0.34 * gr) * (1 - 0.72 * gap) * (1 - 0.6 * nail) * (i === 2 ? 0.96 : 1)); return [0.6 * gr + (1 - gap) * 0.9, ...c]; }),
    brick: relief(512, 3, (u, v) => { const y = v * 16, r = F(y), fy = y - r, x = u * 4 + (r % 2) * 0.5, b = F(x), fx = x - b, m = smooth(0.12, 0.05, Math.min(fy, 1 - fy)) + smooth(0.034, 0.014, Math.min(fx, 1 - fx)), k = 0.78 + 0.34 * rnd(b % 4, r), n = two(u, v, 24, 24); const c = mix3([150 * k, 156 * k, 158 * k], [206, 200, 186], clamp(m) * 0.75).map((q) => q * (0.84 + 0.3 * n)); return [(1 - clamp(m)) * 0.9 + n * 0.25, ...c]; }),
    stone: relief(512, 3, (u, v) => { const y = v * 6, r = F(y), fy = y - r, x = u * 4 + rnd(r, 40) * 3, b = F(x), w = 0.3 * (rnd(b % 4, r + 11) - 0.5), fx = x - b, e = Math.min(fy * 0.42, (1 - fy) * 0.42, Math.abs(fx - w) * 0.6, Math.abs(1 + w - fx) * 0.6), m = smooth(0.03, 0.008, e), k = 0.76 + 0.36 * rnd((b % 4) + (fx < w ? 9 : 0), r + 5), n = two(u, v, 20, 20), sp = N(u * 180, v * 180, 180); const c = [222, 216, 204].map((q, i) => q * (0.42 + 0.58 * k) * (0.84 + 0.24 * n + 0.2 * (sp - 0.5)) * (1 - 0.36 * m) * (i === 0 ? 1.02 : 1)); return [(1 - m) * 0.7 * smooth(0, 0.05, e) + n * 0.4, ...c]; }),
    tile: relief(512, 5, (u, v) => { const x = (u * 5) % 1, roll = Math.sqrt(Math.max(0, 1 - ((x - 0.5) / 0.3) ** 2)), y = (v * 7 + (roll > 0 ? 0 : 0.5)) % 1, st = smooth(0.1, 0, y), n = two(u, v, 14, 14), k = 0.8 + 0.3 * rnd(F(u * 5), F(v * 7)); const c = [212, 206, 196].map((q) => q * k * (roll > 0 ? 0.74 + 0.36 * roll : 0.5) * (1 - 0.4 * st) * (0.82 + 0.3 * n)); return [roll * 1.4 + (1 - y) * 0.35, ...c]; }),
    plaster: relief(512, 1.1, (u, v) => { const n = two(u, v, 6, 6), s = N(u * 40, v * 3, 40, 3), f = two(u, v, 40, 40), p = smooth(0.66, 0.72, two(u, v, 5, 7)); const c = mix3([240, 234, 222], [186, 174, 154], 0.22 * smooth(0.5, 0.85, s) + 0.3 * smooth(0.55, 0.85, n) + 0.42 * p).map((q) => q * (0.94 + 0.1 * f)); return [f * 0.35 - p * 0.6, ...c]; }),
  };
  for (const t of Object.values(cut)) for (const x of Object.values(t)) x.userData.keep = true; return cut;
}
/** Weed, wet wood and barnacles below the high-tide line. */
function tideline(m) {
  detail(m, 'solid'); const base = m.onBeforeCompile; m.customProgramCacheKey = () => 'tideline'; m.onBeforeCompile = (s) => { base(s); s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', `float tH = vO.y - (${WATER.toFixed(2)}), tn = dn(vO*vec3(3.,1.2,3.)), wet = smoothstep(1.0+.5*tn, .55+.4*tn, tH); diffuseColor.rgb *= mix(vec3(1.), vec3(.40,.42,.33), wet); float bar = step(.7, dn(vO*vec3(58.,64.,58.)))*smoothstep(.15,.4,tH)*smoothstep(1.,.7,tH)*smoothstep(13.,6.,length(vViewPosition)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.34,.31,.26), bar*.5); diffuseColor.rgb *= mix(.42, 1., smoothstep(0., .3, tH));
    float roughnessFactor = roughness*mix(1., .66, wet);`); }; return m;
}
/** Cloth hangs from its top edge, reeds stand on their foot: the free end moves with the wind. */
function sway(m, clock, amp, hang) {
  m.customProgramCacheKey = () => 'sway' + hang; m.onBeforeCompile = (s) => { s.uniforms.uWind = clock; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', `#include <begin_vertex>\n { float w = ${hang ? '1.-uv.y' : 'uv.y'}; w *= w*${amp.toFixed(3)}; float a = uWind*1.7 + position.x*.9 + position.y*.6; transformed.z += w*(sin(a)+.45*sin(a*2.3+1.)); transformed.x += w*.55*(.6+sin(a*.8+2.)); }`); }; return m;
}
export function shoreMats() {
  const t = tiles(), clock = { value: 0 }, S = (k, o = {}) => new THREE.MeshStandardMaterial({ map: t[k].map, normalMap: t[k].normalMap, vertexColors: true, roughness: 0.88, envMapIntensity: 0.75, side: THREE.DoubleSide, ...o });
  return { clock, mats: {
    tin: detail(S('tin', { roughness: 1, metalness: 1, roughnessMap: t.tin.orm, metalnessMap: t.tin.orm, envMapIntensity: 1.15 }), 'solid'), plank: detail(S('plank'), 'solid'), brick: detail(S('brick'), 'solid'), stone: detail(S('stone'), 'solid'), tile: detail(S('tile', { roughness: 0.7 }), 'solid'), plaster: detail(S('plaster'), 'solid'),
    post: tideline(S('plank')), quay: tideline(S('stone')), cloth: sway(new THREE.MeshStandardMaterial({ map: laundry(), vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, alphaTest: 0.5, envMapIntensity: 0.7 }), clock, 0.2, true), reed: sway(new THREE.MeshStandardMaterial({ map: reeds(), vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, alphaTest: 0.35, envMapIntensity: 0.6 }), clock, 0.16, false),
  } };
}
/** A box whose texture keeps its real size on every face. turn: run the pattern the other way. */
export function sbox(mat, w, h, d, R, turn) { const g = box(w, h, d), u = g.attributes.uv, m = M[mat], S = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]], a = R ? R() : 0, b = R ? R() : 0; for (let i = 0; i < 24; i++) { const [p, q] = S[i >> 2], x = u.getX(i) * p / m + a, y = u.getY(i) * q / m + b; turn ? u.setXY(i, y, x) : u.setXY(i, x, y); } return g; }
export function sheet(mat, w, h, R, turn) { const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv, m = M[mat], a = R ? R() : 0, b = R ? R() : 0; for (let i = 0; i < 4; i++) { const x = u.getX(i) * w / m + a, y = u.getY(i) * h / m + b; turn ? u.setXY(i, y, x) : u.setXY(i, x, y); } return g; }
export function metric(g, mat) { const u = g.attributes.uv, m = M[mat]; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / m, u.getY(i) / m); return g; }
/** A triangle standing on its base, for the end of a pitched roof. */
export function tri(mat, w, h) { const g = new THREE.BufferGeometry(), m = M[mat] || 1; g.setAttribute('position', new THREE.Float32BufferAttribute([-w / 2, 0, 0, w / 2, 0, 0, 0, h, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, w / m, 0, w / 2 / m, h / m], 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setIndex([0, 1, 2]); return g; }
/** Pitched roof over a w by d plan. The ridge runs along x, or along z with cross. */
export function pitched(f, mat, c, w, d, h, y, z, { cross = false, over = 0.35, side = 0.3, wall = null, wallC = c, R = null, x = 0, ridge = '#8d8f8a' } = {}) {
  const base = at(x, 0, z, 0, cross ? Math.PI / 2 : 0), [W, D] = cross ? [d, w] : [w, d], a = D / 2, p = Math.atan2(h, a), L = (a + over) / Math.cos(p);
  for (const s of [0, Math.PI]) f(mat, sheet(mat, W + side * 2, L, R), c, base.clone().multiply(at(0, 0, 0, 0, s)).multiply(at(0, y + h - L / 2 * Math.sin(p), L / 2 * Math.cos(p), -(Math.PI / 2 - p))));
  for (const s of [-1, 1]) { if (wall) f(wall, tri(wall, D, h), wallC, base.clone().multiply(at(s * W / 2, y, 0, 0, s * Math.PI / 2))); f('matte', box(W + side * 2, 0.07, 0.05), new THREE.Color(ridge).multiplyScalar(0.8), base.clone().multiply(at(0, y + h - L * Math.sin(p), s * L * Math.cos(p)))); }
  f('matte', cyl(0.07, 0.07, W + side * 2 + 0.02, 7), ridge, base.clone().multiply(at(0, y + h + 0.02, 0, 0, 0, Math.PI / 2)));
}
/** Timber pile. Dark under the deck and dark again where it meets the water: that is what seats a house on its legs. */
export function pile(f, x, z, top, r, R, foot = WATER, mat = 'post') {
  const h = top - foot, g = new THREE.CylinderGeometry(r * 0.94, r * (1 + R() * 0.12), h, 7, 3, true), n = g.attributes.position.count, col = new Float32Array(n * 3), P = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < n; i++) { const t = P.getY(i) / h + 0.5, k = lerp(0.7, 1, smooth(0, 0.25, t)) * lerp(1, 0.42, smooth(0.66, 1, t)); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k; const a = u.getX(i) * 0.6, b = u.getY(i) * h / 1.2; u.setXY(i, b, a); } g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  f(mat, g, ['#a08c74', '#8f7f6c', '#b09a80', '#7f7264'][(R() * 4) | 0], at(x, foot + h / 2, z, (R() - 0.5) * 0.05, R() * 3, (R() - 0.5) * 0.05));
}

/* ---------- cloth and reeds ---------- */
export const WASH = { shirt: 0, trousers: 1, towel: 2, sheet: 3, dress: 4, vest: 5, stripes: 6, checks: 7 };
function laundry() { // eight pieces side by side on clear ground
  return canvasTex(1024, 128, (g) => { const w = 128, piece = (k, f) => { g.save(); g.translate(k * w, 0); g.beginPath(); f(); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.clip(); const q = g.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 6; i++) q.addColorStop(i / 6, i % 2 ? 'rgba(60,60,80,.22)' : 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, 128); if (k === 6) for (let y = 0; y < 128; y += 18) { g.fillStyle = 'rgba(30,60,120,.75)'; g.fillRect(0, y, w, 8); } if (k === 7) { g.fillStyle = 'rgba(170,40,40,.4)'; for (let i = 0; i < 128; i += 24) { g.fillRect(i, 0, 12, 128); g.fillRect(0, i, w, 12); } } if (k === 4) for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(220,60,90,.7)'; g.beginPath(); g.arc((i * 47) % 128, (i * 29) % 128, 5, 0, 7); g.fill(); } g.restore(); }, P = (...p) => p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    piece(0, () => P([40, 1], [88, 1], [126, 30], [112, 54], [94, 42], [94, 126], [34, 126], [34, 42], [16, 54], [2, 30])); piece(1, () => P([30, 1], [98, 1], [106, 126], [72, 126], [64, 40], [56, 126], [22, 126])); piece(2, () => P([34, 1], [94, 1], [94, 100], [34, 100])); piece(3, () => P([3, 1], [125, 1], [125, 124], [3, 120])); piece(4, () => P([46, 1], [82, 1], [80, 44], [116, 124], [12, 124], [48, 44])); piece(5, () => P([40, 1], [52, 1], [64, 22], [76, 1], [88, 1], [92, 40], [92, 116], [36, 116], [36, 40])); piece(6, () => P([24, 1], [104, 1], [104, 112], [24, 112])); piece(7, () => P([14, 1], [114, 1], [114, 120], [14, 120])); });
}
const washQuad = (k, w, h) => { const g = new THREE.PlaneGeometry(w, h, 2, 3), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, (k + 0.02 + 0.96 * u.getX(i)) / 8); return g; };
/** A line of washing from x0 to x1. It sags, and things hang off it at odd spacings. */
export function washing(f, R, x0, x1, y, z, { sag = 0.12, m = null } = {}) {
  const Q = (q) => (m ? m.clone().multiply(q) : q), L = x1 - x0, H = (x) => y - sag * 4 * ((x - x0) / L) * (1 - (x - x0) / L); f('matte', tube([V(x0, y, z), V((x0 + x1) / 2, y - sag, z), V(x1, y, z)], 0.008, 8, 4), '#d8d4c4', m); const C = ['#f4f1e8', '#e9ecef', '#d9584a', '#5b93be', '#e8bd52', '#86b59a', '#d98aa0', '#40566e', '#f4f1e8'];
  for (let x = x0 + 0.3 + R() * 0.2; x < x1 - 0.3;) { const k = (R() * 8) | 0, w = [0.62, 0.5, 0.5, 0.95, 0.6, 0.5, 0.6, 0.72][k], h = [0.62, 0.8, 0.62, 0.95, 0.86, 0.62, 0.6, 0.72][k]; f('cloth', washQuad(k, w, h), k > 5 ? '#ffffff' : C[(R() * 9) | 0], Q(at(x + w * 0.35, H(x + w * 0.35) - h / 2 + 0.01, z, 0, (R() - 0.5) * 0.3))); x += w * 0.72 + 0.06 + R() * 0.3; }
}
function reeds() { return canvasTex(256, 256, (g) => { const R = rng(33); g.clearRect(0, 0, 256, 256); g.lineCap = 'round'; for (let i = 0; i < 34; i++) { const x = 16 + R() * 224, h = 120 + R() * 122, b = (R() - 0.5) * 60, v = 150 + R() * 90 | 0; g.strokeStyle = `rgb(${v},${v * 0.98 | 0},${v * 0.72 | 0})`; g.lineWidth = 3 + R() * 3.4; g.beginPath(); g.moveTo(x, 256); g.quadraticCurveTo(x, 256 - h * 0.6, x + b, 256 - h); g.stroke(); if (i % 2) { g.save(); g.translate(x + b, 256 - h); g.rotate(b / 90); g.fillStyle = `rgb(${v + 12},${v},${v * 0.8 | 0})`; for (let k = 0; k < 11; k++) { g.beginPath(); g.ellipse((k % 2 ? 1 : -1) * (3 + k * 0.4), -8 + k * 4.2, 6.5, 3, k % 2 ? 0.7 : -0.7, 0, 7); g.fill(); } g.restore(); } } }); }
export function reedClump(f, R, n, w, d, h = 1.7, m = null, cols = ['#d9bf7a', '#c7ab62', '#e6d294', '#a9a05a']) { for (let i = 0; i < n; i++) { const k = h * (0.75 + R() * 0.5), q = at((R() - 0.5) * w, k / 2 - 0.02, (R() - 0.5) * d, 0, (R() - 0.5) * 1.6); f('reed', new THREE.PlaneGeometry(k * 1.05, k, 1, 3), cols[(R() * cols.length) | 0], m ? m.clone().multiply(q) : q); } }

/* ---------- the tide: one sheet that is water, wet mud and shallow pools ---------- */
const ZA = -3, ZB = -67;
export class Tide {
  /** The builders report every pile and every floor above the water; the map made from them darkens the water there and rings each pile. */
  constructor(mirror) { this.mirror = mirror; this.list = []; const C = (h) => new THREE.Color(h); this.u = { uScroll: { value: 0 }, uT: { value: 0 }, uMap: { value: null }, uSkyC: { value: C('#e8b98a') }, uDeep: { value: C('#26413d') }, uShal: { value: C('#6f7354') }, uMudC: { value: C('#5b4938') }, uSunD: { value: V(0, 1, 0) }, uSunC: { value: C('#ffb566') }, uGlit: { value: 1 }, uCalm: { value: 0 }, ...mirror.u }; }
  pile(s, z, r) { this.list.push([0, s, z, r]); } shade(s, z, w, d, a = 0.62) { this.list.push([1, s, z, w, d, a]); } mud(s, z, rx, rz, a = 1) { this.list.push([2, s, z, rx, rz, a]); }
  build(z1 = -430) {
    const W = 4096, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), kx = W / LOOP, kz = H / (ZA - ZB), X = (s) => s * kx, Z = (z) => (ZA - z) * kz; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    const soft = (s, z, a, b, rgb, k) => { g.save(); g.translate(X(s), Z(z)); g.scale(a * kx, b * kz); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${rgb},${k})`); q.addColorStop(0.45, `rgba(${rgb},${k * 0.7})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
    for (const [t, s, z, a, b, k] of this.list) if (t === 2) soft(s, z, a, b, '0,255,0', 0.8 * k); else if (t === 1) for (let i = 0; i < 5; i++) { const e = 0.9 - i * 0.36; g.fillStyle = `rgba(255,0,0,${k / 5})`; g.fillRect(X(s - a / 2 - e), Z(z + b / 2 + e), (a + e * 2) * kx, (b + e * 2) * kz); } else { soft(s, z, a * 5.5, a * 4.2, '255,0,0', 0.6); soft(s - 0.32, z - 0.05, a * 7, a * 2.4, '255,0,0', 0.34); soft(s, z, a * 3, a * 3, '0,0,255', 0.9); }
    const map = new THREE.CanvasTexture(c); map.wrapS = THREE.RepeatWrapping; map.anisotropy = 8; this.u.uMap.value = this.map = map;
    const m = this.mat = new THREE.MeshStandardMaterial({ color: '#ffffff', envMapIntensity: 0.22 }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, this.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec4 vR; uniform mat4 uTexM;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vec4 wp0 = modelMatrix * vec4(position,1.); vW = wp0.xyz; vR = uTexM * wp0;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vW; varying vec4 vR; uniform float uScroll,uT,uReflOn,uGlit,uCalm; uniform vec3 uSkyC,uDeep,uShal,uMudC,uSunD,uSunC; uniform sampler2D uMap,uRefl; uniform vec2 uPx; vec3 tN; float tR,tMud,tAO,tNear;
        float gh(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
        float gn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y); }
        float wave(vec2 p){ return gn(p*vec2(.55,1.5)+vec2(uT*.3,uT*.2))*.62 + gn(p*vec2(1.7,4.1)-vec2(uT*.45,-uT*.3))*.27 + gn(p*vec2(4.6,10.)+vec2(uT*.8,-uT*.5))*.11; }
        // the lowest quality draws no real reflection, so follow the bounced ray to where the houses (or the mangroves) stand and paint what it would meet
        vec3 fake(vec3 r){ float S = mod(vW.x+uScroll,480.), pan = smoothstep(372.,390.,S), bay = smoothstep(262.,300.,S)*(1.-pan), zw = mix(mix(-13.4,-34.,bay),-56.,pan); vec3 sky = mix(uSkyC*1.12, uSkyC*vec3(.86,.84,.95), clamp(r.y*1.6,0.,1.)); if (r.z > -.02) return sky; float d = max(vW.z-zw,.0)/-r.z, y = r.y*d, x = vW.x+uScroll+r.x*d;
          if (vW.z < zw) { y = r.y*14./-r.z; x += 3.; } float i = floor(x/5.9), u = fract(x/5.9), k = gh(vec2(i,3.)); vec3 wall = mix(vec3(.34,.25,.16), mix(vec3(.3,.35,.3), vec3(.5,.42,.32), step(.5,k)), step(.3,k))*uSkyC*(.75+.5*gn(vec2(x*2.6,y*1.7))); wall = mix(wall, vec3(.09,.065,.05), smoothstep(1.35,1.1,y)*(.55+.45*step(.45,fract(x*.76)))); wall = mix(wall, vec3(.1,.075,.055), step(.62,u)*step(u,.8)*step(1.5,y)*step(y,3.1));
          float top = mix(mix(3.9+1.7*step(.6,k)-1.3*abs(u-.5), 1.4+2.*gn(vec2(x*.05,2.)), bay), 3.4+1.6*gn(vec2(x*.3,7.)), pan); vec3 leaf = vec3(.2,.2,.09)*uSkyC*(.7+.6*gn(vec2(x*.9,y*1.3))); return mix(mix(wall, leaf*1.3, max(pan,bay)), sky, smoothstep(top-.25,top+.35,y)); }
        float silt(vec2 p){ return gn(p*vec2(.45,.8))*.5 + gn(p*vec2(1.6,2.6))*.28 + gn(p*vec2(6.,9.))*.14 + gn(p*vec2(19.,24.))*.08; }`)
      .replace('#include <color_fragment>', `vec2 g = vec2(vW.x+uScroll, vW.z); float D = distance(vW,cameraPosition), S = mod(g.x,${LOOP.toFixed(1)}); tNear = smoothstep(95.,10.,D); vec4 tm = vW.z > ${ZB.toFixed(1)} ? texture2D(uMap, vec2(S/${LOOP.toFixed(1)}, 1.-(${ZA.toFixed(1)}-vW.z)/${(ZA - ZB).toFixed(1)})) : vec4(0.);
        float si = silt(g), lev = tm.g*1.15 + (si-.5)*.95*smoothstep(.02,.3,tm.g); tMud = smoothstep(.44,.52,lev); float sh = smoothstep(.05,.46,lev); tAO = 1.-.86*min(tm.r,1.);
        vec2 e = vec2(.06+.004*D, 0.); float h0 = wave(g), a = mix(.045,.17,tNear)*(1.-.72*uCalm); vec3 nW = normalize(vec3((h0-wave(g+e.xy))/e.x*a*(1.-.6*sh), 1., (h0-wave(g+e.yx))/e.x*a*(1.-.6*sh))); float s1 = silt(g+vec2(.05,0.)), s2 = silt(g+vec2(0.,.05)); vec3 nM = normalize(vec3((si-s1)*4.2*tNear, 1., (si-s2)*4.2*tNear)); float pool = smoothstep(.6,.5,lev)*tMud;
        tN = normalize(mix(nW, mix(nM, vec3(0.,1.,0.), pool), tMud)); tR = mix(.09, mix(.42,.12,pool), tMud);
        vec3 wc = mix(uDeep, uShal, clamp(sh*.85+.22*h0,0.,1.)), mc = uMudC*(.62+.75*si)*mix(1.,.72,pool); mc = mix(mc, mc*vec3(.8,.98,.62), smoothstep(.52,.74,gn(g*vec2(.7,1.1)+4.))*.55); float hole = smoothstep(.2,.1,length(fract(g*vec2(3.3,4.1))-.5-.3*(vec2(gh(floor(g*vec2(3.3,4.1))),gh(floor(g*vec2(3.3,4.1))+7.))-.5)))*step(.55,gh(floor(g*vec2(3.3,4.1))+3.)); mc *= 1.-.5*hole*tNear*(1.-pool);
        vec3 col = mix(wc, mc, tMud); float lip = smoothstep(.36,.44,lev+.02*sin(uT*.9+g.x*.7))*smoothstep(.49,.45,lev)*tNear; col += vec3(.34,.29,.22)*lip*.6; float ring = smoothstep(.25,.55,tm.b)*smoothstep(.98,.7,tm.b)*(.6+.4*sin(uT*1.6+g.x*3.)); col += vec3(.2,.18,.15)*ring*(1.-tMud)*tNear; diffuseColor.rgb = col*tAO;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = tR;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize((viewMatrix*vec4(tN,0.)).xyz);')
      .replace('#include <opaque_fragment>', `{ vec3 vd = normalize(cameraPosition-vW); float fr = pow(1.-clamp(dot(vd,normalize(tN+vec3(0.,.6,0.))),0.,1.), 3.4), k = mix(.16+.84*fr, (.05+.6*fr)*mix(.5,1.,smoothstep(.6,.44,tR*1.2)), tMud); vec2 uv = vR.xy/vR.w + tN.xz*vec2(.13,.3)*mix(.35,1.,tNear); float lod = mix(1.5-.7*uCalm,2.9,tMud) + (1.-tNear)*1.3; vec2 o = uPx*exp2(lod)*.8;
          vec3 rf = uReflOn > .5 ? (textureLod(uRefl,uv,lod).rgb*.4 + textureLod(uRefl,uv+o*vec2(.3,1.4),lod).rgb*.3 + textureLod(uRefl,uv-o*vec2(.3,1.4),lod).rgb*.3) : fake(reflect(-vd, normalize(tN+vec3(0.,1.2,0.)))); rf = min(rf, vec3(2.4)); outgoingLight = mix(outgoingLight, rf*mix(1.,tAO,.55), clamp(k,0.,1.));
          float gl = pow(max(dot(reflect(-vd,tN),uSunD),0.), mix(90.,260.,tNear)); outgoingLight += uSunC*gl*uGlit*(1.-.75*tMud)*tAO; }
        #include <opaque_fragment>`); };
    const o = this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(900, ZA - z1).rotateX(-Math.PI / 2).translate(0, WATER, (ZA + z1) / 2), m); o.receiveShadow = true; return o;
  }
  update(t, dist) { this.u.uT.value = t; this.u.uScroll.value = dist % LOOP; }
  dispose() { this.map?.dispose(); }
}

/* ---------- far hills, painted by their own slopes ---------- */
/** One range, all the way round the horizon at distance r. H(a) is its skyline by bearing: 0 is straight across the road, positive to the right. Gullies are cut into the face, then each point is lit by the evening sun and dipped in haze from below. It is only colour, so it costs almost nothing to draw. */
export function range({ r, H, depth, seed, lit, dark, haze, clear = 0.75, rows = 16, cols = 420, sun }) {
  const N = lattice(seed), TAU = Math.PI * 2, F = (a, y, p, q) => 1 - Math.abs(2 * N(a * p, y * q, p, 4096) - 1), P = (u, v, p) => { const k = Math.sin(v * Math.PI / 2), a = (u - 0.5) * TAU, top = H(a), sl = 0.006 * Math.sin(u * 190) * v, rib = F(u + sl, v * depth, 64, 0.022) * 0.46 + F(u - sl, v * depth + 40, 150, 0.05) * 0.32 + F(u, v * depth + 90, 340, 0.11) * 0.22, R = r - (0.5 - v) * depth + (1 - rib) * 0.24 * depth * (1 - v), b = a + (rib - 0.5) * 0.014 * (1 - v); return p.set(Math.sin(b) * R, top * k ** 1.15 * (1 - 0.34 * (1 - rib) * (1 - v * v)), -Math.cos(b) * R); };
  const g = surface(P, cols, rows), n = g.attributes.normal, p = g.attributes.position, c = g.attributes.color, A = new THREE.Color(lit), B = new THREE.Color(dark), Z = new THREE.Color(haze), q = new THREE.Color(), nn = V();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, -z); nn.fromBufferAttribute(n, i); if (nn.y < 0) nn.negate(); const d = clamp(nn.dot(sun) * 1.3 - 0.06), e = clamp(y / Math.max(1, H(a))), k = 0.88 + 0.24 * N(a * 90, y * 0.4, 4096); q.copy(B).lerp(A, d).multiplyScalar(k).lerp(Z, 1 - clear * smooth(-0.1, 0.9, e)); c.setXYZ(i, q.r, q.g, q.b); }
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false, transparent: true, depthWrite: false })); m.position.y = WATER - 0.5; m.renderOrder = -6 - r / 10000; m.frustumCulled = false; return m;
}

/* ---------- boats ---------- */
const bm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide, envMapIntensity: 0.8 }), bg = new THREE.MeshBasicMaterial({ vertexColors: true }); bm.userData.keep = bg.userData.keep = true;
const whole = (p, q) => { const o = new THREE.Group(); o.add(p.mesh(bm)); if (q && !q.empty) o.add(q.mesh(bg, false)); return o; };
/** Open hull: L long, B wide, sides H high, with a rubbing strake and an inside you can see. */
function hull(p, L, B, H, c, inside, strake) {
  const shape = (u, v, q, k, y0) => { const x = u * 2 - 1, e = Math.abs(x), a = (v - 0.5) * 2, w = B / 2 * k * (1 - e ** 3.2) + 0.03, dep = H * (1 - 0.72 * e ** 3); q.set(x * L / 2 * (1 - 0.06 * (1 - Math.abs(a))), y0 + H * 0.92 + 0.26 * e ** 2.4 - dep * (1 - Math.abs(a) ** 2.6), Math.sign(a) * w * Math.abs(a) ** 0.55); };
  p.add(surface((u, v, q) => shape(u, v, q, 1, -H * 0.36), 26, 12), c); p.add(surface((u, v, q) => shape(u, v, q, 0.93, -H * 0.36 + 0.03), 26, 12), inside);
  for (const s of [-1, 1]) p.add(taperTube(Array.from({ length: 9 }, (_, i) => { const u = i / 8, e = Math.abs(u * 2 - 1); return V((u - 0.5) * L, H * 0.56 + 0.26 * e ** 2.4 + 0.015, s * (B / 2 * (1 - e ** 3.2) + 0.035)); }), () => 0.035, 18, 5), strake);
}
export function sampan(i) { // the small village boat, with an outboard and some clutter
  const R = rng(i + 5), p = new Parts(), C = [['#3f7f8c', '#c9b48c', '#e9dcc0'], ['#5b7f56', '#bfa77f', '#e8c24e'], ['#d9d2c0', '#a9906c', '#2f6f9a'], ['#8a5a3c', '#b9986c', '#d8d0bc']][i % 4]; hull(p, 5, 1.35, 0.62, C[0], C[1], C[2]);
  for (const x of [-1.5, -0.3, 1.0]) p.add(box(0.26, 0.05, 1.14 - Math.abs(x) * 0.12), '#b08c5e', at(x, 0.26, 0)); p.add(box(0.26, 0.5, 0.24), '#2b3338', at(-2.56, 0.46, 0)); p.add(cyl(0.03, 0.03, 0.62, 6), '#59656a', at(-2.6, 0.02, 0)); p.add(rod(V(-2.5, 0.56, 0), V(-2.0, 0.66, 0.1), 0.02, 0.02, 5), '#2b3338');
  p.add(cyl(0.2, 0.23, 0.26, 12), ['#2f6fb0', '#d8463c', '#3f9a6c'][i % 3], at(0.4, 0.2, 0.2)); p.add(new THREE.TorusGeometry(0.2, 0.05, 6, 16), '#d9c48c', at(1.5, 0.3, -0.1, Math.PI / 2)); for (let k = 0; k < 3; k++) p.add(ball(0.09, 9, 7), ['#f08a2c', '#f4f0e4'][k % 2], at(-0.9 + k * 0.17, 0.24, -0.26 + R() * 0.2)); p.add(rod(V(-1.4, 0.36, 0.38), V(1.7, 0.42, 0.3), 0.022, 0.022, 5), '#c9a26a');
  for (const x of [-1, 0.9]) for (const s of [-1, 1]) p.add(new THREE.TorusGeometry(0.17, 0.06, 6, 12), '#23272a', at(x, 0.14, s * 0.7)); return whole(p);
}
export function trawler(i = 0) { // wooden fishing boat: wheelhouse aft, mast, lamps, nets
  const p = new Parts(), q = new Parts(), c = i ? '#2f6a7c' : '#3f7a5c'; hull(p, 9.4, 2.7, 1.3, c, '#a98b62', '#efe4c8'); p.add(box(6.4, 0.06, 2.1), '#b89a6e', at(0, 0.5, 0)); p.add(box(8.0, 0.1, 0.03), '#b3382e', at(0, 0.38, 1.3)); p.add(box(2.3, 1.55, 1.7), '#efe6d2', at(-2.0, 1.3, 0)); p.add(box(2.34, 0.34, 1.74), c, at(-2.0, 0.72, 0)); p.add(box(2.9, 0.1, 2.1), '#c9d0cd', at(-1.95, 2.13, 0)); for (const s of [-1, 1]) for (const x of [-2.6, -1.9, -1.3]) p.add(box(0.5, 0.5, 0.03), '#2f4048', at(x, 1.5, s * 0.86)); p.add(box(0.03, 0.56, 1.3), '#2f4048', at(-0.83, 1.5, 0));
  p.add(cyl(0.06, 0.04, 3.6, 8), '#c9a26a', at(-0.4, 2.3, 0)); p.add(rod(V(-0.4, 1.3, 0), V(3.1, 2.9, 0), 0.04, 0.03, 6), '#c9a26a'); for (const [a, b] of [[V(-0.4, 4.0, 0), V(4.3, 0.9, 0)], [V(-0.4, 4.0, 0), V(-3.6, 2.2, 0)], [V(-0.4, 4.0, 0), V(3.1, 2.9, 0)]]) p.add(rod(a, b, 0.01, 0.01, 4), '#3a3f42');
  for (let k = 0; k < 6; k++) { p.add(ball(0.1, 8, 6), '#f3efe2', at(-0.1 + k * 0.62, 3.75 - k * 0.42, 0)); q.add(ball(0.07, 8, 6), '#fff0c4', at(-0.1 + k * 0.62, 3.72 - k * 0.42, 0.02)); } p.add(ball(1, 14, 8), '#4f7f72', at(1.6, 0.66, 0.2, 0, 0.4, 0, 0.9, 0.3, 0.6)); p.add(ball(1, 12, 8), '#c98a3c', at(2.6, 0.62, -0.3, 0, 0, 0, 0.5, 0.22, 0.4)); for (let k = 0; k < 6; k++) p.add(ball(0.12, 9, 7), ['#f08a2c', '#f4f0e4', '#d8463c'][k % 3], at(0.6 + (k % 3) * 0.25, 0.66, -0.7 + (k > 2 ? 0.24 : 0))); for (const x of [-3, -1.2, 0.8, 2.6]) for (const s of [-1, 1]) p.add(new THREE.TorusGeometry(0.24, 0.08, 7, 14), '#23272a', at(x, 0.25, s * (1.4 - Math.abs(x) * 0.05)));
  for (const [k, x] of [0, 1, 2].entries()) p.add(new THREE.PlaneGeometry(0.44, 0.3), ['#d8352c', '#f0c53a', '#d8352c'][k], at(-2.9 + x * 0.6, 2.5, 0.2)); const o = whole(p, q); return o;
}

/* ---------- wildlife ---------- */
/** Little egret, standing. Legs and neck are long; the bill is black. */
export function egret(put, m, pose = 0, k = 1) {
  const W = '#ffffff', P = (g, c, q) => put('matte', g, c, m.clone().multiply(at(0, 0, 0, 0, 0, 0, k)).multiply(q || at(0, 0, 0))); for (const s of [-1, 1]) P(cyl(0.011, 0.009, 0.34, 5), '#2b2b2b', at(0.01 + s * 0.02, 0.17, s * 0.035)); P(ball(1, 12, 8), W, at(0, 0.42, 0, 0, 0, 0.38, 0.19, 0.095, 0.085)); P(new THREE.ConeGeometry(0.05, 0.2, 6), '#f3f0e6', at(-0.2, 0.35, 0, 0, 0, 1.95));
  const n = pose ? [V(0.13, 0.48, 0), V(0.25, 0.5, 0), V(0.29, 0.36, 0), V(0.37, 0.27, 0)] : [V(0.13, 0.48, 0), V(0.19, 0.6, 0), V(0.11, 0.72, 0), V(0.18, 0.84, 0)]; P(taperTube(n, (t) => lerp(0.042, 0.022, t), 12, 7), W); const h = n[3]; P(ball(1, 9, 7), W, at(h.x + 0.02, h.y, 0, 0, 0, pose ? -0.6 : -0.1, 0.05, 0.032, 0.03)); P(new THREE.ConeGeometry(0.012, 0.15, 5), '#23201c', at(h.x + (pose ? 0.09 : 0.13), h.y - (pose ? 0.07 : 0.015), 0, 0, 0, -Math.PI / 2 - (pose ? 0.62 : 0.1)));
}
export function flock(n = 7) { // egrets crossing the creek in a loose line
  const p = new Parts(); p.add(ball(1, 10, 8), '#ffffff', at(0, 0, 0, 0, 0, 0, 0.27, 0.085, 0.085)); p.add(tube([V(0.2, 0.02, 0), V(0.3, 0.09, 0), V(0.35, 0.03, 0)], 0.032, 8, 6), '#ffffff'); p.add(new THREE.ConeGeometry(0.015, 0.16, 5), '#23201c', at(0.45, 0.02, 0, 0, 0, -Math.PI / 2)); p.add(cyl(0.011, 0.011, 0.4, 4), '#2b2b2b', at(-0.42, -0.03, 0, 0, 0, Math.PI / 2)); const body = p.geometry(), wing = surface((u, v, q) => q.set((v - 0.62) * 0.32 * (1 - u * 0.62) - u * u * 0.14, 0.05 * Math.sin(u * 3), u * 0.62), 6, 3), wm = new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, roughness: 0.9, emissive: '#ffd9a8', emissiveIntensity: 0.16 }), root = new THREE.Group(), L = [];
  for (let i = 0; i < n; i++) { const o = new THREE.Group(); o.add(new THREE.Mesh(body, bm)); const w = [1, -1].map((s) => { const m = new THREE.Mesh(wing, wm); m.scale.z = s; o.add(m); return m; }); root.add(o); L.push({ o, w, i }); }
  return { root, update(t, dist) { for (const { o, w, i } of L) { const lag = (i % 2 ? 1 : -1) * Math.ceil(i / 2); o.position.set(wrap(70 - i * 1.5 + t * 4.6 - dist, 260), 8.4 + 0.5 * Math.sin(t * 0.5 + i) + Math.abs(lag) * 0.3, -21 - lag * 1.3); o.visible = Math.abs(o.position.x) < 80; const beat = Math.sin(t * 5.2 + i * 1.3), glide = smooth(-0.2, 0.5, Math.sin(t * 0.45 + i * 0.2)), f = beat * 0.62 * glide + 0.12; w[0].rotation.x = -f; w[1].rotation.x = f; o.rotation.z = 0.06 * Math.sin(t * 0.5 + i); } } };
}
/** 中華白海豚: grown ones are pink. They roll and leap far out, one after another, and then there is a long rest. */
export function dolphins() {
  const p = new Parts(), C = '#f0c4b8', arc = (x) => -0.2 * x * x; p.add(surface((u, v, q) => { const x = lerp(-1.15, 0.95, u), r = 0.27 * Math.sin(Math.PI * clamp(u * 0.92 + 0.06)) ** 0.72, a = v * 6.28318; q.set(x, arc(x) + Math.sin(a) * r, Math.cos(a) * r * 0.86); }, 22, 12, { wrap: true, color: (u, v, c) => c.set(C).lerp(new THREE.Color('#fff1ea'), smooth(0.55, 0.85, v)) }), null); p.add(taperTube([V(0.88, arc(0.9) - 0.03, 0), V(1.06, arc(1.0) - 0.09, 0), V(1.24, arc(1.1) - 0.15, 0)], (t) => lerp(0.1, 0.042, t), 8, 8), C); p.add(ball(1, 10, 8), C, at(0.6, arc(0.6) + 0.02, 0, 0, 0, -0.3, 0.38, 0.215, 0.2));
  const fin = (m, s = 1) => p.add(surface((u, v, q) => q.set((v - 0.7) * 0.34 * (1 - u) - u * 0.2, u * 0.26 * s, 0), 4, 2), '#e5a99c', m); fin(at(-0.05, 0.22, 0)); for (const s of [-1, 1]) { fin(at(0.4, -0.18, s * 0.16, s * 2.2)); p.add(surface((u, v, q) => q.set(-0.12 * u - (v - 0.5) * 0.22 * (1 - u * 0.6), 0, s * u * 0.34), 4, 2), '#e5a99c', at(-1.18, arc(-1.15), 0)); }
  const geo = p.geometry(), sg = new Parts(); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.3 + (i % 4) * 0.13; sg.add(ball(0.05 + (i % 3) * 0.025, 6, 5), '#ffffff', at(Math.cos(a) * r, 0.1 + (i % 5) * 0.11, Math.sin(a) * r * 0.6)); } const splash = sg.geometry(), sm = new THREE.MeshBasicMaterial({ color: '#fff0dc', transparent: true, opacity: 0.8, depthWrite: false }), root = new THREE.Group();
  const L = [0, 1, 2].map((i) => { const o = new THREE.Mesh(geo, bm), a = new THREE.Mesh(splash, sm); root.add(o, a); return { o, a, i }; });
  return { root, update(t) { for (const { o, a, i } of L) { const q = (t + 3 - i * 0.62) % 11, k = q / 1.7, up = k > 0 && k < 1, x = -3.4 + i * 2.6 + k * 3.6, y = WATER - 0.55 + Math.sin(Math.PI * clamp(k)) * (1.75 - i * 0.3); o.visible = up; o.position.set(x, y, i * 1.5); o.rotation.z = lerp(0.85, -0.95, clamp(k)); const s = k > 0.82 && k < 1.6 ? (k - 0.82) / 0.78 : k > 0.02 && k < 0.4 ? (k - 0.02) / 0.38 : -1; a.visible = s >= 0; if (s >= 0) { a.position.set(k > 0.6 ? x * 0 + -3.4 + i * 2.6 + 3.5 : -3.3 + i * 2.6, WATER, i * 1.5); a.scale.set(0.7 + s * 0.9, Math.max(0.02, Math.sin(Math.PI * s) * 1.3), 0.7 + s * 0.9); } } } };
}
export { bm as boatMat };
