// 參數化單車。車架、前叉、車把由 specs.js 揀；座高同把位按車手嘅腳長、膊頭位置計出嚟，
// 所以任何角色坐任何車，腳掌都踩實踏板、翼尖都貼住握把。
import * as THREE from 'three';
import { V, Parts, at, rod, tube, surface, keys, glow, lerp } from '../util.js';
import { FRAMES, FORKS, BARS, ring, GRIP_R } from './frames.js';
import { PIVOT, THIGH, SHIN, ANKLE } from '../rider/anatomy.js';

const CRANK = 0.132, CHAIN_Z = 0.054, PEDAL_Z = 0.168, SOLE = 0.0135, ST = '#cfd5d8', TOOTH = 0.00202;
const REF = { k: 1, shoulder: V(-0.05, 1.215, 0.17), hip: V(-0.15, 0.93, 0.135) };     // 阿塘 is the size every spec is drawn for
const turn = (p, k, lean, seat) => p.clone().sub(PIVOT).applyAxisAngle(V(0, 0, 1), -lean).multiplyScalar(k).add(seat);

function wheelGeometry(S) {
  const p = new Parts(), r = S.R, T = S.tyre, seg = 72, n = S.spokes;
  p.add(new THREE.TorusGeometry(r - T, T, 14, seg), '#24282b'); for (const s of [-1, 1]) p.add(new THREE.TorusGeometry(r - T * 1.72, Math.min(0.0065, T * 0.34), 8, seg), S.wall, at(0, 0, s * T * 0.62));
  const rimR = r - T * 2 - 0.005, deep = S.id === 'road' ? 0.016 : 0.009; p.add(new THREE.TorusGeometry(rimR, 0.0095, 8, seg), S.rim, at(0, 0, 0, 0, 0, 0, 1, 1, Math.max(0.9, T / 0.02)));
  if (deep > 0.01) p.add(new THREE.TorusGeometry(rimR - 0.011, 0.0078, 8, seg), S.rim);
  if (S.knob) for (let i = 0; i < 60; i++) { const a = i / 60 * 6.2832; for (const [z, w, o] of [[0, 0.02, 0], [0.023, 0.014, 0.5], [-0.023, 0.014, 0.5]]) { const b = a + o / 60 * 6.2832, q = r + (z ? -0.0095 : 0.0005); p.add(new THREE.BoxGeometry(0.0125, 0.011, w), '#1a1d20', at(Math.cos(b) * q, Math.sin(b) * q, z, 0, 0, b + Math.PI / 2)); } }
  else for (let i = 0; i < 64; i++) { const a = i / 64 * 6.2832; p.add(new THREE.BoxGeometry(0.004, 0.0022, T * 1.1), '#15181a', at(Math.cos(a) * (r - 0.0004), Math.sin(a) * (r - 0.0004), 0, 0, 0, a + Math.PI / 2)); }
  for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, a = i / n * 6.2832, b = a + (i % 4 < 2 ? 0.42 : -0.42); p.add(rod(V(Math.cos(b) * 0.02, Math.sin(b) * 0.02, s * 0.026), V(Math.cos(a) * rimR, Math.sin(a) * rimR, s * 0.003), 0.0016, 0.0016, 5), '#e3e8ea'); }
  p.add(new THREE.CylinderGeometry(0.016, 0.016, 0.06, 16), '#aeb6ba', at(0, 0, 0, Math.PI / 2)); for (const s of [-1, 1]) p.add(new THREE.CylinderGeometry(0.0245, 0.0245, 0.004, 18), '#c4cbce', at(0, 0, s * 0.026, Math.PI / 2));
  for (const s of [-1, 1]) p.add(new THREE.BoxGeometry(0.016, 0.004, 0.03), '#ffb347', at(s * r * 0.5, 0, 0.004));       // spoke reflectors make the rotation legible
  return p.geometry();
}

export class Bike {
  /** rider: a Pelican (or anything with { spec:{scale}, A:{shoulder,hip} }); omitted = drawn for 阿塘. */
  constructor(spec, rider = null, tint = {}) {
    const S = this.S = { ...spec, ...(tint.frame && { color: tint.frame }), ...(tint.accent && { accent: tint.accent }) }; const root = this.root = new THREE.Group(), K = rider?.spec.scale ?? 1, hip = rider?.A.hip ?? REF.hip, sh = rider?.A.shoulder ?? REF.shoulder, lean = this.lean = S.lean * Math.PI / 180;
    const paintM = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.1, clearcoat: 0.7, clearcoatRoughness: 0.2, side: THREE.DoubleSide }), metalM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.7 }), matteM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide });
    /* hard points */
    const BB = this.BB = V(-0.02, S.bb, 0), REAR = this.REAR = V(BB.x - Math.sqrt(S.cs ** 2 - (S.bb - S.R) ** 2), S.R, 0), FRONT = this.FRONT = V(REAR.x + S.wb, S.R, 0);
    const ha = S.head * Math.PI / 180, AXIS = this.AXIS = V(-Math.cos(ha), Math.sin(ha), 0), P0 = FRONT.clone().add(V(-Math.sin(ha), -Math.cos(ha), 0).multiplyScalar(S.rake)), P = (t) => P0.clone().addScaledVector(AXIS, t);
    /* fit: saddle height from leg length, bars from the shoulder */
    const seatAt = (y) => V(BB.x - (y - BB.y) * 0.335, y, 0);
    const solve = (k, h) => { let lo = 0.5, hi = 1.1; for (let i = 0; i < 24; i++) { const y = (lo + hi) / 2, b = turn(h, k, lean, seatAt(y)); let D = 0; for (let j = 0; j < 24; j++) { const a = j / 24 * 6.2832; D = Math.max(D, Math.hypot(BB.x + Math.cos(a) * CRANK + ANKLE.x * k - b.x, BB.y + Math.sin(a) * CRANK + SOLE + ANKLE.y * k - b.y, PEDAL_Z - h.z * k)); } if (D > (THIGH + SHIN) * k * 0.955) hi = y; else lo = y; } return seatAt(lo); };
    const seat = this.seat = solve(K, hip), refSeat = solve(1, REF.hip), saddleY = seat.y - 0.03, dS = turn(sh, K, lean, seat).sub(turn(REF.shoulder, 1, lean, refSeat));
    const H = this.H = V(S.H[0] + dS.x * 0.7, Math.max(P(S.headTube[1]).y + 0.04, S.H[1] + dS.y * 0.85), 0);
    const apex = H.clone().sub(P0).dot(AXIS) - 0.03, A_ = S.frame === 'aframe', deep = S.frame === 'diamond' || S.frame === 'truss' || S.frame === 'mtb' || S.frame === 'vintage';
    /* frame */
    const paint = new Parts(), metal = new Parts(), matte = new Parts(), HB = P(S.headTube[0]), HT = P(S.headTube[1]), seatPt = (y) => V(BB.x - (y - BB.y) * 0.335, y, 0);
    const k = new Parts(), km = new Parts(), kb = new Parts();
    const disc = (tgtM, tgtP) => (c, s, cal) => { tgtM.add(new THREE.TorusGeometry(0.068, 0.0065, 4, 40), '#b9c0c4', at(c.x, c.y, s * 0.04, 0, 0, 0, 1, 1, 0.22)); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832; tgtM.add(rod(V(c.x, c.y, s * 0.04), V(c.x + Math.cos(a) * 0.066, c.y + Math.sin(a) * 0.066, s * 0.04), 0.004), '#9aa3a8'); } tgtP.add(new THREE.BoxGeometry(0.036, 0.05, 0.022), '#24292c', at(cal.x, cal.y, s * 0.046, 0, 0, 0.4)); };
    const caliper = (p, w) => { for (const s of [-1, 1]) metal.add(rod(p.clone().add(V(0, 0.008, s * 0.006)), p.clone().add(V(0, -0.028, s * w)), 0.006), '#aab2b6'); };
    FRAMES[S.frame]({ S, P, AXIS, apex, seatPos: seat, BB, REAR, HB, HT, seat: seatPt, saddleY, paint, metal, matte, caliper, disc: disc(metal, matte) });
    if (!A_) { paint.add(rod(HB, HT, S.frame === 'mtb' ? 0.0285 : 0.0235, S.frame === 'mtb' ? 0.0265 : 0.0225, 18), S.color); for (const t of [S.headTube[0] + 0.005, S.headTube[1] - 0.005]) paint.add(ring(P(t), AXIS, S.frame === 'mtb' ? 0.0305 : 0.0262, 0.009), S.accent); }
    paint.add(new THREE.CylinderGeometry(0.026, 0.026, 0.074, 18), S.color, at(BB.x, BB.y, 0, Math.PI / 2));
    if (!A_) metal.add(rod(seatPt(0.5), V(seatPt(saddleY).x - 0.005, saddleY - 0.012, 0), deep ? 0.0125 : 0.0152), ST);
    for (const s of [-1, 1]) { metal.add(new THREE.CylinderGeometry(0.0115, 0.0115, 0.014, 12), ST, at(REAR.x, REAR.y, s * 0.052, Math.PI / 2)); km.add(new THREE.CylinderGeometry(0.0115, 0.0115, 0.014, 12), ST, at(FRONT.x, FRONT.y, s * 0.052, Math.PI / 2)); }
    if (S.fender) {
      const fen = (a0, a1) => surface((u, v, p) => { const a = lerp(a0, a1, u), s = v * 2 - 1, r = S.R + 0.017 - s * s * 0.011; p.set(Math.cos(a) * r, Math.sin(a) * r, s * (S.tyre + 0.011)); }, 40, 8), col = S.frame === 'arch' ? '#33383b' : S.color;
      paint.add(fen(0.55, 3.0), col, at(REAR.x, REAR.y, 0)); k.add(fen(0.95, 2.85), col, at(FRONT.x, FRONT.y, 0));
      for (const s of [-1, 1]) { const r = S.R + 0.008; metal.add(rod(V(REAR.x, REAR.y, s * 0.048), V(REAR.x + Math.cos(2.55) * r, REAR.y + Math.sin(2.55) * r, s * 0.022), 0.0022), ST); km.add(rod(V(FRONT.x, FRONT.y, s * 0.048), V(FRONT.x + Math.cos(2.6) * r, FRONT.y + Math.sin(2.6) * r, s * 0.022), 0.0022), ST); }
    }
    { // saddle, scaled to the sitter
      const w0 = keys([[0, 0.05], [0.22, 0.086], [0.5, 0.054], [0.85, 0.024], [1, 0.012]]), w = (u) => w0(u) * (S.id === 'road' ? 0.8 : 1);
      matte.add(surface((u, v, p) => { const a = v * Math.PI * 2, e = Math.sqrt(Math.max(0, 1 - Math.abs(u * 2 - 1) ** 8)), s = Math.sin(a); p.set(lerp(-0.13, 0.15, u), (s > 0 ? 0.026 : 0.03) * s * e + 0.014 * (1 - u) * (1 - u), Math.cos(a) * w(u) * e); }, 24, 20, { wrap: true }), S.leather || ['moulton', 'brompton'].includes(S.id) ? '#7a4a2b' : '#2b2f33', at(seat.x, saddleY, 0));
      for (const s of [-1, 1]) metal.add(rod(V(seat.x - 0.07, saddleY - 0.028, s * 0.02), V(seat.x + 0.08, saddleY - 0.026, s * 0.018), 0.0035), ST);
      if (S.leather) { for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push(V(seat.x - 0.085 + Math.cos(t * 31.4) * 0.013, saddleY - 0.03 - t * 0.05, s * 0.045 + Math.sin(t * 31.4) * 0.013)); } metal.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 110, 0.0028, 5), ST); } for (let i = 0; i < 5; i++) metal.add(new THREE.SphereGeometry(0.006, 8, 6), '#d9b25a', at(seat.x - 0.128, saddleY + 0.012, (i - 2) * 0.026)); metal.add(rod(V(seat.x - 0.085, saddleY - 0.08, -0.05), V(seat.x - 0.085, saddleY - 0.08, 0.05), 0.005), ST); }
    }
    /* steering assembly, modelled in bike space and hung on the steering axis */
    const steer = this.steer = new THREE.Group(); steer.position.copy(P0); root.add(steer); const sg = this.steerInner = new THREE.Group(); sg.position.copy(P0).negate(); steer.add(sg);
    FORKS[S.fork]({ P, apex, AXIS, FRONT, S, k, km, kb, disc: disc(km, kb) });
    const folding = ['lowstep', 'arch', 'monocoque', 'reach'].includes(S.frame), dark = S.id === 'mtb' ? '#24292c' : '#d8dde0';
    if (folding) { // tall folding handlepost, hinge at its foot
      const a = P(S.headTube[1] + 0.012), b = a.clone().lerp(H, 0.14), c = a.clone().lerp(H, 0.2); (S.id === 'birdy' || S.id === 'reach' ? k : km).add(rod(a, H, 0.0195, 0.0155, 16), S.id === 'birdy' || S.id === 'reach' ? '#2f3437' : '#c4cbce'); kb.add(ring(b, c.clone().sub(b).normalize(), 0.027, 0.034), '#33383b'); km.add(rod(b.clone().add(V(0.022, 0, 0.01)), c.clone().add(V(0.026, 0.03, 0.018)), 0.0062), ST); kb.add(ring(a.clone().lerp(H, 0.62), H.clone().sub(a).normalize(), 0.019, 0.014), '#33383b');
    } else if (A_) km.add(rod(P(apex - 0.012), H, 0.0185, 0.0165, 16), '#c4cbce');
    else { const up = H.clone().sub(P0).dot(AXIS) - 0.03, t = Math.max(S.headTube[1] + 0.02, up); km.add(rod(P(S.headTube[1] - 0.01), P(t + 0.014), 0.0155, 0.0155, 14), dark); km.add(rod(P(t), H, 0.0165, 0.0145, 14), dark); }
    km.add(rod(H.clone().add(V(0, 0, -0.024)), H.clone().add(V(0, 0, 0.024)), 0.022, 0.022, 16), dark);
    const bar = BARS[S.bar](H, { km, kb, S }); this.gripKind = bar.kind; this.fingers = bar.fingers; this.perch = bar.perch;
    this.gripPts = bar.grips.map((g, i) => { // frame: +z rearward, +y up, +x to the rider's right
      const x = V(), y = V(), z = V(); if (bar.kind === 'along') { z.copy(g.rear).normalize(); x.crossVectors(V(0, 1, 0), z).normalize(); } else { x.copy(g.out).multiplyScalar(i ? -1 : 1).normalize(); z.crossVectors(x, V(0, 1, 0)).normalize(); } y.crossVectors(z, x);
      return { ...g, q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)), pos: V(), quat: new THREE.Quaternion() };
    });
    if (S.basket) { // rattan basket on the bars, with the morning's shopping
      const x = H.x + 0.2, y = H.y - 0.235, h = 0.19, n = 34, rx = (t) => lerp(0.1, 0.132, t), rz = (t) => lerp(0.135, 0.175, t), sq = (a) => 1 / Math.pow(Math.abs(Math.cos(a)) ** 4 + Math.abs(Math.sin(a)) ** 4, 0.25), pt = (a, t, k = 1) => V(x + Math.cos(a) * rx(t) * sq(a) * k, y + t * h, Math.sin(a) * rz(t) * sq(a) * k);
      kb.add(surface((u, v, p) => p.copy(pt(v * 6.2832, u, 0.965)), 6, 40, { wrap: true }), '#8f6230'); for (let i = 0; i < 9; i++) for (const [j, c] of [[0, '#d9a863'], [1, '#bf8a45']]) { const t = (i + j * 0.5) / 8.6, pts = []; for (let q = 0; q < n * 2; q++) { const a = q / (n * 2) * 6.2832; pts.push(pt(a, Math.min(1, t), 1 + 0.022 * ((q >> 1) % 2 === j ? 1 : -0.6))); } kb.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, 0.0062, 5, true), c); }
      for (let q = 0; q < n; q++) { const a = (q + 0.5) / n * 6.2832; kb.add(rod(pt(a, 0, 1.004), pt(a, 1, 1.004), 0.0045, 0.0045, 5), '#a8763a'); } for (const t of [1.02, 0]) kb.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, q) => pt(q / 40 * 6.2832, t, 1.01)), true), 80, 0.0115, 8, true), '#c99450'); kb.add(surface((u, v, p) => { p.copy(pt(v * 6.2832, 0, u * 0.97)); }, 3, 30, { wrap: true }), '#7a4f24');
      const petal = new THREE.SphereGeometry(1, 9, 6), hold = V(x, y + 0.08, 0.005);      // a market bunch, kept low and inside the rim so it never hides the grips
      for (const [dx, dy, dz, r, c] of [[-0.05, 0.268, -0.062, 0.046, '#fc8745'], [0.035, 0.306, -0.066, 0.05, '#ffc619'], [0.092, 0.238, 0.02, 0.043, '#ff6048'], [-0.068, 0.222, 0.044, 0.038, '#fff7da'], [0.012, 0.262, 0.08, 0.051, '#ffbc06'], [0.088, 0.276, -0.02, 0.032, '#fffbd5'], [-0.046, 0.256, 0.098, 0.028, '#ff765b'], [0.062, 0.222, 0.118, 0.027, '#fffde2']]) {
        const o = V(x + dx, y + dy, dz), sun = c === '#ffbc06' || c === '#ffc619', leaf = hold.clone().lerp(o, 0.68); kb.add(rod(hold, V(o.x, o.y, o.z - 0.016), 0.004, 0.003, 5), '#388452');
        for (const q of [-1, 1]) kb.add(petal, q > 0 ? '#40935d' : '#83bf44', at(leaf.x + q * 0.026, leaf.y + 0.012, leaf.z, 0, -q * 0.3, q * 0.56, 0.042, 0.014, 0.008));
        const face = new THREE.Matrix4().compose(o, new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(dx * 5 + 0.3, 0.62, dz * 5 + 0.42).normalize()), V(1, 1, 1)), on = (m) => face.clone().multiply(m);      // each head leans out its own way, so the bunch reads from the side, the front and behind
        for (let i = 0; i < 11; i++) { const a = i * 2 * Math.PI / 11 + dx * 12; kb.add(petal, c, on(at(Math.cos(a) * r * 0.57, Math.sin(a) * r * 0.57, 0, 0, 0, a, r * 0.46, r * 0.195, r * 0.117))); } kb.add(petal, sun ? '#813215' : '#ffb012', on(at(0, 0, 0.007, 0, 0, 0, r * 0.382, r * 0.382, 0.011)));
      }
      for (const s of [-1, 1]) km.add(tube([H.clone().add(V(0.01, -0.005, s * 0.045)), V(H.x + 0.07, H.y - 0.035, s * 0.055), V(x - rx(1), y + h * 0.9, s * 0.055)], 0.006, 12, 7), ST); km.add(rod(P(S.headTube[0] + 0.02), V(x - 0.05, y - 0.004, 0), 0.006), ST);
    }
    /* lights: the law after dark */
    const big = S.basket ? 1.9 : 1, lp = S.basket ? P(S.headTube[0] + 0.05).add(V(0.1, 0, 0)) : A_ ? P(apex - 0.1).add(V(0.055, 0, 0)) : S.fork === 'susp' || folding ? H.clone().lerp(P(S.headTube[1]), 0.22).add(V(0.045, 0, 0)) : P(S.headTube[1]).add(V(0.055, 0.02, 0)); kb.add(rod(lp.clone().add(V(-0.03, 0, 0)), lp.clone().add(V(0.012, 0, 0)), 0.017 * big, 0.021 * big, 18), S.basket ? S.accent : '#33383b'); km.add(rod(lp.clone().add(V(S.basket ? -0.09 : -0.045, 0, 0)), lp, 0.006), ST);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.0185 * big, 16, 12), new THREE.MeshBasicMaterial({ color: S.basket ? new THREE.Color().setRGB(5.6, 4.3, 2.4) : '#fff0cc' })); lens.position.copy(lp).x += 0.012; lens.scale.x = 0.5; sg.add(lens); this.lampGlow = glow('#ffe0a0', S.basket ? 0.4 : 0.2, S.basket ? 0.4 : 0.16); this.lampGlow.position.copy(lp).x += 0.04; sg.add(this.lampGlow);
    const tp = A_ ? V(seat.x - 0.1, saddleY - 0.045, 0) : seatPt(saddleY - 0.06).add(V(-0.028, 0, 0)), tl = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 8), new THREE.MeshBasicMaterial({ color: '#ff4a34' })); tl.position.copy(tp); tl.scale.x = 0.6; if (S.frame !== 'truss') { root.add(tl); const g = glow('#ff4a34', 0.14, 0.3); g.position.copy(tp).x -= 0.02; root.add(g); }
    const addM = (p, m, par) => { if (!p.empty) par.add(p.mesh(m)); }; addM(paint, paintM, root); addM(metal, metalM, root); addM(matte, matteM, root); addM(k, paintM, sg); addM(km, metalM, sg); addM(kb, matteM, sg);
    /* wheels */
    const wg = wheelGeometry(S), wm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.2 }), wheel = (c, par) => { const w = new THREE.Mesh(wg, wm); w.castShadow = w.receiveShadow = true; w.position.copy(c); par.add(w); return w; }; this.wheels = [wheel(REAR, root), wheel(FRONT, sg)];
    /* drivetrain */
    const RR = this.RR = S.teeth[0] * TOOTH, RC = S.teeth[1] * TOOTH; this.gear = S.teeth[1] / S.teeth[0];
    const crank = this.crank = new THREE.Group(); crank.position.copy(BB); root.add(crank); const c = new Parts();
    c.add(new THREE.TorusGeometry(RR - 0.005, 0.0055, 6, 48), '#c8ced1', at(0, 0, CHAIN_Z, 0, 0, 0, 1, 1, 0.6)); for (let i = 0; i < S.teeth[0]; i++) { const a = i / S.teeth[0] * 6.2832; c.add(new THREE.BoxGeometry(0.006, 0.005, 0.003), '#b6bdc1', at(Math.cos(a) * (RR + 0.001), Math.sin(a) * (RR + 0.001), CHAIN_Z, 0, 0, a)); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832; c.add(rod(V(0, 0, CHAIN_Z), V(Math.cos(a) * (RR - 0.006), Math.sin(a) * (RR - 0.006), CHAIN_Z), 0.0075, 0.005, 8), '#c8ced1'); }
    c.add(new THREE.CylinderGeometry(0.013, 0.013, 0.17, 14), '#aab2b6', at(0, 0, 0, Math.PI / 2)); for (const s of [1, -1]) { c.add(rod(V(0, 0, s * 0.08), V(s * CRANK, 0, s * 0.086), 0.0135, 0.0105, 12), '#d3d9dc'); c.add(new THREE.SphereGeometry(0.0165, 12, 8), '#d3d9dc', at(0, 0, s * 0.082, 0, 0, 0, 1, 1, 0.6)); c.add(rod(V(s * CRANK, 0, s * 0.082), V(s * CRANK, 0, s * (PEDAL_Z + 0.055)), 0.0055), '#aab2b6'); } crank.add(c.mesh(metalM));
    const pg = new Parts(), PX = 0.056, PZ = 0.058, HI = '#f4f1e6'; for (const x of [-PX, PX]) pg.add(new THREE.BoxGeometry(0.014, 0.026, PZ * 2), HI, at(x, 0, 0)); for (const z of [-PZ, PZ]) pg.add(new THREE.BoxGeometry(PX * 2 + 0.014, 0.026, 0.012), HI, at(0, 0, z)); for (const x of [-0.024, 0.024]) pg.add(new THREE.BoxGeometry(0.011, 0.022, PZ * 2), '#d5d8d2', at(x, 0.001, 0));
    pg.add(new THREE.BoxGeometry(PX * 2, 0.005, PZ * 2), '#3a4448', at(0, 0.004, 0)); pg.add(new THREE.CylinderGeometry(0.0095, 0.0095, PZ * 2, 10), '#8b9499', at(0, -0.002, 0, Math.PI / 2)); for (const x of [-PX - 0.0068, PX + 0.0068]) pg.add(new THREE.BoxGeometry(0.0025, 0.012, 0.07), '#ffae42', at(x, 0, 0));
    const pgeo = pg.geometry(); this.pedals = [1, -1].map((s) => { const m = new THREE.Mesh(pgeo, matteM); m.castShadow = true; root.add(m); return { s, m, pos: V(), pitch: 0 }; });
    const cog = new Parts().add(new THREE.CylinderGeometry(RC, RC, 0.004, 22), '#9aa3a8', at(0, 0, CHAIN_Z, Math.PI / 2)).mesh(metalM); cog.position.copy(REAR); root.add(cog);
    /* chain: one closed loop of links round both sprockets */
    const D = BB.clone().sub(REAR), dl = D.length(), del = Math.atan2(D.y, D.x), ac = Math.acos(-(RR - RC) / dl), p1 = del + ac, p2 = del - ac, pts = [], on = (o, r, a) => V(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r, CHAIN_Z), line = (a, b, n) => { for (let i = 0; i < n; i++) pts.push(a.clone().lerp(b, i / n)); };
    line(on(REAR, RC, p1), on(BB, RR, p1), 30); for (let i = 0; i < 24; i++) pts.push(on(BB, RR, lerp(p1, p2, i / 24))); line(on(BB, RR, p2), on(REAR, RC, p2), 30); for (let i = 0; i < 16; i++) pts.push(on(REAR, RC, lerp(p2, p1 - 2 * Math.PI, i / 16)));
    this.cl = [0]; for (let i = 0; i < pts.length; i++) this.cl.push(this.cl[i] + pts[i].distanceTo(pts[(i + 1) % pts.length])); this.cp = pts; this.cLen = this.cl[pts.length]; this.links = 2 * Math.round(this.cLen / 0.027); const bl = this.cLen / this.links * 1.16;
    const lg = S.belt ? new Parts().add(new THREE.BoxGeometry(bl, 0.0036, 0.0125), '#ffffff').add(new THREE.BoxGeometry(bl * 0.45, 0.0034, 0.0125), '#ffffff', at(0, -0.0028, 0)).geometry() : new Parts().add(new THREE.BoxGeometry(0.0125, 0.0068, 0.0032), '#ffffff', at(0, 0, 0.0028)).add(new THREE.BoxGeometry(0.0125, 0.0068, 0.0032), '#ffffff', at(0, 0, -0.0028)).geometry(); this.chain = new THREE.InstancedMesh(lg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: S.belt ? 0.8 : 0.4, metalness: S.belt ? 0 : 0.75 }), this.links);
    for (let i = 0; i < this.links; i++) this.chain.setColorAt(i, new THREE.Color(S.belt ? (i % 2 ? '#2a2d30' : '#34383b') : i % 2 ? '#8f989d' : '#c9d0d3')); this.chain.frustumCulled = false; root.add(this.chain); this._m = new THREE.Matrix4(); this._P0 = P0; this.update(0, 0, 0);
  }

  update(wheelAngle, crankAngle, steerAngle) {
    const { BB, _P0: O } = this; for (const w of this.wheels) w.rotation.z = -wheelAngle; this.crank.rotation.z = -crankAngle; this.steer.quaternion.setFromAxisAngle(this.AXIS, steerAngle);
    for (const p of this.pedals) {
      const a = -crankAngle + (p.s > 0 ? 0 : Math.PI); p.pitch = -0.07 + 0.14 * Math.sin(a + 0.5); p.m.position.set(BB.x + Math.cos(a) * CRANK, BB.y + Math.sin(a) * CRANK, p.s * PEDAL_Z); p.m.rotation.z = p.pitch;
      p.pos.set(p.m.position.x - Math.sin(p.pitch) * 0.013, p.m.position.y + Math.cos(p.pitch) * 0.013, p.m.position.z);      // the sole sits on the pedal's top face
    }
    for (const g of this.gripPts) { g.pos.copy(g.c).sub(O).applyQuaternion(this.steer.quaternion).add(O); g.quat.copy(this.steer.quaternion).multiply(g.q); }
    let j = 0; const { cl, cp, cLen, links, _m: m } = this, off = ((crankAngle * this.RR) % cLen + cLen) % cLen;
    for (let i = 0; i < links; i++) { const s = (i / links * cLen + off) % cLen; if (s < cl[j]) j = 0; while (cl[j + 1] < s) j++; const a = cp[j], b = cp[(j + 1) % cp.length], t = (s - cl[j]) / (cl[j + 1] - cl[j]); m.makeRotationZ(Math.atan2(b.y - a.y, b.x - a.x)).setPosition(lerp(a.x, b.x, t), lerp(a.y, b.y, t), CHAIN_Z); this.chain.setMatrixAt(i, m); }
    this.chain.instanceMatrix.needsUpdate = true;
  }
}
export { CRANK, PEDAL_Z, GRIP_R };
