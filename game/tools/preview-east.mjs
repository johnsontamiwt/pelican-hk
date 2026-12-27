// QA only. Append a review sheet to a separate build. Never write the player's save.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { EAST } from '../src/districts/data.js';
import { ICONS } from '../src/icons.js';
import { root } from './build.mjs';

function review(routes, icons) {
  const ui = document.getElementById('east-sheet'), el = s => ui.querySelector(s);
  const labels = {
    'zh-Hant': ['D 批內容預覽 · 三區場景待製作', '試聽', '停止', '試玩 C 批'],
    'zh-Hans': ['D 批内容预览 · 三区场景待制作', '试听', '停止', '试玩 C 批'],
    en: ['Batch D preview · 3D scenes pending', 'Listen', 'Stop', 'Play Batch C'],
    ja: ['D 先行版 · 新しい3D風景は制作前です', '試聴', '停止', 'C 版で遊ぶ'],
    de: ['Vorschau D · 3D-Szenen folgen', 'Anhören', 'Stopp', 'Version C spielen'],
    fr: ['Aperçu D · Décors 3D à venir', 'Écouter', 'Arrêter', 'Jouer à la version C'],
  };
  let g, route = routes[0], source, audio, request = 0;
  const t = (key, vars) => g.i18n.t(key, vars);
  const words = () => labels[g.i18n.locale().code] || labels.en;
  function stop() {
    request++;
    source?.stop();
    source = null;
    el('.listen').textContent = '▶  ' + words()[1];
  }
  function draw() {
    stop();
    const [label, , , play] = words();
    el('small').textContent = label;
    el('.play').textContent = play;
    el('.ending').textContent = t('finish.replay');
    el('h2').textContent = t('district.' + route.id + '.story');
    ui.style.setProperty('--accent', route.c);
    el('nav').replaceChildren(...routes.map(r => {
      const b = document.createElement('button');
      b.textContent = t('district.' + r.id + '.name');
      b.setAttribute('aria-pressed', r === route);
      b.onclick = () => { route = r; draw(); };
      return b;
    }), el('.listen'));
    el('ol').innerHTML = route.marks.map(m => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[m.id]}"/></svg><div><b>${t('mark.' + m.id + '.name')}</b><p>${t('mark.' + m.id + '.fact', m.v)}</p></div><a href="${m.source}" target="_blank" rel="noopener noreferrer">${t('finish.source')} ↗</a></li>`).join('');
    ui.scrollTop = 0;
  }
  el('.listen').onclick = async () => {
    if (source) return stop();
    const id = ++request;
    audio ||= new AudioContext();
    el('.listen').textContent = '…';
    try {
      await audio.resume();
      const buffer = await g.song(route.id);
      if (request !== id) return;
      source = audio.createBufferSource();
      source.buffer = buffer;
      const volume = audio.createGain();
      volume.gain.value = 0.32;
      source.connect(volume).connect(audio.destination);
      source.onended = () => { if (id === request) stop(); };
      source.start();
      el('.listen').textContent = '■  ' + words()[2];
    } catch { if (request === id) el('.listen').textContent = '↻ ' + words()[1]; }
  };
  el('.ending').onclick = () => { stop(); document.getElementById('medal').click(); };
  el('.play').onclick = () => ui.close();
  ui.onclose = () => { stop(); g.manual(false); };
  const open = () => { g.manual(); el('select').value = g.i18n.locale().code; draw(); ui.showModal(); };
  document.getElementById('east-review').onclick = open;
  const start = () => {
    if (!window.PELICAN) return setTimeout(start, 80);
    g = window.PELICAN;
    el('select').innerHTML = document.getElementById('lang').innerHTML;
    el('select').onchange = e => { g.setLang(e.target.value); draw(); };
    open();
  };
  start();
}

const overlay = `<style>
#east-review{position:fixed;bottom:4px;left:5px;z-index:6;border-radius:16px;background:#204953;color:white;padding:5px 12px;font:600 13px system-ui}
#east-sheet{margin:auto;width:min(720px,96vw);max-height:94vh;max-height:94dvh;border:none;border-radius:18px;color:var(--ink);background:var(--paper);box-shadow:0 14px 48px #07162044;text-align:start}
#east-sheet::backdrop{background:#102934bd}
#east-sheet header{color:#fff;background:var(--accent);padding:18px 24px}
#east-sheet div.rowD,#east-sheet nav,#east-sheet footer{display:flex;align-items:center;justify-content:space-between;gap:6px}
#east-sheet h2{margin:12px 0 6px;font-size:clamp(19px,4vw,26px);line-height:1.35}
#east-sheet select{max-width:40%;color:inherit;font:inherit;font-size:14px;border:1px solid #fff8;background:var(--accent);padding:6px;border-radius:6px}
#east-sheet nav{justify-content:start;padding:10px 16px;flex-wrap:wrap}
#east-sheet button{min-height:40px;font-size:15px;font-weight:600;padding:6px 12px;border-radius:18px}
#east-sheet [aria-pressed=true],#east-sheet .ending{background:var(--accent);color:white}
#east-sheet .listen{margin-inline-start:auto;border:1px solid var(--accent);color:var(--accent)}
#east-sheet li{display:flex;gap:14px;align-items:center;border-top:1px solid #19323429;padding:12px 20px}
#east-sheet svg{width:35px;height:35px;padding:5px;border:1.5px solid;border-radius:50%;color:var(--accent);flex:none}
#east-sheet p{font-size:15px;line-height:1.5;margin-top:2px}
#east-sheet a{font-size:13px;margin-inline-start:auto;color:var(--accent);white-space:nowrap}
#east-sheet footer{padding:14px 18px;background:#eae0ca;position:sticky;bottom:0}
@media(max-width:560px){#east-sheet li{flex-wrap:wrap;gap:3px 10px;padding:9px 14px}#east-sheet li div{width:calc(100% - 46px)}#east-sheet a{padding:3px 0}#east-sheet nav{padding:8px}#east-sheet button{font-size:14px;padding:6px 10px}#east-sheet header{padding:14px}}
</style><button id="east-review">D · QA</button>
<dialog id="east-sheet" aria-labelledby="east-title">
<header><div class="rowD"><small></small><select aria-label="Language"></select></div><h2 id="east-title"></h2></header>
<nav></nav><ol></ol><footer><button class="play"></button><button class="ending"></button></footer></dialog>`;
const badges = Object.fromEntries(EAST.flatMap(d => d.marks.map(m => [m.id, ICONS[m.id]])));
const html = readFileSync(root + 'index.html', 'utf8').replaceAll('"pelican-hk"', '"pelican-hk-east-qa"');
const sheet = overlay.replace('<nav></nav>', '<nav><button class="listen"></button></nav>');
const script = `<script>(${review})(${JSON.stringify(EAST)},${JSON.stringify(badges)})</script>`;
mkdirSync(root + '.scratch', { recursive: true });
writeFileSync(root + '.scratch/Pelican-HK-Batch-D-QA.html', html.replace('</body>', () => sheet + script + '</body>'));
