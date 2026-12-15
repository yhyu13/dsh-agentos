import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const PORT = Number(process.env.PORT ?? 3000);
if (!Number.isSafeInteger(PORT) || PORT < 0 || PORT > 65535) throw new Error('Invalid PORT');
const WORKSPACE_DIR = path.resolve(process.cwd());
const PUBLIC_DIR = path.resolve(WORKSPACE_DIR, 'public');
const LEGACY_FILE_API = process.env.AGENTOS_WORKBENCH_FILES === '1';
const MAX_BODY_BYTES = 64 * 1024;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml'
};

function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(payload));
}

function isInside(root, target) {
  const rel = path.relative(root, target);
  return rel !== '' && rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel);
}

// Browser requests from another origin carry Origin and must be refused. A missing Origin is allowed
// for local CLI/tests; those callers can already read and write the local workspace directly.
function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  if (!req.headers.host) return false;
  try {
    const parsed = new URL(origin);
    return parsed.protocol === 'http:' && parsed.host === req.headers.host
      && (parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost');
  } catch {
    return false;
  }
}

function readJson(req, res, handler) {
  if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
    sendJson(res, 415, { error: 'Content-Type application/json required' });
    return;
  }
  let size = 0;
  const chunks = [];
  let overflow = false;
  req.on('data', chunk => {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      overflow = true;
      return;
    }
    chunks.push(chunk);
  });
  req.on('end', () => {
    if (overflow) return sendJson(res, 413, { error: 'Request body too large' });
    try {
      handler(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON body' });
    }
  });
  req.on('error', () => {
    if (!res.writableEnded) sendJson(res, 400, { error: 'Request stream failed' });
  });
}

const server = http.createServer((req, res) => {
  if (!sameOrigin(req)) return sendJson(res, 403, { error: 'Forbidden origin' });

  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);

  // The legacy file APIs write/read arbitrary workspace paths. They are local opt-in only.
  if (!LEGACY_FILE_API && (url.pathname === '/api/workbench/save'
    || url.pathname === '/api/workbench/read' || url.pathname === '/api/workbench/list')) {
    return sendJson(res, 403, { error: 'Legacy workbench file API disabled; set AGENTOS_WORKBENCH_FILES=1 to opt in' });
  }

  // API 1: Built-in HTML Workbench Save (legacy, opt-in only)
  if (req.method === 'POST' && url.pathname === '/api/workbench/save') {
    return readJson(req, res, ({ filePath, content }) => {
      if (typeof filePath !== 'string' || !filePath || typeof content !== 'string') {
        return sendJson(res, 400, { error: 'Missing filePath or content' });
      }
      const safePath = path.resolve(WORKSPACE_DIR, filePath);
      if (!isInside(WORKSPACE_DIR, safePath)) {
        return sendJson(res, 403, { error: 'Forbidden: Path outside workspace' });
      }
      fs.writeFileSync(safePath, content, 'utf8');
      return sendJson(res, 200, { success: true, savedPath: safePath, timestamp: Date.now() });
    });
  }

  // API 2: Built-in HTML Workbench Read file content (legacy, opt-in only)
  if (req.method === 'GET' && url.pathname === '/api/workbench/read') {
    const targetFile = url.searchParams.get('file');
    if (!targetFile) return sendJson(res, 400, { error: 'Missing file parameter' });
    const safePath = path.resolve(WORKSPACE_DIR, targetFile);
    if (!isInside(WORKSPACE_DIR, safePath)) return sendJson(res, 403, { error: 'Forbidden: Path outside workspace' });
    try {
      if (!fs.statSync(safePath).isFile()) return sendJson(res, 404, { error: 'File not found' });
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(fs.readFileSync(safePath, 'utf8'));
    } catch {
      sendJson(res, 404, { error: 'File not found' });
    }
    return;
  }

  // API 3: List workspace HTML artifacts (legacy, opt-in only)
  if (req.method === 'GET' && url.pathname === '/api/workbench/list') {
    const htmlFiles = [];
    const scan = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') continue;
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) scan(fullPath);
        else if (entry.isFile() && (entry.name.endsWith('.html') || entry.name.endsWith('.htm'))) {
          htmlFiles.push(path.relative(WORKSPACE_DIR, fullPath).replace(/\\/g, '/'));
        }
      }
    };
    scan(WORKSPACE_DIR);
    return sendJson(res, 200, { files: htmlFiles });
  }

  // API 4: AgentOS Workbench tool bridge (read-only, fixed allowlist)
  if (req.method === 'POST' && url.pathname === '/api/workbench/call') {
    return readJson(req, res, async ({ tool, args }) => {
      const allowed = new Set(['get_status', 'get_stack', 'get_tasks', 'get_protocol']);
      if (!allowed.has(tool)) return sendJson(res, 400, { error: 'Unknown tool: ' + String(tool) });
      try {
        const backendPath = path.join(WORKSPACE_DIR, '.workbench', 'agentos', 'spec003', 'backend.js');
        const mod = await import(pathToFileURL(backendPath).href + '?t=' + Date.now());
        const result = await mod[tool](args || {});
        return sendJson(res, 200, result);
      } catch (err) {
        return sendJson(res, 500, { error: err.message });
      }
    });
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  // Static files are confined to public/.
  let reqPath = url.pathname;
  if (reqPath === '/') reqPath = '/index.html';
  let decoded;
  try {
    decoded = decodeURIComponent(reqPath);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    return res.end('400 Bad Request');
  }
  const filePath = path.resolve(PUBLIC_DIR, '.' + decoded);
  if (!isInside(PUBLIC_DIR, filePath)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('403 Forbidden');
  }
  let stat;
  try {
    stat = fs.statSync(filePath);
  } catch {
    stat = undefined;
  }
  if (!stat?.isFile()) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('404 Not Found');
  }
  res.writeHead(200, { 'Content-Type': MIME_TYPES[path.extname(filePath)] || 'application/octet-stream' });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : PORT;
  console.log(`Execution & HTML Workbench running at http://127.0.0.1:${port}`);
});
