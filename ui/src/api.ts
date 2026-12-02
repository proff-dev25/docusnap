export interface ApiRoute {
  method: string;
  path: string;
  group: string;
  summary?: string;
  sourceFile: string;
  sourceLine?: number;
  params: Array<{ name: string; in: string; type?: string }>;
  middleware: string[];
  handlerName?: string;
  framework?: string;
  auth?: string;
  bodySchema?: Array<{ name: string; type: string; required?: boolean }>;
}

export interface FrontendPage {
  path: string;
  group: string;
  framework: string;
  title?: string;
  sourceFile: string;
  sourceLine?: number;
}

export interface FrontendComponent {
  name: string;
  exportNames: string[];
  sourceFile: string;
  kind: string;
}

export interface ApiCallLink {
  fromPage: string;
  toPath: string;
  method?: string;
  sourceFile: string;
  sourceLine?: number;
}

export interface PackageScan {
  name: string;
  root: string;
  routes: number;
  pages: number;
}

export interface ScanPayload {
  root: string;
  cwd?: string;
  routes: ApiRoute[];
  pages: FrontendPage[];
  components: FrontendComponent[];
  models: Array<{ name: string; fields: Array<{ name: string; type: string }> }>;
  callGraph?: ApiCallLink[];
  packages?: PackageScan[];
  scannedFiles: string[];
  warnings: string[];
  generatedAt: string;
  settings: { title: string; output: string; baseUrl: string };
}

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

export const api = {
  scan: (cwd: string) =>
    req<ScanPayload>(`/api/scan?cwd=${encodeURIComponent(cwd)}`),
  generate: (cwd: string, out?: string) =>
    req<{ markdown: string; outputPath: string; result: ScanPayload; cwd: string }>(
      '/api/generate',
      {
        method: 'POST',
        body: JSON.stringify({ cwd, ...(out ? { out } : {}) }),
      },
    ),
  openProject: (cwd: string) =>
    req<ScanPayload & { ok: boolean; cwd: string }>('/api/project', {
      method: 'POST',
      body: JSON.stringify({ cwd }),
    }),
};
