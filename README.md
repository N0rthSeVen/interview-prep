# Interview Prep

A study tool for job seekers: organize your interview prep around the roles you are
targeting. For each target role (a company + job title), you build a bank of
behavioral and technical questions, practice answering them, and log every attempt
with a self-score (1–5) and notes. The role page summarizes your progress per
question — attempt count, average score, and latest score — so you can see what to
drill next.

Built as the final project for ISBA2438 at Santa Clara University.

## Who it is for

Job seekers (students, career switchers, anyone interviewing) who want structure
around interview practice:

- **Track target roles** — the companies and job titles you are applying to
- **Build question banks** — behavioral and technical questions per role
- **Practice deliberately** — answer a question, log how it went, keep notes on
  what to improve
- **Measure progress** — per-question attempt count, average, and latest score

## Tech stack

| Layer      | Choice                                                        |
| ---------- | ------------------------------------------------------------- |
| Framework  | Next.js 16 (App Router, Turbopack), React 19, TypeScript      |
| Styling    | Tailwind CSS v4                                               |
| API        | Next.js Route Handlers (`src/app/api`)                        |
| ORM        | Prisma 7.10.1 (query compiler + `@prisma/adapter-pg` driver)  |
| Database   | PostgreSQL 16 (Docker, `postgres:16-alpine`)                  |
| Tooling    | Docker Compose, `tsx` (seed runner), ESLint, `dotenv`         |

## Environment variables

| Variable       | Where it lives                        | Example value                                                                     | Purpose                                    |
| -------------- | ------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------ |
| `DATABASE_URL` | `.env` (local dev)                    | `postgresql://postgres:postgres@localhost:5432/interview_prep?schema=public`      | Postgres connection used by Prisma and the app |
| `DATABASE_URL` | `docker-compose.yml` → `web` service  | `postgresql://postgres:postgres@db:5432/interview_prep?schema=public`             | Same, but the host is the `db` service inside the Compose network (set automatically — do not edit) |

`.env.example` has safe local values. Copy it to `.env` for local (non-Docker) dev.
`.env` is gitignored and never leaves your machine.

## Run it (Docker, recommended)

Requires only Docker (Docker Desktop on macOS/Windows).

```bash
docker compose up --build
```

This starts two services:

- `db` — PostgreSQL 16 with a healthcheck and a named volume (`interview-prep_pgdata`)
- `web` — the Next.js app; waits for `db` to be healthy, applies migrations
  (`prisma migrate deploy`), then serves on port 3000

The database starts empty. To load demo data:

```bash
docker compose exec web npx prisma db seed
```

The seed is idempotent — it clears the tables and re-inserts 3 roles, 13 questions,
and 17 attempts with varied scores. Run it as many times as you like.

Then open <http://localhost:3000>.

### Local development without the `web` container

```bash
docker compose up -d db      # just the database
cp .env.example .env
npm install
npx prisma migrate dev       # create/apply migrations locally
npx prisma db seed           # optional demo data
npm run dev                  # http://localhost:3000
```

## Migrations and seed

| Command                                     | What it does                                        |
| ------------------------------------------- | --------------------------------------------------- |
| `npx prisma migrate dev --name <name>`      | Creates a new migration from `prisma/schema.prisma` (local dev) |
| `npx prisma migrate deploy`                 | Applies committed migrations (runs automatically when the `web` container starts) |
| `npx prisma db seed`                        | Runs `prisma/seed.ts` (wired via `prisma.config.ts`); clears tables first, so it is safe to re-run |

## API overview

Base URL: `http://localhost:3000`

| Method(s)        | Path                            | Notes                                        |
| ---------------- | ------------------------------- | -------------------------------------------- |
| `GET` `POST`     | `/api/roles`                    | List (with question counts) / create         |
| `GET` `PUT` `DELETE` | `/api/roles/[id]`           | Detail includes questions with per-question stats |
| `POST`           | `/api/roles/[id]/questions`     | 404 if the role does not exist               |
| `GET` `PUT` `DELETE` | `/api/questions/[id]`       | Includes the role and full attempt history   |
| `POST`           | `/api/questions/[id]/attempts`  | `score` must be an integer 1–5; `notes` optional |
| `PUT` `DELETE`   | `/api/attempts/[id]`            | Edit or remove a logged attempt              |

Validation errors return `400` with `{ "fieldErrors": { field: message } }`;
missing records return `404`.

## Walkthrough: the two main workflows

**Workflow 1 — create a role and add questions**

1. Open <http://localhost:3000> and use **Add a role** (company + title), e.g.
   `Meta` / `Data Scientist`. The new role appears with a question count of 0.
2. Click the role name to open its page.
3. Use **Add a question**: type a prompt, pick `Behavioral` or `Technical`, submit.
4. The question appears with a stats row (`0 attempts`). Use **Edit**/**Delete**
   on roles and questions as needed.

**Workflow 2 — practice a question and log attempts**

1. From the role page, click a question to open its practice page.
2. Enter notes (optional), pick a self-score (1–5), and **Log attempt**.
3. The attempt appears in the history list, newest first; edit or delete it inline.
4. Click the breadcrumb (`← Company — Title`) to return to the role page — the
   question now shows its attempt count, average score, and latest score.

## Checking persistence

Data is stored in the Docker named volume, not in the containers:

1. Add a role, question, and attempts (or run the seed).
2. `docker compose down` — stops and removes the containers, **keeps** the volume.
3. `docker compose up -d` — starts fresh containers on the same volume.
4. Reload <http://localhost:3000>: all roles, questions, and attempts are still
   there (verified by diffing the API output before and after).

Only `docker compose down -v` (or deleting the volume) destroys the data.

## Architecture

```mermaid
flowchart LR
    browser["Browser<br/>(React client components)"]

    subgraph web["web container — Next.js (localhost:3000)"]
        pages["Pages & client components<br/>src/app, src/components"]
        api["API route handlers<br/>src/app/api"]
        prisma["Prisma Client 7 + PrismaPg adapter<br/>src/lib/prisma.ts"]
        pages -->|"fetch() JSON"| api
        api -->|queries / mutations| prisma
    end

    subgraph db["db container — postgres:16-alpine"]
        pg[("PostgreSQL 16")]
    end

    volume[("named volume<br/>interview-prep_pgdata")]

    browser -->|HTTP| pages
    prisma -->|"SQL via adapter-pg :5432"| pg
    pg --- volume
```

### Entity-relationship diagram

Matches `prisma/schema.prisma` (tables `roles`, `questions`, `attempts`):

```mermaid
erDiagram
    ROLES ||--o{ QUESTIONS : "has"
    QUESTIONS ||--o{ ATTEMPTS : "has"

    ROLES {
        string   id PK
        string   company
        string   title
        datetime created_at
    }
    QUESTIONS {
        string id PK
        string role_id FK
        enum   type "BEHAVIORAL | TECHNICAL"
        string text
        datetime created_at
    }
    ATTEMPTS {
        string   id PK
        string   question_id FK
        string   notes "optional, max 5000 chars"
        int      score "1-5"
        datetime created_at
    }
```

Deleting a role cascades to its questions, and deleting a question cascades to its
attempts (enforced by `onDelete: Cascade` in the schema, so the database handles it).

### How data flows

1. The browser renders Next.js pages; the interactive parts are client components
   that talk to the API with `fetch()`.
2. Route handlers under `src/app/api` validate every mutation
   (`src/lib/validation.ts`) and return either the created/updated record (same
   shape as the corresponding `GET`), a `400` with per-field errors, or a `404`.
3. Handlers go through a single shared Prisma Client (`src/lib/prisma.ts`) using
   the `PrismaPg` driver adapter, which speaks Postgres over port 5432 to the `db`
   container.
4. Per-question stats (attempt count, average, latest) are computed on the server
   from the included attempts (`src/lib/question-stats.ts`) when the role detail is
   fetched, so the UI never derives numbers it was not given.
5. Compose starts `web` only after `db` passes its `pg_isready` healthcheck, and
   `prisma migrate deploy` runs before the server starts, so the schema is always
   in sync before the first request.

## Project structure

```
interview-prep/
├── docker-compose.yml         # db + web services, healthcheck, named volume
├── Dockerfile                 # Node 22 image: install, prisma generate, next build
├── prisma.config.ts           # Prisma 7 config: migrations path, seed command, DB URL
├── prisma/
│   ├── schema.prisma          # Role / Question / Attempt models
│   ├── migrations/            # SQL migrations (applied by migrate deploy)
│   └── seed.ts                # Idempotent demo data
├── src/
│   ├── app/
│   │   ├── page.tsx           # Home: role list + add form
│   │   ├── roles/[id]/        # Role page: questions + stats
│   │   ├── questions/[id]/    # Practice page: log attempts + history
│   │   └── api/               # Route handlers (roles, questions, attempts)
│   ├── components/            # RoleForm, QuestionForm, AttemptForm, banners, views
│   └── lib/                   # Prisma client, validation, stats, banner hook
└── .env.example               # Safe example DATABASE_URL
```
