import { createRequire } from 'node:module';
import { isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';
import { V1LivePreflight } from '../task/v1-live-preflight.js';

const route = { provider: 'agentos-isolated-no-adapter', model: 'one-local-receipt' };
const actions = ['check', 'edit', 'inspect'];
const toolNames = actions.map(action => `agentos_fixture_${action}`);
const localText = 'Local AgentOS admission probe; no upstream.';
type Config = typeof route & { maxTokens?: number };
type Tool = { name: string; description: string; parameters: object };
type Request = Config & { signal: AbortSignal; sessionId: string; purpose?: string;
  tools?: readonly Tool[]; messages: readonly { id?: unknown; content: readonly { type: string; text?: string }[] }[] };
type Hook = { agent: ProbeRoot; signal: AbortSignal; messages?: readonly { id: unknown }[]; turn: number; step: number };
type Fiber = PromiseLike<unknown> & { dispose(): Promise<unknown> };
type ProbeContext = {
  on(event: 'agent/pre-step', fn: (hook: Hook, next: () => Promise<unknown>) => Promise<unknown>): void;
  on(event: 'agent/request', fn: (hook: Hook, next: () => Promise<Config>) => Promise<Config>): void;
  on(event: 'llm/stream', fn: (request: Request, next: () => AsyncIterable<unknown>) => AsyncIterable<unknown>): void;
  tools: { register(definition: object): void; schemas(root: ProbeRoot): readonly Tool[]; guard(fn: () => string): void };
};
type ProbeRoot = {
  readonly id: string;
  readonly status: string;
  readonly model: { select(selection: typeof route): void };
  readonly ctx: { plugin(plugin: { inject: string[]; apply(ctx: ProbeContext): void }): Fiber };
  readonly session: { id: string; snapshotEvents(start?: number): readonly {type: string; data: { turn?: number; step?: number; reason?: { kind: string } }}[] };
  followup(message: unknown): void;
  whenIdle(): Promise<void>;
  cancel(cause: { kind: 'user' }, options: { keepInbox: true }): void;
};
type Host = { createUserMessage(options: object): { id: unknown }; isAgentLoopRequest(request: Request): boolean };

export async function runLocalAdmissionProbe(agentObject: object, signal: AbortSignal, isAvailable: () => boolean) {
  const agent = agentObject as ProbeRoot;
  const manifest = process.env.AGENTOS_V1_APPROVAL_ADMISSION_HOST_MANIFEST;
  if (!manifest || !isAbsolute(manifest)) throw new Error('Missing pinned local DSH manifest');
  const req = createRequire(manifest);
  const pin = req(manifest) as { name: string; version: string };
  if (pin.name !== '@deepseek-ai/dsh' || pin.version !== '0.2.2-rc.5') throw new Error('Unsupported DSH version');
  const { isAgentLoopRequest, createUserMessage } = await import(pathToFileURL(req.resolve('@deepseek-ai/dsh-llm')).href) as Host;
  signal.throwIfAborted();
  if (!isAvailable() || agent.status !== 'idle') throw new Error('The approved root is not available');
  const gate = new V1LivePreflight();
  const approval = gate.bindAfterHostApproval(agent, { ...route, calls: 1, durationMs: 15_000, inputTokensPerCall: 16_384,
    outputTokensPerCall: 64, totalOutputTokens: 64, currency: 'USD', maxCostMicros: 1 });
  if (!approval.allowed) throw new Error('Probe approval could not bind');
  // This is a fixture message queued by the host, not the operator's own natural-language prompt.
  const message = createUserMessage({ source: { kind: 'user' }, content: [{ type: 'text', text: localText }] });
  const counters = { requestGates: 0, sink: 0, cap: 0, handlerEntries: 0 };
  let admitted: { signal: AbortSignal; turn: number; step: number } | undefined;
  let pending: object | undefined;
  let used = false;
  const alive = () => !signal.aborted && isAvailable();
  const cancel = () => { gate.stopFromHost(agent); if (admitted && !admitted.signal.aborted) agent.cancel({ kind: 'user' }, { keepInbox: true }); };
  signal.addEventListener('abort', cancel, { once: true });
  let fiber: Fiber | undefined;
  try {
    fiber = agent.ctx.plugin({ inject: ['tools', 'llm'], apply(ctx) {
      if (ctx.tools.schemas(agent).length) throw new Error('Expected empty initial tool surface');
      const schema = toolNames.map(name => ({ name, description: 'Inert local admission test schema',
        parameters: { type: 'object', properties: {}, additionalProperties: false } }));
      const exactTools = (tools: readonly Tool[] = []) => tools.length === schema.length && schema.every(expected => tools.some(
        tool => tool.name === expected.name && tool.description === expected.description && JSON.stringify(tool.parameters) === JSON.stringify(expected.parameters)));
      ctx.tools.guard(() => 'Local admission probe never executes tools');
      for (const definition of schema) ctx.tools.register({ ...definition,
        output: { schema: { type: 'null' }, render: () => [] }, execute() {
          counters.handlerEntries++;
          throw new Error('Admission probe never executes fixture handlers');
        } });
      ctx.on('agent/pre-step', async (event, next) => {
        if (event.agent !== agent) return next();
        if (!alive() || admitted || !exactTools(ctx.tools.schemas(agent)) || event.messages?.length !== 1 || event.messages[0].id !== message.id) return { kind: 'reject' };
        admitted = { signal: event.signal, turn: event.turn, step: event.step };
        return next();
      });
      ctx.on('agent/request', async (event, next) => {
        if (event.agent !== agent) return next();
        const matches = () => alive() && admitted && event.signal === admitted.signal && event.turn === admitted.turn &&
          event.step === admitted.step && !event.signal.aborted && !pending && !used;
        if (!matches()) throw new Error('Unmatched local request');
        const config = await next();
        if (!matches() || (config.maxTokens !== undefined && (!Number.isSafeInteger(config.maxTokens) || config.maxTokens <= 0))) throw new Error('Invalid local request config');
        const token = Object.freeze({});
        const verdict = gate.prepare({ root: agent, provider: config.provider, model: config.model }, token);
        if (!verdict.allowed) throw new Error(verdict.reason);
        counters.requestGates++;
        pending = token;
        return { ...config, maxTokens: Math.min(config.maxTokens ?? 64, 64) };
      });
      ctx.on('llm/stream', async function* (request, next) {
        if (request.provider !== route.provider || request.sessionId !== agent.session.id) { yield* next(); return; }
        if (!alive() || !pending || used || request.purpose !== undefined || request.signal !== admitted?.signal || request.signal.aborted ||
            request.maxTokens !== 64 || !Object.isFrozen(request) || !isAgentLoopRequest(request) || !exactTools(request.tools) ||
            !exactTools(ctx.tools.schemas(agent)) || request.messages.filter(item => item.id === message.id &&
              item.content.length === 1 && item.content[0].text === localText).length !== 1 ||
            !request.messages.every(item => item.content.every(block => block.type === 'text'))) throw new Error('No matching local request permit');
        const token = pending;
        pending = undefined;
        used = true;
        const verdict = gate.consume(token, { root: agent, provider: request.provider, model: request.model,
          // Synthetic bound only; this is not real tokenization or a billable estimate.
          toolNames: request.tools?.map(tool => tool.name) ?? [], inputTokens: Buffer.byteLength(JSON.stringify([request.messages, request.tools])),
          maxOutputTokens: request.maxTokens ?? 0, currency: 'USD', maxCostMicros: 1 });
        if (!verdict.allowed || request.maxTokens !== 64) throw new Error('Local sink denied the final request');
        counters.sink++;
        counters.cap = request.maxTokens;
        yield { type: 'finish', reason: { kind: 'stop' } };
      });
    } });
    await fiber;
    signal.throwIfAborted();
    if (!isAvailable() || agent.status !== 'idle') throw new Error('The approved root changed during attachment');
    const before = agent.session.snapshotEvents().length;
    agent.model.select(route);
    agent.followup(message);
    await agent.whenIdle();
    signal.throwIfAborted();
    const events = agent.session.snapshotEvents(before);
    const starts = events.filter(event => event.type === 'turn/start');
    const steps = events.filter(event => event.type === 'step/start');
    const ends = events.filter(event => event.type === 'turn/end');
    if (!admitted || counters.requestGates !== 1 || counters.sink !== 1 || counters.handlerEntries !== 0 ||
        starts.length !== 1 || starts[0].data.turn !== admitted.turn || steps.length !== 1 || steps[0].data.turn !== admitted.turn ||
        steps[0].data.step !== admitted.step || ends.length !== 1 || ends[0].data.turn !== admitted.turn ||
        ends[0].data.reason?.kind !== 'completed' || events.some(event => event.type === 'tool/result')) {
      throw new Error('No verified native gate/sink receipt');
    }
    return counters;
  } finally {
    signal.removeEventListener('abort', cancel);
    gate.stopFromHost(agent);
    await fiber?.dispose();
  }
}
