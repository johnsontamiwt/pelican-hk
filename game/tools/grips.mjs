// 量度翼尖（同翼面）離真握把表面幾遠，負數 = 穿入。羽片按三角形加密取樣（每格唔多過 1.6 mm），唔係淨計頂點。
// 握把形狀由 bikes/frames.js 俾：膠把、皮把係有頭有尾嘅圓柱連箍環；公路煞把係沿曲線收細嘅喉管，連埋佢坐住嗰段彎把。握把以外嘅金屬車把（bar）同煞把都唔可以穿過，但掂到佢哋唔當係握住。
// 喺影樓頁入面行：page.evaluate(grips, { move, q, steers })。move（米）會將成個翼尖沿「握把中線 → 手腕」方向推入（負）或者拉走（正），用嚟證明測試捉得到錯。
export function grips({ move = 0, q = [...Array(24).keys()], steers = [-0.065, 0, 0.065], only = null, trace = false } = {}) {
  const { THREE, ROSTER, BIKES } = STUDIO, V3 = THREE.Vector3, out = [], p = new V3(), e = new V3(), STEP = 0.0016;
  /** Signed distance to one part: a run of rings {c, r} with flat ends, or a ball. */
  const dist = (s, x) => { if (s.ball) return x.distanceTo(s.ball) - s.r; const R = s.rings; let best = 1e9, d = 1e9;
    for (let i = 0; i < R.length - 1; i++) { const a = R[i], b = R[i + 1], g = a.dir, L = a.len; e.copy(x).sub(a.c); const t = e.dot(g), u = Math.min(L, Math.max(0, t)), side = Math.hypot(e.x - g.x * t, e.y - g.y * t, e.z - g.z * t), far = Math.hypot(side, t - u); if (far >= best) continue; best = far; const rad = a.r + (b.r - a.r) * u / L, cap = i === 0 && t < L / 2 ? -t : i === R.length - 2 && t >= L / 2 ? t - L : -1e9; d = cap > 0 ? Math.hypot(cap, Math.max(0, side - rad)) : Math.max(far - rad, cap); }
    return d; };
  const prep = (list) => { for (const s of list) if (s.rings) s.rings.forEach((a, i, R) => { if (i < R.length - 1) { a.dir = R[i + 1].c.clone().sub(a.c); a.len = a.dir.length(); a.dir.divideScalar(a.len); } }); return list; }, union = (list, x) => { let d = 1e9; for (const s of list) d = Math.min(d, dist(s, x)); return d; };
  const samples = (mesh, M, near, far, hit) => { const P = mesh.geometry.attributes.position, I = mesh.geometry.index.array, W = new Float32Array(P.count * 3), N = new Uint8Array(P.count); for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(M).toArray(W, i * 3); N[i] = near(p) ? 1 : 0; }
    for (let i = 0; i < I.length; i += 3) { if (!N[I[i]] && !N[I[i + 1]] && !N[I[i + 2]]) continue; const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], L = (a, b) => Math.hypot(W[a] - W[b], W[a + 1] - W[b + 1], W[a + 2] - W[b + 2]), long = Math.max(L(a, b), L(b, c), L(c, a)); if (far(p.set((W[a] + W[b] + W[c]) / 3, (W[a + 1] + W[b + 1] + W[c + 1]) / 3, (W[a + 2] + W[b + 2] + W[c + 2]) / 3)) > long + 0.003) continue;       // whole triangle is clear of the part
      const k = Math.min(30, Math.max(1, Math.ceil(long / STEP))); for (let u = 0; u <= k; u++) for (let v = 0; v <= k - u; v++) { const s = u / k, t = v / k, r = 1 - s - t; hit(p.set(W[a] * r + W[b] * s + W[c] * t, W[a + 1] * r + W[b + 1] * s + W[c + 1] * t, W[a + 2] * r + W[b + 2] * s + W[c + 2] * t)); } } };
  for (const r of ROSTER) for (const k of BIKES) {
    if (only && !only.includes(r.id + '+' + k.id)) continue; STUDIO.build(r.id, k.id); const seen = [null, null], row = { rider: r.id, bike: k.id, poses: 0, sides: [0, 1].map(() => ({ deep: 0, tip: 0, wing: 0, lever: 0, gap: 0, spots: 99, at: null })) };
    for (const i of q) for (const steer of steers) { STUDIO.pose(i / 24 * Math.PI * 2, { steer, sec: row.poses ? 0.02 : 0.4 }); const { bird, bike } = STUDIO; bike.root.updateMatrixWorld(true); bird.root.updateMatrixWorld(true); row.poses++; const toBar = bike.steerInner.matrixWorld.clone().invert();
      bird.wings.forEach((w, s) => { const g = bike.gripPts[s], S = row.sides[s], grip = prep(g.solid), held = grip.filter((s) => !s.bar), lever = prep(g.lever || []), near = (x) => x.distanceTo(g.c) < 0.13, all = [...grip, ...lever], M = toBar.clone().multiply(w.f.matrixWorld);
        if (move) { const ax = new V3(0, 0, 1).applyQuaternion(g.q), out = w.wr.clone().applyQuaternion(g.q); if (bike.gripKind === 'along') out.addScaledVector(ax, -out.dot(ax)); M.premultiply(new THREE.Matrix4().setPosition(out.normalize().multiplyScalar(move))); }
        // The tip is rigid: measure it again only when it has really moved against the grip (more than 0.01 mm), so a tip that drifts with the crank or the steering is still caught.
        const was = seen[s]; if (!was || M.elements.some((e, i) => Math.abs(e - was.M.elements[i]) > 1e-5)) { let tip = 0, blade = 0, gap = 9, at = null; const touch = [], spots = []; row.measured = (row.measured || 0) + 1;
          samples(w.f, M, near, (x) => union(all, x), (x) => { const c = union(held, x), d = union(grip, x); if (trace && d < -0.001) (row.hits ||= []).push([s, ...x.clone().sub(g.c).toArray().map((z) => +(z * 1000).toFixed(1)), +(d * 1000).toFixed(2)]); if (-d > tip) { tip = -d; at = x.clone().sub(g.c).toArray().map((z) => +(z * 1000).toFixed(1)); } if (Math.abs(c) < Math.abs(gap)) gap = c; if (Math.abs(c) <= 0.001) touch.push([x.x, x.y, x.z]); if (lever.length) blade = Math.max(blade, -union(lever, x)); });
          const cell = new Map(), key = (t) => t.map((x) => Math.floor(x / STEP)).join(); touch.forEach((t, j) => { const k = key(t); (cell.get(k) || cell.set(k, []).get(k)).push(j); });
          for (const start of cell.keys()) { if (!cell.get(start).length) continue; let n = 0; const todo = [start]; while (todo.length) { const k = todo.pop(), l = cell.get(k); if (!l?.length) continue; n += l.length; cell.set(k, []); const [a, b, c] = k.split(',').map(Number); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let m = -1; m < 2; m++) todo.push([a + i, b + j, c + m].join()); } if (n >= 6) spots.push(n); }        // separate = patches with bare bar between them, wider than the sampling step in every direction
          seen[s] = { M, tip, blade, gap, at, spots: spots.length }; }
        const { tip, blade, gap, at, spots } = seen[s]; let wing = 0; samples(w.w, toBar.clone().multiply(w.w.matrixWorld), near, (x) => union(all, x), (x) => { wing = Math.max(wing, -union(all, x)); });
        if (Math.max(tip, wing, blade) > S.deep) { S.deep = Math.max(tip, wing, blade); S.at = at; } S.tip = Math.max(S.tip, tip); S.wing = Math.max(S.wing, wing); S.lever = Math.max(S.lever, blade); if (Math.abs(gap) > Math.abs(S.gap)) S.gap = gap; S.spots = Math.min(S.spots, spots); }); }
    out.push(row);
  }
  return out;
}
/** Millimetres. pass = overlap with the hard surface no deeper than 1 mm, and at least two separate touches within ±1 mm, on that side. */
export function summary(list) {
  const mm = (x) => +(x * 1000).toFixed(3), side = (s) => ({ deep: mm(s.deep), tip: mm(s.tip), wing: mm(s.wing), lever: mm(s.lever), gap: mm(s.gap), spots: s.spots, at: s.at, pass: s.deep <= 0.001 && s.spots >= 2 }), rows = list.map((r) => { const right = side(r.sides[0]), left = side(r.sides[1]); return { rider: r.rider, bike: r.bike, poses: r.poses, right, left, pass: right.pass && left.pass }; });
  return { rows, poses: rows.reduce((a, r) => a + r.poses, 0), deep: Math.max(...rows.flatMap((r) => [r.right.deep, r.left.deep])), spots: Math.min(...rows.flatMap((r) => [r.right.spots, r.left.spots])) };
}
