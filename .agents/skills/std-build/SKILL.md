---
name: std-build
description: G4 至 G6。要實作、驗證或交接 tasks.md 中的單一任務時使用。
---

**前提：** spec 與 plan 都是 `active`，且已指定一個任務 ID。否則停止。
**讀：** 首次實作該功能時讀 `spec.md`、`plan.md`；`tasks.md` 只讀該任務與其依賴；
再讀相關程式、測試、Git 差異與 INDEX 指定的細則。

## 實作

1. 狀態改為 `InProgress`。先跑相關檢查，記下既有失敗。
2. 只做這項任務的最小修改。Spec Kit 的 `implement` 預設執行全部任務，必須指定單一 ID。
3. 工具自行新增的任務或規格，核准前不做。

## 驗證

4. 先 commit 程式（須有授權），再對該 commit 執行全部必要檢查，並讀取實際輸出。
5. 結果只用 `Passed`、`Failed`、`NotRun`、`Blocked`、`NotApplicable`。任何必要檢查未過，結論就是 `NotVerified`。
6. 之後又改程式就須重跑。勾選框不是證據。

## 交接

7. 全部通過才勾選並改為 `Done`，證據以全形分號分隔：
   `commit=…；command=…；exit=0；time=…；env=…；output=…`
8. 更新 `STATE.md`，執行流程檢查與 `--run`。PR 寫 `Task: specs/<feature>#T001`；未驗證完就維持 draft。
9. 回報變更、已測與未測、風險、下一步後停止。
