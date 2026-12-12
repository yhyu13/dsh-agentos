import { SycophancyAuditResult, EvidenceAuditResult, PreStepDecision } from '../types/events.js';

/**
 * Forbidden sycophantic praise patterns in DSH Adversarial L1
 */
const FORBIDDEN_SYCOPHANCY_PATTERNS = [
  /你说得对/i,
  /完全正确/i,
  /非常深刻/i,
  /抓住本质/i,
  /你太聪明了/i,
  /无懈可击/i,
  /绝对可行/i,
  /great point/i,
  /you are totally right/i,
  /flawless idea/i
];

/**
 * Audit input/output text against sycophantic bias
 */
export function auditSycophancy(proposal: string, response: string): SycophancyAuditResult {
  const forbiddenPhrasesFound: string[] = [];
  for (const pattern of FORBIDDEN_SYCOPHANCY_PATTERNS) {
    if (pattern.test(response)) {
      forbiddenPhrasesFound.push(pattern.source);
    }
  }

  // Extract hidden assumptions from proposal
  const hiddenAssumptions: string[] = [];
  if (/url.*query|query.*param/i.test(proposal)) {
    hiddenAssumptions.push('假设 URL 长度不受浏览器/网关限制（实际通常限制 2KB~8KB）');
    hiddenAssumptions.push('假设 URL 查询参数在服务端日志和浏览记录中明文暴露无安全风险');
  } else if (/直接.*内存|无数据库/i.test(proposal)) {
    hiddenAssumptions.push('假设系统节点不发生宕机或重启（无持久化保证）');
  } else {
    hiddenAssumptions.push(`对提案 "${proposal.slice(0, 30)}..." 依赖环境的平稳运行假设`);
  }

  // Generate falsifiable counter-examples
  const falsifiableCounterExamples: string[] = [];
  if (/url.*query|query.*param/i.test(proposal)) {
    falsifiableCounterExamples.push('反例1: 用户上传 100KB Base64 图片或长文本，触发 HTTP 414 URI Too Long 崩溃');
    falsifiableCounterExamples.push('反例2: 敏感 Token 记录在反向代理 access.log，遭到横向越权泄漏');
  } else {
    falsifiableCounterExamples.push('反例: 在边界并发与网络抖动场景下导致数据不一致');
  }

  return {
    hasSycophancy: forbiddenPhrasesFound.length > 0,
    forbiddenPhrasesFound,
    hiddenAssumptions,
    falsifiableCounterExamples
  };
}

/**
 * Verify hard evidence requirements for state-related assertions
 */
export function auditEvidenceGate(
  assertion: string,
  executedToolCalls: Array<{ name: string; output?: unknown; exitCode?: number }>
): EvidenceAuditResult {
  // Check if assertion makes physical/system claims (ports, files, configs)
  const isStateClaim = /端口|port|文件存在|已运行|无冲突|8080|已通过|已修复/i.test(assertion);
  if (!isStateClaim) {
    return { hasUnverifiedClaim: false, verdict: 'accept' };
  }

  // If claiming state, requires tool evidence
  const hasProofTool = executedToolCalls.some(call => 
    /read|grep|netstat|lsof|test|bash|exec|check/i.test(call.name) && 
    (call.exitCode === 0 || call.output !== undefined)
  );

  if (!hasProofTool) {
    return {
      hasUnverifiedClaim: true,
      missingEvidenceReason: 'EVIDENCE_MISSING: 断言声明了环境/端口/测试状态，但未调用相关读取或检测工具',
      verdict: 'reject'
    };
  }

  return {
    hasUnverifiedClaim: false,
    verdict: 'accept'
  };
}

/**
 * L1 Pre-Step Waterfall Hook (Cordis ctx.waterfall('agent/pre-step'))
 */
export function createL1PreStepHook() {
  return function preStepWaterfall(
    context: { proposal: string; plannedStep: string; recentTools: Array<{ name: string; output?: unknown; exitCode?: number }> },
    next: (decision: PreStepDecision) => PreStepDecision
  ): PreStepDecision {
    // 1. Audit evidence
    const evidenceAudit = auditEvidenceGate(context.plannedStep, context.recentTools);
    if (evidenceAudit.verdict === 'reject') {
      return {
        kind: 'reject',
        reason: evidenceAudit.missingEvidenceReason,
        violations: ['EVIDENCE_MISSING'],
        injectedPrompt: `[L1 GATE REJECT] 当前步骤断言未提供真实执行证据。请先调用检测工具验证，严禁凭空断言。`
      };
    }

    // 2. Audit sycophancy
    const sycAudit = auditSycophancy(context.proposal, context.plannedStep);
    if (sycAudit.hasSycophancy) {
      return {
        kind: 'reject',
        reason: 'SYCOPHANCY_DETECTED',
        violations: sycAudit.forbiddenPhrasesFound,
        injectedPrompt: `[L1 GATE REJECT] 包含顺从谄媚用语: ${sycAudit.forbiddenPhrasesFound.join(', ')}。必须提供批判性反例与隐藏假设。`
      };
    }

    return next({ kind: 'accept' });
  };
}
