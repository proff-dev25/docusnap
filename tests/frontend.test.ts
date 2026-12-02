import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { fileToFrontendPath, isFrontendPageFile } from '../src/extract/frontend.js';
import { scanProject } from '../src/engine.js';

describe('frontend path mapping', () => {
  it('maps app and pages router files', () => {
    expect(isFrontendPageFile('src/app/dashboard/page.tsx')).toBe(true);
    expect(fileToFrontendPath('src/app/dashboard/page.tsx')).toBe('/dashboard');
    expect(fileToFrontendPath('pages/users/[id].tsx')).toBe('/users/:id');
    expect(isFrontendPageFile('src/app/api/health/route.ts')).toBe(false);
    expect(isFrontendPageFile('src/app/api/admin/pages/[id]/route.ts')).toBe(false);
    expect(fileToFrontendPath('src/app/api/admin/pages/[id]/route.ts')).toBe(null);
  });
});

describe('next sample includes frontend + api', () => {
  it('finds pages, components, and API routes', () => {
    const cwd = resolve(__dirname, '../fixtures/next-sample');
    const result = scanProject({ cwd });
    expect(result.pages.some((p) => p.path === '/dashboard')).toBe(true);
    expect(result.components.some((c) => c.sourceFile.includes('UserCard'))).toBe(true);
    expect(result.routes.length).toBeGreaterThan(0);
  });
});
