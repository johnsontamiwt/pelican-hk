// 北區 • 晨霧，塘邊一排瓦頂，街市啱啱開檔，河邊飛起一群白鷺。
// Stylised, compressed geography. All shopfronts are fictional.
import { Ground, mistBanks, uvQuad, THREE, V, at, rng, smooth, text } from './deps.js';
import { row, bladeSign } from './row.js';
import * as P from './props.js';
import { TONES } from '../atmos.js';
import { range, shoreMats, flock, reedClump, egret, sbox, pitched } from './shore.js';
import { SEA, quay, block, streetPaint, planter, crowd, bench, Glows, Pals, sunDisc, sub, pick, bell, peak, rough, knoll, tenement, globeLamp } from './island.js';
import { harbour, stage, stall, pavilion, boulder } from './kowloon.js';
import { hatted, pushbike, pot, crate, lamp } from './village.js';
import { hall, plankWalk } from './ntwest.js';
const { box, cyl, ball, tube, rod } = P;
const LEAF = ['#326d52', '#659953', '#499266', '#89ae62'], GRASS = ['#bac775','#d5bc77','#94ad55','#83ad70'];
const PAINT = ['#f6e7cd','#f4d8cc','#b7dcd4','#e9e9d8','#c5d4d9','#faf0d7'];
const POND = -.23;
const JADE = '#226d62', RED = '#bf483b', GOLD = '#ffdb91', BLUE = '#346489', WHITE = '#fff9e7';
const SHOPS = [
  { name:'曉翎粥店', sub:'生滾粥', kind:'cafe', sign:JADE, ink:WHITE, wall:'#ede7d2', goods:['#cf7344','#dba853'] },
  { name:'月塘蓮蓉餅家', sub:'手製', kind:'window', sign:RED, ink:GOLD, wall:'#f9e3c9', goods:['#cc8734','#f2cc82','#f5d697'], serif:1 },
  { name:'喙仔雜貨', sub:'辦館', kind:'bins', sign:BLUE, ink:WHITE, wall:'#dde3dd', goods:['#9f7153','#e2bc71','#b33f37','#e0b588'] },
  { name:'蘆影洋服', sub:'訂造', kind:'hang', sign:'#624971', ink:WHITE, wall:'#e7dbe4', goods:['#df7757','#397889','#d7b76b','#679874'] },
  { name:'鷺嶺茶行', sub:'茗茶', kind:'shelf', sign:'#893e32', ink:GOLD, wall:'#ecd7b8', goods:['#448260','#d8b184','#c96044','#65836a'], serif:1 },
  { name:'塘邊單車行', sub:'修理', kind:'shelf', sign:'#ffbd5b', ink:'#534039', wall:'#efeadc', goods:['#d67846','#507c86','#e1aa53'] },
];
const BLADES = SHOPS.map(({sub,sign,ink}) => [sub,sign,ink]);
const tile = (f,R,m,c,w,h,d,x,y,z) => f(m, sbox(m,w,h,d,R), c, at(x,y,z));
function plaque(f, face, w, h, x, y, z, trim = '#46443a') {
  f('matte',box(w+.14,h+.14,.16),trim,at(x,y,z));
  f('sign',uvQuad(w,h,face),'#ffffff',at(x,y,z+.09));
}
function wayside(f, face, w) {
  for (const e of [-1,1]) f('matte',box(.1,2.4,.1),'#70513e',at(e*w*.41,1.2,0));
  plaque(f,face,w,w*.255,0,1.96,.1,'#644833');
}
export function buildNorth() {
  const shore = shoreMats(), K = bench({ shops:SHOPS, blades:BLADES, lit:.21, mats:shore.mats }), { F, front, S } = K;
  const plates = [['粉嶺圍','FANLING WAI'],['石湖墟','SHEK WU HUI'],['梧桐河','NG TUNG RIVER'],['鹿頸','LUK KENG'],['沙頭角','SHA TAU KOK']].map(a=>S.plate(...a));
  const bilingual = (zh,en,bg,c) => S.face(440,112,bg,c,(g,w,h,ink)=>{
    text(g,[...zh].join(' '),w/2,39,50,ink,{weight:800}); text(g,en,w/2,85,24,ink);
  },3);
  const boards = {
    gate:S.board('粉嶺圍','','#763228',GOLD,{w:340,h:102,serif:1}),
    market:bilingual('石湖墟街市','SHEK WU HUI MARKET','#174f4d',WHITE),
    river:bilingual('梧桐河','NG TUNG RIVER','#28607c',WHITE),
    marsh:bilingual('鹿頸','LUK KENG','#385f49',WHITE),
    street:bilingual('中英街','CHUNG YING STREET','#fbf3dd','#392f2e'),
    fish:S.board('鮮魚','','#256479',WHITE,{w:250,h:86}),
    green:S.board('時菜','',JADE,WHITE,{w:250,h:86}),
    stone:S.face(120,250,'#c6c2b7','#5c534f',(g,w,h,c)=>text(g,'界石',60,72,66,c,{vertical:true,gap:1.4}),0)
  };
  const { mats, st } = K.done(), R = rng(529), G = new Glows();
  const streets = { shops:front, facades:F, tints:PAINT, plan:['tong','grid','tong'], tiles:[.7,1.5],
    signs:(f,Q,w)=>bladeSign(f,'sign',pick(Q,S.blades),.93,2.55,(Q()-.5)*(w-1),6+Q(),1.12) };
  row(st,{...streets,zf:-10.8,dir:1,gaps:[[11,102],[125,175],[196,464]],seed:412,awn:[RED,JADE,BLUE]});
  row(st,{...streets,zf:11,dir:-1,gaps:[[0,93],[198,380]],seed:315});
  fanling(st,R,boards,G);
  market(st,R,boards,G,F);
  river(st,R,boards,F);
  marsh(st,R,boards);
  border(st,R,boards,front,S);
  for (const [i,s] of [14,107,201,289,390].entries()) P.nameplate(st.frame(s,0,-6),plates[i],2.1);
  for (const s of [6,33,86,114,128,175,192,213,264,284,303,357,381,398,451,470]) {
    globeLamp(st.frame(s,0,-6.35),3.6,'#455e58','#ffeabc');
    if(s<200 || s>380) P.lampPost(st.frame(s+6,0,7.6,Math.PI),{h:6.1,lit:'#ffedc0'});
  }
  for (const [a,b] of [[0,94],[200,378]]) {
    for(let s=a+4;s<b;s+=10) {
      P.tree(st.frame(s,0,11+R()*2),s,{h:5+R()*2,r:2.5,leaf:LEAF,grate:false});
      P.bush(st.frame(s+5,0,9.6),s,3,LEAF);
    }
    for(let s=a+17;s<b;s+=31) hall(st.frame(s,0,18,Math.PI),R,{w:9,d:6,c:pick(R,PAINT),win:[-3,3],tile:'#697878'});
  }
  for(const [a,b] of [[95,125],[176,195],[1,11],[464,478]]) crowd(st,R,a,b,Math.ceil((b-a)/4),-8.3,1.8);
  crowd(st,R,0,480,26,7.2,1);
  for (const s of [19,26,91,99,196,279,285,381,388,456,461]) {
    P.tree(st.frame(s,0,-10-R()*3),s+80,{h:5.8+R()*2,r:2.65,leaf:LEAF,grate:false});
    planter(st.frame(s+1,0,-7.7),R,3.8,'#c3bfb1',[...LEAF,'#f89a9a']);
  }
  for (let s=3;s<480;s+=48) knoll(st.frame(s,0,-84-R()*13),R,{w:72,d:55,h:8+R()*12,n:24,c:'#588870',leaf:LEAF,k:1.4});
  st.finish();
  const key=V(-.62,.39,.66).normalize(), sun=V(.17,.148,-1).normalize();
  const {mirror,sea}=harbour(st,{z0:-7,z1:-140,deep:'#307675',shallow:'#72aca2',lo:'#ffd4b9',hi:'#9ac8d5',sun:sun.toArray(),sunC:'#ffc694',amp:.32,shine:1.12,glit:1.04});
  // A second, higher water line near the gate shares the river shader and reflection target.
  const pool = st.place(new THREE.Mesh(new THREE.PlaneGeometry(30.4,10.6).rotateX(-Math.PI/2), sea.mesh.material),60);
  pool.position.set(0,POND,-12.85);
  pool.userData.range=72;
  const rings = new THREE.RingGeometry(.968,1,40).rotateX(-Math.PI/2);
  const ripples = [56,63,66].map((s,i)=>{
    const ring = st.place(new THREE.Mesh(rings,new THREE.MeshBasicMaterial({color:'#ffeada',transparent:true,depthWrite:false})),s);
    ring.position.set(0,POND+.018,-12.6-i*1.7);
    ring.userData.range=38;
    return ring;
  });
  const hills = [
    range({r:525,depth:105,seed:153,lit:'#c49996',dark:'#847d99',haze:'#ffd5c9',clear:.63,sun:key,
      H:a=>37+59*bell(a,-18,21)+66*bell(a,45,26)+70*bell(a,138,65)+37*peak(a,-106,48)+9*rough(a,32,6)+3*rough(a,78,3)}),
    range({r:295,depth:72,seed:741,lit:'#88a889',dark:'#3b7275',haze:'#f6d9c8',clear:.77,sun:key,
      H:a=>12+22*bell(a,-4,12)+29*bell(a,-39,20)+36*bell(a,39,22)+35*bell(a,-150,70)+7*rough(a,19,7)+3*rough(a,57,1)})
  ];
  const disc=sunDisc(19,[3.9,2.15,1.23],'#ffb68c',235), mist=mistBanks([[-49,1.9,330,5.6,.33],[-76,5.5,430,11,.49],[-165,10,800,18,.62]],'#ffe3d7');
  disc.at(sun); const birds=flock(7);
  st.root.add(...hills,mist.root,disc.root,birds.root);
  const pals=new Pals(st.root,[['sum',5.2,-27,-1.72],['jeuk',3.7,24,-1.72]]);
  const traffic=new P.Traffic(st.root,[{z:-3.75,v:8,gap:79,cars:[P.taxi(false),P.minibus('#258659','粉嶺 ▸ 鹿頸',false),P.taxi(false)]}]);
  const ground=new Ground({zMin:-112,zMax:28,paint:/* glsl */`
    ${streetPaint({lane:'.115,.298,.26',a:'.19,.20,.203',b:'.255,.253,.248',pav:['.5,.47,.44','.64,.59,.52','.54,.37,.33']})}
    // The pond's straight chord follows the threshold. Its curved bank faces the cycleway.
    if ((S>199. && S<381. && z < -8.5 && z > -47.) ||
        (z>-18. && length(vec2((S-60.)/15.,(z+18.)/10.3))<1.)) discard;
    vec3 lawn=mix(vec3(.125,.257,.116),vec3(.315,.427,.16),n2)*(.77+.24*n1+.23*n3);
    float field=smoothstep(193.,199.,S)*(1.-smoothstep(380.,387.,S));
    float village=smoothstep(11.,18.,S)*(1.-smoothstep(98.,104.,S));
    float grass=max(field,village*smoothstep(-18.,-17.,z)*smoothstep(18.,19.,abs(S-60.)));
    col=mix(col,lawn,grass*(1.-smoothstep(-8.,-7.6,z)));
    float stalls=smoothstep(124.,127.,S)*(1.-smoothstep(173.,176.,S))*(1.-smoothstep(-6.3,-6.,z));
    col*=1.-stalls*(.16+.32*smoothstep(.50,.61,gn(g*vec2(.7,1.6))));
    if(S>391. && S<458. && z< -7.) {
      float lawnEdge=smoothstep(-13.7,-13.4,z);
      col=mix(col,lawn,lawnEdge*smoothstep(5.,5.3,abs(S-424.)));
      col=mix(col,vec3(.70,.64,.52),ln(z+18.,.135));
    }
  `});
  return stage({id:'north',st,ground,traffic,pals,mirror,sea,mist,mats,glows:G.place(st),hide:[pool,...ripples],far:null,hills,port:[199,381],rake:.38,soft:.46,lift:1.26,
    look:{...TONES.dawn,sky:{c:['#ffdebc','#f4b4b6','#a8c7db','#5d93bc'],sunC:'#ffb87f',cloud:['#fff1d4','#d9b8be',.52],stars:0},
      sun:key.toArray(),sunC:'#ffdfbd',sunI:3.15,hemi:['#d7e5f4','#c6ad8f',1.13],fog:['#eccec4',.0037],env:.77,bounce:'#a6917c',exposure:.99,win:.25,lamp:.65,neon:.68,
      rim:['#ffdbb1','#c8e5ec',.58],grade:{lo:'#dceef0',hi:'#fff6f0',sat:1.12,bloom:.18,th:1.09,vig:.2}},
    shade:T=>T==='night'?[.27,1,'#8e9ed3']:T==='dusk'?[.85,.62,'#ffbfaa']:T==='dawn'?[1,0,'#fff3e6']:[1,0,'#ffffff'],
    extra(w,t,dist,dt,L){
      const pond=smooth(26,45,w.s)*smooth(95,76,w.s);
      w.cam.y+=1.06*pond+.49*smooth(402,419,w.s)*smooth(451,435,w.s);
      mirror.near=w.s<115 || (w.s>143 && w.s<439) || w.s>465;
      mirror.h=w.s<115 || w.s>465 ? POND : SEA;
      ripples.forEach((ring,i)=>{
        const phase=(t*.42+i*.35)%1;
        ring.scale.setScalar(.06+1.47*phase);
        ring.material.opacity=.57*Math.sin(Math.PI*phase)*(1-phase);
      });
      shore.clock.value=t; disc.root.visible=!w.tone;
      if (L && !w.tone) L.sky.userData.u.uSun.value.copy(sun);
      birds.update(t,dist); birds.root.position.y=-4.9; birds.root.visible=w.s>196 && w.s<385;
    }});
}

// 粉嶺圍 • arch stones, the three roundels and a reflection in the half-moon pond
function fanling(st,R,B,G) {
  const f=st.frame(60,0,-21.2), brick='#acb3b5', cap='#e0d7bc', slate='#53686f';
  for (const e of [-1,1]) {
    tile(f,R,'brick',brick,17,3.55,1,e*12.9,1.775,-.92);
    tile(f,R,'stone','#ada794',17,.7,1.09,e*12.9,.35,-.92);
    pitched(f,'tile',slate,17,1,.42,3.55,-.92,{x:e*12.9,R,over:.19,side:.04});
    for(let i=0;i<8;i++) f('matte',box(.25,.69,.09),'#3b4344',at(e*(5.8+i*2),2.58,-.406));
    hall(f,R,{x:23.5*e,z:.28,w:5.4,d:6,h:5.4,rh:1.45,c:brick,wall:'brick',tile:slate,doors:[],win:[-1,1]});
    for(let i=0;i<3;i++) hall(f,R,{x:e*(5.9+8*i),z:-6-i%2,w:7.9,d:6,h:3.1+R()*1.1,rh:1.75,doors:[],c:pick(R,PAINT),tile:slate});
    for (const x of [17,29]) P.tree(st.frame(60+x*e,0,-15),x+e,{h:x===17?7:9,r:3.1,leaf:LEAF,grate:false});
    for (let i=0;i<4;i++) pot(f,R,at(e*(5+i*.85),0,.25),1.7);
    pushbike(f,at(e*11,0,.6,0,e*.18),e===1?RED:JADE);
    P.folk(f,P.FOLK[e+2],at(e*7.9,0,1.25,0,e));
    tile(f,R,'brick',brick,2.95,3.6,5.6,e*3.025,1.8,-2.8);
    tile(f,R,'stone',cap,.36,2.24,.48,e*1.54,1.12,.07);
    tile(f,R,'stone',cap,.76,.4,.68,e*1.62,.2,.06);
    const door=sub(f,at(e*1.34,0,-.24,0,-e*.72));
    door('plank',sbox('plank',1.25,2.86,.15,R,true),'#a83224',at(-e*.63,1.43,0));
    for (const y of [.42,1.42,2.48]) for(let j=0;j<5;j++) door('metal',ball(.047,6,4),'#ebbb59',at(-e*(.13+.24*j),y,.09));
    const lt=sub(f,at(e*3.18,3.37,.67));
    lt('matte',box(.09,.1,.9),'#7a442a',at(0,.58,-.31));
    lt('glow',ball(.43,14,10),'#f24b32',at(0,0,0,0,0,0,1,.89,1));
    for(const y of [-.37,.37]) lt('matte',cyl(.2,.2,.09,12),GOLD,at(0,y,0));
    lt('matte',cyl(.06,.08,.34,7),'#ec962c',at(0,-.58,0));
    G.add(60+e*3.18,3.37,-20.3,'#ff7146',3,3,.36);
  }
  // A real opening with a second courtyard visible through it.
  hall(f,R,{w:10,d:6,h:4.4,rh:2.1,z:-16,c:'#f4e7d1',win:[-3,3],tile:slate});
  tile(f,R,'brick',brick,9.1,3.66,5.6,0,5.43,-2.8);
  f('matte',box(3.1,1.4,.14),'#3d312a',at(0,2.91,-.67));
  for(let i=0;i<19;i++){
    const a=(i+.5)*Math.PI/19;
    f('matte',box(.43,.26,.46),i%2?cap:'#cdc4af',at(1.55*Math.cos(a),2.16+1.34*Math.sin(a),.06,0,0,a));
  }
  plaque(f,B.gate,2.85,.84,0,4.19,.12);
  for(const [x,y] of [[-2.48,5.44],[0,6.23],[2.48,5.44]]) {
    f('matte',cyl(.785,.785,.09,36),slate,at(x,y,.048,Math.PI/2));
    f('matte',cyl(.72,.72,.115,36),WHITE,at(x,y,.078,Math.PI/2));
  }
  for(const x of [-4.32,4.32]) tile(f,R,'brick','#a1a6a5',.48,7.4,5.86,x,3.7,-2.8);
  tile(f,R,'stone',cap,9.52,.24,5.96,0,7.25,-2.8);
  pitched(f,'tile',slate,9.58,5.94,1.58,7.37,-2.8,{R,wall:'brick',wallC:brick,over:.5});
  const ridge=Array.from({length:25},(_,i)=>V((i-12)*.435,9.06+.66*((i-12)/12)**8,-2.8));
  f('matte',tube(ridge,.17,36,7),'#687478');
  f('matte',tube(ridge.map(p=>p.clone().add(V(0,.15,0))),.073,36,6),cap);
  for(let i=0;i<22;i++) f('matte',box(.16,.24,.54),'#744238',at(-4.62+i*.44,7.03,.36));
  const p=st.frame(60,0,-18);
  tile(p,R,'quay','#acaa9f',30.5,1.6,.4,0,-.77,-.06);
  const edge=a=>V(15*Math.cos(a),0,10.3*Math.sin(a));
  for(let i=0;i<48;i++){
    const a=edge(i*Math.PI/48), b=edge((i+1)*Math.PI/48), mid=a.clone().lerp(b,.5), d=a.distanceTo(b);
    const q=sub(p,at(mid.x,0,mid.z,0,Math.atan2(a.z-b.z,b.x-a.x)));
    tile(q,R,'quay','#ada998',d+.04,1.54,.35,0,-.72,0);
    tile(q,R,'stone',cap,d+.006,.14,.48,0,.09,0);
  }
  for(const e of [-1,1]) for(let i=0;i<37;i++){
    const x=e*(5+R()*8), z=1+R()*Math.min(6,Math.sqrt(1-(x/15)**2)*8);
    p('matte',cyl(.38,.38,.025,12),pick(R,LEAF),at(x,POND+.04+R()*.04,z,0,R(),.08));
    if(i%4) continue;
    const b=sub(p,at(x,POND+.23,z));
    for(let j=0;j<7;j++) b('matte',ball(1,6,4),j%2?'#ffc6c1':'#f5929e',at(.115*Math.cos(j*.9),0,.115*Math.sin(j*.9),0,-j*.9,.63,.17,.065,.075));
    b('matte',ball(.09,7,4),GOLD,at(0,.06,0));
  }
}

// 石湖墟 • tiered municipal hall, hanging red lamps and a row of ice counters
function market(st,R,B,G,F) {
  const f=st.frame(150,0,-16), ivory='#f4e8d0', green='#318986';
  f('matte',box(44,14,15),ivory,at(0,7,-7.5));
  for(const h of [4.1,9.1,14.1]){
    f('matte',box(45,.54,16.7),green,at(0,h,-7.1));
    f('matte',box(45.2,.19,16.9),ivory,at(0,h+.28,-7.1));
    for(const e of [-1,1]) f('matte',cyl(1.8,1.8,.58,16),green,at(e*21.6,h,-.5));
  }
  for(let i=0;i<11;i++){
    const x=(i-5)*4;
    f('matte',box(3.67,3.9,.2),'#383e41',at(x,1.96,.04));
    f('glow',box(3.4,1.75,.15),i%2?'#c08e62':'#8baf9e',at(x,2.65,.18));
    for(const y of [6.7,11.7]) {
      f('gloss',box(3.7,3.26,.09),'#486878',at(x,y,.04));
      for(const t of [-1.85,-.62,.62,1.85]) f('matte',box(.17,3.35,.8),ivory,at(x+t,y,.42));
      f('matte',box(3.8,.09,.16),green,at(x,y+.77,.14));
    }
  }
  plaque(f,B.market,11.8,3,1.6,6.63,1.05,'#d7ad6c');
  for(const e of [-1,1]) plaque(f,e===1?B.green:B.fish,4.8,1.58,e*14,4.05,1.41);
  for(let i=0;i<10;i++){
    const x=(i-4.5)*4.48;
    if(Math.abs(x)<4) continue;
    const q=st.frame(150+x,0,-11.15), c=[RED,JADE,'#df8c41','#4381a0'][i%4];
    stall(q,R,{w:3.82,c:JADE,top:c,goods:[['veg'],['fruit'],['veg','fruit'],['flower']][i%4],lit:'#ffebb9'});
    crate(q,at(1.47,0,1.44),.85,.44,.67,pick(R,[RED,BLUE,'#d2a449']));
    lamp(q,at(-1.22,1.98,1.17,0,0,0,1.37));
    G.add(150+x,2.2,-10,'#ff9346',4,3,.26);
  }
  const ice=st.frame(150,0,-10.8);
  for(let k=-1;k<=1;k++) {
    const g=sub(ice,at(2.2*k,0,0));
    g('matte',box(2.04,.77,1.42),'#5d979d',at(0,.39,0));
    g('matte',box(2.15,.24,1.54),'#eef1ec',at(0,.83,0,.14));
    g('gloss',box(1.99,.08,1.42),'#9ed6d9',at(0,.95,0,.14));
    for(let n=0;n<8;n++) {
      const z=(n%2-.5)*.62, q=sub(g,at(-.72+Math.floor(n/2)*.48,1.03-z*.14,z,0,.58+R()*.3));
      q('matte',ball(1,9,6),['#739aa8','#d07a68','#d6ad72'][k+1],at(0,0,0,0,0,0,.26,.087,.097));
      q('matte',new THREE.ConeGeometry(.104,.16,4),'#839698',at(-.27,0,0,0,0,-Math.PI/2));
      q('matte',ball(.021,6,4),'#302b2c',at(.17,.057,.034));
    }
    hatted(g,{...P.FOLK[k+3],bag:null},at(.4,0,-1.21,0,-Math.PI/2));
    g('matte',rod(V(0,4,-3.0),V(0,2.87,0),.018,.018,4),'#453e37');
    lamp(g,at(0,2.33,0,0,0,0,1.55));
  }
  crowd(st,R,127,173,17,-7.85,1.22);
  for(const s of [124,176]) pushbike(st.frame(s,0,-7),at(0,0,0),RED);
  for(let i=0;i<7;i++) block(st.frame(108+i*14,0,-40-R()*6),F[i%2?'estate':'grid'],{w:12.4,d:10,n:i%3+3,c:pick(R,PAINT)});
}

// 梧桐河 • a low tied-arch footbridge seen diagonally, and sloping flood banks
function river(st,R,B,F) {
  quay(st,199,381,-8.5,{rail:0,deep:39,c:'#aa9e8a',cap:'#d2c8b3'});
  for(let i=0;i<13;i++) {
    const f=st.frame(206+i*14,0,-47);
    tile(f,R,'quay','#928977',14.02,1.55,.47,0,-.76,0);
    f('matte',box(14.04,.52,4.1),'#778851',at(0,-.57,1.79,.31));
    P.bush(f,51+i,10,LEAF);
    if(i<5) P.tree(st.frame(205+i*14,0,-52),91+i,{h:6+R()*3,r:3,leaf:LEAF,grate:false});
  }
  for(let i=0;i<6;i++) block(st.frame(188+i*13,0,-64),F.estate,{w:11,d:10,n:2+i%3,c:pick(R,PAINT)});
  for(let s=201;s<283;s+=3.5){
    const f=st.frame(s,SEA,-10);
    for(let j=0;j<4;j++) boulder(f,at(j*.88-1.3,.14,-R()*.8,0,R()*4,.23,.63,.41,.49),pick(R,['#797e72','#a79984','#888777']),s+j,1);
    if(s<224 || s>252) reedClump(f,R,6,2.8,1,1.43,null,GRASS);
  }
  const a=.917, f=st.frame(242,0,-27.65,a), span=50, paint='#248889', cream='#f1e3cb';
  const deck=x=>.12+1.14*(1-(x/25)**2);
  const arch=x=>deck(x)+6.75*(1-(x/16)**2);
  for(let i=0;i<25;i++){
    const x=-24+i*2, y=deck(x), tilt=Math.atan((deck(x+1)-deck(x-1))*.5);
    f('matte',box(2.03,.38,3.18),cream,at(x,y-.19,0,0,0,tilt));
    for(const e of [-1,1]) {
      f('matte',box(2.03,.16,.2),paint,at(x,y-.26,e*1.57,0,0,tilt));
      f('matte',box(.055,1.05,.055),paint,at(x,y+.52,e*1.4));
      for(const h of [.45,.72,1.06]) f('matte',box(2.04,.05,.05),paint,at(x,y+h,e*1.4,0,0,tilt));
    }
  }
  for(const e of [-1,1]){
    const pts=Array.from({length:33},(_,i)=>V(i-16,arch(i-16),1.77*e));
    f('matte',tube(pts,.275,42,10),paint);
    f('matte',tube(pts.map(q=>q.clone().add(V(0,.22,0))),.09,42,6),cream);
    for(let x=-14;x<=14;x+=2) f('matte',rod(V(x,deck(x),e*1.77),V(x,arch(x),e*1.77),.044,.044,6),cream);
    f('matte',box(1.66,2.7,4.17),'#bdb9ac',at(e*16,deck(16)-1.56,0));
    f('matte',box(2.16,.4,4.77),cream,at(e*16,deck(16)-.42,0));
  }
  for(let x=-10;x<=10;x+=5) f('matte',box(.14,.19,3.62),paint,at(x,arch(x),0));
  for(const x of [-13,-8,-6,2,12,14]) P.folk(f,P.FOLK[Math.abs(x)%6],at(x,deck(x),.31,0,x>0?Math.PI:0));
  pushbike(f,at(3,deck(3),.61),RED);
  wayside(st.frame(248,0,-7.86),B.river,3.5);
  for (const s of [207,216,258,269]) {
    P.bench(st.frame(s,0,-7.15,Math.PI));
    if(s!==258) P.folk(st.frame(s,0,-7.15),P.FOLK[s%6],at(0,.43,0,0,1.57),{sit:true});
  }
  for(const s of [206,215,260,273]) {
    const f=st.frame(s,SEA,-29-R()*7);
    f('matte',cyl(2.9,2.4,.52,12),'#8c835e',at(0,-.16,0,0,0,0,1,1,.61));
    reedClump(f,R,9,2,1,1.4,at(-1,0,0),GRASS);
    egret(f,at(1,.06,.35,0,2.84),0,2.1);
  }
  // Thin foam lines in the faster reach beneath the bridge.
  for(let i=0;i<53;i++) st.frame(203+R()*70,SEA+.018,-16-R()*26)('gloss',ball(1,6,4),'#b4ddcf',at(0,0,0,0,.15*R(),0,.5+R()*1.9,.008,.044));
}

// 鹿頸 • a headland, quiet reed beds and the egrets' feeding pools
function marsh(st,R,B) {
  for(const [s,z,w,d,h] of [[285,-44,33,24,6],[298,-58,37,26,10],[371,-43,30,27,7],[381,-65,46,23,11]]) {
    knoll(st.frame(s,0,z),R,{w,d,h,n:26,leaf:LEAF,c:'#6b9351'});
  }
  for(let i=0;i<4;i++) hall(st.frame(314+i*10,0,-55-(i%2)*3),R,{w:9,d:6,h:3.2+i%2,rh:1.6,c:pick(R,PAINT),tile:'#706f68',win:[-3,2.7]});
  for(let i=0;i<32;i++) {
    const s=281+i*3.05;
    reedClump(st.frame(s,SEA,-42+2*Math.cos(i)),R,10,4.5,2.5,3.05,null,GRASS);
    if(s<318 || s>342) reedClump(st.frame(s,SEA,-11.55+Math.cos(i)),R,10,4.5,2.5,2.2,null,GRASS);
  }
  for(const [i,[s,z,r]] of [[289,-26,4],[301,-20,3],[310,-34,7],[320,-23,3],[327,-28,2.5],[335,-21,2.1],[343,-33,5],[353,-27,3.7],[370,-20,5]].entries()) {
    const f=st.frame(s,SEA,z);
    f('matte',cyl(r*1.22,r,.44,17),'#90875a',at(0,-.14,0,0,.16,0,1,1,.54));
    reedClump(f,R,13,r,1.8,1.85+.51*R(),at(-r*.48,.03,-.45),GRASS);
    egret(f,at(r*.45,.035,.46,0,i%2?2.89:.12),i%3===1,2.45);
    if(i%2 || i===4) egret(f,at(r*.88,-.17,1,0,2.73),1,2.22);
    for(let j=0;j<3;j++) f('gloss',new THREE.TorusGeometry(r+.28+j*.42,.024,4,32),'#b7e5d9',at(.17,.023,0,Math.PI/2,0,-.14,1,.61,1));
  }
  const f=st.frame(358,0,0);
  plankWalk(f,R,0,-8.2,0,-18,{w:2.3});
  tile(f,R,'plank','#a07753',5.4,.22,5.4,0,.03,-20.4);
  for(const x of [-2,2]) for(const z of [-22.4,-18.4]) tile(f,R,'post','#836753',.26,1.9,.26,x,-.78,z);
  pavilion(sub(f,at(0,.14,-20.4)),{r:2.36,h:3.15,tile:'#566b66',post:'#925339'});
  P.folk(f,P.FOLK[0],at(1.3,.18,-19,0,1.26));
  wayside(st.frame(321.6,0,-7.77),B.marsh,3.2);
  for(const s of [294,309,352,362,376]) {
    hatted(st.frame(s,0,-7),P.FOLK[s%6],at(0,0,0,0,1.57));
    pushbike(st.frame(s+.87,0,-7.65),at(0,0,0),s%2?JADE:RED);
  }
}

// 沙頭角 • distant arcade and stone boundary markers seen across a planted verge
function border(st,R,B,front,S) {
  const f=st.frame(424,0,-18);
  for(let i=0;i<6;i++){
    const x=(i-2.5)*11.1, g=sub(f,at(x,0,-7.6));
    tenement(g,R,{w:11.08,bays:2,floors:[3,4,3,2,3,4][i],c:PAINT[i],door:[JADE,'#6b8c81','#956044'][i%3],rail:'#445352',H:3.33,fronts:[front[i],front[(i+3)%6]],lit:.27,life:false});
    bladeSign(g,'sign',S.blades[i],1.12,3.05,-3.47,5.21,2.17);
    for(let j=0;j<2;j++) {
      const dx=(j-.5)*5.55;
      for(let k=0;k<10;k++) g('matte',box(.53,.07,1.85),k%2?WHITE:[RED,JADE,BLUE][i%3],at(dx+(k-4.5)*.525,2.99,1.28,.26));
      pot(g,R,at(dx+1.6,0,1.56),1.64);
    }
  }
  for(let i=0;i<8;i++) {
    const x=(i-3.5)*7.6;
    tile(f,R,'stone','#aba699',1.2,.24,1,x,.12,0);
    tile(f,R,'stone','#d4cdbf',.77,1.64,.67,x,1.06,0);
    f('matte',cyl(.54,.4,.21,4),'#beb7a8',at(x,1.96,0,0,Math.PI/4));
    f('sign',uvQuad(.43,.94,B.stone),'#ffffff',at(x,1.14,.35));
  }
  for(const e of [-1,1]) {
    for(const x of [15,23,31]) P.tree(st.frame(424+e*x,0,-12),x+e,{h:6.9+R()*2,r:2.84,grate:false,leaf:LEAF});
    for(let i=0;i<4;i++) P.bush(st.frame(424+e*(11+i*6),0,-9.1),i+17,5.77,LEAF);
    P.bench(st.frame(424+e*11,0,-7.6));
    pushbike(f,at(e*14,0,-3.94,.01,.12),JADE);
  }
  for(const x of [-2.34,2.34]) f('matte',box(.13,4.5,.13),'#3f5655',at(x,2.25,-3.56));
  plaque(f,B.street,5.45,1.39,0,3.93,-3.38,'#384d4a');
  crowd(st,R,394,454,18,-21.93,1.78);
  for (const s of [396,405,443,453]) globeLamp(st.frame(s,0,-15.1),3.5);
}
