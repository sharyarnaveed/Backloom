# Backloom

A CLI tool for scaffolding modern backend applications with a consistent, clean, and production-oriented project structure.

Backloom reduces the repetitive work of starting a new backend project: it generates the project structure, configuration and boilerplate, sets up your database and ORM, installs dependencies and initialises a git repository, all from one command.

## Status

**Active Development**

This project is currently under active development. See the [CHANGELOG](CHANGELOG.md) for release notes.

## What's New

**v0.3.0**

- `--yes` / `-y` to skip prompts and use defaults
- "Continue?" confirmation before generating (skipped with `--yes`)
- `backloom init .` scaffolds into the current, empty folder
- Setup-specific next steps after generating, plus a spinner and coloured output
- Node.js version check on startup
- `--skip-install` / `--no-install` to skip installing dependencies
- `--package-manager` / `--pm` with auto-detection (npm, pnpm, yarn, bun)
- `--git` / `--no-git`: runs `git init` and makes an initial commit (on by default)
- `--help` lists every option with examples
- Database files are only added when PostgreSQL / Prisma is selected; invalid combinations are blocked
- The half-created project folder is removed if generation or install fails

**v0.2.0**

- NestJS template
- PostgreSQL support (`pg`, `dotenv`, `.env.example`)
- Prisma ORM support

## Features

- Interactive prompts, or fully non-interactive with flags
- Frameworks: **Express**, **Fastify**, **NestJS**
- Languages: **TypeScript** and **JavaScript**
- Database: **PostgreSQL** (optional)
- ORM: **Prisma** (optional)
- Layered project structure (config, controllers, routes, services, middleware) with a health check route
- Automatic dependency installation with npm, pnpm, yarn or bun
- Automatic `git init` and initial commit
- Project name validation (npm naming rules) and protection against overwriting existing folders

## Planned Features

- Hono template
- More databases (MySQL, MongoDB, SQLite) and ORMs (Drizzle, TypeORM, Mongoose)
- Authentication setup
- Environment variable validation
- Testing, linting and Docker setup in generated projects
- Example CRUD resource

See the [Roadmap](#roadmap) for the full plan.

## Requirements

- **Node.js 20.17 or newer** (check with `node --version`)
- npm, pnpm, yarn or bun
- git (optional, for the automatic initial commit)
- A running PostgreSQL server if you choose PostgreSQL

## Installation

Run it directly with npx, no install needed:

```bash
npx backloom init
```

Or install it globally:

```bash
npm install -g backloom
```

## Usage

```bash
backloom init [project-name | .] [options]
```

Use `.` as the project name to scaffold into the current folder instead of creating a new one. The folder must be empty (a `.git` folder is fine), and its name becomes the project name.

Any option you leave out is asked interactively. Options accept both `--flag value` and `--flag=value`.

### Supported options

| Option                            | Values                                | Default                       |
| --------------------------------- | ------------------------------------- | ----------------------------- |
| `--framework <name>`              | `express`, `fastify`, `nestjs`        | `express` (with `--yes`)      |
| `--language <name>`               | `typescript`, `javascript`            | `typescript` (with `--yes`)   |
| `--database <name>`               | `postgresql`, `none`                  | `none` (with `--yes`)         |
| `--orm <name>`                    | `prisma`, `none`                      | `none` (with `--yes`)         |
| `--package-manager`, `--pm <name>` | `npm`, `pnpm`, `yarn`, `bun`         | auto-detected                 |
| `--skip-install`, `--no-install`  | –                                     | dependencies are installed    |
| `--git` / `--no-git`              | –                                     | `--git` (on)                  |
| `-y`, `--yes`                     | –                                     | off (prompts + "Continue?")   |
| `-h`, `--help`                    | –                                     | –                             |
| `-v`, `--version`                 | –                                     | –                             |

With `--yes` and no project name, the project is called `my-backend`. Choosing `--orm prisma` without a database selects PostgreSQL automatically; `--orm prisma --database none` is rejected.

### Examples

```bash
# Interactive: answer the prompts
npx backloom init

# Give the name, answer the rest
npx backloom init my-api

# Scaffold into the current (empty) folder
mkdir my-api && cd my-api
npx backloom init .

# Express + TypeScript, no prompts
npx backloom init my-api --framework express --language typescript --yes

# Fastify + PostgreSQL + Prisma using pnpm
npx backloom init my-api --framework=fastify --database=postgresql --orm=prisma --pm pnpm

# NestJS + JavaScript, skip install and git
npx backloom init my-api --framework nestjs --language javascript --skip-install --no-git

# Accept every default (Express + TypeScript, no database)
npx backloom init --yes

backloom --help     # Show help information
backloom --version  # Show the installed version
```

## Generated project structure

`backloom init my-api --framework express --language typescript --database postgresql --orm prisma` creates:

```text
my-api/
├── prisma/
│   └── schema.prisma          # only with Prisma
├── src/
│   ├── config/
│   │   ├── index.ts           # PORT and other settings
│   │   ├── database.ts        # only with PostgreSQL
│   │   └── prisma.ts          # only with Prisma
│   ├── controllers/
│   │   └── health.controller.ts
│   ├── middleware/
│   │   └── error.middleware.ts
│   ├── routes/
│   │   └── health.routes.ts
│   ├── services/
│   │   └── health.service.ts
│   ├── utils/
│   │   └── response.ts
│   ├── app.ts
│   └── server.ts
├── .env.example               # only with a database
├── .gitignore
├── package.json
└── tsconfig.json              # TypeScript only
```

- **Fastify** uses the same layout, with `src/plugins/` instead of `middleware/` and `utils/`.
- **NestJS** uses the Nest layout: `src/main.ts`, `src/app.module.ts`, `src/app.controller.ts` and `nest-cli.json`.
- **JavaScript** projects use `.js` files and have no `tsconfig.json`.

## Project Structure

```text
Backloom/
├── .github/workflows/     # CI (build + test) and GitHub Releases
├── dist/                  # Compiled JavaScript files
├── scripts/               # Swap README.md / README.npm.md when packing
├── src/
│   ├── config/            # TypeScript types & configuration
│   ├── generator/         # Core project generator logic
│   ├── database/          # PostgreSQL setup
│   ├── orm/               # Prisma setup
│   ├── prompts/           # Inquirer prompt definitions
│   ├── utils/             # Arguments, filesystem, validation, package manager, git & error helpers
│   ├── cli.ts             # Command handling (help, version, init)
│   └── index.ts           # CLI entry point (Node.js version check, then loads cli.ts)
├── templates/
│   ├── express/           # javascript/ and typescript/
│   ├── fastify/           # javascript/ and typescript/
│   ├── nestjs/            # javascript/ and typescript/
│   └── addons/            # postgresql/ and prisma/ files, added only when selected
├── tests/                 # Unit tests + e2e build test
├── CHANGELOG.md
├── LICENSE
├── package.json
└── README.md
```

## Development

### 1. Clone the repository

```bash
git clone https://github.com/sharyarnaveed/Backloom.git
```

### 2. Enter the project

```bash
cd Backloom
```

### 3. Install dependencies

```bash
npm install
```

### 4. Run the project

```bash
npm run dev
```

### 5. Run tests

```bash
npm test
```

The end-to-end test generates every framework × language × database combination, installs its dependencies and builds it. It is slow (a few minutes) and needs internet, so it runs separately:

```bash
npm run test:e2e
```

### 6. Lint and format

```bash
npm run lint          # check for code problems (ESLint)
npm run format        # format the code (Prettier)
npm run format:check  # check formatting without changing files
```

### 7. Build the project

```bash
npm run build
```

## Roadmap

The roadmap is split into versions. Each version has its own checklist, grouped by area (Core CLI, Project Generation, Generated Project Quality, and so on). When every item in a version is checked, that version gets published. Checked items are already done.

### ✅ v0.1.0 – v0.2.0 (released)

#### Core CLI

- [x] Initial project setup
- [x] CLI entry point (`backloom`)
- [x] Command handling (`init`, `--help` / `-h`, `--version` / `-v`)
- [x] Interactive prompts (project name, framework, language, database, ORM)
- [x] Project name validation (npm naming rules)
- [x] Positional project name (`backloom init my-api`)
- [x] `--framework`, `--language`, `--database`, `--orm` flags (with `--flag=value` syntax)
- [x] Unknown option / missing flag value detection
- [x] Prevent overwriting an existing directory
- [x] Custom `CLIError` with user-friendly messages

#### Project Generation

- [x] Directory and file generation
- [x] Template system with `{{PROJECT_NAME}}` replacement
- [x] Automatic dependency installation (`npm install`)
- [x] Express template (JavaScript & TypeScript)
- [x] Fastify template (JavaScript & TypeScript, with `plugins/` structure)
- [x] NestJS template (JavaScript & TypeScript)
- [x] PostgreSQL (`pg`, `dotenv`, `.env.example`)
- [x] Prisma (`schema.prisma`, `@prisma/client`, `postinstall: prisma generate`)
- [x] PostgreSQL + Prisma integration
- [x] Database config files in templates (`config/database`, `config/prisma`)

#### Generated Project Quality

- [x] Layered structure (config, controllers, routes, services, middleware)
- [x] Health check route
- [x] `PORT` read from environment in `config/index`
- [x] Error middleware (Express)
- [x] Request logging (Fastify `logger: true`)

#### Developer Experience

- [x] Clear CLI output
- [x] Helpful error messages
- [x] Unit tests (arguments, filesystem, generator, validation)
- [x] Configuration options via flags and prompts

#### Release & Repository

- [x] Production build setup (`npm run build`)
- [x] npm package publishing
- [x] Separate npm README (`README.npm.md`)

---

### ✅ v0.3.0 – CLI polish & repository hygiene (released)

Goal: make the existing CLI reliable, pleasant to use, and properly packaged.

#### Core CLI

- [x] Show all flags and examples in `--help`
- [x] `--yes` / `-y` to skip prompts and use defaults
- [x] `--skip-install` / `--no-install` flag
- [x] `--package-manager` / `--pm` with auto-detection (npm, pnpm, yarn, bun)
- [x] `--git` / `--no-git` to run `git init` and make an initial commit
- [x] Confirmation step before generating ("Continue?")
- [x] Print setup-specific next steps (e.g. `cp .env.example .env`, `npx prisma migrate dev`)
- [x] Spinner and coloured output (`ora` / `picocolors`); stop printing the internal template path
- [x] Node.js version check on startup
- [x] Support `.` to scaffold into the current directory
- [x] Use `node:util` `parseArgs` instead of hand-written argument parsing

#### Project Generation

- [x] Only copy `config/database.*` / `config/prisma.*` when PostgreSQL / Prisma is selected (via `templates/addons/`)
- [x] Block or warn on invalid combinations (e.g. `--orm prisma --database none`)
- [x] Ship template `.gitignore` files as `gitignore` and rename after copying (npm strips `.gitignore` when publishing)
- [x] Add a `.gitignore` to the NestJS templates
- [x] Clean up the half-created folder if generation or `npm install` fails
- [x] Remove the duplicate `@prisma/client` call in `src/orm/prisma-setup.ts`
- [x] Skip binary files in `replaceInDirectory`

#### Developer Experience

- [x] Rename `src/utils/valication.ts` → `validation.ts`
- [x] Remove unused `ts-node` dev dependency
- [x] ESLint + Prettier for the CLI codebase
- [x] End-to-end test that generates every framework × language × database combination and runs `build`

#### Release & Repository

- [x] Add the missing `LICENSE` file
- [x] Remove committed `backloom-0.1.x.tgz` files and add `*.tgz` to `.gitignore`
- [x] Add `repository`, `homepage`, `bugs`, `author`, `engines` to `package.json`
- [x] GitHub Actions: `npm ci`, `npm run build`, `npm test` on every PR
- [x] `CHANGELOG.md` and GitHub Releases

#### README

- [x] Rename title "Create Backend CLI" → **Backloom** and replace `create-backend` references
- [x] Update repo URLs (`backend-cli`) if the repository was renamed
- [x] Update "What's New" / "Planned Features" (Fastify, NestJS, PostgreSQL, Prisma are already supported)
- [x] "Supported options" table and full flag examples
- [x] Show the real generated folder structure
- [x] "Requirements" section (Node.js version)
- [x] Remove the leftover "If you want, the release notes can be expanded…" sentence

> 🚀 **Release checkpoint: v0.3.0.** Publish when every item in this version is checked.

---

### v0.4.0 – Generated project quality

Goal: every generated project is production-ready out of the box.

#### Project Generation

- [ ] Hono template (JavaScript & TypeScript)
- [ ] Align dependency versions across templates (e.g. `@types/node` 22 vs 24)

#### Generated Project Quality

- [ ] `.env` / `.env.example` for every project (`PORT`, `NODE_ENV`), not only with a database
- [ ] Environment variable validation (`zod` / `envalid`)
- [ ] Request logging for Express (`pino-http`)
- [ ] `404` handler and consistent JSON error format with status codes
- [ ] Graceful shutdown (`SIGINT` / `SIGTERM`, close DB pool / Prisma client)
- [ ] Security defaults: `helmet`, `cors`, rate limiting
- [ ] Health check that reports database status
- [ ] ESLint + Prettier config
- [ ] Testing setup (Vitest / Jest + Supertest) with a sample health test
- [ ] Example CRUD resource (route → controller → service)
- [ ] Generated `README.md` in each new project
- [ ] Prisma: example model, seed file and `db:migrate` / `db:studio` / `db:seed` scripts

#### README

- [ ] Badges (npm version, downloads, license, CI) and a demo GIF

> 🚀 **Release checkpoint: v0.4.0.**

---

### v0.5.0 – Databases & ORMs

Goal: support the most common databases and ORMs.

#### Core CLI

- [ ] Extend invalid-combination checks for the new databases and ORMs (e.g. Mongoose requires MongoDB)

#### Project Generation

- [ ] More databases: MySQL, SQLite
- [ ] Supabase support (`--database supabase`)
  - [ ] Prompt the user to paste their Supabase project URL and keys
  - [ ] Write the keys to the project's `.env` automatically (and placeholders to `.env.example`)
  - [ ] Connect the generated project to their Supabase instance
  - [ ] Run the health route after setup to confirm the connection works
- [ ] MongoDB support (`--database mongodb`)
  - [ ] Prompt the user to paste their MongoDB connection string (e.g. MongoDB Atlas)
  - [ ] Write it to the project's `.env` as `MONGODB_URI` automatically (and a placeholder to `.env.example`)
  - [ ] Connect the generated project to their MongoDB database
  - [ ] Run the health route after setup to confirm the connection works
- [ ] More ORMs: Drizzle, TypeORM, Mongoose, Sequelize
- [ ] Redis connection and cache helper

#### Developer Experience

- [ ] Extend the end-to-end test to cover every new database and ORM combination

> 🚀 **Release checkpoint: v0.5.0.**

---

### v0.6.0 – Add-ons

Goal: opt-in features, for new projects and existing ones.

#### Core CLI

- [ ] Optional add-ons chosen through opt-in prompts or flags (e.g. `--docker`, `--auth`, `--swagger`)

#### Commands

- [ ] `backloom add <feature>` (e.g. `add docker`, `add auth`, `add swagger`) to add features to an existing project

#### Project Generation

- [ ] JWT authentication (register, login and a protected route)
- [ ] Swagger / OpenAPI docs
- [ ] Docker (`Dockerfile`, `.dockerignore`, `docker-compose.yml` with Postgres) so `docker compose up` runs everything
- [ ] GitHub Actions CI workflow for generated projects

> 🚀 **Release checkpoint: v0.6.0.**

---

### v0.7.0 – Code generation & project tools

Goal: help after the project is created, not only at the start.

#### Commands

- [x] `backloom init`
- [ ] `backloom generate`
- [ ] `backloom generate resource <name>` (route, controller and service, plus a Prisma model when Prisma is used)
- [ ] `backloom check`
- [ ] `backloom doctor` (checks Node.js version, env vars and database connection)
- [ ] `backloom routes`
- [ ] `backloom upgrade`

> 🚀 **Release checkpoint: v0.7.0.**

---

### v1.0.0 – Customization & stable release

Goal: let users bring their own setups, and make the project easy to contribute to.

#### Project Generation

- [ ] Presets
- [ ] Declarative configuration (`backloom.config.json`)
- [ ] Custom / remote templates (`--template github:user/repo`)

#### Developer Experience

- [ ] Improved CLI documentation

#### Release & Repository

- [ ] `CONTRIBUTING.md`, issue templates and PR template
- [ ] Automated publishing (`release-please` / `changesets`)

> 🚀 **Release checkpoint: v1.0.0.**


## Contributing

Contributions are welcome.

If you would like to contribute:

1. Fork the repository.
2. Create a new branch.

```bash
git checkout -b feature/my-feature
```

3. Make your changes.
4. Test your changes.
5. Commit your changes.

```bash
git commit -m "feat: add my feature"
```

6. Push your branch.

```bash
git push origin feature/my-feature
```

7. Open a Pull Request.

For larger changes, open an issue first so the proposed change can be discussed.

## Issues

If you find a bug or have a feature request, please open an issue in the GitHub repository.

When reporting a bug, include:

- What you expected to happen
- What actually happened
- Steps to reproduce the issue
- Relevant error messages
- Your Node.js version
- Your operating system

## License

This project is licensed under the MIT License.

See the [LICENSE](LICENSE) file for more information.

## Author

**Sharyar Naveed**

GitHub: [@sharyarnaveed](https://github.com/sharyarnaveed)

---

⭐ If you find the project useful, consider giving it a star.
