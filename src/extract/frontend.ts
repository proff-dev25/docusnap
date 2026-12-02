import { readFileSync } from 'node:fs';
import { basename, relative } from 'node:path';
import type { FrontendComponent, FrontendPage } from '../types.js';
import { groupFromPath, pathParams } from './paths.js';

/** Next.js / React page files (not API route handlers). */
export function isFrontendPageFile(relPath: string): boolean {
  const n = relPath.replace(/\\/g, '/');
  // App Router UI pages only (never route.ts handlers)
  if (/(?:^|\/)app\//i.test(n)) {
    return /\/page\.(tsx|jsx|ts|js)$/i.test(n);
  }
  // Pages Router — require top-level `pages/` (not `…/admin/pages/…` under app)
  if (/(?:^|\/)pages\/api\//i.test(n)) return false;
  if (/(?:^|\/)pages\/.+\.(tsx|jsx|ts|js)$/i.test(n)) {
    const base = basename(n).toLowerCase();
    if (base === '_app.tsx' || base === '_app.js' || base === '_document.tsx' || base === '_document.js') {
      return false;
    }
    if (base.startsWith('_')) return false;
    return true;
  }
  return false;
}

export function isComponentFile(relPath: string): boolean {
  const n = relPath.replace(/\\/g, '/');
  if (!/\.(tsx|jsx)$/i.test(n)) return false;
  if (isFrontendPageFile(n)) return false;
  if (/(?:^|\/)app\/.+\/route\.(ts|tsx|js|jsx)$/i.test(n)) return false;
  if (/(?:^|\/)pages\/api\//i.test(n)) return false;
  return (
    /(?:^|\/)components?\//i.test(n) ||
    /(?:^|\/)ui\//i.test(n) ||
    /(?:^|\/)features\//i.test(n) ||
    /(?:^|\/)views\//i.test(n) ||
    /(?:^|\/)screens\//i.test(n)
  );
}

/**
 * Map App Router / Pages Router file → URL path.
 * - `src/app/dashboard/settings/page.tsx` → `/dashboard/settings`
 * - `pages/users/[id].tsx` → `/users/:id`
 */
export function fileToFrontendPath(relPath: string): string | null {
  const n = relPath.replace(/\\/g, '/');

  const app = /(?:^|\/)app\/(.+)\/page\.(?:tsx|jsx|ts|js)$/i.exec(n);
  if (app) {
    const url = segmentsToUrl(app[1]!);
    return url ? `/${url}` : '/';
  }

  // Only classic Pages Router trees (avoid matching `app/.../pages/...`)
  if (/(?:^|\/)app\//i.test(n)) return null;

  const pages = /(?:^|\/)pages\/(.+)\.(?:tsx|jsx|ts|js)$/i.exec(n);
  if (pages) {
    let rest = pages[1]!;
    if (rest === 'index' || rest.endsWith('/index')) {
      rest = rest.replace(/\/?index$/, '');
    }
    const url = segmentsToUrl(rest);
    return url ? `/${url}` : '/';
  }

  return null;
}

function segmentsToUrl(raw: string): string {
  return raw
    .split('/')
    .filter(Boolean)
    .flatMap((seg) => {
      if (/^\(.*\)$/.test(seg)) return [];
      if (seg.startsWith('@')) return [];
      if (/^\[\.\.\.(.+)\]$/.test(seg)) return [`*${seg.slice(4, -1)}`];
      if (/^\[\[\.\.\.(.+)\]\]$/.test(seg)) return [`*${seg.slice(5, -2)}?`];
      if (/^\[(.+)\]$/.test(seg)) return [`:${seg.slice(1, -1)}`];
      return [seg];
    })
    .join('/');
}

function pageTitleFromSource(source: string, fallback: string): string | undefined {
  const meta = /export\s+const\s+metadata\s*=\s*\{[\s\S]*?title\s*:\s*['"`]([^'"`]+)['"`]/.exec(
    source,
  );
  if (meta?.[1]) return meta[1];
  const heading = /<h1[^>]*>\s*([^<]{2,80})\s*<\/h1>/i.exec(source);
  if (heading?.[1]) return heading[1].replace(/\s+/g, ' ').trim();
  const doc = /\/\*\*\s*([\s\S]*?)\*\//.exec(source);
  if (doc) {
    const line = doc[1]!
      .replace(/^\s*\*\s?/gm, '')
      .trim()
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find((l) => l && !l.startsWith('@'));
    if (line) return line;
  }
  return fallback !== '/' ? `Page ${fallback}` : 'Home page';
}

/** React Router: `<Route path="/x" …>` and `path: '/x'`. */
export function extractReactRouterPaths(source: string, rel: string): FrontendPage[] {
  const pages: FrontendPage[] = [];
  const seen = new Set<string>();

  const patterns = [
    /\bpath\s*=\s*\{?\s*['"`]([^'"`]+)['"`]\s*\}?/g,
    /\bpath\s*:\s*['"`]([^'"`]+)['"`]/g,
  ];

  for (const re of patterns) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(source))) {
      const path = m[1]!;
      if (!path.startsWith('/') && path !== '*') continue;
      if (path.includes('${')) continue;
      if (seen.has(path)) continue;
      seen.add(path);
      const line = source.slice(0, m.index).split(/\r?\n/).length;
      pages.push({
        path,
        group: groupFromPath(path),
        framework: 'react-router',
        title: `UI route ${path}`,
        sourceFile: rel,
        sourceLine: line,
        params: pathParams(path.replace(/:(\w+)\?/g, ':$1')),
      });
    }
  }
  return pages;
}

function extractExports(source: string): string[] {
  const names = new Set<string>();
  const patterns = [
    /\bexport\s+(?:default\s+)?(?:async\s+)?function\s+([A-Z][A-Za-z0-9_]*)/g,
    /\bexport\s+const\s+([A-Z][A-Za-z0-9_]*)\s*=/g,
    /\bexport\s+default\s+([A-Z][A-Za-z0-9_]*)/g,
    /\bfunction\s+([A-Z][A-Za-z0-9_]*)\s*\(/g,
  ];
  for (const re of patterns) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(source))) names.add(m[1]!);
  }
  return [...names].sort();
}

export function extractFrontend(
  files: string[],
  root: string,
): { pages: FrontendPage[]; components: FrontendComponent[]; warnings: string[] } {
  const warnings: string[] = [];
  const pages: FrontendPage[] = [];
  const components: FrontendComponent[] = [];
  const seenPages = new Set<string>();
  const seenComp = new Set<string>();

  for (const file of files) {
    const rel = relative(root, file).replace(/\\/g, '/') || basename(file);
    let source: string;
    try {
      source = readFileSync(file, 'utf8');
    } catch {
      continue;
    }

    if (isFrontendPageFile(rel)) {
      const urlPath = fileToFrontendPath(rel);
      if (!urlPath) continue;
      const key = `${urlPath}::${rel}`;
      if (!seenPages.has(key)) {
        seenPages.add(key);
        const framework = /(?:^|\/)app\//.test(rel) ? 'next-app' : 'next-pages';
        pages.push({
          path: urlPath,
          group: groupFromPath(urlPath),
          framework,
          title: pageTitleFromSource(source, urlPath),
          sourceFile: rel,
          sourceLine: 1,
          params: pathParams(urlPath),
        });
      }
    }

    // React Router declarations often live in App.tsx / routes.tsx
    if (
      /react-router/i.test(source) ||
      /createBrowserRouter|createRoutesFromElements|<Routes[\s>]|<Route[\s>]/.test(source)
    ) {
      for (const p of extractReactRouterPaths(source, rel)) {
        const key = `${p.path}::rr::${rel}`;
        if (seenPages.has(key)) continue;
        seenPages.add(key);
        pages.push(p);
      }
    }

    if (isComponentFile(rel)) {
      const exports = extractExports(source);
      const name =
        exports[0] ||
        basename(rel)
          .replace(/\.(tsx|jsx|ts|js)$/i, '')
          .replace(/[-_](\w)/g, (_, c: string) => c.toUpperCase());
      const key = `${rel}::${name}`;
      if (!seenComp.has(key)) {
        seenComp.add(key);
        components.push({
          name,
          exportNames: exports,
          sourceFile: rel,
          kind: /(?:^|\/)(screens|views|pages)\//i.test(rel) ? 'view' : 'component',
        });
      }
    }
  }

  pages.sort((a, b) => a.path.localeCompare(b.path));
  components.sort((a, b) => a.name.localeCompare(b.name) || a.sourceFile.localeCompare(b.sourceFile));
  return { pages, components, warnings };
}
