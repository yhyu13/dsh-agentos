import { auditSycophancy, auditEvidenceGate } from '../l1-kernel/self-audit.js';
import { SubagentBlindPanel } from '../l3-panel/blind-panel.js';
import { CouncilBus } from '../l4-council/council-bus.js';

export const name = 'agentos-governance';
export const inject = ['tools'];

/**
 * Cordis plugin apply function
 * Registers tools & governance hooks into DSH context
 */
export function apply(ctx: any, config: any = {}) {
  // 1. Register tools using DSH ctx.tools
  if (ctx.tools?.register) {
    // Tool: l1_audit_proposal
    ctx.tools.register({
      name: 'l1_audit_proposal',
      description: 'L1 自审硬门禁：拦截顺从谄媚用语，提取隐藏假设并生成可证伪反例',
      parameters: {
        type: 'object',
        properties: {
          proposal: { type: 'string', description: '用户或系统提案内容' },
          response: { type: 'string', description: '待审查的回复或结论' }
        },
        required: ['proposal', 'response']
      },
      execute: async ({ proposal, response }: { proposal: string; response: string }) => {
        const audit = auditSycophancy(proposal, response);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(audit, null, 2)
            }
          ]
        };
      }
    });

    // Tool: l3_trigger_blind_panel
    ctx.tools.register({
      name: 'l3_trigger_blind_panel',
      description: 'L3 专家团盲审：拉起架构、安全、极简 3 角色背对背盲审并收敛 Blocker',
      parameters: {
        type: 'object',
        properties: {
          proposal: { type: 'string', description: '待审查的技术方案或架构提案' }
        },
        required: ['proposal']
      },
      execute: async ({ proposal }: { proposal: string }) => {
        const panel = new SubagentBlindPanel('dsh-runtime-panel');
        const result = await panel.executeBlindReview(proposal);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2)
            }
          ]
        };
      }
    });

    // Tool: l4_council_vote
    ctx.tools.register({
      name: 'l4_council_vote',
      description: 'L4 跨组织议事会总线：执行一票否决权裁决与代币成本熔断检测',
      parameters: {
        type: 'object',
        properties: {
          proposalId: { type: 'string' },
          title: { type: 'string' },
          content: { type: 'string' },
          votes: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                dept: { type: 'string' },
                role: { type: 'string' },
                hasVetoPower: { type: 'boolean' },
                decision: { type: 'string' },
                reason: { type: 'string' }
              },
              required: ['dept', 'decision', 'reason']
            }
          }
        },
        required: ['proposalId', 'title', 'content', 'votes']
      },
      execute: async (args: any) => {
        const bus = new CouncilBus();
        const res = bus.evaluateProposal(
          { id: args.proposalId, sourceDept: 'caller', title: args.title, content: args.content },
          args.votes
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(res, null, 2)
            }
          ]
        };
      }
    });
  }

  // 2. Hook into agent/pre-step waterfall if available
  if (typeof ctx.waterfall === 'function') {
    ctx.waterfall('agent/pre-step', (stepCtx: any, next: any) => {
      if (stepCtx?.plannedStep) {
        const evAudit = auditEvidenceGate(stepCtx.plannedStep, stepCtx.recentTools || []);
        if (evAudit.verdict === 'reject') {
          return {
            kind: 'reject',
            reason: evAudit.missingEvidenceReason,
            injectedPrompt: '[L1 Gate] 声明了环境/状态但缺少真实执行证据，已阻断入账。'
          };
        }
      }
      return next ? next() : { kind: 'accept' };
    });
  }
}
