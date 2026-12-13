// 一隻塘鵝車手：由 characters/roster.js 嘅參數砌出嚟，再按單車俾嘅握把同腳踏位置自動適配。
import * as THREE from 'three';
import { V, lerp, clamp, smooth, rng, Parts, at, dispose } from '../util.js';
import { Anatomy, surfaceNets, PIVOT, THIGH, SHIN, ANKLE } from './anatomy.js';
import { C, featherMaterial, featherGeo, wingGeometry, tipGeometry, WRIST, FINGERS, bill, footGeometry, thighGeometry, shinGeometry } from './parts.js';
import * as wear from './wear.js';
import { holdShape, drape } from './hold.js';

/* ---------- small verlet ribbon: scarf tails, kerchief tails ---------- */
class Ribbon {
  constructor(mat, anchor, { len, width, phase, n = 15, light = 1 }) {
    Object.assign(this, { n, anchor, seg: len / (n - 1), w: width, phase, light });
    this.p = Array.from({ length: n }, (_, i) => anchor.clone().add(V(-i * this.seg * 0.8, -i * this.seg * 0.5, 0))); this.q = this.p.map((v) => v.clone());
    const nv = this.nv = 4, uv = [], idx = [];
    for (let i = 0; i < n; i++) for (let j = 0; j <= nv; j++) { uv.push(j / nv, i / (n - 1)); if (i < n - 1 && j < nv) { const a = i * (nv + 1) + j; idx.push(a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2); } }
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * (nv + 1) * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, mat); this.mesh.castShadow = true; this.mesh.frustumCulled = false;
  }
  /** push(p): keeps a point outside the body. */
  step(dt, time, speed, anchor, push) {
    const { p, q, n, seg } = this, wind = speed * 5.4 * this.light, d = V(), h = dt / 2;
    for (let s = 0; s < 2 && h > 0; s++) {
      p[0].copy(anchor); q[0].copy(anchor); p[1].copy(anchor).add(V(-seg * 0.95, seg * 0.15, this.phase * 0.012)); q[1].copy(p[1]);
      for (let i = 2; i < n; i++) {
        const k = i / n, ph = time * (5 + speed * 0.85) - i * 0.62 + this.phase * 2.1;
        const ax = -wind, ay = -9 + Math.sin(ph) * (2 + speed * 2) * k + speed * 0.85 * this.light, az = Math.sin(ph * 0.71 + 1) * (1 + speed * 1.3) * k + this.phase * 1.4;
        d.copy(p[i]).sub(q[i]).multiplyScalar(Math.exp(-5 * h)); q[i].copy(p[i]); p[i].add(d); p[i].x += ax * h * h; p[i].y += ay * h * h; p[i].z += az * h * h;
      }
      for (let it = 0; it < 8; it++) {
        for (let i = 2; i < n; i++) { d.copy(p[i]).sub(p[i - 1]); const L = d.length() || 1e-6, e = (L - seg) / L; if (i === 2) p[i].addScaledVector(d, -e); else { p[i].addScaledVector(d, -e * 0.5); p[i - 1].addScaledVector(d, e * 0.5); } }
        if (it % 2) for (let i = 2; i < n; i++) push(p[i]);
      }
    }
    const a = this.g.attributes.position.array, T = V(), S = V();
    for (let i = 0, k = 0; i < n; i++) {
      T.copy(p[Math.min(i + 1, n - 1)]).sub(p[Math.max(i - 1, 0)]).normalize(); const tw = 1.05 + 0.3 * this.phase + 0.35 * Math.sin(time * 3.1 - i * 0.4 + this.phase);
      S.set(0, Math.sin(tw), Math.cos(tw)); S.addScaledVector(T, -S.dot(T)).normalize(); const w = this.w * lerp(0.42, 1, smooth(0, 5, i)) * 0.5;
      for (let j = 0; j <= this.nv; j++, k += 3) { const s = (j / this.nv * 2 - 1) * w; a[k] = p[i].x + S.x * s; a[k + 1] = p[i].y + S.y * s; a[k + 2] = p[i].z + S.z * s; }
    }
    this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals();
  }
}

export class Pelican {
  constructor(spec, tint) {
    this.spec = spec; const A = this.A = new Anatomy(spec.shape), pl = spec.plumage, hd = spec.shape.head, { HEAD, HR, neck, sdf, grad } = A, has = (k) => spec.wear.includes(k);
    const root = this.root = new THREE.Group(); root.scale.setScalar(spec.scale);
    this.sway = new THREE.Group(); this.sway.position.copy(PIVOT); root.add(this.sway);
    const body = this.body = new THREE.Group(); body.position.copy(PIVOT).negate(); this.sway.add(body);
    const X = spec.shape, skinFm = featherMaterial({}, true, X.rim), fm2 = this.fm2 = featherMaterial({ side: THREE.DoubleSide }, false, X.rim);
    const skinMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.48, envMapIntensity: 0.8, side: THREE.DoubleSide });
    const softMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, side: THREE.DoubleSide, emissive: X.lit ? '#ba4105' : '#7a3305', emissiveIntensity: X.lit ? 0.26 : 0.16, envMapIntensity: 0.8 });
    const add = this._add = (g, m, par) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; par.add(o); return o; };

    /* ----- skin ----- */
    const K = { cream: C(pl.cream), belly: C(pl.belly), back: C(pl.back), patch: C(pl.patch), skin: C(pl.skin), blush: C(pl.blush) };
    const neckMid = lerp(1.24, HEAD.y, 0.22);
    const skinColor = (x, y, z, n, o) => {
      o.copy(K.cream); const back = clamp(n.y * 0.55 - n.x * 0.75);
      const up = smooth(neckMid - 0.1, neckMid + 0.12, y); o.lerp(K.back, lerp(back * 0.75, clamp(-n.x) * 0.4, up)); o.lerp(K.belly, clamp(n.x * 0.8 - n.y * 0.5 + 0.1) * 0.9 * (1 - up));   // mantle fades into the neck
      o.lerp(K.patch, 0.5 * smooth(0.16, 0.02, Math.hypot(x - 0.13, (y - 1.3) * 0.8, z)));
      const hx = (x - HEAD.x) / hd, hy = (y - HEAD.y) / hd, az = Math.abs(z) / hd;
      o.lerp(K.skin, 0.85 * smooth(0.085, 0.045, Math.hypot(hx - 0.08, hy + 0.012, (az - 0.085) * 0.8)));
      o.lerp(K.blush, (X.blush || 0.62) * smooth(0.052, 0.012, Math.hypot(hx - 0.03, hy + (X.blush ? 0.062 : 0.072), (az - 0.1) * 0.7)));
    };
    const { pos, idx } = surfaceNets(sdf, A.lo, A.hi, 0.0135);
    const N = pos.length / 3, nor = new Float32Array(N * 3), col = new Float32Array(N * 3), si = new Uint16Array(N * 4), sw = new Float32Array(N * 4), g = V(), c = C(0), BT = [0.12, 0.34, 0.6, 0.88];
    for (let i = 0; i < N; i++) {
      let x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      { const d = sdf(x, y, z); grad(x, y, z, g); const l = g.lengthSq() || 1; x -= g.x * d / l; y -= g.y * d / l; z -= g.z * d / l; }
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; grad(x, y, z, g).normalize(); g.toArray(nor, i * 3); skinColor(x, y, z, g, c); c.toArray(col, i * 3);
      let t = 0, best = 9; if (y > 1.15) for (let k = 0; k <= A.NS; k++) { const d = Math.hypot(x - A.neckS[k][0], y - A.neckS[k][1]); if (d < best) { best = d; t = k / A.NS; } }
      if (y > HEAD.y - 0.06 * hd) t = 1;
      let b = 0; while (b < 4 && t > BT[b]) b++;                    // bones: 0 body, 1..3 neck, 4 head
      const t0 = b === 0 ? 0 : BT[b - 1], t1 = b === 4 ? 1 : BT[b], f = b === 4 ? 0 : smooth(0, 1, (t - t0) / (t1 - t0)); si[i * 4] = b; si[i * 4 + 1] = Math.min(4, b + 1); sw[i * 4] = 1 - f; sw[i * 4 + 1] = f;
    }
    const sg = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', new Float32Array(pos), 3], ['normal', nor, 3], ['color', col, 3], ['skinIndex', si, 4], ['skinWeight', sw, 4]]) sg.setAttribute(k, new THREE.BufferAttribute(a, n)); sg.setIndex(idx);
    const bones = this.bones = [0, 1, 2, 3, 4].map(() => new THREE.Bone()), bp = [V(), ...BT.slice(0, 3).map((t) => neck.getPoint(t)), neck.getPoint(0.93)]; bones.forEach((b, i) => { if (i) { b.position.copy(bp[i]).sub(bp[i - 1]); bones[i - 1].add(b); } });
    const skin = this.skin = new THREE.SkinnedMesh(sg, skinFm); skin.add(bones[0]); skin.castShadow = skin.receiveShadow = true; skin.frustumCulled = false; body.add(skin); skin.updateMatrixWorld(true); skin.bind(new THREE.Skeleton(bones));
    const head = this.head = new THREE.Group(); head.position.copy(HEAD).sub(bp[4]); bones[4].add(head);
    const onBone = (i) => { const o = new THREE.Group(); o.position.copy(bp[i]).negate(); bones[i].add(o); return o; };   // parent for things modelled in body space

    /* ----- contour feathers ----- */
    {
      const R = rng(11), list = [], p = V(), n = V(), flow = V(), X = V(), Y = V(), tn = V(), cell = new Map(), key = (q, i, j, k) => `${Math.floor(q.x / 0.06) + i},${Math.floor(q.y / 0.06) + j},${Math.floor(q.z / 0.06) + k}`, top = 1.24 + 0.13 * spec.shape.neck[1], collar = has('scarf') || has('towel'), pack = has('pack') ? A.surface(V(-0.75, 1.2, 0), V(1, 0, 0)) : null;
      for (let tries = 0; tries < 22000; tries++) {
        const i = Math.floor(R() * N); p.fromArray(pos, i * 3); n.fromArray(nor, i * 3); if (p.y > top || p.y < 0.8 || (collar && p.y > 1.27 - p.x * 0.25) || (pack && p.x < -0.1 && Math.hypot(p.y - pack.y, p.z) < 0.09)) continue;
        const front = smooth(0.12, 0.75, n.x * 0.9 - n.y * 0.25), gap = lerp(0.034, 0.05, front); let ok = true;
        for (let a = -1; a < 2 && ok; a++) for (let b = -1; b < 2 && ok; b++) for (let d = -1; d < 2 && ok; d++) for (const q of cell.get(key(p, a, b, d)) || []) if (q.distanceToSquared(p) < gap * gap) { ok = false; break; }
        if (!ok) continue; const k0 = key(p, 0, 0, 0); (cell.get(k0) || cell.set(k0, []).get(k0)).push(p.clone());
        flow.set(lerp(-0.85, -0.3, front), -0.62, 0); flow.addScaledVector(n, -n.dot(flow)).normalize();
        const hi = smooth(1.12, 1.32, p.y), len = lerp(0.086, 0.062, front) * lerp(1, 0.62, hi) * (0.92 + R() * 0.2), w = lerp(0.06, 0.05, front) * lerp(1, 0.8, hi), tip = p.clone().addScaledVector(flow, len);
        for (let k = 0; k < 2; k++) { const e = sdf(tip.x, tip.y, tip.z) - lerp(0.011, 0.0042, front); grad(tip.x, tip.y, tip.z, tn).normalize(); tip.addScaledVector(tn, -e); }
        X.copy(tip).sub(p).normalize(); Y.crossVectors(n, X).normalize(); const Z = V().crossVectors(X, Y);
        const m = new THREE.Matrix4().makeBasis(X.clone().multiplyScalar(len), Y.clone().multiplyScalar(w), Z.multiplyScalar(len * lerp(0.7, 0.4, front))).setPosition(p.clone().addScaledVector(n, lerp(0.001, -0.0012, front)));
        skinColor(p.x, p.y, p.z, n, c); c.multiplyScalar(lerp(0.99 + R() * 0.09, 1.0 + R() * 0.035, front)); list.push([m, c.clone()]);
      }
      const im = new THREE.InstancedMesh(featherGeo(6, 4, 0.2), fm2, list.length); list.forEach(([m, k], i) => { im.setMatrixAt(i, m); im.setColorAt(i, k); }); im.receiveShadow = true; im.frustumCulled = false; body.add(im);
    }
    { // tail fan
      const parts = new Parts(), f = featherGeo(6, 4, 0.12), m = new THREE.Matrix4(), x0 = -0.14 - 0.265 * spec.shape.girth[0], perky = spec.id === 'mui' ? 0.98 : 0, big = spec.id === 'mui' ? 1.2 : 1.1;
      for (const [n, len, y, q, sp] of [[7, 0.2, 0, 0.9, 0.6], [6, 0.155, 0.016, 0.45, 0.5], [5, 0.11, 0.03, 0.1, 0.4]]) for (let i = 0; i < n; i++) {
        const a = (i / (n - 1) * 2 - 1) * sp, X = V(-Math.cos(a), -0.34 + perky - Math.abs(a) * 0.14, Math.sin(a)).normalize(), Z = V(-0.34, 1, Math.sin(a) * 0.3).normalize(), Y = V().crossVectors(Z, X).normalize(); Z.crossVectors(X, Y);
        parts.add(f, K.cream.clone().lerp(K.back, q), m.makeBasis(X.multiplyScalar(len * big), Y.multiplyScalar(0.082), Z.multiplyScalar(0.1)).setPosition(x0, 1.045 + y - Math.abs(a) * 0.012, Math.sin(a) * 0.05));
      }
      this.tail = parts.mesh(fm2); body.add(this.tail);
    }

    /* ----- bill, eyes ----- */
    const bg = bill(spec.shape, spec.bill), bl = this.bill = new THREE.Group(); bl.position.set(0.108 * hd, -0.016 * hd, 0); bl.rotation.z = -(X.droop ?? 0.27); head.add(bl);
    add(bg.upper, skinMat, bl); const jaw = this.jaw = new THREE.Group(); jaw.position.set(-0.02, -0.012, 0); bl.add(jaw); add(bg.lower, skinMat, jaw); this.pouch = add(bg.pouch, softMat, jaw);
    const dark = new THREE.MeshStandardMaterial({ color: X.sclera ? '#120f1f' : '#2a1710', roughness: 0.12, envMapIntensity: 1.1 }), iris = new THREE.MeshStandardMaterial({ color: '#7a4020', roughness: 0.3 }), hi = new THREE.MeshBasicMaterial({ color: '#fffaf0' }), white = new THREE.MeshStandardMaterial({ color: '#fffdf6', roughness: 0.22 }), ringM = new THREE.MeshStandardMaterial({ color: K.skin.clone().lerp(C(spec.bill.mid), 0.55), roughness: 0.6 });
    const lidMat = featherMaterial({ side: THREE.DoubleSide }), eyes = []; this.lids = [];
    for (const s of [-1, 1]) {
      const dir = V(0.6, -0.11, s).normalize(), q = HEAD.clone(), en = V(); for (let k = 0; k < 30; k++) q.addScaledVector(dir, -sdf(q.x, q.y, q.z) * 0.8);
      grad(q.x, q.y, q.z, en).normalize(); en.y *= 0.4; en.normalize();
      const f = new THREE.Group(), e = spec.shape.eye; f.position.copy(q).sub(HEAD).addScaledVector(en, -0.0055); f.lookAt(en.clone().add(f.position)); f.scale.setScalar(e); head.add(f); eyes.push(f);
      const ring = add(new THREE.TorusGeometry(0.0315, 0.0046, 8, 28), ringM, f); ring.position.z = 0.0055; ring.scale.z = 0.7;
      add(new THREE.SphereGeometry(0.031, 24, 18), spec.shape.sclera ? white : iris, f).scale.z = 0.62; const pup = add(new THREE.SphereGeometry(X.pupil || (X.sclera ? 0.0165 : 0.0262), 24, 18), dark, f); pup.scale.z = 0.62; pup.position.set(0.002 * s, 0, 0.0055);
      if (spec.shape.sclera) { const ir = add(new THREE.SphereGeometry(0.0233, 32, 22), iris, f); ir.scale.z = 0.62; ir.position.set(s * 0.003, -0.0005, 0.0062); pup.position.set(s * 0.0034, -0.0005, 0.012); }
      for (const [r, x, y, z] of (spec.shape.sclera ? [[0.006, -0.002, 0.0085, 0.0234], [0.0027, 0.014, -0.0045, 0.0226]] : [[0.0078, 0.0095, 0.0115, 0.0185], [0.0036, -0.009, -0.0095, 0.0195]])) { const h = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), hi); h.position.set(x * s, y, z); h.scale.z = 0.5; f.add(h); }
      const lg = new THREE.SphereGeometry(0.0335, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2); lg.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: lg.attributes.position.count }, () => K.skin.toArray()).flat(), 3));
      const lid = add(lg, lidMat, f); lid.scale.z = 0.72; lid.castShadow = false; this.lids.push(lid);
      if (has('lashes')) { const p = new Parts(); for (let i = 0; i < 4; i++) { const a = 1.2 + i * 0.36, x = -s * -Math.cos(a), o = V(x * 0.031, Math.sin(a) * 0.031, 0.011), d = V(x * 0.75, Math.sin(a) * 0.7, 0.5).normalize(); p.add(new THREE.ConeGeometry(0.0026, 0.026, 6), '#2a1710', new THREE.Matrix4().compose(o.addScaledVector(d, 0.011), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), V(1, 1, 1))); } f.add(p.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }))); }
    }
    const plumes = (rows) => { const parts = new Parts(), f = featherGeo(5, 3, 0.2), m = new THREE.Matrix4(); for (const [o, X, Z, len, wid, colr] of rows) { X.normalize(); const Y = V().crossVectors(Z, X).normalize(); Z.crossVectors(X, Y); parts.add(f, colr, m.makeBasis(X.multiplyScalar(len), Y.multiplyScalar(wid), Z.multiplyScalar(len * 0.6)).setPosition(o)); } return parts.mesh(fm2); };
    if (!has('kerchief')) { // nape crest
      const big = has('tuft') ? 1.35 : 1, rows = [];
      for (let i = 0; i < 7; i++) { const a = (i / 6 * 2 - 1) * 0.6, u = has('tuft') ? 0.75 : 0; rows.push([V(-0.122 * Math.cos(a) * hd, (0.018 - 0.012 * (i % 2)) * hd - u * 0.1, Math.sin(a) * 0.1 * hd), V(-0.75, -0.55 + u * 0.45 - 0.12 * (i % 2), Math.sin(a) * 0.5), V(-0.7, 0.75, Math.sin(a) * 0.6), (0.085 + 0.015 * (i % 2)) * big, 0.036 * big, K.cream.clone().lerp(K.back, 0.2)]); }
      head.add(plumes(rows));
    }
    if (has('tuft')) { // fledgling down bursting out from under the helmet: forelock and cheeks
      const rows = []; for (let i = 0; i < 5; i++) { const a = (i / 4 * 2 - 1); rows.push([V(0.128 * hd, 0.066 * hd, a * 0.035 * hd), V(0.45, 0.75 - 0.25 * Math.abs(a), a * 0.6), V(-0.8, 0.4, 0), 0.062 + 0.012 * (i % 2), 0.026, K.belly]); }
      for (let i = 0; i < 9; i++) { const a = (i / 8 * 2 - 1); rows.push([V((-0.1 + 0.03 * a * a) * hd, (-0.075 - 0.02 * (i % 2)) * hd, a * 0.085 * hd), V(-0.8, -0.16 - 0.3 * (i % 2), a * 0.8), V(-0.4, 0.8, a * 0.5), 0.08 + 0.016 * (i % 3), 0.042, K.cream.clone().lerp(K.belly, 0.6)]); }
      head.add(plumes(rows));
    }
    if (has('brows')) { const rows = [], W = C('#f4f1ea'); for (const f of eyes) { f.updateMatrix(); const s = Math.sign(f.position.z); for (let i = 0; i < 5; i++) { const o = V(s * (0.03 - i * 0.015), 0.05 + 0.004 * Math.sin(i), 0.012).applyMatrix4(f.matrix); rows.push([o, V(-0.85, 0.22 - i * 0.09, s * 0.42), V(0.1, 0.5, s), 0.06 + 0.006 * (i % 2), 0.024, W]); } } head.add(plumes(rows)); }

    this._dress = { has, onBone, eyes, hd, neck }; this.dress(tint);
    /* ----- legs ----- */
    const tg = thighGeometry(spec.shape.thigh, pl), shg = shinGeometry(spec.bill), ftg = footGeometry(spec.bill), legMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide, envMapIntensity: 0.7 });
    this.legs = [1, -1].map((s) => ({ s, hip: V(A.hip.x, A.hip.y, s * A.hip.z), thigh: add(tg, fm2, root), shin: add(shg, legMat, root), foot: add(ftg, legMat, root), knee: V() }));
    this.wings = []; this.lean = 0;
    this.look = V(); this.lookT = V(); this.nextLook = 1.5; this.nextBlink = 2; this.blink = 0; this.nextGape = 5; this.gape = 0; this.R = rng(77);
    this._v = Array.from({ length: 8 }, () => V()); this._m = new THREE.Matrix4(); this._inv = new THREE.Matrix4(); this._bi = new THREE.Matrix4();
  }

  /** Hat, neckwear and kit. tint = { hat, wrap } from the colour palette; leave it out for the character's own colours. */
  dress(tint = {}) {
    for (const o of this.kit || []) { o.parent?.remove(o); dispose(o); }
    const { spec, A, head, body, _add: add } = this, { has, onBone, eyes, hd, neck } = this._dress, { HEAD } = A, kit = this.kit = [], put = (par, o) => { par.add(o); kit.push(o); return o; }, hat = tint.hat || spec.tint.hat, wrap = tint.wrap || spec.tint.wrap, lo = (h) => C(h).multiplyScalar(0.7);
    this.ribbons = [];
    if (has('cap')) put(head, wear.cap(A, hd, hat, spec.tape));
    if (has('helmet')) { put(head, wear.helmet(A, hd, hat)); const g2 = wear.chinStrap(A, hd, wrap).mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })); g2.position.copy(HEAD).negate(); put(head, g2); }
    if (has('flatcap')) put(head, wear.flatcap(A, hd, hat));
    if (has('glasses')) put(head, wear.glasses(A, eyes, hd));
    if (has('shades')) put(head, wear.shades(A, hd)); if (has('pack')) { const b = wear.backpack(A, spec.color); this.hull = b.userData.hull; put(body, b); }
    if (has('camera')) put(body, wear.camera(A, wrap));
    if (has('kerchief')) { const k = wear.kerchief(A, hd, hat); put(head, k); const mat = wear.tailMaterial('kerchief', hat); for (const [len, ph] of [[0.25, 1], [0.2, -1]]) this.ribbons.push({ r: new Ribbon(mat, V(), { len, width: 0.07, phase: ph, n: 9, light: 0.9 }), par: head, at: k.userData.knot }); }
    if (has('scarf')) {
      const o = onBone(1), kp = neck.getPoint(0.3), kt = neck.getTangent(0.3), knot = kp.clone().add(V(-kt.y, kt.x, 0).multiplyScalar(A.neckR(0.3) + 0.012)).add(V(0, 0, 0.03)); put(o, wear.wrapCloth(A, { t0: 0.215, t1: 0.325, hi: wrap, lo: lo(wrap), stripe: spec.stripe }));
      const km = add(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshStandardMaterial({ color: wrap, roughness: 0.86 }), o); km.position.copy(knot); km.scale.set(0.021, 0.028, 0.026);
      const mat = wear.tailMaterial('scarf', wrap, spec.stripe); for (const [len, width, phase] of (spec.tails || [[0.64, 0.125, 1], [0.5, 0.115, -1]])) this.ribbons.push({ r: new Ribbon(mat, knot, { len, width, phase }), par: o, at: knot });
    }
    if (has('towel')) { put(onBone(1), wear.wrapCloth(A, { t0: 0.17, t1: 0.3, hi: '#fbf8ef', lo: '#cfc8b8', rib: 150, thick: 1.5, stripe: wrap })); put(body, wear.towelEnds(A, wrap)); }
    this.ribbons.forEach(({ r }) => { r.mesh.userData.sim = true; put(this.root, r.mesh); });
    if (this.lastBike) this.settle();
  }
  settle() { this.ribbons.forEach(({ r }) => { r.p.forEach((p, i) => { p.set(-0.3 - i * r.seg, 1.4, 0); r.q[i].copy(p); }); }); }

  /** Shoulder position in bike space for a given saddle point and torso lean. Used by the bike to place its bars. */
  static shoulderAt(spec, A, seat, lean) { const r = A.shoulder.clone().sub(PIVOT).applyAxisAngle(V(0, 0, 1), -lean).multiplyScalar(spec.scale); return r.add(seat); }

  /** Sit on a bike: bike.seat, bike.lean, bike.gripPts (rest pose) decide where the bird is and how long its wings reach. */
  fit(bike) {
    this.lean = bike.lean; const k = this.spec.scale; this.root.position.copy(bike.seat).addScaledVector(PIVOT, -k);
    for (const w of this.wings) { w.w.geometry.dispose(); w.f.geometry.dispose(); this.root.remove(w.w, w.f); }
    const kind = bike.gripKind, wr = WRIST[kind], mirror = new THREE.Matrix4().makeScale(1, 1, -1), a = V(), b = V(), mirX = new THREE.Matrix4().makeScale(-1, 1, 1);
    const g = bike.gripPts[0]; a.copy(Pelican.shoulderAt(this.spec, this.A, bike.seat, this.lean)); b.copy(wr).multiplyScalar(k).applyQuaternion(g.q).add(g.c); this.L = a.distanceTo(b) / k;
    const id = `${bike.S.id}/${kind}`, shape = (this.holds ||= {})[id] ||= Object.assign(holdShape(g, kind, k), { fingers: FINGERS[bike.fingers || kind] });      // same rider and bike = same hold, so a repaint does not measure it again
    const wg = wingGeometry(this.L, this.spec.plumage), tg = tipGeometry(kind, shape, this.spec.plumage, k);
    if (kind === 'along') { // the blade's own feathers near the wrist hang outside the bar too, with room for the sway of the shoulders and the steering
      const X = b.clone().sub(a).normalize(), Y = V(0, 1, 0).addScaledVector(X, -X.y).normalize(), M = new THREE.Matrix4().makeBasis(X, Y, V().crossVectors(X, Y)).scale(V(k, k, k)).setPosition(a), F = new THREE.Matrix4().compose(g.c, g.q, V(k, k, k)).invert().multiply(M); drape(wg, shape, 0.0065, { to: F, back: F.clone().invert(), inner: 0.03 });
    }
    const mir = (geo, m) => new Parts().add(geo, null, m).geometry();
    this.wings = [1, -1].map((s) => ({ s, wr: V(wr.x * s, wr.y, wr.z), w: this._add(s > 0 ? wg : mir(wg, mirror), this.fm2, this.root), f: this._add(s > 0 ? tg : mir(tg, mirX), this.fm2, this.root), shoulder: V(this.A.shoulder.x, this.A.shoulder.y, s * this.A.shoulder.z) }));
    this.lastBike = bike; this.settle();
  }

  /** s: { dt, time, crank, speed, pedals:[{pos,pitch}x2], grips:[{pos,quat}x2], view, poi } – pedals and grips in bike space. */
  update(s) {
    const { dt, time, crank, speed } = s, [a, b, c, d, e, X, Y, Z] = this._v, eff = clamp(speed / 5, 0.25, 1.3), K = this.spec.scale, lean = this.lean;
    const local = (p, o) => o.copy(p).sub(this.root.position).divideScalar(K);
    this.sway.position.copy(PIVOT).add(a.set(0.004 * Math.cos(crank * 2), 0.0065 * Math.sin(crank * 2 + 0.6) * eff, 0.009 * Math.sin(crank) * eff));
    this.sway.rotation.set(0.045 * Math.sin(crank) * eff, 0.032 * Math.cos(crank) * eff, -lean - 0.012 * eff + 0.01 * Math.sin(crank * 2)); this.tail.rotation.y = 0.03 * Math.sin(crank + 0.8);
    /* gaze */
    if ((this.nextLook -= dt) < 0) {
      const r = this.R; this.nextLook = 1.6 + r() * 2.8; const k = r();
      if (s.poi && k < 0.75) this.lookT.set(0.08 * (r() - 0.5), s.view === 'side' ? 0.28 + r() * 0.25 : 0.5 + r() * 0.35, 0.2 * r());           // toward the landmark on the left
      else if (s.view === 'front') this.lookT.set(0.1 * (r() - 0.5), 0.42 + r() * 0.3, 0.1 * (r() - 0.3));   // three-quarter face: the long bill never points straight down the lens
      else if (k < 0.34) this.lookT.set(0, (r() - 0.5) * 0.16, (r() - 0.5) * 0.12);
      else if (s.view === 'rear' && k < 0.86) this.lookT.set(0.08 * (r() - 0.5), -(0.55 + r() * 0.4), 0.08 * r());
      else if (k < 0.72) this.lookT.set(0.1 * (r() - 0.5), -(0.25 + r() * 0.35), 0.1 * r());
      else this.lookT.set(0.1 * (r() - 0.5), 0.2 + r() * 0.3, 0.16 * r());
    }
    const L = this.look, B = this.bones, bob = Math.sin(crank * 2 - 0.5) * eff; L.lerp(this.lookT, 1 - Math.exp(-3.4 * dt));
    B[1].rotation.set(-0.03 * Math.sin(crank) * eff, L.y * 0.1, 0.02 * bob + lean * 0.22); B[2].rotation.set(-0.02 * Math.sin(crank) * eff, L.y * 0.2, -0.05 * bob + L.z * 0.2 + lean * 0.22);
    B[3].rotation.set(L.x * 0.4, L.y * 0.25, 0.045 * bob + L.z * 0.3 + lean * 0.22); B[4].rotation.set(L.x * 0.6, L.y * 0.45, 0.02 + 0.02 * bob + L.z * 0.5 + lean * 0.3);
    /* face */
    if ((this.nextBlink -= dt) < 0) { this.nextBlink = 1.8 + this.R() * 3.2; this.blink = 1; } this.blink = Math.max(0, this.blink - dt * 5.5);
    const lid = Math.sin(Math.PI * this.blink); this.lids.forEach((l) => { l.visible = lid > 0.02; l.rotation.x = lerp(-0.5, 1.5, lid); });
    if ((this.nextGape -= dt) < 0) { this.nextGape = 5 + this.R() * 6; this.gape = 1; } this.gape = Math.max(0, this.gape - dt * 0.8);
    this.jaw.rotation.z = 0.006 - 0.14 * Math.sin(Math.PI * this.gape) ** 2; const ps = Math.sin(crank * 2 - 1.3) * eff; this.pouch.scale.set(1, 1 + 0.06 * ps, 1 - 0.025 * ps); this.pouch.rotation.x = 0.07 * Math.sin(crank - 0.9) * eff;

    this.root.updateMatrixWorld(true);
    const inv = this._inv.copy(this.root.matrixWorld).invert(), toRoot = (o, v) => v.applyMatrix4(o.matrixWorld).applyMatrix4(inv);
    /* wings: the tip is pinned to the grip, the blade spans shoulder to wrist */
    this.wings.forEach((w, i) => {
      const g = s.grips[i]; toRoot(this.body, a.copy(w.shoulder)); local(g.pos, w.f.position); w.f.quaternion.copy(g.quat);
      b.copy(w.wr).applyQuaternion(g.quat).add(w.f.position); X.copy(b).sub(a); const len = X.length(); X.divideScalar(len); w.stretch = len / this.L;
      Y.set(0, 1, 0).addScaledVector(X, -X.y).normalize(); Z.crossVectors(X, Y); w.w.matrixAutoUpdate = false; w.w.matrix.makeBasis(X.multiplyScalar(len / this.L), Y, Z).setPosition(a);
    });
    /* legs: analytic two-bone IK, sole locked to the pedal */
    this.legs.forEach((l, i) => {
      const p = s.pedals[i]; local(p.pos, l.foot.position); l.foot.rotation.set(0, l.s * -0.06, p.pitch); l.foot.updateMatrix(); a.copy(ANKLE).applyMatrix4(l.foot.matrix); toRoot(this.body, b.copy(l.hip));
      c.copy(a).sub(b); let D = c.length(); l.reach = D / (THIGH + SHIN); c.divideScalar(D); D = Math.min(D, THIGH + SHIN - 1e-4);
      const k = (THIGH * THIGH - SHIN * SHIN + D * D) / (2 * D), h = Math.sqrt(Math.max(0, THIGH * THIGH - k * k)); d.set(1, 0.12, l.s * this.spec.shape.knee); d.addScaledVector(c, -d.dot(c)).normalize(); e.copy(b).addScaledVector(c, k).addScaledVector(d, h); l.knee.copy(e);
      const bone = (o, from, to) => { Y.copy(from).sub(to).normalize(); X.copy(d).addScaledVector(Y, -d.dot(Y)).normalize(); Z.crossVectors(X, Y); o.matrixAutoUpdate = false; o.matrix.makeBasis(X, Y, Z).setPosition(from); };
      bone(l.thigh, b, e); bone(l.shin, e, a);
    });
    /* cloth */
    if (this.ribbons.length) {
      const bm = this._m.copy(inv).multiply(this.body.matrixWorld), bi = this._bi.copy(bm).invert(), A = this.A, q = X, n = Y;
      const push = (p) => { q.copy(p).applyMatrix4(bi); const D = A.sdf(q.x, q.y, q.z) - 0.03; if (D < 0) { A.grad(q.x, q.y, q.z, n).normalize(); p.copy(q.addScaledVector(n, -D)).applyMatrix4(bm); } if (this.hull) { q.copy(p).applyMatrix4(bi); n.copy(q).sub(this.hull.c); const l = n.length(); if (l < this.hull.r) p.copy(q.copy(this.hull.c).addScaledVector(n, this.hull.r / l)).applyMatrix4(bm); } };
      for (const { r, par, at: k } of this.ribbons) r.step(dt, time, speed, toRoot(par, Z.copy(k)), push);
    }
  }
}
export { PIVOT };
