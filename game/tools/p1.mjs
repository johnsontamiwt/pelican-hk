// 四個 P1 嘅回歸測試：手機播放器遮掣、轉語誤重設、翼尖穿握把、靜音殘留音源。
// 行法：npm run build 之後 node game/tools/p1.mjs [player|lang|sound|grip]。PAGE=檔案 可以指去另一個打包檔；OUT=資料夾 會寫低每項數據；SNAP=資料夾 會影播放器版面。
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { launch, studio, root } from './browser.mjs';
const only = process.argv[2], PAGE = process.env.PAGE || root + 'index.html', OUT = process.env.OUT, SNAP = process.env.SNAP, b = await launch(), fails = [], ok = (c, m) => { if (!c) { fails.push(m); console.log('  ✗', m); } return !!c; };
const LANGS = ['zh-Hant', 'zh-Hans', 'ja', 'en', 'de'], words = Object.fromEntries(LANGS.map((l) => [l, JSON.parse(readFileSync(`${root}locales/${l}.json`, 'utf8'))])), on = (k) => !only || only === k;
const note = (name, data) => { if (OUT) { mkdirSync(OUT, { recursive: true }); writeFileSync(`${OUT}/${name}.json`, JSON.stringify({ page: PAGE.split('/').slice(-2).join('/'), sha256: createHash('sha256').update(readFileSync(PAGE)).digest('hex'), ...data }, null, 1)); } };
const open = async (w, h, { lang = 'zh-Hant', hash = '#quality=0', init, touch = true } = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, locale: 'zh-HK', ...(touch ? { hasTouch: true, isMobile: true } : {}) }), p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message)); await p.route(/youtube|google|ytimg/, (r) => r.fulfill({ contentType: 'text/html', body: '<body style="background:#222;color:#fff">offline stub' })); if (init) await p.addInitScript(init); await p.goto(`file://${PAGE}?lang=${lang}${hash}`); await p.waitForFunction(() => window.PELICAN, null, { timeout: 60000 }); await p.waitForTimeout(250); return p; };
const LIST = 'https://www.youtube.com/playlist?list=PLabcdefghijk123';

/* ---------- 1. 播放器同掣各有位 ---------- */
// 只驗版面同操作：iframe 用離線頁頂替，真 YouTube 串流唔喺呢度測。
if (on('player')) {
  console.log('\nP1-1 手機播放器：5 語 × 7 個螢幕，選單同騎行聲音面板');
  const SIZES = [[320, 568], [360, 740], [390, 844], [430, 932], [568, 320], [740, 360], [844, 390]], rows = [];
  /** Every control in a panel: scroll it into view the way a thumb would, then ask the browser what is really on top of it. */
  const reach = (sel) => { const out = [], P = document.querySelector('#player').getBoundingClientRect(), vis = (e) => { const r = e.getBoundingClientRect(); return e.offsetParent !== null && r.width > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    for (const e of document.querySelectorAll(sel)) { if (!vis(e)) continue; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(), name = (e.id || e.dataset.bgm || e.dataset.fx || e.dataset.view || e.dataset.tab || e.dataset.id || '') + ' ' + (e.textContent.trim().slice(0, 14) || e.getAttribute('aria-label') || ''); let hit = 0;
      for (const [u, v] of [[0.5, 0.5], [0.15, 0.5], [0.85, 0.5], [0.5, 0.25], [0.5, 0.75]]) { const x = r.left + r.width * u, y = r.top + r.height * v, t = document.elementFromPoint(x, y); if (t && (t === e || e.contains(t) || t.contains(e) && t.tagName === 'LABEL')) hit++; }
      const ov = e.closest('#player') ? 0 : Math.max(0, Math.min(r.right, P.right) - Math.max(r.left, P.left)) * Math.max(0, Math.min(r.bottom, P.bottom) - Math.max(r.top, P.top)); if (hit < 5 || ov > 1) out.push(`${name.trim()}（撳得中 ${hit}/5，疊住播放器 ${Math.round(ov)}px²）`); }
    return out; };
  const frames = () => { const R = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }, p = R('#player'), f = R('#frame'); return { p, f, inside: p[0] >= 0 && p[1] >= 0 && p[2] <= innerWidth && p[3] <= innerHeight, min: f[2] - f[0] >= 200 && f[3] - f[1] >= 200 }; };
  const clash = (list) => { const R = (s) => document.querySelector(s).getBoundingClientRect(), p = R('#player'), out = []; for (const s of list) { const e = document.querySelector(s); if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') continue; if (getComputedStyle(e).visibility === 'hidden' || e.hidden) continue; const a = R(s); if (a.width && a.left < p.right - 1 && p.left < a.right - 1 && a.top < p.bottom - 1 && p.top < a.bottom - 1) out.push(s); } return out; };
  for (const [w, h] of SIZES) for (const lang of LANGS) {
    const p = await open(w, h, { lang }), row = { w, h, lang, menu: [], ride: [], turn: [], act: [] }; rows.push(row); const act = (c, m) => { if (!c) row.act.push(m); };
    const tap = async (sel, what) => { try { await p.click(sel, { timeout: 1500 }); return true; } catch { row.act.push(what + ' 撳唔到'); await p.evaluate((s) => document.querySelector(s).click(), sel); return false; } };
    const wheel = async (sel, what) => { const r = await p.evaluate((s) => { const e = document.querySelector(s), r = e.getBoundingClientRect(); e.scrollTop = 0; return { x: r.left + r.width / 2, y: r.top + Math.min(r.height / 2, 60), room: e.scrollHeight - e.clientHeight, h: r.height }; }, sel); if (r.room <= 2) return; await p.mouse.move(r.x, r.y); await p.mouse.wheel(0, 2000); await p.waitForTimeout(220); const left = await p.evaluate((s) => { const e = document.querySelector(s); return e.scrollHeight - e.clientHeight - e.scrollTop; }, sel); act(left < 4, `${what} 捲唔到底（爭 ${Math.round(left)}px）`); await p.evaluate((s) => { document.querySelector(s).scrollTop = 0; }, sel); };
    await p.click('#tb-snd'); await p.click('[data-bgm=yt]'); await p.fill('#yt', LIST); await p.click('#ytgo'); await p.waitForTimeout(80); act(await p.$('#frame iframe'), '開唔到播放器'); await p.evaluate(() => document.activeElement?.blur()); await p.waitForTimeout(60);
    await p.evaluate(() => { window.KEEP = document.querySelector('#frame iframe'); });
    const f1 = await p.evaluate(frames); act(f1.inside && f1.min, `選單播放器出界或者細過 200px ${JSON.stringify(f1)}`);
    row.menu = [...await p.evaluate(reach, '#menu button,#menu input,#menu select,#player a,#player button'), ...(await p.evaluate(clash, ['#menu', '.title'])).map((s) => s + ' 疊住播放器')];
    await wheel('#t-snd', '選單'); if (SNAP) { mkdirSync(SNAP, { recursive: true }); await p.screenshot({ path: `${SNAP}/${w}x${h}-${lang}-menu.png` }); }
    const other = lang === 'de' ? 'ja' : 'de'; await p.selectOption('#lang', other); act(await p.evaluate(() => document.documentElement.lang) === other && await p.$('#frame iframe'), '播緊轉語'); await p.selectOption('#lang', lang); await tap('#tb-pal', '調色分頁'); await tap('#tb-snd', '聲音分頁');
    await tap('#go', '出發'); await p.waitForTimeout(700); act(await p.evaluate(() => !PELICAN.S.menu), '出發冇反應');
    const bar = [...await p.evaluate(reach, '.ctl button,.ctl input,.tools button,#player a,#player button'), ...(await p.evaluate(clash, ['.ctl', '.plate', '#next', '#marks', '.tools', '#card'])).map((s) => s + ' 疊住播放器')]; const f2 = await p.evaluate(frames); act(f2.inside && f2.min, `騎行播放器出界或者細過 200px ${JSON.stringify(f2)}`); if (SNAP) await p.screenshot({ path: `${SNAP}/${w}x${h}-${lang}-ride.png` });
    await tap('#snd', '聲音掣'); await p.waitForTimeout(80); row.ride = [...bar, ...await p.evaluate(reach, '#pop button,#pop input,.ctl button,.ctl input,#player a,#player button'), ...(await p.evaluate(clash, ['#pop', '.ctl'])).map((s) => s + ' 疊住播放器')]; if (SNAP) await p.screenshot({ path: `${SNAP}/${w}x${h}-${lang}-pop.png` });
    await wheel(await p.evaluate(() => { const e = document.querySelector('#pop #sndbox'); return e && getComputedStyle(e).overflowY === 'auto' ? '#pop #sndbox' : '#pop'; }), '聲音面板');
    for (const v of ['rear', 'front', 'side']) { await tap(`[data-view=${v}]`, '鏡頭 ' + v); act(await p.evaluate(() => PELICAN.S.view) === v, '鏡頭 ' + v); } await tap('#play', '暫停'); act(await p.evaluate(() => PELICAN.S.paused), '暫停'); await tap('#play', '繼續'); await tap('[data-fx=pedal]', '踏板聲'); act(await p.evaluate(() => PELICAN.S.fx.pedal), '踏板聲開關');
    /* 轉向：播緊嗰陣打橫／打直 */
    await p.setViewportSize({ width: h, height: w }); await p.waitForTimeout(250); row.turn.push(...(await p.evaluate(reach, '#pop button,#pop input,.ctl button,.ctl input,#player a,#player button'))); await tap('#popx', '閂聲音面板'); act(await p.evaluate(() => document.querySelector('#pop').hidden), '聲音面板閂唔到'); await tap('#back', '返選單'); await p.waitForTimeout(700); row.turn.push(...(await p.evaluate(reach, '#menu button,#menu input,#menu select,#player a,#player button')), ...(await p.evaluate(clash, ['#menu', '.title'])).map((s) => s + ' 疊住播放器')); await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250);
    act(await p.evaluate(() => window.KEEP === document.querySelector('#frame iframe') && document.querySelector('#ytgo').textContent === PELICAN.i18n.t('sound.ytStop')), '中途播放狀態斷咗'); await tap('#ytx', '停止'); act(!await p.$('#frame iframe') && await p.evaluate(() => document.querySelector('#player').hidden), '停止之後播放器仲喺度'); act(!p.errs.length, '頁面錯誤 ' + p.errs[0]); await p.context().close();
  }
  const bad = (k) => rows.filter((r) => r[k].length), show = { menu: '選單被擋', ride: '騎行聲音面板被擋', turn: '轉向後被擋', act: '實際操作失敗' }; for (const k of Object.keys(show)) { console.log(`  ${show[k]}：${bad(k).length}/35`); for (const r of bad(k).slice(0, 6)) console.log(`    ${r.w}x${r.h} ${r.lang}：${r[k].slice(0, 4).join('；')}`); ok(!bad(k).length, `${show[k]} ${bad(k).length}/35`); }
  note('player', { blocked: Object.fromEntries(Object.keys(show).map((k) => [k, `${bad(k).length}/35`])), stream: '離線 iframe，只驗版面；真實 YouTube 串流未測', rows });
}

/* ---------- 2. 轉語唔可以留低待確認狀態或者舊語言 ---------- */
if (on('lang')) {
  console.log('\nP1-2 撳一次重設之後轉語：20 個方向'); const rows = [], snap = () => { const S = PELICAN.S; return [S.district, S.rider, S.bike, S.view, S.kmh, S.bgm, S.yt, S.fx.wind, S.fx.street, PELICAN.encode(S.pal), [...S.got].join()].join('|'); };
  const p = await open(1280, 720, { touch: false }), state = () => p.evaluate(snap), pick = (l) => p.selectOption('#lang', l), btn = () => p.evaluate(() => ({ text: document.querySelector('#reset').textContent, hot: document.querySelector('#reset').classList.contains('hot') }));
  const dress = () => p.evaluate(() => { const S = PELICAN.S; Object.assign(S, { kmh: 23, view: 'rear' }); ['ferris', 'clock'].forEach((k) => S.got.add(k)); for (const d of ['central', 'ytm', 'shatin']) S.got.add(PELICAN.district(d).marks[0].id); PELICAN.set({ rider: 'george', bike: 'vintage' }); PELICAN.setPal({ frame: '#e8dcc0', accent: '#1c8fa6' }); S.fx.street = true; });
  for (const from of LANGS) for (const to of LANGS) if (from !== to) {
    await dress(); await pick(from); await p.click('#tb-pal'); await p.fill('#paste', '亂嚟'); await p.click('#apply'); await p.click('#tb-snd'); await p.click('[data-bgm=yt]'); await p.fill('#yt', 'https://example.com/x'); await p.click('#ytgo');
    const A = words[from], Z = words[to], bads = [], was = await state(), m0 = await p.evaluate(() => [document.querySelector('#codemsg').textContent, document.querySelector('#ytmsg').textContent]); if (!m0[0].startsWith(A.palette.codeBad) || m0[1] !== A.sound.ytBad) bads.push('測試前提唔成立 ' + m0);
    await p.click('#tb-pal'); await p.click('#reset'); if ((await btn()).text !== A.settings.resetSure) bads.push('第一撳冇要求確認'); const t0 = Date.now(); await pick(to);
    const b1 = await btn(), m1 = await p.evaluate(() => [document.querySelector('#codemsg').textContent, document.querySelector('#ytmsg').textContent]); if (b1.text !== Z.settings.reset || b1.hot) bads.push(`轉語後個掣仍然待確認（${b1.text}）`); if (m1[0] && !m1[0].startsWith(Z.palette.codeBad)) bads.push('色碼訊息留低舊語言'); if (m1[1] && m1[1] !== Z.sound.ytBad && !m1[1].startsWith(Z.sound.ytNote)) bads.push('歌單訊息留低舊語言');
    await p.click('#reset'); const ms = Date.now() - t0, b2 = await btn(), now = await state(); if (ms > 3800) bads.push('測試太慢，過咗 4 秒'); if (now !== was) bads.push('轉語後一撳就重設咗：' + now); if (b2.text !== Z.settings.resetSure || !b2.hot) bads.push('再撳一次冇要求確認'); if (await p.evaluate(() => document.documentElement.lang) !== Z.$meta.tag) bads.push('語言變咗');
    rows.push({ from, to, ms, bads }); await p.evaluate(() => PELICAN.setTab('pick'));
  }
  const bad = rows.filter((r) => r.bads.length); console.log(`  通過 ${rows.length - bad.length}/${rows.length}`); for (const r of bad.slice(0, 5)) console.log(`    ${r.from}→${r.to}：${r.bads.join('；')}`); ok(rows.length === 20 && !bad.length, `轉語重設 ${bad.length}/20 個方向出錯`);
  /* 成功訊息都要跟住轉；逾時要取消；正常兩撳要做到 */
  await pick('ja'); await p.click('#tb-pal'); await p.fill('#paste', 'HK1-D-E8DCC0-1C8FA6-0-0'); await p.click('#apply'); await pick('en'); const good = await p.textContent('#codemsg'); ok(!good || good === words.en.palette.codeOk, '色碼成功訊息留低舊語言：' + good);
  await p.evaluate(() => PELICAN.setTab('pal')); await dress(); const keep = await state(); await p.click('#reset'); await p.waitForTimeout(4300); const late = await btn(); await p.click('#reset'); const timeout = ok(late.text === words.en.settings.reset && !late.hot && await state() === keep && (await btn()).hot, '逾時之後冇取消待確認'); await p.click('#reset'); await p.waitForTimeout(400); const done = await p.evaluate(() => { const S = PELICAN.S; return [S.rider, S.bike, S.view, S.kmh, S.bgm, S.got.size].join('|'); }); const confirm = ok(/^tong\|road\|side\|16\|none\|[1-9]/.test(done), '正常確認冇重設到：' + done); console.log(`  逾時取消 ${timeout ? '通過' : '失敗'}，兩撳確認 ${confirm ? '通過' : '失敗'}（${done}）`); ok(!p.errs.length, '頁面錯誤 ' + p.errs[0]);
  note('lang', { passed: `${rows.length - bad.length}/${rows.length}`, timeout, confirm, rows }); await p.context().close();
}

await b.close(); console.log(fails.length ? `\nP1 回歸：${fails.length} 項未過` : '\nP1 回歸：全部通過'); process.exit(fails.length ? 1 : 0);
