// 西貢 · 退潮時分。從街市魚檔沿海踩到橋咀，再穿過萬宜岩壁到清水灣。
// The shoreline is compressed into one ride. Shops and fishing boats are fictional.
import { Ground, mistBanks, uvQuad, THREE, V, at, rng, lerp, smooth, clamp } from './deps.js';
import { row, bladeSign } from './row.js';
import * as P from './props.js';
import { TONES } from '../atmos.js';
import { range, sampan, flock, egret } from './shore.js';
import { SEA, quay, block, streetPaint, Fleet, planter, globeLamp, crowd, bench, Pals, angler, sub, pick, dim, bell, rough, cumulus, knoll, rocks, yacht, boat, sunDisc } from './island.js';
import { stall, harbour, stage, pavilion } from './kowloon.js';
import { crate, hatted } from './village.js';

const { box, cyl, ball, tube, rod, surface } = P;
const CORAL = '#e95337', TEAL = '#157b80', GOLD = '#f5ad38', IVORY = '#fff1ce';
const LEAF = ['#618b46', '#849d46', '#3f7749', '#a0ae52'];
const STONE = ['#b47850', '#c9986f', '#b18975', '#996950', '#d3a77d'];
const PAINT = [CORAL, TEAL, GOLD, '#3689bc'];
const SHOPS = [
  ['鷺灣海味', '海產', 'bins', CORAL, IVORY], ['大嘴艇家', '遊船', 'window', TEAL, IVORY],
  ['鹹風冰室', '凍飲', 'cafe', GOLD, '#6c3222'], ['浪花釣具', '魚餌', 'hang', '#30587b', '#ffffff'],
  ['金翼小廚', '小炒', 'cafe', '#a93431', IVORY], ['貝殼日雜', '士多', 'shelf', '#438863', IVORY],
].map(([name, sub, kind, sign, ink]) => ({ name, sub, kind, sign, ink, wall: '#f7e7cf', goods: kind === 'bins' ? ['#d5a65e', '#ecce96', '#b37950'] : PAINT }));
const PORT = [102, 470], EDGE = -10;
const beachWidth = s => 6 + 11 * Math.sin(Math.PI * clamp((s - 378) / 92));
const sandY = (s, z) => SEA * (EDGE - z) / beachWidth(s);

export function buildSaiKung() {
  const K = bench({ shops: SHOPS, blades: SHOPS.map(q => [q.sub, q.sign, q.ink]), lit: 0.32 }), { S, front, F } = K;
  const boards = [
    S.board('西貢街市', 'SAI KUNG MARKET', '#155962', IVORY, { w: 720, h: 104 }),
    S.board('即日鮮魚', '', CORAL, IVORY, { w: 410, h: 92 }),
    S.board('本地蔬果', '', '#42754a', IVORY, { w: 410, h: 92 }),
    S.board('西貢碼頭', '', TEAL, IVORY, { w: 420, h: 96 }),
  ];
  const plates = [['西貢正街', 'SAI KUNG MAIN STREET'], ['海濱長廊', 'PROMENADE'], ['橋咀島', 'SHARP ISLAND'], ['萬宜水庫東壩', 'EAST DAM'], ['清水灣', 'CLEAR WATER BAY']].map(p => S.plate(...p));
  const { mats, st } = K.done(), R = rng(391), fleet = new Fleet(st);
  const tints = ['#f2dac4', '#d8e7dc', '#ffe7b8', '#e0ebee', '#f2d3bb'];
  const shops = { shops: front, facades: F, plan: ['tong', 'grid', 'tong'], tints, tiles: [1, 1], awn: PAINT,
    signs: (f, q, w) => bladeSign(f, 'sign', pick(q, S.blades), 0.95, 2.6, (q() - 0.5) * (w - 1), 5.7, 1.25) };
  row(st, { ...shops, zf: -10.5, dir: 1, seed: 685, gaps: [[30, 85], [102, 470]] });
  row(st, { ...shops, zf: 11, dir: -1, seed: 684, gaps: [[189, 459]] });
  for (let s = 202; s < 460; s += 25) knoll(st.frame(s, 0, 31), R, { w: 49, d: 35, h: 8 + R() * 14, leaf: LEAF, n: 12 });
  for (let i = 0; i < 7; i++) block(st.frame(12 + i * 13, 0, -40 - R() * 8), F.tong, { w: 12, d: 10, n: i % 2 + 1, c: pick(R, tints) });
  market(st, R, boards);
  waterfront(st, R, fleet, boards[3]);
  sharpIsland(st, R);
  eastDam(st, R);
  clearWater(st, R, fleet);
  for (const [i, s] of [19, 106, 212, 297, 391].entries()) P.nameplate(st.frame(s, 0, -6.4), plates[i], 2.1);
  for (let s = 6; s < 480; s += 16) {
    const f = st.frame(s, 0, 7.7);
    if (s < 190 || s > 457) P.lampPost(f, { h: 5.8, color: '#7b847c' });
    else P.tree(f, s, { h: 5.4, r: 2.3, leaf: LEAF });
  }
  for (const s of [5, 27, 85, 99, 114, 179, 199, 274, 284, 369, 381, 464, 474]) {
    P.palm(st.frame(s, 0, -7.5), s, 5.4 + R() * 2.4);
    planter(st.frame(s + 2.2, 0, -7.4), R, 2.7, '#dbbd91', [...LEAF, CORAL]);
  }
  for (const s of [12, 33, 82, 94, 111, 133, 173, 192, 220, 261, 282, 361, 389, 453, 467]) globeLamp(st.frame(s, 0, -8.6), 3.6, '#3e6261', '#ffe0a4');
  crowd(st, R, 0, 29, 6, -7); crowd(st, R, 82, 110, 6, -6.8); crowd(st, R, 0, 190, 19, 7.4);
  st.finish();

  const key = V(-0.83, 0.43, 0.48).normalize(), sun = V(0.216, 0.157, -1).normalize();
  // Match the swash to the curved sand mesh and tint the water above the submerged spit.
  const { mirror, sea } = harbour(st, { z0: -9.8, z1: -528, deep: '#086c84', shallow: '#54dcc6', lo: '#ffcf9d', hi: '#65bbce',
    sun: sun.toArray(), sunC: '#ffcd78', glit: 1.56, amp: 0.93, shine: 0.67, clear: 3.6,
    shore: `mix(min(3.7,1.4+abs(z+48.+.48*(S-238.))*.18+max(0.,abs(S-238.)-21.)*.23),
      1.1*((-10.-z)/(6.+11.*sin(3.141593*clamp((S-378.)/92.,0.,1.)))-1.),
      smoothstep(374.,378.,S)*(1.-smoothstep(470.,474.,S)))` });
  const H = a => 14 + 49 * bell(a, -35, 18) + 32 * bell(a, 34, 10) + 68 * bell(a, 65, 24) + 65 * bell(a, 165, 64) + 58 * bell(a, -108, 31) + 6 * rough(a, 24, 1) + 2 * rough(a, 63, 7);
  const hills = range({ r: 503, H, depth: 98, seed: 797, lit: '#b7b385', dark: '#557b89', haze: '#f7cfa6', clear: 0.74, sun: key });
  const clouds = cumulus(8, 36, { lit: '#ffebc3', shade: '#cb8f83', r: 598, y: 43, size: [66, 139] });
  const disc = sunDisc(13, [4.7, 3.3, 1.45], '#ffb059', 213); disc.at(sun);
  const birds = flock(6), mist = mistBanks([[-232, 5, 900, 14, 0.18]], '#ffdeba');
  st.root.add(hills, clouds.root, disc.root, birds.root, mist.root);
  const traffic = new P.Traffic(st.root, [{ z: -3.7, v: 7.8, gap: 86, cars: [P.minibus('#20815a', '西貢 ▸ 清水灣', false), P.taxi(false)] }]);
  const pals = new Pals(st.root, [['jeuk', 4.4, -25, -1.76], ['sum', 3.8, 22, -1.76]]);
  const ground = new Ground({ zMin: -58, zMax: 36, paint: `
    ${streetPaint({ lane: '.10,.31,.30', a: '.204,.207,.215', b: '.25,.248,.248', pav: ['.62,.53,.41', '.71,.64,.54', '.61,.36,.28'] })}
    if (S > 102. && S < 470. && z < -10.) discard;
    if (S > 102. && S < 470. && z < -5.6) {
      vec2 tile = floor(vec2(S*1.25,z*2.5));
      float joints = max(ln(rep(S+.4,.8),.009),ln(rep(z+.2,.4),.009));
      float waveLine = abs(z+7.9+.38*sin(S*.52));
      vec3 paving = mix(vec3(.76,.66,.53),vec3(.57,.46,.34),gh(tile));
      paving = mix(paving,vec3(.12,.35,.37),1.-smoothstep(.10,.14,waveLine));
      paving = mix(paving,vec3(.76,.33,.16),1.-smoothstep(.05,.08,abs(waveLine-.25)));
      col = paving*(1.-.23*joints*far)*(.89+.19*n1);
    }` });
  return stage({ id: 'saikung', st, ground, traffic, pals, mirror, sea, mist, mats, glows: [], hills: [hills], port: PORT, rake: 0.56, soft: 0.31, y: 1.22, lift: 1.05,
    look: { ...TONES.dawn, sky: { c: ['#ffcd8c', '#f8b295', '#75bbcf', '#236d9a'], sunC: '#ffc389', cloud: ['#ffe0ac', '#db958c', 0.4], stars: 0 },
      sun: key.toArray(), sunC: '#ffda9e', sunI: 3.95, hemi: ['#caeaff', '#d1ae93', 1.08], fog: ['#f6ceaa', 0.0032], env: 0.83, bounce: '#a18674', exposure: 1,
      win: 0.36, lamp: 0.73, neon: 0.7, rim: ['#ffcb7a', '#addfeb', 0.6], grade: { lo: '#dde9fc', hi: '#fff8eb', sat: 1.15, bloom: 0.19, th: 1.08, vig: 0.18 } },
    shade: t => t === 'night' ? [0.27, 1, '#8497bf'] : t === 'dusk' ? [0.85, 0.6, '#ffc4a2'] : [1, 0, '#ffffff'],
    extra(w, t, dist) {
      fleet.update(t); birds.update(t, dist); birds.root.visible = w.s > 92 && w.s < 475;
      disc.root.visible = w.tone !== 'night';
      clouds.tint(w.tone === 'night' ? '#334366' : w.tone === 'dusk' ? '#ffab88' : '#ffffff');
      w.cam.y += 0.56 * Math.exp(-(((w.s - 240) / 25) ** 2));
    } });
}

// A fish hall with barrel vaults, louvres and the day's catch on ice.
function market(st, R, boards) {
  const f = st.frame(58, 0, -15), w = 6.2;
  f('matte', box(43.4, 7.6, 13), '#f0ce9f', at(0, 3.8, -6.55));
  for (let j = -3; j <= 3; j++) {
    const x = j * w, g = sub(f, at(x, 0, 0));
    g('matte', box(5.86, 3.84, 0.12), '#253f42', at(0, 1.94, 0.04));
    g('matte', box(5.7, 2.6, 0.1), '#436c74', at(0, 6, 0.07));
    for (let k = -3; k <= 3; k++) g('matte', box(0.15, 2.74, 0.52), IVORY, at(k * 0.8, 6, 0.32));
    g('two', surface((u,v,p) => p.set((u-.5)*w, 7.66 + 1.36*Math.sin(Math.PI*u), 1.6-15*v), 15, 1), TEAL);
    g('matte', surface((u,v,p) => p.set((u-.5)*w, 7.55 + v*(.11 + 1.36*Math.sin(Math.PI*u)), 1.57), 15, 1), '#e5a35b');
    g('matte', tube(Array.from({ length: 13 }, (_, i) => V((i/12-.5)*w, 7.68+1.36*Math.sin(i*Math.PI/12), 1.62)), .13, 18, 6), IVORY);
    g('matte', box(w, .46, 3.2), TEAL, at(0, 4.12, 1.5));
    g('matte', box(.36, 4, .36), '#efe3c5', at(-3, 2, 2.72));
    for (const a of [-1.5, 1.5]) {
      g('matte', cyl(.019,.019,.97,5), '#533e2e', at(a, 3.47, 2.92));
      g('two', cyl(.08,.38,.31,12), CORAL, at(a, 2.93, 2.92));
      g('glow', ball(.135, 9, 6), '#fff2b0', at(a, 2.76, 2.92));
    }
    if (Math.abs(j) >= 2) stall(st.frame(58+x, 0, -10.4), R, { w: 3.2, top: PAINT[(j+3) % 4], goods: j > 0 ? ['fruit'] : ['flower','fruit'] });
    else {
      const d = sub(g, at(0,0,4.6));
      hatted(d, P.FOLK[j+2], at(0,0,-.98,0,-1.57));
      for (const e of [-1,0,1]) {
        d('matte', box(1.55,.76,1.34), '#f1efda', at(e*1.67,.38,0));
        d('gloss', box(1.44,.06,1.2), '#65bac6', at(e*1.67,.77,0));
        for (let i=0;i<4;i++) {
          const fish = sub(d, at(e*1.67-.5+i*.32,.84,0,0,.15+R()*.3));
          fish('matte', ball(1,9,6), ['#e88369','#acc4c9','#d4a050'][e+1], at(0,0,0,0,0,0,.13,.09,.36));
          fish('matte', cyl(.016,.14,.2,5), '#607882', at(0,0,-.38,1.57));
          fish('matte', ball(.022,5,4), '#17272d', at(.066,.045,.226));
        }
      }
    }
    crate(g, at(2.5,0,5.8), .79,.42,.67, pick(R, PAINT));
  }
  for (const [x,y,z,w,h,id] of [[0,5.97,1.22,14.6,2.1,0],[-12.4,4.23,3.3,5.25,1.18,1],[12.4,4.23,3.3,5.25,1.18,2]]) {
    f('matte', box(w+.3,h+.28,.34), GOLD, at(x,y,z-.19));
    f('sign', uvQuad(w,h,boards[id]), '#ffffff', at(x,y,z));
  }
  crowd(st,R,35,80,18,-7.45,1.7);
}

// Canvas-covered sampans, a wheelhouse, a bamboo outrigger with squid lights.
function fishingBoat(i, big) {
  const o = sampan(i), c = PAINT[i%4];
  o.add(boat(f => {
    const wood = '#916340';
    for (const a of [-1.45,.3]) for (const b of [-.52,.52]) f('matte', cyl(.026,.026,1.03,5), wood, at(a,.79,b));
    if (big) {
      f('matte', box(1.64,.88,1.02), IVORY, at(-.58,.8,0));
      f('glass', box(1.66,.35,1.04), '#2a535e', at(-.58,1,0));
      for (const x of [-1.34,-.84,-.33,.18]) f('matte', box(.045,.48,1.06), IVORY, at(x,1,0));
      f('matte', cyl(.031,.046,2.6,7), wood, at(.46,1.54,0));
      f('matte', rod(V(.46,.74,0),V(2.03,2.03,0),.031,.021,5), wood);
      for (const x of [-1.98,2.26]) f('matte', rod(V(.46,2.82,0),V(x,.61,0),.009,.009,4), '#44382b');
      f('matte', rod(V(.46,2.82,0),V(2.03,2.03,0),.012,.012,4), wood);
      for (let j=0;j<7;j++) f('glow', ball(.064,7,5), IVORY, at(.5+j*.25,2.74-j*.125,0));
      f('matte', ball(1,10,7), '#3e947a', at(1.23,.45,0,0,0,0,.61,.28,.44));
    }
    f('two', surface((u,v,p) => p.set(-1.7+2.22*u,1.26+.19*Math.sin(v*3.14),.73-1.46*v), 1,10), c);
    for (const e of [-1,1]) {
      f('matte', box(2.23,.09,.035), IVORY, at(-.59,1.24,e*.72));
      f('matte', new THREE.TorusGeometry(.163,.046,5,14), CORAL, at(-1.13,.71,e*.56));
    }
  }));
  o.scale.setScalar(big ? 2.28 : 1.29);
  return o;
}

function waterfront(st,R,fleet,board) {
  const q = { railC: '#ebeadf', c: '#b8a791', ends: [1,0], rail: .86 };
  // The gap in the promenade railing looks straight down to the floating market.
  quay(st,102,139,EDGE,q);
  quay(st,139,161,EDGE,{ ...q, ends:[0,0], rail:0 });
  quay(st,161,196,EDGE,{ ...q, ends:[0,0] });
  quay(st,196,378,EDGE,{ ...q, ends:[0,0], rail:0 });
  st.frame(470,0,EDGE)('matte',box(.44,1.8,50),q.c,at(.22,-.92,-25));
  for (const s of [121,177]) {
    const f=st.frame(s,0,-19);
    f('matte',box(6,.48,20),'#d7cab4',at(0,-.22,0));
    for (const e of [-1,1]) for (let i=-2;i<=2;i++) {
      f('matte',cyl(.21,.29,1.8,9),'#79695d',at(e*2.62,-.95,i*4));
      f('matte',cyl(.086,.105,3.2,8),IVORY,at(e*2.62,1.6,i*4));
    }
    f('two',surface((u,v,p)=>p.set((u-.5)*6.4,3.05+1.15*Math.sin(u*Math.PI),9.7-v*19.4),12,1),TEAL);
    f('sign',uvQuad(4.7,1.06,board),'#ffffff',at(0,3.46,9.76));
    for (let i=0;i<9;i++) P.folk(f,P.FOLK[i%6],at((R()-.5)*4,0,i*1.95-8,0,R()*6));
  }
  for (const [i,s] of [109,132,138,161,168,185,198].entries()) {
    angler(st.frame(s,0,-9.15), P.FOLK[i%6]);
    crate(st.frame(s+.83,0,-8.74), at(0,0,0),.72,.42,.53,pick(R,PAINT));
  }
  crowd(st,R,115,139,10,-6.95); crowd(st,R,162,188,12,-6.95);
  for (const [i,s] of [115,129,137,145,155,165,183,194].entries()) fleet.add(fishingBoat(i,false),s,-17-(i%3)*2.6,{ ry:i%2 ? .4 : 2.86,rock:1.3 });
  for (const [i,s] of [113,136,151,169,187].entries()) fleet.add(fishingBoat(i,true),s,-32-(i%2)*6,{ ry:i%2?3.37:-.25 });
  for (const s of [121,163,191]) fleet.add(yacht('#fff7df',CORAL),s,-57-(s%5)*3,{ry:.29,span:26,v:1.6});
  for (const s of [110,162,389,459]) knoll(st.frame(s,SEA,-161-s%29),R,{w:80,d:58,h:16+s%11,c:'#61906a',leaf:LEAF,n:22,k:1.25});
  for (const s of [205,268,374]) pavilion(st.frame(s,0,-8),{r:1.94,h:2.8,tile:TEAL,post:'#b46840'});
  for (const s of [189,216,256,277,350,396,455]) P.bench(st.frame(s,0,-8.2,Math.PI));
}

// The tide reveals a curving sand-and-shingle bridge. Keep the view through the middle open.
function sharpIsland(st,R) {
  const f=st.frame(239,SEA,-48);
  for (const [x,z,w,d,h] of [[-26,10,22,17,6], [38,-21,53,35,14], [56,-42,61,48,21],[68,-23,28,24,8]]) {
    const g=sub(f,at(x,0,z));
    knoll(g,R,{w,d,h,c:'#81994a',rock:'#c49568',leaf:LEAF,n:Math.round(w*.72),k:w<25 ? .46 : .85});
    rocks(sub(g,at(0,0,d*.4)),R,22,w*.82,3,{y:.1,size:.92,cols:STONE});
  }
  const bar = (u,v,p) => {
    const x=50*u-25, a=v*2-1, r=4.8+6*(2*u-1)**2;
    return p.set(x, .85-1.34*a*a+.09*Math.sin(1.5*x+v*3), -.48*x+2*Math.sin(x*.19)-a*r);
  };
  f('matte',surface(bar,74,12,{color:(u,v,q)=>q.set(Math.abs(v-.5)>.31?'#b3875e':'#f8d69c').multiplyScalar(.8+.27*R())}),null);
  for (let i=0;i<112;i++) {
    const p=bar(R(),.07+.21*R(),V()), k=.12+R()**3*.67;
    f('matte',new THREE.IcosahedronGeometry(1,0),pick(R,STONE),at(p.x,p.y,p.z,R(),R(),R(),k,k*.83,k));
  }
  for (const u of [.21,.26,.42,.64,.67,.78]) {
    const p=bar(u,.48,V()); P.folk(f,P.FOLK[(u*25|0)%6],at(p.x,p.y,p.z,0,u>.5?2.65:-.43,0,1.27));
  }
  for (let i=0;i<5;i++) egret(f,at(-11+i*1.3,.16,8-i*.7,0,2.6),i%2);
  for (const s of [217,261]) rocks(st.frame(s,0,-14),R,15,9,6,{size:1.32,cols:STONE});
}

// The cooling joints bend together. Recess the ends of each broken section to catch the low sun.
function eastDam(st,R) {
  const f=st.frame(330,SEA,-19);
  const shift = y => .35*y-2.14*Math.sin(.29*y);
  for (let j=0;j<6;j++) for (let i=-23;i<=23;i++) {
    const x=1.69*(i+.5*(j%2)), z=-j*1.48+1.38*Math.sin(x*.22);
    const edge=clamp((39-Math.abs(x))/9);
    const h=(1.2+(.8+R()*1.6)+Math.pow(j/5,1.36)*(12+4*Math.sin(.22*x)+2.4*Math.cos(.43*x)))*edge;
    if (h<.2) continue;
    const cut=.17*Math.sin(x*2.1+j), tint=pick(R,STONE), sections=Math.ceil(h/(2.8+R()*3.4));
    let y=-1;
    for (let b=0;b<sections;b++) {
      const top=b===sections-1?h:(b+.73+R()*.48)*h/sections;
      const g=new THREE.CylinderGeometry(.985,1.004,1,6,4).toNonIndexed(), a=g.attributes.position;
      for (let k=0;k<a.count;k++) {
        const t=a.getY(k)+.5, yy=lerp(y,top,[0,.028,.5,.972,1][t*4]), bevel=t===0||t===1 ? .91 : 1;
        const xx=a.getX(k), zz=a.getZ(k);
        a.setXYZ(k,xx*bevel+shift(yy),yy+cut*xx+.09*zz,zz*bevel-.052*yy);
      }
      g.computeVertexNormals();
      f('matte',g,dim(tint,(.78+.32*R())*(j===0 ? .74 : 1)),at(x,0,z));
      y=top;
    }
    if (j===5 && R()<.54) P.crown(f,R,x+shift(h),h-.1,z-.052*h,1.55,.68,1.1,LEAF,5);
  }
  for (const x of [-24,0,23]) {
    rocks(sub(f,at(x,0,3.2)),R,41,27,5,{y:.24,size:1.58,cols:STONE});
    knoll(sub(f,at(x,0,-21)),R,{w:44,d:25,h:12+R()*6,c:'#938451',leaf:LEAF,n:19});
  }
  for (const s of [292,300,356,364]) {
    const g=st.frame(s,0,-8.6,Math.sin(s));
    g('matte',box(.53,.55,1.88),'#537f95',at(0,.83,0));
    for (const e of [-1,1]) g('matte',box(1.88,.55,.55),'#608fa5',at(0,.83,.66*e,0,0,e>0?0:1.57));
  }
  for (let s=302;s<355;s+=4) {
    const g=st.frame(s,0,-9.58);
    g('matte',box(4,.34,.61),'#c8b9a1',at(0,.16,0));
    g('matte',box(.12,.78,.12),'#767f78',at(-2,.4,0));
    g('matte',box(4,.08,.12),'#955836',at(0,.79,0));
  }
}

function clearWater(st,R,fleet) {
  const f=st.frame(424,0,0);
  f('matte',surface((u,v,p)=>{
    const s=378+92*u, z=EDGE+.15-31*v;
    p.set(s-424,sandY(s,z)+.045*Math.sin(1.4*s+z)*Math.sin(v*43)*smooth(0,.2,v),z);
  },124,34,{color:(u,v,q,p)=>q.set('#f1d293').lerp(new THREE.Color('#b98d60'),smooth(-.7,-1.15,p.y)).multiplyScalar(.9+.13*R())}),null);
  for (const s of [381,465]) {
    knoll(st.frame(s,SEA,-26),R,{w:21,d:33,h:6,leaf:LEAF,n:19,k:.65});
    rocks(st.frame(s,0,-21),R,34,24,13,{size:1.83,cols:STONE});
  }
  for (const [i,s] of [393,399,404,410,415,432,438,443,449,455].entries()) {
    const z=-13.1-R()*4.3, g=st.frame(s,sandY(s,z),z,R()-.5), c=PAINT[i%4];
    g('matte',cyl(.04,.05,2.25,7),IVORY,at(0,1.08,0));
    for (let j=0;j<12;j++) g('two',surface((u,v,p)=>{
      const a=(j+v)*Math.PI/6;
      p.set(1.52*u*Math.cos(a),2.26-.6*u**1.65-.12*Math.sin(v*Math.PI)*u**5,1.52*u*Math.sin(a));
    },4,4),j%2?IVORY:c);
    g('matte',box(2.21,.036,.88),c,at(0,.07,.92,-.076));
    P.folk(g,{...P.FOLK[i%6],bag:null},at(.45,.07,.89,0,1.95),{sit:true});
    if (i%2) g('matte',new THREE.TorusGeometry(.43,.13,7,24),GOLD,at(-1.26,.18,-.55,1.53));
  }
  // Lifeguard station with an open deck, ladder and rescue ring.
  const g=st.frame(418,sandY(418,-20),-20,.28);
  for (const x of [-1.15,1.15]) for (const z of [-.88,.88]) g('matte',box(.14,4.5,.14),IVORY,at(x,2.12,z));
  for (const [y,c] of [[2.12,IVORY],[4.39,CORAL]]) g('matte',box(3.42,.15,2.85),c,at(0,y,0));
  g('matte',box(2.5,.83,1.95),CORAL,at(0,2.59,0));
  g('matte',new THREE.TorusGeometry(.35,.085,7,22),IVORY,at(-.43,2.68,1.02));
  for (const x of [.43,1.04]) g('matte',rod(V(x,0,2.28),V(x,2.77,1.03),.046,.046,6),IVORY);
  for (let i=0;i<7;i++) g('matte',box(.63,.055,.13),IVORY,at(.74,.18+i*.32,2.2-i*.144));
  hatted(g,P.FOLK[2],at(0,2.83,-.14,0,1.57));
  for (let i=0;i<=22;i++) f('matte',ball(.17,9,6),i%3?GOLD:CORAL,at(i*2.69-30,SEA+.05,-39-.012*(i-11)**2));
  for (let i=0;i<5;i++) {
    const g=st.frame(405+i*8,SEA,-31-R()*4);
    g('matte',new THREE.TorusGeometry(.48,.14,8,18),PAINT[i%4],at(0,.09,0,Math.PI/2));
    P.folk(g,P.FOLK[i],at(0,-.22,0,0,1.27));
  }
  fleet.add(yacht('#fff5dc',TEAL),425,-64,{ry:.21,span:36,v:1.4});
}
