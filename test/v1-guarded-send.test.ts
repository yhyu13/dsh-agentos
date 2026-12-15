import assert from 'node:assert/strict';
import { test } from 'node:test';
import { V1LivePreflight } from '../src/task/v1-live-preflight.js';
import { createV1GuardedSend } from '../src/task/v1-guarded-send.js';

const root = {};
const route = { provider: 'local-fixture', model: 'fixture-text' };
const limits = { ...route, durationMs: 100, calls: 2, inputTokensPerCall: 80, outputTokensPerCall: 64,
  totalOutputTokens: 64, currency: 'USD', maxCostMicros: 5 };
const tools = ['check', 'edit', 'inspect'].map(action => ({ name: `agentos_fixture_${action}`,
  description: `Fixed ${action}`, input_schema: { type: 'object', properties: {}, additionalProperties: false } }));
const payload = { model: route.model, stream: true, max_tokens: 64, thinking: { type: 'disabled' },
  messages: [{ role: 'user', content: [{ type: 'text', text: 'Synthetic text only' }] }], tools };
const endpoint = 'https://h04-test.invalid/v1/messages';
const safeMeter = () => ({ inputTokens: 16, currency: 'USD', maxCostMicros: 5 });

function setup({ measure = safeMeter, fail = false }: { measure?: () => ReturnType<typeof safeMeter> | undefined; fail?: boolean } = {}) {
  let time = 10;
  const policy = new V1LivePreflight(() => time);
  const seen: { url: string; body: string; redirect: string }[] = [];
  const send = createV1GuardedSend({ ...route, tools, endpoint, policy, measure, async sendOnce(url, options) {
    seen.push({ url, body: options.body, redirect: options.redirect });
    if (fail) throw new Error('local transport failure');
    return 'local receipt';
  } });
  const permit = () => {
    const token = {};
    assert.deepEqual(policy.prepare({ root, ...route }, token), { allowed: true });
    return token;
  };
  return { policy, send, seen, permit, expire: () => { time = 110; } };
}

test('only the exact approved serialized bytes cross the injected transport, and a permit is single-use', async () => {
  const { policy, send, seen, permit } = setup();
  const raw = JSON.stringify(payload);
  const signal = new AbortController().signal;
  await assert.rejects(send(root, {}, raw, signal), /NO_APPROVAL/);
  policy.bindAfterHostApproval(root, limits);
  const token = permit();
  await assert.rejects(send({}, token, raw, signal), /WRONG_ROOT/);
  assert.equal(await send(root, token, raw, signal), 'local receipt');
  await assert.rejects(send(root, token, raw, signal), /INVALID_ATTEMPT/);
  assert.deepEqual(seen, [{ url: endpoint, body: raw, redirect: 'error' }]);
});

test('wrong scope, absent measurement, and over-cap JSON never dispatch', async () => {
  const unmeasured = setup({ measure: () => undefined });
  unmeasured.policy.bindAfterHostApproval(root, limits);
  await assert.rejects(unmeasured.send(root, unmeasured.permit(), JSON.stringify(payload), new AbortController().signal), /MISSING_TRUSTED_COST_BOUND/);
  assert.deepEqual(unmeasured.seen, []);

  const { policy, send, seen, permit } = setup();
  policy.bindAfterHostApproval(root, limits);
  const token = permit();
  const signal = new AbortController().signal;
  const bad = [{ ...payload, model: 'other' }, { ...payload, tools: [{ ...tools[0], input_schema: {} }, ...tools.slice(1)] },
    { ...payload, messages: [{ role: 'user', content: [{ type: 'image' }] }] }, { ...payload, extra: true }];
  for (const request of bad) await assert.rejects(send(root, token, JSON.stringify(request), signal), /UNAPPROVED_FINAL_PAYLOAD/);
  await assert.rejects(send(root, token, JSON.stringify(payload).replace('"max_tokens":64', '"max_tokens":999,"max_tokens":64'), signal), /NON_CANONICAL_PAYLOAD/);
  await assert.rejects(send(root, token, JSON.stringify({ ...payload, max_tokens: 65 }), signal), /OUTPUT_CAP/);
  await assert.rejects(send(root, token, JSON.stringify(payload), signal), /INVALID_ATTEMPT/);
  assert.deepEqual(seen, []);
});

test('stop, expiry and abort before send leave zero dispatches; transport failure never refunds reserved budget', async () => {
  const raw = JSON.stringify(payload);
  const signal = new AbortController().signal;
  for (const cause of ['stop', 'expire', 'abort'] as const) {
    const { policy, send, seen, permit, expire } = setup();
    policy.bindAfterHostApproval(root, limits);
    const token = permit();
    if (cause === 'stop') policy.stopFromHost(root);
    if (cause === 'expire') expire();
    await assert.rejects(send(root, token, raw, cause === 'abort' ? AbortSignal.abort() : signal), /STOPPED|EXPIRED|abort/i);
    assert.deepEqual(seen, []);
  }
  const { policy, send, seen, permit } = setup({ fail: true });
  policy.bindAfterHostApproval(root, limits);
  await assert.rejects(send(root, permit(), raw, signal), /local transport failure/);
  await assert.rejects(send(root, permit(), raw, signal), /OUTPUT_CAP/);
  assert.equal(seen.length, 1);
  assert.deepEqual(policy.snapshot(), { calls: 2, reservedOutputTokens: 64, reservedCostMicros: 5 });
});
