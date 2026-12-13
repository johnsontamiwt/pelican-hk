// 角色造型參數。game/src/rider/pelican.js 按呢份表砌出每隻塘鵝，加新角色只需要加一項。tint 係預設配件色，玩家可以用調色盤改。
// 只有 George 用到嘅：droop 嘴向下斜幾多、smile 嘴邊一條笑線、pupil 瞳孔大細、blush 面紅濃度、rim 羽毛邊光、lit 喉囊透光；其他角色留空就係原本樣。
// 長度單位係米；shape 入面嘅數係「對比阿塘」嘅倍數，所以阿塘全部係 1。
export const ROSTER = [
  {
    id: 'tong', name: '阿塘', role: '主角', bike: 'road', color: '#cf2a2c',
    line: '好奇、樂天，見路就想踩。', gear: '紅帽・紅頸巾',
    scale: 1,
    shape: { girth: [1, 1, 1], chest: 1, neck: [1, 1, 1], head: 1, bill: [1, 1, 1], eye: 1, thigh: 1, knee: 0.16 },
    plumage: { cream: '#f3e9d6', belly: '#fbf5e9', back: '#e3d5bb', patch: '#f2d79c', quill: '#5e554d', skin: '#f6cf8e', blush: '#f0a08c' },
    bill: { hi: '#f8972c', mid: '#f07a1a', lo: '#d95a14', pouch: '#fbb862', pouchLo: '#f29a42' },
    tint: { hat: '#cf2a2c', wrap: '#cf2a2c' },
    wear: ['cap', 'scarf'],
  },
  {
    id: 'ou', name: '小鷗', role: '女朋友', bike: 'brompton', color: '#8fc1e3',
    line: '溫柔聰明，鍾意影相。「你踩慢啲等埋我啦！」', gear: '粉藍頭巾・菲林相機',
    scale: 0.95,
    shape: { girth: [0.87, 0.93, 0.83], chest: 0.86, neck: [1.1, 1.03, 0.88], head: 0.95, bill: [0.94, 0.92, 0.8], eye: 1.1, thigh: 0.86, knee: 0.1 },
    plumage: { cream: '#f8e2da', belly: '#fff3ee', back: '#ecc4b8', patch: '#f5bda6', quill: '#6f7f95', skin: '#f9d3b4', blush: '#f08d8d' },
    bill: { hi: '#fba864', mid: '#f58d4e', lo: '#de6b3c', pouch: '#fcc896', pouchLo: '#f5a873' },
    tint: { hat: '#8fc1e3', wrap: '#7a4a2b' },
    wear: ['kerchief', 'camera', 'lashes'],
  },
  {
    id: 'mui', name: '塘妹', role: '細妹', bike: 'mtb', color: '#f47a1f',
    line: '活潑好勝，目標係踩勻 18 區打卡。', gear: '橙色頭盔・翹起嘅絨毛',
    scale: 0.83,
    shape: { girth: [0.94, 0.96, 0.98], chest: 0.94, neck: [0.8, 0.68, 1.06], head: 1.2, bill: [0.74, 1.02, 0.72], eye: 1.24, thigh: 0.95, knee: 0.16 },
    plumage: { cream: '#d3b994', belly: '#f1e0c4', back: '#9d7c57', patch: '#e6b877', quill: '#4d3927', skin: '#f3cf9c', blush: '#ee8f78' },
    bill: { hi: '#fbb04a', mid: '#f3932f', lo: '#d66f1d', pouch: '#fcc77a', pouchLo: '#f2a64e' },
    tint: { hat: '#f47a1f', wrap: '#2b2f33' },
    wear: ['helmet', 'tuft'],
  },
  {
    id: 'suk', name: '塘叔', role: '爸爸', bike: 'moulton', color: '#7d5636',
    line: '老派單車師傅。「架車要錫，條路要記。」', gear: '啡色扁帽・圓框眼鏡・白毛巾',
    scale: 1.03,
    shape: { girth: [1.14, 1.12, 1.15], chest: 1.12, neck: [0.9, 0.86, 1.3], head: 1.07, bill: [1.1, 1.12, 1.3], eye: 0.9, thigh: 1.12, knee: 0.3 },
    plumage: { cream: '#cfcac0', belly: '#ebe6db', back: '#938d84', patch: '#dcb567', quill: '#35322f', skin: '#eac594', blush: '#e39a80' },
    bill: { hi: '#ec8a34', mid: '#dd6f22', lo: '#b95316', pouch: '#f0a95c', pouchLo: '#dc8a3e' },
    tint: { hat: '#7d5636', wrap: '#cf3b34' },
    wear: ['flatcap', 'glasses', 'towel', 'brows'],
  },
  {
    id: 'george', name: 'George', role: '海邊朋友', bike: 'vintage', color: '#1c7fa6',
    line: '喺海邊大嘅塘鵝，踩復古車探阿塘。', gear: '紅帽紅頸巾・太陽眼鏡・海藍背囊', tape: '#f4e7c8', stripe: '#028ac0', tails: [[0.656, 0.122, 1], [0.493, 0.114, -1]],
    scale: 0.97,
    shape: { girth: [1.1, 1.0, 1.1], chest: 1.05, neck: [0.72, 0.74, 1.42], head: 1.435, bill: [0.915, 1.345, 1.266], droop: 0.126, smile: 1, eye: 1.79, pupil: 0.0193, sclera: 1, blush: 0.91, rim: 0.43, lit: 1, thigh: 1.05, knee: 0.16 },
    plumage: { cream: '#fbf3e2', belly: '#fffaf0', back: '#ecdfc6', patch: '#fbe3b4', quill: '#1d2f4d', skin: '#fbe6c2', blush: '#f2935e' },
    bill: { hi: '#fbb62f', mid: '#f6921e', lo: '#cf4520', pouch: '#ff9a3a', pouchLo: '#f27a1e' },
    tint: { hat: '#e62b20', wrap: '#e62b20' },
    wear: ['cap', 'scarf', 'shades', 'pack'],
  },
];
export const rider = (id) => ROSTER.find((r) => r.id === id) || ROSTER[0];
