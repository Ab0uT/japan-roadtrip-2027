#!/usr/bin/env python3
"""檢查專案是否依 AGENTS.md 的關卡流程進行。只用標準函式庫，不修改任何檔案。

用法：
  python tools/check_ai_standard.py        檢查文件、關卡與任務證據欄位
  python tools/check_ai_standard.py --pr   另外檢查 PR（讀取 PR_BODY、PR_DRAFT、BASE_SHA）
  python tools/check_ai_standard.py --run  實際執行 AGENTS.md 命令表中的安裝、建置、靜態檢查與全部測試

退出碼：0 通過，1 有錯誤。
限制：無法證明核准屬實，也無法發現測試沒有涵蓋到的錯誤。
--run 會執行儲存庫內的程式，只在隔離或信任的環境使用。
"""
import datetime
import hashlib
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROMPT_SHA256 = "fffde5e02e512ce76d3d165a2bac710b07541231595cc2ad1165d008e5f98f5e"
PLACEHOLDER = "<待填"
TASK_STATES = {"Pending", "InProgress", "Blocked", "Done"}
CHECK_STATES = {"Passed", "Failed", "NotRun", "Blocked", "NotApplicable"}
EVIDENCE_KEYS = ("commit", "command", "exit", "time", "env", "output")
WAIVER_KEYS = ("approver", "reason", "scope", "compensation", "expiry", "risk")
RUN_COMMANDS = ("安裝", "建置", "靜態檢查", "全部測試")
# 每次必讀內容的字元上限；超過只提醒，避免入口逐漸膨脹
READING_BUDGET = {"AGENTS.md": 2000, "STATE": 1000, "合計": 5500}
NOT_APPROVED = {"", "無", "未核准", "待確認"}

errors = []
warnings = []


def error(where, message):
    errors.append(f"{where}：{message}")


def warn(where, message):
    warnings.append(f"{where}：{message}")


def read(path):
    """讀取文字並統一換行；檔案不存在回傳 None。"""
    try:
        return path.read_text(encoding="utf-8-sig").replace("\r\n", "\n")
    except FileNotFoundError:
        return None


def without_comments(text):
    return re.sub(r"<!--.*?-->", "", text, flags=re.S)


def rel(path):
    return path.relative_to(ROOT).as_posix()


def field(text, name):
    """取得 `- 名稱：值` 的值；沒有該欄位回傳空字串。"""
    match = re.search(rf"^\s*- {re.escape(name)}[：:][ \t]*(.*)$", text, re.M)
    return match.group(1).strip() if match else ""


def pairs(value):
    """解析以全形分號分隔的 key=value。"""
    result = {}
    for part in value.split("；"):
        key, sep, val = part.partition("=")
        if sep:
            result[key.strip()] = val.strip()
    return result


def git(*args):
    return subprocess.run(
        ["git", "-C", str(ROOT), *args], capture_output=True, text=True, encoding="utf-8"
    )


# ---- 入口與核心文件 ----------------------------------------------------------

def check_core():
    """檢查入口與四份核心文件，回傳 STATE 的內容。"""
    agents = read(ROOT / "AGENTS.md")
    if agents is None:
        error("AGENTS.md", "缺少唯一入口")
        return ""

    # 路徑取自 AGENTS.md，既有專案可以映射到原有文件
    core = dict(re.findall(r"^([1-4])\. \[[^\]]+\]\(([^)#]+)[^)]*\)", agents, re.M))
    if sorted(core) != ["1", "2", "3", "4"]:
        error("AGENTS.md", "固定讀取順序必須有 1 至 4 項連結")
        return ""

    check_text("AGENTS.md", agents)
    read_commands(agents)
    contents = {}
    for number, target in sorted(core.items()):
        text = read(ROOT / target)
        if text is None:
            error("AGENTS.md", f"第 {number} 項讀不到：{target}")
            continue
        contents[number] = text
        check_text(target, text)

    for number in ("1", "2"):
        if number in contents:
            check_approved(core[number], contents[number], required=True)
    if "2" in contents:
        check_prompt(core["2"], contents["2"])

    check_budget(agents, contents)
    for folder, pattern in ((".agents/skills", "*/SKILL.md"), ("docs/standards", "*.md"),
                            ("docs/capabilities", "*.md")):
        for path in sorted((ROOT / folder).glob(pattern)):
            check_links(path, read(path))

    claude = read(ROOT / "CLAUDE.md")
    if claude is not None and not re.search(r"^@(\./)?AGENTS\.md\s*$", claude, re.M):
        error("CLAUDE.md", "必須有一行 @AGENTS.md，否則 Claude Code 可能不會載入入口")
    return contents.get("3", "")


def read_commands(agents):
    """讀取命令表，回傳 {用途: 命令}；填「無」的用途不列入。"""
    commands = {}
    for name in RUN_COMMANDS:
        match = re.search(rf"^\| *{name} *\| *(.*?) *\|[ \t]*$", agents, re.M)
        value = match.group(1) if match else ""
        if re.fullmatch(r"`[^`]+`", value):
            commands[name] = value.strip("`").replace("\\|", "|")
        elif value != "無" and PLACEHOLDER not in value:
            error("AGENTS.md", f"命令表的「{name}」必須是反引號包住的命令，或寫「無」")
    return commands


def run_commands():
    """依序執行命令表；任一失敗就停止。"""
    agents = read(ROOT / "AGENTS.md") or ""
    if PLACEHOLDER in agents:
        error("AGENTS.md", "命令表尚未填完")
    commands = read_commands(agents)
    if "全部測試" not in commands:
        error("AGENTS.md", "沒有「全部測試」命令，無法確認程式正確")
    if errors:
        return
    for name, command in commands.items():
        print(f"\n== {name}：{command}", flush=True)
        code = subprocess.run(command, shell=True, cwd=ROOT).returncode
        if code:
            error(name, f"命令失敗，退出碼 {code}：{command}")
            return


def check_text(name, text):
    if PLACEHOLDER in without_comments(text):
        error(name, "仍有「<待填」內容，尚未完成採用")
    check_links(ROOT / name, text)


def check_budget(agents, contents):
    sizes = {
        "AGENTS.md": len(agents),
        "STATE": len(contents.get("3", "")),
        "合計": len(agents) + sum(map(len, contents.values())),
    }
    for name, limit in READING_BUDGET.items():
        if sizes[name] > limit:
            warn("必讀內容", f"{name} 有 {sizes[name]} 字元，超過建議的 {limit}，請把細節移到按需文件")


def check_links(path, text):
    body = re.sub(r"```.*?```", "", without_comments(text), flags=re.S)
    for target in re.findall(r"\]\(([^)\s]+)\)", body):
        if re.match(r"[a-z][a-z0-9+.-]*:|#", target, re.I):
            continue
        if not (path.parent / target.split("#")[0]).exists():
            error(rel(path), f"連結失效：{target}")


def check_prompt(name, text):
    match = re.search(
        r"<!-- ORIGINAL_PROMPT_START -->\n(.*?)\n<!-- ORIGINAL_PROMPT_END -->", text, re.S
    )
    if not match:
        error(name, "缺少原始英文提示詞區塊")
    elif hashlib.sha256(match.group(1).encode()).hexdigest() != PROMPT_SHA256:
        error(name, "原始英文提示詞已被改動，必須逐字保留")


def check_approved(name, text, required=False):
    """文件為 active（或已封存）且有核准來源時回傳 True。"""
    status = field(text, "狀態").lower()
    if status != "active" and (required or status != "archived"):
        if required:
            error(name, "狀態不是 active，尚未核准採用")
        return False
    if field(text, "核准來源") in NOT_APPROVED:
        error(name, f"狀態為 {status} 但沒有核准來源")
        return False
    return True


# ---- 功能規格與任務 ----------------------------------------------------------

def parse_tasks(text):
    """回傳 {任務 ID: (是否勾選, 任務區塊文字)}，並回報重複的 ID。"""
    tasks, duplicates, current = {}, [], None
    for line in without_comments(text).splitlines():
        match = re.match(r"- \[([ xX])\] (T\d{3,})\b", line)
        if match:
            current = match.group(2)
            if current in tasks:
                duplicates.append(current)
            tasks[current] = [match.group(1) != " ", line]
        elif line.startswith("#"):
            current = None
        elif current:
            tasks[current][1] += "\n" + line
    return tasks, duplicates


def check_feature(folder):
    """檢查一個功能目錄，回傳其任務。"""
    name = rel(folder)
    spec, plan, tasks_text = (read(folder / f) for f in ("spec.md", "plan.md", "tasks.md"))

    if spec is not None and field(spec, "狀態").lower() == "superseded":
        return {}
    if spec is None:
        error(name, "缺少 spec.md")
    if tasks_text is not None and plan is None:
        error(name, "有 tasks.md 但缺少 plan.md")

    spec_ok = spec is not None and check_approved(f"{name}/spec.md", spec)
    plan_ok = plan is not None and check_approved(f"{name}/plan.md", plan)
    if plan_ok and not spec_ok:
        error(f"{name}/plan.md", "spec 尚未核准，plan 不得為 active")
    if spec_ok and "[NEEDS CLARIFICATION" in without_comments(spec):
        error(f"{name}/spec.md", "仍有未決業務問題，不得為 active")
    for file, text, ok in (("spec.md", spec, spec_ok), ("plan.md", plan, plan_ok)):
        if ok and PLACEHOLDER in without_comments(text):
            error(f"{name}/{file}", "狀態為 active 但仍有「<待填」內容")

    archived = spec is not None and field(spec, "狀態").lower() == "archived"
    if tasks_text is None:
        if archived:
            error(name, "已封存但缺少 tasks.md")
        return {}
    tasks, duplicates = parse_tasks(tasks_text)
    for task_id in duplicates:
        error(f"{name}/tasks.md", f"任務 ID 重複：{task_id}")
    if not tasks:
        error(f"{name}/tasks.md", "沒有符合「- [ ] T001」格式的任務")

    id_pattern = r"\b(?:FR|SC)-\d+\b"
    known = set(re.findall(id_pattern, without_comments(spec or "")))
    used = set()
    for task_id, (checked, block) in tasks.items():
        used |= check_task(f"{name}#{task_id}", checked, block, known,
                           spec_ok and plan_ok, archived)
    if archived:
        check_archived(name, tasks)
    missing = sorted(i for i in known - used if i.startswith("FR"))
    if spec_ok and missing:
        warn(f"{name}/tasks.md", f"沒有任務對應的需求：{', '.join(missing)}")
    return tasks


def check_archived(name, tasks):
    """封存前任務須全部完成，且現行行為文件已註明來源。"""
    unfinished = [t for t, (_, block) in tasks.items() if field(block, "狀態") != "Done"]
    if unfinished:
        error(name, f"已封存但任務未完成：{', '.join(unfinished)}")
    source = re.compile(re.escape(name) + r"(?![\w-])")
    files = (ROOT / "docs/capabilities").glob("*.md")
    if not any(source.search(read(p)) for p in files if p.name != "README.md"):
        error(name, "已封存但 docs/capabilities/ 沒有註明此來源")


def check_task(where, checked, block, known, approved, archived):
    state, result = field(block, "狀態"), field(block, "驗證")
    ids = set(re.findall(r"\b(?:FR|SC)-\d+\b", field(block, "需求")))

    if state not in TASK_STATES:
        error(where, f"狀態「{state or '空白'}」無效")
    if result not in CHECK_STATES:
        error(where, f"驗證「{result or '空白'}」無效")
    if not ids:
        error(where, "沒有對應的需求 ID")
    if ids - known:
        error(where, f"spec 中沒有這些需求：{', '.join(sorted(ids - known))}")
    if checked != (state == "Done"):
        error(where, "勾選框與狀態不一致，只有 Done 才能勾選")

    if state in ("InProgress", "Done"):
        if not approved:
            error(where, "spec 與 plan 尚未都核准，不得開始實作")
        if PLACEHOLDER in block:
            error(where, "任務已開始但仍有「<待填」內容")
        for name in ("範圍", "驗收"):
            if not field(block, name):
                error(where, f"缺少「{name}」")
    if state == "Done":
        check_done(where, block, result, archived)
    return ids


def evidence_of(block):
    return [pairs(v) for v in re.findall(r"^\s*- 證據[：:][ \t]*(.*)$", block, re.M)]


def check_done(where, block, result, archived):
    if result != "Passed":
        check_waiver(where, block, result, archived)
        return
    for item in evidence_of(block) or [{}]:
        missing = [k for k in EVIDENCE_KEYS if not item.get(k)]
        if missing:
            error(where, f"證據缺少：{', '.join(missing)}")
            continue
        if not re.fullmatch(r"[0-9a-f]{7,40}", item["commit"]):
            error(where, "證據的 commit 不是有效的 SHA")
        if item["exit"] != "0":
            error(where, f"退出碼為 {item['exit']}，不得標為 Passed")


def check_waiver(where, block, result, archived):
    waiver = pairs(field(block, "豁免"))
    missing = [k for k in WAIVER_KEYS if not waiver.get(k)]
    if missing:
        error(where, f"標為 Done 但驗證為 {result}，且沒有完整豁免（缺少：{', '.join(missing)}）")
        return
    try:
        expired = datetime.date.fromisoformat(waiver["expiry"]) < datetime.date.today()
    except ValueError:
        error(where, "豁免的 expiry 必須是 YYYY-MM-DD")
        return
    if expired and not archived:
        error(where, f"豁免已於 {waiver['expiry']} 到期")
    else:
        warn(where, f"以豁免完成，驗證結果為 {result}，核准者 {waiver['approver']}")


def check_state(state_text, features):
    """STATE 指向的功能與任務必須存在。"""
    if not state_text:
        return
    feature = field(state_text, "當前功能").strip("`/ ")
    task = field(state_text, "當前任務").strip("` ")
    if feature in ("", "無"):
        if task not in ("", "無"):
            error("STATE", "有當前任務但沒有當前功能")
    elif feature not in features:
        error("STATE", f"找不到當前功能：{feature}")
    elif task not in ("", "無") and task not in features[feature]:
        error("STATE", f"{feature} 中沒有任務 {task}")


# ---- PR ----------------------------------------------------------------------

def changed_code(diff_range):
    """回傳範圍內非流程文件的變更路徑；Git 失敗回傳 None。"""
    result = git("diff", "--name-only", "--no-renames", "-z", diff_range)
    if result.returncode:
        return None
    return [
        p for p in result.stdout.split("\0")
        if p and not p.startswith(("specs/", "docs/", ".specify/"))
        and not ("/" not in p and p.endswith(".md"))
    ]


def pr_code():
    """回傳 PR 變更的程式路徑；無法比對時回報錯誤並回傳 None。"""
    code = changed_code(f"{os.environ.get('BASE_SHA', '')}...HEAD")
    if code is None:
        error("PR", "無法比對基準版本，請確認 BASE_SHA 與完整 Git 歷史")
    return code


def check_pr(features):
    body = without_comments(os.environ.get("PR_BODY", "").replace("\r\n", "\n"))
    draft = os.environ.get("PR_DRAFT", "").lower() == "true"
    match = re.search(r"^Task:[ \t]*(.*)$", body, re.M)
    value = match.group(1).strip() if match else ""

    if not value:
        error("PR", "內文缺少 Task 行：specs/<feature>#T001、specs/<feature> 或 N/A - 理由")
        return
    not_applicable = re.match(r"N/A\b[\s:：-]*(.*)", value, re.I)
    if not_applicable:
        reason = not_applicable.group(1).strip()
        if not reason:
            error("PR", "使用 N/A 時必須寫理由")
            return
        warn("PR", f"未對應任務，請確認理由：{reason}")
        code = pr_code()
        if code:
            warn("PR", f"此 N/A 變更含 {len(code)} 個程式檔，請確認：{', '.join(code[:20])}")
        return

    feature, _, task_id = value.strip("` ").partition("#")
    feature = feature.strip("/")
    if feature not in features or (task_id and task_id not in features[feature]):
        error("PR", f"找不到功能或任務：{value}")
        return

    code = pr_code()
    if code and not task_id:
        error("PR", f"規格與方案階段不得修改程式；實作請指定任務 ID：{', '.join(code[:5])}")
        return
    if not code:
        return  # 只改流程文件，不需要測試證據

    where = f"{feature}#{task_id}"
    block = features[feature][task_id][1]
    state = field(block, "狀態")
    if state != "Done":
        message = f"狀態為 {state}，整體結論為 NotVerified"
        if draft:
            warn(where, message)
        else:
            error(where, message + "；請維持 draft PR，或完成驗證")
        return
    if field(block, "驗證") == "Passed":
        check_fresh(where, block)


def check_fresh(where, block):
    """證據的 commit 之後不得再有程式變更。"""
    for item in evidence_of(block):
        commit = item.get("commit", "")
        if not re.fullmatch(r"[0-9a-f]{7,40}", commit):
            continue  # 已由 check_done 回報
        if git("merge-base", "--is-ancestor", commit, "HEAD").returncode:
            error(where, f"證據的 commit {commit} 不在此分支")
            continue
        later = changed_code(f"{commit}..HEAD")
        if later is None:
            error(where, f"無法比對證據的 commit {commit}")
        elif later:
            error(where, f"證據已過期，{commit} 之後又修改了：{', '.join(later[:5])}")


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if "--run" in sys.argv[1:]:
        run_commands()
        return report("專案檢查")

    state_text = check_core()
    specs = ROOT / "specs"
    features = {
        rel(d): check_feature(d) for d in sorted(specs.iterdir()) if d.is_dir()
    } if specs.is_dir() else {}
    check_state(state_text, features)
    if "--pr" in sys.argv[1:]:
        check_pr(features)
    return report("流程檢查")


def report(title):
    for message in warnings:
        print(f"[注意] {message}")
    for message in errors:
        print(f"[錯誤] {message}")
    print(f"\n{title + ('未通過' if errors else '通過')}：{len(errors)} 個錯誤，{len(warnings)} 個注意事項")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
