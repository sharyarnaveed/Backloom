import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";

import type {
  Database,
  Framework,
  Language,
  ORM,
  ProjectConfig,
} from "../src/config/types.js";
import { applyAddons, getSelectedAddons } from "../src/generator/addons.js";
import { copyDirectory } from "../src/utils/filesystem.js";

const templatesRoot = path.resolve(process.cwd(), "templates");

const frameworks: Framework[] = ["express", "fastify", "nestjs"];
const languages: Language[] = ["typescript", "javascript"];

function makeConfig(
  framework: Framework,
  language: Language,
  database: Database,
  orm: ORM
): ProjectConfig {
  return { projectName: "test-api", framework, language, database, orm };
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function buildProject(config: ProjectConfig) {
  const tempDirectory = await fs.mkdtemp(
    path.join(os.tmpdir(), "backloom-addons-")
  );
  const projectPath = path.join(tempDirectory, config.projectName);

  await copyDirectory(
    path.join(templatesRoot, config.framework, config.language),
    projectPath
  );
  await applyAddons(templatesRoot, config, projectPath);

  const ext = config.language === "typescript" ? "ts" : "js";
  const dbDir = config.framework === "nestjs" ? "src/database" : "src/config";
  const healthFile =
    config.framework === "nestjs"
      ? `src/app.controller.${ext}`
      : `src/services/health.service.${ext}`;

  return {
    databaseFile: path.join(projectPath, dbDir, `database.${ext}`),
    prismaFile: path.join(projectPath, dbDir, `prisma.${ext}`),
    health: await fs.readFile(path.join(projectPath, healthFile), "utf8"),
    cleanup: () => fs.rm(tempDirectory, { recursive: true, force: true }),
  };
}

describe("getSelectedAddons", () => {
  it("returns nothing when no database or ORM is chosen", () => {
    assert.deepEqual(
      getSelectedAddons(makeConfig("express", "typescript", "none", "none")),
      []
    );
  });

  it("puts prisma after postgresql so it wins", () => {
    assert.deepEqual(
      getSelectedAddons(
        makeConfig("express", "typescript", "postgresql", "prisma")
      ),
      ["postgresql", "prisma"]
    );
  });
});

for (const framework of frameworks) {
  for (const language of languages) {
    describe(`${framework} + ${language}`, () => {
      it("no database: no DB files, health check has no DB call", async () => {
        const p = await buildProject(
          makeConfig(framework, language, "none", "none")
        );
        try {
          assert.equal(await fileExists(p.databaseFile), false);
          assert.equal(await fileExists(p.prismaFile), false);
          assert.doesNotMatch(p.health, /prisma|checkDatabaseConnection/);
        } finally {
          await p.cleanup();
        }
      });

      it("postgresql: database file only, health uses pg", async () => {
        const p = await buildProject(
          makeConfig(framework, language, "postgresql", "none")
        );
        try {
          assert.equal(await fileExists(p.databaseFile), true);
          assert.equal(await fileExists(p.prismaFile), false);
          assert.match(p.health, /checkDatabaseConnection/);
        } finally {
          await p.cleanup();
        }
      });

      it("postgresql + prisma: both files, health uses prisma", async () => {
        const p = await buildProject(
          makeConfig(framework, language, "postgresql", "prisma")
        );
        try {
          assert.equal(await fileExists(p.databaseFile), true);
          assert.equal(await fileExists(p.prismaFile), true);
          assert.match(p.health, /prisma\.\$queryRaw/);
        } finally {
          await p.cleanup();
        }
      });
    });
  }
}
