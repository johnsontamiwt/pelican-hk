// 聲音：背景音樂同四種音效各自獨立開關，預設全部關。音效全部合成：
// 風聲跟車速；踏板聲每踩到底響一下，跟 cadence；鏈聲跟住踩踏發力嘅節奏起伏；街聲係每區環境（叮叮、夜市、雀仔、白鴿同咖啡座、蟬聲同單車鈴、道頓堀人聲同鐵板滋滋聲、海鷗同浪聲、電車總站叮叮）。
import { render } from './music.js';
export const BGM = ['none', 'coast', 'wind', 'yt'], FX = ['wind', 'pedal', 'chain', 'street'];
export class Sound {
  constructor(S) { this.S = S; this.A = null; this.next = this.amb = this.bell = 0; this.tramX = 99; this.half = null; this.song = null; this.songs = new Set(); this.cuts = new Map(); this.turn = 0; this.want = null; this.onstate = () => {}; }
  get live() { return this.A?.state === 'running'; }
  /** Browsers only allow sound after a tap or key press, so this is called from those. */
  wake() {
    if (this.A) { if (this.A.state !== 'running') this.A.resume().then(() => this.onstate()); return true; }
    try { const A = this.A = new (window.AudioContext || window.webkitAudioContext)(); this.out = A.createGain(); this.out.gain.value = 0.5; this.out.connect(A.destination); this.mus = A.createGain(); this.mus.gain.value = 0.62; this.mus.connect(A.destination);
      const n = this.n = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const mk = (type, f, q) => { const s = A.createBufferSource(); s.buffer = n; s.loop = true; const b = A.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = A.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(this.out); s.start(0, Math.random()); return { b, g }; };
      this.wind = mk('lowpass', 420, 0.5); this.gust = mk('bandpass', 900, 0.8); this.crowd = mk('bandpass', 480, 1.2); this.purr = mk('bandpass', 2700, 2.4); A.onstatechange = () => this.onstate(); A.resume(); return true;
    } catch { this.A = null; return false; }
  }
  /** Keeps the right song playing. Safe to call as often as you like. Each change takes a new number; work that comes back late finds its number is old and leaves everything alone. */
  async music() {
    const { S } = this, id = S.bgm === 'coast' ? S.district : S.bgm === 'wind' ? 'wind' : null; if (this.want === id) return; const turn = ++this.turn; this.want = id; this.stopSongs(); if (!id || !this.A) { this.want = null; this.busy = false; this.onstate(); return; }
    this.busy = true; this.onstate(); try { const b = await this.cut(id); if (turn !== this.turn) return; const { A } = this, s = A.createBufferSource(), g = A.createGain(), song = { s, g, id }; s.buffer = b; s.loop = true; s.connect(g).connect(this.mus); g.gain.setValueAtTime(0, A.currentTime); g.gain.linearRampToValueAtTime(1, A.currentTime + 1.2); s.onended = () => { this.songs.delete(song); s.disconnect(); g.disconnect(); }; s.start(); this.songs.add(song); this.song = song; }
    catch (e) { console.warn(e); if (turn === this.turn) this.want = null; } finally { if (turn === this.turn) { this.busy = false; this.onstate(); } }
  }
  /** One finished loop per song, the last two kept, so going back to a song starts at once. A failed one is forgotten and can be tried again. */
  cut(id) { const c = this.cuts, p = c.get(id) || render(id); c.delete(id); c.set(id, p); p.catch(() => { if (c.get(id) === p) c.delete(id); }); while (c.size > 2) c.delete(c.keys().next().value); return p; }
  /** Fades out and stops every song that is still sounding, not just the newest. Sound effects have their own path and carry on. */
  stopSongs() { for (const song of this.songs) { if (song.off) continue; song.off = true; const { s, g } = song, t = this.A.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.15); s.stop(t + 0.9); } this.song = null; }
  tone(f, t, len, vol, type = 'sine', to = f) { const { A } = this, o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0003, t + len); o.connect(g).connect(this.out); o.start(t); o.stop(t + len + 0.02); }
  tick(t, f, q, vol, len) { const { A } = this, s = A.createBufferSource(), b = A.createBiquadFilter(), e = A.createGain(); s.buffer = this.n; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; e.gain.setValueAtTime(vol, t); e.gain.exponentialRampToValueAtTime(0.0005, t + len); s.connect(b).connect(e).connect(this.out); s.start(t, Math.random()); s.stop(t + len + 0.01); }
  ding(t) { for (const d of [0, 0.24]) { this.tone(1480, t + d, 0.7, 0.09); this.tone(2960, t + d, 0.35, 0.035); } }
  stamp() { if (!this.live || !FX.some((k) => this.S.fx[k])) return; const t = this.A.currentTime; this.tone(784, t, 0.25, 0.09, 'triangle'); this.tone(1175, t + 0.12, 0.4, 0.09, 'triangle'); }
  /** crank: pedal angle in radians, the same number that drives the legs on screen. */
  update(W, crank, gear) {
    if (!this.live) return; const { A, S } = this, { fx } = S, t = A.currentTime, v = S.paused ? 0 : S.speed, cad = v * gear, set = (p, x, k = 0.12) => p.setTargetAtTime(x, t, k);
    set(this.wind.g.gain, fx.wind ? 0.015 + v * 0.026 : 0, 0.2); set(this.wind.b.frequency, 240 + v * 80, 0.2); set(this.gust.g.gain, fx.wind ? v * v * 0.0011 * (1 + 0.6 * Math.sin(t * 0.7) * Math.sin(t * 0.31)) : 0, 0.25);
    set(this.crowd.g.gain, fx.street ? ({ ytm: 0.05, tainan: 0.034, paris: 0.024, osaka: 0.046, taio: 0.02, wanchai: 0.026, eastern: 0.014, southern: 0.02 }[W.id] || 0) * (1 + 0.4 * Math.sin(t * 2.1)) : 0, 0.3); set(this.purr.g.gain, fx.chain && v > 0.3 ? (0.008 + 0.03 * Math.abs(Math.sin(crank)) ** 1.5) * Math.min(1, cad / 5) : 0, 0.03); set(this.purr.b.frequency, 2100 + cad * 110, 0.2);
    const half = Math.floor(crank / Math.PI); if (half !== this.half) { if (fx.pedal && !S.paused && this.half !== null && v > 0.3) { this.tone(half % 2 ? 128 : 112, t, 0.11, 0.2, 'sine', 70); this.tick(t, half % 2 ? 620 : 540, 1.2, 0.11, 0.05); } this.half = half; }
    if (S.paused) return; if (fx.chain && v > 0.3 && t > this.next) { this.next = t + 0.42 / Math.max(1, cad); this.tick(t, 3400 + Math.random() * 500, 7, 0.02 + 0.05 * Math.abs(Math.sin(crank)), 0.022); }
    if (!fx.street) return; if (W.id === 'central' && W.traffic) { const x = W.traffic.lanes[0].cars[0].o.position.x; if (this.tramX < -9 && x >= -9) this.ding(t); this.tramX = x; }
    if (W.bell && t > this.bell && Math.abs(W.s - W.bell[0]) < W.bell[1]) { this.bell = t + 5 + Math.random() * 6; this.ding(t); }       // trams turning round at a terminus
    if (W.coast && t > this.amb && W.s > W.coast[0] && W.s < W.coast[1]) { this.amb = t + 2.4 + Math.random() * 4; if (Math.random() < 0.45) for (let i = 0; i < 3; i++) this.tone(1560 - i * 90, t + i * 0.24, 0.2, 0.015, 'triangle', 1090 - i * 60); else for (let i = 0; i < 4; i++) this.tick(t + i * 0.24 + Math.random() * 0.05, 380 + Math.random() * 240, 0.9, 0.024, 0.2); }       // gulls, and small waves against the sea wall
    if (W.id === 'paris' && t > this.amb) { this.amb = t + 3 + Math.random() * 5; const f = 300 + Math.random() * 40; for (let i = 0; i < 3; i++) this.tone(f, t + i * 0.34, i === 1 ? 0.3 : 0.18, 0.03, 'triangle', f * 0.86); }       // pigeons
    if (W.id === 'tainan' && t > this.amb) { this.amb = t + 2.4 + Math.random() * 4; if (Math.random() < 0.6) for (let i = 0; i < 14; i++) this.tone(4150, t + i * 0.06, 0.045, 0.008 * Math.sin((i + 1) / 15 * Math.PI) + 0.001, 'triangle'); else for (const d of [0, 0.16]) this.tone(2090, t + d, 0.3, 0.03); }       // cicadas in the banyans, a bicycle bell
    if (W.id === 'osaka' && t > this.amb) { this.amb = t + 2 + Math.random() * 3.5; if (Math.random() < 0.55) for (let i = 0; i < 9; i++) this.tick(t + i * 0.07, 5200 + Math.random() * 1800, 0.8, 0.014, 0.08); else for (const d of [0, 0.14]) this.tone(2350, t + d, 0.28, 0.028); }       // batter hissing on the griddle, a bicycle bell
    if (W.id === 'taio' && t > this.amb) { this.amb = t + 2.2 + Math.random() * 4; if (Math.random() < 0.5) for (let i = 0; i < 3; i++) this.tone(1500 - i * 90, t + i * 0.24, 0.2, 0.017, 'triangle', 1050 - i * 60); else for (let i = 0; i < 4; i++) this.tick(t + i * 0.21 + Math.random() * 0.05, 420 + Math.random() * 260, 0.9, 0.022, 0.16); }       // gulls, and water slapping at the posts
    if (W.id === 'shatin' && t > this.amb) { this.amb = t + 1.6 + Math.random() * 4; const f = 2400 + Math.random() * 1200; for (let i = 0; i < 3; i++) this.tone(f, t + i * 0.13, 0.09, 0.02, 'sine', f * 1.25); }
  }
}
/** Playlist id from a YouTube or YouTube Music link, or from a bare id. */
export function playlist(text) { const s = String(text || '').trim(), m = /[?&]list=([\w-]{10,64})/.exec(s); if (m) return /^(https?:\/\/)?([\w-]+\.)*(youtube\.com|youtube-nocookie\.com|youtu\.be)\//i.test(s) ? m[1] : null; return /^(PL|OL|UU|FL|LL)[\w-]{10,62}$/.test(s) ? s : null; }
/** Every video named in a piece of text, in order: one link, or several pasted together. */
export function videos(text) { const out = []; for (const m of String(text || '').matchAll(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^\s#]*?&)?v=|shorts\/|live\/|embed\/(?!videoseries))|youtu\.be\/)([\w-]{11})/gi)) if (!out.includes(m[1])) out.push(m[1]); return out.slice(0, 50); }
/** What the player should open: a playlist, or a queue of single videos. Null when the text holds neither. */
export function target(text) { const list = playlist(text), ids = videos(text); return list || ids.length ? { list, ids } : null; }
export const embed = ({ list, ids }) => `https://www.youtube-nocookie.com/embed/${list ? `videoseries?list=${list}` : `${ids[0]}?playlist=${ids.join(',')}`}&autoplay=1&rel=0&playsinline=1&enablejsapi=1`;   // a queue has to name its first video twice, or YouTube starts at the second
export const onYouTube = ({ list, ids }) => list ? 'https://www.youtube.com/playlist?list=' + list : 'https://www.youtube.com/watch?v=' + ids[0];
