# 完成定义（Definition of Done）与门禁

所有开发 Agent 交付前必须逐条满足；任何一条不满足即不算完成，并在 Workbench「任务账」写明 blocked 原因。

| # | 门禁 | 命令 | 通过条件 |
|---|---|---|---|
| 1 | 编译 | `npm run build` | exit 0 |
| 2 | 单元/回归测试 | `npm test` | 0 fail，记录 pass 数 |
| 3 | Workbench 验收（**仅**改 Workbench 时必需） | `npm run check:workbench` | exit 0：6 Tab 可切、8 行任务、390px 无溢出，且任务行/状态与 `specs/<spec>/tasks.md` 解析结果一致 |
| 4 | 任务包与证据 | `result.md` + `specs/<spec>/evidence.md` | 每条验收有命令与真实退出码 |

## 自动 push 规则

- 满足上表且无未解 blocker → 允许自动 commit、push 分支、`gh pr create`（不改 `main`）。
- 分支必须从 `origin/main` 切出（`git worktree add ../AgentOS-wt-<name> -b feat/<name> origin/main`）。
- 禁止：直接 push `main`、强推、删远程分支、发布、真实付费 provider 调用——除非 Owner 以 T5 授权。

## 不得覆盖的历史硬规则

- A1 未通过前不启动 V2，不改默认 Desktop profile。
- 只读 Workbench / 演示数据不是验收凭据。
- 文档只写已观察到的行为；未验证的写成"未运行"。
