# 2027 山陰・山陽自駕旅遊指南

五天四夜自駕行程的手機網頁：每日行程、離線地圖、準備清單、預算、求助卡與日語。第一次連線開啟後，沒有網路也能使用。

網站：<https://ab0ut.github.io/japan-roadtrip-2027/>

## 開發

需要 Node.js 22；瀏覽器測試使用電腦已安裝的 Chrome。

| 用途 | 命令 |
|---|---|
| 安裝 | `npm ci` |
| 開發 | `npm run dev` |
| 建置到 `dist/` | `npm run build` |
| 測試 | `npm run lint`、`npm test`、`npm run e2e` |

目的與範圍見 [docs/PROJECT.md](docs/PROJECT.md)，協作規則見 [AGENTS.md](AGENTS.md)，地圖資料的來源與更新方式見 [public/map/NOTICE.txt](public/map/NOTICE.txt)。修改標題後若出現字型測試失敗，依 [tools/title-font.ts](tools/title-font.ts) 開頭的說明重新產生標題字型。

## 第一次發布新版

線上的 V5.2 直接使用 `main` 分支的檔案。**步驟 1、2 必須在合併到 `main` 之前完成**，否則 `main` 換成原始碼後，網站會變成空白。

1. 保留舊版，供復原使用：

   ```sh
   git tag v5.2 f4fcf1a
   git branch legacy-v5.2 v5.2
   git push origin v5.2 legacy-v5.2
   ```

2. 在 GitHub 的 Settings → Pages，把 Source 由「Deploy from a branch」改為「GitHub Actions」。線上仍是舊版，直到執行發布。
3. 把新版合併到 `main`。合併與推送都不會發布。
4. 在 Actions →「發布網站」→ Run workflow，分支選 `main`。檢查全部通過後才會發布。
5. 用手機開啟網站，確認內容已更新，並在飛航模式下重新開啟一次。

之後的更新只需要步驟 3 至 5。

## 復原

- **回到 V5.2：** 在 Settings → Pages，把 Source 改回「Deploy from a branch」，選擇 `legacy-v5.2` 與 `/ (root)`。
- **回到新版的前一次發布：** 在 Actions →「發布網站」開啟該次成功的執行紀錄，選擇 Re-run all jobs。

使用者填寫的資料存在自己的瀏覽器，發布與復原都不會刪除。手機下次連線開啟時會換成目前發布的版本；訊號很弱時可能先顯示前一版。
