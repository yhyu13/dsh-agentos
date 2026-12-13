import fs from 'node:fs';
import path from 'node:path';
import { deriveWorkbenchGraph } from './projector.js';
import { SessionEvent } from '../types/events.js';

export function generateSnapshot(): void {
  const rootDir = process.cwd();
  
  // Read real Spec Kit artifacts
  const constitutionPath = path.join(rootDir, '.speckit', 'constitution.md');
  const spec001Path = path.join(rootDir, 'specs', '001-adversarial-council-sdd', 'spec.md');
  const plan001Path = path.join(rootDir, 'specs', '001-adversarial-council-sdd', 'plan.md');
  const tasks001Path = path.join(rootDir, 'specs', '001-adversarial-council-sdd', 'tasks.md');

  const spec002Path = path.join(rootDir, 'specs', '002-deterministic-governance-refactor', 'spec.md');
  const plan002Path = path.join(rootDir, 'specs', '002-deterministic-governance-refactor', 'plan.md');
  const tasks002Path = path.join(rootDir, 'specs', '002-deterministic-governance-refactor', 'tasks.md');

  const constitution = fs.existsSync(constitutionPath) ? fs.readFileSync(constitutionPath, 'utf8') : undefined;
  const spec001 = fs.existsSync(spec001Path) ? fs.readFileSync(spec001Path, 'utf8') : undefined;
  const plan001 = fs.existsSync(plan001Path) ? fs.readFileSync(plan001Path, 'utf8') : undefined;
  const tasks001 = fs.existsSync(tasks001Path) ? fs.readFileSync(tasks001Path, 'utf8') : undefined;

  const spec002 = fs.existsSync(spec002Path) ? fs.readFileSync(spec002Path, 'utf8') : undefined;
  const plan002 = fs.existsSync(plan002Path) ? fs.readFileSync(plan002Path, 'utf8') : undefined;
  const tasks002 = fs.existsSync(tasks002Path) ? fs.readFileSync(tasks002Path, 'utf8') : undefined;

  // Real events: From baseline delivery to Spec 002 Three Moats evolution
  const sampleEvents: SessionEvent[] = [
    {
      id: 'EVT-01',
      sessionId: 'dsh-session-20261213-moats',
      timestamp: Date.now() - 3600000,
      type: 'agent/step',
      payload: { tier: 'L1', summary: '加载 Constitution 宪章与基线代码', tokens: 1200 }
    },
    {
      id: 'EVT-02',
      sessionId: 'dsh-session-20261213-moats',
      timestamp: Date.now() - 3000000,
      type: 'agent/step',
      payload: { tier: 'L2', summary: '完成 Spec 001 基线发布并推送至 GitHub: yhyu13/dsh-agentos', tokens: 2800 }
    },
    {
      id: 'EVT-03',
      sessionId: 'dsh-session-20261213-moats',
      timestamp: Date.now() - 2200000,
      type: 'agent/step',
      payload: { tier: 'L2', summary: '引入 agentos-research 子模块与 1.7 万字全行业深度调研', tokens: 4500 }
    },
    {
      id: 'EVT-04',
      sessionId: 'dsh-session-20261213-moats',
      timestamp: Date.now() - 1500000,
      type: 'agent/step',
      payload: { tier: 'L2', summary: '确立“做减法(Make it simpler)”：剔除免费化模块，聚焦三大核心护城河', tokens: 3200 }
    },
    {
      id: 'EVT-05',
      sessionId: 'dsh-session-20261213-moats',
      timestamp: Date.now() - 1000000,
      type: 'council/resolution',
      payload: { tier: 'L3', summary: '发布 Spec 002：规划 tools/pre-execute 真实 Hook 补全与血统作用域防篡改', tokens: 2800 }
    },
    {
      id: 'EVT-06',
      sessionId: 'dsh-session-20261213-moats',
      timestamp: Date.now() - 200000,
      type: 'agent/step',
      payload: { tier: 'L4', summary: '创建 Git 分割里程碑：打上 v1.0.0-baseline 标签并开辟 feat/spec-002-moats 分支', tokens: 1500 }
    }
  ];

  const snapshot = deriveWorkbenchGraph(
    'dsh-session-20261213-moats',
    '002-deterministic-governance-refactor',
    sampleEvents,
    { constitution, spec001, plan001, tasks001, spec002, plan002, tasks002 }
  );

  const outputPath = path.join(rootDir, 'public', 'workbench.state.json');
  fs.writeFileSync(outputPath, JSON.stringify(snapshot, null, 2), 'utf8');
  console.log(`[Projector] Generated live workbench snapshot at: ${outputPath}`);
}

generateSnapshot();
