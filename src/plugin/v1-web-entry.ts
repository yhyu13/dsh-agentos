import { createHash, randomUUID } from 'node:crypto';
import { realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, isAbsolute, join, relative } from 'node:path';
import { attachApprovedV1Fixture, FIXTURE_GUARD_REFUSAL, OPERATOR_STOP, type NativeRoot } from './v1-fixture-session.js';
import { runLocalAdmissionProbe } from './v1-local-admission-probe.js';

export const fixtureGoal = 'Fix the duplicate transaction IDs in the CSV exporter. Keep the columns unchanged. Do not push.';
const fixtureGoalZh = '修复 CSV 导出器中重复的交易 ID。保留所有列。不推送。';
const profileName = 'agentos-v1';
const packageName = '@vibe-x/agentos-dsh';
const offerMs = 2 * 60_000;
const runMs = 60_000;

type Profile = { name: string; home: string; dir: string; startedBundles: readonly string[] };
type Result = { kind: 'success' | 'error'; text: string };
type Command = { name: string; description: string; recordInput: false; input?: { hint: string };
  handler(call: { agent: NativeRoot; rawInput: string; signal: AbortSignal }): Result | Promise<Result> };
type ExecResult = { isError: boolean; value?: unknown; error?: { message: string; info?: { code?: string } } };
type OwnerQuestion = { id: string; question: string; detail: string; options: { label: string }[];
  intent: { kind: 'approval'; approve: string; reject: string; subject: { name: string } } };
type WebContext = {
  get(name: 'profileContext'): Profile | undefined;
  get(name: 'userQuestions'): { ask(input: { agent: NativeRoot; signal: AbortSignal; questions: OwnerQuestion[] }): Promise<unknown> } | undefined;
  agents: { get(id: string): unknown };
  llm: { listProviders(): unknown[] };
  tools: { schemas(root: NativeRoot): { name: string }[]; execute(call: {
    agent: NativeRoot; signal: AbortSignal;
    calls: { id: string; type: 'tool-call'; name: string; arguments: string }[];
  }): Promise<{ results: { result: ExecResult }[] }> };
  commands: { register(command: Command): void };
};

type Offer = { kind: 'offered'; key: string; expires: number };
type PendingOwner = { kind: 'owner-pending'; signal: AbortController; expires: number };
type Run = { kind: 'running'; signal: AbortController; deadline: number; control?: Awaited<ReturnType<typeof attachApprovedV1Fixture>> };
type Closed = { kind: 'closed'; result: Result; control?: Run['control']; verdict?: 'STOPPED' | 'EXPIRED' | 'BLOCKED';
  reason?: string; refusal?: string; probe?: string };

class FixtureDispatchRefused extends Error {}

const normalized = (text: string) => text.trim().replace(/\s+/gu, ' ').toLowerCase();
export function supportsFixtureGoal(text: string): boolean {
  return text.length <= 240 && [fixtureGoal, fixtureGoalZh].some(goal => normalized(goal) === normalized(text));
}

export function isExactOwnerApproval(answer: unknown, id: string): boolean {
  if (!answer || typeof answer !== 'object' || !('answers' in answer) || !Array.isArray(answer.answers) || answer.answers.length !== 1) return false;
  const item = answer.answers[0] as { id?: unknown; selected?: unknown; custom?: unknown } | undefined;
  return item?.id === id && item.custom === undefined && Array.isArray(item.selected) &&
    item.selected.length === 1 && item.selected[0] === 'Approve once';
}

export function nativeOwnerDecision(answer: unknown, id: string, observedAt: number, expires: number): 'approved' | 'denied' | 'expired' {
  if (!Number.isFinite(observedAt) || !Number.isFinite(expires) || observedAt >= expires) return 'expired';
  return isExactOwnerApproval(answer, id) ? 'approved' : 'denied';
}

/** The launcher grants this only to its disposable, officially installed Web profile. */
export function isLocalWebProfile(profile: Profile | undefined, env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.AGENTOS_V1_LOCAL_WEB !== '1' || env.DSH_TELEMETRY_DISABLED !== '1' || !env.DSH_HOME ||
      !isAbsolute(env.DSH_HOME) || profile?.name !== profileName ||
      profile.startedBundles.join('|') !== ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app', packageName].join('|')) return false;
  try {
    const home = realpathSync(profile.home);
    if (home !== realpathSync(env.DSH_HOME)) return false;
    const prefix = relative(realpathSync(tmpdir()), home);
    if (!prefix || prefix === '..' || prefix.startsWith('..\\') || prefix.startsWith('../') || isAbsolute(prefix)) return false;
    const directory = realpathSync(profile.dir);
    return directory === join(home, 'profiles', profileName) && dirname(dirname(directory)) === home;
  } catch { return false; }
}

const result = (text: string, kind: Result['kind'] = 'success'): Result => ({ kind, text });

/** No model is involved in this deliberately narrow Web installation checkpoint. */
export function registerLocalV1Web(ctx: WebContext): void {
  if (!isLocalWebProfile(ctx.get('profileContext')) || ctx.llm.listProviders().length !== 0) return;
  const testCase = process.env.AGENTOS_V1_WEB_TEST_TERMINAL;
  const testActiveStop = process.env.AGENTOS_V1_WEB_TEST_HOLD === '1';
  const nativeApproval = process.env.AGENTOS_V1_NATIVE_APPROVAL_TEST === '1';
  const approvalExpiryTest = process.env.AGENTOS_V1_NATIVE_APPROVAL_TEST_EXPIRY === '1';
  const approvalAdmissionTest = process.env.AGENTOS_V1_APPROVAL_ADMISSION_TEST === '1';
  const questions = nativeApproval ? ctx.get('userQuestions') : undefined;
  if (((approvalExpiryTest || approvalAdmissionTest) && !nativeApproval) || (nativeApproval && (!questions || testCase !== undefined || testActiveStop)) ||
      (testCase !== undefined && (testActiveStop || !['timeout', 'verifier-failure', 'native-refusal'].includes(testCase)))) return;
  const approvalDuration = approvalExpiryTest ? 6_000 : offerMs;
  const holdBeforeCheck = testActiveStop || testCase === 'timeout';
  const duration = testCase === 'timeout' ? 4_000 : runMs;
  const slots = new WeakMap<NativeRoot, Offer | PendingOwner | Run | Closed>();
  const available = (agent: NativeRoot) => ctx.agents.get(agent.id) === agent && agent.session?.header !== undefined && agent.session.header.origin !== 'subagent';
  const untouched = (agent: NativeRoot) => ctx.llm.listProviders().length === 0 && ctx.tools.schemas(agent).length === 0;
  const visibleFixtureTools = (agent: NativeRoot) => ctx.tools.schemas(agent).filter(tool => tool.name.startsWith('agentos_fixture_')).length;
  const noLocalRequest = approvalAdmissionTest ? '\nNative request gates allowed: 0\nLocal sink entries: 0' : '';
  const send = async (agent: NativeRoot, signal: AbortSignal, action: string, args: object): Promise<ExecResult> => {
    signal.throwIfAborted();
    if (!available(agent) || ctx.llm.listProviders().length !== 0) throw new Error('No-model fixture profile changed');
    const { results } = await ctx.tools.execute({ agent, signal, calls: [{
      type: 'tool-call', id: randomUUID(), name: `agentos_fixture_${action}`, arguments: JSON.stringify(args),
    }] });
    if (results.length !== 1) throw new Error('Expected one native tool result');
    return results[0].result;
  };
  const register = (name: string, description: string, handler: Command['handler'], hint?: string) => {
    ctx.commands.register({ name, description, recordInput: false, ...(hint ? { input: { hint } } : {}),
      handler(call) {
        if (call.signal.aborted || !available(call.agent)) return result('BLOCKED: an active ordinary DSH session is required.', 'error');
        return handler(call);
      } });
  };
  function readClosed(slot: Closed): Result {
    if (!slot.control) return slot.result;
    const status = slot.control.status();
    const verdict = slot.verdict ?? (JSON.parse(status) as { verdict: string }).verdict;
    const details = [formatDelivery(status, verdict), slot.reason && `Terminal reason: ${slot.reason}`,
      slot.refusal && `Native denial: ${slot.refusal}`, slot.probe && `Post-stop probe: ${slot.probe}`];
    return result(details.filter(Boolean).join('\n'), verdict === 'VERIFIED' ? 'success' : 'error');
  }
  function expire(agent: NativeRoot, run: Run) {
    if (slots.get(agent) !== run || performance.now() < run.deadline) return;
    slots.set(agent, { kind: 'closed', verdict: 'EXPIRED', reason: 'execution deadline exceeded',
      result: result('EXPIRED · AgentOS execution deadline exceeded.', 'error'), control: run.control });
    run.signal.abort();
  }
  function closeQuestion(agent: NativeRoot, pending: PendingOwner, expired: boolean) {
    if (slots.get(agent) !== pending) return;
    const text = expired ? 'EXPIRED · Native owner approval expired.' : 'BLOCKED · Native owner approval denied or unavailable.';
    slots.set(agent, { kind: 'closed', verdict: expired ? 'EXPIRED' : 'BLOCKED',
      result: result(`${text} No fixture started.\nNative fixture handler entries: 0\nVisible fixture tools: ${visibleFixtureTools(agent)}${noLocalRequest}`, 'error') });
    pending.signal.abort();
  }
  const expireQuestion = (agent: NativeRoot, pending: PendingOwner) => {
    if (performance.now() >= pending.expires) closeQuestion(agent, pending, true);
  };
  register('agentos-delegate', 'Prepare the local AgentOS CSV fixture without calling a model', ({ agent, rawInput }) => {
    if (slots.has(agent)) return result('BLOCKED: a scope decision already exists. Use a new DSH session for another task.', 'error');
    if (!supportsFixtureGoal(rawInput) || !untouched(agent)) {
      return result(`BLOCKED: only the fixed local scope and a tool-empty root are supported. Example: ${fixtureGoal}`, 'error');
    }
    if (questions) {
      const pending: PendingOwner = { kind: 'owner-pending', signal: new AbortController(), expires: performance.now() + approvalDuration };
      slots.set(agent, pending);
      setImmediate(() => { void askOwner(agent, pending); });
      return result(`AWAITING APPROVAL · Native owner decision\nNo fixture has started.\nVisible fixture tools: ${visibleFixtureTools(agent)}${noLocalRequest}`);
    }
    const key = randomUUID().replaceAll('-', '').slice(0, 12);
    slots.set(agent, { kind: 'offered', key, expires: performance.now() + offerMs });
    return result(`AWAITING APPROVAL · AgentOS local fixture (no model)\nScope: edit only the deduplication selector in exporter.ts; inputs and verifier stay protected. No network or push. Run limit: ${duration / 1_000} seconds.\nApprove in this session within 2 minutes: /agentos-approve ${key}\nCancel: /agentos-stop`);
  }, fixtureGoal);
  register('agentos-status', 'Show the current AgentOS scope or outcome', ({ agent, rawInput }) => {
    if (rawInput.trim()) return result('BLOCKED: status takes no arguments.', 'error');
    const previous = slots.get(agent);
    if (previous?.kind === 'running') expire(agent, previous);
    if (previous?.kind === 'owner-pending') expireQuestion(agent, previous);
    const slot = slots.get(agent);
    if (slot?.kind === 'closed') {
      const status = readClosed(slot);
      return result(`Current task status\n${status.text}`, status.kind);
    }
    if (slot?.kind === 'running') {
      const status = slot.control?.status();
      const observation = status && JSON.parse(status) as { inFlight?: string; handlerEntries: number };
      return result(observation && observation.inFlight === 'check' ?
        `CHECKING · Running the protected verifier\nNative fixture handler entries: ${observation.handlerEntries}` :
        'RUNNING · Preparing or editing the protected fixture');
    }
    if (slot?.kind === 'offered') return result(performance.now() < slot.expires ? 'AWAITING APPROVAL · no source was changed' : 'EXPIRED · no source was changed. Start a new DSH session.');
    if (slot?.kind === 'owner-pending') return result(`AWAITING APPROVAL · Native owner decision; no fixture has started.\nVisible fixture tools: ${visibleFixtureTools(agent)}${noLocalRequest}`);
    return result('IDLE · No AgentOS task. Use /agentos-delegate in this local fixture profile.');
  });
  register('agentos-stop', 'Cancel an AgentOS scope offer or stop active work', ({ agent, rawInput }) => {
    if (rawInput.trim()) return result('BLOCKED: stop takes no arguments.', 'error');
    const previous = slots.get(agent);
    if (previous?.kind === 'running') expire(agent, previous);
    if (previous?.kind === 'owner-pending') expireQuestion(agent, previous);
    const slot = slots.get(agent);
    if (slot?.kind === 'closed') return readClosed(slot);
    if (slot === undefined) return result('IDLE · No AgentOS task to stop.');
    if (slot.kind === 'offered' && performance.now() >= slot.expires) {
      return result('EXPIRED · Start a new DSH session. No task started.', 'error');
    }
    if (slot.kind === 'running') {
      const status = slot.control?.stop();
      const verdict = status && (JSON.parse(status) as { verdict: string }).verdict;
      if (status && (verdict === 'VERIFIED' || verdict === 'EXPIRED')) {
        const completed = result(formatDelivery(status), verdict === 'VERIFIED' ? 'success' : 'error');
        slots.set(agent, { kind: 'closed', result: completed, control: slot.control });
        return completed;
      }
      slot.signal.abort(OPERATOR_STOP);
    }
    const stopped = result('STOPPED · No new AgentOS work may start in this session.', 'error');
    slots.set(agent, { kind: 'closed', result: stopped, verdict: 'STOPPED', control: slot.kind === 'running' ? slot.control : undefined, reason: 'operator stop' });
    if (slot.kind === 'owner-pending') slot.signal.abort(OPERATOR_STOP);
    return stopped;
  });
  register('agentos-approve', 'Approve the matching local fixture offer once', ({ agent, rawInput }) => {
    if (nativeApproval) return result('BLOCKED: only the native owner approval can authorize this fixture. No task started.', 'error');
    const offer = slots.get(agent);
    if (offer?.kind !== 'offered') return result('BLOCKED: missing a pending scope offer. No task started.', 'error');
    if (performance.now() >= offer.expires) return result('EXPIRED · Start a new DSH session. No task started.', 'error');
    if (rawInput.trim() !== offer.key) return result('BLOCKED: mismatched scope-offer code. No task started.', 'error');
    if (!untouched(agent)) return result('BLOCKED: the tool or provider surface changed. No task started.', 'error');
    start(agent);
    return result('ACCEPTED · AgentOS local fixture (no model)\nUse /agentos-status or /agentos-stop in this session.');
  }, 'Paste the scope-offer code');

  async function askOwner(agent: NativeRoot, pending: PendingOwner): Promise<void> {
    const id = randomUUID();
    const timeout = AbortSignal.timeout(Math.max(0, Math.ceil(pending.expires - performance.now())));
    const signal = AbortSignal.any([timeout, pending.signal.signal]);
    // The timeout itself closes the pending slot even if the answerer is late to settle.
    const expirePending = () => closeQuestion(agent, pending, true);
    timeout.addEventListener('abort', expirePending, { once: true });
    try {
      expireQuestion(agent, pending);
      if (slots.get(agent) !== pending) return;
      if (!questions || !available(agent) || !untouched(agent)) return closeQuestion(agent, pending, false);
      const answer = await questions.ask({ agent, signal, questions: [{ id,
        question: approvalAdmissionTest ? 'Allow the AgentOS local request-admission probe?' : 'Allow the AgentOS local CSV fixture?',
        detail: approvalAdmissionTest ? 'Admit one synthetic text request to an in-process sink. No external provider, network, spend or fixture writes.' :
          'Change only the deduplication selector in disposable exporter.ts. Original CSV stays protected. No model, network or push.',
        options: [{ label: 'Approve once' }, { label: 'Deny' }],
        intent: { kind: 'approval', approve: 'Approve once', reject: 'Deny', subject: { name: 'AgentOS' } },
      }] });
      if (slots.get(agent) !== pending) return;
      if (!available(agent) || !untouched(agent)) return closeQuestion(agent, pending, timeout.aborted || performance.now() >= pending.expires);
      const decision = nativeOwnerDecision(answer, id, performance.now(), pending.expires);
      if (signal.aborted || decision !== 'approved') return closeQuestion(agent, pending, timeout.aborted || decision === 'expired');
      start(agent);
    } catch { closeQuestion(agent, pending, timeout.aborted || performance.now() >= pending.expires); }
    finally { timeout.removeEventListener('abort', expirePending); }
  }

  function start(agent: NativeRoot) {
    const run: Run = { kind: 'running', signal: new AbortController(), deadline: performance.now() + duration };
    slots.set(agent, run);
    const deadline = setTimeout(() => expire(agent, run), duration + 1);
    deadline.unref();
    // The command acknowledges the reservation; do not tie work to the composer RPC signal.
    setImmediate(() => {
      void executeApproved(agent, run).catch(() => {
        run.signal.abort();
        if (slots.get(agent) === run) {
          slots.set(agent, { kind: 'closed', result: result('BLOCKED · AgentOS task could not be settled.', 'error') });
        }
      }).finally(() => clearTimeout(deadline));
    });
  }

  async function executeApproved(agent: NativeRoot, run: Run): Promise<void> {
    const active = run.signal.signal;
    if (approvalAdmissionTest) {
      try {
        const receipt = await runLocalAdmissionProbe(agent, active, () => available(agent) && ctx.llm.listProviders().length === 0);
        expire(agent, run);
        if (slots.get(agent) !== run || active.aborted) return;
        slots.set(agent, { kind: 'closed', result: result(['VERIFIED · Native approval to local request sink (no provider)',
          `Native request gates allowed: ${receipt.requestGates}`, `Local sink entries: ${receipt.sink}`,
          `Local sink output cap: ${receipt.cap}`, `Native fixture handler entries: ${receipt.handlerEntries}`].join('\n')) });
      } catch (error) {
        if (slots.get(agent) !== run) return;
        const detail = error instanceof Error ? error.message : 'Unknown host failure';
        slots.set(agent, { kind: 'closed', verdict: 'BLOCKED', result: result(`BLOCKED · Local request-admission probe failed: ${detail}`, 'error') });
      }
      return;
    }
    let outcome: Closed;
    try {
      expire(agent, run);
      const fixture = run.control = await attachApprovedV1Fixture(agent, duration, { signal: active, deadline: run.deadline,
        canAttach: () => available(agent) && untouched(agent), registerCommands: false,
        holdBeforeCheck, refuseEditForTest: testCase === 'native-refusal' });
      expire(agent, run);
      active.throwIfAborted();
      const edit = await send(agent, active, 'edit', { strategy: testCase === 'verifier-failure' ? 'date_amount' : 'transaction_id' });
      if (edit.isError) throw edit.error?.info?.code === FIXTURE_GUARD_REFUSAL ? new FixtureDispatchRefused(edit.error.message) : new Error('Native edit did not complete');
      expire(agent, run);
      active.throwIfAborted();
      const check = await send(agent, active, 'check', {});
      if (check.isError) throw check.error?.info?.code === FIXTURE_GUARD_REFUSAL ? new FixtureDispatchRefused(check.error.message) : new Error('Native check did not complete');
      expire(agent, run);
      active.throwIfAborted();
      const status = fixture.finalize();
      const { verdict } = JSON.parse(status) as { verdict: string };
      if (verdict !== 'VERIFIED') {
        outcome = { kind: 'closed', verdict: verdict === 'EXPIRED' ? 'EXPIRED' : 'BLOCKED',
          result: result(formatDelivery(fixture.block()), 'error'), control: fixture,
          reason: verdict === 'EXPIRED' ? 'execution deadline exceeded' : 'protected verifier did not produce a valid passing receipt' };
      } else {
        outcome = { kind: 'closed', result: result(formatDelivery(status)), control: fixture };
      }
    } catch (error) {
      expire(agent, run);
      const terminal = slots.get(agent);
      if (terminal?.kind === 'closed' && terminal.verdict === 'STOPPED') run.control?.stop();
      else run.control?.block();
      const reason = error instanceof FixtureDispatchRefused ? 'native dispatch refused' : 'fixture admission or execution failed';
      const refusal = testCase === 'native-refusal' && error instanceof FixtureDispatchRefused &&
        error.message === 'V1 test guard refused candidate edit' ? error.message : undefined;
      outcome = { kind: 'closed', verdict: 'BLOCKED', result: result(`BLOCKED · ${reason}`, 'error'), control: run.control, reason, refusal };
    }
    const stopped = slots.get(agent);
    if (stopped?.kind === 'closed') {
      stopped.control ??= run.control;
      if (testActiveStop && stopped.verdict === 'STOPPED' && stopped.control) {
        try {
          const probe = await send(agent, AbortSignal.timeout(2_000), 'inspect', {});
          stopped.probe = probe.isError && probe.error?.message === 'STOPPED' ? 'STOPPED' : 'unexpected native result';
        } catch { stopped.probe = 'native result unavailable'; }
      }
      return;
    }
    slots.set(agent, outcome);
  }
}

function formatDelivery(status: string, verdictOverride?: string): string {
  const { verdict, taskId, contract, attempts, current, handlerEntries, inFlight } = JSON.parse(status) as {
    verdict: string; taskId: string; contract: string;
    handlerEntries: number; inFlight?: string;
    attempts: { exitCode: number | null; failure: string | null }[];
    current?: { candidateDigest: string; verifierDigest: string; sourceDiff: string; output: string };
  };
  return [`${verdictOverride ?? verdict} · AgentOS local fixture (no model)`, `Task: ${taskId} · Contract: ${contract}`,
    `Protected verifier exits: ${attempts.map(({ exitCode, failure }) => exitCode === null ? failure ?? 'unavailable' :
      failure && failure === 'aborted' ? `${exitCode} (${failure})` : exitCode).join(' → ')}`,
    `Native fixture handler entries: ${handlerEntries}`, ...(inFlight ? [`Admitted work still settling: ${inFlight}`] : []),
    ...(current ? [`Candidate SHA-256: ${current.candidateDigest}`, `Verifier SHA-256: ${current.verifierDigest}`,
      ...(current.output ? [`Verifier output SHA-256: ${createHash('sha256').update(current.output).digest('hex')}`] : []), current.sourceDiff] : []),
    'Scope: one disposable exporter; original CSV protected. No push.'].join('\n');
}
