# AGENTS.md — AgentOS 开发 Agent 必须遵守的约定

> 本文件对所有在本仓库工作的开发 Agent（含 WorkBuddy / DeepSeek Harness / Claude Code / Codex 以及其他编排者）生效。
> 读完本文件后，再读 `.agents/manager-protocol.md`；方法层见 `~/.claude/skills/pstack/RULES.md` 与 `C:/Git-repo-AI/10_Stack/yhstack/prompt/agent-method.md`（可用时）。

## 1. 唯一沟通面 = Workbench

- **所有进度跟踪与对齐走 Workbench**：`public/workbench.html`（本地 `npm run workbench` → `http://127.0.0.1:3000/workbench.html`；或托管 Workbench 的 Tab 视图）。
- Workbench 有 Tab：**总览 / 架构图 / 任务账 / 技术栈 / 协议 / 原始记录**。每个开发 Agent 开始/结束时必须更新对应 Tab 的数据源：
  - 任务状态 → `specs/<spec>/tasks.md` 与 `public/workbench.html` 的任务账数据（`backend.js` 的 `get_tasks`）；
  - 技术栈变化 → `backend.js` 的 `get_stack`；
  - 证据与命令 → `specs/<spec>/evidence.md` 或对应证据文件。
- 交流用 Workbench 链接 + 结论，不用长对话。聊天里只给「结论 + 证据命令/退出码 + 链接 + 需要人做什么」。

## 2. 人做什么 vs Agent 做什么（对齐契约）

| 人类（Owner / 经理） | Agent（Manager / Driver / Verifier） |
|---|---|
| 定目标、范围、验收标准、风险级别 | 写 `task.md`（目标/范围/验收/失败预案），复述目标后才开工 |
| 只在 T2（需选择）、T5（不可逆边界）被打断与拍板 | 其余按 T1 完成汇报；T3 连续失败 2 次才升级；不刷屏 |
| 批准真实付费调用 / provider / 发布 / 强推 | 在授权范围内自动实现、自测、写证据、独立复核后自动 push / 开 PR |
| 最终验收签字 | 不自签自己的产出；Verifier 与 Driver 分离（高风险） |

完整规程见 `.agents/manager-protocol.md`。样例模板见 `.agents/templates/`：
- `task.md`（任务包）
- `result.md`（汇报/交接）
- `decision-t2.md`（T2 决策卡）

## 3. 高度自动化 Push 的最低门禁

开发 Agent 完成实现后，**按序执行**，全部通过方可自动提交与推送：

```bash
npm run build          # 必须 exit 0
npm test               # 必须 0 fail
npm run check:workbench # 如改动 Workbench（Playwright）
# 更新 result.md / evidence.md / Workbench Tab 数据
git add -A
git commit -m "feat(<scope>): <summary>"   # conventional commits
git push origin <branch>                    # 首次：git push -u origin <branch>
gh pr create --fill --base main             # 已开 PR 则追加提交到原 PR
```

**硬门禁（任一不满足则不 push，并在 Workbench 写明 blocked 原因）**：
1. 构建或测试失败；
2. 没有 `result.md` 或验收命令无实际退出码；
3. 存在未处置 blocker；
4. 涉及不可逆边界（直接推 `main`、强推、删远程分支、发布、付费 provider 调用）而未获 Owner T5 授权。

## 4. 分支与工作区纪律

- 一个变更 = 一个分支 + 一个 worktree，从 `origin/main` 切出：
  `git worktree add ../AgentOS-wt-<name> -b feat/<name> origin/main`
- 当前 Spec 003 使用 `../AgentOS-wt-spec003`（分支 `feat/spec-003-v1`）。
- 不直接修改主工作区 `AgentOS/` 的代码（那是给人与经理看的目录）；改动落在对应 worktree。
- "已合入"只以 `origin/main` 为准（`git log origin/main`），不看本地分支是否存在。

## 5. Spec Kit / pstack / yhstack 选型（显示在 Workbench「技术栈」Tab）

- **Spec Kit**：`spec.md` → `plan.md` → `tasks.md` → `evidence.md`；对应 `~/.claude/skills/speckit-*`（10 个）。
- **pstack**：开工前读 `~/.claude/skills/pstack/RULES.md` 与对应 playbook；提交前跑 check；评审不投票。
- **yhstack**：任务包、停止规则、T1–T5 汇报、自我验收 `{id, status, detail, evidence}`。
- 任何新技术栈/规程的引入，必须同步更新 `.workbench/agentos/spec003/backend.js` 的 `get_stack`，让 Workbench 反映真实状态。

## 6. 硬规则（来自仓库历史教训）

- 未在真实宿主验证的能力，不得在文档里写成已完成（区分「演示/离线单元证据」与「真实模型验收」）。
- A1 未运行前，不得开始 V2，不得运行真实付费 provider，不得改默认 DSH Desktop profile。
- 只读 Workbench 不是 DSH 控制面；演示数据不能当验收凭据。
- 命令输出才算验证：写退出码、fail 数、字节数。
