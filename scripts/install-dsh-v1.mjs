import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { appendFileSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../', import.meta.url));
const profile = 'agentos-v1';
const bundle = '@vibe-x/agentos-dsh';
const pinned = '0.2.2-rc.5';
const patch = join(repo, 'scripts', 'dsh-v1-web.patch.yml');
const [mode, reuse, ...extra] = process.argv.slice(2);
assert.ok(extra.length === 0 && (mode === undefined || mode === '--check-web' || (mode === '--serve' && reuse)),
  'Usage: node scripts/install-dsh-v1.mjs [--serve <retained run directory> | --check-web [<negative-control retained run directory>]]');
const negative = mode === '--check-web' && process.env.AGENTOS_DSH_WEB_NEGATIVE === '1';
const activeStop = mode === '--check-web' && process.env.AGENTOS_DSH_WEB_ACTIVE_STOP === '1';
const terminal = process.env.AGENTOS_DSH_WEB_TERMINAL;
const nativeApproval = process.env.AGENTOS_DSH_WEB_NATIVE_APPROVAL;
const approvalAdmission = process.env.AGENTOS_DSH_WEB_APPROVAL_ADMISSION;
const nativeDecision = process.env.AGENTOS_DSH_WEB_NATIVE_DECISION;
const nativeDecisions = ['allow', 'deny', 'expire'];
if (nativeApproval !== undefined) {
  assert.equal(nativeApproval, '1', 'AGENTOS_DSH_WEB_NATIVE_APPROVAL must be 1');
  assert.ok(mode === '--check-web' && !reuse, 'Native approval Web tests require a fresh --check-web run');
}
if (approvalAdmission !== undefined) {
  assert.equal(approvalAdmission, '1', 'AGENTOS_DSH_WEB_APPROVAL_ADMISSION must be 1');
  assert.ok(mode === '--check-web' && !reuse, 'Approval admission Web tests require a fresh --check-web run');
}
if (terminal !== undefined) {
  assert.ok(['timeout', 'verifier-failure', 'native-refusal'].includes(terminal),
    'AGENTOS_DSH_WEB_TERMINAL must be timeout, verifier-failure, or native-refusal');
  assert.ok(mode === '--check-web' && !reuse, 'Terminal Web tests require a fresh --check-web run');
}
assert.ok([negative, activeStop, terminal, nativeApproval, approvalAdmission].filter(Boolean).length <= 1, 'Select only one Web test variant');
assert.ok(mode !== '--check-web' || !reuse || negative, 'Positive Web tests require a fresh run; omit the retained directory');
assert.equal(process.platform, 'win32', 'This installer uses the official Windows dsh.cmd');
const systemVars = /^(PATH|PATHEXT|ComSpec|SystemRoot|SystemDrive|WINDIR|USERPROFILE|HOMEDRIVE|HOMEPATH|LOCALAPPDATA|APPDATA|TEMP|TMP|ProgramFiles|ProgramFiles\(x86\)|ProgramData)$/i;
const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => systemVars.test(name)));
const approvalVariant = approvalAdmission ? 'approval-admission' : nativeApproval ? 'native-approval' : undefined;
if (nativeDecision !== undefined) {
  assert.ok(approvalVariant && nativeDecisions.includes(nativeDecision), 'Invalid native approval worker decision');
} else if (approvalVariant) {
  // Stock Web can reuse blank sessions even after New Session. Use independent homes.
  const optIn = approvalAdmission ? 'AGENTOS_DSH_WEB_APPROVAL_ADMISSION' : 'AGENTOS_DSH_WEB_NATIVE_APPROVAL';
  const outcomes = {};
  for (const decision of nativeDecisions) {
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), '--check-web'], {
      cwd: repo, stdio: 'inherit', windowsHide: true,
      env: { ...env, [optIn]: '1', AGENTOS_DSH_WEB_NATIVE_DECISION: decision },
    });
    const stop = () => stopTree(child);
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
    try {
      outcomes[decision] = await new Promise((done, fail) => { child.once('error', fail); child.once('close', done); });
    } finally {
      process.removeListener('SIGINT', stop);
      process.removeListener('SIGTERM', stop);
    }
    if (outcomes[decision] === null) break;
  }
  assert.deepEqual(outcomes, { allow: 0, deny: 0, expire: 0 }, approvalAdmission
    ? 'Approval admission browser matrix failed' : 'Native approval browser matrix failed');
  process.exit(0);
}
const temp = realpathSync(join(homedir(), 'AppData', 'Local', 'Temp', 'kilo'));
const runRoot = reuse ? realpathSync(resolve(reuse)) : mkdtempSync(join(temp, 'agentos-v1-install-'));
assert.equal(dirname(runRoot).toLowerCase(), temp.toLowerCase());
assert.match(basename(runRoot), /^agentos-v1-install-[a-zA-Z0-9]+$/);
const home = join(runRoot, 'home');
const workspace = join(runRoot, 'workspace');
const staging = join(runRoot, 'stage');
const profileDir = join(home, 'profiles', profile);
const profilePatch = join(profileDir, 'cordis.patch.yml');
const installedDir = join(profileDir, 'node_modules', ...bundle.split('/'));
const bootArgs = ['--profile', profile, '--host', '127.0.0.1', '--port', '0', '--no-open'];

const defaultHome = join(homedir(), '.dsh');
const defaultStats = () => ['', 'profiles', 'profiles/web', 'profiles/web/package.json', 'profiles/web/cordis.patch.yml']
  .map(path => {
    const current = statSync(join(defaultHome, path), { throwIfNoEntry: false });
    return current && [current.mtimeMs, current.size];
  });
const defaultBefore = defaultStats();
Object.assign(env, {
  DSH_HOME: home,
  AGENTOS_V1_LOCAL_WEB: '1',
  DSH_TELEMETRY_DISABLED: '1',
  npm_config_cache: join(runRoot, 'npm-cache'),
  npm_config_userconfig: join(runRoot, 'npmrc'),
  npm_config_globalconfig: join(runRoot, 'npmrc-global'),
  npm_config_store_dir: join(runRoot, 'pnpm-store'),
  npm_config_manage_package_manager_versions: 'false',
  COREPACK_ENABLE_NETWORK: '0',
});

const sha256 = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const readJson = path => JSON.parse(readFileSync(path, 'utf8'));
const log = (name, data) => writeFileSync(join(runRoot, name), data);
const where = name => {
  const found = spawnSync('where.exe', [name], { cwd: temp, env, encoding: 'utf8' });
  assert.equal(found.status, 0, `Cannot find ${name} on PATH`);
  return found.stdout.trim().split(/\r?\n/)[0];
};
const dsh = where('dsh.cmd');
const hostDir = join(dirname(dsh), 'node_modules', '@deepseek-ai', 'dsh');
const hostManifest = join(hostDir, 'package.json');
const hostBin = join(hostDir, 'lib', 'bin.js');
assert.equal(readJson(hostManifest).version, pinned);

function launch(executable, args, cwd, overrides) {
  const opts = { cwd, env: { ...env, ...overrides }, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] };
  if (!executable.endsWith('.cmd')) return spawn(executable, args, opts);
  const argv = [executable, ...args];
  // The npm shims need cmd.exe. Do not pass expansion characters to it.
  for (const arg of argv) assert.ok(!/["%!?&|^<>\r\n]/.test(arg), 'Unsupported character in Windows command argument');
  return spawn(env.ComSpec || env.COMSPEC || 'cmd.exe', ['/d', '/s', '/c', `"${argv.map(arg => `"${arg}"`).join(' ')}"`],
    { ...opts, windowsVerbatimArguments: true });
}

function stopTree(child) {
  if (child.pid && child.exitCode === null && child.signalCode === null) {
    const kill = spawnSync('taskkill.exe', ['/pid', String(child.pid), '/t', '/f'], { windowsHide: true, timeout: 5_000 });
    assert.ok(kill.status === 0 || child.exitCode !== null, `Could not stop DSH process tree (PID ${child.pid})`);
  }
}

async function run(label, executable, args, cwd = workspace, overrides, redact = text => text) {
  const child = launch(executable, args, cwd, overrides);
  let stdout = '';
  let stderr = '';
  child.stdout.setEncoding('utf8').on('data', text => { stdout += text; });
  child.stderr.setEncoding('utf8').on('data', text => { stderr += text; });
  const stop = () => stopTree(child);
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  const timeout = setTimeout(stop, 120_000);
  try {
    const status = await new Promise((done, fail) => { child.once('error', fail); child.once('close', done); });
    log(`${label}.stdout`, redact(stdout));
    log(`${label}.stderr`, redact(stderr));
    assert.equal(status, 0, `${label} exited ${status}; ${redact(stderr.trim())}`);
    console.log(JSON.stringify({ label, executable, args, cwd, status }));
    return stdout;
  } finally {
    clearTimeout(timeout);
    process.removeListener('SIGINT', stop);
    process.removeListener('SIGTERM', stop);
  }
}

function probeHttp(url, options = {}, body) {
  return new Promise((done, fail) => {
    const req = request(url, options, res => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('error', fail);
      res.on('end', () => done({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    });
    req.once('error', fail);
    req.setTimeout(5_000, () => req.destroy(new Error('Loopback HTTP timed out')));
    req.end(body);
  });
}

async function verifyConfig() {
  const text = await run('profile-config', dsh, ['--profile', profile, '--dump-config']);
  const requireHost = createRequire(hostManifest);
  const { load, CORE_SCHEMA, Type } = requireHost('js-yaml');
  const schema = CORE_SCHEMA.extend(new Type('tag:yaml.org,2002:js', { kind: 'scalar', construct: value => ({ expression: value }) }));
  const rows = load(text, { schema });
  const byId = new Map(rows.map(row => [row.id, row]));
  const active = id => byId.get(id) && byId.get(id).disabled !== true;
  assert.equal(byId.get('agentos-governance')?.name, bundle);
  for (const id of ['agent', 'commands', 'tools', 'tool-executor-native', 'user-questions', 'agentos-governance', 'web-runtime', 'webserver', 'connection']) {
    assert.ok(active(id), `Missing enabled profile entry ${id}`);
  }
  assert.deepEqual(rows.filter(row => row.name === '@deepseek-ai/dsh-agent-preset' && active(row.id))
    .map(row => [row.config.id, row.config.plugins]), [[profile, []]]);
  assert.equal(byId.get('agent-preset-registry').config.default, profile);
  const providers = ['llm-deepseek', 'llm-deepseek-account', 'llm-pi-ai'];
  for (const id of providers) assert.equal(byId.get(id)?.disabled, true);
  const modelToolRows = rows.filter(row => /^@deepseek-ai\/dsh-tool-/.test(row.name) && active(row.id)).map(row => row.id);
  assert.deepEqual(modelToolRows, ['timeout-policy', 'tool-executor-native']);
  return { nativeExecutor: byId.get('tool-executor-native').name, preset: profile, presetTools: [], providersEnabled: [] };
}

async function web(config) {
  const variant = approvalVariant ? `${approvalVariant}-${nativeDecision}` : terminal ? `terminal-${terminal}` :
    activeStop ? 'active-stop' : negative ? 'negative' : undefined;
  const webLabel = variant ? `web-${variant}` : 'web';
  const bootOverrides = approvalVariant ? {
    AGENTOS_V1_NATIVE_APPROVAL_TEST: '1', TEMP: runRoot, TMP: runRoot,
    ...(approvalAdmission ? { AGENTOS_V1_APPROVAL_ADMISSION_TEST: '1',
      AGENTOS_V1_APPROVAL_ADMISSION_HOST_MANIFEST: hostManifest } : {}),
    ...(nativeDecision === 'expire' ? { AGENTOS_V1_NATIVE_APPROVAL_TEST_EXPIRY: '1' } : {}),
  } :
    terminal ? { AGENTOS_V1_WEB_TEST_TERMINAL: terminal } : activeStop ? { AGENTOS_V1_WEB_TEST_HOLD: '1' } : {};
  console.log(JSON.stringify({ label: webLabel, executable: dsh, args: bootArgs, cwd: workspace, DSH_HOME: home,
    AGENTOS_V1_LOCAL_WEB: '1', ...bootOverrides }));
  const child = launch(dsh, bootArgs, workspace, bootOverrides);
  let stdout = '';
  let stderr = '';
  let token;
  const redact = text => {
    const result = token ? text.replaceAll(token, '[launch token redacted]') : text;
    return result.replace(/^(dsh web: http:\/\/127\.0\.0\.1:\d+\/)[^\r\n]*/gm, '$1[launch token redacted]')
      .replace(/(\/agentos-approve )[0-9a-f]{12}\b/g, '$1[offer code redacted]');
  };
  let publish;
  const announced = new Promise(done => { publish = done; });
  const exited = new Promise((done, fail) => { child.once('error', fail); child.once('close', done); });
  let requestedStop = false;
  const stop = () => { requestedStop = true; stopTree(child); };
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  child.stdout.setEncoding('utf8').on('data', text => {
    stdout += text;
    const match = stdout.match(/^dsh web: (http:\/\/127\.0\.0\.1:\d+\/[^\s]*)\r?\n/m);
    if (match) publish(new URL(match[1]));
  });
  child.stderr.setEncoding('utf8').on('data', text => { stderr += text; });
  const timeout = setTimeout(stop, 30_000);
  try {
    const url = await Promise.race([announced, exited.then(code => { throw new Error(`Web exited ${code} before readiness: ${redact(stderr)}`); })]);
    token = url.searchParams.get('token');
    clearTimeout(timeout);
    const unauthenticated = await probeHttp(url.origin);
    assert.equal(unauthenticated.status, 401);
    const login = await probeHttp(url);
    assert.equal(login.status, 303);
    assert.equal(login.headers.location, './');
    const [setCookie] = login.headers['set-cookie'] ?? [];
    assert.ok(setCookie?.startsWith('dsh-auth-'));
    const cookie = setCookie.split(';', 1)[0];
    const page = await probeHttp(url.origin, { headers: { cookie } });
    const document = page.body.toString();
    assert.equal(page.status, 200);
    assert.match(page.headers['content-type'], /text\/html/);
    assert.match(document, /DeepSeek Harness/);
    assert.match(document, /__DSH_BOOT__/);
    const rejected = await probeHttp(new URL('/api/connect', url.origin), { method: 'POST', headers: { host: 'untrusted.invalid' } });
    assert.equal(rejected.status, 403, 'Native Web must reject a non-loopback Host authority');
    const method = 'pluginInventory/list';
    const rpcId = randomUUID();
    const body = JSON.stringify({ type: 'client-request', rpcId, method, payload: { args: {} } });
    const reply = await probeHttp(new URL(`/api/${method}`, url.origin), { method: 'POST', headers: {
      cookie, origin: url.origin, 'content-type': 'application/json', 'content-length': Buffer.byteLength(body),
    } }, body);
    assert.equal(reply.status, 200, 'Native Web plugin inventory returned a non-200 status');
    const inventory = JSON.parse(reply.body.toString());
    assert.equal(inventory.rpcId, rpcId);
    assert.equal(inventory.result?.ok, true, `Native Web inventory: ${JSON.stringify(inventory.result?.error)}`);
    const runtime = {};
    for (const moduleName of [bundle, config.nativeExecutor, '@deepseek-ai/dsh-commands']) {
      const [entry, ...duplicates] = inventory.result.value.entries.filter(entry => entry.moduleName === moduleName);
      assert.equal(duplicates.length, 0);
      assert.equal(entry?.fiberPhase, 'active', `Native Web inventory does not show active ${moduleName}`);
      runtime[moduleName] = entry.fiberPhase;
    }
    const evidence = { status: 'pass', version: pinned, node: process.version, profile, dshHome: home, workspace,
      host: { manifest: hostManifest, manifestSha256: sha256(hostManifest), entry: hostBin, entrySha256: sha256(hostBin) },
      composition: config, runtime, http: { origin: url.origin, unauthenticatedRoot: unauthenticated.status, tokenExchange: login.status,
        authenticatedRoot: page.status, contentType: page.headers['content-type'], bytes: page.body.length, untrustedHost: rejected.status } };
    console.log(JSON.stringify(evidence));
    if (mode === '--serve') {
      console.log(`Browser URL (local session secret): ${url.href}`);
      const status = await exited;
      if (!requestedStop) throw new Error(`Held Web exited ${status}: ${redact(stderr)}`);
    } else {
      log(`${webLabel}-evidence.json`, JSON.stringify(evidence, undefined, 2) + '\n');
      if (mode === '--check-web') {
        assert.ok(token, 'Native Web did not supply a browser launch token');
        const browserLabel = `browser-${variant ?? 'check'}`;
        const screenshot = resolve((!terminal && !approvalVariant && process.env.AGENTOS_DSH_WEB_SCREENSHOT) ||
          join(runRoot, `${browserLabel}.png`));
        const browserArgs = ['-B', join(repo, 'scripts', 'check-dsh-web.py')];
        if (negative) browserArgs.push('--bad-expectation');
        if (activeStop) browserArgs.push('--active-stop');
        if (terminal) browserArgs.push('--terminal', terminal);
        if (approvalVariant) browserArgs.push(`--${approvalVariant}`);
        await run(browserLabel, where('python.exe'), browserArgs, workspace, {
          AGENTOS_DSH_BROWSER_URL: url.href,
          ...(negative ? {} : { AGENTOS_DSH_WEB_SCREENSHOT: screenshot }),
          ...(approvalVariant ? { AGENTOS_DSH_WEB_FIXTURE_TEMP: runRoot, AGENTOS_DSH_WEB_NATIVE_DECISION: nativeDecision } : {}),
        }, redact);
      }
    }
  } finally {
    clearTimeout(timeout);
    process.removeListener('SIGINT', stop);
    process.removeListener('SIGTERM', stop);
    stop();
    await exited.catch(() => {});
    if (mode !== '--serve') {
      log(`${webLabel}.stdout`, redact(stdout));
      log(`${webLabel}.stderr`, redact(stderr));
    }
  }
}

console.log(`Retained run directory: ${runRoot}`);
let failure;
try {
  if (!reuse) {
    for (const dir of [home, workspace, staging]) mkdirSync(dir);
    const version = await run('dsh-version', dsh, ['--version']);
    assert.equal(version.trim(), pinned);
    const npm = where('npm.cmd');
    mkdirSync(join(staging, 'client'));
    const allowed = ['package.json', 'cordis.patch.yml', 'client/agentos.js'];
    for (const file of allowed) copyFileSync(join(repo, file), join(staging, file));
    await run('staging-build', process.execPath, [join(repo, 'node_modules', 'typescript', 'bin', 'tsc'), '--outDir', join(staging, 'dist')], repo);
    const [pack] = JSON.parse(await run('staging-pack', npm, ['--offline', 'pack', '--ignore-scripts', '--json', '--pack-destination', runRoot, staging]));
    assert.equal(pack.name, bundle);
    assert.equal(pack.filename, basename(pack.filename));
    assert.ok(pack.files.every(({ path }) => path.startsWith('dist/') || allowed.includes(path)));
    const tarball = join(runRoot, pack.filename);
    await run('profile-init', dsh, ['--profile', profile, '--from-default-profile', 'web', '--dump-config']);
    assert.deepEqual(readJson(join(profileDir, 'package.json')).dependencies, {});
    copyFileSync(patch, profilePatch);
    appendFileSync(join(profileDir, 'pnpm-workspace.yaml'), `\nstoreDir: ${JSON.stringify(join(runRoot, 'pnpm-store'))}\n`);
    await run('plugin-add', dsh, ['plugin', '--profile', profile, 'add', tarball, '--offline', '--ignore-scripts']);
    const [listed] = JSON.parse(await run('plugin-list', dsh, ['plugin', '--profile', profile, 'list', '--depth', '0', '--json']));
    const registered = readJson(join(profileDir, 'package.json'));
    assert.match(registered.dependencies[bundle], /^file:/);
    assert.deepEqual(registered.dsh.profile.bundles, ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app', bundle]);
    assert.equal(listed.dependencies[bundle].version, pack.version);
    assert.match(listed.dependencies[bundle].resolved, /^file:/);
    assert.equal(resolve(profileDir, listed.dependencies[bundle].resolved.slice('file:'.length)), tarball);
    const installedPackage = readJson(join(installedDir, 'package.json'));
    assert.equal(installedPackage.version, pack.version);
    assert.equal(installedPackage.dsh.bundle.patch, './cordis.patch.yml');
    const files = Object.fromEntries(pack.files.map(({ path }) => [path, sha256(join(staging, path))]));
    for (const [path, hash] of Object.entries(files)) assert.equal(sha256(join(installedDir, path)), hash);
    log('installed-evidence.json', JSON.stringify({ profile, manifest: join(profileDir, 'package.json'), installed: installedDir, version: pack.version,
      bundleLayers: registered.dsh.profile.bundles, artifact: tarball, sha256: sha256(tarball), integrity: pack.integrity, files }, undefined, 2) + '\n');
  }
  for (const dir of [home, workspace, profileDir]) assert.equal(realpathSync(dir).toLowerCase(), dir.toLowerCase());
  assert.equal(sha256(profilePatch), sha256(patch));
  for (const file of [join(home, '.env'), join(home, 'cordis.patch.yml'), join(workspace, '.env')]) {
    assert.ok(!existsSync(file), `Unexpected override in isolated launch: ${file}`);
  }
  const receipt = readJson(join(runRoot, 'installed-evidence.json'));
  assert.equal(receipt.profile, profile);
  assert.equal(receipt.installed, installedDir);
  assert.equal(dirname(receipt.artifact), runRoot);
  assert.equal(sha256(receipt.artifact), receipt.sha256);
  assert.ok(receipt.files?.['dist/plugin/index.js'] && receipt.files?.['client/agentos.js'] && receipt.files?.['package.json'] && receipt.files?.['cordis.patch.yml']);
  for (const [path, hash] of Object.entries(receipt.files)) {
    assert.ok(['package.json', 'cordis.patch.yml', 'client/agentos.js'].includes(path) || /^dist\/(?:[\w.-]+\/)*[\w.-]+$/.test(path));
    assert.ok(!path.split('/').includes('..'));
    assert.equal(sha256(join(installedDir, path)), hash, `Installed file changed: ${path}`);
  }
  await web(await verifyConfig());
} catch (error) { failure = error; }
try {
  const defaultAfter = defaultStats();
  log('default-profile-metadata.json', JSON.stringify({ before: defaultBefore, after: defaultAfter,
    measured: ['home', 'profiles', 'profiles/web', 'profiles/web/package.json', 'profiles/web/cordis.patch.yml'] }, undefined, 2) + '\n');
  assert.deepEqual(defaultAfter, defaultBefore, 'Observed metadata changed in the default DSH Web profile during the run');
  console.log(`Default DSH Web profile metadata unchanged: ${join(defaultHome, 'profiles', 'web')}`);
} catch (error) {
  throw failure ? new AggregateError([failure, error], 'Installation or browser check failed and default profile observation failed') : error;
}
if (failure) throw failure;
