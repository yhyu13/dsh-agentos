import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createAdmitGuard } from '../src/task/v1-admit-guard.js';

test('admit guard passes the approved model and ignores other fields', () => {
  const admit = createAdmitGuard({ model: 'deepseek-v4-flash' });
  assert.doesNotThrow(() => admit({}, 'deepseek-v4-flash'));
});

test('admit guard throws WRONG_ROUTE for a different model before fetch', () => {
  const admit = createAdmitGuard({ model: 'deepseek-v4-flash' });
  assert.throws(() => admit({}, 'deepseek-chat'), /WRONG_ROUTE/);
});

test('admit guard delegates a synchronous refusal and stops dispatch', () => {
  const admit = createAdmitGuard({ model: 'deepseek-v4-flash', onAdmit: () => ({ ok: false, reason: 'STOPPED' }) });
  assert.throws(() => admit({}, 'deepseek-v4-flash'), /STOPPED/);
});

test('admit guard may run once per prepareCall and again per stream; it is not a send counter', () => {
  let calls = 0;
  const admit = createAdmitGuard({ model: 'deepseek-v4-flash', onAdmit: () => { calls += 1; return { ok: true }; } });
  admit({}, 'deepseek-v4-flash');
  admit({}, 'deepseek-v4-flash');
  assert.equal(calls, 2);
});
