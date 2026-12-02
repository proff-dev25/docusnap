import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  extractMethodsFromSource,
  fileToNextPath,
  isNextRouteFile,
} from '../src/extract/nextjs.js';
import { scanProject } from '../src/engine.js';

const sample = resolve(__dirname, '../fixtures/next-sample');

describe('next path mapping', () => {
  it('maps app router files', () => {
    expect(isNextRouteFile('src/app/api/users/[id]/route.ts')).toBe(true);
    expect(fileToNextPath('src/app/api/users/[id]/route.ts')).toBe('/api/users/:id');
    expect(fileToNextPath('src/app/api/auth/[...nextauth]/route.ts')).toBe(
      '/api/auth/*nextauth',
    );
    expect(fileToNextPath('src/app/(marketing)/api/hi/route.ts')).toBe('/api/hi');
  });

  it('maps pages api files', () => {
    expect(fileToNextPath('pages/api/ping.ts')).toBe('/api/ping');
    expect(fileToNextPath('pages/api/users/[id].ts')).toBe('/api/users/:id');
  });

  it('extracts exported methods', () => {
    const src = `
      /** List */
      export async function GET() {}
      export const POST = async () => {}
      export { PATCH }
    `;
    const methods = extractMethodsFromSource(src).map((m) => m.method);
    expect(methods).toEqual(expect.arrayContaining(['GET', 'POST', 'PATCH']));
  });

  it('extracts NextAuth destructured handlers', () => {
    const src = `import { handlers } from '@/lib/auth'\nexport const { GET, POST } = handlers\n`;
    expect(extractMethodsFromSource(src).map((m) => m.method).sort()).toEqual(['GET', 'POST']);
  });
});

describe('next fixture scan', () => {
  it('discovers App Router handlers', () => {
    const result = scanProject({ cwd: sample });
    const keys = result.routes.map((r) => `${r.method} ${r.path}`);
    expect(keys).toEqual(
      expect.arrayContaining([
        'GET /api/health',
        'GET /api/users/:id',
        'PATCH /api/users/:id',
        'DELETE /api/users/:id',
        'GET /api/auth/*nextauth',
        'POST /api/auth/*nextauth',
      ]),
    );
    expect(keys).toContain('ALL /api/ping');
    expect(result.routes.length).toBeGreaterThanOrEqual(7);
  });
});
