# Tasks: React 改版

- Input：[spec.md](spec.md)、[plan.md](plan.md)

所有任務共同的邊界：不改 `sanin27-` 鍵值與格式、不改行程內容、不刪測試或放寬斷言；可重複使用的 UI 放 `src/controls`，章節沿用 `src/views/shares` 的模板。完成任何任務前，`npm run build`、`npm run lint` 與既有測試都須通過。

## 共用基礎

- [x] T001 [共用] 建立測試工具與舊版基準：Vitest、Playwright 與 `tests/fixtures/`
  - 狀態：Done
  - 需求：FR-001
  - 範圍：`package.json`、`package-lock.json`、`vite.config.ts`、`playwright.config.ts`、`tsconfig*.json`、`tests/`、`AGENTS.md` 命令表；`backup.html` 移入 `tests/fixtures/`，內容不得改動
  - 依賴：無
  - 驗收：`npm test` 與 `npm run e2e` 各有一項範例測試通過；`tests/fixtures/` 的舊版頁面與 Git f4fcf1a 的 `index.html` 內容相同；故意改錯預期值時測試會失敗
  - 驗證：Passed
  - 證據：commit=c6bed02225c7105b7a9d9033e7a1bb384d5067b6；command=npm run build；exit=0；time=2026-12-25T14:29:41+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=c6bed02225c7105b7a9d9033e7a1bb384d5067b6；command=npm run lint；exit=0；time=2026-12-25T14:29:41+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=c6bed02225c7105b7a9d9033e7a1bb384d5067b6；command=npm test；exit=0；time=2026-12-25T14:29:41+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=1 項通過
  - 證據：commit=c6bed02225c7105b7a9d9033e7a1bb384d5067b6；command=npm run e2e；exit=0；time=2026-12-25T14:29:41+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=2 項通過
  - 未解與下一步：提交前另以錯誤預期值試跑，單元與瀏覽器測試都如預期失敗；舊版頁面檔名為 `legacy-v5.2.html`

- [x] T002 [共用] 由舊版頁面實際執行，產生預期結果檔 `tests/fixtures/legacy-expected.json`
  - 狀態：Done
  - 需求：FR-004、FR-006、FR-007、FR-009、FR-010、FR-012
  - 範圍：`tests/`；不改舊版頁面
  - 依賴：T001
  - 驗收：`npm run e2e -- -g legacy-baseline` 重新產生的結果與檔案一致；含 12 種預算組合、37 個準備項目與各篩選結果、5 個搜尋詞筆數、11 種求助情境、15 種食材
  - 驗證：Passed
  - 證據：commit=c8910515c14f7a6bd5045ce8df8ce1a831b3a853；command=npm run build；exit=0；time=2026-12-25T14:32:06+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=c8910515c14f7a6bd5045ce8df8ce1a831b3a853；command=npm run lint；exit=0；time=2026-12-25T14:32:06+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=c8910515c14f7a6bd5045ce8df8ce1a831b3a853；command=npm test；exit=0；time=2026-12-25T14:32:06+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=1 項通過
  - 證據：commit=c8910515c14f7a6bd5045ce8df8ce1a831b3a853；command=npm run e2e -- -g legacy-baseline；exit=0；time=2026-12-25T14:32:06+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=1 項通過
  - 證據：commit=c8910515c14f7a6bd5045ce8df8ce1a831b3a853；command=npm run e2e；exit=0；time=2026-12-25T14:32:06+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=3 項通過
  - 未解與下一步：提交前竄改一筆總額，測試如預期失敗。`budget.resets` 的 B 路線是舊版錯誤（購物 10,000、總額 51,827），新版應依 FR-008 為 11,000、52,827

- [x] T003 [共用] 本機儲存：`src/services/storage.ts`
  - 狀態：Done
  - 需求：FR-019、FR-020
  - 範圍：`src/services/`、`tests/unit/`；鍵值名稱與格式不得改變
  - 依賴：T001
  - 驗收：`npm test -- -t FR-019`：能讀出舊版寫入的每一類資料；禁止儲存時改用記憶體並回報失敗；不合法的值回到預設。`npm test -- -t FR-020`：程式沒有對外請求
  - 驗證：Passed
  - 證據：commit=0002c636736ed077ae04683a12540bb21aef6121；command=npm run build；exit=0；time=2026-12-25T14:34:14+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=0002c636736ed077ae04683a12540bb21aef6121；command=npm run lint；exit=0；time=2026-12-25T14:34:14+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=0002c636736ed077ae04683a12540bb21aef6121；command=npm test -- -t FR-019；exit=0；time=2026-12-25T14:34:14+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=6 項通過
  - 證據：commit=0002c636736ed077ae04683a12540bb21aef6121；command=npm test -- -t FR-020；exit=0；time=2026-12-25T14:34:14+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=1 項通過
  - 證據：commit=0002c636736ed077ae04683a12540bb21aef6121；command=npm test；exit=0；time=2026-12-25T14:34:14+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=8 項通過
  - 證據：commit=0002c636736ed077ae04683a12540bb21aef6121；command=npm run e2e；exit=0；time=2026-12-25T14:34:14+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=3 項通過
  - 未解與下一步：提交前改動鍵值前綴，測試如預期失敗。寫入失敗時回傳 `false`，由使用的章節顯示提示；整個網站的對外請求於 T027 以瀏覽器檢查

- [x] T004 [共用] 主題：夕照配色變數、淺色／深色／自動、大字模式
  - 狀態：Done
  - 需求：FR-016、FR-021
  - 範圍：`src/index.css`、`src/views/shares/theme/`、`src/main.tsx`、`tests/e2e/`
  - 依賴：T003
  - 驗收：`npm run e2e -- -g theme`：三種設定與大字模式切換後保留；文字對比至少 4.5:1
  - 驗證：Passed
  - 證據：commit=c4beb71ce96e47377b900dc9240f7744d5e704c0；command=npm run build；exit=0；time=2026-12-25T14:37:03+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=c4beb71ce96e47377b900dc9240f7744d5e704c0；command=npm run lint；exit=0；time=2026-12-25T14:37:03+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=c4beb71ce96e47377b900dc9240f7744d5e704c0；command=npm test；exit=0；time=2026-12-25T14:37:03+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=8 項通過
  - 證據：commit=c4beb71ce96e47377b900dc9240f7744d5e704c0；command=npm run e2e -- -g theme；exit=0；time=2026-12-25T14:37:03+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=7 項通過
  - 證據：commit=c4beb71ce96e47377b900dc9240f7744d5e704c0；command=npm run e2e；exit=0；time=2026-12-25T14:37:03+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=10 項通過
  - 未解與下一步：負責人於 2026-12-25 指示先不裝字型，標題字型移到 T031。切換按鈕暫時放在 `src/main.tsx`，T007 移入頁首

- [x] T005 [共用] 共用控制項：按鈕、路線切換、日期列、選單、標籤、表格、進度條、提示訊息
  - 狀態：Done
  - 需求：FR-021
  - 範圍：`src/controls/`、`tests/`、`tsconfig.test.json`；控制項不得讀寫本機儲存
  - 依賴：T004
  - 驗收：`npm run e2e -- -g controls`：每個控制項都能只用鍵盤操作、有報讀名稱、觸控範圍至少 44px；淺色、深色與大字皆無文字截斷
  - 驗證：Passed
  - 證據：commit=89a5695d8d02feff6778767031ba228b0e004115；command=npm run build；exit=0；time=2026-12-25T14:44:46+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=89a5695d8d02feff6778767031ba228b0e004115；command=npm run lint；exit=0；time=2026-12-25T14:44:46+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=89a5695d8d02feff6778767031ba228b0e004115；command=npm test；exit=0；time=2026-12-25T14:44:46+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=8 項通過
  - 證據：commit=89a5695d8d02feff6778767031ba228b0e004115；command=npm run e2e -- -g controls；exit=0；time=2026-12-25T14:44:46+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=16 項通過
  - 證據：commit=89a5695d8d02feff6778767031ba228b0e004115；command=npm run e2e；exit=0；time=2026-12-25T14:44:46+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=26 項通過
  - 未解與下一步：尚未以報讀軟體實測。`ThemeSwitch` 的按鈕於 T007 改用 `IconButton`

- [x] T006 [共用] 場景插畫元件：海面、日月與章節主題圖
  - 狀態：Done
  - 需求：FR-021
  - 範圍：`src/controls/Scene/`、`tests/`、`playwright.config.ts`
  - 依賴：T004
  - 驗收：`npm run e2e -- -g scene`：淺色與深色畫面符合設計稿；插畫不被報讀，寬度 320 至 1440px 不變形
  - 驗證：Passed
  - 證據：commit=907854bbc8e52e176976daf8cb6d9218a12bb899；command=npm run build；exit=0；time=2026-12-25T14:50:35+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=907854bbc8e52e176976daf8cb6d9218a12bb899；command=npm run lint；exit=0；time=2026-12-25T14:50:35+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=907854bbc8e52e176976daf8cb6d9218a12bb899；command=npm test；exit=0；time=2026-12-25T14:50:35+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=8 項通過
  - 證據：commit=907854bbc8e52e176976daf8cb6d9218a12bb899；command=npm run e2e -- -g scene；exit=0；time=2026-12-25T14:50:35+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=5 項通過；另以截圖對照設計稿
  - 證據：commit=907854bbc8e52e176976daf8cb6d9218a12bb899；command=npm run e2e；exit=0；time=2026-12-25T14:50:35+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=31 項通過
  - 未解與下一步：43f28cb 的全部瀏覽器測試曾因測試頁同時建置而失敗，已於 907854b 修正。與設計稿的差異：船上燈籠改為橘紅色，1024px 以上才用寬版頁首；負責人於 T028 確認畫面。各章使用的主題圖於搬移時指定

- [x] T007 [共用] 基底模板 `PageTemplate`、`ChapterTemplate` 與三種章節導覽
  - 狀態：Done
  - 需求：FR-002
  - 範圍：`src/views/shares/`、`src/App.tsx`、`src/main.tsx`、`src/index.css`、`src/data/chapters.ts`、`src/controls/Icon/`、`src/controls/Scene/`、`tests/e2e/`、`index.html`；移除範本檔 `App.css`、`src/assets/`、`public/icons.svg`
  - 依賴：T005、T006
  - 驗收：`npm run e2e -- -g FR-002`：以 22 個空章節測試，舊版每個 `#` 網址、快速列、選單與下拉選單都到達正確章節；手機與桌面版面正確
  - 驗證：Passed
  - 證據：commit=91ad194114dd42233155df0f7af4ec50098ae512；command=npm run build；exit=0；time=2026-12-25T14:56:31+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=91ad194114dd42233155df0f7af4ec50098ae512；command=npm run lint；exit=0；time=2026-12-25T14:56:31+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=91ad194114dd42233155df0f7af4ec50098ae512；command=npm test；exit=0；time=2026-12-25T14:56:31+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=8 項通過
  - 證據：commit=91ad194114dd42233155df0f7af4ec50098ae512；command=npm run e2e -- -g FR-002；exit=0；time=2026-12-25T14:56:31+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=29 項通過
  - 證據：commit=91ad194114dd42233155df0f7af4ec50098ae512；command=npm run e2e；exit=0；time=2026-12-25T14:56:31+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=60 項通過
  - 未解與下一步：快速列依設計稿為章節、加油、清單、預算、日語，桌面改用側欄；下拉選單在設計稿沒有位置，放在內容最上方。段落網址暫放在各章空白處，搬移內容時移到實際段落。頁首其餘文字與日期列由 T008 處理。`public/favicon.svg` 已不使用，未刪除

- [x] T031 [共用] 標題字型：只打包標題用到的字
  - 狀態：Done
  - 需求：FR-021
  - 範圍：`src/views/shares/theme/`、`src/controls/RouteMap/`、`src/views/chapters/`、`package.json`、`tools/`、`tests/e2e/`、`public/`、`README.md`
  - 依賴：T004、T022、T024
  - 驗收：`npm run e2e -- -g title-font`：所有標題都有對應字形；字型檔只包含標題用到的字，並記錄檔案大小；離線時正常顯示
  - 驗證：Passed
  - 證據：commit=6dabfe5603a54b3dde4e7f5c9cb13e6a1aefb24d；command=npm run build；exit=0；time=2026-12-26T22:47:34+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=成功
  - 證據：commit=6dabfe5603a54b3dde4e7f5c9cb13e6a1aefb24d；command=npm run lint；exit=0；time=2026-12-26T22:47:34+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=6dabfe5603a54b3dde4e7f5c9cb13e6a1aefb24d；command=npm test；exit=0；time=2026-12-26T22:47:34+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=49 項通過
  - 證據：commit=6dabfe5603a54b3dde4e7f5c9cb13e6a1aefb24d；command=npm run e2e -- -g title-font；exit=0；time=2026-12-26T22:47:34+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=4 項通過
  - 證據：commit=6dabfe5603a54b3dde4e7f5c9cb13e6a1aefb24d；command=npm run e2e；exit=0；time=2026-12-26T22:47:34+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=195 項通過
  - 未解與下一步：負責人於 2026-12-26 同意開始。標題字型共 438 個字、133 KB，其中 125 KB 為一個檔案，其餘小檔建置時併入樣式檔。精簡工具 `subset-font` 2.10.0 只在產生時於專案外執行，不列入依賴。安裝方案核准的 5.3 版，未使用較新的 6.0。修改標題用字後須重新產生，否則測試會失敗。地圖站名與站點清單依設計稿一併改用標題字型

## US1 途中離線查資料

- [x] T008 [US1] 旅遊總覽、每日行程兩章，含 A／B 路線切換
  - 狀態：Done
  - 需求：FR-001、FR-003
  - 範圍：`src/views/`、`src/data/`、`src/controls/`、`src/services/routeMode.ts`、`src/App.tsx`、`tests/e2e/`；移除 `public/favicon.svg`
  - 依賴：T002、T007
  - 驗收：`npm run e2e -- -g "FR-003|content:overview|content:days"`：文字與連結和舊版一致；預設 A，切換後展開對應行程，重新開啟後保留
  - 驗證：Passed
  - 證據：commit=b21e7fe70a2a2eadf426c90bdc9dbb70628502c1；command=npm run build；exit=0；time=2026-12-25T15:04:51+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=b21e7fe70a2a2eadf426c90bdc9dbb70628502c1；command=npm run lint；exit=0；time=2026-12-25T15:04:51+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=b21e7fe70a2a2eadf426c90bdc9dbb70628502c1；command=npm test；exit=0；time=2026-12-25T15:04:51+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=8 項通過
  - 證據：commit=b21e7fe70a2a2eadf426c90bdc9dbb70628502c1；command=npm run e2e -- -g "FR-003|content:overview|content:days"；exit=0；time=2026-12-25T15:04:51+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=6 項通過
  - 證據：commit=b21e7fe70a2a2eadf426c90bdc9dbb70628502c1；command=npm run e2e；exit=0；time=2026-12-25T15:04:51+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=67 項通過
  - 未解與下一步：切換路線時重設預算（FR-007）尚未實作，於預算章節處理。頁首依設計稿改為當日標題與日期列，原頁首文字移到章節之前；A 路線每天的標題（例如「米子到松江」）舊版沒有，由負責人於 T028 確認。站點與導航資料在 `src/data/itinerary.ts`，供路線地圖章節沿用

- [x] T009 [US1] 神社海岸、採購、露營椅休息、美食咖啡四章
  - 狀態：Done
  - 需求：FR-001
  - 範圍：`src/views/`、`src/data/`、`src/controls/`、`src/utils/googleMaps.ts`、`src/App.tsx`、`tests/e2e/`
  - 依賴：T007
  - 驗收：`npm run e2e -- -g "content:(shrines|shopping-area|chairing|gourmet)"`：文字與外部連結和舊版一致，無遺漏
  - 驗證：Passed
  - 證據：commit=2baea2dad2694e099fb22a6ef974ef2c9962c3f7；command=npm run build；exit=0；time=2026-12-25T15:10:26+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=2baea2dad2694e099fb22a6ef974ef2c9962c3f7；command=npm run lint；exit=0；time=2026-12-25T15:10:26+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=2baea2dad2694e099fb22a6ef974ef2c9962c3f7；command=npm test；exit=0；time=2026-12-25T15:10:26+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=8 項通過
  - 證據：commit=2baea2dad2694e099fb22a6ef974ef2c9962c3f7；command=npm run e2e -- -g "content:(shrines|shopping-area|chairing|gourmet)"；exit=0；time=2026-12-25T15:10:26+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=4 項通過
  - 證據：commit=2baea2dad2694e099fb22a6ef974ef2c9962c3f7；command=npm run e2e；exit=0；time=2026-12-25T15:10:26+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=77 項通過
  - 未解與下一步：外部連結一律在新分頁開啟，舊版採購章節的 3 個官方網站原本在同一分頁開啟。比對連結時，網址中的空白寫成 + 或 %20 視為相同。店家營業與公休沿用舊版文字，未重新查核

- [x] T010 [US1] 租車與保險、交通與 ETC、加油與休息站、自助設備四章
  - 狀態：Done
  - 需求：FR-001
  - 範圍：`src/views/`、`src/controls/`、`src/App.tsx`、`tests/e2e/`
  - 依賴：T007
  - 驗收：`npm run e2e -- -g "content:(insurance|road|fuel|machines)"`：文字、表格、外部與電話連結和舊版一致；寬度 320px 時表格不撐破頁面
  - 驗證：Passed
  - 證據：commit=f4b770621b3ddc700ba58fbaa47f1559d4b5f65f；command=npm run build；exit=0；time=2026-12-25T15:15:24+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=f4b770621b3ddc700ba58fbaa47f1559d4b5f65f；command=npm run lint；exit=0；time=2026-12-25T15:15:24+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=f4b770621b3ddc700ba58fbaa47f1559d4b5f65f；command=npm test；exit=0；time=2026-12-25T15:15:24+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=8 項通過
  - 證據：commit=f4b770621b3ddc700ba58fbaa47f1559d4b5f65f；command=npm run e2e -- -g "content:(insurance|road|fuel|machines|layout)"；exit=0；time=2026-12-25T15:15:24+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=10 項通過，含 320px 表格檢查
  - 證據：commit=f4b770621b3ddc700ba58fbaa47f1559d4b5f65f；command=npm run e2e；exit=0；time=2026-12-25T15:15:24+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=81 項通過
  - 未解與下一步：這四章在舊版沒有電話連結；兩間加油站的電話沿用純文字，但設計稿畫成可撥號連結，負責人已於 2026-12-25 決定維持純文字。租車、加油與道路資訊沿用舊版文字，未重新查核

- [x] T011 [US1] App、eSIM、文化禮儀、安心旅遊、出發前速查、官方資訊六章
  - 狀態：Done
  - 需求：FR-001、FR-023
  - 範圍：`src/views/`、`src/data/`、`src/controls/`、`src/App.tsx`、`tests/e2e/`
  - 依賴：T007
  - 驗收：`npm run e2e -- -g "content:(apps|esim|culture|faq|emergency|sources)"`：與舊版一致；手機平台篩選可用；使用說明改為加入主畫面，章節數為 22
  - 驗證：Passed
  - 證據：commit=dd3d0f3e44854b23aa266ccadf762688689dd0c5；command=npm run build；exit=0；time=2026-12-25T15:19:15+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=dd3d0f3e44854b23aa266ccadf762688689dd0c5；command=npm run lint；exit=0；time=2026-12-25T15:19:15+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=dd3d0f3e44854b23aa266ccadf762688689dd0c5；command=npm test；exit=0；time=2026-12-25T15:19:15+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=8 項通過
  - 證據：commit=dd3d0f3e44854b23aa266ccadf762688689dd0c5；command=npm run e2e -- -g "content:(apps|esim|culture|faq|emergency|sources)"；exit=0；time=2026-12-25T15:19:15+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=8 項通過
  - 證據：commit=dd3d0f3e44854b23aa266ccadf762688689dd0c5；command=npm run e2e；exit=0；time=2026-12-25T15:19:15+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=89 項通過
  - 未解與下一步：除官方資訊的使用說明外，App 章節最後一句也提到下載 HTML 檔，一併改為連線開啟一次後可離線使用；兩處新文字列在 `tests/e2e/content.spec.ts` 的 `CHANGES`，由負責人於 T028 確認。`README.txt` 仍寫可下載單一 HTML，發布前須更新。各項資訊沿用舊版文字，未重新查核

- [x] T012 [US1] 核心離線快取：與地圖快取分開
  - 狀態：Done
  - 需求：FR-017、FR-018
  - 範圍：`sw.js`、`vite.config.ts`、`src/services/offline.ts`、`src/main.tsx`、`public/manifest.webmanifest`、`tests/`
  - 依賴：T008、T009、T010、T011
  - 驗收：`npm run e2e -- -g "FR-017|FR-018"`：子路徑載入正常；斷網後可重新開啟；由舊版快取更新後連線開啟即為新版；某檔下載失敗時舊快取仍可用
  - 驗證：Passed
  - 證據：commit=52bf7e8a510084625f77d729ba2dc4b4add122a8；command=npm run build；exit=0；time=2026-12-25T15:25:51+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=52bf7e8a510084625f77d729ba2dc4b4add122a8；command=npm run lint；exit=0；time=2026-12-25T15:25:51+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=52bf7e8a510084625f77d729ba2dc4b4add122a8；command=npm test；exit=0；time=2026-12-25T15:25:51+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=8 項通過
  - 證據：commit=52bf7e8a510084625f77d729ba2dc4b4add122a8；command=npm run e2e -- -g "FR-017|FR-018"；exit=0；time=2026-12-25T15:25:51+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=7 項通過
  - 證據：commit=52bf7e8a510084625f77d729ba2dc4b4add122a8；command=npm run e2e；exit=0；time=2026-12-25T15:25:51+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=96 項通過
  - 未解與下一步：網路超過 4 秒沒有回應時先顯示已下載的內容，因此訊號很弱時可能看到前一版。從 V5.2 更新的那一次，開著的頁面會自動重新載入一次。地圖快取於 T026 處理，須使用 `sanin-guide-` 以外的前綴，地圖資料放在 `map/`。尚未在 GitHub Pages、Android 與 iOS 實機測試

## US3 緊急時向當地人求助

- [x] T013 [US3] 全螢幕展示卡：複製、朗讀與日文斷行
  - 狀態：Done
  - 需求：FR-013
  - 範圍：`src/controls/DisplayCard/`、`src/services/speech.ts`、`src/services/clipboard.ts`、`src/utils/japanese.ts`、`src/views/shares/theme/theme.css`、`package.json`、`tests/`
  - 依賴：T005
  - 驗收：`npm run e2e -- -g FR-013`：可全螢幕、複製、朗讀；不支援時顯示替代方式；Esc 可關閉且焦點回到原按鈕；大字模式不截斷
  - 驗證：Passed
  - 證據：commit=b10842323bca2b0e5972bd9b684d5aa87fe53821；command=npm run build；exit=0；time=2026-12-25T15:41:34+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=b10842323bca2b0e5972bd9b684d5aa87fe53821；command=npm run lint；exit=0；time=2026-12-25T15:41:34+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=b10842323bca2b0e5972bd9b684d5aa87fe53821；command=npm test；exit=0；time=2026-12-25T15:41:34+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=10 項通過
  - 證據：commit=b10842323bca2b0e5972bd9b684d5aa87fe53821；command=npm run e2e -- -g FR-013；exit=0；time=2026-12-25T15:41:34+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=17 項通過
  - 證據：commit=b10842323bca2b0e5972bd9b684d5aa87fe53821；command=npm run e2e；exit=0；time=2026-12-25T15:41:34+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=113 項通過
  - 未解與下一步：已安裝 `budoux` 0.11。`npm audit` 回報 4 個高風險，全部來自它給 Node 使用的 `linkedom`；瀏覽器版不含該套件，已檢查打包結果，不用 `--force` 降版。設計稿上的「撥打 119」按鈕於 T014 加入。朗讀以模擬測試，日語語音須以 Android 與 iOS 實機確認

- [x] T014 [US3] 緊急求助章：11 種情境與個人緊急資料
  - 狀態：Done
  - 需求：FR-012、FR-015
  - 範圍：`src/views/chapters/`、`src/data/`、`src/controls/`、`src/utils/phone.ts`、`src/App.tsx`、`tests/`
  - 依賴：T002、T003、T007、T013
  - 驗收：`npm test -- -t FR-012:help` 與 `npm run e2e -- -g "FR-015|content:help"`：文字與舊版相同；填電話後出現正確撥號連結，空白或無效時不顯示；測試不得真的撥號
  - 驗證：Passed
  - 證據：commit=ec6c99de7d8a298bd9a3f2e939b3f62f2557cc97；command=npm run build；exit=0；time=2026-12-25T15:57:09+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=ec6c99de7d8a298bd9a3f2e939b3f62f2557cc97；command=npm run lint；exit=0；time=2026-12-25T15:57:09+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=ec6c99de7d8a298bd9a3f2e939b3f62f2557cc97；command=npm test；exit=0；time=2026-12-25T15:57:09+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=12 項通過
  - 證據：commit=ec6c99de7d8a298bd9a3f2e939b3f62f2557cc97；command=npm test -- -t FR-012:help；exit=0；time=2026-12-25T15:57:09+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=1 項通過
  - 證據：commit=ec6c99de7d8a298bd9a3f2e939b3f62f2557cc97；command=npm run e2e -- -g "FR-015|content:help"；exit=0；time=2026-12-25T15:57:09+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=5 項通過
  - 證據：commit=ec6c99de7d8a298bd9a3f2e939b3f62f2557cc97；command=npm run e2e；exit=0；time=2026-12-25T15:57:09+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=118 項通過
  - 未解與下一步：全螢幕求助卡的撥號按鈕依舊版說明對應：需要救護車、有人失去意識、有人受傷為 119，發生交通事故為 110，其餘 7 種不顯示，由負責人於 T028 確認。填寫的電話只取第一組號碼，舊版會把分機併入而撥錯。未實際撥號，撥號介面於實機測試確認。各電話沿用舊版，未重新查核

- [x] T015 [US3] 飲食限制章：15 種食材與過敏說法
  - 狀態：Done
  - 需求：FR-012
  - 範圍：`src/views/chapters/`、`src/data/`、`src/controls/CheckGroup/`、`src/services/storage.ts`、`src/index.css`、`src/App.tsx`、`tests/`
  - 依賴：T002、T003、T007、T013
  - 驗收：`npm test -- -t FR-012:diet` 與 `npm run e2e -- -g content:food`：兩種原因與三種語言的文字和舊版相同；未選食材時顯示提示；選擇會保留
  - 驗證：Passed
  - 證據：commit=f3379d0d03c270c25c2a042ab3852e0168d5fd76；command=npm run build；exit=0；time=2026-12-25T16:14:54+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=f3379d0d03c270c25c2a042ab3852e0168d5fd76；command=npm run lint；exit=0；time=2026-12-25T16:14:54+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=f3379d0d03c270c25c2a042ab3852e0168d5fd76；command=npm test；exit=0；time=2026-12-25T16:14:54+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=14 項通過
  - 證據：commit=f3379d0d03c270c25c2a042ab3852e0168d5fd76；command=npm test -- -t FR-012:diet；exit=0；time=2026-12-25T16:14:54+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=2 項通過
  - 證據：commit=f3379d0d03c270c25c2a042ab3852e0168d5fd76；command=npm run e2e -- -g content:food；exit=0；time=2026-12-25T16:14:54+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=6 項通過
  - 證據：commit=f3379d0d03c270c25c2a042ab3852e0168d5fd76；command=npm run e2e；exit=0；time=2026-12-25T16:14:54+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=124 項通過
  - 未解與下一步：負責人於 2026-12-25 決定記住「避免原因」，新增鍵值 `sanin27-dietReason`；舊版會忽略此鍵值。日文未經母語者確認，沿用舊版文字

- [x] T016 [US3] 實用日語章：14 句、補充句與搜尋
  - 狀態：Done
  - 需求：FR-014
  - 範圍：`src/views/chapters/`、`src/data/`、`src/controls/TextField/`、`src/utils/text.ts`、`src/App.tsx`、`tests/`
  - 依賴：T007、T013
  - 驗收：`npm run e2e -- -g "FR-014|content:language"`：句數與文字和舊版相同；搜尋可篩選，清空後恢復；點句子可全螢幕展示
  - 驗證：Passed
  - 證據：commit=65401815b8b11c45d81c06f92ffe1f314f155c66；command=npm run build；exit=0；time=2026-12-25T16:22:25+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=65401815b8b11c45d81c06f92ffe1f314f155c66；command=npm run lint；exit=0；time=2026-12-25T16:22:25+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=65401815b8b11c45d81c06f92ffe1f314f155c66；command=npm test；exit=0；time=2026-12-25T16:22:25+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=14 項通過
  - 證據：commit=65401815b8b11c45d81c06f92ffe1f314f155c66；command=npm run e2e -- -g "FR-014|content:language"；exit=0；time=2026-12-25T16:22:25+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=3 項通過
  - 證據：commit=65401815b8b11c45d81c06f92ffe1f314f155c66；command=npm run e2e；exit=0；time=2026-12-25T16:22:25+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=127 項通過
  - 未解與下一步：搜尋範圍與舊版相同，只含 14 句，不含 8 句補充句；搜尋框提示的「加油」因此沒有結果，已改為顯示找不到的說明。是否擴大搜尋或調整提示字由負責人決定

## US4 出發前準備與試算

- [x] T017 [US4] 預算計算：`src/utils/budget.ts`
  - 狀態：Done
  - 需求：FR-006、FR-007、FR-008
  - 範圍：`src/utils/`、`src/data/`、`tests/unit/`
  - 依賴：T002
  - 驗收：`npm test -- -t "FR-006|FR-007|FR-008"`：12 種組合與舊版相同；負數、空白與非數字以 0 計；恢復估算值 A 為 49,127、B 為 52,827
  - 驗證：Passed
  - 證據：commit=9782b43a5e3ec3d2f6b03388165157818178ddcd；command=npm run build；exit=0；time=2026-12-25T16:25:25+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=9782b43a5e3ec3d2f6b03388165157818178ddcd；command=npm run lint；exit=0；time=2026-12-25T16:25:25+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=9782b43a5e3ec3d2f6b03388165157818178ddcd；command=npm test；exit=0；time=2026-12-25T16:25:25+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=26 項通過
  - 證據：commit=9782b43a5e3ec3d2f6b03388165157818178ddcd；command=npm test -- -t "FR-006|FR-007|FR-008"；exit=0；time=2026-12-25T16:25:25+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=12 項通過
  - 證據：commit=9782b43a5e3ec3d2f6b03388165157818178ddcd；command=npm run e2e；exit=0；time=2026-12-25T16:25:25+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=127 項通過
  - 未解與下一步：只有計算規則，畫面與切換路線時的重設於 T018 接上。人數不是 1 至 6 的整數時以 1 人計。金額沿用舊版估算，未重新查價

- [x] T018 [US4] 費用與住宿章
  - 狀態：Done
  - 需求：FR-006、FR-008、FR-023
  - 範圍：`src/views/chapters/`、`src/services/`、`src/data/`、`src/utils/budget.ts`、`src/controls/TextField/`、`src/App.tsx`、`tests/e2e/`
  - 依賴：T003、T007、T008、T017
  - 驗收：`npm run e2e -- -g "budget|content:budget"`：調整欄位後總額即時更新並保留；切換路線與人數依規則重設；B 路線恢復後購物為 11,000
  - 驗證：Passed
  - 證據：commit=91ca7c6e8fa29b11aeb1911ee6f6dd844eb1fad0；command=npm run build；exit=0；time=2026-12-25T16:38:37+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=91ca7c6e8fa29b11aeb1911ee6f6dd844eb1fad0；command=npm run lint；exit=0；time=2026-12-25T16:38:37+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=91ca7c6e8fa29b11aeb1911ee6f6dd844eb1fad0；command=npm test；exit=0；time=2026-12-25T16:38:37+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=26 項通過
  - 證據：commit=91ca7c6e8fa29b11aeb1911ee6f6dd844eb1fad0；command=npm run e2e -- -g "budget|content:budget"；exit=0；time=2026-12-25T16:38:37+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=9 項通過
  - 證據：commit=91ca7c6e8fa29b11aeb1911ee6f6dd844eb1fad0；command=npm run e2e；exit=0；time=2026-12-25T16:38:37+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=136 項通過
  - 未解與下一步：金額、住宿與評論沿用舊版，未重新查證；未做報讀軟體與實機測試

- [x] T019 [US4] 準備清單的篩選與進度計算：`src/utils/prep.ts`
  - 狀態：Done
  - 需求：FR-009、FR-010
  - 範圍：`src/utils/`、`src/data/`、`tests/unit/`
  - 依賴：T002
  - 驗收：`npm test -- -t "FR-009|FR-010"`：37 個項目、各篩選組合、完成判定與進度數字和舊版相同
  - 驗證：Passed
  - 證據：commit=e62feabbeb69a33d7fdd183290fe79638f63d4f9；command=npm run build；exit=0；time=2026-12-25T16:41:30+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=建置成功
  - 證據：commit=e62feabbeb69a33d7fdd183290fe79638f63d4f9；command=npm run lint；exit=0；time=2026-12-25T16:41:30+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=e62feabbeb69a33d7fdd183290fe79638f63d4f9；command=npm test；exit=0；time=2026-12-25T16:41:30+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=32 項通過
  - 證據：commit=e62feabbeb69a33d7fdd183290fe79638f63d4f9；command=npm test -- -t "FR-009|FR-010"；exit=0；time=2026-12-25T16:41:30+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=6 項通過
  - 證據：commit=e62feabbeb69a33d7fdd183290fe79638f63d4f9；command=npm run e2e；exit=0；time=2026-12-25T16:41:30+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=136 項通過
  - 未解與下一步：只有項目資料與規則，畫面、儲存、匯出與重設於 T020 接上。項目內容沿用舊版，未重新查證

- [x] T020 [US4] 行前準備章：清單、匯出與重設
  - 狀態：Done
  - 需求：FR-009、FR-010、FR-011、FR-023
  - 範圍：`src/views/chapters/`、`src/services/`、`src/App.tsx`、`src/data/chapters.ts`、`tests/e2e/`
  - 依賴：T003、T007、T019
  - 驗收：`npm run e2e -- -g "FR-011|content:prep"`：狀態會保留；匯出內容正確；取消重設時資料不變；無法儲存時有提示；報讀文字為「外交部」
  - 驗證：Passed
  - 證據：commit=96723b8ae0746d4e054d12ffa3d6d4a6971d1d95；command=npm run build；exit=0；time=2026-12-26T21:38:00+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=成功
  - 證據：commit=96723b8ae0746d4e054d12ffa3d6d4a6971d1d95；command=npm run lint；exit=0；time=2026-12-26T21:38:00+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=96723b8ae0746d4e054d12ffa3d6d4a6971d1d95；command=npm test；exit=0；time=2026-12-26T21:38:00+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=32 項通過
  - 證據：commit=96723b8ae0746d4e054d12ffa3d6d4a6971d1d95；command=npm run e2e -- -g "FR-011|content:prep"；exit=0；time=2026-12-26T21:38:00+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=7 項通過
  - 證據：commit=96723b8ae0746d4e054d12ffa3d6d4a6971d1d95；command=npm run e2e；exit=0；time=2026-12-26T21:38:00+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=143 項通過
  - 未解與下一步：重設確認沿用瀏覽器內建視窗；匯出已在桌面 Chrome 測過，手機瀏覽器待 T030

## US5 快速找到資訊

- [x] T021 [US5] 搜尋計算：`src/utils/search.ts`
  - 狀態：Done
  - 需求：FR-004
  - 範圍：`src/utils/`、`tests/unit/`
  - 依賴：T002
  - 驗收：`npm test -- -t FR-004`：不分全半形與大小寫，多詞同時符合，同義詞有效；無結果與空白輸入正確處理
  - 驗證：Passed
  - 證據：commit=7db341978e4470cdbd3a9ffb9b3f14b3b3a7bd5d；command=npm run build；exit=0；time=2026-12-26T21:40:07+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=成功
  - 證據：commit=7db341978e4470cdbd3a9ffb9b3f14b3b3a7bd5d；command=npm run lint；exit=0；time=2026-12-26T21:40:07+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=7db341978e4470cdbd3a9ffb9b3f14b3b3a7bd5d；command=npm test；exit=0；time=2026-12-26T21:40:07+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=38 項通過
  - 證據：commit=7db341978e4470cdbd3a9ffb9b3f14b3b3a7bd5d；command=npm test -- -t FR-004；exit=0；time=2026-12-26T21:40:07+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=6 項通過，7 skipped,32 skipped
  - 證據：commit=7db341978e4470cdbd3a9ffb9b3f14b3b3a7bd5d；command=npm run e2e；exit=0；time=2026-12-26T21:40:07+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=143 項通過
  - 未解與下一步：只有計算，介面與五個搜尋詞的筆數核對於 T022 進行

- [x] T022 [US5] 全站搜尋介面與前往結果
  - 狀態：Done
  - 需求：FR-004、FR-005
  - 範圍：`src/views/`、`src/controls/`、`src/services/hiddenContent.ts`、`src/index.css`、`tests/e2e/`
  - 依賴：T008、T009、T010、T011、T014、T015、T016、T018、T020、T021、T024
  - 驗收：`npm run e2e -- -g "FR-004|FR-005"`：5 個搜尋詞的筆數與舊版相同，差異逐筆說明；收合或被篩選的結果會展開、捲動並標示
  - 驗證：Passed
  - 證據：commit=09e3923357fb9c97d891efe6a51b1c2243a03eb0；command=npm run build；exit=0；time=2026-12-26T21:51:33+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=成功
  - 證據：commit=09e3923357fb9c97d891efe6a51b1c2243a03eb0；command=npm run lint；exit=0；time=2026-12-26T21:51:33+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=09e3923357fb9c97d891efe6a51b1c2243a03eb0；command=npm test；exit=0；time=2026-12-26T21:51:33+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=38 項通過
  - 證據：commit=09e3923357fb9c97d891efe6a51b1c2243a03eb0；command=npm run e2e -- -g "FR-004|FR-005"；exit=0；time=2026-12-26T21:51:33+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=9 項通過
  - 證據：commit=09e3923357fb9c97d891efe6a51b1c2243a03eb0；command=npm run e2e；exit=0；time=2026-12-26T21:51:33+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=153 項通過
  - 未解與下一步：16 個搜尋詞的筆數與順序都和舊版相同，沒有增減。為此，舊版未列入搜尋的 App 下載連結、eSIM 安裝步驟與進度提示，新版同樣不列入。單人模式隱藏的項目，由搜尋前往時會改為多人檢視（舊版無法顯示）

## US6 離線查看路線地圖

- [x] T023 [US6] 離線地圖檔與站點座標
  - 狀態：Done
  - 需求：FR-024、FR-028
  - 範圍：`public/map/`、`src/data/`、`tests/unit/`；地圖資料不超過 15 MB
  - 依賴：T001
  - 驗收：`npm test -- -t "map-data"`：檔案未超過上限；A、B 每一天的站點都有座標與來源，且都在地圖範圍內；資料授權已記錄
  - 驗證：Passed
  - 證據：commit=1f92cb43806f86bc5ed8a8b4d7a3610e1ff51bd2；command=npm run build；exit=0；time=2026-12-26T21:55:46+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=成功
  - 證據：commit=1f92cb43806f86bc5ed8a8b4d7a3610e1ff51bd2；command=npm run lint；exit=0；time=2026-12-26T21:55:46+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=1f92cb43806f86bc5ed8a8b4d7a3610e1ff51bd2；command=npm test；exit=0；time=2026-12-26T21:55:46+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=41 項通過
  - 證據：commit=1f92cb43806f86bc5ed8a8b4d7a3610e1ff51bd2；command=npm test -- -t map-data；exit=0；time=2026-12-26T21:55:46+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=3 項通過，8 skipped,38 skipped
  - 證據：commit=1f92cb43806f86bc5ed8a8b4d7a3610e1ff51bd2；command=npm run e2e；exit=0；time=2026-12-26T21:55:46+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=153 項通過
  - 未解與下一步：地圖檔 12.7 MB，來源與更新方式見 `public/map/NOTICE.txt`。下載依負責人 2026-12-26「強制不詢問 T020 開始 持續到 T030 結束」的指示進行。22 個站點座標待負責人在地圖上確認；松江、出雲、萩、周南、倉敷以車站代表，石見銀山大森以熊谷家住宅代表，玉造溫泉以溫泉街公車站代表

- [x] T024 [US6] 路線地圖章的文字路線與外部導航連結
  - 狀態：Done
  - 需求：FR-001、FR-027
  - 範圍：`src/views/chapters/`、`src/data/`、`src/App.tsx`、`tests/e2e/`
  - 依賴：T007、T008
  - 驗收：`npm run e2e -- -g content:route`：A、B 各段文字與導航連結和舊版一致；沒有地圖時仍完整可用
  - 驗證：Passed
  - 證據：commit=01038839bed4f4e66d590555a3bffe56d79a7e15；command=npm run build；exit=0；time=2026-12-26T21:42:56+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=成功
  - 證據：commit=01038839bed4f4e66d590555a3bffe56d79a7e15；command=npm run lint；exit=0；time=2026-12-26T21:42:56+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=01038839bed4f4e66d590555a3bffe56d79a7e15；command=npm test；exit=0；time=2026-12-26T21:42:56+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=38 項通過
  - 證據：commit=01038839bed4f4e66d590555a3bffe56d79a7e15；command=npm run e2e -- -g content:route；exit=0；time=2026-12-26T21:42:56+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=1 項通過
  - 證據：commit=01038839bed4f4e66d590555a3bffe56d79a7e15；command=npm run e2e；exit=0；time=2026-12-26T21:42:56+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=144 項通過
  - 未解與下一步：只有文字路線與外部導航，站內地圖於 T025 加入。比對導航網址時不計參數順序

- [x] T025 [US6] 站內地圖與 lazy load
  - 狀態：Done
  - 需求：FR-024、FR-025、FR-027、FR-028
  - 範圍：`src/controls/`、`src/services/`、`src/utils/`、`src/views/chapters/`、`src/App.tsx`、`package.json`、`vite.config.ts`、`tests/`
  - 依賴：T023、T024
  - 驗收：`npm run e2e -- -g "FR-024|FR-025|FR-027|FR-028"`：站點與順序和文字路線一致；前往章節前不執行地圖程式；裝置不支援時改用文字路線；顯示來源；可只用鍵盤縮放
  - 驗證：Passed
  - 證據：commit=081e2b4dab8d13782bcd96ce0ab1f85bffff5393；command=npm run build；exit=0；time=2026-12-26T22:14:43+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=成功
  - 證據：commit=081e2b4dab8d13782bcd96ce0ab1f85bffff5393；command=npm run lint；exit=0；time=2026-12-26T22:14:43+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=081e2b4dab8d13782bcd96ce0ab1f85bffff5393；command=npm test；exit=0；time=2026-12-26T22:14:43+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=45 項通過
  - 證據：commit=081e2b4dab8d13782bcd96ce0ab1f85bffff5393；command=npm run e2e -- -g "FR-024|FR-025|FR-027|FR-028"；exit=0；time=2026-12-26T22:14:43+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=14 項通過
  - 證據：commit=081e2b4dab8d13782bcd96ce0ab1f85bffff5393；command=npm run e2e；exit=0；time=2026-12-26T22:14:43+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=167 項通過
  - 未解與下一步：四個套件與 Vite 8 相容。`maplibre-gl` 6.23 會自動帶入 `zustand`，本專案未直接使用。日期改為頁首與地圖共用；站點太近而放不下站名時只顯示編號，站名見旁邊清單。手機以兩指移動地圖，避免擋住頁面捲動。日期與路線的舊測試改為指定頁首的控制項，斷言不變。`npm audit` 有 4 項 high，來自 `budoux` 的間接依賴，並非本次套件

- [x] T026 [US6] 地圖背景下載與獨立快取
  - 狀態：Done
  - 需求：FR-026
  - 範圍：`sw.js`、`vite.config.ts`、`src/services/offline.ts`、`src/views/chapters/`、`src/controls/Icon/`、`tests/e2e/`
  - 依賴：T012、T025
  - 驗收：`npm run e2e -- -g FR-026`：未開過地圖，斷網後仍可顯示；下載失敗不影響其他章節，下次開啟會再試；網站改版時不重新下載未變更的地圖
  - 驗證：Passed
  - 證據：commit=c1dc0d26fe4be4d4a2696b6a4403e83aa62d7f89；command=npm run build；exit=0；time=2026-12-26T22:20:14+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=成功
  - 證據：commit=c1dc0d26fe4be4d4a2696b6a4403e83aa62d7f89；command=npm run lint；exit=0；time=2026-12-26T22:20:14+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=c1dc0d26fe4be4d4a2696b6a4403e83aa62d7f89；command=npm test；exit=0；time=2026-12-26T22:20:14+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=45 項通過
  - 證據：commit=c1dc0d26fe4be4d4a2696b6a4403e83aa62d7f89；command=npm run e2e -- -g FR-026；exit=0；time=2026-12-26T22:20:14+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=5 項通過
  - 證據：commit=c1dc0d26fe4be4d4a2696b6a4403e83aa62d7f89；command=npm run e2e；exit=0；time=2026-12-26T22:20:14+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=172 項通過
  - 未解與下一步：地圖快取名稱固定為 `sanin-map`，以檔案內容區分版本。開啟網站後在背景下載約 14 MB，中斷時保留已完成的檔案，下次再繼續。下載完成後章節內顯示「地圖已可離線使用」。FR-018 的既有測試改為排除地圖快取後比對核心快取，斷言不變。尚未在手機實測背景下載

## US2 更新後資料還在，以及上線

- [x] T027 [US2] 新舊版全面比對
  - 狀態：Done
  - 需求：FR-001、FR-019、FR-020、FR-023
  - 範圍：`tests/e2e/`；只修正比對找出的差異
  - 依賴：T012、T022、T026
  - 驗收：`npm run e2e -- -g "FR-001|FR-019|FR-020|FR-023"`：22 個章節、167 處外部連結、9 處電話無遺漏；每一類舊資料都保留；填寫資料時沒有對外請求
  - 驗證：Passed
  - 證據：commit=06e78d9385d3e032f61b89df04ce7e5848c315c1；command=npm run build；exit=0；time=2026-12-26T22:26:26+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=成功
  - 證據：commit=06e78d9385d3e032f61b89df04ce7e5848c315c1；command=npm run lint；exit=0；time=2026-12-26T22:26:26+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=06e78d9385d3e032f61b89df04ce7e5848c315c1；command=npm test；exit=0；time=2026-12-26T22:26:26+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=45 項通過
  - 證據：commit=06e78d9385d3e032f61b89df04ce7e5848c315c1；command=npm run e2e -- -g "FR-001|FR-019|FR-020|FR-023"；exit=0；time=2026-12-26T22:26:26+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=6 項通過
  - 證據：commit=06e78d9385d3e032f61b89df04ce7e5848c315c1；command=npm run e2e；exit=0；time=2026-12-26T22:26:26+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=176 項通過
  - 未解與下一步：沒有找到需要修正的程式差異。新版外部連結共 171 處：舊版 167 處全部保留，另增頁首當日導航、地圖當日導航與地圖資料的兩個來源。舊版填入的 13 個預算欄位、37 個準備項目、4 個本機聯絡欄位、飲食勾選與 4 個設定，更新後儲存內容與畫面都相同；飲食 15 項中勾選 8 項測試。三個準備項目的報讀文字，舊版與畫面標題不一致，新版統一使用畫面標題

- [ ] T028 [US2] 列印版面、鍵盤操作與設計稿對照畫面
  - 狀態：InProgress
  - 需求：FR-016、FR-021
  - 範圍：`src/`、`tests/e2e/`
  - 依賴：T022、T026、T031
  - 驗收：`npm run e2e -- -g "FR-016|FR-021"`：列印不缺內容；全站可只用鍵盤操作；產生手機、桌面、淺色、深色、大字、求助卡與地圖畫面供負責人對照
  - 驗證：Passed
  - 證據：commit=e5df8b4f0c2d6dd2311c540c9950066a70b4344b；command=npm run build；exit=0；time=2026-12-26T22:32:50+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=成功
  - 證據：commit=e5df8b4f0c2d6dd2311c540c9950066a70b4344b；command=npm run lint；exit=0；time=2026-12-26T22:32:50+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=e5df8b4f0c2d6dd2311c540c9950066a70b4344b；command=npm test；exit=0；time=2026-12-26T22:32:50+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=45 項通過
  - 證據：commit=e5df8b4f0c2d6dd2311c540c9950066a70b4344b；command=npm run e2e -- -g "FR-016|FR-021"；exit=0；time=2026-12-26T22:32:50+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=15 項通過
  - 證據：commit=e5df8b4f0c2d6dd2311c540c9950066a70b4344b；command=npm run e2e；exit=0；time=2026-12-26T22:32:50+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=191 項通過
  - 未解與下一步：FR-016 已完成：列印時展開全部收合內容、一律淺色、不印操作按鈕，保留日語句子；鍵盤測試逐一走過全站每個可操作元件，並修正手機快速列蓋住焦點的問題。使用者自行隱藏的內容（準備清單篩選、未選的求助情境）不列印，與舊版相同。FR-021 的 11 張對照畫面由測試產生於 `node_modules/.tmp/screens/`。未完成：標題字型（T031）尚未加入，加入後須重新產生畫面，再由負責人確認

- [x] T029 [US2] 手動觸發的發布流程
  - 狀態：Done
  - 需求：FR-022
  - 範圍：`.github/workflows/`、`README.md`、`README.txt`、`tests/unit/`；不執行發布
  - 依賴：T001
  - 驗收：檢查流程檔：只有手動觸發，合併或推送不會發布；發布前必須通過測試；README 寫明發布與復原步驟
  - 驗證：Passed
  - 證據：commit=d220455b382f6afc6de62e36eb6a7f8777a867f8；command=npm run build；exit=0；time=2026-12-26T22:35:53+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=成功
  - 證據：commit=d220455b382f6afc6de62e36eb6a7f8777a867f8；command=npm run lint；exit=0；time=2026-12-26T22:35:53+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=無錯誤
  - 證據：commit=d220455b382f6afc6de62e36eb6a7f8777a867f8；command=npm test；exit=0；time=2026-12-26T22:35:53+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=49 項通過
  - 證據：commit=d220455b382f6afc6de62e36eb6a7f8777a867f8；command=npm test -- -t FR-022；exit=0；time=2026-12-26T22:35:53+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=4 項通過，10 skipped,45 skipped
  - 證據：commit=d220455b382f6afc6de62e36eb6a7f8777a867f8；command=npm run e2e；exit=0；time=2026-12-26T22:35:53+08:00；env=Windows 11、Node 22.18.0、本機 Chrome；output=191 項通過
  - 未解與下一步：流程只檢查過內容與格式，尚未在 GitHub 執行；其中的測試只在 Windows 跑過，首次在 Ubuntu 執行可能需要調整。已在全新複製的資料夾確認 `npm ci`、建置與單元測試可用。線上網站與 `main` 的 f4fcf1a 內容相同，因此合併前必須先建立復原用的標籤與分支，並把 Pages 來源改為 GitHub Actions，由負責人執行，步驟見 README

- [ ] T030 [US2] 實機測試與負責人確認
  - 狀態：Blocked
  - 需求：FR-017、FR-021
  - 範圍：只記錄結果；發現問題另開任務
  - 依賴：T027、T028、T029
  - 驗收：Android Chrome 與 iOS Safari 各完成一次 US1 與 US3；負責人確認畫面符合設計稿與站點位置正確
  - 驗證：NotRun
  - 證據：無
  - 未解與下一步：需要負責人的手機，以及一個可從手機連線的 HTTPS 測試網址；操作項目與待確認事項見 [device-test.md](device-test.md)，結果尚未填寫
