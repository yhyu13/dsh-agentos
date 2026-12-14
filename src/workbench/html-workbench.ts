import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

export interface HtmlWorkbenchOptions {
  port?: number;
  workspaceDir?: string;
}

/**
 * Built-in HTML Workbench Service (alienzhou/html-workbench compatible)
 * Provides local visual editing, dynamic live-reload, and direct disk persistence for generated HTML pages.
 */
export class HtmlWorkbenchService {
  private server: http.Server | null = null;
  private port: number;
  private workspaceDir: string;

  constructor(options: HtmlWorkbenchOptions = {}) {
    this.port = options.port || 3030;
    this.workspaceDir = options.workspaceDir || process.cwd();
  }

  public start(): Promise<string> {
    return new Promise((resolve, reject) => {
      this.server = http.createServer((req, res) => {
        // CORS headers for embedded iframe usage
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

        if (req.method === 'OPTIONS') {
          res.writeHead(204);
          res.end();
          return;
        }

        const url = new URL(req.url || '/', `http://127.0.0.1:${this.port}`);

        // API 1: Save updated HTML directly back to disk (GrapesJS / Visual Editor sync)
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

              // Resolve safe absolute path inside workspace
              const safePath = path.resolve(this.workspaceDir, filePath);
              if (!safePath.startsWith(path.resolve(this.workspaceDir))) {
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
