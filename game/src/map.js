// 地圖揀區：簡化香港地圖，十八區逐區可撳。形狀睇住 OpenStreetMap 同維基共享嘅香港地圖做參考，自己重新落點畫，冇搬佢哋嘅檔案或者數據；唔係官方界線。
// 加新地區唔使改呢個檔：data.js 有嗰區（id 同下面一樣，或者用 map 指去邊區），地圖就自動著色同撳得入。
import { DISTRICTS } from './districts/data.js';
import { t, format } from './i18n.js';
import thumbs from 'thumbs';

export const SIZE = [372, 338];
// 點：x 向東、y 向南，照返真實比例。相鄰兩區共用同一串點，所以條界一定夾得埋。
const P = {
  // Deep Bay, the river, Mirs Bay
  a1:[134,298], a2:[152,276], a3:[186,266], a4:[208,246], a5:[222,224], a6:[246,212], a7:[262,186], a8:[282,154], a9:[306,156], a10:[312,176], a11:[336,176], a12:[344,150], a13:[366,124], a14:[396,108], a15:[424,86],
  b1:[446,72], b2:[486,66], b3:[518,62], b4:[534,36], b5:[556,26], b6:[588,34], b7:[634,36], b8:[656,56], b9:[634,68], b10:[632,88], b11:[660,86], b12:[686,56], b13:[712,46], b14:[728,68], b15:[718,88], b16:[742,96], b17:[736,116], b18:[764,124], b19:[790,126], b20:[838,116],
  // Plover Cove, Tolo Harbour
  c1:[804,152], c2:[770,172], c3:[738,190], c4:[704,220], c5:[686,204], c6:[668,184], c7:[636,186], c8:[622,206], c9:[596,214], c10:[606,230], c11:[632,236], c12:[640,262],
  c13:[640,286], c14:[632,304], c15:[620,324], c16:[632,320], c17:[646,302], c18:[656,280], c19:[672,250], c20:[694,246],
  // Sai Kung north, then the open coast
  d1:[718,258], d2:[738,284], d3:[752,260], d4:[744,234], d5:[766,214], d6:[786,190], d7:[808,170], d8:[822,176], d9:[820,206], d10:[844,200], d11:[838,238], d12:[846,268], d13:[862,252], d14:[870,214], d15:[888,210], d16:[886,238],
  e1:[912,244], e2:[934,242], e3:[948,280], e4:[922,290], e5:[928,330], e6:[912,360], e7:[896,392], e8:[868,404], e9:[846,376], e10:[830,350], e11:[804,344], e12:[796,322], e13:[762,318], e14:[740,330], e15:[728,364], e16:[704,386], e17:[716,410], e18:[738,424], e19:[728,452], e20:[752,476], e21:[790,470], e22:[796,502], e23:[772,512], e24:[782,552], e25:[766,566], e26:[738,552], e27:[722,508], e28:[712,496],
  // Kowloon
  k1:[688,514], k2:[672,498], k3:[652,474], k4:[636,452], k5:[617,441], k6:[646,476], k7:[636,484], k8:[611,461], k9:[603,468], k10:[606,480], k11:[588,492], k12:[574,500], k13:[564,488], k14:[540,490], k15:[536,456], k16:[520,442], k17:[498,438], k18:[492,420], k19:[508,418],
  // Kwai Chung, Tsuen Wan, Tuen Mun
  l1:[500,440], l2:[488,404], l3:[476,384], l4:[462,362], m1:[430,364], m2:[398,374], m3:[366,376], m4:[336,388], m5:[300,378], m6:[276,362], m7:[250,346], m8:[240,362], m9:[214,372], m10:[212,384], m11:[182,374], m12:[154,352], m13:[158,328], m14:[140,314],
  // inland
  n1:[430,116], n2:[436,146], n3:[456,186], n4:[496,192], n5:[540,156], n6:[584,142], n7:[640,154], n8:[684,130], n9:[726,152], n10:[776,150],
  o1:[478,234], o2:[496,288], o3:[448,302], o4:[394,334], o5:[348,352], o6:[344,300], o7:[300,280], o8:[250,296], o9:[204,284],
  q1:[562,290], q2:[602,284], q3:[540,344], q4:[498,352], q5:[524,396], q6:[528,410], q7:[562,402], q8:[598,396], q9:[632,390], q10:[656,386], q11:[676,372], q12:[694,344], q13:[706,318], q14:[700,284],
  q15:[790,264], q16:[812,268], q17:[864,300],
  r1:[572,424], r2:[578,447], r3:[581,472], r4:[604,428], r5:[624,434], r6:[666,422], r7:[682,446], r8:[698,482],
  // Hong Kong Island
  i1:[480,526], i2:[498,512], i3:[526,506], i4:[552,514], i5:[572,516], i6:[592,506], i7:[616,498], i8:[646,512], i9:[664,518], i10:[688,532], i11:[708,560], i12:[700,580],
  j1:[506,548], j2:[532,552], j3:[560,558], j4:[572,570], j5:[604,566], j6:[636,564], j7:[664,570], j8:[684,574],
  s1:[496,560], s2:[514,578], s3:[548,584], s4:[562,612], s5:[572,590], s6:[596,582], s7:[606,602], s8:[632,612], s9:[636,650], s10:[642,674], s11:[656,668], s12:[650,634], s13:[658,602], s14:[680,592], s15:[692,618], s16:[694,652], s17:[712,656], s18:[704,622], s19:[708,594],
};
// 每區由幾圈組成（第一圈係主體，個名擺喺嗰度）：寫點嘅名，或者直接寫「x,y」。次序就係鍵盤 Tab 嘅次序。
export const PLACES = [
  { id: 'central', r: ['i1 i2 i3 i4 j3 j2 j1'] }, { id: 'wanchai', r: ['i4 i5 i6 j5 j4 j3'] }, { id: 'eastern', r: ['i6 i7 i8 i9 i10 i11 i12 j8 j7 j6 j5'] },
  { id: 'southern', r: ['i1 j1 j2 j3 j4 j5 j6 j7 j8 i12 s19 s18 s17 s16 s15 s14 s13 s12 s11 s10 s9 s8 s7 s6 s5 s4 s3 s2 s1', '526,592 540,594 554,604 548,612 532,604'] },
  { id: 'ytm', r: ['r2 r3 k11 k12 k13 k14 k15'] }, { id: 'shamshuipo', r: ['q6 q7 r1 r2 k15 k16 k17 k18 k19'] },
  { id: 'kowlooncity', r: ['r1 r4 r5 k5 k6 k7 k8 k9 k10 k11 r3 r2'] }, { id: 'wongtaisin', r: ['q7 q8 q9 q10 r6 r5 r4 r1'] }, { id: 'kwuntong', r: ['r5 r6 r7 r8 k1 k2 k3 k4 k5'] },
  { id: 'kwaitsing', r: ['l4 q4 q3 q5 q6 k19 k18 l2 l3', '430,394 446,384 464,392 470,410 484,434 460,440 438,442 434,420'] },
  { id: 'tsuenwan', r: ['o2 q1 q3 q4 l4 m1 m2 m3 m4 o5 o4 o3', '286,463 312,438 344,426 370,404 382,412 382,440 380,464', '384,394 394,392 396,410 386,412'] },
  { id: 'tuenmun', r: ['a1 a2 o9 o8 o7 o6 o4 o5 m4 m5 m6 m7 m8 m9 m10 m11 m12 m13 m14'] },
  { id: 'yuenlong', r: ['a2 a3 a4 a5 a6 a7 a8 a9 a10 a11 a12 a13 a14 a15 n1 n2 n3 n4 o1 o2 o3 o4 o6 o7 o8 o9'] },
  { id: 'north', r: ['a15 b1 b2 b3 b4 b5 b6 b7 b8 b9 b10 b11 b12 b13 b14 b15 b16 b17 b18 b19 b20 n10 n9 n8 n7 n6 n5 n4 n3 n2 n1', '764,40 784,38 802,44 798,58 780,62 776,50', '764,84 776,74 780,92 796,84 806,96 798,116 782,108 768,104'] },
  { id: 'taipo', r: ['n4 n5 n6 n7 n8 n9 n10 b20 c1 c2 c3 c4 c5 c6 c7 c8 c9 c10 c11 c12 q2 q1 o2 o1', 'c20 d1 d2 d3 d4 d5 d6 d7 d8 d9 d10 d11 d12 d13 d14 d15 d16 q17 q16 q15 d2 q13 q14', '868,164 882,160 888,178 878,194 868,186'] },
  { id: 'shatin', r: ['q1 q2 c12 c13 c14 c15 c16 c17 c18 c19 c20 q14 q13 q12 q11 q10 q9 q8 q7 q6 q5 q3'] },
  { id: 'saikung', r: ['q13 d2 q15 q16 q17 d16 e1 e2 e3 e4 e5 e6 e7 e8 e9 e10 e11 e12 e13 e14 e15 e16 e17 e18 e19 e20 e21 e22 e23 e24 e25 e26 e27 e28 r8 r7 r6 q10 q11 q12', '770,356 790,350 806,362 822,380 812,408 796,404 786,384 772,376', '808,418 824,416 828,436 812,440', '750,570 768,562 778,576 768,592 752,590'] },
  { id: 'islands', r: ['28,602 48,584 74,562 80,540 104,532 118,516 150,506 186,508 218,502 246,486 270,466 286,463 380,464 378,476 340,474 322,492 330,516 322,540 328,556 306,578 318,606 316,630 296,640 266,634 258,616 238,602 212,612 196,622 176,622 180,644 160,654 142,642 112,640 96,652 72,656 44,672 34,650 24,632', '90,436 158,416 226,440 224,456 198,452 192,486 162,488 128,482 122,456 94,446', '460,628 478,598 492,602 494,622 508,644 548,648 534,668 512,672 510,692 490,704 476,696 482,666 470,644', '318,662 336,632 354,628 344,648 356,656 340,670', '336,564 360,562 364,578 356,592 344,578', '698,716 712,700 734,712 726,736 708,738'] },
];
/** The playable scene in each place, if there is one yet. */
export const scene = (id) => DISTRICTS.find((d) => (d.map || d.id) === id && d.zone !== 'special');

const noise = (a, b, k) => { const s = Math.sin(a * 12.9898 + b * 78.233 + k * 37.719) * 43758.5453; return s - Math.floor(s) - 0.5; };
/** A line between two points, roughened the same way whichever side it is drawn from. Shores are rougher than the lines between districts. */
function rough(a, b, k, n = 3) {
  if (!n || Math.hypot(a[0] - b[0], a[1] - b[1]) < 6) return [a]; const flip = a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]), [p, q] = flip ? [b, a] : [a, b], d = noise(p[0] + q[0], p[1] + q[1], n) * k, m = [(p[0] + q[0]) / 2 - (q[1] - p[1]) * d, (p[1] + q[1]) / 2 + (q[0] - p[0]) * d];
  return [...rough(a, m, k, n - 1), ...rough(m, b, k, n - 1)];
}
/** Kowloon and the harbour are small and crowded, so the map swells gently around them, the way a magnifying glass does. */
const swell = ([x, y]) => { const u = x - 588, v = y - 474, r = Math.hypot(u, v) || 1, k = 1 + 170 * Math.tanh(r / 90) / r; return [u * k, v * k * 1.08]; };
const uses = {}, edge = (a, b) => [a, b].map(String).sort().join('|'), rings = PLACES.map((p) => p.r.map((r) => r.split(' ').map((k) => P[k] || k.split(',').map(Number)))), sides = (r, f) => r.map((a, i) => f(a, r[(i + 1) % r.length]));
for (const place of rings) for (const r of place) sides(r, (a, b) => { const k = edge(a, b); uses[k] = (uses[k] || 0) + 1; });
const lands = rings.map((place) => place.map((r) => sides(r, (a, b) => rough(a, b, uses[edge(a, b)] > 1 ? 0.14 : 0.42)).flat().map(swell))), all = lands.flat(2), lo = [0, 1].map((i) => Math.min(...all.map((p) => p[i]))), K = (SIZE[0] - 12) / (Math.max(...all.map((p) => p[0])) - lo[0]);
for (const p of all) { p[0] = (p[0] - lo[0]) * K + 6; p[1] = (p[1] - lo[1]) * K + 6; }
/** SVG path of one place. */
export const shape = (i) => lands[i].map((r) => 'M' + r.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z').join('');
/** The roomiest spots for a name in one place: for each proportion, the middle and half height of the largest box that fits on its main land. */
const rooms = (i) => {
  const r = lands[i][0], xs = r.map((p) => p[0]), ys = r.map((p) => p[1]), inside = (x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  const fits = (x, y, h, k) => { for (let i = -4; i <= 4; i++) { const u = i / 4; if (!inside(x + u * h * k, y - h) || !inside(x + u * h * k, y + h) || !inside(x - h * k, y + u * h) || !inside(x + h * k, y + u * h)) return false; } return true; };
  return [0.7, 1, 1.6, 2.4, 3.4].map((k) => { let h = 2, at = null; for (let y = Math.min(...ys); y < Math.max(...ys); y += 1.5) for (let x = Math.min(...xs); x < Math.max(...xs); x += 1.5) while (inside(x, y) && fits(x, y, h + 0.5, k)) { h += 0.5; at = [x, y]; } return { at, w: 2 * h * k, h: 2 * h }; }).filter((o) => o.at);
};

const SVG = 'http://www.w3.org/2000/svg', $ = (s) => document.querySelector(s);
/** The picker window. got: stamps collected so far; here(): the chosen district; pick(id): choose one; block(on): switch off the page behind. */
export function picker({ got, here, pick, block }) {
  const box = $('#map'), svg = $('#mapsvg'), info = $('#mapinfo'), trips = DISTRICTS.filter((d) => d.zone === 'special'); spots = []; let shown = null;
  svg.setAttribute('viewBox', `0 0 ${SIZE.join(' ')}`);
  // The wide, unseen outlines lie under every district, so the sea beside a small one belongs to it too. The unseen discs lie on top, one under each name, so a fingertip on a name always finds its district.
  svg.innerHTML = `${PLACES.map((p, i) => `<path class="near" data-place="${p.id}" d="${shape(i)}"/>`).join('')}${PLACES.map((p, i) => `<g role="button" tabindex="0" data-place="${p.id}"><path d="${shape(i)}"/></g>`).join('')}${PLACES.map((p) => `<circle data-place="${p.id}"/>`).join('')}<path id="maphere"/><path id="mapring"/>${PLACES.map((p) => `<text data-name="${p.id}" aria-hidden="true"></text>`).join('')}`;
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
  /** Set each name inside its district, in whichever spot and number of lines lets it be largest. Below a readable size it may lean over the border instead, but never into another name. */
  function names() {
    const px = 1 / (svg.getScreenCTM()?.a || 1), set = PLACES.map((p, n) => {
      const e = svg.querySelector(`[data-name=${p.id}]`), words = t('map.place.' + p.id).split(/\s+/), long = {}; e.style.fontSize = ''; const size = parseFloat(getComputedStyle(e).fontSize), wide = (s) => long[s] ??= (e.textContent = s, e.getComputedTextLength()); let best = null;
      for (let cut = 0; cut < 2 ** (words.length - 1); cut++) {
        const lines = [words[0]]; words.slice(1).forEach((w, i) => { if (cut >> i & 1) lines.push(w); else lines[lines.length - 1] += ' ' + w; }); const W = Math.max(...lines.map(wide)) + 3, H = lines.length * size * 1.08;
        for (const o of spots[n] ||= rooms(n)) { const k = Math.min(1, o.w / W, o.h / H); if (!best || k > best.k + 0.02 || (k > best.k - 0.02 && o.h * o.w > best.o.h * best.o.w && lines.length <= best.lines.length)) best = { k, o, lines, W, H, e, size, p }; }
      }
      best.k = Math.max(best.k, Math.min(1, 8.6 * px / size)); return best;
    });
    for (let i = 0; i < 12; i++) for (const a of set) for (const b of set) if (a !== b && Math.abs(a.o.at[0] - b.o.at[0]) < (a.W * a.k + b.W * b.k) / 2 && Math.abs(a.o.at[1] - b.o.at[1]) < (a.H * a.k + b.H * b.k) / 2) { a.k *= 0.96; b.k *= 0.96; }
    for (const { k, o, lines, e, size, p } of set) {
      const disc = svg.querySelector(`circle[data-place=${p.id}]`); for (const [a, v] of [['cx', o.at[0]], ['cy', o.at[1]], ['r', 13 * px]]) disc.setAttribute(a, v.toFixed(1)); e.textContent = ''; e.style.fontSize = `${size * k}px`;
      lines.forEach((s, i) => { const l = document.createElementNS(SVG, 'tspan'); l.setAttribute('x', o.at[0].toFixed(1)); l.setAttribute('y', (o.at[1] + ((i - (lines.length - 1) / 2) * 1.08 + 0.35) * size * k).toFixed(1)); l.textContent = s; e.append(l); });
    }
  }
  /** Colours, names and stamp counts, straight from the data. */
  function draw() {
    for (const p of PLACES) { const d = scene(p.id), g = svg.querySelector(`g[data-place=${p.id}]`), r = read({ place: p.id }); for (const e of [g, svg.querySelector(`[data-name=${p.id}]`)]) { e.classList.toggle('soon', !d); e.style.setProperty('--c', d ? d.c : ''); } g.setAttribute('aria-disabled', !d); g.setAttribute('aria-label', d ? `${r.name}: ${r.mood}. ${t('hud.stamps')} ${count(d)}` : `${r.name}: ${r.mood}`); d && d.id === here() ? g.setAttribute('aria-current', 'true') : g.removeAttribute('aria-current'); }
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
