# DocuSnap

Generate **frontend + backend** Markdown references from real apps — not just Express:

- **UI:** Next.js App/Pages routes, React Router paths, components
- **API:** Express / MERN, NestJS, Next.js `route.ts` / `pages/api`, **Laravel**, **FastAPI**, **Django**
- **Extras:** monorepo multi-root scan, Zod/Joi body schema, auth hints, page→API call graph, VS Code links
- **Data:** optional Prisma models
- **Exports:** Markdown, styled PDF (UI), OpenAPI 3, Postman Collection v2.1
- **Changes:** UI snapshot diff · CLI `watch` · CI stale-doc Action

## Run

```bash
cd docusnap
npm install
npm run build
```

### Demo

```bash
npm run demo
# fixtures/express-sample/API_README.md

docusnap -C fixtures/laravel-sample scan
docusnap -C fixtures/fastapi-sample scan
docusnap -C fixtures/mern-monorepo scan
```

### Your app (CLI)

```bash
npm link
cd /absolute/path/to/your-app
docusnap doctor
docusnap scan
docusnap generate -o API_README.md
docusnap openapi -o openapi.json
docusnap postman -o postman.collection.json
docusnap watch -o API_README.md
```

### UI

```bash
npm run ui:install
npm run ui:dev
# http://127.0.0.1:5188  (API :4188)
```

1. Paste an **absolute** project path (`pwd`) — not a GitHub URL.
2. **Scan project** — confirm api / pages / call edges / components.
3. **Generate docs** — writes into *that* project.
4. **Call graph** filter + source links open in VS Code when supported.
5. Re-scan after code changes → **Changed** filter + change banner.
6. Export PDF / OpenAPI / Postman from the toolbar.

Docs in the app: `/docs` · Creator (footer): `/creator`

## Connect other projects

Point DocuSnap at any repo root. Defaults cover common layouts; override with `.docusnap.toml`:

- `monorepo = true` — also scan `apps/*`, `packages/*`, `services/*`, `api`, `web`, …
- `include_globs` / `exclude_globs` — tighten for unusual trees
- `base_url`, `title`, `output`, Prisma options

See [docs/USAGE.md](docs/USAGE.md) for the full connect checklist.

## Test

```bash
npm test
npm run typecheck
```

## Configure

Copy `.docusnap.toml.example` → `.docusnap.toml` in the target repo.

## CLI

| Command | Purpose |
| --- | --- |
| `generate` / `gen` | Write Markdown project reference |
| `scan` | List frontend pages + backend APIs |
| `openapi` | Write OpenAPI 3 JSON |
| `postman` | Write Postman Collection v2.1 |
| `watch` | Regenerate on source changes |
| `doctor` | Config + scan summary |
| `ui` | Local Workspace / Docs / Creator |

Global: `-C, --cwd <path>` or `DOCUSNAP_CWD`.

## Docs

- [docs/USAGE.md](docs/USAGE.md) — why, connect any project, change catching
- [docs/FEATURES.md](docs/FEATURES.md) — capability table
- In-app `/docs` · Creator `/creator`

## CI

Composite Action: [`action/action.yml`](action/action.yml)

```yaml
# in your app repo
- uses: ./path/to/docusnap/action
  with:
    project-path: .
    output: API_README.md
```

Or copy [examples/github-stale-docs.yml](examples/github-stale-docs.yml):

```bash
docusnap generate -o docs/API.md
git diff --exit-code docs/API.md
```

## License

MIT · Creator: [Anik Paul](https://anik-async.vercel.app/)
