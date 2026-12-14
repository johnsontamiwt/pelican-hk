# 一齊玩大佢 · Contributing

歡迎全網 fork 同 submit PR！

## 可以貢獻咩

- 新地區街道（18 區地標，見 docs/HK-CONCEPT.md）
- 新角色、新單車款、新故事章節
- 地標小知識、翻譯、效能優化、bug 修正

## 規矩

1. 角色造型跟 docs/IP-BIBLE.md：標誌色、標誌配件、剪影可分。
2. 唔好用真品牌 logo／商標字體；單車同地標用「式」字神似造型。
3. PR 附截圖，講明改咗咩、點測試。
4. 唔好改 PROMPT.md、ACCEPTANCE.md 規格文件，
   有意見開 issue 討論。
5. 故事同文案用繁體中文，香港廣東話口氣。
   介面翻譯跟各語言自己嘅講法，見下面「加一種語言」。
6. **PR 唔好包括 `index.html`。** 佢係打包檔，好難逐行審。自己 `npm run build` 試完，
   commit 之前行 `git restore index.html`。審完由維護者重新打包。

## 加一種語言

每種語言係 `locales/` 入面一個 JSON 檔，檔名就係語言代碼，例如 `ko.json`。
加檔之後打包會自動收集，選單會多一個選項，**唔使改任何程式**。

1. 抄 `locales/en.json`（或者 `zh-Hant.json`）做新檔，改 `$meta`：

   ```json
   "$meta": {
     "name": "한국어",
     "short": "KO",
     "tag": "ko",
     "dir": "ltr",
     "match": ["ko"],
     "fallback": ["en"],
     "order": 7
   }
   ```

   | 欄 | 用途 |
   |---|---|
   | `name` | 選單顯示嘅名，用嗰種語言自己嘅寫法 |
   | `short` | 名旁邊嘅代號，例如 `KO`；唔用國旗，因為語言唔等於國家 |
   | `tag` | BCP 47 代碼，用喺 `<html lang>` 同 `Intl` 數字日期格式 |
   | `dir` | 由左至右 `ltr`；阿拉伯文、希伯來文用 `rtl`，成個介面會跟住反轉 |
   | `match` | 邊啲瀏覽器語言會揀中呢個檔 |
   | `fallback` | 缺翻譯嗰陣先用邊種語言，最後一定會試英文同繁體 |
   | `order` | 選單次序 |

2. 只譯右邊嘅文字，唔好改 key。未譯嘅可以成行刪走，會自動用後備語言，唔會出 key 名。
3. `{rider}`、`{length:meter}` 呢類括號要原封不動留低，位置可以郁。數字、米、年份會按 `tag` 自動格式化，所以唔好自己打死數字。
4. 街上嘅招牌字係香港原味，畫喺場景入面，唔喺語言檔，亦唔譯。
5. 檢查同睇效果：

   ```bash
   npm run build
   npm test
   ```

   之後打開 `index.html?lang=ko`。`npm test` 會列出欠幾多條、有冇多咗 key、括號有冇錯。
6. PR 附桌面同手機直度開始畫面嘅截圖，講明邊個校對過。母語人士校對優先。

語言次序：網址 `?lang=` → 上次揀過嘅 → 瀏覽器語言 → 繁體中文。

## 流程

Fork → 開 branch → 改嘢加截圖 → Submit PR →
Claude 審程式 → Giselle 驗收 → Johnson 批准 merge → 維護者打包、更新網站。

- `main` 有保護：唔可以刪除或者強制覆蓋，外來改動一定要經 PR，冇 Johnson 批准 merge 唔到。
- 批准之後再 push 新 commit，要重新批准。留言要全部解決先 merge。
- Claude 同 Giselle 嘅審批靠 PR 清單，GitHub 只會強制檢查 Johnson 嗰項。
- 外來 PR 嘅自動程序要維護者批准先會行。
