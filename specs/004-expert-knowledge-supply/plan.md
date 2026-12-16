# Spec 004 Plan — AgentOS Expert Knowledge Supply (Four-Package L2/L3/L4 Routing)

Status: **DRAFT spec-only v2 (4-package routing)**（基线 `510cee5868f57de5f94fb5b0ec6cd204d20174d5`；本文件不授权实现）。需求见 [spec.md](spec.md)（§3 四包、§4 tier 规则、§5 供给矩阵、§6 ledger、§7 routing examples），任务账见 [tasks.md](tasks.md)，证据见 [evidence.md](evidence.md)。会话顺序与 Spec 003 plan 同风格：S0 为 coordinator，其余为 worker/reviewer sessions；独立评审为独立上下文并行会话，不共享上下文、不投票压过可验证反例（F1–F4/F2b 命中即 blocker）。

## 1. Session Order（Wave1–Wave6）

| Wave | Sessions | 工作 | Exit condition | Evidence artifact |
|---|---|---|---|---|
| 1 | **S0 coordinator** + **S1 inventory worker** | Inventory freeze：只读复核两处权威面——installed 根 `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/*/`（13 个目录、`.codebuddy-plugin/plugin.json` 版本/type）与 catalog `C:/Users/User/.workbuddy/app/cache/experts/manifest.json`（448 条、15 categories）；按 spec §4.1 词表做 per-sub-domain 搜索（pet/shopping/romance/wedding/blue-collar/management/side-hustle/entrepreneur/music/film-tv/gaming/white-collar/OPC teams），输出 count + top candidates 与 GAP 判定；冻结结果写入 evidence。 | Inventory 冻结：根路径、installed 13 目录与版本、catalog 448/15、OPC teams 24 条清单、每 sub-domain 的 CANDIDATE/GAP 判定均落盘；WorkBuddy 目录零写入、零 provider 调用。 | [evidence.md](evidence.md)（inventory + catalog search 段）；`.pstack/tasks/T01/result.md` |
| 2 | **S2 / S3 / S4 independent council-style review（parallel）** + **S0 normalize** | Taxonomy + supply matrix council review：并行独立评审四包定义、§5 矩阵与 §6 ledger（41 条按 `primary_package`：A 8 / B 14 含工作包 B 下研究能力子层 5 条 / C 9 / D 10；每包 L2/L3/L4；research primary 归属 B 工作（`working-career`）检查——不得呈现为第 5 包或独立顶层层，A/C/D 使用仅记 borrowing）、§5.2 九项 GAP（NEW-TO-BUILD 范围与绑定 task）、§7 routing examples 与 F1–F4/F2b（含 §4.4 composer 输入/规则/降级口径）；每人独立 blocker list，S0 归一化为三态矩阵（`RESOLVED` / `CONFIRMED_RISK` / `DISMISSED_PEDANTIC`），不做多数压过。 | 每位 reviewer 独立给出 blocker；S0 完成归一化；四包/L2-L3-L4/GAP 清单冻结（GAP 面过大的 sub-domain 允许标 `CONFIRMED_RISK` 并保留 NEW-TO-BUILD task）；schema 进入 Wave3。 | `.pstack/tasks/T02/result.md`；[evidence.md](evidence.md)（Wave2 评审记录） |
| 3 | **S0 coordinator** + **S5 registry/schema owner** | Registry schema freeze：冻结 `experts/registry.yaml` schema（v2+correction 字段：`primary_package`、`tier`、`capability_tags`、`reusable_by`、`subDomains`、`composer{}` 规则配置（§4.4，无固定组合名单）+ v1 的 source/provenance/entry/sync 全字段，见 spec §8.2；research 条目 `primary_package`=`working-career` 且 `capability_tags` 含 `research`，无独立顶层层字段）；冻结 generated artifact 布局；记录 Spec 002 T2-03 决策（supersede manifest part 或 include/merge）。 | Schema 与字段 contract 冻结；T2-03 决策与 fallback 规则写入任务包；schema 校验样例命令 exit 0；§4.4 composer 规则（eligible_statuses=[VERIFIED,IMPORTED]（CANDIDATE NOT dispatchable、GAP fail-closed）、min_teams=2、soft_cap_teams=4 且 ≥5 须审批记录（approver/scope/expiry-or-count/reason）、无硬上限编码、coordinator fallback chain 与 `coordinator_source` 取值、degradation、output contract 字段）在 schema 层可表达，registry 不存任何固定组合名单。 | 本文件 §3、`.pstack/tasks/T03/task.md` |
| 4 | **S6 import/sync worker** + **S0 review** | Import/sync + registry build：实现 `scripts/sync-experts.mjs` 与 `experts/registry.yaml`（41 条按 `primary_package`：A 8 / B 14 含其研究子层 5 条 / C 9 / D 10）；从 installed 源只读导入 VERIFIED 7 条、从 catalog 导入 CANDIDATE 34 条（标 `CANDIDATE_NOT_INSTALLED`、version=`ABSENT-IN-MANIFEST`）、GAP 9 项写占位 + task 绑定；生成 `experts/generated/*.json`；实现 `--check` drift（手改/过期 hash 必检出，负对照必备）。 | Registry 构建：按 `primary_package` 合计 >=20（目标 41）且每包 L2/L3 齐备、L4 composer 可达（每包 dispatch-eligible VERIFIED/IMPORTED teams>=2；CANDIDATE 34 条仅 catalogued/would-be、不可 dispatch）或 degradation/install-needed（`CANDIDATE_NOT_INSTALLED`）明示（F3）；research 条目 primary 须为 B 工作（F4）；脚本幂等；`node scripts/sync-experts.mjs --check` exit 0、手改负对照 exit 非 0；不写 Desktop/默认 profile、不调用 provider。 | `.pstack/tasks/T04/result.md`、`.pstack/tasks/T05/result.md`、`.pstack/tasks/T06/result.md`；[evidence.md](evidence.md)（同步/drift 命令与退出码） |
| 5 | **S7 router worker** ∥ **S8 L2/plugin wiring worker** ∥ **S9 Workbench surface worker**，随后 **S0 integration** | Wiring：S7 实现 intent router + tier selection（utterance → package → tier gate，词表以 spec §4.1 冻结、复杂度 cues 驱动 tier；research cues 触发工作包 B 研究子层——B 包原生调用、A/C/D 以 reuse/borrowing 借用，不改变 primary）；S8 重构 `src/l2-preset/expert.ts` 为 data-driven 并在 `src/plugin/index.ts` 的 Cordis `apply(ctx)` 下实现 L2/L3/L4 tiers + escalation + **L4 dynamic composer**（spec §4.4：按信号+eligible registry 状态动态组队，min 2、soft cap 4、≥5 须审批记录后 dispatch、未批 >4 degrade-or-block、无硬上限编码；仅 VERIFIED/IMPORTED 入选，CANDIDATE 仅 would-be 列示；含 eligibility/diversity/coordinator fallback chain（`teamInfo.leadAgent`→`agentName`→`members.role=lead`→具名 `FALLBACK_DESIGNATED`，`coordinator_source` 落账）synthesis/blocker-convergence 冲突规则、output contract 落账与 `L4->L3->L2` degradation；依赖 T2-03 决策按 Wave3 落地；team 保留 lead/members 语义；registry 不可用/GAP 未建成时 fail-closed 明示 BLOCKED/GAP）；S9 实现 Workbench 四包面（只读投影四包 + tier + provenance）。S0 整合并验证 primary + fallback。 | Router 能把 spec §7 十二条 examples 路由到正确 package+tier；L2/L3/L4 分发可达（离线）；L4 composer 输出含 selected ids + coordinator（含 `coordinator_source`，FALLBACK_DESIGNATED 具名）+ per-team rationale（≥5 时含审批记录、CANDIDATE 仅 would-be 列示）；Workbench 四包面展示与 registry 一致；`npm.cmd run build` exit 0；无 provider、无 Desktop 写入。 | `.pstack/tasks/T07/result.md`～`T10/result.md`；[evidence.md](evidence.md)（router 输出与离线分发探针） |
| 6 | **S2 / S3 / S4 fresh closure review（parallel）** + **S0 handoff** | Verification：对同一最终候选复跑 routing tests（含负对照与 **composer falsifier tests**：同输入不同 registry 状态 → selected 集合变化、degraded registry(dispatch-eligible<2) → L3 fallback 且 `degraded_reason` 留痕、GAP-only 能力 → `GAP_SUPPLY_NOT_BUILT` fail-closed、≥5 队审批门（记录 approver/scope/expiry-or-count/reason 后 proceed；未批第 5 队 degrade 至 4 或 block、禁止 silent >4）、硬上限编码必失败、candidate-only → `CANDIDATE_NOT_INSTALLED` degrade/block 且 CANDIDATE 入选必失败、lead-less coordinator（具名 FALLBACK_DESIGNATED 后 proceed；`coordinator_source` 缺失/匿名或自封必失败），F2b/F3）、drift check、offline provider-free smoke、`npm.cmd run build`、`npm.cmd test`、必要时 `npm.cmd run check:workbench`；检查 docs pointers / stack sync；评审收口（三态收口）+ handoff。 | 全部门禁 exit 0 / 0 fail；routing tests 十二条正例全过且负对照（错包、错 tier、篡改期望、composer 变异/降级/GAP/审批门/candidate-only/coordinator_source 六类）按预期失败并留痕；reviewer blocker 三态收口或明确记录缺失；handoff 记录实际状态与未运行项（真实模型/live A1 仍 NOT_RUN；Spec 003 T06/T07 Blocked 未改动）。 | `.pstack/tasks/T11/result.md`～`T14/result.md`；最终 [evidence.md](evidence.md) |

Wave 间依赖：Wave2 冻结四包/GAP 清单 → Wave3 schema 以冻结口径为据；Wave4 的 registry 构建以 Wave3 schema 为据；Wave5 三路并行均以 Wave4 generated registry 为据，S8 的 L2 data-driven 接线另依赖 Spec 002 T2-03 决策（Wave3 已记录口径，未落盘前 T08 保持未启动）；Wave6 对 Wave5 最终候选复跑，不引入新范围。

## 2. Data Flow and Dependencies（Mermaid）

```mermaid
flowchart LR
  U["User utterance"] --> R["Intent router (package signals + complexity cues)"]
  R --> PA["Package A: OPC All-in-One"]
  R --> PB["Package B: Work"]
  R --> PC["Package C: Entertainment"]
  R --> PD["Package D: Life"]
  RS["工作包B研究子能力（可跨包复用） primary_package=working-career"]
  RS -->|"primary 归属"| PB
  PA -.->|"L3/L4 借用 reuse"| RS
  PC -.->|"L3/L4 借用 reuse"| RS
  PD -.->|"L3/L4 借用 reuse"| RS
  PA --> TG["Tier gate"]
  PB --> TG
  PC --> TG
  PD --> TG
  RS --> TG
  TG --> L2["L2 single expert (agent)"]
  TG --> L3["L3 one expert team (team)"]
  TG --> L4["L4 dynamic composer (signals+eligible registry -> selected teams, degrade L4->L3->L2)"]
  L2 --> DI["Dispatch: src/plugin/index.ts + src/l2-preset (data-driven)"]
  L3 --> DI
  L4 --> DI
  DI --> WB["Workbench 4-package surface"]
  WI["Installed + catalog inventory"] --> RM["experts/registry.yaml"]
  RM --> SY["sync-experts.mjs"]
  SY --> GEN["experts/generated/*.json"]
  GEN --> DI
  GEN --> WB
  T203["Spec 002 T2-03 orgos.yaml decision"] --> DI
```

- 主链：utterance → router → 四包节点 → tier gate（L2 agent / L3 team / L4 dynamic composer §4.4：按信号+eligible registry 动态选队，output contract 落账，`L4->L3->L2` degradation）→ dispatch（`src/plugin/index.ts` + `src/l2-preset/expert.ts` data-driven）→ Workbench 四包面。
- research 是工作包 B 下的研究能力子层（可跨包复用），不是独立侧层、永不单独成包：图中以 primary 实线边 `RS --> PB` 表明其归属 B 工作包（`primary_package=working-career`）；A/C/D 到该节点的虚线边表示 L3/L4 的 capability REUSE/borrowing，借用不转移 primary。research cues 由 router 结合已判定包触发（B 原生 / 其余包借用），不直接路由到独立 research 节点。
- 依赖边：Spec 002 T2-03（`orgos.yaml` single-source-of-truth 决策）指向 dispatch 接线；inventory → registry → sync → generated 是供给数据线，Wave4 产出供 Wave5 消费。Spec 003 A1 为并行正交线，不阻塞 Wave1–6，但其 live delegation 优先，T06/T07 状态不被本计划修改。

## 3. Registry Schema and Runtime Dispatch Design

### 3.1 Manifest and generated artifacts

- 人工 manifest：`experts/registry.yaml`（planned，T03/T05），顶层 `schema_version`、`kind: ExpertRegistry`、`sync` 元数据、`experts[]`、`composer{}`；每项字段以 spec §8.2 为准：`id`、`type`、`primary_package`（`opc|working-career|entertainment|life`；research 条目恒为 `working-career`）、`tier`（`L2|L3`，L4 由 §4.4 composer 运行时动态组队表达）、`capability_tags`（research 条目含 `research`）、`reusable_by`（research 条目列可借用包；亦记 `borrowed_by` 视角）、`subDomains[]`、`categoryId`、`displayName{zh,en}`、`source{plugin,path,version,hash,agentName,manifestPath,team?,license?}`、`provenance`、`entry{agentName,leadAgent?,memberAgents?,settings?}`、`sync{tool,synced_at,status}`；顶层 `composer{min_teams:2, soft_cap_teams:4, hard_max_teams:absent（无硬上限编码）, approval_required_above_soft_cap:true, eligible_statuses:[VERIFIED,IMPORTED], coordinator_rule（fallback chain + coordinator_source_values）, degradation:[L4,L3,L2], output_fields:[..., coordinator_source, would_be_candidates, team_count_approval, ...]}` 只存规则与界值，不存固定组合名单（旧 `councils[]` 已 SUPERSEDED，F2b）。
- 生成物：`experts/generated/experts.generated.json`、`experts/generated/sync-manifest.json`（planned），由 `scripts/sync-experts.mjs` 生成，头部 `generated_by` / `do_not_edit: true`，禁止手改；`--check` 漂移检测 exit 0/非 0 口径同 v1。
- 条目状态（dispatch eligibility）：VERIFIED 条目 `source.path` 指向 installed 根目录、version 取 plugin.json、hash 已同步；IMPORTED 条目已安装后 registry-synced——VERIFIED/IMPORTED 为仅有 dispatch-eligible 状态；CANDIDATE 条目记录 catalog id/plugin/categoryId、version=`ABSENT-IN-MANIFEST`、`status: CANDIDATE_NOT_INSTALLED`，catalogued/would-be only、NOT dispatchable，永不入选 `selected_team_ids`（Option B，spec §4.4/§8.2）；GAP 条目 `status: GAP_NEW_TO_BUILD` + `source.task: TO-SOURCE-IN-TASK`。license 缺失一律 `UNKNOWN`。
- Spec 002 T2-03 决策：`experts/registry.yaml` 显式取代 legacy `orgos.yaml` 的 expert 相关 manifest 部分（12 个不存在资源）；若 T2-03 最终保留 `orgos.yaml` 根 loader，T08 以 include/loader merge 引用 registry，不复制条目（spec §11）。

### 3.2 Router、tier gate 与 dispatch path（concrete, primary + fallback）

- **Primary（router → tier gate → 插件分发）**：
  1. **Intent router + tier selection**（planned 模块，如 `src/plugin/intent-router.ts`，T07）：按 spec §4.1 词表（四包 sub-domain signals + complexity cues + research cues）输出 `{package（即 primary_package）, tier, capability_tags?: string[], reusable_by?: string[], matchedSignals[]}`（research cues 命中且已判定包为 A/C/D 时，输出借用标记但不改写被借用条目 `primary_package`）；词表与 cues 为 data-driven 配置（随 registry/manifest 冻结），不写死在分发逻辑里；
  2. **Tier gate**：L2 → 单 agent 条目；L3 → 单 team 条目（保留 lead/members）；L4 → **dynamic composer**（spec §4.4：按 primary/secondary 包、sub-domain tags、complexity/risk signals、constraints、eligible registry（仅 VERIFIED/IMPORTED；CANDIDATE 仅 would-be 列示、永不入选）、failure history 动态组队（min 2、soft cap 4、≥5 须审批记录后 dispatch、未批 >4 degrade-or-block `TEAM_COUNT_APPROVAL_MISSING`、无硬上限编码），coordinator 按 fallback chain 定并记 `coordinator_source`（FALLBACK_DESIGNATED 具名）做 synthesis，output contract 落账；dispatch-eligible<2/无可指定 coordinator(`NO_COORDINATOR`)/candidate-only(`CANDIDATE_NOT_INSTALLED`)/budget 不足时 `L4->L3->L2` degradation 留痕）；执行中按 spec §4.2 escalation 规则升档并留痕；
  3. `src/plugin/index.ts` 的 Cordis `apply(ctx)` 挂载分发面（planned `src/plugin/experts-entry.ts` 或同类模块），读取 `experts/generated/experts.generated.json`；
  4. `src/l2-preset/expert.ts` 重构为 data-driven：按 registry entry 构造 preset，保留工具边界与 persona 语义（tier 执行语义一并保留）。分发尝试/结果遵循 DSH ledger（model-visible means logged）与硬证据门禁。
- **Fallback（显式、fail-closed）**：
  1. generated registry 缺失、schema 校验失败、drift 非 0、分发目标为未建成 GAP 条目，或候选条目 provenance 不完整 → 返回明确 `BLOCKED_REGISTRY_UNAVAILABLE` 或 `GAP_SUPPLY_NOT_BUILT`（附所属包与缺口说明），路由结论（package/tier）仍照常给出但执行状态明示未建成；
  2. **禁止静默降级冒充**：目标 tier 为 L3/L4 而供给为 GAP 时，不得用单个邻域 agent 冒充团队/composer 完成件；邻域替代必须明示"邻域替代（adjacent）"并经用户可见输出标注（spec §6 邻域口径）；
  3. 现有 3 个硬编码 L2 预设仅作 legacy 兼容，不计入 41 条 ledger，不标为 WorkBuddy-sourced。
- **Workbench 四包面**：现有 Workbench 6 Tab 基础上增加/扩展四包视图（planned，T10）：按 `primary_package`（OPC全能/工作/娱乐/生活；research 条目 primary=工作、`capability_tags` 含 `research`，以 `reusable_by` 标识可借用包）只读展示条目与 composer 配置/最近输出（selected ids、coordinator 及 `coordinator_source`、per-team rationale、would-be CANDIDATE 列示与 ≥5 审批记录；id、type、tier、categoryId、source、version/hash、sync 时间、状态标记 VERIFIED/IMPORTED/CANDIDATE/GAP）。仅只读投影，不是验收授权凭据；改动 Workbench 时 `npm.cmd run check:workbench` 为必过门禁。

## 4. Task Package Template and Done Gates

### 4.1 Task package template（docs/agents/manager-protocol.md + .pstack/tasks pattern）

- 遵循 `docs/agents/manager-protocol.md`：Owner / Manager / Driver / Verifier / Workbench 五角色；开工前写 `task.md`（目标 / 范围 / 非目标 / 可执行验收命令与期望退出码 / 风险级别 green|yellow|red / Owner / 截止 / 失败预案），存放于 `specs/004-expert-knowledge-supply/` 或 `.pstack/tasks/<id>/`；汇报触发仅 T1–T5；不可逆动作 T5 硬停；Driver 未跑验收不得称完成；Verifier 独立复跑，高风险 Driver/Verifier 分离、不自签。
- 每个实现任务包至少包含：输入 / 输出 / 验收命令（期望退出码）/ 不动的边界（不写 Desktop/默认 DSH profile、不调用真实 provider、不改 specs/001–003）/ 失败预案（源缺失 → UNKNOWN/GAP；drift → 修脚本不手改生成物；T2-03 未决 → T08 保持未启动；routing 负对照失败 → 回到 Wave2 定性，不改测试期望蒙混）。

### 4.2 Done gates（精确命令，Windows 使用 `npm.cmd`）

| # | 门禁 | 命令 | 通过条件 |
|---|---|---|---|
| 1 | 编译 | `npm.cmd run build` | exit 0 |
| 2 | 单元/回归测试 | `npm.cmd test` | 0 fail，记录 pass 数 |
| 3 | Routing + composer tests | T11 定义的路由测试命令（planned `test/experts-routing.test.ts`） | spec §7 十二条 examples 全过（package+tier），含 over/under-routing 负对照与 composer falsifier 全项（变异→集合变化、降级→L3 fallback、GAP-only→fail-closed、≥5 审批/未批 degrade-or-block 与硬上限必失败、candidate-only `CANDIDATE_NOT_INSTALLED` 与 CANDIDATE 入选必失败、coordinator_source 缺失/匿名/自封必失败，F2b/F3）按预期失败并留痕 |
| 4 | Drift check | `node scripts/sync-experts.mjs --check` | exit 0；负对照（手改 generated/过期 hash）exit 非 0 且不覆盖正向回执 |
| 5 | 离线分发 smoke | T12 定义的 provider-free smoke 命令 | exit 0；不启动真实 provider、不写 Desktop profile；覆盖 L2 与 L3 各至少一条、L4 composer 输出可解析（selected ids+coordinator+`coordinator_source`+rationale） |
| 6 | Workbench 验收（仅改 Workbench 时必需） | `npm.cmd run check:workbench` | exit 0：Tab 可切、390px 无溢出、任务行/状态与 `specs/004-expert-knowledge-supply/tasks.md` 解析一致 |
| 7 | 任务包与证据 | `result.md` + `specs/004-expert-knowledge-supply/evidence.md` | 每条验收有命令与真实退出码（证据分层，不互相冒充） |

### 4.3 Branch / PR rules

- 一个变更 = 从 `origin/main` 切出的分支 + worktree（`git worktree add ../AgentOS-wt-<name> -b feat/<name> origin/main`），不直接 push `main`、不强推；合入走 PR 或 Manager 明确授权；判断"已合入"只看 `origin/main`。禁止删除远程分支、发布、真实付费 provider 调用（除非 Owner T5 授权）；未过门禁/有未解 blocker 不得 push。
- 本 spec PR 为 docs-only（仅 `specs/004-expert-knowledge-supply/*`）。
