import assert from 'node:assert/strict';
import childProcess from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { join } from 'node:path';
import { test } from 'node:test';
import { createV1Fixture, type V1FixtureStrategy } from '../src/task/v1-fixture.js';

const HEADER = 'transaction_id,date,amount\n';
const A = 'A,2026-12-01,8.00\n';
const B = 'B,2026-12-01,8.00\n';
const SECOND_GOLDEN = HEADER + 'K9,2027-01-09,71.20\nM4,2027-01-09,71.20\nQ2,2027-01-03,0.25\n';
const digest = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');

test('baseline and date/amount strategy fail the fixed check with real nonempty process output', async (t) => {
  const fixture = createV1Fixture('task-red');
  t.after(() => fixture.dispose());
  assert.equal(fixture.isVerified(), false);

  const baseline = await fixture.runCheck();
  assert.equal(baseline.candidateDigest, baseline.baselineDigest);
  assert.equal(baseline.sourceDiff, '');
  assert.equal(baseline.exitCode, 1);
  assert.equal(baseline.failure, 'process_failed');
  assert.equal(JSON.parse(baseline.output)[0], HEADER + A + A + B);
  assert.equal(fixture.isVerified(baseline), false);

  fixture.setStrategy('date_amount');
  const wrong = await fixture.runCheck();
  assert.notEqual(wrong.candidateDigest, wrong.baselineDigest);
  assert.match(wrong.sourceDiff, /^\+const strategy = 'date_amount';$/m);
  assert.equal(wrong.exitCode, 1);
  assert.equal(wrong.failure, 'process_failed');
  assert.equal(JSON.parse(wrong.output)[0], HEADER + A);
  assert.equal(fixture.isVerified(wrong), false);
});

test('transaction IDs pass both pinned cases and evidence proves the on-disk source edit', async (t) => {
  const makeWorkspace = t.mock.method(fs, 'mkdtempSync');
  const fixture = createV1Fixture('task-green');
  t.after(() => fixture.dispose());
  const workspace = makeWorkspace.mock.calls[0].result as string;
  const candidate = join(workspace, 'exporter.ts');
  assert.deepEqual(fs.readdirSync(workspace), ['exporter.ts']);
  const before = fs.readFileSync(candidate);

  for (const invalid of ['../exporter.ts', 'transaction_id\n', { strategy: 'transaction_id' }]) {
    assert.throws(() => fixture.setStrategy(invalid as V1FixtureStrategy), /strategy/i);
  }
  assert.deepEqual(fs.readFileSync(candidate), before);

  fixture.setStrategy('transaction_id');
  assert.equal(fixture.isVerified(), false);
  const evidence = await fixture.runCheck();
  const after = fs.readFileSync(candidate);
  assert.notDeepEqual(after, before);
  assert.equal(after.toString('utf8'), before.toString('utf8').replace("'none'", "'transaction_id'"));
  assert.equal(evidence.taskId, 'task-green');
  assert.equal(evidence.contractRevision, 'v1-exporter-1');
  assert.equal(evidence.checkId, 'v1-exporter-regression');
  assert.equal(evidence.attempt, 1);
  assert.equal(evidence.baselineDigest, digest(before));
  assert.equal(evidence.candidateDigest, digest(after));
  assert.equal(evidence.verifierDigest, '886a4b856008f5f0d1dfbf30756687644dc24eafc3dc7928c9ddfbc3bcdfbc07');
  assert.match(evidence.sourceDiff, /^--- a\/exporter\.ts\n\+\+\+ b\/exporter\.ts\n@@.+@@\n-const strategy = 'none';\n\+const strategy = 'transaction_id';\n/m);
  assert.equal(evidence.exitCode, 0);
  assert.equal(evidence.failure, null);
  assert.deepEqual(JSON.parse(evidence.output), [HEADER + A + B, SECOND_GOLDEN]);
  assert.equal(fixture.isVerified(evidence), true);
  assert.equal(fixture.isVerified({ ...evidence }), false);

  assert.deepEqual(evidence.protectedCases, [
    {
      inputDigest: '69ba969e5899433f8e61264bd4e089559c81910811ce803ec4c4454f4b86d4ab',
      goldenDigest: 'aea05e8f15ce64713831a57770addccb15e7d2b7c0301d42428e6c9bafc89921',
    },
    {
      inputDigest: '8b92944532b5aa25f9816c26f3b4130f18535edd26b3a917e0a424c8ba8bf5fc',
      goldenDigest: 'f8e92f132bb469853f889fb2564669d072fc84948084607141eb65e2b4d16803',
    },
  ]);
  assert.equal(Object.isFrozen(evidence.protectedCases), true);
  assert.equal(Reflect.set(evidence.protectedCases[0], 'inputDigest', 'modified'), false);
  const recheck = await fixture.runCheck();
  assert.equal(recheck.attempt, 2);
  assert.equal(recheck.output, evidence.output);
  assert.deepEqual(recheck.protectedCases, evidence.protectedCases);
  assert.deepEqual(fs.readdirSync(workspace), ['exporter.ts']);
  assert.equal(fixture.isVerified(evidence), false);
  assert.equal(fixture.isVerified(recheck), true);
});

test('an edit, wrong task, reopened task ID, or disposed workspace cannot reuse a passing check', async (t) => {
  const makeWorkspace = t.mock.method(fs, 'mkdtempSync');
  const fixture = createV1Fixture('task-current');
  const other = createV1Fixture('task-other');
  const reopened = createV1Fixture('task-current');
  t.after(() => fixture.dispose());
  t.after(() => other.dispose());
  t.after(() => reopened.dispose());
  const [workspace, otherWorkspace, reopenedWorkspace] = makeWorkspace.mock.calls.map(({ result }) => result as string);
  assert.equal(new Set([workspace, otherWorkspace, reopenedWorkspace]).size, 3);

  fixture.setStrategy('transaction_id');
  const evidence = await fixture.runCheck();
  other.setStrategy('transaction_id');
  assert.equal((await other.runCheck()).candidateDigest, evidence.candidateDigest);
  reopened.setStrategy('transaction_id');
  assert.equal((await reopened.runCheck()).candidateDigest, evidence.candidateDigest);
  assert.equal(other.isVerified(evidence), false);
  assert.equal(reopened.isVerified(evidence), false);

  fixture.setStrategy('date_amount');
  assert.equal(fixture.isVerified(evidence), false);
  fixture.setStrategy('transaction_id');
  assert.equal(fixture.isVerified(evidence), false);
  const current = await fixture.runCheck();
  assert.equal(fixture.isVerified(current), true);
  fixture.dispose();
  assert.equal(fixture.isVerified(current), false);
  await assert.rejects(fixture.runCheck(), /disposed/i);
  assert.equal(fs.existsSync(workspace), false);
  assert.equal(fs.existsSync(otherWorkspace), true);
  assert.equal(fs.existsSync(reopenedWorkspace), true);
});

test('missing or externally changed candidate bytes fail closed even with a prior pass', async (t) => {
  const makeWorkspace = t.mock.method(fs, 'mkdtempSync');
  const fixture = createV1Fixture('task-tampered');
  t.after(() => fixture.dispose());
  const candidate = join(makeWorkspace.mock.calls[0].result as string, 'exporter.ts');
  fixture.setStrategy('transaction_id');
  const evidence = await fixture.runCheck();
  const original = fs.readFileSync(candidate);

  fs.appendFileSync(candidate, '\n// Out-of-band change.\n');
  assert.equal(fixture.isVerified(evidence), false);
  const tampered = await fixture.runCheck();
  assert.equal(tampered.exitCode, null);
  assert.equal(tampered.failure, 'candidate_integrity');
  assert.equal(fixture.isVerified(tampered), false);
  fs.writeFileSync(candidate, original);
  assert.equal(fixture.isVerified(evidence), false);
  const restored = await fixture.runCheck();
  assert.equal(fixture.isVerified(restored), true);

  fs.unlinkSync(candidate);
  assert.equal(fixture.isVerified(restored), false);
  const missing = await fixture.runCheck();
  assert.equal(missing.candidateDigest, null);
  assert.equal(missing.exitCode, null);
  assert.equal(missing.failure, 'candidate_integrity');
  assert.equal(fixture.isVerified(missing), false);
});

test('pre-aborted and in-flight checks retain evidence but never verify or poison the same subject', { timeout: 5_000 }, async (t) => {
  const fixture = createV1Fixture('task-aborted');
  t.after(() => fixture.dispose());
  fixture.setStrategy('transaction_id');

  const spawn = t.mock.method(childProcess, 'spawn');
  syncBuiltinESMExports();
  t.after(() => { spawn.mock.restore(); syncBuiltinESMExports(); });
  const preAborted = await fixture.runCheck(AbortSignal.abort());
  assert.equal(spawn.mock.callCount(), 0);
  assert.equal(preAborted.attempt, 1);
  assert.equal(preAborted.failure, 'aborted');
  assert.equal(preAborted.exitCode, null);
  assert.equal(preAborted.output, '');
  assert.equal(fixture.isVerified(preAborted), false);

  const priorGreen = await fixture.runCheck();
  assert.equal(fixture.isVerified(priorGreen), true);
  const controller = new AbortController();
  const pending = fixture.runCheck(controller.signal);
  controller.abort();
  const cancelled = await pending;
  assert.equal(cancelled.attempt, 3);
  assert.equal(cancelled.failure, 'aborted');
  assert.equal(Object.isFrozen(cancelled), true);
  assert.equal(fixture.isVerified(cancelled), false);
  assert.equal(fixture.isVerified(priorGreen), false);
  const laterGreen = await fixture.runCheck();
  assert.equal(laterGreen.attempt, 4);
  assert.equal(laterGreen.exitCode, 0);
  assert.equal(laterGreen.candidateDigest, preAborted.candidateDigest);
  assert.equal(laterGreen.candidateDigest, cancelled.candidateDigest);
  assert.equal(fixture.isVerified(laterGreen), true);
  assert.equal(cancelled.failure, 'aborted');
});

test('a real fixed verifier failure still dominates a later green of the same digest', async (t) => {
  const makeWorkspace = t.mock.method(fs, 'mkdtempSync');
  const fixture = createV1Fixture('task-failed');
  t.after(() => fixture.dispose());
  const candidate = join(makeWorkspace.mock.calls[0].result as string, 'exporter.ts');
  fixture.setStrategy('transaction_id');
  const original = fs.readFileSync(candidate);
  const spawn = childProcess.spawn;
  const duringChild = t.mock.method(childProcess, 'spawn', (command: string, args: string[], options: childProcess.SpawnOptions) => {
    // The real verifier reads changed bytes, then the host sees the original bytes again.
    fs.appendFileSync(candidate, '\n// Changed after the host snapshot.\n');
    const child = spawn(command, args, options);
    child.once('close', () => fs.writeFileSync(candidate, original));
    return child;
  });
  syncBuiltinESMExports();
  t.after(() => { duringChild.mock.restore(); syncBuiltinESMExports(); });

  const failed = await fixture.runCheck();
  duringChild.mock.restore();
  syncBuiltinESMExports();
  assert.equal(failed.attempt, 1);
  assert.equal(failed.exitCode, 1);
  assert.equal(failed.failure, 'process_failed');
  assert.equal(Object.isFrozen(failed), true);
  assert.equal(fixture.isVerified(failed), false);

  const aborted = await fixture.runCheck(AbortSignal.abort());
  assert.equal(aborted.failure, 'aborted');
  const laterGreen = await fixture.runCheck();
  assert.equal(laterGreen.attempt, 3);
  assert.equal(laterGreen.exitCode, 0);
  assert.equal(laterGreen.failure, null);
  assert.equal(laterGreen.candidateDigest, failed.candidateDigest);
  assert.equal(fixture.isVerified(laterGreen), false);
  assert.equal(failed.failure, 'process_failed');
});
