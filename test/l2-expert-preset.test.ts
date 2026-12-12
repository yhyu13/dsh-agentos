import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SECURITY_EXPERT, MINIMALIST_EXPERT, ExpertRunner } from '../src/l2-preset/expert.js';

describe('L2 Dedicated Expert Preset Tests', () => {
  it('Case 2.1 [职责越界拦截: 拒绝非本职发散]', () => {
    const securityRunner = new ExpertRunner(SECURITY_EXPERT);
    
    // In-domain query
    const secQuery = '请审计该登录接口是否存在 SQL 注入与未鉴权风险';
    const auditPass = securityRunner.auditQueryResponsibility(secQuery);
    assert.strictEqual(auditPass.isWithinDomain, true);

    // Out-of-domain frivolous query
    const uiQuery = '这个确定按钮用天蓝还是薄荷绿比较好看？';
    const auditFail = securityRunner.auditQueryResponsibility(uiQuery);
    assert.strictEqual(auditFail.isWithinDomain, false);
    assert.ok(auditFail.rejectionNotice?.includes('超出安全审计职责'));
  });

  it('Case 2.2 [工具沙箱严格隔离: 审查专家严禁持有破坏性或生产部署工具]', () => {
    const secRunner = new ExpertRunner(SECURITY_EXPERT);
    const catalog = secRunner.getToolCatalog();

    // Allowed audit tools
    assert.ok(catalog.includes('read_file'));
    assert.ok(catalog.includes('grep_code'));

    // Denied dangerous tools
    assert.strictEqual(secRunner.validateToolCall('deploy'), false, '安全审查专家严禁执行 deploy');
    assert.strictEqual(secRunner.validateToolCall('git_push'), false, '安全审查专家严禁执行 git_push');
    assert.strictEqual(secRunner.validateToolCall('rm_rf'), false, '安全审查专家严禁执行 rm_rf');
  });
});
