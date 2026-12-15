# AgentOS：使用手册

> 2026-12-15 · 当前可用：已装入独立 DSH profile 的本地 CSV 夹具。后续章节保留 `b3f2431` 历史演示。两者均不是生产审批系统，也不代表真实模型委托已验收。

本轮原生委托进度见 [工程工作台](https://github.com/yhyu13/dsh-agentos/blob/main/public/workbench.html)（也可在仓库根运行 `npm.cmd run workbench` 后打开本机页面）。这是独立的只读工程快照，不是旧版样例，不是 DSH 控制台，也不是 A1 运行依赖。A1 尚未完整验收：不要把默认 DSH profile 用作测试，不要依据离线截图、构建或代码评审认定可以自主执行真实项目。

## 在本机验收并启动隔离 DSH 夹具

先在**包含 `package.json` 的仓库根**准备依赖并运行随仓库提供的无模型验收。`npm.cmd run check:dsh-web` 会创建一个全新的隔离 `DSH_HOME`/`agentos-v1` profile，通过官方 `dsh plugin add` 安装本地包并执行浏览器检查；它不修改默认 profile，不使用模型 provider。终端会打印 `Retained run directory: <目录>`。

```powershell
npm.cmd ci --ignore-scripts --no-audit --no-fund
npm.cmd run build
npm.cmd test
npm.cmd run check:dsh-web
```

要再次打开该隔离夹具，把下方 `<Retained run directory>` 替换为上面终端打印的目录后运行；然后在本机浏览器打开终端给出的地址。地址含临时登录凭据，只在本机使用，不要复制到报告或发给他人。终端 `Ctrl+C` 停止对应 Web 进程；不会卸载插件。

```powershell
node.exe scripts/install-dsh-v1.mjs --serve "C:\path\to\retained-run"
```

在原生会话输入 `/agentos-delegate`，从命令菜单选择它，然后输入 `Fix the duplicate transaction IDs in the CSV exporter. Keep the columns unchanged. Do not push.`。同一会话按显示的 `/agentos-approve` 指令确认范围。当前夹具会立即返回 `ACCEPTED`（已接收，不是已验证），允许在同一个输入框使用 `/agentos-status` 查看进度，或在执行中使用 `/agentos-stop`；已完成结果不会被停止改写。它只修改临时 CSV 夹具，不会调用模型或执行一般项目。**活跃 Web 停止已在无模型夹具中通过，活跃模型对话中的停止尚未验收。** 本地夹具任务控制在进程内，不是 V2 重启恢复功能。真实模型 A1 仍为 0/5；任何真实调用都需要明确 provider/model、费用上限和受支持最终发送边界。

## 先判断它能否回答你的问题

| 我想知道 | 当前能做什么 | 不能据此断言什么 |
| --- | --- | --- |
| 工作台怎样展示任务和风险？ | 用内置样例切换筛选器、查看节点和时间线 | 页面反映了自己项目的真实进度 |
| 某次构建是否通过？ | 去原 CI 系统核对提交、目标平台和测试结果 | 工作台的绿色状态就是验收凭据 |
| 谁能批准交付？ | 继续使用仓库和组织原有的审批流程 | 插件输出 `APPROVED` 就能合并或发布 |
| 能否直接交给多个智能体执行？ | 运行本地测试，了解角色与评审结果的示例 | 已有独立评审、强制权限控制或跨会话预算 |

## 在本机查看演示

以下命令在 Windows、Node.js 24.22.3、npm 11.19.1 上核对过。这里记录的是验证环境，不是最低版本要求。用 PowerShell 打开一个可信、可丢弃的仓库副本，在包含 [package.json](package.json) 的根目录执行。首次安装需能访问依赖源，不需要模型密钥。

`npm.cmd ci` 会重建该副本的 `node_modules`。`npm.cmd run project` 会覆盖 Git 跟踪的 [public/workbench.state.json](public/workbench.state.json)，不要在有未保存数据的副本里执行。只想看随仓库提供的样例时，可跳过生成步骤。不要导入真实日志、机密数据或不受信任的内容。

```powershell
npm.cmd ci --ignore-scripts --no-audit --no-fund
npm.cmd run build
npm.cmd test
npm.cmd run project
npm.cmd run workbench
```

逐条执行，前一步失败就先停。基线编译成功，当前测试为 55 项通过、0 项失败（包含新增的本地服务安全测试；以实际输出为准）。最后一条命令会保持运行。打开 <http://127.0.0.1:3000/>，结束后回到终端按 `Ctrl+C`。这是本地演示服务，不要暴露给其他机器。

## 跟着一个风险看完工作台

1. 选择「全量 DAG 拓扑」。本次生成的样例有 11 张卡片、6 条时间线事件。时间戳随生成时刻变化。顶部的 `6 / 8` 使用固定分母，不能与 11 张卡片直接对照。
2. 点击「核心护城河 (P0)」。它按优先级筛选，不计算最长依赖路径；此样例仍显示 11 张卡片。
3. 点击「卡点与风险分析」，再点「护城河 3」。详情显示 `MOAT-3-LINEAGE`、`PENDING` 和预算持久化风险。顶部 `Active Blockers` 仍为 0：它只统计 `BLOCKED`，筛选器还包含有 `blockReason` 的节点。
4. 页面初次加载时读取一次快照。重新生成后需要刷新。即便终端写着 `live`，数据也是样例。样例显示 58,800 tokens，其中 42,800 是预设值，不能用于核账。

如果端口已占用，先确认原服务的归属，不要终止陌生进程。如果页面空白，确认启动目录正确，并在浏览器检查 <http://127.0.0.1:3000/workbench.state.json> 能否返回样例 JSON。不要用双击 HTML 文件代替本地服务。

## 如何复核一次真实交付

下面是人工核对流程，不是已经上线的按钮或命令。例：一位同事说 Android 打包变快了，构建也通过了。

- 确认交付的是哪个提交和哪个包。测试结果必须指向相同的产物，不能拿上一次成功代替。
- 对比基线与候选版本的平台、配置、缓存条件和重复次数。只有一次候选运行，不能证明提速。
- 找到重启前或子任务里尚未处理的异议。核对相同任务与异议编号，由有权限的非执行者复核。只关闭讨论，不能补齐缺失的测试。
- 证据不足就说明缺什么；已知失败或存在未解决的阻断项就暂停交付。保留原有的 CI、权限和发布审批。

**重要反例：** 本地模拟宿主中，工具 `test` 返回退出码 1 和文本 `FAILED`，插件仍接受了「测试已通过」。它只检查是否出现某类工具记录，没有验证结论。请直接看原始测试结果。

## 哪些还只是设计

L1–L4 表示拟议的检查深度：基础检查、角色限制、独立评审、组织裁决。当前工作台没有可执行的治理滑块。自动拆分九层工作区、跨会话通信、自动修复后再请示、异构模型盲审、夜间停发提醒、强制工具拦截和跨重启预算也都不是本版本提供的保障。不要为启用这些目标而放宽现有控制。

开发者可查看[技术手册](TECHNICAL_MANUAL.md)复现实验；维护者可查看[交接说明](HANDOFF.md)与[产品路线图](ROADMAP.md)，了解后续验收标准。
