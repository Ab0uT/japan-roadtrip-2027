# 當前狀態

只保存接續工作所需的快照。任務細節與證據以 `tasks.md` 為準。

- 更新時間：2026-12-25T14:37:03+08:00
- 基準版本：分支 `chore/src-folders` 的 c4beb71，只在本機，尚未 push
- 當前關卡：G4 至 G6（逐項實作）；G0 至 G2 已於 2026-12-25 核准
- 當前功能：`specs/001-react-migration`
- 當前任務：無；T001 至 T004 已完成，標題字型延後到 T031
- 已驗證進度：規格前已依負責人指示設定部署子路徑與離線快取，桌面 Chrome 斷網重開正常，尚未在 GitHub Pages 與實機測試。`src/App.tsx` 仍是範本，舊版內容在 `tests/fixtures/legacy-v5.2.html`。舊版的預算、清單、搜尋與卡片結果已存為 `tests/fixtures/legacy-expected.json`。本機儲存沿用舊版鍵值；夕照配色、深淺色與大字模式可切換並保留
- 阻礙／未知：網站內容尚未搬移。本機沒有 Python，流程檢查未執行
- 下一步：負責人指定 [任務](../specs/001-react-migration/tasks.md)，建議 T005。併入 `main` 前須先確認 GitHub Pages 設定
