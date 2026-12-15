# AGENTS.md — AgentOS 入口指针

> 本文件是**稳定入口**，只做索引，不写细则；细则变化改 `docs/` 下的文件，不改这里。
> 向所有在本仓库工作的开发 Agent（WorkBuddy / DeepSeek Harness / Claude Code / Codex / 经理编排者）生效。

## 先读这四份

1. 协作规程与角色：`docs/agents/manager-protocol.md`
2. 任务包 / 汇报 / 决策卡模板：`docs/agents/templates/`（`task.md`、`result.md`、`decision-t2.md`）
3. 硬规则与验证口径：`docs/rules/definition-of-done.md`、`docs/rules/evidence.md`
4. 当前规格与任务账：`specs/003-native-delegation/{spec,plan,tasks,evidence}.md`
5. 产品方向与人机对齐原则：`AGENTIC_LIFESTYLE.md`、`specs/003-native-delegation/{alignment-playbook,coordination-and-memory}.md`（设计指导；不替代 A1 验收）

## 底线（细则见上面文档）

- 工程协作记录面 = Workbench（`public/workbench.html`，`npm run workbench`）：进度、决策、证据写进 Tab 与 `specs/<spec>/tasks.md` / `evidence.md`。产品内的人机对齐发生在 DSH 根会话（见 `specs/003-native-delegation/alignment-playbook.md`）；Workbench 是工程快照，不是 A1 运行依赖，也不替代真实用户授权。
- 未跑命令不算完成；未在真实宿主验证的能力不得写成已完成；A1 未过不跑真实付费、不进 V2。
- 一个变更 = 一个从 `origin/main` 切出的分支 + worktree；不直推 `main`。
- 自动 push 最低门禁：`npm run build` + `npm test` + `result.md` + 无未解 blocker。若改动 Workbench，另需 `npm run check:workbench`（校验 Tab 壳**并**校验数据来自 `specs/<spec>/tasks.md` 解析）。

## 文档目录约定

```text
AGENTS.md                       稳定入口（只指路，少改）
docs/
  agents/manager-protocol.md    人 × Manager × Driver × Verifier 协作规程
  agents/templates/             task.md / result.md / decision-t2.md
  rules/definition-of-done.md   完成定义与门禁命令
  rules/evidence.md             证据口径（退出码 / fail 数 / 字节数）
  stack.md                      技术栈清单（同步到 Workbench 技术栈 Tab）
specs/                          Spec Kit：spec / plan / tasks / evidence
```
