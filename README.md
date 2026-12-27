# 塘鵝環遊香港 · Pelican HK

原創 IP：塘鵝阿塘同家人朋友喺香港 18 區踩單車，每區一條主題街道、一個故事。

**狀態：第一期已公開。巴黎、台南、大阪係特別篇。大阪篇同「關於」頁 2026-12-15 經 Giselle 驗收、Johnson 批准。第七區大嶼山大澳（特別篇）2026-12-23 經 Giselle 驗收、Johnson 批准，已公開。「香港十八區」A 批（灣仔、東區、南區）2026-12-26 經 Giselle 驗收、Johnson 批准，已公開。「地圖揀區」2026-12-27 經 Johnson 批准合併，已公開。B 批（深水埗、九龍城、黃大仙、觀塘）2026-12-27 經 Giselle 驗收、Johnson 批准，已公開。C 批（荃灣、葵青、屯門、元朗）2026-12-27 經 Johnson 批准合併，已公開。重畫地圖（[PR #10](https://github.com/johnsontamiwt/pelican-hk/pull/10)）同 D 批（北區、大埔、西貢、十八區結局，[PR #11](https://github.com/johnsontamiwt/pelican-hk/pull/11)）2026-12-27 由 Claude Code 審過程式，經 Giselle 核實、Johnson 批准，已公開。**

網上版：<https://johnsontamiwt.github.io/pelican-hk/>（push `main` 會自動更新）。公司 hosting（<https://pelicanride.hk>）喺 `index.html` 有改動時由 [upload.yml](.github/workflows/upload.yml) 自動上載，密碼放喺 GitHub Secrets。

前作：[《塘鵝的未來街之旅》](https://johnsontamiwt.github.io/pelican-future-ride/)

![中西區](screenshots/districts/01-central.jpg)

## 點玩

下載成個 repo，用瀏覽器打開根目錄嘅 `index.html` 就玩得，唔使裝嘢。除非你自己撳「播放」YouTube 歌單，否則唔會向外連線。

1. 揀地區、角色、單車（21 條路線 × 5 角色 × 9 車，自由配搭），撳「出發！」。地區係一條橫向卡帶，上面「港島／九龍／新界離島／特別篇」一撳就跳去嗰組；手機可以掃，電腦可以撳箭嘴或者用方向鍵。亦可以撳「地圖揀區」開一張簡化香港地圖：香港十八區都可以揀，特別篇另外排喺下面。電腦指住就見到區名、副題同打卡進度，撳落就揀；手機第一下睇資料，再撳紅掣先揀。揀完返去選單，撳「出發！」就開始。
2. 一直向前踩，街道無限循環（一圈 480 米）。經過地標會自動打卡，彈出一句小知識，右上角徽章會着。香港十八區共 88 個，連三個特別篇合共 103 個，記錄存喺你自己部機。
3. 拖曳畫面可以轉視角。「揀過」返去開始畫面。
4. 第一次打開會跟瀏覽器語言。開始畫面右上角嘅地球牌可以轉，揀過之後就記住。「調色」同「聲音」喺選單另外兩頁，「關於」掣有作者、項目目的、致敬同兩段獻詞，入面第二頁係「更新日誌」。遊玩途中撳喇叭都可以改聲音。

5. 騎行時撳「FPS」開關幀率顯示，預設關閉，瀏覽器會記住開關。開啟後由目前位置起計，綠線顯示一圈進度。撳「平均／最低」可暫停睇各區最近一次完整結果。踩滿 480 米會出現 ✓ 並鎖定平均同最低，即時 FPS 繼續更新。換區或者關咗再開 FPS 可以重測，重新載入會清空比較表。

   平均 FPS 用全圈幀數除以有效秒數，最低 FPS 取約每秒更新一次嘅完整讀數之中最低嗰個。最後不足一秒計入平均。暫停、比較表、隱藏分頁同選單時間唔計。比較時建議固定視角、車速、視窗大小同裝置。

| 鍵 | 做乜 |
|---|---|
| `1` `2` `3` / `C` | 側面、後面、前面鏡頭 / 輪住轉 |
| `↑` `↓` | 車速（6–32 km/h） |
| 空白鍵 | 暫停、繼續 |
| `M` | 背景音樂開、關（預設關） |
| `H` | 收起介面 |
| `Esc` | 返開始畫面 |

### 第一期內容

- **中西區**（朝早）：石板街、半山扶手電梯、國金式高樓、中環摩天輪；電車路軌同叮叮電車。
- **油尖旺**（黃昏入夜，約三分鐘一個循環）：霓虹招牌街、廟街夜市、尖沙咀鐘樓、星光大道；的士、巴士、小巴、天星式渡輪。街面係啱啱落完雨：燈籠燈串、霓虹碎倒影、背景輕輕失焦，行近地標就會變返清。
- **沙田**（午後）：車公廟、城門河同瀝源橋、萬佛寺、望夫石；塘嬸、塘仔、阿鷗哥、阿雀一齊踩車，河上有龍舟同賽艇。
- **巴黎**（特別篇・黃昏）：凱旋門同香榭麗舍、協和廣場方尖碑、塞納河橋、巴黎鐵塔；梧桐樹、露天咖啡座、河上遊船。
- **台南**（特別篇・日落）：孔廟、林百貨式老百貨、赤崁樓、國華街小食、神農街、安平古堡；紅磚老街、燕尾脊、榕樹、機車。
- **大阪**（特別篇・由霓虹夜踩到黃昏）：道頓堀固力果式招牌、心齋橋筋拱廊、黑門市場、通天閣、大阪城；運河倒影、章魚燒攤、觀光船、自動售賣機。同油尖旺分開：嗰邊係濕馬路加霓虹光管，呢邊係乾身石路、實色燈箱招牌疊滿成幅牆，倒影喺運河入面。
- **大澳**（新界離島・黃昏金光到日落）：永安街、石仔埗街棚屋、新基橋、大澳文物酒店、楊侯古廟、鹽田同紅樹林。潮退泥灘、木柱倒影、蝦醬缸、鹹魚、晾衫、漁船、白鷺，遠處有鳳凰山，偶然有中華白海豚躍出。成區係金色斜陽，最後一段太陽先至落到山邊。
- **灣仔**（十八區 A 批・入夜前藍調時刻）：藍屋、利東街、跑馬地電車總站、灣仔碼頭、金紫荊廣場同會展式大樓。夜燈啱啱着，維港對岸成排樓影喺水面。
- **東區**（十八區 A 批・日出薄霧）：太古坊式商廈群、筲箕灣電車總站、鯉魚門燈塔遠景、西灣河海濱、柴灣工廠大廈。日出嗰面係粉橙色霧海。
- **南區**（十八區 A 批・夏日正午）：海洋公園纜車遠景、淺水灣、香港仔避風塘、鴨脷洲大橋、赤柱大街。成區碧海藍天，沙灘水邊有深淺。
- **深水埗**（十八區 B 批・薄陰天）：鴨寮街、嘉頓山、美荷樓、長沙灣工廠大廈、深水埗碼頭。冇太陽影嘅柔光，等排檔同布疋嘅顏色出返嚟。
- **九龍城**（十八區 B 批・火燒雲晚霞）：寨城公園、九龍城街市、宋王臺石、海心公園同土瓜灣海濱、啟德郵輪碼頭。成個天粉紫橙紅。
- **黃大仙**（十八區 B 批・雨後初晴）：黃大仙祠、鑽石山商場外圍、獅子山、慈雲山、彩虹邨。藍天掛住彩虹，馬路仲有水氹。
- **觀塘**（十八區 B 批・滿月夜）：牛頭角下邨、工廈群、翠屏河、觀塘海濱、觀塘碼頭。墨綠夜空，海面一條銀路。
- **荃灣**（十八區 C 批・冬日晴空）：三棟屋、荃灣街市、大帽山、荃灣海濱、汀九橋。清藍天，山腰掛住一條雲帶。
- **葵青**（十八區 C 批・天未光）：葵涌廣場、醉酒灣、貨櫃碼頭、青衣海濱、青馬大橋。碼頭鈉燈映到成個天琥珀色，吊機通宵開工。
- **屯門**（十八區 C 批・海霧初散）：輕鐵、屯門河、青山禪院、屯門碼頭、黃金海岸。檸檬黃嘅朝早光，海面仲有薄霧。
- **元朗**（十八區 C 批・鹹蛋黃落日）：大馬路輕鐵、元朗街市、屏山文物徑、南生圍、流浮山。由老街踩到蠔田，太陽喺后海灣上面慢慢跌。
- **北區**（D 批・圍村晨霧）由粉嶺圍同上水石湖墟街市，沿梧桐河去鹿頸，遠望沙頭角中英街。
- **大埔**（D 批・春日暖陽）林村許願樹、大埔墟街市、慈山寺觀音像遠景、大埔海濱公園同吐露港。
- **西貢**（D 批・金色潮汐）西貢街市、海濱、橋咀島遠景、萬宜水庫東壩六角岩柱同清水灣。

儲齊香港 18 區全部 88 個印，睇完最後一張卡就會收到完成徽章同結局明信片。大澳代表離島，巴黎、台南、大阪唔計入收官。撳右上角金邊「18」可以重溫，關閉後繼續踩。沿用原本裝置嘅打卡紀錄。
- **單車**：Road Bike、Mountain Bike、Dahon 式、Brompton 式、Birdy 式、Alex Moulton 式、Strida 式、Pacific Reach 式、復古車。
- **角色**：阿塘、小鷗、塘妹、塘叔、George，造型講解見 [characters/README.md](characters/README.md)。
- **語言**：繁中、簡中、英、日、德、法，介面、知識卡、故事標題全部跟住轉。街上招牌保留當地原文，唔譯。
- **音樂**：「海岸合成曲」（廿一條路線各一個版本，巴黎係手風琴圓舞曲，大阪係箏聲五聲音階，大澳係顫音琴同輕掃弦，灣仔係帶搖擺嘅顫音琴同電鋼琴，東區係慢板笛聲，南區係輕快木琴，B 批同 C 批八區亦各有自己嘅編排）同「順風」（季節風意象嘅原創曲），都係用 Web Audio 即時合成，冇音訊檔。合成思路移植自 `references/george-reference.html` 嘅 `seaSong`，旋律重新寫。亦可以貼自己嘅 YouTube 播放清單，或者一次過貼幾條影片連結，會順住次序播。
- **音效**：風聲跟車速、踏板聲跟 cadence、鏈聲跟踩踏發力、街聲，四個掣各自開關，預設全關。
- **調色**：六套現成色、場景朝早／黃昏／夜晚、四隻自訂顏色。`HK1-…` 代碼可以複製俾朋友貼返。改到離角色標誌色太遠會提示。
- **記住設定**：語言、區、角色、車、調色、音樂、歌單連結、音效、鏡頭、車速同打卡，只存喺你部機嘅 localStorage。「重設偏好」會清返晒設定，但留返徽章。
- **更新日誌**：由第一期開始逐版寫低日期、新增地區、生成模型同主要變化，六語。每個場景右下角有細字署名，標明邊個模型生成。兩樣都由 `game/src/history.js` 一份資料出，日期照 REVIEW.md，模型照 Johnson 2026-12-23 親口確認：George 同油尖旺係 OpenAI GPT-6.3 Astra，大澳、十八區 A 批（灣仔、東區、南區）、B 批（深水埗、九龍城、黃大仙、觀塘）同 C 批（荃灣、葵青、屯門、元朗）係 Claude Opus 5.6，其餘係 Claude Opus 5.5。之後加嘅 D 批（北區、大埔、西貢）照 PR #11 記錄係 GPT-6.3 Astra。加新一版：喺 `LOG` 尾加一項，再喺六個語言檔加 `log.v.<id>`。

截圖全部由當時嘅成品影出嚟，舊區冇逐版重影，所以右上角打卡總數可能仲係舊數：[districts](screenshots/districts)、[landmarks](screenshots/landmarks)、[bikes](screenshots/bikes)、[characters](screenshots/characters)、[ui](screenshots/ui)。[en](screenshots/en) 係英文介面宣傳圖，影相時收起咗標題同路牌嗰行細中文副題，遊戲入面仲有。

## 架構

```
index.html            打包好嘅成品（由 npm run build 產生，唔好手改）
locales/              六種語言，一種一個 JSON；加語言只需要加檔
characters/roster.js  五個角色嘅造型參數
stories/              故事集（三章初稿）
game/src/
  main.js             狀態、鏡頭、打卡、介面、自適應畫質
  rider/              塘鵝：身體、羽毛、嘴、衣物、IK 腳；minirider.js 係沿途單車友
  bikes/              specs.js 九款車嘅參數，frames.js 車架，bike.js 組裝同傳動
  districts/          kit.js 街道工具，props.js 街道傢俬同車輛，每區一個檔，trip.js 係特別篇共用嘅零件，shore.js 同 village.js 係大澳嘅水、泥灘、山、船同棚屋，island.js 係港島三區共用嘅海面、海旁、天際線、電車圈同船，kowloon.js 係九龍四區共用嘅屋邨、工廈、排檔同廟宇屋頂，ntwest.js 係新界西四區共用嘅輕鐵、大橋、貨櫃碼頭、遠山同木棧道，data.js 地標資料同選單分區
  districts.svg       十八區手繪多邊形、島嶼同區名落點，打包時直接放入頁面
  map.js              地圖揀區彈窗、六語區名同觸控範圍，邊區著色由 data.js 決定
  history.js          更新日誌同場景署名：日期、地區、生成模型
  atmos.js            霧、光暈、遠景柔焦、調色、三種時段
  i18n.js             語言引擎：偵測、後備、Intl 格式；冇任何譯文
  palette.js          套色、代碼、識別色提示
  music.js  sound.js  合成音樂；音效同播放控制
game/tools/           build、thumbs、shots、test、p1、grips、sweep、perf、upload
```

- 用 Three.js 即時畫，冇外部模型、圖片或者聲音檔。
- 每架車只有一份參數。車座同車把嘅位置會按車手體型計，翼長喺換車嗰陣重新生成，隻腳用雙骨 IK 鎖住踏板，所以冇逐款手調。
- 轆嘅轉角等於路程除以半徑，曲柄轉角等於轆乘以齒比。

### 語言

介面文字全部用 key 引用 `locales/*.json`。缺翻譯會用後備語言（最後係英文同繁中），唔會出 key 名。數字、米同年份經 `Intl` 格式化。次序係網址 `?lang=` → 上次親手揀過嘅 → 瀏覽器語言清單（逐個對） → 繁體中文。自動偵測到嘅唔會記低，所以唔會當咗係玩家揀嘅。語言牌用原文名加代號，唔用國旗。版面跟 `dir` 反轉，預留咗阿拉伯文呢類由右至左嘅語言。加語言方法見 [CONTRIBUTING.md](CONTRIBUTING.md#加一種語言)。

### 指令

```bash
npm install
npm run build    # 打包 index.html
npm test         # 自動檢查（要有 Google Chrome；舊有檢查加四項回歸，我部 Intel i7 要半個鐘以上）
node game/tools/test.mjs page    # 想快啲可以分開同時跑：fit、page、map、layout（SIZE=390,844 淨係跑某幾個闊度）
npm run test:p1  # 淨係跑四項回歸：播放器遮掣、轉語同重設、翼尖握把、靜音音源
npm run shots    # 重新影 screenshots/（淨係影英文宣傳圖：node game/tools/shots.mjs en/）
npm run thumbs   # 重新影選單縮圖，之後要再 build
```

## 測試過乜

以下係項目測試範圍。過往測試喺 Intel i7 Mac（macOS）、Google Chrome 無頭模式做。D 批先喺 Linux 無頭 Chromium 測試（見 PR #11），同重畫地圖合併之後，再喺上面嗰部 Mac 跑過一次全套。

- 45 個角色×單車配搭，每個量 24 個踩踏位置：腳掌同踏板、翼尖同把套、身體同車架、小腿同車架。
- 九款車由側面鏡頭望過去，遠側腳同踏板有冇俾車架遮住（阿塘做樣板）。踩一圈入面有啲位置，遠側腳行到車架後面係正常，截圖會自動揀最清楚嗰格。
- 945 個地區×角色×單車配搭逐個載入，冇 JavaScript 錯誤，冇自動對外連線。
- 六個語言檔條目齊全、括號一致；後備、`?lang=`、記住語言、`Intl` 格式、程式入面冇寫死文字。
- 調色代碼來回、識別色提示、即時預覽、重新開頁後設定仲喺度、重設偏好、爛咗嘅記錄唔會整死個頁。
- 廿二首音樂（廿一條路線各一首，另加「順風」）嘅音量、靜位同循環接口（睇數據，唔係用耳仔聽）；音效各自開關。
- YouTube 播放器只會喺撳「播放」之後先載入。另外喺本機 http 伺服器真連線試過八種情況：公開清單、九條影片連結、YouTube 拒絕嵌入嘅清單、已經冇咗嘅影片等等。播到嘅會播，播唔到嘅會出中文說明或者自動跳去下一首。
- 手機開住播放器：六種語言乘七個螢幕，選單同騎行聲音面板逐粒掣真撳、轉向、捲動。播放器入面用離線假頁代替，只證明排位，**唔代表真串流**。
- 三十個轉語方向，轉語之後再撳一次「重設」唔會真係重設；逾時同正常兩撳確認都試。
- 翼尖同握把：5 角色 × 9 車 × 24 個踩踏位置 × 左中右轉，量真實握把同煞把外形。3,240 個姿勢最深穿入 0.39 毫米，每邊最少 4 處分開接觸。
- 快速轉歌、重複開關、合成失敗、舊請求遲到之後靜音，1.2 秒後冇背景音源（數音源節點，唔係用耳仔聽）。
- 地圖揀區：檢查 18 條路徑、區名落點同 31 對陸上相鄰區。八個視窗大細 × 六語，再加特長同由右至左兩種假語言，逐區檢查區名有冇互相疊住、六語最細字有冇 8 像素、以個名為中心 24 像素闊嘅十字五點係咪都撳中自己嗰區；十八區逐區真撳（手機尺寸用模擬觸控），灰色區撳唔入；開關地圖、揀返同一區，騎行路程冇重置；Tab 行晒二十一個選擇、Enter 揀、Esc 閂；逐區加假資料，地圖自動著色。
- 「關於」頁：六語乘三種螢幕（1280×720、模擬 390×844 同 740×360），打開、捲到底見到獻詞、閂返、鍵盤焦點、出處連結、英文引文。
- 「更新日誌」：同一組六語 × 三種螢幕，九版文字、日期格式、型號逐項對，捲到底，冇打橫爆出去。場景署名廿一條路線 × 六語逐個對字；下面九個視窗大細同手機播放器測試，都有檢查署名冇疊住打卡、控制列、知識卡、播放器同主角。
- 大阪：5 角色 × 9 車喺九個位置逐個影相，再逐個影腳踏同把手近鏡，由 Claude Code 用眼睇過兩輪以上。真正嘅造型驗收要由 Giselle 做。
- 大澳：5 角色 × 9 車分佈喺九個位置，逐個影全身、腳踏同把手近鏡，由 Claude Code 用眼睇過兩輪；六個打卡位另外睇過直向、橫向、朝早同夜晚。真正嘅造型驗收要由 Giselle 做。
- 灣仔、東區、南區：5 角色 × 9 車分佈喺十五個打卡位，每個配搭影一格近鏡（一個踩踏位置），由 Claude Code 用眼睇過腳踏同把手；十五個打卡位嘅全景睇過兩輪以上。真正嘅造型驗收要由 Giselle 做。
- 深水埗、九龍城、黃大仙、觀塘：5 角色 × 9 車分佈喺四區嘅打卡位，每個配搭影一格近鏡（一個踩踏位置），由 Claude Code 用眼睇過腳踏同把手；二十個打卡位嘅全景改過三輪，另外抽睇過直向、橫向手機同三種調色。真正嘅造型驗收要由 Giselle 做。
- 荃灣、葵青、屯門、元朗：5 角色 × 9 車分佈喺四區嘅打卡位，每個配搭影一格近鏡（一個踩踏位置），由 Claude Code 用眼睇過腳踏同把手；二十個打卡位嘅全景改過兩至三輪，三個鏡頭、直向同橫向手機、三種調色都抽睇過。真正嘅造型驗收要由 Giselle 做。
- 加咗大澳之後，舊六區每區四格同上一個公開版逐格比對：場景一樣，差別只係車輛、雀仔同飄葉嘅隨機位置。之後先將直度手機嘅前鏡推左約 14 像素，費事擰頭嗰陣嘴尖出界，呢個改動七區都有。
- 加咗灣仔、東區、南區之後，舊七區每區四格（固定隨機數、收起介面）同上一個公開版逐點比對：28 格零差別。只係比呢 28 格，唔係成條街每一米。
- 加咗深水埗、九龍城、黃大仙、觀塘之後，舊十區每區四格（固定隨機數、收起介面）同上一個公開版逐點比對：40 格零差別。只係比呢 40 格，唔係成條街每一米。
- 加咗荃灣、葵青、屯門、元朗之後，舊十四區每區四格（固定隨機數、收起介面）同上一個公開版逐點比對：56 格零差別。只係比呢 56 格，唔係成條街每一米。
- 重畫地圖同加咗北區、大埔、西貢之後，舊十八條路線每條四格（固定隨機數、收起介面）同上一個公開版逐點比對：72 格零差別。只係比呢 72 格，唔係成條街每一米。
- 北區、大埔、西貢：十五個打卡位前後十二米逐米影側鏡，再抽睇後鏡、前鏡、黃昏、夜晚、手機直度同橫度，由 Claude Code 用眼睇過；5 角色 × 9 車冇喺呢三區逐個影近鏡，只係跑過自動貼合同載入測試。十五條來源連結逐條連過，旅發局嗰條擋自動程式（403），未能確認。真正嘅造型驗收要由 Giselle 做。
- 地區選單：四個分區掣、方向鍵、揀中嗰張卡一定見到；另外塞 21 張卡入去，1280×720、390×844、844×390 三種大細選單高度都冇變。
- 選單、三鏡頭、車速、暫停、拖曳、打卡。
- 九個視窗大細，由 360×740 到 1920×1080，乘繁中、日文、德文、法文，再加一種特長同一種由右至左嘅假語言，檢查介面有冇出界、疊住、字爆框或者遮住主角同架車。
- 流暢度（`node game/tools/perf.mjs`，油尖旺 170 米起、George × 復古車、Chrome 無頭模式、Radeon Pro 560X）：自動品質喺 1600×900、1440×900 DPR 2、模擬 390×844 同 844×390 都量到約 60 fps，P95 約 16.8 毫秒。自動品質喺 DPR 2 桌面會由 Q2 降到 Q1，畫面少啲景深同接觸陰影。巴黎（塞納河橋、鐵塔）同台南（赤崁樓）同大阪（道頓堀、黑門市場、大阪城）用 George 同復古車量自動品質，四個大細都約 60 fps。大澳用同一對、時速 28 公里踩足一圈（480 米）：四個大細平均 59.6 至 60.0 fps，P95 約 16.8 毫秒；行到棚屋密嗰段最慢，40 米平均 56 fps，轉品質嗰下最長一格 67 毫秒。灣仔、東區、南區用同一對、同一個方法踩足一圈：最後一次量度，十二個組合平均 59.6 至 60.0 fps，P95 約 16.8 毫秒，1440×900 DPR 2 開頭會降到 Q1。但第一輪量度，灣仔同南區喺 1600×900 只有平均 53.7 同 55.8 fps（最慢 40 米約 35 同 29 fps），喺 1440×900 DPR 2 降到最低嘅 Q0；重跑冇再出現，估計係部機當時有背景工作，但未證實。深水埗、九龍城、黃大仙、觀塘用同一對、同一個方法踩足一圈，部機冇其他工作：十六個組合平均 59.2 至 60.0 fps，P95 約 16.8 毫秒；最慢係黃大仙 1440×900 DPR 2，彩虹邨附近 40 米平均 52 fps，轉品質嗰下有一格停咗 283 毫秒。荃灣、葵青、屯門、元朗用同一對、同一個方法踩足一圈，部機冇其他工作：十六個組合平均 59.8 至 60.0 fps，P95 約 16.8 毫秒；最慢係元朗 1440×900 DPR 2，南生圍附近 40 米平均 57 fps，轉品質嗰下最長一格 83 毫秒。手動最高畫質 Q3 重好多，1440×900 DPR 2 只有約 16 fps，截圖先用。
- 北區、大埔、西貢流暢度：每區踩足一圈 480 米（George × 復古車、28 km/h、自動品質、同一部 Mac、Chrome 無頭模式），1600×900、1440×900 DPR 2、模擬 390×844 同 844×390 平均都係 59.8 至 60 fps，P95 約 16.8 毫秒。最慢四十米係 1440×900 DPR 2 嘅北區 200 米附近，約 58 fps，最差一格 67 毫秒。手機尺寸係模擬，唔代表真手機。

## 已知限制

- **未喺真手機測試。** 手機版面只係用 Chrome 模擬視窗大細，觸控手感、長時間發熱、真實幀數同真 YouTube 串流喺手機上嘅表現都未知。
- **未喺 Safari、Firefox、Edge、Windows、Android、iOS 測試。**
- **音樂同音效未有人用耳仔聽過**，只係睇過數據。好唔好聽、夠唔夠夢幻，要真人驗收。
- 「順風」嘅旋律同和弦係由零寫，冇參照任何曲譜，但未做過專業嘅相似度檢查。
- 直接打開本機檔案嗰陣，YouTube 會出錯誤 153，要放上網址先播到。有啲清單就算公開，YouTube 都唔俾人嵌入，改貼入面每條影片嘅連結多數播到。私人清單播唔到；廣告同登入由 YouTube 控制。
- 手機播緊 YouTube 嗰陣，選單會縮矮要捲動，知識卡喺直度同窄橫度只顯示標題。
- 復古車嘅鏈罩仍然會喺一圈入面嘅部分位置遮住遠側踏板；側鏡已經轉前 15° 減少，但冇完全消除（`node game/tools/sweep.mjs` 有數）。
- 簡中、日、英、德、法譯文由 AI 模型撰寫（D 批係 GPT-6.3 Astra，其餘係 Claude Code），**未經母語人士校對**，包括大阪知識卡嘅日文。「關於」頁正文嘅繁中同英文，同埋獻詞嘅中英日法，係照 REVIEW.md 定稿；其餘係翻譯。故事正文只有繁中。
- 場景署名係成區一個名，唔會逐件物件分開寫。手機直度開住 YouTube 播放器嗰陣，署名會企喺播放器左邊，唔係最右下角；撳 `H` 收起介面會連署名一齊收起。
- 1024×768 前鏡，主角隨機擰頭嗰下，個頭偶然會掂到打卡板邊。上一個公開版已經係咁，兩版抽樣出現率差唔多：法文每 600 次約 1 次、最多 1.3 像素；特長假語言約百分之一、最多約 4 像素。所以 `SIZE=1024 node game/tools/test.mjs layout` 有時會報一項未過（A 批修正前跑四次、修正後跑一次，五次都中，全部係特長假語言）。360×740 前鏡都有同一情況：B 批合併版全套測試時，大阪心齋橋特長假語言中過一次；之後兩版各抽 200 次，加 B 批之前同之後都係 1 次、最多約 1.5 像素，法文兩版都係 0 次。
- 地圖揀區用嘅係[手繪簡化地圖](game/src/districts.svg)，**簡化地圖，唔係官方界線**。只參照 [OpenStreetMap](https://www.openstreetmap.org/copyright)（© OpenStreetMap contributors）同 Wikimedia Commons 嘅[香港地方選區圖](https://commons.wikimedia.org/wiki/File:Map_of_Geographical_Constituencies_in_HK_since_2022.png)（Doraemon.tvb）、[2019 年區議會選舉圖](https://commons.wikimedia.org/wiki/File:2019DCelectionmap.svg)（Momocalbee）嘅大形。兩幅 Commons 圖均採用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。海岸、島嶼同區界重新落點簡化，冇嵌入參考圖、匯入座標或者用官方地圖。有啲細島同海灣略去咗，九龍細區稍為放大，維港留闊少少方便睇。
- 每區一條 SVG 路徑，離島用同一路徑入面嘅獨立封閉多邊形。區界兩邊共用同一串點，唔再用程式拉闊九龍同港島。`data-x`、`data-y` 係區內落點，細螢幕或者長區名可以跟 `data-callout` 移開，用線指返區內。區名有透明圓形觸控範圍，撳完資料列會顯示大字。離島區而家對應大澳。
- 由右至左嘅版面只用假語言試過，未有真嘅阿拉伯文檔。
- 唔係開放世界：只可以向前踩，冇轉彎、碰撞同交通燈。
- 每區係濃縮咗嘅主題街，唔係真實地圖。地標之間嘅距離、方向同比例都改過，例如石板街同摩天輪喺現實唔會喺同一條街。
- 北區、大埔、西貢：每區五個地方喺現實唔係一條直路，次序、方向、距離同大細都改過。圍門、街市、行人橋、觀音像、紀念塔、六角岩柱等全部係神似造型，唔係測量圖；店名同漁船全部虛構。
- 地標、車輛、單車都係神似造型。摩天輪畫咗 28 個車廂（真實係 42 個），鐘樓矮過真實比例，巴黎鐵塔同凱旋門都縮細咗好多。鐵塔任何時段都唔着燈，因為夜間燈光設計有版權。
- 大阪：招牌係自己畫嘅塘鵝衝線，唔係固力果跑手；店名全部虛構；通天閣冇真廣告商名。道頓堀到大阪城喺現實要行好遠，次序同大細都改過；天守同石牆縮細咗。日夜跟路程轉，揀咗固定時段就唔轉。
- 大澳：六個地方喺現實唔係一條直路，次序、距離同大細都改過，新基橋、酒店同廟都係神似造型。店名全部虛構。鳳凰山嘅方向同高度係為咗畫面而擺，唔係測量。棚屋群係自己設計，唔係照住某一戶人家；海豚同白鷺只係遠景點綴。直度手機畫面窄，鹽田嗰度多數見唔到太陽本身，只見到水面反光。
- 灣仔、東區、南區：每區五個地方喺現實唔係一條直路，次序、方向、距離同大細都改過。藍屋、會展、太古坊、柴灣工廠大廈、海洋公園、美利樓等全部係神似造型，唔係測量圖；店名同招牌全部虛構。太古坊嗰堆方糖、西灣河嗰條菲林帶棚都係自己設計，現實冇。鯉魚門燈塔嘅紅白色同大細、遠山同對岸天際線係為畫面而擺。電車圈、纜車同橋上嘅車只係循環動畫。
- 深水埗、九龍城、黃大仙、觀塘：每區五個地方喺現實唔係一條直路，次序、方向、距離同大細都改過。美荷樓、九龍城街市、啟德郵輪碼頭、黃大仙祠、彩虹邨、牛頭角下邨（現實已經清拆）等全部係神似造型，唔係測量圖；商場「鑽石星匯」、工廈、廠名同店名全部虛構。宋王臺石、獅子山同海心石嘅大細同位置、樓宇座數、遠山同對岸天際線都係為畫面而擺。彩虹邨嘅顏色係自己揀，唔係照真樓逐格抄。彩虹、滿月同飛機只係點綴。
- 荃灣、葵青、屯門、元朗：每區五個地方喺現實唔係一條直路，次序、方向、距離同大細都改過。三棟屋、汀九橋、葵涌廣場、貨櫃碼頭、青馬大橋、青山禪院、黃金海岸、聚星樓等全部係神似造型，唔係測量圖；兩條大橋同大帽山、青山都縮細咗、拉近咗。荃灣街市係將市中心三個街市併埋一齊畫。輕鐵係自己設計嘅「塘鵝輕鐵」，車身顏色、目的地牌同路線都唔係照真車；車站名用咗真地名，貨櫃公司同店名全部虛構。龍舟、橫水渡、吊機同橋上嘅車只係循環動畫。醉酒灣畫嘅貨櫃亭係跟葵涌公園嘅主題自己設計。
- 大澳喺選單歸入「新界離島」，卡上副題由 A 批開始唔再寫「特別篇」。更新日誌嗰項仍然叫「大澳特別篇」，因為係當時發佈嘅名。
- 巴黎、台南、大阪同大澳嘅場景比香港三區複雜，載入慢啲，面數亦多啲。
- 行經地標嗰陣，街上嘅車會自動讓開，唔遮住個景。
- 中文字用裝置本身嘅字體，唔同系統睇落會有少少唔同。
- 要有 WebGL 2。效能唔夠會自動降解像度，同關倒影、光暈同柔焦。大澳去到最低品質嗰陣，水面改用計出嚟嘅簡化倒影，唔係真係照住棚屋同船。

## 小知識資料來源

有爭議嘅數字冇放入卡。文字由 AI 模型撰寫（D 批係 GPT-6.3 Astra，其餘係 Claude Code），發佈前請再核對一次。

- 石板街：[Wikipedia](https://en.wikipedia.org/wiki/Pottinger_Street)、[當代中國](https://www.ourchinastory.com/en/14679/)
- 半山扶手電梯：[機電工程署](https://www.emsd.gov.hk/minisites/voice/en/issue35/p8.html)、[Wikipedia](https://en.wikipedia.org/wiki/Central%E2%80%93Mid-Levels_escalator)
- 國金二期：[Wikipedia](https://simple.wikipedia.org/wiki/Two_International_Finance_Centre)　摩天輪：[Wikipedia](https://en.wikipedia.org/wiki/Hong_Kong_Observation_Wheel)
- 霓虹招牌：[鳳凰網](https://news.ifeng.com/c/8QzGIEDOv0n)　廟街：[Wikipedia](https://en.wikipedia.org/wiki/Temple_Street,_Hong_Kong)
- 尖沙咀鐘樓：[Wikipedia](https://en.wikipedia.org/wiki/Clock_Tower,_Hong_Kong)、[當代中國](https://www.ourchinastory.com/zh/2949)　星光大道：[當代中國](https://www.ourchinastory.com/zh/3864)
- 車公廟：[Gwulo](https://gwulo.com/node/34556)　城門河：[Wikipedia](https://en.wikipedia.org/wiki/Shing_Mun_River)
- 萬佛寺：[Wikipedia](https://en.wikipedia.org/wiki/Ten_Thousand_Buddhas_Monastery)　望夫石：[Wikipedia](https://en.wikipedia.org/wiki/Amah_Rock)

- 凱旋門：[Fondation Napoléon](https://www.napoleon.org/en/magazine/places/arc-de-triomphe-de-letoile-paris-2/)　香榭麗舍：[Wikipedia](https://en.wikipedia.org/wiki/Champs-%C3%89lys%C3%A9es)
- 協和廣場方尖碑：[法國文化部](https://www.culture.gouv.fr/Regions/Drac-Ile-de-France/Actualites/Actualite-a-la-une/L-Obelisque-de-Louxor-fait-peau-neuve)　亞歷山大三世橋：[Paris je t'aime](https://parisjetaime.com/transports/73135/Pont-Alexandre-III)　巴黎鐵塔：[官方網站](https://www.toureiffel.paris/en/the-monument/key-figures)
- 台南孔廟：[Wikipedia](https://en.wikipedia.org/wiki/Tainan_Confucian_Temple)　安平古堡：[台灣觀光資訊網](https://www.taiwan.net.tw/m1.aspx?id=147&sNo=0001119)、[臺南市文化局](https://tmach-culture.tainan.gov.tw/warehouse/B4CB5CFC-64EE-4457-91C1-2C1D38F93F8C/011D13E8-4597-4A47-85D9-875477CF2908.pdf)　林百貨：[中央社](https://www.cna.com.tw/news/aloc/201610160026.aspx?topic=807)
- 赤崁樓：[uptogo](https://uptogo.com.tw/歷史/赤崁樓是荷蘭人蓋的嗎？/)　擔仔麵：[公視新聞](https://news.pts.org.tw/article/343188)、[今周刊](https://www.businesstoday.com.tw/article/category/80732/post/200804030003/)　神農街：[國家文化記憶庫](https://tcmb.culture.tw/zh-tw/detail?indexCode=Culture_Place&id=273628)
- 道頓堀招牌：[江崎固力果](https://www.glico.com/assets/files/20141023+NR%E3%82%B0%E3%83%AA%E3%82%B3%E3%82%B5%E3%82%A4%E3%83%B3%E7%82%B9%E7%81%AF%E5%BC%8F__1.pdf)（現時嗰代招牌 2026 年底開始更換，所以卡入面冇寫「而家着緊燈」：[Impress Watch](https://www.watch.impress.co.jp/docs/news/2148018.html)）　道頓堀川：[國土交通省](https://www.mlit.go.jp/tagengo-db/en/R4-00636.html)、[大阪市](https://www.city.osaka.lg.jp/kensetsu/cmsfiles/contents/0000116/116189/012_doutomboritte.pdf)
- 心齋橋筋：[OSAKA-INFO](https://osaka-info.jp/spot/shinsaibashi-suji-shopping-street/)　黑門市場：[ニッポン旅マガジン](https://tabi-mag.jp/os0080/)　通天閣：[大阪市](https://www.city.osaka.lg.jp/toshiseibi/cmsfiles/contents/0000266/266754/TSUTENKAKU.pdf)、[OSAKA-INFO](https://osaka-info.jp/spot/tsutenkaku/)
- 大阪城天守閣：[大阪市](https://www.city.osaka.lg.jp/hodoshiryo/cmsfiles/contents/0000637/637535/hukkoutennsyu_toukakusyoumeisyodezainn.pdf)　石牆：[大阪市](https://www.city.osaka.lg.jp/keizaisenryaku/cmsfiles/contents/0000626/626612/3syou_.pdf)
- 永安街：[綠色和平](https://www.greenpeace.org/hongkong/issues/health/update/16010/)、[浸大圖書館](https://bcc.lib.hkbu.edu.hk/artcollection/779-026/)、[港大圖書館](https://digitalrepository.lib.hku.hk/catalog/0z709261b)　棚屋：[土木工程拓展署](https://sslo.cedd.gov.hk/en/exploring-more/stories/tai-o/)、[當代中國](https://www.ourchinastory.com/zh/11604)（講嘅係大澳棚屋整體，搵唔到淨係講石仔埗街嘅資料）
- 新基橋：[Gwulo](https://gwulo.com/node/62412)、[e-cgo](https://e-cgo.org.hk/travel/zh-hant/trip-detail?id=59)　大澳文物酒店：[酒店網站](https://taioheritagehotel.com/en/about-us/history-of-the-hotel)、[Wikipedia](https://en.wikipedia.org/wiki/Old_Tai_O_Police_Station)
- 楊侯古廟：[古物古蹟辦事處](https://www.amo.gov.hk/en/historic-buildings/monuments/outlying-islands/monuments_117/index.html)、[立法會文件](https://www.legco.gov.hk/yr17-18/chinese/subleg/brief/2017ln170_brf.pdf)　鹽田同紅樹林：[土木工程拓展署](https://sslo.cedd.gov.hk/en/exploring-more/nature-conservation/environment-biodiversity/index.html)、[Mangrove Alliance](https://www.mangrovealliance.org/news/guardians-of-the-pearl-river-delta)　中華白海豚：[Wikipedia](https://en.wikipedia.org/wiki/Tai_O)
- 藍屋：[Wikipedia](https://en.wikipedia.org/wiki/Blue_House_(Hong_Kong))、[政府新聞公報](https://www.info.gov.hk/gia/general/201711/01/P2017110100922.htm)、[發展局](https://www.devb.gov.hk/filemanager/en/content_1044/20180705_06.html)　利東街：[Wikipedia](https://en.wikipedia.org/wiki/Lee_Tung_Street)
- 跑馬地電車：[運輸署](https://www.td.gov.hk/mini_site/atd/2005/eng/ch5/ch5_16.html)、[Wikipedia（總站）](https://en.wikipedia.org/wiki/Happy_Valley_Terminus)、[Wikipedia（馬場）](https://en.wikipedia.org/wiki/Happy_Valley_Racecourse)　灣仔碼頭：[Wikipedia](https://en.wikipedia.org/wiki/Wan_Chai_Pier)、[灣仔區議會文件](https://www.districtcouncils.gov.hk/archive/wc_d/pdf/dptc/2011/22nd/WC_DPTC_2011_32_C.pdf)
- 金紫荊廣場：[Wikipedia](https://en.wikipedia.org/wiki/Golden_Bauhinia_Square)、[當代中國](https://www.ourchinastory.com/zh/17069/金紫荊與金紫荊廣場)　太古坊：[Wikipedia](https://en.wikipedia.org/wiki/Taikoo_Sugar_Refinery)、[香港記憶](https://www.hkmemory.hk/en/collections-swire-swire_ground_bldg-swire_gb_introduction.html)、[太古公司](https://www.swirepacific.com/en/news-hub/creative-transformation)
- 筲箕灣電車總站：[Wikipedia](https://en.wikipedia.org/wiki/Shau_Kei_Wan_Terminus)、[港大圖書館](https://digitalrepository.lib.hku.hk/catalog/7h149w61k)　鯉魚門燈塔：[旅遊事務署](https://www.tourism.gov.hk/LYMProject/en/ip3.html)
- 西灣河：[政府新聞公報](https://www.info.gov.hk/gia/general/200101/03/0103091.htm)、[Wikipedia（太古船塢）](https://en.wikipedia.org/wiki/Taikoo_Dockyard)　柴灣工廠大廈：[房屋委員會](https://www.housingauthority.gov.hk/en/about-us/publications-and-statistics/housing-dimensions/article/20170915/20170915_newmoves3.html)、[房委會（華廈邨）](https://hos.housingauthority.gov.hk/50A/TreasureHunt/en/wahha.html)
- 海洋公園：[公園網站](https://corporate.oceanpark.com.hk/en/about-us)、[Wikipedia](https://en.wikipedia.org/wiki/Ocean_Park_Hong_Kong)　淺水灣：[旅發局](https://www.discoverhongkong.com/uk/explore/great-outdoor/wellness/repulse-bay.html)、[香港記憶](https://www.hkmemory.hk/MHK/collections/hkplaces/AllItems/images/201107/t20110722_41244_cht.html)、[Wikipedia](https://en.wikipedia.org/wiki/Repulse_Bay_Beach)
- 香港仔：[港大圖書館](https://digitalrepository.lib.hku.hk/catalog/v405zh50z)、[立法會文件](https://www.legco.gov.hk/yr20-21/chinese/panels/edev/papers/edevcb4-1688-1-c.pdf)、[Gwulo](https://gwulo.com/node/41536)　鴨脷洲大橋：[Wikipedia](https://en.wikipedia.org/wiki/Ap_Lei_Chau_Bridge)
- 赤柱：[Gwulo（美利樓）](https://gwulo.com/murray-house)、[Wikipedia（卜公碼頭）](https://en.wikipedia.org/wiki/Blake_Pier_at_Stanley)、[當代中國](https://www.ourchinastory.com/zh/14016)
- 鴨寮街：[Wikipedia](https://en.wikipedia.org/wiki/Apliu_Street)、[鴨寮街網站](https://apliu-street.hk/history)　嘉頓山：[Wikipedia](https://en.wikipedia.org/wiki/Garden_Hill_(Hong_Kong))　美荷樓：[Wikipedia](https://en.wikipedia.org/wiki/Mei_Ho_House)
- 長沙灣工廠大廈：[Wikipedia](https://en.wikipedia.org/wiki/Cheung_Sha_Wan_Factory_Estate)、[港大圖書館](https://digitalrepository.lib.hku.hk/catalog/q524jr45g)　深水埗碼頭：[Wikipedia](https://en.wikipedia.org/wiki/Sham_Shui_Po_Ferry_Pier)
- 寨城公園：[康文署](https://www.lcsd.gov.hk/tc/parks/kwcp/index.html)、[Wikipedia](https://en.wikipedia.org/wiki/Kowloon_Walled_City_Park)　九龍城「小泰國」：[香港01](https://www.hk01.com/社區專題/317507)
- 宋王臺：[港大圖書館](https://digitalrepository.lib.hku.hk/catalog/7p88cj26w)、[Wikipedia](https://en.wikipedia.org/wiki/Sung_Wong_Toi)、[中大文化研究所](https://www.cuhk.edu.hk/ics/journal/articles/v77p121.pdf)　海心公園：[Wikipedia](https://en.wikipedia.org/wiki/Hoi_Sham_Island)、[Gwulo](https://gwulo.com/media/41043)　啟德郵輪碼頭：[Wikipedia](https://en.wikipedia.org/wiki/Kai_Tak_Cruise_Terminal)、[Foster + Partners](https://www.fosterandpartners.com/projects/kai-tak-cruise-terminal)
- 黃大仙祠：[Wikipedia](https://en.wikipedia.org/wiki/Wong_Tai_Sin_Temple_(Hong_Kong))　獅子山：[Wikipedia](https://en.wikipedia.org/wiki/Lion_Rock)　鑽石山大磡村：[港大圖書館](https://digitalrepository.lib.hku.hk/catalog/s4655j47f)
- 慈雲山：香港記憶網站寫 63 座、[Wikipedia](https://en.wikipedia.org/wiki/Tsz_Wan_Shan) 寫 64 座，所以卡只寫「六十幾座」　彩虹邨：[Wikipedia](https://en.wikipedia.org/wiki/Choi_Hung_Estate)、[香港建築師學會](https://hkia.net/upload/finder/file/BLA/20240422_HKIA%27s%20Views%20on%20Proposed%20Redevelopment%20of%20Choi%20Hung%20Estate.pdf)
- 牛頭角下邨：[港大圖書館](https://digitalrepository.lib.hku.hk/catalog/hx11xg935)　觀塘工業：[Wikipedia](https://en.wikipedia.org/wiki/Kwun_Tong)、[當代中國](https://www.ourchinastory.com/zh/12131)　翠屏河：[渠務署通訊第 120 期](https://www.dsd.gov.hk/EN/Publicity_and_Publications/DSD_Newsletter/120/2.html)
- 觀塘海濱：[康文署](https://www.lcsd.gov.hk/en/parks/ktp/)、[政府新聞公報](https://www.info.gov.hk/gia/general/201505/26/P201505260723.htm)　觀塘碼頭：[Wikipedia](https://en.wikipedia.org/wiki/Kwun_Tong_Ferry_Pier)
- 三棟屋：[Wikipedia](https://en.wikipedia.org/wiki/Sam_Tung_Uk_Museum)　荃灣海濱：[立法會文件](https://www.legco.gov.hk/yr04-05/chinese/fc/pwsc/papers/p04-41c.pdf)　大帽山：[漁護署](https://www.afcd.gov.hk/english/country/cou_vis/cou_vis_cou/cou_vis_cou_tms/cou_vis_cou_tms.html)　汀九橋：[路政署](https://www.hyd.gov.hk/en/information_corner/hyd_factsheets/doc/e_Ting_Kau_Bridge.pdf)　荃灣街市：荃灣區議會食物環境衞生委員會文件（市中心三個公營街市）
- 葵涌廣場：[Wikipedia](https://en.wikipedia.org/wiki/Kwai_Chung_Plaza)　醉酒灣／葵涌公園：[康文署](https://www.lcsd.gov.hk/en/parks/kcp/index.html)　貨櫃碼頭：[海事處](https://www.mardep.gov.hk/filemanager/en/share/fact/pdf/portstat_pamphlet25.pdf)　青衣海濱：[Wikipedia](https://en.wikipedia.org/wiki/Tsing_Yi_Promenade)　青馬大橋：[路政署](https://www.hyd.gov.hk/en/information_corner/hyd_factsheets/doc/e_Tsing_Ma_Bridge.pdf)
- 輕鐵：[運輸及物流局](https://www.tlb.gov.hk/eng/publications/transport/publications/railwaynetworkMay2024.html)　屯門河：[Wikipedia](https://en.wikipedia.org/wiki/Tuen_Mun_River)　青山禪院：[Wikipedia](https://en.wikipedia.org/wiki/Tsing_Shan_Monastery)　屯門碼頭：[Wikipedia](https://en.wikipedia.org/wiki/Tuen_Mun_Ferry_Pier)　黃金泳灘：[Wikipedia](https://en.wikipedia.org/wiki/Golden_Beach_(Hong_Kong))
- 元朗大馬路輕鐵：[Wikipedia](https://en.wikipedia.org/wiki/Tai_Tong_Road_stop)　元朗舊墟同新墟：[Wikipedia](https://en.wikipedia.org/wiki/Yuen_Long_Kau_Hui)　屏山文物徑：[Wikipedia](https://en.wikipedia.org/wiki/Ping_Shan_Heritage_Trail)　南生圍：[Wikipedia](https://en.wikipedia.org/wiki/Nam_Sang_Wai)　流浮山：[香港工業史](https://industrialhistoryhk.org/declining-oyster-trade-lau-fau-shan-hku-project-revive-700-year-old-industry)
- 「關於」頁引文：[Simon Willison](https://simonwillison.net/2025/Jun/6/six-months-in-llms/)，逐字核對過原文

### D 批新界東知識卡來源

六語卡共用以下連結，撳「來源」先會開外部網頁。卡文同遊戲可以離線睇。

- 粉嶺圍 [古蹟天行樂](https://skywalker.autozine.org/Heritage/7North/01_Fanling/North01_05.html)
- 上水石湖墟街市 [政府 Wi-Fi 場地圖](https://theme.gov.hk/en/theme/wifi/images/coverage/FEHD-37-ShekWuHuiMarketCookedFoodCentre-2F.pdf#page=1)
- 梧桐河 [渠務署](https://www.dsd.gov.hk/TC/HTML/392.html)
- 鹿頸 [旅遊事務署](https://www.tourism.gov.hk/resources/tc_chi/paperreport_doc/consultancy/2003-05-27/chapter4.pdf#page=32)
- 沙頭角中英街 [警隊博物館](https://www.police.gov.hk/museum/qrpage/hk/inner/10/1.html)
- 林村許願樹 [香港自遊樂在18區](https://www.gohk.gov.hk/tc/spots/spot_detail.php?spot=Lam+Tsuen+Wishing+Trees)
- 大埔墟街市 [電影推廣服務科](https://fpf.ccidahk.gov.hk/tc/location/detail.php?id=1134)
- 慈山寺觀音像 [慈山寺](https://www.tszshan.org/home/new/data/publication_doc/TSM_02%20ebook.pdf#page=44)
- 大埔海濱公園 [康文署](https://www.lcsd.gov.hk/tc/wedding/tpwp.html)
- 吐露港 [土木工程拓展署](https://www.cedd.gov.hk/filemanager/tc/content_429/hkgeologyguidebook_c.pdf#page=11)
- 西貢街市 [食環署](https://www.fehd.gov.hk/tc_chi/events/new_tidy_market/bookletc%28text%29.pdf#page=6)
- 西貢海濱 [旅發局](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-sai-kung-seafood-street.html)
- 橋咀島 [香港地質公園](https://geopark.gov.hk/sites/default/files/web/type/leaflet/pdf/2025-05/17_Sharp%20Island.pdf#page=2)
- 萬宜水庫東壩 [香港地質公園](https://www.geopark.gov.hk/sites/default/files/web/inline-files/Geofolks-Origami-of-HKGP.pdf#page=5)
- 清水灣 [環保署](https://cd.epic.epd.gov.hk/EPICDI/beach/gradingreport/CW1/?lang=zh)

## 授權同鳴謝

程式碼跟 [LICENSE](LICENSE)，角色、故事同圖像跟 [LICENSE-CONTENT](LICENSE-CONTENT.md)。成品內含 [three.js](https://threejs.org)（MIT）。引擎底子改自前作《塘鵝的未來街之旅》。

單車型號同地標名只作描述用，同有關品牌、機構冇關係，亦冇用佢哋嘅標誌。

## 開放共創

歡迎 fork 同 submit PR：新地區、新角色、新單車、新故事都得。規矩見 [CONTRIBUTING.md](CONTRIBUTING.md)。
