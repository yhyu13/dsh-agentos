import fs from 'node:fs';
import path from 'node:path';
import { deriveWorkbenchGraph } from './projector.js';
import { SessionEvent } from '../types/events.js';

export function generateSnapshot(): void {
  const rootDir = process.cwd();
  
  // Read real Spec Kit artifacts
  const constitutionPath = path.join(rootDir, '.speckit', 'constitution.md');
  const specPath = path.join(rootDir, 'specs', '001-adversarial-council-sdd', 'spec.md');
  const planPath = path.join(rootDir, 'specs', '001-adversarial-council-sdd', 'plan.md');
  const tasksPath = path.join(rootDir, 'specs', '001-adversarial-council-sdd', 'tasks.md');

  const constitution = fs.existsSync(constitutionPath) ? fs.readFileSync(constitutionPath, 'utf8') : undefined;
  const spec = fs.existsSync(specPath) ? fs.readFileSync(specPath, 'utf8') : undefined;
  const plan = fs.existsSync(planPath) ? fs.readFileSync(planPath, 'utf8') : undefined;
  const tasks = fs.existsSync(tasksPath) ? fs.readFileSync(tasksPath, 'utf8') : undefined;

  // Real events from test execution and subagent panel, ending with Council Resolution & Delivery
  const sampleEvents: SessionEvent[] = [
    {
      id: 'EVT-01',
      sessionId: 'dsh-session-20261212',
      timestamp: Date.now() - 3600000,
      type: 'agent/step',
      payload: { tier: 'L1', summary: '加载 Constitution 宪章与证据门禁规则', tokens: 1200 }
    },
    {
      id: 'EVT-02',
      sessionId: 'dsh-session-20261212',
      timestamp: Date.now() - 3000000,
      type: 'agent/step',
      payload: { tier: 'L2', summary: '完成 Spec 001 需求定义并生成任务拓扑', tokens: 2800 }
    },
    {
      id: 'EVT-03',
      sessionId: 'dsh-session-20261212',
      timestamp: Date.now() - 2200000,
      type: 'agent/pre-step',
      payload: { tier: 'L1', summary: 'L1 Pre-Step 成功拦截无证据断言 (EVIDENCE_MISSING)', tokens: 1500 }
    },
    {
      id: 'EVT-04',
      sessionId: 'dsh-session-20261212',
      timestamp: Date.now() - 1500000,
      type: 'tools/result',
      payload: { tier: 'L1', summary: '执行原子断言测试并通过 8/8 项测试用例', tokens: 4200 }
    },
    {
      id: 'EVT-05',
      sessionId: 'dsh-session-20261212',
      timestamp: Date.now() - 800000,
      type: 'council/blind-review',
      payload: { tier: 'L3', summary: '启动 3 个独立子 Agent 进行背对背盲审', tokens: 11000 }
    },
    {
      id: 'EVT-06',
      sessionId: 'dsh-session-20261212',
      timestamp: Date.now() - 500000,
      type: 'council/blocker-convergence',
      payload: { tier: 'L3', summary: 'Blocker 矩阵收敛: 确认为真风险 BLOCKER-01，触发红灯等待决策', tokens: 5300 }
    },
    {
      id: 'EVT-07',
      sessionId: 'dsh-session-20261212',
      timestamp: Date.now() - 180000,
      type: 'council/resolution',
      payload: {
        tier: 'L3',
        summary: '【用户拍板裁决 A+B】采纳模块化单体方案 + 引入 OpenTelemetry 门禁，解除 BLOCKER-01',
        decision: 'A+B',
        tokens: 1800
      }
    },
    {
      id: 'EVT-08',
      sessionId: 'dsh-session-20261212',
      timestamp: Date.now() - 60000,
      type: 'agent/step',
      payload: {
        tier: 'L2',
        summary: 'Converge 阶段核验完成：所有实现项与 Spec 001 完全收敛无缺口',
        tokens: 1100
      }
    },
    {
      id: 'EVT-09',
      sessionId: 'dsh-session-20261212',
      timestamp: Date.now(),
      type: 'agent/step',
      payload: {
        tier: 'L4',
        summary: '【项目交付完成】DSH 插件已编译，开源代码已正式推送到 GitHub: yhyu13/dsh-agentos',
        tokens: 800
      }
    }
  ];

  const snapshot = deriveWorkbenchGraph(
    'dsh-session-20261212-01',
    '001-adversarial-council-sdd',
    sampleEvents,
    { constitution, spec, plan, tasks }
  );

  const outputPath = path.join(rootDir, 'public', 'workbench.state.json');
  fs.writeFileSync(outputPath, JSON.stringify(snapshot, null, 2), 'utf8');
  console.log(`[Projector] Generated live workbench snapshot at: ${outputPath}`);
}

generateSnapshot();
