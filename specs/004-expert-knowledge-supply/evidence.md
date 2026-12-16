# Spec 004 evidence register

Evidence date: 2026-12-16。Revision: **v2 (4-package routing)**，docs-only 修订，未实现 runtime、未调用 provider、未写 WorkBuddy/Desktop/默认 DSH profile。证据分层（不互相冒充）：(A) isolated worktree 创建与源工作区未触碰证明；(B) catalog/inventory 只读实查（Step 1）；(C) 文档自检计数；(D) 仓库 build/test 基线复跑。以上均不是 live A1，也不是专家运行时已实现的证明；Spec 004 实现任务 T01–T14 全部仍 Not started。

## 1. Isolated worktree（STEP 0，源工作区只读）

| Step | Command | Observed | Exit |
|---|---|---|---|
| 源初始状态 | `git -C C:/Git-repo-AI/DSH_Plugin/dsh-agentos status --short` | `?? specs/003-native-delegation/alignment-feedback/FEEDBACK-004.md`（仅此一项，与任务前提一致） | 0 |
| 源 HEAD（前） | `git log --oneline -3`（source） | `510cee5 docs(spec004): add expert knowledge supply spec for AgentOS` / `76c626b …` / `1a8636e …` | 0 |
| Fetch | `git fetch origin`（source） | 无新对象（exit 0） | 0 |
| 同步状态 | `git status -sb`（source） | `## main...origin/main` + `?? …FEEDBACK-004.md`；`HEAD=510cee5868f57de5f94fb5b0ec6cd204d20174d5 = origin/main`（不落后，无需亦未 pull） | 0 |
| 创建 worktree | `git worktree add C:/Git-repo-AI/DSH_Plugin/dsh-agentos-wt-spec004 -b docs/spec004-four-package-routing origin/main` | `HEAD is now at 510cee5`，新分支跟踪 `origin/main` | 0 |
| Worktree 列表 | `git worktree list` | `…/dsh-agentos 510cee5 [main]` + `…/dsh-agentos-wt-spec004 510cee5 [docs/spec004-four-package-routing]` | 0 |
| Worktree 初态 | `git status --short`（worktree）/`git branch --show-current`/`git log --oneline -2` | clean（空输出）/ `docs/spec004-four-package-routing` / `510cee5`、`76c626b` | 0 |
| Deps | `npm.cmd ci --ignore-scripts --no-audit --no-fund`（worktree） | `added 6 packages in 1s` | 0 |

基线阅读（worktree 内）：`AGENTS.md`、`docs/stack.md`、`package.json`、`.speckit/constitution.md`、`docs/rules/{definition-of-done,evidence}.md`、`docs/agents/manager-protocol.md`、`specs/002-*/{spec,plan,tasks}.md`、`specs/003-native-delegation/{spec,plan,tasks}.md`、`specs/004-*` v1 四件。摘要：constitution 三原则 = Orthogonal Control/Observation、Hard Evidence Gate、Physical Isolation in Council Reviews (L3/L4)；Spec 002 moats = Dual-Purpose Ledger、Blocker Convergence（三态）、Lineage-Scoped Enforcement，T2-03（`orgos.yaml` single-source-of-truth）未完成（tasks 中 `- [ ]`）；Spec 003 A1.1–A1.5 五条 falsifier 齐备、T06/T07 Blocked、Live A1 0/5 NOT_RUN（tasks 当前状态行）；done gates = build exit 0 + test 0 fail +（改 Workbench 时）check:workbench + result/evidence 真实退出码，分支须从 `origin/main` 以 worktree 切出、禁直推 main/强推/真实付费（T5）。

## 2. Step 1 catalog 实查（read-only，448 条）

方法：Node 一次性脚本置于仓库外 `%TEMP%`（`C:/Users/User/AppData/Local/Temp/spec004-catalog-search.mjs`，weighted 多词搜索；`spec004-catalog-audit.mjs`，逐词子串计数 + 类目全表 + installed 对照；另有两段 `node -e` 复核 version 字段与易混词）。脚本只读 manifest 与 installed 根目录的 `plugin.json`，结果写 %TEMP% 文本文件；脚本在 commit 前删除（删除后于 §6 复核声明）。最终运行均 exit 0。

- Manifest 概览：`experts=448`（agent 394 + team 54）、`categories=15`、manifest `version=1.0.0`、文件 1,204,179 bytes。类目计数：`06-ContentCreative:48, 02-Engineering:45, 04-DataAI:44, 08-FinanceInvestment:39, 05-MarketingGrowth:37, 13-TencentZone:37, 12-IndustryConsultant:35, 11-SecurityCompliance:27, 03-GameSpatial:25, 10-ProjectQuality:25, 14-GlobalDevelopment:21, 01-ProductDesign:20, 07-SalesCommerce:17, 09-OperationsHR:17, 15-BackToSchool:11`（合计 448）。
- 版本字段：448 条中仅 3 条带 per-expert `version`（`MarketingReviewer` 1.0.1、`NewShareExpert` 3.0.0、`MigraQExpert` 1.1.6）；本 spec 引用的 catalog 条目版本一律 `ABSENT-IN-MANIFEST`（见 spec §6 ledger），未编造。
- installed 根（`C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/`）13 个目录：`deepseek-harness-expert, dev-engineer, dsh-plugin-dev, fde-llm-app-dev, feishu-doc-expert, fullstack-architects, git-essentials, shouyu-mentor, skill-maker-engineer, ue-prod-team, ui-design-fullstack-team, unreal-system-engineer, workbench-builder`。与 manifest 对照：仅 `unreal-system-engineer` 同时存在于 catalog（id `UnrealSystemEngineer`）；其余 12 个 installed plugin 在 manifest 中无对应条目（byPlugin=0，MISSING-IN-MANIFEST）——installed 以根目录为准。
- 今日复读的 installed 版本（plugin.json）：`dsh-plugin-dev` team v2.1.0、`fullstack-architects` team v1.0.1、`ue-prod-team` team v1.0.0、`ui-design-fullstack-team` team v1.0.1、`deepseek-harness-expert` agent v1.0.1、`unreal-system-engineer` agent v1.0.1、`shouyu-mentor` agent v1.0.0（均 exit 0 复核）。

Per-keyword 凝练结果（count + 判定；候选明细见 spec §5/§6，原始逐条输出留 %TEMP% 不入仓）：

| Sub-domain（搜索词） | Count（审计后） | Top candidates / 判定 |
|---|---|---|
| pet（宠物/猫/狗/pet/cat/dog） | 真实 **0**（`宠物/兽医/宠物医生/猫咪/狗狗/养猫/养狗=0`；`猫=1` 命中 `ChinaEcommerceOperationsExpert` 为假阳性；`狗=0`；`pet` 子串 20 条全为 `competition` 类假阳性；首轮 weighted 的 2 条为 `CATNetworkQualityAnalyst` 等假阳性） | **NO_MATCH（合格）→ GAP-NEW-TO-BUILD** |
| shopping（购物/导购/买手/shopping） | `购物/导购/选购=0`；`买手=1`（`ProgrammaticAdBuyer` 程序化广告买手，B2B 广告，语义不合格）；`种草=1`（`XiaohongshuOperationsExpert` 运营侧）；`shopping=1`（`LinkfoxExpertAmazonListingSpecialist` 卖家侧） | 消费者导购 **GAP-NEW-TO-BUILD** |
| romance（婚恋/恋爱/相亲/约会/romance/dating） | 中文全 0、`romance=0`；`dating=2` 为 `updating` 子串假阳性（`UserExperienceResearcher`、`EarningsReviewer`） | **NO_MATCH（合格）→ GAP** |
| wedding（婚礼/婚庆/wedding） | `婚礼/婚庆/wedding/新娘/伴娘/婚纱` 全部 **0** | **NO_MATCH → GAP** |
| blue-collar（蓝领/技工/电工/维修/司机/worker/technician） | `蓝领/技工/电工/维修/司机/技师/钳工/焊工/水电/空调/家电/technician/electrician/plumber` 全部 **0**（首轮 2 条命中为 HR/组学假阳性，审计剔除） | **NO_MATCH（合格）→ GAP** |
| management（管理/经理/领导力/manager/management/leadership） | **73** distinct（weighted 多词；agent 63 + team 10） | `PerfManagementExpert`、`ProductManagementExpert`(isOPC)、`SeniorProjectManager`、`SprintPriorityManager`、`StudioOperationsManager`；team `SmbTeam`(5,isOPC) → CANDIDATE 充足 |
| side-hustle（副业/自由职业/接单/side hustle/freelance/gig） | 字面全部 **0**（含 `副业/接单/freelance/gig`）；语义邻域（变现）首轮 3 条 | `ContentMonetizationTeam`(team,5,isOPC)、`ContentCreator`(isOPC) 邻域 CANDIDATE；专职接单 agent **GAP** |
| entrepreneur（创业/entrepreneur/startup/founder/一人公司） | `创业=5, entrepreneur=4, startup=4, founder=2, 一人公司=4`（去重 10 级） | `IndieFounderCoach`、`EntrepreneurshipCoach`(plugin `chuangye-manor`)、`InnovationStartupMentor`、`OpcTeam`(team,9,isOPC) → CANDIDATE 充足 |
| music（音乐/作曲/编曲/music/composer） | `音乐=1, music=1` 同为 `ChatcutVideoEditor`（视频生成语境顺带提音乐）；`作曲/编曲/作词/写歌/composer=0` | 专职作曲 **GAP**；`ChatcutVideoEditor`/`GameAudioEngineer` 仅邻域 |
| film-tv（影视/电影/短剧/编剧/screenplay/film） | `影视/电影/短剧/编剧/导演/screenplay/movie=0`；`film=1`（`VideoDissection` team，视频解剖邻域） | 专职编剧 **GAP**；`NarrativeDesigner`（游戏叙事，剧本本/Kent）邻域 CANDIDATE |
| gaming（游戏/game） | `游戏=9`（含 `GameDesigner`、`GameDevelopmentStudio` team）；`game` 子串 27；`03-GameSpatial` 类目全表 25 条 | `GameDesigner`、`GameDevelopmentStudio`(team,7)、`GameAudioEngineer` 等 CANDIDATE 充足；installed `ue-prod-team`/`unreal-system-engineer` 为 VERIFIED |
| white-collar（职场/白领/简历/面试/办公） | **16** distinct（agent 14 + team 2） | `ResumeAssistant`、`InterviewSimulator`、`IhrAiInterviewer`、`JobCompanionTeam`(team,5,isOPC) → CANDIDATE 充足 |
| OPC teams specifically | `isOPC=true` 共 **94**（agent 70 + team **24**） | 24 个 OPC team 的 plugin：`opc-team`(OpcTeam,9)、`content-monetization-team`(5)、`product-strategy-team`(6)、`smb-team`(5)、`job-companion-team`(5)、`video-gen-team`(4)、`ai-content-creator-team`(7)、`ai-data-copilot`(6)、`chatlaw-team`(6)、`citongshuopro`(5)、`content-creation-expert-prod`(5)、`content-distribution-team`(5)、`design-engine`(6)、`enterprise-legal-team`(9)、`gstack`(6)、`huashu-data-pro`(4)、`humanize-ppt-team`(7)、`invoice-verify-workbuddy`(5)、`promo-creator-team`(6)、`seo-content-team`(7)、`social-engagement-team`(5)、`software-company`(5)、`tax-compliance-team`(6)、`video-dissection`(3) |
| 补充：travel / fitness / finance-literacy / learning / research | travel 核心 3 agent（`LazyTravelPlanner`、`TcChengxinTravelExpert`、`TripStarAgent`）无 team；fitness 仅 `PersonalFitnessCoach`（健身+营养，41 分强命中）；finance-literacy 邻域 `FinanceAccountingExpert`(plugin `finance`)、`FinancialTracker`(isOPC)、`TaxComplianceTeam`(team,6,isOPC)；learning `StudyPlanner` 等 7 条，team `KetPrepTeam`(6)/`NcreExpert`(5)；research 相关 22 条，`GPTResearcherTeam`(team,7)、`DeepResearchExpert`、`EmpiricalResearchTeam`(team,8) | 生活包旅游/健身/学习/财务素养有 CANDIDATE 供给（旅游 team 记 GAP）；research 横切层供给充足 |

Catalog team 总量 54（agent 394）。所有 CANDIDATE 的 manifest 无 per-expert version（§2 上行 `ABSENT-IN-MANIFEST`）；所有 GAP 判定均有逐词 0 命中或假阳性剔除依据，未凭印象标记。

## 3. 文档自检（spec/plan/tasks 文本计量，exit 0）

命令：`node C:/Users/User/AppData/Local/Temp/spec004-selfcheck.mjs`（仓库外临时脚本，commit 前删除）。真实输出：

```text
LEDGER_TOTAL=36
LEDGER_PER_PACKAGE A=8 B=9 C=9 D=10
TIER A L2=4 L3=4
TIER B L2=5 L3=4
TIER C L2=5 L3=4
TIER D L2=7 L3=3
VERIFIED=6 CANDIDATE=30
L4_COMPOSITIONS_DEFINED=4/4
ROUTING_EXAMPLES=12
EXAMPLE_COVER 猫最近不爱吃饭=true
EXAMPLE_COVER 扫地机器人=true
EXAMPLE_COVER 约会前=true
EXAMPLE_COVER 电工证=true
EXAMPLE_COVER 排期上总吵架=true
EXAMPLE_COVER 接单做副业=true
EXAMPLE_COVER 原创小歌=true
TASKS_NOT_STARTED=14 TASK_ROWS=14
PLAN_NODES U=true R=true TG=true L4=true WB=true RL=true T203=true
SUPERSEDED_APPENDIX=true
```

- 包数 = 4（spec §3 表 A/B/C/D；research 以 `researchLayer` 横切层标记，F4）；供给总计 = ledger **36** 条（VERIFIED 6 + CANDIDATE 30），>= **20** 下限；每包 L2/L3 非空且 L4 composition 四包齐备（`Launch & Monetize`/`Career-Change`/`Ship-a-Game + Trailer`/`Life-Admin`，F3 包层面）；GAP cells 9 项见 spec §5.2。
- Routing examples = **12** 条（>=8），mandated 八场景逐条命中（pet/shopping/romance/wedding/blue-collar/management conflict/side-hustle 接单/music creation）+ 窄问句负对照 + 多团队 + 跨包 + 生活多步骤。
- plan.md mermaid 1 个代码块，含 utterance→router→四包节点→tier gate（L2 agent/L3 team/L4 council）→dispatch→Workbench、research 侧节点、Spec 002 T2-03 边；Wave1–6 六行会话序齐备。
- tasks.md T01–T14 共 14 行且全部 `Not started`（自检计数 14/14）。

## 4. Build and test（worktree 内复跑，docs-only 改动）

| Command | Exit | Observed |
|---|---|---|
| `npm.cmd ci --ignore-scripts --no-audit --no-fund` | 0 | `added 6 packages in 1s`（worktree，node_modules 不入仓） |
| `npm.cmd run build` | 0 | `> tsc`，无错误 |
| `npm.cmd test` | 0 | `# tests 55` / `# suites 4` / `# pass 55` / `# fail 0` / `cancelled 0` / `skipped 0` / `todo 0` |

注：55 个测试是仓库既有治理/演示单测基线（本 PR 未改代码，故与 v1 基线一致），**不是** Spec 004路由/registry 实现测试（T11 尚未开始）；Node 的 `UNDICI-EHPA` experimental warning 只出现在 stderr，不影响退出码。Workbench 未被改动，`check:workbench` 不适用（NOT_RUN，理由：本 PR 无 Workbench 改动）。

## 5. 改动范围与字节数（commit 前复核；最终以 commit 后 `git diff --stat` 为准）

- 修改文件仅 `specs/004-expert-knowledge-supply/{spec,plan,tasks,evidence}.md` 四件。commit 前 `git status --short`（worktree）为四件 `M`、无其他路径（见 §6）；`git diff --stat` 的最终数值以 commit 输出为准。
- 文件回读字节数（UTF-8）：`spec.md 41075 bytes`、`plan.md 14578 bytes`、`tasks.md 10789 bytes`、`evidence.md 14733 bytes`（evidence.md 字节数为定稿复测值，见 §6 复核命令）。
- **源工作区未触碰证明**（全程只读 + worktree add）：结束后 `git -C <source> status --short` 仍仅 `?? specs/003-native-delegation/alignment-feedback/FEEDBACK-004.md`，源 `HEAD=510cee5868f57de5f94fb5b0ec6cd204d20174d5`、分支 `main` 未变；该 untracked 文件未被 touch/move/stash/commit/delete。
- 临时脚本（`%TEMP%/spec004-catalog-search.mjs`、`spec004-catalog-audit.mjs`、`spec004-selfcheck.mjs` 及结果 txt）全部位于仓库外，commit 前删除；删除动作与复核在 §6 记录。

## 6. Commit 前复核（STEP 6 执行后回填）

- 临时文件删除：`Get-ChildItem $env:TEMP -Filter 'spec004-*'` 共 6 个文件（catalog-search/catalog-audit/selfcheck 三脚本 + 结果 txt，均在仓库外），`Remove-Item -Force` 后复查 `remaining: 0`（exit 0）。
- STEP6 复跑（worktree）：`npm.cmd run build` exit 0（`> tsc`）；`npm.cmd test` exit 0（`# tests 55 / # suites 4 / # pass 55 / # fail 0`，与 §4 一致）。
- `git status --short`（worktree，commit 前）：仅 `M specs/004-expert-knowledge-supply/evidence.md`、`M …/plan.md`、`M …/spec.md`、`M …/tasks.md` 四件，无其他改动路径。
- 源工作区复核：`git -C <source> status --short` 仍仅 `?? specs/003-native-delegation/alignment-feedback/FEEDBACK-004.md`，源 HEAD 仍 `510cee5868f57de5f94fb5b0ec6cd204d20174d5`（§5 未触碰证明在 commit 前持续成立）。

<!-- evidence-size-pad -->

## 7. Taxonomy correction — research primary 归属 Work（2026-12-16，append-only 订正）

> 本节为 2026-12-16 的追加订正，不回写、不篡改 §1–§6 的既有证据记录。§1–§6 中把 research 描述为独立侧向层的历史记录（原文旧称，含 §3 自检与 §2 补充行）保留原样供追溯；其 taxonomy 口径自本节起以 Owner correction 为准。spec 附录 A（SUPERSEDED）同样未改动。

- **Owner decision（原文要旨）**：

  > "Research primary taxonomy 归属 = Package B 工作 (working-career). Research is NOT a fifth user package and NOT an independent top-level taxonomy layer. Cross-package use by OPC/Entertainment/Life at L3/L4 is capability REUSE/borrowing only."

  Registry rule：research 条目 `primary_package`/`domain` = `working-career`（工作），`capability_tags` includes `research`，`reusable_by`/`borrowed_by` lists other packages where applicable。概念名统一为 **工作包 B 下的研究能力子层（跨包复用）**。F4 reword：fails if research appears as fifth user package OR if its primary 归属 is not Work。

- **Files changed（本轮 correction，仅此四件）**：

  | File | Correction |
  |---|---|
  | `spec.md` | (a) §1/§2 Goal 与 routing 澄清 primary 归属 vs reuse；(b) §5.1 Package B 行注明 5 条研究子层条目 sourced 于 B 并附借用注记；(c) §3.1 与 §5.3 改名为工作包 B 下的研究能力子层（跨包复用），条目保留、label primary=工作、reusable by 其他包；(d) §8.2 registry schema 新增 `primary_package`、`capability_tags`、`reusable_by`（含 `borrowed_by` 视角），删除原独立层字段与独立包值；(e) F4 按上行 reword；(f) §6 recount（见下）。Historical SUPERSEDED appendix 未改动。 |
  | `plan.md` | Mermaid research 节点改为“工作包B研究子能力（可跨包复用）”，primary 实线边指向 B Work 包，至 OPC/Entertainment/Life 的虚线 reuse 边；Wave2/Wave3（及一致性同步的 Wave4/Wave5、§3）措辞改为无独立顶层层。 |
  | `tasks.md` | T02 acceptance 新增 research-primary-归属-Work 检查；T03 schema 纳入 `primary_package`/`capability_tags`/`reusable_by`；T05/T06/T07/T10 同步新字段与计数口径。全部任务状态保持 Not started。 |
  | `evidence.md` | 本节 append-only 追加（本节自身）；§1–§6 未改写。 |

- **Recount by `primary_package`（matrix as edited 后实数，不预设总数）**：按 §6 ledger 行逐行计数——A OPC 8（#1–#8）、**B 工作 14（#9–#17 非研究 9 条 + #37–#41 研究子层 5 条）**、C 娱乐 9（#18–#26）、D 生活 10（#27–#36），**total 41**。其中研究子层 5 条（计入 B，不另计）：`DeepResearchExpert`（CANDIDATE，L2-equivalent）、`ArxivWatcher`（CANDIDATE，L2-equivalent）、`GPTResearcherTeam`（CANDIDATE，team members=7，L3-equivalent）、`EmpiricalResearchTeam`（CANDIDATE，team members=8，L3-equivalent）、`deepseek-harness-expert`（**SOURCED-VERIFIED**，agent v1.0.1，L2-equivalent）。按状态：SOURCED-VERIFIED 7 条（原 6 条 + `deepseek-harness-expert`）、CANDIDATE 34 条；§5.2 GAP 9 项不变且不计数。形态：B 共 L2×8、L3×6（含研究子层 L2-equivalent×3、L3-equivalent×2）。

- **Matrix sourcing unchanged otherwise**：本轮未新增、未替换、未删改任何条目的真实来源、plugin/version/categoryId/members 事实，亦未编造版本——唯一变化是 5 条研究条目的 primary 归属改计入 B 工作及其 registry 标签（`primary_package`/`capability_tags`/`reusable_by`）。§5.2 GAP 判定、§7 routing examples 的包/tier 结论、installed/catalog 实查记录（§2）均未改动。

- **Verification（本轮 correction 后、commit 前复跑，worktree `dsh-agentos-wt-spec004`，deps 已在位未重装 ci）**：

  | Command | Exit | Observed |
  |---|---|---|
  | `git status --short`（STEP 0，改动前） | 0 | clean（空输出）；branch `docs/spec004-four-package-routing`；HEAD `ae29aa6 docs(spec004): revise to four-package L2/L3/L4 expert routing` |
  | `git diff --stat`（correction 后、commit 前） | 0 | 仅 `specs/004-expert-knowledge-supply/{evidence,plan,spec,tasks}.md` 四件（终值以 commit 时 `git diff --stat`/commit 输出为准） |
  | `npm.cmd run build` | 0 | `> tsc`，无错误 |
  | `npm.cmd test` | 0 | `# tests 55` / `# suites 4` / `# pass 55` / `# fail 0` / `cancelled 0` / `skipped 0` / `todo 0`（与 §4 基线一致；本轮为 docs-only 改动） |

  文本检查：spec/plan/tasks 中不再把 research 呈现为独立顶层层（旧独立层字段与独立包值已删除）；残留旧称仅见 §1–§6 历史证据记录与 spec SUPERSEDED 附录（按要求未改动），明细以 commit 前 grep 输出为准。

## 8. External audit (dsh-expert-mode) + L4 dynamic composer correction（2026-12-16，append-only 追加）

> 本节为 2026-12-16 追加记录，不回写、不篡改 §1–§7 既有证据记录（§3 中旧固定组合名与旧计数为冻结历史记录，保留原样）。本轮为 comparative audit + spec revision，docs-only；未实现 runtime、未调用 provider、未写 WorkBuddy/Desktop/默认 DSH profile。完整 bidirectional 表、verdict、borrow/avoid 清单见 [spec.md](spec.md) §14（本节只给 pointer 与摘要）。

- **External repo identity**（clone 一次至 `C:/Users/User/AppData/Local/Temp/dsh-expert-mode-audit`，预检路径不存在、未删任何既存目录；clone 内零编辑、零安装器运行；复核时 `git status --short` 干净）：URL `https://github.com/Asher-2000/dsh-expert-mode`；默认分支 `main`（`symbolic-ref refs/remotes/origin/HEAD` 复核一致）；HEAD `ed9a19d64bb0fc1889ebcb1a998ca3716c56d299`，2026-09-07T14:26:38+08:00，subject `feat: 同步 VPS 09-03 方法论更新 — 17专家架构 + router 路由层 + 新增生图短视频全链路文档`；LICENSE 文件存在，MIT（L1 `MIT License`、L3 `Copyright (c) 2026 Asher-2000`，`package.json` license=MIT）；81 commits（2026-08-15..09-07）、tags `v0.1.0`..`v0.9.2`；manifests `package.json`(0.9.2，无 scripts 段）/`dsh.plugin.json`/`preset.yml`；入口 `lib/index.js` `apply()`；文档命令 `dsh plugin add dsh-expert-mode`、`npm install dsh-expert-mode`、手动拷贝、`python3 .expert-mode/comm/{bus,taskboard}.py`；无 build 命令。唯一运行：审计方只读离线 selftest `node .expert-mode/router/router-bootstrap-v34.selftest.mjs` → `SELFTEST PASS`、exit 0（运行后 clone `git status` 干净）；其运行时能力（router restrict 在宿主内强制程度）未实测，记 UNKNOWN。
- **D-scores 摘要**：外部仓 D1–D8 全 **1/2 (partial)**（D4 的 `delivery_check` 与 D3 的 taskboard/bus 为其中最强子部件，无一达 strong）。我方 spec-design / implementation：D1 2/0、D2 2/0、D3 1/0（legacy demo 原语 1）、D4 2/1（004 专项 0）、D5 2/1（004 领域项 0）、D6 1/1（专家扩展 0）、D7 1/1（用户 onboarding 0）、D8 1/1（004 runtime 0）——registry/router/composer 三者均为 PLANNED 未建（`experts/`、`scripts/sync-experts.mjs`、`src/plugin/intent-router.ts`、`test/experts-routing.test.ts` 经审计确认 ABSENT）。
- **Verdict / borrow / avoid**：full lists 见 spec.md §14。Verdicts：D1 ADAPT-THEN-LEARN、D2 DO-NOT-USE、D3 ADAPT-THEN-LEARN、D4 ADAPT-THEN-LEARN、D5 ADAPT-THEN-LEARN、D6 ADAPT-THEN-LEARN、D7 ADAPT-THEN-LEARN、D8 DO-NOT-USE（作标杆）。Borrow → 目标任务：`delivery_check` schema→T09/T11(M)；`classifyTask` 计票→T07(S)；taskboard 状态机→T09(L)；bus 黑板→T09(M)；quality-gates 独立性规则→T09/T11(S)；stage restrict→T09(M)；pack 完整性教训→T12(S)。Open unknowns（需 owner 决定）见 spec.md §14 末。
- **L4 dynamic rewrite summary**（owner ruling）：L4 由固定命名 council 改为 **Dynamic Team Composer**（spec.md §4.4）——Inputs：primary/secondary packages、sub-domain tags、complexity/risk signals、constraints（budget/tool/profile-isolation）、available sourced registry（仅 VERIFIED/CANDIDATE eligible，GAP fail-closed）、failure/escalation history。Rules：eligibility（包匹配或显式跨包 borrow 含 research-from-B）、diversity（主责 role 不重复）、size bounds（2–4，max=4 定义值）、coordinator=`lead team` 的 `leadAgent` synthesis（无静默合并）、conflict=未收口 `CONFIRMED_RISK` 阻断收口、degradation `L4->L3->L2` 留痕。Output contract：selected ids + coordinator + synthesis rule + per-team rationale + evidence refs 落账。Falsifiers：新增 **F2b**（组合与信号/registry 状态无关即失败）、**F3 重写**（无 eligible 规则或无 degradation 路径即失败）。旧名 Launch & Monetize Council / Career-Change Council / Ship-a-Game + Trailer Council / Life-Admin Council 全部标 SUPERSEDED；tier 名 L2/L3/L4 与 4 包不变；research-under-B 不变（§3.1/§5.3 未改口径）。
- **Files changed（本轮，仅此四件）**：

  | File | Change |
  |---|---|
  | `spec.md` | §4.2 L4 定义改 dynamic composer；新增 §4.4（inputs/rules/output contract/Ex1–Ex3 动态示例）；§4.3 新增 F2b、`F3` 重写；§5.1 四行 L4 列改 composer 出队 + 旧名 SUPERSEDED；§6/§7(E10/E11)/§8.2（`councils[]`→`composer{}`）/§10(R1/R2/R3/R5)/§11/§13 同步；新增 §14 External reference audit（D-scores + bidirectional 表 + verdict/borrow/avoid + open unknowns）。 |
  | `plan.md` | Wave5 S8 改 dynamic composer（含 degradation/output contract）；mermaid L4 节点改 dynamic composer；Wave6 verification 加 composer falsifier tests（变异/降级/GAP 三项并入负对照）；§3 registry/tier-gate/Workbench 文案同步去固定组合。 |
  | `tasks.md` | T02/T03/T05/T06/T07/T09/T10/T11/T12 acceptance 同步 composer 规则；T11 新增 composer falsifier tests 明细；T12 新增打包完整性核对；T14 更名 Closure review（ID/状态不变）。全部状态保持 Not started。 |
  | `evidence.md` | 本节 append-only 追加（本节自身）；§1–§7 未改写。 |

- **Verification（本轮 correction 后、commit 前复跑，worktree `dsh-agentos-wt-spec004` @ HEAD `378e030 docs(spec004): place research under Work package as reusable sub-layer`，deps 已在位）**：

  | Command | Exit | Observed |
  |---|---|---|
  | `npm.cmd run build` | 0 | `> tsc`，无错误（BUILD_EXIT=0） |
  | `npm.cmd test` | 0 | `# tests 55` / `# suites 4` / `# pass 55` / `# fail 0` / `cancelled 0` / `skipped 0` / `todo 0`（TEST_EXIT=0；55 为仓库既有基线，004 routing/composer 测试未建，T11 Not started） |
  | `git status --short`（worktree，改动前） | 0 | clean；branch `docs/spec004-four-package-routing` |
  | grep 固定组合名（`Launch & Monetize|Career-Change|Ship-a-Game|Life-Admin`，specs/004 四件） | 0 | spec.md 仅 §4.4/§5.1 的 SUPERSEDED 历史标记（&lt;label&gt; 合规）；plan.md/tasks.md 零命中；evidence.md §3 为冻结历史记录（append-only 不改）。`councils[]` 仅存“不存固定名单/已 SUPERSEDED”否定语境。research 第 5 包：全文均为否定表述（不是第 5 包/不成包），无正向呈现。 |

  源工作区未触碰证明（全程只读 status）：结束时 `git -C C:/Git-repo-AI/DSH_Plugin/dsh-agentos status -sb` 仍为 `## main...origin/main` + 仅 `?? specs/003-native-delegation/alignment-feedback/FEEDBACK-004.md`，源 HEAD 仍 `510cee5868f57de5f94fb5b0ec6cd204d20174d5`；该 untracked 文件未被 touch/stash/commit/move/delete。commit hash 与 push 结果见本轮 commit 输出（evidence 不预写未知 hash）。

## 9. Owner decision landing — L4 governance / CANDIDATE semantics / coordinator fallback（2026-12-16，append-only 追加）

> 本节为 2026-12-16 append-only 追加，不回写、不篡改 §1–§8。§8 中旧口径（"仅 VERIFIED/CANDIDATE eligible"、`max=4` 定义值、单一 `leadAgent` coordinator）为冻结历史记录，自本节起由下述 owner decisions **SUPERSEDED**，现行口径以 spec.md §4.4/§8.2/§14 当前文本为准。本轮 docs-only：未实现 runtime、未调用 provider、未写 WorkBuddy/Desktop/默认 DSH profile；仅改 `specs/004-expert-knowledge-supply/{spec,plan,tasks,evidence}.md` 四件。

- **Owner decisions（verbatim-ish）**：
  1. **L4 team count governance**："minimum 2 teams。NO hard maximum coded。Soft cap 4：compositions of 2-4 teams run autonomously；compositions of >=5 teams REQUIRE human approval recorded before dispatch（approver, scope, expiry/count, reason）；unapproved >4 must not dispatch — composer degrades or blocks with reason。Technical note：agent/team count has no architectural ceiling in the harness layer；practical limits are runtime resources：context window and synthesis load, token/cost budget, concurrency/rate limits, tool-call caps。Governance cap exists for manageability/verifiability, NOT technical inability。"
  2. **CANDIDATE runtime semantics — Option B adopted**："CANDIDATE means 'catalogued and content-known, but NOT installed/imported into local WorkBuddy sources, therefore NOT dispatchable'。Composer eligibility = VERIFIED (installed, hash synced) + IMPORTED (installed then registry-synced) only。CANDIDATE may be listed in discovery/rationale as 'would-be candidate pending install' but must never be selected into selected_team_ids；if the only covering entries are CANDIDATE, composer degrades (L4->L3->L2) or blocks fail-closed with reason CANDIDATE_NOT_INSTALLED, and emits an install-needed evidence entry。" Why：registry 是 single source of truth，dispatch 未安装条目等于对系统无法 load/hash-verify 的内容行动、违反 Hard Evidence Gate；Option A（dispatch on catalog metadata）rejected（manifest lacks version/license/prompts，host bundle content unseen）。
  3. **Coordinator fallback（never silent self-selection）**：L4 需 ONE synthesis owner（其 leadAgent 收集输出、消解冲突、owns final verdict/ledger entry；无则无 accountable synthesizer，silent merge 禁止）。Chain：1) `teamInfo.leadAgent`；2) `plugin.json agentName`（命名 team lead MD 时）；3) `members[] role=lead`；4) 皆无时 dispatch 前显式指定——另一支有 leadAgent 的 VERIFIED team 或 host/owner session，记 `coordinator_source = FALLBACK_DESIGNATED` + designator 身份（no anonymous fallback）；无指定则改选或 degrade（`NO_COORDINATOR`）。`coordinator_source ∈ {teamInfo.leadAgent, agentName, members.role=lead, FALLBACK_DESIGNATED}` 必记于每次 L4 输出。
- **Sections changed（本轮，仅此四件）**：

  | File | Change |
  |---|---|
  | `spec.md` | §2/§4.2 同步软上限与 CANDIDATE 口径；§4.4 新增 Option B 段（why + rejected A)、规则 1 eligibility 改 VERIFIED/IMPORTED-only、规则 3 改 min 2/无硬上限/soft cap 4/≥5 审批门（旧硬上限 SUPERSEDED）、规则 4 coordinator fallback chain + `coordinator_source`、规则 6 degradation 增 `CANDIDATE_NOT_INSTALLED`/`TEAM_COUNT_APPROVAL_MISSING`/`NO_COORDINATOR`、output contract 增 `coordinator_source`/`would_be_candidates`/`team_count_approval`；worked examples Ex1–Ex3 加 VERIFIED/IMPORTED 前提、新增 Ex4（≥5 审批后 proceed）/Ex5（未批 degrade-or-block）/Ex6（candidate-only degrade/block）/Ex7（lead-less 具名指定后 proceed）；F3 增硬上限/silent >4、CANDIDATE 入选、coordinator_source 缺失/匿名/自封三类 fail；§5 状态标记与 §5.1/§5.2/§6/§7(E10/E11) 同步；§8.2 status definitions（VERIFIED/IMPORTED eligible、CANDIDATE NOT dispatchable）+ `entry` coordinator 证据字段 + `composer{}` 改 `soft_cap_teams`/审批门/`eligible_statuses:[VERIFIED,IMPORTED]`；§10 R1/R3/R5、§13 同步；§14 三项 unknowns 标 resolved、remaining unknowns 保留（budget cap 数值归属、外部仓 restrict 宿主内强制程度 UNKNOWN）。 |
  | `plan.md` | Wave3 exit（schema 层 composer 规则）、Wave4 exit（dispatch-eligible 口径）、Wave5 S8（soft cap/审批门、CANDIDATE would-be、coordinator chain）与 exit、Wave6（新增审批门/硬上限、candidate-only、coordinator_source falsifier tests 及负对照六类）；§3.1 `composer{}` 与状态定义、§3.2 tier gate、§4.2 门禁 3/5 同步。 |
  | `tasks.md` | T02 评审项、T03 schema（soft cap/审批/无硬上限/eligible/coordinator_source）、T05（CANDIDATE 34 条计入 41 但 NOT dispatch-eligible、install-needed 路径）、T06 drift 篡改面、T07（router 不因 CANDIDATE 判可执行、不指定 coordinator/审批）、T09（composer 三项新规则全量验收）、T10（展示 coordinator_source/would-be/审批记录）、T11（Ex4–Ex7 falsifier tests 明细）。全部状态保持 Not started。 |
  | `evidence.md` | 本节 append-only 追加（本节自身）；§1–§8 未改写。 |

- **Recount unchanged（by `primary_package`，本轮未增删/替换任何 ledger 条目）**：total **41**（A OPC 8 / B 工作 14（含研究子层 5 条）/ C 娱乐 9 / D 生活 10）；SOURCED-VERIFIED 7 条、CANDIDATE 34 条、GAP 9 项不计数不变。本轮唯一变化是 CANDIDATE 的运行时语义（catalogued supply → 安装/导入前不 dispatch）与 composer 治理规则，不改变计数口径（CANDIDATE 仍计入 41 条 sourced supply，dispatch-eligible 仅 VERIFIED/IMPORTED 子集）。
- **Grep checks（本轮 commit 前，worktree 内现行文本）**：

  | Pattern | Observed |
  |---|---|
  | `max_teams\s*[:=]\s*4`（spec/plan/tasks） | **0 命中**——无硬上限数值写法的现行规则；残留 `max_teams` 字面仅 spec §8.2 `hard_max_teams: absent` 与 §14 "`max_teams` hard-cap definition — SUPERSEDED/removed"（均带 SUPERSEDED/absent 标记，合规） |
  | `VERIFIED,CANDIDATE` / `VERIFIED/CANDIDATE-only` / `2 <= teams <= 4` 等旧 eligible/size 写法的现行规则（spec/plan/tasks） | **0 命中**——现行均为 VERIFIED/IMPORTED-only + min 2/soft cap 4/≥5 审批门；唯一旧写法命中在 evidence §8 冻结历史行（本节已标 SUPERSEDED，append-only 未改） |
  | CANDIDATE-dispatchable 肯定式措辞（spec/plan/tasks） | **0**——现行 CANDIDATE 表述均为否定式（NOT dispatchable / 永不入选 `selected_team_ids` / 仅 would-be 列示） |
  | `coordinator_source`（spec/plan/tasks） | 已定义并贯穿：spec §4.4 规则 4/输出契约、F3、§8.2（`coordinator_source_values`）、§10 R3、§13、§14；plan Wave5/Wave6/§3；tasks T03/T05/T09/T11 等多处命中，取值集 `{teamInfo.leadAgent, agentName, members.role=lead, FALLBACK_DESIGNATED}` 一致 |

- **Verification（commit 前复跑，worktree `dsh-agentos-wt-spec004` @ HEAD `bbde13c docs(spec004): audit dsh-expert-mode and make L4 a dynamic composer`，deps 已在位未重装）**：

  | Command | Exit | Observed |
  |---|---|---|
  | `git status --short`（STEP 0，改动前） | 0 | clean（空输出）；branch `docs/spec004-four-package-routing`；HEAD `bbde13c` |
  | `npm.cmd run build` | 0 | `> tsc`，无错误（BUILD_EXIT=0） |
  | `npm.cmd test` | 0 | `# tests 55` / `# suites 4` / `# pass 55` / `# fail 0` / `cancelled 0` / `skipped 0` / `todo 0`（TEST_EXIT=0；55 为仓库既有基线，004 routing/composer 测试未建，T11 Not started） |
  | `git diff --stat`（commit 前） | 0 | 仅 `specs/004-expert-knowledge-supply/{evidence,plan,spec,tasks}.md` 四件（终值以 commit 输出为准） |

  源工作区未触碰证明（全程只读）：`git -C C:/Git-repo-AI/DSH_Plugin/dsh-agentos status -sb` 仍为 `## main...origin/main` + 仅 `?? specs/003-native-delegation/alignment-feedback/FEEDBACK-004.md`，源 HEAD 仍 `510cee5 docs(spec004): add expert knowledge supply spec for AgentOS`；该 untracked 文件未被 touch/stash/commit/move/delete。commit hash 与 push 结果见本轮 commit/push 输出（evidence 不预写未知 hash）。

## 10. Auto-fetch candidate lifecycle + dedicated Coordinator Agent（2026-12-16，append-only 追加；STEP 1 机制核查）

> 本节为 2026-12-16 append-only 追加，不回写 §1–§9。§9 的 Option-B permanent block 与 `members.role=lead` coordinator 合格口径自本节起 **SUPERSEDED**（历史保留、现行以 spec.md §4.4/§8.2 当前文本为准）。本轮 docs-only：未实现 runtime、未调用真实 provider、未写 WorkBuddy/Desktop/默认 DSH profile（STEP 1 全部只读）；仅改 `specs/004-expert-knowledge-supply/{spec,plan,tasks,evidence}.md` 四件；T01–T14 全部保持 Not started。STEP 0：worktree `C:/Git-repo-AI/DSH_Plugin/dsh-agentos-wt-spec004` 改动前 clean、branch `docs/spec004-four-package-routing`、HEAD `f94107f docs(spec004): land L4 governance, candidate semantics and coordinator fallback`（与任务预期一致）。

### STEP 1 机制核查表（Q1–Q4，证据分级 VERIFIED/INFERRED/UNKNOWN）

| Q | 结论 | Grade | 证据路径（只读实查） |
|---|---|---|---|
| Q1 专家 bundle 如何落盘 | (a) Catalog 元数据：宿主从 COS 拉 `expert_center.json` 缓存为 `manifest.json`+`metadata.json`（version 1.0.0、cachedAt 2026-12-01T12:31:21.938Z、`sourceSignature={baseUrl, manifestPath:/expert_center.json}`、`manifestHash` 64-hex、cacheFormatVersion 2；manifest version 1.0.0/lastUpdated 2026-08-18）。(b) Per-expert bundle：宿主 `ExpertBundleRuntime.ensureDownloaded -> downloadAndExtract` 按 `${baseUrl}/bundles/<plugin>.tar.gz` fetch（timeout 30s AbortController、`!ok` 抛错、显式 URL 须与 baseUrl 同 hostname 否则 warn 忽略走 COS），解压（tar/zip 分支、zip-slip 防护、根目录 normalize、plugin.json 存在性校验）至 `plugins/marketplaces/experts/plugins/<bundle>`，写 `.downloaded_at`，增量更新 marketplace.json，`logBundleSnapshot` 记 version；调用点 `activateExpert`/`resolveDependencyPluginDir`。`expert-bundle-map.json` 14 条 ex_*->plugin 映射由宿主持久化。 | VERIFIED（a 实物 4 文件 + asar 代码；b asar 代码 + installed 13 目录实物） | `C:/Users/User/.workbuddy/app/cache/experts/{metadata.json,manifest.json,version.txt,expert-bundle-map.json}`；`C:/Program Files/WorkBuddy/versions/5.12.3/resources/app.asar` 内 `ExpertBundleRuntime`/`DesktopManifestProvider`/`buildExpertUrl`/`ExpertRecentsService` 代码段（只读 indexOf 提取）；`~/.workbuddy/app` 下仅 1 个 .js（electron-log-preload.js），真实 bundles 在 Program Files `app.asar.unpacked`（`__federation_expose_Main-iqE7ZVnj.js` 中 `EXPERT_MARKETPLACE_BASE_URL` 常量与 `wb.experts.list` 桥接） |
| Q2 是否有程序化/脚本化路径 | 宿主**内部**程序化下载存在（Q1b）；面向用户的 enable 路径仍须用户确认：`skill-recommend-experts` 明文 `search_plugins -> suggest_plugin_install` 卡片、"never enable one silently"、用户只能 enable 一个（telemetry `candidate_clicked action=enable`）。AgentOS 外部脚本直取：URL 拼装已 VERIFIED，但无任何外部消费者/授权证据。`skill-expert-manager`（init/register/package/batch_create/validate）是新建自有专家工具（写入 `my-experts`），非 catalog 获取通道。AgentOS 本仓无 fetch 代码（grep 确认，见下）。 | 宿主内程序化 VERIFIED；卡片确认 VERIFIED；**外部静默直取 UNKNOWN** | `~/.workbuddy/plugins/cache/workbuddy-builtin/skill-recommend-experts/*/SKILL.md`；`skill-expert-manager/5.12.3-*/scripts/{init_expert,register_expert,package_expert,batch_create,validate_expert}.py` 头部注释（Base dir=`my-experts`）；`skill-marketplace-skill-installer` 为 skill 类（非 expert）；worktree `scripts/`（9 文件）+`src/plugin/`（4 文件）grep `fetch\|download\|myqcloud\|expert-marketplace\|sync-expert`：仅无关命中（wire-boundary 测试桩、workbench check 的本地 fetch、注释词），`experts/` 与 `scripts/sync-experts.mjs` 均 ABSENT |
| Q3 落盘含 version/license/hash? | Version：落盘 plugin.json 13/13 有 version（catalog manifest 仅 3/448：MarketingReviewer 1.0.1/NewShareExpert 3.0.0/MigraQExpert 1.1.6，2026-12-16 复核与先前实查一致；license 0/448、downloadUrl/url 字段 0/448、keys 首条样本无 license/hash/download）。License：落盘 1/13（skill-maker-engineer=MIT），其余 12/13 ABSENT，union keys 含 license 但多缺。Hash：落盘 plugin.json hash/sha256/checksum 字段 0/13（union keys 无 hash 类）；宿主 hash 仅 catalog 级 `manifestHash`（sha256(manifest JSON)，asar `computeHash`）。registry hash 为 sync 工具自算（planned），不得冒充宿主 hash。`.downloaded_at` 13/13 存在（ISO 时间戳，如 shouyu-mentor 2026-12-16T08:46:27.212Z）。 | VERIFIED（计数实测） | `~/.workbuddy/plugins/marketplaces/experts/plugins/*/.codebuddy-plugin/plugin.json`（node 遍历 13 目录）；`~/.workbuddy/app/cache/experts/manifest.json`（448 条/statistics.totalExperts=448） |
| Q4 AgentOS sync 能否合法/程序化静默获取 | 技术上 URL 模式可拼装（Q1b VERIFIED），但**合法性 UNKNOWN**：COS 使用条款、bundle license（12/13 未声明）、外部脚本是否受支持均无证据；宿主对显式 URL 有同-host 信任校验。known_marketplaces 中 `experts` 为 directory 型 marketplace（autoUpdate=false、lastUpdated 2026-12-01），非 zip 型。`~/.workbuddy/.env` ABSENT（无 key 可查、未打印任何值）。dsh-expert-mode audit clone 的获取方式为 DSH preset 打包（`dsh.plugin.json preset.bundles=[".expert-mode/"]` + `lib/index.js apply()` 本地拷贝至 `~/.dsh/.agent-presets/expert-mode`，package.json 0.9.2/MIT），其 `lib/` 内 grep fetch/http/myqcloud/download 0 命中——它分发自己仓内 bundled 内容，不构成 catalog 静默下载先例。 | 合法性 UNKNOWN；外部程序化支持 UNKNOWN | `~/.workbuddy/plugins/{known_marketplaces,installed_plugins}.json`（installed 49 keys、experts 目录 cache 4 个）；`C:/Users/User/AppData/Local/Temp/dsh-expert-mode-audit/{dsh.plugin.json,preset.yml,lib/index.js,package.json}`（HEAD ed9a19d）；asar trusted-URL 校验段 |

- **本轮落地判定（写入 spec §4.4 Honesty rule）**：FETCHING 在 T04 spike 给出 VERIFIED 外部通道结论之前，一律 host-mediated（Expert Center 点击 / recommend 卡片确认 / 宿主 activateExpert）；卡片分支经 `PENDING_USER_CONFIRM`。spec 不声称静默外部下载存在。T04 验收新增：通道判定结论落盘 + 证据分级（真实获取验证须 Manager 授权，未授权记 UNKNOWN）。

### Owner corrections 落地摘要

- **Candidate lifecycle（spec §4.4/§8.2）**：`CANDIDATE -> FETCHING -> [PENDING_USER_CONFIRM] -> IMPORTED -> VERIFIED -> dispatchable`；仅 VERIFIED 入选；CANDIDATE/FETCHING/PENDING_USER_CONFIRM 不入选 `selected_team_ids`；触发点 T05 pre-pass + T09 fetch-on-miss（bounded wait）；`FETCH_FAILED` 有界重试（attempts 落账）后 degrade `L4->L3->L2` 或 block `EXPERT_NOT_AVAILABLE`；失败冒充成功 = F3 fail；新增 Ex8（fetch-on-miss 成功）/Ex9（PENDING_USER_CONFIRM）/Ex6 改 FETCH_FAILED 降级。
- **Dedicated Coordinator Agent（spec §4.4 规则 4）**：coordinator = 专用协调 agent 实例（独立 session/identity，镜像 dsh-bot user-avatar）；资格链 `teamInfo.leadAgent`（专用 lead MD）-> `agentName`（指向专用 lead MD）-> `HOST_MANAGER_SESSION`（记 session identity）-> `FALLBACK_DESIGNATED`（专用 coordinator agent + designator + agent id）；`members.role=lead` 单独不合格；`coordinator_source ∈ {teamInfo.leadAgent, agentName, HOST_MANAGER_SESSION, FALLBACK_DESIGNATED}`；无合格专用 coordinator -> 改选或 `NO_COORDINATOR` degrade；Ex7 改 host-manager-session 例、新增 Ex10 member-only-lead 拒绝例；F3 增自封/member-lead fail。
- **plan/tasks 同步**：plan Wave4 增 acquisition spike + T05 pre-pass、Wave5 增 fetch-on-miss + 专用 coordinator 接线、Wave6 增 fetch-lifecycle/coordinator-资格测试类；tasks T04 增通道判定验收、T05 增 FETCHING pre-pass、T09 增 fetch-on-miss+专用 coordinator、T11 增三类负对照（candidate/FETCHING dispatch 尝试、member-lead 自封尝试、fetch-fail 冒充尝试，外加无通道证据 FETCHING 声称）。T01–T14 状态全部保持 Not started。

### Grep checks（本轮，spec/plan/tasks 现行文本）

| Pattern | Observed |
|---|---|
| `CANDIDATE_NOT_INSTALLED` / `would-be` / `VERIFIED/IMPORTED`（三文件） | **各 0 命中**——旧 B/永久阻断现行表述已清除；§9 历史行与 spec §14 SUPERSEDED 标记除外（合规） |
| `members.role=lead`（三文件） | spec 4 / plan 1 / tasks 2 命中，**均为拒绝或 SUPERSEDED 语境**（"单独不合格"/Ex10 拒绝例/F3 自封 fail/§14 已取代标记），无现行合格 enum 项 |
| `coordinator_source` 取值集 | spec/plan/tasks 一致 `{teamInfo.leadAgent, agentName, HOST_MANAGER_SESSION, FALLBACK_DESIGNATED}`（HOST_MANAGER_SESSION：spec 9 / plan 6 / tasks 5 处） |
| 静默外部下载声称 | **0**——现行文本均为 host-mediated（T04 判定前）+ UNKNOWN 通道判定（§4.4 STATUS） |

### 本轮验证（worktree @ HEAD `f94107f`，docs-only）

| Command | Exit | Observed |
|---|---|---|
| `npm.cmd run build` | 0 | `> tsc` 无错误（BUILD_EXIT=0） |
| `npm.cmd test` | 0 | `# tests 55` / `# suites 4` / `# pass 55` / `# fail 0` / `cancelled 0` / `skipped 0` / `todo 0`（TEST_EXIT=0；55 为仓库既有基线，004 routing/composer/fetch 测试未建，T11 Not started，诚实计数） |
| `git diff --stat`（append 本节前） | 0 | plan/spec/tasks 三件（61 insertions/53 deletions）；append 后四件终值以 STEP 6 commit 输出为准 |

源工作区未触碰证明（全程只读）：`git -C C:/Git-repo-AI/DSH_Plugin/dsh-agentos status -sb` 仍为 `## main...origin/main` + 仅 `?? specs/003-native-delegation/alignment-feedback/FEEDBACK-004.md`，源 HEAD 仍 `510cee5`；该 untracked 文件未被 touch/stash/commit/move/delete。commit hash 与 push 结果见本轮 commit/push 输出（evidence 不预写未知 hash）。
