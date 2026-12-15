import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import dgram from 'node:dgram';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import net from 'node:net';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const pin = '0.2.2-rc.5';
const [hostDir, flag, ...extra] = process.argv.slice(2);
if (!hostDir || hostDir.startsWith('--') || extra.length || (flag !== undefined && flag !== '--bad-expectation')) {
  console.error('Usage: node scripts/check-dsh-live-preflight.mjs <installed @deepseek-ai/dsh directory> [--bad-expectation]');
  process.exit(2);
}

const hostManifestPath = resolve(hostDir, 'package.json');
const host = JSON.parse(await readFile(hostManifestPath, 'utf8'));
assert.equal(host.name, '@deepseek-ai/dsh');
assert.equal(host.version, pin);
const hostRequire = createRequire(hostManifestPath);
const services = ['system-prompt', 'tools', 'tool-executor-native', 'llm', 'session', 'session-projection', 'agent', 'agent-loop'];
const modulePaths = Object.fromEntries(services.map(id => [id, hostRequire.resolve(`@deepseek-ai/dsh-${id}`)]));
const moduleUrl = id => pathToFileURL(modulePaths[id]).href;
const sha256 = value => createHash('sha256').update(value).digest('hex');
const policyUrl = new URL('../dist/task/v1-live-preflight.js', import.meta.url);
const files = { agentLoop: modulePaths['agent-loop'], llm: modulePaths.llm, policy: fileURLToPath(policyUrl) };
const sha256s = Object.fromEntries(await Promise.all(Object.entries(files).map(async ([key, path]) => [key, sha256(await readFile(path))])));

const route = { provider: 'agentos-preflight-sink', model: 'fixed-text' };
const limits = { ...route, durationMs: 60_000, calls: 2, inputTokensPerCall: 16_384,
  outputTokensPerCall: 64, totalOutputTokens: 128, currency: 'USD', maxCostMicros: 2 };
const schemaOrder = schemas => [...schemas].sort((a, b) => a.name.localeCompare(b.name));
// Mirror only the fixture's declarations. No application fixture or verifier is mounted.
const fixtureSchemas = ['check', 'edit', 'inspect'].map(action => ({
  name: `agentos_fixture_${action}`,
  description: action === 'edit' ? 'Change only the fixture exporter dedupe strategy' : `Fixture ${action}`,
  parameters: { type: 'object', properties: action === 'edit' ? {
    strategy: { type: 'string', enum: ['none', 'date_amount', 'transaction_id'] },
  } : {}, required: action === 'edit' ? ['strategy'] : [], additionalProperties: false },
}));
const sessionId = 'agentos-live-preflight-owner';
const retryMessage = 'Synthetic sink failure requesting exactly one retry';
const refused = reason => new Error(`Live preflight refused: ${reason}`);
const scratch = await mkdtemp(fileURLToPath(new URL('../node_modules/.agentos-live-preflight-', import.meta.url)));
// Discard inherited credentials, profile selectors, and proxy settings without reading their values.
for (const key of Object.keys(process.env)) {
  if (!['SYSTEMROOT', 'WINDIR'].includes(key.toUpperCase())) delete process.env[key];
}
for (const key of ['DSH_HOME', 'HOME', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA', 'XDG_CONFIG_HOME', 'TMPDIR', 'TEMP', 'TMP']) {
  process.env[key] = scratch;
}

let networkAttempts = 0;
const rejectNetwork = () => {
  networkAttempts++;
  throw new Error('Network and listening sockets are forbidden in this probe');
};
// Process-local tripwires, set before importing the installed host. They are not an OS firewall.
globalThis.fetch = net.Socket.prototype.connect = net.Server.prototype.listen = rejectNetwork;
dgram.Socket.prototype.bind = dgram.Socket.prototype.connect = dgram.Socket.prototype.send = rejectNetwork;

try {
  const { V1LivePreflight } = await import(policyUrl.href);
  assert.equal(typeof V1LivePreflight.prototype.prepare, 'function', 'Build the two-stage preflight policy first');
  assert.equal(typeof V1LivePreflight.prototype.consume, 'function', 'Build the two-stage preflight policy first');
  const { Context } = await import(pathToFileURL(hostRequire.resolve('@deepseek-ai/cordis')).href);
  const plugins = await Promise.all(services.map(id => import(moduleUrl(id))));
  const { LlmAdapter, createUserMessage, isAgentLoopRequest } = plugins[services.indexOf('llm')];

  async function runHost(restart, previous) {
    const gate = new V1LivePreflight();
    const root = new Context();
    try {
      // Compose the installed services directly, without the CLI profile loader.
      for (const plugin of plugins) await root.plugin(plugin.default ?? plugin, {});
      assert.equal(root.get('profileContext'), undefined);
      assert.equal(root.get('sessionPersistence'), undefined);
      const agents = root.get('agents');
      const llm = root.get('llm');
      const tools = root.get('tools');
      assert.deepEqual(llm.listProviders(), []);
      assert.deepEqual(tools.schemas(), []);
      const { agent: owner } = await agents.create({ sessionId, meta: { cwd: scratch }, agentOptions: { ...route, maxTokens: 256 } });
      assert.equal(agents.get(owner.id), owner);
      if (restart) {
        assert.notEqual(owner, previous.owner);
        assert.equal(owner.id, previous.owner.id);
      }

      const trace = [];
      const turns = [];
      const requests = [];
      const prepared = [];
      const sink = [];
      const consumedRequests = new WeakSet();
      let nativeHandlerEntries = 0;
      let pending;
      let delegated;
      let lastRequest;

      const factsFor = request => ({ root: owner, provider: request.provider, model: request.model,
        toolNames: request.tools?.map(tool => tool.name), maxOutputTokens: request.maxTokens,
        // Synthetic, deterministic stand-ins. This probe does not measure provider tokens or billing.
        inputTokens: Buffer.byteLength(JSON.stringify([request.messages, request.tools])), currency: 'USD', maxCostMicros: 1,
      });
      const assertPayload = request => {
        assert.ok(Object.isFrozen(request) && Object.isFrozen(request.tools) && Object.isFrozen(request.messages));
        assert.ok(request.tools.every(tool => Object.isFrozen(tool) && Object.isFrozen(tool.parameters)));
        assert.deepEqual(schemaOrder(request.tools), fixtureSchemas);
        assert.equal(request.purpose, undefined);
        assert.ok(request.messages.every(message => message.content.every(block => block.type === 'text')),
          'The probe permits only text blocks');
      };

      class LocalSink extends LlmAdapter {
        prepareCall(provider, model, signal) {
          const entry = pending;
          prepared.push(entry?.id ?? null);
          trace.push(`prepare:${entry?.id ?? 'unmatched'}`);
          assert.ok(entry && !entry.prepared, 'Unexpected or duplicate adapter preparation');
          assert.equal(signal, entry.signal);
          assert.deepEqual({ provider, model }, route);
          entry.prepared = true;
          return {
            model: { provider, id: model, name: 'In-process sink', inputModalities: ['text'], defaultMaxTokens: 256 },
            stream: request => {
              sink.push({ id: entry.id, maxTokens: request.maxTokens, tools: schemaOrder(request.tools ?? []).map(tool => tool.name) });
              trace.push(`sink:${entry.id}`);
              assert.equal(delegated, entry, 'Adapter dispatch did not use the final gate attempt');
              delegated = undefined;
              assertPayload(request);
              assert.equal(request.maxTokens, limits.outputTokensPerCall);
              const failure = sink.length === 2;
              return (async function* () {
                if (failure) {
                  yield { type: 'finish', reason: { kind: 'error', failure: { code: 'UNKNOWN', message: retryMessage } } };
                  return;
                }
                yield { type: 'block-start', index: 0, blockType: 'text' };
                yield { type: 'text-delta', index: 0, text: 'Synthetic reply.' };
                yield { type: 'block-end', index: 0, block: { type: 'text', text: 'Synthetic reply.' } };
                yield { type: 'finish', reason: { kind: 'stop' } };
              })();
            },
          };
        }
      }
      llm.registerAdapter([route.provider], new LocalSink());
      assert.deepEqual(llm.listProviders().map(provider => provider.id), [route.provider]);

      await owner.ctx.plugin({ inject: ['tools'], apply(ctx) {
        for (const schema of fixtureSchemas) {
          ctx.tools.register({ ...structuredClone(schema), output: { schema: { type: 'string' }, render: () => [] },
            execute() {
              nativeHandlerEntries++;
              throw new Error('Inert fixture handler must not execute');
            },
          });
        }
        ctx.on('agent/request', async ({ agent, turn, step, signal }, next) => {
          assert.equal(agent, owner);
          assert.equal(agents.get(owner.id), owner);
          assert.equal(pending, undefined, 'Overlapping preparations in a sequential probe');
          assert.equal(delegated, undefined);
          const config = await next();
          const token = Object.freeze({});
          const verdict = gate.prepare({ root: agent, provider: config.provider, model: config.model }, token);
          const id = requests.length + 1;
          requests.push({ id, turn, step, signal, token, verdict });
          trace.push(`request:${id}:${verdict.allowed ? 'allow' : verdict.reason}`);
          if (!verdict.allowed) throw refused(verdict.reason);
          pending = { id, signal, token, prepared: false };
          return { ...config, maxTokens: Math.min(config.maxTokens ?? Infinity, limits.outputTokensPerCall) };
        });
        ctx.on('agent/request-error', ({ failure, signal, turn, step }, next) => {
          if (failure.message !== retryMessage) return next();
          const attempt = requests.at(-1);
          assert.deepEqual({ turn, step, signal }, { turn: attempt.turn, step: attempt.step, signal: attempt.signal });
          trace.push('retry');
          return { kind: 'retry' };
        });
      } });
      assert.deepEqual(schemaOrder(tools.schemas(owner)), fixtureSchemas);
      assert.deepEqual(tools.schemas(), [], 'Fixture schemas must stay owner-scoped');

      root.on('llm/stream', (request, next) => {
        // Single owner and single outstanding native preparation. The signal is
        // checked as a consistency fact, never the token (the real retry reuses it).
        const entry = pending;
        const linked = entry?.prepared && isAgentLoopRequest(request) && !consumedRequests.has(request) && request.signal === entry.signal
          && !entry.signal.aborted && agents.get(owner.id) === owner && request.sessionId === owner.session.id;
        if (linked) {
          assertPayload(request);
          if (!lastRequest) {
            // A direct call with the same session, signal, and payload cannot steal this pending permit.
            const direct = Object.freeze({ ...request });
            assert.equal(isAgentLoopRequest(direct), false);
            assert.throws(() => llm.stream(direct), { message: refused('INVALID_ATTEMPT').message });
            assert.equal(pending, entry);
          }
          pending = undefined;
          consumedRequests.add(request);
        }
        const verdict = gate.consume(linked ? entry.token : undefined, factsFor(request));
        trace.push(`stream:${linked ? entry.id : 'unmatched'}:${verdict.allowed ? 'allow' : verdict.reason}`);
        if (!verdict.allowed) throw refused(verdict.reason);
        assert.ok(linked, 'Final gate allowed a request without a prepared attempt');
        assert.equal(delegated, undefined);
        delegated = entry;
        lastRequest = request;
        return next();
      });

      const runTurn = async (name, reason, prepCount, sinkCount) => {
        assert.equal(owner.status, 'idle');
        const events = owner.session.snapshotEvents().length;
        const prepBefore = prepared.length;
        const sinkBefore = sink.length;
        owner.followup(createUserMessage({ source: { kind: 'user' }, content: [{ type: 'text', text: `Synthetic turn: ${name}.` }] }));
        await owner.whenIdle();
        const ended = owner.session.snapshotEvents(events).filter(event => event.type === 'turn/end');
        assert.equal(ended.length, 1, name);
        assert.equal(ended[0].data.reason.kind, reason ? 'error' : 'completed', name);
        if (reason) assert.match(ended[0].data.reason.error.message, new RegExp(`Live preflight refused: ${reason}`), name);
        const prepare = prepared.length - prepBefore;
        const streamEntries = sink.length - sinkBefore;
        assert.equal(prepare, prepCount, `${name}: adapter preparation count`);
        assert.equal(streamEntries, sinkCount, `${name}: adapter stream count`);
        assert.equal(pending, undefined, name);
        assert.equal(delegated, undefined, name);
        turns.push({ name, reason: reason ?? 'completed', prepare, sink: streamEntries });
      };
      const rejectDirect = async (request, reason) => {
        const before = [prepared.length, sink.length];
        await assert.rejects(async () => { for await (const _ of llm.stream(request)) { /* drain */ } },
          { message: refused(reason).message });
        assert.deepEqual([prepared.length, sink.length], before, 'Direct stream must never prepare or enter the adapter');
      };

      if (restart) {
        await runTurn('fresh-host-same-session-id', 'NO_APPROVAL', 0, 0);
        await rejectDirect(previous.request, 'NO_APPROVAL');
        assert.deepEqual(trace, ['request:1:NO_APPROVAL', 'stream:unmatched:NO_APPROVAL']);
        assert.deepEqual(gate.snapshot(), { calls: 0, reservedOutputTokens: 0, reservedCostMicros: 0 });
      } else {
        await runTurn('before-approval', 'NO_APPROVAL', 0, 0);
        assert.deepEqual(gate.bindAfterHostApproval(owner, limits), { allowed: true });
        await runTurn('first-allowed', undefined, 1, 1);
        assert.ok(isAgentLoopRequest(lastRequest));
        await rejectDirect(lastRequest, 'INVALID_ATTEMPT');
        await runTurn('second-allowed-and-third-refused-on-retry', 'CALL_CAP', 1, 1);
        await runTurn('later-turn-still-capped', 'CALL_CAP', 0, 0);
        assert.deepEqual(trace, [
          'request:1:NO_APPROVAL', 'request:2:allow', 'prepare:2', 'stream:unmatched:INVALID_ATTEMPT',
          'stream:2:allow', 'sink:2', 'stream:unmatched:INVALID_ATTEMPT',
          'request:3:allow', 'prepare:3', 'stream:3:allow', 'sink:3', 'retry', 'request:4:CALL_CAP', 'request:5:CALL_CAP',
        ]);
        const [, first, second, retry] = requests;
        assert.notEqual(first.turn, second.turn);
        assert.equal(retry.turn, second.turn);
        assert.equal(retry.step, second.step);
        assert.equal(retry.signal, second.signal, 'Pinned loop retries reuse the original turn signal');
        assert.equal(new Set(requests.map(attempt => attempt.token)).size, requests.length);
        assert.deepEqual(gate.consume(second.token, factsFor(lastRequest)), { allowed: false, reason: 'INVALID_ATTEMPT' });
        assert.deepEqual(gate.snapshot(), { calls: 2, reservedOutputTokens: 128, reservedCostMicros: 2 });
      }
      assert.equal(nativeHandlerEntries, 0);
      assert.ok(owner.session.snapshotEvents().every(event => event.type !== 'tool/result'));
      return { owner, request: lastRequest, receipt: { turns, trace, prepare: prepared.length, sink, nativeHandlerEntries, policy: gate.snapshot() } };
    } finally {
      await root.fiber.dispose();
    }
  }

  const first = await runHost(false);
  const restart = await runHost(true, first);
  assert.equal(networkAttempts, 0);
  console.log(JSON.stringify({ host: `${host.name}@${host.version}`, sha256: sha256s,
    fixtureSchemasSha256: sha256(JSON.stringify(fixtureSchemas)), networkAttempts, first: first.receipt, restart: restart.receipt }, null, 2));
  assert.equal(first.receipt.sink.length, flag === '--bad-expectation' ? 3 : 2, 'Total observed synthetic adapter stream entries');
} finally {
  await rm(scratch, { recursive: true, force: true });
}
console.log('PASS: pinned DSH in-process loop and local policy only; no provider transport, browser approval, or A1');
