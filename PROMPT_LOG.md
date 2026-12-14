The prompts in this session were typed into Viber by Claude (Anthropic's assistant) on my behalf; I chose the app idea and approved the plan; Claude also reviewed the output and ran the browser checks.

— Xipeng Ma

# Prompt Log

Development history for the **Interview Prep** app (`interview-prep/`), ISBA2438
final project. Prompts are listed in order; each row notes what was built and the
commit where the work landed.

| # | Prompt (paraphrased) | What was done | Commit |
|---|----------------------|---------------|--------|
| 1 | Planning: interview-prep helper app (Role → Question → Attempt), required stack Next.js + TS + API routes + Prisma + Postgres + Docker + GitHub; plan and folder structure only, no code | Produced the project plan, data model, API surface, and folder layout | — (plan only) |
| 2 | Step 1: scaffold Next.js (TS, App Router, Tailwind), git init, MIT LICENSE (Xipeng Ma), no Prisma, make sure it runs | `create-next-app` in `interview-prep/`, git init on `main`, MIT LICENSE, verified with `next build` + dev smoke test (HTTP 200) | f72a720 (root commit) |
| 3 | Step 2: add Prisma pinned to 7.10.1 exactly (latest npm is an RC); schema Role → Question → Attempt with cascade deletes, BEHAVIORAL/TECHNICAL enum, int score; no migration yet | Installed `prisma`/`@prisma/client`/`@prisma/adapter-pg` at exactly 7.10.1 (`--save-exact`), wrote schema + `src/lib/prisma.ts` singleton with the `PrismaPg` adapter, added `prisma.config.ts`, `prisma generate` + `tsc` clean | f72a720 |
| 4 | Step 3: docker-compose with Postgres (named volume, healthcheck, unique container name), `.env.example`, start db, run `prisma migrate dev --name init` | `postgres:16-alpine` as `interview-prep-postgres`, healthcheck gate, applied migration `20261214210350_init`, verified tables + `migrate status` | f72a720 |
| 5 | Step 4: roles API — GET/POST `/api/roles`, GET/PUT/DELETE `/api/roles/[id]`, validation (trimmed, max length), 400 field errors, 404s, 201 on create, console.log per handler, curl tests | All five handlers + `src/lib/validation.ts`; 12/12 curl checks passed | f72a720 |
| 6 | Step 5: questions API — POST `/api/roles/[id]/questions` (404 on missing role, no orphans), GET/PUT/DELETE `/api/questions/[id]`, prompt + enum validation | Routes + `validateQuestionInput` against the generated `QuestionType` enum; 13/13 curl checks | f72a720 |
| 7 | Step 6: attempts API — POST `/api/questions/[id]/attempts` (score strict int 1–5, notes optional), PUT/DELETE `/api/attempts/[id]`; wipe test data; commit everything so far | `validateAttemptInput`, both routes, 14/14 curl checks, DB truncated, first commit made | f72a720 |
| 8 | Step 7: home page UI — role list with question counts, add/edit/delete role, API field errors, success banner, empty state, nav header | `page.tsx` rewrite, `role-form.tsx`, nav in `layout.tsx`; `_count` added to `GET /api/roles` | 81e8b43 |
| 9 | Step 8: `/roles/[id]` page — role header, add-question form, question list with edit/delete, server-computed per-question stats, not-found state, links to practice pages | `GET /api/roles/[id]` now includes attempts + computed `stats`; `role-detail.tsx`, `question-form.tsx`, Suspense-wrapped route | 722f377 |
| 10 | Step 9: `/questions/[id]` practice page — question + role breadcrumb, log-attempt form (notes + 1–5), history newest first with edit/delete | `GET /api/questions/[id]` includes role; `question-detail.tsx`, `attempt-form.tsx`, Suspense-wrapped route | 29a7ea8 |
| 11 | Step 10: seed data wired through the Prisma config — 2–3 roles, questions, attempts with varied scores; clear tables first so it runs twice | `prisma/seed.ts` (3 roles, 13 questions, 17 attempts, idempotent via `deleteMany`), `seed` wired in `prisma.config.ts`, `tsx` devDep, ran twice to verify | 6186793 |
| 12 | Step 11: Dockerfile + `web` compose service — wait on db healthcheck, run `prisma migrate deploy`, serve on 3000 (`db` host inside compose); ensure `docker compose exec web npx prisma db seed` works; build and test | Full-source Dockerfile (Node 22, keeps dev deps so CLI/tsx/generated client exist at runtime), `.dockerignore`, compose `web` with `depends_on: service_healthy` and `migrate deploy` boot command; built and tested end-to-end in containers | 8fd87a2 |
| 13 | Bug report: home page crashes after adding a role — POST response has no `_count`; make create/update match the GET shape, rebuild web | `_count` include added to `POST /api/roles` and `PUT /api/roles/[id]`; rebuilt `interview-prep-web` and verified response bodies | 8fd87a2 |
| 14 | Bug report: same crash class on the role page (missing `stats`); audit **all** create/update responses for shape consistency, not just this one; rebuild web | Shared `src/lib/question-stats.ts`; questions create/update now return `attempts` + `stats` exactly like the GETs; full audit of every mutation response; rebuilt and re-verified in Docker | 8fd87a2 |
| 15 | Small UX fix: success banners linger after navigating away; auto-dismiss after a few seconds; commit | `useBanner` hook (4s auto-dismiss, timer reset on new banner) + shared `StatusBanner`; wired into all three pages; committed with #13/#14 | 8fd87a2 |
| 16 | Persistence check: `docker compose down` (no `-v`), up again, confirm the Meta role, questions, and attempts survive via the API | Diffed API output before/after restart — byte-identical; named volume `interview-prep_pgdata` holds the data | — (no code change) |
| 17 | Write a grader-oriented README: description, users/use cases, stack, env vars, startup, migrations/seed, URLs, both workflows, persistence check, architecture with mermaid system + ER diagrams | `README.md` rewritten to match the actual code and schema | b508075 |
| 18 | Write this `PROMPT_LOG.md` and commit | Development history + issues log below | b508075 |
| 19 | Bug report: `.env.example` is not in `git ls-files` — the `.env*` ignore pattern swallowed it (same as a previous project); add the negation, commit, double check | `!.env.example` negation added to `.gitignore`, committed, verified tracked via `git ls-files` | 9bb391c |
| 20 | Grader simulation: clone to `/tmp/grader-check`, `cp .env.example .env`, follow the README exactly (`compose up --build`, seed in the container), confirm seeded roles; tear down with `-v`; restore the normal stack; log both this and #19 in the issues section | Fresh-clone check passed end-to-end (migration applied from scratch, seed worked in the container, API served the 3 seeded roles); teardown run explicitly against the `grader-check` project only; issues #7 and #8 added below | (this commit) |

## Issues caught and how they were fixed

### 1. Prisma version pinning
`prisma@latest` on npm was an 8.0.0 RC. All three packages (`prisma`, `@prisma/client`,
`@prisma/adapter-pg`) were installed at **exactly 7.10.1** with `--save-exact`
(no caret ranges), and npm's new install-script allowlist was used to approve the
Prisma CLI's install scripts. The upgrade banner pushed by the CLI was ignored.

### 2. Read-only `status` variable in zsh
The script that waits for the Postgres healthcheck used `status` as a shell
variable, which is a **read-only variable in zsh** (`zsh: read-only variable:
status`) and aborted the loop. Renamed the variable (`h`) — a shell scripting
gotcha, not an app bug.

### 3. Prisma 7 config: no `url` in the schema, and env at build time
Two related breakages from Prisma 7's new config model:

- `prisma generate` failed with `P1012`: the `url` property is no longer allowed
  in `schema.prisma`. The connection URL moved to `prisma.config.ts`
  (`datasource.url`), with `dotenv` loading `.env` locally.
- Later, the Docker build failed because `env("DATABASE_URL")` in the config
  **hard-throws when the variable is missing** — and there is no `.env` inside a
  Docker build. Fixed by resolving lazily:
  `process.env.DATABASE_URL ?? "postgresql://localhost:5432/placeholder"`.
  `prisma generate` never connects; the real URL arrives at runtime from the
  compose environment.

### 4. Missing OpenSSL in the runtime image
`node:22-bookworm-slim` ships without OpenSSL, so Prisma logged
"failed to detect the libssl/openssl version" and guessed `openssl-1.1.x`. Fixed
by adding `apt-get install -y openssl` to the Dockerfile; the warning is gone and
the correct engine binaries are used.

### 5. Inconsistent create/update response shapes (two crash bugs)
The curl tests checked **status codes only**, so they missed response-body shape
mismatches that the browser hit immediately:

- **Home page crash** — `POST /api/roles` and `PUT /api/roles/[id]` returned the
  raw role without `_count`; the list UI reads `role._count.questions`.
  `TypeError: Cannot read properties of undefined (reading 'questions')`.
- **Role page crash** — `POST /api/roles/[id]/questions` returned a question
  without the `stats` object the card renders.
  `TypeError: Cannot read properties of undefined (reading 'attemptCount')`.

Fix: every mutation now returns the **same shape as the corresponding GET** —
`_count` includes on role create/update, and a shared `computeQuestionStats`
helper (`src/lib/question-stats.ts`) used by all question-returning routes.
Response bodies are now verified in curl, and fixes are confirmed through the
rebuilt container, not just local dev (an early verification round actually hit
the old container on port 3000 while `next dev` silently moved to 3001 —
worth knowing when testing).

### 6. Stale success banner
Success banners ("Question added", etc.) lingered after navigating away and
coming back (client state can be restored by the browser's back-forward cache).
Fixed with a `useBanner` hook that auto-dismisses after 4 seconds (timer resets
when a new banner replaces it) and a shared `StatusBanner` component used by all
three pages; navigation unmounts the state entirely.

### 7. `.env.example` was silently never committed
`.gitignore`'s `.env*` glob also matched `.env.example`, so it was dropped from
the initial commit — even though an earlier summary claimed it was committed
(the commit file list was eyeballed instead of checked). Same failure mode as a
previous project. Fixed by adding `!.env.example` right after the `.env*`
pattern (commit `9bb391c`) and verifying with `git ls-files`, which now lists
`.env.example` but not `.env`. Lesson: after any ignore-rule change, confirm
with `git ls-files` / `git check-ignore -v`, not by memory.

### 8. Fresh-clone grader check (and a teardown near-miss)
Simulated a grader on a fresh clone in `/tmp/grader-check`: `cp .env.example
.env`, then the README quickstart exactly — `docker compose up --build` (the
`init` migration applied cleanly on a brand-new volume), seed inside the
container, API served the three seeded roles. This validates that a clone has
everything it needs (no `src/generated` in git; the Dockerfile regenerates it).

Near-miss during teardown: `docker compose down -v` was about to be run from the
real project directory, which would have wiped **our** volume — compose derives
the project name (and therefore the volume) from the directory. It was re-run
explicitly as `cd /tmp/grader-check && docker compose -p grader-check down -v`,
which removed only `grader-check_pgdata`; `interview-prep_pgdata` and the
persisted data were untouched. Lesson: always scope compose teardown commands
explicitly (`-p` or the right working directory) when multiple stacks share
one Docker engine.
