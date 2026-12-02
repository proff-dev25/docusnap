import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DocuSnapSettings } from './types.js';

const DEFAULTS: DocuSnapSettings = {
  includeGlobs: [
    // Next.js App Router pages + API
    '**/app/**/page.{ts,tsx,js,jsx}',
    '**/app/**/route.{ts,tsx,js,jsx}',
    // Next.js Pages Router (UI + API)
    '**/pages/**/*.{ts,tsx,js,jsx}',
    '**/src/pages/**/*.{ts,tsx,js,jsx}',
    // React / MERN frontend
    '**/client/src/**/*.{ts,tsx,js,jsx}',
    '**/frontend/src/**/*.{ts,tsx,js,jsx}',
    '**/web/src/**/*.{ts,tsx,js,jsx}',
    '**/src/components/**/*.{ts,tsx,js,jsx}',
    '**/src/features/**/*.{ts,tsx,js,jsx}',
    '**/src/views/**/*.{ts,tsx,js,jsx}',
    '**/src/screens/**/*.{ts,tsx,js,jsx}',
    '**/components/**/*.{ts,tsx,js,jsx}',
    '**/src/App.{ts,tsx,js,jsx}',
    '**/src/main.{ts,tsx,js,jsx}',
    '**/src/**/*route*.{ts,tsx,js,jsx}',
    '**/src/**/*router*.{ts,tsx,js,jsx}',
    // NestJS controllers
    '**/*controller*.{ts,js}',
    '**/controllers/**/*.{ts,js}',
    // Express / MERN backends
    '**/routes/**/*.{ts,js,mts,cts,tsx,jsx}',
    '**/routers/**/*.{ts,js}',
    '**/src/routes/**/*.{ts,js}',
    '**/server/**/*.{ts,js}',
    '**/backend/**/*.{ts,js}',
    '**/api/**/*.{ts,js}',
    '**/src/api/**/*.{ts,js}',
    '**/src/controllers/**/*.{ts,js}',
    '**/src/app.{ts,js}',
    '**/server/**/app.{ts,js}',
    '**/app.{ts,js}',
    '**/index.{ts,js}',
    // Laravel
    '**/routes/*.php',
    '**/routes/**/*.php',
    '**/app/Http/Controllers/**/*.php',
    // FastAPI / Django
    '**/*.py',
    '**/urls.py',
    '**/views.py',
    '**/api/**/*.py',
    '**/routers/**/*.py',
  ],
  excludeGlobs: [
    '**/node_modules/**',
    '**/vendor/**',
    '**/dist/**',
    '**/build/**',
    '**/*.test.*',
    '**/*.spec.*',
    '**/*.e2e.*',
    '**/coverage/**',
    '**/.next/**',
    '**/ui/dist/**',
    '**/client/dist/**',
    '**/frontend/dist/**',
    '**/src/styles/**',
    '**/src/assets/**',
    '**/public/**',
    '**/migrations/**',
    '**/__pycache__/**',
    '**/venv/**',
    '**/.venv/**',
    '**/vite.config.*',
    '**/vitest.config.*',
    '**/vitest.*.config.*',
    '**/next.config.*',
    '**/tailwind.config.*',
  ],
  output: 'API_README.md',
  title: 'API Reference',
  baseUrl: '',
  groupBy: 'path',
  includePrisma: true,
  prismaSchema: 'prisma/schema.prisma',
  monorepo: true,
};

function parseSimpleToml(raw: string): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  let listKey: string | null = null;
  const list: unknown[] = [];

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    if (listKey && trimmed.startsWith('-')) {
      list.push(trimmed.slice(1).trim().replace(/^["']|["']$/g, ''));
      continue;
    }
    if (listKey) {
      out[listKey] = [...list];
      list.length = 0;
      listKey = null;
    }

    const m = /^([A-Za-z0-9_]+)\s*=\s*(.*)$/.exec(trimmed);
    if (!m) continue;
    const key = m[1]!;
    let value = m[2]!.trim();
    if (value === '') {
      listKey = key;
      continue;
    }
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      out[key] = value.slice(1, -1);
      continue;
    }
    if (value === 'true' || value === 'false') {
      out[key] = value === 'true';
      continue;
    }
    out[key] = value;
  }
  if (listKey) out[listKey] = [...list];
  return out;
}

export function loadSettings(cwd = process.cwd()): DocuSnapSettings {
  const settings: DocuSnapSettings = {
    ...DEFAULTS,
    includeGlobs: [...DEFAULTS.includeGlobs],
    excludeGlobs: [...DEFAULTS.excludeGlobs],
  };

  const path = join(cwd, '.docusnap.toml');
  if (!existsSync(path)) return settings;

  const data = parseSimpleToml(readFileSync(path, 'utf8'));
  if (Array.isArray(data.include_globs)) settings.includeGlobs = data.include_globs.map(String);
  if (Array.isArray(data.exclude_globs)) settings.excludeGlobs = data.exclude_globs.map(String);
  if (typeof data.output === 'string') settings.output = data.output;
  if (typeof data.title === 'string') settings.title = data.title;
  if (typeof data.base_url === 'string') settings.baseUrl = data.base_url;
  if (data.group_by === 'file' || data.group_by === 'path') settings.groupBy = data.group_by;
  if (typeof data.include_prisma === 'boolean') settings.includePrisma = data.include_prisma;
  if (typeof data.prisma_schema === 'string') settings.prismaSchema = data.prisma_schema;
  if (typeof data.monorepo === 'boolean') settings.monorepo = data.monorepo;
  return settings;
}
