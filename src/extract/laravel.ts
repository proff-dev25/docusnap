import { readFileSync } from 'node:fs';
import { basename, relative } from 'node:path';
import type { ApiRoute, HttpMethod } from '../types.js';
import { groupFromPath, joinPaths, pathParams } from './paths.js';

const METHODS = new Set(['get', 'post', 'put', 'patch', 'delete', 'options', 'any', 'match']);

function toMethod(name: string): HttpMethod {
  const m = name.toLowerCase();
  if (m === 'any' || m === 'match') return 'ALL';
  return m.toUpperCase() as HttpMethod;
}

/** Convert Laravel `{user}` / `{user?}` to `:user`. */
export function laravelPathToExpress(path: string): string {
  return path
    .replace(/\{(\w+)\?\}/g, ':$1')
    .replace(/\{(\w+)\}/g, ':$1')
    .replace(/\/+/g, '/')
    .replace(/\/$/, '') || '/';
}

export function extractLaravelFromSource(source: string, rel: string): ApiRoute[] {
  const routes: ApiRoute[] = [];
  const prefixes: string[] = [''];

  // Track Route::prefix('api')->group(function () { ... }) shallowly via stack of last prefixes
  const prefixPush = /Route::prefix\(\s*['"]([^'"]+)['"]\s*\)/g;
  let pm: RegExpExecArray | null;
  const foundPrefixes: string[] = [];
  while ((pm = prefixPush.exec(source))) {
    foundPrefixes.push(pm[1]!);
  }
  // Also Route::group(['prefix' => 'api'], ...)
  const groupPrefix = /['"]prefix['"]\s*=>\s*['"]([^'"]+)['"]/g;
  while ((pm = groupPrefix.exec(source))) {
    foundPrefixes.push(pm[1]!);
  }
  if (foundPrefixes.length) {
    // Use longest / last common api-style prefix if present
    const api = foundPrefixes.find((p) => p === 'api' || p.startsWith('api/')) || foundPrefixes[0];
    if (api) prefixes[0] = api.startsWith('/') ? api : `/${api}`;
  }

  const routeRe =
    /Route::(get|post|put|patch|delete|options|any)\(\s*['"]([^'"]+)['"]\s*,\s*([^)]+)\)/gi;
  let m: RegExpExecArray | null;
  while ((m = routeRe.exec(source))) {
    const method = toMethod(m[1]!);
    const rawPath = m[2]!;
    const handler = m[3]!.trim().replace(/[\[\]'"]/g, '');
    const line = source.slice(0, m.index).split(/\r?\n/).length;
    const full = laravelPathToExpress(joinPaths(prefixes[0] || '', rawPath.startsWith('/') ? rawPath : `/${rawPath}`));
    const mw: string[] = [];
    // Look back a short distance for ->middleware(
    const before = source.slice(Math.max(0, m.index - 200), m.index);
    const mwMatch = /->middleware\(\s*\[?['"]([^'"\]]+)/.exec(before);
    if (mwMatch) mw.push(mwMatch[1]!);

    routes.push({
      method,
      path: full,
      group: groupFromPath(full),
      summary: undefined,
      handlerName: handler.slice(0, 80),
      sourceFile: rel,
      sourceLine: line,
      params: pathParams(full),
      middleware: mw,
      framework: 'laravel',
    });
  }

  // Route::match(['get','post'], '/path', ...)
  const matchRe =
    /Route::match\(\s*\[([^\]]+)\]\s*,\s*['"]([^'"]+)['"]\s*,\s*([^)]+)\)/gi;
  while ((m = matchRe.exec(source))) {
    const methods = m[1]!.split(',').map((s) => s.replace(/['"\s]/g, '').toLowerCase());
    const rawPath = m[2]!;
    const handler = m[3]!.trim();
    const line = source.slice(0, m.index).split(/\r?\n/).length;
    const full = laravelPathToExpress(joinPaths(prefixes[0] || '', rawPath.startsWith('/') ? rawPath : `/${rawPath}`));
    for (const meth of methods) {
      if (!METHODS.has(meth) && meth !== 'get' && meth !== 'post') continue;
      routes.push({
        method: toMethod(meth === 'any' ? 'any' : meth),
        path: full,
        group: groupFromPath(full),
        handlerName: handler.slice(0, 80),
        sourceFile: rel,
        sourceLine: line,
        params: pathParams(full),
        middleware: [],
        framework: 'laravel',
      });
    }
  }

  // Resource routes (expand basic REST)
  const resourceRe = /Route::(?:api)?resource\(\s*['"]([^'"]+)['"]/gi;
  while ((m = resourceRe.exec(source))) {
    const name = m[1]!;
    const base = laravelPathToExpress(joinPaths(prefixes[0] || '', `/${name}`));
    const line = source.slice(0, m.index).split(/\r?\n/).length;
    const rest: Array<[HttpMethod, string]> = [
      ['GET', base],
      ['POST', base],
      ['GET', `${base}/:id`],
      ['PUT', `${base}/:id`],
      ['PATCH', `${base}/:id`],
      ['DELETE', `${base}/:id`],
    ];
    for (const [method, path] of rest) {
      routes.push({
        method,
        path,
        group: groupFromPath(path),
        summary: `Laravel resource \`${name}\``,
        sourceFile: rel,
        sourceLine: line,
        params: pathParams(path),
        middleware: [],
        framework: 'laravel',
      });
    }
  }

  return routes;
}

export function extractLaravelRoutes(
  files: string[],
  root: string,
): { routes: ApiRoute[]; warnings: string[] } {
  const warnings: string[] = [];
  const routes: ApiRoute[] = [];
  const seen = new Set<string>();

  for (const file of files) {
    const rel = relative(root, file).replace(/\\/g, '/') || basename(file);
    if (!/\.php$/i.test(rel)) continue;
    if (!/(?:^|\/)routes\//i.test(rel) && !/Route::/.test(readSafe(file))) continue;
    let source: string;
    try {
      source = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    if (!/Route::/.test(source)) continue;
    for (const route of extractLaravelFromSource(source, rel)) {
      const key = `${route.method} ${route.path} ${route.sourceFile}:${route.sourceLine}`;
      if (seen.has(key)) continue;
      seen.add(key);
      routes.push(route);
    }
  }

  routes.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
  return { routes, warnings };
}

function readSafe(file: string): string {
  try {
    return readFileSync(file, 'utf8').slice(0, 4000);
  } catch {
    return '';
  }
}
