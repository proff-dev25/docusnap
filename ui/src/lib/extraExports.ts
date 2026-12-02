import type { ScanPayload } from '../api';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function downloadJson(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  triggerDownload(blob, filename.endsWith('.json') ? filename : `${filename}.json`);
}

/** Client-side OpenAPI 3 stub (mirrors CLI export). */
export function buildOpenApi(scan: ScanPayload, title: string, baseUrl = ''): Record<string, unknown> {
  const paths: Record<string, Record<string, unknown>> = {};
  for (const route of scan.routes ?? []) {
    const pathKey = route.path.replace(/:([A-Za-z_][\w]*)/g, '{$1}');
    const method = route.method === 'ALL' ? 'post' : route.method.toLowerCase();
    if (!paths[pathKey]) paths[pathKey] = {};
    paths[pathKey]![method] = {
      summary: route.summary || `${route.method} ${route.path}`,
      tags: [route.group],
      parameters: (route.params ?? []).map((p) => ({
        name: p.name,
        in: p.in,
        required: true,
        schema: { type: p.type || 'string' },
      })),
      responses: { '200': { description: 'Success' } },
    };
  }
  return {
    openapi: '3.0.3',
    info: { title, version: '0.0.0-generated', description: `DocuSnap · ${scan.root}` },
    servers: [{ url: baseUrl || '/' }],
    paths,
  };
}

export function buildPostman(scan: ScanPayload, title: string, baseUrl = 'http://localhost:3000') {
  const base = baseUrl.replace(/\/$/, '');
  const groups = new Map<string, NonNullable<ScanPayload['routes']>>();
  for (const route of scan.routes ?? []) {
    const list = groups.get(route.group) ?? [];
    list.push(route);
    groups.set(route.group, list);
  }
  return {
    info: {
      name: title,
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
      description: `DocuSnap · ${scan.routes?.length ?? 0} endpoints`,
    },
    item: [...groups.entries()].map(([name, routes]) => ({
      name,
      item: routes.map((route) => ({
        name: `${route.method} ${route.path}`,
        request: {
          method: route.method === 'ALL' ? 'GET' : route.method,
          header: [{ key: 'Accept', value: 'application/json' }],
          url: `${base}${route.path}`,
        },
      })),
    })),
  };
}
