// 標誌配件：每樣都係一個 function，食角色嘅 anatomy 同頭形，返返 mesh。
import * as THREE from 'three';
import { V, lerp, clamp, smooth, keys, surface, Parts, at, rod, taperTube, tube, canvasTex } from '../util.js';

const C = (h) => new THREE.Color(h), dim = (h, k = 0.8) => C(h).multiplyScalar(k);
const cloth = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide, envMapIntensity: 0.6, ...o });
/** Point on an ellipsoid skull of radii r at azimuth th (0 = front) and height y. */
const skull = (r, th, y, k, p) => { const q = Math.sqrt(Math.max(0, 1 - (y / r.y) ** 2)); return p.set(Math.cos(th) * r.x * q * k, y, Math.sin(th) * r.z * q * k); };

/* ---------- 阿塘：紅 cap 帽 ---------- */
export function cap({ HR }, hd, hat, tape) {
  const RED = C(hat), RED_LO = dim(hat, 0.68), parts = new Parts(), r = V(HR.x * 1.085, HR.y * 1.2, HR.z * 1.1);
  const rimY = (th) => (0.047 + 0.012 * Math.cos(th) - 0.004 * Math.cos(2 * th)) * hd, S = (th, y, k, p) => skull(r, th, y, k, p);
  parts.add(surface((u, v, p) => {
    const th = v * Math.PI * 2, y0 = rimY(th), y = y0 + (r.y * 0.9999 - y0) * Math.sin(u * Math.PI / 2); S(th, y, 1, p);
    const seam = Math.pow(Math.abs(Math.cos(th * 3)), 40) * 0.0022 * (1 - u); p.x *= 1 - seam * 8; p.z *= 1 - seam * 8; p.y += 0.006 * Math.sin(u * Math.PI);
  }, 18, 60, { wrap: true, color: (u, v, c) => c.copy(RED).lerp(RED_LO, 0.6 * Math.pow(Math.abs(Math.cos(v * Math.PI * 6)), 50)) }));
  const rim = Array.from({ length: 40 }, (_, i) => S(i / 40 * Math.PI * 2, rimY(i / 40 * Math.PI * 2), 1.004, V()));
  parts.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim, true), 60, 0.0055, 6, true), RED_LO);
  parts.add(new THREE.SphereGeometry(0.011, 12, 8), RED_LO, at(0, r.y + 0.004, 0, 0, 0, 0, 1, 0.6, 1));
  const A = 1.12, brim = (u, v, off, p) => {
    const th = (v * 2 - 1) * A, s = v * 2 - 1; S(th, rimY(th) - 0.001, 1, p);
    const k = Math.pow(1 - Math.pow(Math.abs(s), 2.6), 0.55); p.x += 0.142 * k * u; p.z *= 1 + 0.1 * u * k; p.y += off * lerp(0.3, 1, k) - (0.028 * u * u + 0.022 * s * s * u) * k; return p;
  };
  parts.add(surface((u, v, p) => brim(u, v, 0.0045, p), 10, 28, { flip: true, color: (u, v, c) => c.copy(RED).lerp(RED_LO, Math.abs(u - 0.82) < 0.05 ? 0.4 : 0) }));
  parts.add(surface((u, v, p) => brim(u, v, -0.0045, p), 10, 28, { color: (u, v, c) => c.copy(RED_LO).multiplyScalar(0.85) }));
  parts.add(surface((u, v, p) => brim(1, v, lerp(0.0045, -0.0045, u), p), 1, 28, { flip: true, color: (u, v, c) => c.copy(RED_LO) }));
  // Cream patch with a little red wheel on the front panel.
  for (const [rad, col, lift, inner] of [[0.031, '#f6ead2', 1.03, 0], [0.022, hat, 1.042, 0.0155], [0.0055, hat, 1.042, 0]].slice(tape ? 3 : 0)) parts.add(surface((u, v, p) => {
    const q = lerp(inner, rad, u), a = v * Math.PI * 2, y = 0.102 + Math.sin(a) * q; S(Math.cos(a) * q / r.x * 1.25, y, lift, p); p.y += 0.004;
  }, 2, 28, { wrap: true, flip: true }), col);
  if (tape) { // George: cream tape round the crown, cream brim edge and stitched eyelets
    parts.add(surface((u, v, p) => { const th = v * Math.PI * 2, y0 = rimY(th) + lerp(0.006, 0.026, u) * hd; S(th, y0, 1.022, p); }, 2, 60, { wrap: true }), tape);
    const ed = []; for (let i = 0; i <= 28; i++) ed.push(brim(1, i / 28, 0, V())); parts.add(tube(ed, 0.0062, 60, 8), tape);
    for (const s of [-1, 1]) for (const a of [0.9, 2.1]) { const o = S(s * a, 0.115 * hd, 1.006, V()); parts.add(new THREE.SphereGeometry(0.0062, 10, 6), tape, at(o.x, o.y, o.z)); }
  }
  const m = parts.mesh(cloth({ roughness: 0.78 })); m.rotation.z = 0.1; m.position.set(-0.006, 0.006, 0); return m;
}

/* ---------- 小鷗：粉藍頭巾（三角巾，後面打結） ---------- */
export function kerchief({ HR }, hd, hat) {
  const B = C(hat), LO = dim(hat, 0.62), W = C('#fdfbf4'), parts = new Parts(), r = V(HR.x * 1.1, HR.y * 1.14, HR.z * 1.12);
  const rimY = (th) => lerp(-0.074, 0.062, smooth(-0.75, 0.32, Math.cos(th))) * hd;
  const dots = []; for (let i = 0; i < 150; i++) { const y = 1 - 2 * (i + 0.5) / 150, a = i * 2.39996, q = Math.sqrt(1 - y * y); dots.push(V(Math.cos(a) * q, y, Math.sin(a) * q)); }
  const n = V(), paint = (c, p) => { n.set(p.x / r.x, p.y / r.y, p.z / r.z).normalize(); let m = 9; for (const d of dots) m = Math.min(m, d.distanceToSquared(n)); c.copy(B).lerp(W, smooth(0.0085, 0.0055, m)); };
  const crown = (u, v, p) => { const th = v * Math.PI * 2, y0 = rimY(th), y = y0 + (r.y * 0.9999 - y0) * Math.sin(u * Math.PI / 2); skull(r, th, y, 1 + 0.012 * Math.sin(th * 2 + 1) * (1 - u), p); p.x -= 0.02 * hd * smooth(0.3, -0.9, Math.cos(th)) * Math.sin(u * Math.PI); return p; };
  parts.add(surface(crown, 56, 176, { wrap: true, color: (u, v, c, p) => paint(c, p) }));
  // Rolled front hem.
  const rim = Array.from({ length: 56 }, (_, i) => { const th = i / 56 * Math.PI * 2; return skull(r, th, rimY(th), 1.008, V()); });
  parts.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim, true), 110, 0.0085 * hd, 8, true), LO);
  // The free corner of the triangle hangs over the nape.
  parts.add(surface((u, v, p) => {
    const s = v * 2 - 1, th = Math.PI + s * 0.95 * (1 - u); skull(r, th, rimY(th), 1.03, p); p.y -= 0.12 * u * hd; p.x -= (0.05 * Math.sin(u * 1.8) + 0.008 * Math.cos(s * 6)) * hd;
  }, 20, 40, { color: (u, v, c, p) => { c.copy(u > 0.9 || Math.abs(v * 2 - 1) > 0.92 ? LO : B); if (c.equals(B)) { const a = (p.y * 34) % 1, b = (p.z * 30) % 1; if (Math.hypot(Math.abs(a) - 0.5, Math.abs(b) - 0.5) < 0.2) c.copy(W); } } }));
  const knot = V(-r.x * 0.94, -0.088 * hd, 0);
  for (const [x, y, z, a, b, c0] of [[0, 0, 0, 0.022, 0.018, 0.026], [-0.012, 0.012, 0.034, 0.013, 0.017, 0.03], [-0.012, 0.012, -0.034, 0.013, 0.017, 0.03]]) parts.add(new THREE.SphereGeometry(1, 14, 10), y ? B : LO, at(knot.x + x, knot.y + y, z, z * 12, 0, 0, a, b, c0));
  const m = parts.mesh(cloth()); m.userData.knot = knot.clone().add(V(-0.012, -0.004, 0)); return m;
}

/* ---------- 塘妹：橙色單車頭盔 ---------- */
export function helmet({ HR }, hd, hat) {
  const OR = C(hat), HI = C(hat).lerp(C('#ffd08a'), 0.3), DK = C('#2b2f33'), W = C('#fff3df'), parts = new Parts(), r = V(HR.x * 1.24, HR.y * 1.34, HR.z * 1.25);
  const rimY = (th) => (lerp(-0.03, 0.05, smooth(-0.9, 0.5, Math.cos(th)))) * hd;
  const vent = (x, z, y, y0) => { // slots between the ribs, in units of head size
    if (y < y0 + 0.028 * hd) return 0;
    const Z = Math.abs(z) / r.z, X = x / r.x; let k = 0;
    for (const [c, w, a, b] of [[0.0, 0.085, 0.08, 0.72], [0.0, 0.085, -0.72, -0.1], [0.34, 0.085, 0.02, 0.66], [0.36, 0.085, -0.66, -0.14], [0.66, 0.07, -0.02, 0.46], [0.68, 0.07, -0.5, -0.18]])
      k = Math.max(k, smooth(w * 1.25, w * 0.35, Math.abs(Z - c)) * smooth(a - 0.04, a + 0.08, X) * smooth(b + 0.04, b - 0.08, X));
    return k;
  };
  const P = (u, v, p) => {
    const th = v * Math.PI * 2, y0 = rimY(th), y = y0 + (r.y * 0.9999 - y0) * Math.sin(u * Math.PI / 2); skull(r, th, y, 1, p);
    if (p.x < 0) { p.x *= 1.12; p.y += 0.012 * hd * smooth(0, -0.15, p.x); }
    const k = vent(p.x, p.z, y, y0); p.multiplyScalar(1 - 0.085 * k); return k;
  };
  parts.add(surface(P, 84, 240, { wrap: true, color: (u, v, c, p) => {
    const q = V(), k = P(u, v, q); c.copy(OR).lerp(HI, 0.5 * Math.pow(Math.abs(Math.cos(p.z / r.z * 9)), 4)); if (u < 0.1) c.copy(W); c.lerp(DK, smooth(0.18, 0.8, k));
  } }));
  // Dark lining closes the shell so there is no hollow edge from below.
  parts.add(surface((u, v, p) => { const th = v * Math.PI * 2; skull(r, th, rimY(th), lerp(1, 0.78, u), p); if (p.x < 0) p.x *= 1.12; p.y += 0.004 * u; }, 3, 72, { wrap: true, flip: false }), '#34383c');
  // Short visor.
  const A = 0.95, vis = (u, v, off, p) => { const s = v * 2 - 1, th = s * A; skull(r, th, rimY(th) + 0.006 * hd, 1, p); const k = Math.pow(1 - Math.abs(s) ** 2.4, 0.6); p.x += 0.066 * hd * k * u; p.y += off - 0.012 * u * k; };
  parts.add(surface((u, v, p) => vis(u, v, 0.004, p), 6, 24, { flip: true }), '#2b2f33'); parts.add(surface((u, v, p) => vis(u, v, -0.003, p), 6, 24), '#1f2326');
  parts.add(surface((u, v, p) => vis(1, v, lerp(0.004, -0.003, u), p), 1, 24, { flip: true }), '#1f2326');
  const m = parts.mesh(cloth({ roughness: 0.36, envMapIntensity: 0.9 })); m.rotation.z = 0.12; m.position.set(-0.004, 0.004, 0); return m;
}
/** Chin strap, laid on the skin. Body space. */
export function chinStrap(A, hd, col) {
  const p = new Parts(), H = A.HEAD;
  for (const s of [-1, 1]) for (const x0 of [0.012, -0.095]) {
    const a = V(H.x + x0 * hd, H.y + 0.028 * hd, s * A.HR.z), b = V(H.x - 0.03 * hd, H.y - 0.092 * hd, s * A.HR.z * 0.8), c = V(H.x + 0.01 * hd, H.y - 0.15 * hd, s * 0.01);
    const pts = []; for (let i = 0; i <= 8; i++) pts.push(A.drape(a.clone().lerp(b, i / 8), 0.004)); if (x0 > 0) for (let i = 1; i <= 8; i++) pts.push(A.drape(b.clone().lerp(c, i / 8), 0.004));
    p.add(tube(pts, 0.0052, 40, 6), col);
  }
  return p;
}

/* ---------- 塘叔：啡色扁帽 ---------- */
export function flatcap({ HR }, hd, hat) {
  const B = C(hat), LO = dim(hat, 0.5), HI = C(hat).lerp(C('#e2c9a0'), 0.35), parts = new Parts(), r = V(HR.x * 1.08, HR.y * 1.2, HR.z * 1.1);
  const rimY = (th) => (0.04 + 0.016 * Math.cos(th)) * hd, hash = (a, b) => { const t = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return t - Math.floor(t); };
  const tweed = (c, p) => { const a = p.x * 190, b = p.z * 190, h = hash(Math.round(a), Math.round(b)); c.copy(B).lerp(HI, 0.28 * h).lerp(LO, 0.3 * hash(Math.round(b) + 9, Math.round(a))); const g = Math.min(Math.abs(((p.x / hd / 0.052) % 1 + 1) % 1 - 0.5), Math.abs(((p.z / hd / 0.052) % 1 + 1) % 1 - 0.5)); if (g < 0.05) c.lerp(LO, 0.6); };
  // Low, wide pancake crown: bulges out over the band, then slopes down to meet the brim.
  const bulge = keys([[0, 1.0], [0.14, 1.17], [0.32, 1.23], [0.55, 1.02], [0.8, 0.6], [1, 0]]), rise = keys([[0, 0], [0.14, 0.012], [0.32, 0.04], [0.55, 0.068], [0.8, 0.083], [1, 0.088]]);
  parts.add(surface((u, v, p) => {
    const th = v * Math.PI * 2; skull(r, th, rimY(th), 1, p); const k = bulge(u), y = p.y; p.multiplyScalar(k); const f = Math.cos(th);
    p.x += 0.02 * hd * Math.sin(Math.min(1, u * 2) * Math.PI / 2) * (1 - u * 0.4); p.x *= f > 0 ? 1.1 : 1.04; p.y = y + rise(u) * hd * (1 - 0.42 * smooth(0, 0.18, p.x) + 0.1 * smooth(0, -0.15, p.x)) + 0.0025 * Math.sin(th * 7 + u * 5) * smooth(0, 0.3, u) * (1 - u);
  }, 34, 110, { wrap: true, color: (u, v, c, p) => { tweed(c, p); if (Math.abs(Math.sin(v * Math.PI * 4)) < 0.03 && u > 0.1) c.lerp(LO, 0.7); } }));
  const rim = Array.from({ length: 40 }, (_, i) => { const th = i / 40 * Math.PI * 2; return skull(r, th, rimY(th), 1.0, V()); });
  parts.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim, true), 60, 0.007, 6, true), LO);
  parts.add(new THREE.SphereGeometry(0.0135 * hd, 12, 8), LO, at(0.01, rimY(1.5) + 0.087 * hd, 0, 0, 0, 0, 1, 0.5, 1));
  const A = 1.0, brim = (u, v, off, p) => { const s = v * 2 - 1, th = s * A; skull(r, th, rimY(th) - 0.001, 1, p); const k = Math.pow(1 - Math.abs(s) ** 2.4, 0.55); p.x += 0.098 * hd * k * u; p.y += off - (0.02 * u * u + 0.03 * s * s * u) * k; };
  parts.add(surface((u, v, p) => brim(u, v, 0.006, p), 8, 26, { flip: true, color: (u, v, c, p) => tweed(c, p) })); parts.add(surface((u, v, p) => brim(u, v, -0.006, p), 8, 26), LO);
  parts.add(surface((u, v, p) => brim(1, v, lerp(0.006, -0.006, u), p), 1, 26, { flip: true }), LO);
  const m = parts.mesh(cloth({ roughness: 0.95 })); m.rotation.z = 0.06; m.position.set(-0.004, 0.006, 0); return m;
}

/* ---------- 塘叔：圓框眼鏡 ---------- */
export function glasses(A, eyes, hd) {
  const p = new Parts(), q = V(), H = A.HEAD, fr = [], R = 0.047 * A.shape.eye * 1.12;
  for (const f of eyes) { // ring in front of each eye, in head space
    f.updateMatrix(); const m = f.matrix.clone().multiply(at(0, 0, 0.0185)); p.add(new THREE.TorusGeometry(R, 0.0042, 8, 36), '#3a2c22', m);
    const s = Math.sign(f.position.z); fr.push([V(R * s, 0.004, 0).applyMatrix4(m), V(-R * s, 0.006, 0).applyMatrix4(m), s]);
  }
  p.add(tube([fr[0][0], V(A.HR.x * 1.1, 0.062 * hd, -0.018), V(A.HR.x * 1.1, 0.062 * hd, 0.018), fr[1][0]], 0.0036, 24, 7), '#3a2c22');
  for (const [, b, s] of fr) { const pts = [b]; for (let i = 1; i <= 5; i++) { q.copy(b).lerp(V(-A.HR.x * 0.72, 0.02, s * A.HR.z), i / 5).add(H); pts.push(A.drape(q.clone(), 0.007).sub(H)); } p.add(tube(pts, 0.003, 24, 6), '#3a2c22'); }
  return p.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.35 }));
}

/* ---------- 小鷗：掛頸相機 ---------- */
export function camera(A, strap) {
  const g = new THREE.Group(), p = new Parts(), m = new Parts(), n = V(), K = 1.28;
  const c = A.surface(V(0.5, 1.165, 0), V(-1, 0, 0)); A.grad(c.x, c.y, 0, n).normalize(); c.addScaledVector(n, 0.055);
  const M = new THREE.Matrix4().compose(c, new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), n.clone().lerp(V(1, 0, 0), 0.5).normalize()), V(K, K, K)), put = (l, geo, col, mat) => l.add(geo, col, M.clone().multiply(mat)), AL = '#eceff0', BK = '#2c2a2b';
  // Body: black leatherette band between a silver top plate and base, rounded ends.
  put(p, new THREE.BoxGeometry(0.046, 0.052, 0.13), BK, at(0, -0.006, 0)); for (const s of [-1, 1]) { put(p, new THREE.CylinderGeometry(0.023, 0.023, 0.052, 18), BK, at(0, -0.006, s * 0.065)); put(m, new THREE.CylinderGeometry(0.0238, 0.0238, 0.022, 18), AL, at(0, 0.031, s * 0.065)); put(m, new THREE.CylinderGeometry(0.0238, 0.0238, 0.009, 18), AL, at(0, -0.036, s * 0.065)); }
  put(m, new THREE.BoxGeometry(0.0476, 0.022, 0.13), AL, at(0, 0.031, 0)); put(m, new THREE.BoxGeometry(0.0476, 0.009, 0.13), AL, at(0, -0.036, 0)); put(m, new THREE.BoxGeometry(0.038, 0.02, 0.046), AL, at(0.002, 0.05, 0)); put(p, new THREE.BoxGeometry(0.003, 0.011, 0.024), '#23303a', at(0.0225, 0.05, 0)); put(p, new THREE.BoxGeometry(0.003, 0.011, 0.018), '#f4d58a', at(0.0242, 0.032, -0.05)); put(p, new THREE.BoxGeometry(0.003, 0.009, 0.012), '#23303a', at(0.0242, 0.032, 0.045));
  // Dials, shutter button, winder.
  put(m, new THREE.CylinderGeometry(0.0115, 0.0115, 0.011, 20), AL, at(0, 0.047, 0.047)); put(p, new THREE.CylinderGeometry(0.0055, 0.0055, 0.01, 12), '#d2382f', at(0.004, 0.049, 0.068)); put(m, new THREE.CylinderGeometry(0.0125, 0.0125, 0.009, 20), AL, at(0, 0.046, -0.056));
  // Lens: silver mount, black barrel with a silver focus ring, blue-coated glass.
  for (const [r, l, x, col] of [[0.034, 0.012, 0.028, AL], [0.0305, 0.02, 0.042, BK], [0.032, 0.006, 0.052, AL], [0.03, 0.014, 0.06, BK], [0.0315, 0.005, 0.068, AL]]) put(col === AL ? m : p, new THREE.CylinderGeometry(r, r, l, 28), col, at(x, -0.006, 0, 0, 0, Math.PI / 2));
  put(m, new THREE.SphereGeometry(0.0255, 20, 12), '#2d5f96', at(0.067, -0.006, 0, 0, 0, 0, 0.3, 1, 1)); put(p, new THREE.SphereGeometry(0.0055, 10, 8), '#cfe6ff', at(0.0748, 0.004, 0.009, 0, 0, 0, 0.3, 1, 1));
  // Strap: draped over the breast and round the back of the neck.
  for (const s of [-1, 1]) {
    const a = V(0, 0.03, s * 0.086).applyMatrix4(M), t = 0.16, b = A.neck.getPoint(t), T = A.neck.getTangent(t), pts = [a];
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, w = smooth(0.1, 0.75, k), ang = lerp(0.95, Math.PI, smooth(0.15, 1, k)), r = A.neckR(t) + 0.02, q = V(b.x + T.y * Math.cos(ang) * r, b.y - T.x * Math.cos(ang) * r, s * Math.sin(ang) * r);
      pts.push(A.drape(a.clone().lerp(q, w), 0.008));
    }
    p.add(tube(pts, 0.0072, 60, 7), strap);
  }
  g.add(p.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 })), m.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.55 }))); return g;
}

/* ---------- George：太陽眼鏡（架喺帽舌上面）同海藍小背囊 ---------- */
export function shades({ HR }, hd) {
  const p = new Parts(), g = new Parts(), x = HR.x * 1.0, y = 0.098 * hd, M = (s) => at(x, y, s * 0.074 * hd, 0, s * -0.86 + Math.PI / 2, 0).multiply(at(0, 0, 0, -0.3)), r = 0.052 * hd, ARM = '#0789c1';
  for (const s of [-1, 1]) { g.add(new THREE.SphereGeometry(r, 22, 12), '#073b5e', M(s).multiply(at(0, 0, 0, 0, 0, 0, 1.08, 0.86, 0.2))); p.add(new THREE.TorusGeometry(r, 0.0088 * hd, 8, 32), '#f6f1e2', M(s).multiply(at(0, 0, 0.002, 0, 0, 0, 1.08, 0.86, 1))); p.add(tube([V(x * 0.74, y + 0.004, s * HR.z * 1.12), V(x * 0.4, y, s * HR.z * 1.2), V(-x * 0.15, y - 0.012, s * HR.z * 1.19), V(-x * 0.42, y - 0.034, s * HR.z * 1.1)], 0.0092, 22, 10), ARM); g.add(new THREE.SphereGeometry(r * 0.26, 10, 8), '#bfe6f2', M(s).multiply(at(-s * r * 0.3, r * 0.3, r * 0.17, 0, 0, 0.6, 1.5, 0.5, 0.12))); }
  p.add(tube([V(x * 1.17, y + 0.004, -0.034 * hd), V(x * 1.23, y + 0.014, 0), V(x * 1.17, y + 0.004, 0.034 * hd)], 0.0075, 12, 8), '#f6f1e2');
  const o = new THREE.Group(); o.add(p.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 })), g.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.3, envMapIntensity: 1.5 }))); o.rotation.z = 0.1; o.position.set(-0.006, 0.006, 0); return o;
}
export function backpack(A, col) {
  const p = new Parts(), n = V(), c = A.surface(V(-0.75, 1.2, 0), V(1, 0, 0)), LO = dim(col, 0.6), HI = C(col).lerp(C('#ffffff'), 0.2), TAN = '#b9824c'; A.grad(c.x, c.y, 0, n).normalize(); c.addScaledVector(n, 0.062);
  const M = new THREE.Matrix4().compose(c, new THREE.Quaternion().setFromUnitVectors(V(-1, 0, 0), n), V(1, 1, 1)), put = (geo, cl, m) => p.add(geo, cl, M.clone().multiply(m));
  const sq = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e), pod = (rx, ry, rz, e) => surface((u, v, o) => { const a = u * Math.PI - Math.PI / 2, b = v * Math.PI * 2; o.set(sq(Math.cos(a), e) * sq(Math.cos(b), e) * rx, sq(Math.sin(a), e) * ry, sq(Math.cos(a), e) * sq(Math.sin(b), e) * rz); }, 22, 34, { wrap: true, flip: true });
  put(pod(0.075, 0.135, 0.105, 0.55), C(col), at(0, 0, 0)); put(pod(0.04, 0.062, 0.078, 0.5), HI, at(-0.066, -0.048, 0)); put(pod(0.08, 0.04, 0.109, 0.5), LO, at(-0.004, 0.102, 0));   // body, pocket, flap
  for (const s of [-1, 1]) { put(new THREE.BoxGeometry(0.008, 0.07, 0.014), TAN, at(-0.08, 0.052, s * 0.048)); put(new THREE.BoxGeometry(0.012, 0.014, 0.02), '#e0b45a', at(-0.083, 0.028, s * 0.048)); }
  put(new THREE.TorusGeometry(0.024, 0.0055, 8, 18, Math.PI), TAN, at(0, 0.138, 0, 0, Math.PI / 2, 0)); put(new THREE.CylinderGeometry(0.021, 0.021, 0.2, 14), '#f3ead2', at(0.0, -0.152, 0, Math.PI / 2)); for (const z of [-0.06, 0.06]) put(new THREE.TorusGeometry(0.0215, 0.004, 6, 18), TAN, at(0, -0.152, z));   // rolled towel underneath
  for (const s of [-1, 1]) { const a = V(0.03, 0.09, s * 0.07).applyMatrix4(M), b = V(0.03, -0.09, s * 0.085).applyMatrix4(M), pts = [a]; for (const [x, y, z] of [[-0.16, 1.36, 0.085], [-0.04, 1.36, 0.1], [0.06, 1.3, 0.125], [0.1, 1.2, 0.15], [0.05, 1.08, 0.19], [-0.1, 1.04, 0.2]]) pts.push(A.drape(V(x, y, s * z), y < 1.15 ? -0.004 : 0.012)); pts.push(b);   // tucks under the wing
     p.add(tube(pts, 0.0095, 70, 8), LO); }
  const m = p.mesh(cloth({ roughness: 0.75 })); m.userData.hull = { c, r: 0.17 }; return m;
}

/* ---------- 頸巾／毛巾：同一條圍圈，唔同布料 ---------- */
export function wrapCloth(A, { t0, t1, hi, lo, rib = 88, thick = 1, mat, stripe }) {
  const { neck, neckR } = A, HI = C(hi), LO = C(lo);
  const m = new THREE.Mesh(surface((u, v, p) => {
    const a = u * Math.PI * 2, V1 = lerp(-0.06, 1.06, v), rim = Math.pow(clamp(1 - Math.pow(Math.abs(v * 2 - 1), 14)), 0.5);
    const t = lerp(t0, t1, V1) + 0.012 * Math.cos(a) + 0.006 * Math.sin(a * 2 + 1), T = neck.getTangent(t), ph = (V1 * 1.1 + u) % 1, fold = smooth(0, 0.1, ph) * (1 - 0.55 * ph);
    const q = neckR(t) + 0.003 + rim * thick * (0.0075 + 0.006 * fold + 0.0011 * Math.sin(a * 4 + v * 7) + 0.0005 * Math.sin(v * rib));
    neck.getPoint(t, p); p.x += -T.y * Math.cos(a) * q; p.y += T.x * Math.cos(a) * q; p.z += Math.sin(a) * q; const deep = 0.004 + rim * 0.011 * thick + (q - neckR(t)) * 0.3, d = A.sdf(p.x, p.y, p.z); if (d < deep) A.drape(p, deep);     // never sinks into a round breast
  }, 100, 88, { color: (u, v, k) => { const ph = (lerp(-0.06, 1.06, v) * 1.1 + u) % 1; k.copy(LO).lerp(HI, 0.25 + 0.75 * smooth(0, 0.12, ph) * smooth(1, 0.97, ph)).multiplyScalar(0.93 + 0.07 * Math.sin(v * rib)); if (stripe && ((ph > 0.2 && ph < 0.27) || (ph > 0.32 && ph < 0.35))) k.set(stripe); } }), mat || cloth());
  m.castShadow = m.receiveShadow = true; return m;
}
/** 塘叔條白毛巾嘅兩端：貼住胸口垂低。 */
export function towelEnds(A, stripe) {
  const p = new Parts(), W = C('#f7f4ea'), R = C(stripe), a0 = A.neck.getPoint(0.2), T = A.neck.getTangent(0.2);
  for (const [s, L] of [[1, 0.27], [-1, 0.215]]) {
    const top = V(a0.x + T.y * 0.9 * A.neckR(0.2), a0.y - T.x * 0.9 * A.neckR(0.2) + 0.01, s * 0.052), spine = [A.drape(top, 0.02)], n = V(), N = 16;
    for (let i = 1; i <= N; i++) { const q = spine[i - 1].clone(); A.grad(q.x, q.y, q.z, n).normalize(); const d = V(0, -1, s * 0.1); d.addScaledVector(n, -d.dot(n)).normalize(); spine.push(A.drape(q.addScaledVector(d, L / N), 0.02)); }
    const curve = new THREE.CatmullRomCurve3(spine), q = V();
    for (const off of [0, 0.007]) p.add(surface((u, v, o) => { curve.getPoint(u, q); o.copy(q); o.z += (v - 0.5) * 0.088; A.drape(o, 0.018 + off + 0.003 * Math.sin(v * 9 + u * 4) * u); }, 34, 10, { flip: s > 0, color: (u, v, c) => { c.copy(W); if ((u > 0.8 && u < 0.835) || (u > 0.87 && u < 0.885)) c.copy(R); c.multiplyScalar(0.96 + 0.04 * Math.sin(u * 190)); } }));
  }
  return p.mesh(cloth({ roughness: 0.98 }));
}

export const tailMaterial = (kind, hat, stripe = '#f6ead2') => new THREE.MeshStandardMaterial({ roughness: 0.86, side: THREE.DoubleSide, envMapIntensity: 0.6, alphaTest: 0.5, map: canvasTex(128, 512, (x, w, h) => {
  const row = (v) => h - v * h;                                                    // v = 1 is the free end
  if (kind === 'scarf') {
    x.fillStyle = hat; x.fillRect(0, row(0.94), w, h); for (let i = 0; i < w; i += 8) { x.fillStyle = 'rgba(40,5,10,.2)'; x.fillRect(i, 0, 3, h); }
    x.fillStyle = stripe; for (const v of [0.86, 0.77]) x.fillRect(0, row(v), w, h * 0.035);
    x.fillStyle = hat; for (let i = 2; i < w; i += 14) x.fillRect(i, 0, 8, h * 0.07);
  } else {
    x.fillStyle = hat; x.beginPath(); x.moveTo(0, h); x.lineTo(w, h); x.lineTo(w, h * 0.16); x.lineTo(w * 0.35, 0); x.lineTo(0, h * 0.3); x.fill();
    x.fillStyle = '#fdfbf4'; for (let j = 0; j < 9; j++) for (let i = 0; i < 3; i++) { x.beginPath(); x.ellipse((i + (j % 2 ? 0.75 : 0.25)) * w / 2.6, (j + 0.6) * h / 8, 12, 19, 0, 0, 7); x.fill(); }
  }
}) });
