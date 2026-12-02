import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import type { PrismaModel } from '../types.js';

/**
 * Lightweight Prisma schema parser (models + fields).
 * Enough for API doc cross-links without pulling @prisma/internals.
 */
export function extractPrismaModels(root: string, schemaRel: string): PrismaModel[] {
  const schemaPath = resolve(root, schemaRel);
  if (!existsSync(schemaPath)) return [];

  const text = readFileSync(schemaPath, 'utf8');
  const rel = relative(root, schemaPath).replace(/\\/g, '/') || schemaRel;
  const models: PrismaModel[] = [];

  const modelRe = /model\s+([A-Za-z_][A-Za-z0-9_]*)\s*\{([^}]*)\}/g;
  let m: RegExpExecArray | null;
  while ((m = modelRe.exec(text))) {
    const name = m[1]!;
    const body = m[2]!;
    const fields: PrismaModel['fields'] = [];
    for (const line of body.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('@@')) continue;
      const fm = /^([A-Za-z_][A-Za-z0-9_]*)\s+(\S+)/.exec(trimmed);
      if (!fm) continue;
      const fieldName = fm[1]!;
      let type = fm[2]!;
      const isOptional = type.endsWith('?');
      type = type.replace(/\?$/, '').replace(/\[\]$/, '[]');
      fields.push({
        name: fieldName,
        type,
        isOptional,
        isId: /\b@id\b/.test(trimmed),
      });
    }
    models.push({ name, fields, sourceFile: rel });
  }

  return models;
}
