// 語言引擎。呢度同 main.js 都冇任何譯文：所有文字喺 locales/*.json，打包時自動收集。
// 加新語言只需要加一個 JSON 檔，唔使改程式，見 CONTRIBUTING.md。
import FILES from 'locales';

const all = {}; let cur = 'zh-Hant', warned = new Set();
const leaf = (o, path) => { for (const k of path.split('.')) { if (o == null || typeof o !== 'object') return undefined; o = o[k]; } return typeof o === 'string' && o ? o : undefined; };
/** Adds or replaces a locale. `$meta`: name (as its own speakers write it), short (letters shown beside it), tag (BCP 47, for <html lang> and Intl), dir, match (browser tags it covers), fallback, order. */
export function register(code, data) { const m = data.$meta || {}; all[code] = { data, code, name: m.name || code, short: m.short || code.toUpperCase(), tag: m.tag || code, dir: m.dir === 'rtl' ? 'rtl' : 'ltr', match: m.match || [code], order: m.order ?? 99, chain: [...new Set([code, ...(m.fallback || []), ...(code.startsWith('zh') ? ['zh-Hant', 'en'] : ['en', 'zh-Hant'])])], f: {} }; }
export const unregister = (code) => { delete all[code]; };
for (const [code, data] of Object.entries(FILES)) register(code, data);

export const locales = () => Object.values(all).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
export const locale = () => all[cur];
export const exists = (code) => typeof code === 'string' && Object.hasOwn(all, code);
export function use(code) { if (exists(code)) cur = code; return all[cur]; }

/** Best locale for one language tag (zh_HK, de-AT…): the most specific `match` wins. */
export function match(tag) {
  const s = String(tag || '').trim().toLowerCase().replace(/_/g, '-'); let best = null, n = 0; if (!s) return null;
  for (const l of Object.values(all)) for (const m of [l.code, ...l.match].map((x) => x.toLowerCase())) if ((s === m || s.startsWith(m + '-')) && m.length > n) { best = l.code; n = m.length; } return best;
}
/** ?lang= in the address, then the player's saved choice, then the browser's own list in order, then Traditional Chinese. Nothing detected is ever saved: only a choice made by hand is. */
export function detect({ url = null, saved = null, browser = navigator.languages || [navigator.language] } = {}) { return match(url) || (exists(saved) ? saved : null) || browser.map(match).find(Boolean) || 'zh-Hant'; }

/* Numbers and dates always go through Intl. In a text: {n:number} {n:meter} {d:year} {d:month} {d:day}. Dates are 'YYYY', 'YYYY-MM' or 'YYYY-MM-DD'. */
const KIND = {
  number: ['NumberFormat', {}], meter: ['NumberFormat', { style: 'unit', unit: 'meter', unitDisplay: 'short', maximumFractionDigits: 0 }], year: ['DateTimeFormat', { year: 'numeric', timeZone: 'UTC' }], month: ['DateTimeFormat', { year: 'numeric', month: 'long', timeZone: 'UTC' }], day: ['DateTimeFormat', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }],
};
export function format(value, kind = 'number', l = all[cur]) { const [type, o] = KIND[kind] || KIND.number; let f = l.f[kind]; if (!f) { try { f = new Intl[type](l.tag, o); } catch { f = new Intl[type]('en', o); } l.f[kind] = f; } return f.format(type === 'DateTimeFormat' ? Date.UTC(+String(value).slice(0, 4), (+String(value).slice(5, 7) || 1) - 1, +String(value).slice(8, 10) || 1) : value); }

/** Text for a key. A missing or empty entry falls back along the chain; a player never sees a key name. */
export function t(key, vars = {}) {
  for (const code of all[cur].chain) { const l = all[code], s = l && leaf(l.data, key); if (s === undefined) continue; return s.replace(/\{(\w+)(?::(\w+))?\}/g, (_, k, kind) => vars[k] == null ? '' : kind ? format(vars[k], kind, l) : vars[k]); }
  if (!warned.has(key)) { warned.add(key); console.warn('i18n: no text for', key); } return '';
}
/** Every key a locale defines, for checks. */
export const keysOf = (code) => { const walk = (o, p = '') => Object.entries(o).flatMap(([k, v]) => k === '$meta' ? [] : typeof v === 'object' ? walk(v, p + k + '.') : [p + k]); return walk(all[code].data); };
export const raw = (code, key) => leaf(all[code].data, key);
