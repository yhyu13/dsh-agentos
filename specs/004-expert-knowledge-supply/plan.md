# Spec 004 Plan — AgentOS Expert Knowledge Supply (WorkBuddy Integration)

Status: **DRAFT spec-only**（基线 `76c626b`；本文件不授权实现）。需求见 [spec.md](spec.md)，任务账见 [tasks.md](tasks.md)，证据见 [evidence.md](evidence.md)。本计划与 Spec 003 的会话顺序表风格一致：S0 为 coordinator，其余为 worker/reviewer sessions；council-style 评审为独立上下文并行会话，不共享上下文、不投票压过反例。

## 1. Session Order（Wave1–Wave6）

| Wave | Sessions | 工作 | Exit condition | Evidence artifact |
|---|---|---|---|---|
| 1 | **S0 coordinator** + **S1 WorkBuddy source inventory** | 只读盘点本机 WorkBuddy 已安装专家与缓存：`C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/*/`（`.codebuddy-plugin/plugin.json`）与 `plugins/cache/experts/`；记录 name、expertType、displayName、categoryId、version、agentName、teamInfo、directory、license；识别已知 4 个 team。 | Inventory 冻结：根路径、发现数（13 个已安装专家 = 9 agent + 4 team；14 个 manifest；4 个 cache 副本）、team 列表、完整表格、精确命令均写入证据；WorkBuddy 目录零写入。 | [evidence.md](evidence.md#workbuddy-inventory)（及 `.pstack/tasks/T01/result.md`） |
| 2 | **S2 / S3 / S4 independent council-style review（parallel）** + **S0 normalize** | 并行独立评审 roster（>=20、5 域每域 >=4）、ID/categoryId、真实映射 vs NEW-TO-BUILD、task binding、schema v0 草案；每人生成独立 blocker list。S0 归一化为三态 blocker 矩阵（`RESOLVED` / `CONFIRMED_RISK` / `DISMISSED_PEDANTIC`），不做多数压过。 | 每位 reviewer 独立给出 blocker；S0 完成归一化；roster 与真实源映射冻结（无 source 条目必须绑定 `TO-SOURCE-IN-TASK`）；schema 进入 Wave3 冻结。 | `.pstack/tasks/T02/result.md`、[evidence.md](evidence.md)（Wave2 评审记录） |
| 3 | **S0 coordinator** + **S5 registry/schema owner** | 冻结 `experts/registry.yaml` schema 与字段 contract；冻结 generated artifact 布局；记录 Spec 002 T2-03 依赖决策（显式 supersede manifest part 或 include/merge）。 | Schema 与字段冻结；T2-03 依赖决策与 fallback 规则写入任务包；T03 验收命令/退出码明确。 | 本文件 §2–§4、`.pstack/tasks/T03/task.md` |
| 4 | **S6 import/sync worker** + **S0 review** | 实现 `scripts/sync-experts.mjs` 与 `experts/registry.yaml`（>=20，目标 26 条）；从 WorkBuddy 源只读导入真实条目，生成 `experts/generated/*.json`；NEW-TO-BUILD 只写 manifest 占位与 source task，不伪造来源。 | Registry 构建 >=20 条（本次 roster 26 条）；脚本幂等；生成物头部 `do_not_edit: true`；`node scripts/sync-experts.mjs --check` exit 0；不写 Desktop/默认 profile、不调用 provider。 | `.pstack/tasks/T04/result.md`、`.pstack/tasks/T05/result.md`、[evidence.md](evidence.md)（同步命令与退出码） |
| 5 | **S7 L2 data-driven + plugin dispatch worker** ∥ **S8 Workbench experts list worker**，随后 **S0 integration** | S7：重构 `src/l2-preset/expert.ts` 为 data-driven，接入 `src/plugin/index.ts` 的 Cordis `apply(ctx)` 分发面（tool/command）。S8：在 Workbench 增加专家列表表面（读取 generated registry）。S0 整合并验证 primary + fallback。 | 运行时能从 generated registry 解析 26 个条目并分发（team 保留 lead/member 语义）；Workbench 专家列表可展示 registry（含 provenance/type）；provider-free 离线 smoke 可运行；T2-03 决策已按 Wave3 记录处理。 | `.pstack/tasks/T07/result.md`、`.pstack/tasks/T08/result.md`、`.pstack/tasks/T09/result.md`、[evidence.md](evidence.md)（离线 smoke 与 Workbench 检查输出） |
| 6 | **S2 / S3 / S4 fresh closure review（parallel）** + **S0 handoff** | 对同一最终候选复跑：drift check（含负对照）、offline invocation smoke（provider-free）、`npm.cmd run build`、`npm.cmd test`、必要时 `npm.cmd run check:workbench`；检查 docs pointers / stack sync；写 handoff。 | 全部门禁 exit 0 / 0 fail，负对照 exit 非 0 且不覆盖正向回执；reviewer blocker 三态收口或明确记录缺失；handoff 记录实际状态、未运行项（真实模型/live A1 仍 NOT_RUN）；Spec 003 T06/T07 仍 Blocked 且未被改动。 | `.pstack/tasks/T13/result.md`、`.pstack/tasks/T14/result.md`、最终 [evidence.md](evidence.md) |

## 2. Data Flow and Dependencies（Mermaid）

```mermaid
flowchart LR
  T203["Spec 002 T2-03: orgos.yaml single-source-of-truth decision"] --> RM
  WI["WorkBuddy installed experts inventory"] --> RM["experts/registry.yaml manifest"]
  RM --> SY["import/sync script (scripts/sync-experts.mjs)"]
  SY --> GEN["experts/generated/*.json (not hand-edited)"]
  GEN --> RT["AgentOS runtime: L2 data-driven (src/l2-preset/expert.ts) + plugin dispatch (src/plugin/index.ts)"]
  RT --> WB["Workbench experts list (public/workbench.html)"]
  GEN --> WB
```

- 主链：WorkBuddy inventory → registry manifest → import/sync → AgentOS runtime（L2/plugin）→ Workbench surface。
- 依赖边：Spec 002 T2-03（`orgos.yaml` single-source-of-truth）决定 registry 是复用其 schema 还是显式 supersede manifest 部分；T07 在 T2-03 决策记录前不得接线。Spec 003 A1 为并行正交线，不阻塞本计划 Wave1–6，但 003 的 live delegation 仍优先，T06/T07 状态不被本 spec 修改。

## 3. Registry Schema and Runtime Dispatch Design

### 3.1 Manifest and generated artifacts

- 人工 manifest：`experts/registry.yaml`（planned，T03/T05），顶层 `schema_version`、`kind: ExpertRegistry`、`sync` 元数据、`experts[]`；每项字段：`id`、`type`、`domain`、`categoryId`、`displayName{zh,en}`、`source{plugin,path,version,hash,agentName,manifestPath,team?,license?}`、`provenance`、`entry{agentName,leadAgent?,memberAgents?,settings?}`、`sync{tool,synced_at,status}`。
- 生成物：`experts/generated/experts.generated.json`、`experts/generated/sync-manifest.json`（planned）；必须由 `scripts/sync-experts.mjs` 生成，头部 `generated_by` / `do_not_edit: true`，禁止手改；`node scripts/sync-experts.mjs --check` 检测漂移，exit 0 一致、exit 非 0 不一致。
- 真实源条目：`source.path` 指向 `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/<plugin>`，`source.version` 取 `plugin.json.version`，`source.hash` 对源专家文件集合做确定性 SHA-256；`license` 缺失写 `UNKNOWN`。NEW-TO-BUILD 条目：`sync.status: NEW_TO_BUILD`、`source.task: TO-SOURCE-IN-TASK`、未定字段写 `UNKNOWN`，不得编造。
- Spec 002 T2-03 决策：`experts/registry.yaml` 显式取代 legacy `orgos.yaml` 的 expert 相关 manifest 部分（12 个不存在资源）；若 T2-03 最终保留 `orgos.yaml` 根 loader，T07 以 include/loader merge 引用 registry，不复制条目（详见 spec.md §6）。

### 3.2 Runtime dispatch path（concrete, primary + fallback）

- **Primary（DSH 插件 + L2 data-driven）**：
  1. `src/plugin/index.ts` 的 Cordis `apply(ctx)`（当前 `inject = ['agents', 'tools']`）挂载专家分发模块（planned `src/plugin/experts-entry.ts` 或同类模块），注册窄通信面 tool/command；
  2. 分发面读取 `experts/generated/experts.generated.json`（由 `scripts/sync-experts.mjs` 生成）；
  3. `src/l2-preset/expert.ts` 的 `ExpertPreset` / `ExpertRunner` 重构为 data-driven：按 registry entry 构造 preset（保留 `allowedTools` / `deniedTools` / persona 语义，team 保留 lead/member 语义），不再只依赖 3 个硬编码常量；
  4. 宿主 tool/command 调用经 `ExpertRunner` 返回专家信息或受控执行结果；分发尝试/结果遵循 DSH ledger（model-visible means logged）与硬证据门禁。
- **Fallback（显式、fail-closed）**：
  1. 若 generated registry 缺失、schema 校验失败、drift check 非 0 或 `source`/provenance 不完整，分发入口返回明确 `BLOCKED_REGISTRY_UNAVAILABLE` / 校验错误并拒绝分发，**不得**静默用硬编码预设冒充 WorkBuddy 专家；
  2. `src/l2-preset/expert.ts` 现有 `SECURITY_EXPERT` / `MINIMALIST_EXPERT` / `ARCHITECTURE_EXPERT` 仅作为 legacy 兼容预设保留至 data-driven 迁移通过，不计入 26 条 roster，也不得标注为 WorkBuddy-sourced；
  3. Workbench 面（`public/workbench.html` + `.workbench/agentos/spec003/backend.js` 扩展示例/新增读取接口，planned）在 backend 不可用时展示 registry 快照状态/空态，不伪造专家运行结果。
- **Workbench surface**：现有 Workbench 有 6 Tab（总览 / 架构图 / 任务账 / 技术栈 / 协议 / 原始记录）；T09 增加/扩展「专家库（Experts）」视图，读取 generated registry 展示 id、type、domain、categoryId、source、version、hash、sync time、NEW-TO-BUILD 标记；仅只读投影，不是验收授权凭据。

## 4. Task Package Template and Done Gates

### 4.1 Task package template（docs/agents/manager-protocol.md + .pstack/tasks pattern）

- 遵循 `docs/agents/manager-protocol.md`：Owner / Manager / Driver / Verifier / Workbench 五角色；开工前写 `task.md`（目标 / 范围 / 非目标 / 可执行验收命令与期望退出码 / 风险级别 green|yellow|red / Owner / 截止 / 失败预案），存放于 `specs/004-expert-knowledge-supply/` 或 `.pstack/tasks/<id>/`（参考现有 `.pstack/tasks/T05d/{task,plan,roles,result}.md` 与 `evidence/README.md` 模式；本 spec PR 不创建这些实现任务目录）。
- 汇报触发仅 T1–T5；不可逆动作（强推、删数据、发布、真实付费调用）T5 硬停；Driver 未跑验收不得称完成；Verifier 独立复跑，不信“上次跑过”；高风险任务 Driver/Verifier 分离，不自签。
- 每个实现任务包至少包含：输入 / 输出 / 验收命令（期望退出码）/ 不动的边界（不写 Desktop/默认 DSH profile、不调用真实 provider、不改 specs/001–003）/ 失败预案（源路径缺失 → 标 UNKNOWN/NEW-TO-BUILD；drift → 修脚本而非手改生成物；T2-03 未决 → 保持 T07 未开始）。

### 4.2 Done gates（精确命令，Windows 使用 `npm.cmd`）

| # | 门禁 | 命令 | 通过条件 |
|---|---|---|---|
| 1 | 编译 | `npm.cmd run build` | exit 0 |
| 2 | 单元/回归测试 | `npm.cmd test` | 0 fail，记录 pass 数 |
| 3 | Workbench 验收（仅改 Workbench 时必需） | `npm.cmd run check:workbench` | exit 0：Tab 可切、390px 无溢出，任务行/状态与 `specs/<spec>/tasks.md` 解析一致（现有基线为 6 Tab / 8 行；T09 按 spec 004 的 14 项任务账校准） |
| 4 | 任务包与证据 | `result.md` + `specs/004-expert-knowledge-supply/evidence.md` | 每条验收有命令与真实退出码（证据分层，不互相冒充） |
| 5 | Spec 004 专项（实现阶段起生效） | `node scripts/sync-experts.mjs --check` | exit 0；负对照（故意改哈希/字段）exit 非 0 且不覆盖正向回执 |
| 6 | 离线分发 smoke（实现阶段起生效） | T10 定义的无模型 provider-free smoke 命令 | exit 0；不启动真实 provider、不写 Desktop profile |

### 4.3 Branch / PR rules

- 一个变更 = 从 `origin/main` 切出的分支 + worktree（`git worktree add ../AgentOS-wt-<name> -b feat/<name> origin/main`），不直接 push `main`；合入走 PR（`gh pr create --fill --base main`）或 Manager 明确授权快进；判断“已合入”只看 `origin/main`。
- 禁止：强推、删除远程分支、发布、真实付费 provider 调用（除非 Owner 以 T5 授权）；未过门禁/有未解 blocker 不得 push。
- 本 spec PR 为 docs-only（仅 `specs/004-expert-knowledge-supply/*`），不创建 PR、不改源码与 Spec 001–003 账本。
