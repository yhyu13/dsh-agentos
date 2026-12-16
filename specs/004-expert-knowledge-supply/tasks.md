# Spec 004 task ledger

Baseline: `510cee5868f57de5f94fb5b0ec6cd204d20174d5`（worktree HEAD，`origin/main` @ `510cee5`）。Normalized baseline: **0/14 completed (0%) — spec-only v2，T01–T14 全部 Not started**。本文件仅冻结任务账，不授权实现；本 PR 只改 `specs/004-expert-knowledge-supply/{spec,plan,tasks,evidence}.md`。

**Current status: 0/14 engineering tasks complete (0%) — T01–T14 Not started；无进行中任务。Spec 003 的 T06/T07 仍为 Blocked 且本 spec 不触碰其账本；Live A1 仍 0/5 NOT_RUN。**

| ID | Task | Depends on | Status | Acceptance | Evidence |
|---|---|---|---|---|---|
| T01 | Inventory freeze | — | Not started | 只读复核两处权威面并冻结：installed 根 `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/*/`（13 目录、plugin.json version/type/displayName）与 catalog `C:/Users/User/.workbuddy/app/cache/experts/manifest.json`（448 条、15 categories）；按 spec §4.1 词表逐 sub-domain 搜索（pet/shopping/romance/wedding/blue-collar/management/side-hustle/entrepreneur/music/film-tv/gaming/white-collar/OPC teams isOPC=94/team 24），输出 per-keyword count + top candidates（id/displayName/type/categoryId/plugin/members/version 或 ABSENT-IN-MANIFEST/MISSING-IN-MANIFEST）与 GAP 判定；WorkBuddy 目录零写入。 | [evidence.md](evidence.md)（inventory + catalog search 基线）；`.pstack/tasks/T01/result.md`（实现阶段复核） |
| T02 | 4-package supply matrix review | T01 | Not started | S2/S3/S4 独立 council-style 评审（独立上下文、不投票压过反例）：四包定义与用户面 ==4（F4）、**research-primary-归属-Work 检查（5 条研究条目 `primary_package`/`domain` 必须 = `working-career`（工作）、`capability_tags` 含 `research`、A/C/D 使用仅记 `reusable_by`/`borrowed_by` 借用，不得呈现为第 5 包或独立顶层层，F4）**、spec §5 矩阵与 §6 ledger 41 条按 `primary_package`（A 8 / B 14 含研究子层 5 / C 9 / D 10；每包 >=1 L2、>=1 L3、L4 composition 定义，F3）、§5.2 九项 GAP 的语义判定（假阳性排查：`pet`/`dating` 子串等不得冒充覆盖）、§7 routing examples 12 条；blocker 三态收口，GAP 处置与一票否决项落盘。 | `.pstack/tasks/T02/result.md`；[spec.md](spec.md) §5–§7 冻结口径；[evidence.md](evidence.md) Wave2 记录 |
| T03 | Registry schema freeze | T02 | Not started | 冻结 `experts/registry.yaml` schema（spec §8.2）：`id/type/primary_package(opc|working-career|entertainment|life)/tier(L2|L3)/capability_tags/reusable_by/subDomains/categoryId/displayName/source(plugin,path,version,hash,agentName,manifestPath,team?,license?)/provenance/entry/sync`（research 条目 `primary_package`=`working-career`、`capability_tags` 含 `research`、`reusable_by`/`borrowed_by` 列适用借用包；不设独立顶层层字段） + 顶层 `councils[]` compositions；三态条目口径（VERIFIED/CANDIDATE_NOT_INSTALLED/GAP_NEW_TO_BUILD）与 UNKNOWN/ABSENT-IN-MANIFEST 规则；记录 Spec 002 T2-03 决策（supersede 或 include/merge）；schema 校验样例命令 exit 0。 | [plan.md](plan.md) §3；`.pstack/tasks/T03/task.md` 与 schema fixture；[evidence.md](evidence.md) T03 段 |
| T04 | Import/sync script | T03 | Not started | 实现 `scripts/sync-experts.mjs`：只读读取 `experts/registry.yaml` 与本机 installed/catalog 源，生成 `experts/generated/experts.generated.json` 与 `sync-manifest.json`（`generated_by` / `do_not_edit: true`）；支持 `--check`；幂等（重复运行不改无关文件，`synced_at` 仅内容变化时更新）；不写 Desktop/默认 DSH profile、不调用 provider。 | `.pstack/tasks/T04/result.md`；[evidence.md](evidence.md) 同步命令/退出码/生成物哈希 |
| T05 | Registry build (supply >=20) | T03, T04 | Not started | `experts/registry.yaml` 含按 `primary_package` 计数的 41 条 ledger 条目（A OPC 8 / B 工作 14（含其研究子层 5 条，primary=`working-career`）/ C 娱乐 9 / D 生活 10）；VERIFIED 7 条 source 与 inventory 一致（版本取 plugin.json）；CANDIDATE 34 条标 `CANDIDATE_NOT_INSTALLED`（version=`ABSENT-IN-MANIFEST`）；GAP 9 项仅写占位 + `TO-SOURCE-IN-TASK`；四包主 `councils[]` compositions 齐备；计数校验命令输出按 `primary_package` total>=20（目标 41）且每包 L2/L3 非空、L4 composition 可解析。 | `experts/registry.yaml`、`experts/generated/*.json`（实现阶段）；[evidence.md](evidence.md) 计数检查输出 |
| T06 | Drift `--check` | T04, T05 | Not started | `node scripts/sync-experts.mjs --check` 在干净生成物上 exit 0；手改 generated 文件、过期 hash、篡改/缺失 provenance 或 primary_package/capability_tags/reusable_by/tier 字段（research 条目 `primary_package` 非 `working-career` 或 `capability_tags` 缺 `research`）时 exit 非 0；负对照不覆盖正向回执；重跑幂等不改无关文件。 | `.pstack/tasks/T06/result.md`；[evidence.md](evidence.md) 正向与负对照退出码 |
| T07 | Intent router + tier selection | T03, T05 | Not started | 实现 intent router + tier selection（planned 模块，如 `src/plugin/intent-router.ts`）：按 spec §4.1 冻结词表输出 `{package（即 primary_package）, tier, capability_tags?, reusable_by?, matchedSignals[]}`；四包 keyword lists（含 pet/shopping/romance/wedding/blue-collar/management/side-hustle/entrepreneur/music/film-tv/gaming/white-collar signals）、complexity cues 驱动 L2/L3/L4、research cues 触发工作包 B 研究子层（B 原生、A/C/D 借用）且不单独成包、不改变 primary（F4）；词表 data-driven 配置不写死；以 spec §7 十二条 examples 做路由自检，错包/错 tier 即返工回 T02 定性。 | `.pstack/tasks/T07/result.md`；[evidence.md](evidence.md) router 输出样例与退出码 |
| T08 | L2 data-driven wiring (depends Spec 002 T2-03) | T03, T05, **Spec 002 T2-03 decision** | Not started | 重构 `src/l2-preset/expert.ts` 为 data-driven：从 generated registry 按条目构造 `ExpertPreset`/`ExpertRunner`（保留工具边界/persona 语义）；T2-03 决策落地（registry 显式 supersede legacy `orgos.yaml` expert manifest 部分，或经确认的 include/loader merge），无复制双维护；决策未落盘前本 task 保持未启动；旧 L2 单测通过，`npm.cmd run build` exit 0、`npm.cmd test` 0 fail。 | `.pstack/tasks/T08/result.md`；[evidence.md](evidence.md) build/test 退出码与 T2-03 决策记录 |
| T09 | Plugin tiers L2/L3/L4 + escalation | T07, T08 | Not started | 在 `src/plugin/index.ts` 的 Cordis `apply(ctx)` 下挂载分发面（planned `src/plugin/experts-entry.ts` 或同类模块）：router → tier gate → L2 单 agent / L3 单 team（lead/members 不拍平）/ L4 council（`councils[]` compositions）分发，含 spec §4.2 escalation（L2→L3→L4，留痕）与降级规则；registry 不可用返回 `BLOCKED_REGISTRY_UNAVAILABLE`，GAP 未建成返回 `GAP_SUPPLY_NOT_BUILT` 并保留路由结论，禁止静默降级/邻域冒充；无 provider、无 Desktop 写入。 | `.pstack/tasks/T09/result.md`；[evidence.md](evidence.md) 离线分发探针输出与退出码 |
| T10 | Workbench 4-package surface | T05, T09 | Not started | 扩展 Workbench（`public/workbench.html` 等只读投影面）：按四包（OPC全能/工作/娱乐/生活）+ research 子层标识（research 条目 primary=`working-career`、`capability_tags` 含 `research`、以 `reusable_by` 展示可借用包）展示条目与 councils（id/type/primary_package/tier/categoryId/source/version 或 ABSENT-IN-MANIFEST/hash/synced_at/状态标记），条目数与 generated registry 一致；`npm.cmd run check:workbench` exit 0（Tab 可切、390px 无溢出、任务行/状态与 `specs/004-expert-knowledge-supply/tasks.md` 解析一致）；不作验收授权凭据。 | `.pstack/tasks/T10/result.md`；[evidence.md](evidence.md) Workbench 验收输出 |
| T11 | Routing tests (examples + negatives) | T07, T09 | Not started | 新增路由测试（planned `test/experts-routing.test.ts`）：spec §7 全部 12 条 examples 的 package+tier 断言（pet/shopping/romance/wedding/blue-collar/management/side-hustle/music/窄问句/多团队/跨包/生活多步骤）；负对照至少含：窄问句被拔高为 L4 必失败、跨包请求停在 L2 必失败、research 单独成包必失败、错包期望必失败（故意写错 exit 非 0 留痕）；`npm.cmd test` exit 0 / 0 fail 并记录 pass 数。 | `.pstack/tasks/T11/result.md`；[evidence.md](evidence.md) 测试输出与 pass/fail 数、负对照退出码 |
| T12 | Offline smoke (provider-free) | T09, T10 | Not started | 无模型/无 provider 离线 smoke：经分发面解析并输出 L2 agent、L3 team 与 L4 council composition 各至少一例（优先 VERIFIED 条目，如 `dsh-plugin-dev`/`ue-prod-team`）；验证包内条目总数 >=20、四包面与 registry 一致；验证 registry 缺失负对照 fail-closed；全程零真实 provider 调用、零 Desktop/默认 profile 写入；命令 exit 0 并记录输出。 | `.pstack/tasks/T12/result.md`；[evidence.md](evidence.md) smoke 命令、输出与退出码 |
| T13 | Docs pointers (+ stack sync if touched) | T09, T10, T11 | Not started | 更新必要文档指针（`AGENTS.md` 仅必要指针、`docs/stack.md` 与 Workbench 技术栈面 `get_stack` 仅当本变更触及技术栈时同步）；说明四包路由、registry/sync 流程与 GAP 清单；链接可达、无悬空引用；不改 specs/001–003 账本。 | `.pstack/tasks/T13/result.md`；`git diff --stat` 范围核对；[evidence.md](evidence.md) T13 段 |
| T14 | Council closure + handoff | T02–T13 | Not started | S2/S3/S4 对同一最终候选并行独立复核（独立上下文）：复跑 build/test/routing tests/drift/smoke/check:workbench（如适用），逐项核对 F1–F4；blocker 三态收口或明确记录缺失，不得多数压过可验证反例；`result.md`（结论 → 改了什么 → 验证 → 产物 → 跳过与假设 → 被否决方案 → 下一步）与最终 `evidence.md` 完整（真实命令/退出码/fail 数/字节数）；明确未运行项：真实模型/live A1 仍 NOT_RUN，Spec 003 T06/T07 仍 Blocked 且未改动。 | `.pstack/tasks/T14/result.md`；最终 [evidence.md](evidence.md)；[tasks.md](tasks.md) 状态更新 |

## Dependency DAG（显式）

```text
T01 ──> T02 ──> T03 ──> T04 ──> T05 ──> T06
                     │           │
                     ├──> T07 ───┤
                     │      │    │
                     │      └──> T09 ──> T10 ──> T12
                     │           ^      │
                     └──> T08 ───┘      ├──> T11
              (Spec 002 T2-03 decision ──> T08)
T07/T09 ──> T11 ──> T13
T09/T10/T11 ──> T13
T02–T13 ──> T14
```

## 约束备注

- 全部状态为 **Not started**（spec-only v2 PR；不实现 `experts/`、`scripts/sync-experts.mjs`、router、运行时或 Workbench 改动）。
- **Spec 003 的 T06（Live A1 run）/ T07（Council closure）保持 Blocked**（见 `specs/003-native-delegation/tasks.md` 当前状态：5/8、T05 In progress、T06/T07 Blocked、Live A1 0/5 NOT_RUN）；本 spec 不改其 tasks/evidence/ledger，Spec 004 离线证据不得冒充 A1。
- 实现中发现源路径/字段缺失：写 `UNKNOWN` / `ABSENT-IN-MANIFEST` 或保留 `GAP-NEW-TO-BUILD` + `TO-SOURCE-IN-TASK`，禁止编造；T2-03 决策未落盘前 T08 保持 Not started 并在任务包写明；GAP 条目的路由结论保留、执行状态明示未建成（spec §5.2、R5）。
