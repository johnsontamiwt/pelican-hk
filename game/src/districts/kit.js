// 分區共用工具：無限循環街道、貼圖合集、招牌、店舖、天空、路面、水面。
// 每區係一條 LOOP 米長嘅環形街，切成 40 米一段；踩過嘅一段會喺前面再出現，所以永遠踩唔完，又唔使不停生成。
import * as THREE from 'three';
import { detail } from '../atmos.js';
import { V, Parts, at, rng, lerp, clamp, smooth, wrap, canvasTex, glowTexture, FONT, SERIF } from '../util.js';

export const LOOP = 480, CHUNK = 40;

/* ---------- texture atlas ---------- */
export class Atlas {
  constructor(size, emissive = false, tall = size) { this.n = size; this.t = tall; const mk = () => { const c = document.createElement('canvas'); c.width = size; c.height = tall; return c.getContext('2d'); }; this.g = mk(); this.e = emissive ? mk() : null; if (this.e) { this.e.fillStyle = '#000'; this.e.fillRect(0, 0, size, tall); } this.x = this.y = this.row = 0; }
  /** draw(g, w, h, em) is called once for colour and once for light. Returns a uv rect with its size in pixels. */
  add(w, h, draw) {
    const P = 4; if (this.x + w + P > this.n) { this.x = 0; this.y += this.row + P; this.row = 0; } if (this.y + h > this.t) throw new Error('atlas full');
    const { x, y, n, t } = this; for (const [g, em] of [[this.g, false], [this.e, true]]) if (g) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); draw(g, w, h, em); g.restore(); }
    this.x += w + P; this.row = Math.max(this.row, h); return { u0: (x + 1) / n, u1: (x + w - 1) / n, v0: 1 - (y + h - 1) / t, v1: 1 - (y + 1) / t, w, h };
  }
  tex(g) { const t = new THREE.CanvasTexture(g.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
  get map() { return this.tex(this.g); } get light() { return this.e && this.tex(this.e); }
}
export function uvQuad(w, h, r, flip = false) {
  const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, lerp(r.u0, r.u1, flip ? 1 - u.getX(i) : u.getX(i)), lerp(r.v0, r.v1, u.getY(i))); return g;
}

/* ---------- endless street ---------- */
export class Street {
  constructor(mats) { this.mats = mats; this.root = new THREE.Group(); this.n = LOOP / CHUNK; this.buckets = Array.from({ length: this.n }, () => new Map()); this.items = []; }
  /** A modelling frame standing at distance s along the street. Returns put(material, geometry, colour, matrix). */
  frame(s, y = 0, z = 0, ry = 0, k = 1) {
    s = ((s % LOOP) + LOOP) % LOOP; const i = Math.min(this.n - 1, Math.floor(s / CHUNK)), M = at(s - (i + 0.5) * CHUNK, y, z, 0, ry, 0, k), b = this.buckets[i], far = z > 5;
    return (mat, geo, color, m) => { const key = mat + (far ? '|far' : ''); if (!b.has(key)) b.set(key, new Parts(!!this.mats[mat].map)); b.get(key).add(geo, color, m ? M.clone().multiply(m) : M); };
  }
  /** Something that moves by itself but belongs to a place. */
  place(obj, s) { obj.userData.s = s; this.items.push(obj); this.root.add(obj); return obj; }
  finish() {
    this.chunks = this.buckets.map((b, i) => { const g = new THREE.Group(); for (const [key, parts] of b) { const [mat, far] = key.split('|'), m = this.mats[mat], o = new THREE.Mesh(parts.geometry(), m); o.castShadow = !far && !m.isMeshBasicMaterial; o.userData.far = !!far; o.receiveShadow = !m.isMeshBasicMaterial; g.add(o); } g.userData.s = (i + 0.5) * CHUNK; this.root.add(g); return g; }); this.buckets = null; return this;
  }
  update(dist) { for (const o of [...this.chunks, ...this.items]) { const x = wrap(o.userData.s - dist, LOOP); o.position.x = x; o.visible = Math.abs(x) < (o.userData.range || 232); } }
}
/** A spray of leaves on clear ground, tinted by vertex colour. */
const leafTex = () => canvasTex(256, 256, (g) => { const R = rng(91); g.clearRect(0, 0, 256, 256); for (let i = 0; i < 150; i++) { const a = R() * 6.28, q = Math.sqrt(R()) * 104, x = 128 + Math.cos(a) * q, y = 128 + Math.sin(a) * q, L = 13 + R() * 10, v = 150 + R() * 105 | 0; g.save(); g.translate(x, y); g.rotate(a + (R() - 0.5) * 1.8); g.fillStyle = `rgb(${v},${v},${v * 0.92 | 0})`; g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -L * 0.62, L, 0); g.quadraticCurveTo(0, L * 0.62, -L, 0); g.fill(); g.strokeStyle = 'rgba(60,70,40,.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-L, 0); g.lineTo(L, 0); g.stroke(); g.restore(); } });
export function baseMats(o = {}) {
  return {
    matte: detail(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, envMapIntensity: 0.7 }), 'solid'), two: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, side: THREE.DoubleSide, envMapIntensity: 0.7 }), leaf: detail(new THREE.MeshStandardMaterial({ map: leafTex(), vertexColors: true, roughness: 0.8, side: THREE.DoubleSide, alphaTest: 0.42, envMapIntensity: 0.6 }), 'leaf'),
    metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.6 }), gloss: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.14, metalness: 0.35 }), glow: new THREE.MeshBasicMaterial({ vertexColors: true }), ...o,
  };
}

/* ---------- sky ---------- */
export function makeSky(p) { // p: { c:[horizon, low, mid, zenith], sun:Vector3, sunC, cloud:[lit, shade, amount], stars }
  const C = (h) => ({ value: new THREE.Color(h) }), u = { c0: C(p.c[0]), c1: C(p.c[1]), c2: C(p.c[2]), c3: C(p.c[3]), uSun: { value: p.sun }, sunC: C(p.sunC), cA: C(p.cloud[0]), cB: C(p.cloud[1]), cK: { value: p.cloud[2] }, uT: { value: 0 }, stars: { value: p.stars || 0 } };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform vec3 c0,c1,c2,c3,uSun,sunC,cA,cB; uniform float cK,uT,stars; varying vec3 vD;
      float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
      float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*ns(p); p=p*2.03+7.1; a*=.5; } return s; }
      void main(){ vec3 d = normalize(vD); float h = max(d.y,0.);
        vec3 c = mix(c0,c1,smoothstep(0.,.14,h)); c = mix(c,c2,smoothstep(.1,.42,h)); c = mix(c,c3,smoothstep(.36,1.,h));
        float s = max(dot(d,uSun),0.); c += sunC*(pow(s,8.)*.14 + pow(s,90.)*.4);
        if (stars > 0.) { vec2 q = d.xz/(d.y+.35)*70.; vec2 i = floor(q); float r = h21(i); vec2 o = fract(q)-.5-(vec2(h21(i+3.),h21(i+9.))-.5)*.7; c += stars*step(.955,r)*smoothstep(.11,.0,length(o))*smoothstep(.12,.4,d.y)*vec3(.8,.85,1.); }
        if (d.y > .015) { vec2 q = d.xz/(d.y+.16); float f = fbm(q*vec2(1.1,2.1)+uT*.006); float k = smoothstep(.5,.8,f)*smoothstep(.02,.2,d.y); c = mix(c, mix(cB,cA,smoothstep(.5,.75,f)), k*cK); }
        gl_FragColor = vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 20), m); o.renderOrder = -10; o.frustumCulled = false; o.userData.u = u; return o;
}

/* ---------- planar reflection, shared by wet roads and water ---------- */
export class Mirror {
  constructor(h = 0) { this.h = h; this.rt = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.cam = new THREE.PerspectiveCamera(); this.on = true; this.u = { uRefl: { value: this.rt.texture }, uTexM: { value: new THREE.Matrix4() }, uReflOn: { value: 1 }, uPx: { value: new THREE.Vector2() } }; }
  size(w, h) { this.rt.setSize(Math.max(64, w | 0), Math.max(64, h | 0)); this.u.uPx.value.set(1 / this.rt.width, 1 / this.rt.height); }
  render(renderer, scene, camera, hide) {
    this.u.uReflOn.value = this.on ? 1 : 0; if (!this.on) return; const c = this.cam, p = V().setFromMatrixPosition(camera.matrixWorld), f = V(0, 0, -1).transformDirection(camera.matrixWorld), up = V(0, 1, 0).transformDirection(camera.matrixWorld), y = 2 * this.h - p.y;
    c.position.set(p.x, y, p.z); c.up.set(up.x, -up.y, up.z); c.lookAt(p.x + f.x, y - f.y, p.z + f.z); c.projectionMatrix.copy(camera.projectionMatrix); c.projectionMatrixInverse.copy(camera.projectionMatrixInverse); c.updateMatrixWorld();
    this.u.uTexM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    const tm = renderer.toneMapping, sm = renderer.shadowMap.autoUpdate, vis = hide.map((o) => o.visible); renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.autoUpdate = false; hide.forEach((o) => { o.visible = false; });
    renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(scene, c); renderer.setRenderTarget(null); renderer.toneMapping = tm; renderer.shadowMap.autoUpdate = sm; hide.forEach((o, i) => { o.visible = vis[i]; });
  }
  dispose() { this.rt.dispose(); }
}
const NOISE = `float gh(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
  float gn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y); }
  float ln(float d, float w){ float a = fwidth(d)*.9; return (1.-smoothstep(w-a, w+a, abs(d))) * min(1., w*1.6/max(a,1e-4)); }
  float rep(float x, float p){ return (fract(x/p+.5)-.5)*p; }`;

/** Road and pavement. paint (GLSL) sets: vec3 col, float wet, vec3 glw, from g = (metres along, z), az, far, S = metres into the loop. */
export class Ground {
  constructor({ paint, mirror = null, zMin = -60, zMax = 60, rain = false }) {
    this.u = { uScroll: { value: 0 }, uT: { value: 0 }, uRider: { value: 0 }, uWA: { value: -0.43 }, uWB: { value: 0.58 }, uRake: { value: 0 }, uNight: { value: 0 }, ...(mirror ? mirror.u : {}) };
    const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.82, envMapIntensity: 0.5 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec4 vR; uniform mat4 uTexM;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vec4 wp0 = modelMatrix * vec4(position,1.); vW = wp0.xyz; vR = uTexM * wp0;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vW; varying vec4 vR; uniform float uScroll, uT, uRider, uWA, uWB, uRake, uNight; ${mirror ? 'uniform sampler2D uRefl; uniform vec2 uPx; uniform float uReflOn;' : ''} ${NOISE} float gWet; vec3 gGlow;`)
        .replace('#include <color_fragment>', `vec2 g = vec2(vW.x + uScroll, vW.z); float far = smoothstep(80., 16., distance(vW, cameraPosition)), S = mod(g.x, ${LOOP.toFixed(1)}), wet = 0.; vec3 col = vec3(.2), glw = vec3(0.);
          ${paint}
          { // low sun through street trees and gaps on the rider's side: long, soft, leafy shade lying across the road
            vec2 q = vec2(g.x - vW.z*.72, vW.z); float x1 = rep(q.x, 15.), x2 = rep(q.x+6., 40.); float crown = smoothstep(1.2,.45, length(vec2(x1*.36, (vW.z-1.9)*.3))) , trunk = smoothstep(.2,.1,abs(x1)) * smoothstep(1.6,3.,vW.z), leafy = smoothstep(.3,.56, gn(q*vec2(1.5,1.2))*.6+gn(q*vec2(4.6,3.4))*.4), gap = smoothstep(9.,11.,abs(x2)) ;
            col *= 1. - uRake*(.46*max(crown*leafy, trunk) + .16*(1.-gap)) * far; col *= mix(vec3(1.), vec3(1.07,1.01,.93), uRake*(1.-crown*leafy)); }
          diffuseColor.rgb = col; gWet = wet; gGlow = glw;`)
        .replace('#include <opaque_fragment>', `
          ${mirror ? `{ vec3 vd = normalize(cameraPosition - vW); float fr = pow(1.-clamp(vd.y,0.,1.), 3.); vec2 uv = vR.xy / vR.w; float lod = ${rain ? '1.' : '2.6'} + smoothstep(6., 60., distance(vW, cameraPosition)) * .9; vec2 o = uPx * exp2(lod) * .8, w = ${rain ? '(vec2(gn(g*vec2(1.,13.)), gn(g*vec2(2.,16.)+9.))-.5)*vec2(.009,.029)' : '(vec2(gn(g*3.), gn(g*3.+9.))-.5)*.012'};      // rain: lights break into long shivering pieces
            vec3 rf = vec3(0.); for (int i=-2;i<=2;i++) rf += textureLod(uRefl, uv + w + o*vec2(float(i)*.35, float(i)*${rain ? '2.1' : '1.5'}), lod).rgb * .2; rf = min(rf, vec3(${rain ? '4.' : '1.3'}));
            float k = gWet * ${rain ? '(.1 + .72*fr)' : '(.05 + .62*fr)'}; outgoingLight = uReflOn > .5 ? mix(outgoingLight, rf, k) : mix(outgoingLight, vec3(.16,.08,.16), k*.5); }` : ''}
          float cz = vW.z - uRider; vec2 wa = vec2(vW.x - uWA, cz), wb = vec2(vW.x - uWB, cz);
          float core = exp(-dot(wa*vec2(7.,22.), wa*vec2(7.,22.))) + exp(-dot(wb*vec2(7.,22.), wb*vec2(7.,22.))), soft = exp(-dot(wa*vec2(2.6,7.), wa*vec2(2.6,7.))) + exp(-dot(wb*vec2(2.6,7.), wb*vec2(2.6,7.))), pool = exp(-dot(vec2(vW.x-.05, cz)*vec2(1.25,3.1), vec2(vW.x-.05, cz)*vec2(1.25,3.1)));
          outgoingLight *= (1. - .9*min(core*1.25,1.)) * (1. - .55*min(soft,1.)) * (1. - .42*pool);
          outgoingLight += gGlow;
          #include <opaque_fragment>`);
    };
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(560, zMax - zMin).rotateX(-Math.PI / 2).translate(0, 0, (zMin + zMax) / 2), m); this.mesh.receiveShadow = true;
  }
  update(t, dist, riderZ) { this.u.uT.value = t; this.u.uScroll.value = dist % LOOP; this.u.uRider.value = riderZ; }
}
/** A sheet of water. */
export function makeWater({ mirror, w = 560, d = 60, z = -36, y = -1.2, deep = '#2d5a5c', shallow = '#7fa79a', sky = '#b9d6d6', amp = 1 }) {
  const C = (h) => new THREE.Color(h), u = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uT: { value: 0 }, uScroll: { value: 0 }, uDeep: { value: C(deep) }, uShal: { value: C(shallow) }, uSky: { value: C(sky) }, uAmp: { value: amp } }]); Object.assign(u, mirror.u);
  const m = new THREE.ShaderMaterial({ uniforms: u, fog: true, vertexShader: '#include <fog_pars_vertex>\nvarying vec3 vW; varying vec4 vR; uniform mat4 uTexM; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vR = uTexM*w; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition; \n#include <fog_vertex>\n }',
    fragmentShader: `#include <common>\n#include <fog_pars_fragment>\n varying vec3 vW; varying vec4 vR; uniform float uT,uScroll,uReflOn,uAmp; uniform vec3 uDeep,uShal,uSky; uniform sampler2D uRefl; uniform vec2 uPx; ${NOISE}
      void main(){ vec2 g = vec2(vW.x+uScroll, vW.z); float D = distance(vW,cameraPosition), f = smoothstep(120.,10.,D);
        float a = gn(g*vec2(.55,1.7)+vec2(uT*.35,uT*.22)) + .6*gn(g*vec2(1.6,4.3)-vec2(uT*.5,-uT*.3)) + .3*gn(g*vec2(4.,9.)+uT*.8); float b = gn(g*vec2(.6,1.6)+7.+vec2(-uT*.3,uT*.25)) + .6*gn(g*vec2(1.7,4.)+3.+uT*.4);
        vec2 n = (vec2(a,b)-vec2(.95,.8))*uAmp; vec3 v = normalize(cameraPosition-vW); float fr = pow(1.-clamp(v.y,0.,1.),4.); vec2 uv = vR.xy/vR.w + n*vec2(.012,.05)*mix(.5,1.,f);
        vec3 rf = uReflOn > .5 ? textureLod(uRefl, uv, 1.2 + (1.-f)*1.5).rgb : uSky; vec3 c = mix(uDeep, uShal, clamp(.35+.5*n.y,0.,1.)); c = mix(c, rf, .18+.7*fr); c += vec3(1.,.95,.85)*pow(clamp(n.x*1.2,0.,1.),6.)*.25*f;
        gl_FragColor = vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m); o.position.set(0, y, z); o.userData.water = u; return o;
}

/* ---------- painters ---------- */
export const text = (g, s, x, y, size, color, { font = FONT, weight = 600, align = 'center', vertical = false, gap = 1.12 } = {}) => {
  g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color; if (!vertical) g.fillText(s, x, y); else [...s].forEach((c, i) => g.fillText(c, x, y + i * size * gap));
};
/** Neon lettering: wide glow, coloured tube, hot core. */
export function neonText(g, s, x, y, size, color, o = {}) {
  const put = (c, i) => { g.font = `${o.weight || 600} ${size}px ${o.font || FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const X = x, Y = o.vertical ? y + i * size * (o.gap || 1.1) : y; g.lineJoin = 'round';
    g.save(); g.shadowColor = color; g.shadowBlur = size * 0.32; g.strokeStyle = color; g.lineWidth = size * 0.085; for (let k = 0; k < 2; k++) g.strokeText(c, X, Y); g.restore(); g.globalAlpha = 0.22; g.fillStyle = color; g.fillText(c, X, Y); g.globalAlpha = 1; g.strokeStyle = o.core || '#fff6ee'; g.lineWidth = Math.max(1.2, size * 0.024); g.strokeText(c, X, Y); };
  if (o.vertical) [...s].forEach(put); else put(s, 0);
}
export function neonPath(g, path, color, w) { g.save(); g.lineCap = g.lineJoin = 'round'; g.shadowColor = color; g.shadowBlur = w * 4; g.strokeStyle = color; g.lineWidth = w; g.beginPath(); path(g); g.stroke(); g.stroke(); g.restore(); g.strokeStyle = '#fff6ee'; g.lineWidth = w * 0.28; g.lineCap = g.lineJoin = 'round'; g.beginPath(); path(g); g.stroke(); }

/** A 6.4 x 4 m shop front. def: { name, sub, kind, sign, ink, wall, goods:[colours] } */
export function shopPainter(def, seed) {
  return (g, w, h, em) => {
    const R = rng(seed), sh = h * 0.2, y0 = sh, H = h - sh, frame = em ? '#000' : def.wall; g.fillStyle = frame; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, y0, 0, h); if (em) { gr.addColorStop(0, '#ffd795'); gr.addColorStop(0.55, '#c98844'); gr.addColorStop(1, '#5c3a1c'); } else { gr.addColorStop(0, '#a98f68'); gr.addColorStop(0.5, '#79654a'); gr.addColorStop(1, '#43382b'); }
    const m = w * 0.035; g.fillStyle = gr; g.fillRect(m, y0 + 4, w - m * 2, H - 4); const G = def.goods, col = () => G[(R() * G.length) | 0], dim = (a) => { if (em) { g.globalAlpha = a; } };
    const box = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(x, y, a, b); }, L = m + 6, W = w - 2 * L;
    dim(0.55);
    if (def.kind === 'shelf') for (let s = 0; s < 4; s++) { const sy = y0 + H * (0.26 + s * 0.2); box(L, sy, W, 5, '#3a2a1a'); for (let x = L + 4; x < L + W - 14;) { const bw = 9 + R() * 13, bh = H * (0.08 + R() * 0.08), c = col(); box(x, sy - bh, bw, bh, c); box(x, sy - bh, bw, 3, 'rgba(255,255,255,.35)'); if (R() < 0.4) box(x + 2, sy - bh * 0.6, bw - 4, bh * 0.25, 'rgba(255,250,230,.8)'); x += bw + 2 + R() * 5; } }
    else if (def.kind === 'bins') { for (let s = 0; s < 2; s++) { const sy = y0 + H * (0.2 + s * 0.17); box(L, sy, W, 5, '#3a2a1a'); for (let x = L + 8; x < L + W - 20; x += 22) { g.fillStyle = col(); g.beginPath(); g.ellipse(x + 8, sy - 12, 8, 12, 0, 0, 7); g.fill(); box(x + 3, sy - 25, 10, 4, '#b3382e'); } } for (let s = 0; s < 3; s++) { const sy = y0 + H * (0.52 + s * 0.17); for (let x = L; x < L + W - 30; x += W / 7) { const c = col(); box(x + 2, sy, W / 7 - 5, H * 0.13, '#d9c9a0'); for (let k = 0; k < 26; k++) { g.fillStyle = c; g.beginPath(); g.ellipse(x + 8 + R() * (W / 7 - 18), sy + 2 - R() * 10, 5, 3.4, R() * 3, 0, 7); g.fill(); } box(x + W / 14 - 9, sy - 24, 20, 12, '#fff3d0'); box(x + W / 14 - 6, sy - 20, 14, 2, '#c22'); } } }
    else if (def.kind === 'cafe') { for (let y = y0 + H * 0.62; y < h; y += 13) for (let x = L; x < L + W; x += 13) box(x, y, 12, 12, ((x / 13 | 0) + (y / 13 | 0)) % 2 ? '#e9e2cf' : G[0]); for (let i = 0; i < 4; i++) { const x = L + W * (0.04 + i * 0.145); box(x, y0 + H * 0.14, W * 0.12, H * 0.34, '#fff6dc'); for (let k = 0; k < 5; k++) box(x + 5, y0 + H * (0.19 + k * 0.055), W * 0.12 - 10 - R() * 12, 3, k % 2 ? '#b3382e' : '#444'); } for (let i = 0; i < 3; i++) { const x = L + W * (0.08 + i * 0.19); box(x, y0 + H * 0.66, W * 0.11, 6, '#5a3520'); box(x + W * 0.05, y0 + H * 0.66, 5, H * 0.3, '#5a3520'); g.fillStyle = G[1]; g.beginPath(); g.arc(x + W * 0.015, y0 + H * 0.86, 11, Math.PI, 0); g.fill(); } }
    else if (def.kind === 'hang') { box(L, y0 + H * 0.16, W, 4, '#777'); for (let x = L + 12; x < L + W * 0.68; x += 25) { const c = col(), b = H * (0.4 + R() * 0.16); g.fillStyle = c; g.beginPath(); g.moveTo(x + 9, y0 + H * 0.18); g.lineTo(x + 22, y0 + H * 0.27); g.lineTo(x + 19, y0 + H * 0.2 + b); g.lineTo(x - 1, y0 + H * 0.2 + b); g.lineTo(x - 4, y0 + H * 0.27); g.fill(); box(x + 8, y0 + H * 0.27, 2, b * 0.6, 'rgba(0,0,0,.25)'); } }
    else { for (let i = 0; i < 2; i++) { const x = L + W * (0.02 + i * 0.34), a = W * 0.31; box(x, y0 + H * 0.12, a, H * 0.6, 'rgba(255,240,205,.22)'); for (let k = 0; k < 7; k++) { g.fillStyle = col(); const r = 7 + R() * 9; g.beginPath(); g.arc(x + 14 + R() * (a - 28), y0 + H * (0.3 + (k % 2) * 0.28), r, 0, 7); g.fill(); box(x + 6, y0 + H * (0.4 + (k % 2) * 0.27), a - 12, 4, '#7a5a38'); } } }
    g.globalAlpha = 1;
    { const dx = L + W * 0.73, dw = W * 0.24; box(dx, y0 + H * 0.16, dw, H * 0.84, em ? '#a8703a' : '#5b4a36'); box(dx + 6, y0 + H * 0.2, dw - 12, H * 0.8, em ? '#e8b36c' : '#8d7652'); box(dx + 10, y0 + H * 0.56, 4, 34, em ? '#000' : '#d8c27c'); }                  // doorway
    for (const q of [0.08, 0.36, 0.64, 0.9]) { g.fillStyle = em ? '#fff1cf' : '#fff6dd'; g.fillRect(L + W * q, y0 + 7, 26, 4); }
    if (!em) for (const q of [0, 0.35, 0.71, 1]) box(L + W * q - 3, y0, 6, H, def.frame || '#5f6a68'); box(m, h - 12, w * 0.7, 12, em ? '#000' : '#8c8578');
    g.fillStyle = em ? shade(def.sign, 0.5) : def.sign; g.fillRect(0, 0, w, sh); g.fillStyle = em ? '#000' : 'rgba(0,0,0,.28)'; g.fillRect(0, sh - 4, w, 5); text(g, [...def.name].join(' '), w * (def.sub ? 0.4 : 0.5), sh * 0.52, sh * 0.62, def.ink, { font: def.font || (def.serif ? SERIF : FONT), weight: def.serif ? 900 : 600 }); if (def.sub) text(g, def.sub, w * 0.83, sh * 0.54, sh * 0.27, def.ink, { weight: 500 });
  };
}
export const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();

/** An 8 x 9 m, three-storey piece of facade. Colours stay near white so each building can be tinted. */
export function facadePainter(kind, seed, lit = 0) {
  return (g, w, h, em) => {
    const R = rng(seed), F = 3, fh = h / F, B = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(x, y, a, b); }, win = (x, y, a, b, o = {}) => {
      const on = R() < lit, t = R(), bars = o.bars; if (em) { if (on) { const c = ['#ffd48a', '#ffe9bf', '#ffc06a', '#d6ecff', '#ffb0a0'][(t * 5) | 0], gr = g.createLinearGradient(0, y, 0, y + b); gr.addColorStop(0, c); gr.addColorStop(1, shade(c, 0.5)); g.fillStyle = gr; g.fillRect(x, y, a, b); if (t > 0.5) B(x, y, a * 0.4, b, 'rgba(40,20,10,.55)'); } }
      else { const gr = g.createLinearGradient(x, y, x + a * 0.5, y + b); gr.addColorStop(0, o.top || '#8fb0bb'); gr.addColorStop(1, o.bot || '#3d545e'); g.fillStyle = gr; g.fillRect(x, y, a, b); if (t < 0.4) B(x, y, a, b * (0.25 + t), 'rgba(246,236,214,.75)'); }
      const fc = em ? '#000' : o.frame || '#5d7a70'; B(x + a / 2 - 1.5, y, 3, b, fc); B(x, y + b * 0.34, a, 2.5, fc); if (bars) for (let i = 1; i < 7; i++) B(x + a * i / 7, y, 1.4, b, em ? '#000' : 'rgba(60,70,70,.8)'); g.strokeStyle = fc; g.lineWidth = 3; g.strokeRect(x, y, a, b); };
    B(0, 0, w, h, em ? '#000' : '#f4efe4');
    if (kind === 'tong') for (let f = 0; f < F; f++) { // pre-war tenement: balcony band, french windows, air-conditioners, washing
      const y = f * fh; if (!em) { B(0, y, w, 7, '#d8d0bf'); for (let i = 0; i < 60; i++) B(R() * w, y + R() * fh, 2 + R() * 3, 8 + R() * 40, 'rgba(90,80,60,.06)'); } for (let i = 0; i < 4; i++) { const x = w * (0.045 + i * 0.245); win(x, y + fh * 0.18, w * 0.17, fh * 0.5, { frame: '#5f8473', bars: R() < 0.4 }); if (!em && R() < 0.6) { B(x + w * 0.03, y + fh * 0.7, w * 0.085, fh * 0.15, '#dcdcd6'); B(x + w * 0.036, y + fh * 0.72, w * 0.045, fh * 0.11, '#a9adab'); B(x + w * 0.05, y + fh * 0.85, 2, fh * 0.15, 'rgba(90,80,60,.4)'); } }
      if (!em) { B(0, y + fh * 0.9, w, fh * 0.1, '#e7dfce'); for (let x = 4; x < w; x += 12) B(x, y + fh * 0.9, 4, fh * 0.08, '#c6bca6'); } }
    else if (kind === 'grid') for (let f = 0; f < F; f++) { const y = f * fh; for (let i = 0; i < 6; i++) { const x = w * i / 6 + 7; win(x, y + fh * 0.16, w / 6 - 14, fh * 0.58, { frame: '#9aa29c', top: '#86a7b4', bot: '#39505a' }); if (!em && R() < 0.35) B(x + 6, y + fh * 0.78, w / 6 - 30, fh * 0.12, '#d3d3cb'); } if (!em) { B(0, y + fh * 0.93, w, 6, '#cfc7b6'); } }
    else if (kind === 'glass') { if (!em) { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#a8cdd8'); gr.addColorStop(0.5, '#6d9aab'); gr.addColorStop(1, '#8db8c4'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } for (let f = 0; f < F; f++) for (let i = 0; i < 8; i++) { const x = w * i / 8, y = f * fh, on = R() < lit; if (em) { if (on) B(x + 2, y + 6, w / 8 - 4, fh - 12, ['#ffe2ae', '#cfe6ff', '#ffd08a'][(R() * 3) | 0]); } else B(x, y, w / 8, fh, `rgba(${R() > 0.5 ? '255,255,255' : '20,50,64'},${0.04 + R() * 0.12})`); } if (!em) { for (let i = 0; i <= 8; i++) B(w * i / 8 - 1.5, 0, 3, h, '#dfe8e8'); for (let f = 0; f < F; f++) B(0, f * fh, w, 9, '#c9d6d6'); } }
    else if (kind === 'ribs') { for (let f = 0; f < F; f++) { const y = f * fh; for (let i = 0; i < 5; i++) win(w * i / 5 + 8, y + fh * 0.24, w / 5 - 16, fh * 0.5, { frame: '#757c7c', top: '#7c9ba6', bot: '#2f444d' }); } if (!em) for (let i = 0; i <= 5; i++) B(w * i / 5 - 5, 0, 10, h, '#fffaf0'); }
    else { // estate: small flats, tiles in two tones, drying racks
      for (let f = 0; f < 6; f++) { const y = f * h / 6; for (let i = 0; i < 8; i++) { const x = w * i / 8 + 6; win(x, y + h * 0.03, w / 8 - 14, h * 0.085, { frame: '#b9c2c2', top: '#7d9aa6', bot: '#3b515b' }); if (!em && R() < 0.4) B(x + 4, y + h * 0.122, w / 8 - 22, 5, '#d9d9d2'); if (!em && R() < 0.22) for (let k = 0; k < 4; k++) B(x + k * 10, y + h * 0.126, 8, 12, ['#d9534a', '#f1efe6', '#4a86b8', '#f0c04a'][(R() * 4) | 0]); } if (!em) B(0, y, w, 4, 'rgba(120,110,90,.35)'); } if (!em) { B(w * 0.49, 0, w * 0.02, h, 'rgba(90,80,60,.35)'); B(0, 0, w * 0.02, h, 'rgba(90,80,60,.25)'); } }
  };
}
/** Drifting banks of mist: a few soft sheets across the middle distance. */
export function mistBanks(list, color) { // list: [z, y, w, h, opacity]
  const tex = canvasTex(512, 128, (g, w, h) => { const R = rng(17); g.clearRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = R() * w, y = h * (0.35 + R() * 0.4), r = 26 + R() * 46; for (const dx of [-w, 0, w]) { const q = g.createRadialGradient(x + dx, y, 0, x + dx, y, r); q.addColorStop(0, 'rgba(255,255,255,.17)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x + dx - r, y - r, r * 2, r * 2); } } g.globalCompositeOperation = 'destination-in'; const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.45, '#000'); v.addColorStop(0.7, '#000'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, w, h); });
  tex.wrapS = THREE.RepeatWrapping; const root = new THREE.Group(), L = list.map(([z, y, w, h, o], i) => { const t = i ? tex.clone() : tex; t.repeat.set(w / (h * 5), 1); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color, transparent: true, opacity: o, depthWrite: false, fog: false })); m.position.set(0, y, z); m.renderOrder = 2 + i * 0.01; root.add(m); return { m, t, k: 1 / (h * 5), par: 1 }; });
  return { root, L, update(t, dist) { L.forEach((b, i) => { b.t.offset.x = ((dist + t * (0.6 + i * 0.25)) * b.k) % 1 + i * 0.37; }); }, tint(c) { L.forEach((b) => b.m.material.color.set(c)); } };
}
export const halo = (color, w, h, o = 0.5) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: glowTexture(), color, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); return m; };
export { V, Parts, at, rng, lerp, clamp, smooth, wrap, canvasTex, THREE };
