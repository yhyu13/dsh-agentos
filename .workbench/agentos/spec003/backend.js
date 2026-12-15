// AgentOS Workbench backend (private). Host provides ctx (no fs/process/network).

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { parseTaskTable, summarize } from './ledger-parse.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const LEDGER = join(HERE, '..', '..', '..', 'specs', '003-native-delegation', 'tasks.md');
const EVIDENCE = join(HERE, '..', '..', '..', 'specs', '003-native-delegation', 'evidence.md');

function readLedgerRows() {
  try {
    return parseTaskTable(readFileSync(LEDGER, 'utf8'));
  } catch {
    return null;
  }
}

export async function get_status() {
  const rows = readLedgerRows();
  const sum = rows ? summarize(rows) : { done: 0, total: 8, open: 0, blocked: 0 };
  let a1Passed = 0;
  let a1Total = 5;
  try {
    const ev = readFileSync(EVIDENCE, 'utf8');
    const rows = [...ev.matchAll(/^\|\s*V1\s*\|\s*(A1\.\d)\s*\|[^|]*\|\s*([^|]+?)\s*\|/gm)];
    if (rows.length === a1Total) {
      a1Passed = rows.filter(row => /^(pass|passed)$/i.test(row[2].trim())).length;
    }
  } catch { /* no evidence file */ }
  return {
    project: 'AgentOS / OrgOS on DeepSeek Harness',
    package: '@vibe-x/agentos-dsh',
    branch: 'feat/spec-003-v1 (worktree: AgentOS-wt-spec003)',
    spec: '003-native-delegation',
    engineering: { done: sum.done, total: sum.total, label: 'Spec 003 工程任务', source: 'specs/003-native-delegation/tasks.md' },
    liveA1: { passed: a1Passed, total: a1Total, label: '真实 DSH A1 通过项', note: 'A1 未运行；离线/无模型证据不是 A1', source: 'specs/003-native-delegation/evidence.md' },
    updatedAt: new Date().toISOString(),
    decision: 'V1 尚未验收；不要在未获 provider/model 与费用授权前运行真实模型',
  };
}

export async function get_stack() {
  return {
    title: '技术栈与规程（本仓库实际依赖 = 已用；全局安装 = 运行环境，非仓库依赖）',
    tiers: [
      { id: 'core', name: '核心引擎与语言', items: [
        { name: 'DeepSeek Harness (dsh 0.2.2-rc.5)', role: '宿主：插件、工具分发、会话与审批', used: 'pinned host', status: '已用' },
        { name: 'Cordis 微内核', role: 'ctx / inject / 可逆副作用 / tools/pre-execute / tools.guard', used: 'package + plugin entry', status: '已用' },
        { name: 'TypeScript 5.7 + Node.js ESM + tsx', role: '构建与测试（node:test）', used: 'devDependencies', status: '已用' },
      ]},
      { id: 'spec', name: '规格与流程 (Spec Kit)', items: [
        { name: 'Spec Kit skills (speckit-*)', role: 'constitution → specify → clarify → plan → tasks → analyze → implement', used: '~/.claude/skills/speckit-* (10)', status: '已用（流程）' },
        { name: '.speckit/ + specs/00N-*/', role: '仓库内宪章与规格/计划/任务/证据账', used: 'in-repo', status: '已用' },
        { name: 'specify CLI', role: 'spec-kit 命令行入口（本机 miniconda）', used: 'PATH 可用；仓库未初始化 .specify/', status: '可选' },
      ]},
      { id: 'harness', name: 'Agent 工程规程 (pstack · Matt Pocock 类技能)', items: [
        { name: 'pstack (host-neutral work kit)', role: 'RULES / TEAM / 24 principles / 22 playbooks / pstack.mjs check', used: '~/.claude/skills/pstack (58 upstream skills)', status: '已安装' },
        { name: 'pstack-trust-ladder', role: '信任等级与自主度评估', used: '~/.claude/skills/pstack-trust-ladder', status: '已安装' },
        { name: 'Matt Pocock 类技能 (how / critic / grill-me 等)', role: '代码解释、多模型批判、方案盘问', used: '本机 poteto-stack/how (Cursor 插件)；无独立 Matt 包', status: '部分可用' },
      ]},
      { id: 'yh', name: '个人工程方法 (yhstack)', items: [
        { name: 'yhstack prompt/agent-method.md', role: '常驻方法层：任务包、停止规则、汇报 T1–T5、自我验收', used: 'C:/Git-repo-AI/10_Stack/yhstack', status: '已安装' },
        { name: 'yhstack 27 skills', role: 'delivery-seven-steps / evidence-five-numbers / worktree-discipline 等', used: 'skills/', status: '已安装' },
      ]},
      { id: 'wb', name: '观测与可视化', items: [
        { name: 'HTML Workbench (本页)', role: '单文件 + 私有 backend.js + Tab 切换', used: 'public/workbench.html + src/workbench/html-workbench.ts', status: '已用' },
        { name: 'Playwright + Python 3.13', role: 'workbench.html 浏览器验收（W01 / check-workbench.py）', used: 'specs/003-native-delegation/check-workbench.py', status: '已用' },
        { name: 'arch diagram skill', role: '架构图（SVG 分层与流程，带“目标/已实现”区分）', used: '本工作台“架构图”Tab 内嵌 SVG', status: '已用' },
      ]},
    ],
  };
}

export async function get_tasks() {
  const rows = readLedgerRows();
  if (!rows) return { rows: [], error: 'ledger missing: specs/003-native-delegation/tasks.md' };
  return { rows: rows.map(r => ({ id: r.id, name: r.name, status: r.status, evidence: r.evidence, rawStatus: r.rawStatus })) };
}

export async function get_protocol() {
  return {
    title: '人机协作协议：经理（Manager）× 开发 Agent × Workbench',
    doc: 'AGENTS.md + docs/agents/manager-protocol.md + docs/agents/templates/*',
    rules: [
      { k: '工程协作记录面', v: '工程进度、决策、证据先写入 Workbench 的 Tab，并以 specs/<spec>/tasks.md 和 evidence.md 为准；聊天只给结论与链接。产品内的人机对齐仍在 DSH 会话，Workbench 是工程快照，不是 A1 运行依赖。' },
      { k: '人（Owner/经理）做', v: '定目标/范围/验收/风险级别；批准不可逆动作与费用授权；最终验收签字。不做执行细节。' },
      { k: 'Agent（Driver/Verifier）做', v: '复述目标 → 写 task.md → 选 playbook → 实现 → 跑证据 → 独立复核 → 修笔误后自动 push / 开 PR。未验证不得说完成。' },
      { k: '对齐', v: '同一份 task.md / plan.md / evidence 账；T1 完成 / T2 需选择 / T5 破坏性边界才打断人。' },
      { k: '自动化 push', v: 'build + test + workbench 校验通过且无未解 blocker → commit（conventional message）→ push 分支 → gh pr create；main 不直推（除非经理授权）。' },
    ],
    sample: '在 Workbench → “协议” Tab 查看任务包模板 task.md / 汇报模板 result.md / 决策卡 T2。',
    decisions: [
      { id: 'D-003', kind: 'T2/T5', status: 'PROPOSED — awaiting explicit owner confirmation', owner: 'Owner（待确认）', title: 'DEEPSEEK 的模型名与费用上限（建议默认，不是授权）',
        question: '未收到明确的数值授权。D-001 只选了 deepseek（key 来自环境变量 DEEPSEEK_API_KEY，当前运行环境未检测到）；下面的组仅为建议默认，需 Owner 明确选择一个组或给出具体数值后，才可用于任何真实模型调用。',
        options: [
          { id: 'A', label: 'deepseek-v4-flash · 1 次调用 · 费用上限 50,000 micros · USD · 60s', cost: '最小验证建议；约 0.05 美元名义上限，实际按 DeepSeek 计费。' },
          { id: 'B', label: 'deepseek-v4-flash · 4 次调用 · 费用上限 200,000 micros · USD · 300s', cost: 'A1-P/F/S/D 四例的建议；约 0.20 美元名义上限。' },
          { id: 'C', label: '暂不授权费用上限（停在离线 seam）', cost: 'A1 保持 0/5 未运行，零费用。' },
        ],
        recommendation: 'B（需 Owner 明确确认数值后才生效；当前默认停在离线 seam）' },
      { id: 'D-001', kind: 'T2/T5', status: 'PARTIAL — provider chosen; spend not authorized', owner: 'Owner（用户）', title: '是否授权 provider/model 与费用上限，现在跑真实模型 A1？',
        answer: '选 A：只用 deepseek（API key 应在环境变量 DEEPSEEK_API_KEY 中；当前执行环境未检测到）。费用上限仍未确认，因此没有取得运行真实请求的完整授权。',
        resolvedBy: 'Owner 2026-12-15 09:47',
        question: '现在就授权一个具体 provider/model + 费用上限并在受支持的最终发送边界上挂载（跑真实 A1-P/F/S/D），还是先停在离线 seam、等有受支持的发送边界再接真实调用？',
        options: [
          { id: 'A', label: '授权真实 provider/model + 费用上限', cost: '产生真实费用；需先确认受支持的 final-send seam（H03：stock 0.2.2-rc.5 无发送前否决点）。' },
          { id: 'B', label: '停在离线 seam，等受支持发送边界', cost: 'A1 保持 0/5 未运行；零费用、零风险。' },
        ],
        recommendation: 'B（先离线）—— 验证失败时再切 A' },
      { id: 'D-002', kind: 'T2', status: 'ANSWERED (2026-12-15)', owner: 'Owner（用户）', title: '决定如何同步到 Workbench',
        answer: '是。聊天里问的决策一律先写入本 Workbench 才生效；未落本页的决策不成立。',
        resolvedBy: 'Owner 2026-12-15 09:47', question: '聊天里问的决策是否一律先写入本 Workbench 才生效？', options: [], recommendation: '是' },
    ],
    roles: [
      { role: 'Manager（经理）', who: '编排者 Agent', does: '维护 DAG 与三道活跃道；分配子会话；合并前验独立复核；管理 PR 队列与 release。', not: '不替 Owner 做不可逆决定，不投票越过反例。' },
      { role: 'Driver', who: '开发 Agent', does: '任务包、实现、测试、证据。' },
      { role: 'Verifier', who: '独立 Agent / 人', does: '按验收命令复跑；高风险任务与 Driver 分离。' },
      { role: 'Owner', who: '用户', does: '目标、验收、风险级别、费用与发布授权。' },
    ],
    templates: {
      task: [
        '# task.md — <task-id>（pstack / yhstack 任务包模板）',
        '## 目标（一句话，用户可见结果）',
        '## 范围 / 非目标',
        '## 验收标准（每条必须可执行）',
        '- [ ] `npm run build` → exit 0',
        '- [ ] `npm test` → 0 fail',
        '- [ ] `npm run check:workbench` → pass',
        '## 风险级别：green / yellow / red',
        '## Owner / 截止 / 复核点',
        '## 失败预案（最可能失败的 3 种情形）',
      ].join('\n'),
      result: [
        '# result.md — <task-id>',
        '## 结论（先结论后证据）',
        '## 改了什么（文件列表）',
        '## 执行与验证（命令 + 退出码 + 字节数）',
        '## 产物路径',
        '## 跳过与假设',
        '## 被否决的方案（一行，或：无）',
        '## 下一步 / 待 Owner 决策',
      ].join('\n'),
      decision: [
        'T2 决策卡（只在必须由人选择时发送）',
        '问题：<一句话>',
        '选项 A：<内容> — 代价 <...>',
        '选项 B：<内容> — 代价 <...>',
        '建议：<A/B>，理由 <证据>',
      ].join('\n'),
    },
  };
}
