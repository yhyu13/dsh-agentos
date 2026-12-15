import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createAdmitGuard, createCountingAdmit } from '../src/task/v1-admit-guard.js';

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

test('counting admit allows exactly maxCalls then refuses CALL_CAP', () => {
  const c = createCountingAdmit(2, 'deepseek-v4-flash');
  c.admit({}, 'deepseek-v4-flash');
  c.admit({}, 'deepseek-v4-flash');
  assert.deepEqual(c.snapshot(), { calls: 2 });
  assert.throws(() => c.admit({}, 'deepseek-v4-flash'), /CALL_CAP/);
});

test('counting admit refuses after stop even with calls remaining', () => {
  const c = createCountingAdmit(5, 'deepseek-v4-flash');
  c.admit({}, 'deepseek-v4-flash');
  c.stop();
  assert.throws(() => c.admit({}, 'deepseek-v4-flash'), /STOPPED/);
  assert.deepEqual(c.snapshot(), { calls: 1 });
});
