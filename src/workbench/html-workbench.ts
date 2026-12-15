import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

export interface HtmlWorkbenchOptions {
  port?: number;
  workspaceDir?: string;
  allowFileApi?: boolean;
}

function isInside(root: string, target: string): boolean {
  const rel = path.relative(root, target);
  return rel !== '' && rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel);
}

function isLoopbackSameOrigin(req: http.IncomingMessage, port: number): boolean {
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = req.headers.host;
  if (!host) return false;
  try {
    const parsed = new URL(origin);
    return parsed.protocol === 'http:' && parsed.host === host
      && (parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost')
      && (host === `127.0.0.1:${port}` || host === `localhost:${port}`);
  } catch {
    return false;
  }
}

function sendJson(res: http.ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

/**
 * Legacy HTML Workbench service. Kept for compatibility; local-only, same-origin only,
 * with file APIs confined to workspaceDir. Not used by the default DSH plugin mount.
 */
export class HtmlWorkbenchService {
  private server: http.Server | null = null;
  private port: number;
  private workspaceDir: string;
  private allowFileApi: boolean;

  constructor(options: HtmlWorkbenchOptions = {}) {
    this.port = options.port || 3030;
    this.workspaceDir = path.resolve(options.workspaceDir || process.cwd());
    this.allowFileApi = options.allowFileApi ?? process.env.AGENTOS_WORKBENCH_FILES === '1';
  }

  public start(): Promise<string> {
    return new Promise((resolve, reject) => {
      this.server = http.createServer((req, res) => {
        if (!isLoopbackSameOrigin(req, this.port)) return sendJson(res, 403, { error: 'Forbidden origin' });

        const url = new URL(req.url || '/', `http://127.0.0.1:${this.port}`);

        const isFileRoute = url.pathname === '/api/workbench/save'
          || url.pathname === '/api/workbench/read' || url.pathname === '/api/workbench/list';
        if (isFileRoute && !this.allowFileApi) {
          return sendJson(res, 403, { error: 'Legacy workbench file API disabled; set allowFileApi or AGENTOS_WORKBENCH_FILES=1 to opt in' });
        }

        // API 1: Save updated HTML directly back to disk (GrapesJS / Visual Editor sync)
        if (req.method === 'POST' && url.pathname === '/api/workbench/save') {
          if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
            return sendJson(res, 415, { error: 'Content-Type application/json required' });
          }
          let body = '';
          let size = 0;
          let rejected = false;
          req.on('data', chunk => {
            if (rejected) return;
            size += chunk.length;
            if (size > 64 * 1024) {
              rejected = true;
              sendJson(res, 413, { error: 'Request body too large' });
              return;
            }
            body += chunk;
          });
          req.on('end', () => {
            if (rejected) return;
            try {
              const { filePath, content } = JSON.parse(body);
              if (!filePath || typeof content !== 'string') {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Missing filePath or content' }));
                return;
              }

              // Resolve safe absolute path inside workspace
              const safePath = path.resolve(this.workspaceDir, filePath);
              if (!isInside(this.workspaceDir, safePath)) {
                res.writeHead(403, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Forbidden: Path outside workspace' }));
                return;
              }

              fs.writeFileSync(safePath, content, 'utf8');
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ success: true, savedPath: safePath, timestamp: Date.now() }));
            } catch (err: any) {
              res.writeHead(500, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        // API 2: Read raw HTML content for editor
        if (req.method === 'GET' && url.pathname === '/api/workbench/read') {
          const targetFile = url.searchParams.get('file');
          if (!targetFile) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Missing file parameter' }));
            return;
          }

          const safePath = path.resolve(this.workspaceDir, targetFile);
          if (!isInside(this.workspaceDir, safePath)) {
            res.writeHead(403, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Forbidden: Path outside workspace' }));
            return;
          }
          if (!fs.existsSync(safePath) || !fs.statSync(safePath).isFile()) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'File not found' }));
            return;
          }

          const htmlContent = fs.readFileSync(safePath, 'utf8');
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(htmlContent);
          return;
        }

        // API 3: List available HTML artifacts in workspace
        if (req.method === 'GET' && url.pathname === '/api/workbench/list') {
          try {
            const htmlFiles: string[] = [];
            const scan = (dir: string) => {
              const entries = fs.readdirSync(dir, { withFileTypes: true });
              for (const entry of entries) {
                if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') continue;
                const fullPath = path.join(dir, entry.name);
                if (entry.isDirectory()) {
                  scan(fullPath);
                } else if (entry.isFile() && (entry.name.endsWith('.html') || entry.name.endsWith('.htm'))) {
                  htmlFiles.push(path.relative(this.workspaceDir, fullPath).replace(/\\/g, '/'));
                }
              }
            };
            scan(this.workspaceDir);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ files: htmlFiles }));
          } catch (err: any) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
          }
          return;
        }

        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('HTML Workbench API - 404');
      });

      this.server.listen(this.port, '127.0.0.1', () => {
        const url = `http://127.0.0.1:${this.port}`;
        resolve(url);
      });

      this.server.on('error', (err) => {
        reject(err);
      });
    });
  }

  public stop(): Promise<void> {
    return new Promise((resolve) => {
      if (this.server) {
        this.server.close(() => resolve());
      } else {
        resolve();
      }
    });
  }
}
