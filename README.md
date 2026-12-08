# Create Backend CLI

A CLI tool for scaffolding modern backend applications with a consistent, clean, and production-oriented project structure.

Create Backend CLI is designed to reduce the repetitive work involved in starting a new backend project by automatically generating the initial project structure, configuration, boilerplate, and installing dependencies from the command line.

## Status

**Active Development**

This project is currently under active development. 

## What's New

This release adds several user-facing features and improvements to make project generation easier and more flexible:

- Backend scaffolding generator with support for both Express and Fastify.
- JavaScript and TypeScript template support (four templates: Express+JS, Express+TS, Fastify+JS, Fastify+TS).
- Automatic `npm install` after project creation and automatic project-name replacement in generated files.
- CLI improvements: `init` command, positional project name (`backloom init my-api`), `--framework` and `--language` flags (supports `=` syntax), and `--help`/`-h` and `--version`/`-v` flags.
- Robust validation and error handling: project-name validation (no empty names, no uppercase letters, disallowed characters, no leading/trailing `-`), rejects unsupported frameworks/languages, detects unknown options and missing flag values, and prevents overwriting existing directories.
- Generated projects now include a meaningful backend structure (config, controllers, middleware, routes, services); Fastify templates include a `plugins/` structure.

If you want, the release notes can be expanded into a CHANGELOG file or linked to GitHub releases.

### What Has Been Done So Far

- **CLI Entrypoint & Execution Engine**: `src/cli.ts` configured as the CLI binary (`create-backend`), supporting `init` commands, as well as `--help` / `-h` and `--version` / `-v` flags.
- **Interactive Prompts**: Prompts system built using `@inquirer/prompts` (`src/prompts/project-prompts.ts`) for collecting:
  - Project name
  - Framework choice (Express, with Fastify and Hono planned)
  - Language choice (TypeScript, JavaScript)
- **Input Validation**: `src/utils/valication.ts` validating npm package naming conventions (length limits, non-empty, allowed characters, hyphen placement).
- **Filesystem Helpers**: `src/utils/filesystem.ts` implementing directory checks, recursive directory copying, and string replacement across project files (`replaceInDirectory`).
- **Scaffolding Generator Engine**: `src/generator/project-generator.ts` handling directory verification, template directory copying, and replacement of `{{PROJECT_NAME}}` placeholders.
- **Automatic Dependency Installation**: `src/utils/packagemanager.ts` utilizing child process spawning to automatically execute `npm install` in the generated project directory.
- **Project Scaffolding Templates**:
  - Express + JavaScript starter template (`templates/express/javascript`)
  - Express + TypeScript starter template (`templates/express/typescript`)
- **Automated Test Suite**: Comprehensive tests for filesystem helpers, project generator, and input validation using Node.js test runner (`npm test`).
- **Error Handling**: Custom `CLIError` class (`src/utils/errors.ts`) providing user-friendly exception handling.

## Features

- Interactive project setup
- Backend project scaffolding
- Automatic project structure generation
- Configurable project templates
- Automatic package dependency installation (`npm install`)
- Support for CLI flags (`--help`, `--version`)
- Clean and consistent project structure
- Extensible architecture intended for production-oriented backend projects

## Planned Features

- Multiple backend templates (Fastify, Hono)
- Database configuration
- Authentication setup
- Environment configuration
- API boilerplate
- Custom project configurations
- npm package distribution

## Installation

The package is published on npm and is available to use immediately:

```bash
npx backloom init
```

You can also install it globally:

```bash
npm install -g backloom
```

For local development, clone the repository and install the dependencies locally:

```bash
git clone https://github.com/sharyarnaveed/backend-cli.git
cd backend-cli
npm install
```

## Usage

During development, the CLI can be run locally using the project's configured development command:

```bash
npm run dev
```

Or run the build and test scripts:

```bash
npm run build
npm test
```

The published CLI works as:

```bash
npx backloom init
```

Available flags:

```bash
backloom --help     # Show help information
backloom --version  # Output the current CLI version
```

## Example

The goal is to allow developers to create a new backend project without manually setting up initial boilerplate or installing basic dependencies.

For example:

```bash
npx backloom init
```

The CLI will guide the developer through interactive prompts (project name, framework, language), generate the files, and automatically run `npm install`.

A generated project structure may look like:

```text
my-api/
├── src/
│   ├── app.ts (or app.js)
│   └── server.ts (or server.js)
├── node_modules/
├── package.json
├── tsconfig.json
└── ...
```

## Project Structure

```text
backend-cli/
├── dist/                  # Compiled JavaScript files
├── src/
│   ├── config/            # TypeScript interfaces & configuration types
│   ├── generator/         # Core project generator logic
│   ├── prompts/           # Inquirer CLI prompt definitions
│   ├── utils/             # Filesystem, validation, package manager, & error helpers
│   └── cli.ts             # CLI entrypoint script
├── templates/             # Project starter templates
│   └── express/
│       ├── javascript/
│       └── typescript/
├── tests/                 # Unit tests (filesystem, generator, validation)
├── package.json
├── tsconfig.json
└── README.md
```

## Development

### 1. Clone the repository

```bash
git clone https://github.com/sharyarnaveed/backend-cli.git
```

### 2. Enter the project

```bash
cd backend-cli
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

### 6. Build the project

```bash
npm run build
```

## Roadmap

Checked items are already done, based on the v0.2.0 codebase. Unchecked items are planned.

### Core CLI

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
- [x] Show all flags and examples in `--help` (currently only lists `init`)
- [x] `--yes` / `-y` to skip prompts and use defaults
- [x] `--skip-install` / `--no-install` flag
- [ ] `--package-manager` / `--pm` with auto-detection (npm, pnpm, yarn, bun)
- [ ] `--git` / `--no-git` to run `git init` and make an initial commit
- [ ] Confirmation step before generating ("Continue?")
- [ ] Print setup-specific next steps (e.g. `cp .env.example .env`, `npx prisma migrate dev`)
- [ ] Spinner and coloured output (`ora` / `picocolors`); stop printing the internal template path
- [ ] Node.js version check on startup
- [ ] Support `.` to scaffold into the current directory
- [ ] Use `node:util` `parseArgs` instead of hand-written argument parsing

### Project Generation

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
- [x] Only copy `config/database.*` / `config/prisma.*` when PostgreSQL / Prisma is selected (via `templates/addons/`)
- [x] Block or warn on invalid combinations (e.g. `--orm prisma --database none`)
- [x] Ship template `.gitignore` files as `gitignore` and rename after copying (npm strips `.gitignore` when publishing)
- [x] Add a `.gitignore` to the NestJS templates
- [x] Clean up the half-created folder if generation or `npm install` fails
- [x] Remove the duplicate `@prisma/client` call in `src/orm/prisma-setup.ts`
- [x] Skip binary files in `replaceInDirectory`
- [ ] Hono template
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
- [ ] Optional add-ons chosen through opt-in prompts or flags (e.g. `--docker`, `--auth`, `--swagger`)
- [ ] Redis connection and cache helper
- [ ] JWT authentication (register, login and a protected route)
- [ ] Swagger / OpenAPI docs
- [ ] Docker (`Dockerfile`, `.dockerignore`, `docker-compose.yml` with Postgres) so `docker compose up` runs everything
- [ ] GitHub Actions CI workflow for generated projects
- [ ] Presets
- [ ] Declarative configuration (`backloom.config.json`)
- [ ] Custom / remote templates (`--template github:user/repo`)

### Generated Project Quality

- [x] Layered structure (config, controllers, routes, services, middleware)
- [x] Health check route
- [x] `PORT` read from environment in `config/index`
- [x] Error middleware (Express)
- [x] Request logging (Fastify `logger: true`)
- [ ] Request logging for Express (`pino-http`)
- [ ] `.env` / `.env.example` for every project (`PORT`, `NODE_ENV`), not only with a database
- [ ] Environment variable validation (`zod` / `envalid`)
- [ ] `404` handler and consistent JSON error format with status codes
- [ ] Graceful shutdown (`SIGINT` / `SIGTERM`, close DB pool / Prisma client)
- [ ] Security defaults: `helmet`, `cors`, rate limiting
- [ ] Health check that reports database status
- [ ] ESLint + Prettier config
- [ ] Testing setup (Vitest / Jest + Supertest) with a sample health test
- [ ] Example CRUD resource (route → controller → service)
- [ ] Generated `README.md` in each new project
- [ ] Prisma: example model, seed file and `db:migrate` / `db:studio` / `db:seed` scripts
- [ ] Align dependency versions across templates (e.g. `@types/node` 22 vs 24)

> 🚀 **Release checkpoint: v0.3.0.** When every item above in **Core CLI**, **Project Generation** and **Generated Project Quality** is checked, publish the next version. The sections below come after this release.

### Commands

- [x] `backloom init`
- [ ] `backloom generate`
- [ ] `backloom generate resource <name>` (route, controller and service, plus a Prisma model when Prisma is used)
- [ ] `backloom add <feature>` (e.g. `add docker`, `add auth`, `add swagger`) to add features to an existing project
- [ ] `backloom check`
- [ ] `backloom doctor` (checks Node.js version, env vars and database connection)
- [ ] `backloom routes`
- [ ] `backloom upgrade`

### Developer Experience

- [x] Clear CLI output
- [x] Helpful error messages
- [x] Unit tests (arguments, filesystem, generator, validation)
- [x] Configuration options via flags and prompts
- [ ] Rename `src/utils/valication.ts` → `validation.ts`
- [ ] End-to-end test that generates every framework × language × database combination and runs `build`
- [ ] ESLint + Prettier for the CLI codebase
- [ ] Remove unused `ts-node` dev dependency
- [ ] Improved CLI documentation

### Release & Repository

- [x] Production build setup (`npm run build`)
- [x] npm package publishing
- [x] Separate npm README (`README.npm.md`)
- [ ] Add the missing `LICENSE` file
- [ ] Remove committed `backloom-0.1.x.tgz` files and add `*.tgz` to `.gitignore`
- [ ] Add `repository`, `homepage`, `bugs`, `author`, `engines` to `package.json`
- [ ] GitHub Actions: `npm ci`, `npm run build`, `npm test` on every PR
- [ ] `CHANGELOG.md` and GitHub Releases
- [ ] `CONTRIBUTING.md`, issue templates and PR template
- [ ] Automated publishing (`release-please` / `changesets`)

### README

- [ ] Rename title "Create Backend CLI" → **Backloom** and replace `create-backend` references
- [ ] Update repo URLs (`backend-cli`) if the repository was renamed
- [ ] Update "What's New" / "Planned Features" (Fastify, NestJS, PostgreSQL, Prisma are already supported)
- [ ] "Supported options" table and full flag examples
- [ ] Show the real generated folder structure
- [ ] Badges (npm version, downloads, license, CI) and a demo GIF
- [ ] "Requirements" section (Node.js version)
- [ ] Remove the leftover "If you want, the release notes can be expanded…" sentence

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
