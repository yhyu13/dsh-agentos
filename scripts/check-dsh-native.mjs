import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const pin = '0.2.2-rc.5';
const [hostDir, flag, ...extra] = process.argv.slice(2);
if (!hostDir || hostDir.startsWith('--') || extra.length || (flag !== undefined && flag !== '--bad-expectation')) {
  console.error('Usage: npm run check:dsh-native -- <installed @deepseek-ai/dsh directory> [--bad-expectation]');
  process.exit(2);
}

const hostManifestPath = resolve(hostDir, 'package.json');
const hostManifest = JSON.parse(await readFile(hostManifestPath, 'utf8'));
assert.equal(hostManifest.name, '@deepseek-ai/dsh');
assert.equal(hostManifest.version, pin, 'The native check is pinned to the installed DSH version');
const hostRequire = createRequire(hostManifestPath);
const hostModuleUrl = name => pathToFileURL(hostRequire.resolve(`@deepseek-ai/dsh-${name}`)).href;
const { boot, bundlePatchPaths, loadOverlayPatches } = await import(hostModuleUrl('app-boot'));

const repoDir = fileURLToPath(new URL('../', import.meta.url));
const bundleDir = resolve(process.env.AGENTOS_NATIVE_BUNDLE_ROOT ?? repoDir);
const bundleManifestUrl = pathToFileURL(join(bundleDir, 'package.json'));
const manifest = JSON.parse(await readFile(bundleManifestUrl, 'utf8'));
assert.equal(manifest.name, '@vibe-x/agentos-dsh');
const bundlePatches = bundlePatchPaths(bundleDir, manifest.dsh.bundle).flatMap(path => loadOverlayPatches(manifest.name, path));
const services = ['system-prompt', 'tools', 'tool-executor-native', 'llm', 'session', 'session-projection', 'agent', 'agent-loop', 'commands'];
const hostPatch = { insert: services.map(id => ({ id, name: hostModuleUrl(id), config: {} })) };
const scratch = await mkdtemp(join(repoDir, 'node_modules', '.agentos-native-'));
const configPath = join(scratch, 'cordis.yml');
const toolName = 'agentos_native_counter';
let root;
try {
  await writeFile(configPath, '[]\n', { flag: 'wx' });
  // Anchor DSH Loader/Include resolution at the selected bundle, not the caller's profile.
  root = await boot('agentos-offline-check', configPath, [hostPatch, ...bundlePatches], undefined, bundleManifestUrl.href);
  const native = root.get('agentosNative');
  const agents = root.get('agents');
  const tools = root.get('tools');
  assert.ok(native, 'The AgentOS package entry from cordis.patch.yml must be active');
  assert.deepEqual(tools.definitions().map(tool => tool.name), [], 'Default mount must expose no tools');

  const makeAgent = async sessionId => (await agents.create({ sessionId, meta: { cwd: scratch } })).agent;
  const owner = await makeAgent('agentos-probe-owner');
  const unrelated = await makeAgent('agentos-probe-unrelated');
  await assert.rejects(native.mountCounter({ id: owner.id, ctx: owner.ctx }), /exact live host Agent/);
  const counter = await native.mountCounter(owner);
  assert.deepEqual(tools.definitions(owner).map(tool => tool.name), [toolName]);
  for (const agent of [undefined, unrelated]) assert.deepEqual(tools.definitions(agent).map(tool => tool.name), []);

  const nativeEvents = [];
  root.on('tools/result', (exec, result) => {
    nativeEvents.push({ callId: exec.callId, agent: exec.agent, name: exec.name, result });
  });
  const ownerEvents = [];
  const policy = [];
  const duringPolicy = new AbortController();
  await owner.ctx.plugin({ apply(ctx) {
    ctx.on('tools/result', (exec) => { ownerEvents.push(exec.callId); });
    ctx.on('tools/pre-execute', async (exec, next) => {
      if (exec.callId !== 'guard-override') return next();
      policy.push({ callId: exec.callId, decision: 'allow' });
      return { kind: 'allow' };
    }, { prepend: true });
    ctx.on('tools/pre-execute', async (exec, next) => {
      if (exec.callId === 'downstream-denial') {
        policy.push({ callId: exec.callId, decision: 'deny' });
        return { kind: 'deny', reason: 'Downstream policy refused the counter' };
      }
      if (exec.callId === 'abort-during-policy') {
        policy.push({ callId: exec.callId, decision: 'abort' });
        duringPolicy.abort();
      }
      return next();
    });
  } });

  const observations = [];
  const signal = new AbortController().signal;
  const check = async (callId, agent, action, expected, callSignal = signal) => {
    const before = counter.count();
    const previousEvents = nativeEvents.length;
    const { results } = await tools.execute({
      agent, signal: callSignal,
      calls: [{ type: 'tool-call', id: callId, name: toolName, arguments: JSON.stringify({ action }) }],
    });
    assert.equal(results.length, 1, callId);
    const [returned] = results;
    const { result } = returned;
    assert.equal(returned.callId, callId);
    const eventCount = nativeEvents.length - previousEvents;
    assert.equal(eventCount, expected.noEvent ? 0 : 1, `${callId}: final event count`);
    if (eventCount) {
      const event = nativeEvents.at(-1);
      assert.equal(event.callId, callId);
      assert.equal(event.agent, agent);
      assert.equal(event.name, toolName);
      assert.ok(Object.isFrozen(event.result), `${callId}: final result event snapshot must be frozen`);
      assert.deepEqual(event.result, result);
    }

    const bodyCalls = counter.count() - before;
    assert.equal(result.isError, expected.value === undefined, callId);
    assert.equal(result.value, expected.value, callId);
    assert.equal(result.error?.info?.code, expected.code, callId);
    if (expected.message) assert.equal(result.error?.message, expected.message, callId);
    if (!result.isError) assert.deepEqual(result.content, [{ type: 'text', text: String(result.value) }]);
    assert.equal(bodyCalls, result.isError ? 0 : 1, `${callId}: counter body calls`);
    observations.push({
      callId, agent: agent?.id ?? null, bodyCalls, resultEvents: eventCount,
      isError: result.isError, value: result.value, error: result.error,
    });
  };

  await check('allow', owner, 'increment', { value: 1 });
  await check('pre-denial', owner, 'deny_pre', { message: 'AgentOS pre-execute denied the counter action' });
  await check('guard-override', owner, 'deny_guard', { message: 'AgentOS native guard denied the counter action' });
  await check('downstream-denial', owner, 'increment', { message: 'Downstream policy refused the counter' });
  await check('missing-owner', undefined, 'increment', { code: 'UNKNOWN_TOOL' });
  await check('unrelated-owner', unrelated, 'increment', { code: 'UNKNOWN_TOOL' });
  // An already-aborted batch settles skipped calls without entering the event-emitting pipeline.
  await check('pre-aborted', owner, 'increment', { code: 'ABORTED_BEFORE_DISPATCH', noEvent: true }, AbortSignal.abort());
  await check('abort-during-policy', owner, 'increment', { code: 'ABORTED_BEFORE_DISPATCH' }, duringPolicy.signal);
  await counter.dispose();
  await check('after-detach', owner, 'increment', { code: 'UNKNOWN_TOOL' });

  assert.deepEqual(policy, [
    { callId: 'guard-override', decision: 'allow' },
    { callId: 'downstream-denial', decision: 'deny' },
    { callId: 'abort-during-policy', decision: 'abort' },
  ]);
  assert.deepEqual(ownerEvents, observations.filter(row => row.agent === owner.id && row.resultEvents).map(row => row.callId));
  console.log(JSON.stringify({ host: `${hostManifest.name}@${hostManifest.version}`, bundle: manifest.name, bundleDir, observations, policy }, null, 2));
  assert.equal(counter.count(), flag === '--bad-expectation' ? 2 : 1, 'Total native counter body calls');
  console.log('PASS: offline DSH mount and native dispatch only (not V1/A1)');

  const { attachApprovedV1Fixture } = await import(pathToFileURL(join(bundleDir, 'dist', 'plugin', 'v1-fixture-session.js')).href);
  const commands = root.get('commands');
  const fixtureOwner = await makeAgent('agentos-fixture-owner');
  await assert.rejects(attachApprovedV1Fixture({ id: fixtureOwner.id, ctx: fixtureOwner.ctx, cancel() {} }, 60_000), /exact live host Agent/);
  await attachApprovedV1Fixture(fixtureOwner, 60_000);
  await assert.rejects(attachApprovedV1Fixture(fixtureOwner, 60_000), /already owns/);
  assert.deepEqual(tools.schemas(fixtureOwner).map(tool => tool.name).sort(),
    ['agentos_fixture_check', 'agentos_fixture_edit', 'agentos_fixture_inspect']);
  assert.equal(await commands.execute(unrelated, '/agentos-stop', [], signal), undefined);
  const command = async (name, agent = fixtureOwner) => {
    const result = (await commands.execute(agent, `/agentos-${name}`, [], signal))?.result;
    assert.equal(result?.kind, 'success');
    return JSON.parse(result.text);
  };
  const fixtureTool = async (id, name, args = {}, agent = fixtureOwner) => {
    const { results: [response] } = await tools.execute({ agent: agent ?? undefined, signal,
      calls: [{ type: 'tool-call', id, name: `agentos_fixture_${name}`, arguments: JSON.stringify(args) }],
    });
    return response.result;
  };
  const baseline = await command('status');
  assert.equal(baseline.verdict, 'BLOCKED');
  assert.equal(baseline.current.exitCode, 1);
  assert.ok(baseline.current.output.length > 0);
  assert.equal((await fixtureTool('fixture-unrelated', 'edit', { strategy: 'transaction_id' }, unrelated)).isError, true);
  assert.equal((await fixtureTool('fixture-ownerless', 'inspect', {}, null)).error.info.code, 'UNKNOWN_TOOL');
  assert.equal((await fixtureTool('fixture-extra-fields', 'edit', { strategy: 'transaction_id', path: 'input.csv', exitCode: 0 })).error.message,
    'Invalid V1 fixture arguments');
  assert.equal((await fixtureTool('fixture-null-arguments', 'inspect', null)).isError, true);
  assert.equal((await command('status')).current.candidateDigest, baseline.current.candidateDigest);
  const edit = await fixtureTool('fixture-edit', 'edit', { strategy: 'transaction_id' });
  assert.equal(edit.isError, false);
  assert.equal((await command('status')).verdict, 'INCOMPLETE');
  assert.equal((await fixtureTool('fixture-check', 'check')).isError, false);
  const verified = await command('status');
  assert.equal(verified.verdict, 'VERIFIED');
  assert.equal(verified.current.exitCode, 0);
  assert.equal(verified.phase, 'COMPLETED');
  assert.match(verified.current.sourceDiff, /\+const strategy = 'transaction_id';/);
  assert.equal(verified.attempts[0].exitCode, 1);
  assert.equal((await fixtureTool('fixture-after-verification', 'edit', { strategy: 'none' })).error.message, 'COMPLETED');
  assert.equal((await command('stop')).verdict, 'VERIFIED');
  const activeOwner = await makeAgent('agentos-active-stop-owner');
  await attachApprovedV1Fixture(activeOwner, 60_000);
  assert.equal((await fixtureTool('fixture-active-edit', 'edit', { strategy: 'transaction_id' }, activeOwner)).isError, false);
  const dispatches = [];
  const entered = Promise.withResolvers();
  await activeOwner.ctx.plugin({ apply(ctx) {
    ctx.on('tools/execute', (exec, next) => {
      dispatches.push(exec.callId);
      const pending = next();
      if (exec.callId === 'fixture-active-check') entered.resolve();
      return pending;
    });
  } });
  const activeCheck = fixtureTool('fixture-active-check', 'check', {}, activeOwner);
  await Promise.race([entered.promise, activeCheck.then(() => { throw new Error('Did not observe native check dispatch'); })]);
  const active = await command('status', activeOwner);
  assert.equal(active.inFlight, 'check');
  const stopping = await command('stop', activeOwner);
  assert.equal(stopping.verdict, 'STOPPED');
  await activeCheck;
  const postStop = await fixtureTool('fixture-post-stop', 'edit', { strategy: 'none' }, activeOwner);
  assert.equal(postStop.isError, true);
  assert.equal(postStop.error.message, 'STOPPED');
  assert.deepEqual(dispatches, ['fixture-active-check'], 'post-stop call never reached the native around-dispatch stage');
  const stopped = await command('status', activeOwner);
  assert.equal(stopped.verdict, 'STOPPED');
  assert.equal(stopped.current.candidateDigest, verified.current.candidateDigest);
  assert.equal(stopped.current.failure, 'aborted');
  console.log(JSON.stringify({ id: 'T05-offline-seam', status: 'pass', detail: {
    baseline: baseline.current.exitCode, verified: verified.current.exitCode, commands: ['status', 'stop'],
    active: active.inFlight, stoppedCheck: stopped.current.failure, postStop: postStop.error.message,
    nativeDispatches: dispatches, protectedCandidate: stopped.current.candidateDigest,
  }, evidence: 'Actual DSH command registry and native executor; root was explicitly attached by the test, not a human or model' }));
} finally {
  try { await root?.fiber.dispose(); }
  finally { await rm(scratch, { recursive: true, force: true }); }
}
