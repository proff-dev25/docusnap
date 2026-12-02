import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSettings } from './config.js';
import { generate, scanProject } from './engine.js';
import { assertProjectDir } from './fsutil.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const UI_DIST = resolve(__dirname, '../ui/dist');

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.pdf': 'application/pdf',
};

async function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as Record<string, unknown>;
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(body));
}

function sendText(res: ServerResponse, status: number, body: string, type = 'text/plain'): void {
  res.writeHead(status, { 'Content-Type': type, 'Access-Control-Allow-Origin': '*' });
  res.end(body);
}

function serveStatic(res: ServerResponse, urlPath: string): boolean {
  if (!existsSync(UI_DIST)) return false;
  let rel = urlPath === '/' ? '/index.html' : urlPath;
  rel = normalize(rel).replace(/^(\.\.[/\\])+/, '');
  const file = resolve(UI_DIST, `.${rel}`);
  if (file.startsWith(UI_DIST) && existsSync(file) && statSync(file).isFile()) {
    res.writeHead(200, { 'Content-Type': MIME[extname(file)] ?? 'application/octet-stream' });
    res.end(readFileSync(file));
    return true;
  }
  const fallback = join(UI_DIST, 'index.html');
  if (existsSync(fallback) && !urlPath.startsWith('/api')) {
    sendText(res, 200, readFileSync(fallback, 'utf8'), MIME['.html']!);
    return true;
  }
  return false;
}

function requireCwd(raw: unknown): string {
  if (typeof raw !== 'string' || !raw.trim()) {
    throw new Error(
      'Project path (cwd) is required. Paste an absolute folder path, e.g. /Users/you/code/my-api',
    );
  }
  return assertProjectDir(raw);
}

export async function startServer(options: {
  port?: number;
  cwd?: string;
}): Promise<{ port: number; url: string }> {
  // Default = process cwd (where you started the UI), NOT the demo fixture
  let activeCwd = resolve(options.cwd ?? process.cwd());
  try {
    activeCwd = assertProjectDir(activeCwd);
  } catch {
    activeCwd = process.cwd();
  }
  const port = options.port ?? Number(process.env.DOCUSNAP_UI_PORT || 4188);

  const server = createServer(async (req, res) => {
    const method = req.method ?? 'GET';
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);

    if (method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      });
      res.end();
      return;
    }

    try {
      if (url.pathname === '/api/health') {
        sendJson(res, 200, { ok: true, name: 'docusnap', cwd: activeCwd });
        return;
      }

      if (url.pathname === '/api/project' && method === 'POST') {
        const body = await readJson(req);
        activeCwd = requireCwd(body.cwd ?? body.root);
        const settings = loadSettings(activeCwd);
        const result = scanProject({ cwd: activeCwd, settings });
        sendJson(res, 200, {
          ok: true,
          cwd: activeCwd,
          ...result,
          settings,
        });
        return;
      }

      if (url.pathname === '/api/scan' && method === 'GET') {
        const cwd = requireCwd(url.searchParams.get('cwd'));
        activeCwd = cwd;
        const settings = loadSettings(cwd);
        const result = scanProject({ cwd, settings });
        sendJson(res, 200, { ...result, settings, cwd });
        return;
      }

      if (url.pathname === '/api/generate' && method === 'POST') {
        const body = await readJson(req);
        const cwd = requireCwd(body.cwd ?? body.root);
        activeCwd = cwd;
        const out = typeof body.out === 'string' ? body.out : undefined;
        const { result, markdown, outputPath } = generate({
          cwd,
          output: out,
        });
        sendJson(res, 200, {
          result: { ...result, settings: loadSettings(cwd) },
          markdown,
          outputPath,
          cwd,
        });
        return;
      }

      if (method === 'GET' && serveStatic(res, url.pathname)) return;

      sendJson(res, 404, { error: 'not found' });
    } catch (err) {
      sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
    }
  });

  await new Promise<void>((resolvePromise, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolvePromise());
  });

  return { port, url: `http://127.0.0.1:${port}` };
}
