import { performance } from 'node:perf_hooks';

const fixtureTools = new Set(['agentos_fixture_check', 'agentos_fixture_edit', 'agentos_fixture_inspect']);

export type V1LiveLimits = Readonly<{
  provider: string;
  model: string;
  durationMs: number;
  calls: number;
  inputTokensPerCall: number;
  outputTokensPerCall: number;
  totalOutputTokens: number;
  currency: string;
  maxCostMicros: number;
}>;

export type V1HostRequestFacts = Readonly<{
  root: object;
  provider: string;
  model: string;
  toolNames: readonly string[];
  inputTokens: number;
  maxOutputTokens: number;
  currency: string;
  /** Conservative upper bound verified at the host egress, including billed inputs, outputs and fees. */
  maxCostMicros: number;
}>;

type Route = Pick<V1HostRequestFacts, 'root' | 'provider' | 'model'>;

type Refusal = 'NO_APPROVAL' | 'ALREADY_APPROVED' | 'INVALID_APPROVAL' | 'WRONG_ROOT' | 'EXPIRED' | 'STOPPED' |
  'WRONG_ROUTE' | 'WRONG_TOOLS' | 'INVALID_REQUEST' | 'CALL_CAP' | 'INPUT_CAP' | 'OUTPUT_CAP' | 'COST_CAP' | 'INVALID_ATTEMPT';
type Verdict = { allowed: true } | { allowed: false; reason: Refusal };

const refuse = (reason: Refusal): Verdict => ({ allowed: false, reason });
const validInt = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
const id = (value: unknown) => typeof value === 'string' && value.length > 0 && value === value.trim();
const validCurrency = (value: unknown) => typeof value === 'string' && /^[A-Z]{3}$/.test(value);

/** Local policy only. No plugin mounts it or passes model arguments as facts. One instance per admitted live run. */
export class V1LivePreflight {
  readonly #now: () => number;
  #approval?: { root: object; limits: V1LiveLimits; deadline: number };
  #stopped = false;
  #expired = false;
  #calls = 0;
  #reservedOutputTokens = 0;
  #reservedCostMicros = 0;
  readonly #attempts = new WeakMap<object, 'prepared' | 'consumed'>();

  constructor(now = () => performance.now()) { this.#now = now; }

  /** The future host adapter must call this only after a native operator approval. It is not a tool. */
  bindAfterHostApproval(root?: object, limits?: V1LiveLimits): Verdict {
    if (this.#approval) return refuse('ALREADY_APPROVED');
    const started = this.#now();
    if (!root || typeof root !== 'object' || !limits) return refuse('INVALID_APPROVAL');
    const { provider, model, durationMs, calls, inputTokensPerCall, outputTokensPerCall, totalOutputTokens, currency, maxCostMicros } = limits;
    if (!id(provider) || !id(model) || !validCurrency(currency) || !Number.isFinite(started) ||
      !validInt(durationMs) || durationMs > 20 * 60_000 || !validInt(calls) || !validInt(inputTokensPerCall) || !validInt(outputTokensPerCall) ||
      !validInt(totalOutputTokens) || outputTokensPerCall > totalOutputTokens || !validInt(maxCostMicros)) {
      return refuse('INVALID_APPROVAL');
    }
    if (this.#approval) return refuse('ALREADY_APPROVED');
    this.#approval = { root, limits: Object.freeze({ provider, model, durationMs, calls, inputTokensPerCall,
      outputTokensPerCall, totalOutputTokens, currency, maxCostMicros }), deadline: started + durationMs };
    return { allowed: true };
  }

  stopFromHost(root: object): boolean {
    const approval = this.#approval;
    if (!approval || root !== approval.root || this.#stopped || this.#deadlinePassed(approval.deadline)) return false;
    this.#stopped = true;
    return true;
  }

  #deadlinePassed(deadline: number): boolean {
    const now = this.#now();
    if (!Number.isFinite(now) || now >= deadline) this.#expired = true;
    return this.#expired;
  }

  #rootRefusal(root: unknown): Refusal | undefined {
    const approval = this.#approval;
    if (!approval) return 'NO_APPROVAL';
    if (root !== approval.root) return 'WRONG_ROOT';
    if (this.#stopped) return 'STOPPED';
    if (this.#deadlinePassed(approval.deadline)) return 'EXPIRED';
  }

  #routeRefusal(facts?: Route): Refusal | undefined {
    const root = facts?.root;
    const denied = this.#rootRefusal(root);
    if (denied) return denied;
    const { provider, model } = facts!;
    const { limits } = this.#approval!;
    return this.#rootRefusal(root) ?? (provider !== limits.provider || model !== limits.model ? 'WRONG_ROUTE' : undefined);
  }

  #reserveOutput(facts: V1HostRequestFacts, allocateCall = false): Verdict {
    const { limits } = this.#approval!;
    const { root, toolNames, inputTokens, maxOutputTokens, maxCostMicros, currency } = facts;
    if (!Array.isArray(toolNames) || toolNames.length !== fixtureTools.size) return refuse('WRONG_TOOLS');
    const visible = new Set([toolNames[0], toolNames[1], toolNames[2]]);
    if ([...fixtureTools].some(name => !visible.has(name))) return refuse('WRONG_TOOLS');
    if (!validInt(inputTokens) || !validInt(maxOutputTokens) || !validInt(maxCostMicros) || currency !== limits.currency) return refuse('INVALID_REQUEST');
    const denied = this.#rootRefusal(root);
    if (denied) return refuse(denied);
    if (allocateCall && this.#calls >= limits.calls) return refuse('CALL_CAP');
    if (inputTokens > limits.inputTokensPerCall) return refuse('INPUT_CAP');
    if (maxOutputTokens > limits.outputTokensPerCall || maxOutputTokens > limits.totalOutputTokens - this.#reservedOutputTokens) return refuse('OUTPUT_CAP');
    if (maxCostMicros > limits.maxCostMicros - this.#reservedCostMicros) return refuse('COST_CAP');
    if (allocateCall) this.#calls++;
    this.#reservedOutputTokens += maxOutputTokens;
    this.#reservedCostMicros += maxCostMicros;
    return { allowed: true };
  }

  /** Before LOCAL preparation only. A billed or networked prepare is outside this boundary. */
  prepare(facts: Route, attempt: object): Verdict {
    const rejected = this.#routeRefusal(facts);
    if (rejected) return refuse(rejected);
    if (!attempt || typeof attempt !== 'object' || this.#attempts.has(attempt)) return refuse('INVALID_ATTEMPT');
    if (this.#calls >= this.#approval!.limits.calls) return refuse('CALL_CAP');
    this.#calls++;
    this.#attempts.set(attempt, 'prepared');
    return { allowed: true };
  }

  /** Consume exactly once at the last trusted boundary. Refused final payloads burn their attempt. */
  consume(attempt: object, facts: V1HostRequestFacts): Verdict {
    const rejected = this.#rootRefusal(facts?.root);
    if (rejected) return refuse(rejected);
    if (!attempt || this.#attempts.get(attempt) !== 'prepared') return refuse('INVALID_ATTEMPT');
    this.#attempts.set(attempt, 'consumed');
    const route = this.#routeRefusal(facts);
    if (route) return refuse(route);
    return this.#reserveOutput(facts);
  }

  /** Single-stage policy check for callers with all trusted facts in advance. The DSH probe uses prepare/consume. */
  reserve(facts?: V1HostRequestFacts): Verdict {
    const rejected = this.#routeRefusal(facts);
    if (rejected) return refuse(rejected);
    return this.#reserveOutput(facts!, true);
  }

  snapshot() {
    return Object.freeze({ calls: this.#calls, reservedOutputTokens: this.#reservedOutputTokens, reservedCostMicros: this.#reservedCostMicros });
  }
}
