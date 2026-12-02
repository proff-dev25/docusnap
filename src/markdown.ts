import type {
  ApiCallLink,
  ApiRoute,
  DocuSnapSettings,
  FrontendComponent,
  FrontendPage,
  PackageScan,
  PrismaModel,
  ScanResult,
} from './types.js';

function vscodeLink(root: string, file: string, line?: number): string {
  const abs = `${root.replace(/\\/g, '/')}/${file}`.replace(/\/+/g, '/');
  const suffix = line ? `:${line}` : '';
  return `vscode://file${abs.startsWith('/') ? abs : `/${abs}`}${suffix}`;
}

function escapeCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

/** Strip decorative comment noise like `── GET ──`. */
export function cleanSummary(raw?: string): string | undefined {
  if (!raw) return undefined;
  const lines = raw
    .split(/\r?\n/)
    .map((l) =>
      l
        .replace(/^[\s─=_|*#-]+/, '')
        .replace(/[\s─=_|*#-]+$/, '')
        .trim(),
    )
    .filter(Boolean)
    .filter((l) => !/^(GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD|ALL)$/i.test(l))
    .filter((l) => !/^[─\-_=*]{3,}$/.test(l))
    .filter((l) => !/^@\w+/.test(l));
  const text = lines.join(' ').replace(/\s+/g, ' ').trim();
  return text || undefined;
}

/** Always produce a readable description from path + method (+ comments). */
export function describeRoute(route: ApiRoute): string {
  const fromComment = cleanSummary(route.summary) ?? cleanSummary(route.description);
  if (fromComment && fromComment.length > 3) return fromComment;

  const segments = route.path.split('/').filter(Boolean);
  const last = segments[segments.length - 1] || 'root';
  const isParam = last.startsWith(':') || last.startsWith('*');
  const resource = (isParam ? segments[segments.length - 2] : last)?.replace(/^[:*]/, '') || 'resource';
  const parent = segments
    .filter((s) => !s.startsWith(':') && !s.startsWith('*'))
    .slice(-2)
    .join(' / ');

  const params = route.params.map((p) => `\`${p.name}\``).join(', ');
  const paramNote = params ? ` Path params: ${params}.` : '';

  switch (route.method) {
    case 'GET':
      return isParam
        ? `Fetch a single **${resource}** resource (${parent || route.path}).${paramNote}`
        : `List or read **${resource}** data at \`${route.path}\`.${paramNote}`;
    case 'POST':
      return `Create or submit a **${resource}** action at \`${route.path}\`. Expects a JSON body unless otherwise noted.${paramNote}`;
    case 'PUT':
      return `Replace **${resource}** at \`${route.path}\`.${paramNote}`;
    case 'PATCH':
      return `Partially update **${resource}** at \`${route.path}\`.${paramNote}`;
    case 'DELETE':
      return `Delete **${resource}** at \`${route.path}\`.${paramNote}`;
    case 'OPTIONS':
      return `CORS / allowed-methods probe for \`${route.path}\`.`;
    case 'HEAD':
      return `Headers-only check for \`${route.path}\`.`;
    case 'ALL':
      return `Handles multiple HTTP methods for \`${route.path}\` (see handler implementation).${paramNote}`;
    default:
      return `API endpoint \`${route.method} ${route.path}\`.${paramNote}`;
  }
}

function fullPath(route: ApiRoute, baseUrl: string): string {
  if (!baseUrl) return route.path;
  return `${baseUrl.replace(/\/$/, '')}${route.path}`;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'section';
}

function authHint(route: ApiRoute): string {
  if (route.auth && route.auth !== 'Public or check source') return route.auth;
  const p = route.path.toLowerCase();
  if (p.includes('/admin')) return 'Typically requires **admin** authentication.';
  if (p.includes('/auth') || p.includes('nextauth') || p.includes('login') || p.includes('otp')) {
    return 'Authentication / session related endpoint.';
  }
  if (route.middleware.length) {
    return `Uses middleware: ${route.middleware.map((m) => `\`${m}\``).join(', ')}.`;
  }
  return 'Public or check source for auth / middleware.';
}

function routeTable(routes: ApiRoute[], baseUrl: string): string {
  const lines = [
    '| Method | Path | Description | Source |',
    '| --- | --- | --- | --- |',
  ];
  for (const r of routes) {
    const path = fullPath(r, baseUrl);
    const src = r.sourceLine ? `${r.sourceFile}:${r.sourceLine}` : r.sourceFile;
    lines.push(
      `| \`${r.method}\` | \`${escapeCell(path)}\` | ${escapeCell(describeRoute(r))} | \`${escapeCell(src)}\` |`,
    );
  }
  return lines.join('\n');
}

function curlExample(route: ApiRoute, baseUrl: string): string {
  const path = fullPath(route, baseUrl);
  let url = baseUrl ? path : `http://localhost:3000${route.path}`;
  // Make path params obvious in curl
  for (const p of route.params) {
    url = url.replace(`:${p.name}`, `{${p.name}}`).replace(`*${p.name}`, `{${p.name}}`);
  }
  const lines = [`curl -i -X ${route.method} '${url}'`];
  lines.push(`  -H 'Accept: application/json'`);
  if (route.path.includes('/admin') || route.path.includes('/auth')) {
    lines.push(`  -H 'Authorization: Bearer <token>'`);
  }
  if (route.method === 'POST' || route.method === 'PUT' || route.method === 'PATCH') {
    lines.push(`  -H 'Content-Type: application/json'`);
    lines.push(`  -d '{"example":true}'`);
  }
  return lines.join(' \\\n');
}

function detailSection(route: ApiRoute, baseUrl: string, root: string): string {
  const path = fullPath(route, baseUrl);
  const summary = describeRoute(route);
  const parts: string[] = [];

  parts.push(`### \`${route.method}\` \`${path}\``, '');
  parts.push(summary, '');
  parts.push(`**Access:** ${authHint(route)}`, '');

  parts.push('| Field | Value |', '| --- | --- |');
  parts.push(`| Method | \`${route.method}\` |`);
  parts.push(`| Path | \`${path}\` |`);
  parts.push(`| Group | \`${route.group}\` |`);
  if (route.framework) parts.push(`| Stack | \`${route.framework}\` |`);
  parts.push(
    `| Source | [\`${route.sourceFile}${route.sourceLine ? `:${route.sourceLine}` : ''}\`](${vscodeLink(root, route.sourceFile, route.sourceLine)}) |`,
  );
  if (route.handlerName) {
    parts.push(`| Handler | \`${route.handlerName}\` |`);
  }
  if (route.middleware.length) {
    parts.push(`| Middleware | ${route.middleware.map((m) => `\`${m}\``).join(', ')} |`);
  }
  parts.push('');

  if (route.params.length) {
    parts.push('#### Path parameters', '');
    parts.push('| Name | In | Type | Required | Description |', '| --- | --- | --- | --- | --- |');
    for (const p of route.params) {
      parts.push(
        `| \`${p.name}\` | ${p.in} | \`${p.type ?? 'string'}\` | ${p.required === false ? 'no' : 'yes'} | ${p.description || `Path segment \`${p.name}\``} |`,
      );
    }
    parts.push('');
  } else {
    parts.push('_No path parameters._', '');
  }

  if (route.bodySchema?.length) {
    parts.push('#### Request body schema (inferred)', '');
    parts.push('| Field | Type | Required |', '| --- | --- | --- |');
    for (const f of route.bodySchema) {
      parts.push(`| \`${f.name}\` | \`${f.type}\` | ${f.required === false ? 'no' : 'yes'} |`);
    }
    parts.push('');
    parts.push('```json');
    parts.push('{');
    parts.push(
      route.bodySchema
        .map((f, i) => {
          const sample =
            f.type === 'number' || f.type === 'int' || f.type === 'float' ? '0' : `"${f.type}"`;
          return `  "${f.name}": ${sample}${i < route.bodySchema!.length - 1 ? ',' : ''}`;
        })
        .join('\n'),
    );
    parts.push('}');
    parts.push('```', '');
  } else if (route.method === 'POST' || route.method === 'PUT' || route.method === 'PATCH') {
    parts.push('#### Request body', '');
    parts.push('Content-Type: `application/json` — no Zod/Joi object detected near the handler.', '');
    parts.push('```json');
    parts.push('{ "field": "value" }');
    parts.push('```', '');
  }

  parts.push('#### Example request', '');
  parts.push('```bash');
  parts.push(curlExample(route, baseUrl));
  parts.push('```', '');

  parts.push('```http');
  parts.push(`${route.method} ${path} HTTP/1.1`);
  parts.push('Host: localhost:3000');
  parts.push('Accept: application/json');
  if (route.method === 'POST' || route.method === 'PUT' || route.method === 'PATCH') {
    parts.push('Content-Type: application/json');
    parts.push('');
    parts.push('{ "field": "value" }');
  }
  parts.push('```', '');

  parts.push('#### Responses', '');
  parts.push('| Status | Meaning |', '| --- | --- |');
  parts.push('| `200` / `201` | Success (see handler for payload shape) |');
  parts.push('| `400` | Validation / bad request |');
  parts.push('| `401` / `403` | Auth required or forbidden |');
  parts.push('| `404` | Resource not found |');
  parts.push('| `500` | Server error |');
  parts.push('');

  return parts.join('\n');
}

function modelSection(models: PrismaModel[]): string {
  if (!models.length) return '';
  const parts = [
    '## Data models (Prisma)',
    '',
    `Prisma models discovered in the project schema (**${models.length}**).`,
    '',
  ];
  for (const model of models) {
    parts.push(`### \`${model.name}\``, '');
    parts.push(`Source: \`${model.sourceFile}\``, '');
    parts.push('| Field | Type | Notes |', '| --- | --- | --- |');
    for (const f of model.fields) {
      const notes =
        [f.isId ? 'id' : null, f.isOptional ? 'optional' : null].filter(Boolean).join(', ') ||
        '—';
      parts.push(`| \`${f.name}\` | \`${f.type}\` | ${notes} |`);
    }
    parts.push('');
  }
  return parts.join('\n');
}

function frontendSection(pages: FrontendPage[], components: FrontendComponent[]): string {
  if (!pages.length && !components.length) return '';
  const parts = [
    '## Frontend',
    '',
    'UI pages / client routes and reusable components discovered in the project.',
    '',
  ];

  if (pages.length) {
    parts.push('### UI pages & client routes', '');
    parts.push(
      '| Path | Framework | Title | Source |',
      '| --- | --- | --- | --- |',
    );
    for (const p of pages) {
      parts.push(
        `| \`${escapeCell(p.path)}\` | \`${p.framework}\` | ${escapeCell(p.title ?? '—')} | \`${escapeCell(p.sourceFile)}${p.sourceLine ? `:${p.sourceLine}` : ''}\` |`,
      );
    }
    parts.push('');

    for (const p of pages) {
      parts.push(`#### \`${p.path}\``, '');
      if (p.title) parts.push(p.title, '');
      parts.push('| Field | Value |', '| --- | --- |');
      parts.push(`| Path | \`${p.path}\` |`);
      parts.push(`| Framework | \`${p.framework}\` |`);
      parts.push(`| Group | \`${p.group}\` |`);
      parts.push(
        `| Source | \`${p.sourceFile}${p.sourceLine ? `:${p.sourceLine}` : ''}\` |`,
      );
      parts.push('');
      if (p.params.length) {
        parts.push('Path params: ' + p.params.map((x) => `\`${x.name}\``).join(', '), '');
      }
    }
  }

  if (components.length) {
    parts.push('### Components & views', '');
    parts.push(`Found **${components.length}** UI modules under components / features / views.`, '');
    parts.push('| Name | Kind | Exports | Source |', '| --- | --- | --- | --- |');
    for (const c of components.slice(0, 400)) {
      parts.push(
        `| \`${escapeCell(c.name)}\` | ${c.kind} | ${c.exportNames.map((n) => `\`${n}\``).join(', ') || '—'} | \`${escapeCell(c.sourceFile)}\` |`,
      );
    }
    if (components.length > 400) {
      parts.push('', `_…and ${components.length - 400} more components omitted from this table._`, '');
    }
    parts.push('');
  }

  return parts.join('\n');
}

function packagesSection(packages: PackageScan[]): string {
  if (!packages.length) return '';
  const lines = [
    '## Monorepo packages',
    '',
    '| Package | API routes | UI pages | Path |',
    '| --- | --- | --- | --- |',
  ];
  for (const p of packages) {
    lines.push(`| \`${p.name}\` | ${p.routes} | ${p.pages} | \`${p.root}\` |`);
  }
  lines.push('');
  return lines.join('\n');
}

function callGraphSection(links: ApiCallLink[]): string {
  if (!links.length) return '';
  const lines = [
    '## Page → API call graph',
    '',
    'Inferred from `fetch` / `axios` string literals in frontend sources.',
    '',
    '| From page | Calls | Method | Source |',
    '| --- | --- | --- | --- |',
  ];
  for (const l of links.slice(0, 300)) {
    lines.push(
      `| \`${escapeCell(l.fromPage)}\` | \`${escapeCell(l.toPath)}\` | ${l.method ? `\`${l.method}\`` : '—'} | \`${escapeCell(l.sourceFile)}${l.sourceLine ? `:${l.sourceLine}` : ''}\` |`,
    );
  }
  if (links.length > 300) lines.push('', `_…and ${links.length - 300} more edges._`, '');
  lines.push('');
  return lines.join('\n');
}

function toc(
  groups: Map<string, ApiRoute[]>,
  hasFrontend: boolean,
  hasModels: boolean,
  hasGraph: boolean,
  hasPackages: boolean,
): string {
  const lines = ['## Contents', ''];
  if (hasPackages) lines.push('- [Monorepo packages](#monorepo-packages)');
  if (hasFrontend) lines.push('- [Frontend](#frontend)');
  if (hasGraph) lines.push('- [Page → API call graph](#page--api-call-graph)');
  if (groups.size) lines.push('- [Backend API](#backend-api--endpoints)');
  const keys = [...groups.keys()].sort((a, b) => a.localeCompare(b));
  for (const key of keys) {
    const count = groups.get(key)!.length;
    lines.push(`  - [${key}](#${slugify(key)}) — ${count} endpoint${count === 1 ? '' : 's'}`);
  }
  if (hasModels) lines.push('- [Data models (Prisma)](#data-models-prisma)');
  lines.push('');
  return lines.join('\n');
}

export function renderMarkdown(result: ScanResult, settings: DocuSnapSettings): string {
  const { routes, models, pages, components, callGraph, packages } = result;
  const groups = new Map<string, ApiRoute[]>();

  for (const route of routes) {
    const key = settings.groupBy === 'file' ? route.sourceFile : route.group;
    const list = groups.get(key) ?? [];
    list.push(route);
    groups.set(key, list);
  }

  const sortedKeys = [...groups.keys()].sort((a, b) => a.localeCompare(b));
  const methods = new Set(routes.map((r) => r.method));
  const stacks = [...new Set(routes.map((r) => r.framework).filter(Boolean))];
  const generated = new Date(result.generatedAt).toUTCString();

  const lines: string[] = [
    `# ${settings.title}`,
    '',
    '> Auto-generated **multi-stack** project reference: UI pages/components, HTTP APIs (Express / Nest / Next / Laravel / FastAPI / Django), call graph, and Prisma models. Source links open in VS Code when supported.',
    '',
    '## Project summary',
    '',
    '| | |',
    '| --- | --- |',
    `| **Project** | \`${result.root}\` |`,
    `| **Generated** | ${generated} |`,
    `| **Backend API endpoints** | ${routes.length} |`,
    `| **Frontend pages / UI routes** | ${pages.length} |`,
    `| **UI components** | ${components.length} |`,
    `| **Page→API edges** | ${callGraph.length} |`,
    `| **Source files scanned** | ${result.scannedFiles.length} |`,
    `| **HTTP methods** | ${[...methods].sort().map((m) => `\`${m}\``).join(', ') || '—'} |`,
    stacks.length ? `| **Stacks detected** | ${stacks.map((s) => `\`${s}\``).join(', ')} |` : null,
    settings.baseUrl ? `| **Base URL** | \`${settings.baseUrl}\` |` : null,
    models.length ? `| **Prisma models** | ${models.length} |` : null,
    '',
    toc(
      groups,
      pages.length + components.length > 0,
      models.length > 0 && settings.includePrisma,
      callGraph.length > 0,
      packages.length > 1,
    ),
    packagesSection(packages),
    frontendSection(pages, components),
    callGraphSection(callGraph),
  ].filter((x): x is string => x !== null);

  if (routes.length) {
    lines.push(
      '## Backend API — endpoints',
      '',
      'HTTP handlers from Express, NestJS, Next.js, Laravel, FastAPI, and Django.',
      '',
      '### Endpoint overview',
      '',
      routeTable(routes, settings.baseUrl),
      '',
      '### Endpoints by group',
      '',
    );

    for (const key of sortedKeys) {
      const groupRoutes = groups.get(key)!;
      lines.push(`## ${key}`, '');
      lines.push(
        `_${groupRoutes.length} endpoint${groupRoutes.length === 1 ? '' : 's'} in this group._`,
        '',
      );
      for (const route of groupRoutes) {
        lines.push(detailSection(route, settings.baseUrl, result.root));
      }
    }
  } else {
    lines.push(
      '## Backend API — endpoints',
      '',
      '_No backend API routes discovered in this scan._',
      '',
    );
  }

  if (settings.includePrisma) {
    lines.push(modelSection(models));
  }

  const softWarnings = result.warnings.filter(
    (w) => !w.startsWith('No exported') && !w.includes('non-blocking'),
  );
  if (softWarnings.length) {
    lines.push('## Generator notes', '');
    for (const w of softWarnings.slice(0, 25)) lines.push(`- ${w}`);
    if (softWarnings.length > 25) {
      lines.push(`- _…and ${softWarnings.length - 25} more_`);
    }
    lines.push('');
  }

  lines.push('---', '');
  lines.push('_Generated by DocuSnap — do not edit by hand. Run `docusnap generate` to refresh._', '');
  return lines.join('\n');
}
