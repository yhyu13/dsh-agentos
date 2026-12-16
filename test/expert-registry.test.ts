import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listExperts, getExpert } from '../src/l2-preset/expert.js';

const builtinDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'experts', 'builtin');

describe('Builtin expert registry (Spec 004)', () => {
  it('registry loads and count matches vendored packages', () => {
    const experts = listExperts();
    assert.strictEqual(experts.length, 25);
    for (const e of experts) {
      assert.ok(
        existsSync(join(builtinDir, e.id, '.codebuddy-plugin', 'plugin.json')),
        `${e.id}: vendored plugin.json missing`,
      );
    }
  });

  it('every entry has a real agent MD file', () => {
    for (const e of listExperts()) {
      assert.ok(
        existsSync(join(builtinDir, e.id, 'agents', `${e.agentName}.md`)),
        `${e.id}: agents/${e.agentName}.md missing`,
      );
    }
  });

  it('every team has a lead MD file and member list', () => {
    const teams = listExperts().filter((e) => e.expertType === 'team');
    assert.ok(teams.length >= 8, `expected >=8 teams, got ${teams.length}`);
    for (const t of teams) {
      assert.ok(t.leadAgent, `${t.id}: leadAgent missing`);
      assert.ok(
        existsSync(join(builtinDir, t.id, 'agents', `${t.leadAgent}.md`)),
        `${t.id}: lead MD ${t.leadAgent}.md missing`,
      );
      assert.ok(Array.isArray(t.memberAgents) && t.memberAgents.length >= 1, `${t.id}: empty memberAgents`);
    }
  });

  it('license key always present (ABSENT allowed, never undefined)', () => {
    for (const e of listExperts()) {
      assert.strictEqual(typeof e.license, 'string', `${e.id}: license not a string`);
    }
    // Non-commercial restriction must survive vendoring.
    const opc = getExpert('opc-team');
    assert.strictEqual(opc?.license, 'CC-BY-NC-SA-4.0');
    assert.strictEqual(opc?.expertType, 'team');
  });

  it('four-package routing: only opc/working/entertainment/life, research inside working', () => {
    const allowed = new Set(['opc', 'working', 'entertainment', 'life']);
    for (const e of listExperts()) {
      assert.ok(allowed.has(e.package), `${e.id}: bad package ${e.package}`);
    }
    assert.strictEqual(getExpert('deep-research')?.package, 'working');
    assert.strictEqual(getExpert('gpt-researcher-team')?.package, 'working');
  });

  it('getExpert returns undefined for unknown id', () => {
    assert.strictEqual(getExpert('no-such-expert'), undefined);
  });
});
