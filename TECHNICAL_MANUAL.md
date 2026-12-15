# AgentOS 技术手册：运行边界与验证方法

> 2026-12-15 · Spec 003 本地工程检查点；pinned host `@deepseek-ai/dsh@0.2.2-rc.5`。最新证据见 [evidence.md](specs/003-native-delegation/evidence.md) 与 [Spec 003 tasks](specs/003-native-delegation/tasks.md)。**真实模型 A1 仍为 0/5 NOT_RUN，T06/T07 仍 Blocked。** 下文历史反例与目标设计不能当作当前插件能力或生产保证。

**原生接入后续记录。** 上述 SHA 和下文反例均属历史 demo。Spec 003 将“已安装 CLI”“真实 Cordis/DSH 离线分发”“真实模型与 DSH Web 完整委托”分别记账。见 [证据账](specs/003-native-delegation/evidence.md) 和 [授权/隔离前置条件](specs/003-native-delegation/plan.md#live-run-admission)。离线验证不能证明真人可停止活跃任务、工具面已隔离或用户收到可信结果。当前 `npm.cmd test` 为 55 项通过；离线 seam 与本地服务安全测试不等于 live A1。

在包含 `package.json` 的项目根目录编译后，运行 `npm.cmd run check:dsh-native -- "<本机 @deepseek-ai/dsh 安装目录>"`；实际目录见证据账。该命令不启动 Web、不读默认 profile、不使用模型。它分别验证真实 DSH/Cordis 包加载与分发，以及预绑定夹具根上的红绿测试、证据和停止后拒绝。追加 `--bad-expectation` 应退出 1。默认插件不注册历史演示工具；仅需复核下文旧工具注册行为时，在已编译入口显式导入 `applyLegacyDemo`，不要使用它承载真实任务。

核对安装包时运行 `npm.cmd run check:dsh-packed -- "<本机 @deepseek-ai/dsh 安装目录>"`。它从空目录编译，在本地离线打包、安装并验证该 tarball；不修改默认 profile，也不发布。离线原生 stop 已验证能中断一个处于检查中的夹具子进程，禁止后续调用进入 DSH 分发阶段。它仍未证明实际 DSH Web 的授权、活跃对话停止、可见状态与最终结果。

第二轮补齐了实际安装路径：在项目根执行 `npm.cmd run check:dsh-web`。它用官方 `dsh plugin add/list` 在隔离 `DSH_HOME` 中安装并核验 tarball、编排回环 DSH Web、调用 Playwright 验证定范围、确认、实改和证据。DSH `0.2.2-rc.5` 把命令事件持久化，但其空会话不展示命令记录；AgentOS 的原生浏览器模块将同一个宿主确认投影到该会话的提示区域，没有启动第二个服务。此测试不连接 real model，也不表示默认 Web 能力均已被隔离。见 [完整证据](specs/003-native-delegation/evidence.md#session-2-actual-cli-installation-checkpoint)。

## 1. 当前接入面

[包定义](package.json)构建 ESM 插件，入口是 `dist/plugin/index.js`。[Cordis 配置](cordis.patch.yml)描述插件插入位置。下表是历史 demo；当前代码只有显式调用 [applyLegacyDemo](src/plugin/index.ts) 才会注册这些工具和旧 `agent/pre-step` 回调，默认的原生 `apply` 不会注册它们。本地假宿主只记录注册参数并直接调用回调，不验证真实宿主的调度、参数校验或拒绝传播。

| 接口 | 现在做什么 | 不能依赖它做什么 |
| --- | --- | --- |
| `l1_audit_proposal` | 匹配固定短语，返回预写的假设和反例 | 语义推理或证明某个测试成功 |
| `agent/pre-step` | 对 `plannedStep` 与 `recentTools` 调用 `auditEvidenceGate` | 实际工具执行前拦截；测试里的 `createL1PreStepHook` 还检查谄媚，而插件注册的回调不是它 |
| L2 `ExpertRunner` | 对内置的三组预设做工具名过滤 | 在宿主里强制执行角色权限；[orgos.yaml](orgos.yaml#L16-L34) 只列资源引用，没有工具规则，12 个引用路径均不在该版 Git 树中 |
| `l3_trigger_blind_panel` | 同进程构造三份固定评审稿和阻断项；比较快照 ID 是否互异 | 真实子进程、上下文隔离或不同模型的独立评审 |
| `l4_council_vote` | 新建 `CouncilBus`，按预算、带否决权的 `VETO`、否则 `APPROVED` 的顺序判断 | 认证投票人、法定人数或跨调用额度；角色及否决权来自调用方数据 |

工具结果是 `content[0].text` 中的 JSON 文本。`APPROVED` 只说明当前代码未触发预算或否决分支。空投票和只有 `REJECT` 的投票都会落入该分支。不得接作发布条件。

源码：[L1](src/l1-kernel/self-audit.ts#L61-L122) · [L2](src/l2-preset/expert.ts#L15-L54) · [L3](src/l3-panel/blind-panel.ts#L37-L135) · [L4](src/l4-council/council-bus.ts#L29-L92)。[现有测试](test/l4-council-bus.test.ts#L47-L71)复用同一实例，不能覆盖工具处理器每次重新创建实例的情况。

## 2. 可复现的反例

先按[使用手册](USER_MANUAL.md)在独立副本中安装依赖、编译和测试。下面命令在该副本根目录用 PowerShell 执行，只调用编译后的本地代码。它们刻画现有行为，不是目标验收测试。修复后输出应当变化。

```powershell
node --input-type=module -e "import {auditEvidenceGate as gate} from './dist/l1-kernel/self-audit.js'; console.log([gate('测试已通过',[]),gate('测试已通过',[{name:'test',exitCode:1,output:'FAILED'}]),gate('All tests passed',[])].map(x=>x.verdict))"
```

实测依次为 `reject`、`accept`、`accept`。工具名命中后，退出码为 0 **或** `output` 不为 `undefined` 即可；最后一句未命中状态断言正则。不能据此证明执行的是正确测试，也不能证明成功。

```powershell
node --input-type=module -e "import {applyLegacyDemo} from './dist/plugin/index.js';const tools=[],hooks=[];applyLegacyDemo({tools:{register:t=>tools.push(t)},waterfall:n=>hooks.push(n)});const vote=tools.find(t=>t.name==='l4_council_vote');const call=async votes=>JSON.parse((await vote.execute({proposalId:'demo',title:'demo',content:'demo',votes})).content[0].text);console.log(hooks);for(let i=0;i<5;i++){const r=await call([]);console.log(r.status,r.tokensConsumed)}console.log((await call([{dept:'demo',role:'TECH',decision:'REJECT',reason:'demo',hasVetoPower:false}])).status)"
```

只注册 `agent/pre-step`。五次都返回 `APPROVED 12000`，最后的 `REJECT` 也得到 `APPROVED`。12,000 是单次模拟用量，50,000 是实例默认上限；不是实测模型消耗。

```powershell
node --input-type=module -e "import {deriveWorkbenchGraph as project} from './dist/projection/projector.js';const s=project('A','demo',[],{});console.log(s.timeline.length,s.nodes['MOAT-2-BLOCKER'].status,s.costMetrics.totalTokens);const m=project('A','demo',[{id:'x',sessionId:'B',timestamp:100,type:'agent/step',payload:{tokens:1}}],{});console.log(m.sessionId,m.timeline[0].id,m.costMetrics.totalTokens)"
```

实测 `0 COMPLETED 42800` 和 `A x 42801`。没有事件也能出现已完成的评审；传入的其他会话事件也会被计入。当前函数不校验事件归属，且使用 `Date.now()`，不能保证两次快照逐字节相等。

## 3. 数据路径与使用限制

[CLI](src/projection/cli.ts#L9-L83) 从当前目录读取规格文件，构造 6 条样例事件，再把[投影结果](src/projection/projector.ts#L199-L233)写到 `public/workbench.state.json`。[本地服务](scripts/serve.js)提供静态文件。[页面](public/index.html#L909-L958)启动时读取该快照，不是持续订阅。`SessionEvent` [类型](src/types/events.ts#L6-L24)不是经过认证的账本，也不负责写盘。

| 表象 | 实际计算 |
| --- | --- |
| 55% 与 `6 / 8` | 6 个完成节点除以 11 个节点取整得 55%；[分母 8](public/index.html#L831-L832)是页面常量 |
| 0 个阻断与 1 张风险卡 | 计数只看 `BLOCKED`；筛选也看 `blockReason`，包括仍是 `PENDING` 的节点 |
| 58,800 tokens | 42,800 预置值加上样例事件的 16,000；输入输出比例及费用都是估算 |

仅使用随仓库提供的可信演示数据。接入外部记录前必须先做字段校验、脱敏、最小权限读取与安全文本渲染。不要把原始提示词、工具载荷或凭据放进 `public`。本地只读展示不能代替权限边界。

## 4. 目标设计，尚未实现

保留[宪章](.speckit/constitution.md)的控制、记录、展示三层分工。下面是拟议的控制条件，不是现有配置项；[Spec 002](specs/002-deterministic-governance-refactor/tasks.md) 仍待验收。模型分级、九层工作区、跨会话总线和治理滑块属于早期构想，不能假设有 `models.yaml`、自动调度或防死锁保证。

| 工作 | 需要先解决的问题 | 接受条件 |
| --- | --- | --- |
| T2-01、T2-02 | 先确认目标 DSH 版本的 `tools/pre-execute` 事件签名、取消语义和可覆盖路径 | 注册真实宿主与无害计数工具；允许时执行一次，拒绝或缺少身份时执行零次。未覆盖路径单列，不能声称全局拦截 |
| T2-03 | 补齐或移除悬空引用，定义版本化角色、允许工具和默认拒绝语义 | 缺失角色、未知工具、角色与规则漂移均无法取得授权；身份由宿主分配 |
| T2-04 | 分离样例与真实记录；按可信任务关系限定读入范围 | 拒绝无关事件；重复 ID 不重复计费，冲突或缺口令证据不完整；同一组已验证输入重放得到同一裁决和证据 ID |
| T2-05 | 任务根标识及父子关系由宿主签发，执行前原子预留，完成后幂等结算 | 并发子任务不能透支；重启不恢复已用额度；父级不明时不给新额度 |
| T2-06 | 用真实宿主贯穿以上边界，并把可用性口径回写手册 | 同一任务在重启后保留异议，报告与工作台读取同一批证据；明确未覆盖项和宿主版本 |

### 交付裁决协议（建议下一份规格）

现有 L1 不能承担证明责任。需要新增独立验证器和可信证据适配器，并把执行者的输出当作待核实的主张。具体产品判据见[路线图](ROADMAP.md)。

- 维护者在执行者不可写的信任域中固定契约、验证器、工作流、测试集和基准配置的摘要。验证器从受保护的来源读取预期任务、版本、产物摘要、签发者与构建器组合，不采信任务正文提供的身份。
- 校验签名、签发者、主体、运行 ID、检查项、环境及证据时效；以可信来源的完整尝试清单核对缺口。无效记录不能授权。认证的失败优先于同一范围内后来的成功；不得挑选最后一次绿色结果。只有经独立授权的人签署并证明运行本身无效，才能排除该次结果；保留原记录和理由，仍需有效复验。新版本需独立复验，未结异议随任务保留。
- `FAIL`、未结异议、有效否决优先产生 `BLOCKED`。否则证据为 `UNKNOWN`、契约无效、清单不全或缺审批均产生 `INCOMPLETE`。只有完整非空契约全部通过、无待决异议且授权审批齐全才是 `VERIFIED`。无异议本身不是证据。该结论不授予部署权。
- `CONFIRMED_RISK` 阻断。`RESOLVED` 必须附复验证据；`DISMISSED_PEDANTIC` 必须附驳回理由。两者都要求有权限且未执行该工作的人对同一任务、异议、契约和当前产物作可验证签署，不能用多数意见覆盖硬性失败。

这里不声称能验证任意业务结论。若可信执行器、验证器或签署者本身失陷，签名无法证明业务事实；缺少相应信任条件时仅提供调查线索。
