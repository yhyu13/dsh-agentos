/**
 * Adapter-level route guard for the pinned DSH DeepSeek adapter.
 *
 * DeepSeekAdapter calls `dependencies.admit?.(connection, model)` inside BOTH
 * prepareCall() and stream(), before it builds/sends an HTTP request. Throwing
 * there prevents dispatch, so it can reject a wrong model early.
 *
 * It is NOT a final-send guard: it runs before request serialization, may run
 * twice for one model request (prepareCall + stream), and stock 0.2.2-rc.5 can
 * retry inside generate() after admit. Do not count physical sends, enforce
 * body/tool limits, or close T05d with this hook alone.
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
