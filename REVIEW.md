# 第一期驗收報告（Giselle，2026-12-13，commit 029eced）

結論：**有條件唔合格，要修一輪**。
美術方向、角色身份、六車差異、三區氛圍過關；
翼扶把同腳踏接觸係系統性問題，未過 ACCEPTANCE.md。

## 過關部分，唔好改壞

- 四角色靠配件同標誌色分得出；阿塘長扁橙嘴、喉囊、S 頸齊全
- 六款車造型差異讀得出，Moulton 桁架、Brompton 弧樑最明確
- 霓虹招牌、石板街、星光大道黃昏、夜晚濕地反光有香港味
- 開始畫面三區四角色六車一眼睇晒；桌面 HUD 無遮主角
- 規格文件冇改；README 誠實列限制；截圖降至 1600×900 護 IP

## 必須修（按優先次序）

1. **雙腳各自踩踏**
   幾乎每張側面圖得一隻腳踩啱：另一隻搭上管、疊埋同一隻踏
   （山地車最明顯）、踩車架樑、或垂到近地面。
   程式量度誤差 0 同截圖所見唔一致，請以截圖為準覆核：
   遠側腳係咪真係喺遠側踏板上面，定係俾近側遮住咗睇唔清？
   截圖要揀雙腳接觸都睇得清嘅一格，唔好靠遮擋蒙混。

2. **翼尖落實握把**
   多數翼摺喺身側、張開浮空，或俾蝴蝶白鴿遮住接觸位。
   小輪車把手細到近乎唔見，翼離把手最遠（Brompton、Birdy）。
   要求：每款車把手畫得出，翼尖飛羽包住把手，
   截圖接觸位唔好俾蝴蝶遮。

3. **截圖素材缺陷**
   四張圖有滑鼠游標（phone-landscape、phone-ride、
   phone-start、start-desktop），重拍清走。
   萬佛塔左右兩塊紅屋頂浮空無牆無柱，補返結構或刪走。
   鐘樓、摩天輪、車公廟頂部俾畫面裁走，截圖構圖留返頂。

4. **手機直向知識卡**
   phone-ride 知識卡闊到遮廟頂、主角縮到好細、路面留白多。
   縮細知識卡，主角放大。

## 順手可做

- 油尖旺主圖改黃昏入夜光線，霓虹夜色先成立
- 望夫石母子輪廓、扶梯梯級、IFC 式高樓顏色加深
- 小鷗相機本體畫清楚；塘叔車籃位置唔好夾喺腳同車架之間
- 正面鏡頭阿塘嘴縮短似鵝，頭轉側少少保住塘鵝感

## 交付

修正後重拍受影響截圖，push main，回報新 SHA，
逐項講明四點改咗咩。等 Giselle 再驗收，
未批准前唔好開 GitHub Pages 公開發佈。

---

# Johnson 修改意見（2026-12-13，Giselle 整理）

1. 上面瑕疵照修，唔重覆。
2. **BGM 兩首 + 用戶歌單**
   - 第一首：移植 GPT-6.3 Astra 海岸版嘅合成音樂思路
     （seaSong，Web Audio 即時合成，唔使用原檔音訊；
     旋律要重新編排配合三區氛圍，唔好直接抄 code 以外嘅嘢）。
   - 第二首：原創曲，曲風參考王菲《季候風》嘅夢幻流行、
     季節風意象，但旋律必須原創，唔可以複製原曲旋律或歌詞
     （版權）。用 Web Audio 合成：柔和電鋼琴、合成弦樂、
     輕鼓機、風聲底噪。
   - 用戶歌單：畀用戶貼自己 YouTube 播放清單連結，
     以 YouTube iframe embed 播放（唔可以控制 YouTube Music
     App 本身，亦唔可以繞過登入/廣告）。介面提供貼連結欄位，
     記住上次連結（localStorage）。
   - BGM 選擇器：海岸合成曲／季候風式原創曲／我的 YouTube 歌單／靜音，
     預設靜音，用戶撳先播（瀏覽器自動播放限制）。
3. **音效 toggle**
   風聲、踏板聲、單車鏈聲各自 on/off，Web Audio 合成：
   風聲跟車速、踏板聲跟 cadence、鏈聲跟踩踏節奏。
   同 BGM 分開控制，預設關。
4. **背景精緻度**
   Johnson 覺得背景粗糙，唔及前作《未來街之旅》
   （註：前作係 Claude Code Three.js 生成，唔係 Blender 渲染；
   精緻感來自光影、倒影、霧、景深同材質層次）。
   要求：加返前作級數嘅夕陽光影、地面反光、霧氣、
   建築窗光、招牌發光、遠景天際線層次，
   但保留香港地標可辨認度同 60fps。

## Johnson 新增想法（2026-12-13，同一輪改）

6. **多語種介面**
   繁體中文、簡體中文、日文、英文、德文五種，
   開始畫面可切換，介面、HUD、知識卡、故事標題全部翻譯。
   招牌字保留香港原味唔譯。預設跟瀏覽器語言，
   用戶揀咗就記住（見第 9 點）。

7. **加兩款車（Johnson 本人嘅車）**
   - Strida 式：A 字摺疊架、皮帶傳動、16 吋輪，
     三角形剪影要一眼認到。
   - Pacific Reach 式：20 吋輪、後避震、摺疊架，
     架型同 Birdy 式要分得出。
   唔用真 logo；新車一樣要翼扶把、腳踏貼實，
   截圖每款一張。

8. **調色 palette**
   用戶可以調色：車架色、角色配件色（帽、頸巾、頭巾）、
   場景色調（朝早／黃昏／夜晚濾鏡）；
   提供預設 palette 幾套畀用戶揀，亦可自訂顏色，
   可以複製 palette 代碼分享畀朋友（copy palette）。
   調色即時預覽，唔好影響角色身份識別色太過份時要提示。

9. **Save preference**
   用戶選擇全部記住，唔使次次重調：語言、區、角色、車款、
   調色 palette、BGM 選擇同 YouTube 歌單連結、
   音效 toggle、鏡頭、速度。存 localStorage，
   提供「重設偏好」按鈕。唔好上傳用戶資料去任何伺服器。

10. **新配角 George**
    加入 GPT-6.3 Astra 海岸版嗰隻塘鵝做阿塘朋友，
    名 George（Johnson 2026-12-13 確認拼法）。
    造型跟附件 Pelican_gpt_6.3_astra_grace_edit.html：
    紅帽紅頸巾海岸風，同阿塘要分得出
    （建議 George 戴太陽眼鏡或揹小背囊，標誌色用海藍）。
    做 NPC 同行或可選角色均可，截圖一張證明分得出。
    參考檔已入 repo references/george-reference.html（Johnson 批准公開）。

11. **復古車**
    加入附件海岸版嗰台復古單車做可選車款：
    彎把、皮座、藤籃、奶油色車架嗰種復古城市車。
    一樣翼扶把、腳踏貼實，截圖一張。

12. **i18n 架構（Johnson 2026-12-13 補充）**
    五語唔好 hardcode 喺邏輯入面，要做真正 i18n：
    - 語言檔分開（locales/zh-Hant、zh-Hans、ja、en、de），
      介面文字用 key 引用，新增語言唔使改邏輯
    - fallback：缺翻譯自動用繁體或英文，唔好出 key 名
    - 語言偵測：URL 參數 ?lang= 優先，其次 localStorage，
      其次瀏覽器語言
    - html lang 屬性跟住切換；數字日期用 Intl 格式化
    - 將來加韓文、法文、阿拉伯文（RTL）要預留空間，
      介面唔好假設文字長度同方向
    - 社群可以 PR 新語言檔，CONTRIBUTING 要寫明方法

---

# 再驗收（2026-12-13，commit 56de520）

結論：有條件合格。8/9 車接觸位過、五語 i18n 架構成立、
George 入列、背景精緻度提升、冇游標、廟頂冇真浮空。

必須修：
- Strida 遠側腳冇落踏板（contact-grips-feet 證據圖），
  修好重拍 07-strida 同 contact 圖。

建議修：
- Pacific Reach 後避震同車架接合突出啲，辨識度最弱。
- George 單獨出現易同阿塘混，太陽眼鏡側面要更明顯。
- 背景貼頂裁切（鐘樓尖頂、霓虹招牌頂字）同
  右邊緣截斷屋簷似浮空；巴士的士離地感。
- 手機直幅知識卡偏大，遮車身下半。

---

# 新需求（2026-12-14）：「關於」頁 — 作者 M.J / Greate / 項目目的 / Simon 致敬

Johnson 指示：遊戲加「關於」頁（開始畫面入口，六語 i18n，手機可捲動閱讀），
內容如下，照用唔好改寫事實；其他語言翻譯，Simon 引文保留英文原文加譯文。
完成後 build、push main、部署 pelicanride.hk，回報 SHA 等 Giselle 驗收。

## 繁體中文版

關於作者 M.J

M.J（Johnson Tam）是 Greate (HK) Limited 的 AI IoT Solutions 副總裁，
從事資訊科技逾三十年，近年專注 Agentic AI 與量化交易研究教學。

《塘鵝環遊香港》是一個由人主導、多個 AI 協作生成的網上遊戲，目的有四：
推廣香港旅遊，讓世界各地的人以六種語言踩單車遊覽香港地標；
推廣單車運動，鼓勵以單車的速度慢慢認識一座城市；
推廣 AI 的應用，展示多個 AI 代理分工協作、由人指揮的創作方式；
以及作為 AI 對物理世界推理能力的持續跟進——一隻塘鵝踩單車，
腳踏、翼扶把、重心與平衡，正是檢驗 AI 是否真正理解物理世界的試金石。

本項目向 Simon Willison 致敬。他在 2025 年 6 月的文章
《The last six months in LLMs, illustrated by pelicans on bicycles》中寫道：
「Everyone needs their own benchmark. So I've been increasingly leaning on my own,
which started as a joke but is beginning to show itself to actually be a little bit useful!」
（每個人都需要自己的基準。我越來越倚重我自己的那個——它始於一個玩笑，
卻開始顯得真的有點用！）

他又說：「pelicans can't ride bicycles. They're the wrong shape!」
（塘鵝根本踩不了單車，牠們的身形不對！）正因如此，
一隻塘鵝能否踩得穩一輛單車，成了檢驗 AI 是否理解物理世界的絕佳試題。
我們把他的玩笑認真做下去：讓塘鵝踩上香港、巴黎與台南的街頭。

出處：https://simonwillison.net/2025/Jun/6/six-months-in-llms/

## English version

About the Author, M.J

M.J (Johnson Tam) is Vice President of AI IoT Solutions at Greate (HK) Limited,
with over thirty years in information technology, now focused on Agentic AI and
quantitative trading research and teaching.

Pelican Round Hong Kong is a human-directed, multi-AI collaborative web game
with four aims: to promote Hong Kong tourism, inviting players worldwide to cycle
past Hong Kong landmarks in six languages; to promote cycling, and the slower way
of knowing a city that comes with it; to promote the application of AI, showing how
multiple AI agents can create together under human direction; and to serve as an
ongoing follow-up on AI's ability to reason about the physical world — a pelican on
a bicycle, its pedals, wingtips on the handlebars, weight and balance, is a true
test of whether AI understands physics.

This project pays tribute to Simon Willison. In his June 2025 post
"The last six months in LLMs, illustrated by pelicans on bicycles", he wrote:
"Everyone needs their own benchmark. So I've been increasingly leaning on my own,
which started as a joke but is beginning to show itself to actually be a little bit useful!"

As he put it, "pelicans can't ride bicycles. They're the wrong shape!"
That is exactly why a pelican on a bicycle makes such a good test of whether AI
understands the physical world. We took his joke seriously, and put the pelican
on the streets of Hong Kong, Paris and Tainan.

Source: https://simonwillison.net/2025/Jun/6/six-months-in-llms/

### 補充（2026-12-14）：Philippe 獻詞

關於頁加獻詞一段（六語翻譯，名字用簡寫，唔好出全名）：

繁中：特別鳴謝 Philippe M. de R.——法文版、巴黎與台南兩個特別篇，
是受他啟發而作：巴黎是他的家鄉，台南是他太太的故鄉。
這份禮物，送給他的女兒，祝她們節日快樂。

English: Special thanks to Philippe M. de R., whose inspiration gave us
the French edition and the Paris and Tainan special chapters: Paris, his home,
and Tainan, his wife's hometown. This gift is for his daughter —
joyeuses fêtes to them all.

### 補充二（2026-12-14）：大阪特別篇 + Audrey 獻詞

Johnson 指示：加大阪特別篇（日文版已有，知識卡日文優先），
送俾喺大阪升學嘅女兒 Audrey。連同關於頁一齊做、部署。

大阪打卡建議（CC 可微調順序）：
道頓堀固力果招牌 → 心齋橋 → 黑門市場 → 通天閣（新世界）→ 大阪城（黃昏收尾）。
氛圍：霓虹運河、章魚燒攤、商店街拱廊，同油尖旺夜景區分（運河倒影+招牌密度）。

獻詞（關於頁，六語翻譯）：
繁中：大阪特別篇與日文版，送給正在大阪升學的女兒 Audrey。
願妳在異鄉的每條街道，都踩得穩、看得遠。
English: The Osaka special chapter and the Japanese edition are for my
daughter Audrey, now studying in Osaka. May every street in your new city
feel steady under your wheels, and may you always see far ahead.

### 獻詞四語定稿（2026-12-14，照用）

Philippe 獻詞：
- 繁中：特別鳴謝 Philippe M. de R.——法文版、巴黎與台南兩個特別篇，是受他啟發而作：巴黎是他的家鄉，台南是他太太的故鄉。這份禮物，送給他的女兒，祝她們節日快樂。
- English: Special thanks to Philippe M. de R., whose inspiration gave us the French edition and the Paris and Tainan special chapters: Paris, his home, and Tainan, his wife's hometown. This gift is for his daughter — joyeuses fêtes to them all.
- 日本語：Philippe M. de R. さんに特別な感謝を。フランス語版と、パリ・台南の特別編は、彼に触発されて生まれました。パリは彼の故郷、台南は奥様の故郷です。この贈り物は彼の娘さんへ。皆さま、よい祝日を。
- Français : Un merci tout particulier à Philippe M. de R., qui a inspiré l'édition française et les chapitres spéciaux de Paris et de Tainan : Paris, sa ville, et Tainan, la ville natale de son épouse. Ce cadeau est pour sa fille — joyeuses fêtes à toutes.

Audrey 獻詞：
- 繁中：大阪特別篇與日文版，送給正在大阪升學的女兒 Audrey。願妳在異鄉的每條街道，都踩得穩、看得遠。
- English: The Osaka special chapter and the Japanese edition are for my daughter Audrey, now studying in Osaka. May every street in your new city feel steady under your wheels, and may you always see far ahead.
- 日本語：大阪の特別編と日本語版は、大阪で学ぶ娘 Audrey へ。異国のどの道でも、しっかりと漕ぎ、遠くまで見渡せますように。
- Français : Le chapitre spécial d'Osaka et l'édition japonaise sont pour ma fille Audrey, qui étudie à Osaka. Que chaque rue de ta nouvelle ville soit sûre sous tes roues, et que ton regard porte toujours loin.

### 待辦（2026-12-15）：關於正文補大阪
關於頁正文「香港、巴黎與台南」下次更新改為「香港、巴黎、台南與大阪」（六語同步）。

---

# 新需求（2026-12-23）：大嶼山大澳特別篇（Claude Opus 5.6 生成）

Johnson 指示：用 Claude Opus 5.6 最新模型同 3D render 能力，
生成大嶼山大澳 Pelican on Bicycle 場景，加入現有遊戲做第七區。
呢一集同時係新模型能力測試：畫面質素要比上一集再上一級，
但唔可以犧牲流暢度同既有六區。

## 場景設計
- 路線（打卡 5 個）：永安街 → 石仔埗街棚屋群 → 新基橋 →
  大澳文物酒店（舊大澳警署）→ 楊侯古廟 → 鹽田／紅樹林日落收尾
  （CC 可微調順序，總數 5–6 個）
- 氛圍：黃昏金光（唔係深夜藍，吸取巴黎／台南教訓），
  潮退泥灘、棚屋木柱倒影、漁船輕晃、白鷺飛過、
  中華白海豚喺遠處躍出水面（細節，唔好搶主角）
- 生活痕跡：蝦醬缸、鹹魚晾曬、街市攤檔、單車停泊、
  棚屋晾衫、天台鐵皮反光；招牌保留香港原味，
  唔好用真商標
- 3D render 重點：水面／泥灘反光、棚屋木柱入水嘅接觸陰影、
  遠山（鳳凰山方向）層次、黃昏冷暖光對比；
  正常遊玩鏡頭就要成立，唔好只係 showcase 圖靚

## 功能要求
- 第七區入選單，知識卡六語齊全，資料附來源核實
- 唔好破壞現有六區、五角色、九款車、六語、關於頁、獻詞
- 順手做埋待辦：關於正文「香港、巴黎與台南」改為
  「香港、巴黎、台南、大阪與大澳」（六語同步）
- 腳踏／翼扶把跟已驗收標準：5 角色 × 9 車喺大澳
  逐個截圖自審全身＋腳踏＋把手近鏡
- 自動品質約 60fps；手機直橫版面正常，知識卡唔遮主角

## 交付方式
- 開 branch + PR，唔好直接 push main，唔好先部署
- PR 附：大澳同機位截圖（黃昏光線證據）、效能數據、
  知識卡來源、未驗證清單
- 等 Giselle 獨立驗收、Johnson 批准，先合併同部署
  pelicanride.hk + GitHub Pages

### 追加（2026-12-23，Johnson 批准前要求）：Change Log + 場景模型署名
Johnson 評大澳 PR #3「90% 冇問題」，合併前加兩樣嘢，
目的：項目行幾年，觀眾可以睇到 AI 模型發展歷程，
同唔同版本生成畫面細緻程度嘅變化。

1. Change Log（更新日誌）
- 遊戲內加入口（開始畫面或關於頁內，CC 揀唔擠嘅位），
  六語，手機可捲動
- 由第一期開始逐版記錄：日期、版本／新增地區、
  生成模型（如有記錄）、主要變化
- 已知記錄（唔好作）：第一期三區 2026-12-13（Claude Code，
  型號未記錄）；雨後油尖旺 PR #1 2026-12-13（GPT-6.3 Astra
  美術方向 + Claude Code）；巴黎／台南／法文 PR #2
  2026-12-14（Claude Code，型號未記錄）；大阪／關於頁／獻詞
  2026-12-15（Claude Code，型號未記錄）；大澳 PR #3
  2026-12-23（Claude Opus 5.6）
- 型號未記錄就寫「未記錄」，唔好估、唔好補作

2. 場景模型署名
- 每個場景右下角細字顯示生成模型，
  例如大澳：「Claude Opus 5.6 生成」
- 細、半透明、唔遮打卡／控制／知識卡，手機都唔擠
- 六語標籤（模型名不譯）；舊場景照上面已知記錄標，
  型號未記錄就標「Claude Code 生成」，
  雨後油尖旺標 GPT-6.3 Astra 美術 + Claude Code

做完更新 PR #3，附截圖（大澳右下角署名 + Change Log 頁），
等 Giselle 驗收、Johnson 批准先合併部署。

### 更正（2026-12-23 Johnson 親口確認）：模型署名資料
- George 角色同香港油尖旺（雨後油尖旺）係 OpenAI GPT-6.3 Astra 生成
- 其餘舊版本全部係 Claude Opus 5.5 生成
  （第一期、巴黎／台南、大阪／關於頁等，唔再寫「型號未記錄」）
- 2026-12-23 大澳先係 Claude Opus 5.6（當日先有 Opus 5.6）
Change Log 同場景右下角署名照呢個更正更新。

---

# 大工程（2026-12-26 Johnson 指示）：補齊香港十八區
趁週末同除夕元旦假期，讓 Claude Opus 5.6 將香港餘下地區整埋。
現有香港四區：中西區、油尖旺、沙田、離島（大澳）。
餘下十四區，分四批，每批一個 PR，Giselle 驗收、Johnson 批准先合併部署。
唔好一口氣十四區一個 PR，驗收唔到邊區出事。

## 分批同地標（每區打卡 5 個，知識卡六語附來源）
- A 批（12-26 週六，港島補完）：灣仔（會展金紫荊、利東街、藍屋、
  跑馬地電車、灣仔碼頭）、東區（太古坊、筲箕灣電車總站、鯉魚門燈塔遠景、
  西灣河海濱、柴灣工廈）、南區（海洋公園纜車遠景、淺水灣、
  香港仔避風塘、鴨脷洲橋、赤柱大街）
- B 批（12-27 週日，九龍補完）：深水埗（鴨寮街、嘉頓山、美荷樓、
  長沙灣工廈、深水埗碼頭）、九龍城（寨城公園、啟德郵輪碼頭、
  宋皇臺、九龍城街市、土瓜灣海濱）、黃大仙（黃大仙祠、獅子山背景、
  慈雲山、鑽石山荷里活廣場外圍街景、彩虹邨）、
  觀塘（海濱長廊、工廈群、牛頭角下邨、觀塘碼頭、翠屏河）
- C 批（12-31 除夕，新界西）：荃灣（海濱、汀九橋遠景、三棟屋、
  荃灣街市、大帽山遠景）、葵青（青馬大橋、貨櫃碼頭吊機、
  葵涌廣場外圍、青衣海濱、醉酒灣）、屯門（屯門河、輕鐵、
  黃金海岸、青山寺遠景、屯門碼頭）、元朗（大馬路輕鐵、
  屏山文物徑、流浮山日落、元朗街市、南生圍）
- D 批（2027-01-01 元旦，新界東＋收官）：北區（粉嶺圍、
  沙頭角中英街遠景、鹿頸、上水街市、梧桐河）、
  大埔（海濱公園、林村許願樹、慈山寺大佛遠景、大埔墟街市、
  吐露港）、西貢（海濱、萬宜水庫六角柱、橋咀島遠景、
  西貢街市、清水灣）；收官：十八區完成徽章／結局畫面、
  更新日誌十八區完成條目

## 每區規格（跟大澳標準）
- 獨立光線／氛圍，唔好十四區同一隻色；地標神似、招牌虛構唔用真商標
- 右下角署名「Claude Opus 5.6 生成」；更新日誌逐批加條目
- 腳踏／翼扶把、知識卡唔遮主角、手機直橫、六語齊全
- 自動品質約 60fps；舊區逐格比對無變（隨機物件除外）
- 選單要容納 21 個地區（十八區＋巴黎台南大阪）：
  A 批就要先改好分組／捲動選單，唔好等最後先爆
- 每批 PR 附每區截圖、效能、測試結果、未驗證清單；
  唔好直接 push main，唔好先部署

## A 批修正（2026-12-26 Johnson 決定）
- 灣仔金紫荊廣場場景**移除國旗同區旗**，唔好搞敏感題材；
  旗杆可以留空或者成組移走，唔好換其他旗代替。
  知識卡文字如提及升旗，改到唔提旗或者只講廣場本身，六語同步。
- 順手修：大澳卡副題同分組一致（放「新界離島」就唔好再寫「特別篇」，
  或者講明點解；Johnson 未定，CC 揀一致嗰邊，PR 講明）。
- 改完更新 PR #5，附灣仔新截圖，測試照跑，唔好合併部署，
  等 Giselle 核實截圖先。

## 地圖選區彈窗（2026-12-26 Johnson 提議）
十八區用現有卡帶較難揀，加一個彈窗：簡化版香港地圖，用戶撳區入去玩。
- 入口：地區選單加「地圖揀區」掣；卡帶保留，兩種揀法並存
- 地圖：程式畫簡化 SVG／canvas 多邊形，大致地理位置啱
  （港島南、九龍中、新界北、離島西），唔追求測量準確，
  標明「簡化地圖，唔係官方界線」；唔用國旗區旗，唔用官方地圖素材
- 十八區逐區可撳，區名標籤六語；hover／撳落高亮，
  顯示區名＋一句氛圍副題＋打卡進度（例如 3/5）
- 未完成地區灰色＋「即將推出」，撳唔入；已完成彩色
- 特別篇（巴黎／台南／大阪）唔喺香港地圖入面，
  彈窗底部另設一列細掣
- 手機直橫都撳得準（細區如油尖旺／灣仔放大熱區或者引線標籤），
  鍵盤 Tab＋Enter、Esc 關閉；開彈窗唔好重置騎行狀態
- 時機：A 批合併之後、獨立 PR 做，唔好塞入 A 批拖慢；
  B／C／D 批每加一區，地圖自動著色（數據驅動，唔好逐區改碼）
