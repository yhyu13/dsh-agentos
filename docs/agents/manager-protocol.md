# Manager Protocol — 人 × Agent × Workbench 协作规程

> 适用范围：AgentOS 仓库内所有开发 Agent（Driver / Verifier / Manager）。
> 上级约定：`AGENTS.md`（入口）→ 本文件（流程）→ `pstack` RULES / `yhstack` agent-method（方法层）。

## 0. 工程协作记录面（Workbench）与产品内人机对话

- 所有工程进度、决策、证据，**先落 Workbench 的工程记录面**：`public/workbench.html`（本地 `npm run workbench` → http://127.0.0.1:3000/workbench.html）或托管 Workbench 的 Tab（总览 / 架构图 / 任务账 / 技术栈 / 协议 / 原始记录）。
- 聊天回复只给：结论 + 证据（命令与退出码）+ Workbench 链接 + 下一步需要人做什么。
- 人与工程 Agent 靠同一份 Workbench 与 `specs/<spec>/tasks.md` / `evidence.md` 对齐；**产品内**的人机对齐发生在 DSH 根会话，使用用户能理解的语言和反例（见 `specs/003-native-delegation/alignment-playbook.md`）。Workbench 不是 A1 运行依赖，也不能替代真实用户授权。

## 1. 五个角色，人做什么，Agent 做什么

| 角色 | 谁 | 必须做 | 禁止做 |
|---|---|---|---|
| **Owner / 经理** | 用户 | 定目标、范围、验收标准、风险级别（green/yellow/red）；批准不可逆动作与费用/provider 授权；最终验收签字。 | 不替 Agent 写实现；不在未看证据时叫它"应该可以"。 |
| **Manager（经理）** | 编排者 Agent | 维护 Spec Kit 依赖 DAG 与三道活跃道；拆任务包；分配子会话/子工作区；合并前组织独立复核；管理 PR 队列、tag 与 release。 | 不替 Owner 做不可逆决定；不用投票压过可验证反例；不自签自己的产出。 |
| **Driver** | 执行 Agent | 复述目标 → 写 `task.md` → 选 playbook → 实现 → 跑验收命令 → 写 `evidence.md` → 报告。 | 未跑验收不得说"完成"；不得用"看着对"替代退出码。 |
| **Verifier** | 独立 Agent / 人 | 按验收命令复跑；核对产物摘要与回执；高风险任务与 Driver 分离。 | 不凭截图或描述签字；不信"上次跑过"。 |
| **Workbench** | 本仓库 `public/workbench.html` | 承载总览/架构图/任务账/技术栈/协议/原始记录；Tab 即对齐面。 | 不把演示状态当验收凭据。 |

## 2. 对齐节律（同步点）

1. **开工前（必须）**：写 `task.md`（目标 / 范围 / 非目标 / 可执行验收 / 风险 / Owner / 截止 / 失败预案），放到 `specs/<spec>/` 或 `.pstack/tasks/<id>/`。缺验收命令不进入实现。
2. **进行中**：在 Workbench「任务账」Tab 更新状态（done / open / blocked），证据写入 `evidence.md`；不刷屏。
3. **汇报触发（只有 5 种，其余不打断人）**：
   - **T1 完成且验收通过**：改了什么 / 命令与退出码 / Workbench 链接 / 下一步
   - **T2 只有人能决定的选择**：一句话问题 + ≤3 个选项 + 建议（含代价）
   - **T3 同一任务连续两次失败**：现象 / 已排除 / 换法或冻结
   - **T4 某道超 2 天没动**：进每日汇总，不单独打断
   - **T5 触及破坏性边界**（强推、删数据、发布、真实付费调用）：硬停，先问
4. **结束**：按 `result.md` 模板（结论 → 改了什么 → 验证 → 产物 → 跳过与假设 → 被否决方案 → 下一步）落盘。

## 3. 高度自动化 Push（经理 + 开发 Agent 的分工）

自动化到"人不当手"的程度，但保留不可逆动作的硬门禁：

```
开发 Agent 完成实现
   │
   ├─ 1. npm run build           (tsc, 必须 exit 0)
   ├─ 2. npm test                (node --import tsx/esm --test test/*.test.ts, 0 fail)
   ├─ 3. npm run check:workbench (Playwright 工作台验收，仅当改动 Workbench 时必需)
   ├─ 4. 填 result.md + 更新 evidence.md / tasks.md / Workbench
   │
   └─ 5. 经理（编排者）复核：build+test 绿、无未解 blocker、diff 只含本任务范围
          ├─ git add -A && git commit -m "<type>(<scope>): <summary>"   (conventional commits)
          ├─ git push origin <branch>（首次：git push -u origin <branch>）
          └─ gh pr create --fill --base main   （已开 PR 则 gh pr comment / push 追加提交）
```

**硬门禁（任何一条不满足即不 push，写入 Workbench「协议」Tab 的 blocked 说明）**：
- 构建或测试有失败（exit code ≠ 0 / fail > 0）。
- 未写 `result.md` 或证据命令没有实际退出码。
- 有未处置的 blocker（评审或 Council 提出且未按三态收口）。
- 触及不可逆边界（强推 main、删除远程分支、发布、真实付费 provider 调用）→ 必须先拿到 Owner 的 T5 授权。

**分支纪律（取自 yhstack `worktree-discipline` / `origin-main-truth`）**：
- 一个变更 = 一个分支 + 一个 worktree，从 `origin/main` 切出（`git worktree add ../AgentOS-wt-<name> -b feat/<name> origin/main`）。
- 不直接推 `main`；合入走 PR（或经理明确授权快进）。判断"已合入"只看 `origin/main`，不看本地分支。
- 不在主工作区 `AgentOS/` 直接改代码（那是给经理/人看的总目录）；改动落在对应 worktree。

## 4. 样例模板

模板位于 `docs/agents/templates/`：
- `task.md` — 任务包
- `result.md` — 结果/交接报告
- `decision-t2.md` — 需要人选择的决策卡

## 5. 与 Spec Kit / pstack / yhstack 的衔接

- **Spec Kit**：`spec.md`（需求 + falsifier） → `plan.md`（设计与依赖图） → `tasks.md`（可追踪账） → `evidence.md`（证据）；阶段与对应 skill：`speckit-constitution → specify → clarify → plan → tasks → analyze → converge`。
- **pstack**：开工前读 `~/.claude/skills/pstack/RULES.md` 与匹配的 playbook；提交前跑 `check`；评审不投票。
- **yhstack**：任务包、停止规则、T1–T5 汇报、自我验收（`{id, status, detail, evidence}`）。
- 三者在 Workbench「技术栈」Tab 中透明列出；新增技术或规程必须同步更新该 Tab（`backend.js` 的 `get_stack`）。
