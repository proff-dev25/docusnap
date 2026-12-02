import { readFileSync } from 'node:fs';
import { basename, relative } from 'node:path';
import type { ApiCallLink, FrontendPage } from '../types.js';

const URL_RE =
  /(?:fetch|axios\.(?:get|post|put|patch|delete)|axios)\(\s*[`'"]([^`'"]+)[`'"]/gi;
const FETCH_TEMPLATE =
  /(?:fetch|axios\.(?:get|post|put|patch|delete))\(\s*`([^`]+)`/gi;

/** Infer page → API edges from fetch/axios string literals. */
export function extractCallGraph(
  files: string[],
  root: string,
  pages: FrontendPage[],
): ApiCallLink[] {
  const pageByFile = new Map(pages.map((p) => [p.sourceFile, p.path]));
  const links: ApiCallLink[] = [];
  const seen = new Set<string>();

  for (const file of files) {
    const rel = relative(root, file).replace(/\\/g, '/') || basename(file);
    if (!/\.(tsx|ts|jsx|js)$/i.test(rel)) continue;
    let source: string;
    try {
      source = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    const fromPage = pageByFile.get(rel) || guessPageFromFile(rel);
    const add = (rawUrl: string, index: number, method?: string) => {
      const path = normalizeApiPath(rawUrl);
      if (!path) return;
      const key = `${fromPage}→${method || ''} ${path} @${rel}`;
      if (seen.has(key)) return;
      seen.add(key);
      links.push({
        fromPage,
        toPath: path,
        method,
        sourceFile: rel,
        sourceLine: source.slice(0, index).split(/\r?\n/).length,
      });
    };

    let m: RegExpExecArray | null;
    const re = new RegExp(URL_RE.source, 'gi');
    while ((m = re.exec(source))) {
      const method = /axios\.(get|post|put|patch|delete)/i.exec(m[0] || '')?.[1]?.toUpperCase();
      add(m[1]!, m.index, method);
    }
    const re2 = new RegExp(FETCH_TEMPLATE.source, 'gi');
    while ((m = re2.exec(source))) {
      add(m[1]!, m.index);
    }
  }

  return links.sort((a, b) => a.fromPage.localeCompare(b.fromPage) || a.toPath.localeCompare(b.toPath));
}

function normalizeApiPath(raw: string): string | null {
  let u = raw.trim();
  if (!u || u.includes('${') && !u.includes('/api')) {
    // template with vars — keep if looks like api
    u = u.replace(/\$\{[^}]+\}/g, ':param');
  }
  if (u.startsWith('http://') || u.startsWith('https://')) {
    try {
      u = new URL(u).pathname;
    } catch {
      return null;
    }
  }
  if (!u.startsWith('/')) return null;
  // Prefer API-looking paths; still keep /graphql etc.
  if (
    u.startsWith('/api') ||
    u.startsWith('/v1') ||
    u.startsWith('/v2') ||
    u.startsWith('/graphql') ||
    u.startsWith('/auth') ||
    u.startsWith('/mock')
  ) {
    return u.split('?')[0] || u;
  }
  // Ignore asset-like
  if (/\.(png|jpg|svg|css|js)$/i.test(u)) return null;
  return u.split('?')[0] || null;
}

function guessPageFromFile(rel: string): string {
  const app = /(?:^|\/)app\/(.+)\/page\./i.exec(rel);
  if (app) return '/' + app[1]!.split('/').filter((s) => !/^\(.*\)$/.test(s)).join('/');
  return rel;
}
