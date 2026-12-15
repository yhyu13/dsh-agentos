/**
 * Adapter-level final-send seam for the pinned DSH DeepSeek adapter.
 *
 * DeepSeekAdapter calls `dependencies.admit?.(connection, model)` inside BOTH
 * prepareCall() and stream() — before the adapter builds/sends an HTTP request.
 * Throwing there aborts dispatch. This is the supported seam H03 found missing
 * on the stock route; wrapping the adapter with this guard gives each physical
 * attempt an admission check (`CALL_CAP`, `STOPPED`, `EXPIRED`, ...).
 *
 * Pure and transport-free: it never performs I/O.
 */

export type AdmitGuardResult = Readonly<{ ok: true } | { ok: false; reason: string }>;

export interface AdmitGuardOptions {
  /** Expected route model; other models are refused. */
  model: string;
  /** Synchronous decision evaluated on every admit() call. */
  onAdmit?: () => AdmitGuardResult;
}

/**
 * Build an `admit(connection, model)` function that delegates to a synchronous
 * decision. Throws an Error on refusal so the adapter stops before fetch.
 */
export function createAdmitGuard(options: AdmitGuardOptions) {
  if (typeof options.model !== 'string' || options.model.length === 0) {
    throw new Error('EXPECTED_MODEL');
  }
  const expectedModel = options.model;
  return function admit(_connection: unknown, model: unknown): void {
    if (model !== expectedModel) {
      throw new Error(`AgentOS admit refused: WRONG_ROUTE (model ${String(model)})`);
    }
    if (options.onAdmit) {
      const result = options.onAdmit();
      if (!result.ok) {
        throw new Error(`AgentOS admit refused: ${result.reason}`);
      }
    }
  };
}

/**
 * Build the adapter `dependencies.admit` for registerDeepSeekProvider so every
 * physical attempt is checked against a one-shot call reservation. The counter
 * is supplied by the host (must be bound only after operator approval).
 */
export function createCountingAdmit(maxCalls: number, model: string) {
  if (!Number.isSafeInteger(maxCalls) || maxCalls <= 0) throw new Error('EXPECTED_POSITIVE_CALL_CAP');
  let calls = 0;
  let stopped = false;
  const admit = createAdmitGuard({
    model,
    onAdmit: () => {
      if (stopped) return { ok: false, reason: 'STOPPED' };
      if (calls >= maxCalls) return { ok: false, reason: 'CALL_CAP' };
      calls += 1;
      return { ok: true };
    },
  });
  return {
    admit,
    snapshot: () => ({ calls }),
    stop: () => { stopped = true; },
  };
}
