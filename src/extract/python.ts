import { readFileSync } from 'node:fs';
import { basename, relative } from 'node:path';
import type { ApiRoute, HttpMethod } from '../types.js';
import { groupFromPath, pathParams } from './paths.js';

function toMethod(name: string): HttpMethod {
  return name.toUpperCase() as HttpMethod;
}

/** FastAPI: @app.get("/x") / @router.post("/y") */
export function extractFastApiFromSource(source: string, rel: string): ApiRoute[] {
  const routes: ApiRoute[] = [];
  // Best-effort: first APIRouter(..., prefix="/api")
  const prefixMatch =
    /APIRouter\s*\([^)]*prefix\s*=\s*['"]([^'"]+)['"]/i.exec(source) ||
    /(?:router|api_router)\s*=\s*APIRouter\s*\([^)]*prefix\s*=\s*['"]([^'"]+)['"]/i.exec(source);
  const routerPrefix = prefixMatch?.[1]
    ? prefixMatch[1].startsWith('/')
      ? prefixMatch[1]
      : `/${prefixMatch[1]}`
    : '';

  const re =
    /@(app|router|api_router)\.(get|post|put|patch|delete|options|head)\(\s*['"]([^'"]+)['"]/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(source))) {
    const target = m[1]!.toLowerCase();
    const method = toMethod(m[2]!);
    let path = m[3]!;
    // FastAPI uses {id} — normalize to :id
    path = path.replace(/\{(\w+)\}/g, ':$1');
    if (!path.startsWith('/')) path = `/${path}`;
    if (target !== 'app' && routerPrefix && !path.startsWith(routerPrefix)) {
      path = `${routerPrefix.replace(/\/$/, '')}${path}`;
    }
    const line = source.slice(0, m.index).split(/\r?\n/).length;
    const after = source.slice(m.index, m.index + 400);
    const fn = /(?:async\s+)?def\s+([A-Za-z_][\w]*)/.exec(after);
    routes.push({
      method,
      path,
      group: groupFromPath(path),
      handlerName: fn?.[1],
      sourceFile: rel,
      sourceLine: line,
      params: pathParams(path),
      middleware: [],
      framework: 'fastapi',
    });
  }
  return routes;
}

/** Django urls.py: path('x/', view) / re_path / path('x/<int:id>/', ...) */
export function extractDjangoFromSource(source: string, rel: string): ApiRoute[] {
  const routes: ApiRoute[] = [];
  const re = /\b(?:path|re_path)\(\s*['"]([^'"]+)['"]\s*,\s*([^,)]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(source))) {
    let raw = m[1]!;
    // Skip include() only patterns without a view tip — still record path
    const handler = m[2]!.trim();
    if (/include\s*\(/.test(handler) && !raw) continue;
    // Convert Django converters <int:pk> → :pk
    let path = '/' + raw.replace(/^\^/, '').replace(/\$$/, '');
    path = path.replace(/<(?:(?:int|str|slug|uuid|path):)?(\w+)>/g, ':$1');
    path = path.replace(/\/+/g, '/').replace(/\/$/, '') || '/';
    if (path === '/') {
      // keep
    }
    const line = source.slice(0, m.index).split(/\r?\n/).length;
    // Django urlpatterns are usually GET/ALL for views; mark ALL unless DRF viewset hints
    const method: HttpMethod = /ViewSet|APIView|@api_view/i.test(source) ? 'ALL' : 'GET';
    routes.push({
      method,
      path,
      group: groupFromPath(path),
      handlerName: handler.replace(/['"]/g, '').slice(0, 80),
      sourceFile: rel,
      sourceLine: line,
      params: pathParams(path),
      middleware: [],
      framework: 'django',
      summary: `Django URL → ${handler.slice(0, 60)}`,
    });
  }

  // DRF @api_view(['GET','POST'])
  const apiView = /@api_view\(\s*\[([^\]]+)\]\s*\)/g;
  while ((m = apiView.exec(source))) {
    const methods = m[1]!.split(',').map((s) => s.replace(/['"\s]/g, '').toUpperCase());
    const after = source.slice(m.index, m.index + 500);
    const fn = /def\s+([A-Za-z_][\w]*)/.exec(after);
    const line = source.slice(0, m.index).split(/\r?\n/).length;
    for (const meth of methods) {
      if (!['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'].includes(meth)) continue;
      routes.push({
        method: meth as HttpMethod,
        path: `/${fn?.[1] || 'api'}`,
        group: 'api',
        handlerName: fn?.[1],
        sourceFile: rel,
        sourceLine: line,
        params: [],
        middleware: [],
        framework: 'django',
        summary: 'Django REST framework @api_view (path from urls.py if present)',
      });
    }
  }

  return routes;
}

export function extractPythonRoutes(
  files: string[],
  root: string,
): { routes: ApiRoute[]; warnings: string[] } {
  const warnings: string[] = [];
  const routes: ApiRoute[] = [];
  const seen = new Set<string>();

  for (const file of files) {
    const rel = relative(root, file).replace(/\\/g, '/') || basename(file);
    if (!/\.py$/i.test(rel)) continue;
    let source: string;
    try {
      source = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    const list = [
      ...extractFastApiFromSource(source, rel),
      ...extractDjangoFromSource(source, rel),
    ];
    for (const route of list) {
      const key = `${route.method} ${route.path} ${route.sourceFile}:${route.sourceLine}`;
      if (seen.has(key)) continue;
      seen.add(key);
      routes.push(route);
    }
  }

  routes.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
  return { routes, warnings };
}
