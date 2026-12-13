// 羽毛點樣搭落真握把。讀車把俾嘅硬件形狀（膠把、皮把、煞把同彎把），喺翼尖自己嘅座標同比例入面計表面，羽片先可以貼住而唔穿過去。
// 座標同 parts.js 嘅翼尖一樣：原點係握住嗰點，+z 向後，+y 向上，+x 離開單車。
import { V, lerp, clamp, smooth } from '../util.js';

/** grip: from a bar in frames.js, with its frame q. k: rider scale. ignore small ribs (under 1 mm proud), which feathers may settle into. */
export function holdShape(grip, kind, k) {
  const inv = grip.q.clone().invert(), local = (p) => p.clone().sub(grip.c).applyQuaternion(inv).divideScalar(k), pipes = [], balls = [], along = kind === 'along';
  for (const s of grip.solid) { if (s.rib) continue; if (s.ball) { balls.push([local(s.ball), s.r / k]); continue; } const R = s.rings.map((g) => ({ c: local(g.c), r: g.r / k })), step = Math.max(1, Math.floor((R.length - 1) / 20)); for (let i = 0; i < R.length - 1; i += step) { const a = R[i], b = R[Math.min(R.length - 1, i + step)], d = b.c.clone().sub(a.c), L = d.length(); pipes.push({ a: a.c, d: d.divideScalar(L), L, r0: a.r, r1: b.r, head: i === 0, tail: i + step >= R.length - 1 }); } }
  const sdf = (x, y, z) => { let best = 9;
    for (const s of pipes) { const ex = x - s.a.x, ey = y - s.a.y, ez = z - s.a.z, t = ex * s.d.x + ey * s.d.y + ez * s.d.z, u = t < 0 ? 0 : t > s.L ? s.L : t, r = lerp(s.r0, s.r1, u / s.L), away = Math.hypot(ex - s.d.x * t, ey - s.d.y * t, ez - s.d.z * t), side = away - r, over = t < 0 ? -t : t - s.L, cut = t < s.L / 2 ? s.head : s.tail;
      const d = cut ? (over > 0 ? Math.hypot(over, Math.max(0, side)) : Math.max(side, over)) : over > 0 ? Math.hypot(over, away) - r : side; if (d < best) best = d; }
    for (const [c, r] of balls) { const d = Math.hypot(x - c.x, y - c.y, z - c.z) - r; if (d < best) best = d; } return best; };
  /** How far the hard surface stands from the bar's axis, looking in from angle a (0 = outboard or rearward, 90° = up) at place s along the bar. */
  const reach = (a, s) => { const c = Math.cos(a), n = Math.sin(a); let r = 0.1 / k; for (let i = 0; i < 24; i++) { const d = along ? sdf(c * r, n * r, s) : sdf(s, n * r, c * r); r -= d; if (d < 2e-5) return r; if (r <= 0) return 0; } return r; };
  // Curtain: the outline a loose feather follows when it hangs over the bar's outer side. One table of heights and places, so a whole wing can look it up.
  const Y0 = -0.21 / k, Y1 = 0.06 / k, Z0 = -0.09 / k, Z1 = 0.21 / k, NY = 108, NZ = 60, edge = new Float32Array(NY * NZ).fill(-1), hang = new Float32Array(NY * NZ).fill(-1);
  for (let j = 0; j < NZ; j++) { const z = lerp(Z0, Z1, j / (NZ - 1)); for (let i = 0; i < NY; i++) { const y = lerp(Y0, Y1, i / (NY - 1)); let x = 0.06 / k; for (let n = 0; n < 24 && x > -0.06 / k; n++) { const d = sdf(x, y, z); x -= d; if (d < 4e-5) { edge[j * NY + i] = x; break; } } } }
  const dy = (Y1 - Y0) / (NY - 1), dz = (Z1 - Z0) / (NZ - 1), drop = 0.055 / k, past = 0.014 / k, nd = Math.ceil(drop / dy), np = Math.ceil(past / dz);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NY; i++) { let m = -1; for (let q = -np; q <= np; q++) { const jj = j + q; if (jj < 0 || jj >= NZ) continue; for (let n = -1; n <= nd && i + n < NY; n++) { if (i + n < 0) continue; const e = edge[jj * NY + i + n]; if (e <= -1) continue; const v = (e + 0.02 / k) * (n < 2 ? 1 : smooth(1, 0.35, n / nd)) * (Math.abs(q) < 2 ? 1 : smooth(1, 0.2, Math.abs(q) / (np + 1))) - 0.02 / k; if (v > m) m = v; } } hang[j * NY + i] = m; }
  const curtain = (y, z) => { const v = (y - Y0) / dy, u = (z - Z0) / dz; if (v < 0 || u < 0 || v >= NY - 1 || u >= NZ - 1) return -1; const i = v | 0, j = u | 0, a = v - i, b = u - j, g = (jj, ii) => hang[jj * NY + ii]; return lerp(lerp(g(j, i), g(j, i + 1), a), lerp(g(j + 1, i), g(j + 1, i + 1), a), b); };
  return { sdf, reach, curtain, k };
}

/** Outward direction from the hard surface at p. */
export function slope(sdf, p, o, h = 2e-4) { return o.set(sdf(p.x + h, p.y, p.z) - sdf(p.x - h, p.y, p.z), sdf(p.x, p.y + h, p.z) - sdf(p.x, p.y - h, p.z), sdf(p.x, p.y, p.z + h) - sdf(p.x, p.y, p.z - h)).normalize(); }

/** Lets feathers that would hang through the bar fall outside it. whole: move every layer by the same amount, so a fan of feathers keeps its order; otherwise squeeze only what is in the way. to / back: matrices into and out of the hold's frame. */
export function drape(geo, shape, gap, { to = null, back = null, from = 0, inner = -0.004, whole = false } = {}) {
  const P = geo.attributes.position, p = V(), q = V(), lo = -inner / shape.k, soft = 0.018 / shape.k, g = gap / shape.k; let moved = 0;
  for (let i = from; i < P.count; i++) {
    p.fromBufferAttribute(P, i); if (to) p.applyMatrix4(to); let hit = false; const e = shape.curtain(p.y, p.z), x0 = e + g; if (e > -0.0199 / shape.k) { if (whole) { if (x0 > lo) { p.x += x0 - lo; hit = true; } } else if (p.x < x0 + soft) { p.x = x0 + soft * clamp((p.x - lo) / (x0 + soft - lo)); hit = true; } }
    for (let n = 0; n < 4; n++) { const d = shape.sdf(p.x, p.y, p.z); if (d > g * 0.7) break; slope(shape.sdf, p, q); p.addScaledVector(q, g * 0.8 - d); hit = true; }       // whatever the table was too coarse for
    if (hit) { moved++; if (back) p.applyMatrix4(back); P.setXYZ(i, p.x, p.y, p.z); } }
  if (moved) { P.needsUpdate = true; geo.computeVertexNormals(); } return geo;
}
