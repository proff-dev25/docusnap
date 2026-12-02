import type { RouteParam } from '../types.js';

export function joinPaths(base: string, child: string): string {
  if (!base) return child.startsWith('/') ? child : `/${child}`;
  if (!child || child === '/') return base.replace(/\/+$/, '') || '/';
  const a = base.replace(/\/+$/, '');
  const b = child.startsWith('/') ? child : `/${child}`;
  const joined = `${a}${b}`.replace(/\/{2,}/g, '/');
  return joined || '/';
}

export function pathParams(path: string): RouteParam[] {
  const params: RouteParam[] = [];
  const re =
    /:([A-Za-z_][A-Za-z0-9_]*)|\*([A-Za-z_][A-Za-z0-9_]*)\??|\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(path))) {
    const name = m[1] || m[2] || m[3];
    if (!name) continue;
    params.push({ name, in: 'path', type: 'string', required: true });
  }
  return params;
}

export function groupFromPath(path: string): string {
  const parts = path.split('/').filter(Boolean);
  if (!parts.length) return 'root';
  if (parts[0] === 'api' && parts[1]) return parts[1]!.replace(/^[:*]/, '').replace(/\?$/, '') || 'api';
  return parts[0]!.replace(/^[:*]/, '').replace(/\?$/, '') || 'root';
}
