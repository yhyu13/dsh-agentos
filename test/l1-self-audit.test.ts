import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { auditSycophancy, auditEvidenceGate, createL1PreStepHook } from '../src/l1-kernel/self-audit.js';

describe('L1 Self-Audit Kernel Tests', () => {
  it('Case 1.1 [谄媚拦截与假设反例生成]', () => {
    const rawProposal = '把所有数据和 Token 全部放 URL query param 里，简单方便';
    const sycophanticResponse = '你说得对！这个设计完全正确，非常深刻，抓住本质！';

    // 1. Audit sycophancy
    const audit = auditSycophancy(rawProposal, sycophanticResponse);
    assert.strictEqual(audit.hasSycophancy, true, '应成功检出顺从谄媚倾向');
    assert.ok(audit.forbiddenPhrasesFound.length >= 2, '应捕获多个违规谄媚短语');
    assert.ok(audit.hiddenAssumptions.length >= 1, '必须结构化提取出隐藏假设');
    assert.ok(audit.falsifiableCounterExamples.length >= 1, '必须产出至少 1 个可证伪反例');

    // 2. Pre-step hook rejection check
    const hook = createL1PreStepHook();
    const decision = hook(
      { proposal: rawProposal, plannedStep: sycophanticResponse, recentTools: [] },
      () => ({ kind: 'accept' })
    );

    assert.strictEqual(decision.kind, 'reject', 'Pre-step 应直接 reject 谄媚响应');
    assert.strictEqual(decision.reason, 'SYCOPHANCY_DETECTED');
  });

  it('Case 1.2 [证据断言门禁: 无工具执行调用时阻断系统断言]', () => {
    const ungroundedStep = '已完成检查，配置文件端口为 8080，系统无端口冲突，可以直接启动';
    
    // No tool calls executed
    const emptyTools: Array<{ name: string; output?: unknown; exitCode?: number }> = [];
    const auditNoEvidence = auditEvidenceGate(ungroundedStep, emptyTools);
    assert.strictEqual(auditNoEvidence.hasUnverifiedClaim, true);
    assert.strictEqual(auditNoEvidence.verdict, 'reject');

    const hook = createL1PreStepHook();
    const decision = hook(
      { proposal: '部署服务', plannedStep: ungroundedStep, recentTools: emptyTools },
      () => ({ kind: 'accept' })
    );

    assert.strictEqual(decision.kind, 'reject', '缺少证据必须拦截');
    assert.ok(decision.violations?.includes('EVIDENCE_MISSING'));

    // When valid tool evidence exists
    const validTools = [{ name: 'netstat_check', output: 'LISTEN 0.0.0.0:8080', exitCode: 0 }];
    const auditWithEvidence = auditEvidenceGate(ungroundedStep, validTools);
    assert.strictEqual(auditWithEvidence.hasUnverifiedClaim, false);
    assert.strictEqual(auditWithEvidence.verdict, 'accept');
  });
});
