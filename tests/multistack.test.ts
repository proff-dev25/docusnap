import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { extractCallGraph } from '../src/extract/callgraph.js';
import { detectAuth, extractJoiFields, extractZodFields } from '../src/extract/enrich.js';
import { extractLaravelFromSource, laravelPathToExpress } from '../src/extract/laravel.js';
import {
  extractDjangoFromSource,
  extractFastApiFromSource,
} from '../src/extract/python.js';
import { generate, scanProject } from '../src/engine.js';
import { discoverPackageRoots } from '../src/monorepo.js';

const laravel = resolve(__dirname, '../fixtures/laravel-sample');
const fastapi = resolve(__dirname, '../fixtures/fastapi-sample');
const django = resolve(__dirname, '../fixtures/django-sample');
const monorepo = resolve(__dirname, '../fixtures/mern-monorepo');

describe('Laravel extractor', () => {
  it('normalizes path params', () => {
    expect(laravelPathToExpress('/users/{id}')).toBe('/users/:id');
    expect(laravelPathToExpress('/users/{id?}')).toBe('/users/:id');
  });

  it('parses Route::get and apiResource', () => {
    const src = `
      Route::prefix('api')->group(function () {
        Route::get('/health', 'HealthController');
        Route::apiResource('posts', 'PostController');
      });
    `;
    const routes = extractLaravelFromSource(src, 'routes/api.php');
    expect(routes.some((r) => r.method === 'GET' && r.path === '/api/health')).toBe(true);
    expect(routes.some((r) => r.method === 'GET' && r.path === '/api/posts')).toBe(true);
    expect(routes.some((r) => r.method === 'DELETE' && r.path === '/api/posts/:id')).toBe(true);
    expect(routes.every((r) => r.framework === 'laravel')).toBe(true);
  });

  it('scans laravel-sample fixture', () => {
    const result = scanProject({ cwd: laravel });
    expect(result.routes.length).toBeGreaterThanOrEqual(5);
    const keys = result.routes.map((r) => `${r.method} ${r.path}`);
    expect(keys).toEqual(
      expect.arrayContaining([
        'GET /api/health',
        'GET /api/users',
        'POST /api/users',
        'GET /api/orders',
      ]),
    );
    expect(result.routes.every((r) => r.framework === 'laravel')).toBe(true);
  });
});

describe('FastAPI / Django extractors', () => {
  it('parses FastAPI decorators + router prefix', () => {
    const src = `
router = APIRouter(prefix="/api")
@app.get("/health")
def health(): pass
@router.get("/users/{user_id}")
async def get_user(user_id: int): pass
`;
    const routes = extractFastApiFromSource(src, 'main.py');
    expect(routes.some((r) => r.path === '/health' && r.method === 'GET')).toBe(true);
    expect(routes.some((r) => r.path === '/api/users/:user_id' && r.method === 'GET')).toBe(true);
  });

  it('parses Django urls.py', () => {
    const src = `
urlpatterns = [
  path('api/users/<int:pk>/', views.user_detail),
]
`;
    const routes = extractDjangoFromSource(src, 'urls.py');
    expect(routes.some((r) => r.path === '/api/users/:pk')).toBe(true);
  });

  it('scans fastapi-sample fixture', () => {
    const result = scanProject({ cwd: fastapi });
    expect(result.routes.length).toBeGreaterThanOrEqual(4);
    expect(result.routes.some((r) => r.framework === 'fastapi' && r.path === '/health')).toBe(true);
    expect(result.routes.some((r) => r.path === '/api/users')).toBe(true);
  });

  it('scans django-sample fixture', () => {
    const result = scanProject({ cwd: django });
    expect(result.routes.length).toBeGreaterThanOrEqual(3);
    expect(result.routes.some((r) => r.path.includes('/api/users'))).toBe(true);
    expect(result.routes.some((r) => r.framework === 'django')).toBe(true);
  });
});

describe('Zod / Joi / auth enrich', () => {
  it('extracts Zod object fields', () => {
    const fields = extractZodFields(`
      const schema = z.object({
        email: z.string(),
        age: z.number().optional(),
      });
    `);
    expect(fields).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'email', type: 'string', required: true }),
        expect.objectContaining({ name: 'age', type: 'number', required: false }),
      ]),
    );
  });

  it('extracts Joi object fields', () => {
    const fields = extractJoiFields(`
      Joi.object({
        name: Joi.string(),
        role: Joi.string().optional(),
      })
    `);
    expect(fields.find((f) => f.name === 'name')?.required).toBe(true);
    expect(fields.find((f) => f.name === 'role')?.required).toBe(false);
  });

  it('detects auth from middleware', () => {
    expect(
      detectAuth({
        method: 'GET',
        path: '/x',
        group: 'x',
        sourceFile: 'a.ts',
        params: [],
        middleware: ['requireAuth'],
      }),
    ).toMatch(/Authenticated/);
  });
});

describe('call graph', () => {
  it('finds fetch targets', () => {
    const root = resolve(__dirname, '../fixtures/mern-monorepo/apps/web');
    const file = resolve(root, 'src/App.tsx');
    const links = extractCallGraph(
      [file],
      root,
      [{ path: '/items', group: 'items', framework: 'react-router', sourceFile: 'src/App.tsx', params: [] }],
    );
    expect(links.some((l) => l.toPath === '/api/items')).toBe(true);
  });
});

describe('monorepo', () => {
  it('discovers apps/* packages', () => {
    const pkgs = discoverPackageRoots(monorepo);
    expect(pkgs.some((p) => p.name === 'apps/api')).toBe(true);
    expect(pkgs.some((p) => p.name === 'apps/web')).toBe(true);
  });

  it('merges package scans', () => {
    const result = scanProject({ cwd: monorepo });
    expect(result.packages.length).toBeGreaterThanOrEqual(2);
    expect(result.routes.some((r) => r.path.includes('items') || r.sourceFile.includes('items'))).toBe(
      true,
    );
    expect(result.callGraph.length).toBeGreaterThanOrEqual(0);
    const { markdown } = generate({ cwd: monorepo, write: false });
    expect(markdown).toContain('Monorepo packages');
  });
});
