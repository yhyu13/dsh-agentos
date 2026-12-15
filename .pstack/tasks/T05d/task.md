# Task: T05d real-model entry and final-send seam for Spec 003 V1

- ID: T05d
- Owner: Manager (编排者 Agent) / Owner: 用户（费用与 provider 授权）
- Risk tier: red（涉及真实付费 provider 调用边界）
- Created: 2026-12-15
- Deadline or review point: 待 Owner 明确 provider/model 与费用上限授权

## Goal
让 T05d 的"真实模型入口 + 最终发送边界"具备可离线验证的确定性 seam，同时保持真实调用默认关闭、无授权时 fail-closed。

## Scope
- In scope: 新增 `src/task/v1-live-send-gate.ts`（最终发送 seam 授权决策器），把 `V1LivePreflight` 与 `H04 guarded-send` 串成单一入口；为真实模型根入口预留受控 gate 接口；补单测。
- Out of scope: 不挂载真实 provider、不读取凭据、不改默认 Desktop profile、不发起任何网络调用、不跑 A1。

## Acceptance
- [ ] `npm run build` → exit 0
- [ ] `npm test` → 0 fail，新增 v1-live-send-gate 测试用例通过
- [ ] `npm run check:workbench` → exit 0（Workbench 任务账反映 T05d 进展）
- [ ] 负对照：未授权时 gate 拒绝（NO_APPROVAL），不得触发 sendOnce

## Non-goals
- 不做 V2 持久化恢复。
- 不把 H04 挂载到 stock DSH 传输（H03 已证其无可用 final-send veto）。

## Constraints
- 安全：任何真实 provider 调用前必须有 Owner 的 T5 授权。
- 不改 `main`；分支 `feat/spec-003-v1`。

## Open questions
- 使用哪个 provider/model 与费用上限？Owner，授权前保持 A1 = 0/5 未运行。
