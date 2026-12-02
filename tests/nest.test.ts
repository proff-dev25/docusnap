import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { extractNestFromSource } from '../src/extract/nest.js';
import { scanProject } from '../src/engine.js';

describe('nest extractor', () => {
  it('parses controller decorators', () => {
    const src = `
      @Controller('items')
      export class ItemsController {
        @Get() list() {}
        @Get(':id') one() {}
        @Post() create() {}
        @Delete(':id') remove() {}
      }
    `;
    const routes = extractNestFromSource(src, 'items.controller.ts');
    const keys = routes.map((r) => `${r.method} ${r.path}`);
    expect(keys).toEqual(
      expect.arrayContaining([
        'GET /items',
        'GET /items/:id',
        'POST /items',
        'DELETE /items/:id',
      ]),
    );
  });

  it('scans nest fixture', () => {
    const cwd = resolve(__dirname, '../fixtures/nest-sample');
    const result = scanProject({ cwd });
    expect(result.routes.map((r) => `${r.method} ${r.path}`)).toEqual(
      expect.arrayContaining(['GET /users', 'GET /users/:id', 'POST /users']),
    );
  });
});
