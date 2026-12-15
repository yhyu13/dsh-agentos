import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveDeepSeekRoute } from '../src/task/v1-deepseek-route.js';

test('D-001 deepseek route requires an API key but never needs the secret value', () => {
  const denied = resolveDeepSeekRoute({}, false);
  assert.deepEqual(denied, { ok: false, reason: 'MISSING_API_KEY' });
});

test('D-001 deepseek route fails closed without a spend ceiling', () => {
  const noCeiling = resolveDeepSeekRoute({ model: 'deepseek-v4-flash' }, true);
  assert.deepEqual(noCeiling, { ok: false, reason: 'MISSING_SPEND_CEILING' });
  const badCeiling = resolveDeepSeekRoute({ maxCostMicros: 0 }, true);
  assert.deepEqual(badCeiling, { ok: false, reason: 'MISSING_SPEND_CEILING' });
});

test('D-001 deepseek route rejects non-https base url and bad model', () => {
  assert.deepEqual(resolveDeepSeekRoute({ baseURL: 'http://api.deepseek.com', maxCostMicros: 100 }, true),
    { ok: false, reason: 'INVALID_BASE_URL' });
  assert.deepEqual(resolveDeepSeekRoute({ model: '  ', maxCostMicros: 100 }, true),
    { ok: false, reason: 'INVALID_MODEL' });
});

test('D-001 deepseek route resolves a bounded live route when all facts are present', () => {
  const ok = resolveDeepSeekRoute({ model: 'deepseek-v4-flash', maxCostMicros: 50_000, calls: 2,
    durationMs: 30_000, outputTokensPerCall: 256, totalOutputTokens: 512, currency: 'CNY' }, true);
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.route.provider, 'deepseek');
    assert.equal(ok.route.model, 'deepseek-v4-flash');
    assert.equal(ok.route.baseURL, 'https://api.deepseek.com');
    assert.equal(ok.route.hasApiKey, true);
    assert.equal(ok.route.limits.maxCostMicros, 50_000);
    assert.equal(ok.route.limits.calls, 2);
    assert.equal(ok.route.limits.currency, 'CNY');
  }
});
