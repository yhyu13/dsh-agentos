import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { HtmlWorkbenchService } from '../src/workbench/html-workbench.js';

const root = fileURLToPath(new URL('..', import.meta.url));

function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const port = s.address().port;
      s.close(() => resolve(port));
    });
  });
}

async function startServer() {
  const port = await freePort();
  const child = spawn(process.execPath, ['scripts/serve.js'], {
    cwd: root,
    env: { ...process.env, PORT: String(port), AGENTOS_WORKBENCH_FILES: '' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('server did not start')), 5000);
    let stderr = '';
    child.stderr.on('data', chunk => { stderr += chunk; });
    child.stdout.on('data', chunk => {
      if (String(chunk).includes('running at')) {
        clearTimeout(timer);
        resolve();
      }
    });
    child.once('exit', code => {
      clearTimeout(timer);
      reject(new Error(`server exited ${code}: ${stderr}`));
    });
  });
  return { port, child, base: `http://127.0.0.1:${port}` };
}

test('local workbench server refuses cross-origin calls and unsafe legacy file APIs', async (t) => {
  const { port, child, base } = await startServer();
  t.after(() => child.kill());
  const post = (path, body, headers = {}) => fetch(base + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body),
  });

  const crossOrigin = await post('/api/workbench/call', { tool: 'get_status' }, { Origin: 'https://attacker.example' });
  assert.equal(crossOrigin.status, 403);

  const missingType = await fetch(base + '/api/workbench/call', { method: 'POST', body: '{}' });
  assert.equal(missingType.status, 415);

  const unknown = await post('/api/workbench/call', { tool: 'run_shell' });
  assert.equal(unknown.status, 400);

  const valid = await post('/api/workbench/call', { tool: 'get_tasks' });
  assert.equal(valid.status, 200);
  assert.ok(Array.isArray((await valid.json()).rows));

  const save = await post('/api/workbench/save', { filePath: 'README.md', content: 'changed' });
  assert.equal(save.status, 403);
  const read = await fetch(`${base}/api/workbench/read?file=package.json`);
  assert.equal(read.status, 403);
  const list = await fetch(`${base}/api/workbench/list`);
  assert.equal(list.status, 403);
});

test('legacy HtmlWorkbenchService refuses cross-origin, default-off file APIs and path traversal', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agentos-wb-'));
  fs.writeFileSync(path.join(dir, 'ok.html'), '<p>ok</p>');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  const lockedPort = await freePort();
  const locked = new HtmlWorkbenchService({ port: lockedPort, workspaceDir: dir });
  const lockedUrl = await locked.start();
  try {
    const sameOrigin = await fetch(lockedUrl + '/api/workbench/list', { headers: { Origin: lockedUrl } });
    assert.equal(sameOrigin.status, 403);
  } finally {
    await locked.stop();
  }

  const port = await freePort();
  const service = new HtmlWorkbenchService({ port, workspaceDir: dir, allowFileApi: true });
  const url = await service.start();
  t.after(() => service.stop());

  const evil = await fetch(url + '/api/workbench/list', { headers: { Origin: 'https://attacker.example' } });
  assert.equal(evil.status, 403);
  const good = await fetch(url + '/api/workbench/read?file=ok.html', { headers: { Origin: url } });
  assert.equal(good.status, 200);
  const bad = await fetch(url + '/api/workbench/read?file=../outside.html', { headers: { Origin: url } });
  assert.equal(bad.status, 403);
});
