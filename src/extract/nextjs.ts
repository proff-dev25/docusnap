import { readFileSync } from 'node:fs';
import { basename, relative } from 'node:path';
import type { ApiRoute, HttpMethod } from '../types.js';
import { groupFromPath, pathParams } from './paths.js';

const HTTP_METHODS = new Set([
  'GET',
  'POST',
  'PUT',
  'PATCH',
  'DELETE',
  'OPTIONS',
  'HEAD',
]);

/** True for App Router `route.ts` / Pages Router `pages/api/*`. */
export function isNextRouteFile(relPath: string): boolean {
  const n = relPath.replace(/\\/g, '/');
  if (/(?:^|\/)app\/.+\/route\.(ts|tsx|js|jsx)$/i.test(n)) return true;
  if (/(?:^|\/)pages\/api\/.+\.(ts|tsx|js|jsx)$/i.test(n)) return true;
  return false;
}

/**
 * Map a source file path to its URL path.
 * - `src/app/api/users/[id]/route.ts` → `/api/users/:id`
 * - `pages/api/hello.ts` → `/api/hello`
 */
export function fileToNextPath(relPath: string): string | null {
  const n = relPath.replace(/\\/g, '/');

  const app = /(?:^|\/)app\/(.+)\/route\.(?:ts|tsx|js|jsx)$/i.exec(n);
  if (app) {
    const url = segmentsToUrl(app[1]!);
    return url.startsWith('/') ? url : `/${url}`;
  }

  const pages = /(?:^|\/)pages\/api\/(.+)\.(?:ts|tsx|js|jsx)$/i.exec(n);
  if (pages) {
    let rest = pages[1]!;
    if (rest === 'index' || rest.endsWith('/index')) {
      rest = rest.replace(/\/?index$/, '');
    }
    const url = segmentsToUrl(rest);
    return `/api${url ? `/${url}` : ''}`;
  }

  return null;
}

function segmentsToUrl(raw: string): string {
  return raw
    .split('/')
    .filter(Boolean)
    .flatMap((seg) => {
      // Route groups `(dashboard)` and parallel `@modal` are not in the URL
      if (/^\(.*\)$/.test(seg)) return [];
      if (seg.startsWith('@')) return [];
      if (/^\[\.\.\.(.+)\]$/.test(seg)) {
        return [`*${seg.slice(4, -1)}`];
      }
      if (/^\[\[\.\.\.(.+)\]\]$/.test(seg)) {
        return [`*${seg.slice(5, -2)}?`];
      }
      if (/^\[(.+)\]$/.test(seg)) {
        return [`:${seg.slice(1, -1)}`];
      }
      return [seg];
    })
    .join('/');
}

interface MethodHit {
  method: HttpMethod;
  line: number;
  summary?: string;
}

function summaryBefore(source: string, index: number): string | undefined {
  const before = source.slice(0, index);
  const block = /\/\*\*([\s\S]*?)\*\/\s*$/.exec(before);
  const raw = block
    ? block[1]!
        .replace(/^\s*\*\s?/gm, '')
        .trim()
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith('@'))
        .filter((l) => !/^[─\-_=*]{3,}/.test(l))
        .filter((l) => !/^(GET|POST|PUT|PATCH|DELETE)\s*[─\-]*$/i.test(l))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
    : /(?:^|\n)\s*\/\/\s*(.+)\s*$/.exec(before)?.[1]?.trim();
  if (!raw) return undefined;
  if (/^[─\-_=*\s]+$/.test(raw)) return undefined;
  if (/^(GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD)$/i.test(raw)) return undefined;
  return raw;
}

/** Detect exported Next.js route handlers (GET/POST/…). */
export function extractMethodsFromSource(source: string): MethodHit[] {
  const hits: MethodHit[] = [];
  const seen = new Set<string>();

  const push = (method: string, index: number) => {
    const m = method.toUpperCase();
    if (!HTTP_METHODS.has(m) || seen.has(m)) return;
    seen.add(m);
    hits.push({
      method: m as HttpMethod,
      line: source.slice(0, index).split(/\r?\n/).length,
      summary: summaryBefore(source, index),
    });
  };

  const patterns = [
    /\bexport\s+async\s+function\s+(GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD)\b/g,
    /\bexport\s+function\s+(GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD)\b/g,
    /\bexport\s+const\s+(GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD)\s*=/g,
  ];

  for (const re of patterns) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(source))) {
      push(m[1]!, m.index);
    }
  }

  // NextAuth style: export const { GET, POST } = handlers
  const destructure = /\bexport\s+const\s*\{([^}]+)\}\s*=/g;
  let dm: RegExpExecArray | null;
  while ((dm = destructure.exec(source))) {
    for (const part of dm[1]!.split(',')) {
      const id = part.trim().split(/\s+as\s+/i).pop()?.trim();
      if (id && HTTP_METHODS.has(id.toUpperCase())) push(id, dm.index);
    }
  }

  // export { GET, POST } or export { GET as GET }
  const named = /\bexport\s*\{([^}]+)\}/g;
  let nm: RegExpExecArray | null;
  while ((nm = named.exec(source))) {
    const parts = nm[1]!.split(',');
    for (const part of parts) {
      const id = part.trim().split(/\s+as\s+/i).pop()?.trim();
      if (id && HTTP_METHODS.has(id.toUpperCase())) push(id, nm.index);
    }
  }

  return hits.sort((a, b) => a.line - b.line || a.method.localeCompare(b.method));
}

export function extractNextRoutes(
  files: string[],
  root: string,
): { routes: ApiRoute[]; warnings: string[] } {
  const warnings: string[] = [];
  const routes: ApiRoute[] = [];
  const seen = new Set<string>();

  for (const file of files) {
    const rel =
      relative(root, file).replace(/\\/g, '/') || basename(file);
    if (!isNextRouteFile(rel)) continue;

    const urlPath = fileToNextPath(rel);
    if (!urlPath) {
      warnings.push(`Could not map Next route path for ${rel}`);
      continue;
    }

    let source: string;
    try {
      source = readFileSync(file, 'utf8');
    } catch (err) {
      warnings.push(`skip ${rel}: ${err instanceof Error ? err.message : String(err)}`);
      continue;
    }

    let methods = extractMethodsFromSource(source);
    // Pages Router often uses `export default function handler`
    if (
      !methods.length &&
      /(?:^|\/)pages\/api\//.test(rel) &&
      /\bexport\s+default\b/.test(source)
    ) {
      methods = [
        {
          method: 'ALL' as HttpMethod,
          line: 1,
          summary: 'Pages API default handler',
        },
      ];
    }
    if (!methods.length) {
      if (warnings.filter((w) => w.startsWith('No exported')).length < 8) {
        warnings.push(`No exported GET/POST/… handlers in ${rel}`);
      }
      continue;
    }

    for (const hit of methods) {
      const key = `${hit.method} ${urlPath} ${rel}`;
      if (seen.has(key)) continue;
      seen.add(key);
      routes.push({
        method: hit.method,
        path: urlPath,
        group: groupFromPath(urlPath),
        summary: hit.summary,
        description: hit.summary,
        handlerName: hit.method,
        sourceFile: rel,
        sourceLine: hit.line,
        params: pathParams(urlPath),
        middleware: [],
      });
    }
  }

  routes.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
  return { routes, warnings };
}
