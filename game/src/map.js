// 地圖揀區：簡化香港地圖，十八區逐區可撳。形狀睇住 OpenStreetMap 同維基共享嘅香港地圖做參考，自己重新落點畫，冇搬佢哋嘅檔案或者數據；唔係官方界線。
// 加新地區唔使改呢個檔：data.js 有嗰區（id 同 districts.svg 嘅 data-place 一樣，或者用 map 指去邊區），地圖就自動著色同撳得入。
import { DISTRICTS } from './districts/data.js';
import { t, format } from './i18n.js';
import thumbs from 'thumbs';

/** The playable scene in each place, if there is one yet. */
export const scene = (id) => DISTRICTS.find((d) => (d.map || d.id) === id && d.zone !== 'special');

const SVG = 'http://www.w3.org/2000/svg', $ = (s) => document.querySelector(s);
/** The picker window. got: stamps collected so far; here(): the chosen district; pick(id): choose one; block(on): switch off the page behind. */
export function picker({ got, here, pick, block }) {
  const box = $('#map'), svg = $('#mapsvg'), info = $('#mapinfo'), trips = DISTRICTS.filter((d) => d.zone === 'special'); let shown = null;
  // Keep paths below the leaders, with text and hit targets above all the land.
  const places = [...svg.querySelectorAll('g[data-place]')].map((g) => {
    const path = g.querySelector('path'), { x, y, callout } = path.dataset;
    g.setAttribute('role', 'button');
    g.setAttribute('tabindex', '0');
    const leader = document.createElementNS(SVG, 'line');
    leader.setAttribute('x1', x);
    leader.setAttribute('y1', y);
    svg.append(leader);
    const disc = document.createElementNS(SVG, 'circle'), text = document.createElementNS(SVG, 'text');
    disc.dataset.place = text.dataset.place = text.dataset.name = g.dataset.place;
    disc.setAttribute('aria-hidden', 'true');
    text.setAttribute('aria-hidden', 'true');
    return { id: g.dataset.place, g, text, disc, leader, x: +x, y: +y, alt: callout?.split(' ').map(Number) };
  });
  for (const p of places) svg.append(p.text, p.disc);
  $('#maptrips div').innerHTML = trips.map((d) => `<button data-trip="${d.id}"><b></b><small></small></button>`).join('');
  const count = (d) => `${format(d.marks.filter((m) => got.has(m.id)).length)} / ${format(d.marks.length)}`;
  const of = (el) => { const e = el?.closest?.('[data-place],[data-trip]'); return e && box.contains(e) ? e.dataset : null; };
  const read = (o) => { const d = o.trip ? DISTRICTS.find((x) => x.id === o.trip) : scene(o.place), name = o.trip ? t(`district.${o.trip}.name`) : t('map.place.' + o.place), own = d && t(`district.${d.id}.name`); return { d, name: d && d.map ? `${name} · ${own}` : name, mood: d ? t(`district.${d.id}.mood`) : t('map.soon') }; };
  /** Light up a place and say what is there. tap: chosen with a finger, so offer a button to go on. */
  function show(o, tap = false) {
    shown = o; const { d, name, mood } = read(o), pic = d && thumbs['district-' + d.id]; info.querySelector('b').textContent = name; info.querySelector('span').textContent = mood; info.querySelector('i').textContent = d ? `${t('hud.stamps')} ${count(d)}` : ''; info.classList.toggle('soon', !d);
    const img = info.querySelector('img'); if (pic) img.src = pic; img.style.visibility = pic ? 'visible' : 'hidden'; $('#mapgo').hidden = !(tap && d); for (const p of places) p.g.classList.toggle('highlight', p.id === o.place);
    for (const b of box.querySelectorAll('[data-trip]')) b.classList.toggle('on', b.dataset.trip === o.trip);
  }
  const home = () => { const d = DISTRICTS.find((x) => x.id === here()); return d.zone === 'special' ? { trip: d.id } : { place: d.map || d.id }; };
  function go(o) { const { d } = read(o); if (!d) return show(o); open(false, true); pick(d.id); }
  // Move labels into the sea when their touch targets would crowd the peninsula.
  // Measure each translation at a common size, then fit one or two lines to its slot.
  function names() {
    const scale = svg.getScreenCTM()?.a || 1, compact = scale < 0.56;
    for (const { id, x, y, alt, leader, text, disc } of places) {
      const name = t('map.place.' + id), words = name.split(/\s+/);
      const outside = alt && (compact || words.length > 1);
      const [cx, cy] = outside ? alt : [x, y];
      leader.style.display = outside ? '' : 'none';
      leader.setAttribute('x2', cx);
      leader.setAttribute('y2', cy);
      text.classList.toggle('callout', !!outside);
      const small = !!alt || id === 'wanchai' || id === 'kowlooncity';
      const width = id === 'kowlooncity' && compact ? 111 : outside ? 144 : small ? 71 : 149;
      const max = Math.min(compact ? (words.length > 1 ? 28 : 32) : 25, 20 / scale);
      const min = 8.6 / scale;
      text.style.fontSize = '30px';
      const measure = (s) => { text.textContent = s; return text.getComputedTextLength() / 30; };
      let lines = [name], size = width / measure(name);
      if (size < max) {
        for (let i = 1; i < words.length; i++) {
          const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
          const fit = width / Math.max(...pair.map(measure));
          if (fit > size) { lines = pair; size = fit; }
        }
      }
      size = Math.max(min, Math.min(size, max));
      text.style.fontSize = size + 'px';
      text.replaceChildren();
      lines.forEach((s, i) => {
        const span = document.createElementNS(SVG, 'tspan');
        span.setAttribute('x', cx);
        span.setAttribute('y', cy + (i - (lines.length - 1) / 2) * size * 1.1);
        span.setAttribute('dominant-baseline', 'central');
        span.textContent = s;
        text.append(span);
        if (span.getComputedTextLength() > width) {
          span.setAttribute('textLength', width);
          span.setAttribute('lengthAdjust', 'spacingAndGlyphs');
        }
      });
      disc.setAttribute('cx', cx);
      disc.setAttribute('cy', cy);
      disc.setAttribute('r', 14 / scale);
    }
  }
  /** Colours, names and stamp counts, straight from the data. */
  function draw() {
    for (const { id, g } of places) {
      const d = scene(id), r = read({ place: id });
      g.classList.toggle('soon', !d);
      g.style.setProperty('--c', d ? d.c : '');
      g.setAttribute('aria-disabled', !d);
      g.setAttribute('aria-label', d ? `${r.name}: ${r.mood}. ${t('hud.stamps')} ${count(d)}` : `${r.name}: ${r.mood}`);
      if (d && d.id === here()) g.setAttribute('aria-current', 'true');
      else g.removeAttribute('aria-current');
    }
    for (const d of trips) { const b = box.querySelector(`[data-trip=${d.id}]`); b.querySelector('b').textContent = t(`district.${d.id}.name`); b.querySelector('small').textContent = count(d); b.setAttribute('aria-current', d.id === here()); b.style.setProperty('--c', d.c); }
    show(home());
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
