import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { loadSettings } from './config.js';
import { extractCallGraph } from './extract/callgraph.js';
import { enrichRoutes } from './extract/enrich.js';
import { extractExpressRoutes } from './extract/express.js';
import { extractFrontend } from './extract/frontend.js';
import { extractLaravelRoutes } from './extract/laravel.js';
import { extractNestRoutes } from './extract/nest.js';
import { extractNextRoutes } from './extract/nextjs.js';
import { extractPrismaModels } from './extract/prisma.js';
import { extractPythonRoutes } from './extract/python.js';
import { assertProjectDir, walkFiles } from './fsutil.js';
import { renderMarkdown } from './markdown.js';
import { discoverPackageRoots } from './monorepo.js';
import type { ApiRoute, DocuSnapSettings, FrontendComponent, FrontendPage, PackageScan, ScanResult } from './types.js';

function scanOneRoot(
  cwd: string,
  settings: DocuSnapSettings,
  skipDirs: string[] = [],
): {
  routes: ApiRoute[];
  pages: FrontendPage[];
  components: FrontendComponent[];
  scannedFiles: string[];
  warnings: string[];
} {
  const files = walkFiles(cwd, settings.includeGlobs, settings.excludeGlobs, { skipDirs });
  const expressResult = extractExpressRoutes(files, cwd);
  const nextResult = extractNextRoutes(files, cwd);
  const nestResult = extractNestRoutes(files, cwd);
  const laravelResult = extractLaravelRoutes(files, cwd);
  const pythonResult = extractPythonRoutes(files, cwd);
  const frontendResult = extractFrontend(files, cwd);

  let routes = [
    ...expressResult.routes,
    ...nextResult.routes,
    ...nestResult.routes,
    ...laravelResult.routes,
    ...pythonResult.routes,
  ];
  routes = enrichRoutes(routes, cwd);

  const warnings = [
    ...expressResult.warnings,
    ...nextResult.warnings,
    ...nestResult.warnings,
    ...laravelResult.warnings,
    ...pythonResult.warnings,
    ...frontendResult.warnings,
  ];

  const scannedFiles = files.map((f) => {
    const rel = f.startsWith(cwd) ? f.slice(cwd.length).replace(/^[/\\]/, '') : relative(cwd, f);
    return rel.replace(/\\/g, '/');
  });

  return {
    routes,
    pages: frontendResult.pages,
    components: frontendResult.components,
    scannedFiles,
    warnings,
  };
}

export function scanProject(options?: {
  cwd?: string;
  settings?: DocuSnapSettings;
}): ScanResult {
  const cwd = assertProjectDir(options?.cwd ?? process.cwd());
  const settings = options?.settings ?? loadSettings(cwd);

  const packageRoots = settings.monorepo ? discoverPackageRoots(cwd) : [{ name: 'root', root: cwd }];
  const packages: PackageScan[] = [];
  const allRoutes: ApiRoute[] = [];
  const allPages: FrontendPage[] = [];
  const allComponents: FrontendComponent[] = [];
  const allFiles: string[] = [];
  const warnings: string[] = [];
  const seenRoute = new Set<string>();
  const seenPage = new Set<string>();
  const seenComp = new Set<string>();

  for (const pkg of packageRoots) {
    // Do not double-count nested apps/packages when scanning the repo root.
    const skipDirs = packageRoots.filter((p) => p.root !== pkg.root).map((p) => p.root);
    const part = scanOneRoot(pkg.root, settings, skipDirs);
    const prefix =
      pkg.root === cwd
        ? ''
        : relative(cwd, pkg.root).replace(/\\/g, '/').replace(/\/?$/, '/');

    let routeCount = 0;
    let pageCount = 0;
    for (const r of part.routes) {
      const route = {
        ...r,
        sourceFile: prefix ? `${prefix}${r.sourceFile}` : r.sourceFile,
      };
      const key = `${route.method} ${route.path} ${route.sourceFile}:${route.sourceLine ?? 0}`;
      if (seenRoute.has(key)) continue;
      seenRoute.add(key);
      allRoutes.push(route);
      routeCount += 1;
    }
    for (const p of part.pages) {
      const page = {
        ...p,
        sourceFile: prefix ? `${prefix}${p.sourceFile}` : p.sourceFile,
      };
      const key = `${page.path}::${page.sourceFile}`;
      if (seenPage.has(key)) continue;
      seenPage.add(key);
      allPages.push(page);
      pageCount += 1;
    }
    for (const c of part.components) {
      const comp = {
        ...c,
        sourceFile: prefix ? `${prefix}${c.sourceFile}` : c.sourceFile,
      };
      const key = `${comp.sourceFile}::${comp.name}`;
      if (seenComp.has(key)) continue;
      seenComp.add(key);
      allComponents.push(comp);
    }
    for (const f of part.scannedFiles) {
      allFiles.push(prefix ? `${prefix}${f}` : f);
    }
    warnings.push(...part.warnings.map((w) => (prefix ? `[${pkg.name}] ${w}` : w)));
    if (pkg.root !== cwd || packageRoots.length === 1) {
      packages.push({
        name: pkg.name,
        root: pkg.root,
        routes: routeCount,
        pages: pageCount,
      });
    } else if (packageRoots.length > 1) {
      packages.push({
        name: pkg.name,
        root: pkg.root,
        routes: routeCount,
        pages: pageCount,
      });
    }
  }

  allRoutes.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
  allPages.sort((a, b) => a.path.localeCompare(b.path));

  const filesForGraph = walkFiles(cwd, settings.includeGlobs, settings.excludeGlobs);
  const callGraph = extractCallGraph(filesForGraph, cwd, allPages);

  // Prefer package rows that actually contributed; always keep multi-root list when useful.
  const packageRows = packages.filter((p) => p.routes + p.pages > 0);

  const models = settings.includePrisma
    ? extractPrismaModels(cwd, settings.prismaSchema)
    : [];

  if (!allFiles.length) {
    warnings.unshift(
      `No source files matched include_globs under ${cwd}. Add a .docusnap.toml or check the path.`,
    );
  } else if (!allRoutes.length && !allPages.length && !allComponents.length) {
    warnings.unshift(
      `Scanned ${allFiles.length} file(s) but found no APIs or frontend pages (Express/Nest/Next/Laravel/FastAPI/Django).`,
    );
  }

  return {
    root: cwd,
    routes: allRoutes,
    pages: allPages,
    components: allComponents,
    models,
    callGraph,
    packages: packageRows.length ? packageRows : packages.slice(0, 1),
    scannedFiles: [...new Set(allFiles)].sort(),
    warnings,
    generatedAt: new Date().toISOString(),
  };
}

export function generate(options?: {
  cwd?: string;
  output?: string;
  settings?: DocuSnapSettings;
  write?: boolean;
}): { result: ScanResult; markdown: string; outputPath: string } {
  const cwd = assertProjectDir(options?.cwd ?? process.cwd());
  const settings = options?.settings ?? loadSettings(cwd);
  if (options?.output) settings.output = options.output;

  const result = scanProject({ cwd, settings });
  if (settings.title === 'API Reference') {
    settings.title = `${cwd.split(/[/\\]/).filter(Boolean).pop() || 'App'} — Project Reference`;
  }
  const markdown = renderMarkdown(result, settings);
  const outputPath = resolve(cwd, settings.output);
  if (options?.write !== false) {
    mkdirSync(dirname(outputPath), { recursive: true });
    writeFileSync(outputPath, markdown, 'utf8');
  }
  return { result, markdown, outputPath };
}
