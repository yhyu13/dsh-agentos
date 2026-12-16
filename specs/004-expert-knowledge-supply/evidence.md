# Spec 004 evidence register

Evidence date: 2026-12-16。Repository: `C:/Git-repo-AI/DSH_Plugin/dsh-agentos`；branch `main`。Spec-only PR：未实现 runtime、未调用 provider、未写 WorkBuddy/Desktop/默认 DSH profile。证据分层记录（不互相冒充）：(A) Git sync；(B) WorkBuddy read-only inventory；(C) roster 计数检查；(D) 仓库 build/test 基线；(E) 新增文件与 diff 范围。以上均不是 live A1，也不是专家运行时已实现的证明。

## 1. Git sync（before / after HEAD）

| Step | Command | Observed | Exit |
|---|---|---|---|
| 初始状态 | `git status --short` | 空输出（working tree clean） | 0 |
| 当前分支 | `git branch --show-current` | `main` | 0 |
| 基线日志 | `git log --oneline -3` | `1a8636e docs(research): add AgentOS competitive landscape and 14-slide decision deck (#5)` / `b4cd171 docs(spec003): record final independent R2 approval (#4)` / `2ba29ea docs(agentos): add V1 outcomes, research basis and Agentic Lifestyle protocols (#3)` | 0 |
| Fetch | `git fetch origin` | `From https://github.com/yhyu13/dsh-agentos` / `1a8636e..76c626b  main -> origin/main` | 0 |
| 同步状态 | `git status -sb` | `## main...origin/main [behind 1]` | 0 |
| 快进拉取 | `git pull --ff-only origin main` | `Updating 1a8636e..76c626b` / `Fast-forward` / `.workbuddy/memory/2026-12-15.md \| 6 ++++++` / `1 file changed, 6 insertions(+)` | 0 |
| 拉取前 HEAD | `git rev-parse --short HEAD`（pull 前） | `1a8636e` | 0 |
| 拉取后 HEAD | `git rev-parse --short HEAD`; `git log -1 --format='%H %s'` | `76c626b`；`76c626b6afaaee0dc85bf48d4d4df597ccf77fbf chore(memory): record 2026-12-16 archive review and main sync` | 0 |
| 新提交（since 1a8636e） | `git log --oneline 1a8636e..HEAD` | `76c626b chore(memory): record 2026-12-16 archive review and main sync` | 0 |
| specs/ 目录（post-pull） | `Get-ChildItem specs -Directory \| Select-Object -ExpandProperty Name` | `001-adversarial-council-sdd` / `002-deterministic-governance-refactor` / `003-native-delegation`（拉取后、创建前不存在 `004-*`） | 0 |

## 2. WorkBuddy inventory（read-only，2026-12-16）

- Authoritative root：`C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/`（每个专家含 `.codebuddy-plugin/plugin.json`）；cache root：`C:/Users/User/.workbuddy/plugins/cache/experts/`。
- 精确命令（exit 0）：`node C:/Users/User/WorkBuddy/2026-12-16-16-46-29/inventory.mjs`。脚本只读（`fs.readdirSync` / `fs.readFileSync`）遍历上述两个根的 `plugin.json` 并输出汇总；未写 WorkBuddy 目录、未启动 WorkBuddy、未调用网络/provider。
- 命令输出汇总：`TOTAL_MANIFESTS=18 MARKETPLACE=14 CACHE=4`。
- **发现总数**：marketplace 下 **13 个唯一已安装专家目录**（**9 个 `agent` + 4 个 `team`**）；14 个 `plugin.json` manifest（`ui-design-fullstack-team` 同时有根 `plugin.json` 与 `.codebuddy-plugin/plugin.json` 重复 manifest）；`plugins/cache/experts` 下 4 个缓存副本（`feishu-doc-expert` 1.0.0、`fullstack-architects` 1.0.1、`skill-maker-engineer` 1.0.0、`unreal-system-engineer` 1.0.1，版本与 marketplace 安装版本一致）。18 行 manifest 记录合计。
- 另查 `C:/Users/User/.workbuddy/app/cache/experts/manifest.json`（命令：`node -e "const m=require('C:/Users/User/.workbuddy/app/cache/experts/manifest.json'); console.log('categories='+m.categories.length); console.log('experts='+m.experts.length);"`）：`categories=15`、`experts=448`；这是 WorkBuddy 市场 metadata cache，**不是已安装专家**，不计入 roster 的真实源。
- **Teams 列表（4 个，均映射进 roster）**：

| Team plugin | version | agentName / leadAgent | memberAgents | agents 文件数 |
|---|---|---|---|---|
| `dsh-plugin-dev` | 2.1.0 | `dsh-plugin-dev-team-lead` | `dsh-ui-fidelity`, `dsh-backend-api`, `dsh-integration` | 4 |
| `fullstack-architects` | 1.0.1 | `fullstack-architects-team-lead` | `scenario-product-manager`, `system-architect`, `agent-app-engineer`, `frontend-engineer`, `backend-engineer`, `data-engineer`, `devops-engineer`, `qa-engineer` | 9 |
| `ue-prod-team` | 1.0.0 | `ue-prod-team-lead` | `ue-app-specialist`, `ue-engine-architect`, `ue-tech-planner` | 4 |
| `ui-design-fullstack-team` | 1.0.1 | `ui-design-team-lead` | `frontend-design-architect`, `ux-ui-designer`, `frontend-engineer` | 4 |

- **完整清单（13 个唯一已安装 marketplace 专家，<80 行，全表）**：

| plugin | version | expertType | categoryId | displayName (zh / en) | agentName | teamInfo / 备注 | directory |
|---|---|---|---|---|---|---|---|
| `deepseek-harness-expert` | 1.0.1 | agent | `02-Engineering` | DeepSeek 内核架构师 / DeepSeek Harness Architect | `deepseek-harness-expert` | no teamInfo；skills: `deepseek-harness-playbook` | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/deepseek-harness-expert` |
| `dev-engineer` | 1.0.0 | agent | `02-Engineering` | 开发憨憨 / Dev Hanhan | `dev-engineer` | no teamInfo | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/dev-engineer` |
| `dsh-plugin-dev` | 2.1.0 | team | `02-Engineering` | DeepSeek Harness 插件开发团 / DeepSeek Harness Plugin Dev Team | `dsh-plugin-dev-team-lead` | lead + 3 members（见上表） | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/dsh-plugin-dev` |
| `fde-llm-app-dev` | 1.0.0 | agent | `04-DataAI` | 老张 / Lao Zhou | `fde-llm-app-dev` | no teamInfo | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/fde-llm-app-dev` |
| `feishu-doc-expert` | 1.0.0 | agent | `06-ContentCreative` | 飞书专家 / Feishu Document Expert | `feishu-doc-expert` | no teamInfo；cache 副本存在 | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/feishu-doc-expert` |
| `fullstack-architects` | 1.0.1 | team | `02-Engineering` | 全栈架构交付专家团 / Full-Stack Architecture Delivery Team | `fullstack-architects-team-lead` | lead + 8 members（见上表）；cache 副本存在 | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/fullstack-architects` |
| `git-essentials` | 1.0.0 | agent | `02-Engineering` | 鹏城信息AI专家 / Git Version Control Expert | `git-essentials` | no teamInfo | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/git-essentials` |
| `shouyu-mentor` | 1.0.0 | agent | `02-Engineering` | 授渔 / Mentor | `shouyu-mentor` | no teamInfo；skills: `expert-spec` | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/shouyu-mentor` |
| `skill-maker-engineer` | 1.0.0 | agent | `02-Engineering` | 全品类创作与上架导师 / Full-Category Creation & Publishing Mentor | `skill-maker-engineer` | no teamInfo；`license: MIT`；cache 副本存在 | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/skill-maker-engineer` |
| `ue-prod-team` | 1.0.0 | team | `03-GameSpatial` | 虚幻引擎专家团 / Unreal Engine Expert Team | `ue-prod-team-lead` | lead + 3 members（见上表） | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/ue-prod-team` |
| `ui-design-fullstack-team` | 1.0.1 | team | `01-ProductDesign` | UI 设计全栈专家团 / UI Design Fullstack Team | `ui-design-team-lead` | lead + 3 members（见上表）；根 `plugin.json` 与 `.codebuddy-plugin/plugin.json` 重复 | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/ui-design-fullstack-team` |
| `unreal-system-engineer` | 1.0.1 | agent | `03-GameSpatial` | 虚幻通 / Wade | `unreal-system-engineer` | no teamInfo；plugin.json 的 `plugin` 字段缺失 = `UNKNOWN`；cache 有 `license/agency-agents.LICENSE`（MIT / msitarzewski）；cache 副本存在 | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/unreal-system-engineer` |
| `workbench-builder` | 1.0.0 | agent | `02-Engineering` | 搭台师 / Benchwright | `workbench-builder` | no teamInfo；skills: `workbench-blueprint` | `C:/Users/User/.workbuddy/plugins/marketplaces/experts/plugins/workbench-builder` |

- **UNKNOWN / 缺失字段（按规则不编造）**：除 `skill-maker-engineer` 的 `license: MIT` 外，其余插件 `plugin.json` 未声明 `license` → `UNKNOWN`（`unreal-system-engineer` 仅在 cache 中观察到 MIT license 文件，`plugin.json` 字段本身仍为 `UNKNOWN`）；`unreal-system-engineer` 的 `plugin` 字段缺失 → `UNKNOWN`；`fullstack-architects`、`git-essentials`、`ue-prod-team`、`ui-design-fullstack-team`、`unreal-system-engineer` 的 `skills` 字段缺失 → `UNKNOWN`；agent 条目无 `teamInfo`。

## 3. Roster count check

- 正向命令（exit 0）：`node C:/Users/User/WorkBuddy/2026-12-16-16-46-29/count-roster.mjs`
- 正向输出（真实）：

```text
ROSTER_TOTAL=26
DOMAIN OPC=5
DOMAIN Working/Career=5
DOMAIN Research=5
DOMAIN Entertainment=6
DOMAIN Personal Life=5
UNIQUE_IDS=26
AGENTS=22 TEAMS=4
REAL_MAPPED=6 NEW_TO_BUILD=20
BAD_CATEGORY=0 BAD_TYPE=0 MISSING_REAL_PATHS=0
RESULT=PASS
```

- 负对照：删除 2 条 OPC 行生成 `spec-neg.md`（`node C:/Users/User/WorkBuddy/2026-12-16-16-46-29/make-neg.mjs`），再运行 `node C:/Users/User/WorkBuddy/2026-12-16-16-46-29/count-roster.mjs C:/Users/User/WorkBuddy/2026-12-16-16-46-29/spec-neg.md`：观察到 `ROSTER_TOTAL=24`、`DOMAIN OPC=3`、`RESULT=FAIL`，**exit 1**。
- 结论：roster total **26 >= 20**；每域 **5 / 5 / 5 / 6 / 5**（均 >=4）；22 agent + 4 team；6 条真实源映射（4 team + 2 agent），20 条 `NEW-TO-BUILD`（`TO-SOURCE-IN-TASK`）；全部条目仍为 `PLANNED`，未实现。

## 4. Build and test（仓库基线，docs-only 改动后复跑）

| Command | Exit | Observed |
|---|---|---|
| `npm.cmd run build` | 0 | `> tsc`，无错误 |
| `npm.cmd test` | 0 | `# tests 55` / `# suites 4` / `# pass 55` / `# fail 0` / `cancelled 0` / `skipped 0` / `todo 0`；TAP 尾部 `1..51` |

- 注：Node 在本机 stderr 打印 `UNDICI-EHPA` experimental warning，不影响退出码；`npm.cmd` 按任务要求替代 `npm.ps1`。
- 改动前基线同样为 build exit 0、test exit 0（55 pass / 0 fail）。这些是仓库既有治理/演示单测，**不是** Spec 004 专家供给实现的测试（T11 尚未开始，evidence 不冒充实现验证）。

## 5. Created files、byte sizes 与 scope

- 文件回读（UTF-8 无 BOM；LF 行数；byte 数）：`spec.md 19160 bytes / 153 行`、`plan.md 11840 bytes / 77 行`、`tasks.md 9116 bytes / 44 行`；本文件 `evidence.md 11762 bytes / 124 行`（自计量：见文件末尾 `evidence-size-pad` 注记，总字节数与本行数字一致）。
- 未跟踪/暂存前：

```text
$ git status --short
?? specs/004-expert-knowledge-supply/

$ git diff --stat
（空输出：无 tracked 文件被修改）
```

- 暂存后（`git add specs/004-expert-knowledge-supply`）：

```text
$ git status --short
A  specs/004-expert-knowledge-supply/evidence.md
A  specs/004-expert-knowledge-supply/plan.md
A  specs/004-expert-knowledge-supply/spec.md
A  specs/004-expert-knowledge-supply/tasks.md
```

- 范围证明：

```text
$ git diff --cached --stat
 specs/004-expert-knowledge-supply/evidence.md | 124 +++++++++++++++++++++
 specs/004-expert-knowledge-supply/plan.md     |  77 +++++++++++++
 specs/004-expert-knowledge-supply/spec.md     | 153 ++++++++++++++++++++++++++
 specs/004-expert-knowledge-supply/tasks.md    |  44 ++++++++
 4 files changed, 398 insertions(+)
```

- 结论：仅 `specs/004-expert-knowledge-supply/{spec,plan,tasks,evidence}.md` 4 个 docs 文件新增；`src/`、`public/`、`scripts/`、`package.json`、`specs/001-*`、`specs/002-*`、`specs/003-*`、`.speckit/` 均未改动。Spec 003 的 T06/T07 仍为 Blocked，live A1 仍 0/5 NOT_RUN；真实 provider 调用 0 次。

<!-- evidence-size-pad -->
