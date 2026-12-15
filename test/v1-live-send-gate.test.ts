import assert from 'node:assert/strict';
import { test } from 'node:test';
import { V1LivePreflight } from '../src/task/v1-live-preflight.js';
import { V1LiveSendGate, isFixtureToolSet, isValidFinalBody, type LiveSendFacts } from '../src/task/v1-live-send-gate.js';

const route = { provider: 'agentos-live-gate-test', model: 'fixed-text' };
const limits = { ...route, durationMs: 60_000, calls: 2, inputTokensPerCall: 4096,
  outputTokensPerCall: 64, totalOutputTokens: 128, currency: 'USD', maxCostMicros: 10 };
const tools = ['check', 'edit', 'inspect'].map(action => ({ name: `agentos_fixture_${action}`,
  description: `Fixed ${action}`, input_schema: { type: 'object', properties: {}, additionalProperties: false } }));
const body = JSON.stringify({ model: route.model, stream: true, max_tokens: 64, thinking: { type: 'disabled' },
  messages: [{ role: 'user', content: [{ type: 'text', text: 'Synthetic live gate text' }] }], tools });

function facts(root: object): LiveSendFacts {
  return { root, provider: route.provider, model: route.model,
    toolNames: tools.map(t => t.name), inputTokens: 16, maxOutputTokens: 64, currency: 'USD', maxCostMicros: 10 };
}

function makeGate() {
  let now = 0;
  const sent: string[] = [];
  const policy = new V1LivePreflight(() => now);
  const gate = new V1LiveSendGate(policy, tools, async (raw) => { sent.push(raw); return 'receipt-1'; });
  return { gate, sent, advance: (ms: number) => { now += ms; } };
}

test('T05d gate: no approval fails closed and never dispatches', async () => {
  const root = {};
  const { gate, sent } = makeGate();
  const verdict = await gate.send(root, body, facts(root));
  assert.deepEqual(verdict, { allowed: false, reason: 'NO_APPROVAL', dispatched: false });
  assert.equal(sent.length, 0);
});

test('T05d gate: authorization is one-shot, single approval binds exactly once', () => {
  const root = {};
  const { gate } = makeGate();
  assert.equal(gate.authorize(root, limits), true);
  assert.equal(gate.authorize(root, limits), false);
});

test('T05d gate: wrong root and wrong tool set are refused without dispatch', async () => {
  const root = {};
  const { gate, sent } = makeGate();
  gate.authorize(root, limits);
  const wrongRoot = await gate.send({}, body, facts(root));
  assert.equal(wrongRoot.allowed, false);
  if (!wrongRoot.allowed) assert.equal(wrongRoot.reason, 'WRONG_ROOT');
  const wrongTools = await gate.send(root, body, { ...facts(root), toolNames: ['agentos_fixture_check'] });
  assert.equal(wrongTools.allowed, false);
  if (!wrongTools.allowed) assert.equal(wrongTools.reason, 'WRONG_TOOLS');
  assert.equal(sent.length, 0);
});

test('T05d gate: invalid final body fails before any dispatch', async () => {
  const root = {};
  const { gate, sent } = makeGate();
  gate.authorize(root, limits);
  for (const bad of [
    body.replace('"max_tokens":64', '"max_tokens":999'),
    body.replace('"disabled"', '"enabled"'),
    JSON.stringify({ ...JSON.parse(body), extra: true }),
    body.replace('Synthetic live gate text', 'Synthetic live gate text').replace('}', ',}'),
    'not json',
  ]) {
    const verdict = await gate.send(root, bad, facts(root));
    assert.equal(verdict.allowed, false, `expected refusal for ${bad.slice(0, 60)}`);
  }
  assert.equal(sent.length, 0);
});

test('T05d gate: exactly the inspected bytes cross once; the second attempt is refused by the output cap', async () => {
  const root = {};
  const { gate, sent } = makeGate();
  gate.authorize(root, limits);
  const first = await gate.send(root, body, facts(root));
  assert.deepEqual(first, { allowed: true, dispatched: true, receipt: 'receipt-1' });
  assert.deepEqual(sent, [body]);
  // totalOutputTokens=128 and one 64-token attempt already reserved: a second
  // identical 64-token body would exhaust the total, so the policy refuses it.
  const second = await gate.send(root, body, facts(root));
  assert.equal(second.allowed, false);
  if (!second.allowed) assert.ok(['COST_CAP', 'OUTPUT_CAP', 'CALL_CAP'].includes(second.reason));
  assert.equal(sent.length, 1);
});

test('T05d gate: stop latches and blocks later dispatch after deadline expiry', async () => {
  const root = {};
  const { gate, sent, advance } = makeGate();
  gate.authorize(root, limits);
  assert.equal(gate.stop(root), true);
  const stopped = await gate.send(root, body, facts(root));
  assert.equal(stopped.allowed, false);
  if (!stopped.allowed) assert.equal(stopped.reason, 'STOPPED');

  const r2 = {};
  const g2 = makeGate();
  g2.gate.authorize(r2, limits);
  g2.advance(60_000);
  const expired = await g2.gate.send(r2, body, facts(r2));
  assert.equal(expired.allowed, false);
  if (!expired.allowed) assert.equal(expired.reason, 'EXPIRED');
  assert.equal(sent.length, 0);
  assert.equal(g2.sent.length, 0);
});

test('T05d gate: call cap is enforced by the underlying policy', async () => {
  const root = {};
  const { gate, sent } = makeGate();
  const tight = { ...limits, calls: 1 };
  gate.authorize(root, tight);
  assert.equal((await gate.send(root, body, facts(root))).allowed, true);
  const over = await gate.send(root, body, facts(root));
  assert.equal(over.allowed, false);
  if (!over.allowed) assert.equal(over.reason, 'CALL_CAP');
  assert.equal(sent.length, 1);
});

test('T05d helpers: tool set and body validator are strict', () => {
  assert.equal(isFixtureToolSet(tools.map(t => t.name)), true);
  assert.equal(isFixtureToolSet(['a']), false);
  assert.equal(isValidFinalBody(body, route.model, tools), true);
  assert.equal(isValidFinalBody(body, 'other-model', tools), false);
  assert.equal(isValidFinalBody(body, route.model, []), false);
});
