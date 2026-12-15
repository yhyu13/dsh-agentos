import { performance } from 'node:perf_hooks';

export type V1Action = 'inspect' | 'edit' | 'check';
export type V1Phase = 'ACTIVE' | 'STOPPED' | 'EXPIRED' | 'COMPLETED' | 'BLOCKED';

const actions = new Set<V1Action>(['inspect', 'edit', 'check']);
const maxDurationMs = 20 * 60 * 1000;

type Admission =
  | { allowed: false; reason: Exclude<V1Phase, 'ACTIVE'> | 'WRONG_ROOT' | 'UNKNOWN_ACTION' | 'BUSY' }
  | { allowed: true; lease: Readonly<{ action: V1Action }> };

/** Host-only authority. Bind once after native human approval; never expose this object as a tool. */
export class V1Admission {
  readonly #root: object;
  readonly #deadline: number;
  readonly #now: () => number;
  #phase: V1Phase = 'ACTIVE';
  #inFlight?: Readonly<{ action: V1Action }>;

  constructor(root: object, agreedDurationMs: number, now = () => performance.now(), deadline?: number) {
    if (!root || typeof root !== 'object') throw new TypeError('A host-owned root is required');
    const start = now();
    if (!Number.isFinite(start) || !Number.isSafeInteger(agreedDurationMs) || agreedDurationMs <= 0 || agreedDurationMs > maxDurationMs) {
      throw new RangeError('Expected an agreed duration from 1 millisecond through 20 minutes');
    }
    this.#root = root;
    if (deadline !== undefined && !Number.isFinite(deadline)) throw new RangeError('Invalid absolute deadline');
    this.#deadline = Math.min(start + agreedDurationMs, deadline ?? Infinity);
    this.#now = now;
  }

  #refresh() {
    if (this.#phase === 'ACTIVE') {
      const current = this.#now();
      if (!Number.isFinite(current) || current >= this.#deadline) this.#phase = 'EXPIRED';
    }
  }

  inspect(actor: unknown): Readonly<{ phase: V1Phase; inFlight?: V1Action }> | undefined {
    if (actor !== this.#root) return;
    this.#refresh();
    return Object.freeze({ phase: this.#phase, inFlight: this.#inFlight?.action });
  }

  deny(actor: unknown, action: unknown): Exclude<Admission, { allowed: true }> | undefined {
    if (actor !== this.#root) return { allowed: false, reason: 'WRONG_ROOT' };
    this.#refresh();
    if (this.#phase !== 'ACTIVE') return { allowed: false, reason: this.#phase };
    if (!actions.has(action as V1Action)) return { allowed: false, reason: 'UNKNOWN_ACTION' };
    if (this.#inFlight) return { allowed: false, reason: 'BUSY' };
  }

  admit(actor: unknown, action: V1Action): Admission {
    const denied = this.deny(actor, action);
    if (denied) return denied;
    const lease = Object.freeze({ action });
    this.#inFlight = lease;
    return { allowed: true, lease };
  }

  // Settlement releases the lease but cannot reopen a stopped or expired task.
  settle(lease: unknown): boolean {
    if (!this.#inFlight || lease !== this.#inFlight) return false;
    this.#inFlight = undefined;
    return true;
  }

  /** Host only: call after settling the check lease and validating the current fixture receipt. */
  complete(actor: unknown): boolean {
    if (actor !== this.#root) return false;
    this.#refresh();
    if (this.#phase !== 'ACTIVE' || this.#inFlight) return false;
    this.#phase = 'COMPLETED';
    return true;
  }

  /** Call only in an authenticated human DSH control handler. Root identity alone is not human authority. */
  stopFromHumanControl(actor: unknown): boolean {
    if (actor !== this.#root) return false;
    this.#refresh();
    if (this.#phase !== 'ACTIVE') return false;
    this.#phase = 'STOPPED';
    return true;
  }

  /** Operational failure is not a human stop; neither can reopen another terminal state. */
  block(actor: unknown): boolean {
    if (actor !== this.#root) return false;
    this.#refresh();
    if (this.#phase !== 'ACTIVE') return false;
    this.#phase = 'BLOCKED';
    return true;
  }
}
