# micro_service_postgres

Learning project: a Student CRUD API built with NestJS using clean architecture, stored in **PostgreSQL** (TypeORM).
It is the same app as `../micro_service` (MongoDB); only the database layer differs.

## Run

```bash
npm install
npm run migration:run   # creates/updates tables in the .env.dev database
npm run start:dev       # reads .env.dev
```

Swagger: http://localhost:3005/api

Copy `.env.example` to `.env.dev` and fill in `DATABASE_URL` and `TOKEN_SECRET`.

## Layers

| Folder | What it holds | May import |
|---|---|---|
| `src/core/` | entities, DTOs, repository contracts (`IDataServices`, `IGenericRepository`), domain errors | nothing outside `core/` |
| `src/use-cases/` | business rules | `core/` |
| `src/controllers/` | routes, Swagger docs, auth guard, response and error format | `use-cases/`, `core/` |
| `src/frameworks/postgres/` | TypeORM models and the generic repository | `core/` |
| `src/services/` | wiring: config, and which database implementation to use | `frameworks/` |

Request flow: `Controller -> UseCase -> IDataServices (core) -> PostgresDataServices (frameworks) -> PostgreSQL`

## Database migrations

The app never creates or changes tables itself (`synchronize: false`). Table changes are TypeORM
migration files in `src/migrations/`, run with the TypeORM CLI. The CLI connects using
[src/configuration/data-source.ts](src/configuration/data-source.ts), which reads `.env.dev`
(or `.env.prod` for the `:prod` scripts) and loads the models from `src/frameworks/postgres/model/`.

Workflow after you add or change a model:

```bash
npm run migration:generate   # compares models with the dev DB, writes src/migrations/<timestamp>-GeneratedMigration.ts
                             # open the file and check the SQL before running it
npm run migration:run        # applies new migrations to the dev DB
npm run migration:run:prod   # same files, on the prod DB
```

| Script | What it does |
|---|---|
| `migration:generate` | Writes a migration with the SQL needed to make the DB match the models |
| `migration:create` | Writes an empty migration, for SQL you write yourself (e.g. data fixes) |
| `migration:run` / `migration:run:prod` | Applies migrations not yet run (tracked in the `migrations` table) |
| `migration:revert` / `migration:revert:prod` | Undoes the last applied migration (runs its `down()`) |
| `migration:show` / `migration:show:prod` | Lists migrations: `[X]` applied, `[ ]` pending |

Rules: never edit a migration that has already run on any database (add a new one instead),
and commit the model change and its migration together.

## Adding a new CRUD (e.g. Course)

1. `core/entities/course.entity.ts` and `core/dtos/course.dto.ts`
2. `frameworks/postgres/model/course.ts` (TypeORM entity: the table)
3. `npm run migration:generate`, check the generated file, then `npm run migration:run`
4. `use-cases/course/`: `course.use-case.ts` and `course-use-cases.module.ts`
5. `controllers/course.controller.ts` (Swagger decorators inline, above each handler)
6. Wire it up: a `courses` property in `IDataServices` and `PostgresDataServices`, a `forFeature` entry in
   `postgres-data-service.module.ts`, and the module + controller in `app.module.ts`

The Student module is the reference: copy it and rename.
