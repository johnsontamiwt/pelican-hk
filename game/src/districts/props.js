// 街道傢俬、車、街坊雀仔。每個 function 食一個 put()（見 Street.frame），用低多邊形砌。
import * as THREE from 'three';
import { ID, V, Parts, at, rod, tube, taperTube, box, cyl, rng, lerp, surface, FONT, canvasTex } from '../util.js';
import { uvQuad, text } from './kit.js';
const ball = (r, a = 12, b = 9) => new THREE.SphereGeometry(r, a, b), Y = (h) => at(0, h, 0);

/* ---------- street furniture ---------- */
export function lampPost(put, { h = 6.2, arm = 1.7, color = '#8d9794', lit = '#fff4d6' } = {}) { put('matte', cyl(0.13, 0.1, 0.8, 10), color, Y(0.4)); put('matte', cyl(0.07, 0.05, h, 10), color, Y(h / 2)); put('matte', tube([V(0, h - 0.1, 0), V(0, h + 0.15, arm * 0.4), V(0, h + 0.2, arm)], 0.04, 10, 6), color); put('matte', box(0.26, 0.1, 0.7), color, at(0, h + 0.2, arm + 0.15)); put('glow', box(0.2, 0.03, 0.56), lit, at(0, h + 0.14, arm + 0.15)); }
export function railing(put, len, { color = '#b9c2be', h = 1.05 } = {}) { const n = Math.round(len / 1.6); for (let i = 0; i <= n; i++) put('matte', cyl(0.035, 0.035, h, 8), color, at(-len / 2 + i * len / n, h / 2, 0)); for (const y of [h, h * 0.55, h * 0.16]) put('matte', cyl(0.024, 0.024, len, 6), color, at(0, y, 0, 0, 0, Math.PI / 2)); }
export function bin(put) { put('matte', cyl(0.26, 0.28, 0.82, 14), '#e8731f', Y(0.45)); put('matte', cyl(0.3, 0.3, 0.08, 14), '#2f3638', Y(0.9)); put('matte', box(0.3, 0.1, 0.02), '#2f3638', at(0, 0.72, 0.28)); put('matte', cyl(0.2, 0.2, 0.06, 12), '#3a4143', Y(0.03)); }
export function postbox(put) { put('matte', cyl(0.26, 0.26, 1.2, 16), '#1d7a52', Y(0.66)); put('matte', ball(0.27), '#1d7a52', at(0, 1.27, 0, 0, 0, 0, 1, 0.45, 1)); put('matte', cyl(0.3, 0.3, 0.12, 16), '#15543a', Y(0.06)); put('matte', box(0.28, 0.04, 0.03), '#0f3325', at(0, 1.08, 0.255)); put('matte', box(0.22, 0.14, 0.02), '#f2ead4', at(0, 0.86, 0.262)); }
export function hydrant(put) { put('matte', cyl(0.11, 0.1, 0.55, 10), '#d8402f', Y(0.28)); put('matte', ball(0.12), '#d8402f', Y(0.56)); put('matte', cyl(0.06, 0.06, 0.34, 8), '#d8402f', at(0, 0.4, 0, 0, 0, Math.PI / 2)); }
export function bollard(put, c = '#3e4a48') { put('matte', cyl(0.07, 0.06, 0.8, 10), c, Y(0.4)); put('matte', cyl(0.074, 0.074, 0.08, 10), '#f1d14a', Y(0.66)); }
export function bench(put, c = '#a5713f') { for (let i = 0; i < 4; i++) put('matte', box(1.7, 0.04, 0.09), c, at(0, 0.45, -0.16 + i * 0.11)); for (let i = 0; i < 3; i++) put('matte', box(1.7, 0.08, 0.03), c, at(0, 0.6 + i * 0.12, 0.23 + i * 0.02)); for (const x of [-0.7, 0.7]) put('matte', box(0.07, 0.45, 0.4), '#47524f', at(x, 0.22, 0.02)); }
/** Leaf cards over an ellipsoid. Normals point outward, so the crown shades as one soft mass with a broken, leafy edge. */
export function foliage(put, R, x, y, z, rx, ry, rz, cols, n, size = 1.25) {
  for (let i = 0; i < n; i++) { const u = 1 - 2 * (i + 0.5) / n, a = i * 2.39996 + R() * 0.8, q = Math.sqrt(1 - u * u), N = V(Math.cos(a) * q, u, Math.sin(a) * q), s = size * (0.8 + R() * 0.45) * (rx + ry + rz) / 3, g = new THREE.PlaneGeometry(s, s), k = g.attributes.position, m = g.attributes.normal, T = new THREE.Matrix4().compose(V(x + N.x * rx * 0.78, y + N.y * ry * 0.78, z + N.z * rz * 0.78), new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), N.clone().add(V((R() - 0.5) * 0.9, (R() - 0.5) * 0.7, (R() - 0.5) * 0.9 + 0.35)).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), R() * 6.28)), V(1, 1, 1)); g.applyMatrix4(T);
    for (let j = 0; j < 4; j++) { const v = V((k.getX(j) - x) / rx, (k.getY(j) - y) / ry + 0.25, (k.getZ(j) - z) / rz).normalize(); m.setXYZ(j, v.x, v.y, v.z); } put('leaf', g, new THREE.Color(cols[(R() * cols.length) | 0]).multiplyScalar(1.12 + 0.3 * N.y + R() * 0.16)); }
}
export function tree(put, seed, { h = 4.2, r = 1.5, leaf = ['#5f9a4f', '#4b8443', '#7cb05e'], trunk = '#7b6450', grate = true } = {}) {
  const R = rng(seed); put('matte', taperTube([V(0, 0, 0), V(0.06, h * 0.35, 0.04), V(0, h * 0.72, 0)], (t) => lerp(0.15, 0.07, t) * h / 4.2, 8, 8), trunk); for (let i = 0; i < 3; i++) { const a = i * 2.1 + R(); put('matte', rod(V(0.02, h * 0.5, 0.02), V(Math.cos(a) * r * 0.5, h * 0.78, Math.sin(a) * r * 0.5), 0.06, 0.03, 6), trunk); }
  for (let i = 0; i < 8; i++) { const a = i * 2.4 + R(), q = i ? 0.35 + R() * 0.4 : 0, s = r * (0.46 + R() * 0.26), x = Math.cos(a) * r * q, y = h * (0.83 + R() * 0.2), z = Math.sin(a) * r * q, c = leaf[(R() * leaf.length) | 0]; put('matte', new THREE.IcosahedronGeometry(1, 1), new THREE.Color(c).multiplyScalar(0.62), at(x, y, z, R(), R() * 3, 0, s * 0.86, s * 0.6, s * 0.76)); foliage(put, R, x, y, z, s * 1.12, s * 0.84, s, leaf, 9); }
  if (grate) put('matte', box(1.2, 0.05, 1.2), '#6f716a', Y(0.03));
}
export function palm(put, seed, h = 6) { const R = rng(seed), lean = (R() - 0.5) * 0.7; put('matte', taperTube([V(0, 0, 0), V(lean * 0.4, h * 0.5, 0), V(lean, h, 0)], (t) => lerp(0.17, 0.1, t), 12, 8), '#a08a6c'); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + R() * 0.3, L = 1.9 + R() * 0.5, d = 0.5 + R() * 0.7; put('two', surface((u, v, p) => { const s = (v * 2 - 1) * 0.17 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)); p.set(u * L, Math.sin(u * 1.9) * 0.55 - u * u * d * 1.3 - Math.abs(s) * 0.7, s); }, 7, 2), i % 2 ? '#4f8a4c' : '#6aa356', at(lean, h, 0, 0, a)); } put('matte', ball(0.2, 8, 6), '#7c9a4c', at(lean, h, 0)); }
export function bush(put, seed, len = 2, c = ['#5d9350', '#477a41']) { const R = rng(seed); for (let i = 0; i < Math.ceil(len * 1.6); i++) { const x = -len / 2 + (i + 0.5) / 1.6, y = 0.26 + R() * 0.1, z = (R() - 0.5) * 0.3; put('matte', new THREE.IcosahedronGeometry(1, 1), new THREE.Color(c[i % c.length]).multiplyScalar(0.62), at(x, y, z, R(), R() * 3, 0, 0.4, 0.32, 0.34)); foliage(put, R, x, y, z, 0.48, 0.4, 0.42, c, 8, 1.1); } }
/** A far-off tree crown: a dark core with a few big sprays of leaves. */
export function crown(put, R, x, y, z, rx, ry, rz, cols, n = 6) { put('matte', new THREE.IcosahedronGeometry(1, 1), new THREE.Color(cols[(R() * cols.length) | 0]).multiplyScalar(0.7), at(x, y, z, R(), R() * 3, 0, rx * 0.86, ry * 0.86, rz * 0.86)); foliage(put, R, x, y, z, rx, ry, rz, cols, n, 1.5); }
/** Street name plate in the familiar black-on-white, two-language layout. */
export function nameplate(put, rect, w = 1.7) { for (const x of [-w * 0.42, w * 0.42]) put('matte', cyl(0.03, 0.03, 2.3, 8), '#8d9794', at(x, 1.15, 0)); put('matte', box(w + 0.06, 0.56, 0.04), '#e9e9e3', Y(2.1)); put('sign', uvQuad(w, 0.5, rect), '#ffffff', at(0, 2.1, 0.024)); }

/* ---------- 街坊：站住睇路嘅雀仔 ---------- */
export const FOLK = [
  { b: '#a7835c', t: '#e9dcc2', k: '#e39a3a', h: 0.95, w: 1.1, beak: 0.1, hat: '#3f6ea6', bag: '#d8463c' }, { b: '#f2efe6', t: '#ffffff', k: '#e8b53c', h: 1.25, w: 0.9, beak: 0.2, wing: '#9fb0bb', bag: '#3b6f5a' },
  { b: '#7d8a96', t: '#c5cdd2', k: '#d98a5a', h: 1.0, w: 1.15, beak: 0.09, hat: '#e0b23c' }, { b: '#8d6a4a', t: '#f0e2c8', k: '#3c3a36', h: 0.85, w: 1.2, beak: 0.08, bag: '#e8b53c' },
  { b: '#4f5f78', t: '#f4efe2', k: '#e8a03c', h: 1.1, w: 1.0, beak: 0.13, hat: '#c8463c', bag: '#f2efe6' }, { b: '#d9c27a', t: '#fff4d4', k: '#e0703a', h: 0.8, w: 1.15, beak: 0.08, hat: '#6aa07c' },
];
export function folk(put, d, m = new THREE.Matrix4(), { sit = false } = {}) {
  const H = d.h, r = 0.2 * d.w * H, P = (mat, g, c, q) => put(mat, g, c, m.clone().multiply(q || ID)), leg = sit ? 0.04 : 0.24 * H, by = leg + r * 1.15;
  if (!sit) for (const s of [-1, 1]) { P('matte', cyl(0.016, 0.016, leg + 0.06, 6), d.k, at(0, leg / 2 + 0.02, s * r * 0.42)); P('matte', box(0.13, 0.018, 0.07), d.k, at(0.03, 0.01, s * r * 0.42)); }
  P('matte', ball(1, 14, 10), d.b, at(0, by, 0, 0, 0, 0.25, r * 1.06, r * 1.25, r)); P('matte', ball(1, 12, 8), d.t, at(r * 0.3, by - r * 0.06, 0, 0, 0, 0.25, r * 0.85, r * 1.08, r * 0.82)); for (const s of [-1, 1]) P('matte', ball(1, 10, 7), d.wing || d.b, at(-r * 0.16, by + r * 0.08, s * r * 0.88, 0, 0, 0.5, r * 0.72, r * 0.98, r * 0.24));
  P('matte', new THREE.ConeGeometry(r * 0.4, r * 1.2, 6), d.wing || d.b, at(-r * 1.25, by - r * 0.45, 0, 0, 0, 2.1, 1, 1, 0.5)); const hy = by + r * 1.75, hr = r * 0.72; P('matte', cyl(r * 0.66, r * 0.55, r * 1.1, 10), d.b, at(r * 0.12, by + r * 1.05, 0)); P('matte', ball(hr, 14, 10), d.b, at(r * 0.16, hy, 0)); P('matte', ball(hr * 0.8, 12, 8), d.t, at(r * 0.36, hy - hr * 0.22, 0));
  P('matte', new THREE.ConeGeometry(hr * 0.36, d.beak + hr * 0.5, 8), d.k, at(r * 0.16 + hr + d.beak * 0.35, hy - hr * 0.08, 0, 0, 0, -Math.PI / 2)); for (const s of [-1, 1]) P('gloss', ball(hr * 0.17, 8, 6), '#1d1715', at(r * 0.16 + hr * 0.62, hy + hr * 0.22, s * hr * 0.66));
  if (d.hat) { P('matte', cyl(hr * 0.98, hr * 0.9, hr * 0.55, 14), d.hat, at(r * 0.12, hy + hr * 0.75, 0)); P('matte', cyl(hr * 1.35, hr * 1.35, hr * 0.12, 16), d.hat, at(r * 0.14, hy + hr * 0.5, 0)); } if (d.bag && !sit) { P('matte', box(0.17, 0.2, 0.08), d.bag, at(0.02, by - r * 0.75, r * 1.22)); P('matte', new THREE.TorusGeometry(0.06, 0.008, 5, 12, Math.PI), d.bag, at(0.02, by - r * 0.75 + 0.1, r * 1.22)); }
}

/* ---------- vehicles: each is a small group with merged parts and one painted texture ---------- */
const mats = {}; // shared between districts
const M = (k) => mats[k] ||= Object.assign({ matte: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, envMapIntensity: 0.9 }), glass: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.1, metalness: 0.4 }), glow: () => new THREE.MeshBasicMaterial({ vertexColors: true }) }[k](), { userData: { keep: true } });
function assemble(parts, tex) { const g = new THREE.Group(); for (const [k, p] of Object.entries(parts)) if (!p.empty) { const m = k === 'tex' ? new THREE.MeshStandardMaterial({ map: tex.map, emissiveMap: tex.light, emissive: '#ffffff', emissiveIntensity: tex.glow, roughness: 0.4, vertexColors: true }) : M(k); const o = new THREE.Mesh(p.geometry(), m); o.castShadow = k !== 'glow'; o.receiveShadow = true; g.add(o); } return g; }
const set = () => ({ matte: new Parts(), glass: new Parts(), glow: new Parts(), tex: new Parts(true) });
const duo = (w, h, draw) => ({ map: canvasTex(w, h, (g) => draw(g, false)), light: canvasTex(w, h, (g) => draw(g, true)) });
const whole = (u0, v0, u1, v1) => ({ u0, v0, u1, v1 });
const wheel = (p, x, z, r = 0.32) => { p.matte.add(cyl(r, r, 0.2, 18), '#1d2022', at(x, r, z, Math.PI / 2)); p.matte.add(cyl(r * 0.58, r * 0.58, 0.21, 14), '#c3c8ca', at(x, r, z, Math.PI / 2)); };
const lamps = (p, x0, x1, y, w) => { for (const s of [-1, 1]) { p.glow.add(box(0.05, 0.15, 0.24), '#fff6da', at(x1, y, s * w)); p.glow.add(box(0.05, 0.13, 0.2), '#ff4433', at(x0, y, s * w)); } };

/** 雙層電車：綠色車身、木窗框、頂桿。 */
export function tram(liv, night) {
  const p = set(), L = 7.7, W = 1.98, lit = (y, h) => [y, h];
  const draw = (g, em) => { const w = 1024, h = 512; g.fillStyle = em ? '#000' : liv.body; g.fillRect(0, 0, w, h); const band = (y, a, c) => { g.fillStyle = em ? '#000' : c; g.fillRect(0, y, w, a); }; band(0, 26, liv.top); band(206, 92, liv.ad); band(298, 8, liv.trim); band(198, 8, liv.trim); band(486, 26, '#2c3432');
    for (const [y, hh] of [lit(44, 134), lit(322, 104)]) for (let i = 0; i < 8; i++) { const x = 34 + i * 121, a = 106; g.fillStyle = em ? (night ? '#ffd590' : '#33291c') : '#5f7f86'; g.fillRect(x, y, a, hh); if (!em) { const q = g.createLinearGradient(x, y, x + a, y + hh); q.addColorStop(0, 'rgba(235,246,246,.75)'); q.addColorStop(0.45, 'rgba(120,150,158,.2)'); q.addColorStop(1, 'rgba(24,44,50,.6)'); g.fillStyle = q; g.fillRect(x, y, a, hh); } g.fillStyle = em ? 'rgba(50,25,10,.75)' : 'rgba(40,36,32,.75)'; if (i % 3 !== 1) { g.beginPath(); g.arc(x + 44, y + hh - 30, 15, 0, 7); g.fill(); g.fillRect(x + 25, y + hh - 18, 38, 18); g.beginPath(); g.moveTo(x + 56, y + hh - 34); g.lineTo(x + 82, y + hh - 28); g.lineTo(x + 56, y + hh - 24); g.fill(); } g.strokeStyle = em ? '#000' : liv.frame; g.lineWidth = 7; g.strokeRect(x, y, a, hh); g.fillStyle = em ? '#000' : liv.frame; g.fillRect(x, y + hh * 0.4, a, 5); }
    if (!em) { text(g, liv.text, w * 0.44, 252, 62, liv.ink, { weight: 600 }); text(g, liv.no, w * 0.93, 456, 34, liv.ink2, { weight: 600 }); text(g, '叮叮環島線', w * 0.14, 456, 30, liv.ink2); } };
  const tx = duo(1024, 512, draw), H = 3.72, y0 = 0.42; for (const s of [1, -1]) p.tex.add(uvQuad(L, H, whole(0, 0, 1, 1), s < 0), '#ffffff', at(0, y0 + H / 2, s * W / 2, 0, s > 0 ? 0 : Math.PI));
  p.matte.add(box(L - 0.02, 0.5, W - 0.24), '#272e2d', at(0, 0.32, 0)); p.matte.add(box(L, 0.1, W), liv.top, at(0, y0 + H, 0)); p.matte.add(box(L - 0.5, 0.16, W - 0.4), shadeC(liv.top, 0.9), at(0, y0 + H + 0.1, 0)); p.matte.add(box(L - 0.1, 0.06, W - 0.06), '#e9e2cf', at(0, y0 + 1.86, 0));
  for (const s of [1, -1]) { const x = s * L / 2; p.matte.add(box(0.06, H, W), liv.body, at(x, y0 + H / 2, 0)); for (const [y, h] of [[2.72, 0.95], [0.95 + 0.3, 0.82]]) p.glass.add(box(0.04, h, W - 0.34), '#2b3f46', at(x + s * 0.03, y0 + y, 0)); for (const z of [-0.36, 0.36]) p.matte.add(box(0.05, 2.9, 0.06), liv.frame, at(x + s * 0.05, y0 + 1.9, z)); p.matte.add(box(0.07, 0.34, 1.16), '#16211f', at(x + s * 0.04, y0 + 1.94, 0)); p.glow.add(ball(0.11), s > 0 ? '#fff6da' : '#ff4433', at(x + s * 0.05, y0 + 0.5, 0, 0, 0, 0, 0.4, 1, 1)); p.matte.add(box(0.16, 0.12, W - 0.3), '#3a4341', at(x + s * 0.08, 0.44, 0)); }
  for (const x of [-0.85, 0.85]) wheel(p, x, 0.52, 0.33), wheel(p, x, -0.52, 0.33); p.matte.add(rod(V(0.5, y0 + H + 0.2, 0), V(-2.1, 6.05, 0), 0.035, 0.022, 8), '#39413f'); p.matte.add(box(0.9, 0.16, 0.5), '#39413f', at(0.4, y0 + H + 0.22, 0)); p.matte.add(box(0.1, 0.05, 0.8), '#b98850', at(-2.1, 6.08, 0));
  return assemble(p, { ...tx, glow: night ? 0.9 : 0.35 });
}
const shadeC = (h, k) => new THREE.Color(h).multiplyScalar(k);
/** 的士：紅身銀頂。 */
export function taxi(night) {
  const p = set(), L = 4.6, W = 1.7, side = new THREE.Shape(); side.moveTo(-2.3, 0.34); side.lineTo(-2.3, 0.86); side.quadraticCurveTo(-2.26, 0.98, -2.0, 1.0); side.lineTo(1.0, 0.98); side.quadraticCurveTo(2.1, 0.94, 2.28, 0.76); side.lineTo(2.3, 0.34); side.lineTo(-2.3, 0.34);
  p.matte.add(new THREE.ExtrudeGeometry(side, { depth: W - 0.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 2 }).translate(0, 0, -(W - 0.12) / 2), '#d0312a');
  const cab = new THREE.Shape(); cab.moveTo(-1.95, 0.98); cab.lineTo(-1.42, 1.44); cab.lineTo(0.32, 1.44); cab.lineTo(1.12, 0.96); cab.lineTo(-1.95, 0.98); p.glass.add(new THREE.ExtrudeGeometry(cab, { depth: W - 0.3, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.05, bevelSegments: 1 }).translate(0, 0, -(W - 0.3) / 2), '#2a3a41');
  p.matte.add(box(1.86, 0.07, W - 0.16), '#d7dbdb', at(-0.54, 1.5, 0)); for (const s of [-1, 1]) { for (const [a, b] of [[V(-1.96, 0.99, 0), V(-1.44, 1.48, 0)], [V(-0.56, 0.99, 0), V(-0.56, 1.48, 0)], [V(0.34, 1.48, 0), V(1.13, 0.98, 0)]]) p.matte.add(rod(a.setZ(s * 0.8), b.setZ(s * 0.76), 0.035, 0.035, 6), '#d7dbdb'); p.matte.add(box(0.13, 0.03, 0.02), '#e8e8e2', at(-0.2, 0.84, s * 0.86)); p.matte.add(box(0.13, 0.03, 0.02), '#e8e8e2', at(-1.2, 0.84, s * 0.86)); p.matte.add(box(0.1, 0.12, 0.16), '#c12a24', at(0.86, 1.06, s * 0.94)); p.matte.add(box(4.5, 0.05, 0.02), '#7d1c18', at(0, 0.56, s * 0.862)); }
  const tx = duo(256, 64, (g, em) => { g.fillStyle = em ? '#3a3320' : '#f6f2e2'; g.fillRect(0, 0, 256, 64); if (em) { g.fillStyle = '#fff0bf'; g.fillRect(0, 0, 256, 64); } text(g, '的士 TAXI', 128, 34, 42, em ? '#401008' : '#b4231c'); }); for (const s of [1, -1]) p.tex.add(uvQuad(0.46, 0.17, whole(0, 0, 1, 1)), '#fff', at(-0.4 + s * 0.085, 1.65, 0, 0, s * Math.PI / 2)); p.matte.add(box(0.16, 0.2, 0.5), '#f2eee0', at(-0.4, 1.64, 0));
  for (const x of [-1.42, 1.42]) for (const z of [-0.78, 0.78]) wheel(p, x, z, 0.31); lamps(p, -2.36, 2.35, 0.72, 0.62); p.matte.add(box(0.05, 0.14, 0.5), '#f1cf3e', at(-2.36, 0.52, 0)); p.matte.add(box(0.05, 0.14, 0.5), '#f4f2ea', at(2.36, 0.46, 0)); return assemble(p, { ...tx, glow: night ? 1 : 0.2 });
}
/** 雙層巴士。 */
export function bus(liv, night) {
  const p = set(), L = 11, W = 2.4, H = 4.1, y0 = 0.36; const draw = (g, em) => { const w = 1024, h = 400; g.fillStyle = em ? '#000' : liv.body; g.fillRect(0, 0, w, h); if (!em) { g.fillStyle = liv.sweep; g.beginPath(); g.moveTo(0, 400); g.lineTo(0, 250); g.quadraticCurveTo(420, 190, 560, 0); g.lineTo(760, 0); g.quadraticCurveTo(620, 260, 300, 400); g.fill(); }
    const win = (x, y, a, b) => { g.fillStyle = em ? (night ? '#ffe2a8' : '#221c12') : '#33474e'; g.fillRect(x, y, a, b); if (!em) { const q = g.createLinearGradient(x, y, x + a, y + b); q.addColorStop(0, 'rgba(220,238,240,.6)'); q.addColorStop(0.5, 'rgba(220,238,240,.06)'); g.fillStyle = q; g.fillRect(x, y, a, b); } }; for (let i = 0; i < 8; i++) { win(18 + i * 125, 48, 117, 104); if (i !== 6) win(18 + i * 125, 206, 117, 92); }
    g.fillStyle = em ? (night ? '#ffe2a8' : '#221c12') : '#4b6067'; g.fillRect(768, 200, 100, 176); g.fillStyle = em ? '#000' : liv.body; g.fillRect(815, 200, 5, 176); if (!em) { text(g, liv.text, 300, 178, 36, liv.ink); } for (let i = 0; i < 9; i++) { g.fillStyle = em ? 'rgba(50,25,10,.75)' : 'rgba(30,30,30,.6)'; const x = 60 + i * 108; g.beginPath(); g.arc(x, 128, 13, 0, 7); g.fill(); g.fillRect(x - 16, 138, 32, 14); } };
  const tx = duo(1024, 400, draw); for (const s of [1, -1]) p.tex.add(uvQuad(L, H, whole(0, 0, 1, 1), s < 0), '#fff', at(0, y0 + H / 2, s * W / 2, 0, s > 0 ? 0 : Math.PI)); p.matte.add(box(L, 0.08, W), liv.body, at(0, y0 + H, 0)); p.matte.add(box(L - 0.2, 0.3, W - 0.2), '#23292b', at(0, 0.36, 0));
  for (const s of [1, -1]) { const x = s * L / 2; p.matte.add(box(0.06, H, W), liv.body, at(x, y0 + H / 2, 0)); p.glass.add(box(0.05, 1.1, W - 0.24), '#26363d', at(x + s * 0.03, y0 + 3.1, 0)); if (s > 0) { p.glass.add(box(0.05, 1.25, W - 0.24), '#26363d', at(x + 0.03, y0 + 1.3, 0)); p.glow.add(box(0.05, 0.3, 1.7), night ? '#ffb13b' : '#c98a34', at(x + 0.05, y0 + 2.28, 0)); } } for (const x of [-3.2, 3.6]) for (const z of [-1.08, 1.08]) wheel(p, x, z, 0.48); lamps(p, -L / 2 - 0.04, L / 2 + 0.04, 0.78, 0.92); return assemble(p, { ...tx, glow: night ? 0.85 : 0.25 });
}
/** 小巴：奶白車身、綠頂或紅頂。 */
export function minibus(roof, word, night) {
  const p = set(), L = 6.4, W = 2, H = 2.1, y0 = 0.4, tx = duo(768, 256, (g, em) => { g.fillStyle = em ? '#000' : '#f3ecd8'; g.fillRect(0, 0, 768, 256); for (let i = 0; i < 6; i++) { g.fillStyle = em ? (night ? '#ffe2a8' : '#221c12') : '#3b5058'; g.fillRect(18 + i * 124, 46, 114, 84); if (!em) { g.fillStyle = 'rgba(230,242,242,.35)'; g.beginPath(); g.moveTo(18 + i * 124, 46); g.lineTo(76 + i * 124, 46); g.lineTo(38 + i * 124, 130); g.lineTo(18 + i * 124, 130); g.fill(); } } if (!em) { g.fillStyle = roof; g.fillRect(0, 0, 768, 24); g.fillRect(0, 176, 768, 12); text(g, word, 190, 156, 24, roof); text(g, '公共小巴', 560, 156, 24, roof); } });
  for (const s of [1, -1]) p.tex.add(uvQuad(L, H, whole(0, 0, 1, 1), s < 0), '#fff', at(0, y0 + H / 2, s * W / 2, 0, s > 0 ? 0 : Math.PI)); p.matte.add(box(L, 0.16, W), roof, at(0, y0 + H + 0.04, 0)); p.matte.add(box(L - 0.2, 0.24, W - 0.2), '#262c2e', at(0, 0.38, 0)); for (const s of [1, -1]) { p.matte.add(box(0.06, H, W), '#f3ecd8', at(s * L / 2, y0 + H / 2, 0)); p.glass.add(box(0.05, 0.86, W - 0.24), '#26363d', at(s * (L / 2 + 0.03), y0 + 1.36, 0)); } p.glow.add(box(0.16, 0.2, 1.1), night ? '#ffdf9a' : '#f3ecd8', at(L / 2 - 0.1, y0 + H + 0.2, 0)); for (const x of [-2, 2.1]) for (const z of [-0.88, 0.88]) wheel(p, x, z, 0.36); lamps(p, -L / 2 - 0.04, L / 2 + 0.04, 0.72, 0.76); return assemble(p, { ...tx, glow: night ? 0.85 : 0.25 });
}

/** Dark, soft pool under a vehicle: deepest between the wheels, gone just past the sills. Without it a car looks as if it hovers. */
let pool; function grounded(o) {
  const b = new THREE.Box3().setFromObject(o), L = b.max.x - b.min.x, W = b.max.z - b.min.z, m = 0.55; if (!pool) { const w = 128, h = 64, d = new Uint8Array(w * h * 4), edge = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = Math.min(i + 0.5, w - i - 0.5) / w, v = Math.min(j + 0.5, h - j - 0.5) / h, q = (j * w + i) * 4; d[q] = d[q + 1] = d[q + 2] = 255; d[q + 3] = 235 * edge(u / 0.13) * edge(v / 0.3); } pool = new THREE.DataTexture(d, w, h); pool.magFilter = pool.minFilter = THREE.LinearFilter; pool.needsUpdate = true; }
  const s = new THREE.Mesh(new THREE.PlaneGeometry(L + m * 2, W + m * 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: pool, color: '#07090d', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); s.position.set((b.max.x + b.min.x) / 2, 0.014, (b.max.z + b.min.z) / 2); s.renderOrder = 1; o.add(s);
}
/** One-way lanes to the rider's left. Everything in a lane shares a speed, so nothing can collide. */
export class Traffic {
  constructor(root, lanes) { this.lanes = lanes.map(({ z, v, cars, gap }) => ({ z, v, span: cars.length * gap, cars: cars.map((o, i) => { grounded(o); o.position.z = z; root.add(o); return { o, x0: i * gap }; }), off: 0 })); }
  /** hush: near a landmark, traffic behind holds back and anything alongside pulls ahead, so the view stays clear. */
  update(dt, speed, hush = false) {
    for (const l of this.lanes) {
      let v = l.v - speed; if (hush) { const xs = l.cars.map((c) => c.o.position.x); if (xs.some((x) => x > -15 && x < 24)) v = Math.max(v, 8.5); else if (xs.some((x) => x <= -15 && x > -34)) v = Math.min(v, 0); }
      l.rel = l.rel == null ? v : l.rel + (v - l.rel) * Math.min(1, dt * 1.6); l.off += l.rel * dt;
      for (const c of l.cars) { const x = ((c.x0 + l.off + l.span / 2) % l.span + l.span) % l.span - l.span / 2; c.o.position.x = x; c.o.visible = Math.abs(x) < 170; c.o.position.y = 0.006 * Math.sin(x * 1.7 + c.x0); }
    }
  }
  /** Bring lane i, car j to x. Used for screenshots. */
  set(i, j, x) { const l = this.lanes[i]; l.off = x - l.cars[j].x0; }
}
export { ball, tube, rod, taperTube, box, cyl, surface, assemble, set, duo, whole, wheel, lamps };
void FONT;
