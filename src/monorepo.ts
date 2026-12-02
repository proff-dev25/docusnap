import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const PACKAGE_DIRS = ['apps', 'packages', 'services', 'backend', 'frontend', 'web', 'api', 'server', 'client'];

/**
 * Discover monorepo package roots (directories with package.json / composer.json / pyproject.toml).
 * Always includes the repo root itself first.
 */
export function discoverPackageRoots(cwd: string): Array<{ name: string; root: string }> {
  const abs = resolve(cwd);
  const out: Array<{ name: string; root: string }> = [
    { name: abs.split(/[/\\]/).filter(Boolean).pop() || 'root', root: abs },
  ];
  const seen = new Set([abs]);

  for (const dirName of PACKAGE_DIRS) {
    const base = join(abs, dirName);
    if (!existsSync(base) || !statSync(base).isDirectory()) continue;
    let entries: string[] = [];
    try {
      entries = readdirSync(base);
    } catch {
      continue;
    }
    for (const name of entries) {
      if (name.startsWith('.')) continue;
      const child = join(base, name);
      try {
        if (!statSync(child).isDirectory()) continue;
      } catch {
        continue;
      }
      if (
        existsSync(join(child, 'package.json')) ||
        existsSync(join(child, 'composer.json')) ||
        existsSync(join(child, 'pyproject.toml')) ||
        existsSync(join(child, 'routes')) ||
        existsSync(join(child, 'src')) ||
        existsSync(join(child, 'app'))
      ) {
        if (!seen.has(child)) {
          seen.add(child);
          out.push({ name: `${dirName}/${name}`, root: child });
        }
      }
    }
  }

  return out;
}
