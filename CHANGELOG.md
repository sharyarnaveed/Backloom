# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.3.0] - 2026-12-10

### Added

- `--yes` / `-y` flag to skip prompts and use defaults
- "Continue?" confirmation before generating (skipped with `--yes`)
- `backloom init .` to scaffold into the current, empty folder
- `--skip-install` / `--no-install` flag
- `--package-manager` / `--pm` flag with auto-detection (npm, pnpm, yarn, bun)
- Automatic `git init` and initial commit in the generated project (`--no-git` to skip)
- `--help` now lists every flag with examples
- Setup-specific next steps printed after generating (e.g. `cp .env.example .env`, `npx prisma migrate dev`)
- Spinner and coloured output
- Node.js version check on startup, with a clear message on unsupported versions
- ESLint + Prettier for the CLI codebase
- End-to-end test that generates every template combination and runs `build`
- `LICENSE` file, CI workflow and automated GitHub Releases

### Changed

- Database files are only added when PostgreSQL / Prisma is selected
- Invalid ORM / database combinations are blocked
- Template `.gitignore` files are shipped as `gitignore` and renamed after copying
- Command-line arguments are now parsed with `node:util` `parseArgs`
- The internal template path is no longer printed

### Fixed

- The half-created project folder is removed if generation or install fails

### Removed

- Unused `ts-node` dev dependency and old committed `.tgz` packages

## [0.2.0] - 2026-09-26

### Added

- NestJS template
- PostgreSQL database support
- Prisma ORM support

## [0.1.3] - 2026-09-06

### Fixed

- Executable permissions on the CLI entry file

## [0.1.2] - 2026-09-05

### Added

- Fastify template (JavaScript and TypeScript)
- New CLI flags

## [0.1.1] - 2026-09-04

### Added

- First release: Express template (JavaScript and TypeScript)

[Unreleased]: https://github.com/sharyarnaveed/Backloom/compare/v0.3.0...HEAD
[0.3.0]: https://github.com/sharyarnaveed/Backloom/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/sharyarnaveed/Backloom/releases/tag/v0.2.0
[0.1.3]: https://github.com/sharyarnaveed/Backloom/compare/v0.1.2...v0.1.3
[0.1.2]: https://github.com/sharyarnaveed/Backloom/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/sharyarnaveed/Backloom/commits/v0.1.1
