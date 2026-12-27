// 大埔 • 春早。沿着林村嘅榕蔭，過墟市、山寺同花園，一路踩到吐露港。
// 縮景取意。橙、寶牒、蓮座同旋梯都用立體造型，店名全屬虛構。
import { Ground, mistBanks, uvQuad, THREE, V, at, rng, clamp, text } from './deps.js';
import { row, bladeSign } from './row.js';
import * as P from './props.js';
import { TONES } from '../atmos.js';
import { range, sampan, shoreMats, flock, egret } from './shore.js';
import { quay, block, streetPaint, Fleet, planter, globeLamp, crowd, bench, Pals, angler, sub, pick, bell, peak, rough, cumulus, knoll, yacht, boat } from './island.js';
import { stall, harbour, stage, pavilion, boulder } from './kowloon.js';
import { crate, pushbike, pot } from './village.js';
import { car, awning, parasol, cafeTable } from './trip.js';
import { massif, hall } from './ntwest.js';

const { box, cyl, ball, tube, rod, surface, taperTube } = P;
const TAU = 2 * Math.PI, PORT = [288, 476], LEAF = ['#448142', '#77a942', '#559c45', '#97bb50'];
const PINK = ['#ec7b97', '#ffcfcc', '#f4a1ab', '#c75578'], TINTS = ['#f0e2c8', '#e0eadb', '#f4dcce', '#d4e4ed'];
const SHOPS = [
  ['榕喙冰室', '奶茶', 'cafe', '#22746b', '#fff5cb'], ['飛羽單車', '租車', 'shelf', '#eea431', '#592b1e'],
  ['小鷺花舍', '花束', 'window', '#b3425b', '#fff5dc'], ['翼記豆品', '豆腐花', 'cafe', '#fceaca', '#914329'],
  ['鵝仔洋服', '度身', 'hang', '#2d6690', '#fff3c4'], ['雙翅菓欄', '鮮果', 'bins', '#a53422', '#fff0a8'],
].map(([name, sub, kind, sign, ink], i) => ({ name, sub, kind, sign, ink, wall: TINTS[i % 4], goods: ['#5ca660', '#ffc555', '#ea6961', '#e1dac0'] }));

export function buildTaiPo() {
  const shore = shoreMats(), K = bench({ shops: SHOPS, blades: SHOPS.map(({ name, sign, ink }) => [name.slice(2), sign, ink]), lit: 0.12, mats: shore.mats });
  const { S, F, front } = K;
  const plates = [S.plate('林村', 'LAM TSUEN'), S.plate('寶鄉街', 'PO HEUNG STREET'), S.plate('洞梓', 'TUNG TSZ'), S.plate('大埔海濱公園', 'TAI PO WATERFRONT PARK'), S.plate('吐露港', 'TOLO HARBOUR')];
  const banyan = S.board('林村許願樹', '', '#84261d', '#ffe497', { w: 540, h: 108, serif: true });
  const wishes = ['平安', '如意', '健康', '順景'].map((s, i) => S.face(72, 178, ['#f62916', '#bd1a15', '#e41f26', '#ff4424'][i], '#ffdc72', (g, w, h, ink) => {
    text(g, s, w / 2, 61, 43, ink, { vertical: true, weight: 900 });
    g.fillStyle = ink; for (const y of [25, h - 25]) { g.beginPath(); g.arc(w / 2, y, 6, 0, TAU); g.fill(); }
  }, 2));
  const market = S.face(790, 148, '#135f65', '#fff5d1', (g, w, h, ink) => {
    text(g, '大 埔 墟 街 市', w / 2, 57, 75, ink, { weight: 800 });
    text(g, 'T A I   P O   H U I    M A R K E T', w / 2, 116, 26, ink);
  });
  const stalls = ['鮮魚', '時菜', '生果', '鮮花'].map((s, i) => S.board(s, '', ['#267686', '#397c40', '#bf4423', '#a84772'][i], '#fff8dc', { w: 244, h: 90 }));
  const { mats, st } = K.done(), fleet = new Fleet(st), R = rng(1123);
  const signs = (f, Q, w) => bladeSign(f, 'sign', pick(Q, S.blades), 0.95, 2.65, (Q() - 0.5) * (w - 1.4), 5.8, 1.22);
  row(st, { zf: -10, dir: 1, gaps: [[0, 95], [126, 174], [199, 480]], shops: front, facades: F, plan: ['tong', 'grid', 'tong'], tints: TINTS, seed: 721, tiles: [1, 2], signs, awn: ['#347766', '#d65432', '#268990'] });
  row(st, { zf: 11, dir: -1, gaps: [[0, 95], [211, 480]], shops: front, facades: F, plan: ['estate', 'grid', 'tong'], tints: TINTS, seed: 503, tiles: [1, 3], signs });

  lamTsuen(st, R, banyan, wishes);
  hui(st, R, F, market, stalls);
  tungTsz(st, R);
  park(st, R);
  tolo(st, R, fleet, F);

  for (let s = 5; s < 480; s += 12) {
    if (s < 95 || s > 211) P.tree(st.frame(s, 0, 8.6), s, { h: 5.7, r: 2.7, leaf: s % 36 === 5 ? PINK : LEAF });
    if (s % 24 === 5) P.lampPost(st.frame(s + 5, 0, 6.7, Math.PI), { h: 5.6, color: '#658682' });
    if ([58, 150, 240, 330, 424].some(x => Math.abs(x - s) < 13)) continue;
    if (s > 288) globeLamp(st.frame(s, 0, -9.8), 3.4, '#356457');
    else if (s % 24 === 5) P.lampPost(st.frame(s, 0, -6.1), { h: 5.6, color: '#76908a' });
    else if (s % 36 === 17) P.bin(st.frame(s, 0, -6.1));
    else P.hydrant(st.frame(s, 0, -6.1));
  }
  [19, 115, 213, 308, 398].forEach((s, i) => P.nameplate(st.frame(s, 0, -6), plates[i], 2.2));
  crowd(st, R, 0, 480, 24, 7.7, 1.5); // 企喺側鏡後面，唔好擋住主角
  for (const [a, b, n] of [[4, 45, 7], [73, 124, 10], [176, 202, 6], [289, 314, 5], [343, 396, 8], [443, 475, 5]]) crowd(st, R, a, b, n, -7.3, 1.4);
  st.finish();

  // One breeze moves all leaf sprays in the district. The trunks and roots stay planted.
  const leafShader = mats.leaf.onBeforeCompile;
  mats.leaf.customProgramCacheKey = () => 'taipo-breeze-v1';
  mats.leaf.onBeforeCompile = shader => {
    leafShader(shader); shader.uniforms.breeze = shore.clock;
    shader.vertexShader = 'uniform float breeze;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float fWind = sin(1.8*breeze+position.x*.88+position.z*.62)+.44*sin(3.4*breeze+position.y*2.8);
      transformed.xz += vec2(.052,.025)*fWind*smoothstep(.1,2.7,position.y);`);
  };
  const petals = spring(st);
  const key = V(-0.62, 0.56, 0.55).normalize(), haze = '#c2e3e9';
  const { mirror, sea } = harbour(st, { z0: -10.8, z1: -470, deep: '#176a86', shallow: '#56bdaa', lo: '#d7efec', hi: '#64b7e3', sun: [-0.4, 0.33, -0.85], sunC: '#fff3ce', glit: 1.18, amp: 0.78, shine: 0.88 });
  const hills = range({ r: 545, H: a => 26 + 46 * bell(a, -45, 21) + 50 * peak(a, 30, 19) + 73 * bell(a, 111, 33) + 61 * bell(a, 182, 49) + 64 * bell(a, -110, 35) + 6 * rough(a, 31, 3) + 3 * rough(a, 62, 1), depth: 108, seed: 121, lit: '#87b981', dark: '#387e7d', haze, clear: 0.61, rows: 14, cols: 360, sun: key });
  const clouds = cumulus(7, 18, { lit: '#fffdf5', shade: '#c5e2f1', r: 620, y: 34, size: [74, 143] });
  const mist = mistBanks([[-245, 9, 800, 17, 0.26], [-345, 25, 830, 14, 0.12]], '#fff7e5'), birds = flock(7);
  st.root.add(hills, clouds.root, mist.root, birds.root);
  const pals = new Pals(st.root, [['jeuk', 5.5, -23, -1.7], ['sum', 3.6, 21, -1.7]]);
  const traffic = new P.Traffic(st.root, [{ z: -3.7, v: 8.2, gap: 75, cars: [car({ body: '#268761', roof: '#dedfd8', sign: '的士' }, false), P.minibus('#248352', '林村 ▸ 大埔墟', false), car({ body: '#f6dbaa' }, false)] }]);
  const ground = new Ground({ zMin: -90, zMax: 38, paint: /* glsl */`
    ${streetPaint({ lane: '.12,.35,.29', a: '.19,.20,.193', b: '.24,.245,.24', pav: ['.56,.52,.45', '.69,.64,.56', '.66,.44,.32'] })}
    if (S>288. && S<476. && z < (S<376. ? -38. : -11.)) discard;
    {
      vec3 turf = mix(vec3(.16,.34,.085),vec3(.37,.56,.14),n2)*(.76+.31*n1+.16*n3);
      float grass = max(step(S,94.)*smoothstep(9.,10.,abs(S-58.)),step(201.,S)*step(S,288.));
      grass = max(grass,step(288.,S)*step(S,376.)*smoothstep(4.,4.3,abs(S-330.))*smoothstep(11.,11.3,-z)*smoothstep(-35.,-34.7,z));
      col = mix(col,turf,grass*smoothstep(8.9,9.2,-z));
      float plaza = length(vec2(S-58.,z+15.5));
      col = mix(col,vec3(.76,.49,.29),ln(rep(plaza,2.),.08)*step(plaza,8.1));
      float ribbon = abs(z+8.6+.44*sin(S*.61));
      col = mix(col,vec3(.18,.51,.52),step(288.,S)*step(S,476.)*(1.-smoothstep(.24,.29,ribbon))*(1.-jt*.3));
      float shadow = smoothstep(11.,3.,length(vec2(S-61.,z+17.)));
      col *= 1. - shadow*(.22+.24*smoothstep(.25,.72,gn(g*2.2+uT*.07)));
    }` });
  return stage({ id: 'taipo', st, ground, traffic, pals, mirror, sea, mist, mats, glows: [], hills: [hills], port: PORT, rake: 0.55, soft: 0.35, lift: 0.7,
    look: { ...TONES.dawn, sky: { c: ['#fff0d8', '#bbe5f3', '#6bbce8', '#2277be'], sunC: '#fff0c9', cloud: ['#fffdf6', '#d8ecf0', 0.36], stars: 0 }, sun: key.toArray(), sunC: '#ffe9be', sunI: 3.65, hemi: ['#d5efff', '#c3b791', 1.07], fog: [haze, 0.0023], env: 0.81, bounce: '#a49d79', exposure: 0.95, win: 0.11, lamp: 0.35, neon: 0.54, rim: ['#fff5cd', '#cdf1ff', 0.38], grade: { lo: '#e2f5ff', hi: '#fffdf2', sat: 1.12, bloom: 0.11, th: 1.2, vig: 0.13 } },
    shade: T => T === 'night' ? [0.24, 1, '#819ace'] : T === 'dusk' ? [0.8, 0.42, '#ffc4a8'] : [1, 0, '#ffffff'],
    extra(w, t, dist) {
      fleet.update(t); birds.update(t, dist); birds.root.visible = w.s > 288; shore.clock.value = t; petals(t, dist);
      clouds.tint(w.tone === 'dusk' ? '#f7b799' : w.tone === 'night' ? '#364264' : '#fffdf7');
    } });
}

// Hollow fluted trunk, buttress roots, hanging aerial roots and individual wish bundles.
function lamTsuen(st, R, label, wishes) {
  const f = st.frame(58, 0, -15.5), bark = ['#72503b', '#936547', '#624630', '#795941'];
  for (const [y, r, h, c] of [[0.12, 4, 0.24, '#998e7b'], [0.31, 3.86, 0.2, '#cbc3af'], [0.42, 3.64, 0.06, '#755338']]) f('matte', cyl(r, r, h, 48), c, at(0, y, 0));
  f('matte', taperTube([V(0, 0, 0), V(0.25, 2, 0), V(-0.38, 4, 0), V(0, 8, 0)], t => 1.15 - t * 0.92, 15, 13), bark[0]);
  for (let i = 0; i < 15; i++) {
    const a = i * TAU / 15, x = Math.cos(a), z = Math.sin(a);
    f('matte', taperTube([V(x * 3.3, 0.41, z * 3.3), V(x * 1.46, 0.87, z * 1.44), V(x + 0.2, 2, z), V(x * 0.72 - 0.32, 4.3, z * 0.65)], t => 0.06 + 0.32 * Math.sin(t * 2.8), 10, 7), pick(R, bark));
  }
  const orange = ball(0.17, 8, 6);
  for (let j = 0; j < 13; j++) {
    const a = (j + 0.2) * TAU / 13, x = (6.5 + R()) * Math.cos(a), z = 4.8 * Math.sin(a), y = 5.15 + R() * 1.4;
    const branch = [V(-0.16, 2.7 + R(), 0), V(x * 0.3, y - 0.7, z * 0.27), V(x * 0.66, y - 0.45, z * 0.67), V(x, y, z)];
    f('matte', taperTube(branch, t => 0.49 - 0.39 * t, 12, 8), pick(R, bark));
    for (const e of [-1, 1]) {
      const tip = V(x - e * Math.sin(a), y + 1.17, z + e * Math.cos(a));
      f('matte', rod(branch[2], tip, 0.18, 0.085, 6), pick(R, bark));
      P.crown(f, R, tip.x, tip.y, tip.z, 2.26, 1.56, 1.81, LEAF, 14);
    }
    for (let i = 0; i < 5; i++) {
      const p = branch[2].clone().lerp(branch[3], R()), h = 0.5 + R() * 2.7;
      f('matte', rod(p, V(p.x + 0.15, p.y - h, p.z), 0.033, 0.013, 4), pick(R, bark));
    }
    // Each long red paper hangs from the orange by its own cord.
    for (let i = 0; i < 11; i++) {
      const p = branch[1].clone().lerp(branch[3], 0.18 + 0.82 * i / 10);
      const q = V(p.x + R() * 0.44 - 0.22, p.y - 0.22 - R() * 1.27, p.z + R() * 0.55 - 0.15);
      f('matte', rod(p, q, 0.018, 0.016, 4), '#ca3218');
      f('matte', orange, i % 2 ? '#ff9714' : '#ff7112', at(q.x, q.y, q.z));
      f('sign', uvQuad(0.24, 0.62 + R() * 0.34, pick(R, wishes)), '#fff', at(q.x, q.y - 0.49, q.z, 0.18, R() * 1.8 - 0.9, R() * 0.52 - 0.26));
    }
  }
  for (let i = 0; i < 12; i++) P.crown(f, R, 3.9 * Math.cos(i * 2.4), 8.4 + R(), 2.5 * Math.sin(i * 2.4), 3.35, 1.84, 2.5, LEAF, 16);
  for (let i = 0; i < 24; i++) {
    const a = i * TAU / 24, x = 4.35 * Math.cos(a), z = 4.35 * Math.sin(a);
    f('matte', cyl(0.09, 0.08, 0.94, 8), '#a53622', at(x, 0.47, z));
    f('matte', ball(0.11, 7, 5), '#e6b951', at(x, 0.96, z));
  }
  for (const h of [0.38, 0.78]) f('matte', new THREE.TorusGeometry(4.35, 0.056, 6, 48), '#b4412c', at(0, h, 0, TAU / 4));
  for (const x of [-1.6, 1.6]) f('matte', cyl(0.08, 0.08, 1.9, 8), '#6f4229', at(4.7 + x, 0.95, 5));
  f('sign', uvQuad(4.2, 0.84, label), '#fff', at(4.7, 1.68, 5.1));
  for (const x of [-24, -12, 0, 12, 24]) hall(f, R, { x, z: -12 - R() * 2, w: 11.8, d: 7, h: x ? 3.4 : 4.7, win: [-3.4, 3.4], c: '#f7e6c7', doorC: '#a33226', tile: '#48746d' });
  for (const x of [-16, 15]) {
    const g = sub(f, at(x, 0, 1));
    parasol(g, '#ce4937', '#ffbd62', 3.1, 2.2); cafeTable(g, R, at(0, 0, 0));
    pushbike(g, at(2.7, 0, 1.6, 0, 0.29), '#32766c');
  }
  for (const x of [-8, -6.6, -3.5, 2, 7.8, 10]) P.folk(f, pick(R, P.FOLK), at(x, 0, 5.6 + R(), 0, 1.2 + R()));
  for (const s of [1, 13, 25, 36, 47, 70, 79, 88, 94]) {
    P.tree(st.frame(s, 0, -11.5), s, { h: 5.3 + R(), r: 2.5, leaf: s % 2 ? PINK : LEAF, grate: false });
    P.bush(st.frame(s, 0, -9.3), s, 5);
  }
  for (const s of [6, 51, 96]) knoll(st.frame(s, 0, -56), R, { w: 69, d: 45, h: 13 + R() * 9, leaf: LEAF, n: 40, k: 1.7 });
  pavilion(st.frame(16, 0, -18), { two: true, r: 4.2, tile: '#316b67' });
}

function hui(st, R, F, label, signs) {
  const f = st.frame(150, 0, -16), jade = '#288281', clay = '#c76d49', cream = '#f3e6c9';
  f('matte', box(47, 15, 16), clay, at(0, 7.5, -8.12));
  for (const y of [4, 8, 12]) {
    f('gloss', box(46, 2.4, 0.12), '#457887', at(0, y + 1.35, 0));
    f('matte', box(48, 0.37, 2.6), cream, at(0, y, 0.83));
    for (let i = -15; i <= 15; i++) f('matte', box(0.18, 2.6, 0.57), jade, at(i * 1.48, y + 1.35, 0.28, 0, -0.36));
  }
  f('matte', box(14, 2.8, 0.5), cream, at(0, 5.95, 1.3));
  f('sign', uvQuad(13.5, 2.52, label), '#fff', at(0, 5.95, 1.57));
  for (let i = -4; i <= 4; i++) {
    const x = i * 5.12;
    f('matte', box(4.94, 3.92, 0.22), '#2c423f', at(x, 1.96, 0));
    f('matte', box(0.4, 4, 1.7), cream, at(x - 2.54, 2, 0.76));
    f('glow', box(3.7, 0.075, 0.18), '#fff8d6', at(x, 3.54, 0.86));
    if (!i) {
      for (const e of [-1, 1]) f('gloss', box(1.2, 3.3, 0.1), '#93bfc1', at(1.62 * e, 1.65, 0.22));
      continue;
    }
    const k = (i + 4) % 4;
    const g = st.frame(150 + x, 0, -11.85);
    if (k) stall(g, R, { w: 3.65, top: [jade, '#368963', '#c94029', '#cc6858'][k], goods: [['fruit'], ['veg'], ['fruit'], ['flower']][k] });
    else {
      awning(g, 4.1, 2.95, -0.65, ['#1b7d99', '#eee5ba']);
      for (const x of [-1.9, 1.9]) g('matte', cyl(0.042, 0.042, 3, 6), jade, at(x, 1.5, -0.62));
      for (let j = -1; j <= 1; j++) {
        g('matte', box(1.27, 0.79, 1.36), '#efeae2', at(j * 1.31, 0.4, 0.5));
        g('gloss', box(1.15, 0.04, 1.22), '#5aabae', at(j * 1.31, 0.8, 0.5));
        for (let n = 0; n < 6; n++) {
          const m = sub(g, at(j * 1.31 + (n % 2 - 0.5) * 0.56, 0.86, 0.1 + Math.floor(n / 2) * 0.37, 0, R() * 0.41));
          const c = ['#e18a64', '#87a9bd', '#d4b161'][j + 1];
          m('gloss', ball(1, 8, 5), c, at(0, 0, 0, 0, 0, 0, 0.2, 0.065, 0.1));
          m('matte', cyl(0.09, 0.015, 0.13, 3), c, at(-0.19, 0, 0, 0, 0, TAU / 4));
        }
      }
      P.folk(g, P.FOLK[3], at(0, 0, -0.82, 0, -1.57));
    }
    g('sign', uvQuad(1.55, 0.57, signs[k]), '#fff', at(0, 2.63, 1.78));
    crate(g, at(1.8, 0, 2.15), 0.75, 0.45, 0.64, pick(R, [jade, '#df812e', '#bd4936']));
    for (const e of [-1, 1]) {
      g('matte', cyl(0.013, 0.013, 0.37, 5), '#503826', at(e, 2.05, 1.6));
      g('two', cyl(0.24, 0.06, 0.19, 12), '#df291d', at(e, 1.89, 1.6));
      g('glow', ball(0.09, 7, 5), '#fff9bd', at(e, 1.78, 1.6));
    }
  }
  for (let i = -3; i <= 3; i++) block(st.frame(150 + i * 15, 0, -46), F[i % 2 ? 'estate' : 'grid'], { w: 14, d: 11, n: 3 + i % 2, c: pick(R, TINTS) });
  crowd(st, R, 127, 173, 16, -7.9, 1.9);
  for (const s of [102, 110, 122, 179, 189]) pushbike(st.frame(s, 0, -6.8), at(0, 0, 0, 0, R() * 0.44), pick(R, [jade, clay, '#c83f2a']));
}

// 慈山寺 • The figure rises from a wooded spur. Pleats and a folded mantle catch the side light.
function tungTsz(st, R) {
  const hill = st.frame(240, 0, -109);
  const top = x => clamp((85 - Math.abs(x)) / 30) * (16 + 2 * Math.cos(x / 14) + 0.4 * Math.sin(x / 3));
  hill('two', massif(top, 170, 76, { seed: 42, nu: 105, nv: 22, lit: '#71a455', low: '#387250' }), null);
  hill('two', massif(x => clamp((136 - Math.abs(x)) / 45) * (74 + 16 * Math.sin(x / 31) + 9 * Math.cos(x / 12)), 272, 75, { seed: 82, nu: 143, nv: 30, lit: '#639578', low: '#33625d' }), null, at(-10, 0, -101));
  for (let i = 0; i < 95; i++) {
    const x = R() * 128 - 64, z = 9 + R() * 49, r = 2.5 + R() * 2;
    P.crown(hill, R, x, top(x) * Math.cos(z / 75 * TAU / 4) - 1, z, r, r, r, ['#32714b', '#638f42', '#418551'], 6);
  }
  for (const x of [-32, 23]) {
    const g = sub(hill, at(x, 12.6, 22));
    g('matte', box(26, 4, 11), '#bba990', at(0, -2, -5));
    hall(g, R, { w: 23, d: 11, h: 5.2, rh: 3.4, c: '#e8c597', tile: '#435653', doors: [-7, 0, 7], win: [-4, 4] });
    for (let i = -5; i <= 5; i++) g('matte', cyl(0.23, 0.24, 5.3, 8), '#744225', at(i * 2.18, 2.65, 0.4));
  }
  const f = sub(hill, at(-5, 17.7, 0, 0, 0.15)), white = '#fffdf3', shade = '#d6e5e7';
  const oval = (x, y, z, a, b, d, roll = 0, c = white) => f('matte', ball(1, 16, 12), c, at(x, y, z, 0, 0, roll, a, b, d));
  f('matte', cyl(9.2, 7.9, 4, 32), '#bab9ae', at(0, -1, 0));
  f('matte', cyl(7.9, 6, 1.5, 32), shade, at(0, 1.6, 0));
  for (let i = 0; i < 32; i++) {
    const a = i * TAU / 32;
    f('matte', ball(1, 10, 8), i % 2 ? white : shade, at(6 * Math.sin(a), 2.38 + (i % 2) * 0.48, 6 * Math.cos(a), 0, a, 0, 1.25, 1.47, 1.65));
  }
  f('matte', surface((u, v, p) => {
    const a = v * TAU, r = 2.85 + 2.53 * (1 - u) ** 3 + 0.81 * Math.exp(-(((u - 0.91) / 0.1) ** 2)) + 0.18 * Math.sin(a * 18 + 2.8 * u);
    p.set(Math.cos(a) * r, 2.7 + u * 19.5, 0.78 * r * Math.sin(a));
  }, 32, 84, { wrap: true }), white);
  oval(0, 21.5, 0, 3.78, 1.72, 2.34);
  oval(0, 23.6, 0, 1.44, 2.6, 1.44);
  oval(0, 25.98, 0.53, 1.94, 2.45, 1.93);
  oval(0, 26.84, -0.43, 2.37, 2.72, 2.06, 0, shade);
  oval(0, 29.17, -0.32, 1.28, 1.73, 1.3);
  oval(0, 25.85, 2.34, 0.21, 0.49, 0.28);
  for (const e of [-1, 1]) {
    oval(e * 0.8, 26.05, 2.29, 0.48, 0.075, 0.08, e * 0.08, '#9cb1b3');
    f('matte', tube([V(0, 29, 1.1), V(e * 2.1, 27.5, 0.8), V(e * 2, 24.5, 0.3), V(e * 3.46, 21.45, 0.8)], 0.52, 16, 8), white);
    oval(e * 3.6, 16.98, 0.64, 1.63, 5.6, 2.22, e * 0.15);
    f('matte', tube([V(e * 2.5, 22.46, 1.34), V(e * 1.5, 20.9, 2.55), V(-e * 2, 17, 2.6), V(-e * 2.85, 10, 2.22), V(-e * 3.37, 4, 3.36)], 0.38, 22, 8), shade);
  }
  // Raised right hand and water vessel in the left palm.
  f('matte', tube([V(-4, 17, 1), V(-4.23, 18.6, 3), V(-3.53, 20.95, 3.5)], 0.92, 12, 9), white);
  oval(-3.46, 21.66, 3.57, 0.74, 1.18, 0.51);
  for (let i = 0; i < 4; i++) oval(-4 + i * 0.36, 22.77, 3.58, 0.19, 0.78, 0.21);
  oval(2.34, 15.7, 3.17, 2.89, 0.86, 1.01, -0.13);
  oval(1.07, 17.1, 3.6, 0.94, 1.22, 0.95);
  f('matte', cyl(0.37, 0.56, 1.4, 12), white, at(1.07, 18.68, 3.6));
  for (let s = 201; s < 288; s += 5) {
    const g = st.frame(s, 0, -12 - R() * 2);
    if (Math.abs(s - 240) > 14) P.tree(g, s, { h: 5 + R() * 3, r: 2.8, leaf: s % 3 ? LEAF : PINK, grate: false });
    P.bush(g, s, 5.2); boulder(g, at(0, 0.13, 1, 0, R(), 0, 1.1, 0.62, 0.81), '#afa48a', s, 1);
  }
  for (const s of [206, 275]) knoll(st.frame(s, 0, -31), R, { w: 35, d: 24, h: 8, leaf: LEAF, n: 25 });
  P.bench(st.frame(231, 0, -9)); P.bench(st.frame(249, 0, -9));
}

function park(st, R) {
  quay(st, 288, 376, -38, { ends: [1, 0] });
  quay(st, 376, 476, -11, { ends: [1, 1], rail: 0.95 });
  const f = st.frame(328, 0, -28), ivory = '#fff5df', red = '#bd523b', trim = '#467879';
  f('matte', cyl(9.1, 8.6, 0.6, 44), '#d3c7ab', at(0, 0.25, 0));
  f('matte', cyl(2, 1.2, 16, 18), '#ddc09a', at(0, 8, 0));
  const spiral = (u, b, h) => {
    const a = u * TAU * 3.25 + 1.18, r = 6.45 - 2.8 * u + b;
    return V(r * Math.cos(a), 0.56 + u * 14.6 + h, r * Math.sin(a));
  };
  f('two', surface((u, v, p) => p.copy(spiral(u, -1.9 * v, 0)), 170, 1), '#d6ab87');
  f('two', surface((u, v, p) => p.copy(spiral(u, 0, v * 0.95 - 0.36)), 170, 1), ivory);
  for (const [b, h, r, c] of [[0, -0.33, 0.105, red], [0, 1.11, 0.075, trim], [-1.87, 1, 0.065, trim]]) {
    f('matte', tube(Array.from({ length: 90 }, (_, i) => spiral(i / 89, b, h)), r, 180, 6), c);
  }
  for (let i = 0; i <= 85; i++) for (const b of [0, -1.87]) f('matte', rod(spiral(i / 85, b, 0), spiral(i / 85, b, 1.1), 0.042, 0.042, 5), trim);
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12, g = sub(f, at(0, 0, 0, 0, a));
    g('matte', rod(V(0, 0.5, 6.2), V(0, 15.4, 3.29), 0.2, 0.14, 8), ivory);
    g('matte', cyl(0.12, 0.12, 3.2, 7), red, at(0, 16.7, 3.9));
    if (i % 2) P.folk(g, pick(R, P.FOLK), at(0, 15.32, 3.56, 0, -1.57));
  }
  for (const [y, r1, r2, h, c] of [[15, 5, 4.6, 0.64, ivory], [15.6, 4.95, 4.95, 0.8, red], [18.28, 5.4, 5.4, 0.27, ivory], [18.96, 2.1, 5.48, 1.13, trim], [19.8, 0.9, 2.37, 0.65, ivory]]) f('matte', cyl(r2, r1, h, 36), c, at(0, y, 0));
  f('matte', ball(1.15, 16, 10), '#df754a', at(0, 20.8, 0));
  for (const s of [292, 299, 306, 313, 346, 353, 360, 367, 373]) {
    P.palm(st.frame(s, 0, -18), s, 6.5);
    P.tree(st.frame(s, 0, -27), s + 16, { h: 5.8, r: 3, leaf: PINK, grate: false });
    P.bench(st.frame(s, 0, -10.6));
  }
  for (const s of [295, 303, 311, 319, 337, 345, 353, 361, 369]) {
    planter(st.frame(s, 0, -12), R, 6.4, '#c6ae91', LEAF);
    for (let i = 0; i < 23; i++) P.foliage(st.frame(s, 0, -12), R, i * 0.26 - 2.88, 0.98, 0, 0.35, 0.22, 0.37, s % 3 ? PINK : ['#ffe17a', '#ffb53c'], 5);
  }
  for (const s of [314, 342]) for (const x of [-1, 0, 1]) pot(st.frame(s, 0, -9.7), R, at(x, 0, 0), 1.2);
}

// A low island, a distant sawtooth ridge, and dinghies in two planes of motion.
function tolo(st, R, fleet, F) {
  const f = st.frame(424, 0, -228);
  f('two', massif(x => clamp((144 - Math.abs(x)) / 42) * (25 + 12 * Math.sin(x / 28) + 15 * Math.exp(-(((x + 37) / 17) ** 2)) + 5 * Math.sin(x / 7)), 288, 72, { lit: '#72a56a', low: '#386e67', nu: 160, nv: 20 }), null);
  for (const s of [367, 468]) knoll(st.frame(s, 0, -97), R, { w: 56, d: 32, h: 9, n: 28, leaf: LEAF });
  for (let i = 0; i < 8; i++) block(st.frame(325 + 10 * i, 0, -168), F.estate, { w: 9, d: 8, n: 1 + i % 2, c: pick(R, TINTS) });
  for (const [i, s] of [350, 391, 415, 440, 455].entries()) {
    const c = ['#ef8342', '#36a09d', '#ef9335', '#b54032', '#4090af'][i];
    const dinghy = boat(g => {
      g('matte', ball(1, 18, 10), '#fff5de', at(0, 0.11, 0, 0, 0, 0, 3.28, 0.53, 1.03));
      g('matte', cyl(0.067, 0.041, 7.8, 7), '#795b43', at(0.58, 4.14, 0));
      for (const e of [-1, 1]) for (let j = 0; j < 5; j++) g('two', surface((u, v, p) => {
        const t = (u + j) / 5, w = 1 - t;
        p.set(0.58 + e * (0.09 + v * w * (e < 0 ? 3.35 : 2.32)), 0.87 + t * (e < 0 ? 7 : 5.6) + w * v * 0.34, 0.6 * Math.sin(v * Math.PI) * w);
      }, 2, 7), j === 3 || (!j && e < 0) ? c : '#fffaed');
    });
    fleet.add(dinghy, s, [-75, -59, -34, -51, -75][i], { ry: -0.3 + 0.16 * i, v: 0.68 + i * 0.18, span: 22, rock: 1.35 });
  }
  fleet.add(yacht(), 314, -69, { ry: 0.34, span: 30, v: 1.1 });
  fleet.add(sampan(2), 434, -20, { ry: 0.23, rock: 1.3 });
  for (const s of [382, 394, 450, 469]) angler(st.frame(s, 0, -10.25), pick(R, P.FOLK));
  for (const s of [390, 404, 443, 463]) egret(st.frame(s, 0, -10.88), at(0, 1, 0), s % 2, 1.24);
  for (const s of [378, 386, 401, 445, 456, 466, 474]) P.palm(st.frame(s, 0, -7.2), s, 5.2 + R());
}

// One instanced petal shower follows the camera, fading in the built-up stretch.
function spring(st) {
  const R = rng(269), mesh = new THREE.InstancedMesh(ball(1, 5, 3), new THREE.MeshStandardMaterial({ roughness: 0.87 }), 105);
  const seeds = Array.from({ length: mesh.count }, (_, i) => {
    mesh.setColorAt(i, new THREE.Color(pick(R, i % 4 ? PINK : LEAF)));
    return [R() * 46, R() * 7, R() * 8, 0.39 + 0.46 * R()];
  });
  mesh.frustumCulled = false; st.root.add(mesh);
  const o = new THREE.Object3D();
  return (t, dist) => {
    seeds.forEach(([a, b, c, k], i) => {
      const x = ((a + 0.67 * t - dist) % 46 + 46) % 46 - 23;
      const s = ((x + dist) % 480 + 480) % 480, y = (7 + b - t * k % 7) % 7, u = a + t * 2;
      const size = 0.069 * clamp((23 - Math.abs(x)) / 3) * clamp(3 * y) * clamp(Math.max(100 - s, Math.min(s - 207, 382 - s)) / 14);
      o.position.set(x + 0.42 * Math.sin(u), y, -1.2 - c + 0.53 * Math.cos(u));
      o.rotation.set(u, 2 * u, a + t * 1.5); o.scale.set(size, size * 0.47, size * 0.14); o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
}
