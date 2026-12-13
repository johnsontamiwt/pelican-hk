// 羽毛、翼、嘴、腳：全部由角色參數生成。
import * as THREE from 'three';
import { V, lerp, clamp, smooth, keys, rng, surface, Parts, at, taperTube } from '../util.js';
import { THIGH, SHIN } from './anatomy.js';
import { drape, slope } from './hold.js';
export const C = (h) => new THREE.Color(h);

export function featherMaterial(extra = {}, down = false, rim = 0.2) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, envMapIntensity: 0.75, ...extra });
  m.customProgramCacheKey = () => 'feather' + down + rim;
  m.onBeforeCompile = (s) => {
    if (down) {                                                    // soft streaks in rest-pose space, so they travel with the skin
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vRest;
        float dh(vec3 p){ p = fract(p*vec3(.1031,.11369,.13787)); p += dot(p,p.yzx+19.19); return fract((p.x+p.y)*p.z); }
        float dn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(dh(i),dh(i+vec3(1,0,0)),f.x),mix(dh(i+vec3(0,1,0)),dh(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh(i+vec3(0,0,1)),dh(i+vec3(1,0,1)),f.x),mix(dh(i+vec3(0,1,1)),dh(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        float dw = dn(vRest*vec3(150.,42.,150.)) * .6 + dn(vRest*vec3(60.,20.,60.)+7.) * .4; diffuseColor.rgb *= .925 + .13*dw;`);
    }
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
      float fz = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
      outgoingLight += diffuseColor.rgb * vec3(1.0, .93, .82) * pow(fz, 2.6) * ${rim.toFixed(3)};
      #include <opaque_fragment>`);
  };
  return m;
}

/** One feather: root at origin, grows along +x, outer face +z. */
export function featherGeo(nu = 5, nv = 4, camber = 0.16) {
  return surface((u, v, p) => {
    const w = 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u * 0.93 + 0.07), 1.35)), 0.6), s = v * 2 - 1;
    p.set(u, s * w, -camber * s * s * w * 2 + 0.22 * Math.sin(Math.PI * u) * 0.35);
  }, nu, nv, { color: (u, v, c) => { const s = Math.abs(v * 2 - 1); c.setScalar(0.84 + 0.16 * smooth(0.1, 0.85, u)); if (s < 0.2) c.multiplyScalar(0.965); } });
}

/* ---------- wing: a thin, deep blade, built to the exact shoulder-to-wrist length of this rider on this bike ---------- */
export function wingGeometry(L, pl) {
  const parts = new Parts(), R = rng(5), g = L / 0.36, CREAM = C(pl.cream), BACK = C(pl.back), BELLY = C(pl.belly), QUILL = C(pl.quill);
  const cnt = (n) => Math.round(n * Math.max(0.85, g));
  const cy = keys([[0, 0.0], [0.45, -0.03 * g], [1, 0]]), cz = keys([[0, 0.004], [0.4, 0.07], [0.75, 0.04], [1, 0]]);
  const up = keys([[0, 0.066], [0.3, 0.076], [0.65, 0.062], [0.9, 0.045], [1, 0.036]]), dn = keys([[0, 0.09], [0.35, 0.125], [0.65, 0.105], [0.9, 0.066], [1, 0.046]]), th = keys([[0, 0.04], [0.35, 0.027], [0.7, 0.018], [1, 0.012]]);
  const pt = (t, a, p) => { const s = Math.sin(a), c = Math.cos(a); return p.set(t * L, cy(t) + (s > 0 ? up(t) : dn(t)) * s, cz(t) + th(t) * c); };
  const end = (u) => Math.sqrt(clamp(1 - Math.pow(Math.abs(u * 2 - 1), 10)));
  parts.add(surface((u, v, p) => {
    const t = lerp(-0.12, 1.06, u), e = end(u), a = v * Math.PI * 2; pt(clamp(t), a, p); const y = cy(clamp(t)), z = cz(clamp(t)); p.y = y + (p.y - y) * e; p.z = z + (p.z - z) * e; p.x = t * L;
  }, 26, 20, { wrap: true, color: (u, v, c) => c.copy(CREAM).lerp(BACK, 0.35) }));
  const f = featherGeo(6, 4), X = V(), Y = V(), Z = V(), m = new THREE.Matrix4(), p = V();
  const put = (o, dir, out, len, wid, col) => { X.copy(dir).normalize(); Z.copy(out).addScaledVector(X, -out.dot(X)).normalize(); Y.crossVectors(Z, X); m.makeBasis(X.clone().multiplyScalar(len), Y.clone().multiplyScalar(wid), Z.clone().multiplyScalar(len * 0.8)).setPosition(o); parts.add(f, col, m); };
  const N = cnt(17);                                               // flight feathers: one long, dark-tipped trailing row, a paler row over it
  for (let i = 0; i < N; i++) {
    const k = i / (N - 1), t = lerp(0.08, 1.0, k); pt(t, -Math.PI / 2 + 0.3, p); p.y += 0.035; p.z += 0.009 - 0.0014 * (i % 2);
    const a = lerp(-1.9, -2.2, k), len = lerp(0.185, 0.165, k), out = lerp(0.5, 0.2, k);
    put(p, V(Math.cos(a), Math.sin(a), out), V(0, 0.15, 1), len, 0.058, BACK.clone().lerp(QUILL, 0.35 + 0.65 * smooth(0.1, 0.95, k)));
    p.z += 0.0035; put(p, V(Math.cos(a), Math.sin(a), out + 0.03), V(0, 0.15, 1), len * 0.64, 0.056, BACK.clone().lerp(QUILL, 0.06 + 0.1 * k));
  }
  for (const [a0, len, n0, w, k] of [[-0.95, 0.088, 14, 0.052, 0.85], [-0.5, 0.078, 14, 0.049, 0.5], [-0.05, 0.07, 13, 0.046, 0.15], [0.42, 0.062, 13, 0.042, -0.4], [0.85, 0.052, 13, 0.038, -0.7]]) {
    const n = cnt(n0), col = k > 0 ? CREAM.clone().lerp(BACK, k) : CREAM.clone().lerp(BELLY, -k);
    for (let i = 0; i < n; i++) {
      const t = lerp(0.02, 1.0, (i + 0.5 * (n % 2)) / n), ny = a0 > 0.6 ? Math.sin(a0) : Math.sin(a0) * 0.45, nz = a0 > 0.6 ? Math.cos(a0) + 0.1 : 1;
      pt(t, a0, p); p.z += 0.004 * nz; p.y += a0 > 0.6 ? 0.002 : 0; const a = lerp(-2.05, -2.6, t) + (R() - 0.5) * 0.1;
      put(p, V(Math.cos(a), Math.sin(a), 0.2), V(0, ny, nz), len * lerp(1.05, 0.78, t), w * lerp(1.1, 0.82, t), col.clone().multiplyScalar(0.95 + R() * 0.06));
    }
  }
  for (const [a0, len, n0] of [[-2.2, 0.085, 10], [-2.75, 0.075, 10], [2.95, 0.065, 9], [2.35, 0.052, 10]]) for (let i = 0, n = cnt(n0); i < n; i++) {
    const t = lerp(0.2, 1.0, (i + 0.5 * (n % 2)) / n); pt(t, a0, p); p.z -= 0.005; const a = lerp(-2.0, -2.5, t);
    put(p, V(Math.cos(a), Math.sin(a), -0.2), V(0, 0, -1), len * 0.9, 0.044, CREAM.clone().lerp(BACK, 0.45).multiplyScalar(0.96 + R() * 0.06));
  }
  return parts.geometry();
}

/** Wing tip on the grip. Frame: origin = the held part of the grip, +z rearward, +x away from the bike, +y up.
 *  kind 'along'  – the grip runs fore-and-aft (drop-bar hoods, swept bars): primaries cross over it and tuck in underneath.
 *  kind 'across' – the grip runs sideways (flat and M bars): primaries drape over the top, down the front and back under.
 *  Either way part of the grip stays bare, so the hold is plain to see. shape: the bar's real hard surface, from hold.js. */
/** Fingers by bar: [place along the grip (m), half width (m), layer (mm), turn (degrees), darkness], then the thumb. Gaps between them show the grip. */
export const FINGERS = {
  along: [[[0.0232, 0.0103, 0.1, 175, 0.78], [0.0025, 0.0102, 0.4, 205, 0.9], [-0.018, 0.0105, 0.6, 215, 1], [-0.0392, 0.01, 0.3, 200, 0.92]], [0.014, 0.0108, 1.4, 112, 0.6]],
  hood: [[[0.0165, 0.0088, 0.1, 150, 0.78], [-0.0015, 0.0088, 0.4, 146, 0.9], [-0.019, 0.0088, 0.5, 124, 1], [-0.0355, 0.0082, 0.3, 94, 0.92]], [0.008, 0.0095, 1.4, 92, 0.6]],
  across: [[[-0.044, 0.0103, 0.1, 200, 0.8], [-0.02, 0.0108, 0.4, 215, 0.92], [0.004, 0.0108, 0.5, 220, 1], [0.028, 0.0108, 0.3, 205, 0.95]]],
  short: [[[-0.0285, 0.0098, 0.1, 200, 0.8], [-0.0075, 0.0098, 0.4, 215, 0.92], [0.0135, 0.0098, 0.5, 220, 1], [0.0345, 0.0098, 0.3, 205, 0.95]]],
};
export const WRIST = { along: V(0.006, 0.03, 0.078), across: V(0.004, 0.026, 0.08) };
export function tipGeometry(kind, shape, pl, k = 1) {
  const parts = new Parts(), CREAM = C(pl.cream), BACK = C(pl.back), QUILL = C(pl.quill), mix = (q) => BACK.clone().lerp(QUILL, q), deg = Math.PI / 180, along = kind === 'along', q = V(), T = V(), N = V(), S = V(), G = V(), mm = 0.001 / k;
  /** One primary: from the wrist to the bar, then round it, lying on the hard surface itself. at: place along the grip; turn: degrees wrapped from the top; layer: mm it rides above the bar. */
  const wrap = (pos, half, layer, turn, dark, side = 1) => {
    const on = (a, s) => shape.reach(a, s) + (layer + 0.45) * mm, put = (a, s) => { const R = on(a, s); return along ? V(Math.cos(a) * R, Math.sin(a) * R, s) : V(s, Math.sin(a) * R, Math.cos(a) * R); }, lift = layer * 0.002 / k;
    const wr = along ? V(0.004 * side, 0.036 + lift, 0.112) : V(pos * 0.45, 0.032 + lift, 0.118), pts = [wr], top = on(90 * deg, pos);
    if (along) { pts.push(V(0.002 * side, top + 0.013, lerp(pos, 0.1, 0.5))); for (let i = 0; i <= 14; i++) pts.push(put((90 - side * lerp(8, turn, i / 14)) * deg, pos + 0.014 - 0.02 * i / 14)); }
    else { pts.push(V(pos * 0.8, top + 0.012, 0.055)); for (let i = 0; i <= 14; i++) pts.push(put((90 + lerp(-8, turn, i / 14)) * deg, pos)); }
    const cv = new THREE.CatmullRomCurve3(pts), tone = mix(dark), pale = side < 0 ? mix(0.4) : CREAM.clone().lerp(BACK, 0.55);
    for (const face of [0, 1]) parts.add(surface((u, v, p) => {
      const s = v * 2 - 1; cv.getPointAt(Math.min(1, u), q); cv.getTangentAt(Math.min(1, u), T); if (along) S.set(0, 0, 1); else S.set(1, 0, 0); S.addScaledVector(T, -S.dot(T)).normalize(); N.crossVectors(S, T).normalize(); const up = u < 0.3 ? N.y : N.dot(slope(shape.sdf, q, G)); if (up < 0) N.negate();
      const w = half * Math.pow(Math.sin(Math.PI * Math.pow(u * 0.84 + 0.16, 1.25)), 0.55), thick = (0.0034 - 0.0026 * s * s) * (face ? 0 : 1); p.copy(q).addScaledVector(S, s * w).addScaledVector(N, thick);
      const a = along ? Math.atan2(p.y, p.x) : Math.atan2(p.y, p.z), z = along ? p.z : p.x, r = along ? Math.hypot(p.x, p.y) : Math.hypot(p.y, p.z), cup = thick + 1.3 * mm * s * s, R = on(a, z) + cup; if (r < R && shape.sdf(p.x, p.y, p.z) < (layer + 0.45) * mm + cup) { if (along) { p.x = Math.cos(a) * R; p.y = Math.sin(a) * R; } else { p.z = Math.cos(a) * R; p.y = Math.sin(a) * R; } }       // the shaft lies on the bar, the edges follow its swell and curl up a little
    }, 56, 6, { color: (u, v, c) => { c.copy(pale).lerp(tone, smooth(0.16, 0.42, u)); const s = Math.abs(v * 2 - 1); c.multiplyScalar(s < 0.2 ? 0.86 : s > 0.8 ? 1.1 : 1); } }));
  };
  const w = 1 / k, [fingers, thumb] = shape.fingers; fingers.forEach(([s, h, l, t, d]) => wrap(s * w, h * w, l, t, d)); if (thumb) wrap(thumb[0] * w, thumb[1] * w, thumb[2], thumb[3], thumb[4], -1);
  const free = parts.list.reduce((n, g) => n + g.attributes.position.count, 0);
  // Trailing edge: the rest of the primaries hang back and down from the wrist, behind the bar and clear of the hold.
  const f = featherGeo(9, 6, 0.14), X = V(), Y = V(), Z = V(), m = new THREE.Matrix4(), ox = along ? 0.002 : 0.03;
  const put = (o, th, out, len, wid, col) => { X.set(out, -Math.sin(th), -Math.cos(th)).normalize(); Z.set(1, 0.1, 0); Z.addScaledVector(X, -Z.dot(X)).normalize(); Y.crossVectors(Z, X); parts.add(f, col, m.makeBasis(X.clone().multiplyScalar(len), Y.clone().multiplyScalar(wid), Z.clone().multiplyScalar(len * 0.55)).setPosition(o.x + ox, o.y, o.z)); };
  for (let i = 7; i >= 0; i--) {
    const u = i / 7, th = lerp(1.22, 2.15, u), len = lerp(0.125, 0.16, u), o = V(lerp(0.022, 0.012, u), lerp(0.03, 0.0, u), lerp(0.072, 0.118, u)); put(o, th, 0.03, len, 0.044, mix(lerp(0.95, 0.6, u)));
    const pale = CREAM.clone().lerp(BACK, lerp(0.35, 0.7, u)); o.x += 0.0024; put(o, th, 0.03, len * 0.66, 0.044, pale); o.x -= 0.0048; put(o, th, 0.03, len * 0.66, 0.044, pale);
  }
  for (const [cnt, len, x, z, bk] of [[8, 0.075, 0.025, 0.094, 0.25], [7, 0.06, 0.028, 0.112, 0.08], [6, 0.05, 0.03, 0.13, 0]]) for (let i = cnt - 1; i >= 0; i--) {
    const u = i / (cnt - 1); put(V(x - 0.012 * u, lerp(0.046, -0.012, u), z + 0.012 * u), lerp(along ? 1.0 : 0.75, 2.0, u), 0.04, len, 0.04, CREAM.clone().lerp(BACK, bk).multiplyScalar(1 - 0.03 * (i % 2)));
  }
  const g = parts.geometry(); return along ? drape(g, shape, 0.003, { from: free, whole: true }) : g;                        // what hangs behind falls outside the bar, not through it
}

/* ---------- bill and pouch ---------- */
export function bill({ bill: [bl, bw, bp], head: hd, smile }, col) {
  const BL = 0.64 * bl, W0 = keys([[0, 0.068 * hd / bw], [0.22, 0.054], [0.55, 0.043], [0.84, 0.055], [0.95, 0.044], [1, 0.016]]), billW = (t) => W0(t) * bw, HI = C(col.hi), MID = C(col.mid), LO = C(col.lo), PO = C(col.pouch), PL = C(col.pouchLo);
  const up = new Parts(), hi = keys([[0, 0.066 * hd], [0.2, 0.042 * bw], [0.5, 0.023 * bw], [0.85, 0.017 * bw], [1, 0.01]]);
  up.add(surface((u, v, p) => {
    const U = u * 1.08 - 0.08, t = clamp(U), a = v * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), w = billW(t) * (u < 1 ? 1 : 0.02), ridge = Math.exp(-c * c * 7) * 0.3 + 0.7;
    p.set(U * BL, s > 0 ? hi(t) * s * ridge : 0.0085 * s, w * Math.sign(c) * Math.pow(Math.abs(c), 0.72)); p.y -= 0.012 * t * t;
  }, 44, 28, { wrap: true, color: (u, v, c) => { const s = Math.sin(v * Math.PI * 2), k = Math.cos(v * Math.PI * 2); c.copy(MID).lerp(HI, clamp(s) * 0.8 * (1 - u * 0.5)).lerp(LO, smooth(0.72, 1, u) * 0.65); if (s > 0 && Math.abs(Math.abs(k) - 0.5) < 0.09) c.lerp(LO, 0.5); } }));
  up.add(taperTube([V(BL * 0.93, 0.004, 0), V(BL * 0.985, 0.003, 0), V(BL * 1.015, -0.012, 0), V(BL * 1.012, -0.034, 0)], keys([[0, 0.009], [0.5, 0.013], [1, 0.003]]), 12, 10).scale(1, 1, smile ? 1.75 : 1), LO.clone().multiplyScalar(0.92));
  for (const s of [-1, 1]) up.add(new THREE.SphereGeometry(1, 8, 6), LO.clone().multiplyScalar(0.75), at(BL * 0.15, 0.037 * hd, 0.026 * s * bw, 0, 0, -0.12, 0.013, 0.0035, 0.003));
  const lower = surface((u, v, p) => {
    const a = v * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); p.set(lerp(-0.06, 0.965, u) * BL, (0.0125 - 0.005 * u) * s - 0.012 * u * u - 0.002, billW(clamp(u * 0.965)) * 0.93 * (u < 1 ? 1 : 0.05) * Math.sign(c) * Math.pow(Math.abs(c), 0.6));
  }, 36, 20, { wrap: true, color: (u, v, c) => c.copy(MID).lerp(LO, 0.6 + 0.3 * u) });
  // A soft bag slung between the rami: narrow neck, swells below the bill, sags to a rounded belly, tucks up before the tip.
  const depth = keys([[0, 0.052], [0.1, 0.125], [0.24, 0.188], [0.38, 0.204], [0.52, 0.168], [0.68, 0.092], [0.82, 0.036], [1, 0.004]]), swell = keys([[0, 0.9], [0.18, 1.22], [0.38, 1.42], [0.6, 1.25], [0.85, 0.95], [1, 0.8]]);
  const pouch = surface((u, v, p) => {
    const t = lerp(-0.12, 0.93, u), a = Math.PI * v, s = Math.sin(a), c = Math.cos(a), pleat = Math.sin(v * 50 + 1.2 * Math.sin(u * 5)), soft = smooth(0.12, 0.45, s) * smooth(1, 0.55, u) * smooth(0, 0.12, u);
    const neck = 1 - 0.16 * Math.exp(-Math.pow((s - 0.2) / 0.13, 2)), w = billW(clamp(t)) * lerp(0.93, swell(u), smooth(0.1, 0.8, s)) * neck, d = depth(u) * bp * (0.2 * s + 0.8 * Math.pow(s, 1.25));
    p.set(t * BL + 0.026 * s * s * smooth(0, 0.3, u) * smooth(0.9, 0.45, u), -d * (1 + 0.012 * pleat * soft) - 0.007 - 0.012 * t * t, w * Math.sign(c) * Math.pow(Math.abs(c), 0.78) * (1 + 0.02 * pleat * soft));
  }, 52, 56, { flip: true, color: (u, v, c) => {
    const s = Math.sin(Math.PI * v), pleat = Math.sin(v * 50 + 1.2 * Math.sin(u * 5));
    c.copy(PL).lerp(PO, smooth(0.15, 0.7, s)).lerp(PO.clone().lerp(C('#ffe6b8'), 0.4), 0.45 * smooth(0.72, 1, s) * smooth(0.75, 0.35, u)).lerp(MID, smooth(0.66, 1, u) * 0.5).lerp(LO, 0.55 * smooth(0.34, 0.1, s)).multiplyScalar(smile ? 0.965 + 0.035 * pleat * smooth(0.1, 0.5, s) : 0.95 + 0.05 * pleat * smooth(0.1, 0.5, s));
  } });
  if (smile) for (const s of [-1, 1]) up.add(taperTube(Array.from({ length: 24 }, (_, i) => { const t = i / 23 * 0.925; return V(t * BL, -0.008 - 0.012 * t * t + 0.012 * Math.exp(-t * 15), s * billW(t) * (0.977 - 0.1 * smooth(0.8, 0.925, t))); }), (t) => 0.0056 - 0.0046 * t, 40, 7), '#9e3918');      // mouth line, turned up at the cheek
  return { upper: up.geometry(), lower, pouch };
}

/* ---------- legs ---------- */
export function footGeometry(col) { // origin = ball of the foot, sole on y = 0, toes toward +x
  const parts = new Parts(), MID = C(col.mid), HI = C(col.hi), toes = [-0.42, 0, 0.42], len = [0.112, 0.128, 0.112], heel = V(-0.058, 0.0135, 0);
  const edge = (a) => { const k = Math.abs(Math.cos(a / 0.42 * Math.PI)); return lerp(0.1, 0.122, k * k); };
  const web = (dy) => surface((u, v, p) => { const a = lerp(-0.44, 0.44, v), r = edge(a) * u * 1.32, ridge = Math.pow(Math.abs(Math.cos(a / 0.42 * Math.PI)), 6) * 0.004; p.set(-0.055 + Math.cos(a) * r, lerp(0.012, 0.0042, smooth(0, 0.3, u)) + dy + ridge * (dy > 0 ? 1 : 0), Math.sin(a) * r); }, 10, 24, { flip: dy > 0, color: (u, v, c) => c.copy(HI).lerp(MID, u) });
  parts.add(web(0.004)); parts.add(web(-0.004));
  toes.forEach((a, i) => {
    const L = len[i] * 1.3; parts.add(taperTube([heel, V(-0.055 + Math.cos(a) * L * 0.36, 0.0105, Math.sin(a) * L * 0.36), V(-0.055 + Math.cos(a) * L, 0.0065, Math.sin(a) * L)], keys([[0, 0.014], [0.5, 0.01], [0.9, 0.0085], [1, 0.003]]), 12, 8), MID);
    parts.add(new THREE.ConeGeometry(0.0045, 0.018, 6), '#6b4a34', at(-0.055 + Math.cos(a) * (L + 0.005), 0.0075, Math.sin(a) * (L + 0.005), 0, -a, -Math.PI / 2 - 0.2));
  });
  parts.add(new THREE.SphereGeometry(1, 14, 10), MID, at(-0.06, 0.0205, 0, 0, 0, 0, 0.0235, 0.0205, 0.0215));
  return parts.geometry();
}
export function thighGeometry(k, pl) {
  const parts = new Parts(), r0 = keys([[0, 0.105], [0.25, 0.108], [0.6, 0.076], [0.88, 0.047], [1, 0.034]]), r = (u) => r0(u) * lerp(k, 1, smooth(0.4, 1, u)), BASE = C(pl.cream).lerp(C(pl.belly), 0.5);
  parts.add(surface((u, v, p) => { const a = v * Math.PI * 2, R = r(u) * (u < 0.08 ? Math.sqrt(u / 0.08) : 1); p.set(Math.cos(a) * R * 1.08 - 0.012 * Math.sin(u * Math.PI), -u * THIGH * 0.985, Math.sin(a) * R * 0.86); }, 20, 20, { wrap: true, flip: true, color: (u, v, c) => c.copy(BASE) }));
  const f = featherGeo(6, 4), m = new THREE.Matrix4();
  for (const [u, n, len, w, q] of [[0.5, 9, 0.08, 0.062, 1], [0.68, 8, 0.075, 0.056, 1], [0.84, 8, 0.062, 0.044, 0.97]]) for (let i = 0; i < n; i++) {
    const a = (i + (n % 2) * 0.5) / n * Math.PI * 2, R = r(u) - 0.004, out = V(Math.cos(a), 0, Math.sin(a) * 0.86), X = V(Math.cos(a) * 0.02, -1, Math.sin(a) * 0.02).normalize(), Y = V().crossVectors(out, X).normalize(), Z = V().crossVectors(X, Y);
    parts.add(f, C(pl.belly).multiplyScalar(q), m.makeBasis(X.multiplyScalar(len), Y.multiplyScalar(w), Z.multiplyScalar(len * 0.6)).setPosition(Math.cos(a) * R * 1.08, -u * THIGH, Math.sin(a) * R * 0.86));
  }
  return parts.geometry();
}
export function shinGeometry(col) {
  const parts = new Parts();
  parts.add(taperTube([V(0, 0, 0), V(0.004, -SHIN * 0.5, 0), V(0, -SHIN, 0)], keys([[0, 0.026], [0.2, 0.0195], [0.8, 0.0175], [1, 0.021]]), 16, 12), col.mid); parts.add(new THREE.SphereGeometry(0.031, 16, 12), col.mid);
  for (let i = 0; i < 7; i++) parts.add(new THREE.TorusGeometry(0.0188, 0.0022, 5, 14), col.lo, at(0.003, -0.1 - i * 0.036, 0, Math.PI / 2));
  return parts.geometry();
}
