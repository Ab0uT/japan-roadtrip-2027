---
name: std-plan
description: G2 方案。spec.md 已核准，要撰寫或修訂 plan.md 時使用。
---

# G2 方案

**前提：** `spec.md` 為 `active`。否則停止。
**讀：** `spec.md`、會受影響的程式與測試、INDEX 中符合條件的細則。

1. 用 `.specify/templates/overrides/plan-template.md` 建立 `plan.md`；有 Spec Kit 可用 `plan`。
2. 選最簡可行方案，引用需求 ID，不新增需求。
3. 列出實際受影響路徑、對外契約、相容性、資料影響、風險與復原方式。
4. 每個 FR 都要有檢查命令與預期結果。命令優先採用 `AGENTS.md` 的命令表。
5. 逐項核對工程原則。需要例外時寫明理由，交負責人決定。
6. 狀態保持 `draft`，更新 `STATE.md` 後停止。

負責人核准後，才把狀態改為 `active` 並抄錄實際的核准連結。

PR 寫 `Task: specs/<feature>`，不得包含程式變更。
