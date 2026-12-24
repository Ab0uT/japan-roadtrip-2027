---
name: std-spec
description: G1 規格。要新增或改變功能行為、撰寫或修訂 spec.md 時使用。
---

# G1 規格

**讀：** 需求來源、`docs/capabilities/` 中相關領域的檔案。先不讀程式碼細節，除非要確認現行行為。

1. 用 `.specify/templates/overrides/spec-template.md` 建立 `specs/<編號-名稱>/spec.md`；有 Spec Kit 可用 `specify`、`clarify`。
2. 寫清楚使用者情境、可驗收的需求（FR）、成功條件（SC）、邊界情境與範圍外。
3. 在「對現行行為的變更」列出新增、修改、移除。
4. 不寫技術實作。未知的業務規則寫成 `[NEEDS CLARIFICATION: 問題與影響]`，不要代為決定。
5. 狀態保持 `draft`，更新 `STATE.md`，列出待負責人回答的問題後停止。

負責人核准後，才把狀態改為 `active` 並抄錄實際的核准連結。

PR 寫 `Task: specs/<feature>`，不得包含程式變更。
