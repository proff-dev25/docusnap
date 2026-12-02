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

  it('walks mockflow-api style trees when pointed at open-source/mockflow-api', () => {
    const root = resolve(__dirname, '../../mockflow-api');
    const files = walkFiles(
      root,
      ['**/routes/**/*.{ts,js}', '**/server/src/**/*.{ts,js}', '**/server/**/app.{ts,js}'],
      ['**/node_modules/**', '**/dist/**'],
    );
    expect(files.some((f) => f.includes('mocks.ts'))).toBe(true);
    expect(files.some((f) => f.includes('app.ts'))).toBe(true);
  });
});
