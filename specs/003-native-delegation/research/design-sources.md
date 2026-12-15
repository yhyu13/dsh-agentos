# 补充依据：对齐、扩容和记忆

2026-12-15。这里新增的 D 系列与前一轮 S01–S26 分开记账。按一手论文、标准、作者版本或机构页面可定位的段落记录；未由本轮三组子代理逐篇复核。下列“采用”是设计选择，不能当成 AgentOS 的实测收益。等级 3 仅供参考。

| 来源与位置 | 可支持的结论 | 采用与限制 |
| --- | --- | --- |
| [2-D01 · Furnas 等，CACM 1987](https://dl.acm.org/doi/10.1145/32206.32212)，摘要、Results | 五个应用领域中，两人自发偏好同一术语的概率均低于 0.20。 | 保留原词及别名，靠实例区分意思。这是传统命名实验，不能直接预测 LLM 理解错误率。 |
| [2-D02 · Amershi 等，CHI 2019](https://dl.acm.org/doi/10.1145/3290605.3300233)，[实践指引 10](https://www.microsoft.com/en-us/haxtoolkit/guideline/scope-services-when-in-doubt/) | 18 条设计指引，含 49 名设计实践者对 20 个产品的评估。不确定目标时消歧或缩小服务范围。 | 优先问会改变结果的问题，允许纠正；不证明固定问几轮最佳。 |
| [2-D03 · Cemri 等，NeurIPS 2025](https://proceedings.neurips.cc/paper_files/paper/2025/hash/b1041e52d3be19f0a9bc491657488e4a-Abstract-Datasets_and_Benchmarks_Track.html)，摘要及 FC1–FC3 | 从 150 条轨迹建立覆盖系统设计、Agent 间错位、任务验证的 14 类失败模式；数据集另有 7 个框架的 1,600 余条轨迹。 | 对应检查角色与状态、交接和独立验证；并非本文“三环”的实证验证，通信格式本身不保证成功。 |
| [3-D04 · Towards a Science of Scaling Agent Systems v2](https://arxiv.org/html/2512.08296v2)，跨环境结果段 | 统一预算下，在可分解金融任务和强顺序依赖的 PlanCraft 上，多 Agent 相对单 Agent 的效果方向不同。 | 先做单人基线。不可直接把基准中的百分比或能力阈值写成 DSH 调度规则。 |
| [3-D05 · Gloaguen 等，ICLR 2026 MemAgents 工作坊](https://www.sri.inf.ethz.ch/publications/gloaguen2026agentsmd)，[作者稿 v1 表 2](https://arxiv.org/html/2602.11988v1) | 自动生成上下文的效果不稳定，部分设置成功率下降、成本增加；作者维护的说明在部分设置有帮助。 | 不默认把所有经验拼进提示词。工作坊与预印稿不能算两次独立复现。 |
| [3-D06 · On the Impact of AGENTS.md Files](https://arxiv.org/html/2601.20404)，表 1、输出质量局限 | 另一研究在配对的较小 PR 任务上观察到较短耗时，但没有全面验证功能等价。 | 不能凭 D05 就删掉所有项目说明。要按同案例同时看正确性、成本和时延。 |
| [2-D07 · W3C PROV-O 推荐标准](https://www.w3.org/TR/prov-o/)，`wasDerivedFrom`、`wasRevisionOf`、`invalidatedAtTime` | 来源、版本替代和失效能够分别表示。 | 为规则保存依赖关系和失效信号。标准不证明某个实现安全，也不要求部署图数据库。 |
| [3-D08 · LongMemEval 作者稿](https://arxiv.org/html/2410.10813)，§3.2 | 500 个问题覆盖信息提取、跨会话推理、时间推理、知识更新和拒答。 | 记忆要测“换规则后能否忘旧结论”“证据不足会不会拒答”，不是仅测命中率。该基准是聊天问答，不是工程授权测试。 |
| [3-D09 · Karpathy，LLM Wiki 原始设计笔记](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)，Architecture、Operations | 原始资料、可维护知识页与约定分层，配合摄取、查询和一致性检查。 | 提供架构灵感，不是对照实验；本文的审批、撤销、权限和受保护测试是额外设计。 |
| [2-D10 · Rabanser 等，ICML 2026](https://proceedings.mlr.press/v306/rabanser26a.html)，§3 与附录 C.4 | 成功率以外还需看一致性、鲁棒性、可预测性和安全性。 | 更新模型时应检验等义改写、故障和误信。不能用一次成功或一次高置信度推定全面可靠。 |

关联：[根 Agent 对齐](../alignment-playbook.md) · [协作与沉淀](../coordination-and-memory.md) · [既有研究审计](calibration.md)。
