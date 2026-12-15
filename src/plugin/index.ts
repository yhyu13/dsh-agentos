import { auditSycophancy, auditEvidenceGate } from '../l1-kernel/self-audit.js';
import { SubagentBlindPanel } from '../l3-panel/blind-panel.js';
import { CouncilBus } from '../l4-council/council-bus.js';
import { registerLocalV1Web } from './v1-web-entry.js';

export const name = 'agentos-governance';
export const inject = ['agents', 'tools'];

// Narrow structural interfaces for the pinned host; the package does not bring its own Cordis.
interface NativeAgent {
  readonly id: string;
  readonly ctx: {
    plugin(plugin: { inject: string[]; apply(ctx: ScopedToolsContext): void }):
      PromiseLike<unknown> & { dispose(): Promise<unknown> };
  };
}

interface NativeExecution {
  readonly name: string;
  readonly agent?: NativeAgent;
  readonly arguments: unknown;
}

interface ScopedToolsContext {
  on(event: 'tools/pre-execute', listener: (exec: NativeExecution, next: () => Promise<unknown>) => Promise<unknown>): void;
  tools: {
    guard(check: (exec: NativeExecution) => string | undefined): void;
    register(definition: {
      name: string;
      description: string;
      parameters: object;
      output: { schema: object; render(args: unknown, value: number): { type: 'text'; text: string }[] };
      execute(args: unknown, exec: NativeExecution): Promise<number>;
    }): void;
  };
}

interface NativeHost {
  agents: { get(id: string): NativeAgent | undefined };
  provide(name: string, service: object): void;
  effect(setup: () => () => Promise<unknown>): void;
  get(name: 'profileContext'): unknown;
  plugin(plugin: { inject: string[]; apply: typeof registerLocalV1Web }): unknown;
}

/** Default native mount: no global tools or model-visible demo verdicts. */
export function apply(ctx: NativeHost): void {
  if (ctx.get('profileContext') !== undefined && process.env.AGENTOS_V1_LOCAL_WEB === '1') {
    ctx.plugin({ inject: ['agents', 'commands', 'llm', 'tools', 'profileContext',
      ...(process.env.AGENTOS_V1_NATIVE_APPROVAL_TEST === '1' ? ['userQuestions'] : [])], apply: registerLocalV1Web });
  }
  ctx.provide('agentosNative', {
    async mountCounter(owner: NativeAgent) {
      if (!owner || ctx.agents.get(owner.id) !== owner) {
        throw new Error('AgentOS counter requires the exact live host Agent');
      }

      const toolName = 'agentos_native_counter';
      const action = (exec: NativeExecution) => {
        const args = exec.arguments;
        return args !== null && typeof args === 'object' && Object.keys(args).length === 1 && Object.hasOwn(args, 'action')
          ? (args as { action: unknown }).action
          : undefined;
      };
      let count = 0;
      const fiber = owner.ctx.plugin({
        inject: ['tools'],
        apply(scoped) {
          scoped.on('tools/pre-execute', async (exec, next) => {
            if (exec.name === toolName && exec.agent === owner && action(exec) === 'deny_pre') {
              return { kind: 'deny', reason: 'AgentOS pre-execute denied the counter action' };
            }
            return next();
          });
          // The host evaluates guards after the policy waterfall, even on a short-circuit allow.
          scoped.tools.guard(exec => {
            if (exec.name !== toolName) return;
            if (exec.agent !== owner) return 'AgentOS counter caller is not its owner';
            if (action(exec) !== 'increment') return 'AgentOS native guard denied the counter action';
          });
          scoped.tools.register({
            name: toolName,
            description: 'Offline probe: increments an in-memory counter for the attached agent only.',
            parameters: {
              type: 'object',
              properties: { action: { type: 'string', enum: ['increment', 'deny_pre', 'deny_guard'] } },
              required: ['action'],
              additionalProperties: false,
            },
            output: {
              schema: { type: 'integer' },
              render: (_, value) => [{ type: 'text', text: String(value) }],
            },
            execute: async (_, exec) => {
              if (exec.name !== toolName || exec.agent !== owner || ctx.agents.get(owner.id) !== owner || action(exec) !== 'increment') {
                throw new Error('AgentOS counter admission changed');
              }
              return ++count;
            },
          });
        },
      });
      ctx.effect(() => () => fiber.dispose());
      await fiber;
      return { count: () => count, dispose: () => fiber.dispose() };
    },
  });
}

/** Historical fake-host adapter, for non-production demos only. Not a Cordis entry point. */
export function applyLegacyDemo(ctx: any) {
  // 1. Register tools using DSH ctx.tools
  if (ctx.tools?.register) {
    // Tool: l1_audit_proposal
    ctx.tools.register({
      name: 'l1_audit_proposal',
      description: 'NON-PRODUCTION DEMO: L1 自审硬门禁：拦截顺从谄媚用语，提取隐藏假设并生成可证伪反例',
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
      description: 'NON-PRODUCTION DEMO: L3 专家团盲审：拉起架构、安全、极简 3 角色背对背盲审并收敛 Blocker',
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
      description: 'NON-PRODUCTION DEMO: L4 跨组织议事会总线：执行一票否决权裁决与代币成本熔断检测',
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
