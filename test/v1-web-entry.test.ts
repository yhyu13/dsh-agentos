import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fixtureGoal, isExactOwnerApproval, isLocalWebProfile, nativeOwnerDecision, supportsFixtureGoal } from '../src/plugin/v1-web-entry.js';

test('native approval expires exactly at its monotonic deadline, even when the returned selection is approval', () => {
  const answer = { answers: [{ id: 'bound', selected: ['Approve once'] }] };
  assert.equal(nativeOwnerDecision(answer, 'bound', 9, 10), 'approved');
  assert.equal(nativeOwnerDecision(answer, 'wrong', 9, 10), 'denied');
  assert.equal(nativeOwnerDecision(answer, 'bound', 10, 10), 'expired');
  assert.equal(nativeOwnerDecision(answer, 'bound', 11, 10), 'expired');
  assert.equal(nativeOwnerDecision(answer, 'bound', NaN, 10), 'expired');
});

test('native owner approval requires the exact pending ID and one fixed decision', () => {
  assert.equal(isExactOwnerApproval({ answers: [{ id: 'here', selected: ['Approve once'] }] }, 'here'), true);
  for (const answer of [null, 'Approve once', { answers: [{ id: 'there', selected: ['Approve once'] }] },
    { answers: [{ id: 'here', selected: ['Deny'] }] }, { answers: [{ id: 'here', selected: ['Approve once'], custom: 'Approve once' }] },
    { answers: [{ id: 'here', selected: ['Approve once', 'Deny'] }] }]) assert.equal(isExactOwnerApproval(answer, 'here'), false);
});

test('the fixed fixture intent rejects additional actions and vague goals', () => {
  assert.equal(supportsFixtureGoal(fixtureGoal), true);
  assert.equal(supportsFixtureGoal('修复 CSV 导出器中重复的交易 ID。保留所有列。不推送。'), true);
  assert.equal(supportsFixtureGoal(` ${fixtureGoal.toUpperCase()} `), true);
  assert.equal(supportsFixtureGoal('Fix my CSV exporter.'), false);
  assert.equal(supportsFixtureGoal(`${fixtureGoal} Also push this to my repository.`), false);
});

test('Web commands require the named, explicitly opted-in temporary installed profile', (t) => {
  const home = mkdtempSync(join(tmpdir(), 'agentos-profile-test-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const dir = join(home, 'profiles', 'agentos-v1');
  mkdirSync(dir, { recursive: true });
  const profile = { name: 'agentos-v1', home, dir, startedBundles: ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app', '@vibe-x/agentos-dsh'] };
  const env = { AGENTOS_V1_LOCAL_WEB: '1', DSH_TELEMETRY_DISABLED: '1', DSH_HOME: home };
  assert.equal(isLocalWebProfile(profile, env), true);
  assert.equal(isLocalWebProfile(undefined, env), false);
  assert.equal(isLocalWebProfile({ ...profile, name: 'web' }, env), false);
  assert.equal(isLocalWebProfile({ ...profile, startedBundles: [] }, env), false);
  assert.equal(isLocalWebProfile({ ...profile, dir: home }, env), false);
  assert.equal(isLocalWebProfile(profile, { ...env, DSH_HOME: '.' }), false);
  assert.equal(isLocalWebProfile(profile, { ...env, DSH_TELEMETRY_DISABLED: '0' }), false);
  assert.equal(isLocalWebProfile(profile, { ...env, AGENTOS_V1_LOCAL_WEB: '' }), false);
});
