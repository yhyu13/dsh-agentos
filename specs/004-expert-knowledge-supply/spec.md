# Spec 004 - AgentOS Expert Knowledge Supply (WorkBuddy Expert Integration)

Status: DRAFT spec-only, no implementation authorized by this file alone. Baseline HEAD `76c626b`（2026-12-16 pull 后；历史基线 `1a8636e` v1.0.0-baseline）。Spec 002 T2-03 与 Spec 003 A1 均未完成，本文件不改变其状态。相关文件：[plan.md](plan.md)、[tasks.md](tasks.md)、[evidence.md](evidence.md)。

## 1. Problem Statement

AgentOS（DSH 插件 `@vibe-x/agentos-dsh`）已经具备 OrgOS / L1–L4 治理与 Workbench，但没有可用的专家名册（expert roster）：

1. `orgos.yaml` 引用了 **12 个不存在的资源**：`organization/{manifest.yaml,charter.md,governance.yaml}`（3）、`agents/{red-team-reviewer,minimalist-advocate,security-auditor,sdd-synthesizer}`（4）、`councils/adversarial-board`（1）、`workflows/{spec-kit-sdd-flow.yaml,blind-review-3way.yaml}`（2）、`protocols/{adversarial-protocol.md,evidence-gate-rules.md}`（2）。根目录下 `organization/`、`agents/`、`councils/`、`workflows/`、`protocols/` 全部不存在，且 `orgos.yaml` 不在 npm `files` 发布清单内。
2. `src/l2-preset/expert.ts` 只有 3 个硬编码预设（`SECURITY_EXPERT`、`MINIMALIST_EXPERT`、`ARCHITECTURE_EXPERT`）和 `ExpertRunner`，不是 data-driven，也不读取任何 manifest/registry。
3. 仓库内不存在 WorkBuddy 专家/技能包（no `experts/` registry、no sync script、no generated expert artifacts），也没有把本机已安装 WorkBuddy 专家导入 AgentOS 的路径。

结果：用户与 Agent 无法通过现有 DSH 插件 / L2 preset / Workbench 调用具名专家（named specialist experts），更无法使用来自 WorkBuddy 的专家知识（expert knowledge），包括单专家（agent）与专家团（team）两种形态。

## 2. Goal

AgentOS 能在运行时通过现有 DSH 插件与 L2 preset 机制，发现（discover）、加载（load）并分发（dispatch）**至少 20 个 WorkBuddy-sourced 专家 / 专家团**（单专家 AND team-type groups），覆盖 **5 个领域**（OPC、Working/Career、Research、Entertainment、Personal Life），并具备可核验的 provenance、versioning 与 evidence。该能力是 **offline-first knowledge supply**（离线优先知识供给）：导入与运行不要求真实 provider 调用、不写入用户 Desktop profile、不依赖实时 WorkBuddy 进程。

## 3. Initial Roster (PLANNED — not yet built)

Roster 字段：`id`（kebab-case）、`displayName`（zh / en）、`type`（`agent` | `team`）、`categoryId`（12 个合法值之一：`01-ProductDesign`、`02-Engineering`、`03-GameSpatial`、`04-DataAI`、`05-MarketingGrowth`、`06-ContentCreative`、`07-SalesCommerce`、`08-FinanceInvestment`、`09-OperationsHR`、`10-ProjectQuality`、`11-SecurityCompliance`、`12-IndustryConsultant`）、`knowledge source`（已存在的 WorkBuddy 插件名 + 路径；无匹配则 `TO-SOURCE-IN-TASK`）、`status`。**所有条目均为 PLANNED，本 spec PR 不创建专家正文、不写入 registry、不接线运行时。**

已映射的真实 WorkBuddy 源来自本机只读 inventory（详见 [evidence.md](evidence.md)）：根路径 `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/`；真实源条目保留 plugin.json 原始 `displayName`、`type`、`categoryId`、`agentName` 与版本，不发明任何 plugin.json 字段。

### 3.1 OPC / 一人公司（5 条，>=4）

| id | displayName (zh / en) | type | categoryId | knowledge source | status |
|---|---|---|---|---|---|
| `opc-strategy-coach` | OPC 战略教练 / OPC Strategy Coach | agent | `12-IndustryConsultant` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `solopreneur-ops` | 一人公司运营顾问 / Solopreneur Operations Advisor | agent | `09-OperationsHR` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `indie-hacker-growth` | 独立开发者增长顾问 / Indie Hacker Growth Advisor | agent | `05-MarketingGrowth` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `personal-brand-content` | 个人品牌内容顾问 / Personal Brand Content Strategist | agent | `06-ContentCreative` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `dsh-plugin-dev` | DeepSeek Harness 插件开发团 / DeepSeek Harness Plugin Dev Team | team | `02-Engineering` | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/dsh-plugin-dev` (v2.1.0) | PLANNED（真实源已映射，未导入） |

### 3.2 Working / Career（5 条，>=4）

| id | displayName (zh / en) | type | categoryId | knowledge source | status |
|---|---|---|---|---|---|
| `resume-interview-coach` | 简历与面试教练 / Resume & Interview Coach | agent | `09-OperationsHR` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `workplace-communication` | 职场沟通教练 / Workplace Communication Coach | agent | `09-OperationsHR` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `project-manager` | 项目经理 / Project Manager | agent | `10-ProjectQuality` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `code-reviewer` | 代码评审员 / Code Reviewer | agent | `02-Engineering` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `fullstack-architects` | 全栈架构交付专家团 / Full-Stack Architecture Delivery Team | team | `02-Engineering` | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/fullstack-architects` (v1.0.1) | PLANNED（真实源已映射，未导入） |

### 3.3 Research（5 条，>=4）

| id | displayName (zh / en) | type | categoryId | knowledge source | status |
|---|---|---|---|---|---|
| `deep-research-analyst` | 深度研究分析师 / Deep Research Analyst | agent | `12-IndustryConsultant` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `paper-reviewer` | 论文评审专家 / Paper Reviewer | agent | `12-IndustryConsultant` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `data-analyst` | 数据分析师 / Data Analyst | agent | `04-DataAI` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `competitive-landscape` | 竞争格局研究员 / Competitive Landscape Researcher | agent | `12-IndustryConsultant` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `deepseek-harness-expert` | DeepSeek 内核架构师 / DeepSeek Harness Architect | agent | `02-Engineering` | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/deepseek-harness-expert` (v1.0.1) | PLANNED（真实源已映射，未导入） |

### 3.4 Entertainment（6 条，>=4）

| id | displayName (zh / en) | type | categoryId | knowledge source | status |
|---|---|---|---|---|---|
| `game-designer` | 游戏设计师 / Game Designer | agent | `03-GameSpatial` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `story-script-writer` | 故事/剧本编剧 / Story & Script Writer | agent | `06-ContentCreative` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `video-creator` | 视频创作顾问 / Video Creator | agent | `06-ContentCreative` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `aigc-artist` | AIGC 视觉艺术家 / AIGC Artist | agent | `06-ContentCreative` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `ue-prod-team` | 虚幻引擎专家团 / Unreal Engine Expert Team | team | `03-GameSpatial` | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/ue-prod-team` (v1.0.0) | PLANNED（真实源已映射，未导入） |
| `ui-design-fullstack-team` | UI 设计全栈专家团 / UI Design Fullstack Team | team | `01-ProductDesign` | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/ui-design-fullstack-team` (v1.0.1) | PLANNED（真实源已映射，未导入） |

### 3.5 Personal Life（5 条，>=4）

| id | displayName (zh / en) | type | categoryId | knowledge source | status |
|---|---|---|---|---|---|
| `fitness-nutrition-coach` | 健身营养教练 / Fitness & Nutrition Coach | agent | `12-IndustryConsultant` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `life-finance-planner` | 个人财务素养规划师 / Personal Finance Literacy Planner | agent | `08-FinanceInvestment` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `travel-planner` | 旅行规划师 / Travel Planner | agent | `12-IndustryConsultant` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `learning-coach` | 学习教练 / Learning Coach | agent | `12-IndustryConsultant` | TO-SOURCE-IN-TASK (NEW-TO-BUILD) | PLANNED |
| `shouyu-mentor` | 授渔 / Mentor | agent | `02-Engineering` | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/shouyu-mentor` (v1.0.0) | PLANNED（真实源已映射，未导入） |

### 3.6 Roster 汇总

| 领域 | 条目数 | 下限 | 其中真实源映射 | 其中 NEW-TO-BUILD |
|---|---|---|---|---|
| OPC / 一人公司 | 5 | >=4 | 1 (`dsh-plugin-dev`, team) | 4 |
| Working / Career | 5 | >=4 | 1 (`fullstack-architects`, team) | 4 |
| Research | 5 | >=4 | 1 (`deepseek-harness-expert`, agent) | 4 |
| Entertainment | 6 | >=4 | 2 (`ue-prod-team`, `ui-design-fullstack-team`, team) | 4 |
| Personal Life | 5 | >=4 | 1 (`shouyu-mentor`, agent) | 4 |
| **Total** | **26** | **>=20** | **6（4 teams + 2 agents）** | **20** |

## 4. Knowledge Sourcing Rules（禁止编造）

### 4.1 Authoritative source 与 inventory

- **唯一权威来源（authoritative source）**：本机已安装 WorkBuddy 专家，位于 `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/*/`，每个专家含 `.codebuddy-plugin/plugin.json`；以及 `C:/Users/User/.workbuddy/plugins/cache/experts/` 下的缓存副本（cache）。
- Spec 编写时已执行只读 inventory（read-only inventory，不写 WorkBuddy 目录、不启动 WorkBuddy）。观察到：marketplace 下 13 个已安装专家目录（9 个 `agent` + 4 个 `team`）；14 个 `plugin.json` manifest（`ui-design-fullstack-team` 同时存在根 `plugin.json` 与 `.codebuddy-plugin/plugin.json` 重复 manifest）；`plugins/cache/experts` 下 4 个缓存副本（`feishu-doc-expert`、`fullstack-architects`、`skill-maker-engineer`、`unreal-system-engineer`）。完整清单、字段、版本与原始命令见 [evidence.md](evidence.md)。
- `C:/Users/User/.workbuddy/app/cache/experts/manifest.json` 是 WorkBuddy 市场目录缓存（metadata cache，观察到 448 个 catalog experts、15 个 categories），**不是已安装专家**，不作为 roster 的已存在源；只作未来 NEW-TO-BUILD 取材线索。
- 已知真实 team：`dsh-plugin-dev`、`fullstack-architects`、`ue-prod-team`、`ui-design-fullstack-team`，4 个均已映射进 roster。
- **映射规则**：能在 inventory 找到语义匹配的真实专家 → 写入真实插件名、真实路径、真实版本与真实 plugin.json 字段；找不到匹配 → `NEW-TO-BUILD`，knowledge source 写 `TO-SOURCE-IN-TASK`，由后续 task 补来源与正文，不得伪造 WorkBuddy 包名/路径。
- **NEVER invent**：不得编造 `plugin.json` 字段、`agentName`、`teamInfo`、agent IDs、版本、路径或 license。未知字段一律写 `UNKNOWN`。例如 inventory 中 `unreal-system-engineer` 的 `plugin` 字段缺失 → `UNKNOWN`；多数插件未声明 `license` → `UNKNOWN`（`skill-maker-engineer` 为 `MIT`；`unreal-system-engineer` 缓存存在 `license/agency-agents.LICENSE`，内容为 MIT / msitarzewski，需作为 provenance note 记录而非猜测）。

### 4.2 Knowledge import model（spec-level）

采用 **manifest-driven registry**：人工评审的 manifest `experts/registry.yaml`（planned，T03/T05 创建）是名册与来源的 single source of truth；运行时产物由 import/sync script 从 WorkBuddy 源生成，**generated files 不得手改**。

每个 expert 的 registry entry 至少包含：

| 字段 | 说明 |
|---|---|
| `id` | kebab-case 稳定 ID（与 spec roster 一致） |
| `type` | `agent` 或 `team`（保留原 `expertType`） |
| `domain` | `opc` / `working-career` / `research` / `entertainment` / `personal-life` |
| `categoryId` | 12 个固定 categoryId 之一 |
| `displayName` | `{zh, en}`（真实源与 plugin.json 一致；NEW-TO-BUILD 在 T02 评审冻结） |
| `source` | `{plugin, path, version, hash, agentName, manifestPath, team?, license?}`；NEW-TO-BUILD 时 `status: NEW_TO_BUILD`、`source: {task: "TO-SOURCE-IN-TASK"}`，其余字段为 `UNKNOWN` 或省略，不得编造 |
| `source.version/hash` | 版本取源 `plugin.json` 的 `version`；hash 为同步脚本对源专家文件集合计算的确定性内容摘要（如 SHA-256），用于 provenance 与 drift 检测 |
| `provenance` / `license` | 来源 plugin 名称、路径、license note；未声明写 `UNKNOWN` |
| `entry` | `agentName`；team 额外保留 `leadAgent`、`memberAgents`、`settings`（如源存在）语义，不拍平为单 agent |
| `sync` | `tool`（同步脚本名/版本）、`synced_at`（ISO-8601 timestamp）、`status`（`IMPORTED` / `NEW_TO_BUILD`） |

生成物（runtime artifacts，planned）：`experts/generated/experts.generated.json`（运行时读取）与 `experts/generated/sync-manifest.json`（哈希/时间戳/统计）；头部包含 `generated_by` 与 `do_not_edit: true`。导入脚本（planned）`scripts/sync-experts.mjs`：读取 `experts/registry.yaml` 与本机 WorkBuddy 源，生成上述产物；必须幂等（idempotent），重复执行不改变无关文件（除 `synced_at` 仅在内容变化时更新）。Drift check 命令（planned）：`node scripts/sync-experts.mjs --check`，一致 exit 0，任一字段/哈希/文件漂移 exit 非 0；生成物被手改必须被检出。

## 5. Requirements and Falsifiers

| ID | Required result | Falsifier |
|---|---|---|
| R1 Discovery | 名册 >=20 条、覆盖 5 个领域且每域 >=4 条；每条要么解析到 inventory 真实存在的 WorkBuddy 源目录，要么显式标记 `NEW-TO-BUILD` 并绑定 source task（`TO-SOURCE-IN-TASK`）。 | 任一条目没有 source / 来源路径不存在 / 某领域 <4 条 / 总数 <20。 |
| R2 Type fidelity | 严格保留 `agent` vs `team` 类型；team 保留 lead / `memberAgents` / settings 语义（`expertType`、`agentName`、`teamInfo.leadAgent`、`teamInfo.memberAgents`），团队按 lead 编排、成员在 registry 中具名，不被拍平。 | team 被当作单 agent 运行，或 lead 未具名/丢失成员列表。 |
| R3 Provenance | 每个条目记录 source plugin 名称 + version + path + sync timestamp + license note + 内容 hash；任意字段缺失即失败，源或生成物变化未更新 hash 必须被检出。 | 缺少任一 provenance 字段，或 stale hash / 源变更未被检测。 |
| R4 Runtime dispatch path | 存在具体可执行的调用链（HOW）：DSH 插件 `src/plugin/index.ts` 的 Cordis `apply(ctx)` 注册分发面 → 读取生成 registry → L2 preset data-driven（`src/l2-preset/expert.ts` 重构）→ 宿主 tool/command 结果；另含 Workbench surface（`public/workbench.html` 专家列表）；明确 primary 与 fallback 路径及文件路径。 | 无法给出具体调用路径/文件，或仅有文档无入口；fallback 静默使用硬编码专家冒充 WorkBuddy 专家。 |
| R5 Sync and drift | 导入脚本幂等；`node scripts/sync-experts.mjs --check` 在一致时 exit 0、漂移/手改时 exit 非 0（负对照必须存在）；不修改无关文件。 | 重跑改变无关文件，或生成物漂移未被检出。 |
| R6 Safety | 不授权/不触发任何 live-provider spend；不写用户 Desktop profile 或默认 DSH profile；娱乐/生活类内容带 disclaimer；医疗/财务类只做一般信息与素养教育，不给 directive medical/financial advice。 | 脚本或运行路径授权付费调用、写 Desktop profile，或输出指令性医疗/财务建议。 |
| R7 Evidence | 每条验收断言都在 [evidence.md](evidence.md) 记录真实命令输出、退出码、fail 数、字节数；证据分层（本地单元测试 ≠ 原生分发探针 ≠ 无模型 Web ≠ 真实模型 A1），不互相冒充。 | 声称通过但没有退出码/命令输出，或把某层证据冒充另一层。 |

## 6. Scope and Dependencies

- **依赖 Spec 002 T2-03（`orgos.yaml` single-source-of-truth）**：T2-03 计划把 L2 presets 改为解析 `orgos.yaml`，但尚未完成（`specs/002-deterministic-governance-refactor/tasks.md` 中 `- [ ]`）。本 spec 决策：`experts/registry.yaml` **显式取代（explicitly supersede）** legacy `orgos.yaml` 的 expert 相关 manifest 部分（`resources.agents` / `resources.councils` 等 12 个不存在资源）；理由：(1) 这些路径全部不存在且 `orgos.yaml` 不在 package `files` 中；(2) 专家名册需要独立 provenance/sync/generated 管线与 WorkBuddy 源哈希，不应与治理组织资源混为一个文件；(3) registry 采用兼容的 `schema_version` / `kind: ExpertRegistry` 命名；若 T2-03 决策仍以 `orgos.yaml` 为根 loader，则 T07 通过 include/loader merge 引用 `experts/registry.yaml`，不重复维护条目。T07 必须等待并记录 T2-03 决策后再接线。
- **与 Spec 003 A1 正交**：Spec 003 live delegation 仍是优先级；Spec 004 是 **offline-first supply**（导入/注册/离线分发），不依赖真实模型调用，不改变 Spec 003 的 T06/T07 Blocked 状态，也不得用本 spec 的离线证据冒充 A1。
- **Constitution compliance**（`.speckit/constitution.md`）：
  - Orthogonal Control and Observation：registry/import 是声明式数据与构建工具，不替代 L1–L4 control plane；真实分发动作与 verdict 仍走 DSH 事件账本（model-visible means logged）；Workbench 只是 Observation Plane 投影，不产生新的授权/verdict。
  - Hard Evidence Gate：inventory、同步、drift、测试、构建均以真实命令与退出码为证据；未知写 `UNKNOWN`，未运行写 `NOT_RUN`。
  - Physical Isolation in Council Reviews：Wave2/Wave6 的 council-style 评审采用独立上下文，专家知识只作为输入资料，不共享评审上下文、不绕过 L3/L4 盲审隔离。

## 7. Non-goals

- 不在本 spec PR（docs-only）编写 20+ 专家的正文/提示词/skill 内容（仅冻结 IDs、来源映射与 manifest 设计）。
- 不做 marketplace 发布、上传、上架 WorkBuddy/AgentOS 任何包。
- 不做任何真实 provider 调用、付费测试或 live A1 运行。
- 不编辑 `specs/001-*`、`specs/002-*`、`specs/003-*` 的 tasks/evidence/ledger；不改 `.speckit/`、`src/`、`public/`、`scripts/`、`package.json`。
- 不在此 spec 中实现运行时、不创建 `experts/`、`scripts/sync-experts.mjs` 或 Workbench 代码（均留给 T01–T14 实现 PR）。

## 8. Spec Acceptance

- `spec.md`、`plan.md`、`tasks.md` 内容一致：roster IDs 与 tasks 覆盖项一致，T01–T14 与 plan Wave1–6 对应，无悬空引用。
- Inventory 真实证据已附于 [evidence.md](evidence.md)：包含精确命令、根路径、总发现数、team 列表、完整表格与每域计数。
- Roster 计数检查：total >=20 且 5 个 domain 各 >=4（本次观察到 total 26；OPC 5 / Working 5 / Research 5 / Entertainment 6 / Personal 5）。
- 仓库门禁：`npm.cmd run build` exit 0；`npm.cmd test` exit 0（记录 pass 数）；仅 `specs/004-expert-knowledge-supply/*` 新增。
