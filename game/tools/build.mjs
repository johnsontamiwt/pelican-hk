// 將 game/src 同 Three.js 打包做一個自給自足嘅 index.html（唔會向外攞任何檔案）。
import { build } from 'esbuild';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
export const root = new URL('../..', import.meta.url).pathname;
const thumbs = { name: 'thumbs', setup(b) { // 選單縮圖：game/assets/thumbs/*.webp 直接嵌入
  const dir = root + 'game/assets/thumbs/';
  b.onResolve({ filter: /^thumbs$/ }, () => ({ path: 'thumbs', namespace: 'thumbs' }));
  b.onLoad({ filter: /.*/, namespace: 'thumbs' }, () => ({ contents: 'export default ' + JSON.stringify(Object.fromEntries((existsSync(dir) ? readdirSync(dir) : []).filter((f) => f.endsWith('.webp')).map((f) => [f.slice(0, -5), 'data:image/webp;base64,' + readFileSync(dir + f).toString('base64')]))) }));
} };
const locales = { name: 'locales', setup(b) { // 語言檔：locales/*.json 全部自動收集，檔名就係語言代碼
  const dir = root + 'locales/';
  b.onResolve({ filter: /^locales$/ }, () => ({ path: 'locales', namespace: 'locales' }));
  b.onLoad({ filter: /.*/, namespace: 'locales' }, () => ({ contents: 'export default ' + JSON.stringify(Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => { try { return [f.slice(0, -5), JSON.parse(readFileSync(dir + f, 'utf8'))]; } catch (e) { throw new Error(`locales/${f} 唔係正確 JSON：${e.message}`); } }))) }));
} };
export async function bundle(out = root + "index.html", minify = true) {
  const r = await build({ entryPoints: [root + 'game/src/main.js'], bundle: true, minify, write: false, format: 'iife', target: 'es2021', charset: 'utf8', legalComments: 'none', plugins: [thumbs, locales] });
  const js = r.outputFiles[0].text.replace(/<\/(script)/gi, '<\\/$1'), css = (await build({ entryPoints: [root + 'game/src/page.css'], minify: true, write: false, charset: 'utf8' })).outputFiles[0].text.trim();
  const html = readFileSync(root + 'game/src/page.html', 'utf8')
    .replace('<!--__DISTRICTS__-->', () => readFileSync(root + 'game/src/districts.svg', 'utf8').trim())
    .replace('/*__CSS__*/', () => css)
    .replace('/*__BUNDLE__*/', () => '/* 內含 three.js r187，MIT License，https://threejs.org */\n' + js);
  writeFileSync(out, html);
  return Buffer.byteLength(html);
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log(`index.html ${(await bundle() / 1048576).toFixed(2)} MB`);
