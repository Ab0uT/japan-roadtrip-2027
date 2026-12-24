---
name: std-tasks
description: G3 任務。plan.md 已核准，要拆分或調整 tasks.md 時使用。
---

# G3 任務

**前提：** `spec.md` 與 `plan.md` 都是 `active`。否則停止。
**讀：** `spec.md`、`plan.md`。

1. 用 `.specify/templates/overrides/tasks-template.md` 建立 `tasks.md`；有 Spec Kit 可用 `tasks`、`analyze`。
2. 每項任務只有一個可觀察目標，並保留範本的全部欄位。工具產生的任務若缺欄位，補齊。
3. 任務要自足：路徑、邊界、依賴與驗收命令寫在任務裡，讓實作者不必重讀整份方案。
4. 每個 FR 至少有一項任務。需要同時理解多個無關模組，或無法單獨驗收的，再拆小。
5. 更新 `STATE.md`，指出建議先做的任務後停止，不要開始實作。

PR 寫 `Task: specs/<feature>`，不得包含程式變更。
