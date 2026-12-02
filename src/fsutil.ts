import { existsSync, readdirSync, statSync } from 'node:fs';
import { basename, extname, join, relative, resolve } from 'node:path';

/** Expand `{ts,js}` style braces into concrete patterns. */
export function expandBraces(pattern: string): string[] {
  const m = /\{([^{}]+)\}/.exec(pattern);
  if (!m || m.index === undefined) return [pattern];
  const before = pattern.slice(0, m.index);
  const after = pattern.slice(m.index + m[0].length);
  const alts = m[1]!.split(',').map((s) => s.trim()).filter(Boolean);
  return alts.flatMap((alt) => expandBraces(`${before}${alt}${after}`));
}

function matchOne(path: string, pattern: string): boolean {
  const normalized = path.replace(/\\/g, '/');
  let p = pattern.replace(/\\/g, '/');
  // Escape regex meta except glob stars/question
  p = p.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  p = p.replace(/\*\*\//g, '::GS_SLASH::');
  p = p.replace(/\*\*/g, '::GS::');
  p = p.replace(/\*/g, '[^/]*');
  p = p.replace(/\?/g, '[^/]');
  p = p.replace(/::GS_SLASH::/g, '(?:.*/)?');
  p = p.replace(/::GS::/g, '.*');
  return new RegExp(`^${p}$`, 'i').test(normalized);
}

export function matchGlob(path: string, pattern: string): boolean {
  return expandBraces(pattern).some((p) => matchOne(path, p));
}

export function walkFiles(
  root: string,
  include: string[],
  exclude: string[],
  options?: { skipDirs?: string[] },
): string[] {
  const absRoot = resolve(root);
  const skip = new Set((options?.skipDirs ?? []).map((d) => resolve(d)));
  const out: string[] = [];

  function walk(dir: string): void {
    if (!existsSync(dir)) return;
    const absDir = resolve(dir);
    if (skip.has(absDir) && absDir !== absRoot) return;
    let entries: string[];
    try {
      entries = readdirSync(dir);
    } catch {
      return;
    }
    for (const name of entries) {
      if (name === 'node_modules' || name === '.git' || name === 'dist' || name === 'coverage') continue;
      const full = join(dir, name);
      let st;
      try {
        st = statSync(full);
      } catch {
        continue;
      }
      if (st.isDirectory()) {
        if (skip.has(resolve(full))) continue;
        walk(full);
        continue;
      }
      if (!st.isFile()) continue;
      const rel = relative(absRoot, full).replace(/\\/g, '/');
      if (exclude.some((g) => matchGlob(rel, g) || matchGlob(basename(rel), g))) continue;
      const ext = extname(rel).toLowerCase();
      if (!['.ts', '.js', '.mts', '.cts', '.tsx', '.jsx', '.php', '.py'].includes(ext)) continue;
      if (include.length && !include.some((g) => matchGlob(rel, g))) continue;
      out.push(full);
    }
  }

  walk(absRoot);
  return out.sort();
}

export function assertProjectDir(cwd: string): string {
  const abs = resolve(cwd.trim());
  if (!existsSync(abs)) {
    throw new Error(`Path does not exist: ${abs}`);
  }
  const st = statSync(abs);
  if (!st.isDirectory()) {
    throw new Error(`Path is not a directory: ${abs}`);
  }
  return abs;
}
