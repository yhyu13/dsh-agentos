import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SubagentBlindPanel } from '../src/l3-panel/blind-panel.js';

describe('L3 Subagent Blind Panel Tests', () => {
  it('Case 3.1 [物理盲审隔离性: 3个子Agent草稿与历史物理隔离]', async () => {
    const panel = new SubagentBlindPanel('adversarial-board-test');
    const result = await panel.executeBlindReview('将单体架构直接拆分为 15 个独立微服务');

    assert.strictEqual(result.isolatedDrafts.length, 3, '必须产出 3 份独立子 Agent 盲审草稿');
    assert.strictEqual(result.isContextLeaked, false, '子 Agent 上下文快照严禁相互泄露');

    const expertNames = result.isolatedDrafts.map(d => d.expertName);
    assert.ok(expertNames.includes('系统架构评审专家'));
    assert.ok(expertNames.includes('安全审计专家'));
    assert.ok(expertNames.includes('极简主义架构刺客'));
  });

  it('Case 3.2 [Blocker 矩阵收敛: 严格归类为 已解决 / 确认为真风险 / 无意义抬杠(驳回)]', async () => {
    const panel = new SubagentBlindPanel('adversarial-board-test');
    const result = await panel.executeBlindReview('将单体架构直接拆分为 15 个独立微服务');

    assert.ok(result.blockers.length >= 3, '应收敛出 Blocker 矩阵');

    const validVerdicts = ['RESOLVED', 'CONFIRMED_RISK', 'DISMISSED_PEDANTIC'];
    for (const blocker of result.blockers) {
      assert.ok(validVerdicts.includes(blocker.verdict), `Blocker 状态 ${blocker.verdict} 必须在契约枚举中`);
      assert.ok(blocker.resolutionNote.length > 5, '必须具备实质性裁决说明');
    }

    // Because BLOCKER-01 & BLOCKER-02 are confirmed risks requiring action, final verdict is BLOCKED_BY_RISKS
    assert.strictEqual(result.finalVerdict, 'BLOCKED_BY_RISKS');
    assert.strictEqual(result.allBlockersResolved, false);
  });
});
