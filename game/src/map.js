// 地圖揀區：簡化香港地圖，十八區逐區可撳。全部係自己定嘅點，唔係官方界線，亦冇用任何地圖素材；港島同九龍特登畫大咗，細區先撳得中。
// 加新地區唔使改呢個檔：data.js 有嗰區（id 同下面一樣，或者用 map 指去邊區），地圖就自動著色同撳得入。
import { DISTRICTS } from './districts/data.js';
import { t, format } from './i18n.js';
import thumbs from 'thumbs';

export const SIZE = [372, 416];
// 點：x 向東、y 向南。相鄰兩區共用同一串點，所以條界一定夾得埋。
const P = {
  n1: [44, 78], n2: [62, 61], n3: [84, 46], n4: [110, 35], n5: [134, 41], n6: [150, 22], n7: [186, 14], n8: [222, 18], n9: [252, 7], n10: [286, 13], n11: [306, 27], n12: [313, 49],
  t1: [26, 103], t2: [18, 134], t3: [32, 166], t4: [60, 161], t5: [78, 176], t6: [97, 172],
  a1: [58, 111], a2: [80, 124], a3: [98, 134], a4: [92, 154], b1: [143, 61], b2: [147, 80], b3: [142, 103], b4: [118, 118],
  c1: [182, 73], c2: [220, 61], c3: [262, 62], c4: [290, 53],
  p1: [330, 68], p2: [312, 82], p3: [280, 79], p4: [254, 92], p5: [246, 109], p6: [208, 120], p7: [173, 121],
  w1: [116, 180], w2: [135, 175], w3: [150, 160], w4: [169, 154],
  h1: [258, 121], h2: [274, 105], h3: [292, 110], h4: [301, 118], h5: [299, 144], h6: [291, 164], h7: [290, 183],
  k1: [140, 200], k2: [153, 220], k3: [172, 204], k4: [181, 181],
  s1: [194, 188], s2: [213, 190], s3: [230, 189], s4: [258, 184], s5: [160, 238], s6: [186, 240], s7: [210, 237], s8: [215, 214],
  y1: [156, 264], y2: [171, 287], y3: [196, 295], y4: [215, 282], y5: [214, 258],
  o1: [236, 224], o2: [264, 229], o3: [265, 262], o4: [234, 293], o5: [252, 278],
  g1: [281, 226], g2: [298, 212], g3: [310, 232], g4: [317, 256], g5: [322, 282], g6: [306, 296], g7: [284, 291], g8: [265, 276],
  e1: [330, 297], e2: [343, 308], e3: [355, 290], e4: [342, 262], e5: [350, 234], e6: [337, 214], e7: [356, 206], e8: [367, 180], e9: [364, 150], e10: [350, 134], e11: [336, 128], e12: [316, 124],
  m1: [322, 98], m2: [342, 94], m3: [362, 106], m4: [366, 124],
  i1: [116, 332], i2: [140, 317], i3: [176, 313], i4: [200, 318], i5: [228, 311], i6: [256, 316], i7: [288, 309], i8: [309, 321], i9: [313, 344], i10: [302, 358],
  j1: [119, 350], j2: [148, 358], j3: [178, 358], j4: [204, 363], j5: [230, 357], j6: [266, 361], j7: [181, 335], j8: [232, 334],
  z1: [322, 372], z2: [309, 392], z3: [288, 378], z4: [272, 402], z5: [252, 380], z6: [226, 392], z7: [198, 384], z8: [176, 401], z9: [158, 386], z10: [136, 370],
  l1: [10, 292], l2: [22, 264], l3: [40, 246], l4: [58, 246], l5: [82, 240], l6: [106, 220], l7: [118, 234], l8: [108, 252], l9: [114, 270], l10: [96, 284], l11: [92, 308], l12: [68, 300], l13: [44, 316], l14: [20, 310],
};
// 每區：r 係幾圈點（第一圈係主體），at 係個名擺喺邊，w 係個名最多可以幾闊。次序就係鍵盤 Tab 嘅次序。
export const PLACES = [
  { id: 'central', r: ['i1 i2 i3 j7 j3 j2 j1'], at: [148, 337], w: 56 },
  { id: 'wanchai', r: ['i3 i4 i5 j8 j5 j4 j3 j7'], at: [206, 338], w: 46 },
  { id: 'eastern', r: ['i5 i6 i7 i8 i9 i10 j6 j5 j8'], at: [271, 337], w: 66 },
  { id: 'southern', r: ['j1 j2 j3 j4 j5 j6 i10 z1 z2 z3 z4 z5 z6 z7 z8 z9 z10'], at: [226, 374], w: 110 },
  { id: 'ytm', r: ['s5 s6 s7 y5 y4 y3 y2 y1'], at: [186, 266], w: 52 },
  { id: 'shamshuipo', r: ['k4 s1 s2 s8 s7 s6 s5 k2 k3'], at: [193, 214], w: 42 },
  { id: 'kowlooncity', r: ['s2 s3 o1 o2 o3 g8 o5 o4 y4 y5 s7 s8'], at: [240, 254], w: 48 },
  { id: 'wongtaisin', r: ['s3 s4 h7 g2 g1 o2 o1'], at: [262, 206], w: 58 },
  { id: 'kwuntong', r: ['o2 g1 g2 g3 g4 g5 g6 g7 g8 o3'], at: [291, 260], w: 46 },
  { id: 'kwaitsing', r: ['w2 w3 w4 k4 k3 k2 k1', [[98, 192], [114, 188], [127, 198], [125, 213], [106, 215]]], at: [156, 189], w: 33 },
  { id: 'tsuenwan', r: ['b3 p7 w4 w3 w2 w1 t6 a4 a3 b4'], at: [126, 146], w: 58 },
  { id: 'tuenmun', r: ['t1 a1 a2 a3 a4 t6 t5 t4 t3 t2'], at: [58, 141], w: 64 },
  { id: 'yuenlong', r: ['n1 n2 n3 n4 n5 b1 b2 b3 b4 a3 a2 a1 t1'], at: [94, 84], w: 90 },
  { id: 'north', r: ['n5 n6 n7 n8 n9 n10 n11 n12 c4 c3 c2 c1 b2 b1'], at: [222, 40], w: 110 },
  { id: 'taipo', r: ['b2 c1 c2 c3 c4 n12 p1 p2 p3 p4 p5 p6 p7 b3', 'e12 m1 m2 m3 m4 e10 e11'], at: [200, 95], w: 90 },
  { id: 'shatin', r: ['p7 p6 p5 h1 h2 h3 h4 h5 h6 h7 s4 s3 s2 s1 k4 w4'], at: [236, 152], w: 84 },
  { id: 'saikung', r: ['h4 e12 e11 e10 e9 e8 e7 e6 e5 e4 e3 e2 e1 g5 g4 g3 g2 h7 h6 h5'], at: [330, 172], w: 62 },
  { id: 'islands', r: ['l1 l2 l3 l4 l5 l6 l7 l8 l9 l10 l11 l12 l13 l14', [[84, 326], [92, 322], [95, 334], [88, 342]], [[98, 366], [110, 356], [119, 368], [128, 386], [120, 400], [108, 392]], [[126, 284], [132, 280], [135, 290], [128, 294]]], at: [58, 274], w: 74 },
];
/** The playable scene in each place, if there is one yet. */
export const scene = (id) => DISTRICTS.find((d) => (d.map || d.id) === id && d.zone !== 'special');

const noise = (a, b, k) => { const s = Math.sin(a * 12.9898 + b * 78.233 + k * 37.719) * 43758.5453; return s - Math.floor(s) - 0.5; };
/** A line between two points, roughened the same way whichever side it is drawn from. Shores are rougher than the lines between districts. */
function rough(a, b, k, n = 2) {
  if (!n || Math.hypot(a[0] - b[0], a[1] - b[1]) < 5) return [a]; const flip = a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]), [p, q] = flip ? [b, a] : [a, b], d = noise(p[0] + q[0], p[1] + q[1], n) * k, m = [(p[0] + q[0]) / 2 - (q[1] - p[1]) * d, (p[1] + q[1]) / 2 + (q[0] - p[0]) * d];
  return [...rough(a, m, k, n - 1), ...rough(m, b, k, n - 1)];
}
const uses = {}, edge = (a, b) => [a, b].map(String).sort().join('|'), rings = PLACES.map((p) => p.r.map((r) => typeof r === 'string' ? r.split(' ').map((k) => P[k]) : r)), sides = (r, f) => r.map((a, i) => f(a, r[(i + 1) % r.length]));
for (const place of rings) for (const r of place) sides(r, (a, b) => { const k = edge(a, b); uses[k] = (uses[k] || 0) + 1; });
/** SVG path of one place. */
export const shape = (i) => rings[i].map((r) => 'M' + sides(r, (a, b) => rough(a, b, uses[edge(a, b)] > 1 ? 0.16 : 0.42)).flat().map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z').join('');

const SVG = 'http://www.w3.org/2000/svg', $ = (s) => document.querySelector(s);
/** The picker window. got: stamps collected so far; here(): the chosen district; pick(id): choose one; block(on): switch off the page behind. */
export function picker({ got, here, pick, block }) {
  const box = $('#map'), svg = $('#mapsvg'), info = $('#mapinfo'), trips = DISTRICTS.filter((d) => d.zone === 'special'); let shown = null;
  svg.setAttribute('viewBox', `0 0 ${SIZE.join(' ')}`);
  // The wide, unseen outlines lie under every district, so the sea beside a small one belongs to it too.
  svg.innerHTML = `${PLACES.map((p, i) => `<path class="near" data-place="${p.id}" d="${shape(i)}"/>`).join('')}${PLACES.map((p, i) => `<g role="button" tabindex="0" data-place="${p.id}"><path d="${shape(i)}"/><text></text></g>`).join('')}<path id="maphere"/><path id="mapring"/>`;
  $('#maptrips div').innerHTML = trips.map((d) => `<button data-trip="${d.id}"><b></b><small></small></button>`).join('');
  const path = (id) => shape(PLACES.findIndex((p) => p.id === id)), count = (d) => `${format(d.marks.filter((m) => got.has(m.id)).length)} / ${format(d.marks.length)}`;
  const of = (el) => { const e = el?.closest?.('[data-place],[data-trip]'); return e && box.contains(e) ? e.dataset : null; };
  const read = (o) => { const d = o.trip ? DISTRICTS.find((x) => x.id === o.trip) : scene(o.place), name = o.trip ? t(`district.${o.trip}.name`) : t('map.place.' + o.place), own = d && t(`district.${d.id}.name`); return { d, name: d && d.map ? `${name} · ${own}` : name, mood: d ? t(`district.${d.id}.mood`) : t('map.soon') }; };
  /** Light up a place and say what is there. tap: chosen with a finger, so offer a button to go on. */
  function show(o, tap = false) {
    shown = o; const { d, name, mood } = read(o), pic = d && thumbs['district-' + d.id]; info.querySelector('b').textContent = name; info.querySelector('span').textContent = mood; info.querySelector('i').textContent = d ? `${t('hud.stamps')} ${count(d)}` : ''; info.classList.toggle('soon', !d);
    const img = info.querySelector('img'); if (pic) img.src = pic; img.style.visibility = pic ? 'visible' : 'hidden'; $('#mapgo').hidden = !(tap && d); $('#mapring').setAttribute('d', o.place ? path(o.place) : ''); $('#mapring').classList.toggle('soon', !d); for (const b of box.querySelectorAll('[data-trip]')) b.classList.toggle('on', b.dataset.trip === o.trip);
  }
  const home = () => { const d = DISTRICTS.find((x) => x.id === here()); return d.zone === 'special' ? { trip: d.id } : { place: d.map || d.id }; };
  function go(o) { const { d } = read(o); if (!d) return show(o); open(false, true); pick(d.id); }
  /** Set each name inside its district: break it at spaces, and make it smaller only if one word is still too long. */
  function names() {
    for (const p of PLACES) { const g = svg.querySelector(`g[data-place=${p.id}]`), e = g.querySelector('text'), words = t('map.place.' + p.id).split(/\s+/), lines = []; e.style.fontSize = ''; const size = parseFloat(getComputedStyle(e).fontSize), wide = (s) => { e.textContent = s; return e.getComputedTextLength(); };
      for (const w of words) { const L = lines.length - 1; if (L >= 0 && (wide(lines[L] + ' ' + w) <= p.w || w.length < 3)) lines[L] += ' ' + w; else lines.push(w); }
      const k = Math.min(1, p.w / Math.max(...lines.map(wide)), 40 / (lines.length * size * 1.08)); e.textContent = ''; e.style.fontSize = `${size * k}px`; lines.forEach((s, i) => { const l = document.createElementNS(SVG, 'tspan'); l.setAttribute('x', p.at[0]); l.setAttribute('y', (p.at[1] + ((i - (lines.length - 1) / 2) * 1.08 + 0.35) * size * k).toFixed(1)); l.textContent = s; e.append(l); }); }
  }
  /** Colours, names and stamp counts, straight from the data. */
  function draw() {
    for (const p of PLACES) { const d = scene(p.id), g = svg.querySelector(`g[data-place=${p.id}]`), r = read({ place: p.id }); g.classList.toggle('soon', !d); g.style.setProperty('--c', d ? d.c : ''); g.setAttribute('aria-disabled', !d); g.setAttribute('aria-label', d ? `${r.name}: ${r.mood}. ${t('hud.stamps')} ${count(d)}` : `${r.name}: ${r.mood}`); d && d.id === here() ? g.setAttribute('aria-current', 'true') : g.removeAttribute('aria-current'); }
    for (const d of trips) { const b = box.querySelector(`[data-trip=${d.id}]`); b.querySelector('b').textContent = t(`district.${d.id}.name`); b.querySelector('small').textContent = count(d); b.setAttribute('aria-current', d.id === here()); b.style.setProperty('--c', d.c); }
    const h = home(); $('#maphere').setAttribute('d', h.place ? path(h.place) : ''); $('#mapkey').hidden = PLACES.every((p) => scene(p.id)); show(h);
  }
  function open(on, chosen) { if (box.hidden === !on) return; box.hidden = !on; block(on); if (on) { draw(); names(); $('#mapx').focus(); } else $(chosen ? '#go' : '#mapopen').focus(); }
  let finger = false; box.addEventListener('pointerdown', (e) => { finger = e.pointerType !== 'mouse'; }, true);
  box.addEventListener('pointerover', (e) => { const o = of(e.target); if (o && e.pointerType === 'mouse') show(o); }); box.addEventListener('focusin', (e) => { const o = of(e.target); if (o && !finger) show(o); });
  // A mouse has already shown the place by the time it clicks. A finger has not: the first tap shows it, the next one goes there.
  box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('#mapx')) return open(false); if (e.target.closest('#mapgo')) return go(shown); const o = of(e.target); if (!o) return; const same = shown && !$('#mapgo').hidden && o.place === shown.place && o.trip === shown.trip; if (finger && e.detail && !same) show(o, true); else go(o); });
  box.addEventListener('keydown', (e) => { e.stopPropagation(); finger = false; if (e.key === 'Escape') open(false); else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('g')) { e.preventDefault(); go(of(e.target)); } });
  addEventListener('resize', () => { if (!box.hidden) names(); }); $('#mapopen').addEventListener('click', () => open(true));
  return { open, draw: () => { if (!box.hidden) { draw(); names(); } } };
}
