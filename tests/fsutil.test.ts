import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { expandBraces, matchGlob, walkFiles } from '../src/fsutil.js';

describe('glob matching', () => {
  it('expands braces', () => {
    expect(expandBraces('**/*.{ts,js}')).toEqual(['**/*.ts', '**/*.js']);
  });

  it('matches nested route files', () => {
    expect(matchGlob('server/src/routes/mocks.ts', '**/routes/**/*.{ts,js}')).toBe(true);
    expect(matchGlob('server/src/app.ts', '**/server/**/*.ts')).toBe(true);
    expect(matchGlob('src/app.ts', 'src/**/*.ts')).toBe(true);
  });

  it('walks in-repo fixture trees (Express + MERN-style globs)', () => {
    const expressRoot = resolve(__dirname, '../fixtures/express-sample');
    const expressFiles = walkFiles(
      expressRoot,
      ['**/routes/**/*.{ts,js}', '**/src/**/app.{ts,js}', 'src/**/*.{ts,js}'],
      ['**/node_modules/**', '**/dist/**'],
    );
    expect(expressFiles.some((f) => f.includes('users.ts'))).toBe(true);
    expect(expressFiles.some((f) => f.includes('app.ts'))).toBe(true);

    const mernRoot = resolve(__dirname, '../fixtures/mern-monorepo');
    const mernFiles = walkFiles(
      mernRoot,
      ['**/routes/**/*.{ts,js}', '**/apps/api/**/*.{ts,js}'],
      ['**/node_modules/**', '**/dist/**'],
    );
    expect(mernFiles.some((f) => f.includes('items.ts'))).toBe(true);
    expect(mernFiles.some((f) => f.includes('app.ts'))).toBe(true);
  });
});
