// 更新日誌同場景署名嘅資料。日期照 REVIEW.md「追加（2026-12-23）」，模型照同日 Johnson 親口確認嘅更正；之後每批照開工日期。文字喺 locales/*.json 嘅 log 同 credit。
// 加新一版：喺 LOG 尾加一項，再喺六個語言檔加 log.v.<id>。型號冇記錄就唔好估，先問清楚。
const OPUS55 = 'Claude Opus 5.5', OPUS56 = 'Claude Opus 5.6', ASTRA = 'OpenAI GPT-6.3 Astra';
export const LOG = [
  { id: 'first', date: '2026-12-13', added: ['central', 'ytm', 'shatin'], model: OPUS55, riders: { george: ASTRA }, notes: 3 },
  { id: 'rain', date: '2026-12-13', pr: 1, redone: ['ytm'], model: ASTRA, notes: 3 },
  { id: 'trip', date: '2026-12-14', pr: 2, added: ['paris', 'tainan'], model: OPUS55, notes: 3 },
  { id: 'osaka', date: '2026-12-15', added: ['osaka'], model: OPUS55, notes: 3 },
  { id: 'taio', date: '2026-12-23', pr: 3, added: ['taio'], model: OPUS56, notes: 3 },
  { id: 'island', date: '2026-12-26', pr: 5, added: ['wanchai', 'eastern', 'southern'], model: OPUS56, notes: 3 },
  { id: 'kowloon', date: '2026-12-26', pr: 7, added: ['shamshuipo', 'kowlooncity', 'wongtaisin', 'kwuntong'], model: OPUS56, notes: 3 },
  { id: 'ntwest', date: '2026-12-27', pr: 9, added: ['tsuenwan', 'kwaitsing', 'tuenmun', 'yuenlong'], model: OPUS56, notes: 3 },
  { id: 'nteast', date: '2026-12-27', pr: 11, added: ['north', 'taipo', 'saikung'], model: 'GPT-6.3 Astra', notes: 3 },
];
/** Who made a scene as it looks today: the last version that added or remade it. */
export const madeBy = (id) => LOG.findLast((v) => [...(v.added || []), ...(v.redone || [])].includes(id))?.model;
