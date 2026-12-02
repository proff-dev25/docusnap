# DocuSnap — Usage

## Why

Hand-maintained app docs drift. DocuSnap regenerates a **frontend + backend** Markdown
reference from your source tree across common stacks (Express/Nest/Next, Laravel, FastAPI,
Django, monorepos) so onboarding, PR reviews, and wikis stay accurate.

## Install

```bash
cd docusnap
npm install
npm run build
npm link   # optional
```

## Demo fixtures

```bash
npm run demo
# Express sample → fixtures/express-sample/API_README.md

docusnap -C fixtures/next-sample scan
docusnap -C fixtures/nest-sample scan
docusnap -C fixtures/laravel-sample scan
docusnap -C fixtures/fastapi-sample scan
docusnap -C fixtures/django-sample scan
docusnap -C fixtures/mern-monorepo scan
```

## Connect another project

1. Use an **absolute** project root (`pwd` in that repo).
2. Optional: copy `.docusnap.toml.example` → `.docusnap.toml`.
   - Leave globs alone for default layouts.
   - Set `monorepo = true` (default) so `apps/*` / `packages/*` / `api` / `web` are scanned.
   - Set `base_url` if you want absolute paths in Markdown / OpenAPI.
3. Run:

```bash
cd /path/to/your-app
docusnap doctor
docusnap scan
docusnap generate -o API_README.md
docusnap openapi -o openapi.json
docusnap postman -o postman.collection.json
docusnap watch -o API_README.md
```

Works with:

| Stack | What is scanned |
| --- | --- |
| Express / MERN | `routes/`, `app.use` mounts |
| NestJS | `@Controller` / `@Get`… |
| Next.js | `app/**/page`, `route.ts`, `pages/api` |
| Laravel | `routes/*.php` (`Route::get`, resources) |
| FastAPI | `@app.get` / `@router.post` (+ router prefix) |
| Django | `urls.py` `path()` / DRF `@api_view` |
| Monorepo | Multiple package roots merged into one report |

Extra signals: Zod/Joi body fields, auth middleware hints, page→API call graph, VS Code source links.

## Your project (UI)

```bash
npm run ui:install
npm run ui:dev
# http://127.0.0.1:5188
```

1. Paste absolute path → **Scan project**
2. Confirm counts (api / pages / components / call edges / models)
3. Use **Call graph** filter for fetch/axios edges; click sources to open in VS Code
4. **Generate docs** → preview + write `API_README.md` in that project
5. Export PDF / OpenAPI / Postman as needed
6. Change a route → Scan again → **Changed** filter

## What “catching changes” means

- **UI:** each successful scan stores a snapshot in `localStorage` keyed by project root.
- **CLI watch:** rewrites Markdown when `.ts`/`.tsx`/`.js`/`.jsx`/`.php`/`.py`/`.prisma` change.
- **CI:** use the composite action under `action/` or copy [examples/github-stale-docs.yml](../examples/github-stale-docs.yml).

## Test

```bash
npm test
npm run typecheck
```

## More

- Feature list: [FEATURES.md](./FEATURES.md)
- In-app guide: `/docs`
- Creator (footer): `/creator`
