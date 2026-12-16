# Spec 004 task ledger

Baseline: `76c626b`（2026-12-16 pull 后 `main`；历史基线 `1a8636e` v1.0.0-baseline 时不存在 004 条目）。Normalized baseline: **0/14 completed (0%) — spec-only PR，T01–T14 全部 Not started**。本文件仅冻结任务账，不授权实现；本 PR 只新增 `specs/004-expert-knowledge-supply/{spec,plan,tasks,evidence}.md`。

**Current status: 0/14 engineering tasks complete (0%) — T01–T14 Not started；无进行中任务。Spec 003 的 T06/T07 仍为 Blocked 且本 spec 不触碰；Live A1 仍 0/5 NOT_RUN。**

| ID | Task | Depends on | Status | Acceptance | Evidence |
|---|---|---|---|---|---|
| T01 | Source inventory freeze | — | Not started | 只读枚举 `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/*/`（`.codebuddy-plugin/plugin.json`）与 `plugins/cache/experts/`；输出 exit 0，记录根路径、总发现数（本 spec 基线观察 13 个已安装专家 = 9 agent + 4 team、14 manifests、4 cache 副本）、4 个 team 列表（`dsh-plugin-dev`、`fullstack-architects`、`ue-prod-team`、`ui-design-fullstack-team`）与完整表格（<80 行）；WorkBuddy 目录零写入。 | [evidence.md](evidence.md#workbuddy-inventory)（基线 inventory）；`.pstack/tasks/T01/result.md`（实现阶段） |
| T02 | Roster >=20 mapping review | T01 | Not started | S2/S3/S4 独立 council-style 评审：roster >=20、5 域各 >=4、每条 source 可解析到真实 WorkBuddy 目录或显式 `NEW-TO-BUILD` + `TO-SOURCE-IN-TASK`；ID/categoryId/type/displayName 一致；blocker 三态收口，无多数压过；评审结论落盘。 | `.pstack/tasks/T02/result.md`；[spec.md](spec.md) §3 冻结映射；[evidence.md](evidence.md) Wave2 记录 |
| T03 | Registry schema design | T02 | Not started | 冻结 `experts/registry.yaml` schema：`id/type/domain/categoryId/displayName/source(plugin,path,version,hash,agentName,manifestPath,team?,license?)/provenance/entry(agentName,leadAgent?,memberAgents?,settings?)/sync(tool,synced_at,status)`；真实源字段不得编造、未知=UNKNOWN；记录 Spec 002 T2-03 决策（supersede manifest part 或 include/merge）；schema 校验规则/样例经命令验证 exit 0。 | [plan.md](plan.md) §3；`.pstack/tasks/T03/task.md` 与 schema fixture；[evidence.md](evidence.md) T03 段 |
| T04 | Import/sync script | T03 | Not started | 实现 `scripts/sync-experts.mjs`：只读读取 `experts/registry.yaml` 与本机 WorkBuddy 源，生成 `experts/generated/*.json`（`do_not_edit: true`、`generated_by`）；支持 `--check`；幂等（重复运行不改无关文件）；不写 Desktop/默认 DSH profile、不调用 provider；命令退出码与输出入账。 | `.pstack/tasks/T04/result.md`；[evidence.md](evidence.md) 同步命令/退出码/文件哈希 |
| T05 | Registry build >=20 | T03, T04 | Not started | `experts/registry.yaml` 含 >=20 条（目标 26 条：OPC 5 / Working 5 / Research 5 / Entertainment 6 / Personal 5）；真实映射 6 条（4 team + 2 agent）的 `source` 字段与 inventory 一致；20 条 NEW-TO-BUILD 仅写 `TO-SOURCE-IN-TASK` 占位；构建生成物 exit 0；计数校验命令输出 total>=20 且每域>=4。 | `experts/registry.yaml`（实现阶段）；`experts/generated/*.json`；[evidence.md](evidence.md) 计数检查输出 |
| T06 | Drift `--check` | T04, T05 | Not started | `node scripts/sync-experts.mjs --check` 在干净生成物上 exit 0；手改 generated 文件、过期 hash、缺失/篡改任一 provenance 字段时 exit 非 0；负对照不覆盖正向回执；重跑不修改无关文件。 | `.pstack/tasks/T06/result.md`；[evidence.md](evidence.md) 正向与负对照退出码 |
| T07 | L2 data-driven wiring（依赖 Spec 002 T2-03 decision） | T03, T05, Spec 002 T2-03 decision | Not started | 重构 `src/l2-preset/expert.ts` 为 data-driven：从 generated registry 加载 presets，保留 `ExpertPreset` / `ExpertRunner` 工具边界与 persona 语义；T2-03 决策（`experts/registry.yaml` 显式取代 legacy `orgos.yaml` manifest part，或经确认的 include/loader merge）在代码/文档中落地；旧 L2 单测继续通过；`npm.cmd run build` exit 0；`npm.cmd test` 0 fail。 | `.pstack/tasks/T07/result.md`；[evidence.md](evidence.md) build/test 退出码 |
| T08 | Plugin dispatch surface | T05, T07 | Not started | 在 `src/plugin/index.ts` 的 Cordis `apply(ctx)` 下挂载窄分发面（tool/command，planned `src/plugin/experts-entry.ts` 或同类模块）：从 generated registry 解析并分发 >=20 条目；team 保留 lead/`memberAgents`/settings 语义，不拍平为单 agent；registry 缺失/校验失败/drift 时 fail-closed 返回 `BLOCKED_REGISTRY_UNAVAILABLE`，不静默回退硬编码专家；无 provider、无 Desktop 写入。 | `.pstack/tasks/T08/result.md`；[evidence.md](evidence.md) 离线分发探针退出码 |
| T09 | Workbench experts list | T05, T08 | Not started | 扩展 Workbench（`public/workbench.html` + `.workbench/agentos/spec003/backend.js` 或新增读取接口）：只读展示 generated registry 的专家列表（id/type/domain/categoryId/source/version/hash/synced_at/NEW-TO-BUILD 标记），条目数与 registry 一致（26）；`npm.cmd run check:workbench` exit 0（Tab 可切、390px 无溢出、任务行/状态与 `specs/004-expert-knowledge-supply/tasks.md` 解析一致）；不把 Workbench 作为验收授权凭据。 | `.pstack/tasks/T09/result.md`；[evidence.md](evidence.md) Workbench 验收输出 |
| T10 | Offline invocation smoke (provider-free) | T08, T09 | Not started | 无模型/无 provider 离线 smoke：调用分发面解析并输出至少 1 个 agent 条目与 1 个 team 条目（覆盖 `dsh-plugin-dev`/`fullstack-architects` 等真实映射或 NEW 占位）；验证条目总数 >=20；验证 registry 缺失负对照 fail-closed；全程无 provider 调用、无 Desktop/默认 profile 写入；命令 exit 0 并输出退出码/条目数。 | `.pstack/tasks/T10/result.md`；[evidence.md](evidence.md) smoke 命令、输出与退出码 |
| T11 | Tests (registry validation / drift / schema) | T04, T05, T06 | Not started | 新增测试（planned `test/experts-registry.test.ts`）：schema 字段/类型校验、total>=20 与每域>=4、team lead/memberAgents 保留、provenance 字段完整性、hash/drift `--check` 正负对照、生成物手改检测；`npm.cmd test` exit 0、0 fail，记录 pass 数。 | `.pstack/tasks/T11/result.md`；[evidence.md](evidence.md) 测试输出与 pass/fail 数 |
| T12 | Docs pointers (+ stack sync if needed) | T08, T09, T11 | Not started | 更新必要文档指针（如 `docs/stack.md` 与 `.workbench/agentos/spec003/backend.js` 的 `get_stack`；AGENTS.md 仅必要指针）说明 WorkBuddy 专家供给与同步流程；链接可达、无悬空引用；若新增技术/规程则同步 Workbench 技术栈 Tab；不改 specs/001–003 的账本。 | `.pstack/tasks/T12/result.md`；`git diff --stat` 范围核对 |
| T13 | Council closure review | T02–T12 | Not started | S2/S3/S4 对同一最终候选并行独立复核：复跑 build/test/drift/smoke/check:workbench（如适用）；blocker 三态收口或明确记录缺失；不得多数压过可验证反例；未通过项保持 open/blocked，不签“完成”。 | `.pstack/tasks/T13/result.md`；[evidence.md](evidence.md) closure 段 |
| T14 | Handoff / evidence closure | T13 | Not started | `result.md`（按 `docs/agents/templates/result.md`：结论 → 改了什么 → 验证 → 产物 → 跳过与假设 → 被否决方案 → 下一步）与最终 `evidence.md` 完整：每条验收有真实命令/退出码/fail 数/字节数；明确未运行项（真实模型/live A1 仍 NOT_RUN）；确认 Spec 003 T06/T07 仍 Blocked 且未改动。 | `.pstack/tasks/T14/result.md`；最终 [evidence.md](evidence.md)；[tasks.md](tasks.md) 状态更新 |

## Dependency DAG（显式）

```text
T01 ──> T02 ──> T03 ──> T04 ──> T05 ──> T06
                     │             │
                     ├──> T07 <───┘   (Spec 002 T2-03 decision 也指向 T07)
                     │      │
                     │      └──> T08 ──> T10
                     │             │      ^
                     └─────────────┼──────┘
                                   ├──> T09 ──> T10
                                   └──> T12
T04/T05/T06 ──> T11 ──> T12
T02–T12 ──> T13 ──> T14
```

## 约束备注

- 全部状态为 **Not started**（spec-only PR；不实现 `experts/`、`scripts/sync-experts.mjs`、运行时或 Workbench 改动）。
- Spec 003 的 **T06 (Live A1 run) / T07 (Council closure) 保持 Blocked**，本 spec 不改 `specs/003-native-delegation/tasks.md` 或其 evidence；Spec 004 的离线供给证据不得冒充 A1。
- 任何实现任务若发现 WorkBuddy 源路径/字段缺失：写 `UNKNOWN` 或保留 `NEW-TO-BUILD` + `TO-SOURCE-IN-TASK`，禁止编造；如 T2-03 决策未落盘，T07 保持 Not started/Blocked 并在任务包写明。
