import { isDeepStrictEqual } from 'node:util';
import type { V1LivePreflight } from './v1-live-preflight.js';

type Meter = (body: string) => Readonly<{ inputTokens: number; currency: string; maxCostMicros: number }> | undefined;
type SendOnce<T> = (url: string, init: Readonly<{ method: 'POST'; redirect: 'error'; body: string; signal: AbortSignal }>) => Promise<T>;
type WireTool = Readonly<{ name: string; description: string; input_schema: object }>;

type Options<T> = {
  policy: V1LivePreflight;
  provider: string;
  model: string;
  endpoint: string;
  tools: readonly WireTool[];
  measure: Meter;
  /** Trusted host dependency: one physical attempt; no retry or redirect. Not inferred from its return value. */
  sendOnce: SendOnce<T>;
};

const limitBytes = 64 * 1024;
const keysOnly = (value: object, keys: readonly string[]) => Object.keys(value).every(key => keys.includes(key));
const record = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);

/** Unmounted host-side contract. It has no network dependency or default transport. */
export function createV1GuardedSend<T>({ policy, provider, model, endpoint, tools, measure, sendOnce }: Options<T>) {
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/v1/messages') {
    throw new Error('EXPECTED_FIXED_MESSAGES_ENDPOINT');
  }
  const approvedTools = structuredClone(tools);
  const approvedNames = approvedTools.map(tool => tool.name);
  if (approvedNames.length !== 3 || new Set(approvedNames).size !== 3 ||
      ['check', 'edit', 'inspect'].some(action => !approvedNames.includes(`agentos_fixture_${action}`))) {
    throw new Error('EXPECTED_EXACT_FIXTURE_TOOLS');
  }
  const target = url.href;
  return async function send(root: object, attempt: object, body: string, signal: AbortSignal): Promise<T> {
    signal.throwIfAborted();
    if (typeof body !== 'string' || Buffer.byteLength(body) > limitBytes) throw new Error('INVALID_PAYLOAD_SIZE');
    const value: unknown = JSON.parse(body);
    // Match the stock compact serializer, and reject duplicate keys or alternate encodings.
    if (JSON.stringify(value) !== body) throw new Error('NON_CANONICAL_PAYLOAD');
    if (!record(value) || !keysOnly(value, ['model', 'stream', 'max_tokens', 'thinking', 'messages', 'system', 'tools']) ||
        value.model !== model || value.stream !== true || typeof value.max_tokens !== 'number' ||
        !Number.isSafeInteger(value.max_tokens) || value.max_tokens <= 0 ||
        !isDeepStrictEqual(value.thinking, { type: 'disabled' }) ||
        (value.system !== undefined && typeof value.system !== 'string') ||
        !Array.isArray(value.messages) || value.messages.length === 0 || !value.messages.every(message =>
          record(message) && keysOnly(message, ['role', 'content']) && (message.role === 'user' || message.role === 'assistant') &&
          Array.isArray(message.content) && message.content.length > 0 && message.content.every(block =>
            record(block) && keysOnly(block, ['type', 'text']) && block.type === 'text' && typeof block.text === 'string')) ||
        !isDeepStrictEqual(value.tools, approvedTools)) throw new Error('UNAPPROVED_FINAL_PAYLOAD');

    const measured = measure(body);
    if (!measured) throw new Error('MISSING_TRUSTED_COST_BOUND');
    const { inputTokens, currency, maxCostMicros } = measured;
    signal.throwIfAborted();
    const verdict = policy.consume(attempt, { root, provider, model, toolNames: approvedNames, inputTokens,
      maxOutputTokens: value.max_tokens, currency, maxCostMicros });
    if (!verdict.allowed) throw new Error(verdict.reason);
    signal.throwIfAborted();
    // No asynchronous gap or regeneration of the body between validation and dispatch.
    return sendOnce(target, Object.freeze({ method: 'POST', redirect: 'error', body, signal }));
  };
}
