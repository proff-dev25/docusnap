import { readFileSync } from 'node:fs';
import { basename, relative } from 'node:path';
import type { ApiRoute, HttpMethod } from '../types.js';
import { groupFromPath, joinPaths, pathParams } from './paths.js';

const METHOD_DECORATORS = new Set([
  'Get',
  'Post',
  'Put',
  'Patch',
  'Delete',
  'Options',
  'Head',
  'All',
]);

function toHttp(name: string): HttpMethod {
  return name.toUpperCase() as HttpMethod;
}

function stripQuotes(s: string): string {
  return s.replace(/^['"`]/, '').replace(/['"`]$/, '');
}

function normalizeSeg(path: string): string {
  const p = path.trim();
  if (!p || p === '/') return '';
  return p.startsWith('/') ? p : `/${p}`;
}

/** NestJS `@Controller` + `@Get/@Post/...` handlers. */
export function isNestControllerFile(relPath: string, source: string): boolean {
  if (!/@Controller\s*\(/.test(source)) return false;
  return (
    /controller\.(ts|js|tsx|jsx)$/i.test(relPath) ||
    /@Get\s*\(|@Post\s*\(|@Put\s*\(|@Patch\s*\(|@Delete\s*\(/.test(source)
  );
}

export function extractNestFromSource(
  source: string,
  rel: string,
): ApiRoute[] {
  const routes: ApiRoute[] = [];

  // @Controller('users') or @Controller({ path: 'users' })
  const ctrlMatch =
    /@Controller\s*\(\s*(?:\{\s*path\s*:\s*)?['"`]([^'"`]+)['"`]/.exec(source) ||
    /@Controller\s*\(\s*\)/.exec(source);
  const base = ctrlMatch && '1' in ctrlMatch && ctrlMatch[1] ? normalizeSeg(ctrlMatch[1]) : '';

  const decoRe =
    /@(Get|Post|Put|Patch|Delete|Options|Head|All)\s*\(\s*(?:['"`]([^'"`]*)['"`])?\s*\)/g;
  let m: RegExpExecArray | null;
  while ((m = decoRe.exec(source))) {
    const methodName = m[1]!;
    if (!METHOD_DECORATORS.has(methodName)) continue;
    const child = m[2] != null ? normalizeSeg(stripQuotes(m[2])) : '';
    const fullPath = joinPaths(base, child || '/');
    const line = source.slice(0, m.index).split(/\r?\n/).length;

    // Try to grab a nearby JSDoc above the decorator
    const before = source.slice(Math.max(0, m.index - 400), m.index);
    const doc = /\/\*\*([\s\S]*?)\*\/\s*$/.exec(before);
    const summary = doc
      ? doc[1]!
          .replace(/^\s*\*\s?/gm, '')
          .trim()
          .split(/\r?\n/)
          .map((l) => l.trim())
          .find((l) => l && !l.startsWith('@'))
      : undefined;

    routes.push({
      method: toHttp(methodName),
      path: fullPath,
      group: groupFromPath(fullPath),
      summary,
      description: summary,
      handlerName: methodName,
      sourceFile: rel,
      sourceLine: line,
      params: pathParams(fullPath.replace(/:(\w+)/g, ':$1')),
      middleware: [],
    });
  }

  // Nest uses :id in paths already from decorators like @Get(':id')
  // Also convert :id style — Nest uses same as Express
  return routes.map((r) => ({
    ...r,
    path: r.path.replace(/:([A-Za-z_][\w]*)/g, ':$1'),
    params: pathParams(r.path),
  }));
}

export function extractNestRoutes(
  files: string[],
  root: string,
): { routes: ApiRoute[]; warnings: string[] } {
  const warnings: string[] = [];
  const routes: ApiRoute[] = [];
  const seen = new Set<string>();

  for (const file of files) {
    const rel = relative(root, file).replace(/\\/g, '/') || basename(file);
    let source: string;
    try {
      source = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    if (!isNestControllerFile(rel, source)) continue;

    for (const route of extractNestFromSource(source, rel)) {
      const key = `${route.method} ${route.path} ${route.sourceFile}:${route.sourceLine}`;
      if (seen.has(key)) continue;
      seen.add(key);
      routes.push(route);
    }
  }

  routes.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
  return { routes, warnings };
}
