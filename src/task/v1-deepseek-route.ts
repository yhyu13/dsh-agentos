import type { V1LiveLimits } from './v1-live-preflight.js';

export type DeepSeekRoute = Readonly<{
  provider: 'deepseek';
  model: string;
  baseURL: string;
  apiKeyEnv: 'DEEPSEEK_API_KEY';
  hasApiKey: boolean;
  limits: V1LiveLimits;
}>;

export type RouteError =
  | 'MISSING_API_KEY'
  | 'INVALID_BASE_URL'
  | 'INVALID_MODEL'
  | 'MISSING_SPEND_CEILING';

export type RouteResult =
  | { ok: true; route: DeepSeekRoute }
  | { ok: false; reason: RouteError };

export type DeepSeekEnv = Readonly<{
  apiKey?: string;
  model?: string;
  baseURL?: string;
  maxCostMicros?: number;
  currency?: string;
  calls?: number;
  durationMs?: number;
  inputTokensPerCall?: number;
  outputTokensPerCall?: number;
  totalOutputTokens?: number;
}>;

const DEFAULT_MODEL = 'deepseek-v4-flash';
const DEFAULT_BASE = 'https://api.deepseek.com';
const int = (v: unknown, fallback: number): number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v > 0 ? v : fallback;

/**
 * D-001 (owner: use deepseek, key from env) — resolve the live route WITHOUT
 * storing or logging the secret: the caller passes a must-exist flag, never the key.
 *
 * Spend ceiling is mandatory: an unset `maxCostMicros` refuses (MISSING_SPEND_CEILING).
 */
export function resolveDeepSeekRoute(env: DeepSeekEnv, hasApiKey: boolean): RouteResult {
  if (!hasApiKey) return { ok: false, reason: 'MISSING_API_KEY' };
  const baseURL = (env.baseURL ?? DEFAULT_BASE).replace(/\/+$/, '');
  let parsed: URL;
  try { parsed = new URL(baseURL); } catch { return { ok: false, reason: 'INVALID_BASE_URL' }; }
  if (parsed.protocol !== 'https:') return { ok: false, reason: 'INVALID_BASE_URL' };
  const model = env.model ?? DEFAULT_MODEL;
  if (typeof model !== 'string' || model.trim().length === 0 || model.length > 128) {
    return { ok: false, reason: 'INVALID_MODEL' };
  }
  const maxCostMicros = env.maxCostMicros;
  if (typeof maxCostMicros !== 'number' || !Number.isSafeInteger(maxCostMicros) || maxCostMicros <= 0) {
    return { ok: false, reason: 'MISSING_SPEND_CEILING' };
  }
  const currency = env.currency && /^[A-Z]{3}$/.test(env.currency) ? env.currency : 'USD';
  const limits: V1LiveLimits = {
    provider: 'deepseek',
    model,
    durationMs: int(env.durationMs, 60_000),
    calls: int(env.calls, 4),
    inputTokensPerCall: int(env.inputTokensPerCall, 16_384),
    outputTokensPerCall: int(env.outputTokensPerCall, 1_024),
    totalOutputTokens: int(env.totalOutputTokens, 4_096),
    currency,
    maxCostMicros,
  };
  return { ok: true, route: { provider: 'deepseek', model, baseURL, apiKeyEnv: 'DEEPSEEK_API_KEY', hasApiKey: true, limits } };
}
