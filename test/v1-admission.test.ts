import assert from 'node:assert/strict';
import { test } from 'node:test';
import { V1Admission } from '../src/task/v1-admission.js';

test('operational failure is distinct from human stop and cannot overwrite expiry', () => {
  const owner = {};
  let now = 0;
  const failed = new V1Admission(owner, 100, () => now);
  assert.equal(failed.block({}), false);
  assert.equal(failed.block(owner), true);
  assert.equal(failed.stopFromHumanControl(owner), false);
  assert.equal(failed.deny(owner, 'check')?.reason, 'BLOCKED');
  const expired = new V1Admission(owner, 100, () => now);
  now = 100;
  assert.equal(expired.block(owner), false);
  assert.equal(expired.stopFromHumanControl(owner), false);
  assert.equal(expired.inspect(owner)?.phase, 'EXPIRED');
});

test('a late attachment inherits the deadline from acceptance rather than extending it', () => {
  const owner = {};
  let now = 60;
  const gate = new V1Admission(owner, 100, () => now, 100);
  assert.equal(gate.deny(owner, 'check'), undefined);
  now = 100;
  assert.equal(gate.stopFromHumanControl(owner), false);
  assert.equal(gate.deny(owner, 'check')?.reason, 'EXPIRED');
});

test('T04 admission rejects missing and same-ID unrelated roots and invalid scope', () => {
  const root = { id: 'same-text-id' };
  const gate = new V1Admission(root, 10, () => 0);
  assert.equal(gate.deny(undefined, 'edit')?.reason, 'WRONG_ROOT');
  assert.equal(gate.deny({ ...root }, 'check')?.reason, 'WRONG_ROOT');
  assert.equal(gate.deny(root, 'push')?.reason, 'UNKNOWN_ACTION');
  assert.equal(gate.deny(root, 'edit'), undefined);
});

test('T04 admission stops with in-flight work, refuses reopen, and admits nothing afterward', () => {
  const root = {};
  const gate = new V1Admission(root, 10, () => 0);
  const busy = gate.admit(root, 'check');
  assert.ok(busy.allowed);
  assert.equal(gate.deny(root, 'edit')?.reason, 'BUSY');
  assert.equal(gate.settle({ action: 'check' }), false);
  assert.equal(gate.stopFromHumanControl({}), false);
  assert.equal(gate.stopFromHumanControl(root), true);
  assert.deepEqual(gate.inspect(root), { phase: 'STOPPED', inFlight: 'check' });
  assert.deepEqual(gate.admit(root, 'edit'), { allowed: false, reason: 'STOPPED' });
  assert.equal(gate.settle(busy.lease), true);
  assert.equal(gate.settle(busy.lease), false);
  assert.equal(gate.inspect(root)?.phase, 'STOPPED');
  assert.equal(gate.stopFromHumanControl(root), false);
  assert.equal(gate.complete(root), false);
});

test('T04 admission expires on the boundary and a backward clock does not reopen it', () => {
  let now = 20;
  const root = {};
  const gate = new V1Admission(root, 10, () => now);
  now = 29;
  assert.equal(gate.deny(root, 'edit'), undefined);
  now = 30;
  assert.equal(gate.deny(root, 'edit')?.reason, 'EXPIRED');
  now = 0;
  assert.equal(gate.deny(root, 'edit')?.reason, 'EXPIRED');
  assert.equal(gate.complete(root), false);
  assert.throws(() => new V1Admission(root, Number.POSITIVE_INFINITY), RangeError);
  assert.throws(() => new V1Admission(root, 0), RangeError);
});

test('completion is owner-only and idle; it freezes the task across its deadline', () => {
  let now = 0;
  const root = { id: 'owner' };
  const gate = new V1Admission(root, 10, () => now);
  assert.equal(gate.complete({ ...root }), false);

  const check = gate.admit(root, 'check');
  assert.ok(check.allowed);
  assert.equal(gate.complete(root), false);
  assert.equal(gate.settle(check.lease), true);

  now = 9;
  assert.equal(gate.complete(root), true);
  assert.deepEqual(gate.inspect(root), { phase: 'COMPLETED', inFlight: undefined });
  assert.deepEqual(gate.admit(root, 'edit'), { allowed: false, reason: 'COMPLETED' });
  assert.deepEqual(gate.admit(root, 'check'), { allowed: false, reason: 'COMPLETED' });
  assert.equal(gate.stopFromHumanControl(root), false);

  now = 10;
  assert.equal(gate.inspect(root)?.phase, 'COMPLETED');
  assert.equal(gate.deny(root, 'edit')?.reason, 'COMPLETED');
  assert.equal(gate.complete(root), false);
  assert.equal(gate.inspect({ ...root }), undefined);

  const tooLate = new V1Admission(root, 10, () => now);
  now = 20;
  assert.equal(tooLate.complete(root), false);
  assert.equal(tooLate.inspect(root)?.phase, 'EXPIRED');
});
