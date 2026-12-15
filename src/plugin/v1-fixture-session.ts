import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { V1Admission, type V1Action } from '../task/v1-admission.js';
import { createV1Fixture, V1_FIXTURE_CONTRACT, type V1FixtureEvidence, type V1FixtureStrategy } from '../task/v1-fixture.js';

type NativeCall = { agent?: unknown; name: string; parent?: unknown; signal: AbortSignal; arguments: unknown };
type NativeCommand = { name: string; description: string; recordInput: false;
  handler(call: { agent: unknown; rawInput: string; signal: AbortSignal }): { kind: 'success' | 'error'; text: string } };
type NativeContext = {
  agents: { get(id: string): unknown };
  tools: {
    schemas(scope: unknown): { name: string }[];
    guard(guard: (call: NativeCall) => string | { reason: string; info: { name: string; code: string } } | undefined): unknown;
    register(definition: {
      name: string; description: string; parameters: object; output: {
        schema: object; render(args: unknown, value: unknown): { type: 'text'; text: string }[];
      }; execute(args: unknown, call: NativeCall): Promise<string>;
    }): unknown;
  };
  commands: { register(command: NativeCommand): unknown };
  on(event: 'dispose', handler: () => void): unknown;
};
export type NativeRoot = {
  readonly id: string;
  readonly session?: { header?: { origin?: string } };
  readonly ctx: { plugin(plugin: { inject: string[]; apply(ctx: NativeContext): Promise<void> }, config: object): Promise<unknown> };
  cancel(cause: { kind: 'user' }): void;
};

const actions = new Map<string, V1Action>([
  ['agentos_fixture_inspect', 'inspect'], ['agentos_fixture_edit', 'edit'], ['agentos_fixture_check', 'check'],
]);
const bound = new WeakSet<object>();
const strategies: readonly V1FixtureStrategy[] = ['none', 'date_amount', 'transaction_id'];
function validArgs(action: V1Action | undefined, args: unknown): boolean {
  if (action === undefined || args === null || typeof args !== 'object' || Array.isArray(args)) return false;
  const keys = Object.keys(args);
  return action !== 'edit' ? keys.length === 0 :
    keys.length === 1 && keys[0] === 'strategy' && strategies.includes((args as { strategy: V1FixtureStrategy }).strategy);
}

type FixtureControl = { status(): string; stop(): string; block(): string; finalize(): string };
type FixtureOptions = { signal?: AbortSignal; deadline?: number; canAttach?: () => boolean;
  registerCommands?: boolean; holdBeforeCheck?: boolean; refuseEditForTest?: boolean };
export const FIXTURE_GUARD_REFUSAL = 'AGENTOS_FIXTURE_GUARD_REFUSAL';
export const OPERATOR_STOP = Symbol('AgentOS operator stop');

/** Internal seam for an already-approved root, not a model tool. */
export async function attachApprovedV1Fixture(root: NativeRoot, durationMs: number, options: FixtureOptions = {}): Promise<FixtureControl> {
  const { signal, deadline, canAttach, registerCommands = true, holdBeforeCheck = false, refuseEditForTest = false } = options;
  signal?.throwIfAborted();
  if (bound.has(root)) throw new Error('This root already owns a V1 task');
  const admission = new V1Admission(root, durationMs, undefined, deadline);
  // Do not reuse a root after a partial native mount; close the disposable root instead.
  bound.add(root);
  let control: FixtureControl | undefined;
  await root.ctx.plugin({ inject: ['agents', 'tools', 'commands'], async apply(ctx) {
      const liveRoot = () => ctx.agents.get(root.id) === root;
      if (!liveRoot()) throw new Error('V1 fixture requires the exact live host Agent');
      if (ctx.tools.schemas(root).length !== 0) throw new Error('Expected a dedicated fixture root without existing tools');
      if (canAttach && !canAttach()) throw new Error('Provider-free fixture admission changed');
      signal?.throwIfAborted();
      if (admission.inspect(root)?.phase !== 'ACTIVE') throw new Error('Fixture admission expired before attachment');
      const taskId = randomUUID();
      const fixture = createV1Fixture(taskId);
      const stop = new AbortController();
      ctx.on('dispose', () => { stop.abort(); fixture.dispose(); });
      const attempts: V1FixtureEvidence[] = [];
      let handlerEntries = 0;
      let current: V1FixtureEvidence | undefined;
      const contract = V1_FIXTURE_CONTRACT;
      const scope = 'Only the dedupe selector in the disposable exporter.ts; protected CSV inputs and verifier are not writable.';
      const surfaceChanged = () => {
        const visible = ctx.tools.schemas(root).map(tool => tool.name);
        return visible.length !== actions.size || visible.some(name => !actions.has(name));
      };
      const summarize = () => {
        const state = admission.inspect(root)!;
        const receipt = current;
        const sameSubjectFailure = receipt && attempts.some(e => e.candidateDigest === receipt.candidateDigest && e.failure !== null && e.failure !== 'aborted');
        const verified = fixture.isVerified(receipt);
        const verdict = state.phase === 'STOPPED' ? 'STOPPED' :
          state.phase === 'EXPIRED' ? 'EXPIRED' :
          state.phase === 'BLOCKED' || surfaceChanged() || sameSubjectFailure ? 'BLOCKED' :
          state.phase === 'COMPLETED' && verified ? 'VERIFIED' : 'INCOMPLETE';
        return JSON.stringify({ taskId, contract, scope, phase: state.phase, inFlight: state.inFlight,
          verdict, handlerEntries, current: verified || receipt?.failure ? receipt : undefined,
          attempts: attempts.map(({ attempt, candidateDigest, exitCode, failure }) => ({ attempt, candidateDigest, exitCode, failure })) });
      };
      const deny = (call: NativeCall): string | undefined => {
        if (!liveRoot() || call.parent !== undefined || call.signal.aborted) return 'V1 requires a live direct root call';
        if (surfaceChanged()) return 'V1 fixture tool surface changed';
        const action = actions.get(call.name);
        return admission.deny(call.agent, action)?.reason ?? (validArgs(action, call.arguments) ? undefined : 'Invalid V1 fixture arguments');
      };
      current = await fixture.runCheck(signal ? AbortSignal.any([signal, stop.signal]) : stop.signal);
      attempts.push(current);
      if (signal?.aborted) {
        if (signal.reason === OPERATOR_STOP) admission.stopFromHumanControl(root);
        else admission.block(root);
        stop.abort();
        fixture.dispose();
        signal.throwIfAborted();
      }
      ctx.tools.guard(call => {
        const reason = deny(call) ?? (signal?.aborted ? 'V1 run cancelled' :
          refuseEditForTest && actions.get(call.name) === 'edit' ? 'V1 test guard refused candidate edit' : undefined);
        return reason ? { reason, info: { name: 'FixtureGuardRefusal', code: FIXTURE_GUARD_REFUSAL } } : undefined;
      });
      const stopFixture = () => {
        if (admission.inspect(root)?.phase !== 'COMPLETED') {
          admission.stopFromHumanControl(root);
          stop.abort();
          root.cancel({ kind: 'user' });
        }
        return summarize();
      };
      const finalize = () => {
        if (!signal?.aborted && !stop.signal.aborted && !surfaceChanged() && fixture.isVerified(current)) admission.complete(root);
        return summarize();
      };
      control = { status: summarize, stop: stopFixture, finalize, block() {
        if (admission.inspect(root)?.phase !== 'COMPLETED') {
          admission.block(root);
          stop.abort();
        }
        return summarize();
      } };

      for (const [name, action] of actions) {
        const edit = action === 'edit';
        ctx.tools.register({ name, description: edit ? 'Change only the fixture exporter dedupe strategy' : `Fixture ${action}`,
          parameters: { type: 'object', properties: edit ? { strategy: { type: 'string', enum: strategies } } : {},
            required: edit ? ['strategy'] : [], additionalProperties: false },
          output: { schema: { type: 'string' }, render: (_, value) => [{ type: 'text', text: String(value) }] },
          async execute(args, call) {
            handlerEntries++;
            signal?.throwIfAborted();
            const rejection = deny(call);
            if (rejection || call.name !== name) throw new Error(rejection ?? 'V1 tool identity mismatch');
            if (!validArgs(action, args)) throw new Error('Invalid V1 fixture arguments');
            const reserved = admission.admit(call.agent, action);
            if (!reserved.allowed) throw new Error(reserved.reason);
            try {
              if (edit) {
                if (attempts.length >= 4) throw new Error('V1 check limit reached; candidate cannot change');
                fixture.setStrategy((args as { strategy: V1FixtureStrategy }).strategy);
                current = undefined;
              }
              if (action === 'check') {
                if (attempts.length >= 4) throw new Error('V1 check limit reached');
                const checkSignal = AbortSignal.any([call.signal, stop.signal]);
                // Only the isolated Web regression opts into this bounded pre-verifier window.
                if (holdBeforeCheck) {
                  try { await delay(5_000, undefined, { signal: checkSignal, ref: false }); }
                  catch (error) { if (!checkSignal.aborted) throw error; }
                }
                current = await fixture.runCheck(checkSignal);
                attempts.push(current);
              }
            } finally { admission.settle(reserved.lease); }
            if (action === 'check' && registerCommands && !call.signal.aborted) return finalize();
            return summarize();
          },
        });
      }

      // An attached Web task uses one operator command surface in its launcher adapter.
      for (const name of registerCommands ? ['agentos-status', 'agentos-stop'] : []) {
        ctx.commands.register({ name, recordInput: false,
          description: name.endsWith('stop') ? 'Stop this AgentOS fixture task' : 'Show authoritative AgentOS fixture status and evidence',
          handler({ agent, rawInput, signal }) {
            if (signal.aborted || !liveRoot() || agent !== root || rawInput.trim()) {
              return { kind: 'error', text: 'Use this control without arguments in its owning root.' };
            }
            return { kind: 'success', text: name.endsWith('stop') ? stopFixture() : summarize() };
          },
        });
      }
  } }, {});
  if (!control) throw new Error('Failed to attach AgentOS fixture status');
  return control;
}
