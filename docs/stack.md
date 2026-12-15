# 技术栈清单（同步到 Workbench「技术栈」Tab）

| 层 | 组件 | 状态 | 说明 |
|---|---|---|---|
| 核心 | DeepSeek Harness `0.2.2-rc.5` | 已用 | 宿主：插件、工具分发、会话与审批 |
| 核心 | Cordis 微内核 | 已用 | `ctx` / `inject` / 可逆副作用 / `tools/pre-execute` / `tools.guard` |
| 核心 | TypeScript 5.7 + Node ESM + tsx + `node:test` | 已用 | 构建与测试 |
| 流程 | Spec Kit（`~/.claude/skills/speckit-*` + `.speckit/` + `specs/`） | 已用 | constitution → specify → plan → tasks → analyze → converge |
| 流程 | pstack + pstack-trust-ladder | 已安装 | `~/.claude/skills/pstack`，RULES / TEAM / 24 principles / playbooks |
| 流程 | Matt Pocock 类技能（`how`） | 部分 | 本机只有 poteto-stack 的 `how`；无独立 Matt 包 |
| 流程 | yhstack | 已安装 | `C:/Git-repo-AI/10_Stack/yhstack`：27 skills + agent-method |
| 观测 | HTML Workbench（`public/workbench.html` + `.workbench/agentos/spec003/`） | 已用 | Tab：总览 / 架构图 / 任务账 / 技术栈 / 协议 / 原始记录 |
| 观测 | Playwright + Python（`scripts/check-agentos-workbench.py`） | 已用 | Workbench 浏览器验收 |

新增技术或规程时，同时更新本文件与 `.workbench/agentos/spec003/backend.js` 的 `get_stack`。
