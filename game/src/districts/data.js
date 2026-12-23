// 分區同地標。s = 地標喺環形街道嘅位置（米）；tall = 幾高（0–1），側面鏡頭會按呢個數退後同抬高，留返個頂喺畫面。
// v = 知識卡入面嘅數字同年份，顯示時按語言用 Intl 格式化；文字喺 locales/*.json。en、zh 係路牌用字，唔譯。資料來源見 README。
export const DISTRICTS = [
  { id: 'central', en: 'Central & Western', zh: '中西區',
    marks: [
      { id: 'slab', s: 62 },
      { id: 'escalator', s: 172, tall: 0.2, v: { opened: '1993', length: 800, rise: 135 } },
      { id: 'tower', s: 300, tall: 1, v: { floors: 88, opened: '2003' } },
      { id: 'wheel', s: 412, tall: 1, v: { height: 60, cabins: 42, opened: '2014-12' } },
    ] },
  { id: 'ytm', en: 'Yau Tsim Mong', zh: '油尖旺',
    marks: [
      { id: 'neon', s: 70, tall: 0.62 },
      { id: 'temple', s: 196, tall: 0.5 },
      { id: 'clock', s: 318, tall: 1.5, v: { opened: '1915', height: 44 } },
      { id: 'stars', s: 408, v: { reopened: '2019' } },
    ] },
  { id: 'shatin', en: 'Sha Tin', zh: '沙田',
    marks: [
      { id: 'chekung', s: 70, tall: 0.8, v: { opened: '1993' } },
      { id: 'river', s: 188 },
      { id: 'pagoda', s: 300, tall: 1, v: { opened: '1957', statues: 13000 } },
      { id: 'amah', s: 412, tall: 0.6 },
    ] },
  // 特別篇
  { id: 'paris', en: 'Paris', zh: '巴黎',
    marks: [
      { id: 'arc', s: 62, tall: 1.35, v: { begun: '1806', opened: '1836', length: 1910 } },
      { id: 'obelisk', s: 172, tall: 1.2, v: { erected: '1836', height: 23, age: 3300 } },
      { id: 'seine', s: 300, tall: 0.3, v: { opened: '1900', span: 107 } },
      { id: 'eiffel', s: 412, tall: 1.5, v: { opened: '1889', height: 330 } },
    ] },
  { id: 'tainan', en: 'Tainan', zh: '台南',
    marks: [
      { id: 'confucius', s: 40, tall: 0.6, v: { built: '1665' } },
      { id: 'hayashi', s: 118, tall: 1.5, v: { opened: '1932-12' } },
      { id: 'chikan', s: 200, tall: 1, v: { built: '1653' } },
      { id: 'guohua', s: 280 },
      { id: 'shennong', s: 362, tall: 0.15 },
      { id: 'anping', s: 440, tall: 1.1, v: { wall: 70 } },
    ] },
  { id: 'osaka', en: 'Osaka', zh: '大阪',
    marks: [
      { id: 'dotonbori', s: 62, tall: 1.3, v: { opened: '1935', canal: '1615' } },
      { id: 'shinsaibashi', s: 158, tall: 0.5, v: { length: 580, shops: 180 } },
      { id: 'kuromon', s: 238, tall: 0.2, v: { length: 580 } },
      { id: 'tsutenkaku', s: 324, tall: 1.3, v: { first: '1912', opened: '1956', height: 108 } },
      { id: 'castle', s: 434, tall: 1.4, v: { opened: '1931' } },
    ] },
  { id: 'taio', en: 'Tai O, Lantau', zh: '大嶼山大澳',
    marks: [
      { id: 'wingon', s: 46, tall: 0.12 },
      { id: 'stilt', s: 126 },
      { id: 'sunki', s: 196, tall: 0.1, v: { opened: '1979' } },
      { id: 'heritage', s: 276, tall: 0.9, v: { built: '1902', hotel: '2012' } },
      { id: 'yeunghau', s: 354, tall: 0.45, v: { bell: '1699', ridge: '1888' } },
      { id: 'salt', s: 430, v: { from: '2005', to: '2007' } },
    ] },
];
export const district = (id) => DISTRICTS.find((d) => d.id === id) || DISTRICTS[0];
