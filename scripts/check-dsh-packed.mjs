import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [hostDir, ...extra] = process.argv.slice(2);
const npm = process.env.npm_execpath;
if (!hostDir || extra.length || !npm) {
  console.error('Usage: npm run check:dsh-packed -- <installed @deepseek-ai/dsh directory>');
  process.exit(2);
}

const repo = fileURLToPath(new URL('../', import.meta.url));
const scratch = mkdtempSync(join(tmpdir(), 'agentos-packed-'));
const staging = join(scratch, 'stage');
const installed = join(scratch, 'install');
function run(args, opts = {}) {
  const child = spawnSync(process.execPath, args, { cwd: repo, encoding: 'utf8', timeout: 60_000, ...opts });
  if (child.error) throw child.error;
  assert.equal(child.status, 0, `${args[0]} exited ${child.status}: ${child.stderr ?? ''}`);
  return child.stdout;
}

try {
  mkdirSync(staging);
  mkdirSync(installed);
  mkdirSync(join(staging, 'client'));
  const allowed = ['package.json', 'cordis.patch.yml', 'client/agentos.js'];
  for (const file of allowed) copyFileSync(join(repo, file), join(staging, file));
  run([join(repo, 'node_modules', 'typescript', 'bin', 'tsc'), '--outDir', join(staging, 'dist')]);
  const [pack] = JSON.parse(run([npm, '--offline', 'pack', '--ignore-scripts', '--json', '--pack-destination', scratch, staging]));
  const unexpected = pack.files.filter(({ path }) => !path.startsWith('dist/') && !allowed.includes(path));
  assert.deepEqual(unexpected, []);
  run([npm, '--offline', '--prefix', installed, 'install', '--ignore-scripts', '--no-audit', '--no-fund', join(scratch, pack.filename)]);
  const bundleDir = join(installed, 'node_modules', '@vibe-x', 'agentos-dsh');
  const native = run([join(repo, 'scripts', 'check-dsh-native.mjs'), hostDir], {
    env: { ...process.env, AGENTOS_NATIVE_BUNDLE_ROOT: bundleDir },
  });
  assert.match(native, /"id":"T05-offline-seam","status":"pass"/);
  console.log(JSON.stringify({ id: 'PACK-NATIVE', status: 'pass', detail: { files: pack.entryCount, bytes: pack.size,
    artifact: pack.integrity, hostChecks: 'installed tarball native counter + pre-attached offline fixture' },
    evidence: 'fresh staging build, offline npm pack/install, then actual DSH load of the installed bundle' }));
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
