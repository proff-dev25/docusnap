import { describe, expect, it } from 'vitest';
import { renderMarkdown } from '../src/markdown.js';
import type { DocuSnapSettings, ScanResult } from '../src/types.js';

const settings: DocuSnapSettings = {
  includeGlobs: [],
  excludeGlobs: [],
  output: 'API_README.md',
  title: 'Test API',
  baseUrl: 'https://api.example.com',
  groupBy: 'path',
  includePrisma: true,
  prismaSchema: 'prisma/schema.prisma',
  monorepo: false,
};

describe('renderMarkdown', () => {
  it('renders grouped route details', () => {
    const result: ScanResult = {
      root: '/tmp/app',
      scannedFiles: ['src/routes/users.ts'],
      warnings: [],
      generatedAt: '2026-01-01T00:00:00.000Z',
      models: [],
      pages: [
        {
          path: '/users',
          group: 'users',
          framework: 'next-app',
          title: 'Users',
          sourceFile: 'src/app/users/page.tsx',
          params: [],
        },
      ],
      components: [],
      callGraph: [
        {
          fromPage: '/users',
          toPath: '/api/users/:id',
          method: 'GET',
          sourceFile: 'src/app/users/page.tsx',
          sourceLine: 4,
        },
      ],
      packages: [],
      routes: [
        {
          method: 'GET',
          path: '/api/users/:id',
          group: 'users',
          summary: 'Fetch user',
          sourceFile: 'src/routes/users.ts',
          sourceLine: 12,
          params: [{ name: 'id', in: 'path', type: 'string', required: true }],
          middleware: [],
          handlerName: 'getUser',
          framework: 'express',
          auth: 'Authenticated (requireAuth)',
          bodySchema: undefined,
        },
        {
          method: 'POST',
          path: '/api/users',
          group: 'users',
          sourceFile: 'src/routes/users.ts',
          sourceLine: 20,
          params: [],
          middleware: [],
          framework: 'express',
          bodySchema: [
            { name: 'email', type: 'string', required: true },
            { name: 'name', type: 'string', required: true },
          ],
        },
      ],
    };
    const md = renderMarkdown(result, settings);
    expect(md).toContain('# Test API');
    expect(md).toContain('## Project summary');
    expect(md).toContain('https://api.example.com/api/users/:id');
    expect(md).toContain('getUser');
    expect(md).toContain('| `id` | path | `string` | yes |');
    expect(md).toContain('curl -i -X GET');
    expect(md).toContain('Fetch user');
    expect(md).toContain('**Access:**');
    expect(md).toContain('Authenticated (requireAuth)');
    expect(md).toContain('#### Responses');
    expect(md).toContain('## Frontend');
    expect(md).toContain('/users');
    expect(md).toContain('Page → API call graph');
    expect(md).toContain('Request body schema (inferred)');
    expect(md).toContain('vscode://file');
  });
});
