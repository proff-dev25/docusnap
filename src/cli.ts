#!/usr/bin/env node
import { mkdirSync, readFileSync, watch, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Command } from 'commander';
import { loadSettings } from './config.js';
import { generate, scanProject } from './engine.js';
import { toOpenApiDocument } from './export/openapi.js';
import { toPostmanCollection } from './export/postman.js';

const pkgPath = join(dirname(fileURLToPath(import.meta.url)), '..', 'package.json');
const { version } = JSON.parse(readFileSync(pkgPath, 'utf8')) as { version: string };

const program = new Command();

program
  .name('docusnap')
  .description('Generate frontend + backend Markdown docs from TypeScript/JavaScript sources.')
  .version(version)
  .option('-C, --cwd <path>', 'Project root to scan');

function activeCwd(): string {
  const opts = program.opts<{ cwd?: string }>();
  return resolve(opts.cwd || process.env.DOCUSNAP_CWD || process.cwd());
}

program
  .command('generate')
  .alias('gen')
  .description('Scan routes and write API_README.md (or --out)')
  .option('-o, --out <file>', 'Output markdown path (relative to project root)')
  .option('--stdout', 'Print markdown to stdout instead of writing a file')
  .action((opts: { out?: string; stdout?: boolean }) => {
    try {
      const cwd = activeCwd();
      const settings = loadSettings(cwd);
      if (opts.out) settings.output = opts.out;
      const { result, markdown, outputPath } = generate({ cwd, settings, output: opts.out });
      if (opts.stdout) {
        process.stdout.write(markdown);
      } else {
        console.log(`Wrote ${outputPath}`);
      }
      console.error(
        `api=${result.routes.length}  pages=${result.pages.length}  components=${result.components.length}  models=${result.models.length}  files=${result.scannedFiles.length}` +
          (result.warnings.length ? `  warnings=${result.warnings.length}` : ''),
      );
      for (const w of result.warnings.slice(0, 8)) console.error(`  warn: ${w}`);
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 1;
    }
  });

program
  .command('scan')
  .description('List discovered routes without writing a file')
  .action(() => {
    try {
      const cwd = activeCwd();
      const result = scanProject({ cwd });
      console.log(`root ${result.root}`);
      console.log(
        `files ${result.scannedFiles.length}  api ${result.routes.length}  pages ${result.pages.length}  components ${result.components.length}  models ${result.models.length}`,
      );
      if (result.pages.length) {
        console.log('frontend pages:');
        for (const p of result.pages.slice(0, 40)) {
          console.log(`  ${p.path.padEnd(40)}  ${p.framework}  ${p.sourceFile}`);
        }
        if (result.pages.length > 40) console.log(`  … +${result.pages.length - 40} more`);
      }
      if (result.routes.length) {
        console.log('backend api:');
        for (const r of result.routes) {
          console.log(
            `  ${r.method.padEnd(6)} ${r.path.padEnd(40)}  ${r.sourceFile}${r.sourceLine ? `:${r.sourceLine}` : ''}`,
          );
        }
      }
      if (!result.routes.length && !result.pages.length && !result.components.length) {
        console.error('No frontend or backend routes found. Adjust include_globs in .docusnap.toml');
        process.exitCode = 1;
      }
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 1;
    }
  });

program
  .command('watch')
  .description('Regenerate markdown when route sources change')
  .option('-o, --out <file>', 'Output markdown path')
  .action((opts: { out?: string }) => {
    const cwd = activeCwd();
    const run = () => {
      try {
        const { outputPath, result } = generate({ cwd, output: opts.out });
        console.log(
          `[docusnap] ${new Date().toISOString()} wrote ${outputPath} (api=${result.routes.length} pages=${result.pages.length})`,
        );
      } catch (err) {
        console.error(err instanceof Error ? err.message : String(err));
      }
    };
    run();
    console.error(`Watching ${cwd} (Ctrl+C to stop)`);
    watch(cwd, { recursive: true }, (_event, filename) => {
      if (!filename) return;
      if (/node_modules|dist|\.git|API_README|__pycache__|vendor/.test(filename)) return;
      if (!/\.(ts|tsx|js|jsx|mts|cts|php|py|prisma)$/.test(filename)) return;
      run();
    });
  });

program
  .command('doctor')
  .description('Show scan targets and config for the project')
  .action(() => {
    try {
      const cwd = activeCwd();
      const settings = loadSettings(cwd);
      const result = scanProject({ cwd, settings });
      console.log(`DocuSnap ${version}`);
      console.log(`root                   ${cwd}`);
      console.log(`output                 ${settings.output}`);
      console.log(`group_by               ${settings.groupBy}`);
      console.log(`include_prisma         ${settings.includePrisma}`);
      console.log(`scanned files          ${result.scannedFiles.length}`);
      console.log(`backend api routes     ${result.routes.length}`);
      console.log(`frontend pages         ${result.pages.length}`);
      console.log(`ui components          ${result.components.length}`);
      console.log(`prisma models          ${result.models.length}`);
      if (result.scannedFiles.length) {
        console.log('sample files:');
        for (const f of result.scannedFiles.slice(0, 10)) console.log(`  ${f}`);
      }
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 1;
    }
  });

program
  .command('openapi')
  .description('Export scanned API routes as OpenAPI 3 JSON')
  .option('-o, --out <file>', 'Output path', 'openapi.json')
  .action((opts: { out?: string }) => {
    try {
      const cwd = activeCwd();
      const settings = loadSettings(cwd);
      const result = scanProject({ cwd, settings });
      const doc = toOpenApiDocument(result, {
        title: settings.title,
        baseUrl: settings.baseUrl,
      });
      const out = resolve(cwd, opts.out || 'openapi.json');
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, `${JSON.stringify(doc, null, 2)}\n`, 'utf8');
      console.log(`Wrote ${out} (${result.routes.length} paths)`);
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 1;
    }
  });

program
  .command('postman')
  .description('Export scanned API routes as a Postman Collection v2.1')
  .option('-o, --out <file>', 'Output path', 'postman.collection.json')
  .action((opts: { out?: string }) => {
    try {
      const cwd = activeCwd();
      const settings = loadSettings(cwd);
      const result = scanProject({ cwd, settings });
      const col = toPostmanCollection(result, {
        title: settings.title,
        baseUrl: settings.baseUrl || 'http://localhost:3000',
      });
      const out = resolve(cwd, opts.out || 'postman.collection.json');
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, `${JSON.stringify(col, null, 2)}\n`, 'utf8');
      console.log(`Wrote ${out} (${result.routes.length} requests)`);
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 1;
    }
  });

program
  .command('ui')
  .description('Open local DocuSnap preview (docs + generated API markdown)')
  .option('-p, --port <number>', 'Port', '4188')
  .option('--no-open', 'Do not open a browser tab')
  .action(async (opts: { port?: string; open?: boolean }) => {
    try {
      const cwd = activeCwd();
      const { startServer } = await import('./serve.js');
      const port = Number(opts.port || 4188);
      const { url } = await startServer({ port, cwd });
      console.log(`DocuSnap UI  ${url}`);
      console.log(`Project      ${cwd}`);
      console.log('Stop with Ctrl+C');
      if (opts.open !== false) {
        const { spawnSync } = await import('node:child_process');
        const opener =
          process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open';
        spawnSync(opener, [url], { stdio: 'ignore', shell: process.platform === 'win32' });
      }
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 1;
    }
  });

program.parseAsync(process.argv).catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
