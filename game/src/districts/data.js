// 分區同地標。s = 地標喺環形街道嘅位置（米）；tall = 幾高（0–1），側面鏡頭會按呢個數退後同抬高，留返個頂喺畫面。
// v = 知識卡入面嘅數字同年份，顯示時按語言用 Intl 格式化；文字喺 locales/*.json。en、zh 係路牌用字，唔譯。資料來源見 README。
// zone = 選單入面嘅分區，c = 揀咗之後嘅底色。加新地區只需填返 zone，選單會自己排好；id 用返 map.js 嗰個區名（唔同名就加 map），地圖會自動著色。
export const ZONES = ['island', 'kowloon', 'nt', 'special'];
export const DISTRICTS = [
  { id: 'central', zone: 'island', c: '#1f6b4f', en: 'Central & Western', zh: '中西區',
    marks: [
      { id: 'slab', s: 62 },
      { id: 'escalator', s: 172, tall: 0.2, v: { opened: '1993', length: 800, rise: 135 } },
      { id: 'tower', s: 300, tall: 1, v: { floors: 88, opened: '2003' } },
      { id: 'wheel', s: 412, tall: 1, v: { height: 60, cabins: 42, opened: '2014-12' } },
    ] },
  { id: 'ytm', zone: 'kowloon', c: '#8a2464', en: 'Yau Tsim Mong', zh: '油尖旺',
    marks: [
      { id: 'neon', s: 70, tall: 0.62 },
      { id: 'temple', s: 196, tall: 0.5 },
      { id: 'clock', s: 318, tall: 1.5, v: { opened: '1915', height: 44 } },
      { id: 'stars', s: 408, v: { reopened: '2019' } },
    ] },
  { id: 'shatin', zone: 'nt', c: '#2b6f93', en: 'Sha Tin', zh: '沙田',
    marks: [
      { id: 'chekung', s: 70, tall: 0.8, v: { opened: '1993' } },
      { id: 'river', s: 188 },
      { id: 'pagoda', s: 300, tall: 1, v: { opened: '1957', statues: 13000 } },
      { id: 'amah', s: 412, tall: 0.6 },
    ] },
  // 港島（十八區 A 批）
  { id: 'wanchai', zone: 'island', c: '#3d4f9e', en: 'Wan Chai', zh: '灣仔',
    marks: [
      { id: 'bluehouse', s: 52, tall: 1.1, v: { built: '1922', award: '2017' } },
      { id: 'leetung', s: 140, tall: 0.35, v: { cleared: '2007' } },
      { id: 'valley', s: 232, tall: 0.25, v: { first: '1846', track: 3000 } },
      { id: 'wcpier', s: 336, tall: 0.85, v: { opened: '2014', old: '1968' } },
      { id: 'bauhinia', s: 418, tall: 0.6, v: { height: 6, year: '1997' } },
    ] },
  { id: 'eastern', zone: 'island', c: '#a5485a', en: 'Eastern District', zh: '東區',
    marks: [
      { id: 'taikoo', s: 56, tall: 0.9, v: { sugar: '1884', office: '1993' } },
      { id: 'skwtram', s: 150, tall: 0.3, v: { extended: '1929' } },
      { id: 'leiyuemun', s: 266, tall: 0.1, v: { beacon: '1902', lit: '1924', rebuilt: '1964' } },
      { id: 'saiwanho', s: 342, tall: 0.1, v: { dockyard: '1907', archive: '2001' } },
      { id: 'chaiwan', s: 436, tall: 0.75, v: { built: '1959', units: 378, homes: 187 } },
    ] },
  { id: 'southern', zone: 'island', c: '#0f6f86', en: 'Southern District', zh: '南區',
    marks: [
      { id: 'cablecar', s: 56, tall: 0.55, v: { opened: '1977', length: 1500 } },
      { id: 'repulse', s: 152, tall: 0.1, v: { opened: '1920', cleared: '1982', rebuilt: '1986' } },
      { id: 'aberdeen', s: 256, tall: 0.2, v: { arrived: '1841', temple: '1851' } },
      { id: 'apleichau', s: 336, tall: 0.4, v: { opened: '1980', twin: '1994' } },
      { id: 'stanley', s: 436, tall: 0.75, v: { moved: '1982', pier: '2007-07' } },
    ] },
  // 九龍（十八區 B 批）
  { id: 'shamshuipo', zone: 'kowloon', c: '#2f6b55', en: 'Sham Shui Po', zh: '深水埗',
    marks: [
      { id: 'apliu', s: 59, tall: 0.2 },
      { id: 'gardenhill', s: 154, tall: 1.4, v: { height: 90 } },
      { id: 'meiho', s: 238, tall: 0.7, v: { built: '1954', museum: '2013' } },
      { id: 'cswfactory', s: 334, tall: 0.5, v: { from: '1957', to: '1965' } },
      { id: 'sspier', s: 424, tall: 0.65, v: { opened: '1931', closed: '1992' } },
    ] },
  { id: 'kowlooncity', zone: 'kowloon', c: '#a83a4c', en: 'Kowloon City', zh: '九龍城',
    marks: [
      { id: 'walledcity', s: 58, tall: 0.35, v: { cleared: '1994', opened: '1995' } },
      { id: 'kcmarket', s: 150, tall: 0.9 },
      { id: 'sungwongtoi', s: 238, tall: 0.3 },
      { id: 'tokwawan', s: 326, tall: 0.15, v: { park: '1972' } },
      { id: 'kaitak', s: 424, tall: 1.1, v: { closed: '1998', opened: '2013-06' } },
    ] },
  { id: 'wongtaisin', zone: 'kowloon', c: '#a8661a', en: 'Wong Tai Sin', zh: '黃大仙',
    marks: [
      { id: 'wtstemple', s: 60, tall: 0.65, v: { built: '1921' } },
      { id: 'diamondhill', s: 152, tall: 0.85, v: { cleared: '2001' } },
      { id: 'lionrock', s: 244, tall: 1.3, v: { height: 495, park: '1977' } },
      { id: 'tszwanshan', s: 336, tall: 0.9, v: { blocks: 60 } },
      { id: 'choihung', s: 428, tall: 1.1, v: { blocks: 11, award: '1965' } },
    ] },
  { id: 'kwuntong', zone: 'kowloon', c: '#1f5f7a', en: 'Kwun Tong', zh: '觀塘',
    marks: [
      { id: 'ngautaukok', s: 58, tall: 0.75, v: { first: '2003', second: '2010' } },
      { id: 'ktfactory', s: 150, tall: 1.05, v: { decided: '1954' } },
      { id: 'tsuiping', s: 238, tall: 0.3, v: { opened: '2024-12', length: 1000 } },
      { id: 'ktprom', s: 330, tall: 0.6, v: { first: '2010', second: '2015' } },
      { id: 'ktpier', s: 424, tall: 1.15 },
    ] },
  // 特別篇
  { id: 'paris', zone: 'special', c: '#8a6a2a', en: 'Paris', zh: '巴黎',
    marks: [
      { id: 'arc', s: 62, tall: 1.35, v: { begun: '1806', opened: '1836', length: 1910 } },
      { id: 'obelisk', s: 172, tall: 1.2, v: { erected: '1836', height: 23, age: 3300 } },
      { id: 'seine', s: 300, tall: 0.3, v: { opened: '1900', span: 107 } },
      { id: 'eiffel', s: 412, tall: 1.5, v: { opened: '1889', height: 330 } },
    ] },
  { id: 'tainan', zone: 'special', c: '#a3402c', en: 'Tainan', zh: '台南',
    marks: [
      { id: 'confucius', s: 40, tall: 0.6, v: { built: '1665' } },
      { id: 'hayashi', s: 118, tall: 1.5, v: { opened: '1932-12' } },
      { id: 'chikan', s: 200, tall: 1, v: { built: '1653' } },
      { id: 'guohua', s: 280 },
      { id: 'shennong', s: 362, tall: 0.15 },
      { id: 'anping', s: 440, tall: 1.1, v: { wall: 70 } },
    ] },
  { id: 'osaka', zone: 'special', c: '#1f4f9a', en: 'Osaka', zh: '大阪',
    marks: [
      { id: 'dotonbori', s: 62, tall: 1.3, v: { opened: '1935', canal: '1615' } },
      { id: 'shinsaibashi', s: 158, tall: 0.5, v: { length: 580, shops: 180 } },
      { id: 'kuromon', s: 238, tall: 0.2, v: { length: 580 } },
      { id: 'tsutenkaku', s: 324, tall: 1.3, v: { first: '1912', opened: '1956', height: 108 } },
      { id: 'castle', s: 434, tall: 1.4, v: { opened: '1931' } },
    ] },
  { id: 'tsuenwan', zone: 'nt', c: '#2f7a5c', en: 'Tsuen Wan', zh: '荃灣',
    marks: [
      { id: 'samtunguk', s: 58, tall: 0.35, v: { built: '1786', opened: '1987' } },
      { id: 'twmarket', s: 150, tall: 0.75 },
      { id: 'taimoshan', s: 240, tall: 1.2, v: { height: 957 } },
      { id: 'twprom', s: 330, tall: 0.5 },
      { id: 'tingkau', s: 424, tall: 1.15, v: { opened: '1998-05', length: 1177, cable: 465 } },
    ] },
  { id: 'kwaitsing', zone: 'nt', c: '#b0562a', en: 'Kwai Tsing', zh: '葵青',
    marks: [
      { id: 'kwaichungplaza', s: 58, tall: 0.85, v: { opened: '1990' } },
      { id: 'ginbay', s: 150, tall: 0.95, v: { closed: '1979', opened: '2025-12' } },
      { id: 'kwaiport', s: 240, tall: 1.15, v: { terminals: 9, berths: 24, cranes: 96 } },
      { id: 'tsingyiprom', s: 330, tall: 0.45, v: { from: '2001', to: '2004' } },
      { id: 'tsingma', s: 424, tall: 1.2, v: { opened: '1997-05', span: 1377, tower: 206 } },
    ] },
  { id: 'tuenmun', zone: 'nt', c: '#1f8a9a', en: 'Tuen Mun', zh: '屯門',
    marks: [
      { id: 'lightrail', s: 58, tall: 0.6, v: { opened: '1988', stops: 68 } },
      { id: 'tmriver', s: 150, tall: 0.6 },
      { id: 'tsingshan', s: 240, tall: 1.05, v: { arch: '1929' } },
      { id: 'tmpier', s: 330, tall: 0.55, v: { platforms: 7 } },
      { id: 'goldcoast', s: 424, tall: 0.7, v: { opened: '1995', length: 545 } },
    ] },
  { id: 'yuenlong', zone: 'nt', c: '#c0452a', en: 'Yuen Long', zh: '元朗',
    marks: [
      { id: 'ylmainroad', s: 58, tall: 0.7, v: { opened: '1988-09' } },
      { id: 'ylmarket', s: 150, tall: 0.6, v: { old: '1669', new: '1915' } },
      { id: 'pingshan', s: 240, tall: 1.15, v: { opened: '1993-12', length: 1600 } },
      { id: 'namsangwai', s: 330, tall: 0.4 },
      { id: 'laufaushan', s: 424, tall: 0.6 },
    ] },
  { id: 'taio', map: 'islands', zone: 'nt', c: '#a85a24', en: 'Tai O, Lantau', zh: '大嶼山大澳',
    marks: [
      { id: 'wingon', s: 46, tall: 0.12 },
      { id: 'stilt', s: 126 },
      { id: 'sunki', s: 196, tall: 0.1, v: { opened: '1979' } },
      { id: 'heritage', s: 276, tall: 0.9, v: { built: '1902', hotel: '2012' } },
      { id: 'yeunghau', s: 354, tall: 0.45, v: { bell: '1699', ridge: '1888' } },
      { id: 'salt', s: 430, v: { from: '2005', to: '2007' } },
    ] },
];
/** Every district in menu order: zone by zone. */
export const ORDER = ZONES.flatMap((z) => DISTRICTS.filter((d) => d.zone === z));
export const district = (id) => DISTRICTS.find((d) => d.id === id) || DISTRICTS[0];

// Batch D. Keep these off the picker until their 3D scenes are connected.
export const EAST = [
  { id: 'north', zone: 'nt', c: '#8f4741', en: 'North', zh: '北區',
    marks: [
      { id: 'fanlingwai', s: 58, tall: 0.72, source: 'https://www.skywalker.autozine.org/Heritage/7North/01_Fanling/North01_05.html' },
      { id: 'ssmarket', s: 150, tall: 0.58, source: 'https://theme.gov.hk/en/theme/wifi/images/coverage/FEHD-37-ShekWuHuiMarketCookedFoodCentre-2F.pdf#page=1' },
      { id: 'ngtung', s: 240, tall: 0.32, source: 'https://www.dsd.gov.hk/TC/HTML/392.html' },
      { id: 'lukkeng', s: 330, tall: 0.36, source: 'https://www.tourism.gov.hk/resources/tc_chi/paperreport_doc/consultancy/2003-05-27/chapter4.pdf#page=32' },
      { id: 'chungying', s: 424, tall: 0.55, source: 'https://www.police.gov.hk/museum/qrpage/hk/inner/10/1.html' },
    ] },
  { id: 'taipo', zone: 'nt', c: '#267451', en: 'Tai Po', zh: '大埔',
    marks: [
      { id: 'lamtsuen', s: 58, tall: 1, source: 'https://www.gohk.gov.hk/tc/spots/spot_detail.php?spot=Lam+Tsuen+Wishing+Trees' },
      { id: 'tpmarket', s: 150, tall: 0.62, v: { opened: '2004' }, source: 'https://fpf.ccidahk.gov.hk/tc/location/detail.php?id=1134' },
      { id: 'tszshan', s: 240, tall: 1, v: { height: 76 }, source: 'https://www.tszshan.org/home/new/data/publication_doc/TSM_02%20ebook.pdf#page=44' },
      { id: 'tppark', s: 330, tall: 0.94, source: 'https://www.lcsd.gov.hk/tc/wedding/tpwp.html' },
      { id: 'tolo', s: 424, tall: 0.42, source: 'https://www.cedd.gov.hk/filemanager/tc/content_429/hkgeologyguidebook_c.pdf#page=11' },
    ] },
  { id: 'saikung', zone: 'nt', c: '#216979', en: 'Sai Kung', zh: '西貢',
    marks: [
      { id: 'skmarket', s: 58, tall: 0.52, source: 'https://www.fehd.gov.hk/tc_chi/events/new_tidy_market/bookletc%28text%29.pdf#page=6' },
      { id: 'skprom', s: 150, tall: 0.38, source: 'https://www.discoverhongkong.com/eng/place-to-go/travel.guide-sai-kung-seafood-street.html' },
      { id: 'sharp', s: 240, tall: 0.54, v: { length: 200 }, source: 'https://geopark.gov.hk/sites/default/files/web/type/leaflet/pdf/2025-05/17_Sharp%20Island.pdf#page=2' },
      { id: 'highisland', s: 330, tall: 1, source: 'https://www.geopark.gov.hk/sites/default/files/web/inline-files/Geofolks-Origami-of-HKGP.pdf#page=5' },
      { id: 'clearwater', s: 424, tall: 0.42, source: 'https://cd.epic.epd.gov.hk/EPICDI/beach/gradingreport/CW1/?lang=zh' },
    ] },
];
