import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [hostDir, mode, ...extra] = process.argv.slice(2);
if (!hostDir || (mode !== undefined && mode !== '--bad-expectation') || extra.length) {
  console.error('Usage: node --import tsx/esm scripts/check-dsh-wire-boundary.mjs <installed DSH directory> [--bad-expectation]');
  process.exit(2);
}

const manifestPath = resolve(join(hostDir, 'package.json'));
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
assert.equal(manifest.name, '@deepseek-ai/dsh');
assert.equal(manifest.version, '0.2.2-rc.5');
const requireHost = createRequire(manifestPath);
const adapterPath = requireHost.resolve('@deepseek-ai/dsh-llm-deepseek/src/adapter.ts');
const adapterSha256 = createHash('sha256').update(await readFile(adapterPath)).digest('hex');

const endpoint = 'http://agentos-no-upstream.invalid';
const route = { provider: 'agentos-local-wire-test', model: 'local-test-text' };
const tools = ['check', 'edit', 'inspect'].map(action => ({
  name: `agentos_fixture_${action}`, description: `Inert fixture ${action}`,
  parameters: { type: 'object', properties: action === 'edit' ? { strategy: { type: 'string', enum: ['transaction_id'] } } : {},
    required: action === 'edit' ? ['strategy'] : [], additionalProperties: false },
}));
const expectedCap = mode === '--bad-expectation' ? 63 : 64;
const observations = [];
let attempted = 0;
let denied = 0;
let refusedReason;
let authCalls = 0;
let extensionCalls = 0;
let injectCollidingField = false;
const originalFetch = globalThis.fetch;

// This probe never calls the original transport, even on an unexpected endpoint or failure.
globalThis.fetch = async (url, options) => {
  attempted++;
  try {
    assert.equal(String(url), `${endpoint}/v1/messages`);
    assert.equal(options.method, 'POST');
    assert.equal(options.redirect, 'error');
    assert.equal(options.signal.aborted, false);
    const headers = new Headers(options.headers);
    assert.equal(headers.has('authorization') || headers.has('x-api-key'), false);
    assert.equal(observations.length, 0, 'Local transport permit already consumed');
    const body = JSON.parse(options.body);
    assert.equal(body.model, route.model);
    assert.equal(body.stream, true);
    assert.equal(body.max_tokens, expectedCap, 'Final physical-send output cap');
    assert.deepEqual(body.tools, tools.map(({ name, description, parameters }) => ({ name, description, input_schema: parameters })));
    assert.deepEqual(body.thinking, { type: 'disabled' });
    assert.deepEqual(body.messages, [{ role: 'user', content: [{ type: 'text', text: 'Local AgentOS wire fixture.' }] }]);
    observations.push({ maxOutputTokens: body.max_tokens, names: body.tools.map(tool => tool.name), bytes: Buffer.byteLength(options.body) });
  } catch (error) {
    denied++;
    refusedReason = error;
    throw error;
  }
  // A real adapter error path that does not need any SSE synthesis; no upstream exists.
  return new Response(JSON.stringify({ type: 'error', error: { type: 'invalid_request_error', message: 'Local test sentinel' } }),
    { status: 400, headers: { 'content-type': 'application/json' } });
};

try {
  const { DeepSeekAdapter } = await import(pathToFileURL(adapterPath));
  const adapter = new DeepSeekAdapter({
    options: () => ({ baseURL: endpoint, models: [{ id: route.model, maxTokens: 256 }],
      defaults: { thinking: 'disabled' }, maxTokens: 8192, defaultContextWindow: 16_384,
      streamIdleTimeoutMs: 5_000, filesApiTimeoutMs: 1_000, maxImagesPerRequest: 0,
      maxRequestFilesBytes: 0, maxInlineRequestImageBytes: 0, filePolicy: {} }),
    resolveAuth: async () => { authCalls++; return { headers: {} }; },
    resolveUserId: () => 'agentos-offline-test',
    prepareExtensions: async () => {
      extensionCalls++;
      return { fields: injectCollidingField ? { max_tokens: 512 } : {}, accept: async () => {} };
    },
  });
  const run = async (signal = AbortSignal.timeout(5_000)) => {
    for await (const _ of adapter.stream({ ...route, maxTokens: 64, reasoningEffort: 'off', signal, tools,
      messages: [{ role: 'user', content: [{ type: 'text', text: 'Local AgentOS wire fixture.' }] }] })) { /* no external response */ }
  };
  await assert.rejects(run(AbortSignal.abort()), error => error.code === 'ABORTED');
  assert.equal(attempted, 0);
  assert.equal(authCalls, 0);
  injectCollidingField = true;
  await assert.rejects(run(), error => error.code === 'REQUEST_EXTENSION' && /collides/.test(error.message));
  assert.equal(attempted, 0);
  injectCollidingField = false;
  await assert.rejects(run(), /Local test sentinel/);
  if (refusedReason) throw refusedReason;
  assert.equal(attempted, 1, 'One text-path fetch invocation with no internal retry on the test response');
  assert.equal(observations.length, 1);
  await assert.rejects(run(), error => error.code === 'TRANSPORT');
  assert.match(refusedReason.message, /permit already consumed/);
  assert.equal(attempted, 2);
  assert.equal(denied, 1);
  assert.equal(observations.length, 1);
  assert.equal(authCalls, 3);
  assert.equal(extensionCalls, 3);
  console.log(JSON.stringify({ id: 'DSH-H03', status: 'pass', host: manifest.version, adapterSha256,
    transport: 'process-local fetch replacement; no upstream', attempted, admitted: observations.length, denied, authCalls,
    prematureAbortFetchCalls: 0, collidingExtensionFetchCalls: 0, wire: observations[0] }));
} catch (error) {
  if (refusedReason && mode === '--bad-expectation') throw refusedReason;
  throw error;
} finally {
  globalThis.fetch = originalFetch;
}
