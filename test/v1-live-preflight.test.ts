import assert from 'node:assert/strict';
import { test } from 'node:test';
import { V1LivePreflight, type V1HostRequestFacts, type V1LiveLimits } from '../src/task/v1-live-preflight.js';

const root = { id: 'fixed-fixture-root' };
const limits: V1LiveLimits = { provider: 'synthetic-provider', model: 'fixture-model', durationMs: 100,
  calls: 2, currency: 'USD', inputTokensPerCall: 10, outputTokensPerCall: 6, totalOutputTokens: 10, maxCostMicros: 20 };
const facts: V1HostRequestFacts = { root, provider: limits.provider, model: limits.model, currency: limits.currency,
  inputTokens: 10, maxOutputTokens: 4, maxCostMicros: 10,
  toolNames: ['agentos_fixture_inspect', 'agentos_fixture_check', 'agentos_fixture_edit'] };

test('live preflight starts closed, requires a finite purpose-bound host approval and will not renew it', () => {
  const gate = new V1LivePreflight(() => 1);
  assert.deepEqual(gate.reserve(facts), { allowed: false, reason: 'NO_APPROVAL' });
  assert.deepEqual(gate.bindAfterHostApproval(root, { ...limits, maxCostMicros: Infinity }), { allowed: false, reason: 'INVALID_APPROVAL' });
  assert.deepEqual(gate.bindAfterHostApproval(root, limits), { allowed: true });
  assert.deepEqual(gate.bindAfterHostApproval(root, { ...limits, calls: 10 }), { allowed: false, reason: 'ALREADY_APPROVED' });
  assert.deepEqual(gate.reserve({ ...facts, root: { ...root } }), { allowed: false, reason: 'WRONG_ROOT' });
});

test('a scope mismatch cannot consume any call, spend, or output reservation', () => {
  const gate = new V1LivePreflight(() => 1);
  gate.bindAfterHostApproval(root, limits);
  const sparse = [...facts.toolNames];
  delete sparse[2];
  const cases = [
    [{ ...facts, provider: 'other' }, 'WRONG_ROUTE'],
    [{ ...facts, model: 'other' }, 'WRONG_ROUTE'],
    [{ ...facts, toolNames: ['agentos_fixture_edit', 'agentos_fixture_edit', 'agentos_fixture_check'] }, 'WRONG_TOOLS'],
    [{ ...facts, toolNames: [...facts.toolNames, 'another-tool'] }, 'WRONG_TOOLS'],
    [{ ...facts, toolNames: sparse }, 'WRONG_TOOLS'],
    [{ ...facts, inputTokens: 11 }, 'INPUT_CAP'],
    [{ ...facts, maxOutputTokens: 7 }, 'OUTPUT_CAP'],
    [{ ...facts, currency: 'CNY' }, 'INVALID_REQUEST'],
    [{ ...facts, maxCostMicros: 0 }, 'INVALID_REQUEST'],
    [{ ...facts, maxCostMicros: 21 }, 'COST_CAP'],
  ] as const;
  for (const [request, reason] of cases) assert.deepEqual(gate.reserve(request), { allowed: false, reason }, reason);
  assert.deepEqual(gate.snapshot(), { calls: 0, reservedOutputTokens: 0, reservedCostMicros: 0 });
});

test('cumulative caps are reserved before dispatch and cannot be extended by editing the grant', () => {
  const mutable = { ...limits, calls: 3 };
  const gate = new V1LivePreflight(() => 1);
  gate.bindAfterHostApproval(root, mutable);
  mutable.maxCostMicros = 100;
  const request = { ...facts, maxOutputTokens: 6 };
  assert.deepEqual(gate.reserve(request), { allowed: true });
  assert.deepEqual(gate.reserve(request), { allowed: false, reason: 'OUTPUT_CAP' });
  assert.deepEqual(gate.reserve(facts), { allowed: true });
  assert.deepEqual(gate.reserve({ ...facts, maxOutputTokens: 1 }), { allowed: false, reason: 'OUTPUT_CAP' });
  assert.deepEqual(gate.snapshot(), { calls: 2, reservedOutputTokens: 10, reservedCostMicros: 20 });

  const cost = new V1LivePreflight(() => 1);
  cost.bindAfterHostApproval(root, limits);
  assert.deepEqual(cost.reserve({ ...facts, maxCostMicros: 19 }), { allowed: true });
  assert.deepEqual(cost.reserve({ ...facts, maxCostMicros: 2 }), { allowed: false, reason: 'COST_CAP' });
  assert.deepEqual(cost.reserve({ ...facts, maxCostMicros: 1 }), { allowed: true });
  assert.deepEqual(cost.reserve(facts), { allowed: false, reason: 'CALL_CAP' });
});

test('expiry and owner stop are monotonic and completed accounting remains visible', () => {
  let now = 10;
  const expired = new V1LivePreflight(() => now);
  expired.bindAfterHostApproval(root, limits);
  assert.deepEqual(expired.reserve(facts), { allowed: true });
  now = 110;
  assert.equal(expired.stopFromHost(root), false);
  assert.deepEqual(expired.reserve(facts), { allowed: false, reason: 'EXPIRED' });
  now = 0;
  assert.deepEqual(expired.reserve(facts), { allowed: false, reason: 'EXPIRED' });
  assert.deepEqual(expired.snapshot(), { calls: 1, reservedOutputTokens: 4, reservedCostMicros: 10 });

  const stopped = new V1LivePreflight(() => now);
  assert.equal(stopped.stopFromHost(root), false);
  stopped.bindAfterHostApproval(root, limits);
  assert.equal(stopped.stopFromHost({ ...root }), false);
  assert.equal(stopped.stopFromHost(root), true);
  assert.deepEqual(stopped.reserve(facts), { allowed: false, reason: 'STOPPED' });
  assert.deepEqual(stopped.bindAfterHostApproval(root, limits), { allowed: false, reason: 'ALREADY_APPROVED' });
});

test('native preparation attempts are capped, bound to the root, and consumable once', () => {
  const gate = new V1LivePreflight(() => 1);
  const first = {};
  const second = {};
  assert.deepEqual(gate.prepare(facts, first), { allowed: false, reason: 'NO_APPROVAL' });
  gate.bindAfterHostApproval(root, limits);
  assert.deepEqual(gate.consume(first, facts), { allowed: false, reason: 'INVALID_ATTEMPT' });
  assert.deepEqual(gate.prepare({ ...facts, root: { ...root } }, first), { allowed: false, reason: 'WRONG_ROOT' });
  assert.deepEqual(gate.prepare(facts, first), { allowed: true });
  assert.deepEqual(gate.prepare(facts, first), { allowed: false, reason: 'INVALID_ATTEMPT' });
  assert.deepEqual(gate.consume(first, facts), { allowed: true });
  assert.deepEqual(gate.consume(first, facts), { allowed: false, reason: 'INVALID_ATTEMPT' });
  assert.deepEqual(gate.prepare(facts, second), { allowed: true });
  assert.deepEqual(gate.consume(second, { ...facts, toolNames: [] }), { allowed: false, reason: 'WRONG_TOOLS' });
  assert.deepEqual(gate.consume(second, facts), { allowed: false, reason: 'INVALID_ATTEMPT' });
  assert.deepEqual(gate.prepare(facts, {}), { allowed: false, reason: 'CALL_CAP' });
  assert.deepEqual(gate.snapshot(), { calls: 2, reservedOutputTokens: 4, reservedCostMicros: 10 });
});

test('stop and process-local reinitialization never turn a prepared attempt into a new grant', () => {
  const gate = new V1LivePreflight(() => 1);
  const attempt = {};
  gate.bindAfterHostApproval(root, limits);
  assert.deepEqual(gate.prepare(facts, attempt), { allowed: true });
  gate.stopFromHost(root);
  assert.deepEqual(gate.consume(attempt, facts), { allowed: false, reason: 'STOPPED' });
  assert.deepEqual(new V1LivePreflight(() => 1).consume(attempt, facts), { allowed: false, reason: 'NO_APPROVAL' });
  assert.deepEqual(gate.snapshot(), { calls: 1, reservedOutputTokens: 0, reservedCostMicros: 0 });
});

test('host grants and billing facts use the same values for validation and accounting', () => {
  const grant: V1LiveLimits = Object.create({ calls: 1 }, Object.getOwnPropertyDescriptors(
    Object.fromEntries(Object.entries(limits).filter(([key]) => key !== 'calls'))));
  const gate = new V1LivePreflight(() => 1);
  assert.deepEqual(gate.bindAfterHostApproval(root, grant), { allowed: true });
  const attempt = {};
  assert.deepEqual(gate.prepare(facts, attempt), { allowed: true });
  assert.deepEqual(gate.prepare(facts, {}), { allowed: false, reason: 'CALL_CAP' });
  let reads = 0;
  const variable = { ...facts, get maxCostMicros() { return ++reads === 1 ? 10 : Number.MAX_SAFE_INTEGER; } };
  assert.deepEqual(gate.consume(attempt, variable), { allowed: true });
  assert.equal(reads, 1);
  assert.equal(gate.snapshot().reservedCostMicros, 10);
});

test('foreign root does not burn a permit; a wrong route or invalid final numeric facts do', () => {
  const gate = new V1LivePreflight(() => 1);
  gate.bindAfterHostApproval(root, limits);
  const first = {}, second = {};
  gate.prepare(facts, first);
  assert.deepEqual(gate.consume(first, { ...facts, root: {} }), { allowed: false, reason: 'WRONG_ROOT' });
  assert.deepEqual(gate.consume(first, { ...facts, model: 'different' }), { allowed: false, reason: 'WRONG_ROUTE' });
  assert.deepEqual(gate.consume(first, facts), { allowed: false, reason: 'INVALID_ATTEMPT' });
  gate.prepare(facts, second);
  assert.deepEqual(gate.consume(second, { ...facts, maxOutputTokens: 1.5 }), { allowed: false, reason: 'INVALID_REQUEST' });
  assert.deepEqual(gate.snapshot(), { calls: 2, reservedOutputTokens: 0, reservedCostMicros: 0 });
});

test('an approved fresh gate cannot consume a previous permit; exact deadline refuses final accounting', () => {
  let now = 10;
  const gate = new V1LivePreflight(() => now);
  gate.bindAfterHostApproval(root, limits);
  const attempt = {};
  gate.prepare(facts, attempt);
  const restarted = new V1LivePreflight(() => now);
  restarted.bindAfterHostApproval(root, limits);
  assert.deepEqual(restarted.consume(attempt, facts), { allowed: false, reason: 'INVALID_ATTEMPT' });
  now = 110;
  assert.deepEqual(gate.consume(attempt, facts), { allowed: false, reason: 'EXPIRED' });
  assert.deepEqual(gate.snapshot(), { calls: 1, reservedOutputTokens: 0, reservedCostMicros: 0 });
});

test('exact safe-integer totals are admitted once, without arithmetic carry or an extra reservation', () => {
  const cap = Number.MAX_SAFE_INTEGER;
  const gate = new V1LivePreflight(() => 1);
  gate.bindAfterHostApproval(root, { ...limits, outputTokensPerCall: cap, totalOutputTokens: cap, maxCostMicros: cap });
  const first = {}, second = {};
  gate.prepare(facts, first);
  assert.deepEqual(gate.consume(first, { ...facts, maxOutputTokens: cap, maxCostMicros: cap }), { allowed: true });
  gate.prepare(facts, second);
  assert.deepEqual(gate.consume(second, { ...facts, maxCostMicros: cap + 1 }), { allowed: false, reason: 'INVALID_REQUEST' });
  assert.deepEqual(gate.snapshot(), { calls: 2, reservedOutputTokens: cap, reservedCostMicros: cap });
});
