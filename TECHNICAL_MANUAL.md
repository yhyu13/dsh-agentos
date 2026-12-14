# OrgOS 系统技术手册 (Technical Manual)
**DeepSeek Harness (Cordis) 运行时架构与确定性治理实现规范**

---

## 1. 架构总览与三平面正交解耦

OrgOS 严格践行三平面绝对正交设计原则：
1. **控制平面 (Control Plane / Governance)**：运行 L1~L4 对抗自审状态机，负责拦截、门禁与仲裁，严禁输出任何 UI 布局代码；
2. **账本平面 (Ledger Plane / Session Events)**：坚守 DSH 核心不变量 **Model-visible means logged**。所有提示词、模型输出、工具调用、审查草稿和仲裁决议，以不可变 `.jsonl` 流仅追加存储；
3. **观测平面 (Observation Plane / Execution Workbench)**：纯函数单向投影 `deriveWorkbenchGraph(sessionEvents, specKitArtifacts)`，计算出包含 DAG 依赖、阻塞卡点与回退环路的响应式控制台。

---

## 2. Cordis 扩展点与物理门禁实现

### 2.1 物理拦截接缝 (Action Boundary Enforcement)
为防止模型在指令层妥协，OrgOS 在 DSH 内核中挂载底层物理钩子：

* **`agent/pre-step` (Pre-Step 过滤器)**：
  - 拦截模型输入输出中的谄媚合谋词汇（Sycophancy Filter）；
  - 强制提取命题背后的隐含假设，并向生成管线中注入可证伪反例（Falsifiable Counter-Examples）；
  - 挂载证据门禁：若模型做出系统级断言却没有前置工具调用证据，直接返回 `{ kind: 'reject', reason: 'EVIDENCE_MISSING' }`。

* **`tools/pre-execute` (动作硬边界拦截)**：
  - 拦截真实工具执行请求 `ctx.waterfall('tools/pre-execute', (call, next) => ...)`；
  - 基于当前激活角色的 `orgos.yaml` 工具白名单实施严格过滤。未授权调用（如 `deploy`、`rm_rf`）直接拦截并抛出不可捕获的策略拒绝异常，杜绝“仅在 Prompt 层面做权限限制”。

---

## 3. 多模型智能分级矩阵 (Right Model for Right Job)

OrgOS 支持异构大语言模型协同，按照能力和成本将任务刚性解耦：

```yaml
# 模型分级配置规范: models.yaml
model_tiers:
  leader_models:
    description: "高推理深度、具备复杂长链规划与终局裁决能力"
    candidates:
      - id: "o3-mini"
        provider: "openai"
        reasoning_effort: "high"
      - id: "claude-3-7-sonnet"
        provider: "anthropic"
        thinking_budget: 32000
      - id: "deepseek-r1"
        provider: "deepseek"
        model: "deepseek-reasoner"
      - id: "gemini-2.5-flash-thinking"
        provider: "google"
    role_mapping:
      - "L4_council_board"
      - "spec_root_planning"
      - "veto_arbitration"

  reviewer_models:
    description: "严密逻辑、擅长寻找漏洞、代码对抗审查与反例提取"
    candidates:
      - id: "claude-3-5-sonnet"
        provider: "anthropic"
      - id: "gpt-4o"
        provider: "openai"
      - id: "deepseek-v3"
        provider: "deepseek"
      - id: "qwen-2.5-72b-instruct"
        provider: "qwen"
    role_mapping:
      - "L3_blind_panel_assassin"
      - "L3_blind_panel_auditor"
      - "l1_counter_example_generator"

  exec_models:
    description: "高吞吐量、低单价、工具调用（Function Calling）精准"
    candidates:
      - id: "deepseek-v3"
        provider: "deepseek"
      - id: "qwen-2.5-coder-32b"
        provider: "qwen"
      - id: "gpt-4o-mini"
        provider: "openai"
      - id: "claude-3-5-haiku"
        provider: "anthropic"
    role_mapping:
      - "L1_code_generation"
      - "unit_test_authoring"
      - "syntax_repair"
      - "shell_test_runner"
```

### 盲审异构性不变量 (Heterogeneous Invariant)
在 L3 专家团盲审时，系统强制要求**盲审专家与生成专家不能全部采用同源模型**。例如：代码由 Claude 生成时，极简刺客与安全员必须调用 DeepSeek-R1 或 GPT-4o 进行背对背盲审，从根本上防止同模型体系的共谋盲区。

---

## 4. 9 层树状工作区与会话总线拓扑 (Hierarchical Workspaces & Topic Bus)

### 4.1 目录拓扑与最大递归深度
每个项目以根目录为基底，支持向下派生最多 9 级文件系统子目录与会话树：

$$\text{Depth}(W) \in [1, 9]$$

每个工作区 `W_i` 对应一个独立的生命周期上下文：
- 独立文件沙箱：`./workspaces/sub-ws-uuid/`
- 独立会话日志：`./sessions/<sessionId>.jsonl`
- 局部 L1~L4 治理流水线

### 4.2 会话总线协议 (Session Topic Bus)
子会话间严禁跨内存直接传值，所有通信走事件驱动的话题总线：

1. **话题注册 (Topic Declaration)**：
   会话启动时向所属工作区广播其负责的话题领域（如 `topic: "billing.invoice.v2"`）；
2. **可见性矩阵 (Visibility Matrix)**：
   - 父工作区天然拥有下属全量子工作区的读取投影；
   - 兄弟工作区（Sibling）共享同一总线广播域，可通过订阅模式感知彼此的事件变更；
3. **点对点 RPC 请求与防死锁**：
   - 跨分支会话可以通过 `ctx.bus.request(targetTopic, payload)` 发起协作；
   - 每一个 RPC 必须附加调用方的 `lineageTrace: string[]`（包含自 Root 开始的所有父 Session ID）；
   - 若检测到 `lineageTrace` 中已存在当前接收方 ID，系统立即抛出 `DEADLOCK_DETECTED` 并自动熔断，杜绝循环依赖。

---

## 5. 阻断性卡点三态收敛状态机 (Blocker Convergence State Machine)

L3 盲审团产生的分歧必须严格映射入三态收敛矩阵，严禁无休止聊天拉扯：

```typescript
export type BlockerVerdict = 
  | 'RESOLVED'            // 已提出可行技术修正并形成证据闭环
  | 'CONFIRMED_RISK'      // 确认为系统真风险，需人类介入或高层仲裁
  | 'DISMISSED_PEDANTIC'; // 判定为无意义学术抬杠或过度设计，予以驳回
```

* **闭环判定准则**：
  $$\text{CanDeliver} \iff \forall b \in \text{Blockers}, b.\text{verdict} \in \{\text{RESOLVED}, \text{DISMISSED\_PEDANTIC}\}$$
* 只有当所有 Blocker 清零或仅保留已解决/已驳回项时，系统才允许进入 `CONVERGE` 与 `DELIVERABLE` 阶段。
