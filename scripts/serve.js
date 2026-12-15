import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const PORT = 3000;
const PUBLIC_DIR = path.join(process.cwd(), 'public');
const WORKSPACE_DIR = process.cwd();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml'
};

const server = http.createServer((req, res) => {
  // CORS configuration for interactive embedding
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);

  // API 1: Built-in HTML Workbench Save (alienzhou/html-workbench compatibility)
  if (req.method === 'POST' && url.pathname === '/api/workbench/save') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const { filePath, content } = JSON.parse(body);
        if (!filePath || typeof content !== 'string') {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Missing filePath or content' }));
          return;
        }

        const safePath = path.resolve(WORKSPACE_DIR, filePath);
        if (!safePath.startsWith(WORKSPACE_DIR)) {
          res.writeHead(403, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Forbidden: Path outside workspace' }));
          return;
        }

        fs.writeFileSync(safePath, content, 'utf8');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, savedPath: safePath, timestamp: Date.now() }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // API 2: Built-in HTML Workbench Read file content
  if (req.method === 'GET' && url.pathname === '/api/workbench/read') {
    const targetFile = url.searchParams.get('file');
    if (!targetFile) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Missing file parameter' }));
      return;
    }

    const safePath = path.resolve(WORKSPACE_DIR, targetFile);
    if (!fs.existsSync(safePath)) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'File not found' }));
      return;
    }

    const htmlContent = fs.readFileSync(safePath, 'utf8');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(htmlContent);
    return;
  }

  // API 3: List workspace HTML artifacts
  if (req.method === 'GET' && url.pathname === '/api/workbench/list') {
    try {
      const htmlFiles = [];
      const scan = (dir) => {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
          if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') continue;
          const fullPath = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            scan(fullPath);
          } else if (entry.isFile() && (entry.name.endsWith('.html') || entry.name.endsWith('.htm'))) {
            htmlFiles.push(path.relative(WORKSPACE_DIR, fullPath).replace(/\\/g, '/'));
          }
        }
      };
      scan(WORKSPACE_DIR);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ files: htmlFiles }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // API 4: AgentOS Workbench tool bridge (read-only backend functions from .workbench/agentos/spec003/)
  if (req.method === 'POST' && url.pathname === '/api/workbench/call') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const { tool, args } = JSON.parse(body || '{}');
        const allowed = new Set(['get_status', 'get_stack', 'get_tasks', 'get_protocol']);
        if (!allowed.has(tool)) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Unknown tool: ' + tool }));
          return;
        }
        const backendPath = path.join(WORKSPACE_DIR, '.workbench', 'agentos', 'spec003', 'backend.js');
        const mod = await import(pathToFileURL(backendPath).href + '?t=' + Date.now());
        const result = await mod[tool](args || {});
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // Static File Serving
  let reqPath = url.pathname;
  if (reqPath === '/') reqPath = '/index.html';

  const filePath = path.join(PUBLIC_DIR, reqPath);
  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
    return;
  }

  const ext = path.extname(filePath);
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': contentType });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Execution & HTML Workbench running at http://127.0.0.1:${PORT}`);
});
