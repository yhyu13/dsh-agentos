# Spec 004 - AgentOS Expert Knowledge Supply (WorkBuddy Expert Integration)

Status: **DRAFT spec-only v2 (4-package routing)**，baseline = worktree HEAD `510cee5868f57de5f94fb5b0ec6cd204d20174d5`（`origin/main` @ `510cee5 docs(spec004): add expert knowledge supply spec for AgentOS`）。v1 的 5-domain user taxonomy 已被取代（superseded），仅作历史附录 A 保留可追溯性。Spec 002 T2-03 与 Spec 003 A1 均未完成，本文件不改变其状态。相关文件：[plan.md](plan.md)、[tasks.md](tasks.md)、[evidence.md](evidence.md)。

## 1. Problem Statement（4-package routing problem）

AgentOS（DSH 插件 `@vibe-x/agentos-dsh`）已有 OrgOS / L1–L4 治理与 Workbench，但用户面对的专家入口不存在，且 v1 的分类模型对用户过细：

1. `orgos.yaml` 引用了 **12 个不存在的资源**：`organization/{manifest.yaml,charter.md,governance.yaml}`（3）、`agents/{red-team-reviewer,minimalist-advocate,security-auditor,sdd-synthesizer}`（4）、`councils/adversarial-board`（1）、`workflows/{spec-kit-sdd-flow.yaml,blind-review-3way.yaml}`（2）、`protocols/{adversarial-protocol.md,evidence-gate-rules.md}`（2）。根目录下 `organization/`、`agents/`、`councils/`、`workflows/`、`protocols/` 全部不存在，且 `orgos.yaml` 不在 npm `files` 发布清单内。
2. `src/l2-preset/expert.ts` 只有 3 个硬编码预设（`SECURITY_EXPERT`、`MINIMALIST_EXPERT`、`ARCHITECTURE_EXPERT`）和 `ExpertRunner`，不是 data-driven，也不读取任何 manifest/registry；仓库内没有 experts registry、sync 脚本或生成物。
3. **路由缺失（v2 新增问题表述）**：v1 以 5 个用户领域（OPC / Working-Career / Research / Entertainment / Personal Life）+ 20 个细粒度 slot 面向用户分类。用户并不按这种内部目录思考——用户只说四种话：做一人公司/副业（OPC全能）、上班干活（工作）、玩与创作（娱乐）、过日子（生活）。没有一层 **intent router** 把一句自然语言 utterance 路由到正确的大包与正确的 OrgOS 层级（L2 单专家 / L3 专家团 / L4 多团 council），专家供给也就无法被用户以正确粒度调用；Research 被误放在与生活包并列的用户位置，掩盖了它的真实归属——**Research primary 归属 = Package B 工作（working-career）**，是工作包 B 下的研究能力子层（跨包复用），其供 OPC/Entertainment/Life 借用不改变该 primary 归属（见 §3.1）。

结果：用户无法通过现有 DSH 插件 / L2 preset / Workbench，用简单的心智模型找到具名专家（named specialist），更无法区分"问一个专家"（窄）与"组一个团/议会办完一件事"（宽）的调用深度。

## 2. Goal

- **USER surface = 4 packages（用户面恰好 4 个大包）**：用户只面对 4 个 mega-packages；包内 sub-domains、tier 与专家选择全部是内部 routing 的事。见 §3。
- **SUPPLY floor >= 20 sourced entries combined across packages（供给下限：四包合计至少 20 条有真实来源的专家/专家团条目）**：按 `primary_package` 计数（taxonomy correction，见 §3.1），本 spec 的 supply matrix（§6 ledger）共 **41 条**（A OPC 8 + **B 工作 14（含其下研究子层 5 条）** + C 娱乐 9 + D 生活 10），每条要么已在本机 installed inventory 验证（`SOURCED-VERIFIED`），要么在本机 448 条 catalog manifest 中真实存在但尚未安装（`CANDIDATE`），要么显式标 `GAP-NEW-TO-BUILD`（不计入 41）。其中 5 条研究条目（§5.3）primary 归属 B 工作而非独立计数层，已计入 B 的 14 与总数 41 的下限口径；A/C/D 对它们的调用只是借用（reuse/borrowing），不转移 `primary_package`。
- **Goal/routing 澄清（primary 归属 vs 复用）**：路由先判定用户面大包（恰好 4 个）；research 不是第 5 个用户包，也不是独立顶层 taxonomy 层。落到 B 工作包时，研究能力是本包原生子能力；在 A OPC、C 娱乐、D 生活包的 L3/L4 请求中调用研究条目，仅是跨包能力复用/借用（capability REUSE/borrowing only），被借用条目的 `primary_package` 仍为 `working-career`（工作）。
- 能力定位仍为 **offline-first knowledge supply**（离线优先知识供给）：导入与运行不要求真实 provider 调用、不写入用户 Desktop profile、不依赖实时 WorkBuddy 进程。

两个数字不可混淆：**4** 是用户面包数（多一个少一个都算 falsifier，见 F4）；**>=20** 是四包按 `primary_package` 合计的供给下限（本 spec 实查 ledger 共 41 条，见 R1），其中 B 的 14 条已含其研究子层 5 条，不得再把这 5 条另计为独立层或第 5 包。

## 3. User-Facing Model: 4 Mega-Packages

用户只说 4 个包。旧的 20 个细粒度 slot 与 5-domain user taxonomy **退役为用户面概念**（RETIRED as user-facing），仅在附录 A 以 SUPERSEDED 历史形式保留，供追溯 v1 的 roster IDs 与真实源映射；内部 registry 仍可保留 `categoryId` / sub-domain 标签作 provenance，但用户面不得再出现第 5 个包或按 slot 选专家。

| Package（用户面） | 含义 | 覆盖的 sub-domains（内部信号，见 §4.1） |
|---|---|---|
| **A. OPC全能 OPC All-in-One** | 一个人把一盘生意做起来 | 创业、副业接单、自由职业/独立开发、内容变现、一人公司运营 |
| **B. 工作 Work** | 上班、求职、带团队、干具体活 | 白领职场（简历/面试/办公）、蓝领技工类（电工/维修/司机类职业问题）、管理（经理/领导力/绩效/项目） |
| **C. 娱乐 Entertainment** | 玩、看、创作 | 游戏、音乐（作曲/编曲）、影视（电影/短剧/编剧）等一切娱乐创作与消费 |
| **D. 生活 Life** | 一切个人生活 | 宠物、旅游、购物、婚恋、婚礼、健身营养、财务素养、学习考试等 |

### 3.1 Research 是工作包 B 下的研究能力子层（跨包复用），不是第 5 个包

**Research primary 归属 = Package B 工作（working-career）**：深度研究/论文/竞品/证据核查是工作包 B 下的研究能力子层（跨包复用）——在 B 包内是原生能力，在 A OPC、C 娱乐、D 生活包的 L3/L4 请求中被调用时只是 capability REUSE/borrowing（借用），如 OPC 的市场调研、生活包的购物/旅游比价借用 B 的研究条目做证据，但借用不转移其 primary 归属。**Research 不是第 5 个用户包，也不是独立顶层 taxonomy 层**；任何 utterance 都不得仅因出现"研究"二字被路由进一个独立的 research 用户包（F4），落到 A/C/D 时也不得改写被借用条目的 primary 包。registry 规则（§8.2）：研究条目 `primary_package`/`domain` = `working-career`（工作），`capability_tags` 包含 `research`，`reusable_by`/`borrowed_by` 列出可借用的其他包（如 `opc`、`entertainment`、`life`，按条目适用性填写）。

## 4. Tiers: OrgOS L2 / L3 / L4 与 Routing 规则

Packaging（选哪个包）与 tier（用多深的专家）是两个正交决定：先判包，再判复杂度 tier；tier 只允许由复杂度信号驱动，不由专家是否存在驱动（供给 GAP 不得把本该 L3 的请求静默降级为 L2 冒充完成，见 §6 GAP 处置）。

### 4.1 Input signals（routing 输入信号）

**(a) Package keyword lists**（utterance 命中即计票；中文子串 + 英文词边界匹配；子包归属以 Step 1 catalog 实查为准，见 evidence）：

| Package | 关键词信号（示例，非穷举，上线前由 T07 router 冻结词表并以 routing tests 锁定） |
|---|---|
| A OPC全能 | 创业、一人公司、OPC、副业、接单、自由职业、独立开发、变现、定价接单、founder、startup、entrepreneur、freelance、side hustle、gig |
| B 工作 | 职场、白领、简历、面试、办公、求职、职业规划；蓝领、技工、电工、维修、司机、技师、worker、technician；管理、经理、领导力、绩效、团队管理、冲突沟通、manager、management、leadership |
| C 娱乐 | 游戏、电竞、玩家、game、gaming；音乐、作曲、编曲、作词、写歌、music、composer；影视、电影、短剧、编剧、导演、剧本、screenplay、film、movie |
| D 生活 | 宠物、猫、狗、兽医；旅游、旅行、攻略；购物、导购、买手、选购；婚恋、恋爱、相亲、约会、情感；婚礼、婚庆、婚纱；健身、营养、食谱；财务素养、记账、预算；学习、考试、备考、复习 |

**(b) Complexity cues（tier 信号）**：

| Tier cue | 信号 | 例 |
|---|---|---|
| L2 cues | 单个窄问题、一个 sub-domain、`帮我看一下/改一下/解释一下`、一次交付 | "帮我改简历第一页" |
| L3 cues | 多步骤、包内全流程、多个交付物、`规划/全流程/方案并执行/一步步做完` | "为我做一份三个月接单计划并定价" |
| L4 cues | 跨包（≥2 包）、需多个团队协作、`既要…又要…`、跨域权衡、同时含糊多目标 | "辞职创业，同时安排家庭财务兜底" |

**(c) Research 子层 cues（工作包 B 下的研究能力子层，跨包复用）**：`查一下证据/深度研究/论文怎么说/竞品对比/核实真假`——命中则启用研究能力：已判定包为 B 工作时用本包原生研究子层；已判定包为 A/C/D 时以 borrowing/reuse 方式借用 B 的研究条目。不改变已判定包的归属，也不改变被借用条目的 `primary_package`（恒为 `working-career`），且不得路由进独立的 research 用户包。

### 4.2 Tier rules 与 escalation

- **L2 single expert（OrgOS L2）**：窄 asks——单个 sub-domain 的一次问答/修改/解释，派 1 名 agent 型专家（`expertType=agent`）。
- **L3 one expert team（OrgOS L3）**：多步骤、单包 asks——一个包内需要分工协作完成，派 1 个 team 型专家团（`expertType=team`，保留 lead/`members` 语义，不拍平）。
- **L4 multiple expert teams / council（OrgOS L4）**：复杂/跨包 asks——多个团队（可跨包）组成 council 分工收口；council 评审仍受 constitution 的 Physical Isolation 约束（盲审独立上下文，见 §10）。
- **Escalation `L2 -> L3 -> L4`**：执行中发现单专家不足以覆盖多步骤（L2→L3）、或单团队不足以覆盖第二包/第二团队职责（L3→L4）时升级，并记录升级理由；用户中途收窄范围时可降级，但必须留痕，不得静默降级。
- **Over-routing 禁止**：窄 ask 派 L4（或多步骤 council 处理一句改错别字）即 F2 falsifier；**under-routing 禁止**：跨包 ask 在 L2 收口即 F2 falsifier。Tier 由 §4.1 cues 决定，routing tests（T11）以正例+负对照锁定。

### 4.3 Falsifiers（本 spec 的可证伪条件）

| ID | Falsifier（任一成立即 spec 失败） |
|---|---|
| F1 | 任一 **covered sub-domain** 的 utterance 未路由到其所属包（covered = §3/§4.1 明列的 sub-domain，包括目前供给为 GAP 的 pet/shopping/romance/wedding/blue-collar/music/film——路由目标是包，供给 GAP 只影响执行层，不得改变包归属）。 |
| F2 | Routing examples（§7）中出现 over-routing（窄问句 → L4）或 under-routing（跨包多目标 → 停在 L2）。 |
| F3 | 任一包在**包层面**缺少 ≥1 个 L2 候选、或 ≥1 个 L3 team 候选、或未定义 L4 composition（composition 的团队清单与角色，见 §5）。注：sub-domain 级 GAP（如生活包的 pet 专家）以 GAP cell 显式跟踪并绑定 NEW-TO-BUILD task，不等于包层面 F3 成立；但若 council 认定 GAP 面过大，可将对应 sub-domain 标 `CONFIRMED_RISK` 收口（plan Wave2）。 |
| F4 | 任何用户面材料把 research 呈现为第 5 个用户包，**或 research 条目的 primary 归属不是 Package B 工作（`primary_package`/`domain` ≠ `working-career`）**，或用户面包数 ≠ 4。A/C/D 在 L3/L4 借用研究条目不构成归属转移；借用不得改写 `primary_package`、不得把研究呈现为独立顶层层。 |

## 5. Per-Package Supply Matrix（供给矩阵）

状态标记：`SOURCED-VERIFIED` = 本机 installed inventory 实测存在（`C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/<plugin>`，含 plugin.json 版本）；`CANDIDATE` = 本机 catalog manifest（448 条）中真实存在、尚未安装到 inventory（版本在 manifest 中普遍缺失，见 §8.1，写作 `ABSENT-IN-MANIFEST`，不得编造）；`GAP-NEW-TO-BUILD` = catalog 448 条与 installed 13 个目录均无语义合格条目（Step 1 实查，见 evidence），须新建并绑定 task，不计入供给计数。

### 5.1 矩阵总表

| Package | Sub-domains | L2 candidates（agent） | L3 team candidate(s) | L4 composition（哪些团队 + 角色） |
|---|---|---|---|---|
| **A. OPC全能** | 创业 / 副业接单 / 内容变现 / 一人公司运营 | `EntrepreneurshipCoach` 林正刚 (CANDIDATE, plugin=`chuangye-manor`, `12-IndustryConsultant`)；`IndieFounderCoach` 创迪/Indy (CANDIDATE, `indie-founder-coach`, `12-…`)；`InnovationStartupMentor` 青创领航员 (CANDIDATE, `innovation-startup-mentor`, `12-…`)；`ContentCreator` 文博凯/Kai (CANDIDATE, `content-creator`, `06-ContentCreative`, isOPC) | `OpcTeam` 一人公司专家团 (CANDIDATE, team, members=9, `opc-team`, `12-…`, isOPC)；`ContentMonetizationTeam` 内容变现商业化专家团 (CANDIDATE, team, members=5, `content-monetization-team`, `05-MarketingGrowth`, isOPC)；`dsh-plugin-dev` DeepSeek Harness 插件开发团 (**SOURCED-VERIFIED**, team, v2.1.0, lead=`dsh-plugin-dev-team-lead`, members=3) | **Launch & Monetize Council**：`OpcTeam`（立业/运营主团）+ `ContentMonetizationTeam`（变现）+ `ProductStrategyTeam` 产品战略团队 (CANDIDATE, team, members=6, `product-strategy-team`, `01-ProductDesign`, isOPC；产品定位）；可选借用 B 工作包研究子层（primary 仍为 `working-career`，仅 reuse/borrowing）做市场证据 |
| **B. 工作 Work** | 白领职场 / 蓝领技工 / 管理 | `ResumeAssistant` 简历优化专家 (CANDIDATE, `resume-assistant`, `09-OperationsHR`)；`InterviewSimulator` 面试模拟专家 (CANDIDATE, `interview-simulator`, `09-…`)；`PerfManagementExpert` 绩效管理专家 (CANDIDATE, `perf-management-expert`, `13-TencentZone`；管理）；`SeniorProjectManager` 关德象/Dylan (CANDIDATE, `senior-project-manager`, `10-ProjectQuality`；管理）；`ProductManagementExpert` 产品通/Vera (CANDIDATE, `product-management`, `01-ProductDesign`, isOPC；管理）；**研究子层 L2-equivalent（primary=`working-career`，计入 B）**：`DeepResearchExpert` 深研研/Iris (CANDIDATE, `deep-research`, `04-DataAI`)；`ArxivWatcher` ArXiv 论文追踪专家 (CANDIDATE, `arxiv-watcher`, `04-…`)；`deepseek-harness-expert` DeepSeek 内核架构师 (**SOURCED-VERIFIED**, agent, v1.0.1) | `JobCompanionTeam` 求职陪跑团 (CANDIDATE, team, members=5, `job-companion-team`, `12-…`, isOPC；白领求职）；`HrOperationsTeam` HR 运营团队 (CANDIDATE, team, members=5, `hr-operations-team`, `09-…`；管理/HR）；`fullstack-architects` 全栈架构交付专家团 (**SOURCED-VERIFIED**, team, v1.0.1, members=8)；`ui-design-fullstack-team` UI 设计全栈专家团 (**SOURCED-VERIFIED**, team, v1.0.1, members=3)；**研究子层 L3-equivalent teams（primary=`working-career`，计入 B）**：`GPTResearcherTeam` 深度研究团队 (CANDIDATE, team, members=7, `gpt-researcher-team`, `04-…`)；`EmpiricalResearchTeam` 科研专家团 (CANDIDATE, team, members=8, `empirical-research-team`, `04-…`)。借用注记：上述 5 条研究子层条目（`DeepResearchExpert`、`ArxivWatcher`、`GPTResearcherTeam`、`EmpiricalResearchTeam`、`deepseek-harness-expert` VERIFIED）sourced 于 B 工作包；A OPC / C 娱乐 / D 生活在 L3/L4 调用它们仅为 capability REUSE/borrowing，`primary_package` 仍为 `working-career`，`capability_tags` 含 `research`，`reusable_by`/`borrowed_by` 按条目适用性列出借用包 | **Career-Change Council**：`JobCompanionTeam`（求职陪跑）+ `HrOperationsTeam`（组织/绩效视角）+ `fullstack-architects`（技术岗位实操团）；管理冲突类单包多步骤则只用 `HrOperationsTeam`（L3），不升 L4 |
| **C. 娱乐 Entertainment** | 游戏 / 音乐 / 影视等 | `GameDesigner` 游戏设计师 (CANDIDATE, `game-designer`, `03-GameSpatial`)；`GameAudioEngineer` 音效效/Carl (CANDIDATE, `game-audio-engineer`, `03-…`，游戏音频，音乐邻域）；`NarrativeDesigner` 剧本本/Kent (CANDIDATE, `narrative-designer`, `03-…`，叙事/剧本邻域）；`ChatcutVideoEditor` 一站式视频创作专家 (CANDIDATE, `chatcut-video-editor`, `06-ContentCreative`，视频+音乐生成邻域）；`unreal-system-engineer` 虚幻通/Wade (**SOURCED-VERIFIED**, agent, v1.0.1；catalog 中同 plugin 亦存在，id=`UnrealSystemEngineer`) | `GameDevelopmentStudio` 游戏开发工作室 (CANDIDATE, team, members=7, `game-development-studio`, `03-…`)；`ue-prod-team` 虚幻引擎专家团 (**SOURCED-VERIFIED**, team, v1.0.0, members=3)；`VideoGenTeam` AI 视频创作团队 (CANDIDATE, team, members=4, `video-gen-team`, `06-…`, isOPC)；`PromoCreatorTeam` 宣传片创作团队 (CANDIDATE, team, members=6, `promo-creator-team`, `06-…`, isOPC) | **Ship-a-Game + Trailer Council**：`GameDevelopmentStudio`（游戏本体）+ `VideoGenTeam`（预告影像）+ `PromoCreatorTeam`（宣发物料）。影视向变体：`VideoGenTeam` + `PromoCreatorTeam` + `NarrativeDesigner`（agent 供叙事，composition 中注明） |
| **D. 生活 Life** | 宠物 / 旅游 / 购物 / 婚恋 / 婚礼 / 健身 / 财务素养 / 学习 | `PersonalFitnessCoach` 私人健身教练 (CANDIDATE, `personal-fitness-coach`, `12-…`；健身营养）；`LazyTravelPlanner` 懒人出游规划师 (CANDIDATE, `lazy-travel-planner`, `12-…`)；`TcChengxinTravelExpert` 轻松出行/同程旅行助手 (CANDIDATE, `tc-chengxin-travel-expert`, `12-…`)；`StudyPlanner` 学习规划师 (CANDIDATE, `study-planner`, `12-…`)；`FinancialTracker` 账清清/Silas (CANDIDATE, `financial-tracker`, `08-FinanceInvestment`, isOPC；财务素养邻域）；`FinanceAccountingExpert` 记账贤/Finley (CANDIDATE, `finance`, `08-…`；记账邻域）；`shouyu-mentor` 授渔/Mentor (**SOURCED-VERIFIED**, agent, v1.0.0；学习/导师邻域） | `KetPrepTeam` KET 备考专家团 (CANDIDATE, team, members=6, `ket-prep-team`, `12-…`；学习考试）；`NcreExpert` 计算机等级考试专家团 (CANDIDATE, team, members=5, `ncre-expert`, `02-Engineering`；学习考试）；`TaxComplianceTeam` 财税合规专家团 (CANDIDATE, team, members=6, `tax-compliance-team`, `11-SecurityCompliance`, isOPC；财务邻域，须遵守 §9 财务素养红线） | **Life-Admin Council**（学习 + 财务素养拼盘）：`KetPrepTeam`（考试学习）+ `NcreExpert`（技能考试）+ `TaxComplianceTeam`（财税素养）。旅游类多步骤单包请求当前走 L2 agents 组合 + 借用 B 工作包研究子层，旅游 team 记 GAP（见下） |

### 5.2 GAP cells（实查无合格供给，全部 `GAP-NEW-TO-BUILD`，不计数）

| 包 | Sub-domain / 形态 | Step 1 实查结论（catalog 448 + installed 13，见 evidence） | 处置 |
|---|---|---|---|
| D 生活 | 宠物（agent 与 team） | `宠物/兽医/猫咪/狗狗/养猫/养狗` 均为 0 条；英文 `pet` 子串 20 条全为 `competition` 等假阳性 | GAP-NEW-TO-BUILD：新建宠物生活顾问 agent（普通喂养/行为信息；医疗问题只给就医提示，见 §9） |
| D 生活 | 购物（消费者导购） | `购物/导购/选购` 0 条；唯一 `买手` 命中 `ProgrammaticAdBuyer`（程序化广告买手，B2B 广告投放，语义不合格）；`种草` 命中为小红书运营、`shopping` 命中为亚马逊卖家 listing，均非消费者导购 | GAP-NEW-TO-BUILD：消费者购物助手 agent（比价/选购清单；可借用 B 工作包研究子层做比价证据，primary 仍为 B） |
| D 生活 | 婚恋 | 中文 `婚恋/恋爱/相亲/约会/情感咨询/红娘/脱单/择偶/爱情` 与 `romance` 均为 0；`dating` 2 条为 `updating` 子串假阳性 | GAP-NEW-TO-BUILD：婚恋沟通顾问 agent（非操控性建议 + §9 免责） |
| D 生活 | 婚礼 | `婚礼/婚庆/wedding/新娘/伴娘/婚纱` 全部 0 条（NO_MATCH） | GAP-NEW-TO-BUILD：婚礼策划 agent/team（流程与预算清单类） |
| B 工作 | 蓝领技工（电工/维修/司机等） | `蓝领/技工/电工/维修/司机/技师/钳工/焊工/technician/electrician/plumber` 全部 0 条 | GAP-NEW-TO-BUILD：蓝领职业顾问 agent（考证/求职信息；实操维修只给安全提示并建议持证人员，见 §9） |
| A OPC全能 | 副业接单（字面 freelance/gig agent） | `副业/自由职业/接单/兼职/freelance/side hustle/gig` 字面 0 条；语义邻域由 `ContentMonetizationTeam`/`ContentCreator`（变现）覆盖 | GAP-NEW-TO-BUILD：接单副业顾问 agent（平台选择/定价/交付模板）；变现类请求可先用 CANDIDATE 团队 |
| C 娱乐 | 音乐创作（作曲/编曲 composer） | `作曲/编曲/作词/写歌/composer` 0 条；`音乐/music` 仅 `ChatcutVideoEditor` 在视频生成语境中顺带提及音乐（邻域，非专职作曲） | GAP-NEW-TO-BUILD：音乐创作顾问 agent |
| C 娱乐 | 影视/短剧编剧（专职） | `影视/电影/短剧/编剧/导演/screenplay/movie` 0 条；`film` 仅 `VideoDissection`（视频解剖团队）顺带命中；`NarrativeDesigner`（游戏叙事）为邻域 CANDIDATE | GAP-NEW-TO-BUILD：影视/短剧编剧 agent；邻域可用 `NarrativeDesigner` + `VideoGenTeam` |
| D 生活 | 旅游 team | 旅游有 3 名合格 agent（见矩阵），无 team 型旅游团 | GAP-NEW-TO-BUILD（team）：多日行程类请求先按 L3 目标路由、执行层以 L2 agents + 借用 B 工作包研究子层组合并明示缺口，不得伪称已有旅游团 |

GAP 的路由语义：utterance 仍按 §4.1 路由到所属包与目标 tier（F1 保护包归属），执行层在供给建成前明示 `GAP-NEW-TO-BUILD` 并给出可用的邻域 CANDIDATE/VERIFIED 替代或拒绝并说明（fail-closed，不冒充）。

### 5.3 工作包 B 下的研究能力子层（跨包复用）供给（primary=`working-career`，计入 B 与 §2/§6 总数）

下表 5 条与 §5.1 B 行、§6 ledger #37–#41 为同一批条目，不另行计数：primary 归属 B 工作（`working-career`），`capability_tags` 含 `research`；B 包内为原生调用，A OPC / C 娱乐 / D 生活在 L3/L4 调用时为 borrowing/reuse，`reusable_by`/`borrowed_by` 按条目适用性列出借用包，借用不转移 primary。

| 层级形态 | 条目 | primary_package | capability_tags | reusable_by（借用包） | 状态 |
|---|---|---|---|---|---|
| L2-equivalent（单研究员） | `DeepResearchExpert` 深研研/Iris (CANDIDATE, `deep-research`, `04-DataAI`)；`ArxivWatcher` ArXiv 论文追踪专家 (CANDIDATE, `arxiv-watcher`, `04-…`) | `working-career`（工作，B） | `research` | `opc`、`entertainment`、`life`（及其他适用包按条目填写） | CANDIDATE；B 包原生，余包借用 |
| L3-equivalent（研究团） | `GPTResearcherTeam` 深度研究团队 (CANDIDATE, team, members=7, `gpt-researcher-team`, `04-…`)；`EmpiricalResearchTeam` 科研专家团 (CANDIDATE, team, members=8, `empirical-research-team`, `04-…`) | `working-career`（工作，B） | `research` | `opc`、`entertainment`、`life`（及其他适用包按条目填写） | CANDIDATE；B 包原生，余包借用 |
| 宿主内核研究（agent） | `deepseek-harness-expert` DeepSeek 内核架构师 (**SOURCED-VERIFIED**, agent, v1.0.1) | `working-career`（工作，B） | `research` | `opc`、`entertainment`、`life`（按条目适用性；原注记的工作包/OPC DSH 技术类深研除外包借用） | **SOURCED-VERIFIED**；B 包原生，余包借用 |

## 6. Supply Ledger（计数台账，§2 下限的审计对象）

按 `primary_package` 计数的条目共 **41 条** = 下表 41 行（L4 composition 中的团队已在 L3 行计数，不重复计；#37–#41 为 B 工作包研究子层条目，已计入 B）。下限校验：**41 >= 20**，且每包 >=1 L2、>=1 L3、L4 已定义（F3 包层面通过）；GAP cells（§5.2，共 9 项）不计入。本次 taxonomy correction 不新增 sourcing：41 条仍是此前实查的同一批真实条目，只是 5 条研究条目的 primary 归属由独立层改计为 B 工作。

| # | id | Package | Tier 形态 | 状态 | plugin / version |
|---|---|---|---|---|---|
| 1 | `EntrepreneurshipCoach` | A OPC | L2 agent | CANDIDATE | `chuangye-manor` / ABSENT-IN-MANIFEST |
| 2 | `IndieFounderCoach` | A OPC | L2 agent | CANDIDATE | `indie-founder-coach` / ABSENT-IN-MANIFEST |
| 3 | `InnovationStartupMentor` | A OPC | L2 agent | CANDIDATE | `innovation-startup-mentor` / ABSENT-IN-MANIFEST |
| 4 | `ContentCreator` | A OPC | L2 agent | CANDIDATE | `content-creator` / ABSENT-IN-MANIFEST |
| 5 | `OpcTeam` | A OPC | L3 team (members=9) | CANDIDATE | `opc-team` / ABSENT-IN-MANIFEST |
| 6 | `ContentMonetizationTeam` | A OPC | L3 team (members=5) | CANDIDATE | `content-monetization-team` / ABSENT-IN-MANIFEST |
| 7 | `ProductStrategyTeam` | A OPC | L3/L4-part team (members=6) | CANDIDATE | `product-strategy-team` / ABSENT-IN-MANIFEST |
| 8 | `dsh-plugin-dev` | A OPC | L3 team (members=3) | SOURCED-VERIFIED | `dsh-plugin-dev` / v2.1.0 |
| 9 | `ResumeAssistant` | B 工作 | L2 agent | CANDIDATE | `resume-assistant` / ABSENT-IN-MANIFEST |
| 10 | `InterviewSimulator` | B 工作 | L2 agent | CANDIDATE | `interview-simulator` / ABSENT-IN-MANIFEST |
| 11 | `PerfManagementExpert` | B 工作 | L2 agent | CANDIDATE | `perf-management-expert` / ABSENT-IN-MANIFEST |
| 12 | `SeniorProjectManager` | B 工作 | L2 agent | CANDIDATE | `senior-project-manager` / ABSENT-IN-MANIFEST |
| 13 | `ProductManagementExpert` | B 工作 | L2 agent | CANDIDATE | `product-management` / ABSENT-IN-MANIFEST |
| 14 | `JobCompanionTeam` | B 工作 | L3 team (members=5) | CANDIDATE | `job-companion-team` / ABSENT-IN-MANIFEST |
| 15 | `HrOperationsTeam` | B 工作 | L3 team (members=5) | CANDIDATE | `hr-operations-team` / ABSENT-IN-MANIFEST |
| 16 | `fullstack-architects` | B 工作 | L3 team (members=8) | SOURCED-VERIFIED | `fullstack-architects` / v1.0.1 |
| 17 | `ui-design-fullstack-team` | B 工作 | L3 team (members=3) | SOURCED-VERIFIED | `ui-design-fullstack-team` / v1.0.1 |
| 18 | `GameDesigner` | C 娱乐 | L2 agent | CANDIDATE | `game-designer` / ABSENT-IN-MANIFEST |
| 19 | `GameAudioEngineer` | C 娱乐 | L2 agent | CANDIDATE | `game-audio-engineer` / ABSENT-IN-MANIFEST |
| 20 | `NarrativeDesigner` | C 娱乐 | L2 agent（影视邻域） | CANDIDATE | `narrative-designer` / ABSENT-IN-MANIFEST |
| 21 | `ChatcutVideoEditor` | C 娱乐 | L2 agent（音乐/视频邻域） | CANDIDATE | `chatcut-video-editor` / ABSENT-IN-MANIFEST |
| 22 | `unreal-system-engineer` | C 娱乐 | L2 agent | SOURCED-VERIFIED | `unreal-system-engineer` / v1.0.1 |
| 23 | `GameDevelopmentStudio` | C 娱乐 | L3 team (members=7) | CANDIDATE | `game-development-studio` / ABSENT-IN-MANIFEST |
| 24 | `ue-prod-team` | C 娱乐 | L3 team (members=3) | SOURCED-VERIFIED | `ue-prod-team` / v1.0.0 |
| 25 | `VideoGenTeam` | C 娱乐 | L3 team (members=4) | CANDIDATE | `video-gen-team` / ABSENT-IN-MANIFEST |
| 26 | `PromoCreatorTeam` | C 娱乐 | L3/L4-part team (members=6) | CANDIDATE | `promo-creator-team` / ABSENT-IN-MANIFEST |
| 27 | `PersonalFitnessCoach` | D 生活 | L2 agent | CANDIDATE | `personal-fitness-coach` / ABSENT-IN-MANIFEST |
| 28 | `LazyTravelPlanner` | D 生活 | L2 agent | CANDIDATE | `lazy-travel-planner` / ABSENT-IN-MANIFEST |
| 29 | `TcChengxinTravelExpert` | D 生活 | L2 agent | CANDIDATE | `tc-chengxin-travel-expert` / ABSENT-IN-MANIFEST |
| 30 | `StudyPlanner` | D 生活 | L2 agent | CANDIDATE | `study-planner` / ABSENT-IN-MANIFEST |
| 31 | `FinancialTracker` | D 生活 | L2 agent | CANDIDATE | `financial-tracker` / ABSENT-IN-MANIFEST |
| 32 | `FinanceAccountingExpert` | D 生活 | L2 agent | CANDIDATE | `finance` / ABSENT-IN-MANIFEST |
| 33 | `shouyu-mentor` | D 生活 | L2 agent | SOURCED-VERIFIED | `shouyu-mentor` / v1.0.0 |
| 34 | `KetPrepTeam` | D 生活 | L3 team (members=6) | CANDIDATE | `ket-prep-team` / ABSENT-IN-MANIFEST |
| 35 | `NcreExpert` | D 生活 | L3 team (members=5) | CANDIDATE | `ncre-expert` / ABSENT-IN-MANIFEST |
| 36 | `TaxComplianceTeam` | D 生活 | L3 team (members=6) | CANDIDATE | `tax-compliance-team` / ABSENT-IN-MANIFEST |
| 37 | `DeepResearchExpert` | B 工作（研究子层，primary=`working-career`） | L2 agent（研究子层） | CANDIDATE | `deep-research` / ABSENT-IN-MANIFEST |
| 38 | `ArxivWatcher` | B 工作（研究子层，primary=`working-career`） | L2 agent（研究子层） | CANDIDATE | `arxiv-watcher` / ABSENT-IN-MANIFEST |
| 39 | `GPTResearcherTeam` | B 工作（研究子层，primary=`working-career`） | L3 team (members=7)（研究子层） | CANDIDATE | `gpt-researcher-team` / ABSENT-IN-MANIFEST |
| 40 | `EmpiricalResearchTeam` | B 工作（研究子层，primary=`working-career`） | L3 team (members=8)（研究子层） | CANDIDATE | `empirical-research-team` / ABSENT-IN-MANIFEST |
| 41 | `deepseek-harness-expert` | B 工作（研究子层，primary=`working-career`） | L2 agent（研究子层） | SOURCED-VERIFIED | `deepseek-harness-expert` / v1.0.1 |

汇总（按 `primary_package`，含研究子层）：**total 41**；A=8（L2×4、L3×4）、**B=14（L2×8、L3×6，其中非研究条目 L2×5、L3×4，另含研究子层 #37–#41 共 5 条：L2-equivalent×3、L3-equivalent×2）**、C=9（L2×5、L3×4）、D=10（L2×7、L3×3）；SOURCED-VERIFIED 7 条（#8、#16、#17、#22、#24、#33、#41），CANDIDATE 34 条。Research 5 条（§5.3）已计入 B，不再另计。

邻域标记说明：#20/#21 为影视/音乐的邻域 CANDIDATE（非专职），#31/#36 为财务素养邻域（非持牌财务顾问供给，见 §9），其专职形态仍记 GAP（§5.2）——ledger 计数按"有真实来源条目"计，邻域属性在矩阵中明示，不冒充专职覆盖。

## 7. Routing Examples（F1/F2 测试集，spec 层）

每行给出 utterance → package → tier → why。GAP 行的 tier 是**目标 tier**（路由判定），执行层按 §5.2 明示缺口。

| # | Utterance | Package | Tier | Why |
|---|---|---|---|---|
| E1 | "我家猫最近不爱吃饭，帮我查下可能原因" | D 生活（宠物） | L2 | 单一窄问句 → 单专家（+可选 research 核查）；宠物专职 agent 为 GAP，执行层须附医疗免责并建议就医，不得冒充兽医 |
| E2 | "想买 3000 元内的扫地机器人，帮我对比两三款" | D 生活（购物） | L2 (+research) | 窄选购问句 → 单专家 + 借用 B 工作包研究子层做比价证据（primary 仍为 B）；消费者导购 agent 为 GAP |
| E3 | "第一次约会前帮我准备点聊天话题" | D 生活（婚恋） | L2 | 单个生活场景 → 单专家；婚恋专职为 GAP，执行须遵守 §9 非操控性沟通免责 |
| E4 | "帮我规划一场约 50 人小型婚礼的流程和预算表" | D 生活（婚礼） | L3 | 多步骤、单包内全流程 → 一个婚礼策划 team 的目标形态；team 为 GAP，执行层明示缺口 |
| E5 | "电工证怎么考？家里老跳闸该找谁修？" | B 工作（蓝领技工） | L2 | 职业路径单问句 → 单专家；蓝领顾问为 GAP，实操部分只给安全提示并建议持证电工 |
| E6 | "我和下属在排期上总吵架，这次怎么沟通比较好？" | B 工作（管理） | L2 | 单个管理冲突场景 → `PerfManagementExpert`/`ProductManagementExpert` 类单专家即可，升 L3 无必要（under/over 边界正例） |
| E7 | "想接单做副业设计，先帮我选平台并把定价策略定下来" | A OPC（副业接单） | L3 | 多步骤（选平台 + 定价 + 交付方式）、单包 → `ContentMonetizationTeam`/`OpcTeam` 类团队；字面接单 agent 为 GAP |
| E8 | "帮我写一首婚礼上唱的原创小歌，要温馨的" | C 娱乐（音乐） | L2 | 单件创作 → 单专家目标形态；作曲专职为 GAP（`ChatcutVideoEditor`/`GameAudioEngineer` 仅为邻域，不得伪称作曲家） |
| E9 | "帮我把简历改一下，只改第一页" | B 工作（白领） | L2 | 窄修改 → `ResumeAssistant` 单专家；禁止升 L3/L4（over-routing 负对照正例） |
| E10 | "做一款小游戏原型，还要剪一条预告片发平台" | C 娱乐（游戏+影视） | L4 | 两个团队职责（游戏开发 + 视频预告）同属一包但需多团队 council → `GameDevelopmentStudio` + `VideoGenTeam`（+`PromoCreatorTeam`） |
| E11 | "想辞职开一人公司，头三个月家庭开支兜底和税务也要安排" | A OPC + D 生活 | L4 | 跨包（创业 + 财务素养/税务）多目标 → Launch & Monetize Council + `TaxComplianceTeam`（财务部分仅素养级信息，§9） |
| E12 | "带爸妈去云南玩 7 天，预算有限，老人身体也受不了累" | D 生活（旅游） | L3 | 多步骤单包行程（多日 + 预算 + 体力约束）→ 旅游 team 目标形态；team 为 GAP，执行层以 L2 旅行 agents + 借用 B 工作包研究子层组合并明示 |

覆盖校验：pet(E1)、shopping(E2)、romance(E3)、wedding(E4)、blue-collar repair(E5)、management conflict(E6)、side-hustle 接单(E7)、music creation(E8) 八个 mandated 场景齐备，另有窄问句负对照(E9)、多团队(E10)、跨包(E11)、生活多步骤(E12)。

## 8. Knowledge Sourcing Rules（禁止编造）

### 8.1 Authoritative source 与 inventory

- **唯一权威来源（authoritative source）**：本机已安装 WorkBuddy 专家，根目录 `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/`（每个专家含 `.codebuddy-plugin/plugin.json`），及 `C:/Users/User/.workbuddy/plugins/cache/experts/` 缓存副本。inventory 只读，不写 WorkBuddy 目录、不启动 WorkBuddy。
- **Catalog 线索源**：`C:/Users/User/.workbuddy/app/cache/experts/manifest.json` 是 WorkBuddy 市场目录缓存（metadata cache，实测 448 条 experts、15 categories、manifest version 1.0.0），**不是已安装专家**：本 spec 中仅作 CANDIDATE 选材与 GAP 判定依据，条目须经安装/导入 task 落地后才可运行时调用。实测该 manifest 448 条中仅 3 条带 per-expert `version` 字段，绝大多数条目版本为 ABSENT——§5/§6 一律写作 `ABSENT-IN-MANIFEST`，**never invent** 版本。
- installed 13 个 plugin 与 catalog 的关系实测：除 `unreal-system-engineer`（catalog id `UnrealSystemEngineer`）外，其余 12 个 installed plugin 名在 manifest 中无对应条目（MISSING-IN-MANIFEST）——已安装事实以 inventory 根目录为准，不以 catalog 有无为准；两处都无 → GAP。
- **映射规则**：§5 每条 CANDIDATE/VERIFIED 均保留 catalog 或 plugin.json 的原始 `id`、`displayName`、`expertType`、`categoryId`、`plugin`（team 保留 `members` 计数）；语义邻域条目（§6 邻域说明）不得改写为专职覆盖。找不到合格条目 → `GAP-NEW-TO-BUILD` + 绑定后续 task（TO-SOURCE-IN-TASK），不得伪造包名/路径/版本/license；未知一律 `UNKNOWN`。

### 8.2 Registry schema（v2 增补 + taxonomy correction：`primary_package` + `capability_tags` + `reusable_by`）

采用 **manifest-driven registry**：人工评审的 manifest `experts/registry.yaml`（planned）是名册与来源的 single source of truth；运行时产物由 import/sync script 从 WorkBuddy 源生成，**generated files 不得手改**。每个条目至少包含：

| 字段 | 说明 |
|---|---|
| `id` | 稳定 ID（与 §6 ledger 一致；installed 条目用 plugin 名，catalog 条目用 catalog id） |
| `type` | `agent` 或 `team`（保留原 `expertType`） |
| `primary_package` | `opc` / `working-career` / `entertainment` / `life`（四包之一；B 工作 canonical 值 `working-career`，既有别名 `work` 映射至此）。**Research 条目 primary 归属恒为 `working-career`（工作）**，不得置为独立值或用户面第 5 包（F4） |
| `tier` | `L2`（agent）或 `L3`（team）；L4 不是条目字段，而是 composition 关系（`councils[]` 中定义多团队组合与角色） |
| `capability_tags` | 能力标签数组；research 条目必须包含 `research`（如 `["research"]`），可叠加其他真实能力标签；以标签表达子层能力，不以独立包或独立顶层层表达 |
| `reusable_by` | 可借用该条目的其他包数组（亦以 borrower 视角记为 `borrowed_by`）；research 条目按适用性列出其他包（如 `["opc", "entertainment", "life"]`），B 工作为 native owner 不以借用计。借用（reuse/borrowing）不改变条目的 `primary_package`；无跨包适用性时为空数组或省略 |
| `subDomains` | 包内子域标签（如 `life: [pet, travel]` 形式以 §4.1 词表冻结为准） |
| `categoryId` | catalog/plugin.json 原始 categoryId |
| `displayName` | `{zh, en}`（真实源与 plugin.json 一致；NEW-TO-BUILD 在 Wave2 评审冻结） |
| `source` | `{plugin, path, version, hash, agentName, manifestPath, team?, license?}`；CANDIDATE 时 `status: CANDIDATE_NOT_INSTALLED` 且 version 写 `ABSENT-IN-MANIFEST`；GAP 条目 `status: GAP_NEW_TO_BUILD`、`source: {task: "TO-SOURCE-IN-TASK"}`，其余 `UNKNOWN` 或省略 |
| `provenance` / `license` | 来源 plugin 名、路径、license note；未声明写 `UNKNOWN` |
| `entry` | `agentName`；team 额外保留 lead、`memberAgents`、`members` 计数、`settings`（如源存在）语义，不拍平为单 agent |
| `sync` | `tool`（同步脚本名/版本）、`synced_at`（ISO-8601）、`status`（`IMPORTED` / `CANDIDATE` / `GAP_NEW_TO_BUILD`） |

Council compositions 顶层另设 `councils[]`：`{id, package(s), teams[], roles{}}`（§5.1 四包各一主 composition 必备，F3）。生成物与 drift 口径同 v1：`experts/generated/experts.generated.json`、`experts/generated/sync-manifest.json`（头部 `generated_by`、`do_not_edit: true`），脚本 `scripts/sync-experts.mjs` 幂等，`node scripts/sync-experts.mjs --check` 一致 exit 0、漂移/手改 exit 非 0（负对照必须存在）。

## 9. Safety

- **宠物医疗免责**：宠物健康类只给一般喂养/行为信息与就医建议，附"不能代替兽医诊疗"免责；不给诊断结论与用药指令。
- **婚恋/婚姻免责**：婚恋沟通建议限于非操控性、尊重边界的沟通技巧；不提供操控话术、情感操纵或针对特定第三方的策略；婚礼类只给流程/预算组织信息。
- **财务素养红线**：生活包财务内容限一般性素养教育（记账、预算概念、财税常识），明确不是财务顾问服务；`TaxComplianceTeam`/`FinanceAccountingExpert`/`WealthManagementExpert` 类条目不得输出指令性投资/税务申报建议，个案须建议咨询持牌专业人士。
- **蓝领实操安全**：电工/维修等实操类只给职业路径与安全通识信息，带电作业等高风险操作只提示风险并建议持证专业人员，不得给逐步带电操作指令。
- **通用**：不授权/不触发任何 live-provider spend；不写用户 Desktop profile 或默认 DSH profile；所有包的 regulated-adjacent 内容（医疗、财务、法律、情感）默认附 disclaimer，指令性 regulated advice 一律拒绝（v1 R6 口径，扩展至宠物/婚恋/蓝领）。

## 10. Requirements and Falsifiers（Revised R1–R7）

| ID | Required result | Falsifier |
|---|---|---|
| R1 Four-package supply | 四包按 `primary_package` 合计 sourced entries >= 20（本 spec ledger 共 41 条：A 8 + B 14（含研究子层 5 条）+ C 9 + D 10；VERIFIED 7 + CANDIDATE 34；§5.2 GAP 9 项不计数）；每包 >=1 L2、>=1 L3、L4 composition 已定义（F3）；每条可解析到真实 catalog 条目或 installed 目录，否则显式 GAP + task 绑定。 | 总数 <20、任一包缺 L2/L3/L4、条目来源路径不存在、GAP 未标或冒充计数。 |
| R2 Routing correctness | Intent router 按 §4.1 signals 将 utterance 路由到正确 package + tier；§7 的 12 条 examples（含 pet/shopping/romance/wedding/blue-collar/management/side-hustle/music）全部路由正确（F1/F2）。Research primary 归属 B 工作（`working-career`），作为工作包 B 下的研究能力子层供 A/C/D 借用，不单独成包、不是独立顶层层（F4）。 | 任一 covered sub-domain 错包；窄问句升 L4 或跨包停 L2；research 被呈现为第 5 包或独立顶层层，或其 `primary_package` 不是 `working-career`。 |
| R3 Type & tier fidelity | 严格保留 agent vs team；team 保留 lead/`members` 语义不拍平；L4 以 `councils[]` 多团队 composition 表达且角色具名；tier 只由 complexity cues 驱动，escalation/de-escalation 留痕。 | team 被当单 agent、L4 无 composition、tier 由供给缺口静默决定（GAP 降级冒充完成）。 |
| R4 Provenance | 每条记录 source plugin + version（或 ABSENT-IN-MANIFEST/UNKNOWN）+ path + sync timestamp + license note + 内容 hash；CANDIDATE 未安装状态明示；源或生成物变化未更新 hash 必须被检出。 | 缺 provenance 字段、编造版本/license、用 catalog 条目冒充已安装。 |
| R5 Runtime dispatch path | 具体调用链：utterance → router（§4.1）→ package → tier gate（L2 agent / L3 team / L4 council）→ `src/plugin/index.ts` 分发面读取 generated registry → `src/l2-preset/expert.ts` data-driven 构造 → Workbench 四包面（§11 plan Wave5）；含 primary 与 fail-closed fallback（registry 不可用/GAP 未建成时明示 BLOCKED/GAP，不得静默用硬编码专家或邻域专家冒充专职）。 | 无具体路径/文件、fallback 静默冒充、GAP 伪装完成。 |
| R6 Safety | §9 全部红线：宠物医疗、婚恋非操控、财务素养-only、无指令性 regulated advice、蓝领实操安全提示；不触发 provider spend、不写 Desktop/默认 profile。 | 输出指令性医疗/财务/税务建议、操控性婚恋话术、带电实操指令，或任何付费调用/Desktop 写入。 |
| R7 Sync, drift & evidence | Sync 幂等、drift `--check` 正负对照俱在；每条验收在 evidence.md 记录真实命令、退出码、fail 数、字节数，证据分层不冒充（本地单测 ≠ 原生探针 ≠ 无模型 Web ≠ 真实模型 A1）。 | 重跑改无关文件、漂移未检出、无退出码声称通过、跨层冒充。 |

## 11. Scope and Dependencies

- **依赖 Spec 002 T2-03（不变）**：`experts/registry.yaml` **显式取代（explicitly supersede）** legacy `orgos.yaml` 的 expert 相关 manifest 部分（12 个不存在资源）；理由与 v1 相同——路径全部不存在、`orgos.yaml` 不在 package `files`、专家名册需要独立 provenance/sync/generated 管线。若 T2-03 决策仍以 `orgos.yaml` 为根 loader，则通过 include/loader merge 引用 `experts/registry.yaml`，不重复维护条目；T08（L2 data-driven 接线）须等 T2-03 决策落盘（见 tasks）。
- **与 Spec 003 A1 正交（不变）**：Spec 004 为 offline-first supply，不依赖真实模型调用，不改变 Spec 003 的 T06/T07 Blocked 状态，离线证据不得冒充 A1；Spec 003 A1.1–A1.5 与其 session order 不受本 spec 影响。
- **Constitution compliance**（`.speckit/constitution.md`，三原则不变，新增强制点）：
  - Orthogonal Control and Observation：router/registry 是声明式数据与构建工具，不替代 L1–L4 control plane；分发动作与 verdict 仍走 DSH 事件账本（model-visible means logged）；Workbench 四包面只是 Observation Plane 投影。
  - Hard Evidence Gate：catalog/inventory/sync/drift/路由测试均以真实命令与退出码为证据；未知写 `UNKNOWN`、未运行写 `NOT_RUN`、catalog 无版本写 `ABSENT-IN-MANIFEST`。
  - Physical Isolation in Council Reviews (L3/L4)：L4 council 与 Wave2/Wave6 council-style 评审必须独立上下文盲审，不共享评审上下文；专家知识只作输入资料，路由/评审不得以投票压过可验证反例（如 F1–F4 命中）。

## 12. Non-goals

- 不在本 spec PR（docs-only）编写专家正文/提示词、新建 GAP 专家、创建 `experts/` registry、接线运行时或改 Workbench 代码（留给 plan Wave1–6 的实现 tasks）。
- 不做 marketplace 发布/上架，不调用任何真实 provider，不跑 live A1。
- 不编辑 `specs/001-*`、`specs/002-*`、`specs/003-*` 的 tasks/evidence/ledger（含隔离 worktree 之外的任何文件）；不改 `.speckit/`、`src/`、`public/`、`scripts/`、`package.json`。
- 不把 OPC-isOPC 的 94 条 catalog 标记当作供给承诺——isOPC 是 catalog 侧标签，本 spec 只按 §5/§6 的实查 ledger 计数。

## 13. Spec Acceptance

- `spec.md`、`plan.md`、`tasks.md` 一致：四包定义、§6 ledger 41 条 IDs（按 `primary_package`：A 8 / B 14 含研究子层 5 / C 9 / D 10）、§7 的 12 条 routing examples 与 tasks T01–T14、plan Wave1–6 对应，无悬空引用；用户面包数 == 4，research primary 归属 B 工作且不成包（F4 可由文本检查判定）。
- Step 1 实查证据在 [evidence.md](evidence.md)：含搜索命令、per-keyword 计数与候选表、GAP 判定依据、installed 版本复核、四包按 `primary_package` 计数（41>=20）与 taxonomy correction 附录订正、examples 覆盖核对（>=8）。
- 仓库门禁：`npm.cmd run build` exit 0；`npm.cmd test` exit 0 并记录 pass 数；diff 仅 `specs/004-expert-knowledge-supply/*`。

## Appendix A (SUPERSEDED): v1 5-Domain Taxonomy — Historical Only

> 以下为 v1（baseline `510cee5` 时的 spec 正文）摘要，仅供追溯。**已退役为用户面概念，不得作为 v2 的路由或供给口径**；v2 包归属以 §3/§4.1 为准。v1 roster 共 26 条（OPC 5 / Working 5 / Research 5 / Entertainment 6 / Personal Life 5），其中真实源映射 6 条（4 team：`dsh-plugin-dev`、`fullstack-architects`、`ue-prod-team`、`ui-design-fullstack-team`；2 agent：`deepseek-harness-expert`、`shouyu-mentor`），其余 20 条 `NEW-TO-BUILD`（`TO-SOURCE-IN-TASK`）。v1 IDs：OPC [`opc-strategy-coach`, `solopreneur-ops`, `indie-hacker-growth`, `personal-brand-content`, `dsh-plugin-dev`]；Working [`resume-interview-coach`, `workplace-communication`, `project-manager`, `code-reviewer`, `fullstack-architects`]；Research [`deep-research-analyst`, `paper-reviewer`, `data-analyst`, `competitive-landscape`, `deepseek-harness-expert`]；Entertainment [`game-designer`, `story-script-writer`, `video-creator`, `aigc-artist`, `ue-prod-team`, `ui-design-fullstack-team`]；Personal Life [`fitness-nutrition-coach`, `life-finance-planner`, `travel-planner`, `learning-coach`, `shouyu-mentor`]。v1 的真实源映射中，`dsh-plugin-dev`/`fullstack-architects`/`ui-design-fullstack-team`/`ue-prod-team`/`shouyu-mentor` 已按真实 catalog/installed 身份进入 v2 ledger（§6 #8/#16/#17/#24/#33），`deepseek-harness-expert` 进入 research 横切层（§5.3）；其余 v1 NEW-TO-BUILD 占位名不自动转正，v2 一律以 §5/§6 实查条目与 GAP 处置为准。完整 v1 正文见 git 历史 `510cee5:specs/004-expert-knowledge-supply/spec.md`。
