import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CouncilBus, CouncilProposal, CouncilVote } from '../src/l4-council/council-bus.js';

describe('L4 Enterprise Council Bus Tests', () => {
  it('Case 4.1 [跨组织一票否决: 合规风控一票否决阻断高危业务提案]', () => {
    const councilBus = new CouncilBus();

    const proposal: CouncilProposal = {
      id: 'PROP-091',
      sourceDept: 'Growth-Marketing',
      title: '全量爬取并共享外部通讯录数据以提升裂变系数',
      content: '后台自动扫描并上传通讯录联系人'
    };

    const votes: CouncilVote[] = [
      {
        dept: 'Growth-Marketing',
        role: 'BUSINESS',
        hasVetoPower: false,
        decision: 'APPROVE',
        reason: '预计提升 30% 转化'
      },
      {
        dept: 'Tech-Architecture',
        role: 'TECH',
        hasVetoPower: false,
        decision: 'APPROVE',
        reason: '技术上可通过批量 RPC 承载'
      },
      {
        dept: 'Legal-Compliance',
        role: 'COMPLIANCE',
        hasVetoPower: true,
        decision: 'VETO',
        reason: '违反《个人信息保护法》与 GDPR，存在直接封禁与合规诉讼风险'
      }
    ];

    const result = councilBus.evaluateProposal(proposal, votes, 1500);

    assert.strictEqual(result.status, 'VETOED', '一票否决权必须强制阻断流程');
    assert.strictEqual(result.vetoedBy, 'Legal-Compliance');
    assert.ok(result.auditTrail.some(log => log.includes('[VETO_TRIGGERED]')));
  });

  it('Case 4.2 [Token/Cost 预算熔断: 超出上限强行终止后续辩论]', () => {
    // Set budget limit to 20,000 tokens
    const councilBus = new CouncilBus({ tokenBudgetLimit: 20000 });

    const proposal: CouncilProposal = {
      id: 'PROP-092',
      sourceDept: 'Core-AI',
      title: '多智能体万轮自博弈推理',
      content: '持续迭代辩论'
    };

    const votes: CouncilVote[] = [
      { dept: 'Tech-Architecture', role: 'TECH', hasVetoPower: false, decision: 'APPROVE', reason: '可行' }
    ];

    // First round consumes 15,000 tokens (success)
    const round1 = councilBus.evaluateProposal(proposal, votes, 15000);
    assert.strictEqual(round1.status, 'APPROVED');

    // Second round consumes another 10,000 tokens (exceeds 20,000 limit -> 25,000)
    const round2 = councilBus.evaluateProposal(proposal, votes, 10000);
    assert.strictEqual(round2.status, 'BUDGET_EXCEEDED', '超额预算必须立即熔断');
    assert.ok(round2.tokensConsumed > 20000);
    assert.ok(round2.auditTrail.some(log => log.includes('[BUDGET_CIRCUIT_BREAKER]')));
  });
});
