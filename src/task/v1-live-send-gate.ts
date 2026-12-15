import { isDeepStrictEqual } from 'node:util';
import type { V1LiveLimits, V1LivePreflight } from './v1-live-preflight.js';

/**
 * T05d — the single host-side authorization gate between a live model turn and
 * a physical provider send.
 *
 * It deliberately has NO transport: `dispatch` is supplied by the host when a
 * supported final-send seam exists. Until an operator explicitly authorizes a
 * provider/model and spend ceiling (`bindAfterHostApproval`), every call fails
 * closed before the injected dispatcher runs.
 *
 * Invariants (offline, unit-testable):
 *  1. No approval -> NO_APPROVAL, zero dispatches.
 *  2. Wrong root -> WRONG_ROOT, zero dispatches.
 *  3. After stop or deadline -> STOPPED / EXPIRED, zero dispatches.
 *  4. Exactly one physical attempt per one-shot permit; failures never refund.
 *  5. The serialized body is validated before dispatch and passed through
 *     unchanged (no rewriting between validation and send).
 */

export type LiveSendRefusal =
  | 'NO_APPROVAL'
  | 'WRONG_ROOT'
  | 'STOPPED'
  | 'EXPIRED'
  | 'INVALID_PAYLOAD'
  | 'WRONG_TOOLS'
  | 'NO_DISPATCHER'
  | 'MISSING_PERMIT';

export type LiveSendVerdict<T> =
  | { allowed: true; dispatched: true; receipt: T }
  | { allowed: false; reason: LiveSendRefusal; dispatched: false };

export type LiveSendFacts = Readonly<{
  root: object;
  provider: string;
  model: string;
  toolNames: readonly string[];
  inputTokens: number;
  maxOutputTokens: number;
  currency: string;
  maxCostMicros: number;
}>;

export type LiveSendOnce<T> = (
  body: string,
  facts: LiveSendFacts,
) => Promise<T>;

const FIXTURE_TOOLS = new Set(['agentos_fixture_check', 'agentos_fixture_edit', 'agentos_fixture_inspect']);
const MAX_BODY_BYTES = 64 * 1024;
const RECORD_KEYS = new Set(['model', 'stream', 'max_tokens', 'thinking', 'messages', 'system', 'tools']);
const MESSAGE_KEYS = new Set(['role', 'content']);
const BLOCK_KEYS = new Set(['type', 'text']);

const isRecord = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v);
const onlyKeys = (v: Record<string, unknown>, keys: Set<string>) =>
  Object.keys(v).every(k => keys.has(k));

/** Syntactic validation of the exact compact JSON body the provider will see. */
export function isValidFinalBody(
  body: string,
  model: string,
  approvedTools: readonly unknown[],
  maxOutputTokens?: number,
): boolean {
  if (typeof body !== 'string' || Buffer.byteLength(body) > MAX_BODY_BYTES) return false;
  let value: unknown;
  try { value = JSON.parse(body); } catch { return false; }
  // Reject non-canonical JSON, duplicate keys and alternate encodings.
  if (JSON.stringify(value) !== body) return false;
  if (!isRecord(value) || !onlyKeys(value, RECORD_KEYS)) return false;
  if (value.model !== model || value.stream !== true) return false;
  if (typeof value.max_tokens !== 'number' || !Number.isSafeInteger(value.max_tokens) || value.max_tokens <= 0) return false;
  if (maxOutputTokens !== undefined && value.max_tokens > maxOutputTokens) return false;
  if (!isDeepStrictEqual(value.thinking, { type: 'disabled' })) return false;
  if (value.system !== undefined && typeof value.system !== 'string') return false;
  if (!Array.isArray(value.messages) || value.messages.length === 0) return false;
  for (const message of value.messages) {
    if (!isRecord(message) || !onlyKeys(message, MESSAGE_KEYS)) return false;
    if (message.role !== 'user' && message.role !== 'assistant') return false;
    if (!Array.isArray(message.content) || message.content.length === 0) return false;
    for (const block of message.content) {
      if (!isRecord(block) || !onlyKeys(block, BLOCK_KEYS)) return false;
      if (block.type !== 'text' || typeof block.text !== 'string') return false;
    }
  }
  if (!isDeepStrictEqual(value.tools, approvedTools)) return false;
  return true;
}

export function isFixtureToolSet(names: readonly string[]): boolean {
  return names.length === FIXTURE_TOOLS.size && names.every(n => FIXTURE_TOOLS.has(n));
}

/**
 * Host-owned gate. Created per admitted live run; never exposes a tool.
 */
export class V1LiveSendGate<T> {
  readonly #policy: V1LivePreflight;
  readonly #tools: readonly unknown[];
  readonly #dispatcher: LiveSendOnce<T> | undefined;
  readonly #receipts: T[] = [];
  #bound = false;

  constructor(policy: V1LivePreflight, approvedTools: readonly unknown[], dispatcher?: LiveSendOnce<T>) {
    this.#policy = policy;
    this.#tools = structuredClone(approvedTools);
    this.#dispatcher = dispatcher;
    if (this.#tools.length !== FIXTURE_TOOLS.size) throw new Error('EXPECTED_EXACT_FIXTURE_TOOLS');
  }

  /** Only a host control channel may call this, after an operator decision. */
  authorize(root: object, limits: V1LiveLimits): boolean {
    if (this.#bound) return false;
    const verdict = this.#policy.bindAfterHostApproval(root, limits);
    if (!verdict.allowed) return false;
    this.#bound = true;
    return true;
  }

  /** Host stop: latches STOPPED; later dispatches are refused. */
  stop(root: object): boolean {
    return this.#policy.stopFromHost(root);
  }

  get receipts(): readonly T[] {
    return this.#receipts;
  }

  /**
   * Validate the already-serialized final body against trusted host facts,
   * consume the one-shot permit, then dispatch unchanged bytes at most once.
   */
  async send(root: object, body: string, facts: LiveSendFacts): Promise<LiveSendVerdict<T>> {
    if (facts.root !== root) return { allowed: false, reason: 'WRONG_ROOT', dispatched: false };
    if (!this.#bound) return { allowed: false, reason: 'NO_APPROVAL', dispatched: false };
    if (!isFixtureToolSet(facts.toolNames)) return { allowed: false, reason: 'WRONG_TOOLS', dispatched: false };
    if (!isValidFinalBody(body, facts.model, this.#tools, facts.maxOutputTokens)) return { allowed: false, reason: 'INVALID_PAYLOAD', dispatched: false };
    if (!this.#dispatcher) return { allowed: false, reason: 'NO_DISPATCHER', dispatched: false };

    const attempt = {};
    const prepared = this.#policy.prepare({ root: facts.root, provider: facts.provider, model: facts.model }, attempt);
    if (!prepared.allowed) return { allowed: false, reason: prepared.reason as LiveSendRefusal, dispatched: false };
    const consumed = this.#policy.consume(attempt, facts);
    if (!consumed.allowed) return { allowed: false, reason: consumed.reason as LiveSendRefusal, dispatched: false };

    const receipt = await this.#dispatcher(body, facts);
    this.#receipts.push(receipt);
    return { allowed: true, dispatched: true, receipt };
  }
}
