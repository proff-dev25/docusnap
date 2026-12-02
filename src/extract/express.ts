import { readFileSync } from 'node:fs';
import { basename, relative } from 'node:path';
import { Node, Project, type CallExpression, type SourceFile } from 'ts-morph';
import type { ApiRoute, HttpMethod } from '../types.js';
import { groupFromPath, joinPaths, pathParams } from './paths.js';
import { isNextRouteFile } from './nextjs.js';

export { groupFromPath, joinPaths, pathParams } from './paths.js';

const METHODS = new Set([
  'get',
  'post',
  'put',
  'patch',
  'delete',
  'options',
  'head',
  'all',
]);

function toMethod(name: string): HttpMethod | null {
  const m = name.toLowerCase();
  if (!METHODS.has(m)) return null;
  return m.toUpperCase() as HttpMethod;
}

function stripQuotes(text: string): string {
  return text.replace(/^['"`]/, '').replace(/['"`]$/, '');
}

function leadingComment(node: Node): string | undefined {
  const ranges = node.getLeadingCommentRanges();
  if (!ranges.length) return undefined;
  const text = ranges
    .map((r) => r.getText())
    .join('\n')
    .replace(/^\/\*+/, '')
    .replace(/\*+\/$/, '')
    .replace(/^\/\//gm, '')
    .replace(/^\s*\*\s?/gm, '')
    .trim();
  return text || undefined;
}

function handlerName(call: CallExpression): string | undefined {
  const args = call.getArguments();
  const last = args[args.length - 1];
  if (!last) return undefined;
  if (Node.isIdentifier(last)) return last.getText();
  if (Node.isPropertyAccessExpression(last)) return last.getText();
  if (Node.isFunctionExpression(last) || Node.isArrowFunction(last)) return '(anonymous)';
  return undefined;
}

function middlewareNames(call: CallExpression): string[] {
  const args = call.getArguments();
  if (args.length <= 2) return [];
  return args.slice(1, -1).map((a) => a.getText()).filter(Boolean);
}

interface Mount {
  prefix: string;
  routerName: string;
}

interface RawRoute {
  method: HttpMethod;
  path: string;
  target: string;
  summary?: string;
  description?: string;
  handlerName?: string;
  sourceFile: string;
  sourceLine?: number;
  middleware: string[];
}

function collectMounts(source: SourceFile): Mount[] {
  const mounts: Mount[] = [];
  source.forEachDescendant((node) => {
    if (!Node.isCallExpression(node)) return;
    const expr = node.getExpression();
    if (!Node.isPropertyAccessExpression(expr)) return;
    if (expr.getName().toLowerCase() !== 'use') return;
    const args = node.getArguments();
    if (args.length < 2) return;
    const first = args[0]!;
    // app.use('/api/mocks', auth, mocksRouter) — path first, router last
    const last = args[args.length - 1]!;
    if (!Node.isStringLiteral(first) && !Node.isNoSubstitutionTemplateLiteral(first)) return;
    if (Node.isStringLiteral(last) || Node.isNoSubstitutionTemplateLiteral(last)) return;
    mounts.push({
      prefix: stripQuotes(first.getText()),
      routerName: last.getText(),
    });
  });
  return mounts;
}

const NON_ROUTER = new Set([
  'req',
  'res',
  'request',
  'response',
  'headers',
  'header',
  'ctx',
  'context',
  'this',
]);

/** Express route paths start with `/` or `*`; header names like `authorization` do not. */
function looksLikeRoutePath(path: string): boolean {
  return path.startsWith('/') || path === '*' || path.startsWith('*');
}

function collectRawRoutes(source: SourceFile, root: string): RawRoute[] {
  const rel =
    relative(root, source.getFilePath()).replace(/\\/g, '/') || basename(source.getFilePath());
  const routes: RawRoute[] = [];

  source.forEachDescendant((node) => {
    if (!Node.isCallExpression(node)) return;
    const expr = node.getExpression();
    if (!Node.isPropertyAccessExpression(expr)) return;
    const method = toMethod(expr.getName());
    if (!method) return;

    const args = node.getArguments();
    // Routes need path + at least one handler (skips req.get('authorization'))
    if (args.length < 2) return;
    const pathArg = args[0]!;
    if (!Node.isStringLiteral(pathArg) && !Node.isNoSubstitutionTemplateLiteral(pathArg)) return;

    const rawPath = stripQuotes(pathArg.getText());
    if (!looksLikeRoutePath(rawPath)) return;

    const target = expr.getExpression().getText();
    const leaf = target.includes('.') ? target.split('.').pop()! : target;
    if (NON_ROUTER.has(leaf.toLowerCase())) return;

    const comment = leadingComment(node);
    const summary = comment?.split(/\r?\n/).find((l) => l.trim())?.trim();

    routes.push({
      method,
      path: rawPath,
      target,
      summary,
      description: comment,
      handlerName: handlerName(node),
      sourceFile: rel,
      sourceLine: node.getStartLineNumber(),
      middleware: middlewareNames(node),
    });
  });

  return routes;
}

function resolvePrefix(target: string, mounts: Mount[]): string[] {
  const exact = mounts.filter((m) => m.routerName === target).map((m) => m.prefix);
  if (exact.length) return exact;

  // Router() assigned to const usersRouter = Router()
  const leaf = target.includes('.') ? target.split('.').pop()! : target;
  const byLeaf = mounts.filter((m) => m.routerName === leaf || m.routerName.endsWith(`.${leaf}`));
  if (byLeaf.length) return byLeaf.map((m) => m.prefix);

  // Direct app/server/router without mount
  if (/^(app|server|application|router)$/i.test(leaf)) return [''];
  return [''];
}

/** Regex fallback when ts-morph cannot parse a file cleanly. */
export function extractExpressRegex(filePath: string, root: string, sourceText: string): ApiRoute[] {
  const rel = relative(root, filePath).replace(/\\/g, '/') || basename(filePath);
  const routes: ApiRoute[] = [];
  const mountMap = new Map<string, string[]>();
  // Last identifier before ')' is the router (allows middleware in between)
  const mountRe =
    /\.use\(\s*['"`]([^'"`]+)['"`]\s*,([\s\S]*?)([A-Za-z_][A-Za-z0-9_]*)\s*\)/g;
  let mm: RegExpExecArray | null;
  while ((mm = mountRe.exec(sourceText))) {
    const routerName = mm[3]!;
    const list = mountMap.get(routerName) ?? [];
    list.push(mm[1]!);
    mountMap.set(routerName, list);
  }

  const routeRe =
    /([A-Za-z_][A-Za-z0-9_]*)\.(get|post|put|patch|delete|options|head|all)\(\s*['"`]([^'"`]+)['"`]\s*,/gi;
  let m: RegExpExecArray | null;
  while ((m = routeRe.exec(sourceText))) {
    const target = m[1]!;
    if (NON_ROUTER.has(target.toLowerCase())) continue;
    const method = m[2]!.toUpperCase() as HttpMethod;
    const rawPath = m[3]!;
    if (!looksLikeRoutePath(rawPath)) continue;
    const line = sourceText.slice(0, m.index).split(/\r?\n/).length;
    const prefixes = mountMap.get(target) ?? [''];
    for (const prefix of prefixes) {
      const fullPath = joinPaths(prefix, rawPath);
      routes.push({
        method,
        path: fullPath,
        group: groupFromPath(fullPath),
        sourceFile: rel,
        sourceLine: line,
        params: pathParams(fullPath),
        middleware: [],
      });
    }
  }
  return routes;
}

export function extractExpressRoutes(
  files: string[],
  root: string,
): {
  routes: ApiRoute[];
  warnings: string[];
} {
  const warnings: string[] = [];
  // Skip Next.js route handlers — handled by extract/nextjs.ts
  const expressFiles = files.filter((f) => {
    const rel = relative(root, f).replace(/\\/g, '/');
    return !isNextRouteFile(rel);
  });

  const project = new Project({
    skipAddingFilesFromTsConfig: true,
    compilerOptions: {
      allowJs: true,
      target: 99,
      module: 99,
      esModuleInterop: true,
      strict: false,
    },
  });

  for (const file of expressFiles) {
    try {
      project.addSourceFileAtPath(file);
    } catch (err) {
      warnings.push(`skip unreadable ${file}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  const mounts: Mount[] = [];
  for (const source of project.getSourceFiles()) {
    mounts.push(...collectMounts(source));
  }

  const routes: ApiRoute[] = [];
  const seen = new Set<string>();

  const push = (route: ApiRoute) => {
    const key = `${route.method} ${route.path} ${route.sourceFile}:${route.sourceLine ?? 0}`;
    if (seen.has(key)) return;
    seen.add(key);
    routes.push(route);
  };

  for (const source of project.getSourceFiles()) {
    try {
      for (const raw of collectRawRoutes(source, root)) {
        for (const prefix of resolvePrefix(raw.target, mounts)) {
          const fullPath = joinPaths(prefix, raw.path);
          push({
            method: raw.method,
            path: fullPath,
            group: groupFromPath(fullPath),
            summary: raw.summary,
            description: raw.description,
            handlerName: raw.handlerName,
            sourceFile: raw.sourceFile,
            sourceLine: raw.sourceLine,
            params: pathParams(fullPath),
            middleware: raw.middleware,
          });
        }
      }
    } catch (err) {
      warnings.push(
        `ts-morph failed on ${source.getFilePath()}: ${err instanceof Error ? err.message : String(err)}`,
      );
      try {
        const text = readFileSync(source.getFilePath(), 'utf8');
        for (const route of extractExpressRegex(source.getFilePath(), root, text)) push(route);
      } catch {
        /* ignore */
      }
    }
  }

  for (const file of expressFiles) {
    if (project.getSourceFile(file)) continue;
    try {
      const text = readFileSync(file, 'utf8');
      for (const route of extractExpressRegex(file, root, text)) push(route);
    } catch {
      /* ignore */
    }
  }

  routes.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
  return { routes, warnings };
}
