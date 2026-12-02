import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { extractExpressRegex, groupFromPath, joinPaths, pathParams } from '../src/extract/express.js';
import { generate, scanProject } from '../src/engine.js';

const sample = resolve(__dirname, '../fixtures/express-sample');

describe('path helpers', () => {
  it('joins mount prefixes', () => {
    expect(joinPaths('/api/users', '/')).toBe('/api/users');
    expect(joinPaths('/api/users', '/:id')).toBe('/api/users/:id');
    expect(joinPaths('', '/health')).toBe('/health');
  });

  it('extracts path params', () => {
    expect(pathParams('/api/users/:id')).toEqual([
      expect.objectContaining({ name: 'id', in: 'path' }),
    ]);
  });

  it('groups by first segment', () => {
    expect(groupFromPath('/api/users/:id')).toBe('users');
    expect(groupFromPath('/health')).toBe('health');
  });
});

describe('regex extractor', () => {
  it('parses simple router calls', () => {
    const src = `
      const r = Router();
      app.use('/api/items', r);
      r.get('/', list);
      r.post('/:id', getOne);
    `;
    const routes = extractExpressRegex('x.ts', '/tmp', src);
    expect(routes.some((r) => r.method === 'GET' && r.path === '/api/items')).toBe(true);
  });
});

describe('fixture scan', () => {
  it('discovers sample Express routes with mounts', () => {
    const result = scanProject({ cwd: sample });
    expect(result.routes.length).toBeGreaterThanOrEqual(7);
    const methods = result.routes.map((r) => `${r.method} ${r.path}`);
    expect(methods).toEqual(
      expect.arrayContaining([
        'GET /health',
        'GET /api/users',
        'GET /api/users/:id',
        'POST /api/users',
        'GET /api/orders',
        'POST /api/orders',
      ]),
    );
    expect(result.models.map((m) => m.name).sort()).toEqual(['Order', 'User']);
  });

  it('writes markdown with overview table', () => {
    const { markdown, result } = generate({
      cwd: sample,
      output: 'API_README.md',
    });
    expect(result.routes.length).toBeGreaterThan(0);
    expect(markdown).toContain('# Express Sample API');
    expect(markdown).toContain('| Method | Path |');
    expect(markdown).toContain('GET');
    expect(markdown).toContain('/api/users');
    expect(markdown).toContain('## Data models (Prisma)');
    expect(markdown).toContain('User');
  });
});
