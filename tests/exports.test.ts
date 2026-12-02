import { describe, expect, it } from 'vitest';
import { toOpenApiDocument } from '../src/export/openapi.js';
import { toPostmanCollection } from '../src/export/postman.js';
import type { ScanResult } from '../src/types.js';

const sample: ScanResult = {
  root: '/tmp/app',
  scannedFiles: [],
  warnings: [],
  generatedAt: '2026-01-01T00:00:00.000Z',
  models: [],
  pages: [],
  components: [],
  callGraph: [],
  packages: [],
  routes: [
    {
      method: 'GET',
      path: '/api/users/:id',
      group: 'users',
      summary: 'Get user',
      sourceFile: 'routes/users.ts',
      sourceLine: 10,
      params: [{ name: 'id', in: 'path', type: 'string', required: true }],
      middleware: [],
      auth: 'Bearer / Authorization header',
      framework: 'express',
      bodySchema: [{ name: 'note', type: 'string', required: false }],
    },
  ],
};

describe('exports', () => {
  it('builds openapi paths', () => {
    const doc = toOpenApiDocument(sample, { title: 'Demo', baseUrl: 'https://api.test' });
    expect(doc.openapi).toBe('3.0.3');
    expect((doc.paths as Record<string, unknown>)['/api/users/{id}']).toBeTruthy();
  });

  it('builds postman collection', () => {
    const col = toPostmanCollection(sample, { title: 'Demo' });
    expect(col.info).toBeTruthy();
    expect(Array.isArray(col.item)).toBe(true);
  });
});
