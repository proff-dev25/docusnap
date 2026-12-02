# DocuSnap — Features

| Feature | Benefit |
| --- | --- |
| **Multi-stack scan** | Express/MERN, NestJS, Next.js, Laravel (`routes/*.php`), FastAPI, Django `urls.py` |
| **Frontend + backend** | Next pages, React Router, components + HTTP APIs in one report |
| **Monorepo roots** | Auto-discovers `apps/*`, `packages/*`, `services/*`, `api`, `web`, … |
| **Zod / Joi body schema** | Inferred request fields near handlers → Markdown + OpenAPI |
| **Auth hints** | Middleware names, path heuristics, NextAuth / Sanctum-style cues |
| **Page → API call graph** | `fetch` / `axios` string literals linked to UI pages |
| **VS Code deep links** | Source cells open via `vscode://file…` |
| **ts-morph AST (Express)** | Reliable `app` / `router` method extraction + mount prefixes |
| **NestJS decorators** | `@Controller` + `@Get` / `@Post` / … |
| **Next.js App + Pages** | `app/**/page.tsx`, `app/**/route.ts`, `pages/api` |
| **Change radar (UI)** | Snapshot per project; highlight added/removed routes on re-scan |
| **Search & filters** | All / Frontend / Backend / Call graph / Changed |
| **Doc coverage score** | Share of API routes with useful summaries |
| **Markdown reference** | Overview, TOC, curl/HTTP examples, access + body schema, Prisma |
| **PDF export** | Styled HTML → real `.pdf` download |
| **OpenAPI 3 export** | CLI `docusnap openapi` + UI button (includes body schema when known) |
| **Postman v2.1 export** | CLI `docusnap postman` + UI button |
| **Watch mode** | Live regenerate while editing sources |
| **CI Action** | Composite action + example workflow — fail PRs when docs drift |
| **Local UI** | Workspace, Docs, Creator footer |
| **Per-project config** | `.docusnap.toml` globs, `monorepo`, base URL, output path |

## Why developers use it

- Keep README/API docs honest without manual table edits
- Onboard faster with one map of UI routes + HTTP endpoints across stacks
- Feed Postman/OpenAPI tooling from the same scan
- Catch accidental route additions/removals before merge (UI diff + CI `git diff`)

## Connect any project

1. Paste the absolute path (or `docusnap -C /path/to/app`).
2. Optional `.docusnap.toml` — leave defaults for common layouts; set `monorepo = true` for workspaces.
3. Scan → Generate → commit `API_README.md` (or wire [examples/github-stale-docs.yml](../examples/github-stale-docs.yml)).
