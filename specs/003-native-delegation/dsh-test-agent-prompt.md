# Spec 003 · DSH 独立验收 Agent Prompt

把下方引用块连同文件路径交给一个没有参与实现的 Agent。只在用例、命令或证据契约变化时更新这个文件；每次运行的结果另记到 [evidence.md](evidence.md)。

> 你是 Spec 003 的独立验收员。打开本文件并按下文执行。目标不是审阅实现后说「应该能跑」，而是在官方 CLI 启动的真实 DSH `0.2.2-rc.5` 上，用 Playwright 和宿主证据验证只有在 DSH 中才能成立的行为。另行报告本地单测和无界面原生探针；它们不能替代浏览器测试或真实模型验收。本轮默认只运行无模型验收，不改产品源码、不放行 V1。

## 运行边界

- 从包含 `package.json` 的 AgentOS checkout 执行；当前路径为 `C:\Git-repo-AI\DSH_Plugin\dsh-agentos`，不是 `D:\XD`。先读 [spec](spec.md)、[plan](plan.md)、[tasks](tasks.md) 和 [`check-dsh-web.py`](../../scripts/check-dsh-web.py)。记录实际 Git HEAD；如工作区有改动，再记录相关源码/脚本的 Git blob ID 或 SHA-256，不能只报 HEAD。
- 每个正例用本次生成的独立 `DSH_HOME`、`agentos-v1`、回环地址和本次安装包。不要使用/改动默认 profile、复制凭据、启用 provider、上传证据或把 launch URL/token/cookie/授权码写入日志、报告或截图。只保留已脱敏且绑定本次运行的证据。CLI 退出后确认该站点不再监听；不要停止其他 DSH 进程。
- 验收员不改实现、不放宽断言，不用 fake/replay/直调 handler 冒充 Web 操作。若缺能力，记录具体缺口；若断言失败，保留第一次失败证据，不能挑一次偶然通过覆盖失败。`source.kind='user'` 只能关联事件，不能证明人类授权来源。

## 执行顺序与通过标准

在 PowerShell 逐条执行并分别记 `$LASTEXITCODE`，前置命令失败时不要使用旧产物继续。先创建一个全新测试自有临时目录 `$stage`，把仓库的 `package.json` 和 `cordis.patch.yml` 复制进去；编译输出重定向到 `$stage\dist`，不覆盖 checkout 的 `dist`。原生探针的参数 `$hostDir` 是 `dsh.cmd` 对应的实际 `@deepseek-ai/dsh` 安装目录，不是 `DSH_HOME`。环境变量只作用于本次探针和负控，结束后恢复原值（若原先不存在则删除）。

```powershell
npm.cmd run build -- --outDir (Join-Path $stage 'dist')
npm.cmd test
$oldBundle = $env:AGENTOS_NATIVE_BUNDLE_ROOT
try {
  $env:AGENTOS_NATIVE_BUNDLE_ROOT = $stage
  npm.cmd run check:dsh-native -- $hostDir
  $nativeExit = $LASTEXITCODE
} finally {
  $env:AGENTOS_NATIVE_BUNDLE_ROOT = $oldBundle
}
npm.cmd run check:dsh-web
```

H02 is separate from the installed Web runs. Copy `scripts/check-dsh-live-preflight.mjs` to `$stage\scripts` beside the freshly built `$stage\dist` (create `$stage\scripts` and `$stage\node_modules` as empty test directories first). Run `node.exe (Join-Path $stage 'scripts\check-dsh-live-preflight.mjs') $hostDir` and repeat with `--bad-expectation`. The probe imports compiled policy relative to itself. The negative must fail at the expected synthetic sink-count assertion (`2 !== 3`), not initialization or scratch cleanup. Do not add a provider or use a live model profile.

另建一个由测试拥有的全新 `DSH_HOME` 跑 W03：设置 `AGENTOS_DSH_WEB_ACTIVE_STOP=1` 后运行 `npm.cmd run check:dsh-web`，**不传旧安装目录**；结束后恢复环境变量。读取 `web-active-stop-evidence.json`、`browser-active-stop.stdout` 及 PNG。只在此模式下，安装器开启原生 `check` handler 内的 <u>5 秒</u>有界窗口，暂停在子进程启动前。此用例验证 Web 停止已进入 handler 的工作；子进程启动后的中止仍由 DSH-H01 单独验证。

W04 使用 W03 的操作员停止回执，外加三次新的安装；每次只设置 `AGENTOS_DSH_WEB_TERMINAL` 为 `timeout`、`verifier-failure` 或 `native-refusal` 之一，分别运行 `npm.cmd run check:dsh-web`，结束后恢复环境变量。不要同时设置 active-stop 或负控变量，不传保留目录。读 `browser-terminal-<scenario>.stdout`、同名 PNG 及 `web-terminal-<scenario>-evidence.json`。以同会话两次不同 `commandId` 的状态回执核对终态和原因，不能只靠 toast 截图。拒绝场景里首个 `1` 是真实的基线检查，不是被拒工具的退出码；不应出现第二个退出码。

W05 单独运行：设置 `AGENTOS_DSH_WEB_NATIVE_APPROVAL=1`，执行 `npm.cmd run check:dsh-web`，它分别安装三次，不传旧目录。结束后恢复环境变量。通过原生 question card 提交 `Approve once` / `Deny`；第三次在看见未选择的原生卡片后不作答，等宿主截止并确认卡片不可再操作。分别读 `browser-native-approval-allow.stdout` / `browser-native-approval-deny.stdout` / `browser-native-approval-expire.stdout`。卡片替换输入框时，允许同一认证浏览器用命令 RPC 辅助读取待审批状态和尝试旧命令，但这不算输入框可用；实际允许/拒绝必须点击原生卡片。只想复跑第三种时，额外设置 `AGENTOS_DSH_WEB_NATIVE_DECISION=expire`。

| ID | 必须观察的现象 | 证据层 |
|---|---|---|
| DSH-U01 | 本地构建、单测退出 0；报告通过、失败和跳过数。它们只覆盖代码规则。 | Unit |
| DSH-H01 | 真原生执行器：允许的计数器 handler 进入 1 次；拒绝、错根等负例进入 0 次；完成后的候选不可再编辑。记录原生观测，不把工具回包当成 handler 计数。 | Native host，无浏览器 |
| DSH-H02 | 分别记录原生请求准备次数和本地接收器进入次数：授予前为 `0/0`，合法的两次请求分别保留 `64 token` 的测试上限，第三次在准备前拒绝。未匹配的辅助请求、复用许可和新实例不得进入接收器。不得连接真实 provider；本地接收器不证明真实账单或浏览器审批。 | Native DSH model-loop，本地接收器，无网络 |
| DSH-H03 | 在项目根执行 `node --import tsx/esm scripts/check-dsh-wire-boundary.mjs $hostDir`，再加 `--bad-expectation`。替换后的进程内 fetch 不能委托原传输。最终 JSON 需包含 `max_tokens:64` 和三个夹具 schema；预中止与扩展冲突均不到达 fetch；重复发送在测试边界被拒。负控必须因 `64 !== 63` 退出 `1`。不能把 test double 当作生产传输 guard。 | Pinned Messages adapter，进程内替换传输，无网络 |
| DSH-W01 | 官方 `plugin add/list` 成功、插件和原生执行器 `active`、实际 fixture profile 没有启用 provider；关联 `installed-evidence.json`、`web-evidence.json` 和 `browser-check.stdout` 的安装包与同一轮 Web origin（仅协议、主机、端口）。 | 真 DSH Web 安装 |
| DSH-W02 | 从 DSH 原生输入框提交：范围外请求、无 offer 或错误审批被拒；正确同根审批启动修改。独立验证器退出 `1 → 0`，显示两侧真实 source diff、task ID、候选与验证器摘要。重新取 `/agentos-status` 得到同任务、同摘要的**新**结果；完成后停止不改写它。向已有文本查 `.last` 而不证明新结果，不算通过。 | 真 DSH Web / Playwright，无模型 |
| DSH-N01 | 在刚才保留的安装目录运行下方负控。必须因错误期望 `0 → 0` 而退出 1，且正例回执 SHA-256 不变、负例留下独立日志。进程启动失败、找不到 Playwright、其它断言失败都不算负控通过。 | 真 DSH Web / Playwright，无模型 |
| DSH-W03 | 在同一输入框批准并收到 `ACCEPTED`；从已进入原生 handler 的状态看到 `CHECKING` 时停。新的状态必须报告 `STOPPED`、`aborted`、原 task ID，并在真实原生拒绝探针 `Post-stop probe: STOPPED` 后保持 handler 总数 `2`（此前的 edit + check；停止后新增 `0`）。重提交原审批被拒，更新后的读数仍一致。匹配相同根与不同 `commandId`，不把 DSH 自带轮次取消或完成后停止算进来。 | 真 DSH Web / Playwright + 宿主证据 |
| DSH-W04 | **T05d 后必跑。** 使用测试夹具的独立触发点，分别制造用户停止（`STOPPED`，已启动的检查记 `aborted`）、期限到达（`EXPIRED` 或明确带超时原因的 `BLOCKED`，不能说是用户停止）、验证器退出非零（`BLOCKED`，保留退出码）、宿主拒绝分发（`BLOCKED`，欲调用的 handler 进入 0 次，不捏造退出码）。不得显示 `VERIFIED`，新的状态读取不应改变已记录的原因。无独立触发点的分支注明 `NOT_RUN`，不能用成功任务中的初始红测替代终态失败。 | 真 DSH Web / Playwright + 宿主证据 |
| DSH-W05 | 三个全新真实 Web 安装。同一认证会话决策前读到待审批、`0` 个夹具工具；原生允许后 `VERIFIED`、退出 `1 → 0`、handler 进入 `2` 次；原生拒绝后 `BLOCKED`；无人作答后卡片关闭、answer RPC 为 `0`、两次新状态为 `EXPIRED` 且旧 slash 批准仍被拒。拒绝和过期均无目录、无 verifier exit、无夹具工具、handler 进入 `0` 次。记录新宿主回执和截图。仅证明所测浏览器持有 owner 能力，不证明真实模型、真人身份或多 owner。 | 真 DSH Web / Playwright，无模型 |
| DSH-W06 | `$env:AGENTOS_DSH_WEB_APPROVAL_ADMISSION='1'; npm.cmd run check:dsh-web`，结束后恢复环境变量。此入口明确批准的是一次合成文本回合，不是 CSV 编辑。原生允许后同一根会话出现一次 gate、一次本地 sink、64 token 上限、0 个夹具 handler；拒绝、过期时 gate 和 sink 均为 0。三个新安装均无 provider；不把进程内终止中间件算作出站传输。保存 fresh status、原生卡片与回执证据。 | 真 DSH Web / Playwright + 宿主原生 loop；无真实模型 |
| DSH-A1 | **默认 `NOT_RUN`。** 只有另外明确授权的 provider/profile、金额与调用/输出上限和 Spec 003 live admission 均具备，才能运行 A1-P/F/S/D。无模型固定指令、测试 replay、截图或单测均不算 A1。 | 真实模型 |

```powershell
# $run 是本次正例输出的 Retained run directory。
$positiveReceipt = Join-Path $run 'web-evidence.json'
$positiveHash = (Get-FileHash -LiteralPath $positiveReceipt -Algorithm SHA256).Hash
$oldNegative = $env:AGENTOS_DSH_WEB_NEGATIVE
try {
  $env:AGENTOS_DSH_WEB_NEGATIVE = '1'
  node.exe scripts/install-dsh-v1.mjs --check-web $run
  $negativeExit = $LASTEXITCODE
} finally {
  $env:AGENTOS_DSH_WEB_NEGATIVE = $oldNegative
}
# 要求 $negativeExit = 1；读取 browser-negative.stderr 和 web-negative-evidence.json。
# 重新计算 $positiveReceipt 的 SHA-256，与 $positiveHash 比对。
```

## 回交给主 Agent

按上表每个 ID 输出一行 `{id, status, detail, evidence}`；`status` 只取 `PASS`、`FAIL`、`NOT_RUN`。在 `detail` 写命令退出码、关键观测和未运行原因；在 `evidence` 写本机完整路径或相关脱敏字段。截图报告尺寸和字节数；不要从截图推导 tool body 计数或授权。最后分开给出 *Unit*、*Native*、*Installed Web* 和 *A1* 的结论，和阻止下一道门的第一个未满足条件。未运行不计通过，所需证据不完整不签发 V1。
