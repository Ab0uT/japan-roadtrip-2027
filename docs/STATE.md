# 當前狀態

只保存接續工作所需的快照。任務細節與證據以 `tasks.md` 為準。

- 更新時間：2026-12-25T14:27:22+08:00
- 基準版本：分支 `chore/src-folders`，由 `react-version` 的 f4fcf1a 建立；React/Vite 變更都尚未 commit
- 當前關卡：G3（任務已拆分，尚未開始實作）；G0、G1、G2 已於 2026-12-25 核准
- 當前功能：`specs/001-react-migration`
- 當前任務：無
- 已驗證進度：規格前已依負責人指示設定部署子路徑與離線快取，桌面 Chrome 斷網重開正常，尚未在 GitHub Pages 與實機測試。`src/App.tsx` 仍是範本，舊版內容在 `backup.html`
- 阻礙／未知：沒有自動測試。離線快取的版本與檔案清單由 `vite.config.ts` 在建置時產生，不需手動更新 `sw.js`
- 下一步：負責人指定 [任務](../specs/001-react-migration/tasks.md)，建議先做 T001；開始前須同意 commit（驗證證據需要 commit SHA）。併入 `main` 前須先確認 GitHub Pages 設定
