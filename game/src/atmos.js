// 空氣感：地面薄霧、遠景褪色、招牌同燈光暈開、遠景柔焦、整體調色。全部畫面都經呢度出。
import * as THREE from 'three';

/* ---------- fog: distance haze plus a low mist that pools on the ground, warmer toward the sun's side of the street ---------- */
const X = THREE.ShaderChunk;
X.fog_pars_vertex = '#ifdef USE_FOG\n varying vec3 vFogV;\n#endif';
X.fog_vertex = '#ifdef USE_FOG\n vFogV = mvPosition.xyz;\n#endif';
X.fog_pars_fragment = '#ifdef USE_FOG\n uniform vec3 fogColor; varying vec3 vFogV;\n #ifdef FOG_EXP2\n uniform float fogDensity;\n #else\n uniform float fogNear, fogFar;\n #endif\n#endif';
X.fog_fragment = `#ifdef USE_FOG
  { vec3 fd = (vec4(vFogV, 0.) * viewMatrix).xyz; float fl = length(fd), wy = max(cameraPosition.y + fd.y, 0.);
    #ifdef FOG_EXP2
      float ff = 1. - exp(-fogDensity * fogDensity * fl * fl), mist = smoothstep(16., 110., fl) * exp(-wy * .1) * min(.4, fogDensity * 70.);
    #else
      float ff = smoothstep(fogNear, fogFar, fl), mist = 0.;
    #endif
    ff = 1. - (1. - ff) * (1. - mist); float sc = pow(max(dot(fd / max(fl, 1e-3), vec3(.955, .1, .28)), 0.), 5.);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor * (1. + sc * vec3(.5, .26, .04)), ff); }
#endif`;

const QUAD = 'varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
export class Post {
  constructor(renderer) {
    this.r = renderer; const H = THREE.HalfFloatType, mip = { type: H, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false };
    this.bright = new THREE.WebGLRenderTarget(8, 8, mip); this.level = -1; this.focus = false; this.q = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q); this.cam = new THREE.Camera();
    this.mB = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0.9 } }, vertexShader: QUAD, fragmentShader: `varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float th;
      void main(){ vec3 c = vec3(0.); float w = 0.; for (int i=0;i<4;i++){ vec3 s = min(texture2D(t, vUv + px*(vec2(float(i&1),float(i>>1))-.5)*2.).rgb, vec3(8.)); float l = max(s.r,max(s.g,s.b)), k = 1./(1.+l); c += s*k*smoothstep(th, th+.7, l); w += k; } gl_FragColor = vec4(c/w, 1.); }` });
    this.mC = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, defines: { DOF: 0, BLOOM: 1, FXAA: 1 }, uniforms: { subject: { value: 4.5 }, night: { value: 0 }, reveal: { value: 0 }, lens: { value: 0.6 }, soft: { value: 1 }, t: { value: null }, b: { value: null }, d: { value: null }, pb: { value: new THREE.Vector2() }, px: { value: new THREE.Vector2() }, amt: { value: 0.5 }, nf: { value: new THREE.Vector2() }, lo: { value: new THREE.Color() }, hi: { value: new THREE.Color() }, sat: { value: 1 }, vig: { value: 0.25 } }, vertexShader: QUAD, fragmentShader: `varying vec2 vUv; uniform sampler2D t, b, d; uniform vec2 pb, px, nf; uniform float amt, sat, vig, subject, night, reveal, lens, soft; uniform vec3 lo, hi;
      #if DOF == 2
      // Portrait lens for the wet neon streets: the rider stays sharp, contact shade gathers where parts meet, and the shops behind melt a little. reveal = 1 beside a landmark, which has to stay readable.
      float zAt(vec2 u){ return nf.x*nf.y/(nf.y - texture2D(d, u).r*(nf.y-nf.x)); }
      float grain(vec2 p){ return fract(52.982*fract(dot(p, vec2(.06711056,.00583715)))); }
      vec3 eye(vec2 u){ return vec3((u-.5)*vec2(px.y/px.x, 1.)*lens, -1.)*zAt(u); }
      const mat2 SPIN = mat2(-.7374,.67549,-.67549,-.7374);
      #if AO
      float contact(float z, float a){ vec3 p = eye(vUv), l = p-eye(vUv-vec2(px.x,0.)), r = eye(vUv+vec2(px.x,0.))-p, b = p-eye(vUv-vec2(0.,px.y)), t = eye(vUv+vec2(0.,px.y))-p, n = normalize(cross(abs(l.z)<abs(r.z)?l:r, abs(b.z)<abs(t.z)?b:t)); vec2 dir = vec2(cos(a), sin(a)); float sum = 0., w = clamp(.095/(px.y*z*lens), 3., 55.);
        for (int i=0;i<AO;i++){ float k = (float(i)+.5)/float(AO); vec3 v = eye(vUv + px*round((1.8+w*k*k)*dir))-p; float m = max(1e-5, length(v)); sum += max(0., dot(n, v)/m-.092)*(1.-smoothstep(.016,.165,m)); dir = SPIN*dir; } return min(.6, 2.*sum/float(AO)); }
      #endif
      vec3 portrait(vec3 c){ float z = zAt(vUv), a = 6.283*grain(gl_FragCoord.xy), far = smoothstep(subject+1., subject+5., z);
        #if AO
          if (z < subject+3.) c *= 1. - contact(z, a)*vec3(.95,1.11,1.12);
        #endif
        if (far > .005) { float R = clamp((1.-subject/z)*.0068*(1.-.8*reveal)/px.y, .6, 12.); vec2 dir = vec2(cos(a), sin(a)); vec3 sum = vec3(0.); float wt = 0., lod = max(0., log2(R)-.5*log2(float(NSAMP))+.75);
          for (int j=0;j<NSAMP;j++){ vec2 u = vUv + px*dir*sqrt((float(j)+.5)/float(NSAMP))*R; vec3 s = textureLod(t, u, lod).rgb; float k = (1.+clamp(dot(s, vec3(.7,.9,.54)), 0., 4.))*smoothstep(subject+.45, subject+1., zAt(u)); sum += k*s; wt += k; dir = SPIN*dir; }
          c = mix(c, sum/max(wt, .001), (.95-.5*reveal)*far); vec2 e = (vUv-vec2(.5,.58))*vec2(px.y/px.x, 1.); float open = max(reveal*.8, .95*smoothstep(45., 100., z));      // the harbour skyline and the landmarks keep their light
          c *= 1. - night*.26*(1.-open)*exp(-dot(e, e)*4.)*far; c *= mix(vec3(1.), mix(vec3(.58,.65,.83), vec3(.9,.93,1.), open), night*far); }
        return c; }
      #endif
      vec3 tap(float l){ vec2 o = pb*exp2(l)*.75; return (textureLod(b, vUv+o, l).rgb + textureLod(b, vUv-o, l).rgb + textureLod(b, vUv+vec2(o.x,-o.y), l).rgb + textureLod(b, vUv+vec2(-o.x,o.y), l).rgb)*.25; }
      vec3 S(vec2 u){ vec3 c = textureLod(t, u, 0.).rgb; return c/(1.+max(c.r,max(c.g,c.b))); }
      float Y(vec3 c){ return sqrt(dot(c, vec3(.299,.587,.114))); }
      vec3 smoothEdge(){ vec3 m = S(vUv); float nw = Y(S(vUv+px*vec2(-.75))), ne = Y(S(vUv+px*vec2(.75,-.75))), sw = Y(S(vUv+px*vec2(-.75,.75))), se = Y(S(vUv+px*vec2(.75))), M = Y(m), lo2 = min(M,min(min(nw,ne),min(sw,se))), hi2 = max(M,max(max(nw,ne),max(sw,se)));
        if (hi2-lo2 > max(.02, hi2*.07)) { vec2 d = vec2(-((nw+ne)-(sw+se)), (nw+sw)-(ne+se)); float r = max((nw+ne+sw+se)*.03125, .0078), k = 1./(min(abs(d.x),abs(d.y))+r); d = clamp(d*k, -6., 6.)*px;
          vec3 A = .5*(S(vUv-d*.1667)+S(vUv+d*.1667)), B = A*.5+.25*(S(vUv-d*.5)+S(vUv+d*.5)); float y = Y(B); m = (y < lo2 || y > hi2) ? A : B; }
        return m/max(1e-3, 1.-max(m.r,max(m.g,m.b))); }
      void main(){
        #if FXAA
          vec3 c = smoothEdge();
        #else
          vec3 c = textureLod(t, vUv, 0.).rgb;
        #endif
        #if DOF == 2
          c = portrait(c);
        #elif DOF
          float z = texture2D(d, vUv).r, dist = nf.x*nf.y/(nf.y - z*(nf.y-nf.x)), l = 1.15*soft*smoothstep(34., 190., dist); if (l > .05) { vec2 o = px*exp2(l)*.6; c = mix(c, (textureLod(t, vUv+o, l).rgb + textureLod(t, vUv-o, l).rgb + textureLod(t, vUv+vec2(o.x,-o.y), l).rgb + textureLod(t, vUv+vec2(-o.x,o.y), l).rgb)*.25, smoothstep(.05,.8,l)); }
        #endif
        #if BLOOM
          c += (tap(1.)*.9 + tap(2.4)*.8 + tap(3.8)*.7 + tap(5.2)*.6) * amt;
        #endif
        float L = dot(c, vec3(.2126,.7152,.0722)); c = mix(vec3(L), c, sat); c *= mix(vec3(1.), vec3(.78,.89,1.17), night*(1.-smoothstep(.02,.45,L))); c *= mix(lo, hi, smoothstep(.0, .75, L)); vec2 q = vUv-.5; c *= 1. - vig*smoothstep(.18, .62, dot(q,q)*1.6);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
      }` });
  }
  /** level 0: edge smoothing only. 1: glow. 2: glow and soft far distance. 3: the same, with 4x multisampling in place of edge smoothing.
   *  focus (set by the district): a portrait lens from level 1 up, with 7 taps there, 11 plus contact shade at level 2, and more of both at level 3. */
  size(w, h, level) {
    const key = level + (this.focus ? 10 : 0); if (this.key !== key) { this.key = key; this.level = level; this.rt?.depthTexture?.dispose(); this.rt?.dispose(); const dof = this.focus ? level >= 1 : level >= 2; this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: level > 2 ? 4 : 0, generateMipmaps: dof, minFilter: dof ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter }); if (dof) this.rt.depthTexture = new THREE.DepthTexture(w, h); this.mC.defines = { DOF: dof ? this.focus ? 2 : 1 : 0, NSAMP: [0, 7, 11, 16][level], AO: [0, 0, 9, 15][level], BLOOM: level ? 1 : 0, FXAA: level > 2 ? 0 : 1 }; this.mC.needsUpdate = true; }
    this.rt.setSize(w, h); const a = Math.max(16, w >> 2), c = Math.max(16, h >> 2); this.bright.setSize(a, c); this.mC.uniforms.pb.value.set(1 / a, 1 / c); this.mC.uniforms.px.value.set(1 / w, 1 / h); this.mB.uniforms.px.value.set(1 / w, 1 / h);
  }
  grade(g) { const u = this.mC.uniforms; u.lo.value.set(g.lo); u.hi.value.set(g.hi); u.lo.value.multiplyScalar(1 / Math.max(u.lo.value.r, u.lo.value.g, u.lo.value.b)); u.hi.value.multiplyScalar(1 / Math.max(u.hi.value.r, u.hi.value.g, u.hi.value.b)); u.sat.value = g.sat; u.amt.value = g.bloom; u.vig.value = g.vig; this.mB.uniforms.th.value = g.th; }
  render(scene, camera) {
    const { r, rt, mB, mC } = this; r.setRenderTarget(rt); r.render(scene, camera);
    if (this.level) { mB.uniforms.t.value = rt.texture; this.q.material = mB; r.setRenderTarget(this.bright); r.render(this.s, this.cam); }
    mC.uniforms.t.value = rt.texture; mC.uniforms.b.value = this.bright.texture; mC.uniforms.d.value = rt.depthTexture || null; mC.uniforms.nf.value.set(camera.near, camera.far); this.q.material = mC; r.setRenderTarget(null); r.render(this.s, this.cam);
  }
}

/* ---------- time of day: each district has its own hour; the palette can ask for another ---------- */
export const TONES = {
  dawn: { sky: { c: ['#ffe1b8', '#cfe3e6', '#86bddc', '#4a8cc4'], sunC: '#ffe0a8', cloud: ['#fff8ec', '#d9e2e6', 0.85], stars: 0 }, sun: [0.62, 0.5, 0.6], sunC: '#ffe6bc', sunI: 3.4, hemi: ['#cfe4f2', '#c0a988', 0.95], fog: ['#d9dfdc', 0.0036], env: 0.75, bounce: '#938a74', exposure: 1.06, win: 0.28, lamp: 0.5, neon: 0.75, grade: { lo: '#dfe8f2', hi: '#fff4e2', sat: 1.06, bloom: 0.16, th: 1.1, vig: 0.25 } },
  dusk: { sky: { c: ['#ffb061', '#dc8467', '#6d6a94', '#2c3f74'], sunC: '#ff9a4a', cloud: ['#ffb48a', '#77608a', 0.75], stars: 0.1 }, sun: [0.66, 0.4, 0.62], sunC: '#ffb877', sunI: 3.0, hemi: ['#a9a6cc', '#8a6a52', 0.82], fog: ['#c08a70', 0.0048], env: 0.62, bounce: '#6e5444', exposure: 1.1, win: 0.85, lamp: 1, neon: 1.1, rim: ['#ffc08c', '#9ecbff', 0.7], grade: { lo: '#d6d2f0', hi: '#ffeeda', sat: 1.08, bloom: 0.3, th: 0.95, vig: 0.34 } },
  night: { sky: { c: ['#46456e', '#2b3462', '#152248', '#0a112c'], sunC: '#6f86c8', cloud: ['#5a5680', '#252b50', 0.5], stars: 1 }, sun: [0.4, 0.62, 0.68], sunC: '#d5defc', sunI: 1.75, hemi: ['#6f7db4', '#4c4048', 0.9], fog: ['#2b3054', 0.0055], env: 0.42, bounce: '#332e36', exposure: 1.16, win: 1.2, lamp: 1.25, neon: 1.3, rim: ['#ffb98c', '#8fd0ff', 1.0], grade: { lo: '#d2d8ff', hi: '#fff2e4', sat: 1.1, bloom: 0.42, th: 0.85, vig: 0.4 } },
};

/* ---------- surface detail shared by everything built into a street ---------- */
const NO = `float dh(vec3 p){ p = fract(p*vec3(.1031,.1127,.0973)); p += dot(p,p.yzx+19.19); return fract((p.x+p.y)*p.z); }
  float dn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(dh(i),dh(i+vec3(1,0,0)),f.x),mix(dh(i+vec3(0,1,0)),dh(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh(i+vec3(0,0,1)),dh(i+vec3(1,0,1)),f.x),mix(dh(i+vec3(0,1,1)),dh(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
/** kind 'solid': weathering and shade where things meet the ground. 'wall': the same, and painted panes become real glass. 'leaf': light through leaves. */
export function detail(m, kind) {
  m.customProgramCacheKey = () => 'detail-' + kind;
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO; float gGl = 0.; ${NO}`).replace('#include <color_fragment>', `#include <color_fragment>
      { float n = dn(vO*vec3(1.1,.34,1.1))*.62 + dn(vO*vec3(8.,5.,8.))*.38; ${kind === 'leaf' ? 'diffuseColor.rgb *= .78 + .44*n;' : 'diffuseColor.rgb *= .84 + .3*n; diffuseColor.rgb *= vO.y < -.04 ? 1. : mix(.6, 1., smoothstep(-.02, .75, vO.y));'}
        ${kind === 'wall' ? 'gGl = smoothstep(.012,.07, diffuseColor.b - diffuseColor.r) * step(.4, vO.y); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*(.55+.5*dn(floor(vO*vec3(.8,.66,.8))*3.7)), gGl);' : ''} }`);
    if (kind === 'wall') s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, .09, gGl);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mix(metalness, .35, gGl);');
    if (kind === 'leaf') s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * vec3(1.,.95,.5) * .12;\n#include <opaque_fragment>');
  };
  return m;
}
