import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { ApiRoute, BodySchemaField } from '../types.js';

const AUTH_MW = [
  'auth',
  'authenticate',
  'requireAuth',
  'requireUser',
  'isAuthenticated',
  'protect',
  'verifyToken',
  'jwt',
  'passport',
  'session',
  'managementAuth',
  'adminOnly',
  'requireAdmin',
];

/** Infer auth label from middleware names + path + source snippet. */
export function detectAuth(route: ApiRoute, sourceSnippet = ''): string {
  const mw = route.middleware.map((m) => m.toLowerCase());
  if (mw.some((m) => AUTH_MW.some((a) => m.includes(a.toLowerCase())))) {
    return `Authenticated (${route.middleware.join(', ')})`;
  }
  const blob = `${route.path} ${route.sourceFile} ${sourceSnippet}`.toLowerCase();
  if (blob.includes('nextauth') || blob.includes('[...nextauth]')) return 'NextAuth session';
  if (blob.includes('bearer') || blob.includes('authorization')) return 'Bearer / Authorization header';
  if (/(^|\/)admin(\/|$)/.test(route.path)) return 'Admin auth likely required';
  if (/(^|\/)(auth|login|otp|session)(\/|$)/.test(route.path)) return 'Auth / session endpoint';
  if (route.framework === 'laravel' && mw.some((m) => m.includes('auth'))) return 'Laravel auth middleware';
  return route.auth || 'Public or check source';
}

/** Parse Zod object fields: z.object({ email: z.string(), ... }) */
export function extractZodFields(source: string): BodySchemaField[] {
  const fields: BodySchemaField[] = [];
  const obj = /z\.object\(\s*\{([\s\S]*?)\}\s*\)/.exec(source);
  if (!obj) return fields;
  const body = obj[1]!;
  const fieldRe = /([A-Za-z_][\w]*)\s*:\s*z\.(\w+)([^,}]*)/g;
  let m: RegExpExecArray | null;
  while ((m = fieldRe.exec(body))) {
    const chain = m[3] || '';
    const optional = /\.optional\s*\(/.test(chain);
    fields.push({
      name: m[1]!,
      type: m[2]!,
      required: !optional,
    });
  }
  return fields;
}

/** Parse Joi: Joi.object({ email: Joi.string() }) */
export function extractJoiFields(source: string): BodySchemaField[] {
  const fields: BodySchemaField[] = [];
  const obj = /Joi\.object\(\s*\{([\s\S]*?)\}\s*\)/.exec(source);
  if (!obj) return fields;
  const body = obj[1]!;
  const fieldRe = /([A-Za-z_][\w]*)\s*:\s*Joi\.(\w+)([^,}]*)/g;
  let m: RegExpExecArray | null;
  while ((m = fieldRe.exec(body))) {
    const chain = m[3] || '';
    const optional = /\.optional\s*\(/.test(chain);
    fields.push({ name: m[1]!, type: m[2]!, required: !optional });
  }
  return fields;
}

/** Attach auth + nearby Zod/Joi schemas to routes (best-effort). */
export function enrichRoutes(routes: ApiRoute[], root: string): ApiRoute[] {
  const cache = new Map<string, string>();

  const read = (rel: string): string => {
    if (cache.has(rel)) return cache.get(rel)!;
    try {
      const text = readFileSync(resolve(root, rel), 'utf8');
      cache.set(rel, text);
      return text;
    } catch {
      cache.set(rel, '');
      return '';
    }
  };

  return routes.map((route) => {
    const source = read(route.sourceFile);
    const line = route.sourceLine ?? 1;
    const lines = source.split(/\r?\n/);
    const window = lines.slice(Math.max(0, line - 30), line + 40).join('\n');
    const zod = extractZodFields(window).length ? extractZodFields(window) : extractZodFields(source);
    const joi = extractJoiFields(window).length ? extractJoiFields(window) : extractJoiFields(source);
    const bodySchema = zod.length ? zod : joi.length ? joi : route.bodySchema;
    const auth = detectAuth(route, window);
    return {
      ...route,
      auth,
      bodySchema: bodySchema?.length ? bodySchema : undefined,
      framework: route.framework || guessFramework(route.sourceFile),
    };
  });
}

function guessFramework(file: string): string {
  if (file.endsWith('.php')) return 'laravel';
  if (file.endsWith('.py')) return 'python';
  if (/\/app\/.*\/route\./.test(file) || /pages\/api\//.test(file)) return 'next';
  if (/controller/i.test(file)) return 'nest';
  return 'express';
}
