import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <div className="card doc-step">
      <div className="doc-step-n">{n}</div>
      <div className="stack">
        <h3>{title}</h3>
        <div className="body-text">{children}</div>
      </div>
    </div>
  );
}

export function DocsPage() {
  return (
    <article className="page-doc">
      <header className="page-hero">
        <p className="eyebrow">Guide</p>
        <h1>DocuSnap — what it is and what to do</h1>
        <p className="lede">
          DocuSnap is an open-source <strong>multi-stack documentation generator</strong>. Point it at a real
          project folder; it scans UI pages, components, Express / Nest / Next / Laravel / FastAPI / Django
          APIs, monorepo packages, auth &amp; schema hints, and page→API edges — then writes Markdown (plus
          PDF, OpenAPI, and Postman from the UI) with <strong>CLI ↔ UI parity</strong>.
        </p>
      </header>

      <section className="stack">
        <h2>Why this project exists</h2>
        <ul className="doc-list">
          <li>
            <strong>Stop docs drift</strong> — regenerate from Express, Nest, Next, Laravel, FastAPI, Django,
            and UI routes instead of editing Markdown by hand.
          </li>
          <li>
            <strong>See the whole app</strong> — frontend pages + components and backend endpoints in one
            report.
          </li>
          <li>
            <strong>Ship faster reviews</strong> — overview tables, curl examples, access hints, Prisma
            models.
          </li>
          <li>
            <strong>Catch changes</strong> — re-scan the same path; the Workspace compares against the last
            snapshot and highlights added/removed routes.
          </li>
          <li>
            <strong>Export for tooling</strong> — Markdown, styled PDF, OpenAPI JSON, Postman collection.
          </li>
        </ul>
      </section>

      <section className="stack">
        <h2>Where to open the app</h2>
        <div className="body-text">
          <p>
            While developing, use the Workspace UI here:{' '}
            <a href="http://127.0.0.1:5188">http://127.0.0.1:5188</a>
          </p>
          <p>
            Port <code>4188</code> is the local API that runs scans and generates — not a docs site. Start
            both with <code>npm run ui:dev</code> from the <code>docusnap</code> repo.
          </p>
        </div>
      </section>

      <section className="stack">
        <h2>Menu explained</h2>
        <div className="card table-scroll unbounded">
          <table className="route-table">
            <thead>
              <tr>
                <th>Menu</th>
                <th>What it does</th>
                <th>What you enter</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Workspace</td>
                <td>Scan a project and generate docs with the same engine as the CLI</td>
                <td>Absolute project path (<code>pwd</code>)</td>
              </tr>
              <tr>
                <td>Docs</td>
                <td>This guide</td>
                <td>Read only</td>
              </tr>
              <tr>
                <td>Creator</td>
                <td>About the open-source author</td>
                <td>Links &amp; contact</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="stack">
        <h2>What it scans</h2>
        <ul className="doc-list">
          <li>
            <strong>Frontend:</strong> Next.js <code>app/**/page.tsx</code>, Pages Router UI files, React
            Router <code>path=</code> declarations, components under <code>components/</code> /{' '}
            <code>features/</code> / <code>views/</code>.
          </li>
          <li>
            <strong>Backend:</strong> Express / MERN, NestJS <code>@Controller</code>, Next.js{' '}
            <code>route.ts</code> / <code>pages/api</code>, Laravel <code>routes/*.php</code>, FastAPI
            decorators, Django <code>urls.py</code>.
          </li>
          <li>
            <strong>Signals:</strong> Zod/Joi body fields, auth middleware hints, <code>fetch</code>/
            <code>axios</code> call graph, monorepo package roots.
          </li>
          <li>
            <strong>Data:</strong> Prisma <code>schema.prisma</code> models (optional).
          </li>
        </ul>
      </section>

      <section className="stack">
        <h2>What to do — step by step</h2>

        <Step n={1} title="Install &amp; verify">
          <pre>{`cd docusnap
npm install
npm run build
npm test`}</pre>
          <p>
            Demo fixtures: <code>npm run demo</code> (Express sample →{' '}
            <code>fixtures/express-sample/API_README.md</code>). Also try{' '}
            <code>docusnap -C fixtures/laravel-sample scan</code>,{' '}
            <code>fixtures/fastapi-sample</code>, <code>fixtures/mern-monorepo</code>, and the Nest / Next /
            Django samples.
          </p>
        </Step>

        <Step n={2} title="Connect any project (not a library install)">
          <p>
            In that repo run <code>pwd</code> and paste the absolute path into Workspace (or{' '}
            <code>docusnap -C /that/path generate</code>). Paths must be absolute folders — not GitHub URLs.
          </p>
          <p>
            Optional: copy <code>.docusnap.toml.example</code> → <code>.docusnap.toml</code>. Keep{' '}
            <code>monorepo = true</code> for workspaces under <code>apps/</code> / <code>packages/</code>.
          </p>
          <pre>{`# from the docusnap repo (or after npm link)
docusnap -C /absolute/path/to/your-app doctor
docusnap -C /absolute/path/to/your-app scan
docusnap -C /absolute/path/to/your-app generate -o API_README.md`}</pre>
          <p>
            Or open the <Link to="/">Workspace</Link>: paste the same absolute path →{' '}
            <strong>Scan project</strong>.
          </p>
        </Step>

        <Step n={3} title="Quick start (CLI)">
          <pre>{`npm link
cd /absolute/path/to/your-app
docusnap doctor
docusnap scan
docusnap generate -o API_README.md
docusnap openapi -o openapi.json
docusnap postman -o postman.collection.json
docusnap watch -o API_README.md`}</pre>
          <ul className="doc-list">
            <li>
              <code>doctor</code> — scan targets + config for the project
            </li>
            <li>
              <code>scan</code> — list discovered routes without writing a file
            </li>
            <li>
              <code>generate</code> — write Markdown reference (overview, TOC, curl, access, Prisma)
            </li>
            <li>
              <code>openapi</code> / <code>postman</code> — OpenAPI 3 and Postman Collection v2.1
            </li>
            <li>
              <code>watch</code> — regenerate when <code>.ts</code>/<code>.tsx</code>/<code>.js</code>/
              <code>.jsx</code>/<code>.php</code>/<code>.py</code>/<code>.prisma</code> change
            </li>
          </ul>
        </Step>

        <Step n={4} title="Quick start (UI) — same capabilities">
          <pre>{`npm run ui:install && npm run ui:dev
# → http://127.0.0.1:5188  (API :4188)`}</pre>
          <ol className="doc-list">
            <li>
              In a terminal: <code>cd /path/to/your-app && pwd</code> — copy the absolute path.
            </li>
            <li>
              Paste into Workspace → <strong>Scan project</strong>. Confirm API / pages / components /
              call edges / models counts.
            </li>
            <li>
              Click <strong>Generate docs</strong> — writes <code>API_README.md</code> inside{' '}
              <em>that</em> project.
            </li>
            <li>
              Optionally download PDF, or export OpenAPI / Postman for API clients.
            </li>
            <li>
              Change a route in the app → Scan again → use the <strong>Changed</strong> filter to see what
              moved.
            </li>
          </ol>
          <p>
            The demo fixture is only used if you paste <code>…/docusnap/fixtures/…</code>.
          </p>
        </Step>

        <Step n={5} title="Workspace features">
          <ul className="doc-list">
            <li>
              <strong>Project map</strong> — frontend pages and backend APIs side by side, with independent
              scrolling panels.
            </li>
            <li>
              <strong>Search &amp; filters</strong> — All / Frontend / Backend / Call graph / Changed.
            </li>
            <li>
              <strong>VS Code links</strong> — click a source path to open the file (when the editor supports{' '}
              <code>vscode://</code>).
            </li>
            <li>
              <strong>Change radar</strong> — local snapshot per project root; highlights new and removed
              routes after each scan.
            </li>
            <li>
              <strong>Doc coverage</strong> — share of API routes that carry a useful summary.
            </li>
            <li>
              <strong>Exports</strong> — Markdown, PDF, OpenAPI 3 JSON, Postman Collection v2.1.
            </li>
            <li>
              <strong>Formatted preview</strong> — rendered HTML of the generated Markdown (or raw Source).
            </li>
          </ul>
        </Step>

        <Step n={6} title="Configure a target repo">
          <p>
            Copy <code>.docusnap.toml.example</code> to <code>.docusnap.toml</code> in the project you
            scan. Tune <code>include_globs</code>, <code>exclude_globs</code>, <code>title</code>,{' '}
            <code>base_url</code>, <code>output</code>, <code>monorepo</code>, and Prisma options.
          </p>
          <p>
            Leave defaults for common layouts; set <code>monorepo = true</code> (default) so{' '}
            <code>apps/*</code> / <code>packages/*</code> / <code>api</code> / <code>web</code> are
            scanned. Set <code>base_url</code> if you want absolute paths in Markdown / OpenAPI.
          </p>
        </Step>

        <Step n={7} title="CI: fail when docs are stale">
          <p>
            Composite Action: use <code>action/action.yml</code> (path <code>./docusnap/action</code> or
            wherever this repo is checked out). Or copy{' '}
            <code>examples/github-stale-docs.yml</code> into the app repo.
          </p>
          <pre>{`# Manual sketch
docusnap generate -o docs/API.md
git diff --exit-code docs/API.md

# Or publish the generated file on every merge so the wiki matches main.`}</pre>
          <p>
            Example workflow inputs: <code>project-path</code>, <code>output</code> (default{' '}
            <code>API_README.md</code>).
          </p>
        </Step>
      </section>

      <section className="stack">
        <h2>Feature set</h2>
        <ul className="stack">
          <li className="card stack">
            <h3>Multi-stack scan</h3>
            <p className="body-text tight">
              Express/MERN, NestJS, Next.js, Laravel (<code>routes/*.php</code>), FastAPI, Django{' '}
              <code>urls.py</code> — plus monorepo roots.
            </p>
          </li>
          <li className="card stack">
            <h3>Zod / Joi + auth hints</h3>
            <p className="body-text tight">
              Inferred request fields near handlers → Markdown + OpenAPI. Middleware names and path
              heuristics (NextAuth / Sanctum-style cues).
            </p>
          </li>
          <li className="card stack">
            <h3>Page → API call graph</h3>
            <p className="body-text tight">
              <code>fetch</code> / <code>axios</code> string literals linked to UI pages; filter in Workspace.
            </p>
          </li>
          <li className="card stack">
            <h3>Change radar + watch</h3>
            <p className="body-text tight">
              UI snapshot per project root; CLI <code>watch</code> regenerates while you edit sources.
            </p>
          </li>
          <li className="card stack">
            <h3>Markdown / PDF / OpenAPI / Postman</h3>
            <p className="body-text tight">
              Same scan feeds all exports — CLI commands and UI toolbar buttons.
            </p>
          </li>
          <li className="card stack">
            <h3>GitHub Action</h3>
            <p className="body-text tight">
              Composite at <code>action/action.yml</code> plus example workflow — fail PRs when Markdown
              drifts.
            </p>
          </li>
        </ul>
      </section>

      <section className="stack">
        <h2>Useful flags</h2>
        <div className="card table-scroll unbounded">
          <table className="route-table">
            <thead>
              <tr>
                <th>Flag / command</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>-C, --cwd</td>
                <td>Project root to scan</td>
              </tr>
              <tr>
                <td>generate -o</td>
                <td>Markdown output path (default API_README.md)</td>
              </tr>
              <tr>
                <td>openapi -o</td>
                <td>OpenAPI 3 JSON export</td>
              </tr>
              <tr>
                <td>postman -o</td>
                <td>Postman Collection v2.1 export</td>
              </tr>
              <tr>
                <td>watch -o</td>
                <td>Live regenerate on source changes</td>
              </tr>
              <tr>
                <td>doctor</td>
                <td>Show scan targets and config</td>
              </tr>
              <tr>
                <td>.docusnap.toml</td>
                <td>Globs, monorepo, base_url, title, output, Prisma</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="stack">
        <h2>Quick checklist</h2>
        <ul className="doc-checklist">
          <li>UI opens on http://127.0.0.1:5188 (API :4188)</li>
          <li>
            <code>npm run demo</code> writes fixtures/express-sample/API_README.md
          </li>
          <li>
            <code>docusnap doctor</code> reports scan targets for a project path
          </li>
          <li>Workspace scan of an absolute path shows API / pages / components counts</li>
          <li>Generate docs writes Markdown into that project</li>
          <li>Re-scan after a route change → Changed filter highlights diffs</li>
          <li>
            <code>openapi</code> / <code>postman</code> export from CLI or UI
          </li>
          <li>CI Action or example workflow fails when docs drift</li>
        </ul>
      </section>

      <section className="card stack">
        <h2>More reading</h2>
        <p className="body-text">
          Repo files: <code>docs/USAGE.md</code>, <code>docs/FEATURES.md</code>, <code>README.md</code>.
          Creator page: <Link to="/creator">About creator</Link>.
        </p>
      </section>

      <div className="btn-row">
        <Link to="/" className="btn primary">
          Open Workspace
        </Link>
        <Link to="/creator" className="btn">
          About creator
        </Link>
      </div>
    </article>
  );
}
